import { menuClickSound } from "./audio.js";
import { handleOfflineThemes } from "./themes.js";

let offlineModeActive = false;
let offlineHooks = {};
let controllerInitialized = false;

export function isOfflineActive() {
    return offlineModeActive;
}

function getFriendsButton() {
    return (
        document.getElementById('friendsListBtn') ||
        document.getElementById('friendsBtn') ||
        document.getElementById('openFriendsBtn') ||
        Array.from(document.querySelectorAll('#lobby button, #lobby .btn')).find(
            (b) => b.textContent && b.textContent.toUpperCase().includes('FRIEND')
        ) ||
        null
    );
}

function injectOfflineStyles() {
    if (document.getElementById('offlineModeStyle')) return;
    const style = document.createElement('style');
    style.id = 'offlineModeStyle';
    style.textContent = `
        .offline-disabled-btn {
            opacity: 0.42 !important;
            filter: grayscale(0.85) !important;
            border-color: #555 !important;
            box-shadow: none !important;
            text-shadow: none !important;
        }
    `;
    document.head.appendChild(style);
}

function updateOnlineButtonsVisual(isOff) {
    injectOfflineStyles();
    const targets = [
        document.getElementById('mainOnlineBtn'),
        document.getElementById('leaderboardBtn'),
        document.getElementById('liveThemeTriggerBtn'),
        document.getElementById('personalThemeBtn'),
        document.getElementById('editNameBtn'),
        getFriendsButton()
    ];
    targets.forEach((btn) => {
        if (!btn) return;
        if (isOff) btn.classList.add('offline-disabled-btn');
        else btn.classList.remove('offline-disabled-btn');
    });
}

function closeOnlineModalsOnOffline() {
    // Leaderboard, Friends, Requests, Invites, Rooms aur Matchmaking band karo
    const modalIds = [
        'leaderboardModal',
        'friendsModal',
        'searchedProfileModal',
        'customConfirmModal',
        'waitingInviteModal',
        'incomingInviteModal',
        'roomModal',
        'matchmakingModal'
    ];
    modalIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    if (window.matchmakingInterval) {
        clearInterval(window.matchmakingInterval);
        window.matchmakingInterval = null;
    }

    // Online dropdown band karo
    const onMenu = document.getElementById('onlineMenu');
    if (onMenu) onMenu.style.display = 'none';

    // Profile open hi rahega, sirf name edit cancel hoke purana saved name wapas aayega
    const nameEdit = document.getElementById('nameEditContainer');
    const nameDisp = document.getElementById('nameDisplayContainer');
    const nameInput = document.getElementById('playerNameInput');
    const nameText = document.getElementById('profileNameDisplay');
    if (nameEdit && nameEdit.style.display !== 'none') {
        if (nameInput && nameText) {
            const savedName = nameText.innerText.trim();
            nameInput.value = savedName === "GUEST" ? "" : savedName;
            nameInput.blur();
        }
        nameEdit.style.display = 'none';
        if (nameDisp) nameDisp.style.display = 'flex';
    }
}

export function setOfflineMode(state, silent = false) {
    const changed = offlineModeActive !== state;
    offlineModeActive = state;
    window.isOfflineMode = state;

    if (state) {
        window.cachedMyRank = "OFFLINE";

        const pingBox = document.getElementById('pingDisplay');
        if (pingBox) pingBox.style.display = 'none';

        closeOnlineModalsOnOffline();
        handleOfflineThemes();
    }

    updateOnlineButtonsVisual(state);

    if (state && changed && !silent && window.showToast) {
        window.showToast("📡 Internet band! Offline Mode active.");
    }
}

export function setupOfflineController(hooks = {}) {
    offlineHooks = hooks;
    if (controllerInitialized) return;
    controllerInitialized = true;

    // 1. Capture-phase click guard (bina baaki files chhede, bina lock icon aur bina modal ke)
    document.addEventListener('click', (e) => {
        if (!offlineModeActive && navigator.onLine) return;
        const lobbyEl = document.getElementById('lobby');
        const gameEl = document.getElementById('game');
        const isInApp = (lobbyEl && lobbyEl.style.display === 'flex') || (gameEl && gameEl.style.display === 'flex');
        if (!offlineModeActive) {
            if (!isInApp) return;
            setOfflineMode(true, true);
        }

        const target = e.target;
        if (!target || !target.closest) return;

        let toastMsg = null;

        if (target.closest('#mainOnlineBtn, #createRoomBtn, #joinRoomBtn, #randomMatchBtn')) {
            toastMsg = "📡 Online khelne ke liye Internet chalu karo!";
        } else if (target.closest('#leaderboardBtn')) {
            toastMsg = "📡 Leaderboard dekhne ke liye Internet chalu karo!";
        } else if (target.closest('#liveThemeTriggerBtn')) {
            toastMsg = "📡 Live Weather ke liye Internet chalu karo!";
            const themeOpts = document.getElementById('themeOptions');
            if (themeOpts) themeOpts.style.display = 'none';
            const gearBtn = document.getElementById('gearBtn');
            if (gearBtn) gearBtn.style.transform = 'rotate(0deg)';
        } else if (target.closest('#personalThemeBtn')) {
            toastMsg = "📡 Personal Theme ke liye Internet chalu karo!";
            const themeOpts = document.getElementById('themeOptions');
            if (themeOpts) themeOpts.style.display = 'none';
            const gearBtn = document.getElementById('gearBtn');
            if (gearBtn) gearBtn.style.transform = 'rotate(0deg)';
        } else if (target.closest('#editNameBtn, #saveNameBtn')) {
            toastMsg = "📡 Name change karne ke liye Internet chalu karo!";
        } else {
            const fBtn = getFriendsButton();
            if (fBtn && (target === fBtn || fBtn.contains(target))) {
                toastMsg = "📡 Friends kholne ke liye Internet chalu karo!";
            }
        }

        if (toastMsg) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            menuClickSound();
            if (window.showToast) window.showToast(toastMsg);
        }
    }, true);

    // 2. Net jate hi game.js ko signal do (loading mein turant popup, lobby/game mein auto offline)
    window.addEventListener('offline', () => {
        if (offlineHooks.onGoOffline) {
            offlineHooks.onGoOffline();
            return;
        }
        setOfflineMode(true, false);
    });

    // 3. Net aate hi apne aap Online Mode par shift + data sync
    window.addEventListener('online', () => {
        if (offlineHooks.onBackOnline) {
            offlineHooks.onBackOnline();
        }
    });
}
