const fs = require('fs').promises;
const path = require('path');

const MAINTENANCE_FILE = path.join(__dirname, '..', 'data', 'maintenance.json');

// Đọc trạng thái bảo trì
async function getMaintenanceStatus() {
    try {
        const data = await fs.readFile(MAINTENANCE_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { enabled: false };
    }
}

// Ghi trạng thái bảo trì
async function setMaintenanceStatus(status) {
    await fs.writeFile(MAINTENANCE_FILE, JSON.stringify(status, null, 2));
}

// Middleware kiểm tra chế độ bảo trì
async function checkMaintenanceMode(req, res, next) {
    try {
        const maintenance = await getMaintenanceStatus();
        
        if (maintenance.enabled) {
            // Cho phép truy cập admin, API admin và API maintenance
            if (req.path.startsWith('/admin') || 
                req.path.startsWith('/api/admin') || 
                req.path.startsWith('/api/maintenance')) {
                return next();
            }
            
            // Cho phép truy cập static files
            if (req.path.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg)$/)) {
                return next();
            }
            
            // Trả về trang bảo trì
            return res.status(503).render('maintenance', {
                title: 'Hệ thống đang bảo trì',
                message: maintenance.message || 'Chúng tôi đang thực hiện bảo trì hệ thống. Vui lòng quay lại sau.',
                estimated_time: maintenance.estimated_time || null,
                contact_email: maintenance.contact_email || 'admin@example.com'
            });
        }
        
        next();
    } catch (error) {
        console.error('Error checking maintenance mode:', error);
        next();
    }
}

module.exports = { 
    checkMaintenanceMode, 
    getMaintenanceStatus, 
    setMaintenanceStatus 
};
