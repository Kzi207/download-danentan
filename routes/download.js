const express = require('express');
const axios = require('axios');
const ytdl = require('ytdl-core');
const router = express.Router();
const { logActivity, readAdminData, writeAdminData } = require('./admin');

// Helper function để cập nhật thống kê
async function updateStats(action, platform = null) {
  try {
    const adminData = await readAdminData();
    if (!adminData) return;

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const hour = now.getHours();

    // Cập nhật thống kê tổng
    if (action === 'download') {
      adminData.stats.total_downloads++;
      if (platform) {
        adminData.stats.platforms[platform] = (adminData.stats.platforms[platform] || 0) + 1;
      }
    } else if (action === 'info_request') {
      adminData.stats.total_visits++;
    } else if (action === 'error') {
      adminData.stats.total_errors++;
    }

    // Cập nhật thống kê theo ngày
    if (!adminData.stats.daily_stats[today]) {
      adminData.stats.daily_stats[today] = {
        downloads: 0,
        visits: 0,
        errors: 0,
        platforms: {}
      };
    }

    if (action === 'download') {
      adminData.stats.daily_stats[today].downloads++;
      if (platform) {
        adminData.stats.daily_stats[today].platforms[platform] = 
          (adminData.stats.daily_stats[today].platforms[platform] || 0) + 1;
      }
    } else if (action === 'info_request') {
      adminData.stats.daily_stats[today].visits++;
    } else if (action === 'error') {
      adminData.stats.daily_stats[today].errors++;
    }

    // Cập nhật thống kê theo giờ
    if (!adminData.stats.hourly_stats[today]) {
      adminData.stats.hourly_stats[today] = {};
    }
    if (!adminData.stats.hourly_stats[today][hour]) {
      adminData.stats.hourly_stats[today][hour] = {
        downloads: 0,
        visits: 0,
        errors: 0
      };
    }

    if (action === 'download') {
      adminData.stats.hourly_stats[today][hour].downloads++;
    } else if (action === 'info_request') {
      adminData.stats.hourly_stats[today][hour].visits++;
    } else if (action === 'error') {
      adminData.stats.hourly_stats[today][hour].errors++;
    }

    adminData.stats.last_updated = now.toISOString();
    await writeAdminData(adminData);
  } catch (error) {
    console.error('Error updating stats:', error);
  }
}

// Helper function to validate URL
function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

// Platform detection functions
function detectPlatform(url) {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.toLowerCase();
  
  if (hostname.includes('tiktok.com') || hostname.includes('vm.tiktok.com')) {
    return 'tiktok';
  } else if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
    return 'youtube';
  } else if (hostname.includes('instagram.com') || hostname.includes('instagr.am')) {
    return 'instagram';
  } else if (hostname.includes('facebook.com') || hostname.includes('fb.watch')) {
    return 'facebook';
  } else if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
    return 'twitter';
  } else if (hostname.includes('pinterest.com')) {
    return 'pinterest';
  } else if (hostname.includes('snapchat.com')) {
    return 'snapchat';
  } else if (hostname.includes('vimeo.com')) {
    return 'vimeo';
  } else if (hostname.includes('dailymotion.com')) {
    return 'dailymotion';
  } else if (hostname.includes('twitch.tv')) {
    return 'twitch';
  } else if (hostname.includes('soundcloud.com')) {
    return 'soundcloud';
  } else {
    return 'unknown';
  }
}

