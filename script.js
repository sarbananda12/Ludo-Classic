/**
 * LUDO CLASSIC - Complete JavaScript Game Engine & UI Controller
 * Features:
 * - Deterministic 15x15 board & coordinate mapping
 * - Standard Ludo rules with configurable extra-turn options
 * - 2, 3, 4 players (Pass & Play, Human vs AI, AI vs AI)
 * - 3-tier Computer AI (Easy, Medium, Hard heuristic)
 * - Step-by-step animated token movement
 * - 3D animated dice with realistic physics simulation
 * - Procedural Web Audio API sound effects & ambient music
 * - Canvas confetti celebration system
 * - LocalStorage save & resume system
 */

(function () {
  'use strict';

  // =========================================================================
  // CONSTANTS & BOARD TRACK COORDINATES (15x15 Grid)
  // =========================================================================

  // 52 common track squares in clockwise order starting from Green's start square (row 6, col 1)
  const GLOBAL_TRACK = [
    { r: 6, c: 1 },  // 0  - Green Start (Safe)
    { r: 6, c: 2 },  // 1
    { r: 6, c: 3 },  // 2
    { r: 6, c: 4 },  // 3
    { r: 6, c: 5 },  // 4
    { r: 5, c: 6 },  // 5
    { r: 4, c: 6 },  // 6
    { r: 3, c: 6 },  // 7
    { r: 2, c: 6 },  // 8  - Star Safe
    { r: 1, c: 6 },  // 9
    { r: 0, c: 6 },  // 10
    { r: 0, c: 7 },  // 11
    { r: 0, c: 8 },  // 12
    { r: 1, c: 8 },  // 13 - Yellow Start (Safe)
    { r: 2, c: 8 },  // 14
    { r: 3, c: 8 },  // 15
    { r: 4, c: 8 },  // 16
    { r: 5, c: 8 },  // 17
    { r: 6, c: 9 },  // 18
    { r: 6, c: 10 }, // 19
    { r: 6, c: 11 }, // 20
    { r: 6, c: 12 }, // 21 - Star Safe
    { r: 6, c: 13 }, // 22
    { r: 6, c: 14 }, // 23
    { r: 7, c: 14 }, // 24
    { r: 8, c: 14 }, // 25
    { r: 8, c: 13 }, // 26 - Blue Start (Safe)
    { r: 8, c: 12 }, // 27
    { r: 8, c: 11 }, // 28
    { r: 8, c: 10 }, // 29
    { r: 8, c: 9 },  // 30
    { r: 9, c: 8 },  // 31
    { r: 10, c: 8 }, // 32
    { r: 11, c: 8 }, // 33
    { r: 12, c: 8 }, // 34 - Star Safe
    { r: 13, c: 8 }, // 35
    { r: 14, c: 8 }, // 36
    { r: 14, c: 7 }, // 37
    { r: 14, c: 6 }, // 38
    { r: 13, c: 6 }, // 39 - Red Start (Safe)
    { r: 12, c: 6 }, // 40
    { r: 11, c: 6 }, // 41
    { r: 10, c: 6 }, // 42
    { r: 9, c: 6 },  // 43
    { r: 8, c: 5 },  // 44
    { r: 8, c: 4 },  // 45
    { r: 8, c: 3 },  // 46
    { r: 8, c: 2 },  // 47 - Star Safe
    { r: 8, c: 1 },  // 48
    { r: 8, c: 0 },  // 49
    { r: 7, c: 0 },  // 50
    { r: 6, c: 0 }   // 51
  ];

  // The 8 safe track square indices
  const SAFE_TRACK_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

  // Color Definitions and Layout Configuration
  const COLOR_CONFIG = {
    green: {
      name: 'Green',
      colorHex: '#10B981',
      startIndex: 0,
      homePath: [
        { r: 7, c: 1 }, { r: 7, c: 2 }, { r: 7, c: 3 }, { r: 7, c: 4 }, { r: 7, c: 5 }
      ],
      centerFinish: { r: 7, c: 6 },
      baseSlots: [
        { r: 1.5, c: 1.5 }, { r: 1.5, c: 3.5 }, { r: 3.5, c: 1.5 }, { r: 3.5, c: 3.5 }
      ]
    },
    yellow: {
      name: 'Yellow',
      colorHex: '#F59E0B',
      startIndex: 13,
      homePath: [
        { r: 1, c: 7 }, { r: 2, c: 7 }, { r: 3, c: 7 }, { r: 4, c: 7 }, { r: 5, c: 7 }
      ],
      centerFinish: { r: 6, c: 7 },
      baseSlots: [
        { r: 1.5, c: 10.5 }, { r: 1.5, c: 12.5 }, { r: 3.5, c: 10.5 }, { r: 3.5, c: 12.5 }
      ]
    },
    blue: {
      name: 'Blue',
      colorHex: '#3B82F6',
      startIndex: 26,
      homePath: [
        { r: 7, c: 13 }, { r: 7, c: 12 }, { r: 7, c: 11 }, { r: 7, c: 10 }, { r: 7, c: 9 }
      ],
      centerFinish: { r: 7, c: 8 },
      baseSlots: [
        { r: 10.5, c: 10.5 }, { r: 10.5, c: 12.5 }, { r: 12.5, c: 10.5 }, { r: 12.5, c: 12.5 }
      ]
    },
    red: {
      name: 'Red',
      colorHex: '#EF4444',
      startIndex: 39,
      homePath: [
        { r: 13, c: 7 }, { r: 12, c: 7 }, { r: 11, c: 7 }, { r: 10, c: 7 }, { r: 9, c: 7 }
      ],
      centerFinish: { r: 8, c: 7 },
      baseSlots: [
        { r: 10.5, c: 1.5 }, { r: 10.5, c: 3.5 }, { r: 12.5, c: 1.5 }, { r: 12.5, c: 3.5 }
      ]
    }
  };

  // 3D Dice rotation angles for each face (X, Y)
  const DICE_FACE_ROTATIONS = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: 180 },
    3: { x: 0, y: 90 },
    4: { x: 0, y: -90 },
    5: { x: -90, y: 0 },
    6: { x: 90, y: 0 }
  };

  const STORAGE_KEY = 'ludo_classic_save_v1';
  const SETTINGS_KEY = 'ludo_classic_settings_v1';

  // =========================================================================
  // AUDIO SYNTHESIS ENGINE (Web Audio API - 100% Offline & Procedural)
  // =========================================================================
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.ambientTimer = null;
      this.ambientNoteIndex = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playDiceRoll() {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Rattle burst
      for (let i = 0; i < 5; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140 + Math.random() * 80, now + i * 0.08);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400 + i * 150, now + i * 0.08);

        gain.gain.setValueAtTime(0.2, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.06);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.07);
      }
    }

    playTokenHop(step = 0) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const baseFreq = 440 + Math.min(step * 12, 300);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.08);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.13);
    }

    playCapture() {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.35);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.36);
    }

    playHomeFanfare() {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;

      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);

        gain.gain.setValueAtTime(0.3, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.26);
      });
    }

    playVictory() {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const melody = [
        { f: 523.25, d: 0.15 },
        { f: 659.25, d: 0.15 },
        { f: 783.99, d: 0.15 },
        { f: 1046.5, d: 0.45 },
        { f: 880.00, d: 0.2 },
        { f: 1046.5, d: 0.7 }
      ];

      let t = this.ctx.currentTime;
      melody.forEach(item => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.f, t);

        gain.gain.setValueAtTime(0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + item.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + item.d + 0.05);

        t += item.d + 0.05;
      });
    }

    playTurnPing() {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now); // E5

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.21);
    }

    startAmbientMusic() {
      if (!this.musicEnabled) return;
      if (this.ambientTimer) return;

      const chords = [
        [261.63, 329.63, 392.00], // C
        [220.00, 261.63, 329.63], // Am
        [174.61, 220.00, 261.63], // F
        [196.00, 246.94, 293.66]  // G
      ];

      let chordIndex = 0;
      this.ambientTimer = setInterval(() => {
        if (!this.musicEnabled) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const currentChord = chords[chordIndex % chords.length];
        chordIndex++;

        currentChord.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.1);

          gain.gain.setValueAtTime(0.025, now + idx * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 2.2);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 2.3);
        });
      }, 2800);
    }

    stopAmbientMusic() {
      if (this.ambientTimer) {
        clearInterval(this.ambientTimer);
        this.ambientTimer = null;
      }
    }
  }

  const sound = new SoundManager();

  // =========================================================================
  // CONFETTI CELEBRATION SYSTEM
  // =========================================================================
  class ConfettiEngine {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.particles = [];
      this.animId = null;
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    start() {
      this.stop();
      this.resize();
      const colors = ['#EF4444', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6'];
      this.particles = [];

      for (let i = 0; i < 140; i++) {
        this.particles.push({
          x: Math.random() * this.canvas.width,
          y: -20 - Math.random() * this.canvas.height * 0.5,
          size: 6 + Math.random() * 8,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: -2 + Math.random() * 4,
          vy: 2 + Math.random() * 5,
          rot: Math.random() * 360,
          rotSpeed: -4 + Math.random() * 8
        });
      }

      const loop = () => {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let activeCount = 0;
        this.particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.rotSpeed;

          if (p.y < this.canvas.height + 30) {
            activeCount++;
          }

          this.ctx.save();
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate((p.rot * Math.PI) / 180);
          this.ctx.fillStyle = p.color;
          this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          this.ctx.restore();
        });

        if (activeCount > 0) {
          this.animId = requestAnimationFrame(loop);
        } else {
          this.stop();
        }
      };

      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
    }
  }

  let confetti = null;

  // =========================================================================
  // CORE GAME STATE
  // =========================================================================
  const state = {
    // Current players in match
    players: [],
    currentTurnIndex: 0,
    diceValue: null,
    consecutiveSixes: 0,
    diceRolling: false,
    waitingForMove: false,
    animatingMove: false,
    legalMoves: [],
    gameStatus: 'SETUP', // 'SETUP', 'PLAYING', 'PAUSED', 'WON'
    winner: null,
    totalTurnsCount: 0,
    
    // Settings & Rules
    settings: {
      sfx: true,
      music: true,
      animations: true,
      threeSixes: true,
      captureBonus: true,
      homeBonus: true,
      difficulty: 'medium', // 'easy', 'medium', 'hard'
      playerCount: 4
    }
  };

  // =========================================================================
  // BOARD DOM GENERATION
  // =========================================================================
  function createLudoBoardDOM() {
    const boardEl = document.getElementById('ludo-board');
    if (!boardEl) return;
    boardEl.innerHTML = '';

    // Create 15x15 = 225 grid cells
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        const cell = document.createElement('div');
        cell.className = 'board-cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.id = `cell-${r}-${c}`;

        // Tag path styles
        styleCell(cell, r, c);
        boardEl.appendChild(cell);
      }
    }

    // Add Base Corner Overlays (Green, Yellow, Blue, Red)
    createBaseCorner(boardEl, 'green', 0, 0);
    createBaseCorner(boardEl, 'yellow', 0, 9);
    createBaseCorner(boardEl, 'blue', 9, 9);
    createBaseCorner(boardEl, 'red', 9, 0);

    // Add Center Finishing Home Area (Rows 6-8, Cols 6-8)
    createCenterHome(boardEl);
  }

  function styleCell(cell, r, c) {
    // Green home path: row 7, cols 1..5
    if (r === 7 && c >= 1 && c <= 5) {
      cell.classList.add('cell-green-path');
    }
    // Yellow home path: col 7, rows 1..5
    else if (c === 7 && r >= 1 && r <= 5) {
      cell.classList.add('cell-yellow-path');
    }
    // Blue home path: row 7, cols 9..13
    else if (r === 7 && c >= 9 && c <= 13) {
      cell.classList.add('cell-blue-path');
    }
    // Red home path: col 7, rows 9..13
    else if (c === 7 && r >= 9 && r <= 13) {
      cell.classList.add('cell-red-path');
    }

    // Starting squares
    if (r === 6 && c === 1) {
      cell.classList.add('cell-start', 'green-start', 'cell-safe', 'color-star-green');
      cell.style.backgroundColor = 'var(--green-main)';
    } else if (r === 1 && c === 8) {
      cell.classList.add('cell-start', 'yellow-start', 'cell-safe', 'color-star-yellow');
      cell.style.backgroundColor = 'var(--yellow-main)';
    } else if (r === 8 && c === 13) {
      cell.classList.add('cell-start', 'blue-start', 'cell-safe', 'color-star-blue');
      cell.style.backgroundColor = 'var(--blue-main)';
    } else if (r === 13 && c === 6) {
      cell.classList.add('cell-start', 'red-start', 'cell-safe', 'color-star-red');
      cell.style.backgroundColor = 'var(--red-main)';
    }

    // Star Safe Squares (remaining 4 safe spots)
    if ((r === 2 && c === 6) || (r === 6 && c === 12) || (r === 12 && c === 8) || (r === 8 && c === 2)) {
      cell.classList.add('cell-safe');
    }
  }

  function createBaseCorner(parent, color, startRow, startCol) {
    const base = document.createElement('div');
    base.className = `base-corner base-${color}`;
    base.style.gridRow = `${startRow + 1} / span 6`;
    base.style.gridColumn = `${startCol + 1} / span 6`;

    const innerYard = document.createElement('div');
    innerYard.className = 'base-inner-yard';

    // 4 token pockets in each yard
    for (let i = 0; i < 4; i++) {
      const pocket = document.createElement('div');
      pocket.className = 'base-pocket';
      pocket.id = `pocket-${color}-${i}`;
      innerYard.appendChild(pocket);
    }

    base.appendChild(innerYard);
    parent.appendChild(base);
  }

  function createCenterHome(parent) {
    const center = document.createElement('div');
    center.className = 'center-home-area';
    center.style.gridRow = '7 / span 3';
    center.style.gridColumn = '7 / span 3';

    // SVG with 4 colored triangles meeting at center point (50, 50)
    center.innerHTML = `
      <svg class="center-home-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <!-- Green Left Triangle -->
        <polygon points="0,0 50,50 0,100" fill="var(--green-main)"></polygon>
        <!-- Yellow Top Triangle -->
        <polygon points="0,0 50,50 100,0" fill="var(--yellow-main)"></polygon>
        <!-- Blue Right Triangle -->
        <polygon points="100,0 50,50 100,100" fill="var(--blue-main)"></polygon>
        <!-- Red Bottom Triangle -->
        <polygon points="0,100 50,50 100,100" fill="var(--red-main)"></polygon>
        <!-- Golden Central Crest -->
        <circle cx="50" cy="50" r="12" fill="#FFFFFF" opacity="0.9"></circle>
        <circle cx="50" cy="50" r="8" fill="#F59E0B"></circle>
      </svg>
    `;
    parent.appendChild(center);
  }

  // =========================================================================
  // LOGICAL MOVEMENT HELPERS
  // =========================================================================

  /**
   * Calculates the exact screen coordinate / target element for a token.
   * Step:
   * -1: in base yard pocket
   * 0..50: on common global track
   * 51..55: on colored home path
   * 56: finished in center home
   */
  function getTokenTargetPosition(player, token) {
    const config = COLOR_CONFIG[player.color];

    if (token.step === -1) {
      // Return pocket element
      return { type: 'pocket', id: `pocket-${player.color}-${token.id}` };
    }

    if (token.step >= 0 && token.step <= 50) {
      const trackIndex = (config.startIndex + token.step) % 52;
      const coord = GLOBAL_TRACK[trackIndex];
      return { type: 'cell', id: `cell-${coord.r}-${coord.c}`, r: coord.r, c: coord.c, trackIndex };
    }

    if (token.step >= 51 && token.step <= 55) {
      const homePathIndex = token.step - 51;
      const coord = config.homePath[homePathIndex];
      return { type: 'cell', id: `cell-${coord.r}-${coord.c}`, r: coord.r, c: coord.c };
    }

    // Step 56: Center Finish
    return { type: 'center', r: config.centerFinish.r, c: config.centerFinish.c, color: player.color };
  }

  /**
   * Checks whether a token can legally move given a rolled dice value.
   */
  function canMoveToken(player, token, diceValue) {
    if (token.step === 56) return false; // Already finished

    if (token.step === -1) {
      // Must roll a 6 to bring token out of base
      return diceValue === 6;
    }

    // Exact roll required to finish at 56
    return token.step + diceValue <= 56;
  }

  /**
   * Returns an array of token objects that have legal moves for the current roll.
   */
  function getLegalMoves(player, diceValue) {
    return player.tokens.filter(token => canMoveToken(player, token, diceValue));
  }

  /**
   * Checks whether a given global track square is safe from capture.
   */
  function isSafeSquare(trackIndex) {
    return SAFE_TRACK_INDICES.has(trackIndex);
  }

  /**
   * Checks if player has won (all 4 tokens reached home step 56).
   */
  function hasPlayerWon(player) {
    return player.tokens.every(t => t.step === 56);
  }

  // =========================================================================
  // TOKEN RENDERING & POSITIONING ON BOARD
  // =========================================================================
  function renderAllTokens() {
    // Remove existing token elements
    const existingTokens = document.querySelectorAll('.ludo-token');
    existingTokens.forEach(el => el.remove());

    // Map to track tokens sharing the same cell for cluster offset
    const occupancyMap = new Map();

    state.players.forEach(player => {
      player.tokens.forEach(token => {
        const target = getTokenTargetPosition(player, token);
        const key = target.id || `${target.type}-${target.r}-${target.c}`;

        if (!occupancyMap.has(key)) {
          occupancyMap.set(key, []);
        }
        occupancyMap.get(key).push({ player, token, target });
      });
    });

    // Render tokens with appropriate offsets
    occupancyMap.forEach((tokenList, key) => {
      const count = tokenList.length;

      tokenList.forEach((item, index) => {
        const { player, token, target } = item;
        const tokenEl = document.createElement('div');
        tokenEl.className = `ludo-token token-${player.color}`;
        tokenEl.id = `token-${player.color}-${token.id}`;
        tokenEl.dataset.playerColor = player.color;
        tokenEl.dataset.tokenId = token.id;

        const pin = document.createElement('span');
        pin.className = 'token-pin';
        tokenEl.appendChild(pin);

        // Highlight if legal to move
        const isLegal = state.legalMoves.some(t => t.id === token.id && player === state.players[state.currentTurnIndex]);
        if (isLegal && !state.animatingMove) {
          tokenEl.classList.add('can-move');
        }

        // Attach click listener for Human player
        tokenEl.addEventListener('click', (e) => {
          e.stopPropagation();
          onTokenClicked(player, token);
        });

        // Find parent container to attach
        if (target.type === 'pocket') {
          const pocketEl = document.getElementById(target.id);
          if (pocketEl) pocketEl.appendChild(tokenEl);
        } else if (target.type === 'cell') {
          const cellEl = document.getElementById(target.id);
          if (cellEl) {
            // If multiple tokens share cell, scale and offset
            if (count > 1) {
              applyTokenClustering(tokenEl, index, count);
            }
            cellEl.appendChild(tokenEl);
          }
        } else if (target.type === 'center') {
          // In center triangle
          const centerEl = document.querySelector('.center-home-area');
          if (centerEl) {
            applyCenterTokenPosition(tokenEl, player.color, token.id);
            centerEl.appendChild(tokenEl);
          }
        }
      });
    });

    updatePlayerCardsUI();
  }

  function applyTokenClustering(tokenEl, index, total) {
    const scale = total === 2 ? 0.72 : 0.58;
    let offsetX = 0;
    let offsetY = 0;

    if (total === 2) {
      offsetX = index === 0 ? -22 : 22;
      offsetY = index === 0 ? -22 : 22;
    } else if (total === 3) {
      const angles = [0, 120, 240];
      const rad = (angles[index] * Math.PI) / 180;
      offsetX = Math.cos(rad) * 26;
      offsetY = Math.sin(rad) * 26;
    } else if (total >= 4) {
      const offsets = [
        { x: -24, y: -24 },
        { x: 24, y: -24 },
        { x: -24, y: 24 },
        { x: 24, y: 24 }
      ];
      const pos = offsets[index % 4];
      offsetX = pos.x;
      offsetY = pos.y;
    }

    tokenEl.style.transform = `scale(${scale}) translate(${offsetX}%, ${offsetY}%)`;
  }

  function applyCenterTokenPosition(tokenEl, color, tokenId) {
    tokenEl.style.transform = 'scale(0.68)';
    if (color === 'green') {
      tokenEl.style.top = '40%';
      tokenEl.style.left = `${12 + tokenId * 14}%`;
    } else if (color === 'yellow') {
      tokenEl.style.top = `${12 + tokenId * 14}%`;
      tokenEl.style.left = '40%';
    } else if (color === 'blue') {
      tokenEl.style.top = '40%';
      tokenEl.style.right = `${12 + tokenId * 14}%`;
    } else if (color === 'red') {
      tokenEl.style.bottom = `${12 + tokenId * 14}%`;
      tokenEl.style.left = '40%';
    }
  }

  // =========================================================================
  // DICE LOGIC & 3D ANIMATION
  // =========================================================================
  function rollDiceAction() {
    if (state.gameStatus !== 'PLAYING') return;
    if (state.diceRolling || state.waitingForMove || state.animatingMove) return;

    const currentPlayer = state.players[state.currentTurnIndex];
    if (!currentPlayer) return;

    state.diceRolling = true;
    updateDiceButtonUI();

    sound.playDiceRoll();

    // Trigger 3D dice rolling animation
    const diceEl = document.getElementById('dice-3d');
    if (diceEl) {
      diceEl.classList.add('rolling');
    }

    setTimeout(() => {
      // Generate standard random dice value (1 to 6)
      const rolled = Math.floor(Math.random() * 6) + 1;
      state.diceValue = rolled;

      if (diceEl) {
        diceEl.classList.remove('rolling');
        const rot = DICE_FACE_ROTATIONS[rolled];
        diceEl.style.transform = `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`;
      }

      state.diceRolling = false;
      addGameLog(`${currentPlayer.name} rolled a ${rolled}!`);

      handleDiceRollResult(currentPlayer, rolled);
    }, state.settings.animations ? 700 : 100);
  }

  function handleDiceRollResult(player, diceValue) {
    // Check Three-Sixes rule
    if (diceValue === 6) {
      state.consecutiveSixes++;
      if (state.settings.threeSixes && state.consecutiveSixes === 3) {
        addGameLog(`⚠️ 3 consecutive sixes! ${player.name} forfeits turn.`);
        state.consecutiveSixes = 0;
        setTimeout(() => passTurnToNextPlayer(), 1000);
        return;
      }
    } else {
      state.consecutiveSixes = 0;
    }

    // Determine legal moves
    const legalMoves = getLegalMoves(player, diceValue);
    state.legalMoves = legalMoves;

    if (legalMoves.length === 0) {
      addGameLog(`No valid moves for ${player.name}.`);
      updateTurnStatusUI('No valid moves');
      renderAllTokens();
      setTimeout(() => passTurnToNextPlayer(), 1000);
      return;
    }

    state.waitingForMove = true;
    updateTurnStatusUI(player.isAI ? 'Thinking...' : 'Select a highlighted token');
    renderAllTokens();
    updateDiceButtonUI();

    // If Computer AI's turn, execute automated move after brief realistic thinking pause
    if (player.isAI) {
      const thinkDelay = state.settings.animations ? 650 : 200;
      setTimeout(() => {
        executeAIMove(player, diceValue);
      }, thinkDelay);
    }
  }

  // =========================================================================
  // TOKEN INTERACTION & STEP-BY-STEP MOVEMENT ANIMATION
  // =========================================================================
  function onTokenClicked(player, token) {
    if (state.gameStatus !== 'PLAYING') return;
    if (!state.waitingForMove || state.animatingMove) return;

    const currentPlayer = state.players[state.currentTurnIndex];
    if (player !== currentPlayer) return;
    if (player.isAI) return; // Prevent human tapping AI token

    const isLegal = state.legalMoves.some(t => t.id === token.id);
    if (!isLegal) return;

    executeMove(player, token, state.diceValue);
  }

  function executeMove(player, token, diceValue) {
    state.waitingForMove = false;
    state.legalMoves = [];
    state.animatingMove = true;
    updateDiceButtonUI();

    // Movement animation
    if (token.step === -1) {
      // Step out of base onto starting square
      token.step = 0;
      sound.playTokenHop(0);
      addGameLog(`${player.name}'s token stepped out onto starting square.`);
      renderAllTokens();
      finishMoveSequence(player, token, true);
    } else {
      // Step by step animation along the path
      let remainingSteps = diceValue;
      let currentStep = token.step;

      const stepInterval = setInterval(() => {
        currentStep++;
        token.step = currentStep;
        sound.playTokenHop(currentStep);
        renderAllTokens();
        remainingSteps--;

        if (remainingSteps <= 0) {
          clearInterval(stepInterval);
          finishMoveSequence(player, token, false);
        }
      }, state.settings.animations ? 160 : 20);
    }
  }

  function finishMoveSequence(player, token, justLeftBase) {
    state.animatingMove = false;
    let extraTurn = false;

    // 1. Check if token finished in Center Home
    if (token.step === 56) {
      sound.playHomeFanfare();
      addGameLog(`🎉 ${player.name}'s token reached HOME!`);

      // Check if player has won the game!
      if (hasPlayerWon(player)) {
        triggerVictory(player);
        return;
      }

      if (state.settings.homeBonus) {
        extraTurn = true;
        addGameLog(`🌟 Bonus roll for reaching Home!`);
      }
    }

    // 2. Check for captures (only if on global track and not a safe square)
    if (token.step >= 0 && token.step <= 50) {
      const config = COLOR_CONFIG[player.color];
      const targetTrackIndex = (config.startIndex + token.step) % 52;

      if (!isSafeSquare(targetTrackIndex)) {
        // Look for opponent tokens on this square
        state.players.forEach(otherPlayer => {
          if (otherPlayer !== player) {
            otherPlayer.tokens.forEach(opponentToken => {
              if (opponentToken.step >= 0 && opponentToken.step <= 50) {
                const otherConfig = COLOR_CONFIG[otherPlayer.color];
                const otherTrackIndex = (otherConfig.startIndex + opponentToken.step) % 52;

                if (otherTrackIndex === targetTrackIndex) {
                  // Capture opponent token!
                  opponentToken.step = -1; // Send back to base yard
                  sound.playCapture();
                  addGameLog(`⚔️ ${player.name} captured ${otherPlayer.name}'s token!`);

                  if (state.settings.captureBonus) {
                    extraTurn = true;
                    addGameLog(`🌟 Bonus roll for capturing an opponent!`);
                  }
                }
              }
            });
          }
        });
      }
    }

    // 3. Check for rolling a 6 extra turn
    if (state.diceValue === 6 && state.consecutiveSixes < 3) {
      extraTurn = true;
      addGameLog(`🎲 Rolled a 6! Extra roll granted.`);
    }

    renderAllTokens();
    saveGameState();

    // Proceed to next action
    if (extraTurn) {
      updateTurnStatusUI('Bonus Turn! Roll again');
      updateDiceButtonUI();

      if (player.isAI) {
        setTimeout(() => rollDiceAction(), state.settings.animations ? 800 : 200);
      }
    } else {
      passTurnToNextPlayer();
    }
  }

  function passTurnToNextPlayer() {
    state.diceValue = null;
    state.waitingForMove = false;
    state.legalMoves = [];
    state.consecutiveSixes = 0;

    // Advance turn to next active player
    state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
    state.totalTurnsCount++;

    const nextPlayer = state.players[state.currentTurnIndex];
    sound.playTurnPing();
    updateTurnStatusUI(nextPlayer.isAI ? 'Thinking...' : 'Your Turn');
    renderAllTokens();
    updateDiceButtonUI();
    saveGameState();

    // If next player is Computer, automatically trigger roll after brief delay
    if (nextPlayer.isAI && state.gameStatus === 'PLAYING') {
      const autoRollDelay = state.settings.animations ? 750 : 250;
      setTimeout(() => {
        if (state.gameStatus === 'PLAYING' && state.players[state.currentTurnIndex] === nextPlayer) {
          rollDiceAction();
        }
      }, autoRollDelay);
    }
  }

  // =========================================================================
  // COMPUTER AI DECISION ENGINE (Easy, Medium, Hard Heuristics)
  // =========================================================================
  function executeAIMove(player, diceValue) {
    if (state.legalMoves.length === 0) return;

    let chosenToken = null;
    const diff = state.settings.difficulty;

    if (diff === 'easy' || state.legalMoves.length === 1) {
      // Easy: Pick random legal move
      chosenToken = state.legalMoves[Math.floor(Math.random() * state.legalMoves.length)];
    } else {
      // Medium / Hard heuristic scoring
      let bestScore = -Infinity;

      state.legalMoves.forEach(token => {
        let score = 0;
        const newStep = token.step === -1 ? 0 : token.step + diceValue;

        // Priority 1: Reaching Home
        if (newStep === 56) {
          score += 150;
        }

        // Priority 2: Leaving base yard
        if (token.step === -1) {
          score += diff === 'hard' ? 45 : 30;
        }

        // Priority 3: Capturing an opponent
        if (newStep >= 0 && newStep <= 50) {
          const config = COLOR_CONFIG[player.color];
          const destTrackIndex = (config.startIndex + newStep) % 52;

          if (!isSafeSquare(destTrackIndex)) {
            state.players.forEach(otherPlayer => {
              if (otherPlayer !== player) {
                otherPlayer.tokens.forEach(opponentToken => {
                  if (opponentToken.step >= 0 && opponentToken.step <= 50) {
                    const otherConfig = COLOR_CONFIG[otherPlayer.color];
                    const otherTrack = (otherConfig.startIndex + opponentToken.step) % 52;
                    if (otherTrack === destTrackIndex) {
                      score += diff === 'hard' ? 95 : 55;
                    }
                  }
                });
              }
            });
          }

          // Safe square bonus
          if (isSafeSquare(destTrackIndex)) {
            score += diff === 'hard' ? 35 : 15;
          }
        }

        // Priority 4: Entering Home Path (completely safe)
        if (newStep >= 51 && newStep <= 55) {
          score += diff === 'hard' ? 40 : 20;
        }

        // General progress towards home
        score += newStep * 0.8;

        // Hard AI: Danger avoidance
        if (diff === 'hard' && token.step >= 0 && token.step <= 50) {
          const config = COLOR_CONFIG[player.color];
          const currentTrack = (config.startIndex + token.step) % 52;

          // Check if currently in danger (enemy 1-6 steps behind on unsafe square)
          if (!isSafeSquare(currentTrack)) {
            state.players.forEach(otherPlayer => {
              if (otherPlayer !== player) {
                otherPlayer.tokens.forEach(opponentToken => {
                  if (opponentToken.step >= 0 && opponentToken.step <= 50) {
                    const otherTrack = (COLOR_CONFIG[otherPlayer.color].startIndex + opponentToken.step) % 52;
                    const dist = (currentTrack - otherTrack + 52) % 52;
                    if (dist >= 1 && dist <= 6) {
                      score += 40; // High incentive to escape danger!
                    }
                  }
                });
              }
            });
          }
        }

        // Add slight stochastic fuzz for natural variation
        score += Math.random() * 5;

        if (score > bestScore) {
          bestScore = score;
          chosenToken = token;
        }
      });
    }

    if (!chosenToken) {
      chosenToken = state.legalMoves[0];
    }

    executeMove(player, chosenToken, diceValue);
  }

  // =========================================================================
  // VICTORY & GAME OVER
  // =========================================================================
  function triggerVictory(winnerPlayer) {
    state.gameStatus = 'WON';
    state.winner = winnerPlayer;
    sound.playVictory();

    if (confetti) {
      confetti.start();
    }

    const modal = document.getElementById('modal-victory');
    const nameEl = document.getElementById('winner-name-text');
    const congratsEl = document.getElementById('winner-congrats');
    const statsEl = document.getElementById('victory-stats');

    if (nameEl) nameEl.textContent = `${winnerPlayer.name} Wins!`;
    if (congratsEl) {
      congratsEl.textContent = `Magnificent play! All 4 ${winnerPlayer.color.toUpperCase()} tokens reached Home.`;
    }

    if (statsEl) {
      statsEl.innerHTML = `
        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 16px;">
          Total match rounds: <b>${Math.ceil(state.totalTurnsCount / state.players.length)}</b>
        </div>
      `;
    }

    if (modal) modal.classList.add('active');
    clearSavedGame();
  }

  // =========================================================================
  // UI UPDATES & DOM BINDINGS
  // =========================================================================
  function updateTurnStatusUI(customMsg = null) {
    const currentPlayer = state.players[state.currentTurnIndex];
    if (!currentPlayer) return;

    const bannerEl = document.getElementById('turn-banner');
    const avatarEl = document.getElementById('turn-avatar');
    const nameEl = document.getElementById('turn-player-name');
    const statusEl = document.getElementById('turn-status-text');

    if (bannerEl) bannerEl.classList.remove('hidden');
    if (avatarEl) {
      avatarEl.style.backgroundColor = COLOR_CONFIG[currentPlayer.color].colorHex;
    }
    if (nameEl) nameEl.textContent = currentPlayer.name;
    if (statusEl) {
      statusEl.textContent = customMsg || (currentPlayer.isAI ? 'Thinking...' : 'Your Turn');
    }
  }

  function updateDiceButtonUI() {
    const btn = document.getElementById('btn-roll-dice');
    const hint = document.getElementById('dice-hint');
    const currentPlayer = state.players[state.currentTurnIndex];

    if (!btn || !currentPlayer) return;

    const canRoll = state.gameStatus === 'PLAYING' &&
                    !state.diceRolling &&
                    !state.waitingForMove &&
                    !state.animatingMove &&
                    !currentPlayer.isAI;

    btn.disabled = !canRoll;

    if (state.diceRolling) {
      btn.textContent = 'ROLLING...';
      if (hint) hint.textContent = 'Rolling the dice...';
    } else if (state.waitingForMove) {
      btn.textContent = `ROLLED ${state.diceValue}`;
      if (hint) hint.textContent = currentPlayer.isAI ? 'Computer is moving...' : 'Tap highlighted token';
    } else if (currentPlayer.isAI) {
      btn.textContent = 'BOT TURN';
      if (hint) hint.textContent = `${currentPlayer.name} is thinking...`;
    } else {
      btn.textContent = 'ROLL DICE';
      if (hint) hint.textContent = 'Tap to roll';
    }
  }

  function updatePlayerCardsUI() {
    const colors = ['green', 'yellow', 'red', 'blue'];

    colors.forEach(col => {
      const cardEl = document.getElementById(`player-card-${col}`);
      if (!cardEl) return;

      const player = state.players.find(p => p.color === col);
      if (!player) {
        cardEl.classList.add('inactive-player');
        return;
      }

      cardEl.classList.remove('inactive-player');

      // Check if active player's turn
      const isTurn = state.players[state.currentTurnIndex] === player && state.gameStatus === 'PLAYING';
      if (isTurn) {
        cardEl.classList.add('active-turn');
      } else {
        cardEl.classList.remove('active-turn');
      }

      // Update counters
      const cntBase = player.tokens.filter(t => t.step === -1).length;
      const cntHome = player.tokens.filter(t => t.step === 56).length;
      const cntTrack = 4 - cntBase - cntHome;

      const baseEl = cardEl.querySelector('.cnt-base');
      const trackEl = cardEl.querySelector('.cnt-track');
      const homeEl = cardEl.querySelector('.cnt-home');
      const nameEl = cardEl.querySelector('.player-name');
      const badgeEl = cardEl.querySelector('.player-badge');

      if (baseEl) baseEl.textContent = cntBase;
      if (trackEl) trackEl.textContent = cntTrack;
      if (homeEl) homeEl.textContent = cntHome;
      if (nameEl) nameEl.textContent = player.name;
      if (badgeEl) badgeEl.textContent = player.isAI ? 'Bot' : 'Human';
    });
  }

  function addGameLog(msg) {
    const feed = document.getElementById('event-feed');
    if (!feed) return;

    feed.innerHTML = `<span class="feed-msg animate-fade">${msg}</span>`;
  }

  // =========================================================================
  // SETUP & LOBBY BUILDER
  // =========================================================================
  function renderSetupPlayerList(count) {
    const listEl = document.getElementById('player-setup-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    // Standard Ludo order: Red, Green, Yellow, Blue
    // In 2 player mode: Red and Yellow (opposites)
    const colorOrder = count === 2 ? ['red', 'yellow'] : count === 3 ? ['red', 'green', 'yellow'] : ['red', 'green', 'yellow', 'blue'];

    colorOrder.forEach((col, idx) => {
      const row = document.createElement('div');
      row.className = 'player-setup-row';
      row.dataset.color = col;

      const defaultName = idx === 0 ? 'Player 1' : `Player ${idx + 1}`;
      const defaultIsAI = idx !== 0;

      row.innerHTML = `
        <span class="setup-color-badge" style="background-color: ${COLOR_CONFIG[col].colorHex}; color: ${COLOR_CONFIG[col].colorHex}"></span>
        <input type="text" class="setup-name-input" value="${defaultName}" placeholder="Name">
        <div class="setup-type-toggle">
          <button class="type-btn ${!defaultIsAI ? 'active' : ''}" data-type="human">Human</button>
          <button class="type-btn ${defaultIsAI ? 'active' : ''}" data-type="ai">AI</button>
        </div>
      `;

      // Type toggle listeners
      const btns = row.querySelectorAll('.type-btn');
      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          btns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      listEl.appendChild(row);
    });
  }

  function initializeGameFromSetup() {
    const rows = document.querySelectorAll('.player-setup-row');
    const newPlayers = [];

    rows.forEach(row => {
      const color = row.dataset.color;
      const nameInput = row.querySelector('.setup-name-input');
      const activeTypeBtn = row.querySelector('.type-btn.active');

      const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : COLOR_CONFIG[color].name;
      const isAI = activeTypeBtn && activeTypeBtn.dataset.type === 'ai';

      newPlayers.push({
        color,
        name,
        isAI,
        tokens: [
          { id: 0, step: -1 },
          { id: 1, step: -1 },
          { id: 2, step: -1 },
          { id: 3, step: -1 }
        ]
      });
    });

    state.players = newPlayers;
    state.currentTurnIndex = 0;
    state.diceValue = null;
    state.consecutiveSixes = 0;
    state.diceRolling = false;
    state.waitingForMove = false;
    state.animatingMove = false;
    state.legalMoves = [];
    state.gameStatus = 'PLAYING';
    state.winner = null;
    state.totalTurnsCount = 0;

    closeAllModals();
    createLudoBoardDOM();
    renderAllTokens();
    updatePlayerCardsUI();
    updateDiceButtonUI();
    updateTurnStatusUI();

    addGameLog(`Game started! ${state.players[0].name}'s turn.`);
    saveGameState();

    if (sound.musicEnabled) {
      sound.startAmbientMusic();
    }

    // If first player is AI
    if (state.players[0].isAI) {
      setTimeout(() => rollDiceAction(), 900);
    }
  }

  // =========================================================================
  // LOCALSTORAGE PERSISTENCE (Save / Resume)
  // =========================================================================
  function saveGameState() {
    try {
      const data = {
        players: state.players,
        currentTurnIndex: state.currentTurnIndex,
        diceValue: state.diceValue,
        consecutiveSixes: state.consecutiveSixes,
        gameStatus: state.gameStatus,
        totalTurnsCount: state.totalTurnsCount,
        settings: state.settings,
        savedAt: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function clearSavedGame() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function resumeGame(saved) {
    state.players = saved.players;
    state.currentTurnIndex = saved.currentTurnIndex;
    state.diceValue = null; // Reset dice state on resume for fresh roll
    state.consecutiveSixes = saved.consecutiveSixes || 0;
    state.gameStatus = 'PLAYING';
    state.totalTurnsCount = saved.totalTurnsCount || 0;
    if (saved.settings) state.settings = Object.assign(state.settings, saved.settings);

    closeAllModals();
    createLudoBoardDOM();
    renderAllTokens();
    updatePlayerCardsUI();
    updateDiceButtonUI();
    updateTurnStatusUI();

    addGameLog(`Resumed match. ${state.players[state.currentTurnIndex].name}'s turn.`);

    if (sound.musicEnabled) {
      sound.startAmbientMusic();
    }

    if (state.players[state.currentTurnIndex].isAI) {
      setTimeout(() => rollDiceAction(), 1000);
    }
  }

  // =========================================================================
  // MODAL CONTROLS & EVENT LISTENERS
  // =========================================================================
  function openModal(id) {
    closeAllModals();
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
  }

  function closeAllModals() {
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(m => m.classList.remove('active'));
  }

  function setupEventListeners() {
    confetti = new ConfettiEngine('confetti-canvas');

    // Dice roll trigger (button and 3D dice click)
    const btnRoll = document.getElementById('btn-roll-dice');
    if (btnRoll) {
      btnRoll.addEventListener('click', () => {
        sound.init();
        rollDiceAction();
      });
    }

    const diceContainer = document.getElementById('dice-container');
    if (diceContainer) {
      diceContainer.addEventListener('click', () => {
        sound.init();
        rollDiceAction();
      });
    }

    // Top Bar Actions
    const btnSound = document.getElementById('btn-sound-toggle');
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        sound.init();
        state.settings.sfx = !state.settings.sfx;
        state.settings.music = state.settings.sfx;
        sound.sfxEnabled = state.settings.sfx;
        sound.musicEnabled = state.settings.music;

        if (sound.musicEnabled) sound.startAmbientMusic();
        else sound.stopAmbientMusic();

        const iconEl = document.getElementById('sound-icon');
        if (iconEl) iconEl.textContent = state.settings.sfx ? '🔊' : '🔇';

        saveSettingsPreferences();
      });
    }

    const btnPause = document.getElementById('btn-pause-menu');
    if (btnPause) {
      btnPause.addEventListener('click', () => {
        openModal('modal-pause');
      });
    }

    // Pause Menu actions
    const btnResume = document.getElementById('btn-resume-game');
    const btnResumeX = document.getElementById('btn-resume-game-x');
    if (btnResume) btnResume.addEventListener('click', closeAllModals);
    if (btnResumeX) btnResumeX.addEventListener('click', closeAllModals);

    const btnRestartConfirm = document.getElementById('btn-restart-confirm');
    if (btnRestartConfirm) {
      btnRestartConfirm.addEventListener('click', () => {
        openModal('modal-confirm-restart');
      });
    }

    const btnQuitMenu = document.getElementById('btn-quit-to-menu');
    if (btnQuitMenu) {
      btnQuitMenu.addEventListener('click', () => {
        openModal('modal-main-menu');
      });
    }

    // Confirm Restart modal actions
    const btnRestartYes = document.getElementById('btn-confirm-restart-yes');
    if (btnRestartYes) {
      btnRestartYes.addEventListener('click', () => {
        clearSavedGame();
        openModal('modal-setup');
      });
    }
    const btnRestartNo = document.getElementById('btn-confirm-restart-no');
    if (btnRestartNo) btnRestartNo.addEventListener('click', () => openModal('modal-pause'));

    // Main Menu Buttons
    const btnMenuPlay = document.getElementById('btn-menu-play');
    if (btnMenuPlay) {
      btnMenuPlay.addEventListener('click', () => {
        openModal('modal-setup');
      });
    }

    const btnMenuRules = document.getElementById('btn-menu-rules');
    if (btnMenuRules) {
      btnMenuRules.addEventListener('click', () => {
        openModal('modal-rules');
      });
    }

    const btnMenuSettings = document.getElementById('btn-menu-settings');
    const btnOpenSettings = document.getElementById('btn-open-settings');
    if (btnMenuSettings) btnMenuSettings.addEventListener('click', () => openModal('modal-settings'));
    if (btnOpenSettings) btnOpenSettings.addEventListener('click', () => openModal('modal-settings'));

    const btnMenuAbout = document.getElementById('btn-menu-about');
    if (btnMenuAbout) btnMenuAbout.addEventListener('click', () => openModal('modal-about'));

    // Modal Close X buttons
    const closeBtns = [
      { id: 'btn-close-setup', modal: 'modal-main-menu' },
      { id: 'btn-close-rules', modal: null },
      { id: 'btn-close-settings', modal: null },
      { id: 'btn-close-about', modal: null },
      { id: 'btn-about-close', modal: null }
    ];

    closeBtns.forEach(item => {
      const el = document.getElementById(item.id);
      if (el) {
        el.addEventListener('click', () => {
          if (item.modal) openModal(item.modal);
          else closeAllModals();
        });
      }
    });

    // Setup Modal Player Count Picker
    const countPicker = document.getElementById('player-count-picker');
    if (countPicker) {
      const segBtns = countPicker.querySelectorAll('.seg-btn');
      segBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          segBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const count = parseInt(btn.dataset.count, 10);
          state.settings.playerCount = count;
          renderSetupPlayerList(count);
        });
      });
    }

    // Setup Modal Preset Chips
    setupPresetChips();

    // AI Difficulty Picker
    const diffPicker = document.getElementById('difficulty-picker');
    if (diffPicker) {
      const segBtns = diffPicker.querySelectorAll('.seg-btn');
      segBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          segBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.settings.difficulty = btn.dataset.diff;
        });
      });
    }

    // Start Game Button in Setup
    const btnStartGame = document.getElementById('btn-start-game');
    if (btnStartGame) {
      btnStartGame.addEventListener('click', () => {
        sound.init();
        initializeGameFromSetup();
      });
    }

    // Settings Toggle switches
    setupSettingsToggles();

    // Victory Screen Buttons
    const btnVictoryAgain = document.getElementById('btn-victory-again');
    if (btnVictoryAgain) {
      btnVictoryAgain.addEventListener('click', () => {
        if (confetti) confetti.stop();
        openModal('modal-setup');
      });
    }

    const btnVictoryMenu = document.getElementById('btn-victory-menu');
    if (btnVictoryMenu) {
      btnVictoryMenu.addEventListener('click', () => {
        if (confetti) confetti.stop();
        openModal('modal-main-menu');
      });
    }

    // Resume Modal Actions
    const btnConfirmResume = document.getElementById('btn-confirm-resume');
    const btnRejectResume = document.getElementById('btn-reject-resume');

    if (btnConfirmResume) {
      btnConfirmResume.addEventListener('click', () => {
        const saved = loadSavedGame();
        if (saved) resumeGame(saved);
        else openModal('modal-setup');
      });
    }

    if (btnRejectResume) {
      btnRejectResume.addEventListener('click', () => {
        clearSavedGame();
        openModal('modal-setup');
      });
    }
  }

  function setupPresetChips() {
    const chipVsAI = document.getElementById('preset-vs-ai');
    const chip2P = document.getElementById('preset-2p-local');
    const chipAllHuman = document.getElementById('preset-all-human');
    const chipAiAi = document.getElementById('preset-ai-ai');

    if (chipVsAI) {
      chipVsAI.addEventListener('click', () => {
        updatePlayerCountSegment(4);
        renderSetupPlayerList(4);
      });
    }

    if (chip2P) {
      chip2P.addEventListener('click', () => {
        updatePlayerCountSegment(2);
        renderSetupPlayerList(2);
        const rows = document.querySelectorAll('.player-setup-row');
        rows.forEach(r => {
          const humanBtn = r.querySelector('[data-type="human"]');
          const aiBtn = r.querySelector('[data-type="ai"]');
          if (humanBtn && aiBtn) {
            humanBtn.classList.add('active');
            aiBtn.classList.remove('active');
          }
        });
      });
    }

    if (chipAllHuman) {
      chipAllHuman.addEventListener('click', () => {
        updatePlayerCountSegment(4);
        renderSetupPlayerList(4);
        const rows = document.querySelectorAll('.player-setup-row');
        rows.forEach(r => {
          const humanBtn = r.querySelector('[data-type="human"]');
          const aiBtn = r.querySelector('[data-type="ai"]');
          if (humanBtn && aiBtn) {
            humanBtn.classList.add('active');
            aiBtn.classList.remove('active');
          }
        });
      });
    }

    if (chipAiAi) {
      chipAiAi.addEventListener('click', () => {
        updatePlayerCountSegment(4);
        renderSetupPlayerList(4);
        const rows = document.querySelectorAll('.player-setup-row');
        rows.forEach(r => {
          const humanBtn = r.querySelector('[data-type="human"]');
          const aiBtn = r.querySelector('[data-type="ai"]');
          if (humanBtn && aiBtn) {
            humanBtn.classList.remove('active');
            aiBtn.classList.add('active');
          }
        });
      });
    }
  }

  function updatePlayerCountSegment(count) {
    const countPicker = document.getElementById('player-count-picker');
    if (!countPicker) return;
    const segBtns = countPicker.querySelectorAll('.seg-btn');
    segBtns.forEach(b => {
      if (parseInt(b.dataset.count, 10) === count) b.classList.add('active');
      else b.classList.remove('active');
    });
    state.settings.playerCount = count;
  }

  function setupSettingsToggles() {
    const sfxInput = document.getElementById('setting-sfx');
    const musicInput = document.getElementById('setting-music');
    const animInput = document.getElementById('setting-anim');
    const threeSixesInput = document.getElementById('setting-three-sixes');
    const captureBonusInput = document.getElementById('setting-capture-bonus');
    const homeBonusInput = document.getElementById('setting-home-bonus');
    const saveBtn = document.getElementById('btn-save-settings');

    // Load stored settings if any
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        Object.assign(state.settings, JSON.parse(stored));
      }
    } catch (e) {}

    if (sfxInput) sfxInput.checked = state.settings.sfx;
    if (musicInput) musicInput.checked = state.settings.music;
    if (animInput) animInput.checked = state.settings.animations;
    if (threeSixesInput) threeSixesInput.checked = state.settings.threeSixes;
    if (captureBonusInput) captureBonusInput.checked = state.settings.captureBonus;
    if (homeBonusInput) homeBonusInput.checked = state.settings.homeBonus;

    sound.sfxEnabled = state.settings.sfx;
    sound.musicEnabled = state.settings.music;

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        state.settings.sfx = sfxInput ? sfxInput.checked : true;
        state.settings.music = musicInput ? musicInput.checked : true;
        state.settings.animations = animInput ? animInput.checked : true;
        state.settings.threeSixes = threeSixesInput ? threeSixesInput.checked : true;
        state.settings.captureBonus = captureBonusInput ? captureBonusInput.checked : true;
        state.settings.homeBonus = homeBonusInput ? homeBonusInput.checked : true;

        sound.sfxEnabled = state.settings.sfx;
        sound.musicEnabled = state.settings.music;

        if (sound.musicEnabled) sound.startAmbientMusic();
        else sound.stopAmbientMusic();

        saveSettingsPreferences();
        closeAllModals();
      });
    }
  }

  function saveSettingsPreferences() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (e) {}
  }

  // =========================================================================
  // BOOTSTRAP / INITIALIZATION
  // =========================================================================
  function initApp() {
    createLudoBoardDOM();
    setupEventListeners();
    renderSetupPlayerList(4);

    // Check for existing saved match
    const saved = loadSavedGame();
    if (saved && saved.gameStatus === 'PLAYING' && saved.players && saved.players.length >= 2) {
      openModal('modal-resume');
    } else {
      openModal('modal-main-menu');
    }
  }

  // Start after DOM load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

})();
