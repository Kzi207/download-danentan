// DOM Elements
const videoUrlInput = document.getElementById('videoUrl');
const downloadBtn = document.getElementById('downloadBtn');
const loadingModal = document.getElementById('loadingModal');
const resultSection = document.getElementById('resultSection');
const resultContent = document.getElementById('resultContent');
const themeToggle = document.getElementById('themeToggle');

// Navigation
const navLinks = document.querySelectorAll('.nav-link');

// Theme management
let currentTheme = localStorage.getItem('theme') || 'light';

// Console Logger System
const Logger = {
    // Styles for different log types
    styles: {
        info: 'color: #2196F3; font-weight: bold;',
        success: 'color: #4CAF50; font-weight: bold;',
        warning: 'color: #FF9800; font-weight: bold;',
        error: 'color: #F44336; font-weight: bold;',
        download: 'color: #9C27B0; font-weight: bold;',
        video: 'color: #00BCD4; font-weight: bold;',
        image: 'color: #FF5722; font-weight: bold;',
        audio: 'color: #795548; font-weight: bold;'
    },

    // Log levels
    info: (message, data = null) => {
        console.log(`%cℹ INFO%c ${message}`, Logger.styles.info, 'color: inherit;', data || '');
    },

    success: (message, data = null) => {
        console.log(`%c✓ SUCCESS%c ${message}`, Logger.styles.success, 'color: inherit;', data || '');
    },

    warning: (message, data = null) => {
        console.log(`%c⚠ WARNING%c ${message}`, Logger.styles.warning, 'color: inherit;', data || '');
    },

    error: (message, error = null) => {
        console.error(`%c✗ ERROR%c ${message}`, Logger.styles.error, 'color: inherit;', error || '');
    },

    // Download specific logging
    download: {
        start: (type, url, filename) => {
            console.group(`%c📥 DOWNLOAD ${type.toUpperCase()}`, Logger.styles.download);
            Logger.info('URL:', url);
            Logger.info('Filename:', filename);
            Logger.info('Timestamp:', new Date().toLocaleTimeString());
        },

        method: (method, status, details = '') => {
            const icon = status === 'success' ? '✓' : status === 'failed' ? '✗' : '→';
            const color = status === 'success' ? Logger.styles.success : 
                         status === 'failed' ? Logger.styles.error : Logger.styles.info;
            console.log(`%c${icon} Method ${method}%c ${details}`, color, 'color: inherit;');
        },

        end: (type, success = true) => {
            const icon = success ? '✓' : '✗';
            const color = success ? Logger.styles.success : Logger.styles.error;
            console.log(`%c${icon} ${type.toUpperCase()} DOWNLOAD ${success ? 'COMPLETED' : 'FAILED'}`, color);
            console.groupEnd();
        }
    },

    // Media specific logging
    media: {
        video: (message, data = null) => {
            console.log(`%c🎥 VIDEO%c ${message}`, Logger.styles.video, 'color: inherit;', data || '');
        },

        image: (message, data = null) => {
            console.log(`%c🖼️ IMAGE%c ${message}`, Logger.styles.image, 'color: inherit;', data || '');
        },

        audio: (message, data = null) => {
            console.log(`%c🎵 AUDIO%c ${message}`, Logger.styles.audio, 'color: inherit;', data || '');
        }
    },

    // Group related logs
    group: (title, callback) => {
        console.group(`%c📋 ${title}`, Logger.styles.info);
        callback();
        console.groupEnd();
    }
};

// Event Listeners
downloadBtn.addEventListener('click', handleDownload);
themeToggle.addEventListener('click', toggleTheme);

// Search functionality
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');

// Platform search data
const PLATFORM_SEARCH_DATA = [
    { id: 'tiktok', name: 'TikTok', description: 'Tải video và ảnh TikTok', icon: 'fab fa-tiktok', color: '#000000' },
    { id: 'youtube', name: 'YouTube', description: 'Tải video YouTube', icon: 'fab fa-youtube', color: '#FF0000' },
    { id: 'instagram', name: 'Instagram', description: 'Tải ảnh và video Instagram', icon: 'fab fa-instagram', color: '#E4405F' },
    { id: 'facebook', name: 'Facebook', description: 'Tải video Facebook', icon: 'fab fa-facebook', color: '#1877F2' },
    { id: 'twitter', name: 'Twitter/X', description: 'Tải video Twitter', icon: 'fab fa-twitter', color: '#1DA1F2' },
    { id: 'pinterest', name: 'Pinterest', description: 'Tải ảnh Pinterest', icon: 'fab fa-pinterest', color: '#BD081C' },
    { id: 'vimeo', name: 'Vimeo', description: 'Tải video Vimeo', icon: 'fab fa-vimeo', color: '#1AB7EA' },
    { id: 'dailymotion', name: 'Dailymotion', description: 'Tải video Dailymotion', icon: 'fas fa-play-circle', color: '#0066CC' },
    { id: 'twitch', name: 'Twitch', description: 'Tải video Twitch', icon: 'fab fa-twitch', color: '#9146FF' }
];

// Search functionality
searchInput.addEventListener('input', handleSearch);
searchBtn.addEventListener('click', handleSearch);

function handleSearch() {
    const query = searchInput.value.trim().toLowerCase();
    
    if (query.length < 2) {
        hideSearchResults();
        return;
    }
    
    const results = PLATFORM_SEARCH_DATA.filter(platform => 
        platform.name.toLowerCase().includes(query) || 
        platform.description.toLowerCase().includes(query)
    );
    
    showSearchResults(results);
}

function showSearchResults(results) {
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-result-item"><p>Không tìm thấy nền tảng nào</p></div>';
    } else {
        searchResults.innerHTML = results.map(platform => `
            <div class="search-result-item" data-platform="${platform.id}">
                <div class="search-result-icon">
                    <i class="${platform.icon}" style="color: ${platform.color}"></i>
                </div>
                <div class="search-result-info">
                    <h4>${platform.name}</h4>
                    <p>${platform.description}</p>
                </div>
            </div>
        `).join('');
        
        // Add click listeners to search results
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const platform = item.dataset.platform;
                selectPlatform(platform);
                hideSearchResults();
            });
        });
    }
    
    searchResults.classList.add('show');
}

function hideSearchResults() {
    searchResults.classList.remove('show');
}

