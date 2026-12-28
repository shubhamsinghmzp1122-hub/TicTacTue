import { coinSound, coinTickSound, coinTapSound } from "./audio.js";

let playerCoins = 0;
let displayedCoins = 0;
let coinAnimFrame = null;
let matchRewarded = false;

// Phase 1 Optimized Offline Coin Rewards
const COIN_REWARDS = {
  easy: { win: 5, draw: 2, lose: 0 },
  medium: { win: 10, draw: 4, lose: 0 },
  hard: { win: 15, draw: 6, lose: 0 },
  ultrahard: { win: 0, draw: 10, lose: 0 },
  levelup: { win: 16, draw: 8, lose: 1 }
};

function bindCoinPillTap() {
  const boxEl = document.getElementById('lobbyCoinDisplay');
  if (!boxEl || boxEl.dataset.coinTapBound === '1') return;
  boxEl.dataset.coinTapBound = '1';
  boxEl.style.cursor = 'pointer';

  boxEl.addEventListener('click', () => {
    coinTapSound();
    boxEl.classList.remove('coin-pop');
    void boxEl.offsetWidth;
    boxEl.classList.add('coin-pop');
    setTimeout(() => boxEl.classList.remove('coin-pop'), 550);
  });
}

export function getCoins() {
  return playerCoins;
}

export function setCoins(amount) {
  playerCoins = Math.max(0, Math.floor(Number(amount) || 0));
  displayedCoins = playerCoins;
  if (coinAnimFrame) {
    cancelAnimationFrame(coinAnimFrame);
    coinAnimFrame = null;
  }
  updateCoinUI(false);
  return playerCoins;
}

export function addCoins(amount) {
  const add = Math.max(0, Math.floor(Number(amount) || 0));
  if (add <= 0) return playerCoins;
  playerCoins += add;

  const lobbyEl = document.getElementById('lobby');
  if (lobbyEl && lobbyEl.style.display === 'flex') {
    updateCoinUI(true);
    coinSound();
  } else {
    // Win/Draw sound khatam hone ke turant baad crisp gold chime bajega
    setTimeout(() => coinSound(), 420);
  }
  return playerCoins;
}

export function resetCoins() {
  setCoins(0);
}

export function formatCoins(num) {
  const n = Math.max(0, Math.floor(Number(num) || 0));
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toLocaleString('en-IN');
}

function animateCoinCountUp(fromVal, toVal) {
  const textEl = document.getElementById('lobbyCoinText');
  const boxEl = document.getElementById('lobbyCoinDisplay');
  if (!textEl) return;

  if (coinAnimFrame) cancelAnimationFrame(coinAnimFrame);

  const duration = 680;
  const startTime = performance.now();
  let lastTickTime = 0;
  let lastShownVal = fromVal;
  let tickStep = 0;

  if (boxEl) {
    boxEl.classList.remove('coin-pop');
    void boxEl.offsetWidth;
    boxEl.classList.add('coin-pop');
  }

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentVal = Math.round(fromVal + (toVal - fromVal) * eased);
    textEl.textContent = formatCoins(currentVal);

    if (currentVal > lastShownVal && now - lastTickTime >= 65) {
      coinTickSound(tickStep);
      tickStep++;
      lastTickTime = now;
      lastShownVal = currentVal;
    }

    if (progress < 1) {
      coinAnimFrame = requestAnimationFrame(step);
    } else {
      displayedCoins = toVal;
      coinAnimFrame = null;
      coinSound();
      if (boxEl) setTimeout(() => boxEl.classList.remove('coin-pop'), 280);
    }
  }

  coinAnimFrame = requestAnimationFrame(step);
}

export function updateCoinUI(animate = false) {
  bindCoinPillTap();
  const textEl = document.getElementById('lobbyCoinText');
  if (!textEl) return;

  const lobbyEl = document.getElementById('lobby');
  const isLobbyVisible = lobbyEl && lobbyEl.style.display === 'flex';

  // Match me coins kama kar lobby aate hi smooth count-up + counting ticks + final CHING
  if (isLobbyVisible && displayedCoins < playerCoins) {
    const startVal = displayedCoins;
    displayedCoins = playerCoins;
    animateCoinCountUp(startVal, playerCoins);
    return;
  }

  displayedCoins = playerCoins;
  textEl.textContent = formatCoins(playerCoins);

  if (animate) {
    const boxEl = document.getElementById('lobbyCoinDisplay');
    if (boxEl) {
      boxEl.classList.remove('coin-pop');
      void boxEl.offsetWidth;
      boxEl.classList.add('coin-pop');
      setTimeout(() => boxEl.classList.remove('coin-pop'), 350);
    }
  }
}

export function getMatchCoinReward({ isOnline, isLevelUpMode, vsAI, aiLevel, outcome }) {
  if (isOnline) return 0; // Phase 2 (Online Tables)
  if (isLevelUpMode) return COIN_REWARDS.levelup[outcome] || 0;
  if (vsAI && COIN_REWARDS[aiLevel]) return COIN_REWARDS[aiLevel][outcome] || 0;
  return 0; // Local 2P modes (0 coins)
}

export function resetMatchRewardFlag() {
  matchRewarded = false;
}

export function isMatchRewarded() {
  return matchRewarded;
}

export function markMatchRewarded() {
  matchRewarded = true;
}
