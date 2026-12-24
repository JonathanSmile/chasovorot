// Бонусне питання: одне випадкове, без повторів, поки банк не скінчиться.
Games.bonus = function (C, back) {
  var F = CONTENT.flow, bank = CONTENT.bonus, d = State.data;
  function key(i) { return 'b' + i; }
  function ask() {
    var left = bank.map(function (q, i) { return i; }).filter(function (i) { return d.used.indexOf(key(i)) < 0; });
    if (!left.length) { d.used = d.used.filter(function (k) { return k[0] !== 'b'; }); left = bank.map(function (q, i) { return i; }); }
    var id = left[Math.floor(Math.random() * left.length)], q = bank[id];
    d.used.push(key(id)); State.save();
    var u = C.put('bottom'), p = C.make('div', 'plate'), box = C.make('div', 'answers'), done = false;
    p.appendChild(C.make('p', 'say', q.q));
    C.shuffle(q.a).forEach(function (a) {
      var b = C.make('button', 'opt', a.charAt(0).toUpperCase() + a.slice(1)); b.dataset.ok = a === q.a[0] ? 1 : '';
      b.onclick = function () {
        if (done) return; done = true;
        var ok = !!b.dataset.ok; b.classList.add(ok ? 'good' : 'bad');
        Array.prototype.forEach.call(box.children, function (o) { if (o.dataset.ok) o.classList.add('good'); else if (o !== b) o.classList.add('dim'); });
        if (ok) { Sound.play('right'); C.earn(CONTENT.prices.bonus, b); } else Sound.play('wrong');
        var row = C.make('div', 'row row-mid'), x = C.make('button', 'btn', d.coins >= CONTENT.prices.chest ? F.enough : F.again);
        x.onclick = function () { Sound.play('tap'); if (d.coins >= CONTENT.prices.chest) back(); else ask(); };
        row.appendChild(x); p.appendChild(row);
      };
      box.appendChild(b);
    });
    p.appendChild(box); u.appendChild(p);
  }
  ask();
};

// Спільна картка питання: одна спроба, без виправлень. opts.hint – ціна підказки «прибрати дві хибні».
Games.card = function (C, opts, done) {
  var u = C.put('bottom'), p = C.make('div', 'plate'), box = C.make('div', 'answers'), over = false, hint = null;
  if (opts.dots) p.appendChild(opts.dots);
  if (opts.top) p.appendChild(C.make('p', 'mutter', opts.top));
  p.appendChild(C.make('p', 'say', opts.q));
  C.shuffle(opts.a).forEach(function (a) {
    var b = C.make('button', 'opt', a); b.dataset.ok = a === opts.right ? 1 : '';
    b.onclick = function () {
      if (over || b.classList.contains('dim')) return; var ok = !!b.dataset.ok; if (!ok && C.rewind()) { b.classList.add('dim'); return; } over = true; if (hint) hint.classList.add('hid');
      b.classList.add(ok ? 'good' : 'bad'); Array.prototype.forEach.call(box.children, function (o) { if (o.dataset.ok) o.classList.add('good'); else if (o !== b) o.classList.add('dim'); });
      done(ok, b, p);
    };
    box.appendChild(b);
  });
  p.appendChild(box);
  if (opts.hint) {
    hint = C.hint(opts.hint, function () {
      if (over) return false; var bad = C.shuffle(Array.prototype.filter.call(box.children, function (o) { return !o.dataset.ok; })); bad[0].classList.add('dim'); bad[1].classList.add('dim'); hint.classList.add('hid');
    });
    var r = C.make('div', 'row row-mid'); r.appendChild(hint); p.appendChild(r);
  }
  u.appendChild(p);
};

Games.test = function (task, C) {
  var T = CONTENT.test, part = C.part(task, { ids: C.shuffle(T.questions.map(function (q, i) { return i; })).slice(0, T.count), marks: [] });
  C.view('task');
  function ask() {
    var i = part.marks.length; if (i >= part.ids.length) { C.finish(task); return C.next(); }
    var q = T.questions[part.ids[i]];
    Games.card(C, { dots: C.dots(part.marks, part.ids.length), q: q.q, a: q.a, right: q.a[0], hint: CONTENT.prices.hintTest }, function (ok, b) {
      part.marks.push(ok ? 1 : 0); State.save();
      if (ok) { Sound.play('right'); C.earn(T.each, b); } else Sound.play('wrong');
      C.later(ok ? 1300 : 2300, ask);
    });
  }
  if (part.marks.length) ask(); else C.intro(T.intro, ask);
};

Games.fanfics = function (task, C) {
  var T = CONTENT.fanfics, part = C.part(task, { marks: [] }), names = T.list.map(function (f) { return f[1]; });
  C.view('task');
  function end() { C.finish(task); C.next(); }
  function ask() {
    var i = part.marks.length; if (i >= T.list.length) return end();
    Games.card(C, { dots: C.dots(part.marks, T.list.length), top: T.ask, q: '«' + T.list[i][0] + '»', a: names, right: T.list[i][1] }, function (ok, b) {
      part.marks.push(ok ? 1 : 0); State.save();
      if (ok) { Sound.play('right'); C.earn(T.each, b); } else Sound.play('wrong');
      C.later(ok ? 1300 : 2300, ask);
    });
  }
  if (part.marks.length) ask(); else C.intro(T.intro, ask, end);
};
