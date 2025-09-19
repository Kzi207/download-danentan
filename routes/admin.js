const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const path = require('path');
const {
  saveAdminData,
  listAdminData,
  getAdminData,
  deleteAdminData
} = require(path.join('..', 'utils', 'adminStorage'));

// Middleware xác thực admin
const authenticateAdmin = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Không có token!' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
    
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Không có quyền truy cập!' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token không hợp lệ!' });
  }
};

// Dashboard stats
router.get('/stats', authenticateAdmin, (req, res) => {
  try {
    // Thống kê cơ bản (có thể mở rộng với database)
    const stats = {
      totalDownloads: 0,
      todayDownloads: 0,
      totalUsers: 0,
      systemStatus: 'Online',
      lastUpdated: new Date().toLocaleString('vi-VN')
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi lấy thống kê!'
    });
  }
});

// System info
router.get('/system', authenticateAdmin, (req, res) => {
  try {
    const mem = process.memoryUsage();
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      // Numbers (bytes)
      memoryUsage: {
        rss: mem.rss,
        heapTotal: mem.heapTotal,
        heapUsed: mem.heapUsed,
        external: mem.external
      },
      // Number (seconds)
      uptime: Math.floor(process.uptime())
    };

    res.json({
      success: true,
      data: systemInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi lấy thông tin hệ thống!'
    });
  }
});

// Update settings
router.post('/settings', authenticateAdmin, (req, res) => {
  try {
    const { maxFileSize, allowedFormats, rateLimit } = req.body;
    
    // Cập nhật cài đặt (có thể lưu vào database)
    const settings = {
      maxFileSize: maxFileSize || 100,
      allowedFormats: allowedFormats || ['mp4', 'mp3'],
      rateLimit: rateLimit || 100,
      updatedAt: new Date().toLocaleString('vi-VN'),
      updatedBy: req.user.username
    };

    res.json({
      success: true,
      message: 'Cập nhật cài đặt thành công!',
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi cập nhật cài đặt!'
    });
  }
});

// Get settings
router.get('/settings', authenticateAdmin, (req, res) => {
  try {
    const settings = {
      maxFileSize: 100,
      allowedFormats: ['mp4', 'mp3'],
      rateLimit: 100,
      lastUpdated: new Date().toLocaleString('vi-VN')
    };

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi lấy cài đặt!'
    });
  }
});

// Get admin profile
router.get('/profile', authenticateAdmin, (req, res) => {
  try {
    const profile = {
      username: req.user.username,
      role: req.user.role,
      lastLogin: new Date().toLocaleString('vi-VN'),
      permissions: ['dashboard', 'settings', 'system', 'change-password']
    };

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi lấy thông tin profile!'
    });
  }
});

// Logout admin
router.post('/logout', authenticateAdmin, (req, res) => {
  try {
    // Trong thực tế có thể thêm token vào blacklist
    res.json({
      success: true,
      message: 'Đăng xuất thành công!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi đăng xuất!'
    });
  }
});

module.exports = router;

// Admin data storage APIs
// Save data (JSON) with type and optional meta
router.post('/data', authenticateAdmin, (req, res) => {
  try {
    const { type, data, meta } = req.body || {};
    if (!data) {
      return res.status(400).json({ success: false, error: 'Thiếu data để lưu!' });
    }
    const result = saveAdminData(type || 'general', data, meta || {});
    res.json({ success: true, message: 'Lưu thành công', data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Không thể lưu data!' });
  }
});

// List data (optionally by type)
router.get('/data', authenticateAdmin, (req, res) => {
  try {
    const { type } = req.query;
    const items = listAdminData(type);
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Không thể lấy danh sách data!' });
  }
});

// Get one record
router.get('/data/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query;
    const item = getAdminData(id, type);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy!' });
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Không thể lấy data!' });
  }
});

// Delete one record
router.delete('/data/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query;
    const ok = deleteAdminData(id, type);
    if (!ok) return res.status(404).json({ success: false, error: 'Không tìm thấy!' });
    res.json({ success: true, message: 'Đã xóa!' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Không thể xóa data!' });
  }
});

