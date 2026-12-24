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
    top.appendChild(C.make('span', '', T.near)); top.appendChild(clock); track.appendChild(fill); meter.appendChild(top); meter.appendChild(track); head.appendChild(meter); side.appendChild(C.lives(part.lives));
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
    // Свайп – крок убік або вгору-вниз. Дотик – одразу на ту доріжку й висоту.
    var id = null, x = 0, y = 0, swiped = false;
    u.onpointerdown = function (e) {
      if (id !== null || e.target.closest('button') || !head.isConnected) return; e.preventDefault(); id = e.pointerId; x = e.clientX; y = e.clientY; swiped = false; var x0 = x, y0 = y;
      function move(v) { if (v.pointerId !== id) return; var dx = v.clientX - x, dy = v.clientY - y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 38) return; swiped = true; if (Math.abs(dx) > Math.abs(dy)) game.steer(dx > 0 ? 1 : -1, 0); else game.steer(0, dy > 0 ? -1 : 1); x = v.clientX; y = v.clientY; Sound.play('swap'); }
      function end(v) { if (v.pointerId !== id) return; id = null; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, k) { window.removeEventListener(t, k ? end : move); }); if (swiped || v.type !== 'pointerup') return; var b = u.getBoundingClientRect(), hb = head.getBoundingClientRect().bottom; game.go(Math.floor((x0 - b.left) / b.width * 3), y0 < (hb + b.bottom) / 2 ? 1 : 0); Sound.play('swap'); }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    };
    function key(e) { if (!head.isConnected) return window.removeEventListener('keydown', key); var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (k) { e.preventDefault(); game.steer(k[0], k[1]); } }
    window.addEventListener('keydown', key);
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.round >= T.coins.length) return finish(T.win);
  C.view('note'); C.intro(part.round ? T.next[part.round] : T.intro, play);
};
