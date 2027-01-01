import { menuClickSound, settingClickSound } from "./audio.js";
import { setWakeLockDownloading } from "./wakelock.js";

let themeHooks = {};
export function setupThemes(hooks) {
  themeHooks = hooks;
}

let currentTheme = 'default';
export function getCurrentTheme() {
  return currentTheme;
}

const lobby = document.getElementById('lobby');
const gameDiv = document.getElementById('game');
const backLobbyBtn = document.getElementById('backLobbyBtn');
const themeOptions = document.getElementById('themeOptions');
const rainContainer = document.getElementById('rain-container');
const moon = document.getElementById('moon');
const sun = document.getElementById('sun');
const starContainer = document.getElementById('star-container');

// ⭐=========================================⭐
// ⭐ LIVE THEME VIDEO DATABASE (PHASE 1) ⭐
// ⭐=========================================⭐
const BASE_VIDEO_URL = "https://cdn.jsdelivr.net/gh/shubhamsinghmzp1122-hub/TicTacTue@main/";

const liveWeatherVideos = {
    sunny: { morning: "sunny_morning.mp4", afternoon: "sunny_afternoon.mp4", evening: "sunny_evening.mp4", night: "sunny_night.mp4" },
    rainy: { morning: "rainy_morning.mp4", afternoon: "rainy_afternoon.mp4", evening: "rainy_evening.mp4", night: "rainy_night.mp4" },
    cloudy: { morning: "cloudy_morning.mp4", afternoon: "cloudy_afternoon.mp4", evening: "cloudy_evening.mp4", night: "cloudy_night.mp4" },
    windy: { morning: "windy_morning.mp4", afternoon: "windy_afternoon.mp4", evening: "windy_evening.mp4", night: "windy_night.mp4" },
    snowy: { morning: "snowy_morning.mp4", afternoon: "snowy_afternoon.mp4", evening: "snowy_evening.mp4", night: "snowy_night.mp4" },
    foggy: { morning: "foggy_morning.mp4", afternoon: "foggy_afternoon.mp4", evening: "foggy_evening.mp4", night: "foggy_night.mp4" },
    stormy: { morning: "stormy_morning.mp4", afternoon: "stormy_afternoon.mp4", evening: "stormy_evening.mp4", night: "stormy_night.mp4" },
    lightning: { morning: "lightning_morning.mp4", afternoon: "lightning_afternoon.mp4", evening: "lightning_evening.mp4", night: "lightning_night.mp4" },
    partly_cloudy: { morning: "partly_cloudy_morning.mp4", afternoon: "partly_cloudy_afternoon.mp4", evening: "partly_cloudy_evening.mp4", night: "partly_cloudy_night.mp4" },
    frosty: { morning: "frosty_morning.mp4", afternoon: "frosty_afternoon.mp4", evening: "frosty_evening.mp4", night: "frosty_night.mp4" },
    tornado: { morning: "tornado_morning.mp4", afternoon: "tornado_afternoon.mp4", evening: "tornado_evening.mp4", night: "tornado_night.mp4" },
    hot: { morning: "hot_morning.mp4", afternoon: "hot_afternoon.mp4", evening: "hot_evening.mp4", night: "hot_night.mp4" },
    cold: { morning: "cold_morning.mp4", afternoon: "cold_afternoon.mp4", evening: "cold_evening.mp4", night: "cold_night.mp4" }
};

let isLiveThemeActive = false; // Ye check karega ki theme ON hai ya OFF

// ⭐=====================================================⭐
// ⭐ ADVANCED LIVE THEME DOWNLOAD CONTROLLER (FIXED) ⭐
// ⭐=====================================================⭐
const CACHE_NAME = 'live-theme-videos-v1';

let downloadQueue = [];
let isDownloadPaused = false;
window.autoPausedForMatch = false; // naya push system
let currentDownloadIndex = 0;
let totalFilesCount = 52;
let activeDownloadRunId = 0;

// 1. Queue Builder
function buildDownloadQueue() {
    downloadQueue = [];
    for (let weather in liveWeatherVideos) {
        for (let time in liveWeatherVideos[weather]) {
            downloadQueue.push(BASE_VIDEO_URL + liveWeatherVideos[weather][time]);
        }
    }
    totalFilesCount = downloadQueue.length;
}

// 2. Initial State Load (App Open)
async function initDownloadState() {
    buildDownloadQueue();
    const savedIndex = localStorage.getItem('liveTheme_downloadIndex');
    const savedPercent = localStorage.getItem('liveTheme_downloadPercent');
    const isCompleted = localStorage.getItem('liveTheme_downloadComplete');

    const btn = document.getElementById('startDownloadPackBtn');
    const resetBtn = document.getElementById('resetDownloadPackBtn');
    const progressBar = document.getElementById('packProgressBar');
    const percentText = document.getElementById('packPercentText');
    const statusText = document.getElementById('packStatusText');

    if (isCompleted === 'true') {
        progressBar.style.width = "100%";
        percentText.innerText = "100%";
        statusText.innerText = "Pack Installed Successfully! 🚀";
        statusText.style.color = "#00ff4d";
        btn.innerText = "✅ APPLY LIVE THEME";
        btn.style.background = "#00ff4d";
        btn.style.color = "#000";
        btn.onclick = () => activateLiveTheme();
        resetBtn.style.display = 'block';
        return;
    }

// 👇 YAHAN SE COPY KARO AUR PASTE KAR DO 👇
    if (savedIndex && parseInt(savedIndex) > 0) {
        currentDownloadIndex = parseInt(savedIndex);
        let pct = savedPercent || "0%";
        progressBar.style.width = pct;
        percentText.innerText = pct;
        statusText.innerText = `Paused at ${currentDownloadIndex}/${totalFilesCount}`;
        btn.innerText = "▶️ RESUME";
        resetBtn.style.display = 'block';
        
        // 👇 Ye ek line game ko yaad dila degi ki download already ruka hua hai
        isDownloadPaused = true; 
    }
}

