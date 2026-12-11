const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function checkWinnerForMinimax(currentBoard) {
  for (const [a, b, c] of WIN_COMBOS) {
    if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
      return currentBoard[a];
    }
  }
  return null;
}

function countWinningThreats(b, sym) {
  let threats = 0;
  for (const [a, c, d] of WIN_COMBOS) {
    const cells = [b[a], b[c], b[d]];
    if (cells.filter(v => v === sym).length === 2 && cells.includes("")) {
      threats++;
    }
  }
  return threats;
}

function minimax(newBoard, player, depth = 0) {
  const human = 'O';
  const ai = 'X';
  const emptySpots = newBoard.map((v, i) => v === "" ? i : null).filter(x => x !== null);
  const winner = checkWinnerForMinimax(newBoard);

  if (winner === ai) return { score: 10 - depth };
  if (winner === human) return { score: depth - 10 };
  if (emptySpots.length === 0) return { score: 0 };

  const moves = [];
  for (let i of emptySpots) {
    const move = { index: i };
    newBoard[i] = player;
    const result = minimax(newBoard, player === ai ? human : ai, depth + 1);
    move.score = result.score;
    newBoard[i] = "";
    moves.push(move);
  }

  let bestScore = (player === ai) ? -Infinity : Infinity;
  let bestMoves = [];

  for (let i = 0; i < moves.length; i++) {
    if (player === ai) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMoves = [moves[i]];
      } else if (moves[i].score === bestScore) {
        bestMoves.push(moves[i]);
      }
    } else {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMoves = [moves[i]];
      } else if (moves[i].score === bestScore) {
        bestMoves.push(moves[i]);
      }
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function getBestAIMove(board, aiLevel) {
  const tempBoard = [...board];
  const empty = tempBoard.map((v, i) => v === "" ? i : null).filter(x => x !== null);
  if (empty.length === 0) return undefined;

  let move;

  // 1. ULTRA HARD + (0ms Random Opening + Fast-Win Minimax)
  if (aiLevel === 'ultrahard') {
    if (empty.length === 9) {
      const openings = [0, 2, 4, 6, 8];
      return openings[Math.floor(Math.random() * openings.length)];
    }
    if (empty.length === 1) return empty[0];

    const bestMove = minimax(tempBoard, 'X', 0);
    move = bestMove.index;
  }
  // 2. EASY (Pure Random)
  else if (aiLevel === 'easy') {
    move = empty[Math.floor(Math.random() * empty.length)];
  }
  // 3. MEDIUM (100% Win -> 100% Block -> Random)
  else if (aiLevel === 'medium') {
    for (let i of empty) {
      tempBoard[i] = 'X';
      if (checkWinnerForMinimax(tempBoard) === 'X') {
        move = i;
        tempBoard[i] = '';
        break;
      }
      tempBoard[i] = '';
    }

    if (move === undefined) {
      for (let i of empty) {
        tempBoard[i] = 'O';
        if (checkWinnerForMinimax(tempBoard) === 'O') {
          move = i;
          tempBoard[i] = '';
          break;
        }
        tempBoard[i] = '';
      }
    }

    if (move === undefined) {
      move = empty[Math.floor(Math.random() * empty.length)];
    }
  }
  // 4. HARD (Win -> Block -> Fork Trap -> Attacking Threat -> Varied Strong Spots)
  else {
    // 1. Immediate win
    for (let i of empty) {
      tempBoard[i] = 'X';
      if (checkWinnerForMinimax(tempBoard) === 'X') {
        move = i;
        tempBoard[i] = '';
        break;
      }
      tempBoard[i] = '';
    }

    // 2. Immediate block
    if (move === undefined) {
      for (let i of empty) {
        tempBoard[i] = 'O';
        if (checkWinnerForMinimax(tempBoard) === 'O') {
          move = i;
          tempBoard[i] = '';
          break;
        }
        tempBoard[i] = '';
      }
    }

    // 3. Double-trap (Fork) banane ka mauka dekho
    if (move === undefined) {
      const forkMoves = [];
      for (let i of empty) {
        tempBoard[i] = 'X';
        if (countWinningThreats(tempBoard, 'X') >= 2) forkMoves.push(i);
        tempBoard[i] = '';
      }
      if (forkMoves.length > 0) {
        move = forkMoves[Math.floor(Math.random() * forkMoves.length)];
      }
    }

    // 4. Attacking chaal (2-in-a-row threat banakar pressure daalna)
    if (move === undefined && Math.random() < 0.75) {
      const attackMoves = [];
      for (let i of empty) {
        tempBoard[i] = 'X';
        if (countWinningThreats(tempBoard, 'X') >= 1) attackMoves.push(i);
        tempBoard[i] = '';
      }
      if (attackMoves.length > 0) {
        move = attackMoves[Math.floor(Math.random() * attackMoves.length)];
      }
    }

    // 5. Varied corners/center (fixed center 4 nahi) ya random
    if (move === undefined) {
      const strongSpots = [0, 2, 4, 6, 8].filter(i => tempBoard[i] === '');
      if (strongSpots.length > 0 && Math.random() < 0.7) {
        move = strongSpots[Math.floor(Math.random() * strongSpots.length)];
      } else {
        move = empty[Math.floor(Math.random() * empty.length)];
      }
    }
  }

  return move !== undefined ? move : empty[0];
}