function selectPlatform(platformId) {
    const platform = PLATFORM_SEARCH_DATA.find(p => p.id === platformId);
    if (platform) {
        // Highlight the platform in the showcase
        const platformItem = document.querySelector(`[data-platform="${platformId}"]`);
        if (platformItem) {
            platformItem.style.transform = 'scale(1.1)';
            platformItem.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
            setTimeout(() => {
                platformItem.style.transform = '';
                platformItem.style.boxShadow = '';
            }, 1000);
        }
        
        // Update search input
        searchInput.value = platform.name;
        
        // Show platform info
        showToast(`Đã chọn ${platform.name}! Bây giờ bạn có thể dán URL từ nền tảng này.`);
    }
}

// Hide search results when clicking outside
document.addEventListener('click', (e) => {
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer && !searchContainer.contains(e.target)) {
        hideSearchResults();
    }
});

// Avatar functionality
const userAvatar = document.getElementById('userAvatar');
const avatarMenu = document.getElementById('avatarMenu');

userAvatar.addEventListener('click', (e) => {
    e.stopPropagation();
    avatarMenu.classList.toggle('show');
});

// Hide avatar menu when clicking outside
document.addEventListener('click', (e) => {
    if (!userAvatar.contains(e.target)) {
        avatarMenu.classList.remove('show');
    }
});

// Avatar menu functions
function showLoginModal() {
    showToast('Tính năng đăng nhập đang được phát triển!');
    avatarMenu.classList.remove('show');
}

function showRegisterModal() {
    showToast('Tính năng đăng ký đang được phát triển!');
    avatarMenu.classList.remove('show');
}

function showSettingsModal() {
    showToast('Tính năng cài đặt đang được phát triển!');
    avatarMenu.classList.remove('show');
}

// Initialize theme and add fade-in animations
document.addEventListener('DOMContentLoaded', () => {
    setTheme(currentTheme);

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.feature-card, .step').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Theme toggle function
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
}

// Set theme function
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);

    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.querySelector('.light-icon').style.display = 'none';
        themeToggle.querySelector('.dark-icon').style.display = 'inline-block';
    } else {
        document.body.classList.remove('dark-theme');
        themeToggle.querySelector('.light-icon').style.display = 'inline-block';
        themeToggle.querySelector('.dark-icon').style.display = 'none';
    }
}

// Platform detection function
function detectPlatform(url) {
    try {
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
    } catch (error) {
        return 'unknown';
    }
}

// Platform info mapping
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

// Show platform detection
function showPlatformDetection(platform) {
    const platformDetection = document.getElementById('platformDetection');
    const platformIcon = platformDetection.querySelector('.platform-icon');
    const platformName = platformDetection.querySelector('.platform-name');
    
    if (platform !== 'unknown' && PLATFORM_INFO[platform]) {
        const info = PLATFORM_INFO[platform];
        platformIcon.className = `platform-icon ${info.icon}`;
        platformIcon.style.color = info.color;
        platformName.textContent = info.name;
        platformDetection.style.display = 'block';
    } else {
        platformDetection.style.display = 'none';
    }
}

// Hide platform detection
function hidePlatformDetection() {
    const platformDetection = document.getElementById('platformDetection');
    platformDetection.style.display = 'none';
}

// Main download handler
async function handleDownload() {
    const url = videoUrlInput.value.trim();

    if (!url) {
        showError('Vui lòng nhập URL video/ảnh!');
        return;
    }

    // Detect platform and show detection
    const platform = detectPlatform(url);
    showPlatformDetection(platform);

    if (platform === 'unknown') {
        showError('Nền tảng không được hỗ trợ! Vui lòng sử dụng TikTok, YouTube, Instagram, Facebook, Twitter, Pinterest, Vimeo, Dailymotion, Twitch hoặc SoundCloud.');
        return;
    }

    showLoading();

    try {
        const infoResponse = await fetch(`/api/download/info?url=${encodeURIComponent(url)}`);
        const infoData = await infoResponse.json();

        if (infoData.success) {
            const mediaInfo = infoData.data;

            if (mediaInfo.is_image) {
                showImageResults(mediaInfo);
            } else if (mediaInfo.is_video) {
                showVideoResults(mediaInfo);
            } else if (mediaInfo.is_audio) {
                showAudioResults(mediaInfo);
            } else {
                showError('Không thể xác định loại media!');
            }
        } else {
            showError(infoData.error || 'Không thể lấy thông tin media!');
        }

    } catch (error) {
        Logger.error('Không thể kết nối đến server!', error);
        showError('Không thể kết nối đến server!');
    } finally {
        hideLoading();
    }
}

