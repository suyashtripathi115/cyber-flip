/* ============================================================================
   CYBER FLIP — Memory Card Arena (Pure Vanilla JavaScript)
   IWT Assignment-2 | HTML5, CSS3 & JavaScript
   ============================================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "cyber_flip_leaderboard_v1";

  const GRID_CONFIG = {
    easy:   { pairs: 6,  label: "4×3", className: "grid-easy" },
    medium: { pairs: 8,  label: "4×4", className: "grid-medium" },
    hard:   { pairs: 12, label: "6×4", className: "grid-hard" },
  };

  const THEMES = {
    tech: [
      { id: "cpu", icon: "💻", label: "CPU" },
      { id: "bot", icon: "🤖", label: "AI Bot" },
      { id: "bolt", icon: "⚡", label: "Power" },
      { id: "lock", icon: "🔐", label: "Cipher" },
      { id: "sat", icon: "📡", label: "Signal" },
      { id: "chip", icon: "🧠", label: "Neural" },
      { id: "bug", icon: "🐞", label: "Debug" },
      { id: "gear", icon: "⚙️", label: "Engine" },
      { id: "cloud", icon: "☁️", label: "Cloud" },
      { id: "key", icon: "🔑", label: "Token" },
      { id: "disc", icon: "💾", label: "Memory" },
      { id: "globe", icon: "🌐", label: "Web" },
    ],
    gaming: [
      { id: "pad", icon: "🎮", label: "Control" },
      { id: "sword", icon: "⚔️", label: "Arena" },
      { id: "shield", icon: "🛡️", label: "Armor" },
      { id: "trophy", icon: "🏆", label: "Booyah" },
      { id: "fire", icon: "🔥", label: "Streak" },
      { id: "bomb", icon: "💣", label: "Frag" },
      { id: "gem", icon: "💎", label: "Loot" },
      { id: "crown", icon: "👑", label: "MVP" },
      { id: "target", icon: "🎯", label: "Aim" },
      { id: "dice", icon: "🎲", label: "Crit" },
      { id: "heart", icon: "❤️", label: "Medkit" },
      { id: "potion", icon: "🧪", label: "Boost" },
    ],
    space: [
      { id: "rocket", icon: "🚀", label: "Launch" },
      { id: "ufo", icon: "🛸", label: "UFO" },
      { id: "planet", icon: "🪐", label: "Saturn" },
      { id: "alien", icon: "👾", label: "Invader" },
      { id: "star", icon: "🌟", label: "Nova" },
      { id: "moon", icon: "🌙", label: "Lunar" },
      { id: "comet", icon: "☄️", label: "Meteor" },
      { id: "scope", icon: "🔭", label: "Orbit" },
      { id: "astro", icon: "👨‍🚀", label: "Pilot" },
      { id: "earth", icon: "🌍", label: "Terra" },
      { id: "sun", icon: "☀️", label: "Solar" },
      { id: "galaxy", icon: "🌌", label: "Nebula" },
    ],
  };

  // ==================== 1. DOM ELEMENTS ====================
  const $ = (id) => document.getElementById(id);
  const dom = {
    setupScreen: $("setupScreen"),
    gameScreen: $("gameScreen"),
    setupForm: $("setupForm"),
    playerName: $("playerName"),
    nameError: $("nameError"),
    difficultySelect: $("difficultySelect"),
    diffError: $("diffError"),
    themeSelect: $("themeSelect"),
    themeError: $("themeError"),
    timeLimitInput: $("timeLimitInput"),
    timeError: $("timeError"),
    clearBoardBtn: $("clearBoardBtn"),
    leaderboardBody: $("leaderboardBody"),

    hudName: $("hudName"),
    hudMode: $("hudMode"),
    hudScore: $("hudScore"),
    hudStreak: $("hudStreak"),
    hudMoves: $("hudMoves"),
    timerBox: $("timerBox"),
    hudTimer: $("hudTimer"),
    muteBtn: $("muteBtn"),
    restartBtn: $("restartBtn"),
    lobbyBtn: $("lobbyBtn"),
    statusToast: $("statusToast"),
    cardGrid: $("cardGrid"),

    resultModal: $("resultModal"),
    resultTag: $("resultTag"),
    resultTitle: $("resultTitle"),
    starRating: $("starRating"),
    resultMsg: $("resultMsg"),
    resScore: $("resScore"),
    resMoves: $("resMoves"),
    resTime: $("resTime"),
    resStreak: $("resStreak"),
    playAgainBtn: $("playAgainBtn"),
    backLobbyBtn: $("backLobbyBtn"),
  };

  // ==================== 2. WEB AUDIO SOUND EFFECTS ====================
  const sfx = {
    ctx: null,
    muted: false,
    beep(freq, endFreq, dur, type = "sine", vol = 0.12) {
      if (this.muted) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    },
    flip() { this.beep(420, 620, 0.07, "triangle", 0.09); },
    match() { this.beep(520, 880, 0.14, "sine", 0.12); },
    miss() { this.beep(240, 140, 0.16, "sawtooth", 0.09); },
    win() { [523, 659, 784, 1046].forEach((n, i) => setTimeout(() => this.beep(n, n * 1.03, 0.18, "triangle", 0.13), i * 110)); },
    lose() { this.beep(320, 110, 0.35, "sawtooth", 0.13); },
  };

  // ==================== 3. STRICT INPUT VALIDATION ====================
  function showError(inputEl, errEl, msg) {
    errEl.textContent = msg;
    if (msg) {
      inputEl.classList.add("input-error");
      inputEl.classList.remove("shake");
      void inputEl.offsetWidth;
      inputEl.classList.add("shake");
    } else {
      inputEl.classList.remove("input-error", "shake");
    }
  }

  function validateName() {
    const val = dom.playerName.value.trim();
    if (!val) return showError(dom.playerName, dom.nameError, "Player name is required."), false;
    if (val.length < 3 || val.length > 15) return showError(dom.playerName, dom.nameError, "Name must be 3–15 characters."), false;
    if (!/^[A-Za-z0-9_]+$/.test(val)) return showError(dom.playerName, dom.nameError, "Use only letters, numbers, or underscores."), false;
    showError(dom.playerName, dom.nameError, "");
    return true;
  }

  function validateDifficulty() {
    if (!GRID_CONFIG[dom.difficultySelect.value]) return showError(dom.difficultySelect, dom.diffError, "Select a valid grid size."), false;
    showError(dom.difficultySelect, dom.diffError, "");
    return true;
  }

  function validateTheme() {
    if (!THEMES[dom.themeSelect.value]) return showError(dom.themeSelect, dom.themeError, "Select a card theme."), false;
    showError(dom.themeSelect, dom.themeError, "");
    return true;
  }

  function validateTimeLimit() {
    const raw = dom.timeLimitInput.value.trim();
    const num = Number(raw);
    if (!raw || !Number.isInteger(num) || num < 30 || num > 180) {
      return showError(dom.timeLimitInput, dom.timeError, "Enter a whole number between 30 and 180."), false;
    }
    showError(dom.timeLimitInput, dom.timeError, "");
    return true;
  }

  dom.playerName.addEventListener("input", validateName);
  dom.difficultySelect.addEventListener("change", validateDifficulty);
  dom.themeSelect.addEventListener("change", validateTheme);
  dom.timeLimitInput.addEventListener("input", validateTimeLimit);

  // ==================== 4. LEADERBOARD (LOCALSTORAGE) ====================
  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function getLeaderboard() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function saveScore(entry) {
    const list = getLeaderboard();
    list.push(entry);
    list.sort((a, b) => b.score - a.score || a.timeTaken - b.timeTaken);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 5))); } catch {}
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const list = getLeaderboard();
    if (!list.length) {
      dom.leaderboardBody.innerHTML = '<tr><td colspan="5" class="empty-cell">No scores yet. Play your first match!</td></tr>';
      return;
    }
    dom.leaderboardBody.innerHTML = list
      .map(
        (r, i) => `
      <tr>
        <td>#${i + 1}</td>
        <td>${escapeHtml(r.name)}</td>
        <td>${r.grid}</td>
        <td><strong>${r.score}</strong></td>
        <td>${formatTime(r.timeTaken)}</td>
      </tr>`
      )
      .join("");
  }

  // ==================== 5. CORE GAME STATE & ENGINE ====================
  let config = null;
  let state = null;
  let timerId = null;

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startMatch(cfg) {
    config = cfg;
    clearInterval(timerId);

    const gridInfo = GRID_CONFIG[cfg.difficulty];
    const selected = THEMES[cfg.theme].slice(0, gridInfo.pairs);
    const deck = shuffleArray([...selected, ...selected]);

    state = {
      totalPairs: gridInfo.pairs,
      matchedPairs: 0,
      flippedCards: [],
      locked: false,
      moves: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      timeLeft: cfg.timeLimit,
      ended: false,
    };

    dom.hudName.textContent = cfg.name;
    dom.hudMode.textContent = gridInfo.label;
    dom.statusToast.textContent = "Match all pairs before time runs out!";
    dom.resultModal.classList.add("hidden");
    dom.setupScreen.classList.remove("active");
    dom.gameScreen.classList.add("active");

    // Build 3D Flip Card Grid
    dom.cardGrid.className = `card-grid ${gridInfo.className}`;
    dom.cardGrid.innerHTML = deck
      .map(
        (card) => `
      <button type="button" class="memory-card" data-id="${card.id}" aria-label="Memory Card">
        <div class="card-inner">
          <div class="card-face card-front">?</div>
          <div class="card-face card-back">
            <span class="card-icon">${card.icon}</span>
            <span class="card-label">${card.label}</span>
          </div>
        </div>
      </button>`
      )
      .join("");

    updateHud();

    // Countdown Timer
    timerId = setInterval(() => {
      if (!state || state.ended) return;
      state.timeLeft -= 1;
      updateHud();
      if (state.timeLeft <= 0) finishMatch(false);
    }, 1000);
  }

  function updateHud() {
    dom.hudScore.textContent = state.score;
    dom.hudStreak.textContent = `${state.streak}×`;
    dom.hudMoves.textContent = state.moves;
    dom.hudTimer.textContent = formatTime(Math.max(0, state.timeLeft));
    dom.timerBox.classList.toggle("timer-danger", state.timeLeft <= 12);
  }

  function handleCardClick(cardEl) {
    if (!state || state.ended || state.locked) return;
    if (cardEl.classList.contains("flipped") || cardEl.classList.contains("matched")) return;

    sfx.flip();
    cardEl.classList.add("flipped");
    state.flippedCards.push(cardEl);

    if (state.flippedCards.length < 2) return;

    state.moves += 1;
    const [first, second] = state.flippedCards;

    if (first.dataset.id === second.dataset.id) {
      first.classList.add("matched");
      second.classList.add("matched");
      state.matchedPairs += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const earned = 100 * state.streak;
      state.score += earned;
      state.flippedCards = [];

      sfx.match();
      dom.statusToast.textContent =
        state.streak > 1
          ? `COMBO ${state.streak}×! +${earned} points!`
          : `Pair matched! +${earned} points`;
      updateHud();

      if (state.matchedPairs === state.totalPairs) {
        setTimeout(() => finishMatch(true), 350);
      }
    } else {
      state.locked = true;
      state.streak = 0;
      first.classList.add("mismatch");
      second.classList.add("mismatch");
      sfx.miss();
      dom.statusToast.textContent = "Mismatch! Combo streak reset.";
      updateHud();

      setTimeout(() => {
        first.classList.remove("flipped", "mismatch");
        second.classList.remove("flipped", "mismatch");
        state.flippedCards = [];
        state.locked = false;
      }, 650);
    }
  }

  function finishMatch(won) {
    if (state.ended) return;
    state.ended = true;
    clearInterval(timerId);

    const timeTaken = config.timeLimit - Math.max(0, state.timeLeft);
    if (won) {
      const timeBonus = state.timeLeft * 10;
      state.score += timeBonus;
      sfx.win();
      saveScore({
        name: config.name,
        grid: GRID_CONFIG[config.difficulty].label,
        score: state.score,
        timeTaken,
      });
    } else {
      sfx.lose();
    }

    // 3-Star Efficiency Rating
    let stars = "☆☆☆";
    if (won) {
      const ratio = state.moves / state.totalPairs;
      stars = ratio <= 1.5 ? "★★★" : ratio <= 2.2 ? "★★☆" : "★☆☆";
    }

    dom.resultTag.textContent = won ? "ARENA CLEARED" : "TIME EXPIRED";
    dom.resultTitle.textContent = won ? "VICTORY!" : "TIME'S UP!";
    dom.starRating.textContent = stars;
    dom.resultMsg.textContent = won
      ? `Great job ${config.name}! Includes +${state.timeLeft * 10} speed bonus.`
      : `You matched ${state.matchedPairs}/${state.totalPairs} pairs. Try again!`;

    dom.resScore.textContent = state.score;
    dom.resMoves.textContent = state.moves;
    dom.resTime.textContent = formatTime(timeTaken);
    dom.resStreak.textContent = `${state.bestStreak}×`;
    dom.resultModal.classList.remove("hidden");
  }

  // ==================== 6. EVENT LISTENERS ====================
  dom.setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = [validateName(), validateDifficulty(), validateTheme(), validateTimeLimit()].every(Boolean);
    if (!ok) return;

    startMatch({
      name: dom.playerName.value.trim(),
      difficulty: dom.difficultySelect.value,
      theme: dom.themeSelect.value,
      timeLimit: parseInt(dom.timeLimitInput.value.trim(), 10),
    });
  });

  dom.cardGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".memory-card");
    if (card) handleCardClick(card);
  });

  dom.muteBtn.addEventListener("click", () => {
    sfx.muted = !sfx.muted;
    dom.muteBtn.textContent = sfx.muted ? "SFX: OFF" : "SFX: ON";
  });

  dom.restartBtn.addEventListener("click", () => config && startMatch(config));
  dom.playAgainBtn.addEventListener("click", () => config && startMatch(config));

  const goLobby = () => {
    clearInterval(timerId);
    dom.resultModal.classList.add("hidden");
    dom.gameScreen.classList.remove("active");
    dom.setupScreen.classList.add("active");
    renderLeaderboard();
  };
  dom.lobbyBtn.addEventListener("click", goLobby);
  dom.backLobbyBtn.addEventListener("click", goLobby);

  dom.clearBoardBtn.addEventListener("click", () => {
    if (confirm("Clear all Top 5 Leaderboard scores?")) {
      localStorage.removeItem(STORAGE_KEY);
      renderLeaderboard();
    }
  });

  renderLeaderboard();
})();
