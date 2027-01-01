import { doc, setDoc, updateDoc, getDoc, onSnapshot, deleteDoc, collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

import { ref, onValue, onDisconnect, set, remove } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

import { signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

import { db, auth, rtdb } from "./js/firebase.js";

import { getBestAIMove } from "./js/ai.js";

import { beep, tapSound, aiMoveSound, winOSound, winXSound, drawSound, menuClickSound, settingClickSound, resumeAudio, playUltimateSound, playMasterFX } from "./js/audio.js";

import { setupModes, resetUltimateGame, startBlitzTimer, stopBlitzTimer } from "./js/modes.js";

import { resetSpacetimeOnPlayAgain, cleanupVfxOnLobby } from "./js/vfx.js";

import { setupThemes, setTheme, getCurrentTheme, pauseDownloadForMatch, resumeDownloadInLobby, refreshLiveThemeInLobby } from "./js/themes.js";

import { setupSocial, getMyUID, setMyUID, getMyCountry } from "./js/social.js";

import { getRankBadge, formatRankHTML } from "./js/badges.js";

import { setupOfflineController, setOfflineMode, isOfflineActive } from "./js/offline.js";

import { getCoins, setCoins, addCoins, resetCoins, getMatchCoinReward, updateCoinUI, resetMatchRewardFlag, isMatchRewarded, markMatchRewarded } from "./js/coins.js";

import { setupSkins, initSavedUiSkin } from "./js/skins.js";

import { setupWakeLock, setWakeLockMatchState } from "./js/wakelock.js";

let isOnline = false; let roomCode = ""; let playerRole = ""; let unsubscribeRoom = null;

let pc = null, localStream = null;

const servers = { iceServers: [{ urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }] };
window.pc = pc; window.localStream = localStream;

// ⭐ UPDATE PRESENCE HELPER ⭐
window.updateMyPresence = function(state) {
    if (getMyUID() && getMyUID() !== "LOADING...") {
        const statusRef = ref(rtdb, '/status/' + getMyUID());
        if (state === 'offline') {
            remove(statusRef).catch(() => {});
        } else {
            set(statusRef, state).catch(() => {});
        }
    }
};

// ⭐ TOAST NOTIFICATION HELPER ⭐
window.showToast = function(msg) {
    const toast = document.getElementById('toastNotification');
    toast.innerText = msg;
    toast.style.bottom = '20px';
    setTimeout(() => { toast.style.bottom = '-100px'; }, 3000);
};

async function startVoiceChat(isCreator) {
    window.pc = new RTCPeerConnection(servers);
    
    if (isCreator) {
        window.pc.createDataChannel("dummyChannel"); 
    } else {
        window.pc.ondatachannel = (e) => { console.log("Data channel connected!"); }; 
    }

    window.pc.oniceconnectionstatechange = () => {
        if (window.pc.iceConnectionState === 'disconnected' || 
            window.pc.iceConnectionState === 'failed' || 
            window.pc.iceConnectionState === 'closed') {
            
            if (isOnline) {
                document.getElementById('disconnectModal').style.display = 'flex';
                isOnline = false;
                setWakeLockMatchState('lobby');
                if (roomCode !== "") {
                    try { updateDoc(doc(db, "rooms", roomCode), { status: "disconnected" }); } catch(e) {}
                }
            }
        }
    };

    let remoteStream = new MediaStream();
    const remoteVideoEl = document.getElementById('remoteVideo');
    remoteVideoEl.srcObject = remoteStream;

    window.pc.ontrack = e => { 
        e.streams[0].getTracks().forEach(t => remoteStream.addTrack(t)); 
        remoteVideoEl.play().catch(e => console.log("Autoplay blocked"));
    };

    if(window.localStream) {
        window.localStream.getTracks().forEach(t => window.pc.addTrack(t, window.localStream));
    }

    const roomRef = doc(db, "rooms", roomCode);
    let pendingCandidates = [];

    if (isCreator) {
        window.pc.onicecandidate = e => { if(e.candidate) addDoc(collection(roomRef, "callerCandidates"), e.candidate.toJSON()); }
        const offer = await window.pc.createOffer(); 
        await window.pc.setLocalDescription(offer);
        await updateDoc(roomRef, { offer: { type: offer.type, sdp: offer.sdp } });
        
        onSnapshot(roomRef, async snap => { 
            const d = snap.data(); 
            if(d && d.answer && !window.pc.currentRemoteDescription) {
                await window.pc.setRemoteDescription(new RTCSessionDescription(d.answer)); 
                pendingCandidates.forEach(c => window.pc.addIceCandidate(new RTCIceCandidate(c)));
                pendingCandidates = [];
            }
        });
        onSnapshot(collection(roomRef, "calleeCandidates"), snap => { 
            snap.docChanges().forEach(c => { 
                if(c.type==='added') {
                    if(window.pc.currentRemoteDescription) { window.pc.addIceCandidate(new RTCIceCandidate(c.doc.data())); } else { pendingCandidates.push(c.doc.data()); }
                }
            }); 
        });
    } else {
        window.pc.onicecandidate = e => { if(e.candidate) addDoc(collection(roomRef, "calleeCandidates"), e.candidate.toJSON()); }
        
        onSnapshot(roomRef, async snap => {
            const data = snap.data();
            if (!window.pc.currentRemoteDescription && data && data.offer) {
                await window.pc.setRemoteDescription(new RTCSessionDescription(data.offer));
                const answer = await window.pc.createAnswer(); 
                await window.pc.setLocalDescription(answer);
                await updateDoc(roomRef, { answer: { type: answer.type, sdp: answer.sdp } });
                pendingCandidates.forEach(c => window.pc.addIceCandidate(new RTCIceCandidate(c)));
                pendingCandidates = [];
            }
        });
        
        onSnapshot(collection(roomRef, "callerCandidates"), snap => { 
            snap.docChanges().forEach(c => { 
                if(c.type==='added') {
                    if(window.pc.currentRemoteDescription) { window.pc.addIceCandidate(new RTCIceCandidate(c.doc.data())); } else { pendingCandidates.push(c.doc.data()); }
                }
            }); 
        });
    }
}

    // REPLACE WITH THIS:
const micOnSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`;
const micOffSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`;

const camOnSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`;
const camOffSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m4 0h6a2 2 0 0 1 2 2v4"></path><line x1="1" y1="1" x2="23" y2="23"></line><polygon points="23 7 16 12 23 17 23 7"></polygon></svg>`;

document.getElementById('micBtn').onclick = () => {
    if(window.localStream) {
        const audioTracks = window.localStream.getAudioTracks();
        if(audioTracks.length > 0) {
            const t = audioTracks[0]; t.enabled = !t.enabled;
            const btn = document.getElementById('micBtn');
            btn.innerHTML = t.enabled ? micOnSvg : micOffSvg;
            btn.className = t.enabled ? 'media-btn on' : 'media-btn off';
        } else {
            alert("Microphone track not found! Make sure you allowed permissions.");
        }
    }
};

document.getElementById('camBtn').onclick = () => {
    if(window.localStream) {
        const videoTracks = window.localStream.getVideoTracks();
        if(videoTracks.length > 0) {
            const t = videoTracks[0]; t.enabled = !t.enabled;
            const btn = document.getElementById('camBtn');
            btn.innerHTML = t.enabled ? camOnSvg : camOffSvg;
            btn.className = t.enabled ? 'media-btn on' : 'media-btn off';
        } else {
            alert("Camera track not found! Make sure you allowed permissions.");
        }
    }
};

const lobby = document.getElementById('lobby'); const difficultyDiv = document.getElementById('difficulty'); const boardDiv = document.getElementById('board'); const gameDiv = document.getElementById('game'); const popup = document.getElementById('popup'); const winnerText = document.getElementById('winnerText'); const modeTitle = document.getElementById('modeTitle'); const winningLine = document.getElementById('winning-line'); const scoreboard = document.getElementById('scoreboard'); const backLobbyBtn = document.getElementById('backLobbyBtn'); const rainContainer = document.getElementById('rain-container'); const moon = document.getElementById('moon'); const sun = document.getElementById('sun'); const starContainer = document.getElementById('star-container'); const loadingOverlay = document.getElementById('loading-overlay'); const loadingBarFill = document.getElementById('loading-bar-fill'); const loadingPercentage = document.getElementById('loading-percentage'); const levelContainer = document.getElementById('level-system-container'); const levelInfoText = document.getElementById('level-info-text'); const levelProgressFill = document.getElementById('level-progress-fill'); const splashOverlay = document.getElementById('splash-overlay'); const splashLogo = document.querySelector('.splash-logo'); const particleContainer = document.getElementById('particle-container'); const lightStreak = document.querySelector('.light-streak');
const PARTICLE_COUNT = 80; const SPLASH_DURATION = 3500; const LOADING_DURATION = 5000; const UPDATE_INTERVAL = 50; 

let isInfiniteMode = false; let movesO = []; let movesX = [];

let board = ["","","","","","","","",""]; let currentPlayer = "O"; let vsAI = false; let aiLevel = "easy"; let winningCombo = []; let scoreO = 0; let scoreX = 0; 

let isUltimateMode = false;
let isLevelUpMode = false;
let isBlitzMode = false;
isInfiniteMode = false;
movesO = [];
movesX = [];

setupModes({
  getCurrentPlayer: () => currentPlayer,
  setCurrentPlayer: (p) => { currentPlayer = p; },
  getCurrentTheme: () => getCurrentTheme(),
  isBlitzActive: () => isBlitzMode,
  getBoard: () => board,
  checkWinner: () => checkWinner(),
  handleWin: (w) => handleWin(w),
  handleDraw: () => handleDraw(),
  updateScoreboard: () => updateScoreboard(),
  makeMove: (idx) => makeMove(idx),
  setLastForcedIndex: (idx) => { lastForcedIndex = idx; }
});
setupThemes({
  updateLevelDisplay: () => updateLevelDisplay(),
  drawBoard: () => drawBoard()
});
setupSkins({
  setTheme: (t) => setTheme(t)
});

setupSocial({
  getPlayerName: () => playerName
});
setupWakeLock();

let lastForcedIndex = -1;
let offlineStartingTurn = 'O';
let isFirstMatch = true;

let levelUpMatchCount = 0; let playerLevel = 1; let currentExp = 0; let expToNextLevel = 10; let totalMatchesWon = 0; const BASE_EXP_REQ = 10; let playerName = "GUEST";

function loadGameData() { const data = localStorage.getItem('tictactoe_player_data'); if (data) { const loadedData = JSON.parse(data); playerLevel = loadedData.level || 1; currentExp = loadedData.exp || 0; totalMatchesWon = loadedData.matchesWon || 0; playerName = loadedData.name || "GUEST"; setCoins(loadedData.coins || 0); calculateNextLevelRequirement(); } else { setCoins(0); saveGameData(); } updateLevelDisplay(); }

function saveGameData() { 
    calculateNextLevelRequirement(); 
    const dataToSave = { level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, name: playerName, coins: getCoins() }; 
    localStorage.setItem('tictactoe_player_data', JSON.stringify(dataToSave)); 
    if (!isOfflineActive() && navigator.onLine && auth && auth.currentUser) {
        updateDoc(doc(db, "users", auth.currentUser.uid), {
            level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, playerName: playerName, coins: getCoins()
        }).then(() => {
            localStorage.removeItem('offline_sync_pending');
        }).catch(e => {
            localStorage.setItem('offline_sync_pending', 'true');
            console.log(e);
        });
    } else {
        localStorage.setItem('offline_sync_pending', 'true');
    }
}

function calculateNextLevelRequirement() { expToNextLevel = BASE_EXP_REQ * playerLevel; }
function gainExperience(amount) { currentExp += amount; while (currentExp >= expToNextLevel) { currentExp -= expToNextLevel; playerLevel++; calculateNextLevelRequirement(); } saveGameData(); updateLevelDisplay(); }
function updateLevelDisplay() { if (levelInfoText) { levelInfoText.textContent = `Level: ${playerLevel}`; levelProgressFill.style.width = `${(currentExp / expToNextLevel) * 100}%`; if (currentExp / expToNextLevel > 0.8) { levelProgressFill.style.background = 'linear-gradient(90deg, #00ffff, #ffffff)'; } else { levelProgressFill.style.background = 'linear-gradient(90deg, #00ffff, #ff00ff)'; } } }
function updateLevelSystemInLobby() { if (lobby.style.display === 'flex') { levelContainer.style.display = 'block'; updateLevelDisplay(); updateCoinUI(); } else { levelContainer.style.display = 'none'; } }

async function handleCellClick(i, e) {
    if (board[i] !== "" || checkWinner()) return;
    if (vsAI && currentPlayer === 'X') return; 

    if (isOnline) {
        if (currentPlayer !== playerRole) return; 
        let newBoard = [...board]; newBoard[i] = playerRole; let nextPlayer = playerRole === 'O' ? 'X' : 'O';
        if(playerRole === 'O') tapSound(); else aiMoveSound();
        await updateDoc(doc(db, "rooms", roomCode), { board: newBoard, currentPlayer: nextPlayer }); return; 
    }
    lastForcedIndex = -1; // Normal click par forced move ka color reset
    makeMove(i, e); 
}

function makeMove(i, e){
  if(board[i]!=="" || checkWinner()) return;
  if(currentPlayer === 'O') tapSound(); else aiMoveSound(); 
  
  // Naye Fix ke liye trackers
  let ghostIndex = -1;
  let ghostHTML = "";
  let ghostClass = "";

  // 👇 INFINITE LOGIC 👇
  if (isInfiniteMode) {
      let currentArray = (currentPlayer === 'O') ? movesO : movesX;
      currentArray.push(i); 
      
      if (currentArray.length > 3) {
          let oldestMove = currentArray.shift(); // 4th move aate hi 1st wala hatao
          
          let allCells = document.querySelectorAll('#board .cell');
          if(allCells[oldestMove]) {
              // Ghost banane se pehle data save kar lo, kyunki drawBoard isko delete kar dega
              ghostIndex = oldestMove;
              ghostHTML = allCells[oldestMove].innerHTML; 
              ghostClass = allCells[oldestMove].className;
          }
          board[oldestMove] = ""; // Asli board se data uda do
      }
  }

  board[i] = currentPlayer; 
  drawBoard(); // 🧨 Yahan saare puraane cells destroy hoke naye ban gaye!
  
  // 🪄 NAYA MAGIC: Naye banne hue board par Ghost ko wapas zinda karo! (BUG FIXED)
  if (ghostIndex !== -1) {
      let newCells = document.querySelectorAll('#board .cell');
      if (newCells[ghostIndex]) {
          let ghost = document.createElement('div');
          // BUG 2 FIX: 'cell' class hata di taaki win-line ka math kharab na ho
          ghost.className = ghostClass.replace('cell', '').trim() + ' pop-out-ghost';
          ghost.innerHTML = ghostHTML;

          // BUG 1 FIX: Parent ko relative banaya taaki ghost apni jagah na chode
          newCells[ghostIndex].style.position = 'relative';

          ghost.style.position = 'absolute';
          ghost.style.top = '-2px';
          ghost.style.left = '-2px';
          ghost.style.width = '100px';
          ghost.style.height = '100px';
          ghost.style.margin = '0';
          ghost.style.border = 'none';
          ghost.style.zIndex = '50';
          // 'cell' class hatane ke baad font alignment theek rakhne ke liye:
          ghost.style.fontSize = '60px';
          ghost.style.display = 'flex';
          ghost.style.alignItems = 'center';
          ghost.style.justifyContent = 'center';
          ghost.style.color = ghostHTML.includes('O') ? '#00ffff' : '#ff0000';

          newCells[ghostIndex].appendChild(ghost);
          setTimeout(() => { 
              ghost.remove(); 
              // Animation ke baad wapas normal kar do
              newCells[ghostIndex].style.position = ''; 
          }, 350);
      }
  }

  // 👇 YAHAN SE ASALI AAG LAGEGI 👇
  const allCellsForVFX = document.querySelectorAll('#board .cell');
  if(allCellsForVFX[i]) {
      window.triggerRealGameEffect(allCellsForVFX[i], currentPlayer, e);
  }

  const winner = checkWinner();

  if(winner){ window.stopBlitzTimer(); handleWin(winner); return; }
  if(board.every(x=>x!=="")){ window.stopBlitzTimer(); handleDraw(); return; }
  currentPlayer = (currentPlayer==='O')?'X':'O';
  
  if (isBlitzMode) window.startBlitzTimer(); 
  
  if(vsAI && currentPlayer==='X') { aiMoveSound(); setTimeout(aiMove,350); }
}

// ⭐ XP + COIN SYSTEM LOGIC (PHASE 1) ⭐
function awardXP(outcome) {
    if (isMatchRewarded()) return { earnedXP: 0, earnedCoins: 0 };
    markMatchRewarded();

    let earnedXP = 0;

    if (isOnline) {
        if (outcome === 'win') earnedXP = 12;
        else if (outcome === 'draw') earnedXP = 6;
        else if (outcome === 'lose') earnedXP = 2;
    } else if (isLevelUpMode) {
        if (outcome === 'win') earnedXP = 8;
        else if (outcome === 'draw') earnedXP = 5;
        else if (outcome === 'lose') earnedXP = 2;
    } else if (vsAI) {
        if (aiLevel === 'easy') {
            if (outcome === 'win') earnedXP = 3;
            else if (outcome === 'draw') earnedXP = 2;
            else if (outcome === 'lose') earnedXP = 1;
        } else if (aiLevel === 'medium') {
            if (outcome === 'win') earnedXP = 5;
            else if (outcome === 'draw') earnedXP = 3;
            else if (outcome === 'lose') earnedXP = 1;
        } else if (aiLevel === 'hard') {
            if (outcome === 'win') earnedXP = 6;
            else if (outcome === 'draw') earnedXP = 4;
            else if (outcome === 'lose') earnedXP = 2;
        } else if (aiLevel === 'ultrahard') {
            if (outcome === 'win') earnedXP = expToNextLevel;
            else if (outcome === 'draw') earnedXP = 5;
            else if (outcome === 'lose') earnedXP = 1;
        }
    } else {
        earnedXP = 0;
    }

    const earnedCoins = getMatchCoinReward({ isOnline, isLevelUpMode, vsAI, aiLevel, outcome });

    if (earnedCoins > 0) {
        addCoins(earnedCoins);
    }

    if (earnedXP > 0) {
        gainExperience(earnedXP);
    } else if (earnedCoins > 0) {
        saveGameData();
    }

    if (earnedCoins > 0 && earnedXP > 0) {
        if (outcome === 'win') showToast(`🎉 +${earnedCoins} 🪙  |  +${earnedXP} XP`);
        else if (outcome === 'draw') showToast(`🤝 +${earnedCoins} 🪙  |  +${earnedXP} XP`);
        else showToast(`😢 +${earnedCoins} 🪙  |  +${earnedXP} XP`);
    } else if (earnedCoins > 0) {
        showToast(`🪙 +${earnedCoins} Coins Earned!`);
    } else if (earnedXP > 0) {
        if (outcome === 'win') showToast(`🎉 +${earnedXP} XP Earned!`);
        else if (outcome === 'draw') showToast(`🤝 +${earnedXP} XP for Trying!`);
        else showToast(`😢 +${earnedXP} XP (Try Again)`);
    }

    return { earnedXP, earnedCoins };
}

function handleWin(winner) {
    if (winner === 'O') scoreO++;
    else scoreX++;
    
    let outcome = "lose";
    if (isOnline) {
        if (winner === playerRole) outcome = "win";
    } else if (vsAI) {
        if (winner === 'O') outcome = "win";
    }
    if (!isMatchRewarded() && outcome === "win") {
        totalMatchesWon++;
    }
    const { earnedCoins } = awardXP(outcome);
    
    drawWinningLine(winningCombo); 
    if(winner === 'O') winOSound(); else winXSound();
    
    let winMessage = ''; let loseMessage = '';
    if (isOnline) {
        if (winner === playerRole) { winMessage = 'YOU WON! 🎉'; loseMessage = 'OPPONENT LOST'; } 
        else { winMessage = 'YOU LOST! 😭'; loseMessage = 'OPPONENT WON'; }
    } else if (vsAI) {
        if (winner === 'O') { winMessage = 'YOU WINNER 🎉'; loseMessage = 'AI LOSER'; } 
        else { winMessage = 'AI WINNER 🎉'; loseMessage = 'YOU LOSER'; }
    } else {
        if (winner === 'O') { winMessage = 'Player O WINNER 🎉'; loseMessage = 'Player X LOSER'; } 
        else { winMessage = 'Player X WINNER 🎉'; loseMessage = 'Player O LOSER'; }
    }
    showPopup(winMessage, loseMessage, earnedCoins); 
}

function handleDraw() { 
    const { earnedCoins } = awardXP("draw");
    
    drawSound(); 
    setTimeout(()=> showPopup("DRAW!", "", earnedCoins),400); 
}

window.resetGame = async function(){
  resetMatchRewardFlag();
  tapSound();

    if (isUltimateMode) {
      popup.style.display='none'; 
      resetUltimateGame(true);
      updateScoreboard();
      return; 
  }

  if (isOnline) {
      popup.style.display='none';
      let nextStarter = window.startingTurn === 'O' ? 'X' : 'O';
      await updateDoc(doc(db, "rooms", roomCode), { board: ["","","","","","","","",""], currentPlayer: nextStarter, startingTurn: nextStarter }); return; 
  }
  popup.style.display='none'; winningLine.style.display='none'; board=["","","","","","","","",""]; winningCombo=[]; movesO = []; movesX = [];

      // 👇 NAYA MAGIC: PLAY AGAIN PE JAAL KO SEEDHA KARNE KE LIYE 👇
resetSpacetimeOnPlayAgain();
  // 👆 YAHAN TAK 👆

  if (isLevelUpMode) { levelUpMatchCount++; if (levelUpMatchCount % 2 !== 0) { currentPlayer = "O"; aiLevel = "hard"; } else { currentPlayer = "X"; aiLevel = "ultrahard"; } 
  } else if (vsAI && aiLevel === 'ultrahard') { 
      currentPlayer = "X"; 
  } else { 
      // 🔥 Agar lobby se naya naya mode shuru hua hai toh 'O' se start hoga
      if (isFirstMatch) {
          offlineStartingTurn = 'O';
          isFirstMatch = false; // Agle rounds ke liye flag off
      } else {
          // Baaki ke matches mein turn palti marega
          offlineStartingTurn = (offlineStartingTurn === 'O') ? 'X' : 'O'; 
      }
      currentPlayer = offlineStartingTurn; 
  }

  drawBoard(); updateScoreboard(); 
  if (isBlitzMode) window.startBlitzTimer();
  if (vsAI && currentPlayer==='X') { aiMoveSound(); setTimeout(aiMove, 350); }
}

const roomModal = document.getElementById('roomModal'); const roomCodeInput = document.getElementById('roomCodeInput'); const roomCodeDisplay = document.getElementById('roomCodeDisplay'); const roomStatusText = document.getElementById('roomStatusText'); const roomActionBtn = document.getElementById('roomActionBtn'); const roomModalTitle = document.getElementById('roomModalTitle');
function generateRoomCode() { return Math.floor(1000 + Math.random() * 9000).toString(); }

document.getElementById('createRoomBtn').onclick = async () => {
    menuClickSound(); vsAI = false; isLevelUpMode = false; isUltimateMode = false; isInfiniteMode = false; roomCode = generateRoomCode(); playerRole = "O"; 
    
    try {
        if(!window.localStream) {
            window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
            if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
            document.getElementById('micBtn').style.display = 'block';
            document.getElementById('camBtn').style.display = 'block';
            document.getElementById('localVideo').srcObject = window.localStream;
        }
    } catch(e) { console.log("Media Denied/Error"); }

    roomModalTitle.innerText = "CREATE ROOM"; roomCodeInput.style.display = "none"; roomCodeDisplay.style.display = "block"; roomCodeDisplay.innerText = roomCode; roomStatusText.innerHTML = "Share code. Waiting for friend..."; roomActionBtn.style.display = "none"; roomModal.style.display = "flex";
    await setDoc(doc(db, "rooms", roomCode), { 
        board: ["","","","","","","","",""], 
        currentPlayer: "O", 
        startingTurn: "O", 
        status: "waiting",
        country: localStorage.getItem('my_country') || "EARTH",
        createdAt: serverTimestamp() 
    }); 
    listenToRoom();
};

document.getElementById('joinRoomBtn').onclick = () => {
    menuClickSound(); roomModalTitle.innerText = "JOIN ROOM"; roomCodeDisplay.style.display = "none"; roomCodeInput.style.display = "block"; roomCodeInput.value = ""; roomStatusText.innerHTML = "Enter 4-digit code to join"; roomActionBtn.style.display = "inline-block"; roomActionBtn.innerText = "JOIN"; roomModal.style.display = "flex";
};

roomActionBtn.onclick = async () => {
    menuClickSound(); vsAI = false; isLevelUpMode = false; isUltimateMode = false; isInfiniteMode = false; const code = roomCodeInput.value.trim(); if(code.length !== 4 && !code.includes("R")) { roomStatusText.innerHTML = "<span style='color:#ff0055;'>❌ Enter a 4-digit code!</span>"; return; }

    roomActionBtn.innerText = "Joining..."; 
    
    try {
        if(!window.localStream) {
            window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
            if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
            document.getElementById('micBtn').style.display = 'block';
            document.getElementById('camBtn').style.display = 'block';
            document.getElementById('localVideo').srcObject = window.localStream;
        }
    } catch(e) { console.log("Media Denied/Error"); }

    const docRef = doc(db, "rooms", code); const docSnap = await getDoc(docRef);
    if (docSnap.exists() && docSnap.data().status === "waiting") {
        
    roomCode = code; playerRole = "X"; await updateDoc(docRef, { status: "playing", joinedBy: getMyUID() }); listenToRoom();

    } else {
        roomStatusText.innerHTML = "<span style='color:#ff0055; text-shadow:0 0 10px #ff0055;'>❌ Room not found!</span>"; roomActionBtn.innerText = "JOIN";
    }
};

document.getElementById('roomCancelBtn').onclick = async () => {
    menuClickSound(); roomModal.style.display = "none"; if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
    if (playerRole === "O" && roomCode !== "") { await deleteDoc(doc(db, "rooms", roomCode)); } roomCode = ""; playerRole = "";
    document.getElementById('micBtn').style.display = 'none'; 
    document.getElementById('camBtn').style.display = 'none'; 
    if(window.localStream){window.localStream.getTracks().forEach(t=>t.stop()); window.localStream=null;}
};

// ⭐ UPDATED LISTEN TO ROOM (Matchmaking timer cancel + Chat Receive) ⭐
function listenToRoom() {
    if (unsubscribeRoom) unsubscribeRoom();
    unsubscribeRoom = onSnapshot(doc(db, "rooms", roomCode), (docSnap) => {
        if (!docSnap.exists() || docSnap.data().status === "disconnected") {
            if (isOnline) { 
                document.getElementById('disconnectModal').style.display = 'flex'; 
                isOnline = false; 
                setWakeLockMatchState('lobby');
            } 
            return;
        }
        const data = docSnap.data();
        window.startingTurn = data.startingTurn || "O";
        
        let justStarted = false;
        if (data.status === "playing" && !isOnline) {
            
            // ⭐ NAYA LOGIC: Agar 3rd player galti se aa gaya, toh usko bahar nikal kar naya search karao
            if (playerRole === "X" && data.joinedBy && data.joinedBy !== getMyUID()) {
                console.log("Room kisi aur ne le liya, retrying...");
                if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
                roomCode = ""; playerRole = "";
                // 1 second baad automatic dobara naya room dhundhega
                setTimeout(() => { document.getElementById('randomMatchBtn').click(); }, 1000);
                return;
            }

            isOnline = true;
            justStarted = true;
            roomModal.style.display = "none";
            
            // Matchmaking ka timer aur popup band karne ke liye
            if (window.matchmakingInterval) clearInterval(window.matchmakingInterval);
            document.getElementById('matchmakingModal').style.display = 'none';

            let rCodeDisplay = roomCode.includes("R") ? "RANDOM MATCH" : roomCode;
            startGame('LIVE MATCH<br><span style="font-size:22px; color:#ff00ff; letter-spacing:3px; text-shadow: 0 0 15px #ff00ff;">ROOM: ' + rCodeDisplay + '</span>');
            startVoiceChat(playerRole === "O");
        }

        if (isOnline) {
            const prevBoard = [...board];
            const boardChanged = JSON.stringify(prevBoard) !== JSON.stringify(data.board);

            if (justStarted || boardChanged) {
                board = [...data.board];
                currentPlayer = data.currentPlayer;
                popup.style.display = 'none';
                winningLine.style.display = 'none';

                const winner = boardChanged ? checkWinner() : null;
                if (!winner) winningCombo = [];

                drawBoard();
                updateScoreboard();

                if (boardChanged) {
                    if (board.every(x => x === "")) {
                        resetMatchRewardFlag();
                        // Play Again par Spacetime jaal seedha karo
                        resetSpacetimeOnPlayAgain();

                    } else {
                        let movedIndex = -1;
                        for (let idx = 0; idx < 9; idx++) {
                            if (prevBoard[idx] === "" && board[idx] !== "") {
                                movedIndex = idx;
                                break;
                            }
                        }

                        if (movedIndex !== -1) {
                            // Opponent ke move par sound (apne move par handleCellClick pehle hi baja chuka hai)
                            if (board[movedIndex] !== playerRole) {
                                if (board[movedIndex] === 'O') tapSound(); else aiMoveSound();
                            }
                            // Online match mein bhi Click VFX chalao
                            const allCellsForVFX = document.querySelectorAll('#board .cell');
                            if (allCellsForVFX[movedIndex] && window.triggerRealGameEffect) {
                                window.triggerRealGameEffect(allCellsForVFX[movedIndex], board[movedIndex]);
                            }
                        }

                        if (winner) { handleWin(winner); }
                        else if (board.every(x => x !== "")) { handleDraw(); }
                    }
                }
            } else if (currentPlayer !== data.currentPlayer) {
                currentPlayer = data.currentPlayer;
            }

            // LIVE CHAT RECEIVE LOGIC
            if (data.lastMessage && window.lastMsgTime !== data.lastMessage.time) {
                window.lastMsgTime = data.lastMessage.time;
                if (window.showChatBubble) {
                    window.showChatBubble(data.lastMessage.text, data.lastMessage.sender);
                }
            }
        }
    });
}

// ⭐ UPDATED START GAME (Chat Box show/hide) ⭐
function startGame(selectedMode){
resetMatchRewardFlag();
isInfiniteMode = selectedMode.includes("INFINITE");

  movesO = [];
  movesX = [];

  scoreO = 0; scoreX = 0; lobby.style.display='none'; gameDiv.style.display='flex'; gameDiv.className = 'game-board ' + getCurrentTheme();
  
pauseDownloadForMatch();

  if (isLevelUpMode) { modeTitle.innerHTML = 'LEVEL UP MODE'; } else { modeTitle.innerHTML = selectedMode; }
   updateLevelSystemInLobby();

  isLevelUpMode = (selectedMode.includes("LEVEL UP MODE")); if (isLevelUpMode) levelUpMatchCount = 0; 
    
        if (isUltimateMode) {
      document.getElementById('board').style.display = 'none';
      document.getElementById('ultimateBoard').style.display = 'grid';
      resetUltimateGame(false);
      offlineStartingTurn = 'X'; // Taaki pehla match 'O' se chalu ho aur fir palti mare
      // Ye game reset hone se pehle 'X' banega, taaki palti hoke 'O' se start ho
  } else {

          document.getElementById('ultimateBoard').style.display = 'none';
      document.getElementById('board').style.display = 'grid';
      drawBoard();
  }
  
  isFirstMatch = true; // Lobby se aate hi pehla match reset karega

    // ⭐ BLITZ MODE UI & ENGINE CONTROL ⭐
  if (isBlitzMode) {
      document.getElementById('blitzTimerContainer').style.display = 'flex';
      window.startBlitzTimer();
  } else {
      document.getElementById('blitzTimerContainer').style.display = 'none';
      window.stopBlitzTimer();
  }

  updateScoreboard(); 
  moon.style.display = 'none'; 
  sun.style.display = 'none';
  
  updateMyPresence('busy');
setWakeLockMatchState(isOnline ? 'online' : 'offline');

    // REPLACE WITH THIS:
     if (isOnline) {
      document.getElementById('videoContainer').style.display = 'flex';
      document.getElementById('chatContainer').style.display = 'flex'; 
      document.getElementById('micBtn').style.display = 'block';
      document.getElementById('camBtn').style.display = 'block';
      document.getElementById('pingDisplay').style.display = 'flex'; // 👈 Online mein turant dikhao
  } else {
      document.getElementById('micBtn').style.display = 'none';
      document.getElementById('camBtn').style.display = 'none';
      document.getElementById('videoContainer').style.display = 'none';
      document.getElementById('chatContainer').style.display = 'none'; 
      document.getElementById('pingDisplay').style.display = 'none'; // 👈 Offline mein turant hatao!
      resetGame(); 
  } 
}

const nameDisplayContainer = document.getElementById('nameDisplayContainer');
const nameEditContainer = document.getElementById('nameEditContainer');
const profileNameDisplay = document.getElementById('profileNameDisplay');
const playerNameInput = document.getElementById('playerNameInput');

document.getElementById('editNameBtn').onclick = () => {
    settingClickSound(); nameDisplayContainer.style.display = 'none'; nameEditContainer.style.display = 'flex'; playerNameInput.value = playerName === "GUEST" ? "" : playerName; playerNameInput.focus();
};

document.getElementById('saveNameBtn').onclick = () => {
    menuClickSound(); let newName = playerNameInput.value.trim().toUpperCase(); if(newName === "") newName = "GUEST"; playerName = newName; saveGameData(); 
    profileNameDisplay.innerText = playerName; nameEditContainer.style.display = 'none'; nameDisplayContainer.style.display = 'flex';
};

document.getElementById('profileBtn').onclick = async () => {
    menuClickSound(); profileNameDisplay.innerText = playerName; document.getElementById('uidTextDisplay').innerText = getMyUID(); nameEditContainer.style.display = 'none'; nameDisplayContainer.style.display = 'flex';
    document.getElementById('profileLevelDisplay').innerText = playerLevel; document.getElementById('profileWinsDisplay').innerText = totalMatchesWon + ' 🏆'; document.getElementById('profileExpDisplay').innerText = currentExp + ' / ' + expToNextLevel + ' EXP';

        document.getElementById('profileRankDisplay').innerHTML = formatRankHTML(window.cachedMyRank || "-");
    const { rName, rColor, rSvg } = getRankBadge(playerLevel);

    const badgeDisplay = document.getElementById('profileBadgeDisplay'); badgeDisplay.innerHTML = rName; badgeDisplay.style.color = rColor; badgeDisplay.style.textShadow = `0 0 15px ${rColor}`;
    const mainIcon = document.getElementById('profileMainIcon'); mainIcon.innerHTML = rSvg; mainIcon.style.filter = `drop-shadow(0 0 20px ${rColor})`;
    document.getElementById('profileModal').style.display = 'flex';
};

// ⭐ MAIN MENU DROPDOWN LOGIC ⭐
document.getElementById("mainOfflineBtn").onclick = () => {
    menuClickSound();
    
    // Offline menu click hote hi difficulty chup jayega
    document.getElementById("difficulty").style.display = "none";
    
    const offMenu = document.getElementById("offlineMenu");
    const onMenu = document.getElementById("onlineMenu");
    
    if (offMenu.style.display === "none") {
        offMenu.style.display = "flex";
        onMenu.style.display = "none";
    } else {
        offMenu.style.display = "none";
    }
};

document.getElementById("mainOnlineBtn").onclick = () => {
    menuClickSound();
    
    // Online click hote hi background mein difficulty reset ho jayega
    document.getElementById("difficulty").style.display = "none";
    
    const offMenu = document.getElementById("offlineMenu");
    const onMenu = document.getElementById("onlineMenu");
    if (onMenu.style.display === "none") {
        onMenu.style.display = "flex";
        offMenu.style.display = "none";
    } else {
        onMenu.style.display = "none";
    }
};

document.getElementById("single").onclick = ()=>{ menuClickSound(); if (difficultyDiv.style.display === 'flex') { difficultyDiv.style.display = 'none'; } else { difficultyDiv.style.display = 'flex'; } };
document.querySelectorAll('.diff').forEach(btn=>{ btn.onclick = ()=>{ menuClickSound(); aiLevel = btn.dataset.level; vsAI = true; let modeText = (aiLevel === 'ultrahard') ? `AI (ULTRA HARD +)` : 'AI ('+aiLevel.toUpperCase()+')'; startGame(modeText); }; });
document.getElementById("levelUpMode").onclick = ()=>{ menuClickSound(); vsAI = true; isLevelUpMode = true; startGame('LEVEL UP MODE (Alternating Difficulty & Start)'); };

document.getElementById("multi").onclick = ()=>{ menuClickSound(); vsAI = false; isLevelUpMode = false; isUltimateMode = false; isBlitzMode = false; startGame('Player O vs Player X'); };

document.getElementById("infiniteBtn").onclick = () => { 
    menuClickSound(); 
    vsAI = false; isLevelUpMode = false; isUltimateMode = false; isBlitzMode = false; 
    isInfiniteMode = true; 
    startGame('INFINITE MODE'); 
};

// Naya Blitz Button ka Event
document.getElementById("blitzBtn").onclick = ()=>{ menuClickSound(); vsAI = false; isLevelUpMode = false; isUltimateMode = false; isBlitzMode = true; startGame('⏳ BLITZ MODE (3s)'); };

document.getElementById("ultimateMultiBtn").onclick = () => { 
    menuClickSound(); 
    vsAI = false; 
    isLevelUpMode = false; 
    isBlitzMode = false; 
    isUltimateMode = true; // Ye flag true karna sabse zaroori hai!
    startGame('✨ ULTIMATE LOCAL'); 
};

// ⭐ SEND MATCH INVITE (Friend) ⭐
let isInviting = false; let activeInviteId = "";
window.sendMatchInvite = async function(friendUID, friendName) {
    menuClickSound(); const btn = document.getElementById(`fInviteBtn_${friendUID}`); if (btn.disabled) return;
    btn.disabled = true; btn.style.background = "#555 !important"; btn.style.color = "#aaa !important"; btn.style.boxShadow = "none"; btn.innerText = "⏳...";
    setTimeout(() => { if(btn){ btn.disabled = false; btn.style.background = "#00ffff !important"; btn.style.color = "#000 !important"; btn.style.boxShadow = "0 0 5px #00ffff"; btn.innerText = "➕ PLAY"; } }, 8000);
    roomCode = generateRoomCode(); playerRole = "O";
    try {
        if(!window.localStream) {
            window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
            if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
            document.getElementById('micBtn').style.display = 'block'; document.getElementById('camBtn').style.display = 'block'; document.getElementById('localVideo').srcObject = window.localStream;
        }
    } catch(e) { console.log("Media Denied/Error"); }

    await setDoc(doc(db, "rooms", roomCode), { board: ["","","","","","","","",""], currentPlayer: "O", startingTurn: "O", status: "waiting", createdAt: serverTimestamp() }); 
    
listenToRoom();
activeInviteId = getMyUID() + "_" + friendUID;
await setDoc(doc(db, "match_invites", activeInviteId), { fromUID: getMyUID(), fromName: playerName, toUID: friendUID, roomCode: roomCode, status: "pending", timestamp: serverTimestamp() });
    document.getElementById('waitingFriendName').innerText = friendName; document.getElementById('waitingInviteModal').style.display = 'flex'; isInviting = true;
    const unsubInvite = onSnapshot(doc(db, "match_invites", activeInviteId), (snap) => {
        if (!snap.exists()) return; const data = snap.data();
        if (data.status === "rejected" || data.status === "timeout") {
            document.getElementById('waitingInviteModal').style.display = 'none'; showToast(friendName + (data.status === "timeout" ? " didn't respond!" : " is busy right now!")); isInviting = false; unsubInvite();
            if (playerRole === "O" && roomCode !== "") { deleteDoc(doc(db, "rooms", roomCode)); } roomCode = ""; playerRole = "";
        } else if (data.status === "accepted") { document.getElementById('waitingInviteModal').style.display = 'none'; document.getElementById('friendsModal').style.display = 'none'; isInviting = false; unsubInvite(); }
    });
};

document.getElementById('cancelInviteBtn').onclick = async () => {
    menuClickSound(); document.getElementById('waitingInviteModal').style.display = 'none'; isInviting = false;
    if(activeInviteId) { await updateDoc(doc(db, "match_invites", activeInviteId), { status: "rejected" }).catch(e=>{}); await deleteDoc(doc(db, "match_invites", activeInviteId)).catch(e=>{}); }
    if (playerRole === "O" && roomCode !== "") { await deleteDoc(doc(db, "rooms", roomCode)); } roomCode = ""; playerRole = "";
};

// ⭐ RECEIVE MATCH INVITE ⭐
let currentIncomingInviteId = ""; let inviteTimerInterval = null;
function listenForInvites() {
    const q = query(collection(db, "match_invites"), where("toUID", "==", getMyUID()), where("status", "==", "pending"));
    onSnapshot(q, (snap) => {
        snap.docChanges().forEach(change => {
            if (change.type === "added") {
                const data = change.doc.data(); currentIncomingInviteId = change.doc.id;
                if(isOnline || gameDiv.style.display === 'flex') { updateDoc(doc(db, "match_invites", currentIncomingInviteId), { status: "rejected" }); return; }
                document.getElementById('challengerNameDisplay').innerText = data.fromName; document.getElementById('incomingInviteModal').style.display = 'flex';
                const bar = document.getElementById('inviteTimerBar'); bar.style.width = '100%'; let timeLeft = 5000; clearInterval(inviteTimerInterval);
                inviteTimerInterval = setInterval(() => {
                    timeLeft -= 50; bar.style.width = (timeLeft / 5000 * 100) + '%';
                    if(timeLeft <= 0) { clearInterval(inviteTimerInterval); document.getElementById('incomingInviteModal').style.display = 'none'; updateDoc(doc(db, "match_invites", currentIncomingInviteId), { status: "timeout" }).catch(e=>{}); }
                }, 50);

                document.getElementById('acceptInviteBtn').onclick = async () => {
                    menuClickSound(); clearInterval(inviteTimerInterval); document.getElementById('incomingInviteModal').style.display = 'none';
                    await updateDoc(doc(db, "match_invites", currentIncomingInviteId), { status: "accepted" }); roomCode = data.roomCode; playerRole = "X";
                    try {
                        if(!window.localStream) {
                            window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                            if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
                            if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
                            document.getElementById('micBtn').style.display = 'block'; document.getElementById('camBtn').style.display = 'block'; document.getElementById('localVideo').srcObject = window.localStream;
                        }
                    } catch(e) {}
                    await updateDoc(doc(db, "rooms", roomCode), { status: "playing" }); listenToRoom(); document.getElementById('friendsModal').style.display = 'none';
                };

                document.getElementById('rejectInviteBtn').onclick = async () => { menuClickSound(); clearInterval(inviteTimerInterval); document.getElementById('incomingInviteModal').style.display = 'none'; await updateDoc(doc(db, "match_invites", currentIncomingInviteId), { status: "rejected" }); };
            }
        });
    });
}

// ⭐ NEW: MATCHMAKING LOGIC (RANDOM) ⭐
window.matchmakingInterval = null;
document.getElementById('randomMatchBtn').onclick = async () => {
    menuClickSound(); vsAI = false; isLevelUpMode = false; isUltimateMode = false; isInfiniteMode = false; document.getElementById('matchmakingModal').style.display = 'flex'; let timeLeft = 30;

    document.getElementById('matchmakingTimerDisplay').innerText = timeLeft;
    try {
        const q = query(collection(db, "rooms"), where("status", "==", "public_waiting")); const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const foundRoom = querySnapshot.docs[0]; roomCode = foundRoom.id; playerRole = "X";
            try {
                if(!window.localStream) {
                    window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                    if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
                    if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
                    document.getElementById('micBtn').style.display = 'block'; document.getElementById('camBtn').style.display = 'block'; document.getElementById('localVideo').srcObject = window.localStream;
                }
            } catch(e) {}
                        // ⭐ NAYA LOGIC: Apna UID chipka do taaki 3rd player na ghus paye
            await updateDoc(doc(db, "rooms", roomCode), { 
                status: "playing", 
                joinedBy: getMyUID()
            });
            listenToRoom(); 
        } else {
            roomCode = generateRoomCode() + "R"; playerRole = "O";
            try {
                if(!window.localStream) {
                    window.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                    if (window.localStream.getAudioTracks().length > 0) window.localStream.getAudioTracks()[0].enabled = false;
                    if (window.localStream.getVideoTracks().length > 0) window.localStream.getVideoTracks()[0].enabled = false; 
                    document.getElementById('micBtn').style.display = 'block'; document.getElementById('camBtn').style.display = 'block'; document.getElementById('localVideo').srcObject = window.localStream;
                }
            } catch(e) {}
            await setDoc(doc(db, "rooms", roomCode), { board: ["","","","","","","","",""], currentPlayer: "O", startingTurn: "O", status: "public_waiting", createdAt: serverTimestamp() });
            listenToRoom();
            if (window.matchmakingInterval) clearInterval(window.matchmakingInterval);
            window.matchmakingInterval = setInterval(async () => {
                timeLeft--; document.getElementById('matchmakingTimerDisplay').innerText = timeLeft;
                if (timeLeft <= 0) {
                    clearInterval(window.matchmakingInterval); document.getElementById('matchmakingModal').style.display = 'none'; showToast("No opponent found! Try again.");
                    if (playerRole === "O" && roomCode !== "") { await deleteDoc(doc(db, "rooms", roomCode)).catch(e=>{}); }
                    roomCode = ""; playerRole = ""; if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
                }
            }, 1000);
        }
    } catch (e) { console.log("Matchmaking Error:", e); showToast("Error starting matchmaking!"); document.getElementById('matchmakingModal').style.display = 'none'; }
};

document.getElementById('cancelMatchmakingBtn').onclick = async () => {
    menuClickSound(); if (window.matchmakingInterval) clearInterval(window.matchmakingInterval); document.getElementById('matchmakingModal').style.display = 'none';
    if (playerRole === "O" && roomCode !== "") { await deleteDoc(doc(db, "rooms", roomCode)).catch(e=>{}); } roomCode = ""; playerRole = ""; if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; }
};

