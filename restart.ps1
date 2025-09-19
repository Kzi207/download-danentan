# PowerShell script để khởi động lại server
Write-Host "🔄 Khởi động lại server..." -ForegroundColor Cyan

# Dừng server hiện tại
Write-Host "⏹️  Dừng server hiện tại..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Khởi động server mới
Write-Host "🚀 Khởi động server mới..." -ForegroundColor Green
Start-Process -FilePath "node" -ArgumentList "server.js" -WindowStyle Minimized

# Đợi server khởi động
Write-Host "⏳ Đợi server khởi động..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

Write-Host "🎉 Server đã được khởi động lại!" -ForegroundColor Green
Write-Host "🔗 Truy cập: http://localhost:3000" -ForegroundColor White
Write-Host "🔐 Admin Login: http://localhost:3000/admin-login" -ForegroundColor White
Write-Host "⚙️  Admin Panel: http://localhost:3000/admin" -ForegroundColor White
Write-Host ""
Write-Host "💡 Để test hệ thống, chạy: node test-admin.js" -ForegroundColor Cyan
Write-Host ""
Read-Host "Nhấn Enter để tiếp tục..."
