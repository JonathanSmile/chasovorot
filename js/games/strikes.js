// Останній розділ: сьомий уламок, сім ударів годинника й фінал.
Games.shard = function (task, C) {
  var T = CONTENT.shard, d = State.data; C.view('turner'); C.put();
  function done() { App.bar(); Sound.play('fanfare'); C.finish(task); C.later(700, function () { C.intro(T.text, C.next, null, T.next); }); }
  if (d.chests[7]) { C.finish(task); return C.next(); }
  d.chests[7] = true; State.save(); if (!Stage.chest) return done();
  Sound.play('hope'); var s = document.getElementById('shards').children[6].getBoundingClientRect(), a = document.getElementById('app').getBoundingClientRect(); Stage.slot(s.left + s.width / 2 - a.left, s.top + s.height / 2 - a.top); Stage.chest.gift([0, 3.4, 3], C.guard(done));
};

Games.strikes = function (task, C) {
  var T = CONTENT.strikes, room = Stage.room, part = C.part(task, { set: 0, second: false, first: T.list.map(function () { return Math.random() < 0.5 ? 0 : 1; }) });
  C.view('turner'); if (room && room.gems) room.gems(part.set, true);
  function ask() {
    if (part.set >= 7) { C.finish(task); return C.later(900, C.next); }
    var k = part.set, q = T.list[k][part.second ? 1 - part.first[k] : part.first[k]], marks = []; for (var i = 0; i < k; i++) marks.push(1);
    Games.card(C, { dots: C.dots(marks, 7), top: part.second ? T.second : T.stroke + ' ' + (k + 1), q: q.q, a: q.a, right: q.a[0], hint: part.second ? 0 : CONTENT.prices.hintTest }, function (ok, b, p) {
      if (!ok && !part.second) { part.second = true; State.save(); Sound.play('wrong'); return C.later(2000, ask); }
      if (ok) { Sound.play('right'); if (!part.second) C.earn(k === 6 ? T.last : T.each, b); } else { Sound.play('wrong'); p.appendChild(C.make('p', 'mutter', T.self)); }
      part.set++; part.second = false; State.save(); C.later(ok ? 900 : 2300, function () { C.put(); Sound.play('bell'); if (room && room.gems) room.gems(part.set); C.later(1900, ask); });
    });
  }
  if (part.set || part.second) ask(); else C.intro(T.intro, ask);
};

Games.finale = function (task, C) {
  var T = CONTENT.finale, d = State.data, room = Stage.room;
  function step(n) { d.final = Math.max(d.final, n); State.save(); }
  // Перехід через золотий спалах
  function flash(fn) { var f = document.getElementById('flash'); f.className = 'on'; C.later(450, function () { C.put(); fn(); f.className = 'off'; }); }
  function sky() { if (Stage.ok) { Stage.party(); Stage.onBoom = function () { Sound.play('boom'); }; } }

  function midnight() {
    C.view('turner'); C.put(); if (room && room.gems) { room.gems(7, true); room.finish(); } Sound.play('hope');
    C.later(1900, function () { step(1); App.bar(); Sound.play('bell'); });
    C.later(3900, function () { flash(function () {
      sky(); var u = C.put('shout year'), z = C.make('h1', 'house-name', T.zero), y = C.make('p', 'say', T.year); u.appendChild(z); u.appendChild(y);
      // Дванадцять ударів; перший уже пролунав
      for (var i = 0; i < 11; i++) C.later(i * 1150, function () { Sound.play('bell'); z.classList.remove('beat'); void z.offsetWidth; z.classList.add('beat'); });
      C.later(13200, note);
    }); });
  }
  function note() { C.letter(T.note, function () { step(2); T.keeper ? keeper() : darkness(); }, 'center low long'); }
  function keeper() { var u = C.put('center'), p = C.make('div', 'paper keeper'), b = C.make('button', 'btn late', CONTENT.flow.next); p.appendChild(C.make('h2', '', T.keeperTitle)); T.keeper.split('\n').forEach(function (l) { p.appendChild(C.make('p', '', l)); }); b.style.animationDelay = '2.5s'; b.onclick = function () { Sound.play('tap'); darkness(); }; p.appendChild(b); u.appendChild(p); Sound.play('paper'); }
  function darkness() {
    C.put(); var f = document.getElementById('fade'); f.className = 'on'; Stage.onBoom = null;
    C.later(1200, function () {
      if (Stage.ok) Stage.enter('dark', 'note'); document.getElementById('app').classList.add('hush'); f.className = '';
      var u = C.put('dark'); T.dark.forEach(function (l, i) { var p = C.make('p', 'line', l); p.style.animationDelay = 1.6 + i * 2.6 + 's'; u.appendChild(p); });
      C.later(9600, function () { u.classList.add('gone2'); C.later(900, seal); });
    });
  }
  function seal() {
    var u = C.put('dark last'), b = C.make('button', 'mark'), p = C.make('p', 'line', T.seal); b.innerHTML = C.wax(7, '?'); b.setAttribute('aria-label', T.seal); p.style.animationDelay = '1.4s'; u.appendChild(b); u.appendChild(p); Sound.play('thud');
    b.onclick = function () { b.onclick = null; b.classList.add('broken'); p.classList.add('hid'); if (Stage.room && Stage.room.burst) Stage.room.burst(); Sound.play('hope'); Sound.play('burst'); C.later(2500, function () { step(3); flash(end); }); };
  }
  function end() {
    document.getElementById('app').classList.remove('hush'); sky(); App.bar(); Sound.play('fanfare');
    var u = C.put('shout end'), h = C.make('h1', 'house-name', T.end), s = C.make('p', 'say', T.sum), r = C.make('p', 'say tally'); u.appendChild(h); u.appendChild(s);
    r.textContent = (d.faculty ? T.house + ': ' + CONTENT.houses[d.faculty] + ' · ' : '') + T.coins + ': ' + d.coins; u.appendChild(r);
  }
  if (d.final >= 3) flash(end); else if (d.final === 2) { sky(); T.keeper ? keeper() : darkness(); } else if (d.final === 1) { sky(); note(); } else midnight();
};