// 1. Button dabane par sirf Warning Pop-up aayega
backLobbyBtn.onclick = () => {
    menuClickSound();
    document.getElementById('backLobbyConfirmModal').style.display = 'flex';
};

// 2. Asli Lobby wapas jane ka logic (Jab YES click ho)
document.getElementById('confirmBackLobbyBtn').onclick = async () => {
    menuClickSound();
    document.getElementById('backLobbyConfirmModal').style.display = 'none'; // Pop-up band karo

resumeDownloadInLobby();

    isBlitzMode = false;
    window.stopBlitzTimer();
    setWakeLockMatchState('lobby');
    
    // 🌟 FIX: LOBBY ME AATE HI GLOBAL CANVAS CLEAR AUR MEMORY FREE KARO 🌟

cleanupVfxOnLobby();

    if (isOnline) { 
        isOnline = false; // 👈 1. Pehle khud ko offline mark karo
        if (unsubscribeRoom) { unsubscribeRoom(); unsubscribeRoom = null; } // 👈 2. Apna Listener TURANT band karo taaki popup na aaye
        
        try { await updateDoc(doc(db, "rooms", roomCode), { status: "disconnected" }); } catch(e) {} // 👈 3. Ab opponent ko batao ki main nikal gaya
        try { if (playerRole === "O") await deleteDoc(doc(db, "rooms", roomCode)); } catch(e) {} 
        
        roomCode = ""; playerRole = ""; 
        if(window.pc){ window.pc.ontrack = null; window.pc.onicecandidate = null; window.pc.close(); window.pc=null; } 
        if(window.localStream){window.localStream.getTracks().forEach(t=>t.stop()); window.localStream=null;} 
        
        const micBtnEl = document.getElementById('micBtn');
        const camBtnEl = document.getElementById('camBtn');
        micBtnEl.style.display = 'none'; micBtnEl.innerHTML = micOffSvg; micBtnEl.className = 'media-btn off';
        camBtnEl.style.display = 'none'; camBtnEl.innerHTML = camOffSvg; camBtnEl.className = 'media-btn off';
        
        document.getElementById('videoContainer').style.display='none'; document.getElementById('localVideo').srcObject = null; document.getElementById('remoteVideo').srcObject = null;
    }

    scoreO = 0; scoreX = 0; isLevelUpMode = false; isUltimateMode = false; vsAI = false; levelUpMatchCount = 0; lobby.style.display='flex'; gameDiv.style.display='none';
     document.getElementById('ultimateBoard').style.display='none'; board = ["","","","","","","","",""]; winningCombo = []; currentPlayer = "O"; difficultyDiv.style.display='none'; gameDiv.className = 'game-board ' + getCurrentTheme();
 
    // YEH NAYA CODE ADD KARO:
    popup.style.display = 'none';
    winningLine.style.display = 'none';

    if (typeof updatePingUI === 'function') updatePingUI();

    updateScoreboard(); updateLevelSystemInLobby(); updateMyPresence('online'); 
    if (getCurrentTheme() === 'dark') { moon.style.display = 'block'; starContainer.style.display = 'block'; } if (getCurrentTheme() === 'light') { sun.style.display = 'block'; }
    
refreshLiveThemeInLobby();
};

