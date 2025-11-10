const token = localStorage.getItem('token');

if (!token) {
    // Nếu không có token, hiển thị thông báo và chuyển hướng đến trang đăng nhập
    document.getElementById('message').textContent = 'Bạn cần đăng nhập để truy cập trang này.';
    setTimeout(() => {
        window.location.href = '/api/login';  // Chuyển hướng đến trang đăng nhập
    }, 3000)
};

