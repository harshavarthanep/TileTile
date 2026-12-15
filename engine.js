/* Tile Tile — level engine
 * Every level is generated from a seed made of the game name + level number.
 * Same level number = same puzzle on every device. Different number = different puzzle.
 * Every puzzle is built from a solved state, so it is always solvable. Levels never run out.
 */
(function (root, factory) {
  var E = factory();
  if (typeof module === 'object' && module.exports) module.exports = E;
  else root.Engine = E;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var N = 1, E = 2, S = 4, W = 8;
  // [bit, dRow, dCol, oppositeBit]
  var DIRS = [[N, -1, 0, S], [E, 0, 1, W], [S, 1, 0, N], [W, 0, -1, E]];
  var OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };
  var DI = { 1: 0, 2: 1, 4: 2, 8: 3 };
  var MAX_LEVEL = 999999999;

  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return h >>> 0;
  }
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seedFor(game, level) { return hashStr('tile-tile/' + game + '/' + level); }
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function shuffleArr(r, a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clampLevel(l) {
    l = Math.floor(Number(l));
    if (!isFinite(l) || l < 1) return 1;
    return Math.min(l, MAX_LEVEL);
  }
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
  function bits(m) { var c = 0; while (m) { c += m & 1; m >>= 1; } return c; }
  function nb(idx, d, rows, cols) {
    var r = Math.floor(idx / cols), c = idx % cols;
    var nr = r + DIRS[d][1], nc = c + DIRS[d][2];
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return -1;
    return nr * cols + nc;
  }
  function dirBetween(a, b, cols) {
    var ar = Math.floor(a / cols), ac = a % cols, br = Math.floor(b / cols), bc = b % cols;
    if (br === ar - 1 && bc === ac) return N;
    if (br === ar + 1 && bc === ac) return S;
    if (br === ar && bc === ac + 1) return E;
    if (br === ar && bc === ac - 1) return W;
    return 0;
  }
  function adjacent(a, b, cols) { return dirBetween(a, b, cols) !== 0; }

  /* ---------------- SLIDE (picture sliding puzzle) ---------------- */
  var PICS = [
    ['🦊', 'Fox'], ['🐼', 'Panda'], ['🐨', 'Koala'], ['🦁', 'Lion'], ['🐯', 'Tiger'], ['🐸', 'Frog'],
    ['🐙', 'Octopus'], ['🦉', 'Owl'], ['🐢', 'Turtle'], ['🐳', 'Whale'], ['🦋', 'Butterfly'], ['🐝', 'Bee'],
    ['🐧', 'Penguin'], ['🦒', 'Giraffe'], ['🐘', 'Elephant'], ['🦜', 'Parrot'], ['🐬', 'Dolphin'], ['🦔', 'Hedgehog'],
    ['🦩', 'Flamingo'], ['🐰', 'Bunny'], ['🐶', 'Puppy'], ['🐱', 'Kitten'], ['🦄', 'Unicorn'], ['🐞', 'Ladybug'],
    ['🦀', 'Crab'], ['🐠', 'Fish'], ['🦓', 'Zebra'], ['🐻', 'Bear'],
    ['🌻', 'Sunflower'], ['🌵', 'Cactus'], ['🌴', 'Palm tree'], ['🍀', 'Clover'], ['🌷', 'Tulip'], ['🌹', 'Rose'],
    ['🌲', 'Pine tree'], ['🍄', 'Mushroom'], ['🌸', 'Blossom'], ['🪴', 'Potted plant'], ['🌳', 'Tree'], ['🌼', 'Daisy'],
    ['🍉', 'Watermelon'], ['🍓', 'Strawberry'], ['🍍', 'Pineapple'], ['🥑', 'Avocado'], ['🍩', 'Donut'], ['🍕', 'Pizza'],
    ['🧁', 'Cupcake'], ['🍒', 'Cherries'], ['🥕', 'Carrot'], ['🍋', 'Lemon'],
    ['🚀', 'Rocket'], ['🪐', 'Planet'], ['🌈', 'Rainbow'], ['⛵', 'Sailboat'], ['🎈', 'Balloon'], ['🏰', 'Castle'],
    ['🗻', 'Mountain'], ['🎸', 'Guitar'], ['🚲', 'Bicycle'], ['⏰', 'Clock'], ['🌙', 'Moon'], ['⭐', 'Star'],
    ['🎨', 'Paint palette'], ['🧩', 'Puzzle piece'], ['🚂', 'Train'], ['🎡', 'Ferris wheel']
  ];
  var picOrder = null;
  function picFor(level) {
    if (!picOrder) {
      picOrder = PICS.map(function (_, i) { return i; });
      shuffleArr(makeRng(hashStr('tile-tile/pictures')), picOrder);
    }
    var idx = picOrder[(level - 1) % PICS.length];
    return { i: idx, e: PICS[idx][0], name: PICS[idx][1] };
  }
  function slideSize(level) { return level <= 8 ? 3 : level <= 40 ? 4 : level <= 150 ? 5 : 6; }
  function slideSolved(t) { for (var i = 0; i < t.length; i++) if (t[i] !== i) return false; return true; }
  function slideLevel(level) {
    level = clampLevel(level);
    var r = makeRng(seedFor('slide', level));
    var n = slideSize(level), cells = n * n, B = cells - 1;
    var tiles = []; for (var i = 0; i < cells; i++) tiles.push(i);
    var blank = B, prev = -1;
    function step() {
      var opts = [];
      for (var d = 0; d < 4; d++) { var q = nb(blank, d, n, n); if (q >= 0 && q !== prev) opts.push(q); }
      var q2 = opts[Math.floor(r() * opts.length)];
      tiles[blank] = tiles[q2]; tiles[q2] = B; prev = blank; blank = q2;
    }
    var steps = level <= 3 ? 3 + level * 3 : Math.min(cells * 30, 30 + level * 5);
    for (var s = 0; s < steps; s++) step();
    var guard = 0; while (slideSolved(tiles) && guard++ < 200) step();
    return { game: 'slide', level: level, n: n, tiles: tiles, pic: picFor(level), hue: Math.floor(r() * 360), deco: Math.floor(r() * 1e9) };
  }

  /* ---------------- ROLL (slide blocks to build a path for the ball) ---------------- */
  function rollSize(level) { return level <= 15 ? 4 : level <= 70 ? 5 : 6; }
  function genPath(r, n, T) {
    var cells = n * n;
    for (var attempt = 0; attempt < 40; attempt++) {
      var start = Math.floor(r() * cells);
      var used = new Uint8Array(cells), path = [start]; used[start] = 1;
      var budget = 5000;
      var dfs = function (c) {
        if (path.length === T) return true;
        if (--budget < 0) return false;
        var ds = shuffleArr(r, [0, 1, 2, 3]);
        for (var k = 0; k < 4; k++) {
          var q = nb(c, ds[k], n, n);
          if (q < 0 || used[q]) continue;
          used[q] = 1; path.push(q);
          if (dfs(q)) return true;
          path.pop(); used[q] = 0;
          if (budget < 0) return false;
        }
        return false;
      };
      if (dfs(start)) return path;
    }
    return null;
  }
  function rollTrace(grid, n) {
    var cells = n * n, s = -1, i;
    for (i = 0; i < cells; i++) if (grid[i].k === 'start') { s = i; break; }
    if (s < 0) return { ok: false, path: [] };
    var out = [s], cur = s, d = grid[s].m;
    for (var g = 0; g < cells + 2; g++) {
      if (bits(d) !== 1) return { ok: false, path: out };
      var q = nb(cur, DI[d], n, n);
      if (q < 0) return { ok: false, path: out };
      var t = grid[q], o = OPP[d];
      if (!(t.m & o)) return { ok: false, path: out };
      out.push(q);
      if (t.k === 'end') return { ok: true, path: out };
      if (t.k === 'start') return { ok: false, path: out };
      var nd = t.m & ~o;
      if (!nd || bits(nd) !== 1) return { ok: false, path: out };
      d = nd; cur = q;
    }
    return { ok: false, path: out };
  }
  var PIPES = [5, 10, 3, 6, 12, 9];
  function rollLevel(level) {
    level = clampLevel(level);
    var r = makeRng(seedFor('roll', level));
    var n = rollSize(level), cells = n * n;
    var maxLen = Math.floor(cells * 0.62);
    for (var attempt = 0; attempt < 30; attempt++) {
      var T = Math.max(3, Math.min(maxLen, 4 + Math.floor(Math.sqrt(level) * 1.6) + ri(r, 0, 2)));
      var path = null;
      while (!path && T >= 3) { path = genPath(r, n, T); if (!path) T--; }
      if (!path) continue;
      var grid = new Array(cells), sol = {}, i, j;
      for (i = 0; i < cells; i++) grid[i] = null;
      for (i = 0; i < path.length; i++) {
        var c = path[i], m = 0;
        if (i > 0) m |= dirBetween(c, path[i - 1], n);
        if (i < path.length - 1) m |= dirBetween(c, path[i + 1], n);
        var k = i === 0 ? 'start' : i === path.length - 1 ? 'end' : 'pipe';
        grid[c] = { k: k, m: m, fx: k !== 'pipe', st: false };
        if (k === 'pipe') sol[c] = m;
      }
      var free = [];
      for (i = 0; i < cells; i++) if (!grid[i]) free.push(i);
      shuffleArr(r, free);
      var blank = free[0];
      grid[blank] = { k: 'empty', m: 0, fx: false, st: false };
      // stone blocks are fixed in place (like the start and the goal); the rest are loose pipes
      for (j = 1; j < free.length; j++) {
        grid[free[j]] = r() < 0.2 ? { k: 'block', m: 0, fx: true, st: false } : { k: 'pipe', m: PIPES[ri(r, 0, 5)], fx: false, st: false };
      }
      var interior = path.slice(1, -1);
      var order = shuffleArr(r, interior.slice());
      var bolts = level < 12 ? 0 : Math.min(3, 1 + Math.floor((level - 12) / 50));
      bolts = Math.min(bolts, Math.max(0, interior.length - 3));
      for (j = 0; j < bolts; j++) grid[order[j]].fx = true;
      // every loose tile must stay reachable by the empty slot: free up stones that wall part of the board off
      for (var fix = 0; fix < cells; fix++) {
        var seen = new Uint8Array(cells), qq = [blank], cut = -1; seen[blank] = 1;
        while (qq.length) { var cc = qq.pop(); for (var dd = 0; dd < 4; dd++) { var nn = nb(cc, dd, n, n); if (nn >= 0 && !seen[nn] && !grid[nn].fx) { seen[nn] = 1; qq.push(nn); } } }
        for (i = 0; i < cells && cut < 0; i++) {
          if (grid[i].fx || seen[i]) continue;
          // an unreachable loose tile: open the nearest stone next to the reachable area
          for (var s2 = 0; s2 < cells && cut < 0; s2++) {
            if (grid[s2].k !== 'block') continue;
            for (dd = 0; dd < 4; dd++) { nn = nb(s2, dd, n, n); if (nn >= 0 && seen[nn]) { cut = s2; break; } }
          }
          if (cut < 0) cut = -2;
        }
        if (cut === -1 || cut === -2) {
          // tiles the empty slot can never reach can't move anyway: show them as fixed so nobody tries
          for (i = 0; i < cells; i++) if (!grid[i].fx && !seen[i]) grid[i].fx = true;
          break;
        }
        grid[cut] = { k: 'pipe', m: PIPES[ri(r, 0, 5)], fx: false, st: false };
      }
      var movable = order.slice(bolts), nStars = Math.min(3, movable.length);
      for (j = 0; j < nStars; j++) grid[movable[j]].st = true;
      for (i = 0; i < cells; i++) grid[i].id = i;

      // Shuffle by walking the empty slot backwards: always solvable.
      var b = blank, prev = -1, walk = [blank];
      var step = function () {
        var opts = [], alt = [];
        for (var d = 0; d < 4; d++) {
          var q = nb(b, d, n, n);
          if (q < 0 || grid[q].fx) continue;
          if (q === prev) alt.push(q); else opts.push(q);
        }
        if (!opts.length) opts = alt;
        if (!opts.length) return false;
        var q2 = opts[Math.floor(r() * opts.length)];
        var t = grid[q2]; grid[q2] = grid[b]; grid[b] = t; prev = b; b = q2; walk.push(b);
        return true;
      };
      var steps = level <= 5 ? 3 + level * 2 : Math.min(14 + level * 2, 40 + cells * 4);
      for (j = 0; j < steps; j++) if (!step()) break;
      var guard = 0;
      while (rollTrace(grid, n).ok && guard++ < 300) if (!step()) break;
      if (rollTrace(grid, n).ok) continue; // could not scramble, try a new layout
      return { game: 'roll', level: level, n: n, grid: grid, sol: sol, path: path, stars: nStars, walk: walk };
    }
    throw new Error('roll generation failed ' + level);
  }

  /* ---------------- LOOP (rotate tiles to close every loop) ---------------- */
  function loopDims(level) {
    return { cols: Math.min(7, 4 + Math.floor((level - 1) / 30)), rows: Math.min(10, 5 + Math.floor((level - 1) / 18)) };
  }
  function loopSolved(m, rows, cols) {
    for (var i = 0; i < m.length; i++) {
      for (var d = 0; d < 4; d++) {
        var has = (m[i] & DIRS[d][0]) !== 0, q = nb(i, d, rows, cols);
        if (q < 0) { if (has) return false; }
        else if (has !== ((m[q] & DIRS[d][3]) !== 0)) return false;
      }
    }
    return true;
  }
  function loopLevel(level) {
    level = clampLevel(level);
    var r = makeRng(seedFor('loop', level));
    var dm = loopDims(level), rows = dm.rows, cols = dm.cols, cells = rows * cols;
    var p = Math.min(0.66, 0.46 + level * 0.002);
    var sol, i;
    for (var a = 0; a < 60; a++) {
      sol = []; for (i = 0; i < cells; i++) sol.push(0);
      for (i = 0; i < cells; i++) {
        var rr = Math.floor(i / cols), cc = i % cols;
        if (cc < cols - 1 && r() < p) { sol[i] |= E; sol[i + 1] |= W; }
        if (rr < rows - 1 && r() < p) { sol[i] |= S; sol[i + cols] |= N; }
      }
      var filled = 0; for (i = 0; i < cells; i++) if (sol[i]) filled++;
      if (filled >= cells * 0.62) break;
    }
    var cur = sol.map(function (m) { var x = m, k = Math.floor(r() * 4); for (var j = 0; j < k; j++) x = rot(x); return x; });
    var guard = 0;
    while (loopSolved(cur, rows, cols) && guard++ < cells) {
      var idx = Math.floor(r() * cells);
      if (rot(cur[idx]) !== cur[idx]) cur[idx] = rot(cur[idx]);
    }
    if (loopSolved(cur, rows, cols)) {
      for (i = 0; i < cells; i++) if (rot(cur[i]) !== cur[i]) { cur[i] = rot(cur[i]); break; }
    }
    return { game: 'loop', level: level, rows: rows, cols: cols, sol: sol, cur: cur };
  }

  /* ---------------- CONNECT (join same-colour dots, fill every dot) ---------------- */
  function connectSize(level) { return level <= 10 ? 4 : level <= 30 ? 5 : level <= 70 ? 6 : level <= 140 ? 7 : level <= 260 ? 8 : 9; }
  var CONNECT_COLORS = { 4: 4, 5: 5, 6: 6, 7: 7, 8: 9, 9: 10 };
  function hamPath(r, n) {
    var cells = n * n, p = [], rr, k;
    for (rr = 0; rr < n; rr++) for (k = 0; k < n; k++) p.push(rr * n + (rr % 2 === 0 ? k : n - 1 - k));
    var iters = cells * cells * 2;
    for (var it = 0; it < iters; it++) {
      if (r() < 0.5) p.reverse();
      var end = p[0], second = p[1];
      var q = nb(end, Math.floor(r() * 4), n, n);
      if (q < 0 || q === second) continue;
      var i = p.indexOf(q);
      for (var a = 0, b = i - 1; a < b; a++, b--) { var t = p[a]; p[a] = p[b]; p[b] = t; }
    }
    return p;
  }
  function connectLevel(level) {
    level = clampLevel(level);
    var r = makeRng(seedFor('connect', level));
    var n = connectSize(level), cells = n * n, k = CONNECT_COLORS[n];
    var best = null;
    for (var attempt = 0; attempt < 12; attempt++) {
      var p = hamPath(r, n), lens = [], j;
      for (j = 0; j < k; j++) lens.push(3);
      for (var u = 0; u < cells - 3 * k; u++) lens[Math.floor(r() * k)]++;
      var segs = [], pos = 0;
      for (j = 0; j < k; j++) { segs.push(p.slice(pos, pos + lens[j])); pos += lens[j]; }
      var bad = 0;
      for (j = 0; j < k; j++) if (adjacent(segs[j][0], segs[j][segs[j].length - 1], n)) bad++;
      if (!best || bad < best.bad) best = { segs: segs, bad: bad };
      if (bad === 0) break;
    }
    var colors = shuffleArr(r, Array.from({ length: k }, function (_, i) { return i; }));
    var dots = best.segs.map(function (s, j) { return { a: s[0], b: s[s.length - 1], c: colors[j] }; });
    var sol = best.segs.map(function (s) { return s.slice(); });
    return { game: 'connect', level: level, n: n, dots: dots, sol: sol };
  }


  /* ---------------- HINT SOLVERS ---------------- */
  // Moves the empty slot with a breadth-first search over (empty, tracked tiles) positions inside the
  // free cells. Other tiles are interchangeable. Returns the cells to tap, in order (tap = that tile slides into the gap).
  function bfsPlace(n, blankPos, tracked, goals, blocked) {
    var cells = n * n, free = [], fi = new Int32Array(cells), i, k = tracked.length;
    for (i = 0; i < cells; i++) { fi[i] = -1; if (!blocked[i]) { fi[i] = free.length; free.push(i); } }
    var F = free.length; if (fi[blankPos] < 0) return null;
    for (i = 0; i < k; i++) if (fi[tracked[i]] < 0 || fi[goals[i]] < 0) return null;
    var size = Math.pow(F, k + 1); if (size > 3000000) return null;
    var prev = new Int32Array(size).fill(-1), tap = new Int16Array(size);
    function enc(b, ps) { var c = 0; for (var j = k - 1; j >= 0; j--) c = c * F + ps[j]; return c * F + b; }
    var startPs = tracked.map(function (p) { return fi[p]; }), goalPs = goals.map(function (p) { return fi[p]; });
    var s0 = enc(fi[blankPos], startPs);
    var done = function (ps) { for (var j = 0; j < k; j++) if (ps[j] !== goalPs[j]) return false; return true; };
    if (done(startPs)) return [];
    prev[s0] = s0;
    var queue = new Int32Array(size), qh = 0, qt = 0; queue[qt++] = s0;
    var ps = new Array(k);
    while (qh < qt) {
      var s = queue[qh++], x = s, b = x % F; x = (x - b) / F;
      for (var j = 0; j < k; j++) { ps[j] = x % F; x = (x - ps[j]) / F; }
      var bp = free[b];
      for (var d = 0; d < 4; d++) {
        var q = nb(bp, d, n, n); if (q < 0 || fi[q] < 0) continue;
        var qf = fi[q], np = ps.slice();
        for (j = 0; j < k; j++) if (np[j] === qf) np[j] = b;
        var ns = enc(qf, np);
        if (prev[ns] !== -1) continue;
        prev[ns] = s; tap[ns] = q;
        if (done(np)) {
          var out = [], c = ns;
          while (c !== s0) { out.push(tap[c]); c = prev[c]; }
          return out.reverse();
        }
        queue[qt++] = ns;
      }
    }
    return null;
  }
  function slideGroups(n) {
    var G = [], r, c;
    for (r = 0; r < n - 2; r++) { for (c = 0; c < n - 2; c++) G.push([r * n + c]); G.push([r * n + n - 2, r * n + n - 1]); }
    r = n - 2;
    for (c = 0; c < n - 2; c++) G.push([r * n + c, (r + 1) * n + c]);
    G.push([r * n + n - 2, r * n + n - 1, (r + 1) * n + n - 2]);
    return G;
  }
  // Slide hint: the taps that put the next `count` tiles in place (in reading order, puzzle-solver style).
  function slideHint(tiles, n, count) {
    count = count || 2;
    var t = tiles.slice(), cells = n * n, B = cells - 1, blocked = new Uint8Array(cells), moves = [], placed = 0;
    var groups = slideGroups(n);
    for (var g = 0; g < groups.length && placed < count; g++) {
      var grp = groups[g], inPlace = grp.every(function (p) { return t[p] === p; });
      if (!inPlace) {
        var pos = grp.map(function (id) { return t.indexOf(id); });
        var path = bfsPlace(n, t.indexOf(B), pos, grp, blocked);
        if (!path) break;
        for (var m = 0; m < path.length; m++) { var b = t.indexOf(B); t[b] = t[path[m]]; t[path[m]] = B; }
        moves = moves.concat(path); placed += grp.length;
      }
      grp.forEach(function (p) { blocked[p] = 1; });
    }
    return moves;
  }
  // Roll hint: the taps that bring ONE correct piece into the next wrong cell of the solution path.
  function rollPrefix(grid, L) {
    var c = 0;
    for (var i = 1; i < L.path.length - 1; i++) { var p = L.path[i]; if (grid[p].k === 'pipe' && grid[p].m === L.sol[p]) c++; else break; }
    return c;
  }
  // log = the cells the player tapped since the level started (hints included), oldest first.
  function rollHint(grid, n, L, log) {
    var cells = n * n, path = L.path, prefix = new Uint8Array(cells), target = -1, i;
    for (i = 1; i < path.length - 1; i++) {
      var c = path[i];
      if (grid[c].k === 'pipe' && grid[c].m === L.sol[c]) { prefix[c] = 1; continue; }
      target = c; break;
    }
    if (target < 0) return { taps: [], cell: -1 };
    var need = L.sol[target], blank = -1;
    for (i = 0; i < cells; i++) if (grid[i].k === 'empty') blank = i;
    function attempt(lockPrefix) {
      var blocked = new Uint8Array(cells), best = null;
      for (var j = 0; j < cells; j++) if (grid[j].fx || (lockPrefix && prefix[j])) blocked[j] = 1;
      for (j = 0; j < cells; j++) {
        var t = grid[j];
        if (j === target || blocked[j] || t.k !== 'pipe' || t.m !== need) continue;
        var p = bfsPlace(n, blank, [j], [target], blocked);
        if (p && (!best || p.length < best.length)) best = p;
      }
      return best;
    }
    var taps = attempt(true);
    if (taps) return { taps: taps, cell: target };
    // The correct pieces wall off the one we need: retrace the player's moves and the level's shuffle
    // (always leads to the solution) until one more piece of the path is right.
    if (Array.isArray(log) && L.walk) {
      var g = L.grid.slice(), e = L.walk[L.walk.length - 1], before = [];
      for (i = 0; i < log.length; i++) {
        var p = log[i]; if (!adjacent(e, p, n) || g[p].fx) { before = null; break; }
        before.push(e); var tt = g[p]; g[p] = g[e]; g[e] = tt; e = p;
      }
      var same = !!before; if (same) for (i = 0; i < cells; i++) if (g[i].id !== grid[i].id) { same = false; break; }
      if (same) {
        var seq = before.reverse().concat(L.walk.slice(0, -1).reverse());
        var cur = grid.slice(), seen = {}, states = [cur.map(function (t) { return t.id; }).join(',')], moves = [];
        seen[states[0]] = 0; e = blank;
        for (i = 0; i < seq.length; i++) {
          var q = seq[i]; var t2 = cur[q]; cur[q] = cur[e]; cur[e] = t2; e = q;
          var key = cur.map(function (t) { return t.id; }).join(',');
          if (seen[key] != null) { var cut = seen[key]; for (var z = cut + 1; z < states.length; z++) delete seen[states[z]]; moves.length = cut; states.length = cut + 1; }
          else { moves.push(q); states.push(key); seen[key] = moves.length; }
        }
        var start = rollPrefix(grid, L), sim = grid.slice(), out = [];
        e = blank;
        for (i = 0; i < moves.length; i++) {
          var m = moves[i], t3 = sim[m]; sim[m] = sim[e]; sim[e] = t3; e = m; out.push(m);
          if (rollPrefix(sim, L) > start || rollTrace(sim, n).ok) return { taps: out, cell: target };
        }
      }
    }
    taps = attempt(false);
    return taps ? { taps: taps, cell: target } : null;
  }

  // Full solutions (used when a level is skipped: the game shows how it's solved)
  function slideSolve(tiles, n) { return slideHint(tiles, n, n * n); }
  function rollSolve(grid, n, L, log) {
    var g = grid.slice(), lg = (log || []).slice(), taps = [], k = 0;
    while (!rollTrace(g, n).ok && k++ < 80) {
      var h = rollHint(g, n, L, lg); if (!h || !h.taps.length) break;
      for (var i = 0; i < h.taps.length; i++) {
        var p = h.taps[i], e = -1;
        for (var j = 0; j < g.length; j++) if (g[j].k === 'empty') { e = j; break; }
        var t = g[e]; g[e] = g[p]; g[p] = t; lg.push(p); taps.push(p);
      }
    }
    return rollTrace(g, n).ok ? taps : null;
  }
  function level(game, lv) {
    if (game === 'slide') return slideLevel(lv);
    if (game === 'roll') return rollLevel(lv);
    if (game === 'loop') return loopLevel(lv);
    if (game === 'connect') return connectLevel(lv);
    throw new Error('unknown game ' + game);
  }

  return {
    N: N, E: E, S: S, W: W, DIRS: DIRS, OPP: OPP, DI: DI, MAX_LEVEL: MAX_LEVEL,
    hashStr: hashStr, makeRng: makeRng, clampLevel: clampLevel, rot: rot, bits: bits, nb: nb,
    dirBetween: dirBetween, adjacent: adjacent,
    slideLevel: slideLevel, slideSolved: slideSolved, rollLevel: rollLevel, rollTrace: rollTrace,
    loopLevel: loopLevel, loopSolved: loopSolved, connectLevel: connectLevel, level: level,
    slideHint: slideHint, rollHint: rollHint, bfsPlace: bfsPlace, slideSolve: slideSolve, rollSolve: rollSolve,
    PICS: PICS
  };
});