// Platform-specific API endpoints
const PLATFORM_APIS = {
  tiktok: 'https://niio-team.onrender.com/downr',
  youtube: 'https://niio-team.onrender.com/downr',
  instagram: 'https://niio-team.onrender.com/downr',
  facebook: 'https://niio-team.onrender.com/downr',
  twitter: 'https://niio-team.onrender.com/downr',
  pinterest: 'https://niio-team.onrender.com/downr',
  snapchat: 'https://niio-team.onrender.com/downr',
  vimeo: 'https://niio-team.onrender.com/downr',
  dailymotion: 'https://niio-team.onrender.com/downr',
  twitch: 'https://niio-team.onrender.com/downr',
  soundcloud: 'https://niio-team.onrender.com/downr' 
}
// Platform icons and names
const PLATFORM_INFO = {
  tiktok: { name: 'TikTok', icon: 'fab fa-tiktok', color: '#000000' },
  youtube: { name: 'YouTube', icon: 'fab fa-youtube', color: '#FF0000' },
  instagram: { name: 'Instagram', icon: 'fab fa-instagram', color: '#E4405F' },
  facebook: { name: 'Facebook', icon: 'fab fa-facebook', color: '#1877F2' },
  twitter: { name: 'Twitter/X', icon: 'fab fa-twitter', color: '#1DA1F2' },
  pinterest: { name: 'Pinterest', icon: 'fab fa-pinterest', color: '#BD081C' },
  snapchat: { name: 'Snapchat', icon: 'fab fa-snapchat', color: '#FFFC00' },
  vimeo: { name: 'Vimeo', icon: 'fab fa-vimeo', color: '#1AB7EA' },
  dailymotion: { name: 'Dailymotion', icon: 'fas fa-play-circle', color: '#0066CC' },
  twitch: { name: 'Twitch', icon: 'fab fa-twitch', color: '#9146FF' },
  soundcloud: { name: 'SoundCloud', icon: 'fab fa-soundcloud', color: '#FF5500' }
};

