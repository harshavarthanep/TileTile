/* Tile Tile — tiny QR code maker (byte mode, error correction M, versions 1–10). Written for Tile Tile, no libraries. */
(function (root, factory) {
  var Q = factory();
  if (typeof module === 'object' && module.exports) module.exports = Q; else root.TTQR = Q;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  var BLK = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  function rawModules(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if (v >= 7) r -= 36; } return r; }
  function dataCw(v) { return Math.floor(rawModules(v) / 8) - ECC[v] * BLK[v]; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function rsDivisor(deg) {
    var res = [], i, j; for (i = 0; i < deg - 1; i++) res.push(0); res.push(1);
    var r = 1;
    for (i = 0; i < deg; i++) { for (j = 0; j < res.length; j++) { res[j] = mul(res[j], r); if (j + 1 < res.length) res[j] ^= res[j + 1]; } r = mul(r, 2); }
    return res;
  }
  function rsRemainder(data, div) {
    var res = div.map(function () { return 0; });
    data.forEach(function (b) { var f = b ^ res.shift(); res.push(0); div.forEach(function (c, i) { res[i] ^= mul(c, f); }); });
    return res;
  }
  function utf8(s) { var u = unescape(encodeURIComponent(s)), out = []; for (var i = 0; i < u.length; i++) out.push(u.charCodeAt(i)); return out; }
  function alignPos(v, size) {
    if (v === 1) return [];
    var na = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, res = [6];
    for (var pos = size - 7; res.length < na; pos -= step) res.splice(1, 0, pos);
    return res;
  }
  function make(text) {
    var bytes = utf8(String(text)), v, i, j;
    for (v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCw(v) * 8) break;
    if (v > 10) throw new Error('QR text too long');
    var bb = [];
    function app(val, len) { for (var k = len - 1; k >= 0; k--) bb.push((val >>> k) & 1); }
    app(4, 4); app(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { app(b, 8); });
    var capBits = dataCw(v) * 8;
    app(0, Math.min(4, capBits - bb.length)); app(0, (8 - bb.length % 8) % 8);
    for (var pad = 0xEC; bb.length < capBits; pad ^= 0xEC ^ 0x11) app(pad, 8);
    var dcw = []; for (i = 0; i < bb.length; i += 8) { var x = 0; for (j = 0; j < 8; j++) x = (x << 1) | bb[i + j]; dcw.push(x); }
    var nb = BLK[v], be = ECC[v], raw = Math.floor(rawModules(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb);
    var blocks = [], div = rsDivisor(be), k = 0;
    for (i = 0; i < nb; i++) {
      var dat = dcw.slice(k, k + shortLen - be + (i < nShort ? 0 : 1)); k += dat.length;
      var ecc = rsRemainder(dat, div); if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var all = [];
    for (i = 0; i < blocks[0].length; i++) for (j = 0; j < blocks.length; j++) if (i !== shortLen - be || j >= nShort) all.push(blocks[j][i]);

    var size = v * 4 + 17, mods = [], fn = [];
    for (i = 0; i < size; i++) { mods.push([]); fn.push([]); for (j = 0; j < size; j++) { mods[i].push(false); fn[i].push(false); } }
    function setFn(x, y, d) { mods[y][x] = d; fn[y][x] = true; }
    for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var al = alignPos(v, size), n = al.length;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) setFn(al[i] + ax, al[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    }
    function drawFormat(mask) {
      var data = mask, rem = data, q; // error correction M = 00
      for (q = 0; q < 10; q++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412, b = function (t) { return ((bits >>> t) & 1) !== 0; };
      for (q = 0; q <= 5; q++) setFn(8, q, b(q));
      setFn(8, 7, b(6)); setFn(8, 8, b(7)); setFn(7, 8, b(8));
      for (q = 9; q < 15; q++) setFn(14 - q, 8, b(q));
      for (q = 0; q < 8; q++) setFn(size - 1 - q, 8, b(q));
      for (q = 8; q < 15; q++) setFn(8, size - 15 + q, b(q));
      setFn(8, size - 8, true);
    }
    drawFormat(0);
    if (v >= 7) {
      var vr = v; for (i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
      var vb = (v << 12) | vr;
      for (i = 0; i < 18; i++) { var bt = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); setFn(a, c, bt); setFn(c, a, bt); }
    }
    var bi = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var xx = right - j, up = ((right + 1) & 2) === 0, yy = up ? size - 1 - vert : vert;
        if (!fn[yy][xx] && bi < all.length * 8) { mods[yy][xx] = ((all[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }
    function maskBit(m, x, y) {
      switch (m) {
        case 0: return (x + y) % 2 === 0; case 1: return y % 2 === 0; case 2: return x % 3 === 0; case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0; default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function applyMask(m) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fn[y][x] && maskBit(m, x, y)) mods[y][x] = !mods[y][x]; }
    function penalty() {
      var p = 0, x, y, dark = 0;
      for (var pass = 0; pass < 2; pass++) for (y = 0; y < size; y++) {
        var run = 1, line = '';
        for (x = 0; x < size; x++) {
          var cur = pass ? mods[x][y] : mods[y][x]; line += cur ? '1' : '0';
          if (x > 0) { var prv = pass ? mods[x - 1][y] : mods[y][x - 1]; if (cur === prv) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
        }
        var at = 0; while ((at = line.indexOf('1011101', at)) >= 0) { if (line.substr(at - 4, 4) === '0000' || line.substr(at + 7, 4) === '0000') p += 40; at++; }
      }
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c0 = mods[y][x]; if (c0 === mods[y][x + 1] && c0 === mods[y + 1][x] && c0 === mods[y + 1][x + 1]) p += 3; }
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (mods[y][x]) dark++;
      var total = size * size; p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
      return p;
    }
    var best = 0, bestP = Infinity;
    for (var m = 0; m < 8; m++) { applyMask(m); drawFormat(m); var pp = penalty(); if (pp < bestP) { bestP = pp; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return { size: size, version: v, dark: function (x, y) { return mods[y][x]; } };
  }
  return { make: make };
});