function aiMove() {
  const move = getBestAIMove(board, aiLevel);
  if (move !== undefined && board[move] === "") {
    makeMove(move);
  }
}

function drawBoard(){ 
  Array.from(boardDiv.querySelectorAll('.cell')).forEach(n=>n.remove()); 
  
      board.forEach((val,i)=>{ 
    const cell = document.createElement('div'); 
    cell.className='cell'; 
    // 👇 VFX UPGRADE: Asali dabbon mein CSS effects ka engine daal diya
    cell.innerHTML = `
        <div class="shine"></div>
        <div class="shine-rainbow"></div>
        <span class="cell-text">${val}</span>
    `;
    
    if(val==='O'){ cell.classList.add('cell-o'); cell.style.color='#00ffff'; cell.style.animation='neonBlue 1s infinite alternate'; } 
    else if(val==='X'){ cell.classList.add('cell-x'); cell.style.color='#ff0000'; cell.style.animation='neonRed 1s infinite alternate'; } 
    else cell.style.animation='none';

    if(winningCombo.includes(i)) cell.classList.add('winningCell'); 
    
        // 👇 INFINITE MODE BLINK WARNING 👇
    if (isInfiniteMode) {
        if (movesO.length === 3 && movesO[0] === i) cell.classList.add('blink-warning');
        if (movesX.length === 3 && movesX[0] === i) cell.classList.add('blink-warning');
    }

    // ⭐ BLITZ LOGIC: Penalty Move chamkane ke liye
    if(i === lastForcedIndex) {
      cell.classList.add("forced-move");
      setTimeout(() => { cell.classList.remove("forced-move"); lastForcedIndex = -1; }, 500);
    }

    cell.onclick = (e) => handleCellClick(i, e);
boardDiv.appendChild(cell); 
  }); 
  boardDiv.appendChild(winningLine); 
}

