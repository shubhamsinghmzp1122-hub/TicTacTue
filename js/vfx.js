import { menuClickSound, settingClickSound, playMasterFX } from "./audio.js";

// --- 🎮 MASTER 44-FX DATABASE MAPS 🎮 ---
const fxLibrary = [
    { id: 'spacetime', icon: '🌌', name: 'Spacetime Fabric', levels: ['Gravity Singularity (Pull)', 'Supernova Blast (Push)', 'Cyber Resonance (Waves)', 'Magnetic Vortex (Twist)'] },
    { id: 'cyberslash', icon: '⚔️', name: 'Cyber Slash Engine', levels: ['Energy Katana (Slice)', 'Double Cross X (Twin Cut)', 'Circular Saber (Orbit)', 'Dimension Split (Plasma)'] },
    { id: 'hud', icon: '📡', name: 'Cyberpunk HUD', levels: ['Target Lock (Rotating Rings)', 'Matrix Rain (Local Binary Code)', 'Tech Scanner (Data Reading)', 'Telemetry Stream (Floating Bits)'] },
    { id: 'fluid', icon: '🧪', name: 'Organic Fluid', levels: ['Mercury Splash (Liquid Metal)', 'Ferrofluid Spikes (Magnetic)', 'Radioactive Slime (Sticky Drip)', 'Lava Fusion (Merging Blobs)'] },
    { id: 'harmonics', icon: '🎸', name: 'Laser Harmonics', levels: ['Guitar Pluck (Edge Anchors)', 'Laser Spiderweb (Cell Interlinks)', 'Axis Cross Ray (Full Screen Ripple)', 'Geometric Polygon Echo (Rotating Shells)'] },
    { id: 'growth', icon: '🌿', name: 'Generative Growth', levels: ['Snowflake Lattice (Level 1)', 'Cyber Ivy (Level 2)', 'Sacred Spiro (Level 3)', 'Fractal Lightning (Level 4)'] },
    // 💎 ENGINE 7: 3D HOLO CARDS 💎
    { id: 'holo', icon: '💎', name: 'Holographic 3D Cards', levels: ['Classic Holo Foil (Silver)', 'Cosmic Super-Pop (Depth)', 'Iridescent Rainbow (Rare)', 'Cyber Edge Scan (Radar)'] },
    // 🦾 ENGINE 8: HARDWARE DOM GLITCH 🦾
    { id: 'domglitch', icon: '🦾', name: 'Hardware DOM Glitch', levels: ['Holographic Ghost Echo (Afterimage Waves)', 'Cyber Glitch Slice (Matrix Screen Tear)', 'Quantum Quadrant Blast (Corner Bullets)', 'Vector Frame Pulse (Expanding Grid Glow)'] },
    // 💥 ENGINE 9: ANIME IMPACT ENGINE 💥
    { id: 'impact', icon: '💥', name: 'Anime Impact Engine', levels: ['Manga Speed Lines (Radial Focus)', 'Kinetic Comic Burst (Sharp Star Mesh)', 'Chrono Screen Split (Plasma Slash)', 'Sub-Pixel Glitch Scan (Instant Grid Tear)'] },
    // 🚀 ENGINE 10: QUANTUM DIMENSIONAL MATRIX ENGINE 🚀
    { id: 'quantum', icon: '🚀', name: 'Quantum Matrix Fold', levels: ['Paradigm 1: Dimensional Matrix Fold (Board Warp)', 'Paradigm 2: Neural Wurm Synapse (Fluid Beams)', 'Paradigm 3: Voxel Infrastructure (Inward Forge)', 'Paradigm 4: Event Horizon Nova (Shockwave)'] }
];

const container = document.getElementById('fxContainer');
const portablePreview = document.getElementById('inline-preview-container');
const previewBoard = document.getElementById('previewBoard');

// Normal Canvas
let fxCanvas = document.getElementById('fxCanvasLayer');
let fxCtx = fxCanvas.getContext('2d');

// Fluid Canvas (Engine 4)
let fluidWrapper = document.getElementById('fluidWrapper');
let fluidCanvas = document.getElementById('fluidCanvasLayer');
let fluidCtx = fluidCanvas.getContext('2d');

let activeSelection = localStorage.getItem('selected_fx') || '';
let dummyBoardState = Array(9).fill('');
let currentSignTracker = 'O';

if (activeSelection.startsWith('spacetime')) { fxCanvas.style.zIndex = '15'; }
else { fxCanvas.style.zIndex = '30'; }

// ==========================================================
// ⭐ ENGINES 1 TO 6: MASTER LOGIC CLASSES ⭐
// ==========================================================
let activeForces = [];
let meshGrid = [];
let gridCols = 0;
let gridRows = 0;
const GRID_SPACING = 15;
let activeGridColor = "rgba(0, 255, 255, 0.2)";
let spacetimeMeshCanvasId = '';

function initSpacetimeMeshLocked() {
    meshGrid = [];
    activeForces = [];
    spacetimeMeshCanvasId = fxCanvas.id;
    let startX, endX, startY, endY;

    if (fxCanvas.id === 'globalFxCanvas') {
        let activeBoard = document.getElementById('board');
        if (activeBoard.style.display === 'none') activeBoard = document.getElementById('ultimateBoard');
        const boardRect = activeBoard.getBoundingClientRect();

        const padding = 35;
        startX = boardRect.left - padding;
        endX = boardRect.right + padding;
        startY = boardRect.top - padding;
        endY = boardRect.bottom + padding;
    } else {
        const padding = 20;
        startX = padding; endX = fxCanvas.width - padding;
        startY = padding; endY = fxCanvas.height - padding;
    }

    gridCols = Math.ceil((endX - startX) / GRID_SPACING);
    gridRows = Math.ceil((endY - startY) / GRID_SPACING);
    for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
            let x = startX + c * GRID_SPACING;
            let y = startY + r * GRID_SPACING;
            meshGrid.push({ ox: x, oy: y, x: x, y: y, vx: 0, vy: 0 });
        }
    }
}

function drawSpacetimeGrid() {
    if (!fxCtx || meshGrid.length === 0) return;
    fxCtx.strokeStyle = activeGridColor;
    fxCtx.lineWidth = 1;
    for (let r = 0; r < gridRows; r++) {
        fxCtx.beginPath();
        for (let c = 0; c < gridCols; c++) {
            let n = meshGrid[r * gridCols + c]; if (!n) continue;
            if (c === 0) fxCtx.moveTo(n.x, n.y); else fxCtx.lineTo(n.x, n.y);
        }
        fxCtx.stroke();
    }
    for (let c = 0; c < gridCols; c++) {
        fxCtx.beginPath();
        for (let r = 0; r < gridRows; r++) {
            let n = meshGrid[r * gridCols + c]; if (!n) continue;
            if (r === 0) fxCtx.moveTo(n.x, n.y); else fxCtx.lineTo(n.x, n.y);
        }
        fxCtx.stroke();
    }
}

initSpacetimeMeshLocked();

class PhysicsForce {
    constructor(x, y, type) {
        this.x = x; this.y = y; this.type = type;
        this.alpha = 1;
        this.power = type === 'resonance' ? 0 : 60;
        this.radius = type === 'resonance' ? 10 : 160;
    }
    update() {
        if (this.type === 'resonance') { this.radius += 5; this.alpha -= 0.03; }
        else { this.power *= 0.90; this.alpha -= 0.03; }
    }
}

let activeSlashes = []; let activeSparks = [];
class BladeSlash {
    constructor(startX, startY, endX, endY, color, width = 4) {
        this.sx = startX; this.sy = startY; this.ex = endX; this.ey = endY;
        this.color = color; this.alpha = 1; this.width = width; this.decay = 0.05;
    }
    update() { this.alpha -= this.decay; if (this.width > 0.5) this.width -= 0.15; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.strokeStyle = "#ffffff"; fxCtx.lineWidth = this.width; fxCtx.lineCap = "round";
        fxCtx.beginPath(); fxCtx.moveTo(this.sx, this.sy); fxCtx.lineTo(this.ex, this.ey); fxCtx.stroke();
        fxCtx.strokeStyle = this.color; fxCtx.lineWidth = this.width * 2.5;
        fxCtx.beginPath(); fxCtx.moveTo(this.sx, this.sy); fxCtx.lineTo(this.ex, this.ey); fxCtx.stroke();
        fxCtx.restore();
    }
}