// Hiển thị kết quả cho video với player
function showVideoResults(mediaInfo) {
    let content = '';

    if (mediaInfo.medias && mediaInfo.medias.length > 0) {
        const videoMedias = mediaInfo.medias.filter(media => media.type === 'video');
        const audioMedias = mediaInfo.medias.filter(media => media.type === 'audio');

        // Tìm video có chất lượng tốt nhất để phát (ưu tiên YouTube progressive có audio)
        const isYouTube = (mediaInfo.platform || '').toLowerCase() === 'youtube';

        function pickBestPlayableVideo(videos) {
            if (!videos || videos.length === 0) return videos[0]; // Fallback to first video
            
            if (isYouTube) {
                // Ưu tiên itag 22 (720p progressive) rồi 18 (360p progressive), sau đó 480p/360p có khả năng progressive
                const byItag22 = videos.find(v => /[?&]itag=22(&|$)/.test(v.url));
                if (byItag22) return byItag22;
                const byItag18 = videos.find(v => /[?&]itag=18(&|$)/.test(v.url));
                if (byItag18) return byItag18;
                const progressiveGuess = videos.find(v => /(?:480|360)p/.test((v.quality || '').toLowerCase()));
                if (progressiveGuess) return progressiveGuess;
            }
            
            // Mặc định: ưu tiên 720p hoặc hd_no_watermark nếu có
            return videos.reduce((best, current) => {
                const curQ = (current.quality || '').toLowerCase();
                const bestQ = (best.quality || '').toLowerCase();
                if (curQ.includes('hd_no_watermark') || curQ.includes('720')) {
                    return current;
                }
                if (bestQ.includes('hd_no_watermark') || bestQ.includes('720')) {
                    return best;
                }
                return current;
            });
        }

        const bestVideo = pickBestPlayableVideo(videoMedias);
        
        // Kiểm tra nếu không có video nào
        if (!bestVideo) {
            content = `
                <h3>❌ Không tìm thấy video</h3>
                <p>Không thể tải video từ URL này. Vui lòng kiểm tra lại!</p>
            `;
            resultContent.innerHTML = content;
            resultSection.style.display = 'block';
            return;
        }

        // Tạo tên file cho video
        const videoFileName = `kzi_${Date.now()}.mp4`;
        const audioFileName = `kzi_${Date.now()}.mp3`;

        // Tạo proxy URL cho video player
        const proxyVideoUrl = `/api/download/proxy?url=${encodeURIComponent(bestVideo.url)}`;

        // Get platform info
        const platformInfo = mediaInfo.platform_info || PLATFORM_INFO[mediaInfo.platform] || { name: 'Unknown', icon: 'fas fa-question', color: '#666' };
        
        content = `
            <div class="media-platform-header">
                <div class="platform-badge">
                    <i class="${platformInfo.icon}" style="color: ${platformInfo.color}"></i>
                    <span>${platformInfo.name}</span>
                </div>
            </div>
            
            <h3>🎬 Video ${platformInfo.name}</h3>

            <div class="media-info-header">
                <div class="media-info-basic">
                    <h4>${mediaInfo.title || 'Không có tiêu đề'}</h4>
                    ${mediaInfo.title ? `<button class="btn-secondary copy-title-btn" data-title="${encodeURIComponent(mediaInfo.title)}"><i class="fas fa-copy"></i> Copy tiêu đề</button>` : ''}
                    <p class="author">👤 <strong>Tác giả:</strong> ${mediaInfo.author || 'Không có tác giả'}</p>
                    ${mediaInfo.unique_id ? `<p class="username">🔖 <strong>Username:</strong> @${mediaInfo.unique_id}</p>` : ''}
                    <p class="source">🌐 <strong>Nguồn:</strong> ${mediaInfo.source || 'Không xác định'}</p>
                    ${mediaInfo.duration > 0 ? `<p class="duration">⏱️ <strong>Thời lượng:</strong> ${formatDuration(mediaInfo.duration)}</p>` : ''}
                </div>
                ${mediaInfo.thumbnail ? `<img src="${mediaInfo.thumbnail}" alt="Thumbnail" class="media-thumbnail-large" onerror="this.style.display='none'">` : ''}
            </div>

            <div class="video-player-section">
                <h3>📺 Xem trước video:</h3>
                <div class="video-player">
                    <video 
                        id="mainVideoPlayer"
                        controls 
                        preload="metadata" 
                        poster="${mediaInfo.thumbnail || ''}" 
                        crossorigin="anonymous"
                        playsinline
                        webkit-playsinline
                        style="width: 100%; max-width: 800px; height: auto; border-radius: 12px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);"
                        onloadedmetadata="this.volume = 1.0; this.muted = false;"
                        oncanplay="this.volume = 1.0; this.muted = false;"
                    >
                        <source src="${proxyVideoUrl}" type="video/mp4">
                        <source src="${bestVideo.url}" type="video/mp4">
                        Trình duyệt của bạn không hỗ trợ video HTML5.
                    </video>
                    
                    <!-- Video Controls Overlay -->
                    <div class="video-controls-overlay" id="videoControlsOverlay">
                        <div class="video-controls">
                            <button class="control-btn" id="playPauseBtn" onclick="togglePlayPause()">
                                <i class="fas fa-play"></i>
                            </button>
                            <div class="progress-container">
                                <div class="progress-bar" id="progressBar">
                                    <div class="progress-fill" id="progressFill"></div>
                                </div>
                                <div class="time-display">
                                    <span id="currentTime">0:00</span> / <span id="duration">0:00</span>
                                </div>
                            </div>
                            <div class="volume-control">
                                <button class="control-btn" id="volumeBtn" onclick="toggleMute()">
                                    <i class="fas fa-volume-up"></i>
                                </button>
                                <input type="range" id="volumeSlider" min="0" max="1" step="0.1" value="1" onchange="setVolume(this.value)">
                            </div>
                            <button class="control-btn" id="fullscreenBtn" onclick="toggleFullscreen()">
                                <i class="fas fa-expand"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="video-info">
                    <p class="quality">🎯 <strong>Chất lượng:</strong> ${formatQuality(bestVideo.quality, false)}</p>
                    <p class="format">📁 <strong>Định dạng:</strong> ${bestVideo.extension?.toUpperCase() || 'MP4'}</p>
                    ${bestVideo.size > 0 ? `<p class="size">💾 <strong>Kích thước:</strong> ${formatFileSize(bestVideo.size)}</p>` : ''}
                    <p class="audio-info">🔊 <strong>Âm thanh:</strong> <span id="audioStatus">Có âm thanh</span></p>
                    <p class="video-status">📊 <strong>Trạng thái:</strong> <span id="videoStatus">Đang tải...</span></p>
                </div>
            </div>

            <div class="download-section">
                <h3>⬇️ Tải xuống:</h3>
                <div class="download-buttons">
                    <div class="download-option">
                        <h4>🎬 Video MP4</h4>
                        <p>Chất lượng cao, không watermark</p>
                        <p class="file-name">📄 Tên file: <strong>${videoFileName}</strong></p>
                        <button class="btn-primary" onclick="downloadVideo('${bestVideo.url}', '${videoFileName}')">
                            <i class="fas fa-download"></i>
                            Tải MP4
                        </button>
                        <button class="btn-secondary" onclick="copyDownloadLink('${bestVideo.url}')">
                            <i class="fas fa-copy"></i>
                            Copy link
                        </button>
                    </div>

                    ${audioMedias.length > 0 ? `
                        <div class="download-option">
                            <h4>🎵 Audio MP3</h4>
                            <p>Chất lượng âm thanh cao</p>
                            <p class="file-name">📄 Tên file: <strong>${audioFileName}</strong></p>
                            <button class="btn-primary" onclick="downloadAudio('${audioMedias[0].url}', '${audioFileName}')">
                                <i class="fas fa-download"></i>
                                Tải MP3
                            </button>
                            <button class="btn-secondary" onclick="copyDownloadLink('${audioMedias[0].url}')">
                                <i class="fas fa-copy"></i>
                                Copy link
                            </button>
                        </div>
                    ` : `
                        <div class="download-option">
                            <h4>🎵 Audio MP3</h4>
                            <p>Trích xuất từ video</p>
                            <p class="file-name">📄 Tên file: <strong>${audioFileName}</strong></p>
                            <button class="btn-primary" onclick="extractMP3('${bestVideo.url}', '${audioFileName}')">
                                <i class="fas fa-music"></i>
                                Trích xuất MP3
                            </button>
                            <p class="note-small">* Cần xử lý server-side</p>
                        </div>
                    `}
                </div>
            </div>

            <div class="media-info-footer">
                <p class="note">💡 <strong>Lưu ý:</strong> Link tải có thể hết hạn sau một thời gian. Vui lòng tải xuống ngay!</p>
                <p class="video-note">🎬 <strong>Video TikTok:</strong> Có thể xem trước và tải ở nhiều định dạng!</p>
            </div>
        `;
    } else {
        content = `
            <h3>❌ Không tìm thấy video</h3>
            <p>Không thể tải video từ URL này. Vui lòng kiểm tra lại!</p>
        `;
    }

    resultContent.innerHTML = content;
    resultSection.style.display = 'block';

    // Gán sự kiện copy tiêu đề sau khi render
    setTimeout(() => {
        document.querySelectorAll('.copy-title-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const raw = btn.getAttribute('data-title') || '';
                const decoded = raw ? decodeURIComponent(raw) : '';
                copyTitle(decoded);
            });
        });
    }, 0);

    // Thêm event listener cho video để xử lý lỗi và controls
    setTimeout(() => {
        const video = document.getElementById('mainVideoPlayer');
        if (video) {
            // Video event listeners
            video.addEventListener('error', function(e) {
                Logger.media.video('Error occurred', video.error);
                updateVideoStatus('Lỗi phát video');
                
                // Try fallback source if available
                if (video.currentSrc === proxyVideoUrl) {
                    Logger.media.video('Trying fallback source');
                    video.src = bestVideo.url;
                    video.load();
                } else {
                    showVideoError();
                }
            });

            video.addEventListener('loadstart', function() {
                Logger.media.video('Loading started');
                updateVideoStatus('Đang tải...');
            });

            video.addEventListener('loadedmetadata', function() {
                Logger.media.video('Metadata loaded');
                updateVideoStatus('Đã tải metadata');
                updateDuration();
            });

            video.addEventListener('canplay', function() {
                Logger.media.video('Can play successfully');
                updateVideoStatus('Sẵn sàng phát');
                
                // Check audio availability
                if (video.audioTracks && video.audioTracks.length > 0) {
                    updateAudioStatus('Có âm thanh');
                } else {
                    updateAudioStatus('Không có âm thanh');
                }
            });

            video.addEventListener('playing', function() {
                Logger.media.video('Video playing');
                updateVideoStatus('Đang phát');
                updatePlayPauseButton(true);
            });

            video.addEventListener('pause', function() {
                Logger.media.video('Video paused');
                updateVideoStatus('Đã tạm dừng');
                updatePlayPauseButton(false);
            });

            video.addEventListener('timeupdate', function() {
                updateProgress();
            });

            video.addEventListener('ended', function() {
                Logger.media.video('Video ended');
                updateVideoStatus('Đã kết thúc');
                updatePlayPauseButton(false);
            });

            // Thử tải video để kiểm tra
            video.load();
            
            // Initialize video controls
            initializeVideoControls();
            
            // Initialize volume
            initializeVolume();
        }
    }, 100);
}

