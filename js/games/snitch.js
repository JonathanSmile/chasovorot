// Погоня за сничем: три раунди. Час вийшов – мінус життя, і той самий раунд спочатку.
Games.snitch = function (task, C) {
  var T = CONTENT.snitch, game = Stage.room && Stage.room.game, fresh = { round: 0, lives: CONTENT.lives, gap: 100, time: T.time }, part = C.part(task, fresh);
  if (part.gap === undefined) part = State.data.parts[task.id] = { round: part.round, lives: part.lives, gap: 100, time: T.time };
  function finish(text) { if (game) game.stop(); C.finish(task); C.cut('note', function () { C.intro(text, C.next, null, CONTENT.flow.next); }); }
  if (!game) { State.addCoins(task.coins); App.bar(); C.finish(task); return C.next(); }

  function play() { C.cut('fly', board); }
  function board() {
    var u = C.put('arena'), head = C.make('div', 'plate head'), meter = C.make('div', 'meter'), top = C.make('div', 'legs'), clock = C.make('b'), track = C.make('div', 'track'), fill = C.make('i'), side = C.make('div', 'side'), saved = part.time;
    head.appendChild(C.make('p', 'say', T.round + ' ' + (part.round + 1) + ' ' + T.of + ' ' + T.coins.length));
    top.appendChild(C.make('span', '', T.near)); top.appendChild(clock); clock.textContent = Math.ceil(part.time); fill.style.transform = 'scaleX(' + Math.max(0.02, 1 - Math.min(1, part.gap / 100)) + ')'; track.appendChild(fill); meter.appendChild(top); meter.appendChild(track); head.appendChild(meter); side.appendChild(C.lives(part.lives));
    var hint = C.hint(CONTENT.prices.hint, function () { if (!game.state()) return false; game.slow(T.slowFor); hint.classList.add('hid'); C.later(T.slowFor * 1000, function () { hint.classList.remove('hid'); hint.fresh(); }); });
    hint.firstChild.textContent = T.slow; side.appendChild(hint); head.appendChild(side); u.appendChild(head);
    game.start(part.round, part.time, part.gap, {
      tick: function (s, gap) { fill.style.transform = 'scaleX(' + Math.max(0.02, 1 - Math.min(1, gap)) + ')'; clock.textContent = Math.ceil(s); track.classList.toggle('near', gap < 0.25); clock.classList.toggle('low', s < 9); part.time = s; part.gap = gap * 100; if (saved - s > 2) { saved = s; State.save(); } },
      ring: function () { Sound.play('coin'); fill.classList.remove('flash'); void fill.offsetWidth; fill.classList.add('flash'); },
      hit: function () { Sound.play('hit'); u.classList.remove('hurt'); void u.offsetWidth; u.classList.add('hurt'); },
      won: C.guard(function () {
        var won = T.coins[part.round]; Sound.play('snitch'); Sound.play('fanfare'); part.round++; part.gap = 100; part.time = T.time; State.save(); C.earn(won, track);
        C.later(1500, function () { if (part.round >= T.coins.length) finish(T.win); else C.cut('note', function () { game.stop(); C.intro(T.next[part.round], play); }); });
      }),
      late: function () { C.hurt(part); part.gap = 100; part.time = T.time; State.save(); Sound.play('wrong'); if (part.lives <= 0) return finish(T.out); C.cut('note', function () { game.stop(); C.intro(T.late, play, null, T.again); }); }
    });
    // Палець ставимо будь-де, мітла повторює його рух. Новий палець одразу перехоплює керування.
    var id = null, x = 0, y = 0, tip = C.make('div', 'teach'); tip.innerHTML = '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M20 35h80M20 35l12-10M20 35l12 10M100 35L88 25M100 35L88 45" fill="none" stroke="#ffe0a0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g class="finger"><circle cx="60" cy="35" r="15" fill="#fff3d0"/><circle cx="60" cy="35" r="22" fill="none" stroke="#fff3d0" stroke-width="3" opacity=".6"/></g></svg>'; tip.appendChild(C.make('p', '', T.teach)); u.appendChild(tip);
    u.onpointerdown = function (e) {
      if (e.target.closest('button') || !head.isConnected) return; e.preventDefault(); var me = id = e.pointerId; x = e.clientX; y = e.clientY; tip.classList.add('gone2'); game.hold(true);
      // Одна доріжка – приблизно сьома частина коротшої сторони екрана
      var k = 3.2 / Math.max(56, Math.min(u.clientWidth, u.clientHeight) * 0.145);
      function move(v) { if (v.pointerId !== me || id !== me) return; game.drag((v.clientX - x) * k, (y - v.clientY) * k); x = v.clientX; y = v.clientY; }
      function end(v) { if (v.pointerId !== me) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, n) { window.removeEventListener(t, n ? end : move); }); if (id === me) { id = null; game.hold(false); } }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    };
    function key(e) { if (!head.isConnected) return window.removeEventListener('keydown', key); var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (k) { e.preventDefault(); tip.classList.add('gone2'); game.steer(k[0], k[1]); } }
    window.addEventListener('keydown', key);
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.round >= T.coins.length) return finish(T.win);
  C.view('note'); C.intro(part.round ? T.next[part.round] : T.intro, play);
};