class EmberSpark {
    constructor(x, y, color, angle = null) {
        this.x = x; this.y = y; this.color = color; this.alpha = 1;
        this.size = Math.random() * 2 + 1; this.decay = Math.random() * 0.03 + 0.02;
        const moveAngle = angle !== null ? angle + (Math.random() * 0.6 - 0.3) : Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        this.vx = Math.cos(moveAngle) * speed; this.vy = Math.sin(moveAngle) * speed;
        this.gravity = 0.05;
    }
    update() { this.x += this.vx; this.y += this.vy; this.vy += this.gravity; this.alpha -= this.decay; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.fillStyle = this.color; fxCtx.fillRect(this.x, this.y, this.size, this.size);
        fxCtx.restore();
    }
}

let activeHudElements = [];
class HudTarget {
    constructor(x, y, color) {
        this.cx = x; this.cy = y; this.color = color; this.alpha = 1;
        this.radius = 35; this.angle = 0;
        this.speed = 0.08; this.decay = 0.04;
    }
    update() { this.angle += this.speed; this.alpha -= this.decay; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.strokeStyle = this.color; fxCtx.lineWidth = 2;
        fxCtx.beginPath(); fxCtx.arc(this.cx, this.cy, this.radius, this.angle, this.angle + Math.PI / 2); fxCtx.stroke();
        fxCtx.beginPath(); fxCtx.arc(this.cx, this.cy, this.radius, this.angle + Math.PI, this.angle + 3 * Math.PI / 2); fxCtx.stroke();
        fxCtx.fillStyle = this.color; fxCtx.fillRect(this.cx - 2, this.cy - 2, 4, 4);
        fxCtx.restore();
    }
}

class MatrixRain {
    constructor(rect, color) {
        this.rect = rect; this.color = color; this.alpha = 1; this.decay = 0.025;
        this.streams = [];
        for (let i = 0; i < 4; i++) {
            this.streams.push({
                x: rect.left + 8 + i * 18, y: rect.top + Math.random() * 15,
                speed: Math.random() * 3 + 2, char: Math.random() < 0.5 ? "0" : "1"
            });
        }
    }
    update() {
        this.alpha -= this.decay;
        this.streams.forEach(s => { s.y += s.speed; if (Math.random() < 0.2) s.char = Math.random() < 0.5 ? "0" : "1"; });
    }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.fillStyle = this.color; fxCtx.font = "bold 14px monospace";
        this.streams.forEach(s => { if (s.y < this.rect.bottom) { fxCtx.fillText(s.char, s.x, s.y); } });
        fxCtx.restore();
    }
}

class TechScanner {
    constructor(rect, color) {
        this.rect = rect; this.color = color; this.alpha = 1;
        this.y = rect.top; this.dir = 1; this.speed = 6; this.life = 0;
    }
    update() {
        this.y += this.speed * this.dir;
        if (this.y >= this.rect.bottom - 4) this.dir = -1;
        this.life++;
        if (this.life > 25) this.alpha -= 0.1;
    }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.fillStyle = this.color;
        fxCtx.fillRect(this.rect.left + 4, this.y, this.rect.width - 8, 3);
        fxCtx.fillStyle = this.color === '#00ffff' ? 'rgba(0,255,255,0.04)' : 'rgba(255,0,255,0.04)';
        fxCtx.fillRect(this.rect.left + 4, this.rect.top + 4, this.rect.width - 8, this.rect.height - 8);
        fxCtx.restore();
    }
}

class TelemetryData {
    constructor(x, y, color) {
        this.x = x + (Math.random() * 40 - 20); this.y = y + (Math.random() * 20 - 10);
        this.color = color; this.alpha = 1;
        this.vy = -(Math.random() * 1.5 + 1); this.decay = 0.03;
        const hexCodes = ["0x3E", "SYS_OK", "LN_TRC", "BIT_1", "0x99", "DATA_LK"];
        this.text = hexCodes[Math.floor(Math.random() * hexCodes.length)];
    }
    update() { this.y += this.vy; this.alpha -= this.decay; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.fillStyle = this.color; fxCtx.font = "bold 11px Courier New";
        fxCtx.fillText(this.text, this.x, this.y); fxCtx.restore();
    }
}

let liquidDrops = [];
class LiquidBlob {
    constructor(x, y, color, type) {
        this.x = x; this.y = y; this.color = color; this.type = type; this.alpha = 1;
        this.radius = Math.random() * 10 + 12; this.decay = 0.02;
        const angle = Math.random() * Math.PI * 2;
        if (type === 'mercury') {
            const speed = Math.random() * 6 + 4;
            this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed; this.gravity = 0.15;
        }
        else if (type === 'ferro') {
            const speed = Math.random() * 9 + 5;
            this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed;
            this.gravity = 0; this.decay = 0.04;
        }
        else if (type === 'slime') {
            this.vx = Math.random() * 2 - 1; this.vy = Math.random() * 2 + 1;
            this.gravity = 0.2; this.radius = Math.random() * 15 + 15; this.decay = 0.015;
        }
        else if (type === 'fusion') {
            const speed = Math.random() * 3 + 1;
            this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed;
            this.gravity = 0; this.radius = Math.random() * 20 + 20; this.decay = 0.01;
        }
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        if (this.gravity) this.vy += this.gravity;
        if (this.type === 'slime' || this.type === 'fusion') { this.vx *= 0.96; this.vy *= 0.96; }
        if (this.radius > 2) this.radius -= 0.3; else this.alpha = 0;
    }
    draw() {
        if (this.radius <= 1) return;
        fluidCtx.save(); fluidCtx.fillStyle = this.color;
        fluidCtx.beginPath(); fluidCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); fluidCtx.fill();
        fluidCtx.restore();
    }
}

let activeWaves = [];
class GuitarString {
    constructor(p1, p2, color) {
        this.p1 = p1; this.p2 = p2; this.color = color; this.alpha = 1;
        this.amplitude = Math.random() * 25 + 15; this.frequency = Math.random() * 0.4 + 0.3;
        this.timePhase = 0; this.decay = 0.03;
    }
    update() { this.timePhase += this.frequency; this.amplitude *= 0.93; this.alpha -= this.decay; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.strokeStyle = this.color; fxCtx.lineWidth = 2.5;
        fxCtx.beginPath(); fxCtx.moveTo(this.p1.x, this.p1.y);
        let midX = (this.p1.x + this.p2.x) / 2; let midY = (this.p1.y + this.p2.y) / 2;
        let dx = this.p2.x - this.p1.x; let dy = this.p2.y - this.p1.y;
        let len = Math.sqrt(dx * dx + dy * dy); let nx = -dy / len; let ny = dx / len;
        let ctrlX = midX + nx * Math.sin(this.timePhase) * this.amplitude;
        let ctrlY = midY + ny * Math.sin(this.timePhase) * this.amplitude;
        fxCtx.quadraticCurveTo(ctrlX, ctrlY, this.p2.x, this.p2.y);
        fxCtx.stroke(); fxCtx.restore();
    }
}

class GeometricShell {
    constructor(x, y, color) {
        this.cx = x; this.cy = y; this.color = color; this.alpha = 1;
        this.size = 2; this.growth = 4.5; this.angle = Math.random() * Math.PI;
        this.rotSpeed = 0.04; this.sides = Math.random() < 0.5 ? 3 : 4;
    }
    update() { this.size += this.growth; this.angle += this.rotSpeed; this.alpha -= 0.025; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.strokeStyle = this.color; fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        for (let i = 0; i <= this.sides; i++) {
            let a = this.angle + (i / this.sides) * Math.PI * 2;
            let px = this.cx + Math.cos(a) * this.size; let py = this.cy + Math.sin(a) * this.size;
            if (i === 0) fxCtx.moveTo(px, py); else fxCtx.lineTo(px, py);
        }
        fxCtx.stroke(); fxCtx.restore();
    }
}