// 3. Main Download Loop
async function startLiveThemeDownload() {
    if (!navigator.onLine) {
        window.showToast("Internet connection nahi hai bhai! 🌐");
        return;
    }

    isDownloadPaused = false;
    if (downloadQueue.length === 0) buildDownloadQueue();

    const btn = document.getElementById('startDownloadPackBtn');
    const pauseBtn = document.getElementById('pauseDownloadPackBtn');
    const resetBtn = document.getElementById('resetDownloadPackBtn');
    const progressBar = document.getElementById('packProgressBar');
    const percentText = document.getElementById('packPercentText');
    const statusText = document.getElementById('packStatusText');

    // UI INSTANT UPDATE: Hide Download/Resume, Show Pause
    btn.style.display = 'none';
    pauseBtn.style.display = 'block';
    pauseBtn.innerText = "⏸️ PAUSE";
    resetBtn.style.display = 'block';
    
    const runId = ++activeDownloadRunId;
    setWakeLockDownloading(true);
    try {
        const cache = await caches.open(CACHE_NAME);

        while (currentDownloadIndex < totalFilesCount) {
            // Agar Pause dabaya hai toh turant loop break karo
            if (isDownloadPaused) {
                statusText.innerText = `Paused: ${currentDownloadIndex}/${totalFilesCount}`;
                return; // UI pehle hi pause button ne update kar diya hai
            }

            if (!navigator.onLine) {
                isDownloadPaused = true;
                window.showToast("Net band ho gaya! Pausing...");
                statusText.innerText = `Connection Lost! Paused.`;
                pauseBtn.style.display = 'none';
                btn.style.display = 'block';
                btn.innerText = "▶️ RESUME";
                return;
            }

            const url = downloadQueue[currentDownloadIndex];
            statusText.innerText = `Downloading Background ${currentDownloadIndex + 1} of ${totalFilesCount}...`;
            statusText.style.color = "#00ffff";

            const matched = await cache.match(url);
            if (!matched) {
                await cache.add(url);
            }

            // Dhyan rahe, await ke baad agar user ne pause dabaya hai, toh UI disturb na ho
            if (isDownloadPaused) return; 

            currentDownloadIndex++;
            let percent = Math.floor((currentDownloadIndex / totalFilesCount) * 100) + "%";
            progressBar.style.width = percent;
            percentText.innerText = percent;
            
            localStorage.setItem('liveTheme_downloadIndex', currentDownloadIndex);
            localStorage.setItem('liveTheme_downloadPercent', percent);
        }

        // Loop finished!
        localStorage.setItem('liveTheme_downloadComplete', 'true');
        statusText.innerText = "Pack Installed Successfully! 🚀";
        statusText.style.color = "#00ff4d";
        pauseBtn.style.display = 'none';
        btn.style.display = 'block';
        btn.innerText = "✅ APPLY LIVE THEME";
        btn.style.background = "#00ff4d";
        btn.style.color = "#000";
        btn.onclick = () => activateLiveTheme();

    } catch (error) {
        console.error("Download Error:", error);
        if (!isDownloadPaused) {
            statusText.innerText = "Download interrupted! Click Resume.";
            statusText.style.color = "#ff0055";
            pauseBtn.style.display = 'none';
            btn.style.display = 'block';
            btn.innerText = "▶️ RESUME";
        }
    } finally {
        if (runId === activeDownloadRunId) {
            setWakeLockDownloading(false);
        }
    }
}
// 4. INSTANT PAUSE BUTTON LOGIC
document.getElementById('pauseDownloadPackBtn').onclick = () => {
    settingClickSound();
    isDownloadPaused = true; // Is se background loop ruk jayega
    
    // UI Ko bina wait kiye INSTANT badal do!
    document.getElementById('pauseDownloadPackBtn').style.display = 'none';
    const startBtn = document.getElementById('startDownloadPackBtn');
    startBtn.style.display = 'block';
    startBtn.innerText = "▶️ RESUME";
    document.getElementById('packStatusText').innerText = "Pausing..."; 
};

// 5. CANCEL / RESET BUTTON LOGIC
document.getElementById('resetDownloadPackBtn').onclick = () => {
    menuClickSound();
    document.getElementById('resetDownloadConfirmModal').style.display = 'flex';
};

document.getElementById('confirmResetDownloadBtn').onclick = async () => {
    menuClickSound();
    document.getElementById('resetDownloadConfirmModal').style.display = 'none';
    
    isDownloadPaused = true;
    currentDownloadIndex = 0;
    
    // Purana data saaf karna
    await caches.delete(CACHE_NAME);
    localStorage.removeItem('liveTheme_downloadIndex');
    localStorage.removeItem('liveTheme_downloadPercent');
    localStorage.removeItem('liveTheme_downloadComplete');

    // UI reset 0%
    document.getElementById('packProgressBar').style.width = "0%";
    document.getElementById('packPercentText').innerText = "0%";
    document.getElementById('packStatusText').innerText = "Ready to Download";
    document.getElementById('packStatusText').style.color = "#fff";
    
    const btn = document.getElementById('startDownloadPackBtn');
    btn.style.display = 'block';
    btn.innerText = "⬇️ DOWNLOAD";
    btn.style.background = "#00ffff"; 
    btn.style.color = "#000";
    btn.onclick = () => startLiveThemeDownload();
    
    document.getElementById('pauseDownloadPackBtn').style.display = 'none';
    document.getElementById('resetDownloadPackBtn').style.display = 'none';
};

// Bind Start Button
document.getElementById('startDownloadPackBtn').onclick = () => startLiveThemeDownload();

// Initialize on Load
setTimeout(() => { initDownloadState(); }, 2000);

// ⭐=====================================================⭐
// ⭐ PHASE 3 & 4: WEATHER BRAIN & CROSS-FADE DIRECTOR  ⭐
// ⭐=====================================================⭐
let activeVideoPlayer = 1; 

// 1. WMO Code Mapping (API ke numbers ko apne folder names me badalna)
function mapWeatherCode(code) {
    if (code === 0) return 'sunny';
    if (code === 1 || code === 2) return 'partly_cloudy';
    if (code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'foggy';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rainy';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snowy';
    if (code >= 95 && code <= 99) return 'stormy';
    return 'cloudy'; // Agar API confuse ho jaye toh fallback
}

// 2. Time Detection (Phone ki ghadi se bina internet ke)
function getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 20) return 'evening';
    return 'night';
}

