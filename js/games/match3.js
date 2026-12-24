// «Три в ряд»: три котли, кожен складніший. Четвірка дає іскру (рядок і стовпець), п'ятірка – зірку (весь колір).
Games.match3 = function (task, C) {
  var T = CONTENT.match3, M = Games.match3, room = Stage.room, part = C.part(task, { level: 0, lives: CONTENT.lives, fails: 0, grid: null });
  if (part.level === undefined) part = State.data.parts[task.id] = { level: 0, lives: CONTENT.lives, fails: 0, grid: null };
  function fresh() { var l = T.levels[part.level]; part.goal = C.shuffle([0, 1, 2, 3, 4, 5].slice(0, l.kinds)).slice(0, l.goals.length); part.have = l.goals.map(function () { return 0; }); part.grid = M.fill(l.size, l.kinds); part.ooze = M.spill(l.size, l.ooze); part.moves = l.moves + part.fails * T.more; State.save(); }
  function finish(text) { C.finish(task); C.view('task'); C.intro(text, C.next, null, CONTENT.flow.next); }

  function play() {
    if (!part.grid) fresh();
    C.view('board'); var L = T.levels[part.level], N = L.size;
    var u = C.put('arena brewing'), head = C.make('div', 'plate head'), info = C.make('div', 'moves'), left = C.make('b'), goals = C.make('div', 'goals'), side = C.make('div', 'side'), box = C.make('div', 'grid'), tiles = [], cells = [], busy = false, pick = null, size = 60, g = part.grid.slice();
    info.appendChild(left); info.appendChild(C.make('span', '', T.moves_)); head.appendChild(info);
    part.goal.forEach(function (k) { var d = C.make('div', 'goal'); d.innerHTML = M.icon(k); d.setAttribute('aria-label', T.names[k]); d.appendChild(C.make('b')); goals.appendChild(d); });
    if (L.ooze) { var od = C.make('div', 'goal'); od.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 20q8-12 24-10t25 10q4 20-4 32-22 9-42 0Q4 38 8 20z" fill="#5fae3a"/><path d="M14 24q8-8 18-7" stroke="#d2ffa8" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="42" cy="38" r="5" fill="#8be05a"/><circle cx="25" cy="42" r="4" fill="#8be05a"/></svg>'; od.setAttribute('aria-label', T.ooze); od.appendChild(C.make('b')); goals.appendChild(od); }
    head.appendChild(goals); var candles = C.lives(part.lives); side.appendChild(candles);
    var hint = C.hint(CONTENT.prices.hint, function () { if (busy) return false; var m = M.moves(g, N, want())[0]; if (!m) return false; [m.a, m.b].forEach(function (i) { tiles[i].classList.remove('tip'); void tiles[i].offsetWidth; tiles[i].classList.add('tip'); }); });
    side.appendChild(hint); head.appendChild(side); u.appendChild(head); u.appendChild(box); flask(u);

    function want() { return part.goal.filter(function (k, i) { return part.have[i] < L.goals[i]; }); }
    function slime() { return part.ooze.reduce(function (s, n) { return s + n; }, 0); }
    function won() { return !want().length && !slime(); }
    function show() { left.textContent = part.moves; info.classList.toggle('low', part.moves <= 5); part.goal.forEach(function (k, i) { var d = goals.children[i], n = Math.min(L.goals[i], part.have[i]); d.lastChild.textContent = L.goals[i] - n || '✓'; d.classList.toggle('full', n >= L.goals[i]); }); if (L.ooze) { var o = goals.lastChild, s = slime(); o.lastChild.textContent = s || '✓'; o.classList.toggle('full', !s); } cells.forEach(function (c, i) { c.className = 'pit ooze' + part.ooze[i]; }); }
    function spot(el, i, row) { el.style.transform = 'translate(' + (i % N) * size + 'px,' + (row === undefined ? Math.floor(i / N) : row) * size + 'px)'; }
    function tile(k, i, row) { var e = C.make('div', 'tile'); paint(e, k); box.appendChild(e); spot(e, i, row); return e; }
    function paint(e, k) { e.innerHTML = M.icon(k % 10); e.dataset.k = k; e.classList.toggle('spark', k >= 10 && k < 20); e.classList.toggle('star', k >= 20); }
    function layout() { if (!box.isConnected) return window.removeEventListener('resize', layout); var a = u.getBoundingClientRect(), h = head.getBoundingClientRect(), beside = document.documentElement.classList.contains('short'), W = beside ? a.width - h.width - 90 : a.width - 40, H = beside ? a.height - 14 : a.bottom - h.bottom - 30; size = Math.floor(Math.min(W, H, 680) / N); box.style.width = box.style.height = size * N + 'px'; box.style.setProperty('--s', size + 'px'); cells.forEach(function (c, i) { spot(c, i); }); tiles.forEach(function (t, i) { if (t) spot(t, i); }); }
    cells = g.map(function () { var c = C.make('div', 'pit'); box.appendChild(c); return c; }); tiles = g.map(function (k, i) { return tile(k, i); }); layout(); window.addEventListener('resize', layout); show();

    function select(i) { if (pick !== null && tiles[pick]) tiles[pick].classList.remove('held'); pick = i; if (i !== null) tiles[i].classList.add('held'); }
    function near(a, b) { return Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1; }
    box.onpointerdown = function (e) {
      if (busy) return; e.preventDefault(); e.stopPropagation(); var r = box.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / size), y = Math.floor((e.clientY - r.top) / size), i = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N) return;
      if (pick !== null && near(pick, i)) { var p = pick; select(null); return swap(p, i); }
      select(i); Sound.play('swap'); var id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
      function move(v) { if (v.pointerId !== id) return; var dx = v.clientX - x0, dy = v.clientY - y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.38) return; off(v); var tx = x + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0), ty = y + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)); select(null); if (tx >= 0 && ty >= 0 && tx < N && ty < N) swap(i, ty * N + tx); }
      function off(v) { if (v.pointerId !== id) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, k) { window.removeEventListener(t, k ? off : move); }); }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off);
    };
    function flip(a, b) { var t = g[a]; g[a] = g[b]; g[b] = t; t = tiles[a]; tiles[a] = tiles[b]; tiles[b] = t; spot(tiles[a], a); spot(tiles[b], b); }
    function swap(a, b) {
      if (busy) return; busy = true; Sound.play('swap'); flip(a, b);
      // Обмін без трійки просто повертається й ходу не коштує
      C.later(230, function () { if (!M.find(g, N).length) { flip(a, b); C.later(230, function () { busy = false; }); return; } part.moves--; State.save(); show(); clear(b); });
    }
    function clear(at) {
      var s = M.burst(g, N, at); if (!s) return settle();
      Sound.play(s.big ? 'magic' : 'brew'); if (room && room.puff) room.puff(6 + s.gone.length * 2);
      s.gone.forEach(function (i) {
        var q = part.goal.indexOf(g[i] % 10); if (q >= 0) part.have[q]++; if (part.ooze[i]) part.ooze[i]--;
        var up = s.made[i]; if (up !== undefined) { g[i] = up; paint(tiles[i], up); return; }
        g[i] = -1; var t = tiles[i]; t.classList.add('gone'); tiles[i] = null; C.later(260, function () { t.remove(); });
      });
      State.save(); show();
      C.later(240, function () {
        for (var x = 0; x < N; x++) { var y = N - 1, k = N - 1, up = 0, i, j; for (; y >= 0; y--) { i = y * N + x; if (g[i] < 0) continue; j = k * N + x; if (j !== i) { g[j] = g[i]; g[i] = -1; tiles[j] = tiles[i]; tiles[i] = null; spot(tiles[j], j); } k--; }
          for (; k >= 0; k--) { j = k * N + x; up++; g[j] = Math.floor(Math.random() * L.kinds); tiles[j] = tile(g[j], j, -up); } }
        void box.offsetWidth; tiles.forEach(function (t, i) { spot(t, i); }); C.later(330, function () { clear(-1); });
      });
    }
    function settle() {
      part.grid = g.slice(); State.save();
      if (won()) {
        var c = L.coins; part.level++; part.fails = 0; part.grid = null; State.save(); Sound.play('fanfare'); if (room && room.puff) room.puff(60); C.earn(c, goals);
        return C.later(1500, function () { if (part.level >= T.levels.length) return finish(T.win); C.view('task'); C.intro(T.next[part.level], play); });
      }
      if (part.moves <= 0) {
        C.hurt(part); Sound.play('wrong'); if (part.lives <= 0) return C.later(700, function () { finish(T.out); });
        part.fails++; fresh(); return C.later(700, function () { C.view('task'); C.intro(T.fail + ' ' + part.moves + '.', play, null, T.again); });
      }
      if (!M.moves(g, N).length) { g = part.grid = M.fill(N, L.kinds); State.save(); tiles.forEach(function (t) { t.remove(); }); tiles = g.map(function (k, i) { return tile(k, i, -1); }); void box.offsetWidth; tiles.forEach(function (t, i) { spot(t, i); }); Sound.play('magic'); C.toast(T.shuffle); }
      busy = false;
    }
    // Синя колба: чіпати не можна, тому хочеться
    function flask(u) { var b = C.make('button', 'flask'), n = 0; b.setAttribute('aria-label', T.flask); b.innerHTML = '<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M23 6h14v20l17 36q4 14-10 14H16Q2 76 6 62l17-36z" fill="rgba(190,220,255,.28)" stroke="#d6e8ff" stroke-width="3"/><path d="M15 50h30l6 13q2 9-7 9H16q-9 0-7-9z" fill="#2f7bff"/><circle cx="24" cy="60" r="3" fill="#bfe0ff"/><circle cx="35" cy="55" r="2" fill="#bfe0ff"/><circle cx="38" cy="65" r="2.500" fill="#bfe0ff"/><rect x="20" y="2" width="20" height="7" rx="3" fill="#9a6838"/></svg>'; b.onclick = function () { C.toast(T.flaskSay[n++ % T.flaskSay.length]); Sound.play('brew'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (room && room.puff) room.puff(14); }; u.appendChild(b); }
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.level >= T.levels.length) return finish(T.win);
  C.view('task'); if (part.grid) play(); else C.intro(part.level ? T.next[part.level] : T.intro, play);
};

