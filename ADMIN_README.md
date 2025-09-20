# 📊 Admin Dashboard - Media Downloader

## Tổng quan
Admin Dashboard là hệ thống quản lý và theo dõi hoạt động của Media Downloader, cho phép xem thống kê, quản lý logs, và cài đặt hệ thống.

## 🚀 Tính năng chính

### 1. Dashboard Tổng quan
- **Thống kê tổng quan**: Tổng downloads, visits, errors
- **Thống kê theo platform**: YouTube, TikTok, Instagram, Facebook, Twitter, SoundCloud
- **Biểu đồ trực quan**: Hiển thị dữ liệu dạng biểu đồ
- **Auto-refresh**: Tự động làm mới dữ liệu mỗi 30 giây

### 2. Quản lý Logs
- **Download logs**: Theo dõi các lượt tải xuống
- **Error logs**: Ghi lại các lỗi xảy ra
- **Access logs**: Theo dõi truy cập
- **Admin logs**: Ghi lại các thao tác admin

### 3. Cài đặt hệ thống
- **Chế độ bảo trì**: Bật/tắt chế độ bảo trì
- **Giới hạn downloads**: Thiết lập giới hạn downloads/ngày
- **Rate limiting**: Bật/tắt giới hạn tốc độ
- **Platform settings**: Quản lý các platform được hỗ trợ

### 4. Thông tin hệ thống
- **Uptime**: Thời gian hoạt động
- **Memory usage**: Sử dụng bộ nhớ
- **CPU usage**: Sử dụng CPU
- **Disk usage**: Sử dụng ổ đĩa

## 📁 Cấu trúc dữ liệu

### File `data/admin.json`
```json
{
  "stats": {
    "total_downloads": 0,
    "total_visits": 0,
    "total_errors": 0,
    "platforms": {
      "youtube": 0,
      "tiktok": 0,
      "instagram": 0,
      "facebook": 0,
      "twitter": 0,
      "soundcloud": 0
    },
    "daily_stats": {},
    "hourly_stats": {},
    "last_updated": null
  },
  "users": {
    "total_users": 0,
    "active_users": 0,
    "user_sessions": {}
  },
  "logs": {
    "download_logs": [],
    "error_logs": [],
    "access_logs": [],
    "admin_logs": []
  },
  "settings": {
    "maintenance_mode": false,
    "max_daily_downloads": 1000,
    "allowed_platforms": ["youtube", "tiktok", "instagram", "facebook", "twitter", "soundcloud"],
    "rate_limiting": {
      "enabled": true,
      "max_requests_per_hour": 100
    }
  },
  "system": {
    "uptime": 0,
    "memory_usage": 0,
    "cpu_usage": 0,
    "disk_usage": 0,
    "last_restart": null
  }
}
```

## 🔧 API Endpoints

### 1. Thống kê
- `GET /api/admin/stats` - Lấy thống kê tổng quan
- `POST /api/admin/reset-stats` - Reset thống kê

### 2. Logs
- `GET /api/admin/logs/:type` - Lấy logs theo loại
  - `download` - Download logs
  - `error` - Error logs
  - `access` - Access logs
  - `admin` - Admin logs
- `DELETE /api/admin/logs/:type` - Xóa logs theo loại

### 3. Cài đặt
- `GET /api/admin/settings` - Lấy cài đặt
- `PUT /api/admin/settings` - Cập nhật cài đặt

### 4. Hệ thống
- `GET /api/admin/system` - Lấy thông tin hệ thống

## 🎯 Cách sử dụng

### 1. Truy cập Admin Dashboard
```
http://localhost:3000/admin
```

### 2. Test Admin Dashboard
```
http://localhost:3000/test-admin.html
```

### 3. Các chức năng chính

#### Xem thống kê
1. Mở trang admin dashboard
2. Chọn tab "Tổng quan" để xem thống kê tổng quan
3. Chọn tab "Thống kê" để xem biểu đồ chi tiết