// ⭐ NAYA: SMART FALLBACK BRAIN (Memory + Calendar) ⭐
function getSmartFallbackWeather() {
    // 1. Pehle Memory check karo
    const savedWeather = localStorage.getItem('last_known_weather');
    if (savedWeather) return savedWeather;

    // 2. Agar memory khali hai, toh Calendar dekho
    const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
    if (month >= 2 && month <= 5) return 'hot';      // March se June (Garmi)
    if (month >= 6 && month <= 8) return 'rainy';    // July se Sept (Baarish)
    return 'cold';                                   // Oct se Feb (Sardi)
}
// 3. The Seamless Cross-Fade Video Director 🎬
let fadeCleanupTimer = null;
let currentPlayingVideoKey = "";

function clearVideoPlayer(player) {
    if (!player) return;
    player.oncanplay = null;
    player.pause();
    player.style.opacity = 0;
    if (player.dataset.blobUrl) {
        URL.revokeObjectURL(player.dataset.blobUrl);
        delete player.dataset.blobUrl;
    }
    if (player.getAttribute('src')) {
        player.removeAttribute('src');
        player.load();
    }
}

function stopLiveWeatherVideos() {
    if (fadeCleanupTimer) {
        clearTimeout(fadeCleanupTimer);
        fadeCleanupTimer = null;
    }
    currentPlayingVideoKey = "";
    clearVideoPlayer(document.getElementById('bgVideoPlayer1'));
    clearVideoPlayer(document.getElementById('bgVideoPlayer2'));
}

async function playWeatherVideo(weather, time) {
    if (!liveWeatherVideos[weather] || !liveWeatherVideos[weather][time]) {
        weather = 'cloudy';
    }

    const player1 = document.getElementById('bgVideoPlayer1');
    const player2 = document.getElementById('bgVideoPlayer2');
    if (!player1 || !player2) return;

    const nextPlayer = (activeVideoPlayer === 1) ? player2 : player1;
    const currentPlayer = (activeVideoPlayer === 1) ? player1 : player2;

    const videoKey = `${weather}_${time}`;
    // Agar wahi mausam + time pehle se chal raha hai toh dobara reload/data waste mat karo
    if (currentPlayingVideoKey === videoKey && currentPlayer.getAttribute('src')) {
        if (currentPlayer.paused) currentPlayer.play().catch(() => {});
        return;
    }

    const videoFileName = liveWeatherVideos[weather][time];
    const videoUrl = BASE_VIDEO_URL + videoFileName;

    try {
        if (fadeCleanupTimer) {
            clearTimeout(fadeCleanupTimer);
            fadeCleanupTimer = null;
        }
        clearVideoPlayer(nextPlayer);

        const cache = await caches.open(CACHE_NAME);
        const cachedRes = await cache.match(videoUrl);

        if (!isLiveThemeActive) return;

        if (cachedRes) {
            const blob = await cachedRes.blob();
            const blobUrl = URL.createObjectURL(blob);
            nextPlayer.dataset.blobUrl = blobUrl;
            nextPlayer.src = blobUrl;
        } else {
            nextPlayer.src = videoUrl;
        }

        nextPlayer.oncanplay = () => {
            nextPlayer.oncanplay = null; // Double-trigger protection
            if (!isLiveThemeActive) {
                clearVideoPlayer(nextPlayer);
                return;
            }
            nextPlayer.play().then(() => {
                if (!isLiveThemeActive) {
                    clearVideoPlayer(nextPlayer);
                    return;
                }
                nextPlayer.style.opacity = 1;
                currentPlayer.style.opacity = 0;
                activeVideoPlayer = (activeVideoPlayer === 1) ? 2 : 1;
                currentPlayingVideoKey = videoKey;

                // Fade-out ke 1.5s baad purane video ko pause + RAM se free karo
                if (fadeCleanupTimer) clearTimeout(fadeCleanupTimer);
                fadeCleanupTimer = setTimeout(() => {
                    if (currentPlayer.style.opacity === '0') {
                        clearVideoPlayer(currentPlayer);
                    }
                    fadeCleanupTimer = null;
                }, 1500);
            }).catch(e => console.log("AutoPlay blocked, waiting for interaction..."));
        };
    } catch (err) {
        console.log("Video Play Error:", err);
    }
}

// 4. THE MASTER TRIGGER
window.activateLiveTheme = function() {
    menuClickSound();
    document.getElementById('liveThemeModal').style.display = 'none';
    document.getElementById('gearBtn').style.display = 'flex'; // 👇 NAYA: Theme apply hone ke baad gear wapas laane ke liye
    
    // 🛑 FIX: Live Theme start hone se pehle baaki theme ki baarish/rang hata do
    if (!isLiveThemeActive) setTheme('default');
    
    isLiveThemeActive = true;
    
    // 🛑 FIX: Button ka naam update kar diya taaki apply hat jaye
    document.getElementById('startDownloadPackBtn').innerText = "✅ LIVE THEME ACTIVE";
    
    document.body.style.background = 'transparent';
    document.getElementById('lobby').style.background = 'transparent';
    document.getElementById('game').style.background = 'transparent';
    document.getElementById('liveThemeVideoContainer').style.display = 'block';
    
    window.showToast("Detecting local weather... 🌍");

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                const data = await res.json();
                
                const wmoCode = data.current_weather.weathercode;
                const weatherCondition = mapWeatherCode(wmoCode); // Map Code
                const timeCondition = getTimeOfDay(); // Map Time
                
                // ⭐ NAYA: Asli mausam ko Memory mein save karo ⭐
                localStorage.setItem('last_known_weather', weatherCondition);
                
                playWeatherVideo(weatherCondition, timeCondition);
                window.showToast(`Live BG: ${weatherCondition.toUpperCase()} ${timeCondition.toUpperCase()} 🎬`);
            } catch(error) {
                // Error aane par Naya Dimaag use karo
                let smartMausam = getSmartFallbackWeather();
                playWeatherVideo(smartMausam, getTimeOfDay());
            }
        }, (error) => {
            // Location block hone par Naya Dimaag use karo
            let smartMausam = getSmartFallbackWeather();
            window.showToast(`Location blocked. Smart Fallback: ${smartMausam.toUpperCase()} 🧠`);
            playWeatherVideo(smartMausam, getTimeOfDay());
        });
    } else {
        let smartMausam = getSmartFallbackWeather();
        playWeatherVideo(smartMausam, getTimeOfDay());
    }
};
document.querySelectorAll('#themeOptions .theme-btn:not(.vip-node)').forEach(btn => { btn.onclick = () => { settingClickSound(); const themeName = btn.textContent.includes('Love Mode') ? 'pink' : btn.textContent.toLowerCase().split(' ')[0]; setTheme(themeName); themeOptions.style.display = 'none'; document.getElementById('customPickerContainer').style.display = 'none'; }; });
document.getElementById('customToggleBtn').onclick = () => { settingClickSound(); const container = document.getElementById('customPickerContainer'); container.style.display = container.style.display === 'flex' ? 'none' : 'flex'; };

  // ⭐ OPEN LIVE THEME MODAL (HYBRID SYSTEM) ⭐