function updateScoreboard(){ scoreboard.innerHTML = isOnline ? '<span style="color:#00ffff">O: ' + scoreO + '</span> &nbsp;|&nbsp; <span style="color:#ff0000">X: ' + scoreX + '</span><br><div style="font-size:16px; color:#ccc; text-shadow:none; margin-top:5px;">You are <b style="color:#fff; font-size:22px;">' + playerRole + '</b></div>' : (vsAI ? 'Player (O): '+scoreO+' | AI (X): '+scoreX : 'Player O: '+scoreO+' | Player X: '+scoreX); }
function checkWinner(){ const winCombos=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; for(const [a,b,c] of winCombos){ if(board[a] && board[a]===board[b] && board[a]===board[c]){ winningCombo=[a,b,c]; return board[a]; } } winningCombo=[]; return null; }
function drawWinningLine(combo){ if(!combo||combo.length!==3) return; const cells=Array.from(boardDiv.querySelectorAll('.cell')); const first=cells[combo[0]], last=cells[combo[2]]; const boardRect=boardDiv.getBoundingClientRect(); const r1=first.getBoundingClientRect(), r2=last.getBoundingClientRect(); const x1=r1.left+r1.width/2-boardRect.left, y1=r1.top+r1.height/2-boardRect.top; const x2=r2.left+r2.width/2-boardRect.left, y2=r2.top+r2.height/2-boardRect.top; const dx=x2-x1, dy=y2-y1; const length=Math.sqrt(dx*dx+dy*dy); const angle=Math.atan2(dy,dx)*(180/Math.PI); const mx=(x1+x2)/2, my=(y1+y2)/2; winningLine.style.width=(length+20)+'px'; winningLine.style.height='10px'; winningLine.style.left=(mx-(length+20)/2)+'px'; winningLine.style.top=(my-5)+'px'; winningLine.style.transform=`rotate(${angle}deg)`; winningLine.style.display='block'; }