let growingBranches = [];
class GrowthSegment {
    constructor(x, y, angle, length, depth, maxDepth, color, type) {
        this.sx = x; this.sy = y; this.angle = angle; this.maxLength = length; this.currentLength = 0;
        this.depth = depth; this.maxDepth = maxDepth; this.color = color; this.type = type;
        this.speed = type === 'lightning' ? length : length * 0.15;
        this.isDone = false; this.alpha = 1; this.hasBranched = false;
        this.ex = this.sx + Math.cos(this.angle) * this.maxLength;
        this.ey = this.sy + Math.sin(this.angle) * this.maxLength;
    }
    update() {
        if (!this.isDone) {
            this.currentLength += this.speed;
            if (this.currentLength >= this.maxLength) { this.currentLength = this.maxLength; this.isDone = true; }
        } else { this.alpha -= 0.02; }
    }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha; fxCtx.strokeStyle = this.color;
        fxCtx.lineWidth = Math.max(1, this.maxDepth - this.depth + 1) * 0.7; fxCtx.lineCap = "round";
        fxCtx.beginPath(); fxCtx.moveTo(this.sx, this.sy);
        let cx = this.sx + Math.cos(this.angle) * this.currentLength;
        let cy = this.sy + Math.sin(this.angle) * this.currentLength;
        fxCtx.lineTo(cx, cy); fxCtx.stroke();
        if (this.isDone && (this.type === 'crystal' || this.type === 'mandala')) {
            fxCtx.fillStyle = "#fff"; fxCtx.beginPath(); fxCtx.arc(this.ex, this.ey, 1.2, 0, Math.PI * 2); fxCtx.fill();
        }
        fxCtx.restore();
    }
}

// 💥 ENGINE 9: ANIME IMPACT ENGINE VARIABLES 💥
let animeActive = false;
let animeTimer = 0;
let animeMaxDuration = 12;
let animeX = 0, animeY = 0, animeColor = "#00ffff";

// 🚀 ENGINE 10: QUANTUM DIMENSIONAL MATRIX VARIABLES 🚀
let quantumElements = [];

class NeuralWurmPath {
    constructor(sx, sy, tx, ty, color) {
        this.sx = sx; this.sy = sy; this.tx = tx; this.ty = ty;
        this.color = color; this.alpha = 1;
        this.progress = 0; this.speed = 0.04;
        this.ctrlX = (this.sx + this.tx) / 2 + (Math.random() * 120 - 60);
        this.ctrlY = (this.sy + this.ty) / 2 + (Math.random() * 120 - 60);
    }
    update() {
        if (this.progress < 1) this.progress += this.speed;
        else this.alpha -= 0.03;
    }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.strokeStyle = this.color; fxCtx.lineWidth = 2.5; fxCtx.lineCap = "round";
        fxCtx.beginPath();
        fxCtx.moveTo(this.sx, this.sy);
        let t = Math.min(1, this.progress);
        let cx = (1 - t) * (1 - t) * this.sx + 2 * (1 - t) * t * this.ctrlX + t * t * this.tx;
        let cy = (1 - t) * (1 - t) * this.sy + 2 * (1 - t) * t * this.ctrlY + t * t * this.ty;
        fxCtx.quadraticCurveTo(this.sx + (this.ctrlX - this.sx) * t, this.sy + (this.ctrlY - this.sy) * t, cx, cy);
        fxCtx.stroke(); fxCtx.restore();
    }
}

class VoxelInfrastructure {
    constructor(tx, ty, color) {
        this.tx = tx; this.ty = ty; this.color = color; this.alpha = 0.1;
        this.size = Math.random() * 4 + 3;
        this.progress = 0; this.speed = Math.random() * 0.04 + 0.03;
        this.x = this.tx + (Math.random() * 40 - 20);
        this.y = -20;
    }
    update() {
        this.progress += this.speed;
        if (this.alpha < 1 && this.progress < 0.8) this.alpha += 0.08;
        let t = this.progress;
        let ease = t * t * (3 - 2 * t);
        this.y = this.y + (this.ty - this.y) * ease;
        if (this.progress >= 1) this.alpha -= 0.1;
    }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.fillStyle = this.color;
        fxCtx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        fxCtx.restore();
    }
}