document.getElementById('liveThemeTriggerBtn').onclick = () => { 
    settingClickSound(); 
    document.getElementById('themeOptions').style.display = 'none'; 
    
    // Smart Hardware Detector
    if (checkDevicePower() === "HIGH_END") {
        // Ameer phone: Pura download modal kholo
        document.getElementById('liveThemeModal').style.display = 'flex'; 
        document.getElementById('gearBtn').style.display = 'none'; 
    } else {
        // Sasta/Purana phone: Modal bypass karo aur direct stream chalu karo!
        window.showToast("🚀 Smart Streaming Enabled for Low-End Device!");
        window.activateLiveTheme(); 
    }
};

document.getElementById('applyCustomBtn').onclick = () => { 
    settingClickSound(); 
    const bgColor = document.getElementById('customBgColor').value; 
    const textColor = document.getElementById('customTextColor').value; 
    let customEmoji = document.getElementById('customRainEmoji').value.trim(); 
    let isRainEnabled = document.getElementById('enableCustomRain').checked; 
    
    // 🧠 SMART FIX: Agar emoji khali hai, toh zabardasti rain band kar do
    if (customEmoji === '') { 
        isRainEnabled = false; 
        document.getElementById('enableCustomRain').checked = false;
    }
    
    const isNeonEnabled = document.getElementById('enableCustomNeon').checked; 
    setTheme('custom', bgColor, textColor, customEmoji, isRainEnabled, isNeonEnabled); 
    themeOptions.style.display = 'none'; 
    document.getElementById('customPickerContainer').style.display = 'none'; 
};

// 🧠 SMART UI FIX: Jab user bina emoji ke tick kare, toh usko rok do
document.getElementById('enableCustomRain').addEventListener('change', function() {
    const emojiVal = document.getElementById('customRainEmoji').value.trim();
    if (this.checked && emojiVal === '') {
        this.checked = false; // Tick ko wapas hata do
        if(window.showToast) window.showToast("⚠️ Pehle koi Emoji daal bhai!");
        document.getElementById('customRainEmoji').focus(); // Input box pe blink karao
    }
});

// 🧠 SMART UI FIX 2: Jab user emoji delete karde, toh tick apne aap hata do
document.getElementById('customRainEmoji').addEventListener('input', function() {
    if (this.value.trim() === '') {
        document.getElementById('enableCustomRain').checked = false;
    }
});

let customStyleTag = document.getElementById('customThemeStyle'); if (!customStyleTag) { customStyleTag = document.createElement('style'); customStyleTag.id = 'customThemeStyle'; document.head.appendChild(customStyleTag); }

// ⭐ PERSONAL THEME LOGIC (AUTO-COMPRESSOR & ULTRA-SAFE PROCESSOR) ⭐
window.personalThemeBlobUrl = null;
window.MAX_VIDEO_SIZE = 12 * 1024 * 1024; // Default safety ke liye 12MB

// 🔍 Hybrid Phone Speed Checker (APIs + Benchmark Fallback)
function checkDevicePower() {
    const cores = navigator.hardwareConcurrency || 4; 
    const ram = navigator.deviceMemory || 0; 

    if (cores >= 8 || ram >= 6) { return "HIGH_END"; }

    const start = performance.now();
    let result = 0;
    for (let i = 0; i < 2000000; i++) { result += Math.sqrt(i); }
    const timeTaken = performance.now() - start;
    
    return (timeTaken < 40) ? "HIGH_END" : "LOW_END";
}

// ⚙️ Website Load Hote Hi Chup-Chaap Faisla Lena
window.addEventListener('load', () => {
    setTimeout(() => {
        if (checkDevicePower() === "HIGH_END") {
            window.MAX_VIDEO_SIZE = 30 * 1024 * 1024; 
            console.log("✅ High-End Device: Video limit 30MB | Live Theme Download Available 📥");
        } else {
            window.MAX_VIDEO_SIZE = 12 * 1024 * 1024; 
            console.log("⚠️ Mid/Low-End Device: Video limit 12MB | Smart Streaming Active 🚀");
        }
    }, 500); 
});