// API endpoint để tải video/ảnh
router.post('/video', async (req, res) => {
  try {
    const { url, format } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'Vui lòng nhập URL video/ảnh!' });
    }

    // Kiểm tra URL hợp lệ
    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'URL không hợp lệ!' });
    }

    // Phát hiện nền tảng
    const platform = detectPlatform(url);
    console.log(`🎯 Detected platform: ${platform} for URL: ${url}`);

    if (platform === 'unknown') {
      return res.status(400).json({ 
        error: 'Nền tảng không được hỗ trợ! Vui lòng sử dụng TikTok, YouTube, Instagram, Facebook, Twitter, Pinterest, Vimeo, Dailymotion, Twitch hoặc SoundCloud.' 
      });
    }

    // Lấy API endpoint cho nền tảng
    const apiEndpoint = PLATFORM_APIS[platform];
    const platformInfo = PLATFORM_INFO[platform];

    let response;
    
    // Gọi API tải video/ảnh cho tất cả platform (bao gồm SoundCloud)
    const downloadUrl = `${apiEndpoint}?url=${encodeURIComponent(url)}`;

    response = await axios.get(downloadUrl, {
      timeout: 30000 // 30 giây timeout
    });

    if (response.data && !response.data.error) {
      // Xử lý dữ liệu từ API niio-team
      const mediaData = response.data;

      // Xác định loại media (video, ảnh hoặc audio)
      const isImage = mediaData.type === 'image' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'image'));
      const isVideo = mediaData.type === 'video' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'video'));
      const isAudio = mediaData.type === 'audio' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'audio'));

      let selectedMedia = null;
      let mediaType = 'unknown';

      if (isAudio || platform === 'soundcloud') {
        // Xử lý audio (SoundCloud hoặc audio khác)
        mediaType = 'audio';
        selectedMedia = mediaData.medias.find(media =>
          media.type === 'audio' && media.extension === 'mp3'
        );
        
        // Nếu không tìm thấy MP3, lấy audio đầu tiên
        if (!selectedMedia) {
          selectedMedia = mediaData.medias.find(media =>
            media.type === 'audio'
          );
        }
      } else if (isImage) {
        // Xử lý ảnh TikTok
        mediaType = 'image';
        if (format === 'mp3') {
          // Nếu yêu cầu MP3 nhưng là ảnh, tìm audio nền (nếu có)
          selectedMedia = mediaData.medias.find(media =>
            media.type === 'audio' && media.extension === 'mp3'
          );

          if (!selectedMedia) {
            return res.status(400).json({
              success: false,
              error: 'Bài đăng này là ảnh, không có audio để tải!'
            });
          }
        } else {
          // Tìm ảnh có chất lượng cao nhất
          const imageMedias = mediaData.medias.filter(media =>
            media.type === 'image'
          );

          if (imageMedias.length > 0) {
            // Ưu tiên ảnh có độ phân giải cao nhất
            selectedMedia = imageMedias.reduce((best, current) => {
              const bestRes = extractResolution(best.quality);
              const currentRes = extractResolution(current.quality);

              if (currentRes.width * currentRes.height > bestRes.width * bestRes.height) {
                return current;
              }
              return best;
            });
          }
        }
      } else if (isVideo) {
        // Xử lý video TikTok
        mediaType = 'video';
        if (format === 'mp3') {
          // Tìm audio file
          selectedMedia = mediaData.medias.find(media =>
            media.type === 'audio' && media.extension === 'mp3'
          );
        } else {
          // Tìm video file với chất lượng tốt nhất
          const videoMedias = mediaData.medias.filter(media =>
            media.type === 'video' && media.extension === 'mp4'
          );

          if (videoMedias.length > 0) {
            // Ưu tiên chất lượng cao nhất, đặc biệt cho YouTube
            if (platform === 'youtube') {
              // Ưu tiên itag 22 (720p progressive) rồi 18 (360p progressive)
              const byItag22 = videoMedias.find(v => /[?&]itag=22(&|$)/.test(v.url));
              if (byItag22) {
                selectedMedia = byItag22;
              } else {
                const byItag18 = videoMedias.find(v => /[?&]itag=18(&|$)/.test(v.url));
                if (byItag18) {
                  selectedMedia = byItag18;
                } else {
                  // Fallback to highest quality
                  selectedMedia = videoMedias.reduce((best, current) => {
                    if (current.quality.includes('hd_no_watermark') || current.quality.includes('720')) {
                      return current;
                    }
                    if (best.quality.includes('hd_no_watermark') || best.quality.includes('720')) {
                      return best;
                    }
                    return current;
                  });
                }
              }
            } else {
              // Mặc định cho các platform khác
              selectedMedia = videoMedias.reduce((best, current) => {
                if (current.quality.includes('hd_no_watermark') || current.quality.includes('720')) {
                  return current;
                }
                if (best.quality.includes('hd_no_watermark') || best.quality.includes('720')) {
                  return best;
                }
                return current;
              });
            }
          }
        }
      }

      if (selectedMedia) {
        // Trả về thông tin media với link tải
        res.json({
          success: true,
          data: {
            title: mediaData.title || 'Không có tiêu đề',
            author: mediaData.author || 'Không có tác giả',
            unique_id: mediaData.unique_id,
            thumbnail: mediaData.thumbnail,
            duration: mediaData.duration || 0,
            quality: selectedMedia.quality,
            format: selectedMedia.extension,
            size: selectedMedia.data_size || 0,
            download_url: selectedMedia.url,
            source: mediaData.source,
            id: mediaData.id,
            media_type: mediaType,
            is_image: isImage,
            is_video: isVideo,
            is_audio: isAudio,
            platform: platform,
            platform_info: platformInfo
          },
          message: `Tải ${isImage ? 'ảnh' : (isVideo ? 'video' : 'audio')} từ ${platformInfo.name} thành công!`
        });
      } else {
        res.status(400).json({
          success: false,
          error: `Không tìm thấy file ${format.toUpperCase()} phù hợp!`
        });
      }
    } else {
      res.status(400).json({
        success: false,
        error: response.data?.error || 'Không thể tải media. Vui lòng thử lại!'
      });
    }

  } catch (error) {
    console.error('Lỗi tải media:', error);

    if (error.code === 'ECONNABORTED') {
      res.status(408).json({
        success: false,
        error: 'Yêu cầu tải media quá thời gian chờ. Vui lòng thử lại!'
      });
    } else if (error.response) {
      res.status(error.response.status).json({
        success: false,
        error: 'API tải media không khả dụng. Vui lòng thử lại sau!'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Có lỗi xảy ra khi tải media!'
      });
    }
  }
});