function showPopup(winMsg, loseMsg, earnedCoins = 0){ popup.style.display='flex'; let contentHTML = `<div class="win-msg">${winMsg}</div>`; if (loseMsg && loseMsg !== "") { contentHTML += `<div class="lose-msg">${loseMsg}</div>`; } if (earnedCoins > 0) { contentHTML += `<div class="coin-reward-badge"><svg class="gold-coin-svg" width="24" height="24" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="14.5" fill="#ffd700" stroke="#fff3a0" stroke-width="1.5"/><circle cx="16" cy="16" r="11" fill="#f5a600" stroke="#9e5b00" stroke-width="1"/><path d="M16 9.5L17.9 13.7L22.5 14.2L19 17.3L20 21.8L16 19.4L12 21.8L13 17.3L9.5 14.2L14.1 13.7L16 9.5Z" fill="#fff7c2"/></svg><span>+${earnedCoins}</span></div>`; }
 winnerText.innerHTML = contentHTML; const playBtn = document.getElementById('playAgainBtn'); if(playBtn) { playBtn.disabled = true; playBtn.style.opacity = '0.5'; playBtn.innerText = "Wait... ⏳"; setTimeout(() => { playBtn.disabled = false; playBtn.style.opacity = '1'; playBtn.innerText = "Play Again"; }, 2000); } }