/* Правила поля окремо від малюнка. Число в клітинці: вид 0–5, +10 іскра, +20 зірка. */
(function (M) {
  function runs(g, N) { // усі ряди з трьох і більше однакових
    var out = []; function line(at, len, step) { for (var i = 0; i < len;) { var k = g[at + i * step], j = i + 1; while (j < len && k >= 0 && g[at + j * step] >= 0 && g[at + j * step] % 10 === k % 10) j++; if (k >= 0 && j - i >= 3) { var c = []; for (var q = i; q < j; q++) c.push(at + q * step); out.push(c); } i = j; } }
    for (var n = 0; n < N; n++) { line(n * N, N, 1); line(n, N, N); } return out;
  }
  M.find = function (g, N) { var h = {}; runs(g, N).forEach(function (r) { r.forEach(function (i) { h[i] = 1; }); }); return Object.keys(h).map(Number); };
  // Один вибух: що зникає (gone), що з'являється (made), чи був особливий
  M.burst = function (g, N, at) {
    var rs = runs(g, N); if (!rs.length) return null; var hit = {}, made = {}, big = false, queue = [];
    function add(i) { if (!hit[i] && g[i] >= 0) { hit[i] = 1; if (g[i] >= 10) queue.push(i); } }
    rs.forEach(function (r) { r.forEach(add); }); while (queue.length) { var i = queue.shift(), k = g[i]; big = true; if (k >= 20) g.forEach(function (v, j) { if (v >= 0 && v % 10 === k % 10) add(j); }); else for (var q = 0; q < N; q++) { add(Math.floor(i / N) * N + q); add(q * N + i % N); } }
    rs.forEach(function (r) { if (r.length < 4) return; var p = r.indexOf(at) >= 0 ? at : r[Math.floor(r.length / 2)]; if (g[p] < 10) made[p] = g[p] % 10 + (r.length > 4 ? 20 : 10); });
    return { gone: Object.keys(hit).map(Number), made: made, big: big };
  };
  M.moves = function (g, N, want) { // усі можливі ходи, найкорисніші перші
    var out = [], q = g.slice(); function test(a, b) { var t = q[a]; q[a] = q[b]; q[b] = t; var h = M.burst(q, N, b); if (h) out.push({ a: a, b: b, n: h.gone.reduce(function (s, i) { return s + (want && want.indexOf(q[i] % 10) < 0 ? 0.3 : 1); }, 0) + Object.keys(h.made).length * 2 }); t = q[a]; q[a] = q[b]; q[b] = t; }
    for (var i = 0; i < N * N; i++) { if (i % N < N - 1) test(i, i + 1); if (i < N * (N - 1)) test(i, i + N); } return out.sort(function (a, b) { return b.n - a.n; });
  };
  M.fill = function (N, kinds) { var g; do { g = []; for (var i = 0; i < N * N; i++) { do { g[i] = Math.floor(Math.random() * kinds); } while ((i % N > 1 && g[i] === g[i - 1] && g[i] === g[i - 2]) || (i >= 2 * N && g[i] === g[i - N] && g[i] === g[i - 2 * N])); } } while (!M.moves(g, N).length); return g; };
  // Слиз: кілька плям, подекуди у два шари
  M.spill = function (N, n) { var o = [], i; for (i = 0; i < N * N; i++) o.push(0); var left = n, guard = 0; while (left > 0 && guard++ < 999) { i = Math.floor(Math.random() * N * N); var by = [i - 1, i + 1, i - N, i + N].some(function (j) { return o[j]; }); if (o[i] >= 2 || (o[i] === 0 && left < n && !by && Math.random() < 0.7) || (o[i] === 1 && Math.random() < 0.6)) continue; o[i]++; left--; } return o; };
  var ART = [
    '<path d="M32 5l15 17-6 33H23l-6-33z" fill="#8f5cf0"/><path d="M32 5l15 17-15 5z" fill="#c9a8ff"/><path d="M32 5L17 22l15 5z" fill="#ead9ff"/><path d="M17 22l15 5-3 28h-6z" fill="#a877f7"/><path d="M47 22l-15 5 3 28h6z" fill="#6a3ac4"/><path d="M12 34l8 7-2 15H9L6 42zM52 34l-8 7 2 15h9l3-14z" fill="#7a48dc"/>',
    '<path d="M32 59C10 46 8 24 32 5c24 19 22 41 0 54z" fill="#3fa650"/><path d="M32 5c24 19 22 41 0 54z" fill="#247a3a"/><path d="M32 12v46M32 26l-11-7M32 26l11-7M32 38l-13-8M32 38l13-8M32 49l-9-6M32 49l9-6" stroke="#c4f0a4" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
    '<path d="M24 34h16l3 20q-11 8-22 0z" fill="#fff1d6"/><path d="M33 34h7l3 20q-5 4-10 4z" fill="#e2c9a0"/><path d="M5 34C6 14 20 6 32 6s26 8 27 28q-27 9-54 0z" fill="#dc3428"/><path d="M36 6c13 2 22 10 23 28q-9 3-18 4 4-16-5-32z" fill="#a81e1a"/><circle cx="21" cy="20" r="5" fill="#fff"/><circle cx="37" cy="14" r="3.500" fill="#fff"/><circle cx="44" cy="27" r="4.500" fill="#fff"/><circle cx="29" cy="30" r="3" fill="#fff"/>',
    '<path d="M14 20L6 13M13 34H4M15 46l-8 8M50 20l8-7M51 34h9M49 46l8 8" stroke="#7a4a0c" stroke-width="4" stroke-linecap="round"/><ellipse cx="32" cy="37" rx="19" ry="22" fill="#e8a820"/><path d="M32 15a19 22 0 0 1 0 44z" fill="#b87610"/><path d="M18 21q14-22 28 0-14 9-28 0z" fill="#7a4a0c"/><path d="M32 24v35M18 38q14 6 28 0" stroke="#7a4a0c" stroke-width="2.600" fill="none"/><path d="M20 29q4-6 9-6" stroke="#fff3b8" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
    '<path d="M54 6C28 6 12 24 12 46l-6 12 5 2 6-11C42 48 56 32 54 6z" fill="#eaf6f8"/><path d="M54 6C52 32 40 46 17 49L34 28z" fill="#8fd0d8"/><path d="M9 58L46 15M22 42l-1-14M30 33V19M22 42l15-2M31 32l15-3" stroke="#3d8c98" stroke-width="2.400" fill="none" stroke-linecap="round"/>',
    '<g fill="#ff8fc0"><ellipse cx="32" cy="15" rx="10" ry="13"/><ellipse cx="49" cy="27" rx="13" ry="10"/><ellipse cx="42" cy="47" rx="11" ry="12"/><ellipse cx="22" cy="47" rx="11" ry="12"/><ellipse cx="15" cy="27" rx="13" ry="10"/></g><g fill="#d84a8c"><ellipse cx="32" cy="22" rx="4" ry="8"/><ellipse cx="42" cy="29" rx="8" ry="4"/><ellipse cx="38" cy="41" rx="5" ry="7"/><ellipse cx="26" cy="41" rx="5" ry="7"/><ellipse cx="22" cy="29" rx="8" ry="4"/></g><circle cx="32" cy="33" r="8" fill="#ffe27a"/><circle cx="30" cy="31" r="2.500" fill="#fff8d8"/>'
  ];
  M.icon = function (k) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + ART[k] + '</svg>'; };
})(Games.match3);
