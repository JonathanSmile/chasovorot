// «Три в ряд»: поле 6×6. Скінчилися ходи – мінус життя, зате наступна спроба довша.
Games.match3 = function (task, C) {
  var T = CONTENT.match3, N = T.size, M = Games.match3, room = Stage.room, part = C.part(task, { lives: CONTENT.lives, goal: C.shuffle([0, 1, 2, 3, 4]).slice(0, 3), paid: [], have: null, moves: 0, grid: null });
  if (!part.grid) fresh();
  function fresh() { part.grid = M.fill(); part.have = [0, 0, 0]; part.moves = T.moves[Math.min(T.moves.length - 1, CONTENT.lives - part.lives)]; State.save(); }
  function finish(text) { C.finish(task); C.view('task'); C.intro(text, C.next, null, CONTENT.flow.next); }

  function play() {
    C.view('board');
    var u = C.put('arena brewing'), head = C.make('div', 'plate head'), info = C.make('div', 'moves'), left = C.make('b', '', ''), goals = C.make('div', 'goals'), side = C.make('div', 'side'), box = C.make('div', 'grid'), tiles = [], busy = false, pick = null, size = 60, g = part.grid.slice();
    info.appendChild(left); info.appendChild(C.make('span', '', T.moves_)); head.appendChild(info);
    part.goal.forEach(function (k) { var d = C.make('div', 'goal'); d.innerHTML = M.icon(k); d.setAttribute('aria-label', T.names[k]); d.appendChild(C.make('b', '')); goals.appendChild(d); }); head.appendChild(goals);
    side.appendChild(C.lives(part.lives));
    var hint = C.hint(CONTENT.prices.hint, function () { if (busy) return false; var m = M.moves(g, part.goal.filter(function (k, i) { return part.have[i] < T.need; }))[0]; if (!m) return false; [m.a, m.b].forEach(function (i) { tiles[i].classList.remove('tip'); void tiles[i].offsetWidth; tiles[i].classList.add('tip'); }); });
    side.appendChild(hint); head.appendChild(side); u.appendChild(head); u.appendChild(box);
    flask(u);

    function show() { left.textContent = part.moves; info.classList.toggle('low', part.moves <= 5); part.goal.forEach(function (k, i) { var d = goals.children[i], n = Math.min(T.need, part.have[i]); d.lastChild.textContent = n + '/' + T.need; d.classList.toggle('full', n >= T.need); }); }
    function spot(el, i, row) { el.style.transform = 'translate(' + (i % N) * size + 'px,' + (row === undefined ? Math.floor(i / N) : row) * size + 'px)'; }
    function tile(k, i, row) { var e = C.make('div', 'tile'); e.innerHTML = M.icon(k); e.dataset.k = k; box.appendChild(e); spot(e, i, row); return e; }
    function layout() { if (!box.isConnected) return window.removeEventListener('resize', layout); var a = u.getBoundingClientRect(), h = head.getBoundingClientRect(), beside = document.documentElement.classList.contains('short'), W = beside ? a.width - h.width - 90 : a.width - 40, H = beside ? a.height - 14 : a.bottom - h.bottom - 34; size = Math.floor(Math.min(W, H, 660) / N); box.style.width = box.style.height = size * N + 'px'; box.style.setProperty('--s', size + 'px'); tiles.forEach(function (t, i) { if (t) spot(t, i); }); }
    tiles = g.map(function (k, i) { return tile(k, i); }); layout(); window.addEventListener('resize', layout); show();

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
      C.later(230, function () { if (!M.find(g).length) { flip(a, b); C.later(230, function () { busy = false; }); return; } part.moves--; State.save(); show(); clear(1); });
    }
    function clear(chain) {
      var hit = M.find(g); if (!hit.length) return settle();
      Sound.play('brew'); if (room && room.puff) room.puff(6 + hit.length * 2);
      hit.forEach(function (i) { var q = part.goal.indexOf(g[i]); if (q >= 0 && part.have[q] < T.need) { part.have[q]++; if (part.have[q] === T.need && part.paid.indexOf(g[i]) < 0) { part.paid.push(g[i]); C.earn(T.each, goals.children[q]); Sound.play('right'); } } g[i] = -1; var t = tiles[i]; t.classList.add('gone'); tiles[i] = null; C.later(260, function () { t.remove(); }); });
      State.save(); show();
      C.later(240, function () {
        for (var x = 0; x < N; x++) { var y = N - 1, k = N - 1, up = 0; for (; y >= 0; y--) { var i = y * N + x; if (g[i] < 0) continue; var j = k * N + x; if (j !== i) { g[j] = g[i]; g[i] = -1; tiles[j] = tiles[i]; tiles[i] = null; spot(tiles[j], j); } k--; }
          for (; k >= 0; k--) { j = k * N + x; up++; g[j] = Math.floor(Math.random() * 5); tiles[j] = tile(g[j], j, -up); } }
        void box.offsetWidth; tiles.forEach(function (t, i) { spot(t, i); }); C.later(330, function () { clear(chain + 1); });
      });
    }
    function settle() {
      part.grid = g.slice(); State.save();
      if (part.have.every(function (n) { return n >= T.need; })) { Sound.play('fanfare'); if (room && room.puff) room.puff(60); return C.later(1300, function () { finish(T.win); }); }
      if (part.moves <= 0) {
        part.lives--; State.save(); Sound.play('wrong'); if (part.lives <= 0) return C.later(700, function () { finish(T.out); });
        fresh(); return C.later(700, function () { C.view('task'); C.intro(T.fail + ' ' + part.moves + '.', play, null, T.again); });
      }
      if (!M.moves(g).length) { g = part.grid = M.fill(); State.save(); tiles.forEach(function (t) { t.remove(); }); tiles = g.map(function (k, i) { return tile(k, i, -1); }); void box.offsetWidth; tiles.forEach(function (t, i) { spot(t, i); }); Sound.play('magic'); say(T.shuffle); }
      busy = false;
    }
    function say(text) { var p = C.make('p', 'whisper', text); u.appendChild(p); C.later(2600, function () { p.remove(); }); }
    // Синя колба: чіпати не можна, тому хочеться
    function flask(u) { var b = C.make('button', 'flask'), n = 0; b.setAttribute('aria-label', T.flask); b.innerHTML = '<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M23 6h14v20l17 36q4 14-10 14H16Q2 76 6 62l17-36z" fill="rgba(190,220,255,.28)" stroke="#d6e8ff" stroke-width="3"/><path d="M15 50h30l6 13q2 9-7 9H16q-9 0-7-9z" fill="#2f7bff"/><circle cx="24" cy="60" r="3" fill="#bfe0ff"/><circle cx="35" cy="55" r="2" fill="#bfe0ff"/><circle cx="38" cy="65" r="2.500" fill="#bfe0ff"/><rect x="20" y="2" width="20" height="7" rx="3" fill="#9a6838"/></svg>'; b.onclick = function () { say(T.flaskSay[n++ % T.flaskSay.length]); Sound.play('brew'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (room && room.puff) room.puff(14); }; u.appendChild(b); }
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.have.every(function (n) { return n >= T.need; })) return finish(T.win);
  C.view('task'); if (part.moves < T.moves[0]) play(); else C.intro(T.intro, play);
};

