// Lấy token từ localStorage
const token = localStorage.getItem('token');

if (!token) {
    // Nếu không có token, hiển thị thông báo và chuyển hướng đến trang đăng nhập
    document.getElementById('message').textContent = 'Bạn cần đăng nhập để truy cập trang này.';
    setTimeout(() => {
        window.location.href = '/12';  // Chuyển hướng đến trang đăng nhập
    }, 3000);
} else {
    // Gửi yêu cầu GET để lấy danh sách người dùng
    fetch('http://localhost:5000/api/admin/users', {
        method: 'GET',
        headers: {
            'Authorization': token
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.message) {
                // Nếu thông báo lỗi, hiển thị thông báo lỗi
                document.getElementById('message').textContent = data.message;
                if (data.message === 'Bạn không có quyền truy cập trang admin.') {
                    // Nếu không có quyền admin, chuyển hướng về trang đăng nhập
                    setTimeout(() => {
                        window.location.href = '/api/login';  // Chuyển hướng đến trang đăng nhập
                    }, 3000);
                }
            } else {
                // Nếu trả về danh sách người dùng, hiển thị danh sách trong bảng
                const tbody = document.querySelector('#userTable tbody');
                data.users.forEach(user => {
                    const row = document.createElement('tr');
                    row.innerHTML = `<td>${user.username}</td><td>${user.email}</td><td>${user._id}</td>`;
                    tbody.appendChild(row);
                });
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            document.getElementById('message').textContent = 'Đã có lỗi xảy ra. Vui lòng thử lại sau.';
        });
}