// Hiển thị lỗi video
function showVideoError() {
    const videoPlayer = document.querySelector('.video-player');
    if (videoPlayer) {
        videoPlayer.innerHTML = `
            <div class="video-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Không thể phát video. Có thể do:</p>
                <ul>
                    <li>Link video đã hết hạn</li>
                    <li>Trình duyệt không hỗ trợ định dạng</li>
                    <li>Vấn đề về CORS</li>
                </ul>
                <p class="note">💡 Bạn vẫn có thể tải video về máy!</p>
                <button class="btn-primary" onclick="retryVideo()">
                    <i class="fas fa-redo"></i>
                    Thử lại
                </button>
            </div>
        `;
    }
}

// Thử lại video
function retryVideo() {
    const video = document.getElementById('mainVideoPlayer');
    if (video) {
        video.load();
        video.play().catch(e => {
            Logger.media.video('Play failed', e);
        });
    }
}

// Video Controls Functions
function initializeVideoControls() {
    const video = document.getElementById('mainVideoPlayer');
    const progressBar = document.getElementById('progressBar');
    const progressFill = document.getElementById('progressFill');
    
    if (video && progressBar && progressFill) {
        // Click on progress bar to seek
        progressBar.addEventListener('click', function(e) {
            const rect = progressBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percentage = clickX / rect.width;
            const newTime = percentage * video.duration;
            video.currentTime = newTime;
        });
    }
}

function togglePlayPause() {
    const video = document.getElementById('mainVideoPlayer');
    if (video) {
        if (video.paused) {
            video.play().catch(e => {
                Logger.media.video('Play failed', e);
                updateVideoStatus('Lỗi phát video');
            });
        } else {
            video.pause();
        }
    }
}

