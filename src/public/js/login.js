// Lắng nghe sự kiện submit form
document.getElementById('loginForm').addEventListener('submit', function (event) {
    event.preventDefault(); // Ngăn chặn form gửi theo cách mặc định

    // Lấy dữ liệu từ form
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Gửi dữ liệu qua API với fetch
    fetch('http://localhost:5000/12', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    })
        .then(response => response.json())
        .then(data => {
            // Hiển thị thông báo thành công và token (nếu cần)
            document.getElementById('message').textContent = data.message || 'Đã có lỗi xảy ra!';
            if (data.token) {
                localStorage.setItem('token', data.token);  // Lưu token vào localStorage
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            document.getElementById('message').textContent = 'Đã có lỗi xảy ra!';
        });
});