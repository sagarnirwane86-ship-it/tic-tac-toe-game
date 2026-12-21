(() => {
  const cells = [...document.querySelectorAll('.cell')];
  const statusEl = document.getElementById('status');
  const resetBtn = document.getElementById('reset');
  const modeButtons = [...document.querySelectorAll('.mode')];
  const xScoreEl = document.getElementById('x-score');
  const oScoreEl = document.getElementById('o-score');
  const drawScoreEl = document.getElementById('draw-score');
  const xLabel = document.getElementById('x-label');
  const oLabel = document.getElementById('o-label');
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let board, turn, mode = 'cpu', finished, scores = {X:0,O:0,draw:0};

  function freshRound() {
    board = Array(9).fill('');
    turn = 'X';
    finished = false;
    cells.forEach((cell,i) => {
      cell.textContent = '';
      cell.className = 'cell';
      cell.disabled = false;
      cell.setAttribute('aria-label', `Row ${Math.floor(i/3)+1} column ${i%3+1}, empty`);
    });
    setStatus(mode === 'cpu' ? 'Your turn' : "Player X's turn", 'X');
  }
  function setStatus(message, player) {
    statusEl.innerHTML = '<span class="turn-dot"></span>';
    statusEl.append(document.createTextNode(message));
    statusEl.querySelector('.turn-dot').style.background = player === 'O' ? 'var(--pink)' : 'var(--cyan)';
  }
  function winner() {
    for (const line of wins) if (board[line[0]] && line.every(i => board[i] === board[line[0]])) return {player:board[line[0]],line};
    return null;
  }
  function play(index) {
    if (finished || board[index] || (mode === 'cpu' && turn === 'O')) return;
    place(index, turn);
    if (!checkEnd()) {
      turn = turn === 'X' ? 'O' : 'X';
      if (mode === 'cpu' && turn === 'O') {
        setStatus('Computer is thinking…', 'O');
        cells.forEach(c => c.disabled = true);
        window.setTimeout(() => {
          const move = bestMove();
          if (move !== undefined && !finished) place(move, 'O');
          if (!checkEnd()) { turn = 'X'; cells.forEach(c => c.disabled = false); setStatus('Your turn','X'); }
        }, 420);
      } else setStatus(`Player ${turn}'s turn`, turn);
    }
  }
  function place(index, player) {
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());
    cells[index].setAttribute('aria-label', `Row ${Math.floor(index/3)+1} column ${index%3+1}, ${player}`);
  }
  function checkEnd() {
    const result = winner();
    if (result) {
      finished = true;
      result.line.forEach(i => cells[i].classList.add('winner'));
      scores[result.player]++;
      updateScores();
      const label = mode === 'cpu' ? (result.player === 'X' ? 'You win! 🎉' : 'Computer wins!') : `Player ${result.player} wins! 🎉`;
      setStatus(label, result.player);
      cells.forEach(c => c.disabled = true);
      return true;
    }
    if (board.every(Boolean)) {
      finished = true; scores.draw++; updateScores(); setStatus("It's a draw! 🤝", 'X');
      cells.forEach(c => c.disabled = true);
      return true;
    }
    return false;
  }
  function updateScores() {
    xScoreEl.textContent = scores.X; oScoreEl.textContent = scores.O; drawScoreEl.textContent = scores.draw;
  }
  function bestMove() {
    const empty = board.map((v,i) => v ? null : i).filter(v => v !== null);
    // Win immediately if possible, otherwise block the player's winning move.
    for (const player of ['O','X']) {
      for (const i of empty) {
        board[i] = player; const won = !!winner(); board[i] = '';
        if (won) return i;
      }
    }
    if (empty.includes(4)) return 4;
    const corners = [0,2,6,8].filter(i => empty.includes(i));
    if (corners.length) return corners[Math.floor(Math.random()*corners.length)];
    return empty[Math.floor(Math.random()*empty.length)];
  }
  cells.forEach((cell,i) => cell.addEventListener('click', () => play(i)));
  resetBtn.addEventListener('click', freshRound);
  modeButtons.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.mode;
    modeButtons.forEach(b => b.classList.toggle('active', b === button));
    xLabel.textContent = mode === 'cpu' ? 'YOU' : 'PLAYER X';
    oLabel.textContent = mode === 'cpu' ? 'CPU' : 'PLAYER O';
    scores = {X:0,O:0,draw:0}; updateScores(); freshRound();
  }));
  freshRound();
})();