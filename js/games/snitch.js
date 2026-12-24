// Снич: три раунди. Час вийшов – мінус життя, і той самий раунд ще раз.
Games.snitch = function (task, C) {
  var T = CONTENT.snitch, game = Stage.room && Stage.room.game, part = C.part(task, { round: 0, lives: CONTENT.lives, got: 0, time: T.time });
  var WING = '<svg viewBox="0 0 68 36" aria-hidden="true"><path d="M27 18C20 6 10 2 1 3c3 3 4 4 8 5-3 0-4 1-6 1 3 3 5 4 9 4-2 1-3 1-5 2 5 4 12 6 20 5zM41 18C48 6 58 2 67 3c-3 3-4 4-8 5 3 0 4 1 6 1-3 3-5 4-9 4 2 1 3 1 5 2-5 4-12 6-20 5z" fill="#fff0c4"/><circle cx="34" cy="19" r="10" fill="url(#g-coin)"/></svg>';
  function finish(text) { if (game) game.stop(); C.finish(task); C.view('note'); C.intro(text, C.next, null, CONTENT.flow.next); }
  if (!game) { State.addCoins(task.coins); App.bar(); C.finish(task); return C.next(); }

  function play() {
    C.view('fly');
    var u = C.put('arena'), head = C.make('div', 'plate head'), meter = C.make('div', 'meter'), pips = C.make('div', 'pips'), track = C.make('div', 'track'), fill = C.make('i'), side = C.make('div', 'side'), saved = part.time;
    head.appendChild(C.make('p', 'say', T.round + ' ' + (part.round + 1) + ' ' + T.of + ' ' + T.coins.length));
    for (var i = 0; i < T.need; i++) { var p = C.make('i', i < part.got ? 'on' : ''); p.innerHTML = WING; pips.appendChild(p); }
    track.appendChild(fill); meter.appendChild(pips); meter.appendChild(track); head.appendChild(meter); side.appendChild(C.lives(part.lives));
    var hint = C.hint(CONTENT.prices.hint, function () { var s = game.state(); if (!s) return false; game.slow(T.slowFor); hint.classList.add('hid'); C.later(T.slowFor * 1000, function () { hint.classList.remove('hid'); hint.classList.toggle('btn-off', State.data.coins < CONTENT.prices.hint); }); });
    hint.firstChild.textContent = T.slow; side.appendChild(hint); head.appendChild(side); u.appendChild(head);

    function pop(text, x, y, bad) { var e = C.make('b', 'pop' + (bad ? ' bad' : ''), text), b = u.getBoundingClientRect(), a = document.getElementById('app').getBoundingClientRect(); x -= b.left - a.left; y -= b.top - a.top; u.appendChild(e); if (e.animate) e.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(.5)', opacity: 1 }, { transform: 'translate(' + x + 'px,' + (y - 80) + 'px) translate(-50%,-50%) scale(1.2)', opacity: 0 }], { duration: 850, easing: 'ease-out' }).onfinish = function () { e.remove(); }; else e.remove(); }
    game.start(part.round, part.time, part.got, {
      tick: function (s) { fill.style.transform = 'scaleX(' + Math.min(1, s / T.time) + ')'; track.classList.toggle('low', s < 9); part.time = s; if (saved - s > 2) { saved = s; State.save(); } },
      caught: function (n, x, y) {
        part.got = n; State.save(); pips.children[n - 1].classList.add('on'); Sound.play('snitch'); pop(n + '!', x, y);
        if (n < T.need) return;
        var won = T.coins[part.round]; game.stop(); part.round++; part.got = 0; part.time = T.time; State.save(); Sound.play('fanfare'); C.earn(won, pips);
        C.later(1200, function () { if (part.round >= T.coins.length) finish(T.win); else C.intro(T.next[part.round], play); });
      },
      hit: function (x, y) { Sound.play('hit'); pop('−3', x, y, true); State.save(); },
      end: function () {
        game.stop(); part.lives--; part.got = 0; part.time = T.time; State.save(); Sound.play('wrong');
        if (part.lives <= 0) return finish(T.out);
        C.intro(T.late, play, null, T.again);
      }
    });
    function bounds() { if (!u.isConnected || !head.isConnected) return window.removeEventListener('resize', bounds); var h = document.getElementById('app').clientHeight; game.top(1 - 2 * (head.getBoundingClientRect().bottom + 58) / h); }
    bounds(); window.addEventListener('resize', bounds);
    u.onpointerdown = function (e) { if (e.target.closest('button') || !head.isConnected) return; e.preventDefault(); var a = document.getElementById('app').getBoundingClientRect(); game.tap(e.clientX - a.left, e.clientY - a.top); };
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.round >= T.coins.length) return finish(T.win);
  C.intro(part.round || part.time < T.time || part.lives < CONTENT.lives ? T.next[part.round] || T.intro : T.intro, play);
};
