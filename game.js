(() => {
  "use strict";

  // =========================================================
  // 定数・設定データ
  // =========================================================
  const TOTAL_TILES = 30;
  const EVENT_TILES = [8, 16, 23];
  const MINIGAME_REWARD_STEPS = 3;

  const AVATAR_CHOICES = ["🦊", "🐼", "🐸", "🐰", "🦁", "🐧", "🦄", "🐙", "🐯", "🐨"];
  const COLOR_CHOICES = [
    "#ff5964",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#f97316",
  ];
  const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  // 14種類のリアルミニゲームお題
  const MINIGAMES = [
    {
      category: "じゃんけん",
      icon: "✊✌️🖐️",
      title: "全員で一斉にじゃんけん！",
      desc: "「じゃんけんポン！」で全員一斉に出そう。勝ち残った人（あいこが続いたら再戦！）が勝者！（複数可）",
    },
    {
      category: "体内時計",
      icon: "⏱️",
      title: "10秒ぴったり止めろ！",
      desc: "スマホのストップウォッチを見ずに目を閉じてスタートし、10秒だと思う瞬間にストップ！一番10.00秒に近い人が勝者！",
    },
    {
      category: "スピード探し",
      icon: "🔴",
      title: "お題：「赤いもの」早タッチ！",
      desc: "周りにある「赤いもの」（服や小物でもOK）を一番早く触って「タッチ！」と言えた人が勝者！",
    },
    {
      category: "言葉あそび",
      icon: "🗣️",
      title: "古今東西ゲーム！",
      desc: "お題（例：「果物」「都道府県」「動物」）を1つ決めてテンポよく順番に回答！最後まで残った人が勝者！",
    },
    {
      category: "にらめっこ",
      icon: "😜",
      title: "全員でにらめっこ対決！",
      desc: "みんなの顔を見合わせて変顔スタート！先に笑ってしまった人から脱落。最後まで真顔をキープできた人が勝者！",
    },
    {
      category: "以心伝心",
      icon: "🧘",
      title: "ポーズ一致ゲーム！",
      desc: "お題（例：「野球」「猫」「スーパーヒーロー」）でせーのでポーズ！一番多かったポーズと同じだった全員が勝者！",
    },
    {
      category: "スピード探し",
      icon: "⭕",
      title: "お題：「丸いもの」早タッチ！",
      desc: "部屋や持ち物の中から「丸いもの」を一番早く見つけて指さした（または触った）人が勝者！",
    },
    {
      category: "バランス",
      icon: "🦩",
      title: "目を閉じて片足立ちバトル！",
      desc: "全員で目を閉じて片足立ちスタート！足がついたり目を開けたら脱落。最後まで残った人が勝者！",
    },
    {
      category: "心理戦",
      icon: "👍",
      title: "指スマ（いっせーのーせ）大会！",
      desc: "みんなで親指を構えて一斉に「いっせーのーせ！」順番に宣言して、一番早く両手を抜けた人が勝者！",
    },
    {
      category: "肺活量",
      icon: "📢",
      title: "「あーー」一息ロングチャレンジ！",
      desc: "せーので息を吸い、「あーー」と一番長く声を出し続けられた人が勝者！（小声でもOK）",
    },
    {
      category: "滑舌",
      icon: "👅",
      title: "早口言葉リレー！",
      desc: "「東京特許許可局」を順番に3回連続で言おう！一番噛まずにスムーズに言えた人（または全員クリアなら一番速い人）が勝者！",
    },
    {
      category: "禁句トーク",
      icon: "🚫",
      title: "30秒カタカナ禁止トーク！",
      desc: "テーマ「今日の朝ごはん・好きな食べ物」で順番に一言ずつトーク。カタカナ語を言ったらアウト！耐えた人全員が勝者！",
    },
    {
      category: "脳トレ",
      icon: "✍️",
      title: "左右別々お絵かきチャレンジ！",
      desc: "空中で「右手で三角△」「左手で四角□」を同時に10秒描こう！一番きれいに描けた人をみんなの投票で決定！",
    },
    {
      category: "トーク投票",
      icon: "👉",
      title: "せーので指差し！「一番○○そうな人」",
      desc: "お題「無人島で一番生き残りそうな人」でせーので指差し！一番多く票を集めた人が勝者！",
    },
  ];

  // =========================================================
  // サウンド (Web Audio API)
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

    function playTone(freq, duration = 0.08, type = "sine", volume = 0.12, delay = 0) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    return {
      isEnabled: () => enabled,
      toggle: () => {
        enabled = !enabled;
        return enabled;
      },
      diceTick: () => playTone(440 + Math.random() * 240, 0.045, "triangle", 0.08),
      step: (idx = 0) => playTone(520 + idx * 35, 0.07, "sine", 0.11),
      event: () => {
        playTone(523.25, 0.1, "triangle", 0.13, 0);
        playTone(659.25, 0.1, "triangle", 0.13, 0.09);
        playTone(783.99, 0.18, "triangle", 0.15, 0.18);
      },
      minigame: () => {
        [523, 587, 659, 784, 1046].forEach((f, i) => playTone(f, 0.11, "square", 0.06, i * 0.07));
      },
      victory: () => {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          playTone(f, 0.22, "triangle", 0.15, i * 0.12)
        );
      },
    };
  })();

  // =========================================================
  // ゲーム状態
  // =========================================================
  const state = {
    playerCount: 4,
    setupConfigs: [],
    players: [],
    round: 1,
    turnIndex: 0,
    isBonusTurn: false,
    isBusy: false,
    gameOver: false,
    minigameDeck: [],
    currentMinigame: null,
    pendingEventAction: null,
  };

  // =========================================================
  // DOM要素
  // =========================================================
  const setupScreen = document.getElementById("setup-screen");
  const gameScreen = document.getElementById("game-screen");
  const playerSetupList = document.getElementById("player-setup-list");
  const countButtons = document.querySelectorAll(".count-btn");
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
  const diceBox = document.getElementById("dice-box");
  const diceFace = document.getElementById("dice-face");
  const diceResultText = document.getElementById("dice-result-text");
  const rollDiceBtn = document.getElementById("roll-dice-btn");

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
  const minigameCategory = document.getElementById("minigame-category");
  const minigameIcon = document.getElementById("minigame-icon");
  const minigameTitle = document.getElementById("minigame-title");
  const minigameDesc = document.getElementById("minigame-desc");
  const rerollMinigameBtn = document.getElementById("reroll-minigame-btn");
  const minigameWinnerList = document.getElementById("minigame-winner-list");
  const minigameSubmitBtn = document.getElementById("minigame-submit-btn");

  const victoryModal = document.getElementById("victory-modal");
  const victoryTitle = document.getElementById("victory-title");
  const victorySubtitle = document.getElementById("victory-subtitle");
  const finalStandings = document.getElementById("final-standings");
  const playAgainSameBtn = document.getElementById("play-again-same-btn");
  const backToSetupBtn = document.getElementById("back-to-setup-btn");
  const confettiLayer = document.getElementById("confetti-layer");

  // =========================================================
  // ユーティリティ
  // =========================================================
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function addLog(message, type = "normal") {
    const li = document.createElement("li");
    if (type !== "normal") li.classList.add(`log-${type}`);
    li.textContent = message;
    eventLog.prepend(li);
  }

  function launchConfetti(count = 65) {
    const colors = ["#ff5964", "#ffd166", "#2ec4b6", "#3b82f6", "#a855f7", "#fb7185"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      confettiLayer.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  // =========================================================
  // スタート画面ロジック
  // =========================================================
  function initSetupConfigs() {
    state.setupConfigs = Array.from({ length: 6 }, (_, i) => ({
      name: `プレイヤー${i + 1}`,
      icon: AVATAR_CHOICES[i % AVATAR_CHOICES.length],
      color: COLOR_CHOICES[i % COLOR_CHOICES.length],
    }));
  }

  function renderSetupPlayers() {
    playerSetupList.innerHTML = "";
    for (let i = 0; i < state.playerCount; i++) {
      const cfg = state.setupConfigs[i];
      const item = document.createElement("div");
      item.className = "player-setup-item";

      const top = document.createElement("div");
      top.className = "player-setup-top";

      const badge = document.createElement("span");
      badge.className = "player-num-badge";
      badge.style.backgroundColor = cfg.color;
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

      const pickerRow = document.createElement("div");
      pickerRow.className = "picker-row";

      const emojiPicker = document.createElement("div");
      emojiPicker.className = "emoji-picker";
      AVATAR_CHOICES.slice(0, 6).forEach((emoji) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `emoji-choice${cfg.icon === emoji ? " selected" : ""}`;
        btn.textContent = emoji;
        btn.addEventListener("click", () => {
          cfg.icon = emoji;
          renderSetupPlayers();
        });
        emojiPicker.appendChild(btn);
      });

      const colorPicker = document.createElement("div");
      colorPicker.className = "color-picker";
      COLOR_CHOICES.slice(0, 6).forEach((color) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `color-choice${cfg.color === color ? " selected" : ""}`;
        btn.style.backgroundColor = color;
        btn.setAttribute("aria-label", `色 ${color}`);
        btn.addEventListener("click", () => {
          cfg.color = color;
          renderSetupPlayers();
        });
        colorPicker.appendChild(btn);
      });

      pickerRow.append(emojiPicker, colorPicker);
      item.append(top, pickerRow);
      playerSetupList.appendChild(item);
    }
  }

  countButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.playerCount = Number(btn.dataset.count);
      countButtons.forEach((b) => b.classList.toggle("active", b === btn));
      renderSetupPlayers();
    });
  });

  // =========================================================
  // 盤面描画 (0〜30マスを蛇行配置)
  // =========================================================
  function getTileLayoutInfo(tileIndex, isCompact) {
    const cols = isCompact ? 4 : 8;
    const row = Math.floor(tileIndex / cols);
    const offsetInRow = tileIndex % cols;
    const isEvenRow = row % 2 === 0;
    const col = isEvenRow ? offsetInRow : cols - 1 - offsetInRow;

    // 進行方向の矢印記号
    let dir = "";
    if (tileIndex < TOTAL_TILES) {
      if (offsetInRow === cols - 1) {
        dir = "↓";
      } else {
        dir = isEvenRow ? "→" : "←";
      }
    }

    return { row: row + 1, col: col + 1, dir, isEvenRow };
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
      } else if (i % 2 === 1) {
        tile.classList.add("tile-alt");
      }

      const layout = getTileLayoutInfo(i, isCompact);
      tile.style.gridRow = String(layout.row);
      if (i === TOTAL_TILES) {
        // ゴールマスは最後の空きスペースに合わせて2列分広く表示
        if (isCompact) {
          // 4列レイアウト時: 28(col4), 29(col3), 30(col1-2)
          tile.style.gridColumn = "1 / span 2";
        } else {
          // 8列レイアウト時: 24(col8)..29(col3), 30(col1-2)
          tile.style.gridColumn = "1 / span 2";
        }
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
        label.textContent = "👑 ゴール！";
        tile.appendChild(label);
      } else if (EVENT_TILES.includes(i)) {
        const label = document.createElement("div");
        label.className = "tile-label";
        label.innerHTML = "<span>✨</span><span>イベント</span>";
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

      const token = document.createElement("div");
      token.className = "player-token";
      if (!state.gameOver && currentPlayer && p.id === currentPlayer.id) {
        token.classList.add("active-token");
      }
      token.style.backgroundColor = p.color;
      token.title = `${p.name} (${p.pos}マス目)`;
      token.textContent = p.icon;

      const badge = document.createElement("span");
      badge.className = "token-badge";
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
  // ステータス・順位・UI更新
  // =========================================================
  function getSortedStandings() {
    return [...state.players].sort((a, b) => {
      if (b.pos !== a.pos) return b.pos - a.pos;
      return a.id - b.id;
    });
  }

  function updateHUD() {
    const current = state.players[state.turnIndex];
    if (!current) return;

    roundDisplay.textContent = `ラウンド ${state.round}`;
    turnAvatar.textContent = current.icon;
    turnPlayerName.textContent = current.name;
    turnBanner.style.borderColor = current.color;
    bonusTag.classList.toggle("hidden", !state.isBonusTurn);

    currentTokenPreview.textContent = current.icon;
    currentTokenPreview.style.backgroundColor = current.color;
    sidebarPlayerName.textContent = current.name;
    sidebarPlayerPos.textContent = `現在 ${current.pos} / ${TOTAL_TILES} マス`;

    rollDiceBtn.disabled = state.isBusy || state.gameOver;

    // このラウンドのターン順チップ
    nextTurnStrip.innerHTML = "";
    state.players.forEach((p, idx) => {
      const chip = document.createElement("span");
      chip.className = "turn-chip";
      if (idx === state.turnIndex) chip.classList.add("is-now");
      else if (idx < state.turnIndex) chip.classList.add("is-done");
      chip.textContent = `${p.icon} ${p.name}`;
      nextTurnStrip.appendChild(chip);
    });

    // 順位表
    const standings = getSortedStandings();
    rankingList.innerHTML = "";
    let prevPos = null;
    let displayRank = 0;

    standings.forEach((p, idx) => {
      if (p.pos !== prevPos) {
        displayRank = idx + 1;
        prevPos = p.pos;
      }

      const li = document.createElement("li");
      li.className = "ranking-item";
      if (p.id === current.id && !state.gameOver) li.classList.add("is-current");

      const rankBadge = document.createElement("span");
      rankBadge.className = `rank-num${displayRank <= 3 ? ` rank-${displayRank}` : ""}`;
      rankBadge.textContent = `${displayRank}`;

      const dot = document.createElement("span");
      dot.className = "rank-dot";
      dot.style.backgroundColor = p.color;
      dot.textContent = p.icon;

      const name = document.createElement("span");
      name.className = "rank-name";
      name.textContent = p.name;

      const pos = document.createElement("span");
      pos.className = "rank-pos";
      pos.textContent = `${p.pos}マス`;

      li.append(rankBadge, dot, name, pos);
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
      for (let i = 0; i < state.playerCount; i++) {
        const cfg = state.setupConfigs[i];
        const cleanName = (cfg.name || "").trim() || `プレイヤー${i + 1}`;
        state.players.push({
          id: i,
          name: cleanName,
          icon: cfg.icon,
          color: cfg.color,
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
    state.minigameDeck = shuffleArray(MINIGAMES.map((_, idx) => idx));

    eventLog.innerHTML = "";
    diceFace.textContent = "🎲";
    diceResultText.textContent = "ボタンを押してサイコロを振ろう！";

    hideAllModals();
    setupScreen.classList.remove("active");
    gameScreen.classList.add("active");

    renderBoard();
    updateHUD();
    addLog(`🎉 ゲームスタート！ ${state.players.length}人で全${TOTAL_TILES}マスに挑戦！`);
  }

  function hideAllModals() {
    eventModal.classList.add("hidden");
    minigameModal.classList.add("hidden");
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
      await sleep(170);
    }
  }

  function checkVictory() {
    const winners = state.players.filter((p) => p.pos >= TOTAL_TILES);
    if (winners.length === 0) return false;

    state.gameOver = true;
    state.isBusy = false;
    updateHUD();

    SoundFX.victory();
    launchConfetti(85);

    const standings = getSortedStandings();
    const championNames = winners.map((w) => `${w.icon} ${w.name}`).join(" & ");
    victoryTitle.textContent = `${championNames} 優勝！`;
    victorySubtitle.textContent = `ラウンド ${state.round} でゴール到達！おめでとうございます！`;

    finalStandings.innerHTML = "";
    let prevPos = null;
    let rank = 0;
    standings.forEach((p, idx) => {
      if (p.pos !== prevPos) {
        rank = idx + 1;
        prevPos = p.pos;
      }
      const row = document.createElement("div");
      row.className = `final-row${rank === 1 ? " winner" : ""}`;
      row.innerHTML = `
        <span class="rank-num${rank <= 3 ? ` rank-${rank}` : ""}">${rank}</span>
        <span class="rank-dot" style="background:${p.color}">${p.icon}</span>
        <span class="rank-name"></span>
        <span class="rank-pos">${p.pos} / ${TOTAL_TILES}マス</span>
      `;
      row.querySelector(".rank-name").textContent = p.name;
      finalStandings.appendChild(row);
    });

    addLog(`👑 ${championNames} がゴール（${TOTAL_TILES}マス）に到達し優勝！`, "goal");
    victoryModal.classList.remove("hidden");
    return true;
  }

  function advanceTurnOrRound() {
    if (state.gameOver) return;

    state.isBonusTurn = false;
    state.turnIndex += 1;

    if (state.turnIndex >= state.players.length) {
      // 全員が1回ずつ振り終わった → ミニゲームタイム！
      openMinigameModal();
      return;
    }

    state.isBusy = false;
    diceResultText.textContent = `${state.players[state.turnIndex].name} の番！サイコロを振ろう！`;
    updateHUD();
  }

  // =========================================================
  // サイコロ処理
  // =========================================================
  async function handleRollDice() {
    if (state.isBusy || state.gameOver) return;
    state.isBusy = true;
    rollDiceBtn.disabled = true;

    const player = state.players[state.turnIndex];
    diceBox.classList.add("rolling");
    diceResultText.textContent = `${player.name} がサイコロを振っています...`;

    for (let i = 0; i < 8; i++) {
      const tempFace = DICE_FACES[Math.floor(Math.random() * 6)];
      diceFace.textContent = tempFace;
      SoundFX.diceTick();
      await sleep(65);
    }

    const roll = Math.floor(Math.random() * 6) + 1;
    diceBox.classList.remove("rolling");
    diceFace.textContent = DICE_FACES[roll - 1];
    diceResultText.textContent = `「${roll}」が出た！ ${roll}マス進みます！`;
    addLog(`🎲 ${player.icon} ${player.name} は「${roll}」を出した！`);

    await sleep(220);
    await animatePlayerSteps(player, roll);

    if (checkVictory()) return;

    if (EVENT_TILES.includes(player.pos)) {
      triggerEventTile(player);
      return;
    }

    advanceTurnOrRound();
  }

  // =========================================================
  // イベントマス処理（3種類ランダム）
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
        addLog(`✨ [イベント] ${player.name}：先頭に合流！（すでに1位のため現状維持）`, "event");
        state.pendingEventAction = () => advanceTurnOrRound();
      } else if (player.pos === maxPos) {
        eventModalDesc.textContent = `${player.name} さんは現在トップタイ！そのままの位置で続行です！`;
        addLog(`✨ [イベント] ${player.name}：先頭に合流！（トップタイのため現状維持）`, "event");
        state.pendingEventAction = () => advanceTurnOrRound();
      } else {
        const leader = state.players.find((p) => p.pos === maxPos);
        const targetPos = Math.max(player.pos, maxPos - 1);
        if (targetPos > player.pos) {
          player.pos = targetPos;
          renderTokens();
          highlightTile(player.pos);
          updateHUD();
          eventModalDesc.textContent = `1位の ${leader.name}（${maxPos}マス）の1マス後ろ、${targetPos}マス目に一気にワープしました！`;
          addLog(`🚀 [イベント] ${player.name} が「先頭に合流！」で ${targetPos}マスへワープ！`, "event");
        } else {
          eventModalDesc.textContent = `すでに1位（${maxPos}マス）のすぐ1マス後ろにいます！そのまま続行！`;
          addLog(`✨ [イベント] ${player.name}：すでに1位の1マス後ろ！`, "event");
        }
        state.pendingEventAction = () => advanceTurnOrRound();
      }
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
      addLog("🤝 [イベント] みんなで前進！全員が＋1マス進んだ！", "event");

      state.pendingEventAction = () => {
        if (!checkVictory()) {
          advanceTurnOrRound();
        }
      };
    } else {
      // 3. ボーナスサイコロ！
      eventModalIcon.textContent = "🎲✨";
      eventModalTitle.textContent = "ボーナスサイコロ！";
      eventModalDesc.textContent = `ラッキー！ ${player.name} さんはもう一度サイコロを振れます！`;
      addLog(`🎲✨ [イベント] ${player.name} が「ボーナスサイコロ！」を獲得！`, "event");

      state.pendingEventAction = () => {
        state.isBonusTurn = true;
        state.isBusy = false;
        diceResultText.textContent = `ボーナスターン！ ${player.name} さん、もう1回振ろう！`;
        updateHUD();
      };
    }

    eventModal.classList.remove("hidden");
  }

  eventConfirmBtn.addEventListener("click", () => {
    eventModal.classList.add("hidden");
    const action = state.pendingEventAction;
    state.pendingEventAction = null;
    if (action) action();
  });

  // =========================================================
  // ラウンド終了後 ミニゲームタイム
  // =========================================================
  function drawNextMinigame() {
    if (state.minigameDeck.length === 0) {
      state.minigameDeck = shuffleArray(MINIGAMES.map((_, idx) => idx));
    }
    const idx = state.minigameDeck.pop();
    state.currentMinigame = MINIGAMES[idx];
    minigameCategory.textContent = state.currentMinigame.category;
    minigameIcon.textContent = state.currentMinigame.icon;
    minigameTitle.textContent = state.currentMinigame.title;
    minigameDesc.textContent = state.currentMinigame.desc;
  }

  function openMinigameModal() {
    SoundFX.minigame();
    drawNextMinigame();

    minigameRoundBadge.textContent = `🎉 ラウンド ${state.round} 終了！`;
    minigameWinnerList.innerHTML = "";

    state.players.forEach((p) => {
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
      avatar.style.backgroundColor = p.color;
      avatar.textContent = p.icon;

      const name = document.createElement("span");
      name.className = "winner-name";
      name.textContent = p.name;

      label.append(checkbox, avatar, name);
      minigameWinnerList.appendChild(label);
    });

    minigameModal.classList.remove("hidden");
  }

  rerollMinigameBtn.addEventListener("click", () => {
    SoundFX.diceTick();
    drawNextMinigame();
  });

  minigameSubmitBtn.addEventListener("click", async () => {
    const checkedIds = Array.from(
      minigameWinnerList.querySelectorAll('input[type="checkbox"]:checked')
    ).map((cb) => Number(cb.value));

    minigameModal.classList.add("hidden");

    const winners = state.players.filter((p) => checkedIds.includes(p.id));

    if (winners.length > 0) {
      const names = winners.map((w) => `${w.icon}${w.name}`).join("、");
      addLog(
        `🏆 [ミニゲーム勝者] ${names} に報酬 ＋${MINIGAME_REWARD_STEPS}マス！`,
        "minigame"
      );
      diceResultText.textContent = `🏆 ${names} が ＋${MINIGAME_REWARD_STEPS}マス進んでいます！`;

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

    state.round += 1;
    state.turnIndex = 0;
    state.isBonusTurn = false;
    state.isBusy = false;
    diceFace.textContent = "🎲";
    diceResultText.textContent = `ラウンド ${state.round} スタート！ ${state.players[0].name} の番！`;
    updateHUD();
  });

  // =========================================================
  // イベントリスナー登録
  // =========================================================
  startGameBtn.addEventListener("click", () => startNewGame(false));
  rollDiceBtn.addEventListener("click", handleRollDice);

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
