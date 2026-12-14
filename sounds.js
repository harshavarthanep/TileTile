/* Tile Tile — nature sounds, made on the device (no files, no internet), mixable.
   Same approach as Tune Tune's background sounds: iPhone/iPad play through an audio element
   (works in Silent mode), other devices mix with Web Audio. */
(function () {
  'use strict';
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var LIST = [
    ['rain', 'Rain', '🌧️'], ['storm', 'Thunderstorm', '⛈️'], ['wind', 'Wind', '🍃'], ['waves', 'Ocean waves', '🌊'],
    ['stream', 'River stream', '🏞️'], ['birds', 'Forest birds', '🐦'], ['night', 'Night crickets', '🦗'], ['fire', 'Campfire', '🔥']
  ];
  var S = {
    LIST: LIST, ctx: null, master: null, live: {}, dat: {}, bufs: {}, paused: false, onchange: null,
    engine: function () { return IOS || !(window.AudioContext || window.webkitAudioContext) ? 'el' : 'wa'; },
    supported: function () { return typeof Audio !== 'undefined' && !!(window.Blob && window.URL && URL.createObjectURL); },
    ensure: function () {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      if (!this.ctx || this.ctx.state === 'closed') {
        try { this.ctx = new C({ latencyHint: 'playback' }); } catch (e) { this.ctx = new C(); }
        this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state !== 'running' && !this.paused) { try { this.ctx.resume().catch(function () {}); } catch (e) {} }
      return true;
    },
    noise: function (n, kind) {
      var d = new Float32Array(n), b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (var i = 0; i < n; i++) {
        var w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.35;
        else if (kind === 'pink') { b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.1; b6 = w * 0.115926; }
        else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      }
      return d;
    },
    loopify: function (d, sr) { var f = Math.floor(sr * 0.25), n = d.length - f, o = new Float32Array(n), i; for (i = 0; i < n; i++) o[i] = d[i]; for (i = 0; i < f; i++) { var a = i / f; o[i] = d[i] * a + d[n + i] * (1 - a); } return o; },
    lowpass: function (d, sr, hz) { var a = 1 - Math.exp(-2 * Math.PI * hz / sr), y = 0; for (var i = 0; i < d.length; i++) { y += a * (d[i] - y); d[i] = y; } return d; },
    drops: function (d, sr, perSec, amp, decayMs) {
      var n = Math.floor(d.length / sr * perSec), dec = sr * decayMs / 1000;
      for (var k = 0; k < n; k++) {
        var at = Math.floor(Math.random() * d.length), a = amp * (0.3 + Math.random() * 0.7), len = Math.floor(dec * 5);
        for (var j = 0; j < len && at + j < d.length; j++) d[at + j] += a * (Math.random() * 2 - 1) * Math.exp(-j / dec);
      }
      return d;
    },
    data: function (k, sr) {
      var key = k + '@' + sr; if (this.dat[key]) return this.dat[key];
      var secs = k === 'waves' ? 16 : k === 'storm' ? 24 : k === 'birds' ? 20 : 10, n = Math.floor(sr * secs), d, i, j;
      if (k === 'rain') { d = this.noise(n, 'pink'); for (i = 0; i < n; i++) d[i] *= 0.8; this.drops(d, sr, 90, 0.22, 2.5); }
      else if (k === 'storm') {
        d = this.noise(n, 'pink'); for (i = 0; i < n; i++) d[i] *= 0.75; this.drops(d, sr, 120, 0.2, 2.5);
        var rum = this.lowpass(this.noise(n, 'white'), sr, 90);
        [0.22, 0.68].forEach(function (p, idx) {
          var at = Math.floor(n * p), len = Math.floor(sr * (5 + idx * 2)), atk = sr * 0.35;
          for (var q = 0; q < len && at + q < n; q++) { var env = q < atk ? q / atk : Math.exp(-(q - atk) / (sr * 1.6)); d[at + q] += rum[at + q] * env * 7; }
        });
      } else if (k === 'waves') {
        var br = this.noise(n, 'brown'), pk = this.lowpass(this.noise(n, 'pink'), sr, 2400); d = new Float32Array(n);
        for (i = 0; i < n; i++) { var ph = (i / n) * 2 * Math.PI * 2, e = 0.18 + 0.82 * Math.pow(Math.sin(ph / 2), 2), e2 = 0.05 + 0.6 * Math.pow(Math.max(0, Math.sin(ph / 2 - 0.35)), 4); d[i] = br[i] * e * 0.9 + pk[i] * e2 * 0.9; }
        return (this.dat[key] = [d]);
      } else if (k === 'wind') {
        var pw = this.noise(n, 'pink'), lp = 0, lp2 = 0; d = new Float32Array(n);
        for (i = 0; i < n; i++) {
          var t = i / sr, fc = 520 + 360 * Math.sin(2 * Math.PI * t / secs) + 140 * Math.sin(2 * Math.PI * 3 * t / secs), a = 1 - Math.exp(-2 * Math.PI * fc / sr);
          lp += a * (pw[i] - lp); lp2 += 0.02 * (lp - lp2); d[i] = (lp - lp2) * 2.4 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 2 * t / secs + 1));
        }
      } else if (k === 'stream') {
        // water running over stones: soft rushing bed + lots of tiny bubbles, gently swelling
        d = this.lowpass(this.noise(n, 'pink'), sr, 1700);
        for (i = 0; i < n; i++) d[i] *= 0.9 * (0.82 + 0.18 * Math.sin(2 * Math.PI * i / n * 3));
        this.drops(d, sr, 240, 0.07, 0.35); this.drops(d, sr, 60, 0.12, 0.9);
        var hp = 0; for (i = 0; i < n; i++) { hp += 0.05 * (d[i] - hp); d[i] = d[i] - hp * 0.5; }
      } else if (k === 'birds') {
        // a quiet forest bed with songbirds calling now and then
        d = this.lowpass(this.noise(n, 'pink'), sr, 900); for (i = 0; i < n; i++) d[i] *= 0.18;
        for (var c = 0.4; c < secs - 1; c += 0.7 + Math.random() * 2.2) {
          var notes = 2 + Math.floor(Math.random() * 5), base = 2400 + Math.random() * 2600, sweep = (Math.random() < 0.5 ? -1 : 1) * (300 + Math.random() * 1400);
          var gap = 0.05 + Math.random() * 0.07, amp = 0.05 + Math.random() * 0.07, pan = Math.random();
          for (var nt = 0; nt < notes; nt++) {
            var at2 = Math.floor((c + nt * (gap + 0.07)) * sr), len2 = Math.floor(sr * (0.05 + Math.random() * 0.08)), f0 = base * (1 + (Math.random() - 0.5) * 0.12), phase = 0;
            for (j = 0; j < len2 && at2 + j < n; j++) {
              var x = j / len2, f = f0 + sweep * x + 90 * Math.sin(2 * Math.PI * 32 * j / sr);
              phase += 2 * Math.PI * f / sr; d[at2 + j] += Math.sin(phase) * Math.sin(Math.PI * x) * amp * (0.6 + pan * 0.4);
            }
          }
        }
      } else if (k === 'fire') { d = this.lowpass(this.noise(n, 'brown'), sr, 700); for (i = 0; i < n; i++) d[i] *= 0.9; this.drops(d, sr, 7, 0.55, 0.6); this.drops(d, sr, 2, 0.8, 1.6); }
      else if (k === 'night') {
        d = this.noise(n, 'pink'); for (i = 0; i < n; i++) d[i] *= 0.06;
        [[4400, 0], [5100, 0.37]].forEach(function (hz) {
          for (var cc = hz[1]; cc < secs; cc += 0.95 + Math.random() * 0.4) for (var p = 0; p < 3; p++) {
            var at3 = Math.floor((cc + p * 0.06) * sr), len3 = Math.floor(sr * 0.028);
            for (var q = 0; q < len3 && at3 + q < n; q++) d[at3 + q] += Math.sin(2 * Math.PI * hz[0] * q / sr) * Math.sin(Math.PI * q / len3) * 0.09;
          }
        });
      } else d = this.noise(n, 'pink');
      var L = this.loopify(d, sr), R = new Float32Array(L.length), sh = Math.floor(sr * 0.011);
      for (i = 0; i < L.length; i++) R[i] = L[(i + sh) % L.length];
      return (this.dat[key] = [L, R]);
    },
    make: function (k) {
      if (this.bufs[k]) return this.bufs[k];
      var chs = this.data(k, this.ctx.sampleRate), b = this.ctx.createBuffer(chs.length, chs[0].length, this.ctx.sampleRate);
      chs.forEach(function (c, i) { if (b.copyToChannel) b.copyToChannel(c, i); else b.getChannelData(i).set(c); });
      return (this.bufs[k] = b);
    },
    wav: function (chs, sr, gain) {
      var ch = chs.length, n = chs[0].length, out = new DataView(new ArrayBuffer(44 + n * ch * 2));
      function W(o, str) { for (var i = 0; i < str.length; i++) out.setUint8(o + i, str.charCodeAt(i)); }
      W(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); W(8, 'WAVE'); W(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
      out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); W(36, 'data'); out.setUint32(40, n * ch * 2, true);
      var o = 44; for (var i = 0; i < n; i++) for (var c = 0; c < ch; c++) { var v = Math.max(-1, Math.min(1, chs[c][i] * gain)); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
      return new Blob([out], { type: 'audio/wav' });
    },
    gainOf: function (k, v) { return Math.max(0, Math.min(1, v)) * (k === 'birds' ? 2.4 : k === 'stream' ? 1.7 : k === 'night' ? 1.2 : 1); },
    elPlay: function (k, v) {
      var self = this, L = this.live[k]; if (!L) return Promise.resolve(false);
      var url = URL.createObjectURL(this.wav(this.data(k, 32000), 32000, this.gainOf(k, v) * 0.9)), el = new Audio();
      el.loop = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); el.src = url;
      var old = L.el, oldUrl = L.url;
      return el.play().then(function () {
        if (self.live[k] !== L) { el.pause(); URL.revokeObjectURL(url); return false; }
        try { if (old) { el.currentTime = Math.min(old.currentTime || 0, (el.duration || 9) - 0.5); old.pause(); URL.revokeObjectURL(oldUrl); } } catch (e) {}
        L.el = el; L.url = url; if (self.paused) el.pause(); return true;
      }).catch(function () { URL.revokeObjectURL(url); return false; });
    },
    waStart: function (k, v) {
      var c = this.ctx, src = c.createBufferSource(); src.buffer = this.make(k); src.loop = true;
      var g = c.createGain(), tail = src; g.gain.value = 0;
      if (k === 'rain' || k === 'storm') { var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 250; var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 8500; src.connect(hp); hp.connect(lp); tail = lp; }
      tail.connect(g); g.connect(this.master);
      src.start(0, Math.random() * Math.max(0, src.buffer.duration - 1));
      g.gain.setTargetAtTime(this.gainOf(k, v), c.currentTime, 0.6);
      return { g: g, nodes: [src], wa: true };
    },
    playing: function (k) { return !!this.live[k]; },
    count: function () { return Object.keys(this.live).length; },
    start: function (k, v) {
      var self = this;
      if (this.live[k] || !this.supported()) return;
      if (this.engine() === 'el') { var L = this.live[k] = { el: null }; this.elPlay(k, v).then(function (ok) { if (!ok && self.live[k] === L) { delete self.live[k]; if (self.onchange) self.onchange('fail'); } }); return; }
      if (!this.ensure()) return;
      try { var b = this.ctx.createBuffer(1, 1, 22050), u = this.ctx.createBufferSource(); u.buffer = b; u.connect(this.ctx.destination); u.start(0); } catch (e) {}
      this.live[k] = this.waStart(k, v);
      // if Web Audio stays stuck on this device, switch that sound to the audio-element way
      var t0 = this.ctx.currentTime;
      setTimeout(function () {
        var cur = self.live[k]; if (!cur || !cur.wa || self.paused) return;
        if (!(self.ctx && self.ctx.state === 'running' && self.ctx.currentTime > t0 + 0.3)) {
          self.stop(k, true); var L2 = self.live[k] = { el: null };
          self.elPlay(k, v).then(function (ok) { if (!ok && self.live[k] === L2) { delete self.live[k]; if (self.onchange) self.onchange('fail'); } });
        }
      }, 1600);
    },
    volume: function (k, v) {
      var L = this.live[k]; if (!L) return;
      if (L.wa) { try { L.g.gain.setTargetAtTime(this.gainOf(k, v), this.ctx.currentTime, 0.15); } catch (e) {} }
      else if (L.el) { clearTimeout(L.vt); var self = this; L.vt = setTimeout(function () { self.elPlay(k, v); }, 250); }
    },
    stop: function (k, quiet) {
      var L = this.live[k]; if (!L) return; delete this.live[k];
      if (L.el) { try { L.el.pause(); L.el.removeAttribute('src'); L.el.load(); URL.revokeObjectURL(L.url); } catch (e) {} }
      if (L.wa) {
        var self = this;
        try { L.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25); } catch (e) {}
        setTimeout(function () { L.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); try { L.g.disconnect(); } catch (e) {} }, quiet ? 0 : 1200);
      }
    },
    stopAll: function () { var self = this; Object.keys(this.live).forEach(function (k) { self.stop(k); }); },
    // the app is in the background: stay silent (saves battery), pick up again on return
    pause: function () {
      this.paused = true;
      if (this.ctx && this.ctx.state === 'running') { try { this.ctx.suspend(); } catch (e) {} }
      var live = this.live; Object.keys(live).forEach(function (k) { if (live[k].el) try { live[k].el.pause(); } catch (e) {} });
    },
    resume: function () {
      this.paused = false;
      if (this.ctx && this.ctx.state !== 'running') { try { this.ctx.resume(); } catch (e) {} }
      var live = this.live; Object.keys(live).forEach(function (k) { if (live[k].el) try { live[k].el.play().catch(function () {}); } catch (e) {} });
    }
  };
  window.TTSounds = S;
})();
