# 🔧 Hướng dẫn sử dụng Chế độ Bảo trì

## Tổng quan
Chế độ bảo trì cho phép tạm thời chặn truy cập vào website để thực hiện bảo trì, cập nhật hoặc sửa chữa hệ thống.

## ✨ Tính năng

### 🎨 Trang bảo trì đẹp
- Giao diện hiện đại với hiệu ứng 3D
- Animation mượt mà và hấp dẫn
- Responsive design cho mọi thiết bị
- Countdown timer tự động refresh
- Thông tin liên hệ và thời gian dự kiến

### ⚙️ Điều khiển linh hoạt
- Bật/tắt chế độ bảo trì qua API
- Tùy chỉnh thông báo bảo trì
- Thiết lập thời gian dự kiến hoàn thành
- Cấu hình email liên hệ

### 🔒 Bảo mật
- Chặn tất cả truy cập thông thường
- Cho phép admin truy cập để quản lý
- Cho phép API maintenance hoạt động
- Cho phép static files (CSS, JS, images)

## 🚀 Cách sử dụng

### 1. Bật chế độ bảo trì

#### Qua API:
```bash
curl -X POST http://localhost:3000/api/maintenance/enable \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hệ thống đang bảo trì. Vui lòng quay lại sau 2 giờ.",
    "estimated_time": "2 giờ",
    "contact_email": "admin@example.com"
  }'
```

#### Qua PowerShell:
```powershell
$body = @{
    message = "Hệ thống đang bảo trì. Vui lòng quay lại sau 2 giờ."
    estimated_time = "2 giờ"
    contact_email = "admin@example.com"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/maintenance/enable" -Method POST -Body $body -ContentType "application/json"
```

### 2. Tắt chế độ bảo trì

#### Qua API:
```bash
curl -X POST http://localhost:3000/api/maintenance/disable
```

#### Qua PowerShell:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/maintenance/disable" -Method POST
```

### 3. Kiểm tra trạng thái

#### Qua API:
```bash
curl http://localhost:3000/api/maintenance/status
```

#### Qua PowerShell:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/maintenance/status"
```

## 🎯 API Endpoints

### GET `/api/maintenance/status`
Lấy trạng thái hiện tại của chế độ bảo trì.

**Response:**
```json
{
  "success": true,
  "data": {
    "enabled": false
  }
}
```

### POST `/api/maintenance/enable`
Bật chế độ bảo trì.

**Request Body:**
```json
{
  "message": "Thông báo bảo trì",
  "estimated_time": "Thời gian dự kiến",
  "contact_email": "email@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Chế độ bảo trì đã được bật"
}
```

### POST `/api/maintenance/disable`
Tắt chế độ bảo trì.

**Response:**
```json
{
  "success": true,
  "message": "Chế độ bảo trì đã được tắt"
}
```

## 🎨 Tùy chỉnh giao diện

### File template: `views/maintenance.ejs`
- Chỉnh sửa HTML và CSS
- Thêm logo hoặc branding
- Tùy chỉnh màu sắc và font chữ
- Thêm thông tin liên hệ

### Các biến có sẵn:
- `<%= title %>` - Tiêu đề trang
- `<%= message %>` - Thông báo bảo trì
- `<%= estimated_time %>` - Thời gian dự kiến
- `<%= contact_email %>` - Email liên hệ

## 🔧 Cấu hình nâng cao

### File cấu hình: `data/maintenance.json`
```json
{
  "enabled": false,
  "message": "Thông báo mặc định",
  "estimated_time": null,
  "contact_email": "admin@example.com"
}
```

### Middleware: `middleware/simple-maintenance.js`
- Tùy chỉnh logic kiểm tra
- Thêm điều kiện ngoại lệ
- Cấu hình thời gian cache

## 📱 Responsive Design

### Desktop
- Layout 2 cột
- Hiệu ứng 3D khi di chuột
- Animation mượt mà

### Mobile
- Layout 1 cột
- Touch-friendly buttons
- Font size tối ưu

## ⚡ Performance

### Tối ưu hóa
- Lazy loading cho animations
- CSS và JS được minify
- CDN cho Font Awesome

### Caching
- Static files được cache
- API responses được cache
- Browser caching headers

## 🛠️ Troubleshooting

### Lỗi thường gặp

#### 1. Không thể tắt chế độ bảo trì
**Nguyên nhân:** API maintenance bị chặn
**Giải pháp:** Kiểm tra middleware có cho phép `/api/maintenance` không

#### 2. Trang bảo trì không hiển thị
**Nguyên nhân:** Template EJS không tồn tại
**Giải pháp:** Kiểm tra file `views/maintenance.ejs`

#### 3. CSS không load
**Nguyên nhân:** Static files bị chặn
**Giải pháp:** Kiểm tra regex pattern cho static files

### Debug

#### Kiểm tra trạng thái:
```bash
curl http://localhost:3000/api/maintenance/status
```

#### Kiểm tra logs:
```bash
tail -f logs/server.log
```

#### Test local:
```bash
# Bật bảo trì
curl -X POST http://localhost:3000/api/maintenance/enable

# Test trang chủ (sẽ hiển thị trang bảo trì)
curl http://localhost:3000/

# Tắt bảo trì
curl -X POST http://localhost:3000/api/maintenance/disable
```

## 🚀 Deployment

### Production
1. Cấu hình reverse proxy (Nginx)
2. Thiết lập SSL certificate
3. Cấu hình rate limiting
4. Monitor logs và performance

### Staging
1. Test chế độ bảo trì
2. Kiểm tra responsive design
3. Test API endpoints
4. Verify admin access

## 📊 Monitoring

### Metrics
- Thời gian bảo trì
- Số lượng requests bị chặn
- Error rates
- User experience

### Alerts
- Email notification khi bật bảo trì
- Slack notification cho team
- SMS alert cho admin

## 🔐 Security

### Best Practices
- Chỉ admin mới có thể bật/tắt
- Log tất cả thao tác bảo trì
- Rate limiting cho API
- Input validation

### Access Control
- IP whitelist cho admin
- Authentication required
- Session timeout
- Audit trail

## 📝 Changelog

### v1.0.0
- ✅ Chế độ bảo trì cơ bản
- ✅ Trang bảo trì đẹp
- ✅ API điều khiển
- ✅ Responsive design
- ✅ Admin access control

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch
3. Implement changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.

---

## 🎯 Quick Start

1. **Bật bảo trì:**
   ```bash
   curl -X POST http://localhost:3000/api/maintenance/enable \
     -H "Content-Type: application/json" \
     -d '{"message":"Bảo trì hệ thống","estimated_time":"1 giờ"}'
   ```

2. **Kiểm tra:**
   ```bash
   curl http://localhost:3000/  # Sẽ hiển thị trang bảo trì
   ```

3. **Tắt bảo trì:**
   ```bash
   curl -X POST http://localhost:3000/api/maintenance/disable
   ```

4. **Kiểm tra lại:**
   ```bash
   curl http://localhost:3000/  # Sẽ hiển thị trang chủ bình thường
   ```

Chế độ bảo trì đã sẵn sàng sử dụng! 🎉
