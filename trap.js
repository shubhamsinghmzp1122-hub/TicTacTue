// ==========================================
// 1. ERUDA FLOATING CONSOLE (For Mobile Testing)
// ==========================================
// ⚠️ LIVE PUSH KE TIME ISKO COMMENT (/* ... */) HI RAKHNA!
// Testing karni ho toh neeche wale /* aur */ hata dena.

/*
if (navigator.onLine) {
    const erudaScript = document.createElement('script');
    erudaScript.src = "https://cdn.jsdelivr.net/npm/eruda";
    document.head.appendChild(erudaScript);
    erudaScript.onload = function () {
        if (window.eruda) eruda.init();
    };
}
*/


// ==========================================
// 2. MATRIX HACKER TRAP (ANTI-DEVTOOLS)
// ==========================================
// ⚠️ Khud code debug karte time neeche 'activateHackerTrap();' ko comment (//) kar dena.

function activateHackerTrap() {
    const matrixSkull = `
               010101010101
            101010101010101010
           0101            1010
           1010   01    01  0101
           0101            1010
            101010101010101010
               010101010101
                 010  010
          1010                0101
            0101            1010
              1010        0101
                0101    1010

               SYSTEM LOCKED
    `;

    console.log(
        `%c${matrixSkull}`,
        "color: #00ff00; font-family: monospace; font-size: 14px; font-weight: 900; text-shadow: 0 0 10px #00ff00; display: block;"
    );

    console.log(
        "%cUNAUTHORIZED ACCESS DETECTED. THREAD BLOCKED.",
        "color: #00ff00; font-family: monospace; font-size: 12px; text-shadow: 0 0 5px #00ff00;"
    );

    // 1. Right-Click Block (Input boxes mein copy-paste chalta rahega)
    document.addEventListener('contextmenu', (e) => {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
    });

    // 2. DevTools Keyboard Shortcuts Block (F12, Ctrl+Shift+I/J/C, Ctrl+U)
    document.addEventListener('keydown', (e) => {
        const key = (e.key || '').toUpperCase();
        const isCtrlOrCmd = e.ctrlKey || e.metaKey;

        if (
            e.key === 'F12' ||
            (isCtrlOrCmd && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
            (isCtrlOrCmd && key === 'U')
        ) {
            e.preventDefault();
            e.stopPropagation();
        }
    });

    // 3. Lightweight Debugger Trap (Sirf PC/Desktop par, 0% RAM leak, Mobile par zero load)
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
        const freezeDevTools = new Function("debugger");
        setInterval(() => {
            if (!document.hidden) {
                freezeDevTools();
            }
        }, 1000);
    }
}

// ☠️ LIVE PUSH KE LIYE ON HAI — Testing ke time aage // laga dena
activateHackerTrap();
