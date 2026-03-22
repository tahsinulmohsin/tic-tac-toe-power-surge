/* ═══════════════════════════════════════════════════════
   Tic-Tac-Toe: Power Surge — Game Logic (Vanilla JS)
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── Constants ───
  const WIN_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  const ABILITY_COSTS = {
    overwrite: 3,
    lockdown:  2,
    void:      4
  };

  const MAX_ENERGY = 10;
  const AI_DELAY   = 600; // ms delay before AI move

  // ─── Game State ───
  let board      = Array(9).fill(null);  // null | 'X' | 'O'
  let locked     = Array(9).fill(false); // true if cell is shielded
  let current    = 'X';                  // current player
  let energyX    = 0;
  let energyO    = 0;
  let gameOver   = false;
  let aiThinking = false; // prevents human input during AI turn

  // Ability activation state
  let activeAbility = null;   // null | 'overwrite' | 'lockdown' | 'void'
  let abilityPlayer = null;   // which player activated the ability

  // ─── Configuration (set by setup screen) ───
  let gameMode     = 'multi';                      // 'multi' | 'single'
  let playerNames  = { X: 'PLAYER X', O: 'PLAYER O' };
  let playerColors = { X: '#00f0ff',  O: '#ff00e5' };

  // ─── DOM: Setup Screen ───
  const setupScreen   = document.getElementById('setup-screen');
  const gameContainer = document.getElementById('game-container');
  const btnModeMulti  = document.getElementById('btn-mode-multi');
  const btnModeSingle = document.getElementById('btn-mode-single');
  const inputNameX    = document.getElementById('input-name-x');
  const inputNameO    = document.getElementById('input-name-o');
  const nameGroupO    = document.getElementById('name-group-o');
  const colorInputX   = document.getElementById('color-x');
  const colorInputO   = document.getElementById('color-o');
  const previewX      = document.getElementById('preview-x');
  const previewO      = document.getElementById('preview-o');
  const colorLabelX   = document.getElementById('color-label-x');
  const colorLabelO   = document.getElementById('color-label-o');
  const startBtn      = document.getElementById('start-btn');

  // ─── DOM: Game ───
  const cells            = document.querySelectorAll('.cell');
  const turnPlayerEl     = document.getElementById('turn-player');
  const statusMsgEl      = document.getElementById('status-message');
  const abilityBanner    = document.getElementById('ability-banner');
  const abilityBannerTxt = document.getElementById('ability-banner-text');
  const cancelAbilityBtn = document.getElementById('cancel-ability-btn');
  const voidOverlay      = document.getElementById('void-overlay');
  const restartBtn       = document.getElementById('restart-btn');

  const energyBarX   = document.getElementById('energy-bar-x');
  const energyBarO   = document.getElementById('energy-bar-o');
  const energyValX   = document.getElementById('energy-value-x');
  const energyValO   = document.getElementById('energy-value-o');

  const panelX       = document.getElementById('player-x-panel');
  const panelO       = document.getElementById('player-o-panel');
  const panelNameX   = document.getElementById('panel-name-x');
  const panelNameO   = document.getElementById('panel-name-o');
  const abilitiesOSection = document.getElementById('abilities-o-section');

  // Ability buttons (per player)
  const abilityButtons = {
    X: {
      overwrite: document.getElementById('btn-overwrite-x'),
      lockdown:  document.getElementById('btn-lockdown-x'),
      void:      document.getElementById('btn-void-x')
    },
    O: {
      overwrite: document.getElementById('btn-overwrite-o'),
      lockdown:  document.getElementById('btn-lockdown-o'),
      void:      document.getElementById('btn-void-o')
    }
  };

  const voidLineBtns = document.querySelectorAll('.void-line-btn');

  // ═══════════════════════════════════════════════════════
  //  SETUP SCREEN
  // ═══════════════════════════════════════════════════════

  /** Show the setup screen, hide the game */
  function showSetup() {
    setupScreen.classList.remove('hidden');
    gameContainer.classList.add('hidden');

    // Reset mode selection visual
    btnModeMulti.classList.remove('selected');
    btnModeSingle.classList.remove('selected');
    gameMode = 'multi';

    // Reset inputs
    inputNameX.value = '';
    inputNameO.value = '';
    inputNameO.disabled = false;
    nameGroupO.innerHTML = '';
    nameGroupO.appendChild(createLabel('PLAYER O', 'input-name-o'));
    nameGroupO.appendChild(inputNameO);

    // Reset colors to defaults
    colorInputX.value = '#00f0ff';
    colorInputO.value = '#ff00e5';
    updateColorPreview();
  }

  function createLabel(text, forId) {
    const lbl = document.createElement('label');
    lbl.className = 'name-label';
    lbl.setAttribute('for', forId);
    lbl.textContent = text;
    return lbl;
  }

  /** Hide setup, show game */
  function hideSetup() {
    setupScreen.classList.add('hidden');
    gameContainer.classList.remove('hidden');
  }

  /** Read setup form and start the game */
  function onStartGame() {
    // Read names
    const nameX = inputNameX.value.trim() || 'PLAYER X';
    const nameO = gameMode === 'single'
      ? 'CPU'
      : (inputNameO.value.trim() || 'PLAYER O');

    playerNames = { X: nameX, O: nameO };

    // Read colors
    playerColors = {
      X: colorInputX.value,
      O: colorInputO.value
    };

    // Apply colors as CSS custom properties
    applyColors();

    hideSetup();
    init();
  }

  /** Apply player colors to CSS custom properties and update labels */
  function applyColors() {
    document.documentElement.style.setProperty('--color-x', playerColors.X);
    document.documentElement.style.setProperty('--color-o', playerColors.O);
  }

  /** Live-update color preview swatches */
  function updateColorPreview() {
    const cx = colorInputX.value;
    const co = colorInputO.value;
    previewX.style.color = cx;
    previewX.style.textShadow = `0 0 8px ${cx}, 0 0 20px ${cx}, 0 0 40px ${cx}`;
    previewX.style.borderColor = cx;
    previewO.style.color = co;
    previewO.style.textShadow = `0 0 8px ${co}, 0 0 20px ${co}, 0 0 40px ${co}`;
    previewO.style.borderColor = co;
  }

  // Setup event listeners
  btnModeMulti.addEventListener('click', () => {
    gameMode = 'multi';
    btnModeMulti.classList.add('selected');
    btnModeSingle.classList.remove('selected');

    // Restore O name input
    nameGroupO.innerHTML = '';
    nameGroupO.appendChild(createLabel('PLAYER O', 'input-name-o'));
    inputNameO.disabled = false;
    nameGroupO.appendChild(inputNameO);
  });

  btnModeSingle.addEventListener('click', () => {
    gameMode = 'single';
    btnModeSingle.classList.add('selected');
    btnModeMulti.classList.remove('selected');

    // Replace O input with CPU tag
    nameGroupO.innerHTML = '';
    nameGroupO.appendChild(createLabel('PLAYER O', 'input-name-o'));
    const tag = document.createElement('div');
    tag.className = 'cpu-tag';
    tag.textContent = '🤖 CPU';
    nameGroupO.appendChild(tag);
  });

  colorInputX.addEventListener('input', updateColorPreview);
  colorInputO.addEventListener('input', updateColorPreview);
  startBtn.addEventListener('click', onStartGame);

  // Initialize preview on load
  updateColorPreview();

  // ═══════════════════════════════════════════════════════
  //  GAME INITIALIZATION
  // ═══════════════════════════════════════════════════════

  function init() {
    board      = Array(9).fill(null);
    locked     = Array(9).fill(false);
    current    = 'X';
    energyX    = 0;
    energyO    = 0;
    gameOver   = false;
    aiThinking = false;
    activeAbility = null;
    abilityPlayer = null;

    cells.forEach(cell => {
      cell.textContent = '';
      cell.className   = 'cell';
    });

    cancelAbilityMode();
    voidOverlay.classList.add('hidden');
    statusMsgEl.textContent = '';

    // Apply player names to panels
    panelNameX.textContent = playerNames.X.toUpperCase();
    panelNameO.textContent = playerNames.O.toUpperCase();

    // In single-player mode, hide O's ability buttons (AI uses them internally)
    if (gameMode === 'single') {
      abilitiesOSection.classList.add('hidden');
    } else {
      abilitiesOSection.classList.remove('hidden');
    }

    updateUI();
  }

  // ═══════════════════════════════════════════════════════
  //  UI UPDATES
  // ═══════════════════════════════════════════════════════

  function updateUI() {
    // Turn indicator with player name
    const name = playerNames[current];
    turnPlayerEl.textContent = name;
    turnPlayerEl.className   = current === 'X' ? 'glow-x' : 'glow-o';

    // Active panel highlight
    panelX.classList.toggle('active-card', current === 'X');
    panelO.classList.toggle('active-card', current === 'O');

    // Energy bars
    updateEnergyDisplay();

    // Ability buttons
    refreshAbilityButtons();
  }

  function updateEnergyDisplay() {
    const pctX = Math.min(energyX / MAX_ENERGY, 1) * 100;
    const pctO = Math.min(energyO / MAX_ENERGY, 1) * 100;
    energyBarX.style.width = pctX + '%';
    energyBarO.style.width = pctO + '%';
    energyValX.textContent = energyX;
    energyValO.textContent = energyO;
  }

  function refreshAbilityButtons() {
    const energy = current === 'X' ? energyX : energyO;

    // In single-player, only enable X buttons on X's turn
    for (const [ability, btn] of Object.entries(abilityButtons[current])) {
      // In single-player, never enable O buttons for human
      if (gameMode === 'single' && current === 'O') {
        btn.disabled = true;
      } else {
        btn.disabled = gameOver || aiThinking || energy < ABILITY_COSTS[ability];
      }
    }

    // Always disable opponent's buttons
    const opponent = current === 'X' ? 'O' : 'X';
    for (const btn of Object.values(abilityButtons[opponent])) {
      btn.disabled = true;
    }

    // Active highlight
    document.querySelectorAll('.ability-btn').forEach(b => b.classList.remove('active-ability'));
    if (activeAbility && abilityPlayer) {
      const btn = abilityButtons[abilityPlayer][activeAbility];
      if (btn) btn.classList.add('active-ability');
    }
  }

  function flashStatus(msg) {
    statusMsgEl.textContent = msg;
    setTimeout(() => {
      if (statusMsgEl.textContent === msg) statusMsgEl.textContent = '';
    }, 2500);
  }

  // ═══════════════════════════════════════════════════════
  //  ENERGY HELPERS
  // ═══════════════════════════════════════════════════════

  function getEnergy(player)   { return player === 'X' ? energyX : energyO; }

  function setEnergy(player, val) {
    if (player === 'X') energyX = Math.min(val, MAX_ENERGY);
    else                energyO = Math.min(val, MAX_ENERGY);
  }

  function spendEnergy(player, cost) {
    setEnergy(player, getEnergy(player) - cost);
  }

  function gainEnergy(player) {
    setEnergy(player, getEnergy(player) + 1);
  }

  // ═══════════════════════════════════════════════════════
  //  WIN / DRAW CHECKING
  // ═══════════════════════════════════════════════════════

  function checkWin(player) {
    for (const combo of WIN_COMBOS) {
      if (combo.every(i => board[i] === player)) return combo;
    }
    return null;
  }

  function checkDraw() {
    return board.every(cell => cell !== null);
  }

  function handleGameEnd() {
    for (const p of ['X', 'O']) {
      const combo = checkWin(p);
      if (combo) {
        gameOver = true;
        combo.forEach(i => cells[i].classList.add('win-cell'));
        const winName = playerNames[p];
        flashStatus(`🏆  ${winName} WINS!`);
        turnPlayerEl.textContent = `${winName} WINS!`;
        refreshAbilityButtons();
        return true;
      }
    }

    if (checkDraw()) {
      gameOver = true;
      flashStatus('⚡  DRAW — ENERGY DEPLETED');
      turnPlayerEl.textContent = 'DRAW';
      turnPlayerEl.className = '';
      refreshAbilityButtons();
      return true;
    }

    return false;
  }

  // ═══════════════════════════════════════════════════════
  //  TURN MANAGEMENT
  // ═══════════════════════════════════════════════════════

  function endTurn() {
    gainEnergy(current);
    updateEnergyDisplay();

    if (handleGameEnd()) return;

    current = current === 'X' ? 'O' : 'X';
    updateUI();

    // If single-player and it's now O's turn, trigger AI
    if (gameMode === 'single' && current === 'O' && !gameOver) {
      aiThinking = true;
      refreshAbilityButtons(); // disable X's buttons during AI turn
      setTimeout(() => {
        aiTurn();
        aiThinking = false;
      }, AI_DELAY);
    }
  }

  // ═══════════════════════════════════════════════════════
  //  ABILITY MODE MANAGEMENT
  // ═══════════════════════════════════════════════════════

  function enterAbilityMode(ability, player) {
    activeAbility = ability;
    abilityPlayer = player;

    switch (ability) {
      case 'overwrite':
        abilityBannerTxt.textContent = '⚡ OVERWRITE — Click an opponent\'s piece';
        addTargetClasses('overwrite');
        break;
      case 'lockdown':
        abilityBannerTxt.textContent = '🛡️ LOCKDOWN — Click one of your pieces';
        addTargetClasses('lockdown');
        break;
      case 'void':
        abilityBannerTxt.textContent = '🌀 THE VOID — Choose a line to erase';
        voidOverlay.classList.remove('hidden');
        break;
    }

    abilityBanner.classList.remove('hidden');
    refreshAbilityButtons();
  }

  function cancelAbilityMode() {
    activeAbility = null;
    abilityPlayer = null;
    abilityBanner.classList.add('hidden');
    voidOverlay.classList.add('hidden');
    removeTargetClasses();
    refreshAbilityButtons();
  }

  function addTargetClasses(ability) {
    const opponent = current === 'X' ? 'O' : 'X';
    cells.forEach((cell, i) => {
      if (ability === 'overwrite' && board[i] === opponent && !locked[i]) {
        cell.classList.add('target-overwrite');
      } else if (ability === 'lockdown' && board[i] === current && !locked[i]) {
        cell.classList.add('target-lockdown');
      }
    });
  }

  function removeTargetClasses() {
    cells.forEach(cell => {
      cell.classList.remove('target-overwrite', 'target-lockdown');
    });
  }

  // ═══════════════════════════════════════════════════════
  //  CELL CLICK HANDLER
  // ═══════════════════════════════════════════════════════

  function onCellClick(e) {
    if (gameOver || aiThinking) return;

    // Block human clicks when it's AI's turn
    if (gameMode === 'single' && current === 'O') return;

    const cell  = e.currentTarget;
    const index = parseInt(cell.dataset.index, 10);

    // ── Ability: OVERWRITE ──
    if (activeAbility === 'overwrite') {
      const opponent = current === 'X' ? 'O' : 'X';
      if (board[index] !== opponent) { flashStatus('Select an opponent\'s piece!'); return; }
      if (locked[index])             { flashStatus('That piece is SHIELDED!');      return; }

      spendEnergy(current, ABILITY_COSTS.overwrite);
      board[index] = current;
      renderCell(index);
      cell.classList.add('overwritten');
      cancelAbilityMode();
      flashStatus('⚡ OVERWRITE executed!');
      endTurn();
      return;
    }

    // ── Ability: LOCKDOWN ──
    if (activeAbility === 'lockdown') {
      if (board[index] !== current) { flashStatus('Select one of YOUR pieces!'); return; }
      if (locked[index])            { flashStatus('Already SHIELDED!');          return; }

      spendEnergy(current, ABILITY_COSTS.lockdown);
      locked[index] = true;
      cells[index].classList.add('locked');
      cancelAbilityMode();
      flashStatus('🛡️ LOCKDOWN active!');
      endTurn();
      return;
    }

    // ── Standard Move ──
    if (board[index] !== null) { flashStatus('Cell occupied!'); return; }

    board[index] = current;
    renderCell(index);
    cell.classList.add('placed');
    endTurn();
  }

  /** Render a cell's piece with the player's chosen color */
  function renderCell(index) {
    const cell   = cells[index];
    const player = board[index];

    if (player) {
      cell.textContent = player;
      cell.classList.remove('glow-x', 'glow-o');
      cell.classList.add(player === 'X' ? 'glow-x' : 'glow-o');
    } else {
      cell.textContent = '';
      cell.classList.remove('glow-x', 'glow-o', 'locked');
    }
  }

  // ═══════════════════════════════════════════════════════
  //  ABILITY: THE VOID
  // ═══════════════════════════════════════════════════════

  function onVoidLineClick(e) {
    if (gameOver) return;
    if (activeAbility !== 'void') return;

    const lineKey = e.currentTarget.dataset.line;
    const [type, numStr] = lineKey.split('-');
    const num = parseInt(numStr, 10);

    let indices;
    if (type === 'row') {
      indices = [num * 3, num * 3 + 1, num * 3 + 2];
    } else {
      indices = [num, num + 3, num + 6];
    }

    spendEnergy(current, ABILITY_COSTS.void);

    indices.forEach(i => {
      if (board[i] !== null) cells[i].classList.add('voided');
    });

    setTimeout(() => {
      indices.forEach(i => {
        board[i]  = null;
        locked[i] = false;
        cells[i].classList.remove('voided');
        renderCell(i);
      });
      cancelAbilityMode();
      flashStatus('🌀 THE VOID consumed the line!');
      endTurn();
    }, 520);
  }

  // ═══════════════════════════════════════════════════════
  //  ABILITY BUTTON CLICKS
  // ═══════════════════════════════════════════════════════

  function onAbilityBtnClick(e) {
    if (gameOver || aiThinking) return;

    const btn     = e.currentTarget;
    const player  = btn.dataset.player;
    const ability = btn.dataset.ability;

    if (player !== current) return;
    // In single-player, human can't click O's buttons
    if (gameMode === 'single' && player === 'O') return;

    const cost   = ABILITY_COSTS[ability];
    const energy = getEnergy(player);

    if (energy < cost) {
      flashStatus(`Not enough energy! Need ${cost} ⚡`);
      return;
    }

    const previousAbility = activeAbility;
    if (activeAbility) {
      cancelAbilityMode();
      if (previousAbility === ability) return;
    }

    enterAbilityMode(ability, player);
  }

  // ═══════════════════════════════════════════════════════
  //  AI OPPONENT (Single Player)
  // ═══════════════════════════════════════════════════════

  /**
   * AI turn logic (medium difficulty):
   * 1. Check if AI can use OVERWRITE to win immediately
   * 2. Try to win with a standard move
   * 3. Block the opponent from winning
   * 4. Use LOCKDOWN to protect a key piece (if 2+ in a line and affordable)
   * 5. Take center, then corners, then any empty cell
   */
  function aiTurn() {
    if (gameOver) return;

    const aiPlayer = 'O';
    const human    = 'X';
    const aiEnergy = getEnergy(aiPlayer);

    // ── 1. Try OVERWRITE to win ──
    // If AI has 3+ energy, check if overwriting a human piece would complete a win
    if (aiEnergy >= ABILITY_COSTS.overwrite) {
      for (const combo of WIN_COMBOS) {
        const aiCells    = combo.filter(i => board[i] === aiPlayer);
        const humanCells = combo.filter(i => board[i] === human && !locked[i]);
        const emptyCells = combo.filter(i => board[i] === null);

        // AI has 2 pieces + 1 overwritable human piece = can win by overwriting
        if (aiCells.length === 2 && humanCells.length === 1 && emptyCells.length === 0) {
          const target = humanCells[0];
          spendEnergy(aiPlayer, ABILITY_COSTS.overwrite);
          board[target] = aiPlayer;
          renderCell(target);
          cells[target].classList.add('overwritten', 'placed');
          flashStatus('⚡ CPU used OVERWRITE!');
          endTurn();
          return;
        }
      }
    }

    // ── 2. Try to win with a standard move ──
    const winMove = findWinningMove(aiPlayer);
    if (winMove !== -1) {
      aiPlaceStandard(winMove);
      return;
    }

    // ── 3. Block human from winning ──
    const blockMove = findWinningMove(human);
    if (blockMove !== -1) {
      aiPlaceStandard(blockMove);
      return;
    }

    // ── 4. Use LOCKDOWN on a key piece ──
    // If AI has 2 in a line and the piece can be protected, lock one
    if (aiEnergy >= ABILITY_COSTS.lockdown) {
      for (const combo of WIN_COMBOS) {
        const aiCells = combo.filter(i => board[i] === aiPlayer && !locked[i]);
        if (aiCells.length >= 2) {
          // Lock the first unlocked piece in this combo
          const target = aiCells[0];
          spendEnergy(aiPlayer, ABILITY_COSTS.lockdown);
          locked[target] = true;
          cells[target].classList.add('locked');
          flashStatus('🛡️ CPU used LOCKDOWN!');
          endTurn();
          return;
        }
      }
    }

    // ── 5. Strategic placement: center → corners → edges ──
    if (board[4] === null) {
      aiPlaceStandard(4);
      return;
    }

    const corners = [0, 2, 6, 8].filter(i => board[i] === null);
    if (corners.length > 0) {
      aiPlaceStandard(corners[Math.floor(Math.random() * corners.length)]);
      return;
    }

    const edges = [1, 3, 5, 7].filter(i => board[i] === null);
    if (edges.length > 0) {
      aiPlaceStandard(edges[Math.floor(Math.random() * edges.length)]);
      return;
    }

    // Fallback: first empty cell
    const empty = board.findIndex(c => c === null);
    if (empty !== -1) {
      aiPlaceStandard(empty);
    }
  }

  /** Find a cell where `player` can complete 3-in-a-row */
  function findWinningMove(player) {
    for (const combo of WIN_COMBOS) {
      const owned = combo.filter(i => board[i] === player);
      const empty = combo.filter(i => board[i] === null);
      if (owned.length === 2 && empty.length === 1) {
        return empty[0];
      }
    }
    return -1;
  }

  /** AI places a standard move at the given index */
  function aiPlaceStandard(index) {
    board[index] = 'O';
    renderCell(index);
    cells[index].classList.add('placed');
    endTurn();
  }

  // ═══════════════════════════════════════════════════════
  //  EVENT BINDING
  // ═══════════════════════════════════════════════════════

  cells.forEach(cell => cell.addEventListener('click', onCellClick));

  Object.values(abilityButtons).forEach(playerBtns => {
    Object.values(playerBtns).forEach(btn => {
      btn.addEventListener('click', onAbilityBtnClick);
    });
  });

  voidLineBtns.forEach(btn => btn.addEventListener('click', onVoidLineClick));
  cancelAbilityBtn.addEventListener('click', cancelAbilityMode);

  // "NEW GAME" goes back to setup screen
  restartBtn.addEventListener('click', showSetup);

  // ─── Start on setup screen ───
  showSetup();

})();