class HorizonWave {
    constructor(cx, cy, color) {
        this.cx = cx; this.cy = cy; this.color = color; this.alpha = 1;
        this.radius = 5; this.growth = 6;
    }
    update() { this.radius += this.growth; this.alpha -= 0.025; }
    draw() {
        fxCtx.save(); fxCtx.globalAlpha = this.alpha;
        fxCtx.strokeStyle = this.color; fxCtx.lineWidth = 3;
        fxCtx.beginPath(); fxCtx.arc(this.cx, this.cy, this.radius, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.setLineDash([6, 12]);
        fxCtx.beginPath(); fxCtx.arc(this.cx, this.cy, this.radius * 0.8, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.restore();
    }
}

function wakeVfxLoop() {
    if (!window.isVfxRunning) {
        window.isVfxRunning = true;
        window.vfxLoopId = requestAnimationFrame(MasterVFXEngineLoop);
    }
}

// ==========================================================
// ⭐ CENTRAL ANIMATION LOOP (OPTIMIZED) ⭐
// ==========================================================
function MasterVFXEngineLoop() {
    const isFluidMode = activeSelection.startsWith('fluid');

    if (isFluidMode) {
        fluidCtx.clearRect(0, 0, fluidCanvas.width, fluidCanvas.height);
        fluidCtx.globalCompositeOperation = "source-over";
    } else {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        fxCtx.globalCompositeOperation = "lighter";
    }

    if (activeSelection.startsWith('spacetime')) {
        for (let i = 0; i < meshGrid.length; i++) {
            const p = meshGrid[i];
            p.vx += (p.ox - p.x) * 0.20;
            p.vy += (p.oy - p.y) * 0.20;

            for (let fi = 0; fi < activeForces.length; fi++) {
                const f = activeForces[fi];
                const dx = f.x - p.x;
                const dy = f.y - p.y;
                const distSq = dx * dx + dy * dy;

                if (f.type === 'resonance') {
                    const maxR = f.radius + 25;
                    if (distSq > maxR * maxR) continue;
                    const minR = f.radius - 25;
                    if (minR > 0 && distSq < minR * minR) continue;
                    let dist = Math.sqrt(distSq); if (dist < 1) dist = 1;
                    let waveFront = Math.abs(dist - f.radius);
                    if (waveFront < 25) {
                        let tf = (25 - waveFront) * f.alpha;
                        let waveD = Math.sin((dist - f.radius) * 0.2) * tf * 0.8;
                        p.vx += (dx / dist) * waveD; p.vy += (dy / dist) * waveD;
                    }
                } else {
                    if (distSq >= f.radius * f.radius) continue;
                    let dist = Math.sqrt(distSq); if (dist < 1) dist = 1;
                    if (f.type === 'singularity') {
                        let pull = (f.radius - dist) * (f.power * 0.008);
                        p.vx += (dx / dist) * pull; p.vy += (dy / dist) * pull;
                    } else if (f.type === 'supernova') {
                        let push = (f.radius - dist) * (f.power * 0.012);
                        p.vx -= (dx / dist) * push; p.vy -= (dy / dist) * push;
                    } else if (f.type === 'vortex') {
                        let twist = (f.radius - dist) * (f.power * 0.01);
                        p.vx += (-dy / dist) * twist; p.vy += (dx / dist) * twist;
                    }
                }
            }
            p.vx *= 0.65; p.vy *= 0.65; p.x += p.vx; p.y += p.vy;
        }

        drawSpacetimeGrid();
        activeForces = activeForces.filter(f => { f.update(); return f.alpha > 0; });
    }
    else if (activeSelection.startsWith('cyberslash')) {
        activeSlashes = activeSlashes.filter(slash => { if (slash.alpha <= 0) return false; slash.update(); slash.draw(); return true; });
        activeSparks = activeSparks.filter(spark => { if (spark.alpha <= 0) return false; spark.update(); spark.draw(); return true; });
    }
    else if (activeSelection.startsWith('hud')) {
        activeHudElements = activeHudElements.filter(el => { if (el.alpha <= 0) return false; el.update(); el.draw(); return true; });
    }
    else if (isFluidMode) {
        liquidDrops = liquidDrops.filter(blob => { if (blob.alpha <= 0) return false; blob.update(); blob.draw(); return true; });
    }
    else if (activeSelection.startsWith('harmonics')) {
        activeWaves = activeWaves.filter(wave => { if (wave.alpha <= 0) return false; wave.update(); wave.draw(); return true; });
    }
    else if (activeSelection.startsWith('growth')) {
        let nextGeneration = [];
        growingBranches.forEach(seg => {
            seg.update(); seg.draw();
            if (seg.isDone && !seg.hasBranched && seg.depth < seg.maxDepth) {
                seg.hasBranched = true;
                if (seg.type === 'ivy') {
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle - 0.4, seg.maxLength * 0.75, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle + 0.4, seg.maxLength * 0.75, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                }
                else if (seg.type === 'crystal') {
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle - Math.PI / 3, seg.maxLength * 0.6, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle + Math.PI / 3, seg.maxLength * 0.6, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                    if (Math.random() < 0.4) { nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle, seg.maxLength * 0.6, seg.depth + 1, seg.maxDepth, seg.color, seg.type)); }
                }
                else if (seg.type === 'mandala') {
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle - 0.5, seg.maxLength * 0.82, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                    nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, seg.angle + 0.5, seg.maxLength * 0.82, seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                }
                else if (seg.type === 'lightning') {
                    let branchesCount = Math.random() < 0.3 ? 3 : 2;
                    for (let k = 0; k < branchesCount; k++) {
                        let randAngle = seg.angle + (Math.random() * 1.0 - 0.5);
                        nextGeneration.push(new GrowthSegment(seg.ex, seg.ey, randAngle, seg.maxLength * (Math.random() * 0.3 + 0.5), seg.depth + 1, seg.maxDepth, seg.color, seg.type));
                    }
                }
            }
        });
        if (nextGeneration.length > 0) growingBranches = growingBranches.concat(nextGeneration);
        growingBranches = growingBranches.filter(seg => seg.alpha > 0);
    }
    // 💥 ENGINE 9: ANIME IMPACT DRAW LOOP RENDERING 💥
    else if (activeSelection.startsWith('impact')) {
        if (animeActive) {
            animeTimer--;
            let progress = (animeMaxDuration - animeTimer) / animeMaxDuration;
            let lvlMode = activeSelection.split('-')[1];

            fxCtx.save();

            if (lvlMode === '0') {
                fxCtx.strokeStyle = animeColor;
                fxCtx.globalAlpha = 1 - progress;
                let lineCount = 45;
                let outerRadius = Math.max(fxCanvas.width, fxCanvas.height);
                for (let i = 0; i < lineCount; i++) {
                    let angle = (i / lineCount) * Math.PI * 2 + Math.random() * 0.1;
                    let startDist = outerRadius;
                    let endDist = 80 + (1 - progress) * 200 + Math.random() * 60;
                    let sx = animeX + Math.cos(angle) * startDist;
                    let sy = animeY + Math.sin(angle) * startDist;
                    let ex = animeX + Math.cos(angle) * endDist;
                    let ey = animeY + Math.sin(angle) * endDist;
                    fxCtx.beginPath(); fxCtx.lineWidth = Math.random() * 2 + 1;
                    fxCtx.moveTo(sx, sy); fxCtx.lineTo(ex, ey); fxCtx.stroke();
                }
            }
            else if (lvlMode === '1') {
                fxCtx.fillStyle = animeColor;
                fxCtx.globalAlpha = 1 - progress;
                fxCtx.beginPath();
                let spikes = 12;
                let outerR = progress * 110;
                let innerR = progress * 40;
                for (let i = 0; i < spikes * 2; i++) {
                    let angle = (i / (spikes * 2)) * Math.PI * 2;
                    let r = (i % 2 === 0) ? outerR : innerR;
                    let px = animeX + Math.cos(angle) * r;
                    let py = animeY + Math.sin(angle) * r;
                    if (i === 0) fxCtx.moveTo(px, py); else fxCtx.lineTo(px, py);
                }
                fxCtx.closePath(); fxCtx.fill();
            }
            else if (lvlMode === '2') {
                // Fast multi-layer neon glow (bina heavy shadowBlur ke)
                const baseWidth = Math.max(1, (1 - progress) * 12);
                fxCtx.globalAlpha = (1 - progress) * 0.4;
                fxCtx.strokeStyle = animeColor;
                fxCtx.lineWidth = baseWidth * 3.2;
                fxCtx.beginPath();
                fxCtx.moveTo(0, animeY); fxCtx.lineTo(fxCanvas.width, animeY);
                fxCtx.stroke();

                fxCtx.globalAlpha = (1 - progress) * 0.85;
                fxCtx.lineWidth = baseWidth * 1.8;
                fxCtx.beginPath();
                fxCtx.moveTo(0, animeY); fxCtx.lineTo(fxCanvas.width, animeY);
                fxCtx.stroke();

                fxCtx.globalAlpha = 1 - progress;
                fxCtx.strokeStyle = "#ffffff";
                fxCtx.lineWidth = baseWidth;
                fxCtx.beginPath();
                fxCtx.moveTo(0, animeY); fxCtx.lineTo(fxCanvas.width, animeY);
                fxCtx.stroke();

                if (animeTimer === animeMaxDuration - 1) {
                    fxCtx.globalAlpha = 0.15; fxCtx.fillStyle = "#ffffff";
                    fxCtx.fillRect(0, 0, fxCanvas.width, fxCanvas.height);
                }
            }
            else if (lvlMode === '3') {
                fxCtx.fillStyle = animeColor;
                fxCtx.globalAlpha = (1 - progress) * 0.8;
                let barsCount = 5;
                for (let i = 0; i < barsCount; i++) {
                    let barW = Math.random() * 140 + 60;
                    let barH = Math.random() * 8 + 4;
                    let bx = animeX - barW / 2 + (Math.random() * 60 - 30);
                    let by = animeY + (i * 15 - 35);
                    fxCtx.fillRect(bx, by, barW, barH);
                }
            }

            fxCtx.restore();
            if (animeTimer <= 0) { animeActive = false; }
        }
    }
    // 🚀 ENGINE 10: QUANTUM MATRIX RENDERING LOOP 🚀
    else if (activeSelection.startsWith('quantum')) {
        quantumElements = quantumElements.filter(el => {
            if (el.alpha <= 0) return false;
            el.update(); el.draw();
            return true;
        });
    }

    // ⭐ SMART BATTERY SAVER SENSOR ⭐
    let isMeshMoving = false;
    if (activeSelection.startsWith('spacetime')) {
        for (let i = 0; i < meshGrid.length; i++) {
            if (Math.abs(meshGrid[i].x - meshGrid[i].ox) > 0.5 || Math.abs(meshGrid[i].y - meshGrid[i].oy) > 0.5) {
                isMeshMoving = true;
                break;
            }
        }
    }

    let isAnyVfxAlive = isMeshMoving || activeForces.length > 0 || activeSlashes.length > 0 || activeSparks.length > 0 || activeHudElements.length > 0 || liquidDrops.length > 0 || activeWaves.length > 0 || growingBranches.length > 0 || quantumElements.length > 0 || animeActive;

