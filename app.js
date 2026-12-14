/* Tile Tile — app shell, four games, play-time limits. No libraries, no network, no tracking. */
(function () {
  'use strict';

  var APP = {
    name: 'Tile Tile',
    version: '1.0.0',
    products: 'https://harshavarthanep.github.io/products/',
    feedback: 'mailto:h24creationz@gmail.com?subject=' + encodeURIComponent('Tile Tile feedback')
  };
  var E = window.Engine;
  var GAMES = {
    slide:   { name: 'Slide',   desc: 'Rebuild the picture',        color: '#FF9500' },
    connect: { name: 'Connect', desc: 'Join dots, fill every space', color: '#AF52DE' },
    roll:    { name: 'Roll',    desc: 'Build a path for the ball',   color: '#34C759' },
    loop:    { name: 'Loop',    desc: 'Turn tiles to close loops',   color: '#007AFF' }
  };
  var ORDER = ['slide', 'connect', 'roll', 'loop'];
  var PAL = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#A2845E'];
  var ICONS = {
    slide: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2"/><path d="M15.5 16.75h5M18 14.25v5" opacity=".55"/></svg>',
    connect: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.6 6H14a4 4 0 0 1 4 4v5.4"/></svg>',
    roll: '<svg viewBox="0 0 24 24"><circle cx="6.5" cy="6.5" r="3"/><path d="M9.5 6.5H14a3.5 3.5 0 0 1 3.5 3.5v10"/><path d="M14 20h7"/></svg>',
    loop: '<svg viewBox="0 0 24 24"><path d="M12 12c-1.8-2.6-3.2-3.8-5-3.8a3.8 3.8 0 0 0 0 7.6c1.8 0 3.2-1.2 5-3.8s3.2-3.8 5-3.8a3.8 3.8 0 0 1 0 7.6c-1.8 0-3.2-1.2-5-3.8Z"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    hint: '<svg viewBox="0 0 24 24"><path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    num: '<svg viewBox="0 0 24 24"><path d="M4.5 9l2-1.5V16.5M9.5 9a1.9 1.9 0 0 1 3.4 1.1c0 2-3.4 3.4-3.4 6.4h3.6M15.5 8h3.4l-2 2.8a2.3 2.3 0 1 1-1.6 4.2"/></svg>',
    photo: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="M21 15.5l-5-5-8.5 8.5"/></svg>'
  };

  function $(s) { return document.querySelector(s); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function fmtTime(s) { s = Math.max(0, s | 0); var h = (s / 3600) | 0, m = ((s % 3600) / 60) | 0, x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  var DEBUG = /[?&]debug=1/.test(location.search);

  /* ================= STORAGE (tiny, self-cleaning) ================= */
  var Store = (function () {
    var KEY = 'tiletile:v1';
    var ls = null;
    try { ls = window.localStorage; ls.setItem('tiletile:t', '1'); ls.removeItem('tiletile:t'); } catch (e) { ls = null; }
    function defaults() { return { v: 1, settings: { sound: true, haptics: true, theme: 'auto', numbers: false }, games: {}, solved: 0 }; }
    function cleanGame(s) {
      var o = { level: 1, max: 1, recent: [], save: null };
      if (s && typeof s === 'object') {
        o.max = E.clampLevel(s.max);
        o.level = Math.min(E.clampLevel(s.level), o.max);
        if (Array.isArray(s.recent)) o.recent = s.recent.filter(function (x) { return x && typeof x === 'object'; }).slice(-5);
        if (s.save && typeof s.save === 'object' && s.save.level === o.level) o.save = s.save;
      }
      return o;
    }
    function clean(d) {
      var out = defaults(), k;
      if (!d || typeof d !== 'object') d = {};
      if (d.settings && typeof d.settings === 'object') {
        for (k in out.settings) if (typeof d.settings[k] === typeof out.settings[k]) out.settings[k] = d.settings[k];
      }
      if (['auto', 'light', 'dark'].indexOf(out.settings.theme) < 0) out.settings.theme = 'auto';
      ORDER.forEach(function (g) { out.games[g] = cleanGame(d.games && d.games[g]); });
      out.solved = (typeof d.solved === 'number' && isFinite(d.solved)) ? Math.max(0, Math.floor(d.solved)) : 0;
      return out;
    }
    var data;
    try { data = clean(ls ? JSON.parse(ls.getItem(KEY) || 'null') : null); } catch (e) { data = clean(null); }
    // remove any leftover keys from older versions so storage never grows
    try {
      if (ls) for (var i = ls.length - 1; i >= 0; i--) { var key = ls.key(i); if (key && key.indexOf('tiletile') === 0 && key !== KEY) ls.removeItem(key); }
    } catch (e) {}
    function save() {
      if (!ls) return;
      try { ls.setItem(KEY, JSON.stringify(data)); }
      catch (e) { try { ORDER.forEach(function (g) { data.games[g].save = null; data.games[g].recent = []; }); ls.setItem(KEY, JSON.stringify(data)); } catch (e2) {} }
    }
    return {
      get data() { return data; },
      g: function (id) { return data.games[id]; },
      save: save,
      reset: function () { var s = data.settings; data = clean(null); data.settings = s; save(); },
      persistent: !!ls,
      bytes: function () { try { return (ls && ls.getItem(KEY) || '').length; } catch (e) { return 0; } }
    };
  })();

  /* ================= SOUND & VIBRATION ================= */
  var Sfx = {
    ctx: null,
    unlock: function () {
      if (!Store.data.settings.sound) return;
      try {
        if (!this.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
    },
    tone: function (f, d, type, g, when) {
      var c = this.ctx, o = c.createOscillator(), gn = c.createGain(), t = c.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = f;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(g || 0.05, t + 0.01);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + d + 0.03);
    },
    play: function (name) {
      if (!Store.data.settings.sound) return;
      this.unlock(); if (!this.ctx) return;
      var self = this;
      try {
        if (name === 'tap') this.tone(660, 0.06, 'sine', 0.035);
        else if (name === 'move') this.tone(392, 0.07, 'triangle', 0.05);
        else if (name === 'pop') this.tone(880, 0.09, 'sine', 0.05);
        else if (name === 'star') { this.tone(1175, 0.12, 'sine', 0.05); this.tone(1568, 0.16, 'sine', 0.04, 0.07); }
        else if (name === 'hint') { this.tone(740, 0.1, 'sine', 0.04); this.tone(988, 0.14, 'sine', 0.04, 0.08); }
        else if (name === 'win') [523, 659, 784, 1047].forEach(function (f, i) { self.tone(f, 0.3, 'sine', 0.05, i * 0.09); });
      } catch (e) {}
    }
  };
  var canVibrate = typeof navigator.vibrate === 'function';
  function buzz(p) { if (canVibrate && Store.data.settings.haptics) try { navigator.vibrate(p); } catch (e) {} }

  /* ================= THEME ================= */
  var C = {};
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { var t = Store.data.settings.theme; return t === 'dark' || (t === 'auto' && darkMQ && darkMQ.matches); }
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    ['bg', 'card', 'fg', 'muted', 'line', 'board', 'tile', 'tile-fixed', 'pipe', 'dot', 'accent'].forEach(function (k) {
      C[k.replace('-', '_')] = cs.getPropertyValue('--' + k).trim() || '#888';
    });
  }
  function applyTheme() {
    var t = Store.data.settings.theme;
    document.documentElement.setAttribute('data-theme', t);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var isDarkMeta = /dark/.test(metas[i].getAttribute('media') || '');
      metas[i].setAttribute('content', t === 'auto' ? (isDarkMeta ? '#000000' : '#F2F2F7') : (t === 'dark' ? '#000000' : '#F2F2F7'));
    }
    readColors(); requestDraw();
  }
  if (darkMQ) {
    var onScheme = function () { readColors(); requestDraw(); };
    if (darkMQ.addEventListener) darkMQ.addEventListener('change', onScheme); else if (darkMQ.addListener) darkMQ.addListener(onScheme);
  }

  /* ================= DRAW HELPERS ================= */
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function starPath(ctx, cx, cy, R) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? R * 0.45 : R;
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
  }
  function alpha(hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  var _emoji = null;
  function emojiOK() {
    if (_emoji !== null) return _emoji;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 24;
      var g = c.getContext('2d'); g.textBaseline = 'top';
      g.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
      g.fillText('🦊', 0, 0);
      var d = g.getImageData(0, 0, 24, 24).data; _emoji = false;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && (Math.abs(d[i] - d[i + 1]) > 40 || Math.abs(d[i + 1] - d[i + 2]) > 40)) { _emoji = true; break; }
    } catch (e) { _emoji = true; }
    return _emoji;
  }

  /* Picture for Slide: drawn by code (no image files, works offline, nothing to download). */
  function makePicture(L, size) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), h = L.hue, r = E.makeRng(L.deco), i;
    var grad = g.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, 'hsl(' + h + ',72%,74%)'); grad.addColorStop(1, 'hsl(' + ((h + 45) % 360) + ',62%,52%)');
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    for (i = 0; i < 18; i++) {
      var rad = size * (0.02 + r() * 0.1);
      g.fillStyle = 'hsla(' + ((h + r() * 120) % 360) + ',90%,' + (70 + r() * 25) + '%,' + (0.12 + r() * 0.22) + ')';
      g.beginPath(); g.arc(r() * size, r() * size, rad, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = size * 0.012;
    for (i = 0; i < 5; i++) { g.beginPath(); g.arc(r() * size, r() * size, size * (0.05 + r() * 0.08), 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = 'hsla(' + ((h + 180) % 360) + ',95%,92%,.6)';
    g.beginPath(); g.arc(size * 0.8, size * 0.2, size * 0.12, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'hsla(' + ((h + 100) % 360) + ',50%,38%,.38)';
    g.beginPath(); g.moveTo(0, size * 0.8);
    g.quadraticCurveTo(size * 0.3, size * 0.64, size * 0.6, size * 0.78);
    g.quadraticCurveTo(size * 0.85, size * 0.9, size, size * 0.74);
    g.lineTo(size, size); g.lineTo(0, size); g.closePath(); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = Math.floor(size * 0.56) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
    g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = size * 0.04; g.shadowOffsetY = size * 0.015;
    if (emojiOK()) g.fillText(L.pic.e, size / 2, size * 0.54);
    else {
      // device has no emoji font: draw the picture's name instead
      g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.92)';
      g.beginPath(); g.arc(size / 2, size * 0.5, size * 0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'hsl(' + h + ',55%,32%)';
      var fs = size * 0.13; g.font = '700 ' + fs + 'px -apple-system,system-ui,sans-serif';
      while (g.measureText(L.pic.name).width > size * 0.54 && fs > 10) { fs -= 2; g.font = '700 ' + fs + 'px -apple-system,system-ui,sans-serif'; }
      g.fillText(L.pic.name, size / 2, size * 0.5);
    }
    return c;
  }

  /* ================= GAME: SLIDE ================= */
  function SlideCtrl(L, saved, api) {
    var n = L.n, cells = n * n, B = cells - 1;
    var tiles = L.tiles.slice();
    if (saved && Array.isArray(saved.tiles) && saved.tiles.length === cells &&
        saved.tiles.slice().sort(function (a, b) { return a - b; }).every(function (v, i) { return v === i; })) tiles = saved.tiles.slice();
    var blank = tiles.indexOf(B), won = false, peekUntil = 0, winT = 0, custom = null;
    var disp = new Float32Array(cells * 2), box = { x: 0, y: 0, s: 100 }, pic = null, picPx = 0, start = null;
    function snap() { tiles.forEach(function (id, p) { disp[id * 2] = p % n; disp[id * 2 + 1] = (p / n) | 0; }); }
    snap();
    function ensurePic() {
      if (custom) { pic = custom; return; }
      var need = Math.max(240, Math.min(1400, Math.round(box.s * api.dpr())));
      if (!pic || Math.abs(picPx - need) > need * 0.25) { pic = makePicture(L, need); picPx = need; }
    }
    function cellAt(x, y) {
      var cs = box.s / n, c = Math.floor((x - box.x) / cs), r = Math.floor((y - box.y) / cs);
      return (c < 0 || r < 0 || c >= n || r >= n) ? -1 : r * n + c;
    }
    function solved() { for (var i = 0; i < cells; i++) if (tiles[i] !== i) return false; return true; }
    function tryMove(p) {
      if (won || p < 0 || p === blank) return false;
      var pr = (p / n) | 0, pc = p % n, br = (blank / n) | 0, bc = blank % n, step, c, r, count = 0;
      if (pr !== br && pc !== bc) return false;
      api.before();
      if (pr === br) { step = pc < bc ? -1 : 1; for (c = bc; c !== pc; c += step) { tiles[pr * n + c] = tiles[pr * n + c + step]; count++; } }
      else { step = pr < br ? -1 : 1; for (r = br; r !== pr; r += step) { tiles[r * n + bc] = tiles[(r + step) * n + bc]; count++; } }
      tiles[p] = B; blank = p;
      api.after(count, 'move');
      if (solved()) { won = true; api.solved({ text: custom ? 'You rebuilt your photo.' : 'You rebuilt the ' + L.pic.name + ' ' + L.pic.e }); }
      return true;
    }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 8; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; ensurePic(); },
      draw: function (ctx) {
        var x = box.x, y = box.y, s = box.s, cs = s / n, gap = Math.max(1, cs * 0.022), rad = Math.min(12, cs * 0.12), anim = false;
        ctx.fillStyle = C.board; rr(ctx, x - 4, y - 4, s + 8, s + 8, rad + 4); ctx.fill();
        var sc = pic.width / n, showNum = api.setting('numbers');
        for (var p = 0; p < cells; p++) {
          var id = tiles[p]; if (id === B) continue;
          var tx = p % n, ty = (p / n) | 0, dx = disp[id * 2], dy = disp[id * 2 + 1];
          dx += (tx - dx) * 0.38; dy += (ty - dy) * 0.38;
          if (Math.abs(tx - dx) < 0.003) dx = tx; else anim = true;
          if (Math.abs(ty - dy) < 0.003) dy = ty; else anim = true;
          disp[id * 2] = dx; disp[id * 2 + 1] = dy;
          var px = x + dx * cs + gap, py = y + dy * cs + gap, w = cs - gap * 2;
          ctx.save(); rr(ctx, px, py, w, w, rad); ctx.clip();
          ctx.drawImage(pic, (id % n) * sc, ((id / n) | 0) * sc, sc, sc, px, py, w, w);
          ctx.restore();
          if (showNum && !won) {
            var fs = Math.max(10, cs * 0.2), label = String(id + 1);
            ctx.font = '600 ' + fs + 'px -apple-system,system-ui,sans-serif';
            var tw = ctx.measureText(label).width + fs * 0.7;
            ctx.fillStyle = 'rgba(0,0,0,.5)'; rr(ctx, px + w * 0.06, py + w * 0.06, tw, fs * 1.35, fs * 0.67); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(label, px + w * 0.06 + tw / 2, py + w * 0.06 + fs * 0.7);
          }
        }
        if (won) {
          winT = Math.min(1, winT + 0.05); if (winT < 1) anim = true;
          ctx.save(); ctx.globalAlpha = winT; rr(ctx, x, y, s, s, rad); ctx.clip(); ctx.drawImage(pic, 0, 0, pic.width, pic.height, x, y, s, s); ctx.restore();
        }
        if (now() < peekUntil) {
          ctx.save(); ctx.globalAlpha = 0.97; rr(ctx, x, y, s, s, rad); ctx.clip(); ctx.drawImage(pic, 0, 0, pic.width, pic.height, x, y, s, s); ctx.restore();
          anim = true;
        }
        return anim;
      },
      down: function (x, y) { start = { x: x, y: y }; },
      move: function () {},
      up: function (x, y) {
        if (!start) return; var s0 = start; start = null;
        var p = cellAt(s0.x, s0.y), dx = x - s0.x, dy = y - s0.y, cs = box.s / n;
        if (Math.hypot(dx, dy) > cs * 0.28 && p >= 0) {
          var pr = (p / n) | 0, pc = p % n, br = (blank / n) | 0, bc = blank % n;
          if (Math.abs(dx) > Math.abs(dy)) { if (pr === br && Math.sign(dx) === Math.sign(bc - pc)) tryMove(p); }
          else if (pc === bc && Math.sign(dy) === Math.sign(br - pr)) tryMove(p);
        } else tryMove(p);
      },
      key: function (k) {
        var br = (blank / n) | 0, bc = blank % n;
        if (k === 'ArrowLeft' && bc < n - 1) tryMove(blank + 1);
        else if (k === 'ArrowRight' && bc > 0) tryMove(blank - 1);
        else if (k === 'ArrowUp' && br < n - 1) tryMove(blank + n);
        else if (k === 'ArrowDown' && br > 0) tryMove(blank - n);
      },
      hint: function () { peekUntil = now() + 1800; api.redraw(); return true; },
      setPhoto: function (canvas) { custom = canvas; pic = canvas; api.redraw(); },
      snapshot: function () { return tiles.slice(); },
      restore: function (t) { tiles = t.slice(); blank = tiles.indexOf(B); },
      serialize: function () { return { tiles: tiles.slice() }; },
      stats: function () { return ''; },
      debugSolve: function () { tiles = tiles.map(function (_, i) { return i; }); tiles[B] = B; blank = B; won = true; api.solved({ text: 'You rebuilt the ' + L.pic.name + ' ' + L.pic.e }); },
      get won() { return won; }
    };
  }

  /* ================= GAME: ROLL ================= */
  function RollCtrl(L, saved, api) {
    var n = L.n, cells = n * n, byId = [], i;
    L.grid.forEach(function (t) { byId[t.id] = t; });
    function cloneT(t) { return { k: t.k, m: t.m, fx: t.fx, st: t.st, id: t.id, got: false }; }
    var grid = L.grid.map(cloneT);
    if (saved && Array.isArray(saved.order) && saved.order.length === cells) {
      try {
        var seen = {};
        var g2 = saved.order.map(function (id) { if (!byId[id] || seen[id]) throw 0; seen[id] = 1; return cloneT(byId[id]); });
        g2.forEach(function (t, j) { if (t.fx && t.id !== j) throw 0; });
        grid = g2;
      } catch (e) {}
    }
    var off = {}, trace = E.rollTrace(grid, n), won = false, ball = null, hintUntil = 0, collected = 0, box = { x: 0, y: 0, s: 100 }, start = null;
    var accent = api.accent;
    function cellAt(x, y) {
      var cs = box.s / n, c = Math.floor((x - box.x) / cs), r = Math.floor((y - box.y) / cs);
      return (c < 0 || r < 0 || c >= n || r >= n) ? -1 : r * n + c;
    }
    function startBall() {
      var pts = [], path = trace.path;
      path.forEach(function (c, j) {
        var cx = c % n + 0.5, cy = ((c / n) | 0) + 0.5;
        if (j > 0) { var pc = path[j - 1]; pts.push([((pc % n + 0.5) + cx) / 2, ((((pc / n) | 0) + 0.5) + cy) / 2, -1]); }
        pts.push([cx, cy, c]);
      });
      ball = { pts: pts, i: 0, t: 0, last: now() };
      api.redraw();
    }
    function tryMove(p) {
      if (won || ball || p < 0) return;
      var t = grid[p]; if (t.fx || t.k === 'empty') return;
      for (var d = 0; d < 4; d++) {
        var q = E.nb(p, d, n, n);
        if (q >= 0 && grid[q].k === 'empty') {
          api.before();
          var e = grid[q]; grid[q] = t; grid[p] = e;
          off[t.id] = [(p % n) - (q % n), ((p / n) | 0) - ((q / n) | 0)];
          api.after(1, 'move');
          trace = E.rollTrace(grid, n);
          if (trace.ok) startBall();
          return;
        }
      }
    }
    function drawPipes(ctx, m, cx, cy, half, color, width) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
      ctx.beginPath();
      if (m & 1) { ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - half); }
      if (m & 2) { ctx.moveTo(cx, cy); ctx.lineTo(cx + half, cy); }
      if (m & 4) { ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + half); }
      if (m & 8) { ctx.moveTo(cx, cy); ctx.lineTo(cx - half, cy); }
      ctx.stroke();
    }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 8; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; },
      draw: function (ctx) {
        var x = box.x, y = box.y, s = box.s, cs = s / n, gap = cs * 0.035, rad = Math.min(14, cs * 0.16), anim = false, j;
        ctx.fillStyle = C.board; rr(ctx, x - 4, y - 4, s + 8, s + 8, rad + 4); ctx.fill();
        var lit = {}; trace.path.forEach(function (c) { lit[c] = 1; });
        for (var p = 0; p < cells; p++) {
          var t = grid[p]; if (t.k === 'empty') continue;
          var o = off[t.id], ox = 0, oy = 0;
          if (o) { o[0] *= 0.6; o[1] *= 0.6; if (Math.abs(o[0]) + Math.abs(o[1]) < 0.004) delete off[t.id]; else anim = true; ox = o[0]; oy = o[1]; }
          var px = x + (p % n + ox) * cs + gap, py = y + (((p / n) | 0) + oy) * cs + gap, w = cs - gap * 2, cx = px + w / 2, cy = py + w / 2;
          ctx.fillStyle = t.fx ? C.tile_fixed : C.tile; rr(ctx, px, py, w, w, rad); ctx.fill();
          if (t.fx && t.k === 'pipe') {
            ctx.fillStyle = C.pipe;
            [[0.13, 0.13], [0.87, 0.13], [0.13, 0.87], [0.87, 0.87]].forEach(function (q) { ctx.beginPath(); ctx.arc(px + w * q[0], py + w * q[1], Math.max(1.2, w * 0.035), 0, 7); ctx.fill(); });
          }
          if (t.k === 'block') { ctx.fillStyle = C.board; rr(ctx, px + w * 0.3, py + w * 0.3, w * 0.4, w * 0.4, w * 0.1); ctx.fill(); continue; }
          var col = (lit[p] && !o) ? accent : C.pipe;
          ctx.save(); rr(ctx, px, py, w, w, rad); ctx.clip();
          drawPipes(ctx, t.m, cx, cy, w / 2, col, cs * 0.2);
          ctx.restore();
          if (t.k === 'start') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, cs * 0.24, 0, 7); ctx.fill(); }
          if (t.k === 'end') {
            ctx.fillStyle = C.tile_fixed; ctx.beginPath(); ctx.arc(cx, cy, cs * 0.25, 0, 7); ctx.fill();
            ctx.strokeStyle = accent; ctx.lineWidth = cs * 0.07; ctx.beginPath(); ctx.arc(cx, cy, cs * 0.22, 0, 7); ctx.stroke();
            ctx.fillStyle = alpha(accent, 0.25); ctx.beginPath(); ctx.arc(cx, cy, cs * 0.12, 0, 7); ctx.fill();
          }
          if (t.st && !t.got) { ctx.fillStyle = '#FFCC00'; starPath(ctx, cx, cy, cs * 0.17); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1; ctx.stroke(); }
        }
        if (now() < hintUntil) {
          anim = true;
          ctx.save(); ctx.setLineDash([cs * 0.08, cs * 0.08]);
          for (var key in L.sol) {
            var c = +key, hx = x + (c % n) * cs + cs / 2, hy = y + ((c / n) | 0) * cs + cs / 2;
            ctx.globalAlpha = 0.85; drawPipes(ctx, L.sol[key], hx, hy, cs / 2 - gap, accent, cs * 0.06);
            ctx.globalAlpha = 0.5; ctx.strokeStyle = accent; ctx.lineWidth = 2; rr(ctx, x + (c % n) * cs + gap * 2, y + ((c / n) | 0) * cs + gap * 2, cs - gap * 4, cs - gap * 4, rad); ctx.stroke();
          }
          ctx.restore();
        }
        // ball
        var bx, by;
        if (ball) {
          var tnow = now(), dt = Math.min(0.05, (tnow - ball.last) / 1000); ball.last = tnow;
          ball.t += dt * Math.max(9, ball.pts.length / 2.4);
          while (ball.t >= 1 && ball.i < ball.pts.length - 1) {
            ball.t -= 1; ball.i++;
            var cell = ball.pts[ball.i][2];
            if (cell >= 0 && grid[cell].st && !grid[cell].got) { grid[cell].got = true; collected++; api.sfx('star'); buzz(8); api.redraw(); }
          }
          if (ball.i >= ball.pts.length - 1) {
            var last = ball.pts[ball.pts.length - 1]; bx = last[0]; by = last[1];
            if (!won) { won = true; api.solved({ stars: collected, of: L.stars, text: collected === L.stars && L.stars ? 'The ball made it home with every star.' : 'The ball made it home.' }); }
          } else {
            var a = ball.pts[ball.i], b = ball.pts[ball.i + 1];
            bx = a[0] + (b[0] - a[0]) * ball.t; by = a[1] + (b[1] - a[1]) * ball.t; anim = true;
          }
        } else {
          for (j = 0; j < cells; j++) if (grid[j].k === 'start') { bx = j % n + 0.5; by = ((j / n) | 0) + 0.5; break; }
        }
        var X = x + bx * cs, Y = y + by * cs, R = cs * 0.17;
        var gr = ctx.createRadialGradient(X - R * 0.35, Y - R * 0.4, R * 0.1, X, Y, R);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#c7c7cc'); gr.addColorStop(1, '#6e6e73');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill();
        return anim;
      },
      down: function (x, y) { start = { x: x, y: y }; },
      move: function () {},
      up: function (x, y) {
        if (!start) return; var s0 = start; start = null;
        var p = cellAt(s0.x, s0.y), dx = x - s0.x, dy = y - s0.y, cs = box.s / n;
        if (p < 0) return;
        if (Math.hypot(dx, dy) > cs * 0.28) {
          var d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
          var q = E.nb(p, d, n, n);
          if (q >= 0 && grid[q].k === 'empty') tryMove(p);
        } else tryMove(p);
      },
      key: function (k) {
        var e = -1; for (var j = 0; j < cells; j++) if (grid[j].k === 'empty') { e = j; break; }
        var er = (e / n) | 0, ec = e % n;
        if (k === 'ArrowLeft' && ec < n - 1) tryMove(e + 1);
        else if (k === 'ArrowRight' && ec > 0) tryMove(e - 1);
        else if (k === 'ArrowUp' && er < n - 1) tryMove(e + n);
        else if (k === 'ArrowDown' && er > 0) tryMove(e - n);
      },
      hint: function () { if (won || ball) return false; hintUntil = now() + 2800; api.redraw(); return true; },
      snapshot: function () { return grid.slice(); },
      restore: function (g) { grid = g.slice(); off = {}; trace = E.rollTrace(grid, n); },
      serialize: function () { return { order: grid.map(function (t) { return t.id; }) }; },
      stats: function () { var on = 0; trace.path.forEach(function (c) { if (grid[c].st) on++; }); return L.stars ? ' · <b>★ ' + (ball ? collected : on) + '/' + L.stars + '</b>' : ''; },
      debugSolve: function () { var g = []; grid.forEach(function (t) { g[t.id] = t; }); grid = g; trace = E.rollTrace(grid, n); if (trace.ok) startBall(); },
      get won() { return won; }
    };
  }

  /* ================= GAME: LOOP ================= */
  function LoopCtrl(L, saved, api) {
    var rows = L.rows, cols = L.cols, cells = rows * cols;
    function rotEq(a, b) { for (var k = 0; k < 4; k++) { if (a === b) return true; a = E.rot(a); } return false; }
    var cur = L.cur.slice();
    if (saved && Array.isArray(saved.cur) && saved.cur.length === cells && saved.cur.every(function (m, j) { return typeof m === 'number' && rotEq(m, L.sol[j]); })) cur = saved.cur.slice();
    var ang = new Float32Array(cells), won = false, winT = 0, box = { x: 0, y: 0, cs: 40 }, start = null;
    var BASES = [1, 5, 3, 7, 15];
    function shapeOf(m) {
      for (var b = 0; b < BASES.length; b++) { var x = BASES[b]; for (var k = 0; k < 4; k++) { if (x === m) return [BASES[b], k]; x = E.rot(x); } }
      return [0, 0];
    }
    function cellAt(x, y) {
      var c = Math.floor((x - box.x) / box.cs), r = Math.floor((y - box.y) / box.cs);
      return (c < 0 || r < 0 || c >= cols || r >= rows) ? -1 : r * cols + c;
    }
    function check() {
      if (!won && E.loopSolved(cur, rows, cols)) { won = true; api.solved({ text: 'Every loop is closed.', delay: 700 }); }
    }
    function tap(p) {
      if (won || p < 0 || cur[p] === 0) return;
      api.before(); cur[p] = E.rot(cur[p]); ang[p] -= Math.PI / 2; api.after(1, 'tap'); check();
    }
    return {
      layout: function (w, h) { var cs = Math.floor(Math.min((w - 4) / cols, (h - 4) / rows)); box = { cs: Math.max(12, cs), x: Math.round((w - cs * cols) / 2), y: Math.round((h - cs * rows) / 2) }; },
      draw: function (ctx) {
        var cs = box.cs, h = cs / 2, anim = false;
        if (won) { winT = Math.min(1, winT + 0.04); if (winT < 1) anim = true; }
        var col = won ? api.accent : C.fg;
        ctx.lineWidth = cs * 0.13; ctx.lineCap = 'round'; ctx.strokeStyle = col;
        for (var p = 0; p < cells; p++) {
          var m = cur[p]; if (!m) continue;
          if (ang[p]) { ang[p] *= 0.62; if (Math.abs(ang[p]) < 0.01) ang[p] = 0; else anim = true; }
          var sh = shapeOf(m), cx = box.x + (p % cols) * cs + h, cy = box.y + ((p / cols) | 0) * cs + h;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(sh[1] * Math.PI / 2 + ang[p]);
          if (won) { var sc = 1 + Math.sin(winT * Math.PI) * 0.06; ctx.scale(sc, sc); }
          var b = sh[0], r0 = cs * 0.19;
          if (b === 1) {
            ctx.beginPath(); ctx.arc(0, 0, r0, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -r0); ctx.lineTo(0, -h); ctx.stroke();
          } else if (b === 5) {
            ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, h); ctx.stroke();
          } else if (b === 3) {
            ctx.beginPath(); ctx.arc(h, -h, h, Math.PI / 2, Math.PI); ctx.stroke();
          } else if (b === 7) {
            ctx.beginPath(); ctx.arc(h, -h, h, Math.PI / 2, Math.PI); ctx.stroke();
            ctx.beginPath(); ctx.arc(h, h, h, Math.PI, Math.PI * 1.5); ctx.stroke();
          } else if (b === 15) {
            ctx.beginPath(); ctx.arc(h, -h, h, Math.PI / 2, Math.PI); ctx.stroke();
            ctx.beginPath(); ctx.arc(h, h, h, Math.PI, Math.PI * 1.5); ctx.stroke();
            ctx.beginPath(); ctx.arc(-h, h, h, Math.PI * 1.5, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(-h, -h, h, 0, Math.PI / 2); ctx.stroke();
          }
          ctx.restore();
        }
        return anim;
      },
      down: function (x, y) { start = { x: x, y: y }; },
      move: function () {},
      up: function (x, y) {
        if (!start) return; var s0 = start; start = null;
        if (Math.hypot(x - s0.x, y - s0.y) > box.cs * 0.6) return;
        tap(cellAt(s0.x, s0.y));
      },
      key: function () {},
      hint: function () {
        if (won) return false;
        var wrong = []; for (var j = 0; j < cells; j++) if (cur[j] !== L.sol[j]) wrong.push(j);
        if (!wrong.length) return false;
        var p = wrong[Math.floor(Math.random() * wrong.length)];
        api.before();
        var k = 0; while (cur[p] !== L.sol[p] && k < 4) { cur[p] = E.rot(cur[p]); ang[p] -= Math.PI / 2; k++; }
        api.redraw(); check(); return true;
      },
      snapshot: function () { return cur.slice(); },
      restore: function (c) { cur = c.slice(); },
      serialize: function () { return { cur: cur.slice() }; },
      stats: function () { return ''; },
      debugSolve: function () { cur = L.sol.slice(); api.redraw(); check(); },
      get won() { return won; }
    };
  }

  /* ================= GAME: CONNECT ================= */
  function ConnectCtrl(L, saved, api) {
    var n = L.n, cells = n * n, K = L.dots.length, j;
    var endColor = new Int16Array(cells); for (j = 0; j < cells; j++) endColor[j] = -1;
    L.dots.forEach(function (d, k) { endColor[d.a] = k; endColor[d.b] = k; });
    function valid(ps) {
      if (!Array.isArray(ps) || ps.length !== K) return false;
      var used = new Uint8Array(cells);
      for (var k = 0; k < K; k++) {
        var p = ps[k]; if (!Array.isArray(p)) return false;
        for (var i = 0; i < p.length; i++) {
          var c = p[i];
          if (typeof c !== 'number' || c < 0 || c >= cells || c !== Math.floor(c) || used[c]) return false;
          used[c] = 1;
          if (i === 0 && endColor[c] !== k) return false;
          if (i > 0 && !E.adjacent(p[i - 1], c, n)) return false;
          if (i > 0 && endColor[c] >= 0 && (endColor[c] !== k || i !== p.length - 1)) return false;
        }
      }
      return true;
    }
    var paths = L.dots.map(function () { return []; });
    if (saved && valid(saved.paths)) paths = saved.paths.map(function (p) { return p.slice(); });
    var active = -1, snapB = null, won = false, lastCell = -1, box = { x: 0, y: 0, s: 100 }, pointer = null, warned = '';
    function clone() { return paths.map(function (p) { return p.slice(); }); }
    function owners() { var o = new Int16Array(cells); for (var i = 0; i < cells; i++) o[i] = -1; paths.forEach(function (p, k) { p.forEach(function (c) { o[c] = k; }); }); return o; }
    function complete(k) {
      var p = paths[k]; if (p.length < 2) return false;
      var d = L.dots[k], a = p[0], b = p[p.length - 1];
      return (a === d.a && b === d.b) || (a === d.b && b === d.a);
    }
    function cellAt(x, y) {
      var cs = box.s / n, c = Math.floor((x - box.x) / cs), r = Math.floor((y - box.y) / cs);
      return (c < 0 || r < 0 || c >= n || r >= n) ? -1 : r * n + c;
    }
    function extend(next) {
      var p = paths[active], head = p[p.length - 1];
      if (!E.adjacent(head, next, n)) return false;
      if (p.length >= 2 && p[p.length - 2] === next) { p.pop(); return true; }
      var idx = p.indexOf(next); if (idx >= 0) { p.length = idx + 1; return true; }
      if (complete(active)) return false;
      var ec = endColor[next];
      if (ec >= 0) { if (ec === active) { p.push(next); api.sfx('pop'); buzz(10); return true; } return false; }
      var o = owners();
      if (o[next] >= 0 && o[next] !== active) { var q = paths[o[next]]; q.length = q.indexOf(next); }
      p.push(next); return true;
    }
    function stepTo(target) {
      for (var g = 0; g < n * 2; g++) {
        var p = paths[active], head = p[p.length - 1];
        if (head === target) break;
        var hr = (head / n) | 0, hc = head % n, tr = (target / n) | 0, tc = target % n, next;
        if (Math.abs(tc - hc) >= Math.abs(tr - hr)) next = head + (tc > hc ? 1 : -1);
        else next = head + (tr > hr ? n : -n);
        if (!extend(next)) break;
      }
      var pp = paths[active]; lastCell = pp[pp.length - 1];
    }
    function filledCount() { var o = owners(), f = 0; for (var i = 0; i < cells; i++) if (o[i] >= 0) f++; return f; }
    function check() {
      var all = true; for (var k = 0; k < K; k++) if (!complete(k)) { all = false; break; }
      if (!all) { warned = ''; return; }
      if (filledCount() === cells) { won = true; api.solved({ text: 'Every dot is connected.' }); }
      else { var sig = JSON.stringify(paths); if (warned !== sig) { warned = sig; api.toast('Nice! Now fill every dot to finish'); } }
    }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 4; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; },
      draw: function (ctx) {
        var cs = box.s / n, x0 = box.x, y0 = box.y, o = owners(), i, k;
        function cx(c) { return x0 + (c % n) * cs + cs / 2; }
        function cy(c) { return y0 + ((c / n) | 0) * cs + cs / 2; }
        for (i = 0; i < cells; i++) {
          if (o[i] >= 0) {
            ctx.fillStyle = alpha(PAL[L.dots[o[i]].c], won ? 0.22 : 0.14);
            rr(ctx, x0 + (i % n) * cs + 2, y0 + ((i / n) | 0) * cs + 2, cs - 4, cs - 4, cs * 0.22); ctx.fill();
          } else if (endColor[i] < 0) {
            ctx.fillStyle = C.dot; ctx.beginPath(); ctx.arc(cx(i), cy(i), Math.max(2, cs * 0.09), 0, 7); ctx.fill();
          }
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (k = 0; k < K; k++) {
          var p = paths[k]; if (p.length < 2) continue;
          ctx.strokeStyle = PAL[L.dots[k].c]; ctx.lineWidth = cs * 0.24;
          ctx.beginPath(); ctx.moveTo(cx(p[0]), cy(p[0]));
          for (i = 1; i < p.length; i++) ctx.lineTo(cx(p[i]), cy(p[i]));
          ctx.stroke();
        }
        for (k = 0; k < K; k++) {
          var d = L.dots[k], col = PAL[d.c], done = complete(k);
          [d.a, d.b].forEach(function (c) {
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx(c), cy(c), cs * 0.3, 0, 7); ctx.fill();
            if (done) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(cx(c), cy(c), cs * 0.08, 0, 7); ctx.fill(); }
          });
        }
        if (active >= 0 && pointer) {
          ctx.fillStyle = alpha(PAL[L.dots[active].c], 0.2);
          ctx.beginPath(); ctx.arc(pointer.x, pointer.y, cs * 0.55, 0, 7); ctx.fill();
        }
        return false;
      },
      down: function (x, y) {
        if (won) return; var c = cellAt(x, y); if (c < 0) return;
        snapB = clone();
        if (endColor[c] >= 0) { active = endColor[c]; paths[active] = [c]; }
        else { var o = owners(); if (o[c] >= 0) { active = o[c]; paths[active] = paths[active].slice(0, paths[active].indexOf(c) + 1); } }
        if (active >= 0) { lastCell = c; pointer = { x: x, y: y }; api.sfx('tap'); }
        api.redraw();
      },
      move: function (x, y) {
        if (active < 0) return; pointer = { x: x, y: y };
        var c = cellAt(x, y); if (c >= 0 && c !== lastCell) stepTo(c);
        api.redraw();
      },
      up: function () {
        if (active < 0) return;
        active = -1; pointer = null;
        if (snapB && JSON.stringify(snapB) !== JSON.stringify(paths)) { api.push(snapB); api.after(1); }
        snapB = null; check(); api.redraw();
      },
      key: function () {},
      hint: function () {
        if (won) return false;
        var pick = -1, k;
        for (k = 0; k < K; k++) if (!complete(k)) { pick = k; break; }
        if (pick < 0) for (k = 0; k < K; k++) { if (paths[k].slice().sort().join() !== L.sol[k].slice().sort().join()) { pick = k; break; } }
        if (pick < 0) return false;
        api.push(clone());
        var sol = L.sol[pick], set = {}; sol.forEach(function (c) { set[c] = 1; });
        paths[pick] = sol.slice();
        for (k = 0; k < K; k++) {
          if (k === pick) continue;
          var p = paths[k]; for (var i = 0; i < p.length; i++) if (set[p[i]]) { p.length = i; break; }
        }
        api.redraw(); check(); return true;
      },
      snapshot: clone,
      restore: function (s) { paths = s.map(function (p) { return p.slice(); }); },
      serialize: function () { return { paths: clone() }; },
      stats: function () { var d = 0; for (var k = 0; k < K; k++) if (complete(k)) d++; return ' · Pairs <b>' + d + '/' + K + '</b> · Filled <b>' + Math.round(filledCount() / cells * 100) + '%</b>'; },
      debugSolve: function () { paths = L.sol.map(function (s) { return s.slice(); }); check(); api.redraw(); },
      get won() { return won; }
    };
  }

  var CTRL = { slide: SlideCtrl, roll: RollCtrl, loop: LoopCtrl, connect: ConnectCtrl };

  /* ================= CANVAS VIEW ================= */
  var cv = $('#cv'), ctx = cv.getContext('2d'), View = { w: 300, h: 300, dpr: 1 }, rafId = 0;
  function requestDraw() { if (!rafId) rafId = requestAnimationFrame(frame); }
  function frame() {
    rafId = 0; if (!Play.ctrl) return;
    ctx.setTransform(View.dpr, 0, 0, View.dpr, 0, 0); ctx.clearRect(0, 0, View.w, View.h);
    var more = false;
    try { more = Play.ctrl.draw(ctx); } catch (e) { if (DEBUG) console.error(e); }
    if (more) requestDraw();
  }
  function resize() {
    var r = $('#board').getBoundingClientRect();
    View.w = Math.max(1, r.width); View.h = Math.max(1, r.height); View.dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(View.w * View.dpr); cv.height = Math.round(View.h * View.dpr);
    if (Play.ctrl) Play.ctrl.layout(View.w, View.h);
    requestDraw();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('#board')); else window.addEventListener('resize', resize);

  /* ================= PLAY-TIME LIMITS ================= */
  var Limits = (function () {
    var REMIND = [{ at: 90 * 60, wait: 10 }, { at: 120 * 60, wait: 20 }, { at: 150 * 60, wait: 30 }];
    var LOCK = 180 * 60, BREAK = 30 * 60, IDLE = 120 * 1000, KEY = 'tiletile:session';
    var ss = null; try { ss = window.sessionStorage; ss.setItem('tiletile:t', '1'); ss.removeItem('tiletile:t'); } catch (e) { ss = null; }
    function fresh() { return { play: 0, stage: 0, locked: false, hiddenAt: 0, pending: -1 }; }
    var s = fresh();
    try {
      var x = ss && JSON.parse(ss.getItem(KEY) || 'null');
      if (x && typeof x === 'object') {
        s.play = Math.max(0, +x.play || 0); s.stage = Math.max(0, Math.min(REMIND.length, +x.stage || 0));
        s.locked = !!x.locked; s.hiddenAt = +x.hiddenAt || 0; s.pending = (typeof x.pending === 'number') ? x.pending : -1;
      }
    } catch (e) {}
    if (s.hiddenAt && Date.now() - s.hiddenAt >= BREAK) s = fresh();
    s.hiddenAt = 0;
    var modal = false, lastInput = Date.now(), cdTimer = 0;
    function persist() { try { if (ss) ss.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    persist();
    function showBreak(idx) {
      var r = REMIND[idx]; if (!r) return;
      s.pending = idx; persist(); modal = true;
      $('#br-text').textContent = 'You\'ve been playing for ' + Math.round(r.at / 60) + ' minutes. Stand up, stretch, drink some water and rest your eyes.';
      var btn = $('#br-continue'), end = Date.now() + r.wait * 1000;
      btn.disabled = true;
      $('#modal-break').hidden = false;
      clearInterval(cdTimer);
      var upd = function () {
        var left = Math.ceil((end - Date.now()) / 1000);
        if (left > 0) { btn.textContent = 'Continue in ' + left; btn.disabled = true; }
        else { btn.textContent = 'Continue'; btn.disabled = false; clearInterval(cdTimer); }
      };
      upd(); cdTimer = setInterval(upd, 250);
    }
    function closeBreak() { clearInterval(cdTimer); $('#modal-break').hidden = true; modal = false; s.pending = -1; persist(); }
    function showLock() { modal = true; $('#modal-lock').hidden = false; }
    $('#br-continue').addEventListener('click', function () { if (!this.disabled) { closeBreak(); lastInput = Date.now(); } });
    $('#br-rest').addEventListener('click', function () {
      // the wait still applies next time a puzzle opens
      clearInterval(cdTimer); $('#modal-break').hidden = true; modal = false; Play.exit();
    });
    $('#lk-ok').addEventListener('click', function () { $('#modal-lock').hidden = true; modal = false; Play.exit(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { s.hiddenAt = Date.now(); persist(); }
      else {
        if (s.hiddenAt && Date.now() - s.hiddenAt >= BREAK) {
          // a real break (30+ min away) starts a fresh session
          s = fresh(); clearInterval(cdTimer); modal = false;
          $('#modal-lock').hidden = true; $('#modal-break').hidden = true; renderHome();
        }
        s.hiddenAt = 0; persist();
      }
    });
    window.addEventListener('pagehide', function () { s.hiddenAt = s.hiddenAt || Date.now(); persist(); });
    return {
      counting: function () { return screen === 'game' && !document.hidden && !modal && !sheetOpen && (Date.now() - lastInput) < IDLE; },
      tick: function () {
        s.play++;
        if (s.play >= LOCK) { s.locked = true; persist(); showLock(); return; }
        if (s.stage < REMIND.length && s.play >= REMIND[s.stage].at) { var i = s.stage; s.stage++; showBreak(i); return; }
        if (s.play % 5 === 0) persist();
      },
      onOpen: function () {
        if (s.locked) { showLock(); return false; }
        if (s.pending >= 0) showBreak(s.pending);
        return true;
      },
      input: function () { lastInput = Date.now(); },
      get modal() { return modal; },
      get locked() { return s.locked; },
      get played() { return s.play; },
      debugSet: function (sec) { s.play = sec; s.stage = 0; REMIND.forEach(function (r, i) { if (sec >= r.at) s.stage = i + 1; }); s.locked = false; persist(); },
      debugBreakAgo: function (ms) { s.hiddenAt = Date.now() - ms; persist(); }
    };
  })();

  /* ================= PLAY (game screen) ================= */
  var screen = 'home', sheetOpen = null;
  var Play = {
    id: null, L: null, ctrl: null, level: 1, moves: 0, time: 0, hints: 0, won: false, stack: [], token: null, saveT: 0,
    open: function (id, level) {
      if (Limits.locked) { Limits.onOpen(); return; }
      var g = Store.g(id);
      level = E.clampLevel(level || g.level); if (level > g.max) level = g.max;
      var L;
      try { L = E.level(id, level); } catch (e) { toast('Could not open that level'); return; }
      this.id = id; this.level = level; g.level = level; this.L = L; this.won = false; this.stack = [];
      var saved = (g.save && g.save.level === level) ? g.save : null;
      this.moves = saved ? (saved.moves | 0) : 0; this.time = saved ? (saved.time | 0) : 0; this.hints = saved ? (saved.hints | 0) : 0;
      var token = {}; this.token = token;
      var api = makeApi(token, id);
      try { this.ctrl = CTRL[id](L, saved && saved.data, api); }
      catch (e) { g.save = null; this.moves = this.time = this.hints = 0; this.ctrl = CTRL[id](L, null, api); }
      Store.save();
      $('#g-name').textContent = GAMES[id].name;
      $('#g-level').textContent = 'Level ' + level;
      document.documentElement.style.setProperty('--accent-game', GAMES[id].color);
      buildTools(id);
      if (screen !== 'game') { showScreen('game'); try { history.pushState({ g: 1 }, ''); } catch (e) {} }
      resize(); this.stats();
      Limits.onOpen();
    },
    exit: function () {
      if (screen !== 'game') return;
      this.persistNow(); this.ctrl = null; this.token = null;
      closeSheet(true); showScreen('home'); renderHome();
      if (history.state && history.state.g) { try { history.back(); } catch (e) {} }
    },
    persist: function () { var self = this; clearTimeout(this.saveT); this.saveT = setTimeout(function () { self.persistNow(); }, 400); },
    persistNow: function () {
      clearTimeout(this.saveT);
      if (!this.ctrl || this.won) return;
      var g = Store.g(this.id);
      try { g.save = { level: this.level, moves: this.moves, time: this.time, hints: this.hints, data: this.ctrl.serialize() }; } catch (e) { g.save = null; }
      Store.save();
    },
    stats: function () {
      if (!this.ctrl) return;
      $('#g-stats').innerHTML = 'Moves <b>' + this.moves + '</b> · <b>' + fmtTime(this.time) + '</b>' + this.ctrl.stats();
      var u = $('#tools [data-act="undo"]'); if (u) u.disabled = !this.stack.length || this.won;
    },
    undo: function () {
      if (!this.ctrl || this.won || !this.stack.length) return;
      this.ctrl.restore(this.stack.pop()); Sfx.play('tap'); this.persist(); this.stats(); requestDraw();
    },
    hint: function () {
      if (!this.ctrl || this.won) return;
      if (this.ctrl.hint()) { this.hints++; Sfx.play('hint'); this.persist(); this.stats(); requestDraw(); }
    },
    restart: function () {
      if (!this.id) return;
      Store.g(this.id).save = null; Store.save();
      this.open(this.id, this.level); toast('Level restarted');
    },
    solved: function (token, info) {
      if (token !== this.token || this.won) return;
      this.won = true;
      var g = Store.g(this.id), self = this;
      g.save = null;
      g.recent.push({ l: this.level, m: this.moves, t: this.time, h: this.hints, s: info.stars == null ? null : info.stars });
      if (g.recent.length > 5) g.recent = g.recent.slice(-5);
      if (this.level >= g.max) g.max = Math.min(E.MAX_LEVEL, this.level + 1);
      g.level = Math.min(g.max, this.level + 1);
      Store.data.solved++; Store.save();
      Sfx.play('win'); buzz([12, 50, 12]);
      this.stats(); requestDraw();
      setTimeout(function () { if (self.token === token) showWin(info); }, info.delay || (this.id === 'slide' ? 950 : 600));
    }
  };
  function makeApi(token, id) {
    return {
      accent: GAMES[id].color,
      dpr: function () { return View.dpr; },
      setting: function (k) { return Store.data.settings[k]; },
      before: function () { if (Play.token !== token) return; Play.stack.push(Play.ctrl.snapshot()); if (Play.stack.length > 300) Play.stack.shift(); },
      push: function (snap) { if (Play.token !== token) return; Play.stack.push(snap); if (Play.stack.length > 300) Play.stack.shift(); },
      after: function (count, sound) { if (Play.token !== token) return; Play.moves += count || 1; if (sound) Sfx.play(sound); buzz(6); Play.persist(); Play.stats(); requestDraw(); },
      solved: function (info) { Play.solved(token, info || {}); },
      redraw: function () { if (Play.token === token) { requestDraw(); Play.stats(); } },
      sfx: function (n) { Sfx.play(n); },
      toast: toast
    };
  }

  function buildTools(id) {
    var html = '<button class="tool" data-act="undo" aria-label="Undo">' + ICONS.undo + 'Undo</button>';
    if (id === 'slide') {
      html += '<button class="tool" data-act="hint" aria-label="Peek at the picture">' + ICONS.eye + 'Peek</button>';
      html += '<button class="tool' + (Store.data.settings.numbers ? ' on' : '') + '" data-act="numbers" aria-label="Show numbers">' + ICONS.num + 'Numbers</button>';
      html += '<button class="tool" data-act="photo" aria-label="Use your own photo">' + ICONS.photo + 'Photo</button>';
    } else {
      html += '<button class="tool" data-act="hint" aria-label="Hint">' + ICONS.hint + 'Hint</button>';
    }
    $('#tools').innerHTML = html;
  }
  $('#tools').addEventListener('click', function (e) {
    var b = e.target.closest('.tool'); if (!b) return;
    Limits.input(); Sfx.unlock();
    var a = b.getAttribute('data-act');
    if (a === 'undo') Play.undo();
    else if (a === 'hint') Play.hint();
    else if (a === 'numbers') { Store.data.settings.numbers = !Store.data.settings.numbers; Store.save(); b.classList.toggle('on', Store.data.settings.numbers); $('#set-numbers').checked = Store.data.settings.numbers; requestDraw(); }
    else if (a === 'photo') $('#photo-input').click();
  });
  $('#photo-input').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = '';
    if (!f || !Play.ctrl || !Play.ctrl.setPhoto || Play.won) return;
    var url = URL.createObjectURL(f), img = new Image(), ctrl = Play.ctrl;
    img.onload = function () {
      var size = 1024, c = document.createElement('canvas'); c.width = c.height = size;
      var s = Math.min(img.naturalWidth, img.naturalHeight);
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      if (Play.ctrl === ctrl) { ctrl.setPhoto(c); toast('Your photo is the puzzle now (not saved)'); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('That photo could not be opened'); };
    img.src = url;
  });

  /* ================= INPUT ================= */
  var pid = null;
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    if (!Play.ctrl || Play.won || Limits.modal || pid !== null) return;
    e.preventDefault(); pid = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    Limits.input(); Sfx.unlock();
    var p = pt(e); Play.ctrl.down(p.x, p.y);
  });
  cv.addEventListener('pointermove', function (e) {
    if (e.pointerId !== pid || !Play.ctrl) return;
    var p = pt(e); Play.ctrl.move(p.x, p.y);
  });
  function endPointer(e) {
    if (e.pointerId !== pid) return; pid = null;
    if (!Play.ctrl) return;
    var p = pt(e); Play.ctrl.up(p.x, p.y);
  }
  cv.addEventListener('pointerup', endPointer);
  cv.addEventListener('pointercancel', endPointer);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    Limits.input();
    if (e.key === 'Escape') { if (sheetOpen && sheetOpen !== 'sheet-win') closeSheet(); else if (screen === 'game' && !sheetOpen) goBack(); return; }
    if (screen !== 'game' || sheetOpen || Limits.modal || !Play.ctrl) return;
    if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); Play.undo(); return; }
    if (/^Arrow/.test(e.key)) { e.preventDefault(); Play.ctrl.key(e.key); }
    else if (e.key === 'h' || e.key === 'H') Play.hint();
    else if (e.key === 'u' || e.key === 'U') Play.undo();
  });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

  /* ================= SCREENS & SHEETS ================= */
  function showScreen(name) {
    screen = name;
    $('#home').classList.toggle('active', name === 'home');
    $('#game').classList.toggle('active', name === 'game');
  }
  function goBack() {
    if (history.state && history.state.g) history.back(); else Play.exit();
  }
  window.addEventListener('popstate', function () {
    if (sheetOpen) closeSheet(true);
    if (screen === 'game') Play.exit();
  });
  var sheetTimer = 0;
  function openSheet(id) {
    if (sheetOpen === id) return;
    if (sheetOpen) closeSheet(true);
    clearTimeout(sheetTimer);
    sheetOpen = id;
    var el = document.getElementById(id), sc = $('#scrim');
    sc.hidden = false; el.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { sc.classList.add('show'); el.classList.add('show'); }); });
  }
  function closeSheet(instant) {
    if (!sheetOpen) return;
    var el = document.getElementById(sheetOpen), sc = $('#scrim');
    sheetOpen = null;
    el.classList.remove('show'); sc.classList.remove('show');
    var hide = function () { if (!el.classList.contains('show')) el.hidden = true; if (!sheetOpen) sc.hidden = true; };
    if (instant) hide(); else sheetTimer = setTimeout(hide, 280);
  }
  $('#scrim').addEventListener('click', function () { if (sheetOpen !== 'sheet-win') closeSheet(); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { closeSheet(); }); });

  var toastT = 0;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---- Home ---- */
  function renderHome() {
    var html = '';
    ORDER.forEach(function (id) {
      var G = GAMES[id], g = Store.g(id);
      html += '<button class="card" data-game="' + id + '" aria-label="' + G.name + ', level ' + g.level + '">' +
        '<div class="art" style="background:' + G.color + '">' + ICONS[id] + '</div>' +
        '<div><h3>' + G.name + '</h3><p>' + G.desc + '</p></div>' +
        '<div class="lvl" style="color:' + G.color + '">Level ' + g.level + '</div></button>';
    });
    $('#cards').innerHTML = html;
    var pill = $('#session-pill');
    if (Limits.locked) { pill.hidden = false; pill.textContent = 'Puzzles are paused. Close the app and come back later.'; }
    else if (Limits.played >= 60) { pill.hidden = false; pill.textContent = 'Played ' + Math.floor(Limits.played / 60) + ' min this session'; }
    else pill.hidden = true;
  }
  $('#cards').addEventListener('click', function (e) {
    var c = e.target.closest('.card'); if (!c) return;
    Sfx.unlock(); Play.open(c.getAttribute('data-game'));
  });
  $('#btn-back').addEventListener('click', goBack);
  $('#btn-restart').addEventListener('click', function () { Play.restart(); });

  /* ---- Levels ---- */
  var lvPage = 0, PER = 30;
  function renderLevels() {
    var g = Store.g(Play.id), startL = lvPage * PER + 1, html = '';
    for (var l = startL; l < startL + PER; l++) {
      if (l > E.MAX_LEVEL) break;
      var cls = 'lv' + (l < g.max ? ' done' : '') + (l === Play.level ? ' cur' : '') + (l > 9999 ? ' long' : '');
      html += '<button class="' + cls + '" data-l="' + l + '"' + (l > g.max ? ' disabled' : '') + '>' + l + '</button>';
    }
    $('#lv-grid').innerHTML = html;
    $('#lv-range').textContent = startL + ' – ' + Math.min(E.MAX_LEVEL, startL + PER - 1);
    $('#lv-prev').disabled = lvPage === 0;
    $('#lv-next').disabled = (lvPage + 1) * PER + 1 > g.max;
  }
  $('#btn-levels').addEventListener('click', function () {
    if (!Play.id) return; lvPage = Math.floor((Play.level - 1) / PER); renderLevels(); openSheet('sheet-levels');
  });
  $('#lv-prev').addEventListener('click', function () { if (lvPage > 0) { lvPage--; renderLevels(); } });
  $('#lv-next').addEventListener('click', function () { lvPage++; renderLevels(); });
  $('#lv-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.lv'); if (!b || b.disabled) return;
    var l = +b.getAttribute('data-l'); Play.persistNow(); closeSheet(true); Play.open(Play.id, l);
  });

  /* ---- Win ---- */
  function showWin(info) {
    $('#win-title').textContent = 'Level ' + Play.level + ' solved';
    $('#win-text').textContent = info.text || 'Nicely done.';
    var st = '<div><b>' + Play.moves + '</b><span>Moves</span></div><div><b>' + fmtTime(Play.time) + '</b><span>Time</span></div>';
    if (info.of) st += '<div><b>' + '★'.repeat(info.stars) + '<span style="opacity:.3">' + '★'.repeat(info.of - info.stars) + '</span></b><span>Stars</span></div>';
    if (Play.hints) st += '<div><b>' + Play.hints + '</b><span>Hints</span></div>';
    $('#win-stats').innerHTML = st;
    openSheet('sheet-win');
  }
  $('#win-next').addEventListener('click', function () { closeSheet(true); Play.open(Play.id, Play.level + 1); });
  $('#win-replay').addEventListener('click', function () { closeSheet(true); Play.open(Play.id, Play.level); });
  $('#win-home').addEventListener('click', function () { closeSheet(true); goBack(); });

  /* ---- Settings ---- */
  function renderSettings() {
    var s = Store.data.settings;
    $('#set-sound').checked = s.sound; $('#set-haptics').checked = s.haptics; $('#set-numbers').checked = s.numbers;
    Array.prototype.forEach.call(document.querySelectorAll('#set-theme button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === s.theme); });
    $('#row-haptics').hidden = !canVibrate;
    $('#set-solved').textContent = Store.data.solved;
    var m = Math.floor(Limits.played / 60);
    $('#session-note').textContent = 'This session: ' + m + ' min. A break reminder appears at 90, 120 and 150 minutes, and puzzles pause at 3 hours.' + (Store.persistent ? '' : ' Progress can\'t be saved in this browser mode.');
    $('#btn-install').hidden = isStandalone();
    $('#about').textContent = APP.name + ' ' + APP.version + ' · Free · No ads · No tracking · Works offline';
    resetArm = false; $('#btn-reset span').textContent = 'Reset all progress';
  }
  $('#btn-settings').addEventListener('click', function () { renderSettings(); openSheet('sheet-settings'); });
  $('#set-sound').addEventListener('change', function () { Store.data.settings.sound = this.checked; Store.save(); if (this.checked) Sfx.play('tap'); });
  $('#set-haptics').addEventListener('change', function () { Store.data.settings.haptics = this.checked; Store.save(); buzz(10); });
  $('#set-numbers').addEventListener('change', function () { Store.data.settings.numbers = this.checked; Store.save(); requestDraw(); });
  $('#set-theme').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    Store.data.settings.theme = b.getAttribute('data-v'); Store.save(); applyTheme(); renderSettings();
  });
  $('#link-products').href = APP.products;
  $('#link-feedback').href = APP.feedback;
  var resetArm = false, resetT = 0;
  $('#btn-reset').addEventListener('click', function () {
    var label = this.querySelector('span');
    if (!resetArm) { resetArm = true; label.textContent = 'Tap again to erase all progress'; clearTimeout(resetT); resetT = setTimeout(function () { resetArm = false; label.textContent = 'Reset all progress'; }, 3500); return; }
    resetArm = false; Store.reset(); renderSettings(); renderHome(); toast('Progress reset');
  });

  /* ---- Install ---- */
  var deferredPrompt = null;
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', function () { deferredPrompt = null; toast('Installed'); });
  $('#btn-install').addEventListener('click', function () {
    if (deferredPrompt) { var p = deferredPrompt; deferredPrompt = null; closeSheet(true); p.prompt(); }
    else openSheet('sheet-install');
  });

  /* ================= TICKER ================= */
  setInterval(function () {
    if (!Limits.counting()) return;
    Limits.tick();
    if (Play.ctrl && !Play.won) { Play.time++; Play.stats(); if (Play.time % 10 === 0) Play.persist(); }
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) Play.persistNow(); });
  window.addEventListener('pagehide', function () { Play.persistNow(); });

  /* ================= START ================= */
  applyTheme();
  renderHome();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !DEBUG) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  if (DEBUG) {
    window.TT = {
      Store: Store, Play: Play, Limits: Limits, Engine: E,
      solve: function () { if (Play.ctrl) Play.ctrl.debugSolve(); },
      open: function (id, l) { var g = Store.g(id); if (l > g.max) g.max = l; Play.open(id, l); },
      tap: function (x, y) { Play.ctrl.down(x, y); Play.ctrl.up(x, y); },
      tick: function (n) { for (var i = 0; i < n; i++) if (Limits.counting()) { Limits.tick(); Play.time++; } Play.stats(); },
      view: View
    };
  }
})();