function createParticle() { const particle = document.createElement('div'); particle.classList.add('particle'); const size = Math.random() * 4 + 1; const duration = Math.random() * 4 + 3; const left = Math.random() * 100; const top = Math.random() * 100; const delay = Math.random() * -duration; particle.style.width = `${size}px`; particle.style.height = `${size}px`; particle.style.left = `${left}vw`; particle.style.top = `${top}vh`; particle.style.animationDuration = `${duration}s`; particle.style.animationDelay = `${delay}s`; particle.style.opacity = Math.random() * 0.5 + 0.3; particle.addEventListener('animationend', () => { particle.remove(); createParticle(); }); particleContainer.appendChild(particle); }

// 1. Error aane par Pop-up banane wala function (Refresh + Play Offline)
let activeVisualInterval = null;
let activeTimeoutTracker = null;
let loadingSequenceDone = false;
let backendReady = false;
let backendConnectPromise = null;
let authUnsubscribe = null;

async function syncOfflineProgressToCloud() {
    if (!auth || !auth.currentUser) return;
    try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        const snap = await getDoc(userDocRef);
        const cloud = snap.exists() ? snap.data() : {};
        const cloudWins = cloud.matchesWon || 0;
        const cloudLevel = cloud.level || 1;
        const cloudExp = cloud.exp || 0;
        const cloudCoins = cloud.coins || 0;
        const localCoins = getCoins();

        const needsSync =
            localStorage.getItem('offline_sync_pending') === 'true' ||
            totalMatchesWon > cloudWins ||
            playerLevel > cloudLevel ||
            (playerLevel === cloudLevel && currentExp > cloudExp) ||
            localCoins > cloudCoins;

        if (needsSync) {
            const finalLevel = Math.max(playerLevel, cloudLevel);
            const finalWins = Math.max(totalMatchesWon, cloudWins);
            const finalExp = (playerLevel > cloudLevel)
                ? currentExp
                : (playerLevel === cloudLevel ? Math.max(currentExp, cloudExp) : cloudExp);
            const finalCoins = Math.max(localCoins, cloudCoins);

            playerLevel = finalLevel;
            totalMatchesWon = finalWins;
            currentExp = finalExp;
            setCoins(finalCoins);
            calculateNextLevelRequirement();

            localStorage.setItem('tictactoe_player_data', JSON.stringify({
                level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, name: playerName, coins: finalCoins
            }));

            await updateDoc(userDocRef, {
                level: playerLevel,
                exp: currentExp,
                matchesWon: totalMatchesWon,
                playerName: playerName,
                coins: finalCoins
            });
            localStorage.removeItem('offline_sync_pending');
            updateLevelDisplay();
        } else if (cloudCoins > localCoins) {
            setCoins(cloudCoins);
            localStorage.setItem('tictactoe_player_data', JSON.stringify({
                level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, name: playerName, coins: cloudCoins
            }));
        }
    } catch (e) {
        console.log("Offline Sync Error:", e);
    }
}

async function connectBackendServices() {
    if (backendReady) {
        await syncOfflineProgressToCloud();
        return true;
    }
    if (backendConnectPromise) {
        return backendConnectPromise;
    }
    backendConnectPromise = (async () => {
        try {
            await initializePlayerAuth();
            window.sentRequestsCache = window.sentRequestsCache || {};
            window.listenForSentRequests = function() {
                const q = query(collection(db, "friend_requests"), where("fromUID", "==", getMyUID()), where("status", "==", "pending"));
                onSnapshot(q, (snapshot) => {
                    window.sentRequestsCache = {};
                    snapshot.forEach(docSnap => {
                        const req = docSnap.data();
                        window.sentRequestsCache[req.toUID] = true;
                    });
                });
            };
            window.listenForSentRequests();
            backendReady = true;
            return true;
        } finally {
            backendConnectPromise = null;
        }
    })();
    return backendConnectPromise;
}

setupOfflineController({
    onGoOffline: () => {
        // Agar abhi Loading Screen chal rahi thi aur beech mein net band kar diya
        if (!loadingSequenceDone) {
            if (loadingOverlay && loadingOverlay.style.display === 'flex') {
                if (activeVisualInterval) { clearInterval(activeVisualInterval); activeVisualInterval = null; }
                if (activeTimeoutTracker) { clearTimeout(activeTimeoutTracker); activeTimeoutTracker = null; }
                showNetworkErrorPopup(true);
            }
            return;
        }

        // Agar Lobby ya Game mein ho, toh turant Offline Mode active karo
        setOfflineMode(true, false);
    },
    onBackOnline: async () => {
        // Agar Loading Screen / Network Popup par the aur net wapas aa gaya
        if (!loadingSequenceDone) {
            const netPopup = document.getElementById('networkErrorPopup');
            if (netPopup) netPopup.style.display = 'none';
            try {
                const ok = await connectBackendServices();
                if (ok && !loadingSequenceDone && navigator.onLine) {
                    if (activeVisualInterval) clearInterval(activeVisualInterval);
                    if (activeTimeoutTracker) clearTimeout(activeTimeoutTracker);
                    setOfflineMode(false, true);
                    loadingBarFill.style.width = '100%';
                    loadingPercentage.textContent = '100%';
                    finishLoadingSequence(false);
                    window.showToast("🌐 Connected!");
                }
            } catch (e) { console.log(e); }
            return;
        }

        // Agar Lobby/Game mein Offline Mode tha aur net wapas aa gaya
        if (!isOfflineActive()) return;
        window.showToast("⏳ Internet aa gaya! Online sync ho raha hai...");
        try {
            const ok = await connectBackendServices();
            if (ok && navigator.onLine) {
                setOfflineMode(false, true);
                if (typeof updatePingUI === 'function') updatePingUI();
                updateMyPresence(gameDiv.style.display === 'flex' ? 'busy' : 'online');
                if (window.fetchMyRankBackground) window.fetchMyRankBackground();
                window.showToast("🌐 Back Online! Progress synced.");
            }
        } catch (e) {
            console.log("Auto Reconnect Failed:", e);
        }
    }
});

function showNetworkErrorPopup(isNetOff = false) {
    let netPopup = document.getElementById('networkErrorPopup');
    if (!netPopup) {
        netPopup = document.createElement('div');
        netPopup.id = 'networkErrorPopup';
        netPopup.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); z-index:99999; display:flex; justify-content:center; align-items:center; flex-direction:column; backdrop-filter: blur(5px); padding:20px; box-sizing:border-box;";
        netPopup.innerHTML = `
            <div style="background:#111; border:2px solid #ff0055; padding:25px 30px; border-radius:15px; text-align:center; box-shadow:0 0 30px rgba(255,0,85,0.6); max-width:320px; width:100%;">
                <h2 id="netErrTitle" style="color:#ff0055; margin:0 0 10px 0; text-shadow:0 0 10px #ff0055; font-size:22px;">⚠️ Network Error</h2>
                <p id="netErrMsg" style="color:#fff; margin-bottom:22px; font-size:15px;">Connection timeout! Data load nahi ho paya.</p>
                <div style="display:flex; flex-direction:column; gap:12px;">
                    <button onclick="window.location.reload()" style="background:#00ffff; color:#000; border:none; padding:12px 20px; font-weight:900; font-size:15px; cursor:pointer; border-radius:8px; box-shadow:0 0 15px #00ffff; text-transform:uppercase;">🔄 Refresh Game</button>
                    <button id="playOfflineBtn" style="background:rgba(255,0,255,0.18); color:#fff; border:2px solid #ff00ff; padding:11px 20px; font-weight:900; font-size:15px; cursor:pointer; border-radius:8px; box-shadow:0 0 12px rgba(255,0,255,0.45); text-transform:uppercase;">🎮 Play Offline</button>
                </div>
            </div>
        `;
        document.body.appendChild(netPopup);

        document.getElementById('playOfflineBtn').onclick = () => {
            menuClickSound();
            if (activeVisualInterval) clearInterval(activeVisualInterval);
            if (activeTimeoutTracker) clearTimeout(activeTimeoutTracker);
            netPopup.style.display = 'none';
            setOfflineMode(true, true);
            loadingBarFill.style.width = '100%';
            loadingPercentage.textContent = '100%';
            finishLoadingSequence(true);
        };
    }

    document.getElementById('netErrTitle').innerText = isNetOff ? "📡 You Are Offline" : "⚠️ Network Error";
    document.getElementById('netErrMsg').innerText = isNetOff
        ? "Internet band hai! Refresh karo ya Offline modes khelo."
        : "Connection slow hai! Refresh karo ya Offline modes khelo.";
    netPopup.style.display = 'flex';
}

// 2. Smooth AAA-Style Loading Screen
async function startLoadingScreen() { 
    loadingOverlay.style.display = 'flex'; 
    loadingOverlay.style.pointerEvents = 'auto'; 
    requestAnimationFrame(() => { loadingOverlay.style.opacity = '1'; }); 

    let visualProgress = 0;
    let isDataLoaded = false;
    loadingSequenceDone = false;

    activeVisualInterval = setInterval(() => {
        if (loadingSequenceDone || isOfflineActive()) {
            clearInterval(activeVisualInterval);
            return;
        }
        if (visualProgress < 99) {
            let increment = Math.random() * 4 + 0.5;
            visualProgress += increment;
            if (visualProgress > 99) visualProgress = 99;
            loadingBarFill.style.width = `${visualProgress}%`;
            loadingPercentage.textContent = `${Math.floor(visualProgress)}%`;
        } else if (isDataLoaded) {
            visualProgress = 100;
            loadingBarFill.style.width = `100%`;
            loadingPercentage.textContent = `100%`;
            clearInterval(activeVisualInterval);
            finishLoadingSequence(false);
        }
    }, 120);

    const waitTime = navigator.onLine ? 20000 : 2500;
    activeTimeoutTracker = setTimeout(() => {
        if (!isDataLoaded && !isOfflineActive() && !loadingSequenceDone) {
            showNetworkErrorPopup(!navigator.onLine);
        }
    }, waitTime);

    if (!navigator.onLine) return;

    try {
        const ok = await connectBackendServices();
        if (!ok || isOfflineActive() || loadingSequenceDone) return;

        isDataLoaded = true;
        clearTimeout(activeTimeoutTracker);

        const netPopup = document.getElementById('networkErrorPopup');
        if (netPopup && netPopup.style.display === 'flex') {
            netPopup.style.display = 'none';
            visualProgress = 100;
            loadingBarFill.style.width = `100%`;
            loadingPercentage.textContent = `100%`;
            clearInterval(activeVisualInterval);
            finishLoadingSequence(false);
            window.showToast("✅ Connected!");
            return;
        }

        if (visualProgress >= 99) {
            visualProgress = 100;
            loadingBarFill.style.width = `100%`;
            loadingPercentage.textContent = `100%`;
            clearInterval(activeVisualInterval);
            finishLoadingSequence(false);
        }
    } catch (error) {
        console.log("Loading Failed bhai:", error);
        clearTimeout(activeTimeoutTracker);
        if (!isOfflineActive() && !loadingSequenceDone) {
            showNetworkErrorPopup(!navigator.onLine);
        }
    }
}

