const express = require('express')
const app = express()
const port = 5000
const router = express.Router();

// Import thư viện mongoose
const mongoose = require('mongoose');
const fs = require('fs');
const bodyParser = require('body-parser');
const webRouter = require('./src/routes/web')
const path = require('path');
app.use(express.json())
app.use(bodyParser.json());
const multer = require("multer");
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const cors = require('cors');
// Serve static files
app.use(express.static(path.join(__dirname, 'src/public')));


app.use('/upload', webRouter);
app.use('/api/submit', webRouter);
app.use('/api/login', webRouter);
app.use('/api/register', webRouter);
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(cors());
// URL kết nối đến MongoDB Atlas
const dbURI = 'mongodb+srv://demo:123@cluster0.qdwwh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Kết nối đến MongoDB Atlas
mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log('Kết nối MongoDB Atlas thành công!');
    })
    .catch((err) => {
        console.log('Lỗi kết nối MongoDB Atlas: ', err);
    });


// Cấu hình Multer để upload file

// Định nghĩa schema cho tài khoản người dùng
// Tạo Schema người dùng
const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'user'], default: 'user',
    }
});

// Tạo model User từ schema
const User = mongoose.model('User', UserSchema);

// Route đăng ký tài khoản
app.post('/api/register', [
    body('username').notEmpty().withMessage('Tên người dùng không được để trống'),
    body('email').isEmail().withMessage('Email không hợp lệ'),
    body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự')
], async (req, res) => {
    // Kiểm tra validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password } = req.body;

    try {
        // Kiểm tra xem email đã tồn tại chưa
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ msg: 'Email đã được đăng ký' });
        }

        // Mã hóa mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Tạo tài khoản người dùng mới
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();
        res.status(201).json({ msg: 'Tạo tài khoản thành công' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Lỗi server' });
    }
});

// Route đăng nhập
app.post('/api/login', [
    body('email').isEmail().withMessage('Email không hợp lệ'),
    body('password').notEmpty().withMessage('Mật khẩu không được để trống')
], async (req, res) => {
    // Kiểm tra validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
        // Tìm người dùng theo email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Tài khoản không tồn tại' });
        }

        // Kiểm tra mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Mật khẩu không đúng' });
        }

        // Tạo token JWT
        const payload = {
            userId: user._id,
            username: user.username,
            role: user.role
        };

        const token = jwt.sign(payload, 'secretkey', { expiresIn: '1h' });

        res.json({ token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Lỗi server' });
    }
});




// Lấy tất cả người dùng
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        res.status(500).send(err);
    }
});

// Cập nhật mật khẩu người dùng
app.put('/api/users/:id', async (req, res) => {
    const { password } = req.body;
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await User.findByIdAndUpdate(req.params.id, { password: hashedPassword });
        res.status(200).send('Password updated');
    } catch (err) {
        res.status(500).send(err);
    }
});

// Xóa người dùng
app.delete('/api/users/:id', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.status(200).send('User deleted');
    } catch (err) {
        res.status(500).send(err);
    }
});


// Tạo schema cho MongoDB
const propertySchema = new mongoose.Schema({
    gioiThieu: String,
    giaTien: String,
    dienTich: Number,
    viTri: String,
    soDienThoai: String,
    tenNguoiBan: String,
    type: String,
    region: String,
    moTa: String,
    Tien: Number,
    images: [String],




    // Lưu nhiều tên file
});

const Property = mongoose.model("Property", propertySchema);



// Endpoint to handle form submission
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Thư mục lưu trữ file
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname)); // Tạo tên file duy nhất
    }
});

const upload = multer({ storage: storage });

// Tạo thư mục uploads nếu chưa tồn tại

const dir = './uploads';
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
}





app.post('/api/submit', upload.array('image', 5), async (req, res) => {
    try {
        const { gioiThieu, giaTien, dienTich, viTri, soDienThoai, tenNguoiBan, type, region, moTa, Tien } = req.body;
        const imageFiles = req.files; // Mảng các file ảnh

        if (!imageFiles || imageFiles.length === 0) {
            return res.status(400).json({ message: 'Vui lòng tải lên ít nhất một hình ảnh' });
        }

        // Lưu đường dẫn các ảnh vào database
        const imagePaths = imageFiles.map(file => file.path);

        const newProperty = new Property({
            gioiThieu,
            giaTien,
            dienTich: Number(dienTich),
            viTri,
            soDienThoai,
            tenNguoiBan,
            type,
            region,
            moTa,
            Tien: Number(Tien),
            images: imagePaths, // Lưu mảng đường dẫn ảnh
        });

        await newProperty.save();

        res.status(200).json({ message: 'Dữ liệu đã được lưu thành công!', data: newProperty });
    } catch (error) {
        console.error('Lỗi khi lưu dữ liệu:', error);
        res.status(500).json({ message: 'Lỗi khi lưu dữ liệu!' });
    }
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API lấy dữ liệu các item
app.get('/api/items', async (req, res) => {
    try {
        const properties = await Property.find(); // Lấy tất cả các item từ MongoDB
        res.json(properties);
    } catch (err) {
        console.error('Lỗi khi lấy dữ liệu:', err);
        res.status(500).json({ message: 'Lỗi khi lấy dữ liệu' });
    }
});

// Route để lấy một item cụ thể bằng id
app.get('/api/items/:id', async (req, res) => {
    try {
        const item = await Property.findById(req.params._id);
        if (item) {
            res.json(item);
        } else {
            res.status(404).json({ message: 'Item not found' });
        }
    } catch (error) {
        console.error('Lỗi khi lấy dữ liệu:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});
// Middleware to authenticate using JWT
const authenticateToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];  // Get token from Authorization header

    if (token == null) return res.sendStatus(401);  // If no token, return unauthorized

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {  // Verify the token
        if (err) return res.sendStatus(403);  // If invalid token, return forbidden
        req.user = user;  // Attach user info to the request object
        next();  // Continue to the next middleware or route
    });
};

// Route to get user info if authenticated
app.get('/api/current-user', authenticateToken, (req, res) => {
    // Send user info back to the client (e.g., username)
    res.json({ username: req.user.username });
});
// API lấy tất cả bài viết (properties)
app.get('/api/properties', async (req, res) => {
    try {
        // Lấy tất cả bài viết từ MongoDB
        const properties = await Property.find();
        res.json(properties);
    } catch (err) {
        res.status(500).json({ msg: 'Error retrieving properties' });
    }
});

// API xóa bài viết (property)
app.delete('/api/properties/:id', async (req, res) => {
    try {
        // Tìm và xóa bài viết theo ID
        const property = await Property.findByIdAndDelete(req.params.id);
        if (!property) {
            return res.status(404).json({ msg: 'Property not found' });
        }
        res.json({ msg: 'Property deleted successfully' });
    } catch (err) {
        res.status(500).json({ msg: 'Error deleting property' });
    }
});

// Cấu hình multer để lưu file vào thư mục 'uploads'


app.get("/api/properties", async (req, res) => {
    try {
        const properties = await Property.find();
        res.json(properties);
    } catch (error) {
        res.status(500).json({ error: "Lỗi khi lấy dữ liệu" });
    }
});

// API lấy danh sách items



// API lấy chi tiết item theo id

app.listen(port, () => {
    console.log(`Example app listening on port http://localhost:${port}`)
})