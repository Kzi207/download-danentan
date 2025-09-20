// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.startAutoRefresh();
    }

    setupEventListeners() {
    // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Settings form
        document.getElementById('settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettings();
        });

        // Mobile menu toggle
        if (window.innerWidth <= 768) {
            this.setupMobileMenu();
        }
    }

    setupMobileMenu() {
        const sidebar = document.getElementById('sidebar');
        const toggleBtn = document.createElement('button');
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.className = 'btn btn-primary';
        toggleBtn.style.position = 'fixed';
        toggleBtn.style.top = '20px';
        toggleBtn.style.left = '20px';
        toggleBtn.style.zIndex = '1001';
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
        document.body.appendChild(toggleBtn);
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionName).classList.add('active');

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Update page title
        const titles = {
            dashboard: 'Tổng quan',
            stats: 'Thống kê',
            logs: 'Logs',
            settings: 'Cài đặt',
            system: 'Hệ thống'
        };
        document.getElementById('page-title').textContent = titles[sectionName];

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    async loadSectionData(sectionName) {
        switch (sectionName) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'stats':
                await this.loadStatsData();
                break;
            case 'logs':
                await this.loadLogsData();
                break;
            case 'settings':
                await this.loadSettingsData();
                break;
            case 'system':
                await this.loadSystemData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (data.success) {
                this.updateDashboardCards(data.data);
                this.updatePlatformStats(data.data.platforms);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showError('Không thể tải dữ liệu dashboard');
        }
    }

    updateDashboardCards(stats) {
        document.getElementById('total-downloads').textContent = stats.total_downloads || 0;
        document.getElementById('total-visits').textContent = stats.total_visits || 0;
        document.getElementById('total-errors').textContent = stats.total_errors || 0;
        document.getElementById('total-platforms').textContent = Object.keys(stats.platforms || {}).length;

        // Calculate changes (simplified)
        document.getElementById('downloads-change').textContent = '+0%';
        document.getElementById('visits-change').textContent = '+0%';
        document.getElementById('errors-change').textContent = '+0%';
    }

    updatePlatformStats(platforms) {
        const container = document.getElementById('platform-stats');
        container.innerHTML = '';

        const platformInfo = {
            youtube: { name: 'YouTube', icon: 'fab fa-youtube', color: '#ff0000' },
            tiktok: { name: 'TikTok', icon: 'fab fa-tiktok', color: '#000000' },
            instagram: { name: 'Instagram', icon: 'fab fa-instagram', color: '#e4405f' },
            facebook: { name: 'Facebook', icon: 'fab fa-facebook', color: '#1877f2' },
            twitter: { name: 'Twitter', icon: 'fab fa-twitter', color: '#1da1f2' },
            soundcloud: { name: 'SoundCloud', icon: 'fab fa-soundcloud', color: '#ff5500' }
        };

        Object.entries(platforms || {}).forEach(([platform, count]) => {
            const info = platformInfo[platform] || { name: platform, icon: 'fas fa-globe', color: '#666' };
            
            const item = document.createElement('div');
            item.className = 'platform-item';
            item.innerHTML = `
                <div class="platform-icon" style="background-color: ${info.color}">
                    <i class="${info.icon}"></i>
                </div>
                <div class="platform-info">
                    <div class="platform-name">${info.name}</div>
                    <div class="platform-count">${count} downloads</div>
                </div>
            `;
            container.appendChild(item);
        });
    }

    async loadStatsData() {
        try {
            const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (data.success) {
                this.createCharts(data.data);
            }
        } catch (error) {
            console.error('Error loading stats data:', error);
            this.showError('Không thể tải dữ liệu thống kê');
        }
    }

    createCharts(stats) {
        // Downloads chart
        this.createDownloadsChart(stats.daily_stats);
        
        // Visits chart
        this.createVisitsChart(stats.hourly_stats);
    }

    createDownloadsChart(dailyStats) {
        const ctx = document.getElementById('downloads-chart').getContext('2d');
        
        const labels = Object.keys(dailyStats).slice(-7); // Last 7 days
        const downloads = labels.map(date => dailyStats[date]?.downloads || 0);
        const visits = labels.map(date => dailyStats[date]?.visits || 0);

        if (this.charts.downloads) {
            this.charts.downloads.destroy();
        }

        this.charts.downloads = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Downloads',
                    data: downloads,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Visits',
                    data: visits,
                    borderColor: '#f093fb',
                    backgroundColor: 'rgba(240, 147, 251, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createVisitsChart(hourlyStats) {
        const ctx = document.getElementById('visits-chart').getContext('2d');
        
        const today = new Date().toISOString().split('T')[0];
        const todayStats = hourlyStats[today] || {};
        
        const labels = Array.from({length: 24}, (_, i) => `${i}:00`);
        const visits = labels.map((_, hour) => todayStats[hour]?.visits || 0);

        if (this.charts.visits) {
            this.charts.visits.destroy();
        }

        this.charts.visits = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Visits',
                    data: visits,
                    backgroundColor: 'rgba(102, 126, 234, 0.8)',
                    borderColor: '#667eea',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    async loadLogsData() {
        try {
            const response = await fetch('/api/admin/logs/download?limit=50');
        const data = await response.json();
        
        if (data.success) {
                this.updateLogsTable(data.data);
            }
        } catch (error) {
            console.error('Error loading logs data:', error);
            this.showError('Không thể tải dữ liệu logs');
        }
    }

    updateLogsTable(logs) {
        const tbody = document.getElementById('logs-table');
        tbody.innerHTML = '';

        logs.forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${new Date(log.timestamp).toLocaleString('vi-VN')}</td>
                <td><span class="badge badge-${log.type}">${log.type}</span></td>
                <td>${log.data.action || 'N/A'}</td>
                <td>${log.data.platform || 'N/A'}</td>
                <td>${log.data.ip || 'N/A'}</td>
                <td>${log.data.title || log.data.error || 'N/A'}</td>
            `;
            tbody.appendChild(row);
        });
    }

    async loadSettingsData() {
        try {
            const response = await fetch('/api/admin/settings');
        const data = await response.json();
        
        if (data.success) {
                this.updateSettingsForm(data.data);
            }
        } catch (error) {
            console.error('Error loading settings data:', error);
            this.showError('Không thể tải cài đặt');
        }
    }

    updateSettingsForm(settings) {
        document.getElementById('maintenance-mode').checked = settings.maintenance_mode || false;
        document.getElementById('maintenance-message').value = settings.maintenance_message || '';
        document.getElementById('maintenance-estimated-time').value = settings.maintenance_estimated_time || '';
        document.getElementById('contact-email').value = settings.contact_email || '';
        document.getElementById('max-daily-downloads').value = settings.max_daily_downloads || 1000;
        document.getElementById('rate-limiting').checked = settings.rate_limiting?.enabled || false;
    }

    async saveSettings() {
        const settings = {
            maintenance_mode: document.getElementById('maintenance-mode').checked,
            maintenance_message: document.getElementById('maintenance-message').value,
            maintenance_estimated_time: document.getElementById('maintenance-estimated-time').value,
            contact_email: document.getElementById('contact-email').value,
            max_daily_downloads: parseInt(document.getElementById('max-daily-downloads').value),
            rate_limiting: {
                enabled: document.getElementById('rate-limiting').checked,
                max_requests_per_hour: 100
            }
        };
    
    try {
        const response = await fetch('/api/admin/settings', {
                method: 'PUT',
            headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ settings })
        });
        
        const data = await response.json();
        if (data.success) {
                this.showSuccess('Cài đặt đã được lưu');
        } else {
                this.showError('Lỗi khi lưu cài đặt');
        }
    } catch (error) {
            console.error('Error saving settings:', error);
            this.showError('Lỗi khi lưu cài đặt');
        }
    }

    async loadSystemData() {
        try {
            const response = await fetch('/api/admin/system');
        const data = await response.json();

            if (data.success) {
                this.updateSystemInfo(data.data);
            }
        } catch (error) {
            console.error('Error loading system data:', error);
            this.showError('Không thể tải thông tin hệ thống');
        }
    }

    updateSystemInfo(systemInfo) {
        // Uptime
        document.getElementById('system-uptime').textContent = 
            Math.floor(systemInfo.uptime || 0) + 's';
        document.getElementById('uptime-formatted').textContent = 
            systemInfo.uptime_formatted || 'N/A';

        // Memory Usage
        const memoryUsage = systemInfo.memory_usage || {};
        document.getElementById('memory-usage').textContent = 
            (memoryUsage.rss || 0) + ' MB';
        document.getElementById('memory-details').textContent = 
            `Heap: ${memoryUsage.heapUsed || 0}MB / ${memoryUsage.heapTotal || 0}MB`;

        // Node.js Version
        document.getElementById('node-version').textContent = 
            systemInfo.node_version || 'N/A';
        document.getElementById('platform-info').textContent = 
            `${systemInfo.platform || 'N/A'} (${systemInfo.arch || 'N/A'})`;

        // Process Info
        document.getElementById('process-pid').textContent = 
            systemInfo.pid || 'N/A';
        const startTime = systemInfo.start_time ? 
            new Date(systemInfo.start_time).toLocaleString('vi-VN') : 'N/A';
        document.getElementById('start-time').textContent = startTime;

        // Detailed System Info
        document.getElementById('platform').textContent = systemInfo.platform || 'N/A';
        document.getElementById('architecture').textContent = systemInfo.arch || 'N/A';
        document.getElementById('memory-rss').textContent = (memoryUsage.rss || 0) + ' MB';
        document.getElementById('heap-total').textContent = (memoryUsage.heapTotal || 0) + ' MB';
        document.getElementById('heap-used').textContent = (memoryUsage.heapUsed || 0) + ' MB';
        document.getElementById('external-memory').textContent = (memoryUsage.external || 0) + ' MB';
    }

    startAutoRefresh() {
        // Refresh data every 30 seconds
        setInterval(() => {
            if (this.currentSection === 'dashboard') {
                this.loadDashboardData();
            } else if (this.currentSection === 'system') {
                this.loadSystemData();
            }
        }, 30000);
    }

    async refreshData() {
        await this.loadSectionData(this.currentSection);
        this.showSuccess('Dữ liệu đã được làm mới');
    }

    async resetStats() {
        if (confirm('Bạn có chắc chắn muốn reset tất cả thống kê?')) {
            try {
                const response = await fetch('/api/admin/reset-stats', {
                    method: 'POST'
                });

                const data = await response.json();
                if (data.success) {
                    this.showSuccess('Thống kê đã được reset');
                    this.loadDashboardData();
                } else {
                    this.showError('Lỗi khi reset thống kê');
                }
            } catch (error) {
                console.error('Error resetting stats:', error);
                this.showError('Lỗi khi reset thống kê');
            }
        }
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
        color: white;
            font-weight: 600;
        z-index: 10000;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
    `;
        toast.textContent = message;
    document.body.appendChild(toast);
    
        setTimeout(() => {
            toast.remove();
    }, 3000);
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.adminDashboard = new AdminDashboard();
});

// Global functions for buttons
function refreshData() {
    window.adminDashboard.refreshData();
}

function resetStats() {
    window.adminDashboard.resetStats();
}