// 3. Game start hone ka aakhri animation
function finishLoadingSequence(enteredOffline = false) {
    if (loadingSequenceDone) return;
    loadingSequenceDone = true;

    const netPopup = document.getElementById('networkErrorPopup');
    if (netPopup) netPopup.style.display = 'none';

    setTimeout(() => { 
        loadingOverlay.style.opacity = '0'; 
        setTimeout(() => { 
            loadingOverlay.style.display = 'none'; 
            lobby.style.display = 'flex'; 
            updateLevelSystemInLobby(); 
            window._keepingUiSkin = true;
            setTheme('default'); 
            window._keepingUiSkin = false;
            initSavedUiSkin();

            if (enteredOffline || !navigator.onLine || isOfflineActive()) {
                setOfflineMode(true, true);
                if (typeof updatePingUI === 'function') updatePingUI();
                window.pendingShortcutMode = null;
                window.showToast("🎮 Offline Mode Active!");
                return;
            }

            if (typeof updatePingUI === 'function') updatePingUI(); 

            if (window.pendingShortcutMode === 'levelup') {
                document.getElementById("levelUpMode").click();
                window.showToast("🚀 AI Level-Up Mode Started!");
                window.pendingShortcutMode = null;
            } 
            else if (window.pendingShortcutMode === 'leaderboard') {
                document.getElementById("leaderboardBtn").click();
                window.showToast("🏆 Opening Global Leaderboard!");
                window.pendingShortcutMode = null;
            }

        }, 1000); 
    }, 500); 
}

function showSplash() { splashOverlay.style.display = 'flex'; splashLogo.style.transform = 'scale(0.9)'; for (let i = 0; i < PARTICLE_COUNT; i++) { createParticle(); } requestAnimationFrame(() => { splashLogo.style.transform = 'scale(1)'; }); setTimeout(() => { splashOverlay.style.opacity = '0'; splashLogo.style.transform = 'scale(1.2)'; setTimeout(() => { splashOverlay.style.display = 'none'; particleContainer.innerHTML = ''; lightStreak.style.opacity = 0; startLoadingScreen(); }, 1000); }, SPLASH_DURATION); }

function initializePlayerAuth() {
    return new Promise((resolve, reject) => {
        if (authUnsubscribe) {
            authUnsubscribe();
            authUnsubscribe = null;
        }
        let resolvedOnce = false;
        authUnsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                if (resolvedOnce) return;
                resolvedOnce = true;
                try {
                    const userDocRef = doc(db, "users", user.uid);
                    const userDoc = await getDoc(userDocRef);

                    if (userDoc.exists()) {
                        const cloud = userDoc.data();
                        setMyUID(cloud.gameUID);

                        const cloudWins = cloud.matchesWon || 0;
                        const cloudLevel = cloud.level || 1;
                        const cloudExp = cloud.exp || 0;
                        const cloudCoins = cloud.coins || 0;
                        const localCoins = getCoins();
                        const needsSync =
                            localStorage.getItem('offline_sync_pending') === 'true' ||
                            totalMatchesWon > cloudWins ||
                            playerLevel > cloudLevel ||
                            (playerLevel === cloudLevel && currentExp > cloudExp) ||
                            localCoins > cloudCoins;

                        const updates = {};
                        if (getMyCountry() && getMyCountry() !== "EARTH") {
                            updates.country = getMyCountry();
                        }
                        if (needsSync) {
                            playerLevel = Math.max(playerLevel, cloudLevel);
                            totalMatchesWon = Math.max(totalMatchesWon, cloudWins);
                            currentExp = (playerLevel > cloudLevel)
                                ? currentExp
                                : (playerLevel === cloudLevel ? Math.max(currentExp, cloudExp) : cloudExp);
                            const finalCoins = Math.max(localCoins, cloudCoins);
                            setCoins(finalCoins);
                            calculateNextLevelRequirement();

                            updates.level = playerLevel;
                            updates.matchesWon = totalMatchesWon;
                            updates.exp = currentExp;
                            updates.playerName = playerName;
                            updates.coins = finalCoins;

                            localStorage.setItem('tictactoe_player_data', JSON.stringify({
                                level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, name: playerName, coins: finalCoins
                            }));
                            localStorage.removeItem('offline_sync_pending');
                            updateLevelDisplay();
                        } else if (cloudCoins > localCoins) {
                            setCoins(cloudCoins);
                            localStorage.setItem('tictactoe_player_data', JSON.stringify({
                                level: playerLevel, exp: currentExp, matchesWon: totalMatchesWon, name: playerName, coins: cloudCoins
                            }));
                        }
                        if (Object.keys(updates).length > 0) {
                            await updateDoc(userDocRef, updates).catch(e => console.log(e));
                }
                    
                } else {
                        let newGameUID = "";
                        for (let attempt = 0; attempt < 15; attempt++) {
                            const candidateUID = Math.floor(10000 + Math.random() * 90000).toString();
                            const uidCheckSnap = await getDocs(
                                query(collection(db, "users"), where("gameUID", "==", candidateUID), limit(1))
                            );
                            if (!uidCheckSnap.empty) continue;

                            try {
                                await set(ref(rtdb, '/owners/' + candidateUID), user.uid);
                                newGameUID = candidateUID;
                                break;
                            } catch (e) {
                                const errText = String((e && (e.code || e.message)) || "").toUpperCase();
                                if (errText.includes("PERMISSION_DENIED")) {
                                    continue;
                                }
                                throw e;
                            }
                        }
                        if (!newGameUID) {
                            throw new Error("UID_GENERATION_FAILED");
                        }

                await setDoc(userDocRef, {
                gameUID: newGameUID,
                 playerName: playerName,
                level: playerLevel,
                 matchesWon: totalMatchesWon,
                exp: currentExp,
                coins: getCoins(),
                country: getMyCountry() || "EARTH",
                 createdAt: serverTimestamp()
                });
                setMyUID(newGameUID);
                 localStorage.removeItem('offline_sync_pending');
                }

                await set(ref(rtdb, '/owners/' + getMyUID()), user.uid).catch(() => {});

                const myStatusRef = ref(rtdb, '/status/' + getMyUID());
                onValue(ref(rtdb, '.info/connected'), (snap) => {
                    if (snap.val() === true) {
            onDisconnect(myStatusRef).remove().then(() => {
            updateMyPresence(gameDiv.style.display === 'flex' ? 'busy' : 'online');
            });

                }
                });
                listenForInvites(); 
                
                // 🔥 NAYA: Loading Screen ke time hi background mein data fetch aur sync chalu kar do!
                window.loadMyFriends();
                window.loadFriendRequests();
                // 🔥 NAYA: Global RAM Cache Ban gaya
                window.globalPlayersCache = window.globalPlayersCache || {};
                
                window.fetchMyRankBackground = async function() {
                    window.cachedMyRank = "-";
                    if (totalMatchesWon < 10) return;
                    try {
                        const q = query(collection(db, "users"), where("matchesWon", ">", totalMatchesWon));
                        const snap = await getDocs(q);
                        window.cachedMyRank = snap.size + 1;
                    } catch(e) {}
                };
                window.fetchMyRankBackground();

                // 🔥 NAYA: Leaderboard ka saara data Loading Screen mein hi utha lo
                window.cachedLeaderboardHTML = "<p style='color:#00ffff; margin-top:50px;'>Loading Global Data...</p>";
                window.cachedMyRankHTML = "";
                window.loadLeaderboardBackground = function() {
                    const q = query(collection(db, "users"), where("matchesWon", ">=", 10), orderBy("matchesWon", "desc"), limit(50));
                    onSnapshot(q, (querySnapshot) => {
                        let html = ""; let rank = 1; let myActualRank = "-";
                        const trophySvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 3px #ffd700); margin-bottom:-2px;"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>`;
                        const rank1Svg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="#ffd700" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 8px #ffd700);"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
                        const rank2Svg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="#c0c0c0" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 6px #c0c0c0);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
                        const rank3Svg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="#cd7f32" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 6px #cd7f32);"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`;

                        querySnapshot.forEach((docSnap) => {
                const data = docSnap.data();
                let isMe = (data.gameUID === getMyUID());
                if (isMe) myActualRank = rank;

                 // 🚀 JAISE HI BANDA DIKHE, USKA SARA DATA RAM MEIN SAVE KAR LO!
                            data.cachedRank = rank; // 🔥 NAYA: Rank bhi data ke sath RAM me save kar li!
                 window.globalPlayersCache[data.gameUID] = data;

                 let rankIcon = `<span style="font-size: 16px; font-weight: 900; color: #aaa; width: 24px; text-align: center; display: inline-block;">${rank}</span>`;
                if (rank === 1) rankIcon = rank1Svg; if (rank === 2) rankIcon = rank2Svg; if (rank === 3) rankIcon = rank3Svg;

                let bgColor = isMe ? "rgba(0, 255, 255, 0.15)" : "rgba(0,0,0,0.4)"; let borderColor = isMe ? "#00ffff" : "#444"; let glow = isMe ? "box-shadow: 0 0 10px rgba(0,255,255,0.3), inset 0 0 5px rgba(0,255,255,0.2);" : "";
                            let pCountry = data.country || "EARTH"; let pName = data.playerName || "GUEST"; let pLevel = data.level || 1; let pWins = data.matchesWon || 0;
                            html += `<div onclick="handleLeaderboardClick('${data.gameUID}')" style="background: ${bgColor}; border: 1px solid ${borderColor}; ${glow} border-radius: 8px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; transition: 0.2s;">
                                <div style="display: flex; align-items: center; gap: 10px; flex: 1;">${rankIcon}<div style="text-align: left; line-height: 1.2;"><div style="font-weight: 900; font-size: 14px; color: ${isMe ? '#00ffff' : '#fff'}; letter-spacing: 0.5px;">${pName}</div><div style="font-size: 10px; color: #888; font-weight: bold; letter-spacing: 1px;">[${pCountry}] • LV. ${pLevel}</div></div></div>
                                <div style="font-weight: 900; font-size: 15px; color: #ffd700; display: flex; align-items: center; gap: 4px;">${pWins} ${trophySvg}</div>
                            </div>`;
                            rank++;
                        });
                        window.cachedLeaderboardHTML = html;
                        window.cachedMyRankHTML = `<div style="display: flex; align-items: center; gap: 10px;"><span style="font-size: 16px; font-weight: 900; color: #00ffff; width: 24px; text-align: center;">${myActualRank}</span><div style="text-align: left; line-height: 1.2;"><div style="font-weight: 900; font-size: 14px; color: #00ffff;">${playerName}</div><div style="font-size: 10px; color: #aaa; font-weight: bold;">[${getMyCountry()}] • LV. ${playerLevel}</div></div></div><div style="font-weight: 900; font-size: 15px; color: #ffd700; display: flex; align-items: center; gap: 4px;">${totalMatchesWon} ${trophySvg}</div>`;
                        
                        // Modal khula ho toh Live Update kar do
                        if(document.getElementById('leaderboardModal').style.display === 'flex') {
                            document.getElementById('leaderboardList').innerHTML = window.cachedLeaderboardHTML;
                            document.getElementById('myLeaderboardRank').innerHTML = window.cachedMyRankHTML;
                        }
                    });
                };
                window.loadLeaderboardBackground();
                
                 resolve(); // 👈 Yahan Loading Screen ko signal milega ki Auth pura ho gaya
                }
                catch (err) {
                    resolvedOnce = false;
                    reject(err);
                }
                } else {
                    signInAnonymously(auth).catch((error) => {
                        console.log("Auth Error:", error);
                        reject(error);
                    });
                }
            });
        });
    }