// 🔮 INVISIBLE CANVAS IMAGE COMPRESSOR FUNCTION
function compressImageAndApply(file) {
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // Screen ke hisaab se max 1280px resolution calculate karna
            const MAX_WIDTH = 1280;
            const MAX_HEIGHT = 1280;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            } else {
                if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
            }

            // Canvas par fast render aur 80% quality compression
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Compressed HD Base64 Data URL
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);

            setTheme('personal');
            document.getElementById('lobby').style.background = 'transparent';
            document.getElementById('game').style.background = 'transparent';
            
            // Video chal rahi ho toh roko
            const pvContainer = document.getElementById('personalVideoContainer');
            if (pvContainer) pvContainer.style.display = 'none';

            // Compressed Light-Weight Image apply karo (Zero RAM Crash)
            document.body.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.75)), url('${compressedDataUrl}')`;
            document.body.style.backgroundSize = "cover";
            document.body.style.backgroundPosition = "center";
            document.body.style.backgroundAttachment = "fixed";
            
            window.showToast("✨ HD Photo Theme Applied!");
        };
        img.onerror = function() {
            window.showToast("❌ Image load nahi ho payi bhai!");
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

document.getElementById('personalThemeBtn').onclick = () => {
    settingClickSound();
    document.getElementById('personalThemeInput').click(); 
};

document.getElementById('personalThemeInput').onchange = (e) => {
    if (!navigator.onLine || window.isOfflineMode) {
        if (window.showToast) window.showToast("📡 Personal Theme ke liye Internet chalu karo!");
        document.getElementById('personalThemeInput').value = '';
        return;
    }

    const files = e.target.files;
    if (files.length === 0) return;
    const file = files[0];

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
        window.showToast("❌ Sirf Photo ya Video allow hai bhai!");
        document.getElementById('personalThemeInput').value = '';
        return;
    }

    // 🛑 DYNAMIC VIDEO LIMIT CHECK (Smart Hardware Logic)
    if (isVideo && file.size > window.MAX_VIDEO_SIZE) {
        const allowedSizeMB = window.MAX_VIDEO_SIZE / (1024 * 1024);
        window.showToast(`⚠️ Aapke phone ke hisaab se Video max ${allowedSizeMB}MB honi chahiye!`);
        document.getElementById('personalThemeInput').value = '';
        return;
    }

    window.showToast(`⏳ Optimizing & Loading Theme...`);
    document.getElementById('themeOptions').style.display = 'none';

    if (isImage) {
        compressImageAndApply(file);
    } else if (isVideo) {
        applyPersonalVideoTheme(file);
    }
    
    document.getElementById('personalThemeInput').value = '';
};

function applyPersonalVideoTheme(file) {
    setTheme('personal');
    document.getElementById('lobby').style.background = 'transparent';
    document.getElementById('game').style.background = 'transparent';

    if (window.personalThemeBlobUrl) {
        URL.revokeObjectURL(window.personalThemeBlobUrl);
    }
    window.personalThemeBlobUrl = URL.createObjectURL(file);

    document.body.style.backgroundImage = "none"; 
    
    let videoContainer = document.getElementById('personalVideoContainer');
    if (!videoContainer) {
        videoContainer = document.createElement('div');
        videoContainer.id = 'personalVideoContainer';
        videoContainer.style.position = 'fixed';
        videoContainer.style.top = '0';
        videoContainer.style.left = '0';
        videoContainer.style.width = '100vw';
        videoContainer.style.height = '100vh';
        videoContainer.style.zIndex = '-1';
        videoContainer.style.background = '#000';
        
        const videoEl = document.createElement('video');
        videoEl.id = 'personalVideoPlayer';
        videoEl.setAttribute('autoplay', '');
        videoEl.setAttribute('loop', '');
        videoEl.setAttribute('muted', '');
        videoEl.setAttribute('playsinline', '');
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.style.width = '100%';
        videoEl.style.height = '100%';
        videoEl.style.objectFit = 'cover';

        // 🛡️ Video Freeze Protection (Unfreeze Mechanism)
        videoEl.onerror = function() {
            if (!videoEl.getAttribute('src')) return;

            window.showToast("❌ Video format support nahi kar raha bhai!");
            setTheme('default');
        };

        const darkOverlay = document.createElement('div');
        darkOverlay.style.position = 'absolute';
        darkOverlay.style.top = '0';
        darkOverlay.style.left = '0';
        darkOverlay.style.width = '100%';
        darkOverlay.style.height = '100%';
        darkOverlay.style.background = 'rgba(0,0,0,0.75)';
        
        videoContainer.appendChild(videoEl);
        videoContainer.appendChild(darkOverlay);
        document.body.appendChild(videoContainer);
    }
    
    document.getElementById('personalVideoContainer').style.display = 'block';
    const player = document.getElementById('personalVideoPlayer');
    player.src = window.personalThemeBlobUrl;
    player.load();
    
    player.play().then(() => {
        window.showToast("🎬 Live Video Theme Active!");
    }).catch(e => {
        console.log("AutoPlay bypass attempt...");
        player.muted = true;
        player.play();
    });
}

export function setTheme(t, bgColor = '', textColor = '', customEmoji = '', isRainEnabled = false, isNeonEnabled = false){
  if (!window._keepingUiSkin && window.clearUiSkin) {
      window.clearUiSkin(true);
  }

  // 🛑 FIX: Jab naya theme select ho, toh Live Theme Video hide kar do!
  document.getElementById('liveThemeVideoContainer').style.display = 'none';
  isLiveThemeActive = false;
  stopLiveWeatherVideos();

  // 🛑 FIX: Agar koi aur theme laga, toh Personal Theme (Photo/Video) ko clear kar do
  if (t !== 'personal') {
      if (window.personalThemeBlobUrl) {
          URL.revokeObjectURL(window.personalThemeBlobUrl);
          window.personalThemeBlobUrl = null;
      }
      document.body.style.background = ""; // 🔥 YEH NAYI LINE ADD HUI HAI (Body fix)
      document.body.style.backgroundImage = "none";
      
      // Video chal rahi ho toh band karna
      const pvContainer = document.getElementById('personalVideoContainer');
      if (pvContainer) {
          const pPlayer = document.getElementById('personalVideoPlayer');
          if (pPlayer) { pPlayer.pause(); pPlayer.removeAttribute('src'); pPlayer.load(); }

          pvContainer.style.display = 'none';
      }

      // Lobby aur Game ke background ko wapas theek karna
      document.getElementById('lobby').style.background = ""; 
      document.getElementById('game').style.background = "";
  }

  currentTheme = t; document.body.className = t; lobby.className = 'lobby ' + t; gameDiv.className = 'game-board ' + t; 
  
  if (t === 'custom') {
      let customShadow = isNeonEnabled ? `2px 2px 5px rgba(0,0,0,0.9), 0 0 15px ${textColor}` : `2px 2px 5px rgba(0,0,0,0.9)`; let neonBox = isNeonEnabled ? `0 0 10px ${textColor}` : `none`; let hoverGlow = isNeonEnabled ? `0 0 20px ${textColor}` : `none`; let heavyGlow = isNeonEnabled ? `0 0 15px ${textColor}` : `none`;
      customStyleTag.innerHTML = `body.custom { background: ${bgColor} !important; color: ${textColor} !important; } .lobby.custom { background: ${bgColor} !important; color: ${textColor} !important; } .lobby.custom h1, .game-board.custom h1, .lobby.custom #liveOnlineText { color: ${textColor} !important; text-shadow: ${customShadow} !important; animation: none !important; } .lobby.custom .btn { border-color: ${textColor} !important; color: ${textColor} !important; background: rgba(0,0,0,0.7) !important; box-shadow: ${neonBox} !important;} .lobby.custom .btn:hover { background: ${textColor} !important; color: #000 !important; box-shadow: ${hoverGlow} !important; } .lobby.custom #settingBtn { background: ${textColor} !important; color: #000 !important; border: 2px solid #fff !important; box-shadow: ${neonBox} !important; text-shadow: none !important; } .lobby.custom #settingBtn:hover { background: #fff !important; color: #000 !important; box-shadow: ${hoverGlow} !important; } .game-board.custom #backLobbyBtn { border: 2px solid ${textColor} !important; color: ${textColor} !important; background: rgba(0,0,0,0.8) !important; text-shadow: none !important; box-shadow: ${neonBox} !important; } .game-board.custom #backLobbyBtn:hover { background: ${textColor} !important; color: #000 !important; box-shadow: ${heavyGlow} !important; } .game-board.custom #scoreboard, .game-board.custom #modeTitle, #level-info-text { color: ${textColor} !important; text-shadow: ${customShadow} !important; } .game-board.custom .cell { border-color: ${textColor} !important; background: rgba(0,0,0,0.6) !important; box-shadow: ${isNeonEnabled ? `inset 0 0 10px ${textColor}` : 'none'} !important; } .game-board.custom .board { border-color: ${textColor} !important; background: rgba(10,10,10,0.8) !important; box-shadow: ${heavyGlow} !important; } .game-board.custom .ultimate-board { border-color: ${textColor} !important; background: rgba(10,10,10,0.82) !important; box-shadow: ${heavyGlow} !important; } .game-board.custom .large-cell { background: rgba(0,0,0,0.6) !important; border-color: rgba(255,255,255,0.2) !important; } .game-board.custom .large-cell:not(.active-target):not(.won-o):not(.won-x):not(.won-draw) { opacity: 0.45; } .game-board.custom .large-cell.active-target { background: rgba(0,0,0,0.85) !important; border-color: ${textColor} !important; box-shadow: 0 0 0 1.5px ${textColor}, ${isNeonEnabled ? `0 0 18px ${textColor}, inset 0 0 10px ${textColor}` : `0 0 8px ${textColor}`} !important; opacity: 1 !important; } .game-board.custom .small-cell { border-color: ${textColor} !important; background: rgba(0,0,0,0.6) !important; box-shadow: ${isNeonEnabled ? `inset 0 0 5px ${textColor}` : 'none'} !important; } .game-board.custom .large-cell.won-draw::after { background: rgba(0,0,0,0.85) !important; color: ${textColor} !important; border-color: ${textColor} !important; opacity: 0.75; } .custom .drop { color: ${textColor} !important; text-shadow: ${isNeonEnabled ? `0 0 5px ${textColor}` : 'none'} !important; } .custom .drop::before { content: '${customEmoji}' !important; }`;
  } else { customStyleTag.innerHTML = ''; }

  document.querySelectorAll('.btn').forEach(b=>{ b.style.color="";b.style.textShadow="";b.style.borderColor="";b.style.boxShadow=""; b.style.background=""; });
  
