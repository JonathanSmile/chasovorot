// Розподіл: сім питань, кожна відповідь додає бал факультету.
Games.sorting = function (task, C) {
  var T = CONTENT.sorting, hat = Stage.room && Stage.room.hat;
  var part = State.data.parts[task.id] || (State.data.parts[task.id] = { i: 0, s: { gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 } });
  C.view('hat');
  function speak(text) { if (hat) hat.talk(Math.min(3.4, 0.7 + text.length * 0.032)); Sound.play('hum'); }

  function intro() {
    var u = C.put('bottom'), p = C.make('div', 'plate'); p.appendChild(C.make('p', 'say', T.intro));
    var r = C.make('div', 'row row-mid'), b = C.make('button', 'btn', T.begin); b.onclick = function () { Sound.play('tap'); ask(''); }; r.appendChild(b); p.appendChild(r); u.appendChild(p);
    C.later(500, function () { speak(T.intro); });
  }

  function ask(mutter) {
    if (part.i >= T.questions.length) return decide();
    var q = T.questions[part.i], u = C.put('bottom'), p = C.make('div', 'plate'), box = C.make('div', 'answers'), dots = C.make('div', 'dots'), busy = false;
    dots.setAttribute('aria-label', CONTENT.sorting.count + ' ' + (part.i + 1) + ' ' + T.of + ' ' + T.questions.length);
    T.questions.forEach(function (_, k) { dots.appendChild(C.make('i', k < part.i ? 'on' : k === part.i ? 'now' : '')); });
    p.appendChild(dots); if (mutter) p.appendChild(C.make('p', 'mutter', mutter)); p.appendChild(C.make('p', 'say', q.q));
    C.shuffle(Object.keys(q.a)).forEach(function (h) {
      var b = C.make('button', 'opt', q.a[h]); b.dataset.h = h;
      b.onclick = function () {
        if (busy) return; busy = true;
        b.classList.add('pick'); Array.prototype.forEach.call(box.children, function (o) { if (o !== b) o.classList.add('dim'); });
        Sound.play('tap'); if (hat) hat.nod();
        part.s[h]++; var m = T.mutter[part.i % T.mutter.length]; part.i++; State.save();
        C.later(650, function () { ask(m); });
      };
      box.appendChild(b);
    });
    p.appendChild(box); u.appendChild(p); speak(q.q);
  }

  function decide() {
    var r = Games.sorting.result(part.s);
    if (r !== 'choice') return reveal(r);
    var u = C.put('bottom'), p = C.make('div', 'plate'), row = C.make('div', 'row row-mid'); p.appendChild(C.make('p', 'say', T.tie)); speak(T.tie);
    ['gryffindor', 'slytherin'].forEach(function (h) { var b = C.make('button', 'btn house-' + h, CONTENT.houses[h]); b.onclick = function () { reveal(h); }; row.appendChild(b); });
    p.appendChild(row); u.appendChild(p);
  }

  function reveal(h) {
    C.put(); Sound.play('drum'); if (hat) hat.think(2.2);
    // Результат зберігаємо одразу: перезавантаження його не змінить.
    State.data.faculty = h; C.finish(task); State.addCoins(task.coins);
    C.later(2300, function () {
      var u = C.put('shout house-' + h), t = C.make('h1', 'house-name', CONTENT.houses[h] + '!'), s = C.make('p', 'say', T.said[h]), b = C.make('button', 'btn late', CONTENT.flow.next);
      if (hat) hat.talk(1.6); if (Stage.room) Stage.room.house(h, true); C.view('joy'); Sound.play('fanfare');
      document.documentElement.dataset.faculty = h;
      b.style.animationDelay = '1.6s'; b.onclick = function () { Sound.play('tap'); C.next(); };
      u.appendChild(t); u.appendChild(s); u.appendChild(b);
      C.later(900, function () { C.fly(t); App.bar(); Sound.play('coin'); });
    });
  }

  if (part.i) ask(''); else intro();
};

// Грифіндор і Слизерин попереду й майже порівну: вибирає вона сама. Нічию з іншими вирішуємо на користь одного з цих двох.
Games.sorting.result = function (s) {
  var g = s.gryffindor, l = s.slytherin, other = Math.max(s.ravenclaw, s.hufflepuff), top = Math.max(g, l, other);
  if (Math.abs(g - l) <= 1 && Math.min(g, l) >= other) return 'choice';
  var first = Object.keys(s).filter(function (k) { return s[k] === top; });
  if (first.length === 1) return first[0];
  return g === l ? 'choice' : g > l ? 'gryffindor' : 'slytherin';
};
