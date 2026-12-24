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
