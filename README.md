<div align="center">

# ⚡ TIC TAC TUE — Next-Gen Multiplayer PWA

**A high-performance, modular, real-time multiplayer Tic-Tac-Toe PWA with WebRTC Voice/Video Chat, 11 Offline UI Skins, 10 Custom VFX Engines, Live Weather Themes, Coin Economy, Automated Push Notifications, Global Leaderboards, and 3-Layer Offline-First Support.**

<br />

<!-- BIG HERO PLAY & INSTALL BUTTONS -->
<p>
  <a href="https://shubhamsinghmzp1122-hub.github.io/TicTacTue/">
    <img src="https://img.shields.io/badge/%E2%96%B6%20%20PLAY%20TIC%20TAC%20TUE%20LIVE%20%20%E2%9A%A1-00B4D8?style=for-the-badge" height="54" alt="Play Tic Tac Tue Live" />
  </a>
</p>

<p>
  <a href="https://shubhamsinghmzp1122-hub.github.io/TicTacTue/">
    <img src="https://img.shields.io/badge/INSTALL_AS_APP_(PWA)-FF00CC?style=for-the-badge&logo=pwa&logoColor=white" height="36" alt="Install PWA App" />
  </a>
</p>

<br />

<!-- TECH BADGES -->
<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-11_UI_Skins-1572B6?style=flat-square&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-ES6_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Firebase-Firestore_%26_RTDB-FFCA28?style=flat-square&logo=firebase&logoColor=black" />
  <img src="https://img.shields.io/badge/WebRTC-Voice_%26_Video-00C853?style=flat-square&logo=webrtc&logoColor=white" />
  <img src="https://img.shields.io/badge/Canvas_2D-10_VFX_Engines-7C3AED?style=flat-square" />
  <img src="https://img.shields.io/badge/OneSignal-Auto_Push-E54B4D?style=flat-square" />
</p>

</div>

---

## 📲 How to Install (PWA App)

Tic Tac Tue works like a native mobile & desktop app with full offline support—no app store needed:

