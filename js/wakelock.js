// ⭐ SMART SCREEN WAKE LOCK ENGINE (200s / 500s / ONLINE + 5% BATTERY SAFETY) ⭐

const LOBBY_TIMEOUT_MS = 200 * 1000;     // 200 sec (Lobby & baaki sab screens)
const EXTENDED_TIMEOUT_MS = 500 * 1000;  // 500 sec (Offline Match & Live Weather Download)
const ACTIVITY_THROTTLE_MS = 1000;       // Zero-lag touch throttle

let initialized = false;
let wakeLockSentinel = null;
let requestInFlight = false;

let matchState = "lobby"; // "lobby" | "offline" | "online"
let isDownloading = false;

let batteryLevel = null;
let isBatteryCharging = false;

let lastActivityTime = Date.now();
let timedOut = false;
let idleTimer = null;

function isBatteryCritical() {
  return batteryLevel !== null && batteryLevel <= 5 && !isBatteryCharging;
}

function isOnlineWaitingOpen() {
  const modalIds = ["roomModal", "matchmakingModal", "waitingInviteModal"];
  return modalIds.some((id) => {
    const el = document.getElementById(id);
    return el && el.style.display === "flex";
  });
}

function getActiveTimeoutMs() {
  if (matchState === "online" || isOnlineWaitingOpen()) {
    return Infinity; // Online match / waiting: screen kabhi off nahi hogi
  }
  if (matchState === "offline" || isDownloading) {
    return EXTENDED_TIMEOUT_MS; // 500 sec
  }
  return LOBBY_TIMEOUT_MS; // 200 sec
}

function shouldHoldLock() {
  if (document.hidden) return false;
  if (isBatteryCritical()) return false;
  if (getActiveTimeoutMs() === Infinity) return true;
  return !timedOut;
}

function clearIdleTimer() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

async function acquireWakeLock() {
  if (!("wakeLock" in navigator)) return;
  if (wakeLockSentinel || requestInFlight) return;
  if (!shouldHoldLock()) return;

  requestInFlight = true;
  try {
    const sentinel = await navigator.wakeLock.request("screen");
    requestInFlight = false;

    // Request complete hone tak state badal gayi ho toh turant release karo
    if (!shouldHoldLock()) {
      await sentinel.release().catch(() => {});
      return;
    }

    wakeLockSentinel = sentinel;
    sentinel.addEventListener("release", () => {
      if (wakeLockSentinel === sentinel) {
        wakeLockSentinel = null;
      }
    });
  } catch (e) {
    requestInFlight = false;
  }
}

async function releaseWakeLock() {
  if (!wakeLockSentinel) return;
  const sentinel = wakeLockSentinel;
  wakeLockSentinel = null;
  try {
    await sentinel.release();
  } catch (e) {}
}

function evaluateWakeLock() {
  clearIdleTimer();

  // Hidden tab ya <=5% battery (bina charger) par Wake Lock band
  if (document.hidden || isBatteryCritical()) {
    releaseWakeLock();
    return;
  }

  const timeoutMs = getActiveTimeoutMs();

  // Online mode: koi idle timer nahi, hamesha ON
  if (timeoutMs === Infinity) {
    timedOut = false;
    acquireWakeLock();
    return;
  }

  const elapsed = Date.now() - lastActivityTime;
  const remaining = timeoutMs - elapsed;

  if (remaining <= 0) {
    timedOut = true;
    releaseWakeLock();
    return;
  }

  timedOut = false;
  acquireWakeLock();

  idleTimer = setTimeout(() => {
    idleTimer = null;
    if (getActiveTimeoutMs() === Infinity) return;
    timedOut = true;
    releaseWakeLock();
  }, remaining);
}

function onUserActivity() {
  const now = Date.now();
  // Normal state me har 1 sec me max 1 baar reset; timedOut ke baad turant wake-up
  if (!timedOut && now - lastActivityTime < ACTIVITY_THROTTLE_MS) return;

  lastActivityTime = now;
  timedOut = false;
  evaluateWakeLock();
}

function bindBatteryGuard() {
  if (!("getBattery" in navigator)) return;
  navigator
    .getBattery()
    .then((battery) => {
      const syncBattery = () => {
        batteryLevel = Math.floor(battery.level * 100);
        isBatteryCharging = Boolean(battery.charging);
        evaluateWakeLock();
      };
      syncBattery();
      battery.addEventListener("levelchange", syncBattery);
      battery.addEventListener("chargingchange", syncBattery);
    })
    .catch(() => {});
}

function bindOnlineModalObservers() {
  const modalIds = ["roomModal", "matchmakingModal", "waitingInviteModal"];
  modalIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const obs = new MutationObserver(() => {
      if (el.style.display === "flex") {
        lastActivityTime = Date.now();
        timedOut = false;
      }
      evaluateWakeLock();
    });
    obs.observe(el, { attributes: true, attributeFilter: ["style"] });
  });
}

export function setWakeLockMatchState(state) {
  if (state !== "lobby" && state !== "offline" && state !== "online") {
    state = "lobby";
  }
  matchState = state;
  lastActivityTime = Date.now();
  timedOut = false;
  evaluateWakeLock();
}

export function setWakeLockDownloading(active) {
  const next = Boolean(active);
  if (isDownloading === next) return;
  isDownloading = next;

  // Download start hone par fresh 500s timer; khatam/pause hone par idle time preserve rahega
  if (isDownloading) {
    lastActivityTime = Date.now();
    timedOut = false;
  }
  evaluateWakeLock();
}

export function setupWakeLock() {
  if (initialized) return;
  initialized = true;

  lastActivityTime = Date.now();
  bindBatteryGuard();
  bindOnlineModalObservers();

  const events = ["touchstart", "pointerdown", "keydown", "click"];
  events.forEach((evt) => {
    window.addEventListener(evt, onUserActivity, { passive: true });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearIdleTimer();
      releaseWakeLock();
    } else {
      lastActivityTime = Date.now();
      timedOut = false;
      evaluateWakeLock();
    }
  });

  evaluateWakeLock();
}
