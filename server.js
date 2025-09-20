require('dotenv').config();

// Khắc phục lỗi OOM của undici/llhttp WebAssembly trên hosting CloudLinux
// - Tắt WASM parser của undici
// - Tắt experimental global fetch của Node (vì app dùng axios)
if (!process.env.UNDICI_NO_WASM) {
  process.env.UNDICI_NO_WASM = '1';
}
if (!process.env.LLHTTP_FORCE_DISABLE_WASM) {
  process.env.LLHTTP_FORCE_DISABLE_WASM = '1';
}
if (!process.env.NODE_OPTIONS || !process.env.NODE_OPTIONS.includes('--no-experimental-fetch')) {
  process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} --no-experimental-fetch`.trim();
}

// Ngăn dùng fetch toàn cục của undici (chúng ta dùng axios/http)
try { globalThis.fetch = undefined; } catch (_) {}
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path = require('path');
const { createServer } = require('http');
const { cleanupOldData, SEVEN_DAYS_MS } = require('./utils/adminStorage');
const { checkMaintenanceMode } = require('./middleware/simple-maintenance');

const app = express();
const PORT = process.env.PORT || 3000;

// Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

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

// Middleware bảo trì (phải đặt trước static files)
app.use(checkMaintenanceMode);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/download', require('./routes/download'));
app.use('/api/admin', require('./routes/admin').router);
app.use('/api/auth', require('./routes/auth'));

// Maintenance control API
const { getMaintenanceStatus, setMaintenanceStatus } = require('./middleware/simple-maintenance');

app.get('/api/maintenance/status', async (req, res) => {
    try {
        const status = await getMaintenanceStatus();
        res.json({ success: true, data: status });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi lấy trạng thái bảo trì' });
    }
});

app.post('/api/maintenance/enable', async (req, res) => {
    try {
        const { message, estimated_time, contact_email } = req.body;
        await setMaintenanceStatus({
            enabled: true,
            message: message || 'Hệ thống đang bảo trì. Vui lòng quay lại sau.',
            estimated_time: estimated_time || null,
            contact_email: contact_email || 'admin@example.com'
        });
        res.json({ success: true, message: 'Chế độ bảo trì đã được bật' });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi bật chế độ bảo trì' });
    }
});

app.post('/api/maintenance/disable', async (req, res) => {
    try {
        await setMaintenanceStatus({ enabled: false });
        res.json({ success: true, message: 'Chế độ bảo trì đã được tắt' });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi khi tắt chế độ bảo trì' });
    }
});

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