    if (isAnyVfxAlive) {
        window.vfxLoopId = requestAnimationFrame(MasterVFXEngineLoop);
    } else {
        window.isVfxRunning = false;
        window.vfxLoopId = null;

        if (fxCtx) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        if (fluidCtx) fluidCtx.clearRect(0, 0, fluidCanvas.width, fluidCanvas.height);

        // Idle time mein heavy fullscreen blur wrapper hide karo (0% GPU load)
        if (fluidWrapper && fluidWrapper.id === 'globalFluidWrapper') {
            fluidWrapper.style.display = 'none';
        }

        // Spacetime hai toh ek aakhri ruka hua jaal bana do
        if (activeSelection.startsWith('spacetime')) {
            drawSpacetimeGrid();
        }
    }
}

window.isVfxRunning = false;
window.vfxLoopId = null;

function triggerHoloMatrixTilt(e, cell, sign) {
    if (!e) return;
    const rect = cell.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    let mode = 'classic';
    if (activeSelection.endsWith('1')) mode = 'superpop';
    if (activeSelection.endsWith('2')) mode = 'rainbow';
    if (activeSelection.endsWith('3')) mode = 'cyberedge';

    let maxTilt = mode === 'superpop' ? 36 : 22;
    let textDepth = mode === 'superpop' ? 'translateZ(55px) scale(1.05)' : 'translateZ(32px) scale(0.95)';

    const tiltX = ((centerY - y) / centerY) * maxTilt;
    const tiltY = ((x - centerX) / centerX) * maxTilt;

    const activeShine = mode === 'rainbow' ? cell.querySelector('.shine-rainbow') : cell.querySelector('.shine');
    const inactiveShine = mode === 'rainbow' ? cell.querySelector('.shine') : cell.querySelector('.shine-rainbow');

    if (inactiveShine) inactiveShine.style.opacity = "0";

    void cell.offsetWidth;

    if (activeShine) {
        activeShine.style.opacity = "1";
        activeShine.style.backgroundPosition = `${(x / rect.width) * 100}% ${(y / rect.height) * 100}%`;
    }

    const textLayer = cell.querySelector('.cell-text');
    if (textLayer) textLayer.style.transform = textDepth;

    cell.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(12px) scale(1.06)`;

    if (mode === 'cyberedge') {
        cell.style.borderColor = sign === 'O' ? '#ff00ff' : '#00ffff';
        cell.style.boxShadow = sign === 'O' ? '0 15px 30px rgba(255,0,255,0.3)' : '0 15px 30px rgba(0,255,255,0.3)';
    } else {
        cell.style.borderColor = sign === 'O' ? '#00ffff' : '#ff00ff';
        cell.style.boxShadow = '0 20px 40px rgba(0,0,0,0.6)';
    }

    setTimeout(() => {
        cell.style.transform = `rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)`;

        if (cell.classList.contains('cell')) {
            cell.style.borderColor = '';
            cell.style.boxShadow = '';
        } else {
            cell.style.borderColor = '#1a1a3a';
            cell.style.boxShadow = '0 5px 15px rgba(0,0,0,0.5)';
        }

        if (activeShine) activeShine.style.opacity = "0";
        if (textLayer) textLayer.style.transform = 'translateZ(30px) scale(0.9)';
    }, 400);
}

// ==========================================================
// 🎴 SMART INTERACTIVE ENGINE (REAL GAME + TESTING ARENA) 🎴
// ==========================================================
function triggerEffectLogic(cell, sign, e, targetBoard = previewBoard) {
    const cellRect = cell.getBoundingClientRect();
    const isFluidMode = activeSelection.startsWith('fluid');
    const activeCanvas = isFluidMode ? fluidCanvas : fxCanvas;
    const canvasRect = activeCanvas.getBoundingClientRect();
    const centerX = (cellRect.left + cellRect.width / 2) - canvasRect.left;
    const centerY = (cellRect.top + cellRect.height / 2) - canvasRect.top;
    const burstColor = sign === "O" ? "#00ffff" : "#ff00ff";

    // 🔊 MASTER SOUND TRIGGER
    playMasterFX(activeSelection, sign);

    // SMART RADAR: Asli board hai ya testing board
    const activeBoard = cell.closest('#board') || cell.closest('#ultimateBoard') || document.getElementById('previewBoard');

    if (activeSelection.startsWith('spacetime')) {
        activeGridColor = sign === "O" ? "rgba(0, 255, 255, 0.45)" : "rgba(255, 0, 255, 0.45)";
        let type = 'singularity';
        if (activeSelection.endsWith('1')) type = 'supernova';
        else if (activeSelection.endsWith('2')) type = 'resonance';
        else if (activeSelection.endsWith('3')) type = 'vortex';
        activeForces.push(new PhysicsForce(centerX, centerY, type));
        wakeVfxLoop();
    }
    else if (activeSelection.startsWith('cyberslash')) {
        const offset = 35;
        if (activeSelection.endsWith('0')) {
            const angles = [
                { sx: centerX - offset, sy: centerY - offset, ex: centerX + offset, ey: centerY + offset, ang: Math.PI / 4 },
                { sx: centerX + offset, sy: centerY - offset, ex: centerX - offset, ey: centerY + offset, ang: 3 * Math.PI / 4 }
            ];
            let cut = angles[Math.floor(Math.random() * angles.length)];
            activeSlashes.push(new BladeSlash(cut.sx, cut.sy, cut.ex, cut.ey, burstColor));
            for (let i = 0; i < 15; i++) {
                let px = cut.sx + (cut.ex - cut.sx) * Math.random(); let py = cut.sy + (cut.ey - cut.sy) * Math.random();
                activeSparks.push(new EmberSpark(px, py, burstColor, cut.ang + Math.PI / 2));
            }
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('1')) {
            activeSlashes.push(new BladeSlash(centerX - offset, centerY - offset, centerX + offset, centerY + offset, burstColor));
            setTimeout(() => {
                activeSlashes.push(new BladeSlash(centerX + offset, centerY - offset, centerX - offset, centerY + offset, burstColor));
                wakeVfxLoop();
            }, 80);
            for (let i = 0; i < 25; i++) { activeSparks.push(new EmberSpark(centerX + (Math.random() * 20 - 10), centerY + (Math.random() * 20 - 10), burstColor)); }
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('2')) {
            let steps = 16; let r = 30;
            for (let i = 0; i < steps; i++) {
                let a1 = (i / steps) * Math.PI * 2; let a2 = ((i + 1) / steps) * Math.PI * 2;
                let x1 = centerX + Math.cos(a1) * r; let y1 = centerY + Math.sin(a1) * r;
                let x2 = centerX + Math.cos(a2) * r; let y2 = centerY + Math.sin(a2) * r;
                setTimeout(() => {
                    activeSlashes.push(new BladeSlash(x1, y1, x2, y2, burstColor, 2));
                    activeSparks.push(new EmberSpark(x1, y1, burstColor, a1));
                    wakeVfxLoop();
                }, i * 15);
            }
        }
        else if (activeSelection.endsWith('3')) {
            activeSlashes.push(new BladeSlash(centerX, centerY - 45, centerX, centerY + 45, burstColor, 10));
            for (let i = 0; i < 25; i++) {
                let py = (centerY - 45) + Math.random() * 90;
                activeSparks.push(new EmberSpark(centerX, py, "#ffffff")); activeSparks.push(new EmberSpark(centerX, py, burstColor));
            }
            wakeVfxLoop();
        }
    }
    else if (activeSelection.startsWith('hud')) {
        const mappedRect = { left: cellRect.left - canvasRect.left, top: cellRect.top - canvasRect.top, right: cellRect.right - canvasRect.left, bottom: cellRect.bottom - canvasRect.top, width: cellRect.width, height: cellRect.height };
        if (activeSelection.endsWith('0')) { activeHudElements.push(new HudTarget(centerX, centerY, burstColor)); wakeVfxLoop(); }
        else if (activeSelection.endsWith('1')) { activeHudElements.push(new MatrixRain(mappedRect, burstColor)); wakeVfxLoop(); }
        else if (activeSelection.endsWith('2')) { activeHudElements.push(new TechScanner(mappedRect, burstColor)); wakeVfxLoop(); }
        else if (activeSelection.endsWith('3')) {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    activeHudElements.push(new TelemetryData(centerX, centerY, burstColor));
                    wakeVfxLoop();
                }, i * 100);
            }
        }
    }
    else if (isFluidMode) {
        let type = 'mercury'; let count = 22;
        if (activeSelection.endsWith('1')) type = 'ferro';
        else if (activeSelection.endsWith('2')) type = 'slime';
        else if (activeSelection.endsWith('3')) { type = 'fusion'; count = 8; }
        for (let i = 0; i < count; i++) { liquidDrops.push(new LiquidBlob(centerX, centerY, burstColor, type)); }
        wakeVfxLoop();
    }
    else if (activeSelection.startsWith('harmonics')) {
        const boardRect = activeBoard.getBoundingClientRect();
        const bLeft = boardRect.left - canvasRect.left; const bRight = boardRect.right - canvasRect.left;
        const bTop = boardRect.top - canvasRect.top; const bBottom = boardRect.bottom - canvasRect.top;
        if (activeSelection.endsWith('0')) {
            const anchors = [{ x: bLeft, y: bTop }, { x: bRight, y: bTop }, { x: bRight, y: bBottom }, { x: bLeft, y: bBottom }, { x: (bLeft + bRight) / 2, y: bTop }, { x: (bLeft + bRight) / 2, y: bBottom }];
            anchors.forEach(anc => { activeWaves.push(new GuitarString({ x: centerX, y: centerY }, anc, burstColor)); });
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('1')) {
            const cells = Array.from(activeBoard.querySelectorAll('.cell, .preview-cell'));
            cells.forEach(c => {
                const cRect = c.getBoundingClientRect(); const cX = (cRect.left + cRect.width / 2) - canvasRect.left; const cY = (cRect.top + cRect.height / 2) - canvasRect.top;
                if (Math.abs(cX - centerX) > 5 || Math.abs(cY - centerY) > 5) { activeWaves.push(new GuitarString({ x: centerX, y: centerY }, { x: cX, y: cY }, burstColor)); }
            });
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('2')) {
            activeWaves.push(new GuitarString({ x: 0, y: centerY }, { x: fxCanvas.width, y: centerY }, burstColor));
            activeWaves.push(new GuitarString({ x: centerX, y: 0 }, { x: centerX, y: fxCanvas.height }, burstColor));
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('3')) {
            activeWaves.push(new GeometricShell(centerX, centerY, burstColor));
            wakeVfxLoop();
            setTimeout(() => { activeWaves.push(new GeometricShell(centerX, centerY, burstColor)); wakeVfxLoop(); }, 140);
            setTimeout(() => { activeWaves.push(new GeometricShell(centerX, centerY, burstColor)); wakeVfxLoop(); }, 280);
        }
    }
    else if (activeSelection.startsWith('growth')) {
        if (activeSelection.endsWith('0')) {
            for (let i = 0; i < 6; i++) { let baseAngle = (i / 6) * Math.PI * 2; growingBranches.push(new GrowthSegment(centerX, centerY, baseAngle, 30, 1, 4, burstColor, 'crystal')); }
        }
        else if (activeSelection.endsWith('1')) {
            for (let i = 0; i < 3; i++) { let baseAngle = (i / 3) * Math.PI * 2 + Math.random(); growingBranches.push(new GrowthSegment(centerX, centerY, baseAngle, 25, 1, 5, burstColor, 'ivy')); }
        }
        else if (activeSelection.endsWith('2')) {
            let shellCount = 6;
            for (let i = 0; i < shellCount; i++) { let baseAngle = (i / shellCount) * Math.PI * 2; growingBranches.push(new GrowthSegment(centerX, centerY, baseAngle, 38, 1, 4, burstColor, 'mandala')); }
        }
        else if (activeSelection.endsWith('3')) {
            for (let i = 0; i < 4; i++) { let baseAngle = (i / 4) * Math.PI * 2 + (Math.random() * 0.4 - 0.2); growingBranches.push(new GrowthSegment(centerX, centerY, baseAngle, 25, 1, 5, burstColor, 'lightning')); }
        }
        wakeVfxLoop();
    }
    else if (activeSelection.startsWith('holo')) {
        // Pure CSS 3D effect (Canvas loop nahi chalega)
        triggerHoloMatrixTilt(e, cell, sign);
    }
    else if (activeSelection.startsWith('domglitch')) {
        // Pure CSS/DOM effect (Canvas loop nahi chalega)
        if (activeSelection.endsWith('0')) {
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    let ghost = document.createElement('div');
                    ghost.className = 'ghost-echo';
                    ghost.innerText = sign;
                    ghost.style.color = burstColor;
                    ghost.style.textShadow = `0 0 15px ${burstColor}`;
                    cell.appendChild(ghost);
                    ghost.addEventListener('animationend', () => ghost.remove());
                }, i * 80);
            }
        }
        else if (activeSelection.endsWith('1')) {
            const textCore = cell.querySelector('.cell-text');
            if (textCore) {
                textCore.classList.add('glitch-active');
                setTimeout(() => textCore.classList.remove('glitch-active'), 250);
            }
        }
        else if (activeSelection.endsWith('2')) {
            const directions = [
                { x: '-45px', y: '-45px' }, { x: '45px', y: '-45px' },
                { x: '-45px', y: '45px' }, { x: '45px', y: '45px' }
            ];
            directions.forEach(dir => {
                let chunk = document.createElement('div');
                chunk.className = 'quadrant-chunk';
                chunk.style.backgroundColor = burstColor;
                chunk.style.boxShadow = `0 0 10px ${burstColor}`;
                chunk.style.setProperty('--mx', dir.x);
                chunk.style.setProperty('--my', dir.y);
                cell.appendChild(chunk);
                chunk.addEventListener('animationend', () => chunk.remove());
            });
        }
        else if (activeSelection.endsWith('3')) {
            let frame = document.createElement('div');
            frame.className = 'laser-frame-pulse';
            frame.style.setProperty('--laser-color', burstColor);
            activeBoard.appendChild(frame);
            frame.addEventListener('animationend', () => frame.remove());
        }
    }
    else if (activeSelection.startsWith('impact')) {
        animeX = centerX;
        animeY = centerY;
        animeColor = burstColor;
        animeTimer = animeMaxDuration;
        animeActive = true;
        wakeVfxLoop();
    }
    else if (activeSelection.startsWith('quantum')) {
        const bRect = activeBoard.getBoundingClientRect();
        const bCenterX = bRect.left + bRect.width / 2;
        const bCenterY = bRect.top + bRect.height / 2;

        let offsetFactorX = ((cellRect.left + cellRect.width / 2) - bCenterX) / (bRect.width / 2);
        let offsetFactorY = ((cellRect.top + cellRect.height / 2) - bCenterY) / (bRect.height / 2);

        let rotX = -offsetFactorY * 26;
        let rotY = offsetFactorX * 26;

        activeBoard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(20px)`;
        setTimeout(() => {
            activeBoard.style.transform = `rotateX(0deg) rotateY(0deg) translateZ(0px)`;
        }, 550);

        if (activeSelection.endsWith('0')) {
            Array.from(activeBoard.querySelectorAll('.cell, .preview-cell')).forEach(c => {
                let r = c.getBoundingClientRect();
                let cx = (r.left + r.width / 2) - canvasRect.left;
                let cy = (r.top + r.height / 2) - canvasRect.top;
                if (Math.abs(cx - centerX) > 5 || Math.abs(cy - centerY) > 5) {
                    quantumElements.push(new NeuralWurmPath(centerX, centerY, cx, cy, burstColor));
                }
            });
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('1')) {
            let beamCount = 8;
            for (let i = 0; i < beamCount; i++) {
                let angle = (i / beamCount) * Math.PI * 2 + (Math.random() * 0.5);
                let distance = Math.random() * 100 + 80;
                let tx = centerX + Math.cos(angle) * distance;
                let ty = centerY + Math.sin(angle) * distance;
                let fluidBeam = new NeuralWurmPath(centerX, centerY, tx, ty, burstColor);
                fluidBeam.speed = 0.025;
                quantumElements.push(fluidBeam);
            }
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('2')) {
            for (let i = 0; i < 35; i++) {
                quantumElements.push(new VoxelInfrastructure(centerX + (Math.random() * 40 - 20), centerY + (Math.random() * 40 - 20), burstColor));
            }
            wakeVfxLoop();
        }
        else if (activeSelection.endsWith('3')) {
            quantumElements.push(new HorizonWave(centerX, centerY, burstColor));
            wakeVfxLoop();
            setTimeout(() => { quantumElements.push(new HorizonWave(centerX, centerY, "#ffffff")); wakeVfxLoop(); }, 120);
        }
    }
}

