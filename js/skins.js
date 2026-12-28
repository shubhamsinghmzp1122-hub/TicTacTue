import { menuClickSound, settingClickSound } from "./audio.js";

const SKIN_STORAGE_KEY = "selected_ui_skin";
const VALID_SKINS = ["classic", "paper", "wood", "clay", "comic", "zen", "swiss", "retro", "marble", "bento", "desert"];
const SKIN_LABELS = {
  classic: "Classic Neon",
  paper: "Paper Notebook",
  wood: "Wood & Brass",
  clay: "Clay 3D Toy",
  comic: "Comic Pop",
  zen: "Zen Washi",
  swiss: "Swiss Studio",
  retro: "Pocket Retro",
  marble: "Royal Marble",
  bento: "Bento Clean",
  desert: "Desert Clay"
};

let skinHooks = {};
let activeSkin = "classic";
let observersBound = false;

export function closeAllLobbyMenus() {
  const offlineMenu = document.getElementById("offlineMenu");
  const onlineMenu = document.getElementById("onlineMenu");
  const difficulty = document.getElementById("difficulty");

  if (offlineMenu) offlineMenu.style.display = "none";
  if (onlineMenu) onlineMenu.style.display = "none";
  if (difficulty) difficulty.style.display = "none";
}

function ensureSkinSettingsModal() {
  let modal = document.getElementById("skinSettingsModal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "skinSettingsModal";
  modal.className = "room-modal";
  modal.style.display = "none";
  modal.innerHTML = `
    <div class="skin-settings-box">
      <div class="skin-settings-title">⚙️ SETTINGS</div>
      <div id="skinSettingsSub" class="skin-settings-sub">Active Skin</div>
      <div class="skin-settings-actions">
        <button type="button" id="skinQuickSkinsBtn" class="skin-settings-btn">
          <span>🎭 UI SKINS</span>
          <small>CHANGE / CLASSIC ›</small>
        </button>
        <button type="button" id="skinQuickFxBtn" class="skin-settings-btn">
          <span>🎇 CLICK EFFECTS</span>
          <small>OPEN FX ›</small>
        </button>
      </div>
      <button type="button" id="closeSkinSettingsBtn" class="skins-close-btn">CLOSE</button>
    </div>
  `;
  document.body.appendChild(modal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      menuClickSound();
      modal.style.display = "none";
    }
  });

  document.getElementById("closeSkinSettingsBtn").onclick = () => {
    menuClickSound();
    modal.style.display = "none";
  };

  document.getElementById("skinQuickSkinsBtn").onclick = () => {
    settingClickSound();
    modal.style.display = "none";
    const skinsModal = document.getElementById("uiSkinsModal");
    updateSkinCardsUI();
    if (skinsModal) skinsModal.style.display = "flex";
  };

  document.getElementById("skinQuickFxBtn").onclick = () => {
    settingClickSound();
    modal.style.display = "none";
    const fxBtn = document.getElementById("clickEffectBtn");
    if (fxBtn) fxBtn.click();
  };

  return modal;
}

function openSkinSettingsModal() {
  const modal = ensureSkinSettingsModal();
  const sub = document.getElementById("skinSettingsSub");
  if (sub) {
    sub.textContent = `UI: ${SKIN_LABELS[activeSkin] || activeSkin} • Color themes Classic UI par milenge`;
  }

  const themeOpts = document.getElementById("themeOptions");
  if (themeOpts) themeOpts.style.display = "none";
  const customPicker = document.getElementById("customPickerContainer");
  if (customPicker) customPicker.style.display = "none";
  const gearBtn = document.getElementById("gearBtn");
  if (gearBtn) gearBtn.style.transform = "rotate(0deg)";

  modal.style.display = "flex";
}

