const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();

// 🚀 MASTER COMPRESSOR: Speaker nahi fatega
const masterCompressor = audioCtx.createDynamicsCompressor();
masterCompressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
masterCompressor.knee.setValueAtTime(40, audioCtx.currentTime);
masterCompressor.ratio.setValueAtTime(12, audioCtx.currentTime);
masterCompressor.attack.setValueAtTime(0, audioCtx.currentTime);
masterCompressor.release.setValueAtTime(0.25, audioCtx.currentTime);
masterCompressor.connect(audioCtx.destination);

export function beep(freq, time = 0.16) {
  try {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    o.connect(g);
    g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + time);
    o.start(audioCtx.currentTime);
    o.stop(audioCtx.currentTime + time);
  } catch (e) {}
}

export function tapSound() { beep(420, 0.14); }
export function aiMoveSound() { beep(300, 0.24); }
export function winOSound() { beep(800, 0.1); setTimeout(() => beep(950, 0.1), 100); setTimeout(() => beep(1100, 0.1), 200); }
export function winXSound() { beep(400, 0.1); setTimeout(() => beep(350, 0.1), 100); setTimeout(() => beep(300, 0.1), 200); }
export function drawSound() { beep(500, 0.12); setTimeout(() => beep(250, 0.2), 120); }
export function menuClickSound() { beep(620, 0.08); }
export function settingClickSound() { beep(580, 0.06); }

function playMetallicTone(freq, startTime, duration, volume = 0.35, type = 'triangle') {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  osc.connect(gain);
  gain.connect(masterCompressor);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

// 💰 1. MAIN GOLD COIN CHIME (TING-CHING!)
export function coinSound() {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    // First bright metallic strike (B5 + B6)
    playMetallicTone(987.77, now, 0.14, 0.38, 'triangle');
    playMetallicTone(1975.53, now, 0.12, 0.22, 'sine');

    // Second ringing gold chime (E6 + E7 + sparkle)
    const t2 = now + 0.085;
    playMetallicTone(1318.51, t2, 0.32, 0.48, 'triangle');
    playMetallicTone(2637.02, t2, 0.26, 0.28, 'sine');
    playMetallicTone(3951.07, t2, 0.16, 0.12, 'sine');
  } catch (e) {}
}

// 🪙 2. FAST COIN COUNTING TICK (Lobby Roll-Up)
export function coinTickSound(step = 0) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const baseFreq = Math.min(1150 + step * 75, 2200);

    playMetallicTone(baseFreq, now, 0.07, 0.3, 'triangle');
    playMetallicTone(baseFreq * 2, now, 0.055, 0.15, 'sine');
  } catch (e) {}
}

// ✨ 3. COIN PILL TAP CLINK
export function coinTapSound() {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    playMetallicTone(1396.91, now, 0.18, 0.34, 'triangle');
    playMetallicTone(2793.83, now, 0.14, 0.18, 'sine');
  } catch (e) {}
}

export function resumeAudio() {
  try { audioCtx.resume && audioCtx.resume(); } catch (e) {}
  document.removeEventListener('touchstart', resumeAudio);
  document.removeEventListener('click', resumeAudio);
}

// 🔊 DEDICATED ULTIMATE MODE SOUND (Clean & Tactical)
export function playUltimateSound(sign) {
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(masterCompressor);

  const now = audioCtx.currentTime;
  const isX = (sign === 'X');

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isX ? 400 : 900, now);
  osc.frequency.exponentialRampToValueAtTime(isX ? 50 : 100, now + 0.1);

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(isX ? 1.0 : 0.8, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.start(now);
  osc.stop(now + 0.1);
}

// 🔊 40-IN-1 ADVANCED PROCEDURAL AUDIO ENGINE
export function playMasterFX(activeSelection, sign) {
  if (!activeSelection) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const parts = activeSelection.split('-');
  const category = parts[0];
  const level = parseInt(parts[1] || 0);

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(masterCompressor);

  const now = audioCtx.currentTime;
  let dur = 0.25;
  let vol = 0.7;

  const isX = (sign === 'X');
  const pMod = isX ? 0.6 : 1.5;

  if (category === 'spacetime') {
    osc.type = 'triangle';
    let f = level === 0 ? 350 : level === 1 ? 250 : level === 2 ? 450 : 300;
    osc.frequency.setValueAtTime(f * pMod, now);
    osc.frequency.exponentialRampToValueAtTime(isX ? 150 : 1000, now + 0.3);
    dur = 0.4; vol = isX ? 1.0 : 0.8;
  } else if (category === 'cyberslash') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1500 * pMod, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);
    dur = 0.2; vol = isX ? 0.8 : 0.6;
  } else if (category === 'hud') {
    osc.type = 'square';
    let f = (700 + (level * 200)) * pMod;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.setValueAtTime(f * 1.5, now + 0.05);
    dur = 0.15; vol = isX ? 0.5 : 0.3;
  } else if (category === 'fluid') {
    osc.type = 'sine';
    let f = (isX ? 300 : 600) + (level * 50);
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.linearRampToValueAtTime(f + 300, now + 0.1);
    osc.frequency.linearRampToValueAtTime(f - 100, now + 0.2);
    dur = 0.3; vol = isX ? 1.0 : 0.9;
  } else if (category === 'impact') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400 * pMod, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
    dur = 0.3; vol = isX ? 1.0 : 0.9;
  } else if (category === 'quantum') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(200 * pMod, now);
    osc.frequency.linearRampToValueAtTime(isX ? 100 : 400, now + 0.5);
    dur = 0.5; vol = isX ? 0.8 : 0.7;
  } else if (category === 'harmonics') {
    osc.type = 'sine';
    let f = (500 + (level * 150)) * pMod;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(isX ? f * 0.6 : f * 1.5, now + 0.3);
    dur = 0.4; vol = isX ? 1.0 : 0.8;
  } else if (category === 'growth') {
    osc.type = 'triangle';
    let f = (400 + (level * 200)) * pMod;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.linearRampToValueAtTime(isX ? 200 : f * 1.8, now + 0.2);
    dur = 0.3; vol = isX ? 1.0 : 0.8;
  } else if (category === 'holo') {
    osc.type = 'square';
    let f = (700 + (level * 200)) * pMod;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.setValueAtTime(isX ? f * 0.8 : f * 1.2, now + 0.05);
    osc.frequency.setValueAtTime(isX ? f * 0.6 : f * 1.5, now + 0.1);
    dur = 0.25; vol = isX ? 0.5 : 0.3;
  } else if (category === 'domglitch') {
    osc.type = 'sawtooth';
    let base = isX ? 250 : 700;
    osc.frequency.setValueAtTime(base + Math.random() * 200, now);
    osc.frequency.setValueAtTime(base - 100 + Math.random() * 100, now + 0.05);
    dur = 0.15; vol = isX ? 1.0 : 0.8;
  }

  gainNode.gain.setValueAtTime(0.001, now);
  gainNode.gain.linearRampToValueAtTime(vol, now + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + dur);

  osc.start(now);
  osc.stop(now + dur);
}

// HTML inline onclick buttons ke liye global rakha hai
window.menuClickSound = menuClickSound;
window.settingClickSound = settingClickSound;
window.tapSound = tapSound;
window.playUltimateSound = playUltimateSound;
window.playMasterFX = playMasterFX;
