# 🎬 Media Downloader Pro

[![Status](https://img.shields.io/badge/status-active-success.svg)](https://github.com)
[![Node](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.x-black?logo=express&logoColor=white)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Made with Love](https://img.shields.io/badge/Made%20with-💙-ff69b4.svg)](#)

> Tải Video & Ảnh từ TikTok, YouTube, Instagram, Facebook, Twitter, Pinterest, Vimeo, Dailymotion, Twitch – miễn phí, nhanh, UI hiện đại, bảo mật tốt.

## 🚀 Tính năng

- ✅ Tải video TikTok với chất lượng cao, không watermark
- ✅ **Tải ảnh TikTok với độ phân giải cao - hiển thị tất cả ảnh có thể tải**
- ✅ **Mỗi ảnh có nút tải riêng biệt**
- ✅ Hỗ trợ audio nền cho ảnh TikTok
- ✅ Tải video YouTube ở định dạng MP4 720p
- ✅ Chuyển đổi video thành MP3
- ✅ **Video Player tích hợp - xem trước video trước khi tải**
- ✅ **Video có thể phát được với controls đầy đủ**
- ✅ **Tải xuống tự động với tên file cụ thể (kzi.mp4, kzi.mp3)**
- ✅ **Xử lý lỗi video thông minh**
- ✅ **Chế độ sáng/tối thông minh**
- ✅ **Responsive design tối ưu cho PC và điện thoại**
- ✅ Hiển thị thông tin media chi tiết (thumbnail, tác giả, thời lượng, kích thước, độ phân giải)
- ✅ Giao diện responsive đẹp mắt
- ✅ Admin panel quản lý hệ thống
- ✅ Hỗ trợ hosting cPanel
- ✅ Rate limiting và bảo mật
- ✅ API tích hợp với niio-team.onrender.com
- ✅ Copy link tải xuống clipboard
- ✅ Tự động phát hiện loại media (video/ảnh)

## 🛠️ Yêu cầu hệ thống

- Node.js 22.x
- NPM hoặc Yarn
- Hosting hỗ trợ Node.js (cPanel, VPS, etc.)

## 📦 Cài đặt

### 1. Clone repository
```bash
git clone <repository-url>
cd media-downloader
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Tạo file môi trường
```bash
cp env.example .env
```

Chỉnh sửa file `.env`:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/media-downloader
JWT_SECRET=your-secret-key-here
SESSION_SECRET=your-session-secret-here
NODE_ENV=development
```

### 4. Khởi chạy ứng dụng
```bash
# Development
npm start
```

Ứng dụng sẽ chạy tại: `http://localhost:3000`

## 🌐 Cách sử dụng

### Trang chủ
1. Truy cập trang chủ
2. Dán URL video/ảnh TikTok hoặc YouTube
3. **Nhấn "Tải Media" - không cần chọn format trước**
4. **Hệ thống tự động phát hiện loại media:**
   - **Nếu là ảnh:** Hiển thị tất cả ảnh có thể tải, mỗi ảnh có nút tải riêng
   - **Nếu là video:** Hiển thị video player để xem trước và nút tải MP4/MP3
5. Xem thông tin media chi tiết và tải xuống

### **Video Player hoạt động**
- **Controls đầy đủ:** Play, pause, volume, fullscreen
- **Xem trước video:** Trước khi quyết định tải
- **Thumbnail poster:** Hiển thị ảnh preview
- **Xử lý lỗi:** Thông báo rõ ràng nếu video không phát được

### **Tải xuống tự động**
- **Tên file cụ thể:** `kzi_1234567890.mp4`, `kzi_1234567890.mp3`
- **Tải trực tiếp:** Không cần copy link
- **Thông báo:** Toast notification khi bắt đầu tải
- **Tên file ảnh:** `kzi_image_1_1234567890.jpg`

### **Chế độ sáng/tối**
- **Nút toggle:** Góc phải header (☀️/🌙)
- **Tự động lưu:** Lưu preference vào localStorage
- **Chuyển đổi mượt mà:** Animation smooth khi thay đổi theme

### Admin Panel
1. Truy cập `/admin-login`
2. Đăng nhập với:
   - **Username:** `admin`
   - **Password:** `admin`
3. Quản lý hệ thống qua các tab:
   - **Dashboard:** Thống kê tổng quan
   - **Thống kê:** Chi tiết tải xuống
   - **Hệ thống:** Thông tin server
   - **Cài đặt:** Cấu hình hệ thống

## 🔧 Cấu trúc dự án

```
media-downloader/
├── public/                 # Frontend files
│   ├── index.html         # Trang chủ
│   ├── admin.html         # Admin panel
│   ├── style.css          # CSS chính với CSS variables
│   ├── admin.css          # CSS admin
│   ├── script.js          # JavaScript chính
│   └── admin.js           # JavaScript admin
├── routes/                 # API routes
│   ├── download.js        # Xử lý tải media
│   ├── auth.js            # Xác thực admin
│   └── admin.js           # Admin API
├── server.js              # Server chính
├── package.json           # Dependencies
├── env.example            # Môi trường mẫu
└── README.md              # Hướng dẫn
```

## 🔌 API Endpoints

### Download API
- `POST /api/download/video` - Tải video/ảnh
- `GET /api/download/info` - Lấy thông tin media

### Auth API
- `POST /api/auth/login` - Đăng nhập admin
- `GET /api/auth/verify` - Xác thực token
- `POST /api/auth/logout` - Đăng xuất

### Admin API
- `GET /api/admin/stats` - Thống kê hệ thống
- `GET /api/admin/system` - Thông tin server
- `GET /api/admin/settings` - Lấy cài đặt
- `POST /api/admin/settings` - Cập nhật cài đặt

## 📊 Cấu trúc Response API

Ứng dụng tích hợp với [niio-team.onrender.com](https://niio-team.onrender.com) và xử lý response theo cấu trúc:

### Video TikTok
```json
{
  "url": "string",            // Link gốc video TikTok
  "source": "tiktok",         // Nguồn (ví dụ: tiktok, youtube,...)
  "id": "string",             // ID của video
  "unique_id": "string",      // Username của tác giả
  "author": "string",         // Tên hiển thị của tác giả
  "title": "string",          // Caption video
  "thumbnail": "string",      // Link ảnh thumbnail
  "duration": number,         // Thời lượng video (giây)
  "medias": [                 // Danh sách các file có thể tải
    {
      "url": "string",        // Link tải file (video/audio)
      "data_size": number,    // Kích thước file (bytes)
      "quality": "string",    // Chất lượng (vd: hd_no_watermark, no_watermark, audio)
      "extension": "string",  // Phần mở rộng (mp4/mp3)
      "type": "string"        // Loại file (video/audio)
    }
  ],
  "type": "video",            // Kiểu = "video"
  "error": boolean,           // Có lỗi không
  "time_end": number          // Thời gian xử lý (ms)
}
```

### Ảnh TikTok
```json
{
  "url": "string",            // Link gốc bài đăng ảnh TikTok
  "source": "tiktok",         // Nguồn (tiktok, youtube,...)
  "id": "string",             // ID bài đăng
  "unique_id": "string",      // Username của tác giả
  "author": "string",         // Tên hiển thị của tác giả
  "title": "string",          // Caption
  "thumbnail": "string",      // Ảnh đại diện / cover của bài đăng
  "duration": 0,              // Với ảnh thì duration = 0
  "medias": [                 // Danh sách media (ảnh/audio)
    {
      "url": "string",        // Link ảnh gốc
      "quality": "string",    // Độ phân giải (vd: 736x1301p)
      "extension": "jpg",     // Định dạng ảnh (jpg/png)
      "type": "image"         // Loại media = image
    },
    {
      "url": "string",        // Có thể kèm audio nền (nếu có nhạc)
      "duration": number,     // Thời lượng nhạc
      "quality": "audio",     // Kiểu audio
      "extension": "mp3",     // File nhạc
      "type": "audio"         // Loại = audio
    }
  ],
  "type": "multiple",         // multiple = nhiều media (ảnh + audio)
  "error": false,             // Có lỗi không
  "time_end": number          // Thời gian xử lý (ms)
}
```

## 🎯 Tính năng mới

### **Video Player hoạt động hoàn chỉnh**
- **Controls đầy đủ:** Play, pause, volume, fullscreen, seek
- **Xem trước video:** Trước khi quyết định tải
- **Thumbnail poster:** Hiển thị ảnh preview
- **Cross-origin support:** Hỗ trợ video từ domain khác
- **Error handling:** Xử lý lỗi video thông minh
- **Fallback message:** Thông báo nếu video không phát được

### **Tải xuống tự động với tên file cụ thể**
- **Video MP4:** `kzi_1234567890.mp4` (timestamp)
- **Audio MP3:** `kzi_1234567890.mp3` (timestamp)
- **Ảnh:** `kzi_image_1_1234567890.jpg` (index + timestamp)
- **Audio nền:** `kzi_audio_1_1234567890.mp3` (index + timestamp)
- **Tải trực tiếp:** Không cần copy link
- **Toast notification:** Thông báo khi bắt đầu tải

### **Xử lý lỗi video thông minh**
- **Error detection:** Tự động phát hiện lỗi video
- **User-friendly messages:** Thông báo lỗi dễ hiểu
- **Fallback options:** Vẫn có thể tải video về máy
- **Common issues:** Liệt kê các vấn đề thường gặp
- **CORS handling:** Xử lý vấn đề cross-origin

### **Video Player tích hợp**
- **Xem trước video:** Video player với controls đầy đủ
- **Thumbnail poster:** Hiển thị ảnh preview trước khi phát
- **Chất lượng cao:** Tự động chọn video chất lượng tốt nhất
- **Responsive:** Tối ưu cho mọi kích thước màn hình

### **Nút tải MP4/MP3**
- **2 nút tải riêng biệt:** MP4 video và MP3 audio
- **Thông tin chi tiết:** Chất lượng, định dạng, kích thước
- **Copy link:** Mỗi nút có thể copy link tải riêng
- **Hover effects:** Hiệu ứng đẹp mắt khi di chuột

### **Chế độ sáng/tối**
- **Theme toggle:** Nút chuyển đổi ở header
- **CSS Variables:** Sử dụng CSS custom properties
- **Tự động lưu:** Lưu preference vào localStorage
- **Chuyển đổi mượt mà:** Animation smooth
- **Màu sắc tối ưu:** Tối ưu cho cả 2 theme

### **Hỗ trợ ảnh TikTok nâng cao**
- **Tự động phát hiện loại media:** Video hoặc ảnh
- **Hiển thị tất cả ảnh có thể tải:** Mỗi ảnh với thông tin chi tiết riêng
- **Nút tải riêng biệt:** Mỗi ảnh có nút "Tải ảnh" và "Copy link" riêng
- **Tải ảnh độ phân giải cao:** Tự động chọn ảnh có chất lượng tốt nhất
- **Audio nền:** Hỗ trợ tải audio nền nếu bài đăng có nhạc
- **Hiển thị thông tin chi tiết:** Độ phân giải, định dạng, kích thước

### **Responsive Design nâng cao**
- **Mobile-first approach:** Tối ưu cho điện thoại trước
- **Grid layout:** Sử dụng CSS Grid cho layout linh hoạt
- **Flexbox:** Sử dụng Flexbox cho component alignment
- **Media queries:** Responsive breakpoints cho mọi thiết bị
- **Touch-friendly:** Tối ưu cho touch interface

### **Hiển thị thông tin media chi tiết**
- **Thumbnail:** Hiển thị ảnh preview media
- **Thông tin tác giả:** Tên và username của người tạo
- **Thời lượng:** Hiển thị thời gian video theo định dạng HH:MM:SS
- **Kích thước file:** Hiển thị dung lượng file có thể tải
- **Chất lượng:** Thông tin về độ phân giải và watermark
- **Loại media:** Phân biệt rõ video, ảnh hoặc multiple

### **Tối ưu hóa tải xuống**
- **Tự động chọn chất lượng tốt nhất** cho video MP4
- **Hỗ trợ tải audio MP3** từ video hoặc ảnh
- **Copy link tải** vào clipboard
- **Thông báo hết hạn link** để người dùng tải ngay
- **Xử lý lỗi thông minh** cho từng loại media

## 🚀 Triển khai lên hosting

### cPanel với Node.js
1. Upload toàn bộ code lên hosting
2. Cài đặt dependencies: `npm install`
3. Tạo file `.env` với cấu hình production
4. Khởi chạy: `npm start`

### VPS/Dedicated Server
1. Clone repository
2. Cài đặt dependencies
3. Sử dụng PM2 để quản lý process:
```bash
npm install -g pm2
pm2 start server.js --name "media-downloader"
pm2 startup
pm2 save
```

### Docker (tùy chọn)
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

## 🔒 Bảo mật

- Rate limiting: 100 requests/15 phút
- JWT authentication cho admin
- Helmet.js bảo mật headers
- CORS configuration
- Input validation
- Timeout protection cho API calls
- Xử lý lỗi an toàn

## 📱 Responsive Design

- **Mobile-first approach:** Tối ưu cho điện thoại trước
- **CSS Grid & Flexbox:** Layout linh hoạt và responsive
- **Media queries:** Breakpoints cho mọi thiết bị
- **Touch-friendly interface:** Tối ưu cho touch
- **Progressive Web App ready:** Hỗ trợ PWA features
- **Giao diện tối ưu cho mobile:** Portrait và landscape
- **Adaptive layout:** Tự động điều chỉnh theo màn hình

## 🎨 Giao diện

- **Modern UI/UX design:** Thiết kế hiện đại và đẹp mắt
- **CSS Variables:** Hỗ trợ theme switching
- **Gradient backgrounds:** Background gradient đẹp mắt
- **Smooth animations:** Animation mượt mà
- **Font Awesome icons:** Icon đẹp và nhất quán
- **Custom CSS components:** Component tùy chỉnh
- **Media preview với thumbnail:** Preview media trực quan
- **Thông tin chi tiết được hiển thị đẹp mắt:** Layout rõ ràng
- **Hỗ trợ cả video và ảnh:** Giao diện thống nhất
- **Chế độ sáng/tối:** 2 theme khác nhau
- **File name display:** Hiển thị tên file sẽ tải

## 🐛 Xử lý lỗi

- Error handling middleware
- User-friendly error messages
- Logging system
- Graceful degradation
- Timeout handling
- API error responses
- Xử lý riêng cho từng loại media
- **Video error handling:** Xử lý lỗi video thông minh
- **Fallback options:** Vẫn có thể tải khi video không phát được

## 📊 Monitoring

- System health checks
- Performance metrics
- Error tracking
- Usage statistics
- API response monitoring
- Media type tracking
- **Video playback monitoring:** Theo dõi trạng thái video
- **Download tracking:** Theo dõi quá trình tải xuống

## 🔄 Cập nhật

### Cập nhật dependencies
```bash
npm update
npm audit fix
```

### Cập nhật code
```bash
git pull origin main
npm install
npm restart
```

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.

## 📞 Hỗ trợ

- **Email:** support@mediadownloader.com
- **Điện thoại:** +84 123 456 789
- **Thời gian làm việc:** 8:00 - 18:00 (Thứ 2 - Thứ 6)

## 🙏 Cảm ơn

- [niio-team.onrender.com](https://niio-team.onrender.com) - API tải media
- [Font Awesome](https://fontawesome.com) - Icons
- [Express.js](https://expressjs.com) - Web framework
- [Node.js](https://nodejs.org) - Runtime environment

---

**Lưu ý:** Đảm bảo tuân thủ điều khoản sử dụng của TikTok và YouTube khi sử dụng ứng dụng này.