function bindLobbyObservers() {
  if (observersBound) return;
  observersBound = true;

  // 1. New UI Skin active hone par Gear sirf kaam karne wale buttons dikhayega
  const gearBtn = document.getElementById("gearBtn");
  if (gearBtn) {
    gearBtn.addEventListener(
      "click",
      (e) => {
        if (!document.body.hasAttribute("data-ui-skin")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        settingClickSound();
        openSkinSettingsModal();
      },
      true
    );
  }

  // 2. Kisi bhi match se wapas Lobby aate hi Offline / Online / Single Player menus auto-close
  const lobby = document.getElementById("lobby");
  if (lobby) {
    let wasVisible = getComputedStyle(lobby).display !== "none";
    const lobbyObserver = new MutationObserver(() => {
      const isVisible = getComputedStyle(lobby).display !== "none";
      if (!wasVisible && isVisible) {
        closeAllLobbyMenus();
      }
      wasVisible = isVisible;
    });
    lobbyObserver.observe(lobby, { attributes: true, attributeFilter: ["style"] });
  }
}
export function setupSkins(hooks = {}) {
  skinHooks = hooks;
  ensureSkinSettingsModal();
  bindLobbyObservers();

  const openBtn = document.getElementById("uiSkinsBtn");
  const modal = document.getElementById("uiSkinsModal");
  const closeBtn = document.getElementById("closeUiSkinsBtn");

  if (openBtn && modal) {
    openBtn.onclick = () => {
      settingClickSound();
      const themeOpts = document.getElementById("themeOptions");
      if (themeOpts) themeOpts.style.display = "none";
      const gearBtn = document.getElementById("gearBtn");
      if (gearBtn) gearBtn.style.transform = "rotate(0deg)";
      updateSkinCardsUI();
      modal.style.display = "flex";
    };
  }

  if (closeBtn && modal) {
    closeBtn.onclick = () => {
      menuClickSound();
      modal.style.display = "none";
    };
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        menuClickSound();
        modal.style.display = "none";
      }
    });
  }

  document.querySelectorAll(".skin-card").forEach((card) => {
    card.onclick = () => {
      const chosen = card.dataset.skin;
      if (!VALID_SKINS.includes(chosen)) return;
      settingClickSound();
      applyUiSkin(chosen, false);
      if (modal) modal.style.display = "none";
    };
  });
}

function clearLobbyBtnInlineColors() {
  document.querySelectorAll("#lobby .btn").forEach((b) => {
    b.style.removeProperty("background");
    b.style.removeProperty("color");
    b.style.removeProperty("border-color");
    b.style.removeProperty("box-shadow");
  });
}

function updateSkinCardsUI() {
  document.querySelectorAll(".skin-card").forEach((card) => {
    card.classList.toggle("active-skin", card.dataset.skin === activeSkin);
  });
}

export function applyUiSkin(skinId, silent = false) {
  if (!VALID_SKINS.includes(skinId)) skinId = "classic";
  activeSkin = skinId;
  localStorage.setItem(SKIN_STORAGE_KEY, skinId);

  // UI badalte hi saare khule menus cleanly band ho jayenge
  closeAllLobbyMenus();

  const skinSettingsModal = document.getElementById("skinSettingsModal");
  if (skinSettingsModal) skinSettingsModal.style.display = "none";
  const themeOpts = document.getElementById("themeOptions");
  if (themeOpts) themeOpts.style.display = "none";
  const customPicker = document.getElementById("customPickerContainer");
  if (customPicker) customPicker.style.display = "none";

  if (skinId === "classic") {
    document.body.removeAttribute("data-ui-skin");
    window._keepingUiSkin = true;
    if (skinHooks.setTheme) skinHooks.setTheme("default");
    window._keepingUiSkin = false;
  } else {
    window._keepingUiSkin = true;
    if (skinHooks.setTheme) skinHooks.setTheme("default");
    window._keepingUiSkin = false;

    clearLobbyBtnInlineColors();
    document.body.setAttribute("data-ui-skin", skinId);
  }

  updateSkinCardsUI();

  if (!silent && window.showToast) {
    window.showToast(`🎭 UI Skin: ${SKIN_LABELS[skinId]}!`);
  }
}

export function clearUiSkin(silent = true) {
  if (activeSkin === "classic" && !document.body.hasAttribute("data-ui-skin")) return;
  activeSkin = "classic";
  localStorage.setItem(SKIN_STORAGE_KEY, "classic");
  document.body.removeAttribute("data-ui-skin");
  closeAllLobbyMenus();
  updateSkinCardsUI();
  if (!silent && window.showToast) {
    window.showToast("🎭 Back to Classic UI");
  }
}

export function initSavedUiSkin() {
  const saved = localStorage.getItem(SKIN_STORAGE_KEY);
  if (saved && saved !== "classic" && VALID_SKINS.includes(saved)) {
    applyUiSkin(saved, true);
  } else {
    updateSkinCardsUI();
  }
}

export function getActiveUiSkin() {
  return activeSkin;
}

window.clearUiSkin = clearUiSkin;
window.closeAllLobbyMenus = closeAllLobbyMenus;
