import { winOSound, winXSound, playUltimateSound } from "./audio.js";

let hooks = {};
export function setupModes(gameHooks) {
  hooks = gameHooks;
}

// ⭐ ULTIMATE MODE STATE ⭐
let ultimateStartingTurn = 'O';
let ultimateActiveBoardIndex = -1;
let largeBoardState = [];
let smallBoardsState = [];

// ⭐ BLITZ MODE STATE ⭐
let blitzTimeLeft = 3000;
let blitzInterval = null;
const BLITZ_MAX = 3000;

export function resetUltimateGame(flipTurn = true) {
  if (flipTurn) {
    ultimateStartingTurn = (ultimateStartingTurn === 'O') ? 'X' : 'O';
  } else {
    ultimateStartingTurn = 'X';
  }
  initUltimateGame(true);
}

export function initUltimateGame(isReset = false) {
  if (!isReset) ultimateStartingTurn = 'O';
  hooks.setCurrentPlayer(ultimateStartingTurn);
  ultimateActiveBoardIndex = -1;
  largeBoardState = Array(9).fill('');
  smallBoardsState = Array(9).fill(null).map(() => Array(9).fill(''));

  const ultLine = document.getElementById('ultimate-winning-line');
  if (ultLine) ultLine.style.display = 'none';

  renderUltimateBoard();
}

function renderUltimateBoard() {
  const mainBoard = document.getElementById('ultimateBoard');
  mainBoard.innerHTML = '<div class="winning-line" id="ultimate-winning-line" style="display:none;"></div>';
  const currentTheme = hooks.getCurrentTheme();

  for (let l = 0; l < 9; l++) {
    const largeCell = document.createElement('div');
    largeCell.className = `large-cell ${largeBoardState[l] === '' && (ultimateActiveBoardIndex === -1 || ultimateActiveBoardIndex === l) ? 'active-target' : ''}`;
    if (largeBoardState[l] === 'O') largeCell.classList.add('won-o');
    else if (largeBoardState[l] === 'X') largeCell.classList.add('won-x');
    else if (largeBoardState[l] === 'draw') largeCell.classList.add('won-draw');
    largeCell.id = `large-${l}`;

    const smallBoard = document.createElement('div');
    smallBoard.className = 'small-board';

    for (let s = 0; s < 9; s++) {
      const smallCell = document.createElement('div');
      smallCell.className = 'small-cell';
      if (smallBoardsState[l][s] !== '') {
        smallCell.textContent = smallBoardsState[l][s];
        smallCell.classList.add(smallBoardsState[l][s] === 'O' ? 'player-o' : 'player-x');

        if (currentTheme !== 'custom') {
          smallCell.style.color = smallBoardsState[l][s] === 'O' ? '#00ffff' : '#ff00ff';
          smallCell.style.textShadow = smallBoardsState[l][s] === 'O' ? '0 0 5px #00ffff' : '0 0 5px #ff00ff';
        }
      }
      smallCell.onclick = () => handleUltimateMove(l, s);
      smallBoard.appendChild(smallCell);
    }
    largeCell.appendChild(smallBoard);
    mainBoard.appendChild(largeCell);
  }
}

function handleUltimateMove(largeIdx, smallIdx) {
  const player = hooks.getCurrentPlayer();
  if (checkSectionWinner(largeBoardState, 'O') || checkSectionWinner(largeBoardState, 'X')) return;
  if (ultimateActiveBoardIndex !== -1 && largeIdx !== ultimateActiveBoardIndex) return;
  if (largeBoardState[largeIdx] !== '') return;
  if (smallBoardsState[largeIdx][smallIdx] !== '') return;

  playUltimateSound(player);
  smallBoardsState[largeIdx][smallIdx] = player;

  if (checkSectionWinner(smallBoardsState[largeIdx], player)) {
    largeBoardState[largeIdx] = player;
    if (player === 'O') winOSound(); else winXSound();

    const winCombo = getUltimateWinningCombo(largeBoardState, player);
    if (winCombo) {
      renderUltimateBoard();
      drawUltimateWinningLine(winCombo, player);
      setTimeout(() => {
        hooks.handleWin(player);
      }, 600);
      return;
    }
  } else if (smallBoardsState[largeIdx].every(cell => cell !== '')) {
    largeBoardState[largeIdx] = 'draw';
  }

  if (largeBoardState.every(cell => cell !== '') && !checkSectionWinner(largeBoardState, 'O') && !checkSectionWinner(largeBoardState, 'X')) {
    renderUltimateBoard();
    hooks.handleDraw();
    return;
  }

  if (largeBoardState[smallIdx] !== '') {
    ultimateActiveBoardIndex = -1;
  } else {
    ultimateActiveBoardIndex = smallIdx;
  }

  hooks.setCurrentPlayer(player === 'O' ? 'X' : 'O');
  renderUltimateBoard();
  hooks.updateScoreboard();
}

