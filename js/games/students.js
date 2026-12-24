// Студенти й факультети: перетягнути ім'я на прапор або торкнутися імені, а потім прапора.
Games.students = function (task, C) {
  var T = CONTENT.students, held = null, over = false;
  var part = State.data.parts[task.id]; if (!part || Array.isArray(part)) part = State.data.parts[task.id] = { placed: part || [], lives: CONTENT.lives };
  var placed = part.placed;
  // На телефоні видно лише кілька імен, тож покладене прибираємо. На планшеті лишаємо порожнє місце, щоб інші не зсувалися.
  var narrow = window.matchMedia('(max-width: 600px)').matches || document.documentElement.classList.contains('short');
  var home = {}, names = [];
  Object.keys(T.list).forEach(function (h) { T.list[h].forEach(function (s) { home[s] = h; names.push(s); }); });
  C.view('drag');
  var u = C.put('sorting-game'), head = C.make('div', 'plate head'), title = C.make('p', 'say', T.title), help = C.make('p', 'small', T.help), side = C.make('div', 'side'), candles = C.lives(part.lives), tray = C.make('div', 'tray'), flags = C.make('div', 'flags');
  var words = C.make('div'); words.appendChild(title); words.appendChild(help); head.appendChild(words); side.appendChild(candles); head.appendChild(side);
  u.appendChild(head); u.appendChild(tray); u.appendChild(flags);

  var flag = {};
  Object.keys(T.list).forEach(function (h) {
    var b = C.make('div', 'flag house-' + h); b.dataset.h = h; b.setAttribute('role', 'button'); b.appendChild(C.make('b', '', CONTENT.houses[h])); b.appendChild(C.make('div', 'roll-call')); flag[h] = b; flags.appendChild(b);
    b.onclick = function () { if (held) drop(held, h); };
  });
  function seat(name) { flag[home[name]].lastChild.appendChild(C.make('span', '', name)); }
  placed.forEach(seat);
  C.shuffle(names).filter(function (s) { return placed.indexOf(s) < 0; }).forEach(function (s, i) {
    var c = C.make('button', 'chip enter', s); c.dataset.s = s; c.style.animationDelay = i * 0.05 + 's'; tray.appendChild(c); c.addEventListener('pointerdown', grab); c.addEventListener('animationend', function () { c.classList.remove('enter'); });
  });

  function hold(c) {
    if (held) held.classList.remove('held');
    held = c; if (c) c.classList.add('held');
    glow(null);
  }
  function glow(h) { Object.keys(flag).forEach(function (k) { flag[k].classList.toggle('glow', k === h); }); }
  function grab(e) {
    var c = e.currentTarget; if (over || c.classList.contains('busy')) return; c.classList.remove('enter');
    C.drag(e, c, { targets: Object.keys(flag).map(function (h) { return flag[h]; }), pick: function () { hold(c); Sound.play('tap'); }, drop: function (i) { return drop(c, Object.keys(flag)[i]); }, miss: function () { hold(null); } });
  }

  function drop(c, h) {
    var s = c.dataset.s; if (over || c.classList.contains('busy')) return false;
    if (home[s] !== h) {
      C.hurt(part); candles.set(part.lives); Sound.play('wrong'); hold(null);
      flag[h].classList.remove('no'); void flag[h].offsetWidth; flag[h].classList.add('no'); help.textContent = T.wrong;
      if (part.lives <= 0) giveUp();
      return false;
    }
    c.classList.add('busy'); hold(null); placed.push(s); State.save();
    seat(s); flag[h].classList.remove('yes'); void flag[h].offsetWidth; flag[h].classList.add('yes'); Sound.play('right'); C.earn(T.each, flag[h]); if (narrow) c.remove(); else c.classList.add('out'); help.textContent = T.help;
    if (placed.length === names.length) { C.finish(task); hint.classList.add('hid'); C.later(1500, C.next); }
    return true;
  }

  // Свічки згасли: решта імен стає на місця без ґалеонів.
  function giveUp() {
    over = true; help.textContent = T.out; hint.classList.add('hid'); C.finish(task);
    Array.prototype.forEach.call(tray.querySelectorAll('.chip:not(.out)'), function (c, i) {
      C.later(700 + i * 260, function () { seat(c.dataset.s); flag[home[c.dataset.s]].lastChild.lastChild.classList.add('free'); if (narrow) c.remove(); else c.classList.add('out'); Sound.play('step'); });
    });
    C.later(3400 + (names.length - placed.length) * 260, C.next);
  }

  var hint = C.hint(CONTENT.prices.hint, function () {
    var c = held || tray.querySelector('.chip:not(.out)'); if (!c || over) return false;
    hold(c); glow(home[c.dataset.s]);
  });
  side.appendChild(hint);
  if (part.lives <= 0) giveUp();
};