/* Правила поля окремо від малюнка */
(function (M) {
  var N = CONTENT.match3.size;
  M.find = function (g) { // клітинки, що складають трійки й довші ряди
    var hit = {}, i, x, y; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { i = y * N + x; if (g[i] < 0) continue; if (x < N - 2 && g[i] === g[i + 1] && g[i] === g[i + 2]) hit[i] = hit[i + 1] = hit[i + 2] = 1; if (y < N - 2 && g[i] === g[i + N] && g[i] === g[i + 2 * N]) hit[i] = hit[i + N] = hit[i + 2 * N] = 1; } return Object.keys(hit).map(Number);
  };
  M.moves = function (g, want) { // усі можливі ходи, найкорисніші перші
    var out = [], q = g.slice(); function test(a, b) { var t = q[a]; q[a] = q[b]; q[b] = t; var h = M.find(q); if (h.length) out.push({ a: a, b: b, n: h.reduce(function (s, i) { return s + (want && want.indexOf(q[i]) < 0 ? 0.1 : 1); }, 0) }); t = q[a]; q[a] = q[b]; q[b] = t; }
    for (var i = 0; i < N * N; i++) { if (i % N < N - 1) test(i, i + 1); if (i < N * (N - 1)) test(i, i + N); } return out.sort(function (a, b) { return b.n - a.n; });
  };
  M.fill = function () { var g; do { g = []; for (var i = 0; i < N * N; i++) { do { g[i] = Math.floor(Math.random() * 5); } while ((i % N > 1 && g[i] === g[i - 1] && g[i] === g[i - 2]) || (i >= 2 * N && g[i] === g[i - N] && g[i] === g[i - 2 * N])); } } while (!M.moves(g).length); return g; };
  var ART = [
    '<path d="M32 5l15 17-6 33H23l-6-33z" fill="#8f5cf0"/><path d="M32 5l15 17-15 5z" fill="#c9a8ff"/><path d="M32 5L17 22l15 5z" fill="#ead9ff"/><path d="M17 22l15 5-3 28h-6z" fill="#a877f7"/><path d="M47 22l-15 5 3 28h6z" fill="#6a3ac4"/><path d="M12 34l8 7-2 15H9L6 42zM52 34l-8 7 2 15h9l3-14z" fill="#7a48dc"/>',
    '<path d="M32 59C10 46 8 24 32 5c24 19 22 41 0 54z" fill="#3fa650"/><path d="M32 5c24 19 22 41 0 54z" fill="#247a3a"/><path d="M32 12v46M32 26l-11-7M32 26l11-7M32 38l-13-8M32 38l13-8M32 49l-9-6M32 49l9-6" stroke="#c4f0a4" stroke-width="2.600" fill="none" stroke-linecap="round"/>',
    '<path d="M24 34h16l3 20q-11 8-22 0z" fill="#fff1d6"/><path d="M33 34h7l3 20q-5 4-10 4z" fill="#e2c9a0"/><path d="M5 34C6 14 20 6 32 6s26 8 27 28q-27 9-54 0z" fill="#dc3428"/><path d="M36 6c13 2 22 10 23 28q-9 3-18 4 4-16-5-32z" fill="#a81e1a"/><circle cx="21" cy="20" r="5" fill="#fff"/><circle cx="37" cy="14" r="3.500" fill="#fff"/><circle cx="44" cy="27" r="4.500" fill="#fff"/><circle cx="29" cy="30" r="3" fill="#fff"/>',
    '<path d="M14 20L6 13M13 34H4M15 46l-8 8M50 20l8-7M51 34h9M49 46l8 8" stroke="#7a4a0c" stroke-width="4" stroke-linecap="round"/><ellipse cx="32" cy="37" rx="19" ry="22" fill="#e8a820"/><path d="M32 15a19 22 0 0 1 0 44z" fill="#b87610"/><path d="M18 21q14-22 28 0-14 9-28 0z" fill="#7a4a0c"/><path d="M32 24v35M18 38q14 6 28 0" stroke="#7a4a0c" stroke-width="2.600" fill="none"/><path d="M20 29q4-6 9-6" stroke="#fff3b8" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
    '<path d="M54 6C28 6 12 24 12 46l-6 12 5 2 6-11C42 48 56 32 54 6z" fill="#eaf6f8"/><path d="M54 6C52 32 40 46 17 49L34 28z" fill="#8fd0d8"/><path d="M9 58L46 15M22 42l-1-14M30 33V19M22 42l15-2M31 32l15-3" stroke="#3d8c98" stroke-width="2.400" fill="none" stroke-linecap="round"/>'
  ];
  M.icon = function (k) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + ART[k] + '</svg>'; };
})(Games.match3);
