const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Cấu hình JWT
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 10;

// Admin credentials mặc định (có thể đổi sau khi đăng nhập)
let ADMIN_USERNAME = 'admin';
let ADMIN_PASSWORD = '$2a$10$i34B29pinsU3APgkDa7HPOm5hawf5SnTrem8f/tCF2Glx/1QoYUWi'; // admin

// Login admin
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation đầu vào
    if (!username || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Vui lòng nhập đầy đủ thông tin!' 
      });
    }

    // Kiểm tra độ dài input để tránh DoS
    if (username.length > 50 || password.length > 100) {
      return res.status(400).json({ 
        success: false,
        error: 'Thông tin đăng nhập không hợp lệ!' 
      });
    }

    // Kiểm tra thông tin đăng nhập
    const isValidUser = username === ADMIN_USERNAME;
    const isValidPassword = await bcrypt.compare(password, ADMIN_PASSWORD);
    
    if (isValidUser && isValidPassword) {
      // Tạo JWT token với cấu hình an toàn
      const token = jwt.sign(
        { 
          username, 
          role: 'admin',
          iat: Math.floor(Date.now() / 1000)
        },
        JWT_SECRET,
        { 
          expiresIn: JWT_EXPIRES_IN,
          issuer: 'tiktok-downloader-admin',
          audience: 'admin-panel'
        }
      );

      // Log đăng nhập thành công
      console.log(`✅ Admin login successful: ${username} at ${new Date().toISOString()}`);

      res.json({
        success: true,
        token,
        message: 'Đăng nhập thành công!',
        user: { username, role: 'admin' },
        expiresIn: JWT_EXPIRES_IN
      });
    } else {
      // Log đăng nhập thất bại
      console.log(`❌ Admin login failed: ${username} at ${new Date().toISOString()}`);
      
      res.status(401).json({
        success: false,
        error: 'Tên đăng nhập hoặc mật khẩu không đúng!'
      });
    }

  } catch (error) {
    console.error('❌ Lỗi đăng nhập:', error);
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi đăng nhập!'
    });
  }
});

// Đổi mật khẩu admin
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Không có token xác thực!' });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Không có quyền thay đổi mật khẩu!' });
    }

    // Kiểm tra mật khẩu hiện tại
    if (!await bcrypt.compare(currentPassword, ADMIN_PASSWORD)) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng!' });
    }

    // Kiểm tra mật khẩu mới
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự!' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp!' });
    }

    // Hash mật khẩu mới với cấu hình an toàn
    const hashedNewPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    ADMIN_PASSWORD = hashedNewPassword;
    
    // Log đổi mật khẩu thành công
    console.log(`🔐 Admin password changed successfully: ${decoded.username} at ${new Date().toISOString()}`);

    res.json({
      success: true,
      message: 'Đổi mật khẩu thành công!'
    });

  } catch (error) {
    console.error('Lỗi đổi mật khẩu:', error);
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi đổi mật khẩu!'
    });
  }
});

// Lấy thông tin admin hiện tại
router.get('/admin-info', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Không có token xác thực!' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Không có quyền truy cập!' });
    }

    res.json({
      success: true,
      user: {
        username: ADMIN_USERNAME,
        role: 'admin'
      }
    });

  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Token không hợp lệ!'
    });
  }
});

// Verify token
router.get('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Không có token!' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({
      success: true,
      user: decoded
    });

  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Token không hợp lệ!'
    });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Đăng xuất thành công!'
  });
});

module.exports = router;