// REPLACE WITH THIS:
if(t==='default'){ 
    document.querySelectorAll('.btn').forEach(b=>{ b.style.color="#fff"; b.style.borderColor="#00ffff"; b.style.background="rgba(0, 0, 0, 0.7)"; }); 
    backLobbyBtn.removeAttribute('style'); // Yeh CSS class ko bina disturbing chalne dega

  let oldSettingBtn = document.getElementById('settingBtn');
if (oldSettingBtn) {
    oldSettingBtn.style.cssText = `position:absolute;top:20px;left:20px;border:2px solid #ffffff !important;color:#000000 !important; padding:8px 15px;border-radius:12px;cursor:pointer;transition:0.3s; background:#00ffff !important; font-weight:900 !important; text-shadow:none !important; display:flex;align-items:center;gap:5px; z-index: 100 !important; box-shadow: 0 0 15px rgba(0, 255, 255, 0.8) !important; opacity: 1 !important;`;
        }
    } 
  stopRain(); stopNightSky(); stopDaySky();
  if (t === 'pink' || t === 'red' || t === 'yellow' || t === 'green' || (t === 'custom' && isRainEnabled)) { startRain(); } else if (t === 'dark') { startNightSky(); } else if (t === 'light') { startDaySky(); }
  if (themeHooks.updateLevelDisplay) themeHooks.updateLevelDisplay();
if (gameDiv.style.display === 'flex' && themeHooks.drawBoard) themeHooks.drawBoard();
}

