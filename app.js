/* Tile Tile — app shell, four games, progress, hints, cards, play-time limits.
   Settings you may want to change live in config.js. No tracking. */
(function () {
  'use strict';

  /* ================= CONFIG ================= */
  function merge(a, b) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    if (b && typeof b === 'object') for (k in b) o[k] = (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object') ? merge(a[k], b[k]) : b[k];
    return o;
  }
  var CFG = merge({
    appName: 'Tile Tile', version: '1.2.0',
    appUrl: 'https://harshavarthanep.github.io/TileTile/',
    downloadUrl: 'https://harshavarthanep.github.io/TileTile/download/',
    products: 'https://harshavarthanep.github.io/products/',
    feedbackEmail: 'h24creationz@gmail.com',
    hints: { max: 5, firstMinutes: 4, nextMinutes: 6 },
    peeks: { max: 5, firstMinutes: 4, nextMinutes: 6 },
    solves: { max: 4, firstMinutes: 10, nextMinutes: 15 },
    skipEvery: 5, keepRecords: 30,
    badgeEvery: 25, badgeStars: 0.92,
    storeUrl: 'https://play.google.com/store/apps/details?id=com.h24creationz.tiletile',
    appStoreUrl: '',
    ads: { enabled: false }
  }, window.TT_CONFIG);

  var E = window.Engine;
  var GAMES = {
    slide:   { name: 'Slide',   desc: 'Rebuild the picture',         color: '#FF9500' },
    connect: { name: 'Connect', desc: 'Join dots, fill every space', color: '#AF52DE' },
    roll:    { name: 'Roll',    desc: 'Build a path for the ball',   color: '#34C759' },
    loop:    { name: 'Loop',    desc: 'Turn tiles to close loops',   color: '#007AFF' }
  };
  var ORDER = ['slide', 'connect', 'roll', 'loop'], HIST_DAYS = 800;
  var PAL = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#A2845E'];
  var ICONS = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M8 11H6.5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H16"/></svg>',
    slide: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2"/><path d="M15.5 16.75h5M18 14.25v5" opacity=".55"/></svg>',
    connect: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.6 6H14a4 4 0 0 1 4 4v5.4"/></svg>',
    roll: '<svg viewBox="0 0 24 24"><circle cx="6.5" cy="6.5" r="3"/><path d="M9.5 6.5H14a3.5 3.5 0 0 1 3.5 3.5v10"/><path d="M14 20h7"/></svg>',
    loop: '<svg viewBox="0 0 24 24"><path d="M12 12c-1.8-2.6-3.2-3.8-5-3.8a3.8 3.8 0 0 0 0 7.6c1.8 0 3.2-1.2 5-3.8s3.2-3.8 5-3.8a3.8 3.8 0 0 1 0 7.6c-1.8 0-3.2-1.2-5-3.8Z"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    hint: '<svg viewBox="0 0 24 24"><path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/></svg>',
    wand: '<svg viewBox="0 0 24 24"><path d="m4 20 10.5-10.5"/><path d="m13 8 3 3"/><path d="M17.5 3.5v3M16 5h3M20 9.5v2M19 10.5h2M9.5 3.5v2M8.5 4.5h2"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    skip: '<svg viewBox="0 0 24 24"><path d="M5 5.5l9 6.5-9 6.5z"/><path d="M18.5 5.5v13"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>'
  };

  function $(s) { return document.querySelector(s); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function fmtTime(s) { s = Math.max(0, s | 0); var h = (s / 3600) | 0, m = ((s % 3600) / 60) | 0, x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function fmtWait(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return ((s / 60) | 0) + ':' + ('0' + (s % 60)).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var DEBUG = /[?&]debug=1/.test(location.search);
  // website demo (download page): easy levels, nothing saved, no pop-ups
  var DEMO = (location.search.match(/[?&]demo=(slide|connect|roll|loop)/) || [])[1] || '';
  if (DEMO) { window.__relayNotice = true; document.documentElement.classList.add('demo'); }
  var NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  var ELECTRON = /Electron/i.test(navigator.userAgent);
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function plugin(name) { try { return NATIVE && window.Capacitor.Plugins && window.Capacitor.Plugins[name]; } catch (e) { return null; } }

  /* ================= STORAGE (small, self-cleaning, tamper-checked) ================= */
  var Store = (function () {
    var KEY = 'tiletile:v2', OLD = 'tiletile:v1', SALT = 'tT·h24·tile·tile·2026';
    var ls = null;
    try { ls = DEMO ? null : window.localStorage; if (ls) { ls.setItem('tiletile:t', '1'); ls.removeItem('tiletile:t'); } } catch (e) { ls = null; }
    function cyrb(str) {
      var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
    }
    function sign(s) { return cyrb(SALT + s + '|' + s.length + '|' + SALT); }
    function bank(kind) { return { n: CFG[kind].max, since: 0, given: 0 }; }
    function defaults() {
      return { v: 2, name: DEMO ? 'Guest' : '', badges: [],
        settings: { sound: true, haptics: true, theme: 'auto', numbers: false, card: 'paper', splash: true, lessmo: false, tips: true, limitH: 3, backup: false, safe: false, safeAnim: true, safeBreak: 30, frequent: false, safeOpen: false, amb: {}, ambMute: false, ambSaved: false }, games: {}, solved: 0,
        banks: { hints: bank('hints'), peeks: bank('peeks'), solves: bank('solves') }, inst: { n: 0, at: 0 }, stats: { time: 0, stars: 0, hints: 0, days: 0, streak: 0, best: 0, last: '' }, seen: 0, made: Date.now(), hist: {}, seenTw: [], mig: 1, bk: { ask: 0, at: 0 } };
    }
    function int(v, lo, hi, d) { v = Math.floor(Number(v)); if (!isFinite(v)) return d; return Math.max(lo, Math.min(hi, v)); }
    function cleanGame(s) {
      var o = { level: 1, max: 1, save: null, done: [], st: '', skips: 0, earned: 0, used: 0, adSkips: 0, solvedN: 0, credit: 0, bt: [] };
      if (!s || typeof s !== 'object') return o;
      o.max = E.clampLevel(s.max);
      o.solvedN = int(s.solvedN, 0, E.MAX_LEVEL, 0);
      o.used = int(s.used, 0, E.MAX_LEVEL, 0);
      o.adSkips = int(s.adSkips, 0, 9999, 0);
      // plausibility: you can only reach a level by solving or skipping the ones before it
      if (o.max - 1 > o.solvedN + o.used) o.max = o.solvedN + o.used + 1;
      o.level = Math.min(E.clampLevel(s.level), o.max);
      o.earned = Math.min(int(s.earned, 0, 99999, 0), Math.floor(o.solvedN / CFG.skipEvery) + o.adSkips);
      o.skips = Math.min(int(s.skips, 0, 999, 0), Math.max(0, o.earned - o.used));
      o.credit = int(s.credit, 0, 99999, 0);
      if (Array.isArray(s.done)) o.done = s.done.filter(function (r) {
        return r && typeof r === 'object' && typeof r.l === 'number' && r.l >= 1 && r.l <= o.max && r.m >= 0 && r.t >= 0;
      }).slice(-CFG.keepRecords);
      if (s.save && typeof s.save === 'object' && typeof s.save.level === 'number' && s.save.level <= o.max) o.save = s.save;
      // stars of every finished level, one character each: '0'–'3' = stars, 'k' = skipped (0 stars), '-' = unknown
      var cap = Math.min(o.max - 1, 200000);
      if (typeof s.st === 'string' && /^[0-3k-]*$/.test(s.st)) o.st = s.st.slice(0, cap);
      else {   // coming from version 1.1: rebuild from the saved records
        var sk = Array.isArray(s.skipped) ? s.skipped : [], arr = [], byL = {};
        o.done.forEach(function (r) { byL[r.l] = r; });
        for (var l = 1; l <= cap; l++) {
          var r = byL[l];
          arr.push(sk.indexOf(l) >= 0 ? 'k' : r ? String(r.s != null ? Math.max(0, Math.min(3, r.s)) : Math.max(1, 3 - (r.h || 0))) : '3');
        }
        o.st = arr.join('');
      }
      if (Array.isArray(s.bt)) o.bt = s.bt.slice(0, 40000).map(function (x) { return Array.isArray(x) ? [int(x[0], 0, 9e9, 0), int(x[1], 0, 9e6, 0)] : [0, 0]; });
      return o;
    }
    function cleanBank(b, kind) {
      var o = bank(kind); if (!b || typeof b !== 'object') return o;
      o.n = int(b.n, 0, CFG[kind].max, o.n); o.since = int(b.since, 0, 9e15, 0); o.given = int(b.given, 0, 99, 0);
      return o;
    }
    function clean(d) {
      var out = defaults(), k;
      if (!d || typeof d !== 'object') d = {};
      if (typeof d.name === 'string') out.name = d.name.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 20);
      if (d.settings && typeof d.settings === 'object') for (k in out.settings) if (typeof d.settings[k] === typeof out.settings[k]) out.settings[k] = d.settings[k];
      if (['auto', 'light', 'dark'].indexOf(out.settings.theme) < 0) out.settings.theme = 'auto';
      if ([10, 15, 20, 30].indexOf(out.settings.safeBreak) < 0) out.settings.safeBreak = 30;
      // 1.2.0 r5: the Safe Play break default became 30 minutes (once, for saves that still had the old default)
      out.bk = { ask: d.bk && typeof d.bk === 'object' ? int(d.bk.ask, 0, 99, 0) : 0, at: d.bk && typeof d.bk === 'object' ? int(d.bk.at, 0, 9e15, 0) : 0 };
      out.mig = int(d.mig, 0, 99, 0);
      if (out.mig < 1) { if (d.settings && d.settings.safeBreak === 10) out.settings.safeBreak = 30; out.mig = 1; }
      if ([1, 2, 3, 4, 5].indexOf(out.settings.limitH) < 0) out.settings.limitH = 3;
      var amb = {}, ia = d.settings && d.settings.amb;
      var SND = window.TTSounds, okIds = SND ? SND.ids() : [], oldIds = SND ? SND.OLD : {};
      if (ia && typeof ia === 'object') for (var ak in ia) {
        var nk = okIds.indexOf(ak) >= 0 ? ak : oldIds[ak];   // sounds renamed in 1.2 keep playing
        var av = +ia[ak]; if (nk && av >= 0 && av <= 1 && Object.keys(amb).length < 12) amb[nk] = av;
      }
      out.settings.amb = amb;
      // play history per day (time and levels solved per game); "today" from 1.2.0 moves in here
      out.hist = {};
      if (d.hist && typeof d.hist === 'object') {
        var hk = Object.keys(d.hist).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x) && Array.isArray(d.hist[x]); }).sort().slice(-HIST_DAYS);
        hk.forEach(function (x) { var a = d.hist[x]; out.hist[x] = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return int(a[i], 0, i < 4 ? 86400 : 99999, 0); }); });
      }
      var td = d.today;
      if (td && typeof td === 'object' && typeof td.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(td.d) && td.t && typeof td.t === 'object' && !out.hist[td.d])
        out.hist[td.d] = ORDER.map(function (g) { return int(td.t[g], 0, 86400, 0); }).concat([0, 0, 0, 0]);
      var seenTw = Array.isArray(d.seenTw) ? d.seenTw.filter(function (x) { return typeof x === 'string' && x.length < 40; }).slice(-300) : [];
      out.seenTw = seenTw;
      ORDER.forEach(function (g) { out.games[g] = cleanGame(d.games && d.games[g]); });
      // badges: only ones the progress really allows are kept
      var seenB = {};
      if (Array.isArray(d.badges)) d.badges.forEach(function (b) {
        if (!b || typeof b !== 'object' || ORDER.indexOf(b.g) < 0) return;
        var k = int(b.k, 1, 1e8, 0); if (!k || k * CFG.badgeEvery > out.games[b.g].max - 1) return;
        if (seenB[b.g + k]) return; seenB[b.g + k] = 1;
        out.badges.push({ g: b.g, k: k, at: int(b.at, 0, 9e15, 0), sp: int(b.sp, 0, 100, 0), t: int(b.t, 0, 9e6, 0), h: int(b.h, 0, 9e6, 0) });
      });
      out.solved = ORDER.reduce(function (a, g) { return a + out.games[g].solvedN; }, 0);
      if (d.banks) { out.banks.hints = cleanBank(d.banks.hints, 'hints'); out.banks.peeks = cleanBank(d.banks.peeks, 'peeks'); out.banks.solves = cleanBank(d.banks.solves, 'solves'); }
      if (d.inst && typeof d.inst === 'object') out.inst = { n: int(d.inst.n, 0, 99, 0), at: int(d.inst.at, 0, 9e9, 0) };
      if (d.stats && typeof d.stats === 'object') {
        var st = d.stats; out.stats = { time: int(st.time, 0, 9e9, 0), stars: int(st.stars, 0, 9e9, 0), hints: int(st.hints, 0, 9e9, 0), days: int(st.days, 0, 99999, 0),
          streak: int(st.streak, 0, 99999, 0), best: int(st.best, 0, 99999, 0), last: typeof st.last === 'string' ? st.last.slice(0, 10) : '' };
      }
      out.seen = int(d.seen, 0, 9e15, 0); out.made = int(d.made, 0, 9e15, Date.now());
      return out;
    }
    var data, tampered = false;
    try {
      var raw = ls && ls.getItem(KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj.s === 'string' && obj.h === sign(obj.s)) data = clean(JSON.parse(obj.s));
        else {
          tampered = true;
          var keep = {}; try { var p = JSON.parse(obj.s); keep = { name: p.name, settings: p.settings }; } catch (e) {}
          data = clean(keep);
        }
      } else {
        var old = ls && JSON.parse(ls.getItem(OLD) || 'null');
        data = clean(null);
        if (old && typeof old === 'object') { // one-time move from version 1.0
          if (old.settings) data.settings = clean({ settings: old.settings }).settings;
          ORDER.forEach(function (g) {
            var o = old.games && old.games[g]; if (!o) return;
            var max = E.clampLevel(o.max), solved = max - 1;
            data.games[g] = cleanGame({ level: o.level, max: max, solvedN: solved, earned: Math.floor(solved / CFG.skipEvery), skips: Math.floor(solved / CFG.skipEvery) });
          });
          data.solved = ORDER.reduce(function (a, g) { return a + data.games[g].solvedN; }, 0);
        }
      }
    } catch (e) { data = clean(null); }
    function save() {
      data.solved = ORDER.reduce(function (a, g) { return a + data.games[g].solvedN; }, 0);
      if (!ls) return;
      var s = JSON.stringify(data);
      try { ls.setItem(KEY, JSON.stringify({ s: s, h: sign(s) })); }
      catch (e) {
        try { ORDER.forEach(function (g) { data.games[g].save = null; data.games[g].done = data.games[g].done.slice(-5); }); s = JSON.stringify(data); ls.setItem(KEY, JSON.stringify({ s: s, h: sign(s) })); } catch (e2) {}
      }
    }
    try {
      if (ls) for (var i = ls.length - 1; i >= 0; i--) { var key = ls.key(i); if (key && key.indexOf('tiletile') === 0 && key !== KEY && key !== OLD) ls.removeItem(key); }
      if (ls && ls.getItem(OLD)) { save(); ls.removeItem(OLD); }
    } catch (e) {}
    function b64e(s) { return btoa(unescape(encodeURIComponent(s))); }
    function b64d(s) { return decodeURIComponent(escape(atob(s))); }
    return {
      get data() { return data; },
      g: function (id) { return data.games[id]; },
      save: save,
      tampered: function () { var t = tampered; tampered = false; return t; },
      reset: function () { var keep = { name: data.name, settings: data.settings }; data = clean(keep); data.settings.safe = false; save(); },
      exportText: function () { var s = JSON.stringify(data); return 'TILETILE1:' + b64e(JSON.stringify({ app: 'tiletile', at: Date.now(), s: s, h: sign(s) })); },
      importText: function (txt) {
        var o = JSON.parse(b64d(String(txt).trim().replace(/^TILETILE1:/, '')));
        if (!o || o.app !== 'tiletile' || typeof o.s !== 'string' || o.h !== sign(o.s)) throw new Error('bad');
        data = clean(JSON.parse(o.s)); save();
      },
      persistent: !!ls,
      bytes: function () { try { return (ls && ls.getItem(KEY) || '').length; } catch (e) { return 0; } },
      clean: clean
    };
  })();
  var D = function () { return Store.data; };

  /* ================= HINT & PEEK BANKS (refill over time, even while the app is closed) ================= */
  // Refilling starts only when every hint is used up: the first comes back after firstMinutes, then one every nextMinutes.
  var Bank = {
    cfg: function (k) { return CFG[k]; },
    refresh: function (k) {
      var b = D().banks[k], c = CFG[k], t = Date.now();
      if (D().seen && t < D().seen - 120000) { if (b.since) { b.since = t; b.given = 0; } } // clock moved back: restart the wait
      D().seen = t;
      if (b.n <= 0 && !b.since) { b.since = t; b.given = 0; }
      while (b.n < c.max && b.since && t >= this.next(k)) { b.n++; b.given++; }
      if (b.n >= c.max) { b.n = c.max; b.since = 0; b.given = 0; }
    },
    next: function (k) { var b = D().banks[k], c = CFG[k]; return b.since + c.firstMinutes * 60000 + b.given * c.nextMinutes * 60000; },
    count: function (k) { this.refresh(k); return D().banks[k].n; },
    wait: function (k) { this.refresh(k); var b = D().banks[k]; return !b.since ? 0 : Math.max(0, this.next(k) - Date.now()); },
    use: function (k) {
      this.refresh(k); var b = D().banks[k];
      if (b.n <= 0) return false;
      b.n--; this.started = false;
      if (b.n === 0 && !b.since) { b.since = Date.now(); b.given = 0; this.started = true; }
      Store.save(); return true;
    },
    refund: function (k) {
      var b = D().banks[k]; b.n = Math.min(CFG[k].max, b.n + 1);
      if (this.started || b.n >= CFG[k].max) { b.since = 0; b.given = 0; } this.started = false;
      Store.save();
    },
    add: function (k) { this.refund(k); }
  };

  /* ================= SOUND & VIBRATION ================= */
  var Sfx = {
    ctx: null,
    unlock: function () {
      if (!D().settings.sound) return;
      try {
        if (!this.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
    },
    tone: function (f, d, type, g, when) {
      var c = this.ctx, o = c.createOscillator(), gn = c.createGain(), t = c.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = f;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g || 0.05, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + d + 0.03);
    },
    play: function (name) {
      if (!D().settings.sound || Pause.ad) return;
      this.unlock(); if (!this.ctx) return;
      var self = this;
      try {
        if (name === 'tap') this.tone(660, 0.06, 'sine', 0.035);
        else if (name === 'move') this.tone(392, 0.07, 'triangle', 0.05);
        else if (name === 'pop') this.tone(880, 0.09, 'sine', 0.05);
        else if (name === 'star') { this.tone(1175, 0.12, 'sine', 0.05); this.tone(1568, 0.16, 'sine', 0.04, 0.07); }
        else if (name === 'hint') { this.tone(740, 0.1, 'sine', 0.04); this.tone(988, 0.14, 'sine', 0.04, 0.08); }
        else if (name === 'win') [523, 659, 784, 1047, 1319].forEach(function (f, i) { self.tone(f, 0.32, 'sine', 0.05, i * 0.08); });
      } catch (e) {}
    }
  };
  var canVibrate = typeof navigator.vibrate === 'function';
  function buzz(p) { if (canVibrate && D().settings.haptics && !Pause.ad) try { navigator.vibrate(p); } catch (e) {} }
  var Pause = { ad: false };

  /* ================= THEME ================= */
  var C = {};
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { var t = D().settings.theme; return t === 'dark' || (t === 'auto' && darkMQ && darkMQ.matches); }
  // "Less animation" (Settings) or the system's Reduce Motion: no opening/glass animations, no confetti, quick transitions
  function dayKey(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // Play history: for every day, seconds played and levels solved per game — [time ×4 (ORDER), solved ×4]
  var Today = {
    row: function (k) {
      var h = D().hist; k = k || dayKey();
      if (!h[k]) {
        h[k] = [0, 0, 0, 0, 0, 0, 0, 0];
        var keys = Object.keys(h); if (keys.length > HIST_DAYS) { keys.sort(); keys.slice(0, keys.length - HIST_DAYS).forEach(function (x) { delete h[x]; }); }
      }
      return h[k];
    },
    get: function () { var r = this.row(), t = {}; ORDER.forEach(function (g, i) { t[g] = r[i]; }); return { d: dayKey(), t: t }; },
    add: function (id) { if (!id || DEMO) return; var r = this.row(), i = ORDER.indexOf(id); if (i >= 0) r[i] = Math.min(86400, r[i] + 1); },
    solved: function (id) { if (!id || DEMO) return; var r = this.row(), i = ORDER.indexOf(id); if (i >= 0) r[4 + i] = Math.min(99999, r[4 + i] + 1); },
    total: function () { var r = this.row(); return r[0] + r[1] + r[2] + r[3]; },
    top: function () { var r = this.row(), best = null; ORDER.forEach(function (g, i) { if (r[i] > 0 && (best === null || r[i] > r[ORDER.indexOf(best)])) best = g; }); return best; }
  };
  function fmtDur(s) { var m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? h + 'h ' + (m % 60) + 'm' : m ? m + ' min' : s + ' s'; }
  function lessMotion() { try { return !!D().settings.lessmo || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function applyMotion() { document.documentElement.classList.toggle('lessmo', !!D().settings.lessmo); }
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    ['bg', 'card', 'fg', 'muted', 'line', 'board', 'tile', 'tile-fixed', 'pipe', 'dot', 'accent'].forEach(function (k) { C[k.replace('-', '_')] = cs.getPropertyValue('--' + k).trim() || '#888'; });
    var w = typeof World !== 'undefined' && World ? World.cur : null;
    if (w && w.hue >= 0) {   // every world tints the board in its own colours
      var h = w.hue, s = w.sat, dk = isDark(), hsl = function (a, b, c) { return 'hsl(' + a + ',' + Math.round(b) + '%,' + c + '%)'; };
      C.board = dk ? hsl(h, s * 0.7, 11) : hsl(h, s, 86);
      C.tile = dk ? hsl(h, s * 0.45, 19) : hsl(h, s * 0.6, 97);
      C.tile_fixed = dk ? hsl(h, s * 0.45, 26) : hsl(h, s * 0.5, 90);
      C.pipe = dk ? hsl(h, s * 0.4, 38) : hsl(h, s * 0.4, 75);
      C.dot = dk ? hsl(h, s * 0.4, 34) : hsl(h, s * 0.35, 72);
    }
  }
  // Worlds: a new look every 50 levels (World 1 is the classic look), plus the twist of the level
  var World = {
    cur: null,
    apply: function (id, level, L) {
      var w = level ? E.world(level) : null, el = $('#game'), tag = $('#g-world');
      this.cur = w; readColors(); requestDraw();
      if (w && w.hue >= 0) { el.style.setProperty('--wh', w.hue); el.classList.add('world'); } else el.classList.remove('world');
      if (!w) { tag.hidden = true; return; }
      var tw = L && L.tw && E.TWISTS[id] && E.TWISTS[id][L.tw], txt = '';
      if (w.n > 1) txt = ico('compass') + ' World ' + w.n + ' · ' + w.name;
      if (tw) txt += (txt ? ' · ' : '') + '<b>' + tw[1] + '</b>';
      tag.innerHTML = txt; tag.hidden = !txt;
      if (DEMO || !D().seenTw) return;
      var seen = D().seenTw, wk = 'w' + w.n, tk = tw ? id + ':' + L.tw : '';
      if (tk && seen.indexOf(tk) < 0) { seen.push(tk); Store.save(); setTimeout(function () { toast('New twist: ' + tw[1] + ' — ' + tw[2], '🧭', 5200); }, 500); if (seen.indexOf(wk) < 0) seen.push(wk); }
      else if (w.n > 1 && seen.indexOf(wk) < 0) { seen.push(wk); Store.save(); setTimeout(function () { toast('Welcome to World ' + w.n + ': ' + w.name + ' — new colours for levels ' + w.from + '–' + w.to + '.', '🗺', 4600); }, 500); }
    }
  };
  function applyTheme() {
    var t = D().settings.theme;
    document.documentElement.setAttribute('data-theme', t);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var dm = /dark/.test(metas[i].getAttribute('media') || '');
      metas[i].setAttribute('content', t === 'auto' ? (dm ? '#000000' : '#F2F2F7') : (t === 'dark' ? '#000000' : '#F2F2F7'));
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
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? R * 0.45 : R; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); }
    ctx.closePath();
  }
  function alpha(hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  var _emoji = null;
  // A soft glow layer without the canvas blur filter (shadowBlur is very slow on iPhone): shapes are drawn on a canvas
  // 6× smaller than the board, then stretched back over it — the stretching makes the smooth halo.
  var Glow = {
    c: null, g: null, k: 1, src: null,   // k: 1 = full resolution, so the glow band is crisp (bigger k = softer)
    begin: function (ctx) {
      if (!ctx.getTransform) return false;
      var cv = ctx.canvas, w = Math.max(1, Math.ceil(cv.width / this.k)), hh = Math.max(1, Math.ceil(cv.height / this.k));
      if (!this.c) { this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); }
      if (this.c.width !== w || this.c.height !== hh) { this.c.width = w; this.c.height = hh; }
      this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, w, hh); this.g.globalAlpha = 1;
      return true;
    },
    match: function (ctx) { var m = ctx.getTransform(), k = this.k; this.g.setTransform(m.a / k, m.b / k, m.c / k, m.d / k, m.e / k, m.f / k); },
    end: function (ctx, alpha) {
      var cv = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
      ctx.drawImage(this.c, 0, 0, this.c.width * this.k, this.c.height * this.k); ctx.restore();
    }
  };
  // glow under the current path (hint boxes, Connect lines): drawn wide on the glow layer, then the path itself on top
  // build(g) draws the path; it is used for the glow, then once more on ctx so the caller can stroke it
  function glowStroke(ctx, color, width, build) {
    if (Glow.begin(ctx)) {
      var g = Glow.g; g.save(); Glow.match(ctx); build(g);
      g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = width; g.stroke(); g.restore();
      Glow.end(ctx, Math.min(1, 0.34 * ctx.globalAlpha));
    }
    build(ctx);
  }
  // Slide pictures as vector art (pics.js): sharp at any size on every device. Loaded once, then reused.
  var PicArt = {
    cache: {}, wait: {},
    get: function (e, cb) {
      var it = this.cache[e];
      if (it) { if (it.ok) return it.img; if (cb) (this.wait[e] = this.wait[e] || []).push(cb); return null; }
      var src = window.TTPICS && window.TTPICS[e]; if (!src) return null;
      var img = new Image(), self = this; it = this.cache[e] = { img: img, ok: false };
      if (cb) (this.wait[e] = this.wait[e] || []).push(cb);
      img.onload = function () { it.ok = true; var w = self.wait[e] || []; self.wait[e] = []; w.forEach(function (f) { try { f(); } catch (x) {} }); };
      img.onerror = function () { delete self.cache[e]; self.wait[e] = []; };
      // a fixed width/height so every browser rasterises it crisply at the size it is drawn
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src.replace('<svg ', '<svg width="1024" height="1024" '));
      return null;
    }
  };
  // An emoji as a finished colour image. Tries the biggest size that really comes out in colour on this device
  // (fill colour pure green: if the result is all green, the device drew a flat shape — try smaller).
  var emojiCache = {}, EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
  function emojiImg(e) {
    if (emojiCache[e] !== undefined) return emojiCache[e];
    var sizes = [160, 120, 96, 64, 48], out = null;
    for (var i = 0; i < sizes.length && !out; i++) {
      var px = sizes[i], c = document.createElement('canvas'); c.width = c.height = Math.round(px * 1.3);
      var g = c.getContext('2d');
      g.font = px + 'px ' + EMOJI_FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#00ff00';
      g.fillText(e, c.width / 2, c.height / 2);
      var d; try { d = g.getImageData(0, 0, c.width, c.height).data; } catch (x) { out = c; break; }
      var seen = 0, flat = 0;
      for (var k = 0; k < d.length; k += 16) if (d[k + 3] > 200) { seen++; if (d[k + 1] > 200 && d[k] < 60 && d[k + 2] < 60) flat++; }
      if (seen > 20 && flat < seen * 0.5) { c.scale = 1.3; out = c; }
    }
    emojiCache[e] = out;
    return out;
  }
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
  // Each picture gets a scene that fits it: sea creatures swim with bubbles, land animals stand on grass under clouds,
  // insects and flowers sit in a garden, birds of the night get a moon, food sits on a table, rockets fly in space…
  var SCENE = {
    sea: 'Octopus Turtle Whale Dolphin Crab Fish', pond: 'Frog Flamingo', snow: 'Penguin',
    meadow: 'Fox Lion Tiger Giraffe Elephant Zebra Bunny Puppy Kitten Hedgehog Bear Panda Unicorn',
    jungle: 'Parrot Koala', night: 'Owl Moon', garden: 'Butterfly Bee Ladybug Sunflower Tulip Rose Clover Blossom Daisy',
    forest: 'Mushroom Tree Pine-tree', desert: 'Cactus', beach: 'Palm-tree Sailboat', kitchen: 'Watermelon Strawberry Pineapple Avocado Donut Pizza Cupcake Cherries Carrot Lemon',
    space: 'Rocket Planet Star', sky: 'Rainbow Balloon Ferris-wheel', hills: 'Castle Mountain Bicycle Train', room: 'Guitar Clock Paint-palette Puzzle-piece Potted-plant'
  };
  function sceneOf(name) { var key = name.replace(/ /g, '-'); for (var k in SCENE) if ((' ' + SCENE[k] + ' ').indexOf(' ' + key + ' ') >= 0) return k; return 'sky'; }
  function cloud(g, x, y, w, a) {
    g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath();
    g.arc(x, y, w * 0.22, 0, 7); g.arc(x + w * 0.24, y - w * 0.12, w * 0.27, 0, 7); g.arc(x + w * 0.52, y - w * 0.02, w * 0.22, 0, 7);
    g.arc(x + w * 0.3, y + w * 0.07, w * 0.22, 0, 7); g.fill();
  }
  function grass(g, S, y0, col, r, n) {
    g.strokeStyle = col; g.lineCap = 'round';
    for (var i = 0; i < n; i++) { var x = r() * S, h = S * (0.03 + r() * 0.05), lean = (r() - 0.5) * S * 0.03; g.lineWidth = S * (0.006 + r() * 0.006); g.beginPath(); g.moveTo(x, y0 + S * 0.02); g.quadraticCurveTo(x + lean * 0.3, y0 - h * 0.5, x + lean, y0 - h); g.stroke(); }
  }
  function hill(g, S, y, amp, col, ph) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, S);
    for (var x = 0; x <= S; x += S / 24) g.lineTo(x, y + Math.sin(x / S * Math.PI * 2 + ph) * amp + Math.sin(x / S * Math.PI * 5 + ph * 2) * amp * 0.3);
    g.lineTo(S, S); g.closePath(); g.fill();
  }
  function bubbles(g, S, r, n) {
    for (var i = 0; i < n; i++) {
      var x = r() * S, y = r() * S * 0.85, rad = S * (0.012 + r() * 0.035);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = S * 0.005; g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - rad * 0.35, y - rad * 0.35, rad * 0.22, 0, 7); g.fill();
    }
  }
  function stars(g, S, r, n, maxY) {
    for (var i = 0; i < n; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.6) + ')'; var sz = S * (0.003 + r() * 0.007); g.beginPath(); g.arc(r() * S, r() * S * (maxY || 1), sz, 0, 7); g.fill(); }
  }
  function vgrad(g, S, a, b) { var gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
  function sun(g, x, y, rad, col) {
    var gr = g.createRadialGradient(x, y, rad * 0.2, x, y, rad * 2.4); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad * 2.4, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  function flowers(g, S, r, n, y0, y1) {
    var cols = ['#FF6B8A', '#FFD23F', '#FFFFFF', '#C77DFF', '#FF9F43'];
    for (var i = 0; i < n; i++) {
      var x = r() * S, y = y0 + r() * (y1 - y0), rad = S * (0.012 + r() * 0.012), c = cols[Math.floor(r() * cols.length)];
      g.fillStyle = c; for (var p = 0; p < 5; p++) { var an = p * Math.PI * 0.4; g.beginPath(); g.arc(x + Math.cos(an) * rad, y + Math.sin(an) * rad, rad * 0.75, 0, 7); g.fill(); }
      g.fillStyle = '#FFB000'; g.beginPath(); g.arc(x, y, rad * 0.6, 0, 7); g.fill();
    }
  }
  function drawScene(g, S, sc, h, r) {
    var i;
    if (sc === 'sea') {
      vgrad(g, S, 'hsl(195,85%,62%)', 'hsl(215,75%,30%)');
      g.fillStyle = 'rgba(255,255,255,.08)';
      for (i = 0; i < 5; i++) { var rx = r() * S; g.beginPath(); g.moveTo(rx, 0); g.lineTo(rx + S * 0.12, 0); g.lineTo(rx - S * 0.1 + S * 0.25, S); g.lineTo(rx - S * 0.2, S); g.closePath(); g.fill(); }
      g.fillStyle = 'hsl(42,55%,70%)'; g.beginPath(); g.moveTo(0, S * 0.9); g.quadraticCurveTo(S * 0.5, S * 0.84, S, S * 0.92); g.lineTo(S, S); g.lineTo(0, S); g.fill();
      g.strokeStyle = 'hsl(150,45%,38%)'; g.lineWidth = S * 0.018; g.lineCap = 'round';
      for (i = 0; i < 6; i++) { var sx = r() * S, sh = S * (0.12 + r() * 0.16); g.beginPath(); g.moveTo(sx, S * 0.95); g.bezierCurveTo(sx - S * 0.04, S * 0.95 - sh * 0.4, sx + S * 0.04, S * 0.95 - sh * 0.7, sx, S * 0.95 - sh); g.stroke(); }
      bubbles(g, S, r, 16);
    } else if (sc === 'pond') {
      vgrad(g, S, 'hsl(190,60%,82%)', 'hsl(185,55%,60%)');
      vgrad(g, S, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)');
      g.fillStyle = 'hsl(190,55%,48%)'; g.fillRect(0, S * 0.55, S, S * 0.45);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = S * 0.006;
      for (i = 0; i < 8; i++) { var wx = r() * S, wy = S * (0.6 + r() * 0.38); g.beginPath(); g.ellipse(wx, wy, S * 0.07, S * 0.015, 0, 0, 7); g.stroke(); }
      for (i = 0; i < 4; i++) { var lx = r() * S, ly = S * (0.64 + r() * 0.3), lr = S * (0.05 + r() * 0.04); g.fillStyle = 'hsl(120,45%,40%)'; g.beginPath(); g.ellipse(lx, ly, lr, lr * 0.45, 0, 0.25, 6.0); g.lineTo(lx, ly); g.fill(); }
      g.strokeStyle = 'hsl(95,40%,35%)'; g.lineWidth = S * 0.01;
      for (i = 0; i < 9; i++) { var rx2 = (i < 5 ? r() * 0.2 : 0.8 + r() * 0.2) * S, rh = S * (0.18 + r() * 0.18); g.beginPath(); g.moveTo(rx2, S * 0.6); g.lineTo(rx2 + (r() - 0.5) * S * 0.03, S * 0.6 - rh); g.stroke(); }
    } else if (sc === 'snow') {
      vgrad(g, S, 'hsl(205,70%,82%)', 'hsl(200,60%,95%)');
      cloud(g, S * 0.1, S * 0.2, S * 0.3, 0.8);
      g.fillStyle = 'hsl(200,50%,98%)'; g.beginPath(); g.moveTo(0, S * 0.72); g.lineTo(S * 0.35, S * 0.66); g.lineTo(S * 0.7, S * 0.7); g.lineTo(S, S * 0.65); g.lineTo(S, S); g.lineTo(0, S); g.fill();
      g.fillStyle = 'hsl(205,55%,70%)'; g.fillRect(0, S * 0.86, S, S * 0.14);
      for (i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(r() * S, r() * S * 0.7, S * (0.004 + r() * 0.008), 0, 7); g.fill(); }
    } else if (sc === 'night') {
      vgrad(g, S, 'hsl(235,45%,18%)', 'hsl(260,40%,32%)'); stars(g, S, r, 70, 0.75);
      g.fillStyle = 'hsl(50,90%,90%)'; g.beginPath(); g.arc(S * 0.8, S * 0.2, S * 0.09, 0, 7); g.fill();
      g.fillStyle = 'hsl(235,45%,18%)'; g.beginPath(); g.arc(S * 0.84, S * 0.17, S * 0.08, 0, 7); g.fill();
      hill(g, S, S * 0.82, S * 0.03, 'hsl(240,30%,14%)', r() * 6);
    } else if (sc === 'space') {
      vgrad(g, S, 'hsl(255,50%,12%)', 'hsl(285,45%,26%)'); stars(g, S, r, 110);
      var pg = g.createRadialGradient(S * 0.2, S * 0.78, S * 0.02, S * 0.2, S * 0.8, S * 0.16); pg.addColorStop(0, 'hsl(' + h + ',80%,70%)'); pg.addColorStop(1, 'hsl(' + h + ',60%,35%)');
      g.fillStyle = pg; g.beginPath(); g.arc(S * 0.2, S * 0.8, S * 0.13, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = S * 0.008; g.beginPath(); g.ellipse(S * 0.2, S * 0.8, S * 0.2, S * 0.05, -0.3, 0, 7); g.stroke();
      g.fillStyle = 'hsl(30,70%,70%)'; g.beginPath(); g.arc(S * 0.85, S * 0.15, S * 0.04, 0, 7); g.fill();
    } else if (sc === 'kitchen') {
      g.fillStyle = 'hsl(' + h + ',70%,92%)'; g.fillRect(0, 0, S, S);
      var cell = S / 8; g.fillStyle = 'hsla(' + h + ',70%,62%,.35)';
      for (var cy = 0; cy < 8; cy++) for (var cx = 0; cx < 8; cx++) { if ((cx + cy) % 2 === 0) g.fillRect(cx * cell, cy * cell, cell, cell); }
      g.fillStyle = 'hsla(' + h + ',70%,62%,.18)'; for (i = 0; i < 8; i++) { g.fillRect(i * cell, 0, cell, S); }
      g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(S / 2, S * 0.58, S * 0.4, S * 0.32, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(S / 2, S * 0.55, S * 0.4, S * 0.32, 0, 0, 7); g.fill();
      g.strokeStyle = 'hsla(' + h + ',40%,70%,.6)'; g.lineWidth = S * 0.01; g.beginPath(); g.ellipse(S / 2, S * 0.55, S * 0.32, S * 0.25, 0, 0, 7); g.stroke();
    } else if (sc === 'desert' || sc === 'beach') {
      vgrad(g, S, 'hsl(28,90%,78%)', 'hsl(45,95%,88%)'); sun(g, S * 0.78, S * 0.24, S * 0.07, 'rgba(255,245,200,1)');
      if (sc === 'beach') {
        vgrad(g, S, 'hsl(200,85%,75%)', 'hsl(190,80%,90%)'); sun(g, S * 0.78, S * 0.2, S * 0.06, 'rgba(255,250,215,1)'); cloud(g, S * 0.1, S * 0.22, S * 0.28, 0.85);
        g.fillStyle = 'hsl(195,75%,52%)'; g.fillRect(0, S * 0.58, S, S * 0.2);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = S * 0.006; for (i = 0; i < 6; i++) { var bx = r() * S, by = S * (0.6 + r() * 0.16); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + S * 0.08, by); g.stroke(); }
        hill(g, S, S * 0.8, S * 0.015, 'hsl(42,70%,78%)', 1);
      } else {
        hill(g, S, S * 0.66, S * 0.04, 'hsl(35,70%,72%)', r() * 6); hill(g, S, S * 0.8, S * 0.03, 'hsl(30,65%,62%)', r() * 6);
      }
    } else if (sc === 'room') {
      g.fillStyle = 'hsl(' + h + ',45%,88%)'; g.fillRect(0, 0, S, S);
      g.strokeStyle = 'hsla(' + h + ',40%,70%,.35)'; g.lineWidth = S * 0.02; for (i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * S / 8, 0); g.lineTo(i * S / 8, S * 0.74); g.stroke(); }
      g.fillStyle = 'hsl(30,40%,62%)'; g.fillRect(0, S * 0.74, S, S * 0.26);
      g.strokeStyle = 'hsla(30,35%,45%,.45)'; g.lineWidth = S * 0.006; for (i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, S * (0.78 + i * 0.05)); g.lineTo(S, S * (0.78 + i * 0.05)); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.75)'; rr(g, S * 0.08, S * 0.1, S * 0.24, S * 0.28, S * 0.02); g.fill();
      g.fillStyle = 'hsl(200,70%,80%)'; rr(g, S * 0.1, S * 0.12, S * 0.2, S * 0.24, S * 0.015); g.fill(); cloud(g, S * 0.13, S * 0.24, S * 0.1, 0.9);
    } else if (sc === 'garden' || sc === 'meadow' || sc === 'forest' || sc === 'jungle' || sc === 'hills' || sc === 'sky') {
      var sky1 = sc === 'jungle' ? 'hsl(165,55%,75%)' : 'hsl(203,85%,72%)', sky2 = sc === 'jungle' ? 'hsl(120,45%,85%)' : 'hsl(195,80%,92%)';
      vgrad(g, S, sky1, sky2);
      if (sc !== 'jungle') sun(g, S * (0.15 + r() * 0.7), S * 0.16, S * 0.055, 'rgba(255,240,170,1)');
      cloud(g, S * (0.05 + r() * 0.2), S * (0.2 + r() * 0.1), S * (0.24 + r() * 0.1), 0.9);
      cloud(g, S * (0.55 + r() * 0.2), S * (0.12 + r() * 0.12), S * (0.2 + r() * 0.1), 0.8);
      if (sc === 'sky') { cloud(g, S * 0.3, S * 0.75, S * 0.35, 0.9); cloud(g, S * 0.65, S * 0.88, S * 0.32, 0.95); cloud(g, -S * 0.05, S * 0.92, S * 0.3, 0.95); return; }
      if (sc === 'forest' || sc === 'jungle') {
        for (i = 0; i < 9; i++) {
          var tx = (i / 8) * S + (r() - 0.5) * S * 0.08, th = S * (0.25 + r() * 0.2), tw = S * 0.09;
          g.fillStyle = sc === 'jungle' ? 'hsl(' + (125 + r() * 30) + ',45%,' + (32 + r() * 12) + '%)' : 'hsl(' + (130 + r() * 25) + ',40%,' + (28 + r() * 12) + '%)';
          if (sc === 'jungle') { g.beginPath(); g.ellipse(tx, S * 0.62 - th * 0.4, tw * 1.2, th * 0.45, 0, 0, 7); g.fill(); }
          else { g.beginPath(); g.moveTo(tx, S * 0.62 - th); g.lineTo(tx + tw, S * 0.66); g.lineTo(tx - tw, S * 0.66); g.closePath(); g.fill(); }
        }
      }
      if (sc === 'hills') { g.fillStyle = 'hsl(220,25%,72%)'; g.beginPath(); g.moveTo(S * 0.05, S * 0.62); g.lineTo(S * 0.35, S * 0.3); g.lineTo(S * 0.62, S * 0.62); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(S * 0.28, S * 0.38); g.lineTo(S * 0.35, S * 0.3); g.lineTo(S * 0.42, S * 0.38); g.fill(); }
      hill(g, S, S * 0.66, S * 0.035, 'hsl(105,45%,58%)', r() * 6);
      hill(g, S, S * 0.78, S * 0.03, 'hsl(110,50%,46%)', r() * 6);
      grass(g, S, S * 0.98, 'hsl(110,50%,36%)', r, sc === 'garden' ? 70 : 50);
      if (sc === 'hills') { g.strokeStyle = 'hsl(30,30%,55%)'; g.lineWidth = S * 0.035; g.beginPath(); g.moveTo(S * 0.5, S); g.quadraticCurveTo(S * 0.4, S * 0.86, S * 0.7, S * 0.72); g.stroke(); }
      if (sc === 'garden') flowers(g, S, r, 14, S * 0.76, S * 0.97);
      if (sc === 'meadow') flowers(g, S, r, 5, S * 0.8, S * 0.97);
    }
  }
  // abstract art for the "Art pieces" twist: six styles, endless colour and shape variations
  function drawArt(g, S, style, h, r) {
    var i, k, col = function (dh, s, l, a) { return 'hsla(' + ((h + dh) % 360 + 360) % 360 + ',' + s + '%,' + l + '%,' + (a == null ? 1 : a) + ')'; };
    if (style === 0) {          // mandala
      g.fillStyle = col(0, 60, 18); g.fillRect(0, 0, S, S);
      var petals = 6 + Math.floor(r() * 7);
      for (k = 6; k >= 1; k--) {
        var R = S * 0.75 * k / 6, dh = k * (25 + r() * 30);
        g.fillStyle = col(dh, 70, 30 + k * 7);
        g.beginPath();
        for (i = 0; i <= petals * 2; i++) { var a = i / (petals * 2) * Math.PI * 2 + k * 0.3, rad = i % 2 ? R * 0.62 : R; g.lineTo(S / 2 + Math.cos(a) * rad, S / 2 + Math.sin(a) * rad); }
        g.fill();
      }
      g.fillStyle = col(180, 80, 85); g.beginPath(); g.arc(S / 2, S / 2, S * 0.06, 0, 7); g.fill();
    } else if (style === 1) {   // waves
      for (k = 0; k < 9; k++) {
        g.fillStyle = col(k * 18, 65, 82 - k * 7); g.beginPath(); g.moveTo(0, S);
        var base = S * (k / 8), amp = S * (0.03 + r() * 0.05), ph = r() * 6, fr = 1 + r() * 2.5;
        for (i = 0; i <= 40; i++) { var x = S * i / 40; g.lineTo(x, base + Math.sin(i / 40 * Math.PI * 2 * fr + ph) * amp); }
        g.lineTo(S, S); g.closePath(); g.fill();
      }
    } else if (style === 2) {   // mosaic of triangles
      var n = 6 + Math.floor(r() * 4), cs = S / n;
      for (var y = 0; y < n; y++) for (var x2 = 0; x2 < n; x2++) {
        var d = (x2 + y) / (2 * n), up = r() < 0.5;
        g.fillStyle = col(d * 160, 60, 40 + d * 35 + r() * 8);
        g.beginPath(); g.moveTo(x2 * cs, y * cs); g.lineTo(x2 * cs + cs, y * cs); g.lineTo(up ? x2 * cs + cs : x2 * cs, y * cs + cs); g.closePath(); g.fill();
        g.fillStyle = col(d * 160 + 40, 60, 30 + d * 35 + r() * 8);
        g.beginPath(); g.moveTo(x2 * cs, y * cs + cs); g.lineTo(x2 * cs + cs, y * cs + cs); g.lineTo(up ? x2 * cs : x2 * cs + cs, y * cs); g.closePath(); g.fill();
      }
    } else if (style === 3) {   // rings
      var cx = S * (0.3 + r() * 0.4), cy = S * (0.3 + r() * 0.4);
      for (k = 14; k >= 0; k--) { g.fillStyle = col(k * 22, 70, k % 2 ? 62 : 45); g.beginPath(); g.arc(cx, cy, S * 0.11 * k + S * 0.04, 0, 7); g.fill(); }
    } else if (style === 4) {   // bold shapes
      g.fillStyle = col(30, 40, 92); g.fillRect(0, 0, S, S);
      for (k = 0; k < 9; k++) {
        g.fillStyle = col(k * 40 + r() * 30, 70, 45 + r() * 20, 0.92);
        var px = r() * S, py = r() * S, sz = S * (0.12 + r() * 0.25), t = k % 3;
        g.beginPath();
        if (t === 0) g.arc(px, py, sz / 2, 0, 7);
        else if (t === 1) g.rect(px - sz / 2, py - sz / 2, sz, sz);
        else { g.moveTo(px, py - sz / 2); g.lineTo(px + sz / 2, py + sz / 2); g.lineTo(px - sz / 2, py + sz / 2); g.closePath(); }
        g.fill();
      }
    } else {                    // layered hills at sunset
      var gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, col(-20, 80, 70)); gr.addColorStop(1, col(30, 90, 85)); g.fillStyle = gr; g.fillRect(0, 0, S, S);
      g.fillStyle = col(40, 95, 92); g.beginPath(); g.arc(S * (0.2 + r() * 0.6), S * 0.35, S * 0.11, 0, 7); g.fill();
      for (k = 0; k < 6; k++) {
        g.fillStyle = col(200 + k * 12, 40, 62 - k * 8); g.beginPath(); g.moveTo(0, S);
        var by = S * (0.45 + k * 0.1);
        for (i = 0; i <= 8; i++) g.lineTo(S * i / 8, by - r() * S * 0.12);
        g.lineTo(S, S); g.closePath(); g.fill();
      }
    }
  }
  function picText(L) {
    if (L.tw === 'art') return 'You rebuilt the art piece.';
    var P = L.pic, t = ['', ' at sunset', ' at night', ' at dawn'][P.time || 0];
    return 'You rebuilt the ' + P.name + ' ' + P.e + (P.round ? ' with the ' + P.cname + ' ' + P.c : '') + t + '.';
  }
  function makePicture(L, size) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), h = L.hue, r = E.makeRng(L.deco), sc = sceneOf(L.pic.name);
    if (L.tw === 'art') { drawArt(g, size, L.art || 0, h, r); return c; }
    if (L.tw === 'mirror') { g.translate(size, 0); g.scale(-1, 1); }
    drawScene(g, size, sc, h, r);
    var P = L.pic, S = size, lay = P.round ? P.layout : -1;
    // time of day (from level 67): sunset, night or dawn light over the scene
    if (P.time === 1) { var sg = g.createLinearGradient(0, 0, 0, S); sg.addColorStop(0, 'rgba(255,110,60,.42)'); sg.addColorStop(1, 'rgba(255,200,90,.12)'); g.fillStyle = sg; g.fillRect(0, 0, S, S); }
    else if (P.time === 2) {
      g.fillStyle = 'rgba(12,18,58,.55)'; g.fillRect(0, 0, S, S);
      g.fillStyle = 'rgba(255,255,255,.9)'; for (var st = 0; st < 26; st++) { g.beginPath(); g.arc(r() * S, r() * S * 0.5, S * (0.002 + r() * 0.004), 0, 7); g.fill(); }
      g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(S * 0.82, S * 0.16, S * 0.06, 0, 7); g.fill();
      g.fillStyle = 'rgba(12,18,58,.85)'; g.beginPath(); g.arc(S * 0.845, S * 0.145, S * 0.052, 0, 7); g.fill();
    } else if (P.time === 3) { var dg = g.createLinearGradient(0, 0, 0, S); dg.addColorStop(0, 'rgba(255,160,200,.34)'); dg.addColorStop(1, 'rgba(160,190,255,.14)'); g.fillStyle = dg; g.fillRect(0, 0, S, S); }
    // soft light behind the picture so it stands out on any scene
    var gx = lay === 3 ? 0.32 : lay === 1 ? 0.44 : lay === 5 ? 0.56 : 0.5, gy = lay === 5 ? 0.58 : 0.52;
    var glow = g.createRadialGradient(S * gx, S * gy, S * 0.05, S * gx, S * gy, S * 0.42);
    glow.addColorStop(0, 'rgba(255,255,255,' + (P.time === 2 ? 0.28 : 0.55) + ')'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    if (sc !== 'kitchen' && lay !== 4) { g.fillStyle = glow; g.fillRect(0, 0, S, S); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // where the pictures go: [emoji, centre x, centre y, size] — six layouts, each with a second picture
    var spots = [[P.e, 0.5, 0.53, 0.6]];
    if (lay === 0) spots = [[P.e, 0.5, 0.55, 0.56], [P.c, 0.2, 0.2, 0.2]];
    else if (lay === 1) spots = [[P.e, 0.42, 0.5, 0.54], [P.c, 0.78, 0.76, 0.3]];
    else if (lay === 2) spots = [[P.c, 0.5, 0.2, 0.2], [P.e, 0.19, 0.58, 0.32], [P.e, 0.5, 0.55, 0.36], [P.e, 0.81, 0.58, 0.32]];
    else if (lay === 3) spots = [[P.e, 0.32, 0.56, 0.46], [P.c, 0.74, 0.5, 0.38]];
    else if (lay === 4) { spots = []; for (var gy2 = 0; gy2 < 3; gy2++) for (var gx2 = 0; gx2 < 3; gx2++) spots.push([(gx2 + gy2) % 2 ? P.c : P.e, 0.2 + gx2 * 0.3, 0.2 + gy2 * 0.3, 0.25]); }
    else if (lay === 5) spots = [[P.c, 0.17, 0.22, 0.14], [P.c, 0.33, 0.13, 0.11], [P.c, 0.13, 0.4, 0.1], [P.e, 0.57, 0.58, 0.6]];
    // The pictures are vector art (pics.js). If one is not ready yet, the emoji font is used (drawn small, where every
    // phone draws it in full colour, then scaled — iPhone paints huge emoji as a flat shape) and the art is swapped in.
    var drawn = 0; c.pending = [];
    spots.forEach(function (sp) {
      var art = PicArt.get(sp[0]), sz = S * sp[3];
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      if (art) { g.drawImage(art, S * sp[1] - sz / 2, S * sp[2] - sz / 2, sz, sz); drawn++; return; }
      if (window.TTPICS && TTPICS[sp[0]]) c.pending.push(sp[0]);
      var em = emojiOK() && emojiImg(sp[0]);
      if (em) { var dsz = sz * 0.93 * em.scale; g.drawImage(em, S * sp[1] - dsz / 2, S * sp[2] - dsz / 2, dsz, dsz); drawn++; }
    });
    if (!drawn) {
      g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.92)';
      g.beginPath(); g.arc(size / 2, size * 0.5, size * 0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'hsl(' + h + ',55%,32%)';
      var fs = size * 0.13; g.font = '700 ' + fs + 'px -apple-system,system-ui,sans-serif';
      while (g.measureText(L.pic.name).width > size * 0.54 && fs > 10) { fs -= 2; g.font = '700 ' + fs + 'px -apple-system,system-ui,sans-serif'; }
      g.fillText(L.pic.name, size / 2, size * 0.5);
    }
    c.fallback = c.pending.length > 0;
    return c;
  }
  // runs a list of taps one after another (used by hints) — finishes in about 2.5 seconds at most
  // A hint is a preview: it plays a few moves slowly, pauses, then plays them back so the board is exactly as before.
  function previewPlay(fwd, back, done, opt) {
    opt = opt || {}; var gap = opt.gap || 430, hold = opt.hold || 750, i = 0, j = 0, undo = [];
    (function go() {
      if (i < fwd.length) { var u = fwd[i++](); if (u) undo.unshift(u); setTimeout(go, gap); return; }
      if (j === 0) { j = 1; setTimeout(go, hold); return; }
      if (undo.length) { undo.shift()(); setTimeout(go, gap); return; }
      setTimeout(done, 260);
    })();
  }
  function autoPlay(taps, step, done, total) {
    var i = 0, delay = Math.max(4, Math.min(130, (total || 2500) / Math.max(1, taps.length)));
    (function go() {
      if (i >= taps.length) { done(); return; }
      if (step(taps[i++]) === false) { done(); return; }
      setTimeout(go, delay);
    })();
  }

  /* ================= GAME: SLIDE ================= */
  function SlideCtrl(L, saved, api, opt) {
    var n = L.n, cells = n * n, B = cells - 1;
    var tiles = L.tiles.slice(), mh = [];
    if (saved && Array.isArray(saved.tiles) && saved.tiles.length === cells &&
        saved.tiles.slice().sort(function (a, b) { return a - b; }).every(function (v, i) { return v === i; })) tiles = saved.tiles.slice();
    var won = false, winT = 0;
    if (opt.done) { tiles = tiles.map(function (_, i) { return i; }); won = true; winT = 1; }
    var blank = tiles.indexOf(B), peekUntil = 0, custom = null, busy = false, pv = null, pvIds = {}, pvT = 0;
    var disp = new Float32Array(cells * 2), box = { x: 0, y: 0, s: 100 }, pic = null, picPx = 0, start = null;
    function snap() { tiles.forEach(function (id, p) { disp[id * 2] = p % n; disp[id * 2 + 1] = (p / n) | 0; }); }
    snap();
    var sprites = null, spriteKey = '';
    function ensurePic() {
      if (custom) { pic = custom; return; }
      var need = Math.max(240, Math.min(1200, Math.round(box.s * api.dpr())));
      if (!pic || Math.abs(picPx - need) > need * 0.25) {
        pic = makePicture(L, need); picPx = need;
        // the vector picture was still loading: swap it in as soon as it is ready
        var left = (pic.pending || []).length, again = function () { if (--left > 0 || custom || !box) return; pic = null; ensurePic(); requestDraw(); };
        (pic.pending || []).forEach(function (e) { if (PicArt.get(e, again)) again(); });
      }
    }
    // every tile is cut from the picture once, already rounded, at the exact screen size — each frame then only copies
    // finished images (no clipping or scaling per frame: that is what made sliding slow on iPhone)
    function tileSprites(w, rad) {
      var dpr = api.dpr(), px = Math.max(8, Math.round(w * dpr)), key = px + ':' + rad + ':' + (pic && pic.width) + ':' + (custom ? 1 : 0);
      if (sprites && spriteKey === key && sprites.src === pic) return sprites;
      var sc = pic.width / n, out = []; out.src = pic;
      for (var id = 0; id < cells; id++) {
        if (id === B) { out.push(null); continue; }
        var c = document.createElement('canvas'); c.width = c.height = px;
        var g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        rr(g, 0, 0, px, px, rad * dpr); g.clip();
        g.drawImage(pic, (id % n) * sc, ((id / n) | 0) * sc, sc, sc, 0, 0, px, px);
        out.push(c);
      }
      sprites = out; spriteKey = key; return out;
    }
    function cellAt(x, y) {
      var cs = box.s / n, c = Math.floor((x - box.x) / cs), r = Math.floor((y - box.y) / cs);
      return (c < 0 || r < 0 || c >= n || r >= n) ? -1 : r * n + c;
    }
    function solved() { for (var i = 0; i < cells; i++) if (tiles[i] !== i) return false; return true; }
    function tryMove(p, auto) {
      if (won || p < 0 || p === blank || (busy && !auto)) return false;
      var pr = (p / n) | 0, pc = p % n, br = (blank / n) | 0, bc = blank % n, step, c, r, count = 0;
      if (pr !== br && pc !== bc) return false;
      if (!auto) api.before();
      if (pr === br) { step = pc < bc ? -1 : 1; for (c = bc; c !== pc; c += step) { tiles[pr * n + c] = tiles[pr * n + c + step]; count++; } }
      else { step = pr < br ? -1 : 1; for (r = br; r !== pr; r += step) { tiles[r * n + bc] = tiles[(r + step) * n + bc]; count++; } }
      tiles[p] = B; blank = p; if (!auto) { mh.push(p); if (mh.length > 40) mh.shift(); }
      if (auto === 'preview') return true;
      api.after(count, 'move', auto);
      if (solved()) { won = true; api.solved({ text: custom ? 'You rebuilt your photo.' : picText(L) }); }
      return true;
    }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 8; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; ensurePic(); },
      draw: function (ctx) {
        var x = box.x, y = box.y, s = box.s, cs = s / n, gap = Math.max(1, cs * 0.022), rad = Math.min(12, cs * 0.12), anim = false;
        ctx.fillStyle = C.board; rr(ctx, x - 4, y - 4, s + 8, s + 8, rad + 4); ctx.fill();
        var sc = pic.width / n, showNum = api.setting('numbers'), spr = tileSprites(cs - gap * 2, rad);
        for (var p = 0; p < cells; p++) {
          var id = tiles[p]; if (id === B) continue;
          var tx = p % n, ty = (p / n) | 0, dx = disp[id * 2], dy = disp[id * 2 + 1];
          dx += (tx - dx) * 0.38; dy += (ty - dy) * 0.38;
          if (Math.abs(tx - dx) < 0.003) dx = tx; else anim = true;
          if (Math.abs(ty - dy) < 0.003) dy = ty; else anim = true;
          disp[id * 2] = dx; disp[id * 2 + 1] = dy;
          var px = x + dx * cs + gap, py = y + dy * cs + gap, w = cs - gap * 2;
          if (spr[id]) ctx.drawImage(spr[id], px, py, w, w);
          if (pv && pvIds[id]) {   // hint preview: the moving tiles get a dotted glow
            anim = true; ctx.save(); ctx.setLineDash([w * 0.07, w * 0.06]); ctx.lineDashOffset = -now() / 40;
            glowStroke(ctx, api.accent, Math.max(2, w * 0.045) + 10, function (g) { rr(g, px + 2, py + 2, w - 4, w - 4, rad); });
            ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, w * 0.045); ctx.stroke(); ctx.restore();
          }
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
      // Hint: shows the next 2 moves, then slides them back.
      hint: function () {
        if (won || busy) return false;
        var taps = E.slideHint(tiles, n, 2).slice(0, 2); if (!taps.length) return false;
        busy = true; pv = tiles.slice(); pvIds = {};
        previewPlay(taps.map(function (p) {
          return function () {
            var b0 = blank, pr = (p / n) | 0, pc = p % n, br = (blank / n) | 0, bc = blank % n, st, k;
            if (pr === br) { st = pc < bc ? -1 : 1; for (k = bc + st; k !== pc + st; k += st) pvIds[tiles[pr * n + k]] = 1; }
            else { st = pr < br ? -1 : 1; for (k = br + st; k !== pr + st; k += st) pvIds[tiles[k * n + bc]] = 1; }
            if (!tryMove(p, 'preview')) return null;
            api.sfx('tap'); api.redraw();
            return function () { tryMove(b0, 'preview'); api.sfx('tap'); api.redraw(); };
          };
        }), null, function () { tiles = pv.slice(); blank = tiles.indexOf(B); pv = null; pvIds = {}; busy = false; api.redraw(); });
        api.redraw(); return true;
      },
      // Solve: puts the next two tiles in their place for good.
      solve: function () {
        if (won || busy) return false;
        var taps = E.slideHint(tiles, n, 2); if (!taps.length) return false;
        api.before(); busy = true;
        autoPlay(taps, function (p) { return tryMove(p, true); }, function () { busy = false; api.redraw(); });
        return true;
      },
      peek: function () { if (won) return false; peekUntil = now() + 1800; api.redraw(); return true; },
      autoSolve: function () {
        if (won) return;
        var taps = E.slideSolve(tiles, n); busy = true;
        autoPlay(taps, function (p) { return tryMove(p, true); }, function () {
          busy = false;
          if (!won) { tiles = tiles.map(function (_, i) { return i; }); blank = B; won = true; api.solved({}); }
          api.redraw();
        }, 3200);
      },
      setPhoto: function (canvas) { custom = canvas; pic = canvas; api.redraw(); },
      snapshot: function () { return tiles.slice(); },
      restore: function (t) { tiles = t.slice(); blank = tiles.indexOf(B); },
      serialize: function () { return { tiles: (pv || tiles).slice() }; },
      stats: function () { return ''; },
      // what the coach sees: progress (row by row) and tips that fit this exact board
      coach: function () {
        var rowsDone = 0, r, c, i, numbers = api.setting('numbers');
        for (r = 0; r < n - 2; r++) { var ok = true; for (c = 0; c < n; c++) if (tiles[r * n + c] !== r * n + c) ok = false; if (!ok) break; rowsDone++; }
        var nextRow = rowsDone, inRow = 0, missing = [];
        for (c = 0; c < n; c++) { i = nextRow * n + c; if (tiles[i] === i) inRow++; else missing.push(i + 1); }
        var home = 0; for (i = 0; i < cells; i++) if (tiles[i] === i && i !== B) home++;
        var tips = [];
        // back and forth: the last moves only touched two places
        var last = mh.slice(-8), uniq = {}; last.forEach(function (x) { uniq[x] = 1; });
        if (last.length >= 8 && Object.keys(uniq).length <= 3) tips.push(['swing', 'You\'re sliding the same pieces back and forth. To move one piece, walk the empty space around it — like turning a wheel.']);
        if (rowsDone >= n - 2) tips.push(['last2', 'Only the last two rows are left. Do them one column at a time from the left: put the top piece of a column in place, then bring its partner right under it.']);
        else if (rowsDone > 0) tips.push(['row' + rowsDone, 'The top ' + (rowsDone === 1 ? 'row is' : rowsDone + ' rows are') + ' done — don\'t touch ' + (rowsDone === 1 ? 'it' : 'them') + ' now. Next, row ' + (rowsDone + 1) + ': ' + inRow + ' of ' + n + ' pieces are in place' + (numbers && missing.length <= 4 ? ' (still missing: ' + missing.join(', ') + ')' : '') + '.']);
        else if (inRow > 0) tips.push(['top' + inRow, inRow + ' of ' + n + ' top-row pieces are home. Finish the top row first; the last two pieces of a row go in together — park the last one under its spot, then slide both in.']);
        else tips.push(['corner', 'Start with the top-left corner: find the piece with the top-left of the picture and steer it up there, then move along the top row.']);
        if (home < cells * 0.2 && !api.setting('numbers')) tips.push(['nums', 'Tip: Numbers on tiles (More ⋯) shows where each piece belongs — handy for busy pictures.']);
        return { p: rowsDone * n + inRow + home * 0.01, tips: tips, broke: rowsDone < (this._bestRows || 0) ? ['broke', 'That move took a finished row apart. Undo puts it back.'] : null, _r: (this._bestRows = Math.max(this._bestRows || 0, rowsDone)) };
      },
      debugSolve: function () { pv = null; tiles = tiles.map(function (_, i) { return i; }); blank = B; won = true; api.solved({ text: picText(L) }); },
      get won() { return won; }, get busy() { return busy; }
    };
  }

  /* ================= GAME: ROLL ================= */
  function RollCtrl(L, saved, api, opt) {
    var n = L.n, cells = n * n, byId = [];
    L.grid.forEach(function (t) { byId[t.id] = t; });
    function cloneT(t) { return { k: t.k, m: t.m, fx: t.fx, st: t.st, id: t.id, got: false }; }
    function fromOrder(order) {
      if (!Array.isArray(order) || order.length !== cells) return null;
      try {
        var seen = {};
        var g2 = order.map(function (id) { if (!byId[id] || seen[id]) throw 0; seen[id] = 1; return cloneT(byId[id]); });
        g2.forEach(function (t, j) { if (t.fx && t.id !== j) throw 0; });
        return g2;
      } catch (e) { return null; }
    }
    var grid = L.grid.map(cloneT), log = [];
    var won = false, ballDone = false;
    if (opt.done) {
      var orig = []; L.grid.forEach(function (t) { orig[t.id] = cloneT(t); });
      var g3 = saved && fromOrder(saved.order);
      grid = (g3 && E.rollTrace(g3, n).ok) ? g3 : orig;
      if (!E.rollTrace(grid, n).ok) {   // no saved board for this layout: show it solved
        var sv = E.rollSolve(orig, n, L, []);
        if (sv) sv.forEach(function (q) { for (var e = 0; e < cells; e++) if (grid[e].k === 'empty') { var tt = grid[e]; grid[e] = grid[q]; grid[q] = tt; break; } });
      }
      won = true; ballDone = true;
      E.rollTrace(grid, n).path.forEach(function (c) { if (grid[c].st) grid[c].got = true; });
    } else if (saved && saved.v === 3) {   // (boards saved before only stones were fixed start fresh)
      var g4 = fromOrder(saved.order);
      if (g4) { grid = g4; if (Array.isArray(saved.log) && saved.log.length < 5000 && saved.log.every(function (v) { return typeof v === 'number'; })) log = saved.log.slice(); }
    }
    var off = {}, trace = E.rollTrace(grid, n), ball = null, hintCell = -1, hintUntil = 0, ghostUntil = 0, collected = 0, busy = false, box = { x: 0, y: 0, s: 100 }, start = null, pv = null, pvCells = {};
    // preview move: swaps a block with the empty space next to it (no move count, no ball)
    function pswap(p, q) {
      var t = grid[p], e = grid[q]; grid[q] = t; grid[p] = e;
      off[t.id] = [(p % n) - (q % n), ((p / n) | 0) - ((q / n) | 0)];
      trace = E.rollTrace(grid, n); api.sfx('tap'); api.redraw();
    }
    function emptyNext(p) { for (var d = 0; d < 4; d++) { var q = E.nb(p, d, n, n); if (q >= 0 && grid[q].k === 'empty') return q; } return -1; }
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
    function tryMove(p, auto) {
      if (won || ball || p < 0 || (busy && !auto)) return false;
      var t = grid[p]; if (t.fx || t.k === 'empty') return false;
      for (var d = 0; d < 4; d++) {
        var q = E.nb(p, d, n, n);
        if (q >= 0 && grid[q].k === 'empty') {
          if (!auto) api.before();
          var e = grid[q]; grid[q] = t; grid[p] = e;
          off[t.id] = [(p % n) - (q % n), ((p / n) | 0) - ((q / n) | 0)];
          log.push(p); if (log.length > 5000) log = [];
          api.after(1, 'move', auto);
          trace = E.rollTrace(grid, n);
          if (trace.ok) startBall();
          return true;
        }
      }
      return false;
    }
    // a round boulder sitting on its tile (each stone has its own shape)
    // stones are painted once per size and then copied (gradients on every frame were slow on iPhone)
    var stoneCache = {}, stoneSize = 0;
    function drawStone(ctx, px, py, w, seed) {
      var dpr = api.dpr(), s = Math.max(8, Math.round(w * dpr)), k = seed + ':' + (isDark() ? 1 : 0);
      if (s !== stoneSize) { stoneCache = {}; stoneSize = s; }
      var c = stoneCache[k];
      if (!c) { c = document.createElement('canvas'); c.width = c.height = s; paintStone(c.getContext('2d'), 0, 0, s, seed); stoneCache[k] = c; }
      ctx.drawImage(c, px, py, w, w);
    }
    function paintStone(ctx, px, py, w, seed) {
      var r = E.makeRng(seed * 7919 + 13), cx = px + w / 2, cy = py + w * 0.53, R = w * 0.34, pts = [], k, dark = isDark();
      for (k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2 + r() * 0.3; pts.push([cx + Math.cos(a) * R * (0.85 + r() * 0.2), cy + Math.sin(a) * R * (0.78 + r() * 0.18)]); }
      function shape(dx, dy) {
        ctx.beginPath();
        for (k = 0; k < 9; k++) { var p0 = pts[k], p1 = pts[(k + 1) % 9], mx = (p0[0] + p1[0]) / 2 + dx, my = (p0[1] + p1[1]) / 2 + dy; if (!k) ctx.moveTo(mx, my); ctx.quadraticCurveTo(p1[0] + dx, p1[1] + dy, (p1[0] + pts[(k + 2) % 9][0]) / 2 + dx, (p1[1] + pts[(k + 2) % 9][1]) / 2 + dy); }
        ctx.closePath();
      }
      ctx.fillStyle = 'rgba(0,0,0,' + (dark ? 0.45 : 0.18) + ')'; ctx.save(); ctx.translate(0, w * 0.05); shape(0, 0); ctx.restore(); ctx.fill();
      var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R * 1.15);
      g.addColorStop(0, dark ? '#9a9590' : '#d9d4cc'); g.addColorStop(0.55, dark ? '#6e6964' : '#a9a299'); g.addColorStop(1, dark ? '#45413d' : '#7c756c');
      ctx.fillStyle = g; shape(0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = Math.max(1, w * 0.012); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = Math.max(1, w * 0.014); ctx.lineCap = 'round';
      var c0 = [cx + (r() - 0.5) * R * 0.6, cy - R * 0.1 + (r() - 0.5) * R * 0.4];
      ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c0[0] + R * 0.25, c0[1] + R * 0.12); ctx.lineTo(c0[0] + R * 0.38, c0[1] + R * 0.02); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (dark ? 0.18 : 0.45) + ')'; ctx.beginPath(); ctx.ellipse(cx - R * 0.32, cy - R * 0.42, R * 0.22, R * 0.11, -0.5, 0, 7); ctx.fill();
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
    function endCell() { for (var j = 0; j < cells; j++) if (grid[j].k === 'end') return j; return 0; }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 8; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; },
      draw: function (ctx) {
        var x = box.x, y = box.y, s = box.s, cs = s / n, gap = cs * 0.035, rad = Math.min(14, cs * 0.16), anim = false, j, tn = now();
        ctx.fillStyle = C.board; rr(ctx, x - 4, y - 4, s + 8, s + 8, rad + 4); ctx.fill();
        var lit = {}; trace.path.forEach(function (c) { lit[c] = 1; });
        for (var p = 0; p < cells; p++) {
          var t = grid[p]; if (t.k === 'empty') continue;
          var o = off[t.id], ox = 0, oy = 0;
          if (o) {
            o[0] *= 0.6; o[1] *= 0.6; ox = o[0]; oy = o[1];
            if (Math.abs(o[0]) + Math.abs(o[1]) < 0.004) { delete off[t.id]; o = null; ox = 0; oy = 0; } else anim = true;
          }
          var px = x + (p % n + ox) * cs + gap, py = y + (((p / n) | 0) + oy) * cs + gap, w = cs - gap * 2, cx = px + w / 2, cy = py + w / 2;
          ctx.fillStyle = t.fx ? C.tile_fixed : C.tile; rr(ctx, px, py, w, w, rad); ctx.fill();
          if (pv && pvCells[t.id]) {
            anim = true; ctx.save(); ctx.setLineDash([w * 0.08, w * 0.06]); ctx.lineDashOffset = -tn / 40; glowStroke(ctx, accent, 11, function (g) { rr(g, px + 1.5, py + 1.5, w - 3, w - 3, rad); });
            ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
          }
          if (p === hintCell && tn < hintUntil) {
            anim = true; ctx.save(); glowStroke(ctx, accent, 12, function (g) { rr(g, px + 1.5, py + 1.5, w - 3, w - 3, rad); });
            ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
          }
          if (t.k === 'block') { drawStone(ctx, px, py, w, t.id); continue; }   // a stone: the only thing that never moves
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
        if (tn < ghostUntil) {   // the hint shows the whole road the ball needs
          anim = true; ctx.save(); ctx.setLineDash([cs * 0.08, cs * 0.08]); ctx.lineDashOffset = -tn / 60; ctx.globalAlpha = Math.min(0.85, (ghostUntil - tn) / 400);
          for (var key in L.sol) {
            var c2 = +key, hx = x + (c2 % n) * cs + cs / 2, hy = y + ((c2 / n) | 0) * cs + cs / 2;
            drawPipes(ctx, L.sol[key], hx, hy, cs / 2 - gap, accent, cs * 0.07);
          }
          ctx.restore();
        }
        var bx, by;
        if (ball) {
          var dt = Math.min(0.05, (tn - ball.last) / 1000); ball.last = tn;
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
          var bc = ballDone ? endCell() : -1;
          if (bc < 0) for (j = 0; j < cells; j++) if (grid[j].k === 'start') { bc = j; break; }
          bx = bc % n + 0.5; by = ((bc / n) | 0) + 0.5;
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
      // Hint: the dotted road appears, two blocks slide to show the way, then slide back.
      hint: function () {
        if (won || ball || busy) return false;
        var h = E.rollHint(grid, n, L, log); if (!h || !h.taps.length) return false;
        var taps = h.taps.slice(0, 2);
        busy = true; pv = grid.slice(); pvCells = {}; ghostUntil = now() + 600 + taps.length * 2 * 470 + 750 + 1600;
        previewPlay(taps.map(function (p) {
          return function () {
            var q = emptyNext(p); if (q < 0) return null;
            pvCells[grid[p].id] = 1; pswap(p, q);
            return function () { pswap(q, p); };
          };
        }), null, function () { grid = pv.slice(); pv = null; pvCells = {}; off = {}; trace = E.rollTrace(grid, n); busy = false; api.redraw(); }, { gap: 470 });
        api.redraw(); return true;
      },
      // Solve: moves one block into its place for good, then shows the road.
      solve: function () {
        if (won || ball || busy) return false;
        var h = E.rollHint(grid, n, L, log); if (!h || !h.taps.length) return false;
        api.before(); busy = true;
        autoPlay(h.taps, function (p) { return tryMove(p, true); }, function () {
          busy = false; hintCell = h.cell; hintUntil = now() + 1600; ghostUntil = now() + 3200; api.redraw();
        });
        return true;
      },
      autoSolve: function () {
        if (won || ball) return;
        var taps = E.rollSolve(grid, n, L, log); busy = true;
        var fin = function () {
          busy = false;
          if (!trace.ok && !ball) { var g = []; grid.forEach(function (t) { g[t.id] = t; }); grid = g; off = {}; trace = E.rollTrace(grid, n); if (trace.ok) startBall(); }
          api.redraw();
        };
        if (!taps || !taps.length) { fin(); return; }
        autoPlay(taps, function (p) { return tryMove(p, true); }, fin, 3200);
      },
      snapshot: function () { return { g: grid.slice(), l: log.length }; },
      restore: function (s) { grid = s.g.slice(); log.length = Math.min(log.length, s.l); off = {}; trace = E.rollTrace(grid, n); },
      serialize: function () { return { v: 3, order: (pv || grid).map(function (t) { return t.id; }), log: log.slice(-2000) }; },
      stats: function () { var on = 0; trace.path.forEach(function (c) { if (grid[c].st) on++; }); return L.stars ? ' · <b>★ ' + (ball || won ? (ballDone && !ball ? on : collected) : on) + '/' + L.stars + '</b>' : ''; },
      coach: function () {
        var tr = E.rollTrace(grid, n), reach = Math.max(0, tr.path.length - 1), sp = L.path, tips = [];
        var DIRN = ['up', 'right', 'down', 'left'];
        function dirTo(a, b) { var ar = (a / n) | 0, ac = a % n, br = (b / n) | 0, bc = b % n; return br < ar ? 0 : bc > ac ? 1 : br > ar ? 2 : 3; }
        var onTrack = true; for (var j = 0; j < tr.path.length; j++) if (tr.path[j] !== sp[j]) { onTrack = false; break; }
        var last = log.slice(-8), uniq = {}; last.forEach(function (x) { uniq[x] = 1; });
        if (last.length >= 8 && Object.keys(uniq).length <= 3) tips.push(['swing', 'Those last moves just swap the same blocks. Move other blocks out of the way first to open a path for the piece you need.']);
        if (onTrack && reach + 1 < sp.length) {
          var at = sp[reach + 1], from = sp[reach], to = sp[reach + 2];
          var straight = to != null && dirTo(from, at) === dirTo(at, to);
          tips.push(['next' + reach, (reach ? 'The road from the ball already reaches ' + reach + ' piece' + (reach === 1 ? '' : 's') + '. ' : '') + 'It goes on ' + DIRN[dirTo(from, at)] + ' from there: that square needs ' + (to == null ? 'to lead into the goal' : straight ? 'a straight piece' : 'a corner piece turning ' + DIRN[dirTo(at, to)]) + '.']);
        } else if (!onTrack && reach > 0) tips.push(['off' + reach, 'Your road turns away from the goal after ' + reach + ' piece' + (reach === 1 ? '' : 's') + '. The goal is further ' + DIRN[dirTo(sp[reach], sp[sp.length - 1])] + ' — try a different piece there.']);
        var e = sp[sp.length - 1], e1 = sp[sp.length - 2];
        tips.push(['goal', 'Work backwards too: the road has to reach the goal from ' + (['above', 'the right', 'below', 'the left'][dirTo(e, e1)]) + '. Get that last piece in place, then join the two halves.']);
        return { p: onTrack ? reach : reach * 0.5, tips: tips };
      },
      debugSolve: function () { if (pv) { grid = pv; pv = null; } var g = []; grid.forEach(function (t) { g[t.id] = t; }); grid = g; trace = E.rollTrace(grid, n); if (trace.ok) startBall(); },
      get won() { return won; }, get busy() { return busy || !!(ball && !won); }
    };
  }

  /* ================= GAME: LOOP ================= */
  function LoopCtrl(L, saved, api, opt) {
    var rows = L.rows, cols = L.cols, cells = rows * cols;
    function rotEq(a, b) { for (var k = 0; k < 4; k++) { if (a === b) return true; a = E.rot(a); } return false; }
    function validCur(c) { return Array.isArray(c) && c.length === cells && c.every(function (m, j) { return typeof m === 'number' && rotEq(m, L.sol[j]); }); }
    var cur = L.cur.slice(), won = false, winT = 0, mh = [];
    if (opt.done) { cur = (saved && validCur(saved.cur) && E.loopSolved(saved.cur, rows, cols)) ? saved.cur.slice() : L.sol.slice(); won = true; winT = 1; }
    else if (saved && validCur(saved.cur)) cur = saved.cur.slice();
    var ang = new Float32Array(cells), box = { x: 0, y: 0, cs: 40 }, start = null, glowUntil = 0, busy = false, hinted = [], rainbow = 0, ver = 0, litVer = -1, lit = null, pv = null;
    var LOOP_COLORS = ['#007AFF', '#AF52DE', '#FF9500', '#34C759', '#FF2D55', '#5856D6', '#00C7BE', '#FF3B30'];
    var lcol = LOOP_COLORS[Math.floor((L.level - 1) / 5) % LOOP_COLORS.length];   // changes every 5 levels
    // lines that form a finished shape (every end meets another) are coloured — computed only when something turns
    function closedShapes() {
      if (litVer === ver) return lit;
      lit = new Uint8Array(cells); var seen = new Uint8Array(cells);
      for (var s0 = 0; s0 < cells; s0++) {
        if (!cur[s0] || seen[s0]) continue;
        var stack = [s0], comp = [], ok = true; seen[s0] = 1;
        while (stack.length) {
          var p = stack.pop(); comp.push(p); if (!connected(p)) ok = false;
          for (var d = 0; d < 4; d++) {
            if (!(cur[p] & E.DIRS[d][0])) continue;
            var q = E.nb(p, d, rows, cols);
            if (q >= 0 && !seen[q] && (cur[q] & E.DIRS[d][3])) { seen[q] = 1; stack.push(q); }
          }
        }
        if (ok) comp.forEach(function (c) { lit[c] = 1; });
      }
      litVer = ver; return lit;
    }
    var BASES = [1, 5, 3, 7, 15];
    function shapeOf(m) {
      for (var b = 0; b < BASES.length; b++) { var x = BASES[b]; for (var k = 0; k < 4; k++) { if (x === m) return [BASES[b], k]; x = E.rot(x); } }
      return [0, 0];
    }
    function cellAt(x, y) {
      var c = Math.floor((x - box.x) / box.cs), r = Math.floor((y - box.y) / box.cs);
      return (c < 0 || r < 0 || c >= cols || r >= rows) ? -1 : r * cols + c;
    }
    // a tile is "connected" when every line it has meets a line from its neighbour
    function connected(p) {
      var m = cur[p]; if (!m) return false;
      for (var d = 0; d < 4; d++) {
        if (!(m & E.DIRS[d][0])) continue;
        var q = E.nb(p, d, rows, cols); if (q < 0 || !(cur[q] & E.DIRS[d][3])) return false;
      }
      return true;
    }
    function check() {
      ver++;
      if (!won && E.loopSolved(cur, rows, cols)) { won = true; var lm = lessMotion(); rainbow = lm ? 0 : now(); api.solved({ text: 'Every loop is closed.', delay: lm ? 500 : 1500 }); }
    }
    function tap(p) {
      if (won || busy || p < 0 || cur[p] === 0) return;
      api.before(); cur[p] = E.rot(cur[p]); ang[p] -= Math.PI / 2; mh.push(p); if (mh.length > 40) mh.shift(); api.after(1, 'tap'); check();
    }
    function loopShape(ctx, b, h, r0) {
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
    }
    function rotEq0(a, b) { return a === b; }
    function turnTo(p) { var k = 0; while (cur[p] !== L.sol[p] && k < 4) { cur[p] = E.rot(cur[p]); ang[p] -= Math.PI / 2; k++; } }
    return {
      // lines run to the edge of their tile (plus round ends, glow and the win bounce): keep a margin of ~1/6 tile round the board
      layout: function (w, h) { var cs = Math.floor(Math.min((w - 8) / (cols + 0.34), (h - 8) / (rows + 0.34))); box = { cs: Math.max(12, cs), x: Math.round((w - cs * cols) / 2), y: Math.round((h - cs * rows) / 2) }; },
      draw: function (ctx) {
        var cs = box.cs, h = cs / 2, anim = false, tn = now(), glow = tn < glowUntil, shapes = closedShapes();
        var rt = rainbow ? (tn - rainbow) / 1000 : 9;   // rainbow sweep after the last line closes (about 1.3 s)
        if (rt < 1.4) anim = true;
        if (won && !rainbow) winT = 1;
        if (glow) anim = true;
        ctx.lineWidth = cs * 0.13; ctx.lineCap = 'round';
        var list = [], anyGlow = false, p;
        for (p = 0; p < cells; p++) {
          var m = cur[p]; if (!m) continue;
          if (ang[p]) { ang[p] *= 0.62; if (Math.abs(ang[p]) < 0.01) ang[p] = 0; else anim = true; }
          var sh = shapeOf(m), col = p % cols, row = (p / cols) | 0;
          var on = won || shapes[p], stroke = on ? lcol : C.fg, blur = 0;
          if (won && rt < 1.4) {
            var wave = rt * 2.2 - (col + row) / (cols + rows);           // a diagonal wave of colour
            if (wave > 0 && wave < 1.2) { stroke = 'hsl(' + Math.round((col * 47 + row * 31 + rt * 420) % 360) + ',90%,56%)'; blur = 1.6; }
          } else if (on && !won) blur = 1;
          if (glow && hinted.indexOf(p) >= 0) { stroke = lcol; blur = 1.8; }
          if (blur) anyGlow = true;
          list.push([p, sh, box.x + col * cs + h, box.y + row * cs + h, stroke, blur]);
        }
        var sc = won && rt < 1.4 ? 1 + Math.sin(Math.min(1, rt / 1.3) * Math.PI) * 0.07 : 1;
        function place(g, it) { g.translate(it[2], it[3]); g.rotate(it[1][1] * Math.PI / 2 + ang[it[0]]); if (sc !== 1) g.scale(sc, sc); }
        // the glow: every glowing line is drawn once, wide, on a small layer that is then stretched over the board —
        // that makes one smooth, even halo (no blur filter: that is very slow on iPhone; no darker spots where lines meet)
        if (anyGlow && Glow.begin(ctx)) {
          var gg = Glow.g;
          list.forEach(function (it) {
            if (!it[5]) return;
            gg.save(); Glow.match(ctx); place(gg, it);
            gg.strokeStyle = it[4]; gg.lineCap = 'round'; gg.lineWidth = cs * (0.13 + 0.1 * it[5]);
            loopShape(gg, it[1][0], h, cs * 0.19); gg.restore();
          });
          Glow.end(ctx, isDark() ? 0.36 : 0.26);
        }
        list.forEach(function (it) {
          ctx.save(); place(ctx, it); ctx.strokeStyle = it[4];
          loopShape(ctx, it[1][0], h, cs * 0.19); ctx.restore();
        });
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
      // Hint: two tiles turn to show how they fit, then turn back — you turn them yourself.
      hint: function () {
        if (won || busy) return false;
        var wrong = []; for (var j = 0; j < cells; j++) if (!rotEq0(cur[j], L.sol[j])) wrong.push(j);
        if (!wrong.length) return false;
        hinted = []; for (var hn = 0; hn < 2 && wrong.length; hn++) hinted.push(wrong.splice(Math.floor(Math.random() * wrong.length), 1)[0]);
        busy = true; pv = cur.slice(); glowUntil = now() + 99999;
        previewPlay(hinted.map(function (p) {
          return function () {
            var was = cur[p]; turnTo(p); ver++; api.sfx('tap'); api.redraw();
            return function () { var k = 0; while (cur[p] !== was && k < 4) { cur[p] = E.rot(cur[p]); ang[p] -= Math.PI / 2; k++; } ver++; api.sfx('tap'); api.redraw(); };
          };
        }), null, function () { cur = pv.slice(); pv = null; ver++; glowUntil = now() + 900; busy = false; api.redraw(); }, { gap: 380, hold: 900 });
        api.redraw(); return true;
      },
      // Solve: finishes one shape around a point — a small loop, or a few linked tiles of a big one.
      solve: function () {
        if (won || busy) return false;
        var seen = new Uint8Array(cells), best = null, j, d;
        for (j = 0; j < cells; j++) {
          if (!L.sol[j] || seen[j]) continue;
          var st = [j], comp = [], bad = false; seen[j] = 1;
          while (st.length) {
            var p = st.pop(); comp.push(p); if (cur[p] !== L.sol[p]) bad = true;
            for (d = 0; d < 4; d++) { if (!(L.sol[p] & E.DIRS[d][0])) continue; var q = E.nb(p, d, rows, cols); if (q >= 0 && !seen[q] && (L.sol[q] & E.DIRS[d][3])) { seen[q] = 1; st.push(q); } }
          }
          if (bad && (!best || comp.length < best.length)) best = comp;
        }
        if (!best) return false;
        if (best.length > 8) {   // big shape: take a wrong tile and the tiles linked to it, up to 6
          var w0 = best.filter(function (c) { return cur[c] !== L.sol[c]; }), s0 = w0[Math.floor(Math.random() * w0.length)], qd = [s0], got = {}; got[s0] = 1; best = [];
          while (qd.length && best.length < 6) {
            var c = qd.shift(); best.push(c);
            for (d = 0; d < 4; d++) { if (!(L.sol[c] & E.DIRS[d][0])) continue; var q2 = E.nb(c, d, rows, cols); if (q2 >= 0 && !got[q2]) { got[q2] = 1; qd.push(q2); } }
          }
        }
        var todo = best.filter(function (c) { return cur[c] !== L.sol[c]; });
        api.before(); busy = true; hinted = best.slice(); glowUntil = now() + 99999;
        autoPlay(todo, function (p) { turnTo(p); ver++; api.sfx('tap'); api.redraw(); return true; }, function () {
          busy = false; glowUntil = now() + 1200; ver++; api.after(0, null, true); check(); api.redraw();
        }, Math.min(1400, 260 * todo.length));
        return true;
      },
      autoSolve: function () {
        if (won) return;
        var todo = []; for (var j = 0; j < cells; j++) if (cur[j] !== L.sol[j]) todo.push(j);
        busy = true;
        autoPlay(todo, function (p) { turnTo(p); ver++; api.redraw(); return true; }, function () { busy = false; cur = L.sol.slice(); check(); api.redraw(); }, 2200);
      },
      snapshot: function () { return cur.slice(); },
      restore: function (c) { cur = c.slice(); ver++; },
      serialize: function () { return { cur: (pv || cur).slice() }; },
      stats: function () { return ''; },
      coach: function () {
        var off = { top: 0, bottom: 0, left: 0, right: 0 }, ends = 0, p, r, c, m, tips = [], O = { 1: 4, 2: 8, 4: 1, 8: 2 };
        for (p = 0; p < cells; p++) {
          m = cur[p]; if (!m) continue; r = (p / cols) | 0; c = p % cols;
          if ((m & 1) && r === 0) off.top++; if ((m & 4) && r === rows - 1) off.bottom++; if ((m & 8) && c === 0) off.left++; if ((m & 2) && c === cols - 1) off.right++;
          [[1, -cols, r > 0], [2, 1, c < cols - 1], [4, cols, r < rows - 1], [8, -1, c > 0]].forEach(function (d) { if ((m & d[0]) && d[2] && !(cur[p + d[1]] & O[d[0]])) ends++; });
        }
        var offAll = off.top + off.bottom + off.left + off.right, worst = Object.keys(off).sort(function (a, b) { return off[b] - off[a]; })[0];
        var last = mh.slice(-10), uniq = {}; last.forEach(function (x) { uniq[x] = 1; });
        if (last.length >= 10 && Object.keys(uniq).length <= 2) tips.push(['swing', 'You keep turning the same tile. Look at its neighbours first — the right turn is the one where every end meets a matching end.']);
        if (offAll) tips.push(['edge' + offAll, offAll + ' line' + (offAll === 1 ? ' points' : 's point') + ' off the board (most on the ' + worst + ' edge). Lines can never leave the board — turn those tiles inwards.']);
        if (ends) tips.push(['ends' + Math.min(ends, 9), ends + ' loose end' + (ends === 1 ? '' : 's') + ' left. Look for a tile with only one way to fit (often next to an edge or an empty square) and lock that one first.']);
        tips.push(['corner', 'Corner tiles can only bend inwards, and edge tiles can\'t point outwards. Fix the border first, then work towards the middle.']);
        return { p: -(offAll * 2 + ends), tips: tips };
      },
      debugSolve: function () { pv = null; busy = false; cur = L.sol.slice(); api.redraw(); check(); },
      get won() { return won; }, get busy() { return busy; }
    };
  }

  /* ================= GAME: CONNECT ================= */
  function ConnectCtrl(L, saved, api, opt) {
    var n = L.n, cells = n * n, K = L.dots.length, j;
    var endColor = new Int16Array(cells); for (j = 0; j < cells; j++) endColor[j] = -1;
    L.dots.forEach(function (d, k) { endColor[d.a] = k; endColor[d.b] = k; });
    var wall = new Uint8Array(cells), open = cells;   // "Walls" twist: squares lines can't use
    (L.walls || []).forEach(function (c) { if (c >= 0 && c < cells && !wall[c]) { wall[c] = 1; open--; } });
    function valid(ps) {
      if (!Array.isArray(ps) || ps.length !== K) return false;
      var used = new Uint8Array(cells);
      for (var k = 0; k < K; k++) {
        var p = ps[k]; if (!Array.isArray(p)) return false;
        for (var i = 0; i < p.length; i++) {
          var c = p[i];
          if (typeof c !== 'number' || c < 0 || c >= cells || c !== Math.floor(c) || used[c] || wall[c]) return false;
          used[c] = 1;
          if (i === 0 && endColor[c] !== k) return false;
          if (i > 0 && !E.adjacent(p[i - 1], c, n)) return false;
          if (i > 0 && endColor[c] >= 0 && (endColor[c] !== k || i !== p.length - 1)) return false;
        }
      }
      return true;
    }
    var paths = L.dots.map(function () { return []; }), won = false;
    function complete(k) {
      var p = paths[k]; if (p.length < 2) return false;
      var d = L.dots[k], a = p[0], b = p[p.length - 1];
      return (a === d.a && b === d.b) || (a === d.b && b === d.a);
    }
    function owners() { var o = new Int16Array(cells); for (var i = 0; i < cells; i++) o[i] = -1; paths.forEach(function (p, k) { p.forEach(function (c) { o[c] = k; }); }); return o; }
    function filledCount() { var o = owners(), f = 0; for (var i = 0; i < cells; i++) if (o[i] >= 0) f++; return f; }
    function allDone() { for (var k = 0; k < K; k++) if (!complete(k)) return false; return filledCount() === open; }
    if (opt.done) {
      if (saved && valid(saved.paths)) paths = saved.paths.map(function (p) { return p.slice(); });
      if (!allDone()) paths = L.sol.map(function (s) { return s.slice(); });
      won = true;
    } else if (saved && valid(saved.paths)) paths = saved.paths.map(function (p) { return p.slice(); });
    var active = -1, snapB = null, lastCell = -1, box = { x: 0, y: 0, s: 100 }, pointer = null, warned = '', busy = false, ghost = null, ghostT = 0, GHOST_MS = 3400, flash = -1, flashT = 0;
    function pickColour() {
      var pk = -1, k;
      for (k = 0; k < K; k++) if (!complete(k)) { pk = k; break; }
      if (pk < 0) for (k = 0; k < K; k++) { if (paths[k].slice().sort().join() !== L.sol[k].slice().sort().join()) { pk = k; break; } }
      return pk;
    }
    function clone() { return paths.map(function (p) { return p.slice(); }); }
    function cellAt(x, y) {
      var cs = box.s / n, c = Math.floor((x - box.x) / cs), r = Math.floor((y - box.y) / cs);
      return (c < 0 || r < 0 || c >= n || r >= n) ? -1 : r * n + c;
    }
    function extend(next) {
      var p = paths[active], head = p[p.length - 1];
      if (!E.adjacent(head, next, n) || wall[next]) return false;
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
    function check() {
      var all = true; for (var k = 0; k < K; k++) if (!complete(k)) { all = false; break; }
      if (!all) { warned = ''; return; }
      if (filledCount() === open) { won = true; api.solved({ text: 'Every dot is connected.' }); }
      else { var sig = JSON.stringify(paths); if (warned !== sig) { warned = sig; api.toast('Nice! Now fill every dot to finish', '✨'); } }
    }
    return {
      layout: function (w, h) { var s = Math.floor(Math.min(w, h)) - 4; box = { x: Math.round((w - s) / 2), y: Math.round((h - s) / 2), s: Math.max(40, s) }; },
      draw: function (ctx) {
        var cs = box.s / n, x0 = box.x, y0 = box.y, o = owners(), i, k;
        function cx(c) { return x0 + (c % n) * cs + cs / 2; }
        function cy(c) { return y0 + ((c / n) | 0) * cs + cs / 2; }
        for (i = 0; i < cells; i++) {
          if (wall[i]) {   // a wall square
            var wx = x0 + (i % n) * cs, wy = y0 + ((i / n) | 0) * cs;
            ctx.fillStyle = C.tile_fixed; rr(ctx, wx + 2, wy + 2, cs - 4, cs - 4, cs * 0.18); ctx.fill();
            ctx.strokeStyle = alpha(C.fg, 0.08); ctx.lineWidth = Math.max(1, cs * 0.04);
            ctx.beginPath(); ctx.moveTo(wx + cs * 0.3, wy + cs * 0.3); ctx.lineTo(wx + cs * 0.7, wy + cs * 0.7); ctx.moveTo(wx + cs * 0.7, wy + cs * 0.3); ctx.lineTo(wx + cs * 0.3, wy + cs * 0.7); ctx.stroke();
            continue;
          }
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
        var gt = now() - ghostT;
        if (ghost !== null && gt < GHOST_MS) {   // hint: the route for one colour, as a moving dotted line
          var gp = L.sol[ghost], gc = PAL[L.dots[ghost].c], fade = Math.min(1, gt / 250, (GHOST_MS - gt) / 450);
          var upto = Math.min(gp.length, 1 + Math.floor(gt / 70));   // drawn from one dot to the other
          ctx.save(); ctx.globalAlpha = fade; ctx.setLineDash([cs * 0.12, cs * 0.14]); ctx.lineDashOffset = -gt / 30;
          glowStroke(ctx, gc, cs * 0.13 + cs * 0.3, function (g) { g.beginPath(); g.moveTo(cx(gp[0]), cy(gp[0])); for (var q = 1; q < upto; q++) g.lineTo(cx(gp[q]), cy(gp[q])); });
          ctx.strokeStyle = gc; ctx.lineWidth = cs * 0.13; ctx.stroke();
          ctx.setLineDash([]); ctx.lineWidth = cs * 0.06; ctx.strokeStyle = gc;
          [L.dots[ghost].a, L.dots[ghost].b].forEach(function (c) { ctx.beginPath(); ctx.arc(cx(c), cy(c), cs * (0.36 + 0.04 * Math.sin(gt / 120)), 0, 7); ctx.stroke(); });
          ctx.restore();
          return true;
        }
        if (ghost !== null) { ghost = null; api.redraw(); }
        var ft = now() - flashT;
        if (flash >= 0 && ft < 900 && paths[flash].length > 1) {   // Solve: the new line shines once
          var fp = paths[flash], fc = PAL[L.dots[flash].c];
          ctx.save(); ctx.globalAlpha = 1 - ft / 900;
          glowStroke(ctx, fc, cs * 0.5, function (g) { g.beginPath(); g.moveTo(cx(fp[0]), cy(fp[0])); for (var q = 1; q < fp.length; q++) g.lineTo(cx(fp[q]), cy(fp[q])); });
          ctx.strokeStyle = '#fff'; ctx.lineWidth = cs * 0.1; ctx.stroke(); ctx.restore();
          return true;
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
      // Hint: shows the route of one colour as a dotted line — you draw it yourself.
      hint: function () {
        if (won || busy) return false;
        var pk = pickColour(); if (pk < 0) return false;
        ghost = pk; ghostT = now(); api.redraw(); return true;
      },
      // Solve: joins one colour for good.
      solve: function () {
        if (won || busy) return false;
        var pk = pickColour(), k; if (pk < 0) return false;
        api.push(clone());
        var sol = L.sol[pk], set = {}; sol.forEach(function (c) { set[c] = 1; });
        paths[pk] = sol.slice();
        for (k = 0; k < K; k++) {
          if (k === pk) continue;
          var p = paths[k]; for (var i = 0; i < p.length; i++) if (set[p[i]]) { p.length = i; break; }
        }
        flash = pk; flashT = now(); api.sfx('pop');
        api.redraw(); check(); return true;
      },
      snapshot: clone,
      restore: function (s) { paths = s.map(function (p) { return p.slice(); }); },
      serialize: function () { return { paths: clone() }; },
      stats: function () { var d = 0; for (var k = 0; k < K; k++) if (complete(k)) d++; return ' · Pairs <b>' + d + '/' + K + '</b> · Filled <b>' + Math.round(filledCount() / open * 100) + '%</b>'; },
      coach: function () {
        var NAMES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'brown'];
        var nm = function (k) { return NAMES[L.dots[k].c] || 'that'; }, done = [], open2 = [], tips = [], filled = filledCount(), k;
        for (k = 0; k < K; k++) (complete(k) ? done : open2).push(k);
        var empty = open - filled;
        if (!open2.length && empty > 0) tips.push(['fill', 'Every colour is joined, but ' + empty + ' square' + (empty === 1 ? ' is' : 's are') + ' still empty. Each square must be used — stretch a nearby line through ' + (empty === 1 ? 'it' : 'them') + '.']);
        // a joined colour that takes a different way than the puzzle needs, while others are still open
        if (open2.length) for (k = 0; k < K; k++) {
          if (!complete(k)) continue;
          var a = paths[k].join(','), sl = L.sol[k], b = sl.join(','), b2 = sl.slice().reverse().join(',');
          if (a !== b && a !== b2) { tips.push(['route' + k, 'Stuck? The ' + nm(k) + ' line may be in the way: it\'s joined, but by a route the others can\'t get around. Try it along a different path.']); break; }
        }
        // the open colour with the fewest free ways out of its dots
        var best = -1, bestFree = 9;
        open2.forEach(function (k2) {
          if (paths[k2].length > 2) return;
          var d = L.dots[k2], free = 0;
          [d.a, d.b].forEach(function (cc) { [-n, 1, n, -1].forEach(function (st, si) { var q = cc + st; if ((si === 1 && cc % n === n - 1) || (si === 3 && cc % n === 0) || q < 0 || q >= cells) return; if (!wall[q] && endColor[q] < 0) free++; }); });
          if (free < bestFree) { bestFree = free; best = k2; }
        });
        if (best >= 0) tips.push(['start' + best, 'Try ' + nm(best) + ' next — its dots have the fewest ways out, so its route is the easiest to work out.']);
        if (done.length === 0) tips.push(['edges', 'Lines love the edges: start with a pair of dots that sit near a wall or a corner and hug the border.']);
        return { p: done.length * 10 + filled / Math.max(1, open), tips: tips };
      },
      debugSolve: function () { paths = L.sol.map(function (s) { return s.slice(); }); check(); api.redraw(); },
      autoSolve: function () {
        if (won) return;
        var ks = []; for (var k = 0; k < K; k++) ks.push(k);
        busy = true; active = -1;
        autoPlay(ks, function (k) {
          paths[k] = L.sol[k].slice(); var set = {}; L.sol[k].forEach(function (c) { set[c] = 1; });
          for (var o = 0; o < K; o++) { if (o === k) continue; var p = paths[o]; for (var i = 0; i < p.length; i++) if (set[p[i]]) { p.length = i; break; } }
          api.sfx('pop'); api.redraw(); return true;
        }, function () { busy = false; paths = L.sol.map(function (s) { return s.slice(); }); check(); api.redraw(); }, 2000);
      },
      get won() { return won; }, get busy() { return busy; }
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
    // 2× is sharp on every phone; 3× (iPhone, many Androids) means 2.25× more pixels to draw on every frame for no visible gain
    View.w = Math.max(1, r.width); View.h = Math.max(1, r.height); View.dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (View.dpr > 1 && View.w * View.h * View.dpr * View.dpr > 3200000) View.dpr -= 0.25;   // huge windows: keep it light
    cv.width = Math.round(View.w * View.dpr); cv.height = Math.round(View.h * View.dpr);
    if (Play.ctrl) Play.ctrl.layout(View.w, View.h);
    requestDraw();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('#board')); else window.addEventListener('resize', resize);

  /* ================= ROTATION GUARD =================
     On iPhone, turning the phone (portrait ↔ landscape) can leave the page scrolled or zoomed by a few pixels while
     it still draws in place, so taps land on the wrong button (Settings opened Loop, Back did nothing). After every
     rotation or resize we put the page back at 0,0 and force a fresh layout, a few times while iOS settles. */
  var Rotate = {
    t: [], last: '',
    fix: function () {
      try { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); } catch (e) {}
      var se = document.scrollingElement || document.documentElement;
      if (se.scrollTop || se.scrollLeft) { se.scrollTop = 0; se.scrollLeft = 0; }
      if (document.body.scrollTop || document.body.scrollLeft) { document.body.scrollTop = 0; document.body.scrollLeft = 0; }
    },
    reflow: function () {
      var a = $('#app'); a.style.transform = 'translateZ(0)'; void a.offsetHeight;
      requestAnimationFrame(function () { a.style.transform = ''; });
    },
    on: function () {
      var key = innerWidth + 'x' + innerHeight, self = this;
      self.fix();
      if (key === self.last) return; self.last = key;
      var f = document.activeElement; if (f && f.blur && f !== document.body && !/INPUT|TEXTAREA/.test(f.tagName)) f.blur();
      self.t.forEach(clearTimeout);
      self.t = [0, 80, 260, 600, 1200].map(function (ms) { return setTimeout(function () { self.fix(); self.reflow(); resize(); }, ms); });
    }
  };
  Rotate.last = innerWidth + 'x' + innerHeight;
  ['resize', 'orientationchange'].forEach(function (ev) { window.addEventListener(ev, function () { Rotate.on(); }); });
  var so = window.screen && window.screen.orientation; if (so && so.addEventListener) so.addEventListener('change', function () { Rotate.on(); });
  if (window.visualViewport) { visualViewport.addEventListener('resize', function () { Rotate.on(); }); visualViewport.addEventListener('scroll', function () { Rotate.fix(); }); }
  window.addEventListener('scroll', function () { Rotate.fix(); });

  /* ================= CONFETTI ================= */
  var FX = (function () {
    var c = $('#fx'), g = c.getContext('2d'), parts = [], raf = 0;
    var cols = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#007AFF', '#AF52DE', '#FF2D55'];
    function size() { var d = Math.min(window.devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
    function tick() {
      g.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
        g.save(); g.globalAlpha = Math.min(1, p.life / 30); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c;
        if (p.s) { g.beginPath(); g.arc(0, 0, p.w / 2, 0, 7); g.fill(); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        g.restore();
      });
      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) g.clearRect(0, 0, innerWidth, innerHeight);
    }
    return {
      burst: function () {
        if (lessMotion()) return;
        size();
        [[0.12, 1], [0.88, -1]].forEach(function (src) {
          for (var i = 0; i < 70; i++) {
            var a = -Math.PI / 2 + src[1] * (0.25 + Math.random() * 0.55), sp = 9 + Math.random() * 11;
            parts.push({ x: innerWidth * src[0], y: innerHeight * 0.78, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
              w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, s: Math.random() < 0.25, c: pick(cols), life: 90 + Math.random() * 60 });
          }
        });
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };
  })();

  /* ================= TOAST & COACH ================= */
  window.TTToast = function (m, i, ms) { toast(m, i, ms); };
  var toastT = 0;
  // Icons are SVG (Lucide). Older calls pass an emoji; it is turned into the matching icon here.
  var EMO = { '✨': 'sparkles', '⛳': 'flag', '💡': 'lightbulb', '💪': 'zap', '🪄': 'wand-sparkles', '🧠': 'brain', '🌿': 'leaf', '🌟': 'star',
    '⏭': 'skip-forward', '📷': 'camera', '⭐': 'star', '🏅': 'medal', '⏳': 'hourglass', '👀': 'eye', 'ℹ️': 'info', '🎁': 'gift', '🔒': 'lock',
    '🔓': 'lock-open', '🔈': 'volume-x', '🔥': 'flame', '🔗': 'link', '🖼': 'image', '💾': 'save', '✅': 'circle-check', '⚠️': 'triangle-alert',
    '🏁': 'flag', '📺': 'monitor-play', '🎉': 'party-popper', '☕': 'coffee', '🌙': 'moon', '🏆': 'trophy', '👋': 'hand', '⚡': 'zap', '🧩': 'puzzle', '🧭': 'compass', '🗺': 'map' };
  function ico(name, cls) { if (!window.TTIcon) return ''; return TTIcon(EMO[name] || name, cls); }
  function toast(msg, icon, ms) {
    var t = $('#toast'); $('#toast-tx').textContent = msg; $('#toast-ic').innerHTML = icon ? ico(icon) : '';
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 2400);
  }
  // The coach watches how the level is going (not the clock alone): it only speaks when progress has stopped for a
  // while, says something about this exact board (what's done, what's next, what keeps going wrong), at most 3 times
  // per level, never the same thing twice, and stays quiet right after a hint. Settings → Tips when stuck turns it off.
  var Coach = {
    st: null,
    reset: function () { this.st = { best: -1e9, bestT: 0, mv0: 0, said: {}, n: 0, lastT: -999 }; },
    say: function (msg, icon) { toast(msg, icon || '💡', 6500); },
    check: function (t) {
      if (!Play.ctrl || Play.won || Play.mode === 'view' || DEMO || !D().settings.tips || Play.skipping) return;
      if (!this.st) this.reset();
      var s = this.st, info = null;
      try { info = Play.ctrl.coach ? Play.ctrl.coach() : null; } catch (e) { info = null; }
      if (!info) return;
      if (info.p > s.best + 1e-9) { s.best = info.p; s.bestT = t; s.mv0 = Play.moves; }   // progress: the clock starts again
      if (s.n >= 3 || t < 45 || t - s.lastT < 100) return;
      if (Play.hintAt != null && t - Play.hintAt < 60) return;
      if (Play.ctrl.busy && Play.ctrl.busy()) return;
      var idle = t - s.bestT, mv = Play.moves - s.mv0;
      var stuck = (idle >= 55 && mv >= 6) || idle >= 100;
      if (!stuck && !info.broke) return;
      var list = (info.broke ? [info.broke] : []).concat(info.tips || []);
      if (mv >= 45 && idle >= 70) list.unshift(['pace', mv + ' moves since your last step forward. Slow down for a moment: find one piece you\'re completely sure about and start from there.']);
      if (s.n >= 2) { var hn = Bank.count('hints'); if (hn) list.push(['help', 'Want a nudge? Hint shows you the next moves on this board (' + hn + ' left) — it doesn\'t cost a star.']); }
      for (var i = 0; i < list.length; i++) {
        var k = list[i][0]; if (s.said[k]) continue;
        s.said[k] = 1; s.n++; s.lastT = t; this.say(list[i][1], k === 'help' ? '🧠' : k === 'pace' ? '🌿' : '💡');
        return;
      }
    }
  };

  /* ================= PLAY-TIME LIMITS ================= */
  var Limits = (function () {
    // standard: reminders at 90, 120, 150 min. "Frequent breaks": also at 30 and 60 min. Puzzles pause at 3 hours.
    var STD = [{ at: 90 * 60, wait: 10 }, { at: 120 * 60, wait: 20 }, { at: 150 * 60, wait: 30 }];
    var FREQ = [{ at: 30 * 60, wait: 10 }, { at: 60 * 60, wait: 10 }, { at: 90 * 60, wait: 15 }, { at: 120 * 60, wait: 20 }, { at: 150 * 60, wait: 30 }];
    var BREAK = 30 * 60, IDLE = 120 * 1000, KEY = 'tiletile:session';
    // daily limit (Settings, 1–5 hours, counted over the whole day). When it's reached the puzzles pause once;
    // after closing and opening the app you can play again, with a gentle warning on Home and in the game.
    function lockSec() { return (D().settings.limitH || 3) * 3600; }
    function list() { return D().settings.frequent ? FREQ : STD; }
    var ss = null; try { ss = DEMO ? null : window.sessionStorage; if (ss) { ss.setItem('tiletile:t', '1'); ss.removeItem('tiletile:t'); } } catch (e) { ss = null; }
    function fresh() { return { play: 0, shown: 0, locked: false, hiddenAt: 0, pending: -1, kid: 0, kidPending: false, day: dayKey(), start: Today.total() }; }
    var s = fresh();
    try {
      var x = ss && JSON.parse(ss.getItem(KEY) || 'null');
      if (x && typeof x === 'object') {
        s.play = Math.max(0, +x.play || 0); s.shown = Math.max(0, +x.shown || 0);
        if (!x.shown && x.stage > 0 && STD[x.stage - 1]) s.shown = STD[x.stage - 1].at;
        s.locked = !!x.locked; s.hiddenAt = +x.hiddenAt || 0; s.pending = (typeof x.pending === 'number') ? x.pending : -1;
        s.kid = Math.max(0, +x.kid || 0); s.kidPending = !!x.kidPending; s.day = typeof x.day === 'string' ? x.day : dayKey();
        s.start = typeof x.start === 'number' ? Math.max(0, x.start) : Today.total();
      }
    } catch (e) {}
    if ((s.hiddenAt && Date.now() - s.hiddenAt >= BREAK) || s.day !== dayKey()) s = fresh();   // a 30-minute break or a new day starts fresh
    s.hiddenAt = 0;
    var modal = false, lastInput = Date.now(), cdTimer = 0;
    function persist() { try { if (ss) ss.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    persist();
    function reminder(at) { var L0 = list().concat(STD, FREQ); for (var i = 0; i < L0.length; i++) if (L0[i].at === at) return L0[i]; return null; }
    function showBreak(r) {
      if (!r) return;
      s.pending = r.at; persist(); modal = true;
      $('#br-text').textContent = 'You\'ve been playing for ' + Math.round(r.at / 60) + ' minutes, ' + (D().name || 'friend') + '. Stand up, stretch, drink some water and rest your eyes.';
      var btn = $('#br-continue'), end = Date.now() + r.wait * 1000;
      btn.disabled = true; $('#modal-break').hidden = false; blurAll();
      clearInterval(cdTimer);
      var upd = function () {
        var left = Math.ceil((end - Date.now()) / 1000);
        if (left > 0) { btn.textContent = 'Continue in ' + left; btn.disabled = true; }
        else { btn.textContent = 'Continue'; btn.disabled = false; clearInterval(cdTimer); }
      };
      upd(); cdTimer = setInterval(upd, 250);
    }
    function closeBreak() { clearInterval(cdTimer); $('#modal-break').hidden = true; modal = false; s.pending = -1; persist(); }
    function showLock() {
      modal = true; var h = D().settings.limitH;
      $('#lk-text').textContent = 'You\'ve played for ' + fmtDur(Today.total()) + ' today — your daily limit is ' + h + ' hour' + (h === 1 ? '' : 's') + '. Puzzles are paused so you can rest. Your progress is saved.';
      $('#modal-lock').hidden = false; blurAll();
    }
    function showKid() {
      modal = true; s.kidPending = true; persist();
      $('#kid-text').textContent = 'Great playing, ' + (D().name || 'friend') + '! ' + D().settings.safeBreak + ' minutes of puzzles — rest your eyes, stretch, look far away for a moment.';
      $('#modal-kid').hidden = false; blurAll();
    }
    $('#br-continue').addEventListener('click', function () { if (!this.disabled) { closeBreak(); lastInput = Date.now(); } });
    $('#br-rest').addEventListener('click', function () { clearInterval(cdTimer); $('#modal-break').hidden = true; modal = false; Play.exit(); });
    $('#lk-ok').addEventListener('click', function () { $('#modal-lock').hidden = true; modal = false; Play.exit(); });
    $('#kid-go').addEventListener('click', function () {
      Gate.ask('Keep playing?', function () { s.kidPending = false; s.kid = 0; persist(); $('#modal-kid').hidden = true; modal = false; lastInput = Date.now(); });
    });
    $('#kid-home').addEventListener('click', function () { $('#modal-kid').hidden = true; modal = false; Play.exit(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { s.hiddenAt = Date.now(); persist(); }
      else {
        if ((s.hiddenAt && Date.now() - s.hiddenAt >= BREAK) || s.day !== dayKey()) {
          var kidWas = s.kidPending; s = fresh(); s.kidPending = kidWas; clearInterval(cdTimer); modal = false;
          $('#modal-lock').hidden = true; $('#modal-break').hidden = true; renderHome();
        }
        s.hiddenAt = 0; persist();
      }
    });
    window.addEventListener('pagehide', function () { s.hiddenAt = s.hiddenAt || Date.now(); persist(); });
    function active() { return screen === 'game' && !document.hidden && !modal && !sheetOpen && !Pause.ad && !DEMO && (Date.now() - lastInput) < IDLE && $('#modal-gate').hidden; }
    return {
      counting: function () { return active() && !Safe.on; },       // Safe Play time isn't counted in the normal limits
      kidCounting: function () { return active() && Safe.on; },
      tick: function () {
        if (s.day !== dayKey()) this.newDay();
        s.play++;
        if (!s.locked && s.start < lockSec() && Today.total() >= lockSec()) { s.locked = true; persist(); showLock(); return; }
        var L0 = list();
        for (var i = 0; i < L0.length; i++) if (L0[i].at > s.shown) { if (s.play >= L0[i].at) { s.shown = L0[i].at; showBreak(L0[i]); return; } break; }
        if (s.play % 5 === 0) persist();
      },
      kidTick: function () {
        s.kid++;
        if (s.kid >= D().settings.safeBreak * 60) { s.kid = 0; showKid(); return; }
        if (s.kid % 5 === 0) persist();
      },
      onOpen: function () {
        if (s.locked && !Safe.on) { showLock(); return false; }
        if (Safe.on && s.kidPending) { showKid(); return true; }
        if (!Safe.on && s.pending >= 0) showBreak(reminder(s.pending));
        return true;
      },
      // midnight while the app is open: play time starts again (and a pause from yesterday is lifted)
      newDay: function () {
        var kidWas = s.kidPending; s = fresh(); s.kidPending = kidWas; persist();
        if (!$('#modal-lock').hidden) { $('#modal-lock').hidden = true; modal = false; }
        renderHome();
      },
      checkDay: function () { if (s.day !== dayKey()) this.newDay(); },
      // over today's limit (after the pause): play is allowed, with a warning
      over: function () { return !Safe.on && Today.total() >= lockSec(); },
      // the limit was changed in Settings
      recheck: function () {
        if (s.locked && Today.total() < lockSec()) { s.locked = false; if (!$('#modal-lock').hidden) { $('#modal-lock').hidden = true; modal = false; } }
        persist();
      },
      limitSec: lockSec,
      input: function () { lastInput = Date.now(); },
      get modal() { return modal; },
      get locked() { return s.locked && !Safe.on; },
      get played() { return s.play; },
      debugSet: function (sec) { s.play = sec; s.shown = 0; list().forEach(function (r) { if (sec >= r.at) s.shown = r.at; }); s.locked = false; var tr = Today.row(); tr[0] = sec; tr[1] = tr[2] = tr[3] = 0; s.start = 0; persist(); },
      debugToday: function (sec, mode) { var r = Today.row(); r[0] = sec; r[1] = r[2] = r[3] = 0; s.start = mode === 'reopen' ? sec : mode ? s.start : 0; s.locked = false; persist(); Store.save(); },
      debugKid: function (sec) { s.kid = sec; persist(); },
      debugBreakAgo: function (ms) { s.hiddenAt = Date.now() - ms; persist(); },
      debugDay: function (d) { s.day = d; persist(); }
    };
  })();

  /* ================= RECORDS ================= */
  function isDone(g, l) { return l < g.max; }
  // stars of a finished level (0–3). Levels finished before stars existed count as 3.
  function starOf(g, l) { var c = g.st.charAt(l - 1); if (c === 'k') return 0; if (c >= '0' && c <= '3') return +c; return l < g.max ? 3 : -1; }
  function setStar(g, l, v) {
    if (l > 200000) return;
    var s = g.st; if (s.length < l - 1) s += new Array(l - s.length).join('-');
    g.st = s.slice(0, l - 1) + String(v) + s.slice(l);
  }
  function wasSkipped(g, l) { return g.st.charAt(l - 1) === 'k'; }
  // why a finished level has fewer than ★★★ (shown under the level, like "Skipped")
  function starWhy(id, g, l, stars) {
    if (stars >= 3 || stars < 0) return '';
    var rec = recordOf(g, l), bits = [];
    if (rec && rec.s === stars) {
      if (id === 'roll' && rec.o && rec.c < rec.o) bits.push('the ball got ' + rec.c + ' of ' + rec.o + ' stars');
      if (rec.v) bits.push('Solve used' + (rec.v > 1 ? ' ' + rec.v + ' times' : ''));
      else if (rec.v == null && rec.h) bits.push(rec.h + ' hint' + (rec.h === 1 ? '' : 's') + ' used (before hints became free)');
    }
    var txt = bits.length ? bits.join(' · ') : (id === 'roll' ? 'stars were missed or Solve was used' : 'Solve was used');
    return ico('info') + ' Why ' + starStr(stars) + ': ' + txt + '. Replay for ★★★';
  }
  // today's play time, the games, and a few kind tips (from the warning on Home or next to the level)
  var TimeInfo = {
    TIPS: ['Look at something far away for 20 seconds.', 'Stand up, stretch your back and shoulders.', 'Drink a glass of water.', 'Close your eyes and take five slow breaths.', 'Take a short walk — the puzzles will wait.', 'Blink often and relax your eyes.'],
    show: function () {
      var tt = Today.total(), top = Today.top(), h = D().settings.limitH, r = Today.row(), html = '';
      $('#tm-title').textContent = Limits.over() ? 'Time for a rest' : 'Your play today';
      $('#tm-text').textContent = 'You\'ve played ' + fmtDur(tt) + ' today' + (Limits.over() ? ', over your ' + h + '-hour limit' : '') + '.' + (top ? ' Most played: ' + GAMES[top].name + '.' : '');
      ORDER.forEach(function (g, i) { if (r[i] || r[4 + i]) html += '<div class="tm-g"><i style="background:' + GAMES[g].color + '"></i><b>' + GAMES[g].name + '</b><span>' + fmtDur(r[i]) + (r[4 + i] ? ' · ' + r[4 + i] + ' solved' : '') + '</span></div>'; });
      $('#tm-games').innerHTML = html;
      var tips = this.TIPS.slice(), pickT = []; while (pickT.length < 3) pickT.push(tips.splice(Math.floor(Math.random() * tips.length), 1)[0]);
      $('#tm-tips').innerHTML = pickT.map(function (t) { return '<li>' + ico('check') + t + '</li>'; }).join('');
      $('#modal-time').hidden = false; blurAll();
    },
    close: function () { $('#modal-time').hidden = true; }
  };
  // Hints and peeks are free: only Solve (it does part of the puzzle for you) costs a star — once ★★, more ★
  function starsFor(id, info, solves) {
    var cap = Math.max(1, 3 - (solves || 0));
    if (id === 'roll' && info.of) return Math.min(cap, Math.round(3 * (info.stars || 0) / info.of));   // Roll: stars you rolled over
    return cap;
  }
  function starStr(n) { n = Math.max(0, n); return '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n)); }
  function roman(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n); }

  /* ================= BADGES =================
     A badge for every 25 levels in each game. It needs (1) almost all the stars in those 25 levels (92%),
     and (2) from the 50-level badge on, the other games played too: to get a game's badge at level N,
     every other game needs N − 25 levels. So players move through all four games together. */
  var Badges = {
    NAMES: {
      slide: ['Fox', 'Owl', 'Panda', 'Lynx', 'Otter', 'Falcon', 'Koala', 'Tiger', 'Heron', 'Wolf', 'Lion', 'Orca'],
      connect: ['Comet', 'Nova', 'Orion', 'Lyra', 'Vega', 'Aurora', 'Nebula', 'Sirius', 'Polaris', 'Andromeda', 'Pulsar', 'Quasar'],
      roll: ['Pebble', 'Jade', 'Amber', 'Opal', 'Onyx', 'Ruby', 'Topaz', 'Garnet', 'Quartz', 'Sapphire', 'Emerald', 'Diamond'],
      loop: ['Ripple', 'Breeze', 'Tide', 'Halo', 'Echo', 'Orbit', 'Spiral', 'Vortex', 'Zephyr', 'Cyclone', 'Eclipse', 'Infinity']
    },
    B: function () { return CFG.badgeEvery; },
    cleared: function (id) { return Store.g(id).max - 1; },
    blockStars: function (id, k) { var g = Store.g(id), s = 0, B = this.B(); for (var l = (k - 1) * B + 1; l <= k * B; l++) s += Math.max(0, starOf(g, l)); return s; },
    need: function () { return Math.ceil(this.B() * 3 * CFG.badgeStars); },
    otherNeed: function (k) { return k >= 2 ? (k - 1) * this.B() : 0; },
    lagging: function (id, k) {
      var need = this.otherNeed(k), out = [];
      ORDER.forEach(function (o) { if (o === id) return; var have = Badges.cleared(o) + Store.g(o).credit; if (have < need) out.push([o, need - have]); });
      return out;
    },
    // badges never run out: one for every 25 levels, as far as the levels go
    map: function () { var m = {}; D().badges.forEach(function (b) { m[b.g + b.k] = 1; }); return m; },
    has: function (id, k) { return D().badges.some(function (b) { return b.g === id && b.k === k; }); },
    // the first block of 25 in a game that has no badge yet (fast, even with thousands of badges)
    firstOpen: function (id, m) { var k = 1; while (m[id + k]) k++; return k; },
    tier: function (b) { return b.sp >= 100 && !b.h ? 'diamond' : b.sp >= 100 ? 'gold' : 'silver'; },
    name: function (b) {
      var adj = b.t < 30 ? 'Swift' : b.t < 60 ? 'Steady' : b.t < 120 ? 'Patient' : 'Wise', L = this.NAMES[b.g];
      return adj + ' ' + L[(b.k - 1) % L.length] + (b.k > L.length ? ' ' + roman(Math.ceil(b.k / L.length)) : '');
    },
    check: function () {
      var fresh = [], m = this.map();
      ORDER.forEach(function (id) {
        var g = Store.g(id), top = Math.floor(Badges.cleared(id) / Badges.B());
        // blocks wait for the other games in order, so the first waiting block ends the walk;
        // at most 2,000 new badges per game per check keeps every solve instant, however deep the levels go
        for (var k = Badges.firstOpen(id, m), got = 0; k <= top && got < 2000; k++) {
          if (m[id + k]) continue;
          if (Badges.lagging(id, k).length) break;
          if (Badges.blockStars(id, k) < Badges.need()) continue;
          m[id + k] = 1; got++;
          var bt = g.bt[k - 1] || [0, 0];
          var b = { g: id, k: k, at: Date.now(), sp: Math.round(Badges.blockStars(id, k) / (Badges.B() * 3) * 100), t: Math.round(bt[0] / Badges.B()), h: bt[1] };
          D().badges.push(b); fresh.push(b);
        }
      });
      if (fresh.length) Store.save();
      return fresh;
    },
    // the most useful next step, shown on the home screen
    pending: function () {
      var out = null, m = this.map();
      ORDER.some(function (id) {
        var top = Math.floor(Badges.cleared(id) / Badges.B());
        for (var k = Badges.firstOpen(id, m), n = 0; k <= top && n < 5000; k++, n++) {
          if (m[id + k]) continue;
          var miss = Badges.need() - Badges.blockStars(id, k);
          if (miss > 0) { out = { id: id, k: k, kind: 'stars', miss: miss }; return true; }
          var lag = Badges.lagging(id, k); if (lag.length) { out = { id: id, k: k, kind: 'balance', lag: lag }; return true; }
        }
        return false;
      });
      return out;
    },
    say: function (p) {
      var G = GAMES[p.id].name, B = this.B(), a = (p.k - 1) * B + 1, b = p.k * B;
      if (p.kind === 'stars') return 'Get ' + p.miss + ' more ★ in ' + G + ' levels ' + a + '–' + b + ' to earn your badge. Replay the levels with fewer stars.';
      return 'Your ' + G + ' level-' + b + ' badge is waiting! Play ' + p.lag.map(function (x) { return GAMES[x[0]].name + ' (' + x[1] + ' more level' + (x[1] === 1 ? '' : 's') + ')'; }).join(', ') + ' to unlock it.';
    },
    sorted: function () {
      var tr = { diamond: 3, gold: 2, silver: 1 };
      return D().badges.slice().sort(function (a, b) { return (tr[Badges.tier(b)] - tr[Badges.tier(a)]) || (b.k - a.k) || (b.sp - a.sp) || (a.at - b.at); });
    },
    // the first level in a badge block that still misses stars (for "replay" buttons)
    firstMissing: function (id, k) { var g = Store.g(id), B = this.B(); for (var l = (k - 1) * B + 1; l <= k * B; l++) if (starOf(g, l) < 3) return l; return 0; }
  };
  function recordOf(g, l) { for (var i = g.done.length - 1; i >= 0; i--) if (g.done[i].l === l) return g.done[i]; return null; }
  function better(a, b) {
    if ((a.s || 0) !== (b.s || 0)) return (a.s || 0) > (b.s || 0);
    if ((a.h || 0) !== (b.h || 0)) return (a.h || 0) < (b.h || 0);
    if (a.m !== b.m) return a.m < b.m;
    return a.t < b.t;
  }
  function today(off) { var d = new Date(Date.now() + (off || 0) * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ================= PLAY (game screen) ================= */
  var screen = 'home', sheetOpen = null;
  var Play = {
    id: null, L: null, ctrl: null, level: 1, mode: 'play', moves: 0, time: 0, hints: 0, solves: 0, won: false, stack: [], token: null, saveT: 0, winT: 0, skipArm: 0, skipping: false, skipT: 0,
    open: function (id, level, mode) {
      if (!D().name) { Name.ask(function () { Play.open(id, level, mode); }); return; }
      if (Limits.locked) { Limits.onOpen(); return; }
      if (this.skipping) return;
      var g = Store.g(id);
      level = E.clampLevel(level || g.level);
      if (level > g.max) level = g.max;
      if (!mode) mode = isDone(g, level) ? 'view' : 'play';
      if (mode === 'view' && !isDone(g, level)) mode = 'play';
      var L;
      try { L = E.level(id, level); } catch (e) { toast('Could not open that level'); return; }
      clearTimeout(this.winT); closeSheet(true); blurAll();
      this.persistNow();
      this.id = id; this.level = level; this.mode = mode; this.L = L; this.won = false; this.stack = []; this.skipArm = 0; this.skipping = false;
      if (mode === 'play') g.level = level;
      var sv = g.save, saved = null;
      if (sv && sv.level === level && (sv.mode || 'play') === mode && mode !== 'view') saved = sv;
      this.moves = saved ? (saved.moves | 0) : 0; this.time = saved ? (saved.time | 0) : 0; this.hints = saved ? (saved.hints | 0) : 0; this.solves = saved ? (saved.solves | 0) : 0;
      var token = {}; this.token = token;
      var api = makeApi(token, id), rec = recordOf(g, level), opt = { done: mode === 'view' };
      var data = mode === 'view' ? (rec && rec.st) : (saved && saved.data);
      try { this.ctrl = CTRL[id](L, data, api, opt); }
      catch (e) { if (saved) g.save = null; this.moves = this.time = this.hints = this.solves = 0; this.ctrl = CTRL[id](L, null, api, opt); }
      this.won = mode === 'view';
      Store.save(); Coach.reset(); this.hintAt = null;
      $('#g-name').textContent = GAMES[id].name + (mode === 'replay' ? ' · Replay' : '');
      // big level numbers: "Level" moves up next to the game name so the number stays centred and readable
      var bigLv = level >= 10000;
      $('#g-level').textContent = (bigLv ? '' : 'Level ') + level.toLocaleString('en-US');
      if (bigLv) $('#g-name').textContent += ' · Level';
      $('#btn-levels').classList.toggle('long', level >= 1000 && level < 100000); $('#btn-levels').classList.toggle('xlong', level >= 100000);
      World.apply(id, level, L);
      buildTools();
      if (screen !== 'game') { showScreen('game'); try { history.pushState({ g: 1 }, ''); } catch (e) {} }
      resize(); this.stats();
      if (Ads) Ads.screen('game');
      Limits.onOpen();
      Safe.onGame();
    },
    exit: function () {
      if (screen !== 'game' || this.skipping) return;
      this.persistNow(); this.ctrl = null; this.token = null; clearTimeout(this.winT);
      World.apply(null); closeSheet(true); showScreen('home'); renderHome();
      if (Ads) Ads.screen(Safe.on ? 'safe' : 'home');
      if (history.state && history.state.g) { try { history.back(); } catch (e) {} }
    },
    persist: function () { var self = this; clearTimeout(this.saveT); this.saveT = setTimeout(function () { self.persistNow(); }, 400); },
    persistNow: function () {
      clearTimeout(this.saveT);
      if (!this.ctrl || this.won || this.skipping || this.mode === 'view' || !this.id) return;
      var g = Store.g(this.id);
      try { g.save = { level: this.level, mode: this.mode, moves: this.moves, time: this.time, hints: this.hints, solves: this.solves, data: this.ctrl.serialize() }; } catch (e) { g.save = null; }
      Store.save();
    },
    stats: function () {
      if (!this.ctrl) return;
      var el = $('#g-stats'), g = Store.g(this.id);
      if (this.skipping) el.innerHTML = '<span class="done-tag">' + ico('skip-forward') + ' Skipping — here\'s how it\'s solved…</span>';
      else if (this.mode === 'view') {
        var rec = recordOf(g, this.level), sk = wasSkipped(g, this.level), stars = starOf(g, this.level);
        el.innerHTML = sk ? '<span class="skip-tag">' + ico('skip-forward') + ' Skipped</span> · Replay it to earn ★★★'
          : '<span class="done-tag">' + ico('circle-check') + ' Completed</span> · <b class="stars">' + starStr(stars) + '</b>' + (rec ? ' · Best <b>' + rec.m + '</b> move' + (rec.m === 1 ? '' : 's') + ' · <b>' + fmtTime(rec.t) + '</b>' : '');
        var why = sk ? '' : starWhy(this.id, g, this.level, stars);
        if (why) el.innerHTML += '<span class="why">' + why + '</span>';
      } else el.innerHTML = 'Moves <b>' + this.moves + '</b> · <b>' + fmtTime(this.time) + '</b>' + this.ctrl.stats();
      $('#g-warn').hidden = !Limits.over() || DEMO;
      this.tools();
    },
    tools: function () {
      var busy = this.skipping || (this.ctrl && this.ctrl.busy);
      var u = $('#tools [data-act="undo"]'); if (u) u.disabled = !this.stack.length || this.won || busy;
      setBadge('hint', 'hints', 'Hint');
      setBadge('peek', 'peeks', 'Peek');
      setBadge('solve', 'solves', 'Solve');
      $('#tools').classList.toggle('previewing', !!(this.ctrl && this.ctrl.busy && !this.skipping));
      var sk = $('#tools [data-act="skip"]');
      if (sk) { var n = Store.g(this.id).skips; if (sk.querySelector('.badge').textContent !== String(n)) sk.querySelector('.badge').textContent = n; sk.querySelector('.badge').classList.toggle('zero', !n); sk.disabled = this.won || this.skipping; }
      Array.prototype.forEach.call(document.querySelectorAll('#tools .tool'), function (b) { if (Play.skipping) b.disabled = true; });
      document.documentElement.classList.toggle('skipping', !!this.skipping);
    },
    undo: function () {
      if (!this.ctrl || this.won || !this.stack.length || this.ctrl.busy || this.skipping) return;
      this.ctrl.restore(this.stack.pop()); Sfx.play('tap'); this.persist(); this.stats(); requestDraw();
    },
    useBank: function (kind, fn) {
      if (!this.ctrl || this.won || this.ctrl.busy || this.skipping) return;
      if (Safe.block()) return;
      if (!Bank.use(kind)) { Offer.show(kind); return; }
      if (fn()) { this.hints++; this.hintAt = this.time; if (kind === 'solves') this.solves++; D().stats.hints++; Sfx.play('hint'); this.persist(); this.stats(); requestDraw(); Store.save(); }
      else Bank.refund(kind);
      this.tools();
    },
    hint: function () { var c = this.ctrl; this.useBank('hints', function () { return c.hint(); }); },
    peek: function () { var c = this.ctrl; this.useBank('peeks', function () { return c.peek(); }); },
    solve: function () { var c = this.ctrl; this.useBank('solves', function () { return c.solve(); }); },
    // Skip: the level counts as cleared straight away (safe if the app closes), then the game shows how it's solved.
    skip: function () {
      if (!this.ctrl || this.won || this.mode !== 'play' || this.skipping || this.ctrl.busy) return;
      if (Safe.block()) return;
      var g = Store.g(this.id);
      if (g.skips <= 0) { Offer.show('skips'); return; }
      if (Date.now() - this.skipArm > 3500) { this.skipArm = Date.now(); toast('Tap Skip again to skip level ' + this.level + ' — you\'ll see how it\'s solved', '⏭', 3200); return; }
      this.skipArm = 0;
      var lv = this.level, self = this, ctrl = this.ctrl;
      g.skips--; g.used++; setStar(g, lv, 'k');
      if (lv >= g.max) g.max = Math.min(E.MAX_LEVEL, lv + 1);
      g.level = Math.min(g.max, lv + 1); g.save = null;
      Store.save();
      this.skipping = true; this.stats();
      ctrl.autoSolve();
      clearTimeout(this.skipT);
      this.skipT = setTimeout(function () { if (self.skipping && self.ctrl === ctrl && !self.won) ctrl.debugSolve(); }, 9000);   // safety net
    },
    restart: function () {
      if (!this.id || this.skipping) return;
      if (this.mode === 'view') { this.open(this.id, this.level, 'replay'); return; }
      var g = Store.g(this.id); if (g.save && g.save.level === this.level) g.save = null; Store.save();
      var lv = this.level, mode = this.mode;
      this.open(this.id, lv, mode === 'play' ? null : mode);
      var gn = Store.g(this.id).solvedN;
      toast(pick(['Fresh start! Same puzzle, new idea — try a different first move.', 'New try, ' + D().name + '! ' + (gn ? 'You\'ve beaten ' + gn + ' of these already.' : 'You\'ll get it.'), 'Reset done. This one is just like the last levels — try it from another side.']), '✨', 3800);
    },
    solved: function (token, info) {
      if (token !== this.token || this.won) return;
      this.won = true; clearTimeout(this.saveT); clearTimeout(this.skipT);
      var g = Store.g(this.id), self = this, mode = this.mode, lv = this.level, st = D().stats, B = CFG.badgeEvery;
      var out = { info: info, newBest: false, oldBest: null, earned: false, first: false, skipped: this.skipping, badges: [], stars: 0, oldStars: -1 };
      if (this.skipping) {
        this.skipping = false; document.documentElement.classList.remove('skipping');
        out.badges = Badges.check();
      } else {   // (in the website demo this only lives in memory)
        var stars = starsFor(this.id, info, this.solves), had = lv < g.max ? starOf(g, lv) : -1;
        out.stars = stars; out.oldStars = had;
        var rec = { l: lv, m: this.moves, t: this.time, h: this.hints, v: this.solves, s: stars, st: null };
        if (this.id === 'roll' && info.of) { rec.c = info.stars || 0; rec.o = info.of; }   // to explain missing stars later
        Today.solved(this.id);
        try { rec.st = this.ctrl.serialize(); } catch (e) {}
        var old = recordOf(g, lv);
        if (!old) g.done.push(rec);
        else {
          g.done.splice(g.done.indexOf(old), 1);
          if (better(rec, old)) { g.done.push(rec); out.newBest = true; } else { g.done.push(old); out.oldBest = old; }
        }
        if (g.done.length > CFG.keepRecords) g.done = g.done.slice(-CFG.keepRecords);
        if (stars > had) { setStar(g, lv, stars); if (had >= 0) out.moreStars = true; }
        var first = lv >= g.max;
        if (first) {
          out.first = true; g.solvedN++;
          g.max = Math.min(E.MAX_LEVEL, lv + 1);
          if (g.solvedN % CFG.skipEvery === 0) { g.skips++; g.earned++; out.earned = true; }
          var bk = Math.ceil(lv / B) - 1; while (g.bt.length <= bk && g.bt.length < 40000) g.bt.push([0, 0]);
          if (g.bt[bk]) { g.bt[bk][0] += this.time; g.bt[bk][1] += this.solves; }   // (hints are free: only Solve counts against Diamond)
          st.stars += stars; st.time += this.time;
          var t = today();
          if (st.last !== t) { st.streak = st.last === today(-1) ? st.streak + 1 : 1; st.days++; st.last = t; st.best = Math.max(st.best, st.streak); }
        } else if (stars > had && had >= 0) st.stars += stars - had;
        if (mode === 'play') g.level = Math.min(g.max, lv + 1);
        if (g.save && g.save.level === lv) g.save = null;
        out.badges = Badges.check();
      }
      Store.save(); Backup.later();
      Sfx.play('win'); buzz([12, 50, 12]);
      this.stats(); requestDraw();
      this.winT = setTimeout(function () { if (self.token === token && self.won) { showWin(out); FX.burst(); } }, info.delay || (this.id === 'slide' ? 950 : 600));
      if (DEMO) try { parent.postMessage({ tiletile: 'solved', game: this.id, level: lv }, '*'); } catch (e) {}
    }
  };
  function makeApi(token, id) {
    return {
      accent: GAMES[id].color,
      dpr: function () { return View.dpr; },
      setting: function (k) { return D().settings[k]; },
      before: function () { if (Play.token !== token) return; Play.stack.push(Play.ctrl.snapshot()); if (Play.stack.length > 300) Play.stack.shift(); },
      push: function (snap) { if (Play.token !== token) return; Play.stack.push(snap); if (Play.stack.length > 300) Play.stack.shift(); },
      after: function (count, sound, auto) { if (Play.token !== token) return; if (!auto) Play.moves += count || 1; if (sound) Sfx.play(sound); if (!auto) buzz(6); Play.persist(); Play.stats(); requestDraw(); },
      solved: function (info) { Play.solved(token, info || {}); },
      redraw: function () { if (Play.token === token) { requestDraw(); Play.stats(); } },
      sfx: function (n) { Sfx.play(n); },
      toast: toast
    };
  }
  function setBadge(act, kind, label) {
    var b = $('#tools [data-act="' + act + '"]'); if (!b) return;
    var n = Bank.count(kind), badge = b.querySelector('.badge'), lbl = b.querySelector('.lbl'), w = Bank.wait(kind);
    if (badge.textContent !== '' && +badge.textContent < n) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
    // (only touch the page when something changed: this runs every second while playing)
    if (badge.textContent !== String(n)) badge.textContent = n;
    badge.classList.toggle('zero', !n);
    var lt = n ? label : (w ? fmtWait(w) : label); if (lbl.textContent !== lt) lbl.textContent = lt;
    b.disabled = Play.won || Play.skipping;
  }
  function tool(act, icon, label, badge) {
    return '<button class="tool" data-act="' + act + '" aria-label="' + label + '">' + icon + (badge ? '<span class="badge"></span>' : '') + '<span class="lbl">' + label + '</span></button>';
  }
  function buildTools() {
    var id = Play.id, html = '', g = Store.g(id);
    if (Play.mode === 'view') {
      html = '<button class="tool wide" data-act="replay">' + ICONS.replay + '<span class="lbl">Replay</span></button>';
      if (!Safe.on && !DEMO) html += '<button class="tool wide" data-act="share">' + ICONS.share + '<span class="lbl">Share</span></button>';
      if (Ads && starOf(g, Play.level) < 3 && !Safe.on) html += '<button class="tool wide" data-act="fill">' + ICONS.star + '<span class="lbl">Get ★★★</span></button>';
      if (Play.level < g.max) html += '<button class="tool wide" data-act="next">' + ICONS.next + '<span class="lbl">Next level</span></button>';
    } else {
      html = tool('undo', ICONS.undo, 'Undo') + tool('hint', ICONS.hint, 'Hint', true) + tool('solve', ICONS.wand, 'Solve', true);
      if (id === 'slide') html += tool('peek', ICONS.eye, 'Peek', true);
      if (Play.mode === 'play' && !DEMO) html += tool('skip', ICONS.skip, 'Skip', true);
      if (id === 'slide' && !DEMO) html += tool('more', ICONS.more, 'More');
    }
    $('#tools').innerHTML = html;
  }
  $('#tools').addEventListener('click', function (e) {
    var b = e.target.closest('.tool'); if (!b || b.disabled) return;
    b.blur(); Limits.input(); Sfx.unlock();
    b.classList.remove('tapped'); void b.offsetWidth; b.classList.add('tapped');
    var a = b.getAttribute('data-act');
    if (Play.skipping) return;
    if (a === 'undo') Play.undo();
    else if (a === 'hint') Play.hint();
    else if (a === 'peek') Play.peek();
    else if (a === 'solve') Play.solve();
    else if (a === 'skip') Play.skip();
    else if (a === 'replay') Play.open(Play.id, Play.level, 'replay');
    else if (a === 'share') shareLevel();
    else if (a === 'next') Play.open(Play.id, Play.level + 1);
    else if (a === 'fill') Offer.show('stars', { id: Play.id, level: Play.level });
    else if (a === 'more') { if (Safe.block()) return; $('#more-numbers').checked = D().settings.numbers; openSheet('sheet-more'); }
  });
  $('#more-numbers').addEventListener('change', function () { D().settings.numbers = this.checked; Store.save(); requestDraw(); });
  $('#more-photo').addEventListener('click', function () { closeSheet(true); $('#photo-input').click(); });
  $('#photo-input').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = '';
    if (!f || !Play.ctrl || !Play.ctrl.setPhoto || Play.won) return;
    var url = URL.createObjectURL(f), img = new Image(), c0 = Play.ctrl;
    img.onload = function () {
      var size = 1024, c = document.createElement('canvas'); c.width = c.height = size;
      var s = Math.min(img.naturalWidth, img.naturalHeight);
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      if (Play.ctrl === c0) { c0.setPhoto(c); toast('Your photo is the puzzle now (not saved)', '📷'); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('That photo could not be opened'); };
    img.src = url;
  });

  /* ================= OFFERS (ads build: watch a video for an instant hint / skip) ================= */
  var Ads = (CFG.ads && CFG.ads.enabled && window.TTAds && !DEMO) ? window.TTAds : null;
  var BANKNAME = { hints: 'hint', peeks: 'peek', solves: 'solve' };
  var Offer = {
    kind: null, ctx: null,
    show: function (kind, ctx) {
      if (Safe.block()) return;
      var g = Play.id && Store.g(Play.id), msg, w;
      if (kind === 'skips') msg = 'You earn a skip every ' + CFG.skipEvery + ' levels you solve' + (g ? ' — ' + (CFG.skipEvery - g.solvedN % CFG.skipEvery) + ' to go.' : '.');
      else if (kind === 'stars') msg = 'Replay level ' + ctx.level + ' without Solve to earn ★★★.';
      else if (kind === 'credit') msg = 'Play ' + GAMES[ctx.id].name + ' levels to move your badge closer.';
      else { w = Bank.wait(kind); msg = w ? 'Next free ' + BANKNAME[kind] + ' in ' + fmtWait(w) + '.' : 'Use up all ' + CFG[kind].max + ' and they refill: the first after ' + CFG[kind].firstMinutes + ' min, then one every ' + CFG[kind].nextMinutes + ' min.'; }
      if (!Ads || !Ads.canReward()) { toast(msg, kind === 'skips' ? '⏭' : kind === 'stars' ? '⭐' : kind === 'credit' ? '🏅' : kind === 'solves' ? '🪄' : '⏳', 3400); return; }
      this.kind = kind; this.ctx = ctx || null;
      var T = { solves: ['🪄', 'Out of Solve', ' Or watch a short video to get one now — no waiting.'], skips: ['⏭', 'No skips left', ' Or watch a short video to get one now.'], peeks: ['👀', 'Out of peeks', ' Or watch a short video to get one now.'], hints: ['💡', 'Out of hints', ' Or watch a short video to get one now.'],
        stars: ['⭐', 'Get ★★★ for level ' + (ctx && ctx.level), ' Or watch a short video to fill this level\'s stars.'],
        credit: ['🏅', 'Help your badge along', ' Or watch a short video: each one counts as a ' + (ctx ? GAMES[ctx.id].name : '') + ' level toward your badge (longer videos can count 2).'] }[kind];
      $('#offer-ic').innerHTML = ico(T[0]); $('#offer-title').textContent = T[1]; $('#offer-text').textContent = msg + T[2];
      openSheet('sheet-offer');
    }
  };
  $('#offer-watch').addEventListener('click', function () {
    var kind = Offer.kind, ctx = Offer.ctx; closeSheet(true);
    if (!Ads) return;
    Ads.rewarded(kind).then(function (amt) {
      if (amt === 'half') { toast('Halfway there — one more short ad counts a ' + GAMES[ctx.id].name + ' level.', '🏅', 3400); return; }
      amt = +amt || 0;
      if (amt === 'none') return;   // no ad was available (already told)
      if (!amt) { toast('The video wasn\'t finished, so nothing was added.', 'ℹ️', 3000); return; }
      var msg = '';
      if (kind === 'skips') { var g = Store.g(Play.id); g.skips++; g.adSkips++; g.earned++; msg = '+1 skip'; }
      else if (kind === 'stars') { var g2 = Store.g(ctx.id), had = starOf(g2, ctx.level); if (had < 3) { setStar(g2, ctx.level, 3); D().stats.stars += 3 - Math.max(0, had); } msg = '★★★ for level ' + ctx.level; }
      else if (kind === 'credit') { Store.g(ctx.id).credit += Math.min(2, amt); msg = '+' + Math.min(2, amt) + ' ' + GAMES[ctx.id].name + ' level credit'; }
      else { Bank.add(kind); msg = '+1 ' + BANKNAME[kind]; }
      Store.save();
      var fresh = Badges.check();
      if (fresh.length) { toast('New badge: ' + Badges.name(fresh[0]) + '!', '🏅', 3500); FX.burst(); } else toast(msg, '🎁');
      if (screen === 'game' && Play.ctrl) { if (Play.mode === 'view') buildTools(); Play.stats(); }
      if (sheetOpen === 'sheet-badges') renderBadges();
      renderHome();
    });
  });

  /* ================= SAFE PLAY (a calm, locked mode for anyone) =================
     Only the puzzles work: no hints, sharing, ads or settings. Back needs 4 taps. A short break comes every
     few minutes. Turning it off asks a quick question. */
  var Safe = {
    taps: [], backTaps: [],
    get on() { return !!D().settings.safe && !DEMO; },
    block: function () {
      if (!this.on) return false;
      var t = Date.now(); this.taps = this.taps.filter(function (x) { return t - x < 6000; }); this.taps.push(t);
      if (this.taps.length >= 3) toast('To unlock: Settings → Safe Play, then answer a quick question.', '🔒', 4500);
      else toast('Safe Play is on — only the puzzles work right now.', '🔒', 2600);
      buzz(18); return true;
    },
    turnOn: function () {
      if (this.on) return;
      D().settings.safe = true; Store.save(); this.apply(); Glass.run('close');
      toast('Safe Play is on. Turn it off any time in Settings.', '🔒', 3600);
    },
    turnOff: function () {
      Gate.ask('Turn off Safe Play?', function () {
        D().settings.safe = false; D().settings.safeOpen = true; Store.save(); Safe.apply();
        toast('Safe Play is off. Everything works again.', '🔓', 3000);
      });
    },
    apply: function () {
      var on = this.on;
      document.documentElement.classList.toggle('safe', on);
      var b = $('#btn-safe'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Safe Play is on' : 'Turn on Safe Play'); }
      try { if (window.RelayNotice && window.RelayNotice.config) { window.RelayNotice.config.notices = !on; window.RelayNotice.config.promo = !on; } } catch (e) {}
      if (Ads) Ads.screen(on ? 'safe' : screen);
      if (screen === 'game' && Play.ctrl) { buildTools(); Play.stats(); }
      renderHome(); if (sheetOpen === 'sheet-settings') renderSettings();
    },
    onGame: function () { if (!this.on && D().settings.safeOpen) { D().settings.safeOpen = false; Store.save(); Glass.run('open'); } },
    back: function () {   // true when going back is allowed
      if (!this.on) return true;
      var t = Date.now(); this.backTaps = this.backTaps.filter(function (x) { return t - x < 4000; }); this.backTaps.push(t);
      var left = 4 - this.backTaps.length;
      if (left <= 0) { this.backTaps = []; return true; }
      toast(left === 3 ? 'Safe Play: tap back 4 times to go back' : left + ' more tap' + (left === 1 ? '' : 's') + ' to go back', '🔒', 1800);
      return false;
    }
  };
  var Gate = {
    cb: null, ans: 0,
    ask: function (title, cb) {
      this.cb = cb;
      var a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6); this.ans = a * b;
      $('#gate-title').textContent = title; $('#gate-q').textContent = 'Quick check: what is ' + a + ' × ' + b + '?';
      $('#gate-input').value = ''; $('#modal-gate').hidden = false; blurAll();
      setTimeout(function () { try { $('#gate-input').focus(); } catch (e) {} }, 300);
    },
    close: function () { $('#modal-gate').hidden = true; this.cb = null; $('#gate-input').blur(); }
  };
  $('#gate-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (+$('#gate-input').value === Gate.ans && $('#gate-input').value !== '') { var cb = Gate.cb; Gate.close(); if (cb) cb(); }
    else { var c = $('#gate-form'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); var t = Gate.cb; Gate.ask($('#gate-title').textContent, t); toast('Not quite — here\'s another one', '🔒'); }
  });
  $('#gate-cancel').addEventListener('click', function () { Gate.close(); });
  // glass cover: closes in from two corners when Safe Play turns on, opens the same way after it's turned off
  var Glass = {
    run: function (mode) {
      if (!D().settings.safeAnim || lessMotion()) return;
      var g = $('#glass'); clearTimeout(this.t);
      g.className = ''; g.hidden = false; void g.offsetWidth; g.classList.add(mode === 'close' ? 'closing' : 'opening');
      this.t = setTimeout(function () { g.hidden = true; g.className = ''; }, mode === 'close' ? 2100 : 1700);
    }
  };

  /* ================= NATURE SOUNDS (mixer) ================= */
  var Amb = {
    S: window.TTSounds, started: false,
    ok: function () { return !!(this.S && this.S.supported()); },
    vol: function (k) { var v = D().settings.amb[k]; return v == null ? 0.5 : v; },
    isOn: function (k) { return D().settings.amb[k] != null; },
    count: function () { return Object.keys(D().settings.amb).length; },
    sync: function () {
      if (!this.ok() || !this.started) return;
      var self = this, mute = D().settings.ambMute;
      this.S.LIST.forEach(function (it) {
        var k = it[0], want = !mute && self.isOn(k);
        if (want && !self.S.playing(k)) self.S.start(k, self.vol(k));
        else if (!want && self.S.playing(k)) self.S.stop(k);
      });
    },
    kick: function () { if (this.started) return; this.started = true; this.sync(); },
    toggle: function (k) {
      var a = D().settings.amb;
      if (a[k] != null) delete a[k]; else { a[k] = 0.5; D().settings.ambMute = false; }
      Store.save(); this.started = true; this.sync(); this.render(); this.btn();
    },
    // the ready mix that is playing right now (exactly its sounds, not muted), or ''
    activePreset: function () {
      var on = Object.keys(D().settings.amb).sort().join(','), hit = '';
      if (!on || D().settings.ambMute) return '';
      Array.prototype.forEach.call(document.querySelectorAll('#amb-presets [data-p]'), function (b) { if (b.getAttribute('data-p').split(',').sort().join(',') === on) hit = b.getAttribute('data-p'); });
      return hit;
    },
    // tap a ready mix to play it, tap it again to turn it off
    preset: function (keys) {
      if (this.activePreset() === keys.join(',')) { this.offAll(); return; }
      var a = {}; keys.forEach(function (k) { a[k] = 0.5; }); D().settings.amb = a; D().settings.ambMute = false; Store.save(); this.started = true; this.sync(); this.render(); this.btn();
    },
    offAll: function () { D().settings.amb = {}; Store.save(); this.sync(); this.render(); this.btn(); },
    setVol: function (k, v) { D().settings.amb[k] = v; Store.save(); this.S.volume(k, v); },
    mute: function (m) { D().settings.ambMute = m; Store.save(); this.started = true; this.sync(); this.render(); this.btn(); },
    btn: function () {
      var on = this.count() && !D().settings.ambMute;
      Array.prototype.forEach.call(document.querySelectorAll('.amb-btn'), function (b) { b.classList.toggle('on', !!on); });
      var v = $('#set-amb'); if (v) v.textContent = !this.ok() ? 'Not on this device' : D().settings.ambMute ? 'Muted' : this.count() ? this.count() + ' on' : 'Off';
      var ap = this.activePreset();
      Array.prototype.forEach.call(document.querySelectorAll('#amb-presets [data-p]'), function (b) { var on2 = b.getAttribute('data-p') === ap; b.classList.toggle('on', on2); b.setAttribute('aria-pressed', on2); });
    },
    render: function () {
      var self = this, html = '', S = this.S;
      S.GROUPS.forEach(function (gname, gi) {
        html += '<h3 class="amb-h">' + gname + '</h3><div class="group amb-group">';
        S.LIST.forEach(function (it) {
          if (it[3] !== gi) return;
          var k = it[0], on = self.isOn(k), st = S.state(k);
          html += '<div class="amb-row' + (on ? ' on' : '') + (st === 'loading' ? ' loading' : '') + '" data-row="' + k + '"><button class="amb-t" data-k="' + k + '" aria-pressed="' + on + '"><span class="amb-e">' + TTIcon(it[2]) + '</span><span class="amb-n">' + it[1] + '</span><span class="amb-chk"></span></button>' +
            '<input type="range" min="0" max="100" value="' + Math.round(self.vol(k) * 100) + '" data-k="' + k + '" aria-label="' + it[1] + ' volume"' + (on ? '' : ' disabled') + '></div>';
        });
        html += '</div>';
      });
      $('#amb-list').innerHTML = html;
      $('#amb-mute').checked = !!D().settings.ambMute;
      $('#amb-off').disabled = !this.count();
      $('#amb-save').hidden = NATIVE || ELECTRON || !('serviceWorker' in navigator) || D().settings.ambSaved === true;
    }
  };
  if (Amb.ok()) {
    Amb.S.onchange = function (why) {
      toast(why === 'offline' ? 'This sound needs the internet once, then it works offline' : 'That sound couldn\'t start — tap it again', '🔈', 3200);
      Amb.render(); Amb.btn();
    };
    Amb.S.onstate = function (k, st) { var r = document.querySelector('#amb-list [data-row="' + k + '"]'); if (r) r.classList.toggle('loading', st === 'loading'); };
  }
  $('#amb-off').addEventListener('click', function () { Amb.offAll(); });
  $('#amb-save').addEventListener('click', function () {
    var b = this, sp = b.querySelector('span'); if (b.disabled) return; b.disabled = true;
    Amb.S.saveAll(function (i, n) { sp.textContent = 'Saving… ' + i + ' / ' + n; }).then(function (all) {
      b.disabled = false;
      if (all) { D().settings.ambSaved = true; Store.save(); toast('All sounds are saved — they work offline now', '✅', 3000); Amb.render(); }
      else { sp.textContent = 'Save all sounds for offline (5 MB)'; toast('Some sounds couldn\'t download — check the internet and try again', '⚠️', 3400); }
    });
  });
  function openSounds() { if (!Amb.ok()) { toast('Nature sounds can\'t play on this device'); return; } Amb.started = true; Amb.render(); openSheet('sheet-sounds'); }
  $('#amb-list').addEventListener('click', function (e) { var b = e.target.closest('.amb-t'); if (b) Amb.toggle(b.getAttribute('data-k')); });
  $('#amb-list').addEventListener('input', function (e) { var r = e.target.closest('input[type=range]'); if (r) Amb.setVol(r.getAttribute('data-k'), +r.value / 100); });
  $('#amb-mute').addEventListener('change', function () { Amb.mute(this.checked); });
  $('#amb-presets').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) Amb.preset(b.getAttribute('data-p').split(',')); });
  document.addEventListener('pointerdown', function () { Amb.kick(); }, { once: true });
  document.addEventListener('visibilitychange', function () { if (!Amb.ok() || !Amb.started) return; if (document.hidden) Amb.S.pause(); else Amb.S.resume(); });

  /* ================= INPUT ================= */
  var pid = null;
  function blurAll() { try { var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); } catch (e) {} }
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    if (!Play.ctrl || Play.won || Limits.modal || Pause.ad || pid !== null || Play.ctrl.busy || Play.skipping || sheetOpen) return;
    e.preventDefault(); pid = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    Limits.input(); Sfx.unlock();
    var p = pt(e); Play.ctrl.down(p.x, p.y);
  });
  cv.addEventListener('pointermove', function (e) { if (e.pointerId !== pid || !Play.ctrl) return; var p = pt(e); Play.ctrl.move(p.x, p.y); });
  function endPointer(e) { if (e.pointerId !== pid) return; pid = null; if (!Play.ctrl) return; var p = pt(e); Play.ctrl.up(p.x, p.y); }
  cv.addEventListener('pointerup', endPointer);
  cv.addEventListener('pointercancel', endPointer);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function visible(el) { return !!(el && el.getClientRects && el.getClientRects().length); }
  // the visible part of the screen (it shrinks when the on-screen keyboard opens) — pop-ups stay inside it
  (function () {
    var vv = window.visualViewport, root = document.documentElement;
    function upd() {
      if (!vv) return;
      root.style.setProperty('--vvh', Math.round(vv.height) + 'px'); root.style.setProperty('--vvt', Math.round(vv.offsetTop) + 'px');
      var kb = window.innerHeight - vv.height > 120 && document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
      root.classList.toggle('kb', !!kb);
    }
    if (vv) { vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd); }
    document.addEventListener('focusin', function (e) {
      if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.type === 'checkbox') return;
      setTimeout(function () { upd(); try { e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 320);
    });
    document.addEventListener('focusout', function () { setTimeout(upd, 120); });
    upd();
  })();
  // while the opening animation or the glass lock plays, nothing behind it reacts
  function overlayBusy() { var sp = document.getElementById('splash'); return (sp && !sp.classList.contains('open')) || !$('#glass').hidden; }
  function modalOpen() { return !!document.querySelector('.modal:not([hidden])'); }
  document.addEventListener('keydown', function (e) {
    if (overlayBusy()) { e.preventDefault(); return; }
    Limits.input();
    var a = document.activeElement;
    if (e.key === 'Enter' || e.key === ' ') {
      if (a && a.tagName === 'INPUT' && a.type === 'text') return;           // typing your name
      if (Limits.modal || !$('#modal-name').hidden || !$('#modal-gate').hidden || !$('#modal-locked').hidden || !$('#modal-install').hidden) { if (a && !visible(a)) { e.preventDefault(); blurAll(); } return; }
      if (sheetOpen === 'sheet-win' && e.key === 'Enter') { e.preventDefault(); $('#win-next').click(); return; }
      if (a && a !== document.body && (!visible(a) || (sheetOpen && !a.closest('#' + sheetOpen)))) { e.preventDefault(); blurAll(); }
      return;
    }
    if (e.key === 'Escape') { if (!$('#modal-time').hidden) { TimeInfo.close(); return; } if (!$('#modal-install').hidden) { InstallAsk.close(); return; } if (!$('#modal-gate').hidden) { Gate.close(); return; } if (sheetOpen && sheetOpen !== 'sheet-win') closeSheet(); else if (screen === 'game' && !sheetOpen) goBack(); return; }
    if (screen !== 'game' || sheetOpen || Limits.modal || modalOpen() || !Play.ctrl || !$('#modal-name').hidden || !$('#modal-install').hidden || Play.skipping) return;
    if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); Play.undo(); return; }
    if (/^Arrow/.test(e.key)) { e.preventDefault(); if (!Play.ctrl.busy && !Play.won) Play.ctrl.key(e.key); }
    else if (e.key === 'h' || e.key === 'H') Play.hint();
    else if (e.key === 'j' || e.key === 'J') Play.solve();
    else if (e.key === 'u' || e.key === 'U') Play.undo();
  });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

  /* ================= SCREENS & SHEETS ================= */
  function showScreen(name) { screen = name; $('#home').classList.toggle('active', name === 'home'); $('#game').classList.toggle('active', name === 'game'); }
  var backOk = false;
  function goBack() {
    if (Play.skipping || DEMO) return;
    if (!Safe.back()) return;
    if (history.state && history.state.g) { backOk = true; history.back(); } else Play.exit();
  }
  window.addEventListener('popstate', function () {
    if (sheetOpen) closeSheet(true);
    if (screen !== 'game') return;
    if (backOk) { backOk = false; Play.exit(); return; }
    if (Play.skipping || DEMO || !Safe.back()) { try { history.pushState({ g: 1 }, ''); } catch (e) {} return; }
    Play.exit();
  });
  var sheetTimer = 0, showRaf = 0;
  function openSheet(id) {
    if (sheetOpen === id) return;
    if (sheetOpen) closeSheet(true);
    clearTimeout(sheetTimer); cancelAnimationFrame(showRaf); blurAll();
    sheetOpen = id;
    var el = document.getElementById(id), sc = $('#scrim');
    sc.hidden = false; el.hidden = false;
    showRaf = requestAnimationFrame(function () { showRaf = requestAnimationFrame(function () { if (sheetOpen === id) { sc.classList.add('show'); el.classList.add('show'); } }); });
  }
  function closeSheet(instant) {
    if (!sheetOpen) return;
    var el = document.getElementById(sheetOpen), sc = $('#scrim');
    sheetOpen = null; cancelAnimationFrame(showRaf); blurAll();
    el.classList.remove('show'); sc.classList.remove('show');
    var hide = function () { if (!el.classList.contains('show')) el.hidden = true; if (!sheetOpen) sc.hidden = true; };
    if (instant) hide(); else sheetTimer = setTimeout(hide, 300);
  }
  $('#scrim').addEventListener('click', function () { if (sheetOpen !== 'sheet-win') closeSheet(); });
  // Swipe a bottom sheet down to close it (like iOS). Starts on the handle / title, or anywhere when the content is
  // scrolled to the top; follows the finger; lets go → closes if pulled far or fast enough, otherwise springs back.
  (function () {
    var drag = null;
    function bottomStyle(el) { var g = el.querySelector('.grab'); return g && getComputedStyle(g).display !== 'none'; }
    document.addEventListener('touchstart', function (e) {
      var el = e.target.closest && e.target.closest('.sheet.show');
      if (!el || el.id === 'sheet-win' || e.touches.length !== 1 || !bottomStyle(el)) return;
      if (e.target.closest('input[type=range]')) return;   // volume sliders (sideways swipes are ignored anyway)
      var body = e.target.closest('.sheet-body');
      drag = { el: el, y0: e.touches[0].clientY, x0: e.touches[0].clientX, t0: Date.now(), body: body, top: body ? body.scrollTop : 0, dy: 0, on: false };
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!drag) return;
      var dy = e.touches[0].clientY - drag.y0, dx = e.touches[0].clientX - drag.x0;
      if (!drag.on) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) { drag = null; return; }      // sideways: not a swipe down
        if (dy < 6) { if (dy < -6) drag = null; return; }
        if (drag.body && (drag.top > 0 || drag.body.scrollTop > 0)) { drag = null; return; } // let the list scroll first
        drag.on = true; drag.el.style.transition = 'none'; drag.y0 += dy; dy = 0;
      }
      drag.dy = Math.max(0, dy);
      drag.el.style.transform = 'translateY(' + drag.dy + 'px)';
      $('#scrim').style.opacity = String(Math.max(0.15, 1 - drag.dy / (drag.el.offsetHeight || 600)));
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function end() {
      if (!drag) return;
      var d = drag; drag = null; if (!d.on) return;
      var v = d.dy / Math.max(1, Date.now() - d.t0), h = d.el.offsetHeight || 600;
      d.el.style.transition = 'transform .24s cubic-bezier(.2,.9,.25,1)'; $('#scrim').style.opacity = '';
      if (d.dy > Math.min(150, h * 0.28) || (v > 0.55 && d.dy > 40)) {
        d.el.style.transform = 'translateY(105%)'; closeSheet();
        setTimeout(function () { d.el.style.transition = ''; d.el.style.transform = ''; }, 320);
      } else {
        d.el.style.transform = ''; setTimeout(function () { d.el.style.transition = ''; }, 260);
      }
    }
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  })();
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { closeSheet(); }); });

  /* ---- Stats: play time and levels solved per day, as a chart or a calendar ---- */
  var Stats = {
    range: 30, game: 'all', view: 'chart', month: null, sel: null, buckets: [],
    MONTHS: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    open: function () {
      var n = new Date(); this.month = [n.getFullYear(), n.getMonth()]; this.sel = null;
      openSheet('sheet-stats'); this.render();
    },
    key: function (d) { return dayKey(d.getTime()); },
    dayAt: function (back) { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() - back); },
    row: function (k) { return D().hist[k] || [0, 0, 0, 0, 0, 0, 0, 0]; },
    gi: function () { return this.game === 'all' ? -1 : ORDER.indexOf(this.game); },
    tsum: function (r) { var g = this.gi(); return g < 0 ? r[0] + r[1] + r[2] + r[3] : r[g]; },
    ssum: function (r) { var g = this.gi(); return g < 0 ? r[4] + r[5] + r[6] + r[7] : r[4 + g]; },
    days: function () {
      var n = this.range;
      if (!n) { var ks = Object.keys(D().hist).sort(), first = ks[0] || dayKey(), a = first.split('-'), f = new Date(+a[0], +a[1] - 1, +a[2]); n = Math.max(7, Math.min(HIST_DAYS, Math.round((this.dayAt(0) - f) / 864e5) + 1)); }
      var out = []; for (var i = n - 1; i >= 0; i--) out.push(this.key(this.dayAt(i)));
      return out;
    },
    topOf: function (r) { var b = -1; for (var i = 0; i < 4; i++) if (r[i] > 0 && (b < 0 || r[i] > r[b])) b = i; return b < 0 ? null : ORDER[b]; },
    pretty: function (k) { var a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); },
    render: function () {
      var self = this, ks = this.days(), tot = 0, sol = 0, played = 0, best = null, sumR = [0, 0, 0, 0, 0, 0, 0, 0];
      ks.forEach(function (k) { var r = self.row(k), t = self.tsum(r); tot += t; sol += self.ssum(r); if (t > 0) played++; if (!best || t > best[1]) best = [k, t]; for (var i = 0; i < 8; i++) sumR[i] += r[i]; });
      var streak = 0; for (var b = 0; b < HIST_DAYS; b++) { var t2 = this.tsum(this.row(this.key(this.dayAt(b)))); if (t2 > 0) streak++; else if (b > 0) break; }
      var topG = this.game === 'all' ? this.topOf(sumR) : this.game;
      var tiles = [['clock', 'Time played', fmtDur(tot)], ['trophy', 'Levels solved', sol], ['timer', 'Daily average', fmtDur(Math.round(tot / Math.max(1, ks.length)))],
        ['flame', 'Day streak', streak + (streak === 1 ? ' day' : ' days')], ['star', 'Best day', best && best[1] ? fmtDur(best[1]) : '—'], ['target', this.game === 'all' ? 'Most played' : 'Days played', this.game === 'all' ? (topG ? GAMES[topG].name : '—') : played]];
      $('#st-tiles').innerHTML = tiles.map(function (t) { return '<div class="st-tile">' + ico(t[0]) + '<b>' + t[2] + '</b><span>' + t[1] + '</span></div>'; }).join('');
      ['#st-range', '#st-game', '#st-view'].forEach(function (s, i) {
        var v = [String(self.range), self.game, self.view][i];
        Array.prototype.forEach.call(document.querySelectorAll(s + ' button'), function (bt) { bt.classList.toggle('on', bt.getAttribute('data-v') === v); });
      });
      $('#st-chart-wrap').hidden = this.view !== 'chart'; $('#st-cal-wrap').hidden = this.view !== 'cal';
      if (this.view === 'chart') this.chart(ks); else this.cal();
      $('#st-legend').innerHTML = (this.game === 'all' ? ORDER : [this.game]).map(function (g) { return '<span><i style="background:' + GAMES[g].color + '"></i>' + GAMES[g].name + '</span>'; }).join('');
      var gh = ''; ORDER.forEach(function (g, i) {
        var share = tot && self.game === 'all' ? Math.round(sumR[i] / Math.max(1, sumR[0] + sumR[1] + sumR[2] + sumR[3]) * 100) : 0;
        gh += '<div class="row st-g"><span class="rl"><i class="sq" style="--c:' + GAMES[g].color + '">' + ICONS[g] + '</i>' + GAMES[g].name + '</span><span class="muted">' + fmtDur(sumR[i]) + ' · ' + sumR[4 + i] + ' solved' + (share ? ' · ' + share + '%' : '') + '</span></div>';
      });
      $('#st-games').innerHTML = gh;
      this.detail();
    },
    // chart buckets: days (up to a month), weeks (up to 4 months), then months
    chart: function (ks) {
      var self = this, bk = [], per = ks.length <= 31 ? 1 : ks.length <= 120 ? 7 : 0, i;
      if (per) { for (i = 0; i < ks.length; i += per) bk.push(ks.slice(i, i + per)); }
      else { var cur = null; ks.forEach(function (k) { var m = k.slice(0, 7); if (!cur || cur.m !== m) { cur = { m: m, k: [] }; bk.push(cur.k); } cur.k.push(k); }); }
      this.buckets = bk;
      var cv = $('#st-chart'), W = cv.parentNode.clientWidth || 320, H = 200, dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var vals = bk.map(function (b) { var v = [0, 0, 0, 0]; b.forEach(function (k) { var r = self.row(k); for (var j = 0; j < 4; j++) v[j] += r[j]; }); return v; });
      var gsel = this.gi(), max = 60;
      vals.forEach(function (v) { var s = gsel < 0 ? v[0] + v[1] + v[2] + v[3] : v[gsel]; if (s > max) max = s; });
      var L = 44, T = 10, B = 24, cw = (W - L - 6) / bk.length, bw = Math.max(2, Math.min(28, cw * 0.7));
      g.font = '11px -apple-system,system-ui,sans-serif'; g.fillStyle = C.muted; g.strokeStyle = C.line; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (i = 0; i <= 3; i++) { var yv = max * i / 3, y = H - B - (H - B - T) * i / 3; g.beginPath(); g.moveTo(L, y + 0.5); g.lineTo(W - 4, y + 0.5); g.stroke(); g.fillText(i ? fmtShort(yv) : '0', L - 6, y); }
      g.textAlign = 'center'; g.textBaseline = 'top';
      var every = Math.ceil(bk.length / 7);
      vals.forEach(function (v, bi) {
        var x = L + cw * bi + (cw - bw) / 2, y0 = H - B, list = gsel < 0 ? [0, 1, 2, 3] : [gsel];
        list.forEach(function (j) {
          if (!v[j]) return; var h = (H - B - T) * v[j] / max;
          g.fillStyle = GAMES[ORDER[j]].color; g.globalAlpha = self.sel == null || self.sel === bi ? 1 : 0.35;
          rr(g, x, y0 - h, bw, Math.max(1.5, h), Math.min(4, bw / 3)); g.fill(); y0 -= h;
        });
        g.globalAlpha = 1;
        if (bi % every === 0 || bi === bk.length - 1 && bk.length < 9) { g.fillStyle = C.muted; g.fillText(self.label(bk[bi], per), x + bw / 2, H - B + 6); }
      });
    },
    label: function (b, per) {
      var a = b[0].split('-'), d = new Date(+a[0], +a[1] - 1, +a[2]);
      if (per === 1) return this.buckets.length <= 7 ? d.toLocaleDateString(undefined, { weekday: 'narrow' }) : String(d.getDate());
      if (per === 7) return d.getDate() + '/' + (d.getMonth() + 1);
      return this.MONTHS[d.getMonth()].slice(0, 3);
    },
    cal: function () {
      var self = this, y = this.month[0], m = this.month[1], first = new Date(y, m, 1), nd = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, html = '', max = 60, gsel = this.gi(), today = dayKey();
      for (var d = 1; d <= nd; d++) { var t = this.tsum(this.row(this.key(new Date(y, m, d)))); if (t > max) max = t; }
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (w) { html += '<b class="cal-w">' + w + '</b>'; });
      for (var i = 0; i < lead; i++) html += '<span></span>';
      for (d = 1; d <= nd; d++) {
        var k = this.key(new Date(y, m, d)), r = this.row(k), tt = this.tsum(r), top = gsel < 0 ? this.topOf(r) : (r[gsel] ? this.game : null);
        var st = top && tt ? 'background:color-mix(in srgb,' + GAMES[top].color + ' ' + Math.round(25 + 75 * Math.min(1, tt / max)) + '%,transparent);color:#fff' : '';
        html += '<button class="cal-d' + (k === today ? ' today' : '') + (k === this.sel ? ' sel' : '') + (k > today ? ' future' : '') + '" data-k="' + k + '" style="' + st + '" aria-label="' + this.pretty(k) + (tt ? ', ' + fmtDur(tt) : '') + '">' + d + '</button>';
      }
      $('#cal').innerHTML = html;
      $('#cal-title').textContent = this.MONTHS[m] + ' ' + y;
      var now = new Date(); $('#cal-next').disabled = y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth());
      var ks = Object.keys(D().hist).sort(), f = (ks[0] || today).split('-'); $('#cal-prev').disabled = y < +f[0] || (y === +f[0] && m <= +f[1] - 1);
    },
    // what you played on the chosen day (or bar)
    detail: function () {
      var el = $('#st-day'), self = this, keys = null, title = '';
      if (this.view === 'chart' && this.sel != null && this.buckets[this.sel]) { keys = this.buckets[this.sel]; title = keys.length === 1 ? this.pretty(keys[0]) : this.pretty(keys[0]) + ' – ' + this.pretty(keys[keys.length - 1]); }
      else if (this.view === 'cal' && typeof this.sel === 'string') { keys = [this.sel]; title = this.pretty(this.sel); }
      if (!keys) { el.innerHTML = '<p class="muted center">Tap a ' + (this.view === 'chart' ? 'bar' : 'day') + ' to see what you played.</p>'; return; }
      var r = [0, 0, 0, 0, 0, 0, 0, 0]; keys.forEach(function (k) { var x = self.row(k); for (var i = 0; i < 8; i++) r[i] += x[i]; });
      var tt = r[0] + r[1] + r[2] + r[3], top = this.topOf(r), rows = '';
      ORDER.forEach(function (g, i) { if (r[i] || r[4 + i]) rows += '<div class="tm-g"><i style="background:' + GAMES[g].color + '"></i><b>' + GAMES[g].name + '</b><span>' + fmtDur(r[i]) + (r[4 + i] ? ' · ' + r[4 + i] + ' solved' : '') + '</span></div>'; });
      el.innerHTML = '<div class="st-day-card"><b>' + title + '</b><p>' + (tt ? fmtDur(tt) + ' played' + (top ? ' · most played: <span style="color:' + GAMES[top].color + '">' + GAMES[top].name + '</span>' : '') : 'No puzzles that day.') + '</p>' + rows + '</div>';
    }
  };
  function fmtShort(s) { s = Math.round(s); return s >= 3600 ? (s / 3600).toFixed(s >= 36000 ? 0 : 1).replace('.0', '') + 'h' : Math.max(1, Math.round(s / 60)) + 'm'; }
  $('#st-range').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Stats.range = +b.getAttribute('data-v'); Stats.sel = null; Stats.render(); });
  $('#st-game').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Stats.game = b.getAttribute('data-v'); Stats.render(); });
  $('#st-view').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Stats.view = b.getAttribute('data-v'); Stats.sel = null; Stats.render(); });
  $('#st-chart').addEventListener('click', function (e) {
    var rc = this.getBoundingClientRect(), x = e.clientX - rc.left, n = Stats.buckets.length, cw = (rc.width - 50) / n, i = Math.floor((x - 44) / cw);
    if (i >= 0 && i < n) { Stats.sel = Stats.sel === i ? null : i; Stats.render(); }
  });
  $('#cal').addEventListener('click', function (e) { var b = e.target.closest('.cal-d'); if (!b || b.classList.contains('future')) return; var k = b.getAttribute('data-k'); Stats.sel = Stats.sel === k ? null : k; Stats.render(); });
  $('#cal-prev').addEventListener('click', function () { var m = Stats.month; Stats.month = m[1] ? [m[0], m[1] - 1] : [m[0] - 1, 11]; Stats.sel = null; Stats.render(); });
  $('#cal-next').addEventListener('click', function () { var m = Stats.month; Stats.month = m[1] < 11 ? [m[0], m[1] + 1] : [m[0] + 1, 0]; Stats.sel = null; Stats.render(); });

  /* ---- Home ---- */
  function rankOf(n) {
    var R = [[0, 'Newcomer'], [10, 'Tile Rookie'], [25, 'Puzzle Explorer'], [50, 'Pattern Seeker'], [100, 'Logic Pro'], [200, 'Mind Bender'], [350, 'Tile Master'], [500, 'Grandmaster'], [1000, 'Legend']];
    var r = R[0], nx = null; for (var i = 0; i < R.length; i++) { if (n >= R[i][0]) r = R[i]; else { nx = R[i]; break; } }
    return { title: r[1], next: nx };
  }
  function renderHome() {
    var html = '', d = D();
    ORDER.forEach(function (id) {
      var G = GAMES[id], g = Store.g(id);
      html += '<button class="card" data-game="' + id + '" aria-label="' + G.name + ', level ' + g.level + '">' +
        '<div class="art" style="background:' + G.color + '">' + ICONS[id] + '</div>' +
        '<div><h3>' + G.name + '</h3><p>' + G.desc + '</p></div>' +
        '<div><div class="lvl" style="color:' + G.color + '">Level ' + g.level + '</div>' + (g.solvedN ? '<div class="meta">' + g.solvedN + ' solved' + (g.skips ? ' · ' + g.skips + ' skip' + (g.skips === 1 ? '' : 's') : '') + '</div>' : '') + '</div></button>';
    });
    $('#cards').innerHTML = html;
    $('#hello').textContent = d.name ? 'Hi, ' + d.name : 'Tile Tile';
    var rk = rankOf(d.solved);
    $('#hello-sub').textContent = d.solved ? rk.title + ' · ' + d.solved + ' puzzle' + (d.solved === 1 ? '' : 's') + ' solved' : 'Four calm puzzles · Endless levels';
    $('#card-sub').textContent = rk.next ? (rk.next[0] - d.solved) + ' more to “' + rk.next[1] + '” and a new card theme' : 'Every theme unlocked — share it!';
    // badges: count, and the next step when a badge is waiting
    var nb = d.badges.length, pend = Badges.pending(), sub;
    if (pend) sub = pend.kind === 'balance' ? 'A badge is waiting — play the other games to unlock it' : 'A badge is waiting — collect a few more ★';
    else {
      var best = null; ORDER.forEach(function (id) { var left = CFG.badgeEvery - (Badges.cleared(id) % CFG.badgeEvery); if (!best || left < best[1]) best = [id, left]; });
      sub = (nb ? nb + ' badge' + (nb === 1 ? '' : 's') + ' · ' : '') + best[1] + ' more ' + GAMES[best[0]].name + ' level' + (best[1] === 1 ? '' : 's') + ' to your next badge';
    }
    $('#badges-sub').textContent = sub;
    var tip = $('#badge-tip');
    if (pend && pend.kind === 'balance' && !Safe.on) { tip.hidden = false; $('#badge-tip-tx').textContent = Badges.say(pend); } else tip.hidden = true;
    // over today's limit: a warning row (tap it for today's time and some rest tips)
    var wr = $('#warn-row'), over = Limits.over() && !Limits.locked;
    wr.hidden = !over;
    if (over) $('#warn-sub').textContent = fmtDur(Today.total()) + ' played today · your limit is ' + D().settings.limitH + 'h. Tap for tips.';
    var pill = $('#session-pill');
    if (Limits.locked) { pill.hidden = false; pill.textContent = 'Puzzles are paused. Close the app and come back later.'; }
    else if (Limits.played >= 60) { pill.hidden = false; pill.textContent = 'Played ' + Math.floor(Limits.played / 60) + ' min this session'; }
    else pill.hidden = true;
  }
  $('#cards').addEventListener('click', function (e) { var c = e.target.closest('.card'); if (!c) return; c.blur(); Sfx.unlock(); Play.open(c.getAttribute('data-game')); });
  $('#btn-back').addEventListener('click', goBack);
  $('#btn-restart').addEventListener('click', function () { this.blur(); Play.restart(); });

  /* ---- Levels ---- */
  var lvPage = 0, PER = 30;
  function renderLevels() {
    var g = Store.g(Play.id), startL = lvPage * PER + 1, html = '';
    for (var l = startL; l < startL + PER; l++) {
      if (l > E.MAX_LEVEL) break;
      var skipped = wasSkipped(g, l), done = isDone(g, l), rec = done ? recordOf(g, l) : null, sub = '';
      if (done) sub = skipped ? '⏭' : starStr(starOf(g, l));
      if (rec && !skipped) sub += ' · ' + rec.m;
      var cls = 'lv' + (done ? ' done' : '') + (skipped ? ' skipped' : '') + (l === Play.level ? ' cur' : '') + (l > 9999 ? ' long' : '');
      html += '<button class="' + cls + '" data-l="' + l + '"' + (l > g.max ? ' disabled' : '') + '>' + l + (sub ? '<small>' + sub + '</small>' : '') + '</button>';
    }
    $('#lv-grid').innerHTML = html;
    $('#lv-range').textContent = startL + ' – ' + Math.min(E.MAX_LEVEL, startL + PER - 1);
    $('#lv-prev').disabled = lvPage === 0;
    $('#lv-next').disabled = (lvPage + 1) * PER + 1 > g.max;
  }
  $('#btn-levels').addEventListener('click', function () { if (!Play.id) return; lvPage = Math.floor((Math.min(Play.level, Store.g(Play.id).max) - 1) / PER); renderLevels(); openSheet('sheet-levels'); });
  $('#lv-prev').addEventListener('click', function () { if (lvPage > 0) { lvPage--; renderLevels(); } });
  $('#lv-next').addEventListener('click', function () { lvPage++; renderLevels(); });
  $('#lv-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.lv'); if (!b || b.disabled) return;
    var l = +b.getAttribute('data-l'); closeSheet(true); Play.open(Play.id, l);
  });

  /* ---- Win ---- */
  var WIN_TITLES = ['Brilliant!', 'Nailed it!', 'Smooth!', 'Superb!', 'Wonderful!', 'Genius move!', 'Beautiful!', 'Spot on!', 'Masterful!', 'Look at you go!'];
  function showWin(out) {
    var info = out.info, name = D().name, g = Store.g(Play.id), chips = '', st = '';
    var title = out.skipped ? 'Here\'s how it\'s solved' : pick(WIN_TITLES);
    if (!out.skipped && !DEMO && Math.random() < 0.45 && name) title = title.replace(/!$/, ', ' + name + '!');
    $('#win-title').textContent = title;
    $('#win-text').textContent = out.skipped ? 'Level ' + Play.level + ' skipped. Replay it any time to earn ★★★.' : 'Level ' + Play.level + ' · ' + (info.text || 'Solved.');
    out.badges.forEach(function (b) { chips += '<span class="chip badge-chip">' + ico('medal') + ' New badge: ' + esc(Badges.name(b)) + '</span>'; });
    if (out.newBest) chips += '<span class="chip best">★ New best!</span>';
    if (out.moreStars) chips += '<span class="chip best">★ More stars!</span>';
    if (out.oldBest && !out.moreStars) chips += '<span class="chip">Your best: ' + out.oldBest.m + ' moves · ' + fmtTime(out.oldBest.t) + '</span>';
    if (out.earned) chips += '<span class="chip skip">+1 Skip earned</span>';
    if (out.first && D().stats.streak > 1) chips += '<span class="chip">' + ico('flame') + ' ' + D().stats.streak + '-day streak</span>';
    $('#win-chips').innerHTML = chips;
    if (!out.skipped) {
      st = '<div><b class="stars pop3">' + starStr(DEMO ? starsFor(Play.id, info, Play.solves) : out.stars).split('').map(function (c, i) { return '<i style="--d:' + (0.35 + i * 0.14) + 's"' + (c === '☆' ? ' class="off"' : '') + '>' + c + '</i>'; }).join('') + '</b><span>Stars</span></div><div><b>' + Play.moves + '</b><span>Moves</span></div><div><b>' + fmtTime(Play.time) + '</b><span>Time</span></div>';
      if (Play.hints) st += '<div><b>' + Play.hints + '</b><span>Hints</span></div>';
    }
    $('#win-stats').innerHTML = st;
    $('#win-stats').hidden = !st;
    $('#win-next span').textContent = DEMO ? 'Next puzzle' : Play.mode === 'replay' && Play.level + 1 >= g.max ? 'Continue' : 'Next level';
    $('#win-get').hidden = !DEMO;
    if (!out.skipped) InstallAsk.session++;
    openSheet('sheet-win');
    if (Ads && !Safe.on) Ads.place('win', $('#ad-win'));
    if (out.badges.length) setTimeout(function () { FX.burst(); Sfx.play('star'); }, 900);
  }
  $('#win-next').addEventListener('click', function () {
    if (sheetOpen !== 'sheet-win') return;
    closeSheet(true);
    var id = Play.id, g = Store.g(id);
    if (DEMO) { var t = Play.level < 3 ? Play.level + 1 : 1; Play.open(id, t, isDone(g, t) ? 'replay' : null); return; }
    var target = Math.min(g.max, Play.level + 1), go = function () { Play.open(id, target); setTimeout(function () { InstallAsk.maybe(); }, 700); };
    if (Ads && !Safe.on) Ads.between(go); else go();
  });
  $('#win-replay').addEventListener('click', function () { if (sheetOpen !== 'sheet-win') return; closeSheet(true); Play.open(Play.id, Play.level, 'replay'); });
  $('#win-share').addEventListener('click', function () { if (Safe.block()) return; shareLevel(true); });
  $('#win-home').addEventListener('click', function () { if (sheetOpen !== 'sheet-win') return; closeSheet(true); goBack(); setTimeout(function () { if (!(!/[?&]noinvite=1/.test(location.search) && Backup.maybeAsk())) InstallAsk.maybe(); }, 700); });
  $('#win-get').addEventListener('click', function () {
    try { if (parent !== window) { parent.postMessage({ tiletile: 'get' }, '*'); return; } } catch (e) {}
    location.href = CFG.downloadUrl;
  });

  /* ================= SHARING ================= */
  function levelLink(id, l) { return CFG.appUrl.replace(/[?#].*$/, '') + '?play=' + id + '-' + l; }
  // In the store apps (Google Play / App Store) every link points to the store listing, never to the website builds.
  function appLink() { return NATIVE ? (IOS ? (CFG.appStoreUrl || CFG.downloadUrl) : CFG.storeUrl) : CFG.downloadUrl; }
  function storeName() { return !NATIVE ? '' : IOS ? (CFG.appStoreUrl ? 'App Store' : '') : 'Google Play'; }
  function shareText(title, text, url) {
    var Sh = plugin('Share');
    if (Sh && Sh.share) return Sh.share({ title: title, text: text, url: url, dialogTitle: title }).catch(function () {});
    if (navigator.share) return navigator.share({ title: title, text: text, url: url }).catch(function () {});
    var full = text + ' ' + url;
    try { navigator.clipboard.writeText(full).then(function () { toast('Link copied — paste it anywhere', '🔗'); }, function () { toast(full); }); }
    catch (e) { toast(full); }
    return Promise.resolve();
  }
  function shareLevel(afterWin) {
    if (!Play.id || Safe.block() || DEMO) return;
    var G = GAMES[Play.id].name, rec = recordOf(Store.g(Play.id), Play.level), name = D().name;
    var text = afterWin && rec
      ? name + ' solved ' + G + ' level ' + Play.level + ' in ' + rec.m + ' moves 🧩 Can you beat that?'
      : name + ' challenges you to ' + G + ' level ' + Play.level + ' on Tile Tile 🧩';
    if (NATIVE) text += ' Get Tile Tile free:';
    shareText('Tile Tile · ' + G + ' level ' + Play.level, text, NATIVE ? appLink() : levelLink(Play.id, Play.level));
  }

  /* ================= SCORE CARD ================= */
  var THEMES = [
    { id: 'paper', name: 'Paper', need: 0, bg: ['#FFFFFF', '#ECEEF4'], fg: '#1C1C1E', sub: '#6E6E73', panel: 'rgba(0,0,0,.045)', pat: 'dots', acc: '#007AFF' },
    { id: 'mint', name: 'Mint', need: 10, bg: ['#E9FFF6', '#AEEFD5'], fg: '#063B2C', sub: '#2E6B58', panel: 'rgba(255,255,255,.6)', pat: 'tiles', acc: '#0E9F6E' },
    { id: 'sunset', name: 'Sunset', need: 25, bg: ['#FFB36B', '#FF4F7B'], fg: '#FFFFFF', sub: 'rgba(255,255,255,.82)', panel: 'rgba(255,255,255,.17)', pat: 'waves', acc: '#FFFFFF' },
    { id: 'ocean', name: 'Ocean', need: 50, bg: ['#0A84FF', '#22C3C9'], fg: '#FFFFFF', sub: 'rgba(255,255,255,.82)', panel: 'rgba(255,255,255,.15)', pat: 'loops', acc: '#FFFFFF' },
    { id: 'grape', name: 'Grape', need: 80, bg: ['#6E4FF0', '#C96DD8'], fg: '#FFFFFF', sub: 'rgba(255,255,255,.82)', panel: 'rgba(255,255,255,.15)', pat: 'tiles', acc: '#FFFFFF' },
    { id: 'midnight', name: 'Midnight', need: 120, bg: ['#0B0B14', '#232342'], fg: '#FFFFFF', sub: '#A6A6C2', panel: 'rgba(255,255,255,.07)', pat: 'stars', acc: '#8E8CFF' },
    { id: 'aurora', name: 'Aurora', need: 200, bg: ['#06141B', '#11343F'], fg: '#FFFFFF', sub: '#9FD9D2', panel: 'rgba(255,255,255,.08)', pat: 'aurora', acc: '#5CF2C3' },
    { id: 'gold', name: 'Gold', need: 350, bg: ['#161005', '#3A2B08'], fg: '#F8DA7A', sub: '#C9AE5E', panel: 'rgba(248,218,122,.09)', pat: 'grid', acc: '#F8DA7A' },
    { id: 'holo', name: 'Holo', need: 500, bg: ['#FDE2FF', '#C9F1FF'], fg: '#1C1C1E', sub: '#5B5B66', panel: 'rgba(255,255,255,.5)', pat: 'holo', acc: '#7B61FF' },
    { id: 'obsidian', name: 'Obsidian', need: 800, bg: ['#000000', '#151517'], fg: '#FFFFFF', sub: '#8E8E93', panel: 'rgba(255,255,255,.06)', pat: 'neon', acc: '#FF375F' }
  ];
  function themeById(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[0]; }
  function drawCard(cvs, th) {
    var g = cvs.getContext('2d'), W = 1080, H = 1350, d = D(), i, r = E.makeRng(E.hashStr(d.name + th.id));
    var F = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif';
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, th.bg[0]); bg.addColorStop(1, th.bg[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // pattern
    g.save();
    if (th.pat === 'dots') { g.fillStyle = 'rgba(0,0,0,.05)'; for (var y = 30; y < H; y += 44) for (var x = 30; x < W; x += 44) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
    else if (th.pat === 'tiles' || th.pat === 'grid') { g.strokeStyle = th.pat === 'grid' ? 'rgba(248,218,122,.12)' : 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (i = 0; i < 26; i++) { var s = 40 + r() * 90; rr(g, r() * W, r() * H, s, s, s * 0.24); g.stroke(); } }
    else if (th.pat === 'waves') { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 4; for (i = 0; i < 9; i++) { g.beginPath(); for (var xx = 0; xx <= W; xx += 20) g.lineTo(xx, 140 + i * 140 + Math.sin(xx / 120 + i) * 30); g.stroke(); } }
    else if (th.pat === 'loops') { g.strokeStyle = 'rgba(255,255,255,.17)'; g.lineWidth = 8; for (i = 0; i < 14; i++) { var R0 = 40 + r() * 70, cx0 = r() * W, cy0 = r() * H; g.beginPath(); g.arc(cx0, cy0, R0, r() * 3, r() * 3 + Math.PI); g.stroke(); } }
    else if (th.pat === 'stars') { for (i = 0; i < 140; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + r() * 0.6) + ')'; g.beginPath(); g.arc(r() * W, r() * H, r() * 2.6, 0, 7); g.fill(); } }
    else if (th.pat === 'aurora') { [['#5CF2C3', 0.35], ['#4C7DFF', 0.28], ['#C86DD7', 0.22]].forEach(function (a, k) { var gr = g.createRadialGradient(W * (0.2 + k * 0.3), 220 + k * 90, 10, W * (0.2 + k * 0.3), 220 + k * 90, 520); gr.addColorStop(0, alpha(a[0], a[1])); gr.addColorStop(1, alpha(a[0], 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }); }
    else if (th.pat === 'holo') { var hg = g.createLinearGradient(0, H, W, 0); ['#FFC6F0', '#C6E3FF', '#D6FFE9', '#FFF4C2', '#E6CCFF'].forEach(function (c, k) { hg.addColorStop(k / 4, alpha(c, 0.55)); }); g.fillStyle = hg; g.fillRect(0, 0, W, H); }
    else if (th.pat === 'neon') { ['#FF375F', '#0A84FF', '#30D158', '#FF9F0A'].forEach(function (c, k) { g.strokeStyle = alpha(c, 0.35); g.lineWidth = 3; g.shadowColor = c; g.shadowBlur = 18; rr(g, 22 + k * 11, 22 + k * 11, W - 44 - k * 22, H - 44 - k * 22, 56 - k * 6); g.stroke(); }); g.shadowBlur = 0; }
    g.restore();
    // ---- layout: 80 px margins on every side, one rhythm of gaps ----
    var M = 80, RW = W - 2 * M;
    // header: the real app icon + the "Tile Tile" wordmark (same as the app), date and card number on the right
    drawLogo(g, M, 76, 72);
    g.fillStyle = th.fg; g.font = '800 40px ' + F; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText('Tile Tile', M + 92, 112);
    g.textAlign = 'right'; g.fillStyle = th.sub; g.font = '600 25px ' + F;
    var dt = new Date(); g.fillText(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][dt.getMonth()] + ' ' + dt.getFullYear(), W - M, 96);
    g.fillText('#' + E.hashStr(d.name + d.made).toString(36).slice(0, 6).toUpperCase(), W - M, 130);
    // name & rank
    var rk = rankOf(d.solved);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = th.sub; g.font = '700 26px ' + F; g.fillText('PLAYER', M, 222);
    var fs = 104; g.font = '800 ' + fs + 'px ' + F;
    while (g.measureText(d.name).width > RW && fs > 40) { fs -= 4; g.font = '800 ' + fs + 'px ' + F; }
    g.fillStyle = th.fg; g.fillText(d.name, M - fs * 0.04, 318);
    g.font = '700 30px ' + F; var rt = '★ ' + rk.title, rw = g.measureText(rt).width + 48;
    g.fillStyle = th.panel; rr(g, M, 342, rw, 54, 27); g.fill(); g.fillStyle = th.acc; g.textBaseline = 'middle'; g.fillText(rt, M + 24, 370);
    // big number, with "puzzles solved" sitting on the same baseline
    g.textBaseline = 'alphabetic'; g.fillStyle = th.fg; g.font = '800 170px ' + F;
    var num = d.solved.toLocaleString('en-US'), nfs = 170;
    while (g.measureText(num).width > RW - 230 && nfs > 80) { nfs -= 10; g.font = '800 ' + nfs + 'px ' + F; }
    var nx = M - nfs * 0.05; g.fillText(num, nx, 556);
    var nw = g.measureText(num).width;
    g.font = '600 32px ' + F; g.fillStyle = th.sub; g.fillText('puzzles', nx + nw + 22, 516); g.fillText('solved', nx + nw + 22, 556);
    // mini stats
    var st = d.stats, mins = Math.round(st.time / 60), allStars = 0;
    ORDER.forEach(function (id) { var gm = Store.g(id); for (var l = 1; l < Math.min(gm.max, 200001); l++) allStars += Math.max(0, starOf(gm, l)); });
    var minis = [[st.best ? st.best + ' day' + (st.best === 1 ? '' : 's') : '—', 'best streak'], [allStars.toLocaleString('en-US') + ' ★', 'stars'], [mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + 'm', 'thinking time']];
    var mw = (RW - 2 * 20) / 3;
    minis.forEach(function (m, k) {
      var x0 = M + k * (mw + 20); g.fillStyle = th.panel; rr(g, x0, 592, mw, 100, 26); g.fill();
      g.textBaseline = 'middle'; g.fillStyle = th.fg; g.font = '800 40px ' + F; g.fillText(m[0], x0 + 26, 628);
      g.fillStyle = th.sub; g.font = '600 23px ' + F; g.fillText(m[1], x0 + 26, 667);
    });
    // badges: how many, and the top 5 with the level each was earned at
    g.fillStyle = th.panel; rr(g, M, 712, RW, 122, 28); g.fill();
    g.textBaseline = 'middle'; g.fillStyle = th.sub; g.font = '700 22px ' + F; g.fillText('BADGES', M + 28, 746);
    g.fillStyle = th.fg; g.font = '800 54px ' + F; g.fillText(d.badges.length.toLocaleString('en-US'), M + 28, 796);
    var top = Badges.sorted().slice(0, 5), bx = M + 210;
    if (!top.length) {
      g.fillStyle = th.panel; rr(g, bx, 738, RW - 238, 70, 20); g.fill();
      g.fillStyle = th.sub; g.font = '600 25px ' + F; g.fillText('First badge after 25 levels with ★★★', bx + 26, 773);
    }
    top.forEach(function (b, k) {
      var cx = bx + 46 + k * 140, cy = 761;
      drawMedal(g, b, cx, cy, 34);
      g.fillStyle = th.sub; g.font = '600 19px ' + F; g.textAlign = 'center'; g.fillText(GAMES[b.g].name + ' ' + (b.k * CFG.badgeEvery).toLocaleString('en-US'), cx, 813); g.textAlign = 'left';
    });
    // games — the same icons as on Home
    var gw = (RW - 20) / 2;
    ORDER.forEach(function (id, k) {
      var gm = Store.g(id), x0 = M + (k % 2) * (gw + 20), y0 = 852 + ((k / 2) | 0) * 128;
      g.fillStyle = th.panel; rr(g, x0, y0, gw, 112, 26); g.fill();
      g.fillStyle = GAMES[id].color; rr(g, x0 + 18, y0 + 16, 80, 80, 22); g.fill();
      drawIconSVG(g, ICONS[id], x0 + 30, y0 + 28, 56, '#FFFFFF', 2.2);
      g.textBaseline = 'middle'; g.fillStyle = th.fg; g.font = '700 34px ' + F; g.fillText(GAMES[id].name, x0 + 118, y0 + 40);
      g.fillStyle = th.sub; g.font = '600 24px ' + F; g.fillText('Level ' + gm.max.toLocaleString('en-US') + ' · ' + gm.solvedN.toLocaleString('en-US') + ' solved', x0 + 118, y0 + 76);
    });
    // footer with QR (store apps: Google Play / App Store link; website: the download page) — 80 px from the bottom
    var qs = 156, qy = H - M - qs + 8, link = appLink();
    g.fillStyle = '#FFFFFF'; rr(g, M, qy, qs, qs, 20); g.fill();
    try {
      var q = TTQR.make(link), cell = Math.max(2, Math.floor((qs - 24) / q.size)), qm = Math.round((qs - cell * q.size) / 2);   // whole-pixel squares with a white border: crisp for scanners
      g.fillStyle = '#000000';
      for (var yy = 0; yy < q.size; yy++) for (var x2 = 0; x2 < q.size; x2++) if (q.dark(x2, yy)) g.fillRect(M + qm + x2 * cell, qy + qm + yy * cell, cell, cell);
    } catch (e) {}
    var tx = M + qs + 30, lines = storeName() ? 2 : 3, ty = qy + qs / 2 - (lines - 1) * 20;
    g.textBaseline = 'middle'; g.fillStyle = th.fg; g.font = '700 34px ' + F; g.fillText('Can you beat me?', tx, ty);
    g.fillStyle = th.sub; g.font = '600 25px ' + F; g.fillText(storeName() ? 'Scan to get Tile Tile free — ' + storeName() : 'Scan to play Tile Tile — free, works offline', tx, ty + 42);
    if (!storeName()) { g.font = '500 22px ' + F; g.fillText(link.replace(/^https?:\/\//, '').replace(/\/$/, ''), tx, ty + 78); }
  }
  // the app icon itself (white tile, four coloured tiles with the game signs), drawn with the same shapes as icon.svg
  function drawLogo(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 512, s / 512);
    g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 28; g.shadowOffsetY = 8;
    var bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#ECECF1');
    g.fillStyle = bg; rr(g, 0, 0, 512, 512, 116); g.fill();
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.translate(256, 256); g.scale(1.28, 1.28); g.translate(-256, -256);
    [[104, 104, '#FF9500'], [268, 104, '#AF52DE'], [104, 268, '#34C759'], [268, 268, '#007AFF']].forEach(function (t) { g.fillStyle = t[2]; rr(g, t[0], t[1], 140, 140, 36); g.fill(); });
    g.fillStyle = '#fff'; [[134, 134], [178, 134], [134, 178]].forEach(function (t) { rr(g, t[0], t[1], 36, 36, 9); g.fill(); });
    g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
    if (window.Path2D) ['M305 131a10 10 0 1 0 0.01 0', 'M371 197a10 10 0 1 0 0.01 0', 'M315 141h26a30 30 0 0 1 30 30v26', 'M146 297a13 13 0 1 0 0.01 0', 'M159 310h28a15 15 0 0 1 15 15v43',
      'M338 338c-9-13-16-19-25-19a19 19 0 0 0 0 38c9 0 16-6 25-19s16-19 25-19a19 19 0 0 1 0 38c-9 0-16-6-25-19Z'].forEach(function (d) { g.stroke(new Path2D(d)); });
    g.restore();
  }
  // draws one of the app's small line icons (the same SVG as on screen) onto a canvas
  function drawIconSVG(g, svg, x, y, s, color, lw) {
    g.save(); g.translate(x, y); g.scale(s / 24, s / 24);
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw || 2; g.lineCap = 'round'; g.lineJoin = 'round';
    var re = /<(rect|circle|path)([^>]*)\/?>/g, m, at = function (t, k) { var r = new RegExp('\\b' + k + '="([^"]*)"').exec(t); return r ? r[1] : null; };
    while ((m = re.exec(svg))) {
      var t = m[2], op = at(t, 'opacity'); g.globalAlpha = op ? +op : 1; g.beginPath();
      if (m[1] === 'rect') rr(g, +at(t, 'x'), +at(t, 'y'), +at(t, 'width'), +at(t, 'height'), +(at(t, 'rx') || 0));
      else if (m[1] === 'circle') g.arc(+at(t, 'cx'), +at(t, 'cy'), +at(t, 'r'), 0, Math.PI * 2);
      else if (window.Path2D) { g.stroke(new Path2D(at(t, 'd'))); continue; }
      g.stroke();
    }
    g.restore();
  }
  // badge medal (card canvas)
  var TIER = { diamond: ['#9BF6FF', '#7B61FF', 'Diamond'], gold: ['#FFE27A', '#F5A623', 'Gold'], silver: ['#F2F2F7', '#A1A1AA', 'Silver'] };
  function drawMedal(g, b, cx, cy, r) {
    var t = TIER[Badges.tier(b)], gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gr.addColorStop(0, t[0]); gr.addColorStop(1, t[1]);
    g.save();
    g.fillStyle = gr; g.beginPath(); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, rad = i % 2 ? r * 0.9 : r; g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } g.closePath(); g.fill();
    g.strokeStyle = GAMES[b.g].color; g.lineWidth = r * 0.12; g.beginPath(); g.arc(cx, cy, r * 0.68, 0, 7); g.stroke();
    g.fillStyle = '#1C1C1E'; g.font = '800 ' + Math.round(r * 0.62) + 'px -apple-system,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(b.k * CFG.badgeEvery), cx, cy + 1);
    g.restore();
  }
  // badge medal (HTML)
  function medalSVG(b, locked) {
    var t = locked ? ['#E5E5EA', '#C7C7CC'] : TIER[Badges.tier(b)], c = GAMES[b.g].color, id = 'm' + b.g + b.k + (locked ? 'l' : '');
    var pts = []; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, rad = i % 2 ? 22.5 : 25; pts.push((26 + Math.cos(a) * rad).toFixed(1) + ',' + (26 + Math.sin(a) * rad).toFixed(1)); }
    return '<svg viewBox="0 0 52 52" class="medal' + (locked ? ' locked' : '') + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[0] + '"/><stop offset="1" stop-color="' + t[1] + '"/></linearGradient></defs>' +
      '<polygon points="' + pts.join(' ') + '" fill="url(#' + id + ')"/><circle cx="26" cy="26" r="17" fill="none" stroke="' + (locked ? '#AEAEB2' : c) + '" stroke-width="3"/>' +
      '<text x="26" y="27" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="800" fill="#1C1C1E">' + (locked ? '' : b.k * CFG.badgeEvery) + '</text>' + (locked ? '<path transform="translate(19 18) scale(.6)" d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5Z" fill="none" stroke="#8E8E93" stroke-width="2.4" stroke-linejoin="round"/>' : '') + '</svg>';
  }
  function fmtDate(t) { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function renderBadges() {
    var d = D(), html = '', B = CFG.badgeEvery, bm = Badges.map();
    // what's next for every game
    ORDER.forEach(function (id) {
      var G = GAMES[id], cl = Badges.cleared(id), top = Math.floor(cl / B), k = Badges.firstOpen(id, bm), row = '';
      if (k <= top) {   // finished the levels, but the badge is waiting
        var miss = Badges.need() - Badges.blockStars(id, k), lag = Badges.lagging(id, k), acts = '';
        if (miss > 0) {
          var fl = Badges.firstMissing(id, k);
          acts += '<button class="mini" data-open="' + id + '" data-l="' + fl + '">Replay level ' + fl + '</button>';
          if (Ads) acts += '<button class="mini ad" data-fill="' + id + '" data-l="' + fl + '">▶ ★★★ for level ' + fl + '</button>';
          row = 'Get <b>' + miss + '</b> more ★ in levels ' + ((k - 1) * B + 1) + '–' + k * B + '.';
        } else {
          row = 'Waiting for: ' + lag.map(function (x) { return GAMES[x[0]].name + ' <b>' + x[1] + '</b> more level' + (x[1] === 1 ? '' : 's'); }).join(', ') + '.';
          lag.forEach(function (x) { acts += '<button class="mini" data-open="' + x[0] + '">Play ' + GAMES[x[0]].name + '</button>'; if (Ads) acts += '<button class="mini ad" data-credit="' + x[0] + '">▶ +1 ' + GAMES[x[0]].name + ' level</button>'; });
        }
        html += '<div class="bd-next waiting">' + medalSVG({ g: id, k: k }, true) + '<div><b>' + G.name + ' · level ' + k * B + ' badge</b><p>' + row + '</p><div class="mini-row">' + acts + '</div></div></div>';
      } else {
        var left = (top + 1) * B - cl;
        html += '<div class="bd-next">' + medalSVG({ g: id, k: top + 1 }, true) + '<div><b>' + G.name + ' · level ' + (top + 1) * B + ' badge</b><p>' + left + ' more level' + (left === 1 ? '' : 's') + ' with ★★★' + (top + 1 >= 2 ? ' — and the other games at level ' + Badges.otherNeed(top + 1) : '') + '.</p></div></div>';
      }
    });
    $('#bd-next').innerHTML = html;
    var top5 = Badges.sorted().slice(0, 5).map(function (b) { return b.g + b.k; });
    var list = d.badges.slice().sort(function (a, b) { return (b.at - a.at) || (b.k - a.k); }).slice(0, 150).map(function (b) {
      return '<div class="bd-item">' + medalSVG(b) + '<div><b>' + esc(Badges.name(b)) + (top5.indexOf(b.g + b.k) >= 0 ? ' <span class="top">TOP 5</span>' : '') + '</b><p>' + GAMES[b.g].name + ' · after level ' + b.k * B + ' · ' + fmtDate(b.at) + '</p><p class="muted">' + TIER[Badges.tier(b)][2] + ' · ★ ' + b.sp + '% · avg ' + fmtTime(b.t) + ' a level · ' + (b.h ? 'Solve used ' + b.h + '×' : 'no Solve') + '</p></div></div>';
    }).join('');
    if (d.badges.length > 150) list += '<p class="group-note center">…and ' + (d.badges.length - 150) + ' earlier badges. Every one counts on your score card.</p>';
    $('#bd-list').innerHTML = list || '<p class="group-note center">No badges yet. Finish 25 levels of any game with ★★★ to earn your first one.</p>';
    $('#bd-count').textContent = d.badges.length;
  }
  $('#btn-badges').addEventListener('click', function () { this.blur(); if (Safe.block()) return; renderBadges(); openSheet('sheet-badges'); });
  $('#badge-tip').addEventListener('click', function () { if (Safe.block()) return; renderBadges(); openSheet('sheet-badges'); });
  $('#sheet-badges').addEventListener('click', function (e) {
    var b = e.target.closest('.mini'); if (!b) return;
    if (b.hasAttribute('data-open')) { var id = b.getAttribute('data-open'), l = +b.getAttribute('data-l') || 0; closeSheet(true); Play.open(id, l || null, l ? 'replay' : null); }
    else if (b.hasAttribute('data-fill')) { closeSheet(true); Offer.show('stars', { id: b.getAttribute('data-fill'), level: +b.getAttribute('data-l') }); }
    else if (b.hasAttribute('data-credit')) { closeSheet(true); Offer.show('credit', { id: b.getAttribute('data-credit') }); }
  });
  function renderCardSheet() {
    var d = D(), cur = themeById(d.settings.card);
    if (d.solved < cur.need) cur = THEMES[0];
    drawCard($('#card-cv'), cur);
    var html = '';
    THEMES.forEach(function (t) {
      var locked = d.solved < t.need;
      html += '<button class="theme' + (t.id === cur.id ? ' on' : '') + (locked ? ' locked' : '') + '" data-t="' + t.id + '" style="background:linear-gradient(135deg,' + t.bg[0] + ',' + t.bg[1] + ')" aria-label="' + t.name + (locked ? ', unlocks at ' + t.need + ' puzzles' : '') + '"></button>';
    });
    $('#card-themes').innerHTML = html;
    var nx = THEMES.filter(function (t) { return d.solved < t.need; })[0];
    $('#card-next').textContent = nx ? 'Solve ' + (nx.need - d.solved) + ' more to unlock the ' + nx.name + ' theme.' : 'You unlocked every theme. Legend.';
  }
  $('#btn-card').addEventListener('click', function () { this.blur(); if (Safe.block()) return; renderCardSheet(); openSheet('sheet-card'); });
  $('#card-themes').addEventListener('click', function (e) {
    var b = e.target.closest('.theme'); if (!b) return;
    var t = themeById(b.getAttribute('data-t'));
    if (D().solved < t.need) { toast('Solve ' + (t.need - D().solved) + ' more puzzles to unlock ' + t.name, '🔒'); return; }
    D().settings.card = t.id; Store.save(); renderCardSheet();
  });
  function cardBlob(cb) {
    var c = $('#card-cv'), done = false;
    function fin(b) { if (done) return; done = true; cb(b, c); }
    function fromUrl() {
      try { var u = c.toDataURL('image/png'), bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); fin(new Blob([a], { type: 'image/png' })); }
      catch (e) { fin(null); }
    }
    if (c.toBlob) { c.toBlob(function (b) { if (b) fin(b); else fromUrl(); }, 'image/png'); setTimeout(fromUrl, 1500); } else fromUrl();
  }
  function shareCard(save) {
    var text = D().name + ' has solved ' + D().solved + ' puzzles on Tile Tile 🧩 Can you beat that?';
    var Sh = plugin('Share'), Fs = plugin('Filesystem');
    if (Sh && Fs) {   // Android app: save the picture to the app's cache, then open the phone's share sheet
      var b64 = $('#card-cv').toDataURL('image/png').split(',')[1];
      Fs.writeFile({ path: 'TileTile-card.png', data: b64, directory: 'CACHE' }).then(function (r) {
        return Sh.share({ title: 'My Tile Tile card', text: text, url: appLink(), files: [r.uri], dialogTitle: save ? 'Save your card' : 'Share your card' });
      }).catch(function () { shareText('My Tile Tile card', text, appLink()); });
      return;
    }
    cardBlob(function (blob, c) {
      var file = null; try { file = blob && new File([blob], 'TileTile-card.png', { type: 'image/png' }); } catch (e) {}
      var canFile = file && navigator.canShare && navigator.canShare({ files: [file] });
      if (canFile && (!save || IOS)) { navigator.share({ files: [file], title: 'My Tile Tile card', text: text + ' ' + appLink() }).catch(function () {}); return; }
      if (!save && !canFile) { shareText('My Tile Tile card', text, appLink()); return; }
      var a = document.createElement('a'); a.download = 'TileTile-card.png';
      a.href = blob ? URL.createObjectURL(blob) : c.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { if (blob) URL.revokeObjectURL(a.href); }, 4000);
      toast('Card saved — print it, frame it, share it', '🖼');
    });
  }
  $('#card-share').addEventListener('click', function () { shareCard(false); });
  $('#card-save').addEventListener('click', function () { shareCard(true); });

  /* ================= NAME ================= */
  var Name = {
    cb: null,
    clean: function (v) { return String(v || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); },
    ask: function (cb, edit) {
      this.cb = cb || null;
      var m = $('#modal-name'), inp = $('#name-input');
      inp.value = edit ? D().name : '';
      $('#nm-title').textContent = edit ? 'Change your name' : 'Welcome to Tile Tile';
      $('#nm-text').textContent = edit ? 'This name appears on your card and in shared links.' : 'Four calm puzzles, endless levels. What should we call you?';
      $('#name-cancel').hidden = !edit;
      $('#name-go span').textContent = edit ? 'Save' : 'Let\'s play';
      this.valid();
      m.hidden = false;
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 350);
    },
    valid: function () { var ok = this.clean($('#name-input').value).length >= 1; $('#name-go').disabled = !ok; return ok; }
  };
  $('#name-input').addEventListener('input', function () { Name.valid(); });
  $('#name-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!Name.valid()) return;
    D().name = Name.clean($('#name-input').value); Store.save();
    $('#modal-name').hidden = true; $('#name-input').blur();
    renderHome(); if ($('#set-name')) $('#set-name').textContent = D().name;
    var cb = Name.cb; Name.cb = null; if (cb) cb();
  });
  $('#name-cancel').addEventListener('click', function () { if (!D().name) return; $('#modal-name').hidden = true; Name.cb = null; });

  /* ---- Settings ---- */
  function renderSettings() {
    var s = D().settings;
    $('#set-name').textContent = D().name;
    $('#set-sound').checked = s.sound; $('#set-haptics').checked = s.haptics; $('#set-numbers').checked = s.numbers;
    $('#set-safe').checked = Safe.on; $('#set-safeanim').checked = s.safeAnim; $('#set-frequent').checked = s.frequent; $('#set-splash').checked = s.splash; $('#set-lessmo').checked = s.lessmo;
    Array.prototype.forEach.call(document.querySelectorAll('#set-safebreak button'), function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === s.safeBreak); });
    Array.prototype.forEach.call(document.querySelectorAll('#set-limit button'), function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === s.limitH); });
    $('#bk-group').hidden = !Backup.kind(); $('#set-backup').checked = Backup.on();
    $('#bk-where').textContent = Backup.kind() ? Backup.where() + (Backup.on() && D().bk.at ? ' · saved ' + new Date(D().bk.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '') : '';
    $('#set-tips').checked = s.tips;
    $('#safe-note').textContent = 'A calm, locked mode: only the puzzles work — no hints, skips, sharing, ads or settings. Back needs 4 taps, and a short break comes every ' + s.safeBreak + ' minutes. Turning it off asks a quick question. Handy when you lend your phone, too.';
    Amb.btn();
    Array.prototype.forEach.call(document.querySelectorAll('#set-theme button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === s.theme); });
    $('#row-haptics').hidden = !canVibrate;
    $('#set-solved').textContent = D().solved;
    var m = Math.floor(Limits.played / 60), H = CFG.hints;
    $('#session-note').textContent = 'This session: ' + m + ' min. Break reminders come at ' + (s.frequent ? '30, 60, 90, ' : '90, ') + '120 and 150 minutes. Today: ' + fmtDur(Today.total()) + ' — puzzles pause once at your daily limit (' + s.limitH + 'h); open the app again to keep playing. When all ' + H.max + ' hints are used they refill on their own: the first after ' + H.firstMinutes + ' min, then one every ' + H.nextMinutes + ' min.' + (Store.persistent ? '' : ' Progress can\'t be saved in this browser mode.');
    $('#btn-install').hidden = isStandalone() || NATIVE || ELECTRON;
    $('#about').textContent = CFG.appName + ' ' + CFG.version + ' · Free · No tracking · Works offline';
    resetArm = false; $('#btn-reset span').textContent = 'Reset all progress';
  }
  $('#btn-settings').addEventListener('click', function () { this.blur(); renderSettings(); openSheet('sheet-settings'); });
  $('#set-safe').addEventListener('change', function () {
    if (this.checked) { closeSheet(true); Safe.turnOn(); }
    else { this.checked = true; Safe.turnOff(); }
  });
  $('#set-safeanim').addEventListener('change', function () { D().settings.safeAnim = this.checked; Store.save(); });
  $('#set-frequent').addEventListener('change', function () { D().settings.frequent = this.checked; Store.save(); renderSettings(); });
  $('#set-splash').addEventListener('change', function () { D().settings.splash = this.checked; Store.save(); });
  $('#set-lessmo').addEventListener('change', function () { D().settings.lessmo = this.checked; Store.save(); applyMotion(); });
  $('#set-tips').addEventListener('change', function () { D().settings.tips = this.checked; Store.save(); });
  $('#set-limit').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; D().settings.limitH = +b.getAttribute('data-v'); Store.save(); Limits.recheck(); renderSettings(); renderHome(); });
  $('#btn-stats').addEventListener('click', function () { Stats.open(); });
  $('#hello-sub').addEventListener('click', function () { if (Safe.on) return; Stats.open(); });
  $('#warn-row').addEventListener('click', function () { TimeInfo.show(); });
  $('#g-warn').addEventListener('click', function () { TimeInfo.show(); });
  $('#tm-ok').addEventListener('click', function () { TimeInfo.close(); });
  $('#tm-rest').addEventListener('click', function () { TimeInfo.close(); if (screen === 'game') Play.exit(); });
  $('#set-safebreak').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; D().settings.safeBreak = +b.getAttribute('data-v'); Store.save(); renderSettings(); });
  $('#btn-sounds').addEventListener('click', function () { closeSheet(true); openSounds(); });
  $('#btn-safe').addEventListener('click', function () { this.blur(); if (Safe.on) Safe.block(); else Safe.turnOn(); });
  Array.prototype.forEach.call(document.querySelectorAll('.amb-btn'), function (b) { b.addEventListener('click', function () { this.blur(); openSounds(); }); });
  $('#btn-name').addEventListener('click', function () { if (Safe.on) return; closeSheet(true); Name.ask(null, true); });
  $('#set-sound').addEventListener('change', function () { D().settings.sound = this.checked; Store.save(); if (this.checked) Sfx.play('tap'); });
  $('#set-haptics').addEventListener('change', function () { D().settings.haptics = this.checked; Store.save(); buzz(10); });
  $('#set-numbers').addEventListener('change', function () { D().settings.numbers = this.checked; Store.save(); requestDraw(); });
  $('#set-theme').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    D().settings.theme = b.getAttribute('data-v'); Store.save(); applyTheme(); renderSettings();
  });
  $('#link-products').href = CFG.products;
  $('#link-feedback').href = 'mailto:' + CFG.feedbackEmail + '?subject=' + encodeURIComponent('Tile Tile feedback');
  var resetArm = false, resetT = 0;
  $('#btn-reset').addEventListener('click', function () {
    if (Safe.on) return;
    var label = this.querySelector('span');
    if (!resetArm) { resetArm = true; label.textContent = 'Tap again to erase all progress'; clearTimeout(resetT); resetT = setTimeout(function () { resetArm = false; label.textContent = 'Reset all progress'; }, 3500); return; }
    resetArm = false; Store.reset(); Backup.now(); renderSettings(); renderHome(); toast('Progress reset');
  });
  // export / import
  $('#btn-export').addEventListener('click', function () {
    var txt = Store.exportText(), name = 'TileTile-progress-' + today() + '.tiletile';
    var Sh = plugin('Share'), Fs = plugin('Filesystem');
    if (Sh && Fs) {
      Fs.writeFile({ path: name, data: txt, directory: 'CACHE', encoding: 'utf8' }).then(function (r) { return Sh.share({ title: 'Tile Tile progress', files: [r.uri], dialogTitle: 'Save your progress' }); })
        .catch(function () { shareText('Tile Tile progress', txt, ''); });
      return;
    }
    var blob = new Blob([txt], { type: 'text/plain' }), file = null;
    try { file = new File([blob], name, { type: 'text/plain' }); } catch (e) {}
    if (IOS && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Tile Tile progress' }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('Progress saved as ' + name, '💾', 3200);
  });
  $('#btn-import').addEventListener('click', function () { $('#import-input').click(); });
  $('#import-input').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    if (f.size > 2000000) { toast('That file is too big to be a Tile Tile save'); return; }
    var rd = new FileReader();
    rd.onload = function () {
      try { Store.importText(rd.result); $('#modal-name').hidden = true; applyTheme(); renderSettings(); renderHome(); Backup.later(); toast('Progress imported. Welcome back, ' + D().name + '!', '✅', 3200); }
      catch (e) { toast('That file isn\'t a Tile Tile save, or it was changed', '⚠️', 3500); }
    };
    rd.onerror = function () { toast('Could not read that file'); };
    rd.readAsText(f);
  });

  /* ---- Safe copy: after 100 puzzles, ask to keep a copy of the progress on the device itself ----
     Desktop apps (Windows, Mac, Linux): a file in Documents/Tile Tile (Mac: ~/Library/Application Support/Tile Tile Backup).
       It stays when the app is removed, and a new install loads it by itself.
     Android / iPhone apps: a file in Documents/TileTile (Android) or the app's Documents (iPhone). On Android the app is also
       in Android's own backup (Google), which brings the progress back by itself when the app is installed again.
       After a reinstall Android won't let the app read the old file on its own, so "Restore your progress" opens it in one tap.
     Website: browsers can't do this — you get a backup file to save instead (Settings → Export). */
  var Backup = {
    FILE: 'TileTile-progress.tiletile', ASK_AT: [100, 300, 1000], t: 0,
    kind: function () {
      if (window.ttDesktop && window.ttDesktop.backup && typeof window.ttDesktop.backup.write === 'function') return 'desktop';
      var Fs = NATIVE && !IOS && plugin('Filesystem');
      if (Fs && typeof Fs.writeFile === 'function' && typeof Fs.readFile === 'function') return 'native';   // (iPhone: the app's own folder goes with the app, so iPhone saves a file to Files / iCloud Drive instead)
      return '';
    },
    where: function () {
      var k = this.kind();
      if (k === 'desktop') return window.ttDesktop.platform === 'darwin' ? 'Application Support › Tile Tile Backup' : 'Documents › Tile Tile';
      if (k === 'native') return 'Documents › TileTile';
      return '';
    },
    write: function (txt) {
      var k = this.kind(); if (!k) return Promise.reject(new Error('none'));
      try {
      if (k === 'desktop') return Promise.resolve(window.ttDesktop.backup.write(txt)).then(function (ok) { if (!ok) throw new Error('write'); });
      var Fs = plugin('Filesystem');
      return Promise.resolve(Fs.writeFile({ path: 'TileTile/' + this.FILE, data: txt, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true }));
      } catch (e) { return Promise.reject(e); }
    },
    read: function () {
      var k = this.kind();
      try {
        if (k === 'desktop') return Promise.resolve(window.ttDesktop.backup.read()).then(function (s) { return typeof s === 'string' ? s : ''; });
        if (k === 'native') return Promise.resolve(plugin('Filesystem').readFile({ path: 'TileTile/' + this.FILE, directory: 'DOCUMENTS', encoding: 'utf8' })).then(function (r) { return (r && typeof r.data === 'string') ? r.data : ''; });
      } catch (e) { return Promise.reject(e); }
      return Promise.resolve('');
    },
    // Android 9–10 need the storage permission to write in Documents (newer phones don't ask)
    permit: function () {
      var Fs = plugin('Filesystem');
      if (this.kind() !== 'native' || !Fs || !Fs.checkPermissions) return Promise.resolve(true);
      return Fs.checkPermissions().then(function (p) {
        if (!p || p.publicStorage === 'granted') return true;
        return Fs.requestPermissions().then(function (q) { return !q || q.publicStorage === 'granted'; });
      }).catch(function () { return true; });
    },
    on: function () { return !!this.kind() && !!D().settings.backup; },
    now: function () {
      clearTimeout(this.t); if (!this.on() || DEMO) return Promise.resolve(false);
      return this.write(Store.exportText()).then(function () { D().bk.at = Date.now(); Store.save(); return true; }).catch(function () { return false; });
    },
    later: function () { var self = this; clearTimeout(this.t); if (this.on()) this.t = setTimeout(function () { self.now(); }, 2500); },
    // the question comes once you've solved 100 puzzles (and again at 300 and 1,000 if you said "Not now")
    maybeAsk: function () {
      var d = D(), n = d.bk.ask;
      if (DEMO || Safe.on || d.settings.backup || n >= this.ASK_AT.length || d.solved < this.ASK_AT[n]) return false;
      if (Limits.modal || sheetOpen || modalOpen() || screen !== 'home') return false;
      var k = this.kind();
      $('#bk-text').textContent = k
        ? 'You\'ve solved ' + d.solved + ' puzzles, ' + (d.name || 'friend') + '! Allow Tile Tile to keep a copy of your progress on this ' + (k === 'desktop' ? 'computer' : 'device') + ' (' + this.where() + '). If the app is ever removed and installed again, your progress comes back.'
        : 'You\'ve solved ' + d.solved + ' puzzles, ' + (d.name || 'friend') + '! ' + (NATIVE ? 'Save a copy of your progress to Files or iCloud Drive, so it comes back even if the app is removed' : 'Your progress lives in this browser. Save a backup file now, so clearing the browser never loses it') + ' (later: Settings → Export progress).';
      $('#bk-allow').textContent = k ? 'Allow' : 'Save backup file';
      $('#modal-backup').hidden = false; blurAll();
      return true;
    },
    answer: function (yes) {
      var d = D(), self = this; d.bk.ask = Math.max(d.bk.ask + 1, this.ASK_AT.filter(function (a) { return d.solved >= a; }).length);
      $('#modal-backup').hidden = true; Store.save();
      if (!yes) { if (d.bk.ask < this.ASK_AT.length) toast('No problem — you can turn it on any time in Settings.', 'ℹ️', 3000); return; }
      if (!this.kind()) { $('#btn-export').click(); return; }
      this.permit().then(function (ok) {
        if (!ok) { toast('Storage access was not allowed — you can use Settings → Export progress instead.', '⚠️', 4200); return; }
        d.settings.backup = true; Store.save();
        self.now().then(function (done) {
          if (done) toast('Done! Your progress is kept safe on this device.', '✅', 3400);
          else { d.settings.backup = false; Store.save(); toast('Could not save here — use Settings → Export progress instead.', '⚠️', 4200); }
          renderSettings();
        });
      });
    },
    // a fresh install (no progress yet) quietly looks for a safe copy and loads it
    restoreOnStart: function () {
      var self = this;
      try {
        if (DEMO || !this.kind() || D().solved > 0) return;
        this.read().then(function (txt) { if (txt) self.load(txt, true); }).catch(function () {});
      } catch (e) {}
    },
    load: function (txt, quiet) {
      var before = Store.exportText();
      try { Store.importText(txt); } catch (e) { if (!quiet) toast('That file isn\'t a Tile Tile save, or it was changed', '⚠️', 3500); return false; }
      if (D().solved <= 0) { try { Store.importText(before); } catch (e) {} if (!quiet) toast('That copy has no progress in it yet.'); return false; }
      $('#modal-name').hidden = true; applyTheme(); applyMotion(); renderSettings(); renderHome(); Amb.btn(); Safe.apply();
      toast('Welcome back, ' + (D().name || 'friend') + '! Your progress is back — ' + D().solved + ' puzzles solved.', '✅', 4200);
      return true;
    }
  };
  $('#bk-allow').addEventListener('click', function () { Backup.answer(true); });
  $('#bk-later').addEventListener('click', function () { Backup.answer(false); });
  $('#set-backup').addEventListener('change', function () {
    var on = this.checked, el = this;
    if (!on) { D().settings.backup = false; Store.save(); renderSettings(); return; }
    Backup.permit().then(function (ok) {
      if (!ok) { el.checked = false; toast('Storage access was not allowed.', '⚠️'); return; }
      D().settings.backup = true; Store.save();
      Backup.now().then(function (done) { if (!done) { D().settings.backup = false; Store.save(); toast('Could not save on this device.', '⚠️'); } renderSettings(); });
    });
  });
  // "Played before? Restore your progress" on the welcome card: the safe copy if there is one, otherwise pick a file
  $('#name-restore').addEventListener('click', function () {
    Backup.read().then(function (txt) { if (!txt || !Backup.load(txt)) $('#import-input').click(); }).catch(function () { $('#import-input').click(); });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) Backup.now(); });

  /* ---- Install ---- */
  var deferredPrompt = null;
  function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', function () { deferredPrompt = null; toast('Installed'); });
  // "Install app" (Settings and the pop-up) opens the download page at its install section,
  // which picks the right app for this device (Windows, Mac, Linux, Android, iPhone, iPad, Chromebook).
  function installUrl(from) { return CFG.downloadUrl + '?from=' + from + '#download'; }
  function openInstall(from) {
    var u = installUrl(from), w = null;
    try { w = window.open(u, '_blank'); if (w) w.opener = null; } catch (e) {}   // ('noopener' would make open() return null)
    if (!w) location.href = u;
  }
  function deviceName() {
    var ua = navigator.userAgent, pl = navigator.platform || '';
    if (/android/i.test(ua)) return 'Android';
    if (/iPad/.test(ua) || (pl === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iPad';
    if (/iPhone|iPod/.test(ua)) return 'iPhone';
    if (/CrOS/.test(ua)) return 'Chromebook';
    if (/Win/.test(pl || ua)) return 'Windows';
    if (/Mac/.test(pl || ua)) return 'Mac';
    if (/Linux/.test(pl || ua)) return 'Linux';
    return 'this device';
  }
  $('#btn-install').addEventListener('click', function () { closeSheet(true); openInstall('settings'); });
  // A friendly pop-up after a few solved levels, only in the website version (not the store / desktop apps,
  // not when it's already installed or added to the Home Screen). At most 4 times, 15 levels apart.
  var InstallAsk = {
    session: 0, shown: false,
    can: function () { return !NATIVE && !ELECTRON && !DEMO && !isStandalone() && !Safe.on && !!D().name && !(DEBUG && /noinvite/.test(location.search)); },
    maybe: function () {
      var d = D(), i = d.inst;
      if (!this.can() || this.shown || this.session < 2 || d.solved < 3 || i.n >= 4 || (i.n && d.solved - i.at < 15)) return;
      if (Limits.modal || sheetOpen || modalOpen()) return;
      this.show();
    },
    show: function () {
      var dn = deviceName(), ios = dn === 'iPhone' || dn === 'iPad';
      $('#inst-title').textContent = 'Get Tile Tile for ' + dn;
      $('#inst-text').textContent = ios
        ? 'Add it to your Home Screen: it opens full screen, works offline and feels just like an app.'
        : 'The app opens full screen, works offline and starts in a tap — free, no account.';
      $('#inst-go span').textContent = ios ? 'Show me how' : 'Install the app';
      this.shown = true; D().inst.n++; D().inst.at = D().solved; Store.save();
      $('#modal-install').hidden = false; Sfx.play('pop');
    },
    close: function () { $('#modal-install').hidden = true; }
  };
  $('#inst-go').addEventListener('click', function () { InstallAsk.close(); openInstall('popup'); });
  $('#inst-later').addEventListener('click', function () { InstallAsk.close(); });

  /* ================= TICKER ================= */
  setInterval(function () {
    Limits.checkDay();
    if (screen === 'game' && Play.ctrl && Play.mode !== 'view') Play.tools();
    var playing = Play.ctrl && !Play.won && Play.mode !== 'view' && !Play.skipping;
    if (Limits.kidCounting()) { Limits.kidTick(); Today.add(Play.id); if (playing) { Play.time++; Play.stats(); if (Play.time % 10 === 0) Play.persist(); } return; }
    if (DEMO) { if (playing && screen === 'game' && !document.hidden && !sheetOpen) { Play.time++; Play.stats(); } return; }
    if (!Limits.counting()) return;
    Today.add(Play.id); Limits.tick();
    if (Play.ctrl && !Play.won && Play.mode !== 'view') { Play.time++; Play.stats(); Coach.check(Play.time); if (Play.time % 10 === 0) Play.persist(); }
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) Play.persistNow(); });
  window.addEventListener('pagehide', function () { Play.persistNow(); });

  /* ================= START ================= */
  // SVG icons for static markup (data-i="name"): icon tiles get the icon inside, buttons and list items get it in front
  Array.prototype.forEach.call(document.querySelectorAll('[data-i]'), function (el) {
    var h = ico(el.getAttribute('data-i'));
    if (/modal-ic|sq|bt-ic|score-ic/.test(el.className)) el.innerHTML = h; else el.insertAdjacentHTML('afterbegin', h);
  });
  applyTheme(); applyMotion();
  if (D().settings.safe) window.__relayNotice = true;   // no pop-ups in Safe Play
  Bank.refresh('hints'); Bank.refresh('peeks'); Bank.refresh('solves'); Store.save();
  Safe.apply(); Amb.btn();
  Backup.restoreOnStart();
  var NOPOP = /[?&]noinvite=1/.test(location.search);   // (automated checks: no pop-ups by themselves)
  setTimeout(function () { if (!NOPOP) Backup.maybeAsk(); }, 3500);
  // opening animation (like Tune Tune): the logo pops, then the screen opens from the middle
  (function () {
    var sp = $('#splash'); if (!sp) return;
    var off = DEMO || !D().settings.splash || lessMotion() || /[?&]nosplash=1/.test(location.search);   // (nosplash: for automated checks)
    if (off) { sp.remove(); return; }
    setTimeout(function () { sp.classList.add('open'); }, 1150);
    setTimeout(function () { sp.remove(); }, 2000);
  })();
  if (Ads) { try { Ads.init(CFG.ads, { pause: function (on) { Pause.ad = !!on; }, home: $('#ad-home') }); Ads.screen(Safe.on ? 'safe' : 'home'); } catch (e) { Ads = null; } }
  if (Store.tampered()) setTimeout(function () { toast('Your saved progress looked changed, so it was reset to keep things fair.', '⚠️', 4500); }, 800);
  var deep = (location.search.match(/[?&]play=(slide|connect|roll|loop)-(\d{1,9})/) || []);
  if (deep[1]) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  // a shared level opens only when you've reached it; otherwise you get your current level and a note
  function startDeep() {
    if (!deep[1]) return;
    var id = deep[1], l = E.clampLevel(deep[2]), g = Store.g(id); deep = [];
    if (l <= g.max) { Play.open(id, l); return; }
    Play.open(id, g.level);
    var left = l - g.max;
    $('#lk2-title').textContent = GAMES[id].name + ' level ' + l + ' is locked';
    $('#lk2-text').textContent = 'Finish ' + left + ' more ' + GAMES[id].name + ' level' + (left === 1 ? '' : 's') + ' to unlock it. Here\'s your current level — let\'s get there!';
    $('#modal-locked').hidden = false;
  }
  $('#lk2-ok').addEventListener('click', function () { $('#modal-locked').hidden = true; });
  $('#lk2-go').addEventListener('click', function () { $('#modal-locked').hidden = true; toast('Challenge accepted! One level at a time.', '🏁', 2600); });
  if (DEMO) Play.open(DEMO, 1);
  else if (!D().name) Name.ask(startDeep); else startDeep();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !DEBUG && !NATIVE && !ELECTRON && !DEMO) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  if (DEBUG) {
    window.TT = {
      Store: Store, Play: Play, Limits: Limits, Backup: Backup, shareLevel: shareLevel, Today: Today, Stats: Stats, World: World, TimeInfo: TimeInfo, renderHome: renderHome, Engine: E, Bank: Bank, CFG: CFG, InstallAsk: InstallAsk, makePicture: makePicture, sceneOf: sceneOf, Rotate: Rotate, installUrl: installUrl, Badges: Badges, Safe: Safe, Gate: Gate, Amb: Amb, starOf: starOf, setStar: setStar, appLink: appLink,
      solve: function () { if (Play.ctrl) Play.ctrl.debugSolve(); },
      open: function (id, l, mode) { var g = Store.g(id); if (l > g.max) { g.max = l; g.solvedN = Math.max(g.solvedN, l - 1 - g.used); } Play.open(id, l, mode); },
      tick: function (n) { for (var i = 0; i < n; i++) { Limits.checkDay(); if (Limits.kidCounting()) { Limits.kidTick(); Today.add(Play.id); } else if (Limits.counting()) { Today.add(Play.id); Limits.tick(); Play.time++; Coach.check(Play.time); } } Play.stats(); },
      view: View, drawCard: drawCard, themes: THEMES, themeById: themeById
    };
  }
})();