function buildTestingArenaBoard() {
    previewBoard.innerHTML = "";
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'preview-cell';

        cell.innerHTML = `
            <div class="shine"></div>
            <div class="shine-rainbow"></div>
            <span class="cell-text">${dummyBoardState[i]}</span>
        `;

        if (dummyBoardState[i] === 'O') cell.classList.add('o-sign');
        if (dummyBoardState[i] === 'X') cell.classList.add('x-sign');

        cell.onclick = (e) => {
            if (dummyBoardState[i] !== '') {
                if (activeSelection.startsWith('holo')) triggerHoloMatrixTilt(e, cell, dummyBoardState[i]);
                return;
            }
            dummyBoardState[i] = currentSignTracker;
            cell.querySelector('.cell-text').innerText = currentSignTracker;
            cell.classList.add(currentSignTracker === 'O' ? 'o-sign' : 'x-sign');

            triggerEffectLogic(cell, currentSignTracker, e);
            currentSignTracker = currentSignTracker === 'O' ? 'X' : 'O';
        };
        previewBoard.appendChild(cell);
    }
}

function clearPreviewArena() {
    if (window.vfxLoopId) {
        cancelAnimationFrame(window.vfxLoopId);
        window.vfxLoopId = null;
    }
    window.isVfxRunning = false;

    dummyBoardState = Array(9).fill('');
    currentSignTracker = 'O';

    activeForces = []; activeSlashes = []; activeSparks = [];
    activeHudElements = []; liquidDrops = []; activeWaves = []; growingBranches = [];
    animeActive = false; animeTimer = 0;

    quantumElements = [];
    previewBoard.style.transform = 'none';

    if (fxCtx) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (fluidCtx) fluidCtx.clearRect(0, 0, fluidCanvas.width, fluidCanvas.height);

    buildTestingArenaBoard();
}

