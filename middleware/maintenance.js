const { readAdminData } = require('../routes/admin');

// Middleware kiểm tra chế độ bảo trì
async function checkMaintenanceMode(req, res, next) {
    try {
        const adminData = await readAdminData();
        
        // Nếu không đọc được dữ liệu admin, cho phép truy cập
        if (!adminData) {
            return next();
        }

        // Kiểm tra chế độ bảo trì
        if (adminData.settings && adminData.settings.maintenance_mode) {
            // Cho phép truy cập admin và API admin
            if (req.path.startsWith('/admin') || req.path.startsWith('/api/admin')) {
                return next();
            }
            
            // Cho phép truy cập static files (CSS, JS, images)
            if (req.path.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg)$/)) {
                return next();
            }
            
            // Trả về trang bảo trì cho tất cả các route khác
            return res.status(503).render('maintenance', {
                title: 'Hệ thống đang bảo trì',
                message: adminData.settings.maintenance_message || 'Chúng tôi đang thực hiện bảo trì hệ thống. Vui lòng quay lại sau.',
                estimated_time: adminData.settings.maintenance_estimated_time || null,
                contact_email: adminData.settings.contact_email || 'admin@example.com'
            });
        }
        
        next();
    } catch (error) {
        console.error('Error checking maintenance mode:', error);
        // Nếu có lỗi, cho phép truy cập bình thường
        next();
    }
}

module.exports = { checkMaintenanceMode };
