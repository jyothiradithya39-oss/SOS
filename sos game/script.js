(() => {
  const boardEl = document.getElementById('board');
  const sizeSelect = document.getElementById('size');
  const newGameBtn = document.getElementById('newGame');
  const resetScoresBtn = document.getElementById('resetScores');
  const statusEl = document.getElementById('status');
  const currentPlayerEl = document.getElementById('currentPlayer');
  const player1ScoreEl = document.querySelector('#player1 .score');
  const player2ScoreEl = document.querySelector('#player2 .score');

  let size = parseInt(sizeSelect.value, 10);
  let board = [];
  let cells = [];
  let currentPlayer = 1;
  let scores = {1: 0, 2: 0};

  function initBoard(newSize) {
    size = newSize || size;
    board = Array(size * size).fill('');
    cells = [];
    boardEl.innerHTML = '';
    boardEl.style.gridTemplateColumns = `repeat(${size}, auto)`;

    for (let i = 0; i < size * size; i++) {
      const div = document.createElement('div');
      div.className = 'cell';
      div.dataset.index = i;
      div.addEventListener('click', onCellClick);
      boardEl.appendChild(div);
      cells.push(div);
    }

    updateUI();
    statusEl.textContent = 'Game ready. Make the first move.';
  }

  function updateUI() {
    currentPlayerEl.textContent = `Player ${currentPlayer}`;
    player1ScoreEl.textContent = scores[1];
    player2ScoreEl.textContent = scores[2];

    for (let i = 0; i < cells.length; i++) {
      const v = board[i];
      cells[i].textContent = v;
      cells[i].classList.toggle('disabled', v !== '');
      cells[i].classList.remove('highlight');
    }
  }

  function onCellClick(e) {
    const idx = Number(e.currentTarget.dataset.index);
    if (board[idx]) return;

    const choice = prompt('Enter S or O (case-insensitive)');
    if (!choice) return;
    const letter = choice.trim().toUpperCase();
    if (letter !== 'S' && letter !== 'O') {
      alert('Only S or O allowed');
      return;
    }

    board[idx] = letter;
    cells[idx].textContent = letter;

    const newSequences = checkForSOS(idx);
    if (newSequences.length > 0) {
      scores[currentPlayer] += newSequences.length;
      newSequences.forEach(seq => seq.forEach(i => cells[i].classList.add('highlight')));
      statusEl.textContent = `Player ${currentPlayer} formed ${newSequences.length} SOS! Player ${currentPlayer} goes again.`;
      updateUI();
    } else {
      currentPlayer = currentPlayer === 1 ? 2 : 1;
      statusEl.textContent = `No SOS formed. Now it's Player ${currentPlayer}'s turn.`;
      updateUI();
    }

    if (board.every(v => v !== '')) {
      endGame();
    }
  }

  function checkForSOS(idx) {
    const seqs = [];
    const r = Math.floor(idx / size);
    const c = idx % size;
    const at = (rr, cc) => (rr < 0 || rr >= size || cc < 0 || cc >= size ? null : rr * size + cc);
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];

    for (const [dr, dc] of dirs) {
      let a = at(r, c);
      let b = at(r + dr, c + dc);
      let cidx = at(r + 2 * dr, c + 2 * dc);
      if (a !== null && b !== null && cidx !== null) {
        if (board[a] === 'S' && board[b] === 'O' && board[cidx] === 'S') seqs.push([a, b, cidx]);
      }

      let left = at(r - dr, c - dc);
      let mid = at(r, c);
      let right = at(r + dr, c + dc);
      if (left !== null && mid !== null && right !== null) {
        if (board[left] === 'S' && board[mid] === 'O' && board[right] === 'S') seqs.push([left, mid, right]);
      }

      let left2 = at(r - 2 * dr, c - 2 * dc);
      let mid2 = at(r - dr, c - dc);
      let right2 = at(r, c);
      if (left2 !== null && mid2 !== null && right2 !== null) {
        if (board[left2] === 'S' && board[mid2] === 'O' && board[right2] === 'S') seqs.push([left2, mid2, right2]);
      }
    }

    const seen = new Set();
    const uniq = [];
    for (const s of seqs) {
      const key = s.join('-');
      if (!seen.has(key)) {
        seen.add(key);
        uniq.push(s);
      }
    }
    return uniq;
  }

  function endGame() {
    if (scores[1] > scores[2]) {
      statusEl.textContent = `Game over — Player 1 wins ${scores[1]} to ${scores[2]}!`;
    } else if (scores[2] > scores[1]) {
      statusEl.textContent = `Game over — Player 2 wins ${scores[2]} to ${scores[1]}!`;
    } else {
      statusEl.textContent = `Game over — It's a tie ${scores[1]} : ${scores[2]}!`;
    }
    board.forEach((v, i) => {
      if (!v) cells[i].classList.add('disabled');
    });
  }

  newGameBtn.addEventListener('click', () => {
    const s = parseInt(sizeSelect.value, 10);
    initBoard(s);
    currentPlayer = 1;
    updateUI();
    statusEl.textContent = 'New game started — Player 1 goes first.';
  });

  resetScoresBtn.addEventListener('click', () => {
    scores = {1: 0, 2: 0};
    player1ScoreEl.textContent = '0';
    player2ScoreEl.textContent = '0';
    statusEl.textContent = 'Scores reset.';
  });

  initBoard(size);
})();
