// Admin Panel JavaScript

// Global variables
let adminToken = localStorage.getItem('adminToken');
let currentSection = 'dashboard';

// DOM Elements
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.querySelector('.sidebar');
const loginModal = document.getElementById('loginModal');
const logoutBtn = document.getElementById('logoutBtn');
const navItems = document.querySelectorAll('.nav-item[data-section]');
const sections = document.querySelectorAll('.section');
const pageTitle = document.getElementById('pageTitle');
const adminUsername = document.getElementById('adminUsername');

// Event Listeners
document.addEventListener('DOMContentLoaded', init);
sidebarToggle.addEventListener('click', toggleSidebar);
logoutBtn.addEventListener('click', logout);

// Initialize admin panel
function init() {
    if (!adminToken) {
        showLoginModal();
    } else {
        verifyToken();
    }
    
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            showSection(section);
        });
    });
}

// Show login modal
function showLoginModal() {
    loginModal.style.display = 'block';
}

// Hide login modal
function hideLoginModal() {
    loginModal.style.display = 'none';
}

// Login function
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    if (!username || !password) {
        errorDiv.textContent = 'Vui lòng nhập đầy đủ thông tin!';
        return;
    }
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            adminToken = data.token;
            localStorage.setItem('adminToken', adminToken);
            hideLoginModal();
            loadDashboard();
        } else {
            errorDiv.textContent = data.error || 'Đăng nhập thất bại!';
        }
    } catch (error) {
        errorDiv.textContent = 'Không thể kết nối đến server!';
    }
}

// Verify token
async function verifyToken() {
    try {
        const response = await fetch('/api/auth/verify', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            adminUsername.textContent = data.user.username;
            loadDashboard();
        } else {
            localStorage.removeItem('adminToken');
            showLoginModal();
        }
    } catch (error) {
        localStorage.removeItem('adminToken');
        showLoginModal();
    }
}

// Load dashboard
async function loadDashboard() {
    try {
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateDashboardStats(data.data);
        }

        // Load system info for quick stats
        const sysRes = await fetch('/api/admin/system', {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const sysData = await sysRes.json();
        if (sysData.success) {
            const info = sysData.data;
            document.getElementById('dashNodeVersion').textContent = info.nodeVersion || '-';
            const mem = info.memoryUsage || {};
            document.getElementById('dashMemory').textContent = formatBytes(mem.heapUsed) || '-';
            document.getElementById('dashUptime').textContent = formatUptime((info.uptime || 0));
        }
    } catch (error) {
        console.error('Lỗi tải dashboard:', error);
    }
}

// Update dashboard stats
function updateDashboardStats(stats) {
    document.getElementById('totalDownloads').textContent = stats.totalDownloads || 0;
    document.getElementById('todayDownloads').textContent = stats.todayDownloads || 0;
    document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
    document.getElementById('systemStatus').textContent = stats.systemStatus || 'Online';
}

// Show section
function showSection(sectionName) {
    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation active state
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const sectionTitles = {
        dashboard: 'Dashboard',
        stats: 'Thống kê',
        system: 'Hệ thống',
        settings: 'Cài đặt'
    };
    
    pageTitle.textContent = sectionTitles[sectionName] || 'Dashboard';
    currentSection = sectionName;
    
    // Load section specific data
    switch (sectionName) {
        case 'stats':
            loadStats();
            break;
        case 'system':
            loadSystemInfo();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// Load stats
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update stats table (placeholder for now)
            const tableBody = document.getElementById('downloadsTable');
            tableBody.innerHTML = '<tr><td colspan="4">Không có dữ liệu</td></tr>';
        }
    } catch (error) {
        console.error('Lỗi tải thống kê:', error);
    }
}

// Load system info
async function loadSystemInfo() {
    try {
        const response = await fetch('/api/admin/system', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateSystemInfo(data.data);
        }
    } catch (error) {
        console.error('Lỗi tải thông tin hệ thống:', error);
    }
}

// Update system info
function updateSystemInfo(systemInfo) {
    document.getElementById('nodeVersion').textContent = systemInfo.nodeVersion || '-';
    document.getElementById('platform').textContent = systemInfo.platform || '-';
    document.getElementById('environment').textContent = systemInfo.environment || '-';
    
    // Memory info
    const memory = systemInfo.memoryUsage || {};
    document.getElementById('memoryRSS').textContent = formatBytes(memory.rss) || '-';
    document.getElementById('memoryHeap').textContent = formatBytes(memory.heapUsed) || '-';
    document.getElementById('memoryExternal').textContent = formatBytes(memory.external) || '-';
    
    // Uptime
    const uptime = systemInfo.uptime || 0;
    document.getElementById('uptime').textContent = formatUptime(uptime);
    
    const startTime = new Date(Date.now() - (uptime * 1000));
    document.getElementById('startTime').textContent = startTime.toLocaleString('vi-VN');
}

