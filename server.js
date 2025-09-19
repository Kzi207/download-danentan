require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path = require('path');
const { createServer } = require('http');
const { cleanupOldData, SEVEN_DAYS_MS } = require('./utils/adminStorage');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware bảo mật
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            scriptSrcAttr: ["'unsafe-inline'"], // Cho phép inline event handlers
            imgSrc: ["'self'", "data:", "https:", "http:"],
            mediaSrc: ["'self'", "data:", "https:", "http:"],
            connectSrc: ["'self'", "https://niio-team.onrender.com"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: []
        }
    }
}));
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 100 // giới hạn 100 request mỗi IP
});
app.use(limiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'default-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production' }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/download', require('./routes/download'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/auth', require('./routes/auth'));

// Main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Admin login page
app.get('/admin-login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Có lỗi xảy ra!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Không tìm thấy trang!' });
});

// Tạo HTTP server với Node.js 22
const server = createServer(app);

// Graceful shutdown cho Node.js 22
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📊 Node.js version: ${process.version}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  // Schedule cleanup every 6 hours
  const intervalMs = 6 * 60 * 60 * 1000;
  setInterval(() => {
    try {
      const removed = cleanupOldData(SEVEN_DAYS_MS);
      if (removed > 0) {
        console.log(`🧹 Dọn dẹp admin data: đã xóa ${removed} bản ghi quá 7 ngày.`);
      }
    } catch (e) {
      console.error('Cleanup admin data error:', e);
    }
  }, intervalMs);
});
