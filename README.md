<div align="center">

# ⚡ TIC TAC TUE — Next-Gen Multiplayer PWA

**A high-performance, modular, real-time multiplayer Tic-Tac-Toe web game with WebRTC Voice/Video Chat, 44 custom Canvas VFX across 10 engines, Live Weather themes, Global Leaderboards, and 3-Layer Offline-First PWA support.**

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
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-ES6_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Firebase-Firestore_%26_RTDB-FFCA28?style=flat-square&logo=firebase&logoColor=black" />
  <img src="https://img.shields.io/badge/WebRTC-Voice_%26_Video-00C853?style=flat-square&logo=webrtc&logoColor=white" />
  <img src="https://img.shields.io/badge/Canvas_2D-44_VFX_Engine-7C3AED?style=flat-square" />
</p>

</div>

---

## 📲 How to Install (PWA App)

Tic Tac Tue works like a native mobile & desktop app with full offline support—no app store needed:

1. Open the live game: [**Play Tic Tac Tue**](https://shubhamsinghmzp1122-hub.github.io/TicTacTue/)
2. Tap the in-game **Download App** button (or open browser menu **⋮ → Install app / Add to Home screen**).
3. Launch directly from your Home Screen—even without internet!

---

## 🎮 Game Modes

| Mode | Type | Description |
| :--- | :--- | :--- |
| **🤖 Single Player AI** | Offline / Synced | 4 difficulty tiers — **Easy**, **Medium**, **Hard**, and **Ultra Hard+** powered by an anti-repeat Alpha-Beta AI engine. |
| **🚀 AI Level-Up Mode** | Offline / Synced | Alternating turns and escalating AI difficulty (Hard ↔ Ultra Hard+) with bonus XP rewards. |
| **👥 Local Multiplayer** | Offline | Classic 2-player pass-and-play (`O` vs `X`) with alternating match starters. |
| **♾️ Infinite Mode** | Offline | Only 3 active marks per player — placing a 4th mark fades and removes your oldest move with ghost pop-out animations. |
| **⏳ Blitz Mode (3s)** | Offline | High-pressure 3-second turn timer with automatic forced-move penalties on timeout. |
| **✨ Ultimate Local** | Offline | Strategic 9×9 nested Tic-Tac-Toe meta-board gameplay. |
| **🌐 Live Online Rooms** | Online | Create private 4-digit rooms, join friends, send direct match invites, or jump into **Random Matchmaking**. |

---

## ✨ Standout Features

### 📡 Real-Time Multiplayer & Social System
* **Live WebRTC Voice & Video Chat:** Built-in peer-to-peer mic & camera toggles during live online matches.
* **In-Game Live Chat:** Cooldown-protected floating chat bubbles synced over Firestore.
* **Global Leaderboard & Player Profiles:** Country tags, dynamic rank badges, Level/XP progression, and RAM-cached instant profile previews.
* **Friends & Presence System:** Send/accept friend requests, view live `online` / `busy` / `offline` status via Firebase RTDB, and send timed match invites.

### 💥 10 Custom VFX Engines (44 Click Effects)
Every move can trigger GPU-optimized visual & Web Audio sound effects, testable in a built-in **Interactive VFX Arena**:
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

### 🌦️ Themes, Audio & Device Telemetry
* **Themes:** Default Neon, Dark (Moon & Stars), Light (Sun), Rain, Custom, Personal Media Theme, and **Live Weather Video Themes** (52-video offline cache pack).
* **Procedural Web Audio Engine:** Synthesized UI, move, win, draw, and per-effect sound feedback with zero external audio files.
* **Smart HUD:** Live Wi-Fi/Cellular Ping indicator and real-time Battery status monitor with threshold alerts.

### 📶 3-Layer Offline-First PWA Engine
* **Installable App:** Full PWA manifest with home-screen shortcuts (**AI Level-Up** & **Global Leaderboard**).
* **Seamless Online ↔ Offline Auto-Switching:** Automatically disables online-only actions when disconnected and seamlessly reconnects without refreshing when internet returns.
* **Automatic Cloud Sync:** Offline AI wins and XP are saved locally and automatically reconciled with Firestore upon reconnection.
* **Emergency Fallback Mini-Game:** Includes a lightweight, zero-dependency `offline.html` fallback with a hidden mini Tic-Tac-Toe (`AI` / `2P` switch).

---

## 🗂️ Modular Project Architecture

<pre><code>TicTacTue/
├── index.html          # Main application layout, modals &amp; VFX testing arena
├── style.css           # Neon UI, themes, 3D holo &amp; responsive styles
├── game.js             # Core game loop, matchmaking, WebRTC, XP &amp; cloud sync
├── sw.js               # 3-layer Service Worker (Network-First + Cache + Video cache protection)
├── manifest.json       # PWA configuration &amp; app shortcuts
├── offline.html        # Minimal offline fallback with hidden mini Tic-Tac-Toe
├── trap.js             # Lightweight anti-devtools guard
└── js/
    ├── firebase.js     # Firebase App, Auth, Firestore &amp; RTDB initialization
    ├── ai.js           # Multi-level Alpha-Beta AI engine
    ├── audio.js        # Procedural Web Audio synthesizer &amp; Master FX audio
    ├── badges.js       # Player rank badges &amp; HTML formatters
    ├── modes.js        # Ultimate Local &amp; 3s Blitz timer engines
    ├── offline.js      # Centralized offline state controller &amp; capture-phase click guard
    ├── social.js       # Friends list, requests &amp; leaderboard handlers
    ├── themes.js       # Theme switcher &amp; Live Weather video pack manager
    └── vfx.js          # 10-engine, 44-effect Canvas &amp; DOM VFX system</code></pre>

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6 Modules) |
| **Graphics & Audio** | HTML5 Canvas 2D API, CSS 3D Transforms, Web Audio API |
| **Backend & Auth** | Firebase Anonymous Auth, Cloud Firestore, Realtime Database |
| **Real-Time Media** | WebRTC (`RTCPeerConnection` + Google STUN servers) |
| **Offline & Hosting** | Service Workers, Cache API, PWA Manifest, GitHub Pages |

---

## 👨‍💻 Developer & Credits

* **Lead & Solo Developer:** [**Shubham Singh**](https://github.com/shubhamsinghmzp1122-hub) — Architecture, Gameplay Logic, Multiplayer/WebRTC, 44-VFX Engine, Offline PWA & UI/UX.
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