// Load settings
async function loadSettings() {
    try {
        const response = await fetch('/api/admin/settings', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateSettingsForm(data.data);
        }
    } catch (error) {
        console.error('Lỗi tải cài đặt:', error);
    }
}

// Update settings form
function updateSettingsForm(settings) {
    document.getElementById('maxFileSize').value = settings.maxFileSize || 100;
    document.getElementById('rateLimit').value = settings.rateLimit || 100;
    
    // Update format checkboxes
    const formats = settings.allowedFormats || ['mp4', 'mp3'];
    document.getElementById('formatMp4').checked = formats.includes('mp4');
    document.getElementById('formatMp3').checked = formats.includes('mp3');
    document.getElementById('formatWebm').checked = formats.includes('webm');
}

// Save settings
async function saveSettings() {
    const maxFileSize = document.getElementById('maxFileSize').value;
    const rateLimit = document.getElementById('rateLimit').value;
    
    const allowedFormats = [];
    if (document.getElementById('formatMp4').checked) allowedFormats.push('mp4');
    if (document.getElementById('formatMp3').checked) allowedFormats.push('mp3');
    if (document.getElementById('formatWebm').checked) allowedFormats.push('webm');
    
    try {
        const response = await fetch('/api/admin/settings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                maxFileSize: parseInt(maxFileSize),
                rateLimit: parseInt(rateLimit),
                allowedFormats
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Cài đặt đã được lưu thành công!');
        } else {
            showToast('Lỗi khi lưu cài đặt!', 'error');
        }
    } catch (error) {
        showToast('Không thể kết nối đến server!', 'error');
    }
}

// Change admin password
async function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const msg = document.getElementById('changePasswordMessage');
    msg.textContent = '';

    if (!currentPassword || !newPassword || !confirmPassword) {
        msg.textContent = 'Vui lòng nhập đầy đủ thông tin!';
        return;
    }
    if (newPassword.length < 6) {
        msg.textContent = 'Mật khẩu mới phải có ít nhất 6 ký tự!';
        return;
    }
    if (newPassword !== confirmPassword) {
        msg.textContent = 'Mật khẩu xác nhận không khớp!';
        return;
    }

    try {
        const response = await fetch('/api/auth/change-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
        });
        const data = await response.json();
        if (response.ok && data.success) {
            showToast('Đổi mật khẩu thành công!');
            // Clear inputs
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
            msg.textContent = '';
        } else {
            msg.textContent = data.error || 'Không thể đổi mật khẩu!';
        }
    } catch (error) {
        msg.textContent = 'Không thể kết nối đến server!';
    }
}

// Refresh stats
function refreshStats() {
    loadStats();
    showToast('Đã làm mới thống kê!');
}

// Show system info
function showSystemInfo() {
    showSection('system');
}

// Refresh system info
function refreshSystemInfo() {
    loadSystemInfo();
    showToast('Đã làm mới thông tin hệ thống!');
}

// Export stats
function exportStats() {
    // Placeholder for export functionality
    showToast('Tính năng xuất báo cáo sẽ được phát triển sau!');
}

// Toggle sidebar (mobile)
function toggleSidebar() {
    sidebar.classList.toggle('open');
}

// Logout
async function logout() {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
    } catch (error) {
        console.error('Lỗi đăng xuất:', error);
    }
    
    localStorage.removeItem('adminToken');
    adminToken = null;
    showLoginModal();
}

// Utility functions
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) {
        return `${days} ngày ${hours} giờ ${minutes} phút`;
    } else if (hours > 0) {
        return `${hours} giờ ${minutes} phút`;
    } else {
        return `${minutes} phút`;
    }
}

// Toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (loginModal.style.display === 'block') {
            hideLoginModal();
        }
    }
    
    // Ctrl/Cmd + K to focus search (if implemented)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Focus search functionality
    }
});

// Auto-refresh dashboard every 30 seconds
setInterval(() => {
    if (currentSection === 'dashboard' && adminToken) {
        loadDashboard();
    }
}, 30000);

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) {
        sidebar.classList.remove('open');
    }
});

// Click outside modal to close
window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        hideLoginModal();
    }
});
