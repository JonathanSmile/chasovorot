// Студенти й факультети: перетягнути ім'я на прапор або торкнутися імені, а потім прапора.
Games.students = function (task, C) {
  var T = CONTENT.students, held = null, active = false, over = false;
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
  // Палець має бути справді над прапором, а не просто поруч.
  function under(x, y) { var r = Object.keys(flag).filter(function (h) { var q = flag[h].getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom; }); return r[0] || null; }

  function grab(e) {
    var c = e.currentTarget, x = e.clientX, y = e.clientY, moved = false, above = null;
    if (active || over || c.classList.contains('busy') || e.button > 0) return;
    e.preventDefault(); active = true; c.classList.remove('enter', 'back'); hold(c); Sound.play('tap');
    function move(ev) {
      if (ev.pointerId !== e.pointerId) return;
      var dx = ev.clientX - x, dy = ev.clientY - y; if (!moved && Math.hypot(dx, dy) < 14) return;
      moved = true; c.classList.add('drag'); c.style.transform = 'translate(' + dx + 'px,' + (dy - 14) + 'px) rotate(' + Math.max(-7, Math.min(7, dx * 0.03)) + 'deg) scale(1.08)';
      var h = under(ev.clientX, ev.clientY); if (h !== above) { above = h; Object.keys(flag).forEach(function (k) { flag[k].classList.toggle('over', k === h); }); }
    }
    function end(ev) {
      if (ev.pointerId !== e.pointerId) return;
      ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, i) { window.removeEventListener(t, i ? end : move); });
      active = false; if (!c.isConnected) return;
      Object.keys(flag).forEach(function (k) { flag[k].classList.remove('over'); });
      var far = Math.hypot(ev.clientX - x, ev.clientY - y) > 36, h = ev.type === 'pointerup' && moved && far ? under(ev.clientX, ev.clientY) : null;
      if (h) return drop(c, h);
      settle(c);
      if (moved && far) hold(null);
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  // Плавно повертає ім'я на його місце, воно весь час видиме.
  function settle(c) { c.classList.remove('drag'); c.classList.add('back'); c.style.transform = ''; }

  function drop(c, h) {
    var s = c.dataset.s; if (over || c.classList.contains('busy')) return;
    if (home[s] !== h) {
      part.lives--; State.save(); candles.set(part.lives); Sound.play('wrong'); settle(c); hold(null);
      flag[h].classList.remove('no'); void flag[h].offsetWidth; flag[h].classList.add('no'); help.textContent = T.wrong;
      if (part.lives <= 0) giveUp();
      return;
    }
    c.classList.add('busy'); hold(null); placed.push(s); State.save();
    seat(s); flag[h].classList.remove('yes'); void flag[h].offsetWidth; flag[h].classList.add('yes'); Sound.play('right'); C.earn(T.each, flag[h]); if (narrow) c.remove(); else { c.classList.remove('drag'); c.classList.add('out'); c.style.transform = ''; } help.textContent = T.help;
    if (placed.length === names.length) { C.finish(task); hint.remove(); C.later(1500, C.next); }
  }

  // Свічки згасли: решта імен стає на місця без ґалеонів.
  function giveUp() {
    over = true; help.textContent = T.out; hint.remove(); C.finish(task);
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