function checkSectionWinner(boardArr, player) {
  const winCombos = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  return winCombos.some(([a, b, c]) => boardArr[a] === player && boardArr[b] === player && boardArr[c] === player);
}

function getUltimateWinningCombo(boardArr, player) {
  const winCombos = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (let combo of winCombos) {
    if (boardArr[combo[0]] === player && boardArr[combo[1]] === player && boardArr[combo[2]] === player) return combo;
  }
  return null;
}

function drawUltimateWinningLine(combo, player) {
  if (!combo || combo.length !== 3) return;
  const ultBoard = document.getElementById('ultimateBoard');
  let line = document.getElementById('ultimate-winning-line');

  const cells = Array.from(ultBoard.querySelectorAll('.large-cell'));
  const first = cells[combo[0]], last = cells[combo[2]];
  const boardRect = ultBoard.getBoundingClientRect();
  const r1 = first.getBoundingClientRect(), r2 = last.getBoundingClientRect();

  const x1 = r1.left + r1.width / 2 - boardRect.left, y1 = r1.top + r1.height / 2 - boardRect.top;
  const x2 = r2.left + r2.width / 2 - boardRect.left, y2 = r2.top + r2.height / 2 - boardRect.top;
  const dx = x2 - x1, dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;

  line.style.width = (length + 40) + 'px';
  line.style.height = '12px';
  line.style.left = (mx - (length + 40) / 2) + 'px';
  line.style.top = (my - 6) + 'px';
  line.style.transform = `rotate(${angle}deg)`;
  line.style.display = 'block';
  line.style.zIndex = '25';
  line.style.boxShadow = player === 'O' ? '0 0 20px #00ffff, 0 0 40px #00ffff' : '0 0 20px #ff00ff, 0 0 40px #ff00ff';
  line.style.background = player === 'O' ? '#00ffff' : '#ff00ff';
}

// ⭐ THE CORE BLITZ TIMER ENGINE ⭐
export function startBlitzTimer() {
  stopBlitzTimer();
  blitzTimeLeft = BLITZ_MAX;
  document.body.classList.remove("panic-mode");
  updateBlitzUI();
  const popup = document.getElementById('popup');

  blitzInterval = setInterval(() => {
    if ((popup && popup.style.display === 'flex') || hooks.checkWinner() || !hooks.isBlitzActive()) {
      stopBlitzTimer();
      return;
    }
    blitzTimeLeft -= 50;
    updateBlitzUI();
    if (blitzTimeLeft <= 0) {
      stopBlitzTimer();
      forceBlitzMove();
    }
  }, 50);
}

export function stopBlitzTimer() {
  clearInterval(blitzInterval);
  document.body.classList.remove("panic-mode");
}

function updateBlitzUI() {
  const bar = document.getElementById("blitzTimerBar");
  const txt = document.getElementById("blitzTimeText");
  if (!bar || !txt) return;
  let pct = (blitzTimeLeft / BLITZ_MAX) * 100;
  bar.style.width = pct + "%";
  txt.innerText = (blitzTimeLeft / 1000).toFixed(1) + "s";

  if (blitzTimeLeft > 1500) {
    bar.style.background = "#00ff4d"; bar.style.boxShadow = "0 0 10px #00ff4d"; txt.style.color = "#00ff4d";
    document.body.classList.remove("panic-mode");
  } else if (blitzTimeLeft > 500) {
    bar.style.background = "#ffcc00"; bar.style.boxShadow = "0 0 10px #ffcc00"; txt.style.color = "#ffcc00";
  } else {
    bar.style.background = "#ff0055"; bar.style.boxShadow = "0 0 15px #ff0055"; txt.style.color = "#ff0055";
    document.body.classList.add("panic-mode");
  }
}

function forceBlitzMove() {
  const popup = document.getElementById('popup');
  if (!hooks.isBlitzActive() || (popup && popup.style.display === 'flex')) return;
  const currentBoard = hooks.getBoard();
  let emptySpots = currentBoard.map((v, i) => v === "" ? i : null).filter(x => x !== null);
  if (emptySpots.length > 0) {
    let randomIdx = emptySpots[Math.floor(Math.random() * emptySpots.length)];
    window.showToast("⏳ TOO SLOW! Random Move!");
    hooks.setLastForcedIndex(randomIdx);
    hooks.makeMove(randomIdx);
  }
}

window.startBlitzTimer = startBlitzTimer;
window.stopBlitzTimer = stopBlitzTimer;