// ==========================================================
// 🧱 UI GENERATOR & INLINE PREVIEW MOVER LOGIC 🧱
// ==========================================================
function buildConfigurationMenuPanel() {
    fxLibrary.forEach((category, catIndex) => {
        const card = document.createElement('div');
        card.className = 'fx-category';

        const header = document.createElement('div');
        header.className = 'fx-header';
        header.innerHTML = `<div class="fx-title"><span class="fx-icon">${category.icon}</span> ${category.name}</div><span class="arrow">▼</span>`;

        const content = document.createElement('div');
        content.className = 'fx-content';

        const inner = document.createElement('div');
        inner.className = 'fx-content-inner';

        category.levels.forEach((lvl, lvlIdx) => {
            const btnId = `${category.id}-${lvlIdx}`;
            const btn = document.createElement('button');
            btn.className = `fx-btn ${activeSelection === btnId ? 'selected' : ''}`;
            btn.innerText = lvl;

            btn.onclick = (e) => {
                e.stopPropagation();
                document.querySelectorAll('.fx-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                activeSelection = btnId;

                inner.appendChild(portablePreview);
                portablePreview.style.display = 'flex';

                previewBoard.classList.remove('solid-boxes', 'holo-mode', 'quantum-mode');

                if (activeSelection.startsWith('spacetime')) {
                    fxCanvas.style.zIndex = '15';
                    fluidWrapper.style.display = 'none';
                    setTimeout(() => { initSpacetimeMeshLocked(); drawSpacetimeGrid(); }, 350);
                } else if (activeSelection.startsWith('fluid')) {
                    fxCanvas.style.zIndex = '30';
                    fluidWrapper.style.display = 'block';
                } else if (activeSelection.startsWith('growth')) {
                    fxCanvas.style.zIndex = '15';
                    fluidWrapper.style.display = 'none';
                    previewBoard.classList.add('solid-boxes');
                } else if (activeSelection.startsWith('holo')) {
                    fxCanvas.style.zIndex = '15';
                    fluidWrapper.style.display = 'none';
                    previewBoard.classList.add('holo-mode');
                } else if (activeSelection.startsWith('domglitch')) {
                    fxCanvas.style.zIndex = '15';
                    fluidWrapper.style.display = 'none';
                } else if (activeSelection.startsWith('impact')) {
                    fxCanvas.style.zIndex = '30';
                    fluidWrapper.style.display = 'none';
                } else if (activeSelection.startsWith('quantum')) {
                    fxCanvas.style.zIndex = '30';
                    fluidWrapper.style.display = 'none';
                    previewBoard.classList.add('quantum-mode');
                } else {
                    fxCanvas.style.zIndex = '30';
                    fluidWrapper.style.display = 'none';
                }

                clearPreviewArena();
                content.style.maxHeight = content.scrollHeight + "px";
                setTimeout(() => { portablePreview.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300);
            };
            inner.appendChild(btn);
        });

        content.appendChild(inner);
        card.appendChild(header);
        card.appendChild(content);
        container.appendChild(card);

        header.onclick = () => {
            const isAct = card.classList.contains('active');
            document.querySelectorAll('.fx-category').forEach(c => {
                c.classList.remove('active');
                c.querySelector('.fx-content').style.maxHeight = null;
            });
            if (!isAct) {
                card.classList.add('active');
                setTimeout(() => { content.style.maxHeight = content.scrollHeight + "px"; }, 10);
            }
        };
    });
}

function showApplyConfirm() {
    const selectedBtn = document.querySelector('.fx-btn.selected');
    if (selectedBtn) { document.getElementById('confirmEffectName').innerText = selectedBtn.innerText; }
    document.getElementById('applyConfirmModal').style.display = 'flex';
}

function closeApplyConfirm() { document.getElementById('applyConfirmModal').style.display = 'none'; }

function confirmApplyEffect() {
    menuClickSound();
    document.getElementById('applyConfirmModal').style.display = 'none';

    localStorage.setItem('selected_fx', activeSelection);

    if (typeof clearPreviewArena === 'function') { clearPreviewArena(); }

    const previewContainer = document.getElementById('inline-preview-container');
    if (previewContainer) { previewContainer.style.display = 'none'; }

    document.querySelectorAll('.fx-category').forEach(c => {
        c.classList.remove('active');
        if (c.querySelector('.fx-content')) { c.querySelector('.fx-content').style.maxHeight = null; }
    });

    document.getElementById('clickEffectPage').style.display = 'none';
    document.getElementById('gearBtn').style.display = 'flex';

    if (typeof window.showToast === 'function') {
        window.showToast("🎉 Effect Applied Successfully!");
    }
}

if (activeSelection.startsWith('fluid')) fluidWrapper.style.display = 'block';
if (activeSelection.startsWith('growth')) previewBoard.classList.add('solid-boxes');
if (activeSelection.startsWith('holo')) previewBoard.classList.add('holo-mode');
if (activeSelection.startsWith('quantum')) previewBoard.classList.add('quantum-mode');

buildConfigurationMenuPanel();
buildTestingArenaBoard();

// ⭐ FIX FOR HTML BUTTONS (Making them Global) ⭐
window.clearPreviewArena = clearPreviewArena;
window.showApplyConfirm = showApplyConfirm;
window.closeApplyConfirm = closeApplyConfirm;
window.confirmApplyEffect = confirmApplyEffect;

// ⭐ ASALI GAME KA VFX LAUNCHER (GPU-SAFE) ⭐
window.triggerRealGameEffect = function(cell, sign, e) {
    let selectedFx = localStorage.getItem('selected_fx');
    if (!selectedFx) return;

    activeSelection = selectedFx;

    // 1. Kanch ko Poori Screen (Global) par set karo
    fxCanvas = document.getElementById('globalFxCanvas');
    fxCtx = fxCanvas.getContext('2d');
    fluidWrapper = document.getElementById('globalFluidWrapper');
    fluidCanvas = document.getElementById('globalFluidCanvas');
    fluidCtx = fluidCanvas.getContext('2d');

    // 2. Canvas sirf tab resize karo jab screen size sach mein badla ho (Zero GPU Reset!)
    let didResize = false;
    if (fxCanvas.width !== window.innerWidth || fxCanvas.height !== window.innerHeight) {
        fxCanvas.width = window.innerWidth;
        fxCanvas.height = window.innerHeight;
        didResize = true;
    }
    if (fluidCanvas.width !== window.innerWidth || fluidCanvas.height !== window.innerHeight) {
        fluidCanvas.width = window.innerWidth;
        fluidCanvas.height = window.innerHeight;
    }

    const isPureCssFx = selectedFx.startsWith('holo') || selectedFx.startsWith('domglitch');
    const isFluidFx = selectedFx.startsWith('fluid');

    // 👇 Z-INDEX, VISIBILITY & GRID FIX 👇
    if (isPureCssFx) {
        fxCanvas.style.display = 'none';
        fluidWrapper.style.display = 'none';
    } else if (isFluidFx) {
        fxCanvas.style.display = 'none';
        fluidWrapper.style.display = 'block';
        fluidWrapper.style.zIndex = '27';
    } else {
        fluidWrapper.style.display = 'none';
        fxCanvas.style.display = 'block';
        if (selectedFx.startsWith('spacetime')) {
            fxCanvas.style.zIndex = '14';
            if (meshGrid.length === 0 || spacetimeMeshCanvasId !== 'globalFxCanvas' || didResize) {
                initSpacetimeMeshLocked();
            }
        } else {
            fxCanvas.style.zIndex = '28';
        }
    }

    // 3. Asali board par CSS classes lagao (3D Holo aur Quantum ke liye)
        const mainBoard = cell.closest('#ultimateBoard') || document.getElementById('board');

    mainBoard.classList.add('board-canvas-wrapper');
    if (selectedFx.startsWith('holo')) mainBoard.classList.add('holo-mode');
    else mainBoard.classList.remove('holo-mode');

    if (selectedFx.startsWith('quantum')) mainBoard.classList.add('quantum-mode');
    else mainBoard.classList.remove('quantum-mode');

    // 4. Exact Touch Location nikalo aur dhamaaka karo!
    const rect = cell.getBoundingClientRect();
    let activeEvent = e || { clientX: rect.left + rect.width / 2 + (Math.random() * 20 - 10), clientY: rect.top + rect.height / 2 + (Math.random() * 20 - 10) };

    triggerEffectLogic(cell, sign, activeEvent, mainBoard);
};

// ⭐ OPEN FULL PAGE CLICK EFFECTS ⭐
document.getElementById('clickEffectBtn').onclick = () => {
    settingClickSound();
    document.getElementById('clickEffectPage').style.display = 'flex';
    document.getElementById('themeOptions').style.display = 'none';
    document.getElementById('pingDisplay').style.display = 'none';
    document.getElementById('gearBtn').style.display = 'none';

    if (window.vfxLoopId) {
        cancelAnimationFrame(window.vfxLoopId);
        window.vfxLoopId = null;
    }
    window.isVfxRunning = false;

    // Preview Canvas wapas set karo testing ke liye
    fxCanvas = document.getElementById('fxCanvasLayer');
    fxCtx = fxCanvas.getContext('2d');
    fluidWrapper = document.getElementById('fluidWrapper');
    fluidCanvas = document.getElementById('fluidCanvasLayer');
    fluidCtx = fluidCanvas.getContext('2d');
    spacetimeMeshCanvasId = '';

    if (activeSelection.startsWith('spacetime')) {
        initSpacetimeMeshLocked();
    }
};

// 👇 Remove Effects Button 👇
document.getElementById('removeClickEffectBtn').onclick = () => {
    menuClickSound();

    localStorage.removeItem('selected_fx');
    activeSelection = '';

    document.querySelectorAll('.fx-btn').forEach(b => b.classList.remove('selected'));

    const previewContainer = document.getElementById('inline-preview-container');
    if (previewContainer) previewContainer.style.display = 'none';

    cleanupVfxOnLobby();

    ['board', 'ultimateBoard'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.classList.remove('board-canvas-wrapper', 'holo-mode', 'quantum-mode');
    });

    if (typeof clearPreviewArena === 'function') clearPreviewArena();

    if (typeof window.showToast === 'function') {
        window.showToast("🚫 All Click Effects Removed!");
    }
};

// ⭐ CLOSE FULL PAGE CLICK EFFECTS AUR REFRESH ARENA ⭐
document.getElementById('closeClickEffectPageBtn').onclick = () => {
    menuClickSound();
    document.getElementById('clickEffectPage').style.display = 'none';
    document.getElementById('gearBtn').style.display = 'flex';

    activeSelection = localStorage.getItem('selected_fx') || '';
    document.querySelectorAll('.fx-btn').forEach(b => b.classList.remove('selected'));

    document.querySelectorAll('.fx-category').forEach(c => {
        c.classList.remove('active');
        if (c.querySelector('.fx-content')) {
            c.querySelector('.fx-content').style.maxHeight = null;
        }
    });

    const previewContainer = document.getElementById('inline-preview-container');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }

    if (typeof clearPreviewArena === 'function') {
        clearPreviewArena();
    }
};