function updatePlayPauseButton(isPlaying) {
    const playPauseBtn = document.getElementById('playPauseBtn');
    if (playPauseBtn) {
        const icon = playPauseBtn.querySelector('i');
        if (icon) {
            icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }
}

function updateProgress() {
    const video = document.getElementById('mainVideoPlayer');
    const progressFill = document.getElementById('progressFill');
    const currentTimeSpan = document.getElementById('currentTime');
    
    if (video && progressFill && currentTimeSpan) {
        const percentage = (video.currentTime / video.duration) * 100;
        progressFill.style.width = percentage + '%';
        currentTimeSpan.textContent = formatTime(video.currentTime);
    }
}

function updateDuration() {
    const video = document.getElementById('mainVideoPlayer');
    const durationSpan = document.getElementById('duration');
    
    if (video && durationSpan) {
        durationSpan.textContent = formatTime(video.duration);
    }
}

function updateVideoStatus(status) {
    const statusSpan = document.getElementById('videoStatus');
    if (statusSpan) {
        statusSpan.textContent = status;
    }
}

function updateAudioStatus(status) {
    const audioStatusSpan = document.getElementById('audioStatus');
    if (audioStatusSpan) {
        audioStatusSpan.textContent = status;
    }
}

function toggleFullscreen() {
    const video = document.getElementById('mainVideoPlayer');
    if (video) {
        if (video.requestFullscreen) {
            video.requestFullscreen();
        } else if (video.webkitRequestFullscreen) {
            video.webkitRequestFullscreen();
        } else if (video.msRequestFullscreen) {
            video.msRequestFullscreen();
        }
    }
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Volume Control Functions
function toggleMute() {
    const video = document.getElementById('mainVideoPlayer');
    const volumeBtn = document.getElementById('volumeBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    
    if (video) {
        if (video.muted) {
            video.muted = false;
            video.volume = volumeSlider.value;
            volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            volumeSlider.value = video.volume;
            updateAudioStatus(`Âm thanh bình thường (${Math.round(video.volume * 100)}%)`);
        } else {
            video.muted = true;
            volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
            updateAudioStatus('Tắt tiếng');
        }
    }
}

function setVolume(value) {
    const video = document.getElementById('mainVideoPlayer');
    const volumeBtn = document.getElementById('volumeBtn');
    
    if (video) {
        video.volume = parseFloat(value);
        video.muted = false;
        
        // Update volume button icon
        if (value == 0) {
            volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
            updateAudioStatus('Tắt tiếng');
        } else if (value < 0.5) {
            volumeBtn.innerHTML = '<i class="fas fa-volume-down"></i>';
            updateAudioStatus(`Âm thanh thấp (${Math.round(value * 100)}%)`);
        } else {
            volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            updateAudioStatus(`Âm thanh bình thường (${Math.round(value * 100)}%)`);
        }
    }
}

// Initialize volume on video load
function initializeVolume() {
    const video = document.getElementById('mainVideoPlayer');
    const volumeSlider = document.getElementById('volumeSlider');
    
    if (video && volumeSlider) {
        // Force unmute and set volume
        video.muted = false;
        video.volume = 1.0;
        volumeSlider.value = 1.0;
        
        // Update audio status
        updateAudioStatus('Âm thanh bình thường (100%)');
        
        // Force play to test audio (will be paused immediately)
        video.play().then(() => {
            video.pause();
            Logger.media.video('Audio test successful');
        }).catch(e => {
            Logger.media.video('Audio test failed', e);
            updateAudioStatus('Không thể phát âm thanh');
        });
    }
}

// Hiển thị kết quả cho ảnh TikTok
function showImageResults(mediaInfo) {
    let content = '';

    if (mediaInfo.medias && mediaInfo.medias.length > 0) {
        const imageMedias = mediaInfo.medias.filter(media => media.type === 'image');
        const audioMedias = mediaInfo.medias.filter(media => media.type === 'audio');

        // Get platform info
        const platformInfo = mediaInfo.platform_info || PLATFORM_INFO[mediaInfo.platform] || { name: 'Unknown', icon: 'fas fa-question', color: '#666' };
        
        content = `
            <div class="media-platform-header">
                <div class="platform-badge">
                    <i class="${platformInfo.icon}" style="color: ${platformInfo.color}"></i>
                    <span>${platformInfo.name}</span>
                </div>
            </div>
            
            <h3>🖼️ Tìm thấy ${imageMedias.length} ảnh ${platformInfo.name}</h3>

            <div class="media-info-header">
                <div class="media-info-basic">
                    <h4>${mediaInfo.title || 'Không có tiêu đề'}</h4>
                    ${mediaInfo.title ? `<button class="btn-secondary copy-title-btn" data-title="${encodeURIComponent(mediaInfo.title)}"><i class="fas fa-copy"></i> Copy tiêu đề</button>` : ''}
                    <p class="author">👤 <strong>Tác giả:</strong> ${mediaInfo.author || 'Không có tác giả'}</p>
                    ${mediaInfo.unique_id ? `<p class="username">🔖 <strong>Username:</strong> @${mediaInfo.unique_id}</p>` : ''}
                    <p class="source">🌐 <strong>Nguồn:</strong> ${mediaInfo.source || 'Không xác định'}</p>
                </div>
                ${mediaInfo.thumbnail ? `<img src="${mediaInfo.thumbnail}" alt="Thumbnail" class="media-thumbnail-large" onerror="this.style.display='none'">` : ''}
            </div>

            <div class="images-grid">
                <h3>📸 Danh sách ảnh có thể tải:</h3>
                ${imageMedias.map((image, index) => {
                    const imageFileName = `kzi_image_${index + 1}_${Date.now()}.${image.extension || 'jpg'}`;
                    return `
                        <div class="image-item">
                            <div class="image-preview">
                                <img src="${image.url}" alt="Ảnh ${index + 1}" class="image-thumbnail"
                                     onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlICR7aW5kZXggKyAxfTwvdGV4dD48L3N2Zz4='; this.alt='Ảnh ${index + 1} - Không thể tải';">
                                <div class="image-overlay">
                                    <span class="image-number">Ảnh ${index + 1}</span>
                                </div>
                            </div>
                            <div class="image-info">
                                <div class="image-details">
                                    <h4>Ảnh ${index + 1}</h4>
                                    <p class="quality">🎯 <strong>Độ phân giải:</strong> ${formatQuality(image.quality, true)}</p>
                                    <p class="format">📁 <strong>Định dạng:</strong> ${image.extension?.toUpperCase() || 'Không xác định'}</p>
                                    ${image.size > 0 ? `<p class="size">💾 <strong>Kích thước:</strong> ${formatFileSize(image.size)}</p>` : ''}
                                    <p class="file-name">📄 Tên file: <strong>${imageFileName}</strong></p>
                                </div>
                                <div class="image-actions">
                                    <button class="btn-primary download-btn" onclick="downloadImage('${image.url}', '${imageFileName}', ${index + 1})">
                                        <i class="fas fa-download"></i>
                                        Tải ảnh ${index + 1}
                                    </button>
                                    <button class="btn-secondary" onclick="copyDownloadLink('${image.url}')">
                                        <i class="fas fa-copy"></i>
                                        Copy link
                                    </button>
                                    <button class="btn-info" onclick="previewImage('${image.url}', 'Ảnh ${index + 1}')">
                                        <i class="fas fa-eye"></i>
                                        Xem ảnh
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            ${audioMedias.length > 0 ? `
                <div class="audio-section">
                    <h3>🎵 Audio nền (nếu có):</h3>
                    ${audioMedias.map((audio, index) => {
                        const audioFileName = `kzi_audio_${index + 1}_${Date.now()}.${audio.extension || 'mp3'}`;
                        return `
                            <div class="audio-item">
                                <div class="audio-info">
                                    <div class="audio-details">
                                        <h4>Audio ${index + 1}</h4>
                                        <p class="duration">⏱️ <strong>Thời lượng:</strong> ${formatDuration(audio.duration)}</p>
                                        <p class="format">📁 <strong>Định dạng:</strong> ${audio.extension?.toUpperCase() || 'Không xác định'}</p>
                                        ${audio.size > 0 ? `<p class="size">💾 <strong>Kích thước:</strong> ${formatFileSize(audio.size)}</p>` : ''}
                                        <p class="file-name">📄 Tên file: <strong>${audioFileName}</strong></p>
                                    </div>
                                    <div class="audio-actions">
                                        <button class="btn-primary download-btn" onclick="downloadAudio('${audio.url}', '${audioFileName}', ${index + 1})">
                                            <i class="fas fa-download"></i>
                                            Tải audio ${index + 1}
                                        </button>
                                        <button class="btn-secondary" onclick="copyDownloadLink('${audio.url}')">
                                            <i class="fas fa-copy"></i>
                                            Copy link
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : ''}

            <div class="media-info-footer">
                <p class="note">💡 <strong>Lưu ý:</strong> Link tải có thể hết hạn sau một thời gian. Vui lòng tải xuống ngay!</p>
                <p class="image-note">🖼️ <strong>Ảnh TikTok:</strong> Mỗi ảnh có thể tải riêng biệt!</p>
            </div>
        `;
    } else {
        content = `
            <h3>❌ Không tìm thấy ảnh</h3>
            <p>Không thể tải ảnh từ URL này. Vui lòng kiểm tra lại!</p>
        `;
    }

    resultContent.innerHTML = content;
    resultSection.style.display = 'block';

    // Gán sự kiện copy tiêu đề sau khi render
    setTimeout(() => {
        document.querySelectorAll('.copy-title-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const raw = btn.getAttribute('data-title') || '';
                const decoded = raw ? decodeURIComponent(raw) : '';
                copyTitle(decoded);
            });
        });
    }, 0);
}

// Tải video về máy
async function downloadVideo(videoUrl, fileName) {
    showToast('Đang tải video...');
    Logger.download.start('VIDEO', videoUrl, fileName);
    
    try {
        // Hiển thị loading cho nút tải
        const downloadBtn = event.target;
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tải...';
        downloadBtn.disabled = true;
        
        // Sử dụng proxy API để tải xuống
        const downloadUrl = `/api/download/download?url=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(fileName)}`;
        Logger.info('Download URL:', downloadUrl);
        
        // Method 1: Tạo link tải ẩn và click
        try {
            Logger.download.method(1, 'start', 'Creating download link...');
            
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            
            // Thêm vào DOM
            document.body.appendChild(link);
            Logger.download.method(1, 'progress', 'Link added to DOM');
            
            // Click link
            link.click();
            Logger.download.method(1, 'progress', 'Link clicked');
            
            // Xóa link
            document.body.removeChild(link);
            Logger.download.method(1, 'progress', 'Link removed from DOM');
            
            showToast('Bắt đầu tải video!');
            Logger.download.method(1, 'success', 'Download link clicked successfully');
            
        } catch (linkError) {
            Logger.download.method(1, 'failed', linkError.message);
            
            // Method 2: Mở trong tab mới
            try {
                Logger.download.method(2, 'start', 'Opening in new tab...');
                
                const newTab = window.open(downloadUrl, '_blank');
                
                if (newTab) {
                    Logger.download.method(2, 'success', 'Download opened in new tab');
                    showToast('Bắt đầu tải video (new tab)!');
                } else {
                    throw new Error('Popup blocked');
                }
                
            } catch (tabError) {
                Logger.download.method(2, 'failed', tabError.message);
                
                // Method 3: Copy link
                try {
                    Logger.download.method(3, 'start', 'Copying link to clipboard...');
                    
                    await navigator.clipboard.writeText(videoUrl);
                    showToast('Đã copy link video vào clipboard! Vui lòng tải thủ công.');
                    Logger.download.method(3, 'success', 'Link copied to clipboard');
                    
                } catch (clipboardError) {
                    Logger.download.method(3, 'failed', clipboardError.message);
                    showToast('Không thể tải video. Vui lòng copy link và tải thủ công!');
                }
            }
        }
        
        // Khôi phục nút tải sau 3 giây
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
            Logger.info('Button restored');
        }, 3000);
        
    } catch (error) {
        Logger.error('Download video failed', error);
        showToast('Lỗi khi tải video!');
        
        // Khôi phục nút tải nếu có lỗi
        const downloadBtn = event.target;
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Tải lại';
        downloadBtn.disabled = false;
    }
    
    Logger.download.end('VIDEO', true);
}

// Tải ảnh về máy
async function downloadImage(imageUrl, fileName, imageNumber) {
    showToast(`Đang tải ảnh ${imageNumber}...`);
    Logger.download.start('IMAGE', imageUrl, fileName);
    Logger.info('Image number:', imageNumber);
    
    try {
        // Hiển thị loading cho nút tải cụ thể
        const downloadBtn = event.target;
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tải...';
        downloadBtn.disabled = true;
        
        // Sử dụng proxy API để tải xuống
        const downloadUrl = `/api/download/download?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(fileName)}`;
        Logger.info('Download URL:', downloadUrl);
        
        // Method 1: Tạo link tải ẩn và click
        try {
            Logger.download.method(1, 'start', 'Creating download link...');
            
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            
            // Thêm vào DOM
            document.body.appendChild(link);
            Logger.download.method(1, 'progress', 'Link added to DOM');
            
            // Click link
            link.click();
            Logger.download.method(1, 'progress', 'Link clicked');
            
            // Xóa link
            document.body.removeChild(link);
            Logger.download.method(1, 'progress', 'Link removed from DOM');
            
            showToast(`Bắt đầu tải ảnh ${imageNumber}!`);
            Logger.download.method(1, 'success', 'Download link clicked successfully');
            
        } catch (linkError) {
            Logger.download.method(1, 'failed', linkError.message);
            
            // Method 2: Mở trong tab mới
            try {
                Logger.download.method(2, 'start', 'Opening in new tab...');
                
                const newTab = window.open(downloadUrl, '_blank');
                
                if (newTab) {
                    Logger.download.method(2, 'success', 'Download opened in new tab');
                    showToast(`Bắt đầu tải ảnh ${imageNumber} (new tab)!`);
                } else {
                    throw new Error('Popup blocked');
                }
                
            } catch (tabError) {
                Logger.download.method(2, 'failed', tabError.message);
                
                // Method 3: Copy link
                try {
                    Logger.download.method(3, 'start', 'Copying link to clipboard...');
                    
                    await navigator.clipboard.writeText(imageUrl);
                    showToast(`Đã copy link ảnh ${imageNumber} vào clipboard! Vui lòng tải thủ công.`);
                    Logger.download.method(3, 'success', 'Link copied to clipboard');
                    
                } catch (clipboardError) {
                    Logger.download.method(3, 'failed', clipboardError.message);
                    showToast(`Không thể tải ảnh ${imageNumber}. Vui lòng copy link và tải thủ công!`);
                }
            }
        }
        
        // Khôi phục nút tải sau 3 giây
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
            Logger.info('Button restored');
        }, 3000);
        
    } catch (error) {
        Logger.error(`Download image ${imageNumber} failed`, error);
        showToast(`Lỗi khi tải ảnh ${imageNumber}!`);
        
        // Khôi phục nút tải nếu có lỗi
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Tải lại';
        downloadBtn.disabled = false;
    }
    
    Logger.download.end('IMAGE', true);
}

// Tải audio về máy
async function downloadAudio(audioUrl, fileName, audioNumber) {
    showToast(`Đang tải audio ${audioNumber}...`);
    Logger.download.start('AUDIO', audioUrl, fileName);
    Logger.info('Audio number:', audioNumber);
    
    try {
        // Hiển thị loading cho nút tải cụ thể
        const downloadBtn = event.target;
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang tải...';
        downloadBtn.disabled = true;
        
        // Sử dụng proxy API để tải xuống
        const downloadUrl = `/api/download/download?url=${encodeURIComponent(audioUrl)}&filename=${encodeURIComponent(fileName)}`;
        Logger.info('Download URL:', downloadUrl);
        
        // Method 1: Tạo link tải ẩn và click
        try {
            Logger.download.method(1, 'start', 'Creating download link...');
            
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = fileName;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            
            // Thêm vào DOM
            document.body.appendChild(link);
            Logger.download.method(1, 'progress', 'Link added to DOM');
            
            // Click link
            link.click();
            Logger.download.method(1, 'progress', 'Link clicked');
            
            // Xóa link
            document.body.removeChild(link);
            Logger.download.method(1, 'progress', 'Link removed from DOM');
            
            showToast(`Bắt đầu tải audio ${audioNumber}!`);
            Logger.download.method(1, 'success', 'Download link clicked successfully');
            
        } catch (linkError) {
            Logger.download.method(1, 'failed', linkError.message);
            
            // Method 2: Mở trong tab mới
            try {
                Logger.download.method(2, 'start', 'Opening in new tab...');
                
                const newTab = window.open(downloadUrl, '_blank');
                
                if (newTab) {
                    Logger.download.method(2, 'success', 'Download opened in new tab');
                    showToast(`Bắt đầu tải audio ${audioNumber} (new tab)!`);
                } else {
                    throw new Error('Popup blocked');
                }
                
            } catch (tabError) {
                Logger.download.method(2, 'failed', tabError.message);
                
                // Method 3: Copy link
                try {
                    Logger.download.method(3, 'start', 'Copying link to clipboard...');
                    
                    await navigator.clipboard.writeText(audioUrl);
                    showToast(`Đã copy link audio ${audioNumber} vào clipboard! Vui lòng tải thủ công.`);
                    Logger.download.method(3, 'success', 'Link copied to clipboard');
                    
                } catch (clipboardError) {
                    Logger.download.method(3, 'failed', clipboardError.message);
                    showToast(`Không thể tải audio ${audioNumber}. Vui lòng copy link và tải thủ công!`);
                }
            }
        }
        
        // Khôi phục nút tải sau 3 giây
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
            Logger.info('Button restored');
        }, 3000);
        
    } catch (error) {
        Logger.error(`Download audio ${audioNumber} failed`, error);
        showToast(`Lỗi khi tải audio ${audioNumber}!`);
        
        // Khôi phục nút tải nếu có lỗi
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Tải lại';
        downloadBtn.disabled = false;
    }
    
    Logger.download.end('AUDIO', true);
}

// Xem trước ảnh
function previewImage(imageUrl, imageTitle) {
    // Tạo modal xem ảnh
    const previewModal = document.createElement('div');
    previewModal.className = 'preview-modal';
    previewModal.innerHTML = `
        <div class="preview-content">
            <div class="preview-header">
                <h3>${imageTitle}</h3>
                <button class="preview-close" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="preview-body">
                <img src="${imageUrl}" alt="${imageTitle}" class="preview-image">
            </div>
        </div>
    `;

    document.body.appendChild(previewModal);

    // Đóng modal khi click bên ngoài
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            previewModal.remove();
        }
    });
}

// Show error
function showError(message) {
    const content = `
        <h3>❌ Lỗi!</h3>
        <p>${message}</p>
    `;
    resultContent.innerHTML = content;
    resultSection.style.display = 'block';
}

// Copy download link to clipboard
function copyDownloadLink(link) {
    navigator.clipboard.writeText(link).then(() => {
        showToast('Đã sao chép link tải vào clipboard!');
    }).catch(() => {
        showToast('Không thể sao chép link!');
    });
}

// Copy media title to clipboard
function copyTitle(text) {
    try {
        const normalized = String(text || '').trim();
        if (!normalized) {
            showToast('Không có tiêu đề để sao chép!');
            return;
        }
        navigator.clipboard.writeText(normalized).then(() => {
            showToast('Đã sao chép tiêu đề vào clipboard!');
        }).catch(() => {
            // Fallback textarea
            const textarea = document.createElement('textarea');
            textarea.value = normalized;
            textarea.style.position = 'fixed';
            textarea.style.top = '-1000px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            try {
                document.execCommand('copy');
                showToast('Đã sao chép tiêu đề vào clipboard!');
            } catch (_) {
                showToast('Không thể sao chép tiêu đề!');
            } finally {
                document.body.removeChild(textarea);
            }
        });
    } catch (e) {
        showToast('Không thể sao chép tiêu đề!');
    }
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Format duration
function formatDuration(seconds) {
    if (seconds === 0) return '0s';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) return `${remainingSeconds}s`;
    return `${minutes}m ${remainingSeconds}s`;
}

// Format quality display
function formatQuality(quality, isImage) {
    if (!quality) return 'Không xác định';
    
    if (isImage) {
        // Xử lý độ phân giải ảnh (vd: 1080x1920p)
        if (quality.includes('x') && quality.includes('p')) {
            return quality;
        }
        // Xử lý quality string khác
        return quality.replace(/_/g, ' ').toUpperCase();
    } else {
        // Xử lý quality video
        return quality.replace(/_/g, ' ').toUpperCase();
    }
}

// Hiển thị kết quả cho audio (SoundCloud)
function showAudioResults(mediaInfo) {
    let content = '';

    if (mediaInfo.medias && mediaInfo.medias.length > 0) {
        const audioMedias = mediaInfo.medias.filter(media => media.type === 'audio');

        // Get platform info
        const platformInfo = mediaInfo.platform_info || PLATFORM_INFO[mediaInfo.platform] || { name: 'Unknown', icon: 'fas fa-question', color: '#666' };
        
        content = `
            <div class="result-card">
                <div class="result-header">
                    <div class="platform-badge" style="background-color: ${platformInfo.color}">
                        <i class="${platformInfo.icon}"></i>
                        <span>${platformInfo.name}</span>
                    </div>
                    <div class="media-type-badge audio">
                        <i class="fas fa-music"></i>
                        <span>Audio</span>
                    </div>
                </div>
                
                <div class="media-preview">
                    <div class="audio-preview">
                        <div class="audio-thumbnail">
                            ${mediaInfo.thumbnail ? `<img src="${mediaInfo.thumbnail}" alt="Audio thumbnail" onerror="this.style.display='none'">` : ''}
                            <div class="audio-icon">
                                <i class="fas fa-music"></i>
                            </div>
                        </div>
                        <div class="audio-info">
                            <h3>${mediaInfo.title || 'Không có tiêu đề'}</h3>
                            ${mediaInfo.title ? `<button class="btn-secondary copy-title-btn" data-title="${encodeURIComponent(mediaInfo.title)}"><i class="fas fa-copy"></i> Copy tiêu đề</button>` : ''}
                            <p class="author">👤 ${mediaInfo.author || 'Không có tác giả'}</p>
                            <p class="duration">⏱️ ${formatDuration(mediaInfo.duration || 0)}</p>
                        </div>
                    </div>
                    
                    <!-- Audio Player -->
                    <div class="audio-player-container">
                        <audio id="audioPlayer" class="audio-player" controls preload="metadata">
                            <source src="${audioMedias[0].url}" type="audio/mpeg">
                            <source src="${audioMedias[0].url}" type="audio/mp3">
                            Trình duyệt của bạn không hỗ trợ phát audio.
                        </audio>
                        <div class="audio-player-info">
                            <div class="audio-quality-info">
                                <span class="quality-badge">${audioMedias[0].quality || 'High'}</span>
                                <span class="format-badge">${audioMedias[0].extension.toUpperCase()}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="download-options">
                    <h4>🎵 Tải Audio</h4>
                    <div class="download-buttons">
        `;

        // Thêm các tùy chọn download cho audio
        audioMedias.forEach((audio, index) => {
            const qualityText = formatQuality(audio.quality, false);
            const sizeText = audio.size ? formatFileSize(audio.size) : 'Không xác định';
            const filename = `${mediaInfo.title || 'audio'}.${audio.extension}`;
            
            content += `
                <div class="download-option">
                    <div class="option-info">
                        <span class="quality">${qualityText}</span>
                        <span class="format">${audio.extension.toUpperCase()}</span>
                        <span class="size">${sizeText}</span>
                    </div>
                    <div class="option-actions">
                        <button class="download-btn-small" onclick="downloadMedia('${audio.url}', '${filename}')">
                            <i class="fas fa-download"></i>
                            Tải xuống
                        </button>
                        <button class="copy-btn" onclick="copyDownloadLink('${audio.url}')">
                            <i class="fas fa-copy"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        content += `
                    </div>
                </div>
            </div>
        `;
    } else {
        content = `
            <div class="result-card">
                <h3>❌ Không tìm thấy audio</h3>
                <p>Không thể tải audio từ URL này.</p>
            </div>
        `;
    }

    resultContent.innerHTML = content;
    resultSection.style.display = 'block';
    hideLoading();
    
    // Setup audio player events
    setupAudioPlayer();
}

// Setup Audio Player Events
function setupAudioPlayer() {
    const audioPlayer = document.getElementById('audioPlayer');
    if (!audioPlayer) return;
    
    // Audio player event listeners
    audioPlayer.addEventListener('loadstart', () => {
        console.log('Audio loading started');
        showToast('Đang tải audio...');
    });
    
    audioPlayer.addEventListener('canplay', () => {
        console.log('Audio can start playing');
        showToast('Audio sẵn sàng phát!');
    });
    
    audioPlayer.addEventListener('play', () => {
        console.log('Audio started playing');
        Logger.media.audio('Audio playback started');
    });
    
    audioPlayer.addEventListener('pause', () => {
        console.log('Audio paused');
        Logger.media.audio('Audio playback paused');
    });
    
    audioPlayer.addEventListener('ended', () => {
        console.log('Audio playback ended');
        Logger.media.audio('Audio playback completed');
        showToast('Phát audio hoàn tất!');
    });
    
    audioPlayer.addEventListener('error', (e) => {
        console.error('Audio player error:', e);
        Logger.error('Audio player error', e);
        showToast('Lỗi phát audio! Vui lòng thử tải xuống.');
    });
    
    audioPlayer.addEventListener('timeupdate', () => {
        // Update progress if needed
        const currentTime = audioPlayer.currentTime;
        const duration = audioPlayer.duration;
        if (duration > 0) {
            const progress = (currentTime / duration) * 100;
            // You can add progress bar update here if needed
        }
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (audioPlayer && document.activeElement !== audioPlayer) {
            if (e.code === 'Space') {
                e.preventDefault();
                if (audioPlayer.paused) {
                    audioPlayer.play();
                } else {
                    audioPlayer.pause();
                }
            }
        }
    });
}

// Extract MP3 function (placeholder)
function extractMP3(videoUrl, fileName) {
    showToast('Tính năng trích xuất MP3 đang được phát triển!');
}

// Validate URL
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// Show loading modal
function showLoading() {
    loadingModal.style.display = 'block';
}

// Hide loading modal
function hideLoading() {
    loadingModal.style.display = 'none';
}

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Toast Notification
function showToast(message) {
    // Tạo toast element
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    // Hiển thị toast
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Ẩn toast sau 3 giây
    setTimeout(() => {
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}
