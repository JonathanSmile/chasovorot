// Лабіринт: вести вогник пальцем. Згасло світло або торкнулася тінь – мінус життя й назад до світлячка.
Games.maze = function (task, C) {
  var T = CONTENT.maze, game = Stage.room && Stage.room.game, part = C.part(task, { level: 0, lives: CONTENT.lives, small: Math.min(window.innerWidth, window.innerHeight) < 560, seed: 1 + Math.floor(Math.random() * 99999), at: null });
  if (!game) { State.addCoins(task.coins); App.bar(); C.finish(task); return C.next(); }
  function finish(text) { C.finish(task); C.cut('note', function () { game.stop(); C.intro(text, C.next, null, CONTENT.flow.next); }); }

  function play() { C.cut('maze', board); }
  function board() {
    var u = C.put('arena'), head = C.make('div', 'plate head'), meter = C.make('div', 'meter'), track = C.make('div', 'track'), fill = C.make('i'), side = C.make('div', 'side'), candles = C.lives(part.lives), id = null, saved = 1;
    head.appendChild(C.make('p', 'say', T.level + ' ' + (part.level + 1) + ' ' + T.of + ' ' + T.coins.length)); var count = C.make('div', 'legs'), tally = C.make('b'); count.appendChild(C.make('span', '', T.bugs)); count.appendChild(tally); track.appendChild(fill); meter.appendChild(count); meter.appendChild(track); head.appendChild(meter); side.appendChild(candles);
    var hint = C.hint(CONTENT.prices.hint, function () { if (!game.state()) return false; game.show(5); }); hint.firstChild.textContent = T.path; side.appendChild(hint); head.appendChild(side); u.appendChild(head);

    function keep() { part.at = game.save(); State.save(); }
    game.start(part.level, part.seed + part.level * 131, part.at, {
      light: function (l) { fill.style.transform = 'scaleX(' + l + ')'; track.classList.toggle('low', l < 0.25); if (Math.abs(saved - l) > 0.06) { saved = l; keep(); } },
      bug: function (left) { Sound.play('glow'); keep(); bugs(); if (!left) { Sound.play('hope'); C.toast(T.open); } },
      orb: function () { Sound.play('magic'); keep(); C.toast(T.orb); },
      banish: function () { Sound.play('snitch'); C.earn(T.banish, head); },
      shut: function () { Sound.play('wrong'); C.toast(T.shut); },
      lost: function (why) {
        C.hurt(part); id = null; candles.set(part.lives); Sound.play(why === 'shade' ? 'cold' : 'wrong'); game.release();
        if (part.lives <= 0) { State.save(); return C.later(900, function () { finish(T.out); }); }
        game.again(true); keep();
        var p = C.make('div', 'plate notice'), b = C.make('button', 'btn', T.again), r = C.make('div', 'row row-mid'); p.appendChild(C.make('p', 'say', T[why])); b.onclick = function () { Sound.play('tap'); p.remove(); game.again(); }; r.appendChild(b); p.appendChild(r); u.appendChild(p);
      },
      won: function () {
        Array.prototype.forEach.call(document.querySelectorAll('.toast'), function (t) { t.remove(); }); game.release(); var c = T.coins[part.level]; part.level++; part.at = null; State.save(); Sound.play('fanfare'); C.earn(c, head);
        C.later(1500, function () { if (part.level >= T.coins.length) finish(T.win); else C.cut('note', function () { C.intro(T.next[part.level], play); }); });
      }
    }, part.small);
    function bugs() { var b = game.save(); if (b) tally.textContent = b.eaten.filter(Boolean).length + '/' + b.eaten.length; }
    bugs();
    function bounds() { if (!head.isConnected) return window.removeEventListener('resize', bounds); game.hud(head.getBoundingClientRect().bottom + 6); }
    bounds(); window.addEventListener('resize', bounds);
    // Вогник тримається трохи вище пальця, щоб палець його не закривав.
    function aim(e) { var a = document.getElementById('app').getBoundingClientRect(); game.aim(e.clientX - a.left, e.clientY - a.top - (e.pointerType === 'mouse' ? 0 : 44)); }
    u.onpointerdown = function (e) {
      if (id !== null || !head.isConnected || e.target.closest('button,.notice')) return; e.preventDefault(); id = e.pointerId; aim(e);
      function move(v) { if (v.pointerId === id) aim(v); }
      function end(v) { if (v.pointerId !== e.pointerId) return; if (id === v.pointerId) id = null; game.release(); ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, i) { window.removeEventListener(t, i ? end : move); }); }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    };
  }
  if (part.lives <= 0) return finish(T.out);
  if (part.level >= T.coins.length) return finish(T.win);
  C.view('note'); C.intro(part.level ? T.next[part.level] : T.intro, play);
};