// API để lấy thông tin media
router.get('/info', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'Vui lòng nhập URL media!' });
    }

    // Kiểm tra URL hợp lệ
    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'URL không hợp lệ!' });
    }

    // Phát hiện nền tảng
    const platform = detectPlatform(url);
    console.log(`🎯 Detected platform: ${platform} for URL: ${url}`);

    if (platform === 'unknown') {
      return res.status(400).json({ 
        error: 'Nền tảng không được hỗ trợ! Vui lòng sử dụng TikTok, YouTube, Instagram, Facebook, Twitter, Pinterest, Vimeo, Dailymotion, Twitch hoặc SoundCloud.' 
      });
    }

    // Lấy API endpoint cho nền tảng
    const apiEndpoint = PLATFORM_APIS[platform];
    const platformInfo = PLATFORM_INFO[platform];

    let response;
    
    // Gọi API để lấy thông tin media cho tất cả platform (bao gồm SoundCloud)
    const infoUrl = `${apiEndpoint}?url=${encodeURIComponent(url)}`;

    response = await axios.get(infoUrl, {
      timeout: 15000
    });

    if (response.data && !response.data.error) {
      const mediaData = response.data;

      // Xác định loại media
      const isImage = mediaData.type === 'image' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'image'));
      const isVideo = mediaData.type === 'video' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'video'));
      const isAudio = mediaData.type === 'audio' ||
                    (mediaData.medias && mediaData.medias.some(m => m.type === 'audio'));

      // Trả về thông tin chi tiết media
      res.json({
        success: true,
        data: {
          title: mediaData.title,
          author: mediaData.author,
          unique_id: mediaData.unique_id,
          thumbnail: mediaData.thumbnail,
          duration: mediaData.duration || 0,
          source: mediaData.source,
          id: mediaData.id,
          type: mediaData.type,
          media_type: isImage ? 'image' : (isVideo ? 'video' : (isAudio ? 'audio' : 'unknown')),
          is_image: isImage,
          is_video: isVideo,
          is_audio: isAudio,
          platform: platform,
          platform_info: platformInfo,
          medias: mediaData.medias.map(media => ({
            quality: media.quality,
            extension: media.extension,
            type: media.type,
            size: media.data_size || 0,
            url: media.url,
            duration: media.duration || 0
          }))
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: response.data?.error || 'Không thể lấy thông tin media!'
      });
    }

  } catch (error) {
    console.error('Lỗi lấy thông tin media:', error);
    res.status(500).json({
      success: false,
      error: 'Có lỗi xảy ra khi lấy thông tin media!'
    });
  }
});

// Helper: chọn Referer phù hợp theo domain nguồn
function refererFor(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.toLowerCase();
    if (h.includes('youtube.com') || h.includes('youtu.be')) return 'https://www.youtube.com/';
    if (h.includes('tiktok.com')) return 'https://www.tiktok.com/';
    if (h.includes('facebook.com') || h.includes('fb.watch')) return 'https://www.facebook.com/';
    if (h.includes('instagram.com')) return 'https://www.instagram.com/';
    if (h.includes('x.com') || h.includes('twitter.com')) return 'https://twitter.com/';
    if (h.includes('pinterest.com')) return 'https://www.pinterest.com/';
    if (h.includes('vimeo.com')) return 'https://vimeo.com/';
    if (h.includes('dailymotion.com')) return 'https://www.dailymotion.com/';
    if (h.includes('twitch.tv')) return 'https://www.twitch.tv/';
    if (h.includes('soundcloud.com')) return 'https://soundcloud.com/';
    return `${u.protocol}//${u.hostname}/`;
  } catch (_) {
    return 'https://www.youtube.com/';
  }
}

