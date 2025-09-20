const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

// Đường dẫn đến file admin.json
const ADMIN_FILE = path.join(__dirname, '..', 'data', 'admin.json');

// Helper function để đọc dữ liệu admin
async function readAdminData() {
    try {
        const data = await fs.readFile(ADMIN_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading admin data:', error);
        return null;
    }
}

// Helper function để ghi dữ liệu admin
async function writeAdminData(data) {
    try {
        await fs.writeFile(ADMIN_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing admin data:', error);
        return false;
    }
}

// Helper function để log hoạt động
async function logActivity(type, data) {
    const adminData = await readAdminData();
    if (!adminData) return;

    const logEntry = {
        timestamp: new Date().toISOString(),
        type: type,
        data: data,
        ip: data.ip || 'unknown'
    };

    adminData.logs[`${type}_logs`].push(logEntry);
    
    // Giới hạn số lượng logs (giữ lại 1000 logs gần nhất)
    if (adminData.logs[`${type}_logs`].length > 1000) {
        adminData.logs[`${type}_logs`] = adminData.logs[`${type}_logs`].slice(-1000);
    }

    await writeAdminData(adminData);
}

// Middleware để ghi log truy cập
router.use((req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    // Ghi log bất đồng bộ để không block request
    logActivity('access', {
        ip: clientIP,
        method: req.method,
        url: req.url,
        userAgent: req.get('User-Agent')
    }).catch(err => {
        console.error('Error logging access:', err);
    });
    next();
});

// API lấy thống kê tổng quan
router.get('/stats', async (req, res) => {
    try {
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        // Cập nhật thời gian cuối
        adminData.stats.last_updated = new Date().toISOString();
        await writeAdminData(adminData);

        res.json({
            success: true,
            data: adminData.stats
        });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy thống kê' });
    }
});

// API lấy logs
router.get('/logs/:type', async (req, res) => {
    try {
        const { type } = req.params;
        const { limit = 50, offset = 0 } = req.query;
        
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        const logs = adminData.logs[`${type}_logs`] || [];
        const paginatedLogs = logs
            .slice(-limit - offset, -offset)
            .reverse();

        res.json({
            success: true,
            data: paginatedLogs,
            total: logs.length,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
    } catch (error) {
        console.error('Error getting logs:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy logs' });
    }
});

// API cập nhật cài đặt
router.put('/settings', async (req, res) => {
    try {
        const { settings } = req.body;
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        adminData.settings = { ...adminData.settings, ...settings };
        adminData.settings.last_updated = new Date().toISOString();

        await writeAdminData(adminData);
        
        // Cập nhật chế độ bảo trì nếu có thay đổi
        if (settings.maintenance_mode !== undefined) {
            try {
                const { setMaintenanceStatus } = require('../middleware/simple-maintenance');
                await setMaintenanceStatus({
                    enabled: settings.maintenance_mode,
                    message: settings.maintenance_message || adminData.settings.maintenance_message,
                    estimated_time: settings.maintenance_estimated_time || adminData.settings.maintenance_estimated_time,
                    contact_email: settings.contact_email || adminData.settings.contact_email
                });
            } catch (error) {
                console.error('Error updating maintenance mode:', error);
                // Không throw error để không làm fail toàn bộ request
            }
        }
        
        // Log thay đổi cài đặt
        await logActivity('admin', {
            action: 'settings_updated',
            changes: settings,
            ip: req.ip
        });

        res.json({
            success: true,
            message: 'Cài đặt đã được cập nhật'
        });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật cài đặt' });
    }
});

// API lấy cài đặt
router.get('/settings', async (req, res) => {
    try {
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        res.json({
            success: true,
            data: adminData.settings
        });
    } catch (error) {
        console.error('Error getting settings:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy cài đặt' });
    }
});

// API lấy thông tin hệ thống
router.get('/system', async (req, res) => {
    try {
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        
        // Cập nhật thông tin hệ thống
        const systemInfo = {
            ...adminData.system,
            uptime: uptime,
            uptime_formatted: formatUptime(uptime),
            memory_usage: {
                rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
                heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
                heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
                external: Math.round(memoryUsage.external / 1024 / 1024), // MB
                arrayBuffers: Math.round(memoryUsage.arrayBuffers / 1024 / 1024) // MB
            },
            node_version: process.version,
            platform: process.platform,
            arch: process.arch,
            pid: process.pid,
            cpu_usage: process.cpuUsage(),
            timestamp: new Date().toISOString(),
            start_time: adminData.system.start_time || new Date().toISOString()
        };

        // Cập nhật lại admin data với thông tin mới
        adminData.system = {
            ...adminData.system,
            uptime: uptime,
            memory_usage: memoryUsage.rss,
            node_version: process.version,
            last_updated: new Date().toISOString()
        };
        
        await writeAdminData(adminData);

        res.json({
            success: true,
            data: systemInfo
        });
    } catch (error) {
        console.error('Error getting system info:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy thông tin hệ thống' });
    }
});

// Helper function để format uptime
function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m ${secs}s`;
    } else if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

// API xóa logs cũ
router.delete('/logs/:type', async (req, res) => {
    try {
        const { type } = req.params;
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        adminData.logs[`${type}_logs`] = [];
        await writeAdminData(adminData);

        await logActivity('admin', {
            action: 'logs_cleared',
            log_type: type,
            ip: req.ip
        });

        res.json({
            success: true,
            message: `Đã xóa tất cả ${type} logs`
        });
    } catch (error) {
        console.error('Error clearing logs:', error);
        res.status(500).json({ error: 'Lỗi server khi xóa logs' });
    }
});

// API reset thống kê
router.post('/reset-stats', async (req, res) => {
    try {
        const adminData = await readAdminData();
        if (!adminData) {
            return res.status(500).json({ error: 'Không thể đọc dữ liệu admin' });
        }

        // Reset stats nhưng giữ logs
        adminData.stats = {
            total_downloads: 0,
            total_visits: 0,
            total_errors: 0,
            platforms: {
                youtube: 0,
                tiktok: 0,
                instagram: 0,
                facebook: 0,
                twitter: 0,
                soundcloud: 0
            },
            daily_stats: {},
            hourly_stats: {},
            last_updated: new Date().toISOString()
        };

        await writeAdminData(adminData);

        await logActivity('admin', {
            action: 'stats_reset',
            ip: req.ip
        });

        res.json({
            success: true,
            message: 'Thống kê đã được reset'
        });
    } catch (error) {
        console.error('Error resetting stats:', error);
        res.status(500).json({ error: 'Lỗi server khi reset thống kê' });
    }
});

// Export functions để sử dụng trong các routes khác
module.exports = {
    router,
    logActivity,
    readAdminData,
    writeAdminData
};