export function resetSpacetimeOnPlayAgain() {
    activeForces = [];
    let selectedFx = localStorage.getItem('selected_fx');
    if (selectedFx && selectedFx.startsWith('spacetime')) {
        const gCanvas = document.getElementById('globalFxCanvas');
        if (gCanvas && gCanvas.style.display === 'block') {
            fxCanvas = gCanvas;
            fxCtx = fxCanvas.getContext('2d');
            initSpacetimeMeshLocked();
            wakeVfxLoop();
        }
    }
}

export function cleanupVfxOnLobby() {
    if (window.vfxLoopId) {
        cancelAnimationFrame(window.vfxLoopId);
        window.vfxLoopId = null;
    }
    window.isVfxRunning = false;

    const gCanvas = document.getElementById('globalFxCanvas');
    if (gCanvas) {
        const gCtx = gCanvas.getContext('2d');
        gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);
        gCanvas.style.display = 'none';
    }
    const gFluid = document.getElementById('globalFluidWrapper');
    if (gFluid) {
        const gFluidCanvas = document.getElementById('globalFluidCanvas');
        if (gFluidCanvas) {
            const gFluidCtx = gFluidCanvas.getContext('2d');
            gFluidCtx.clearRect(0, 0, gFluidCanvas.width, gFluidCanvas.height);
        }
        gFluid.style.display = 'none';
    }

    activeForces = [];
    meshGrid = [];
    spacetimeMeshCanvasId = '';
    activeSlashes = [];
    activeSparks = [];
    activeHudElements = [];
    liquidDrops = [];
    activeWaves = [];
    growingBranches = [];
    quantumElements = [];
    animeActive = false;
    animeTimer = 0;
}