// API để proxy video/audio (giải quyết vấn đề CORS)
router.get('/proxy', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'URL không được cung cấp!' });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'URL không hợp lệ!' });
    }

    console.log(`Proxying: ${url}`);

    // Lấy video/audio từ URL cho tất cả platform (bao gồm SoundCloud)
    response = await axios.get(url, {
      responseType: 'stream',
      timeout: 30000,
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': refererFor(url),
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'cross-site',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      validateStatus: function (status) {
        return status >= 200 && status < 400;
      }
    });

    // Xác định content type
    let contentType = 'video/mp4';
    if (response.headers && response.headers['content-type']) {
      contentType = response.headers['content-type'];
    }

    // Set headers để hỗ trợ streaming
    res.set({
      'Content-Type': contentType,
      'Content-Length': (response.headers && response.headers['content-length']) || '',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Range',
      'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges'
    });

    console.log(`Proxying ${contentType} to client...`);

    // Pipe response với error handling
    response.data.on('error', (error) => {
      console.error('Proxy stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Lỗi proxy stream!' });
      }
    });

    response.data.on('end', () => {
      console.log('Proxy completed successfully');
    });

    // Pipe response
    response.data.pipe(res);

  } catch (error) {
    console.error('Proxy error:', error);
    
    if (error.code === 'ECONNABORTED') {
      res.status(408).json({
        success: false,
        error: 'Proxy request quá thời gian chờ!'
      });
    } else if (error.response) {
      res.status(error.response.status).json({
        success: false,
        error: `Server trả về lỗi: ${error.response.status}`
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Không thể proxy media!'
      });
    }
  }
});

// Test endpoint để kiểm tra download
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Download API đang hoạt động!',
    timestamp: new Date().toISOString(),
    endpoints: {
      download: '/api/download/download?url=URL&filename=NAME',
      proxy: '/api/download/proxy?url=URL',
      info: '/api/download/info?url=URL'
    }
  });
});

// Health check cho download service
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'download-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API để tải xuống trực tiếp
router.get('/download', async (req, res) => {
  try {
    const { url, filename } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'URL không được cung cấp!' });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'URL không hợp lệ!' });
    }

    console.log(`Downloading: ${url} as ${filename}`);

    // Lấy media từ URL cho tất cả platform (bao gồm SoundCloud)
    response = await axios.get(url, {
      responseType: 'stream',
      timeout: 60000, // Tăng timeout lên 60 giây
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': refererFor(url),
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'cross-site',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      validateStatus: function (status) {
        return status >= 200 && status < 400; // Chấp nhận redirects
      }
    });

    // Xác định content type
    let contentType = 'application/octet-stream';
    if (response.headers && response.headers['content-type']) {
      contentType = response.headers['content-type'];
    } else if (filename) {
      // Đoán content type từ extension
      const ext = filename.split('.').pop()?.toLowerCase();
      if (ext === 'mp4') contentType = 'video/mp4';
      else if (ext === 'mp3') contentType = 'audio/mpeg';
      else if (ext === 'jpg' || ext === 'jpeg') contentType = 'image/jpeg';
      else if (ext === 'png') contentType = 'image/png';
    }

    // Set headers để tải xuống
    res.set({
      'Content-Type': contentType,
      'Content-Length': (response.headers && response.headers['content-length']) || '',
      'Content-Disposition': `attachment; filename="${filename || 'download'}"`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Range',
      'Accept-Ranges': 'bytes'
    });

    console.log(`Streaming ${contentType} to client...`);

    // Pipe response với error handling
    response.data.on('error', (error) => {
      console.error('Stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Lỗi stream data!' });
      }
    });

    response.data.on('end', () => {
      console.log('Download completed successfully');
    });

    // Pipe response
    response.data.pipe(res);

  } catch (error) {
    console.error('Download error:', error);
    
    if (error.code === 'ECONNABORTED') {
      res.status(408).json({
        success: false,
        error: 'Yêu cầu tải xuống quá thời gian chờ!'
      });
    } else if (error.response) {
      res.status(error.response.status).json({
        success: false,
        error: `Server trả về lỗi: ${error.response.status}`
      });
    } else if (error.code === 'ENOTFOUND') {
      res.status(404).json({
        success: false,
        error: 'Không thể tìm thấy server!'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Không thể tải xuống media!'
      });
    }
  }
});

// Hàm trích xuất độ phân giải từ quality string
function extractResolution(quality) {
  const match = quality.match(/(\d+)x(\d+)/);
  if (match) {
    return {
      width: parseInt(match[1]),
      height: parseInt(match[2])
    };
  }
  return { width: 0, height: 0 };
}

module.exports = router;