function startDaySky() { sun.style.display = 'block'; } function stopDaySky() { sun.style.display = 'none'; } const numberOfStars = 100; function startNightSky() { stopNightSky(); moon.style.display = 'block'; starContainer.style.display = 'block'; for (let i = 0; i < numberOfStars; i++) { createStar(true); } } function createStar(isInitial = false) { const star = document.createElement('div'); star.classList.add('star'); const size = Math.random() * 2 + 1; const duration = Math.random() * 100 + 150; let delay = Math.random() * -duration; const left = Math.random() * 100; const top = Math.random() * 100; star.style.width = `${size}px`; star.style.height = `${size}px`; star.style.left = `${left}vw`; star.style.top = `${top}vh`; star.style.animationDuration = `${duration}s`; star.style.animationDelay = `${delay}s`; star.style.opacity = Math.random() * 0.7 + 0.3; star.addEventListener('animationend', () => { star.remove(); if (document.body.classList.contains('dark')) { createStar(false); } }); starContainer.appendChild(star); } function stopNightSky() { moon.style.display = 'none'; starContainer.style.display = 'none'; starContainer.innerHTML = ''; } const numberOfDrops = 50; function startRain() { stopRain(); for (let i = 0; i < numberOfDrops; i++) { createDrop(true); } } function createDrop(isInitial = false) { const drop = document.createElement('div'); drop.classList.add('drop'); const left = Math.random() * 100; const duration = Math.random() * 5 + 5; let delay = Math.random() * -10; if (isInitial) { delay = Math.random() * -duration; } else { delay = 0; drop.style.bottom = '100%'; } drop.style.left = `${left}vw`; drop.style.animationDuration = `${duration}s`; drop.style.animationDelay = `${delay}s`; const size = Math.random() * 0.5 + 1; drop.style.transform = `scale(${size})`; drop.addEventListener('animationend', () => { drop.remove(); const isCustomRain = document.body.classList.contains('custom') && document.getElementById('enableCustomRain').checked; if (document.body.classList.contains('pink') || document.body.classList.contains('red') || document.body.classList.contains('yellow') || document.body.classList.contains('green') || isCustomRain) { createDrop(false); } }); rainContainer.appendChild(drop); } function stopRain() { rainContainer.innerHTML = ''; }

// ⭐ NAYA ADDITION 2: SILENT AUTO-WEATHER REFRESHER (Har 15 Minute Mein) ⭐
setInterval(() => {
    if (isLiveThemeActive) {
        console.log("Background Check: Time & Weather update ho raha hai...");
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                try {
                    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                    const data = await res.json();
                    
                    const wmoCode = data.current_weather.weathercode;
                    const weatherCondition = mapWeatherCode(wmoCode);
                    const timeCondition = getTimeOfDay();
                    
                    // Chup-chaap nayi video chala do bina kisi Toast ya Popup ke
                    playWeatherVideo(weatherCondition, timeCondition);
                } catch (error) {
                    playWeatherVideo('cloudy', getTimeOfDay());
                }
            }, (error) => {
                playWeatherVideo('cloudy', getTimeOfDay());
            });
        } else {
            playWeatherVideo('cloudy', getTimeOfDay());
        }
    }
}, 15 * 60 * 1000); // 15 Minute (900,000 milliseconds)

// ⭐ PRO SLIDER + TYPEABLE HEX COLOR PICKER LOGIC (WITH STATE MEMORY) ⭐
let activeColorTarget = null;
const hueSlider = document.getElementById('hueSlider');
const lightSlider = document.getElementById('lightSlider');
const previewBox = document.getElementById('colorPreviewBox');
const hexInput = document.getElementById('tunerHexCode');

// 🧠 BG aur Text dono ki exact memory (Hue, Light + Exact HEX)
let savedBgHue = 240, savedBgLight = 14, savedBgHex = '#1A1A2E';
let savedTextHue = 168, savedTextLight = 50, savedTextHex = '#00FFCC';
let currentHexColor = '#00FFCC';

function hslToHex(h, s, l) {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function hexToHsl(hex) {
  let clean = hex.replace('#', '');
  if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h: Math.round(h) % 360, l: Math.round(l * 100) };
}

function normalizeHex(raw) {
  const clean = (raw || '').replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
  if (clean.length === 3) return '#' + clean.split('').map(c => c + c).join('');
  if (clean.length === 6) return '#' + clean;
  return null;
}

function applyVisualPreview(hexColor, h, l, syncInput = true) {
  currentHexColor = hexColor.toUpperCase();
  previewBox.style.background = currentHexColor;
  previewBox.style.boxShadow = `0 0 22px ${currentHexColor}, inset 0 0 12px rgba(255,255,255,0.28)`;
  lightSlider.style.background = `linear-gradient(to right, #000000, hsl(${h}, 100%, 50%), #ffffff)`;

  if (syncInput && hexInput) hexInput.value = currentHexColor;

  const hueEl = document.getElementById('hueValText');
  const lightEl = document.getElementById('lightValText');
  if (hueEl) hueEl.textContent = `${h}°`;
  if (lightEl) lightEl.textContent = `${l}%`;

  const tunerBox = document.querySelector('#customColorPickerModal .cyber-tuner-box');
  if (tunerBox) {
    const glowColor = `hsl(${h}, 100%, ${Math.max(l, 45)}%)`;
    tunerBox.style.borderColor = glowColor;
    tunerBox.style.boxShadow = `0 0 28px hsla(${h}, 100%, 50%, 0.35), inset 0 0 20px rgba(0,0,0,0.65)`;
  }
}

// Slider hilane par color live update karega
function updatePreview() {
  const h = Number(hueSlider.value);
  const l = Number(lightSlider.value);
  const hexColor = hslToHex(h, 100, l);
  applyVisualPreview(hexColor, h, l, true);
}

if (hueSlider && lightSlider) {
  hueSlider.addEventListener('input', updatePreview);
  lightSlider.addEventListener('input', updatePreview);
}

// ⌨️ Direct HEX Typing / Paste Support (BG & Text dono ke liye)
if (hexInput) {
  hexInput.addEventListener('input', () => {
    const clean = hexInput.value.replace(/[^0-9A-Fa-f]/g, '').toUpperCase().slice(0, 6);
    hexInput.value = '#' + clean;

    if (clean.length === 6) {
      const validHex = '#' + clean;
      const { h, l } = hexToHsl(validHex);
      hueSlider.value = h;
      lightSlider.value = Math.min(95, Math.max(5, l));
      applyVisualPreview(validHex, h, l, false);
    }
  });

  const commitTypedHex = () => {
    const validHex = normalizeHex(hexInput.value);
    if (validHex) {
      const { h, l } = hexToHsl(validHex);
      hueSlider.value = h;
      lightSlider.value = Math.min(95, Math.max(5, l));
      applyVisualPreview(validHex, h, l, true);
    } else {
      hexInput.value = currentHexColor;
    }
  };

  hexInput.addEventListener('blur', commitTypedHex);
  hexInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTypedHex();
      hexInput.blur();
    }
  });
}

