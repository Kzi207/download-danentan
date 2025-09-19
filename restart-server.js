#!/usr/bin/env node

/**
 * Script khởi động lại server
 * Chạy: node restart-server.js
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔄 Khởi động lại server...');

// Kiểm tra xem server có đang chạy không
function checkServerStatus() {
    return new Promise((resolve) => {
        const netstat = spawn('netstat', ['-an'], { shell: true });
        let output = '';
        
        netstat.stdout.on('data', (data) => {
            output += data.toString();
        });
        
        netstat.on('close', () => {
            const isRunning = output.includes(':3000') && output.includes('LISTENING');
            resolve(isRunning);
        });
        
        netstat.on('error', () => {
            resolve(false);
        });
    });
}

// Dừng server nếu đang chạy
async function stopServer() {
    const isRunning = await checkServerStatus();
    
    if (isRunning) {
        console.log('⏹️  Dừng server hiện tại...');
        
        // Tìm và dừng process Node.js đang chạy trên port 3000
        const tasklist = spawn('tasklist', ['/FI', 'IMAGENAME eq node.exe'], { shell: true });
        let output = '';
        
        tasklist.stdout.on('data', (data) => {
            output += data.toString();
        });
        
        tasklist.on('close', () => {
            const lines = output.split('\n');
            lines.forEach(line => {
                if (line.includes('node.exe')) {
                    const parts = line.trim().split(/\s+/);
                    if (parts.length > 1) {
                        const pid = parts[1];
                        console.log(`🔴 Dừng process Node.js với PID: ${pid}`);
                        try {
                            spawn('taskkill', ['/PID', pid, '/F'], { shell: true });
                        } catch (error) {
                            console.log('Không thể dừng process');
                        }
                    }
                }
            });
        });
        
        // Đợi một chút để server dừng
        await new Promise(resolve => setTimeout(resolve, 2000));
    } else {
        console.log('✅ Server không đang chạy');
    }
}

// Khởi động server mới
function startServer() {
    console.log('🚀 Khởi động server mới...');
    
    const server = spawn('node', ['server.js'], {
        stdio: 'inherit',
        shell: true
    });
    
    server.on('error', (error) => {
        console.error('❌ Lỗi khởi động server:', error.message);
    });
    
    server.on('exit', (code) => {
        if (code !== 0) {
            console.error(`❌ Server thoát với code: ${code}`);
        }
    });
    
    // Đợi server khởi động
    setTimeout(() => {
        console.log('\n🎉 Server đã được khởi động lại!');
        console.log('🔗 Truy cập: http://localhost:3000');
        console.log('🔐 Admin Login: http://localhost:3000/admin-login');
        console.log('⚙️  Admin Panel: http://localhost:3000/admin');
        console.log('\n💡 Để test hệ thống, chạy: node test-admin.js');
    }, 3000);
}

// Chạy quy trình khởi động lại
async function restart() {
    try {
        await stopServer();
        startServer();
    } catch (error) {
        console.error('❌ Lỗi khởi động lại server:', error.message);
    }
}

// Chạy nếu được gọi trực tiếp
if (require.main === module) {
    restart();
}

module.exports = { restart, stopServer, startServer };
