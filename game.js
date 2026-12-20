(() => {
  "use strict";

  // =========================================================
  // 定数・4種類のキャラアイコン定義 (SVGイラスト)
  // =========================================================
  const PLAYER_COUNT = 4;
  const TOTAL_TILES = 40;
  const EVENT_TILES = [10, 20, 30];
  const MINIGAME_REWARD_STEPS = 3;
  const VS_REWARD_STEPS = 1;

  const TOKEN_TYPES = {
    flower: {
      id: "flower",
      name: "フラワー",
      color: "#ff5722",
      bg: "#fff1eb",
      svg: `
        <svg class="token-svg" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 36 V56" stroke="#1b8a2f" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="21" cy="48" rx="9" ry="5" transform="rotate(-24 21 48)" fill="#2ecc40" stroke="#145a20" stroke-width="2.5"/>
          <ellipse cx="43" cy="48" rx="9" ry="5" transform="rotate(24 43 48)" fill="#2ecc40" stroke="#145a20" stroke-width="2.5"/>
          <ellipse cx="32" cy="23" rx="22" ry="15" fill="#ff3b1f" stroke="#7a1200" stroke-width="3"/>
          <ellipse cx="32" cy="23" rx="15" ry="10" fill="#ff922b"/>
          <ellipse cx="32" cy="23" rx="9" ry="6" fill="#ffe066" stroke="#c96b00" stroke-width="2"/>
          <rect x="28" y="20" width="2.6" height="6" rx="1.3" fill="#222"/>
          <rect x="33.4" y="20" width="2.6" height="6" rx="1.3" fill="#222"/>
        </svg>
      `,
    },
    geso: {
      id: "geso",
      name: "ゲッソー",
      color: "#3b82f6",
      bg: "#eef6ff",
      svg: `
        <svg class="token-svg" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 40 L14 54 M26 42 L25 56 M38 42 L39 56 M46 40 L50 54" stroke="#2c3e50" stroke-width="6" stroke-linecap="round"/>
          <path d="M18 40 L14 54 M26 42 L25 56 M38 42 L39 56 M46 40 L50 54" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
          <path d="M32 6 L50 22 C54 27 52 38 46 42 H18 C12 38 10 27 14 22 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M10 24 L20 14 L26 20 M54 24 L44 14 L38 20" fill="#f1f5f9" stroke="#1e293b" stroke-width="2.8" stroke-linejoin="round"/>
          <rect x="20" y="24" width="24" height="10" rx="5" fill="#1e293b"/>
          <circle cx="26" cy="29" r="3" fill="#ffffff"/>
          <circle cx="38" cy="29" r="3" fill="#ffffff"/>
          <circle cx="26.5" cy="29" r="1.4" fill="#111"/>
          <circle cx="37.5" cy="29" r="1.4" fill="#111"/>
        </svg>
      `,
    },
    kinoko: {
      id: "kinoko",
      name: "キノコ",
      color: "#e63946",
      bg: "#fff0f1",
      svg: `
        <svg class="token-svg" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M21 36 H43 C45 48 42 56 32 56 C22 56 19 48 21 36 Z" fill="#ffe8cc" stroke="#5c3415" stroke-width="3"/>
          <path d="M11 35 C11 16 20 8 32 8 C44 8 53 16 53 35 C53 38 48 39 32 39 C16 39 11 38 11 35 Z" fill="#e63946" stroke="#7a0c16" stroke-width="3"/>
          <circle cx="32" cy="20" r="7.5" fill="#ffffff"/>
          <circle cx="17" cy="28" r="5" fill="#ffffff"/>
          <circle cx="47" cy="28" r="5" fill="#ffffff"/>
          <rect x="26.5" y="42" width="3" height="7" rx="1.5" fill="#2b1b10"/>
          <rect x="34.5" y="42" width="3" height="7" rx="1.5" fill="#2b1b10"/>
        </svg>
      `,
    },
    star: {
      id: "star",
      name: "スター",
      color: "#f59f00",
      bg: "#fffbe6",
      svg: `
        <svg class="token-svg" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 6 L39.5 22 L57 24.5 L44 36.8 L47.2 54.5 L32 46 L16.8 54.5 L20 36.8 L7 24.5 L24.5 22 Z"
                fill="#ffd43b" stroke="#9c5700" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M32 11 L37.5 23.5 L51 25.5 L41 35 L43.5 48.5 L32 42 L20.5 48.5 L23 35 L13 25.5 L26.5 23.5 Z"
                fill="#ffe066"/>
          <rect x="26.8" y="25" width="3" height="9" rx="1.5" fill="#4a2800"/>
          <rect x="34.2" y="25" width="3" height="9" rx="1.5" fill="#4a2800"/>
        </svg>
      `,
    },
  };

  const TOKEN_ORDER = ["flower", "geso", "kinoko", "star"];

  // =========================================================
  // サウンド (Web Audio API - レトロポップ電子音)
  // =========================================================
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function getCtx() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone(freq, duration = 0.08, type = "square", volume = 0.07, delay = 0, endFreq = null) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    return {
      isEnabled: () => enabled,
      unlock: () => {
        getCtx();
      },
      toggle: () => {
        enabled = !enabled;
        if (enabled) getCtx();
        return enabled;
      },
      // サイコロ出目ボタン決定音（「ピッ！」）
      coin: () => {
        playTone(1046.5, 0.06, "square", 0.05, 0);
        playTone(1567.98, 0.09, "square", 0.045, 0.045);
      },
      // 1マス進む軽いステップ音（「ポコッ、ポコッ…」）
      step: (idx = 0) => {
        const base = 360 + (idx % 6) * 28;
        playTone(base, 0.075, "triangle", 0.1, 0, base * 1.45);
      },
      // 3. イベントマス発動（ハテナブロック「ピコン！ポヨヨン！」）
      event: () => {
        playTone(440, 0.09, "square", 0.055, 0, 880);
        playTone(987.77, 0.07, "square", 0.055, 0.08);
        playTone(1318.51, 0.22, "square", 0.06, 0.14);
      },
      // 1. ミニゲームタイム（ワクワク上昇アルペジオ：ド→ミ→ソ→高いド！）
      minigame: () => {
        playTone(523.25, 0.1, "square", 0.05, 0);
        playTone(659.25, 0.1, "square", 0.05, 0.09);
        playTone(783.99, 0.1, "square", 0.055, 0.18);
        playTone(1046.5, 0.28, "triangle", 0.11, 0.27);
        playTone(1046.5, 0.24, "square", 0.04, 0.27);
      },
      // 2. VSバトル発生（緊張感のある「ジャーン！」連続音）
      vs: () => {
        playTone(196.0, 0.18, "sawtooth", 0.065, 0);
        playTone(233.08, 0.18, "sawtooth", 0.06, 0.12);
        playTone(293.66, 0.34, "sawtooth", 0.07, 0.24);
        playTone(587.33, 0.28, "square", 0.04, 0.24);
      },
      // 4. ゴール到達（華やかなステージクリア・ファンファーレ）
      victory: () => {
        const notes = [
          [523.25, 0.1, 0.0],
          [659.25, 0.1, 0.1],
          [783.99, 0.1, 0.2],
          [1046.5, 0.18, 0.3],
          [783.99, 0.1, 0.5],
          [1046.5, 0.42, 0.62],
        ];
        notes.forEach(([f, d, t]) => {
          playTone(f, d, "square", 0.05, t);
          playTone(f / 2, d, "triangle", 0.07, t);
        });
      },
    };
  })();

  // =========================================================
  // ゲーム状態
  // =========================================================
  const state = {
    setupConfigs: [],
    players: [],
    round: 1,
    turnIndex: 0,
    isBonusTurn: false,
    isBusy: false,
    gameOver: false,
    pendingEventAction: null,
    pendingVsContext: null,
  };

  // =========================================================
  // DOM要素
  // =========================================================
  const setupScreen = document.getElementById("setup-screen");
  const gameScreen = document.getElementById("game-screen");
  const playerSetupList = document.getElementById("player-setup-list");
  const startGameBtn = document.getElementById("start-game-btn");

  const boardGrid = document.getElementById("board-grid");
  const roundDisplay = document.getElementById("round-display");
  const turnAvatar = document.getElementById("turn-avatar");
  const turnPlayerName = document.getElementById("turn-player-name");
  const turnBanner = document.getElementById("turn-banner");
  const bonusTag = document.getElementById("bonus-tag");

  const currentTokenPreview = document.getElementById("current-token-preview");
  const sidebarPlayerName = document.getElementById("sidebar-player-name");
  const sidebarPlayerPos = document.getElementById("sidebar-player-pos");
  const diceResultText = document.getElementById("dice-result-text");
  const diceNumButtons = document.querySelectorAll(".dice-num-btn");

  const nextTurnStrip = document.getElementById("next-turn-strip");
  const rankingList = document.getElementById("ranking-list");
  const eventLog = document.getElementById("event-log");

  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  const resetGameBtn = document.getElementById("reset-game-btn");

  // モーダル類
  const eventModal = document.getElementById("event-modal");
  const eventModalIcon = document.getElementById("event-modal-icon");
  const eventModalTitle = document.getElementById("event-modal-title");
  const eventModalDesc = document.getElementById("event-modal-desc");
  const eventConfirmBtn = document.getElementById("event-confirm-btn");

  const minigameModal = document.getElementById("minigame-modal");
  const minigameRoundBadge = document.getElementById("minigame-round-badge");
  const minigameWinnerList = document.getElementById("minigame-winner-list");
  const minigameSubmitBtn = document.getElementById("minigame-submit-btn");

  const vsModal = document.getElementById("vs-modal");
  const vsTileBadge = document.getElementById("vs-tile-badge");
  const vsMatchupText = document.getElementById("vs-matchup-text");
  const vsWinnerList = document.getElementById("vs-winner-list");
  const vsSubmitBtn = document.getElementById("vs-submit-btn");

  const victoryModal = document.getElementById("victory-modal");
  const victoryTitle = document.getElementById("victory-title");
  const victorySubtitle = document.getElementById("victory-subtitle");
  const finalStandings = document.getElementById("final-standings");
  const playAgainSameBtn = document.getElementById("play-again-same-btn");
  const backToSetupBtn = document.getElementById("back-to-setup-btn");
  const confettiLayer = document.getElementById("confetti-layer");

  const openRulesBtn = document.getElementById("open-rules-btn");
  const closeRulesBtn = document.getElementById("close-rules-btn");
  const rulesModal = document.getElementById("rules-modal");

  const cutinOverlay = document.getElementById("cutin-overlay");
  const cutinTitle = document.getElementById("cutin-title");
  const cutinSub = document.getElementById("cutin-sub");
  const cutinDeco = document.getElementById("cutin-deco");

  // =========================================================
  // ユーティリティ
  // =========================================================
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function getTokenMeta(tokenId) {
    return TOKEN_TYPES[tokenId] || TOKEN_TYPES.flower;
  }

  function addLog(message, type = "normal") {
    const li = document.createElement("li");
    if (type !== "normal") li.classList.add(`log-${type}`);
    li.textContent = message;
    eventLog.prepend(li);
  }

  function launchConfetti(count = 70) {
    const colors = ["#e63946", "#ffd43b", "#40c057", "#3b82f6", "#ff922b", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      confettiLayer.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  function playCutin({ type, title, subHtml, deco, duration = 1600, confettiCount = 0 }) {
    return new Promise((resolve) => {
      if (confettiCount > 0) launchConfetti(confettiCount);

      cutinOverlay.className = `cutin-overlay cutin-${type}`;
      cutinDeco.textContent = deco;
      cutinTitle.textContent = title;
      cutinSub.innerHTML = subHtml;
      cutinOverlay.classList.remove("hidden");

      let finished = false;
      let holdTimer = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (holdTimer) clearTimeout(holdTimer);
        cutinOverlay.removeEventListener("click", finish);
        cutinOverlay.classList.add("is-leaving");
        setTimeout(() => {
          cutinOverlay.classList.add("hidden");
          cutinOverlay.classList.remove("is-leaving");
          resolve();
        }, 260);
      };

      cutinOverlay.addEventListener("click", finish, { once: true });
      holdTimer = setTimeout(finish, duration);
    });
  }

  // =========================================================
  // スタート画面ロジック（4人固定・4種アイコン）
  // =========================================================
  function initSetupConfigs() {
    state.setupConfigs = Array.from({ length: PLAYER_COUNT }, (_, i) => ({
      name: `プレイヤー${i + 1}`,
      tokenId: TOKEN_ORDER[i],
    }));
  }

  function renderSetupPlayers() {
    playerSetupList.innerHTML = "";
    for (let i = 0; i < PLAYER_COUNT; i++) {
      const cfg = state.setupConfigs[i];
      const tokenMeta = getTokenMeta(cfg.tokenId);

      const item = document.createElement("div");
      item.className = "player-setup-item";

      const top = document.createElement("div");
      top.className = "player-setup-top";

      const badge = document.createElement("span");
      badge.className = "player-num-badge";
      badge.style.backgroundColor = tokenMeta.color;
      badge.textContent = `P${i + 1}`;

      const input = document.createElement("input");
      input.type = "text";
      input.className = "player-name-input";
      input.maxLength = 12;
      input.value = cfg.name;
      input.placeholder = `プレイヤー${i + 1}`;
      input.setAttribute("aria-label", `プレイヤー${i + 1}の名前`);
      input.addEventListener("input", (e) => {
        cfg.name = e.target.value;
      });

      top.append(badge, input);

      const iconGrid = document.createElement("div");
      iconGrid.className = "icon-choice-grid";

      TOKEN_ORDER.forEach((tid) => {
        const meta = getTokenMeta(tid);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `icon-choice-btn${cfg.tokenId === tid ? " selected" : ""}`;
        btn.setAttribute("aria-label", `プレイヤー${i + 1}のアイコン: ${meta.name}`);
        btn.innerHTML = `
          <span class="choice-svg-wrap">${meta.svg}</span>
          <span>${meta.name}</span>
        `;
        btn.addEventListener("click", () => {
          if (cfg.tokenId === tid) return;
          // 他のプレイヤーが使っているアイコンなら自動で入れ替える
          const other = state.setupConfigs.find((c, idx) => idx !== i && c.tokenId === tid);
          if (other) {
            other.tokenId = cfg.tokenId;
          }
          cfg.tokenId = tid;
          renderSetupPlayers();
        });
        iconGrid.appendChild(btn);
      });

      item.append(top, iconGrid);
      playerSetupList.appendChild(item);
    }
  }

  // =========================================================
  // 盤面描画 (0〜40マスを蛇行配置)
  // =========================================================
  function getTileLayoutInfo(tileIndex, isCompact) {
    const cols = isCompact ? 4 : 7;
    const row = Math.floor(tileIndex / cols);
    const offsetInRow = tileIndex % cols;
    const isEvenRow = row % 2 === 0;
    const col = isEvenRow ? offsetInRow : cols - 1 - offsetInRow;

    let dir = "";
    if (tileIndex < TOTAL_TILES) {
      if (offsetInRow === cols - 1) {
        dir = "↓";
      } else {
        dir = isEvenRow ? "→" : "←";
      }
    }

    return { row: row + 1, col: col + 1, dir };
  }

  function renderBoard() {
    const isCompact = window.innerWidth <= 700;
    boardGrid.innerHTML = "";

    for (let i = 0; i <= TOTAL_TILES; i++) {
      const tile = document.createElement("div");
      tile.className = "board-tile";
      tile.dataset.tile = String(i);

      if (i === 0) {
        tile.classList.add("tile-start");
      } else if (i === TOTAL_TILES) {
        tile.classList.add("tile-goal");
      } else if (EVENT_TILES.includes(i)) {
        tile.classList.add("tile-event");
      } else if (i % 3 === 0) {
        tile.classList.add("tile-alt");
      }

      const layout = getTileLayoutInfo(i, isCompact);
      tile.style.gridRow = String(layout.row);
      if (i === TOTAL_TILES) {
        tile.style.gridColumn = isCompact ? "1 / span 4" : "1 / span 2";
      } else {
        tile.style.gridColumn = String(layout.col);
      }

      const header = document.createElement("div");
      header.className = "tile-header";

      const numBadge = document.createElement("span");
      numBadge.className = "tile-number";
      numBadge.textContent = i === 0 ? "0" : i === TOTAL_TILES ? "30" : `${i}`;

      const dirSpan = document.createElement("span");
      dirSpan.className = "tile-dir";
      dirSpan.textContent = layout.dir;

      header.append(numBadge, dirSpan);
      tile.appendChild(header);

      if (i === 0) {
        const label = document.createElement("div");
        label.className = "tile-label";
        label.textContent = "START";
        tile.appendChild(label);
      } else if (i === TOTAL_TILES) {
        const label = document.createElement("div");
        label.className = "tile-label";
        label.textContent = "🚩 ゴール城！";
        tile.appendChild(label);
      } else if (EVENT_TILES.includes(i)) {
        const label = document.createElement("div");
        label.className = "tile-label";
        label.innerHTML = `<span class="tile-q-mark">?</span><span>ハテナ</span>`;
        tile.appendChild(label);
      }

      const tokensBox = document.createElement("div");
      tokensBox.className = "tile-tokens";
      tile.appendChild(tokensBox);

      boardGrid.appendChild(tile);
    }

    renderTokens();
  }

  function renderTokens() {
    document.querySelectorAll(".tile-tokens").forEach((box) => {
      box.innerHTML = "";
    });

    const currentPlayer = state.players[state.turnIndex];

    state.players.forEach((p) => {
      const tileEl = boardGrid.querySelector(`.board-tile[data-tile="${p.pos}"]`);
      if (!tileEl) return;
      const tokensBox = tileEl.querySelector(".tile-tokens");
      const meta = getTokenMeta(p.tokenId);

      const token = document.createElement("div");
      token.className = "player-token";
      if (!state.gameOver && currentPlayer && p.id === currentPlayer.id) {
        token.classList.add("active-token");
      }
      token.style.backgroundColor = meta.bg;
      token.style.borderColor = meta.color;
      token.title = `${p.name}（${meta.name} / ${p.pos}マス目）`;
      token.innerHTML = meta.svg;

      const badge = document.createElement("span");
      badge.className = "token-badge";
      badge.style.backgroundColor = meta.color;
      badge.textContent = String(p.id + 1);
      token.appendChild(badge);

      tokensBox.appendChild(token);
    });
  }

  function highlightTile(tileIndex) {
    document.querySelectorAll(".board-tile.tile-highlight").forEach((el) => {
      el.classList.remove("tile-highlight");
    });
    const target = boardGrid.querySelector(`.board-tile[data-tile="${tileIndex}"]`);
    if (target) target.classList.add("tile-highlight");
  }

  // =========================================================
  // ステータス・順位・残りマス更新
  // =========================================================
  function getSortedStandings() {
    return [...state.players].sort((a, b) => {
      if (b.pos !== a.pos) return b.pos - a.pos;
      return a.id - b.id;
    });
  }

  function setKeypadDisabled(disabled) {
    diceNumButtons.forEach((btn) => {
      btn.disabled = disabled;
    });
  }

  function updateHUD() {
    const current = state.players[state.turnIndex];
    if (!current) return;

    const currentMeta = getTokenMeta(current.tokenId);
    const remaining = Math.max(0, TOTAL_TILES - current.pos);

    roundDisplay.textContent = `ROUND ${state.round}`;
    turnAvatar.innerHTML = currentMeta.svg;
    turnPlayerName.textContent = current.name;
    turnBanner.style.borderColor = currentMeta.color;
    bonusTag.classList.toggle("hidden", !state.isBonusTurn);

    currentTokenPreview.innerHTML = currentMeta.svg;
    currentTokenPreview.style.backgroundColor = currentMeta.bg;
    currentTokenPreview.style.borderColor = currentMeta.color;
    sidebarPlayerName.textContent = `${current.name}（${currentMeta.name}）`;
    sidebarPlayerPos.textContent = `現在 ${current.pos}マス（あと ${remaining}マス）`;

    setKeypadDisabled(state.isBusy || state.gameOver);

    // このラウンドのターン順チップ
    nextTurnStrip.innerHTML = "";
    state.players.forEach((p, idx) => {
      const pMeta = getTokenMeta(p.tokenId);
      const chip = document.createElement("span");
      chip.className = "turn-chip";
      if (idx === state.turnIndex) chip.classList.add("is-now");
      else if (idx < state.turnIndex) chip.classList.add("is-done");
      chip.innerHTML = `<span class="turn-chip-icon">${pMeta.svg}</span>`;
      const nameSpan = document.createElement("span");
      nameSpan.textContent = p.name;
      chip.appendChild(nameSpan);
      nextTurnStrip.appendChild(chip);
    });

    // 順位表＋残りマス数
    const standings = getSortedStandings();
    rankingList.innerHTML = "";
    let prevPos = null;
    let displayRank = 0;

    standings.forEach((p, idx) => {
      if (p.pos !== prevPos) {
        displayRank = idx + 1;
        prevPos = p.pos;
      }

      const pMeta = getTokenMeta(p.tokenId);
      const rem = Math.max(0, TOTAL_TILES - p.pos);

      const li = document.createElement("li");
      li.className = "ranking-item";
      if (p.id === current.id && !state.gameOver) li.classList.add("is-current");

      const rankBadge = document.createElement("span");
      rankBadge.className = `rank-num${displayRank <= 3 ? ` rank-${displayRank}` : ""}`;
      rankBadge.textContent = `${displayRank}`;

      const dot = document.createElement("span");
      dot.className = "rank-dot";
      dot.style.backgroundColor = pMeta.bg;
      dot.style.borderColor = pMeta.color;
      dot.innerHTML = pMeta.svg;

      const name = document.createElement("span");
      name.className = "rank-name";
      name.textContent = p.name;

      const posWrap = document.createElement("div");
      posWrap.className = "rank-pos-wrap";
      const pos = document.createElement("span");
      pos.className = "rank-pos";
      pos.textContent = `${p.pos}/${TOTAL_TILES}マス`;
      const remEl = document.createElement("span");
      remEl.className = "rank-rem";
      remEl.textContent = rem === 0 ? "ゴール！" : `あと${rem}マス`;
      posWrap.append(pos, remEl);

      li.append(rankBadge, dot, name, posWrap);
      rankingList.appendChild(li);
    });

    renderTokens();
  }

  // =========================================================
  // ゲーム開始・リセット
  // =========================================================
  function startNewGame(fromExistingPlayers = false) {
    if (!fromExistingPlayers) {
      state.players = [];
      for (let i = 0; i < PLAYER_COUNT; i++) {
        const cfg = state.setupConfigs[i];
        const cleanName = (cfg.name || "").trim() || `プレイヤー${i + 1}`;
        state.players.push({
          id: i,
          name: cleanName,
          tokenId: cfg.tokenId,
          pos: 0,
        });
      }
    } else {
      state.players.forEach((p) => {
        p.pos = 0;
      });
    }

    state.round = 1;
    state.turnIndex = 0;
    state.isBonusTurn = false;
    state.isBusy = false;
    state.gameOver = false;
    state.pendingEventAction = null;
    state.pendingVsContext = null;

    eventLog.innerHTML = "";
    diceResultText.textContent = `${state.players[0].name} さんの番！出た目の数字を押してね`;

    hideAllModals();
    setupScreen.classList.remove("active");
    gameScreen.classList.add("active");

    SoundFX.coin();
    renderBoard();
    updateHUD();
    addLog(`🚩 ぼうけんスタート！ 4人で全${TOTAL_TILES}マスのゴール城を目指そう！`);
  }

  function hideAllModals() {
    eventModal.classList.add("hidden");
    minigameModal.classList.add("hidden");
    vsModal.classList.add("hidden");
    victoryModal.classList.add("hidden");
  }

  function returnToSetup() {
    hideAllModals();
    gameScreen.classList.remove("active");
    setupScreen.classList.add("active");
    renderSetupPlayers();
  }

  // =========================================================
  // 移動アニメーション & ターン進行
  // =========================================================
  async function animatePlayerSteps(player, steps) {
    const target = Math.min(TOTAL_TILES, player.pos + steps);
    let stepCount = 0;
    while (player.pos < target) {
      player.pos += 1;
      stepCount += 1;
      SoundFX.step(stepCount);
      renderTokens();
      highlightTile(player.pos);
      updateHUD();
      await sleep(190);
    }
  }

  function checkVictory() {
    const winners = state.players.filter((p) => p.pos >= TOTAL_TILES);
    if (winners.length === 0) return false;

    state.gameOver = true;
    state.isBusy = true;
    updateHUD();

    SoundFX.victory();
    const championNames = winners
      .map((w) => `${w.name}（${getTokenMeta(w.tokenId).name}）`)
      .join(" & ");

    playCutin({
      type: "goal",
      title: "GOAL!",
      subHtml: `${championNames} 優勝おめでとう！`,
      deco: "👑🎉👑",
      duration: 1900,
      confettiCount: 110,
    }).then(() => {
      state.isBusy = false;
      updateHUD();

      const standings = getSortedStandings();
      victoryTitle.textContent = `${championNames} 優勝！`;
      victorySubtitle.textContent = `ROUND ${state.round} でゴール城に到達！おめでとうございます！`;

      finalStandings.innerHTML = "";
      let prevPos = null;
      let rank = 0;
      standings.forEach((p, idx) => {
        if (p.pos !== prevPos) {
          rank = idx + 1;
          prevPos = p.pos;
        }
        const pMeta = getTokenMeta(p.tokenId);
        const rem = Math.max(0, TOTAL_TILES - p.pos);

        const row = document.createElement("div");
        row.className = `final-row${rank === 1 ? " winner" : ""}`;
        row.innerHTML = `
          <span class="rank-num${rank <= 3 ? ` rank-${rank}` : ""}">${rank}</span>
          <span class="rank-dot" style="background:${pMeta.bg};border-color:${pMeta.color}">${pMeta.svg}</span>
          <span class="rank-name"></span>
          <span class="rank-pos">${p.pos}/${TOTAL_TILES}マス（${rem === 0 ? "ゴール！" : `あと${rem}マス`}）</span>
        `;
        row.querySelector(".rank-name").textContent = `${p.name}（${pMeta.name}）`;
        finalStandings.appendChild(row);
      });

      addLog(`👑 ${championNames} がゴール城（${TOTAL_TILES}マス）に到達し優勝！`, "goal");
      victoryModal.classList.remove("hidden");
    });

    return true;
  }

  function advanceTurnOrRound() {
    if (state.gameOver) return;

    state.isBonusTurn = false;
    state.turnIndex += 1;

    if (state.turnIndex >= state.players.length) {
      // 4人全員のターン終了 → ミニゲームタイム！
      openMinigameModal();
      return;
    }

    state.isBusy = false;
    diceResultText.textContent = `${state.players[state.turnIndex].name} さんの番！出た目の数字を押してね`;
    updateHUD();
  }

  // =========================================================
  // リアルサイコロ出目入力処理（1〜6ボタン）
  // =========================================================
  async function handleDiceNumberInput(roll, clickedBtn) {
    if (state.isBusy || state.gameOver) return;
    state.isBusy = true;
    setKeypadDisabled(true);

    clickedBtn.classList.add("is-picked");
    const player = state.players[state.turnIndex];
    const meta = getTokenMeta(player.tokenId);

    SoundFX.coin();
    diceResultText.textContent = `出目「${roll}」！ ${player.name} が ${roll}マス進みます！`;
    addLog(`🎲 ${player.name}（${meta.name}）のリアルサイコロ：出目「${roll}」！`);

    await sleep(220);
    clickedBtn.classList.remove("is-picked");

    await animatePlayerSteps(player, roll);

    if (checkVictory()) return;

    if (EVENT_TILES.includes(player.pos)) {
      triggerEventTile(player);
      return;
    }

    finishMoveAfterStep(player, true);
  }

  function finishMoveAfterStep(player, triggerVsCheck = false) {
    if (triggerVsCheck) {
      runVsQueue(buildCollisionQueue([player.pos]), () => advanceTurnOrRound());
      return;
    }
    advanceTurnOrRound();
  }

  diceNumButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const roll = Number(btn.dataset.roll);
      if (roll >= 1 && roll <= 6) {
        handleDiceNumberInput(roll, btn);
      }
    });
  });

  // =========================================================
  // ハテナマス（イベントマス）処理（3種類ランダム）
  // =========================================================
  function triggerEventTile(player) {
    SoundFX.event();
    const eventType = Math.floor(Math.random() * 3);
    state.pendingEventAction = null;

    if (eventType === 0) {
      // 1. 先頭に合流！
      const maxPos = Math.max(...state.players.map((p) => p.pos));
      const othersMaxPos = Math.max(
        ...state.players.filter((p) => p.id !== player.id).map((p) => p.pos)
      );

      eventModalIcon.textContent = "🚀";
      eventModalTitle.textContent = "先頭に合流！";

      if (player.pos >= maxPos && player.pos > othersMaxPos) {
        eventModalDesc.textContent = `${player.name} さんは現在単独1位！先頭をキープしてそのまま続行です！`;
        addLog(`❓ [ハテナマス] ${player.name}：先頭に合流！（すでに1位のため維持）`, "event");
      } else if (player.pos === maxPos) {
        eventModalDesc.textContent = `${player.name} さんは現在トップタイ！そのままの位置で続行です！`;
        addLog(`❓ [ハテナマス] ${player.name}：先頭に合流！（トップタイのため維持）`, "event");
      } else {
        const leader = state.players.find((p) => p.pos === maxPos);
        const targetPos = Math.max(player.pos, maxPos - 1);
        if (targetPos > player.pos) {
          player.pos = targetPos;
          renderTokens();
          highlightTile(player.pos);
          updateHUD();
          eventModalDesc.textContent = `1位の ${leader.name}（${maxPos}マス）の1マス後ろ、${targetPos}マス目に一気にワープしました！`;
          addLog(`🚀 [ハテナマス] ${player.name} が「先頭に合流！」で ${targetPos}マスへワープ！`, "event");
        } else {
          eventModalDesc.textContent = `すでに1位（${maxPos}マス）のすぐ1マス後ろにいます！そのまま続行！`;
          addLog(`❓ [ハテナマス] ${player.name}：すでに1位の1マス後ろ！`, "event");
        }
      }
      state.pendingEventAction = () => advanceTurnOrRound();
    } else if (eventType === 1) {
      // 2. みんなで前進！
      eventModalIcon.textContent = "🤝";
      eventModalTitle.textContent = "みんなで前進！";
      state.players.forEach((p) => {
        p.pos = Math.min(TOTAL_TILES, p.pos + 1);
      });
      renderTokens();
      updateHUD();
      eventModalDesc.textContent = "パーティーの絆パワー！参加者全員が仲良く「＋1マス」進みました！";
      addLog("🤝 [ハテナマス] みんなで前進！全員が＋1マス進んだ！", "event");

      state.pendingEventAction = () => {
        if (!checkVictory()) {
          advanceTurnOrRound();
        }
      };
    } else {
      // 3. ボーナスサイコロ！
      eventModalIcon.textContent = "🎲✨";
      eventModalTitle.textContent = "ボーナスサイコロ！";
      eventModalDesc.textContent = `ラッキー！ ${player.name} さんはリアルサイコロをもう1回振って、出た目を入力できます！`;
      addLog(`🎲✨ [ハテナマス] ${player.name} が「ボーナスサイコロ！」を獲得！`, "event");

      state.pendingEventAction = () => {
        state.isBonusTurn = true;
        state.isBusy = false;
        diceResultText.textContent = `ボーナス！ ${player.name} さん、もう1回振って出目を入力しよう！`;
        updateHUD();
      };
    }

    const eventLabel = eventModalTitle.textContent;
    playCutin({
      type: "event",
      title: "EVENT!",
      subHtml: `${eventModalIcon.textContent} ${eventLabel}`,
      deco: "❓✨❓",
      duration: 1550,
    }).then(() => {
      eventModal.classList.remove("hidden");
    });
  }

  eventConfirmBtn.addEventListener("click", () => {
    eventModal.classList.add("hidden");
    const action = state.pendingEventAction;
    state.pendingEventAction = null;
    if (action) action();
  });

  // =========================================================
  // ラウンド終了後 ミニゲームタイム（リアル抽選連動）
  // =========================================================
  function openMinigameModal() {
    SoundFX.minigame();

    minigameRoundBadge.textContent = `🎉 ROUND ${state.round} 終了！`;
    minigameWinnerList.innerHTML = "";

    state.players.forEach((p) => {
      const pMeta = getTokenMeta(p.tokenId);
      const label = document.createElement("label");
      label.className = "winner-option";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = String(p.id);
      checkbox.addEventListener("change", () => {
        label.classList.toggle("checked", checkbox.checked);
      });

      const avatar = document.createElement("span");
      avatar.className = "winner-avatar";
      avatar.style.backgroundColor = pMeta.bg;
      avatar.style.borderColor = pMeta.color;
      avatar.innerHTML = pMeta.svg;

      const name = document.createElement("span");
      name.className = "winner-name";
      name.textContent = `${p.name}（${pMeta.name}）`;

      label.append(checkbox, avatar, name);
      minigameWinnerList.appendChild(label);
    });

    playCutin({
      type: "minigame",
      title: "MINIGAME TIME!",
      subHtml: `ROUND ${state.round} 終了！みんなでミニゲーム！`,
      deco: "⭐ 🍄 ⭐",
      duration: 1650,
      confettiCount: 55,
    }).then(() => {
      minigameModal.classList.remove("hidden");
    });
  }

  minigameSubmitBtn.addEventListener("click", async () => {
    const checkedIds = Array.from(
      minigameWinnerList.querySelectorAll('input[type="checkbox"]:checked')
    ).map((cb) => Number(cb.value));

    minigameModal.classList.add("hidden");

    const winners = state.players.filter((p) => checkedIds.includes(p.id));

    if (winners.length > 0) {
      const names = winners
        .map((w) => `${w.name}（${getTokenMeta(w.tokenId).name}）`)
        .join("、");
      addLog(
        `⭐ [ミニゲーム勝者] ${names} に報酬 ＋${MINIGAME_REWARD_STEPS}マス！`,
        "minigame"
      );
      diceResultText.textContent = `⭐ ${names} が ＋${MINIGAME_REWARD_STEPS}マス進んでいます！`;

      for (let s = 0; s < MINIGAME_REWARD_STEPS; s++) {
        winners.forEach((w) => {
          w.pos = Math.min(TOTAL_TILES, w.pos + 1);
        });
        SoundFX.step(s + 1);
        renderTokens();
        updateHUD();
        await sleep(200);
      }

      if (checkVictory()) return;
    } else {
      addLog(`🎮 [ミニゲーム] 引き分け（勝者なし）で次のラウンドへ！`, "minigame");
    }

    // ミニゲーム報酬による移動では VSゲームを発生させずに次のラウンドへ進む
    state.round += 1;
    state.turnIndex = 0;
    state.isBonusTurn = false;
    state.isBusy = false;
    diceResultText.textContent = `ROUND ${state.round} スタート！ ${state.players[0].name} さんの出た目を入力してね`;
    updateHUD();
  });

  // =========================================================
  // VSバトル（同じマス停止時の直接対決）
  // =========================================================
  function getVsPlayersAt(tilePos) {
    if (tilePos <= 0 || tilePos >= TOTAL_TILES) return [];
    return state.players.filter((p) => p.pos === tilePos);
  }

  function buildCollisionQueue(candidateTiles) {
    const unique = [...new Set(candidateTiles)];
    return unique.filter((pos) => getVsPlayersAt(pos).length >= 2);
  }

  function runVsQueue(queue, onAllDone) {
    if (state.gameOver) return;
    if (queue.length === 0) {
      if (onAllDone) onAllDone();
      return;
    }

    const tilePos = queue.shift();
    const fighters = getVsPlayersAt(tilePos);
    if (fighters.length < 2) {
      runVsQueue(queue, onAllDone);
      return;
    }

    SoundFX.vs();
    highlightTile(tilePos);

    const fighterNames = fighters.map((p) => p.name).join(" と ");
    vsTileBadge.textContent = `⚔️ ${tilePos}マス目で激突！`;
    vsMatchupText.textContent = `${fighterNames} が同じマスで遭遇！`;
    diceResultText.textContent = `⚔️ ${fighterNames} がVSバトル中！`;
    addLog(`⚔️ [VSバトル] ${tilePos}マス目で ${fighterNames} がVSバトル！`, "vs");

    vsWinnerList.innerHTML = "";
    fighters.forEach((p) => {
      const pMeta = getTokenMeta(p.tokenId);
      const label = document.createElement("label");
      label.className = "winner-option";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = String(p.id);
      checkbox.addEventListener("change", () => {
        label.classList.toggle("checked", checkbox.checked);
      });

      const avatar = document.createElement("span");
      avatar.className = "winner-avatar";
      avatar.style.backgroundColor = pMeta.bg;
      avatar.style.borderColor = pMeta.color;
      avatar.innerHTML = pMeta.svg;

      const name = document.createElement("span");
      name.className = "winner-name";
      name.textContent = `${p.name}（${pMeta.name}）`;

      label.append(checkbox, avatar, name);
      vsWinnerList.appendChild(label);
    });

    const fighterSubHtml = fighters
      .map((p) => {
        const meta = getTokenMeta(p.tokenId);
        return `<span><span class="cutin-sub-icon">${meta.svg}</span> ${p.name}</span>`;
      })
      .join(" <span>VS</span> ");

    state.pendingVsContext = { fighters, tilePos, queue, onAllDone };
    playCutin({
      type: "vs",
      title: "VS BATTLE!",
      subHtml: fighterSubHtml,
      deco: "⚔️ 🔥 ⚔️",
      duration: 1700,
    }).then(() => {
      vsModal.classList.remove("hidden");
    });
  }

  vsSubmitBtn.addEventListener("click", async () => {
    const ctx = state.pendingVsContext;
    state.pendingVsContext = null;
    vsModal.classList.add("hidden");
    if (!ctx) return;

    const checkedIds = Array.from(
      vsWinnerList.querySelectorAll('input[type="checkbox"]:checked')
    ).map((cb) => Number(cb.value));

    const winners = ctx.fighters.filter((p) => checkedIds.includes(p.id));

    if (winners.length > 0) {
      const winnerNames = winners
        .map((w) => `${w.name}（${getTokenMeta(w.tokenId).name}）`)
        .join("、");
      winners.forEach((w) => {
        w.pos = Math.min(TOTAL_TILES, w.pos + VS_REWARD_STEPS);
      });
      SoundFX.step(2);
      renderTokens();
      updateHUD();
      addLog(
        `🏆 [VSバトル勝者] ${winnerNames} が勝利し ＋${VS_REWARD_STEPS}マス進んだ！`,
        "vs"
      );
      await sleep(220);

      if (checkVictory()) return;
    } else {
      addLog(`⚔️ [VSバトル] 引き分けで決着！移動なしで続行！`, "vs");
    }

    // VSゲームの報酬移動では再度のVSゲームを発生させず、残りのキューまたは元のターン進行へ戻る
    runVsQueue(ctx.queue, ctx.onAllDone);
  });

  // =========================================================
  // イベントリスナー登録
  // =========================================================
  startGameBtn.addEventListener("click", () => startNewGame(false));

  soundToggleBtn.addEventListener("click", () => {
    const on = SoundFX.toggle();
    soundToggleBtn.textContent = on ? "🔊 効果音 ON" : "🔇 効果音 OFF";
  });

  resetGameBtn.addEventListener("click", () => {
    if (state.isBusy) return;
    returnToSetup();
  });

  playAgainSameBtn.addEventListener("click", () => startNewGame(true));
  backToSetupBtn.addEventListener("click", returnToSetup);

  openRulesBtn.addEventListener("click", () => {
    SoundFX.coin();
    rulesModal.classList.remove("hidden");
  });

  closeRulesBtn.addEventListener("click", () => {
    rulesModal.classList.add("hidden");
  });

  rulesModal.addEventListener("click", (e) => {
    if (e.target === rulesModal) {
      rulesModal.classList.add("hidden");
    }
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (gameScreen.classList.contains("active")) {
        renderBoard();
      }
    }, 150);
  });

  // 初期化
  initSetupConfigs();
  renderSetupPlayers();
})();
