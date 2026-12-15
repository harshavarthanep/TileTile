/* Tile Tile — nature sounds you can mix.
   Real recordings (CC0 and Pixabay Content License, from the open-source Moodist project), made into soft, seamless,
   loudness-matched loops. Everything is kept quiet and peak-limited so no sound is harsh on small speakers.
   iPhone/iPad play through an audio element (works in Silent mode); other devices mix with Web Audio and a gentle
   compressor. Files load the first time a sound is played and are then kept for offline use. */
(function () {
  'use strict';
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var GROUPS = ['Rain', 'Water', 'Wind & woods', 'Creatures', 'Calm'];
  var LIST = [
    ['lightrain', 'Light rain', 'cloud-drizzle', 0], ['heavyrain', 'Heavy rain', 'cloud-rain', 0], ['thunder', 'Thunder', 'cloud-lightning', 0],
    ['leaves', 'Rain on leaves', 'leaf', 0], ['window', 'Rain on a window', 'app-window', 0], ['tent', 'Rain on a tent', 'tent', 0],
    ['waves', 'Ocean waves', 'waves', 1], ['river', 'River', 'waves-horizontal', 1], ['waterfall', 'Waterfall', 'waves-vertical', 1],
    ['drips', 'Cave drips', 'droplets', 1], ['underwater', 'Underwater', 'shell', 1], ['whale', 'Whale song', 'fish', 1],
    ['wind', 'Wind', 'wind', 2], ['trees', 'Wind in trees', 'trees', 2], ['jungle', 'Jungle', 'tree-palm', 2], ['fire', 'Campfire', 'flame', 2],
    ['birds', 'Birds', 'bird', 3], ['crickets', 'Night crickets', 'moon-star', 3], ['frogs', 'Frogs', 'frog', 3], ['owl', 'Owl', 'owl', 3],
    ['chimes', 'Wind chimes', 'bell', 4], ['bowl', 'Singing bowl', 'bowl', 4], ['purr', 'Cat purring', 'cat', 4], ['brown', 'Brown noise', 'audio-waveform', 4]
  ];
  var OLD = { rain: 'lightrain', storm: 'thunder', stream: 'river', night: 'crickets' };   // names used before 1.2
  function url(k) { return 'sounds/' + k + '.mp3'; }
  var S = {
    LIST: LIST, GROUPS: GROUPS, OLD: OLD, ctx: null, master: null, live: {}, dec: {}, paused: false, onchange: null, onstate: null,
    ids: function () { return LIST.map(function (x) { return x[0]; }); },
    engine: function () { return IOS || !(window.AudioContext || window.webkitAudioContext) ? 'el' : 'wa'; },
    supported: function () { return typeof Audio !== 'undefined' && !!(window.Blob && window.URL && URL.createObjectURL) && !!(window.AudioContext || window.webkitAudioContext); },
    ensure: function () {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      if (!this.ctx || this.ctx.state === 'closed') {
        try { this.ctx = new C({ latencyHint: 'playback' }); } catch (e) { this.ctx = new C(); }
        var comp = this.ctx.createDynamicsCompressor();   // keeps the mix gentle, even with many sounds on
        try { comp.threshold.value = -22; comp.knee.value = 12; comp.ratio.value = 6; comp.attack.value = 0.02; comp.release.value = 0.4; } catch (e) {}
        this.master = this.ctx.createGain(); this.master.gain.value = 0.85;
        this.master.connect(comp); comp.connect(this.ctx.destination);
      }
      if (this.ctx.state !== 'running' && !this.paused) { try { this.ctx.resume().catch(function () {}); } catch (e) {} }
      return true;
    },
    // volume slider (0…1) → loudness: a gentle curve, never full scale
    gainOf: function (k, v) { v = Math.max(0, Math.min(1, v)); return Math.pow(v, 1.6) * 0.9; },
    // ---------- loading ----------
    brownNoise: function (sr) {
      var n = Math.floor(sr * 12), d = new Float32Array(n), last = 0, i, a = 1 - Math.exp(-2 * Math.PI * 700 / sr), y = 0;
      for (i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; y += a * (last * 3.2 - y); d[i] = y; }
      var f = Math.floor(sr * 1.5), m = n - f, o = new Float32Array(m), rms = 0;
      for (i = 0; i < m; i++) o[i] = d[i];
      for (i = 0; i < f; i++) { var t = i / f * Math.PI / 2; o[i] = d[i] * Math.sin(t) + d[m + i] * Math.cos(t); }
      for (i = 0; i < m; i++) rms += o[i] * o[i]; rms = Math.sqrt(rms / m) || 1;
      for (i = 0; i < m; i++) o[i] *= 0.032 / rms;   // about -30 dBFS, like the recordings
      return o;
    },
    decodeWith: function (ab) {
      var C = window.AudioContext || window.webkitAudioContext, self = this;
      if (!this.dctx) { try { this.dctx = this.ctx || new C(); } catch (e) { return Promise.reject(e); } }
      return new Promise(function (res, rej) {
        try { var p = self.dctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); }
      });
    },
    load: function (k) {
      if (this.dec[k]) return this.dec[k];
      var self = this;
      if (k === 'brown') { var sr0 = (this.ctx && this.ctx.sampleRate) || 32000; this.dec[k] = Promise.resolve({ d: this.brownNoise(sr0), sr: sr0 }); return this.dec[k]; }
      var p = fetch(url(k)).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
        .then(function (ab) { return self.decodeWith(ab); })
        .then(function (buf) {
          var d = buf.getChannelData(0), n = d.length, a = 0, b = n, lim = Math.min(n >> 2, Math.floor(buf.sampleRate * 0.12));
          while (a < lim && Math.abs(d[a]) < 1e-4) a++;              // trim the coder's silent padding so the loop is seamless
          while (b > n - lim && Math.abs(d[b - 1]) < 1e-4) b--;
          return { d: d.slice(a, b), sr: buf.sampleRate };
        });
      p.catch(function () { delete self.dec[k]; });
      return (this.dec[k] = p);
    },
    wav: function (d, sr, gain) {
      var n = d.length, out = new DataView(new ArrayBuffer(44 + n * 2));
      function W(o, str) { for (var i = 0; i < str.length; i++) out.setUint8(o + i, str.charCodeAt(i)); }
      W(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); W(8, 'WAVE'); W(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
      out.setUint32(24, sr, true); out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); W(36, 'data'); out.setUint32(40, n * 2, true);
      for (var i = 0, o = 44; i < n; i++, o += 2) { var v = Math.max(-1, Math.min(1, d[i] * gain)); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
      return new Blob([out], { type: 'audio/wav' });
    },
    silent: function () { if (!this._sil) this._sil = URL.createObjectURL(this.wav(new Float32Array(800), 8000, 0)); return this._sil; },
    state: function (k) { var L = this.live[k]; return !L ? 'off' : L.ready ? 'on' : 'loading'; },
    tell: function (k) { if (this.onstate) try { this.onstate(k, this.state(k)); } catch (e) {} },
    fail: function (k, L, why) { if (this.live[k] !== L) return; this.stop(k, true); if (this.onchange) this.onchange(why || 'fail', k); this.tell(k); },
    // ---------- iPhone / iPad: audio element ----------
    elStart: function (k, v) {
      var self = this, el = new Audio(), L = this.live[k] = { el: el, url: null, ready: false };
      el.setAttribute('playsinline', ''); el.preload = 'auto'; el.loop = true;
      el.src = this.silent(); var u = el.play(); if (u && u.catch) u.catch(function () {});   // unlocks this element while we still have the tap
      this.load(k).then(function (s) {
        if (self.live[k] !== L) return;
        return self.elSet(k, L, s, v);
      }).catch(function () { self.fail(k, L, navigator.onLine === false ? 'offline' : 'fail'); });
    },
    elSet: function (k, L, s, v) {
      var self = this, el = L.el, at = 0;
      try { at = L.ready ? el.currentTime : Math.random() * (s.d.length / s.sr - 1); } catch (e) {}
      var u = URL.createObjectURL(this.wav(s.d, s.sr, this.gainOf(k, v))), old = L.url;
      el.loop = true; el.src = u; L.url = u;
      return el.play().then(function () {
        try { el.currentTime = Math.max(0, at); } catch (e) {}
        if (old) URL.revokeObjectURL(old);
        if (self.live[k] !== L) { el.pause(); return; }
        L.ready = true; if (self.paused) el.pause(); self.tell(k);
      }).catch(function () { self.fail(k, L); });
    },
    // ---------- other devices: Web Audio ----------
    waStart: function (k, v) {
      var self = this; if (!this.ensure()) return;
      try { var b0 = this.ctx.createBuffer(1, 1, 22050), u0 = this.ctx.createBufferSource(); u0.buffer = b0; u0.connect(this.ctx.destination); u0.start(0); } catch (e) {}
      var L = this.live[k] = { wa: true, ready: false, v: v };
      this.load(k).then(function (s) {
        if (self.live[k] !== L) return;
        var c = self.ctx, buf = c.createBuffer(1, s.d.length, s.sr);
        if (buf.copyToChannel) buf.copyToChannel(s.d, 0); else buf.getChannelData(0).set(s.d);
        var src = c.createBufferSource(), g = c.createGain(); src.buffer = buf; src.loop = true; g.gain.value = 0;
        src.connect(g); g.connect(self.master); src.start(0, Math.random() * Math.max(0, buf.duration - 1));
        g.gain.setTargetAtTime(self.gainOf(k, L.v), c.currentTime, 0.7);   // soft fade-in
        L.g = g; L.nodes = [src]; L.ready = true; self.tell(k);
        var t0 = c.currentTime;
        setTimeout(function () {   // Web Audio stuck on this device? use an audio element instead
          if (self.live[k] !== L || self.paused) return;
          if (!(c.state === 'running' && c.currentTime > t0 + 0.3)) { self.stop(k, true); self.elStart(k, L.v); }
        }, 1600);
      }).catch(function () { self.fail(k, L, navigator.onLine === false ? 'offline' : 'fail'); });
    },
    playing: function (k) { return !!this.live[k]; },
    count: function () { return Object.keys(this.live).length; },
    start: function (k, v) {
      if (this.live[k] || !this.supported()) return;
      if (this.engine() === 'el') this.elStart(k, v); else this.waStart(k, v);
      this.tell(k);
    },
    volume: function (k, v) {
      var L = this.live[k]; if (!L) return; L.v = v;
      if (L.wa) { if (L.g) try { L.g.gain.setTargetAtTime(this.gainOf(k, v), this.ctx.currentTime, 0.15); } catch (e) {} }
      else if (L.ready) { clearTimeout(L.vt); var self = this; L.vt = setTimeout(function () { self.load(k).then(function (s) { if (self.live[k] === L) self.elSet(k, L, s, v); }); }, 250); }
    },
    stop: function (k, quiet) {
      var L = this.live[k]; if (!L) return; delete this.live[k];
      if (L.el) { try { L.el.pause(); L.el.removeAttribute('src'); L.el.load(); if (L.url) URL.revokeObjectURL(L.url); } catch (e) {} }
      if (L.wa && L.g) {
        try { L.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); } catch (e) {}
        setTimeout(function () { L.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); try { L.g.disconnect(); } catch (e) {} }, quiet ? 0 : 1400);
      }
      this.tell(k);
    },
    stopAll: function () { var self = this; Object.keys(this.live).forEach(function (k) { self.stop(k); }); },
    // keep every sound for offline use (the service worker stores the files)
    saveAll: function (onp) {
      var ids = this.ids().filter(function (k) { return k !== 'brown'; }), i = 0, ok = 0;
      return new Promise(function (res) {
        (function next() {
          if (i >= ids.length) { res(ok === ids.length); return; }
          var k = ids[i++];
          fetch(url(k)).then(function (r) { if (r.ok) ok++; return r.arrayBuffer(); }).catch(function () {}).then(function () { if (onp) onp(i, ids.length); next(); });
        })();
      });
    },
    // the app is in the background: stay silent (saves battery), pick up again on return
    pause: function () {
      this.paused = true;
      if (this.ctx && this.ctx.state === 'running') { try { this.ctx.suspend(); } catch (e) {} }
      var live = this.live; Object.keys(live).forEach(function (k) { if (live[k].el) try { live[k].el.pause(); } catch (e) {} });
    },
    resume: function () {
      this.paused = false;
      if (this.ctx && this.ctx.state !== 'running') { try { this.ctx.resume(); } catch (e) {} }
      var live = this.live; Object.keys(live).forEach(function (k) { if (live[k].el && live[k].ready) try { live[k].el.play().catch(function () {}); } catch (e) {} });
    }
  };
  window.TTSounds = S;
})();