window.addEventListener('load', () => { loadGameData(); showSplash(); });
document.addEventListener('touchstart', resumeAudio, {passive:true}); document.addEventListener('click', resumeAudio, {passive:true});

let deferredPrompt;
const downloadAppBtn = document.getElementById('downloadAppBtn');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      console.log('Service Worker Registered!', reg);
    }).catch(err => console.log('SW Fail', err));
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    downloadAppBtn.style.display = 'inline-block'; 
});

downloadAppBtn.addEventListener('click', async () => {
    menuClickSound();
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('VIP PWA Installed!');
            downloadAppBtn.style.display = 'none';
        }
        deferredPrompt = null;
    }
});

window.addEventListener('beforeunload', () => {
    if (isOnline && roomCode !== "") {
        updateDoc(doc(db, "rooms", roomCode), { status: "disconnected" });
    }
    updateMyPresence("offline");
});

// ⭐ CHAT SYSTEM WITH COOLDOWN & ENTER KEY ⭐
window.lastMsgTime = 0; 
let lastChatSentTime = 0; 
const CHAT_COOLDOWN = 2000; 

window.showChatBubble = function(text, senderRole) {
    if(senderRole !== playerRole) tapSound(); 
    const area = document.getElementById('chatDisplayArea');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    if (senderRole !== playerRole) { bubble.classList.add('enemy'); }
    bubble.innerText = (senderRole === playerRole ? "YOU: " : "FRIEND: ") + text;
    area.appendChild(bubble);
    setTimeout(() => { bubble.remove(); }, 3000);
};

window.sendChat = async function(msgText) {
    if (!isOnline || roomCode === "") return;
    const now = Date.now();
    if (now - lastChatSentTime < CHAT_COOLDOWN) { showToast("Thoda aaram se bhai! ⏳"); return; }
    
    let msg = "";
    if (typeof msgText === 'string') { msg = msgText; } 
    else { msg = document.getElementById('chatInput').value.trim(); }
    if (msg === "") return;

    lastChatSentTime = now; 
    document.getElementById('chatInput').value = ""; 
    menuClickSound(); 

    const sendBtn = document.getElementById('sendChatBtn');
    if(sendBtn) {
        sendBtn.disabled = true; sendBtn.innerText = "⏳"; sendBtn.style.opacity = "0.5";
        setTimeout(() => { sendBtn.disabled = false; sendBtn.innerText = "Send"; sendBtn.style.opacity = "1"; }, CHAT_COOLDOWN);
    }

    try { await updateDoc(doc(db, "rooms", roomCode), { lastMessage: { text: msg, sender: playerRole, time: Date.now() } }); } catch(e) { console.log("Chat Error:", e); }
};

const chatInputBox = document.getElementById('chatInput');
if(chatInputBox) { chatInputBox.addEventListener("keypress", function(event) { if (event.key === "Enter") { event.preventDefault(); window.sendChat(); } }); }
document.getElementById('sendChatBtn').onclick = () => window.sendChat();

// ⭐ PING SYSTEM LOGIC (SMART WI-FI/MOBILE SVG ICONS) ⭐
function updatePingUI() {
    const pingBox = document.getElementById('pingDisplay');
    const pingText = document.getElementById('pingText');
    const pingIcon = document.getElementById('pingIcon');
    const lobbyDiv = document.getElementById('lobby');
    const gameDiv = document.getElementById('game');

    // 🎨 PRO SVG ICONS
    const wifiSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 2px currentColor);"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`;
    const cellularSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 2px currentColor);"><path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/></svg>`;
    const warningSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 2px currentColor);"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;

    const fxPage = document.getElementById('clickEffectPage');
    if (fxPage && fxPage.style.display !== 'none') { pingBox.style.display = 'none'; return; }
    if (lobbyDiv.style.display === 'none' && gameDiv.style.display === 'none') { pingBox.style.display = 'none'; return; }
    if (!navigator.onLine || isOfflineActive()) {
        pingBox.style.display = 'none';
        return;
    }
    if (gameDiv.style.display === 'flex' && !isOnline) { pingBox.style.display = 'none'; return; }
    else { pingBox.style.display = 'flex'; }

    let currentIcon = cellularSvg; 
    if (navigator.connection && navigator.connection.type === 'wifi') { currentIcon = wifiSvg; }

    let basePing = 40; 
    if (navigator.connection && navigator.connection.rtt) { basePing = navigator.connection.rtt; }
    let ping = basePing + Math.floor(Math.random() * 8) - 4;
    if (ping < 15) ping = 25; 
    
    if(ping >= 999) { pingText.innerText = "999+ ms"; } 
    else { pingText.innerText = ping + " ms"; }
    
    pingIcon.innerHTML = currentIcon; 

    // 🟢🟡🔴 PING COLORS (Transparent Glass Pill)
    pingBox.style.background = "rgba(10, 10, 15, 0.4)"; 
    pingBox.style.backdropFilter = "blur(6px)"; 
    pingBox.style.borderRadius = "20px"; 
    pingBox.style.padding = "4px 12px"; 
    pingBox.style.boxShadow = "0 4px 10px rgba(0,0,0,0.3)"; 

    if (ping < 250) { 
        pingBox.style.border = "1px solid rgba(0, 255, 77, 0.4)"; 
        pingBox.style.color = "#00ff4d";
        pingBox.style.textShadow = "0 0 5px #00ff4d";
    } else if (ping < 600) { 
        pingBox.style.border = "1px solid rgba(255, 204, 0, 0.4)";
        pingBox.style.color = "#ffcc00";
        pingBox.style.textShadow = "0 0 5px #ffcc00";
    } else { 
        pingBox.style.border = "1px solid rgba(255, 0, 85, 0.4)";
        pingBox.style.color = "#ff0055";
        pingBox.style.textShadow = "0 0 5px #ff0055";
    }
}

// 🔥 MAGIC YAHAN HAI: Pehli baar turant call karo, fir interval set karo!
updatePingUI(); 
setInterval(updatePingUI, 1500);

// ⭐ SMART BATTERY MANAGEMENT SYSTEM (DYNAMIC BAR + SOUNDS) ⭐
let hasNotified15 = false;
let hasNotified5 = false;
let hasNotified95 = false;

if ('getBattery' in navigator) {
    navigator.getBattery().then(battery => {
        function updateBatteryUI() {
            const level = Math.floor(battery.level * 100);
            const isCharging = battery.charging;

            const batteryText = document.getElementById('batteryText');
            const chargingIcon = document.getElementById('chargingIcon');
            const batteryBox = document.getElementById('lobbyBatteryDisplay');
            const batteryFill = document.getElementById('batteryFill'); // SVG ka andar wala danda

            if (batteryText) batteryText.innerText = level + "%";
            if (chargingIcon) chargingIcon.style.display = isCharging ? "inline" : "none";

            // 🔥 MASTER MAGIC: Battery ke dande ko real-time fill/empty karna (Max width 12 hoti hai)
            if (batteryFill) {
                const fillWidth = (level / 100) * 12;
                batteryFill.setAttribute('width', fillWidth);
            }

                        // Level ke hisaab se border aur battery dono ka rang badalna (Minimal Pill Design)
            if (batteryBox) {
                if (level <= 15) {
                    batteryBox.style.border = "1px solid rgba(255, 0, 85, 0.4)"; // Red Alert
                    batteryBox.style.color = "#ff0055";
                    batteryBox.style.textShadow = "0 0 5px #ff0055";
                } else if (level <= 30) {
                    batteryBox.style.border = "1px solid rgba(255, 204, 0, 0.4)"; // Yellow Warning
                    batteryBox.style.color = "#ffcc00";
                    batteryBox.style.textShadow = "0 0 5px #ffcc00";
                } else {
                    batteryBox.style.border = "1px solid rgba(0, 255, 255, 0.4)"; // Cyan Normal
                    batteryBox.style.color = "#fff";
                    batteryBox.style.textShadow = "none";
                }
            }

            // 🛑 PROFESSIONAL NOTIFICATION THRESHOLDS LOGIC
            if (level <= 5) {
                if (!hasNotified5) {
                    beep(350, 0.12); setTimeout(() => beep(300, 0.15), 180);
                    window.showToast("⚠️ Critical Battery Status: Please connect a power source immediately.");
                    hasNotified5 = true;
                }
                hasNotified15 = true; 
                hasNotified95 = false;
            } 
            else if (level <= 15) {
                if (!hasNotified15) {
                    beep(420, 0.15); 
                    window.showToast("🪫 Low Battery Alert: Consider connecting a charger soon.");
                    hasNotified15 = true;
                }
                hasNotified5 = false;
                hasNotified95 = false;
            } 
            else if (level >= 95) {
                if (!hasNotified95 && isCharging) {
                    beep(600, 0.1); setTimeout(() => beep(800, 0.12), 120);
                    window.showToast("🔋 Battery Sufficiently Charged: You may disconnect the charger.");
                    hasNotified95 = true;
                }
                hasNotified15 = false;
                hasNotified5 = false;
            } 
            else {
                hasNotified15 = false;
                hasNotified5 = false;
                hasNotified95 = false;
            }
        }

        updateBatteryUI();
        battery.addEventListener('levelchange', updateBatteryUI);
        battery.addEventListener('chargingchange', updateBatteryUI);
    });
}

// ⭐ PWA SHORTCUTS SMART RADAR ⭐
window.pendingShortcutMode = null; 
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    
    // Agar shortcut se aaya hai, toh bas yaad rakh lo. Click baad mein karenge!
    if (mode) {
        window.pendingShortcutMode = mode;
        // URL se mode hata do taaki refresh karne par wapas loop na bane
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});