document.querySelectorAll('.cyber-preset-dot').forEach(dot => {
  dot.onclick = () => {
    settingClickSound();
    hueSlider.value = dot.dataset.h;
    lightSlider.value = dot.dataset.l;
    updatePreview();
  };
});

// "SET COLOR" Button dabaane par
document.getElementById('applyTunerColorBtn').onclick = () => {
  menuClickSound();
  const typedValid = hexInput ? normalizeHex(hexInput.value) : null;
  const finalHex = typedValid || currentHexColor;
  const { h, l } = hexToHsl(finalHex);

  if (activeColorTarget === 'bg') {
    savedBgHue = h;
    savedBgLight = Math.min(95, Math.max(5, l));
    savedBgHex = finalHex;

    document.getElementById('customBgColor').value = finalHex;
    document.getElementById('btnBgColor').style.backgroundColor = finalHex;
    document.getElementById('btnBgColor').style.boxShadow = `0 0 10px ${finalHex}`;
  } else if (activeColorTarget === 'text') {
    savedTextHue = h;
    savedTextLight = Math.min(95, Math.max(5, l));
    savedTextHex = finalHex;

    document.getElementById('customTextColor').value = finalHex;
    document.getElementById('btnTextColor').style.backgroundColor = finalHex;
    document.getElementById('btnTextColor').style.boxShadow = `0 0 10px ${finalHex}`;
  }
  document.getElementById('customColorPickerModal').style.display = 'none';
};

// BG Color Box pe click karne par modal open (Exact HEX Memory Restore)
document.getElementById('btnBgColor').onclick = () => {
  settingClickSound();
  activeColorTarget = 'bg';
  document.getElementById('neonTunerTitle').innerText = "BG COLOR";

  const { h, l } = hexToHsl(savedBgHex);
  hueSlider.value = savedBgHue;
  lightSlider.value = savedBgLight;

  document.getElementById('customColorPickerModal').style.display = 'flex';
  applyVisualPreview(savedBgHex, h, l, true);
};

// Text Color Box pe click karne par modal open (Exact HEX Memory Restore)
document.getElementById('btnTextColor').onclick = () => {
  settingClickSound();
  activeColorTarget = 'text';
  document.getElementById('neonTunerTitle').innerText = "TEXT COLOR";

  const { h, l } = hexToHsl(savedTextHex);
  hueSlider.value = savedTextHue;
  lightSlider.value = savedTextLight;

  document.getElementById('customColorPickerModal').style.display = 'flex';
  applyVisualPreview(savedTextHex, h, l, true);
};

export function pauseDownloadForMatch() {
  const isPackFinished = localStorage.getItem('liveTheme_downloadComplete') === 'true';
  if (!isDownloadPaused && !isPackFinished && currentDownloadIndex > 0) {
    isDownloadPaused = true;
    window.autoPausedForMatch = true;
    document.getElementById('pauseDownloadPackBtn').style.display = 'none';
    const startBtn = document.getElementById('startDownloadPackBtn');
    startBtn.style.display = 'block';
    startBtn.innerText = "▶️ RESUME";
    document.getElementById('packStatusText').innerText = "Match Started! Download Auto-Paused ⏸️";
  }
}

export function resumeDownloadInLobby() {
  if (window.autoPausedForMatch) {
    window.autoPausedForMatch = false;
    startLiveThemeDownload();
    window.showToast("Lobby Entered: Download Auto-Resumed! 🚀");
  }
}

export function refreshLiveThemeInLobby() {
  if (isLiveThemeActive) {
    window.activateLiveTheme();
  }
}

export function handleOfflineThemes() {
  const isPackFinished = localStorage.getItem('liveTheme_downloadComplete') === 'true';
  const pauseBtn = document.getElementById('pauseDownloadPackBtn');
  const startBtn = document.getElementById('startDownloadPackBtn');
  const statusText = document.getElementById('packStatusText');

  // 1. Live Weather download chal raha ho toh turant pause + UI update
  if (!isDownloadPaused && !isPackFinished && pauseBtn && pauseBtn.style.display !== 'none') {
    isDownloadPaused = true;
    pauseBtn.style.display = 'none';
    if (startBtn) {
      startBtn.style.display = 'block';
      startBtn.innerText = "▶️ RESUME";
    }
    if (statusText) statusText.innerText = "Connection Lost! Paused.";
  }

  // 2. Live Weather aur Theme selector menus band karo
  const liveModal = document.getElementById('liveThemeModal');
  if (liveModal) liveModal.style.display = 'none';

  const resetModal = document.getElementById('resetDownloadConfirmModal');
  if (resetModal) resetModal.style.display = 'none';

  const themeOpts = document.getElementById('themeOptions');
  if (themeOpts) themeOpts.style.display = 'none';

  const customPicker = document.getElementById('customPickerContainer');
  if (customPicker) customPicker.style.display = 'none';

  const gearBtn = document.getElementById('gearBtn');
  if (gearBtn) {
    gearBtn.style.display = 'flex';
    gearBtn.style.transform = 'rotate(0deg)';
  }

  // 3. Agar Live Weather theme apply hai toh hata kar default karo (Personal Theme intact rahega)
  if (isLiveThemeActive) {
    setTheme('default');
    if (startBtn && isPackFinished) {
      startBtn.innerText = "✅ APPLY LIVE THEME";
    }
  }
}

document.addEventListener('visibilitychange', () => {
    const p1 = document.getElementById('bgVideoPlayer1');
    const p2 = document.getElementById('bgVideoPlayer2');
    const pv = document.getElementById('personalVideoPlayer');

    if (document.hidden) {
        if (p1 && !p1.paused) p1.pause();
        if (p2 && !p2.paused) p2.pause();
        if (pv && !pv.paused) pv.pause();
    } else {
        if (isLiveThemeActive) {
            const activeP = activeVideoPlayer === 1 ? p1 : p2;
            if (activeP && activeP.getAttribute('src')) activeP.play().catch(() => {});
        }
        if (currentTheme === 'personal' && pv && pv.getAttribute('src')) {
            pv.play().catch(() => {});
        }
    }
});