1. Open the live game: [**Play Tic Tac Tue**](https://shubhamsinghmzp1122-hub.github.io/TicTacTue/)
2. Tap the in-game **INSTALL GAME** button (or open browser menu **⋮ → Install app / Add to Home screen**).
3. Launch directly from your Home Screen—even without internet!

---

## 🎮 Game Modes

| Mode | Type | Description |
| :--- | :--- | :--- |
| **🤖 Single Player AI** | Offline / Synced | 4 difficulty tiers — **Easy**, **Medium**, **Hard** (fork-trap logic), and **Ultra Hard+** powered by an unbeatable depth-scored Minimax AI engine with randomized openings. |
| **🚀 AI Level-Up Mode** | Offline / Synced | Alternating turns and escalating AI difficulty (Hard ↔ Ultra Hard+) with bonus XP & Coin rewards. |
| **👥 Local Multiplayer** | Offline | Classic 2-player pass-and-play (`O` vs `X`) with alternating match starters. |
| **♾️ Infinite Mode** | Offline | Only 3 active marks per player — placing a 4th mark blinks and removes your oldest move with ghost pop-out animations. |
| **⏳ Blitz Mode (3s)** | Offline | High-pressure 3-second turn timer with panic screen shake and automatic forced-move penalties on timeout. |
| **✨ Ultimate Local** | Offline | Strategic 9×9 nested Tic-Tac-Toe meta-board gameplay with dynamic target-box highlighting. |
| **🌐 Live Online Rooms** | Online | Create private 4-digit rooms, join friends, send direct timed match invites, or jump into **Random Matchmaking**. |

---

## ✨ Standout Features

### 🎭 11 Full-Game UI Skins (100% Offline CSS3)
Transform the entire **Lobby, 3×3 Board, and 9×9 Ultimate Board** with zero lag and zero scrolling—persisted locally with a dedicated Quick Settings modal:
* **Classic Neon** *(Original Cyber UI)* • **Paper Notebook** *(Hand-Drawn Ink & Spiral)* • **Wood & Brass** *(Grandmaster Felt)* • **Clay 3D Toy** *(Tactile Matte 3D)* • **Comic Pop** *(Neo-Brutalist Zine)* • **Zen Washi** *(Wabi-Sabi Minimal)* • **Swiss Studio** *(Braun Hardware)* • **Pocket Retro** *(Handheld Cartridge)* • **Royal Marble** *(Ivory & Gold Lounge)* • **Bento Clean** *(Modern Light Grid)* • **Desert Clay** *(Terracotta Arch)*

### 🪙 Coin Economy, XP & Rank Progression
* **Animated Gold Coin HUD:** 3D spinning gold coin badge with smooth roll-up counters, tap interactions, and synthesized metallic chime/tick audio.
* **Match Rewards & Cloud Sync:** Earn XP and Coins across AI difficulties and Level-Up Mode, saved offline and automatically reconciled with Cloud Firestore on reconnect.
* **11 Dynamic Rank Tiers:** Custom SVG badges progressing from **Novice** and **Warrior** all the way to **Mythic**, **Legend**, **Supreme**, and **Immortal**.

### 📡 Real-Time Multiplayer, Social & Security
* **Live WebRTC Voice & Video Chat:** Peer-to-peer mic & camera toggles during live online matches.
* **In-Game Live Chat:** Cooldown-protected quick-emoji and floating taunt bubbles synced over Firestore.
* **Global Leaderboard & Player Profiles:** Country tags, dynamic rank badges, editable player names, and RAM-cached zero-delay profile cards.
* **Friends & Presence System:** 5-digit UID search, friend requests, live `online` / `busy` / `offline` tracking via Firebase RTDB (with auto-cleanup on disconnect), and timed match invites.
* **Hardened Firebase Rules:** Owner-locked RTDB presence, collision-safe 5-digit UID generation, and authenticated Firestore rules protecting player profiles, coins, and leaderboards.

### 💥 10 Custom VFX Engines (40+ Click Effects)
Every move can trigger GPU-safe visual & procedural Web Audio sound effects, testable live in the built-in **Interactive FX Arena**:
1. **Spacetime Fabric** — Gravity Singularity, Supernova Blast, Cyber Resonance, Magnetic Vortex
2. **Cyber Slash Engine** — Energy Katana, Double Cross X, Circular Saber, Dimension Split
3. **Cyberpunk HUD** — Target Lock, Matrix Rain, Tech Scanner, Telemetry Stream
4. **Organic Fluid** — Mercury Splash, Ferrofluid Spikes, Radioactive Slime, Lava Fusion
5. **Laser Harmonics** — Guitar Pluck, Laser Spiderweb, Axis Cross Ray, Geometric Polygon Echo
6. **Generative Growth** — Snowflake Lattice, Cyber Ivy, Sacred Spiro, Fractal Lightning
7. **Holographic 3D Cards** — Classic Holo Foil, Cosmic Super-Pop, Iridescent Rainbow, Cyber Edge Scan
8. **Hardware DOM Glitch** — Ghost Echo, Cyber Glitch Slice, Quantum Quadrant Blast, Vector Frame Pulse
9. **Anime Impact Engine** — Manga Speed Lines, Kinetic Comic Burst, Chrono Screen Split, Sub-Pixel Glitch Scan
10. **Quantum Matrix Fold** — Dimensional Board Warp, Neural Wurm Synapse, Voxel Infrastructure, Event Horizon Nova

### 🌦️ Radial Dial, Theme Studio & Live Weather
* **Interactive Radial Dial Menu:** Smooth touch-and-drag 12-node wheel for switching themes, skins, and VFX.
* **Cyber Theme Studio & Neon Color Tuner:** Custom BG & Text color picker with Hue/Luminance sliders, quick presets, direct HEX input, Neon Glow toggle, and custom Emoji Rain.
* **Live Weather Video Themes:** 52 HD weather & time-of-day videos (13 conditions × 4 times) with hardware detection—full offline cache pack (pause/resume + auto-pause during matches) for high-end devices and smart streaming for low-end devices.
* **Personal Media Theme:** Upload your own photo (auto-compressed via Canvas) or video background.
* **Procedural Web Audio & Smart HUD:** Zero-asset synthesized sound effects with DynamicsCompressor, live Wi-Fi/Cellular Ping pill, and real-time Battery monitor with smart charge alerts.

### 🔔 Automated Push Notifications (CI/CD)
* **OneSignal Web Push + GitHub Actions:** Updating `update.json` on `main` automatically triggers `.github/workflows/auto-notify.yml` to send rich update notifications (banner image, icon, badge, and action buttons) to all subscribed players.

### 📶 3-Layer Offline-First PWA Engine
* **Installable App:** Full PWA manifest with home-screen shortcuts (**Play AI Level-Up** & **Global Leaderboard**).
* **Seamless Online ↔ Offline Auto-Switching:** Automatically disables online-only actions when disconnected and reconnects with cloud sync—without requiring a page refresh.
* **Emergency Fallback Mini-Game:** Zero-dependency `offline.html` fallback featuring a built-in mini Tic-Tac-Toe (`AI` / `2P` switch).

---

## 🗂️ Modular Project Architecture

<pre><code>TicTacTue/
├── .github/
│   └── workflows/
│       └── auto-notify.yml             # GitHub Action for automated OneSignal update pushes
├── push/
│   ├── OneSignalSDKWorker.js           # OneSignal primary push service worker
│   └── OneSignalSDKUpdaterWorker.js    # OneSignal updater service worker
├── js/
│   ├── firebase.js                     # Firebase App, Auth, Firestore &amp; RTDB initialization
│   ├── ai.js                           # Multi-level Minimax &amp; fork-trap AI engine
│   ├── audio.js                        # Procedural Web Audio synthesizer, coin &amp; Master FX audio
│   ├── badges.js                       # 11-tier player rank SVG badges &amp; rank formatters
│   ├── coins.js                        # Coin rewards, animated roll-up HUD &amp; match reward guard
│   ├── modes.js                        # Ultimate Local (9×9) &amp; 3s Blitz timer engines
│   ├── offline.js                      # Centralized offline controller &amp; capture-phase click guard
│   ├── skins.js                        # 11-skin UI switcher, quick settings modal &amp; persistence
│   ├── social.js                       # Friends list, requests, UID search &amp; leaderboard handlers
│   ├── themes.js                       # Radial themes, Neon Color Tuner, Personal &amp; Live Weather engine
│   └── vfx.js                          # 10-engine Canvas, Fluid &amp; 3D DOM VFX system
├── index.html                          # Main application layout, radial dial, modals &amp; FX arena
├── style.css                           # Core Neon UI, color themes, 3D holo &amp; Theme Studio styles
├── skins.css                           # 100% offline CSS3 engine for all 11 UI skins
├── game.js                             # Core game loop, matchmaking, WebRTC, XP, Coins &amp; cloud sync
├── sw.js                               # 3-layer Service Worker (Network-First + Cache + Video cache)
├── manifest.json                       # PWA manifest, icons, screenshots &amp; shortcuts
├── offline.html                        # Minimal offline fallback with hidden mini Tic-Tac-Toe
├── trap.js                             # Lightweight anti-devtools guard
└── update.json                         # Push notification payload config for auto-notify workflow</code></pre>

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (11 Offline UI Skins), Vanilla JavaScript (ES6 Modules) |
| **Graphics & Audio** | HTML5 Canvas 2D API, CSS 3D Transforms, Web Audio API |
| **Backend & Security** | Firebase Anonymous Auth, Cloud Firestore, Realtime Database (Owner-Locked Rules) |
| **Real-Time Media** | WebRTC (`RTCPeerConnection` + Google STUN servers) |
| **Push & Automation** | OneSignal Web SDK v16, GitHub Actions (`auto-notify.yml`) |
| **Offline & Hosting** | Service Workers, Cache API, PWA Manifest, GitHub Pages |

---

## 👨‍💻 Developer & Credits

* **Lead & Solo Developer:** [**Shubham Singh**](https://github.com/shubhamsinghmzp1122-hub) — Architecture, Gameplay Logic, Multiplayer/WebRTC, 11 UI Skins, 10-Engine VFX, Coin Economy, Offline PWA & UI/UX.
* **Full Supporters:** **Arpit**, **Abhishek**, and **Kartik** — Thank you for the continuous support, feedback, and motivation throughout the project!

### 📬 Connect with the Developer

<p>
  <a href="https://instagram.com/i_am_shubham_singh_0001">
    <img src="https://img.shields.io/badge/Instagram-@i__am__shubham__singh__0001-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
  </a>
  <a href="https://wa.me/qr/CD3BQFJWW2NBK1">
    <img src="https://img.shields.io/badge/WhatsApp-@i__am__shubham__singh__0001-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" />
  </a>
  <a href="https://github.com/shubhamsinghmzp1122-hub">
    <img src="https://img.shields.io/badge/GitHub-shubhamsinghmzp1122--hub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</p>

---

<div align="center">

⭐ **If you enjoy playing Tic Tac Tue, consider starring this repository!** ⭐

</div>