#### Quản lý logs
1. Chọn tab "Logs"
2. Xem các logs gần nhất
3. Có thể xóa logs cũ nếu cần

#### Cài đặt hệ thống
1. Chọn tab "Cài đặt"
2. Thay đổi các cài đặt mong muốn
3. Nhấn "Lưu cài đặt"

#### Xem thông tin hệ thống
1. Chọn tab "Hệ thống"
2. Xem thông tin uptime, memory, CPU

## 📊 Biểu đồ và Visualizations

### 1. Downloads Chart
- Biểu đồ đường thể hiện downloads theo ngày
- Hiển thị 7 ngày gần nhất
- So sánh downloads và visits

### 2. Visits Chart
- Biểu đồ cột thể hiện visits theo giờ
- Hiển thị 24 giờ trong ngày hiện tại
- Màu sắc gradient đẹp mắt

### 3. Platform Stats
- Thống kê theo từng platform
- Hiển thị icon và màu sắc đặc trưng
- Số lượng downloads cho mỗi platform

## 🔄 Auto-refresh và Real-time

### 1. Auto-refresh
- Dashboard tự động làm mới mỗi 30 giây
- Chỉ refresh khi đang ở tab "Tổng quan"
- Không làm gián đoạn người dùng

### 2. Real-time Logging
- Mọi hoạt động đều được ghi log tự động
- Logs được lưu vào `admin.json`
- Có thể xem logs real-time

## 📱 Responsive Design

### 1. Desktop
- Sidebar cố định bên trái
- Layout 2 cột cho dashboard
- Biểu đồ full-width

### 2. Mobile
- Sidebar có thể ẩn/hiện
- Layout 1 cột
- Touch-friendly buttons

## 🛠️ Customization

### 1. Thêm Platform mới
```javascript
// Trong admin.js
const platformInfo = {
  newplatform: { 
    name: 'New Platform', 
    icon: 'fab fa-icon', 
    color: '#color' 
  }
};
```

### 2. Thêm Chart mới
```javascript
// Trong admin.js
createNewChart(data) {
  // Implementation
}
```

### 3. Thêm API endpoint mới
```javascript
// Trong routes/admin.js
router.get('/new-endpoint', async (req, res) => {
  // Implementation
});
```

## 🔒 Bảo mật

### 1. Rate Limiting
- Giới hạn 100 requests/15 phút
- Có thể cấu hình trong settings

### 2. Input Validation
- Validate tất cả input
- Sanitize data trước khi lưu

### 3. Error Handling
- Xử lý lỗi gracefully
- Log tất cả errors

## 📈 Performance

### 1. Data Optimization
- Chỉ load dữ liệu cần thiết
- Pagination cho logs
- Lazy loading cho charts

### 2. Caching
- Cache stats data
- Invalidate cache khi cần

### 3. Memory Management
- Giới hạn số lượng logs
- Auto-cleanup old data

## 🐛 Troubleshooting

### 1. Lỗi thường gặp
- **Server không start**: Kiểm tra port 3000 có bị chiếm không
- **API không hoạt động**: Kiểm tra routes/admin.js
- **Charts không hiển thị**: Kiểm tra Chart.js CDN

### 2. Debug
- Mở Developer Tools
- Xem Console logs
- Kiểm tra Network requests

### 3. Reset
- Xóa file `data/admin.json`
- Restart server
- Dữ liệu sẽ được tạo lại

## 🚀 Deployment

### 1. Production
- Cập nhật CORS settings
- Cấu hình rate limiting
- Enable HTTPS

### 2. Monitoring
- Monitor memory usage
- Check logs regularly
- Backup admin.json

## 📝 Changelog

### v1.0.0
- ✅ Admin dashboard cơ bản
- ✅ Thống kê tổng quan
- ✅ Quản lý logs
- ✅ Cài đặt hệ thống
- ✅ Biểu đồ thống kê
- ✅ Responsive design

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.
