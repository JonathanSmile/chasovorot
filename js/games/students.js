// Студенти й факультети: перетягнути ім'я на прапор або торкнутися імені, а потім прапора.
Games.students = function (task, C) {
  var T = CONTENT.students, F = CONTENT.flow, placed = State.data.parts[task.id] || (State.data.parts[task.id] = []), miss = 0, held = null, easy = false;
  var home = {}, names = [];
  Object.keys(T.list).forEach(function (h) { T.list[h].forEach(function (s) { home[s] = h; names.push(s); }); });
  C.view('drag');
  var u = C.put('sorting-game'), head = C.make('div', 'plate head'), title = C.make('p', 'say', T.title), help = C.make('p', 'small', T.help), hint = C.make('button', 'btn btn-coin', F.hint), tray = C.make('div', 'tray'), flags = C.make('div', 'flags');
  hint.appendChild(C.make('span', 'price', String(CONTENT.prices.hint)));
  var words = C.make('div'); words.appendChild(title); words.appendChild(help); head.appendChild(words); head.appendChild(hint);
  u.appendChild(head); u.appendChild(tray); u.appendChild(flags);

  var flag = {};
  Object.keys(T.list).forEach(function (h) {
    var b = C.make('div', 'flag house-' + h); b.dataset.h = h; b.setAttribute('role', 'button'); b.appendChild(C.make('b', '', CONTENT.houses[h])); b.appendChild(C.make('div', 'roll-call')); flag[h] = b; flags.appendChild(b);
    b.onclick = function () { if (held) drop(held, h); };
  });
  function seat(name) { flag[home[name]].lastChild.appendChild(C.make('span', '', name)); }
  placed.forEach(seat);
  C.shuffle(names).filter(function (s) { return placed.indexOf(s) < 0; }).forEach(function (s, i) {
    var c = C.make('button', 'chip', s); c.dataset.s = s; c.style.animationDelay = i * 0.05 + 's'; tray.appendChild(c); c.addEventListener('pointerdown', grab);
  });

  function hold(c) {
    if (held) held.classList.remove('held');
    held = c; if (c) c.classList.add('held');
    glow(c && easy ? home[c.dataset.s] : null);
  }
  function glow(h) { Object.keys(flag).forEach(function (k) { flag[k].classList.toggle('glow', k === h); }); }
  function under(x, y) { var r = Object.keys(flag).filter(function (h) { var q = flag[h].getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top - 24 && y <= q.bottom + 20; }); return r[0] || null; }

  function grab(e) {
    var c = e.currentTarget, x = e.clientX, y = e.clientY, moved = false, over = null;
    if (c.classList.contains('busy') || e.button > 0) return;
    e.preventDefault(); hold(c); Sound.play('tap');
    try { c.setPointerCapture(e.pointerId); } catch (_) { /* старі браузери */ }
    function move(ev) {
      if (ev.pointerId !== e.pointerId) return;
      var dx = ev.clientX - x, dy = ev.clientY - y; if (!moved && Math.hypot(dx, dy) < 8) return;
      moved = true; c.classList.add('drag'); c.style.transform = 'translate(' + dx + 'px,' + (dy - 14) + 'px) rotate(' + Math.max(-7, Math.min(7, dx * 0.03)) + 'deg) scale(1.08)';
      var h = under(ev.clientX, ev.clientY); if (h !== over) { over = h; Object.keys(flag).forEach(function (k) { flag[k].classList.toggle('over', k === h); }); }
    }
    function end(ev) {
      if (ev.pointerId !== e.pointerId) return;
      ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, i) { c.removeEventListener(t, i ? end : move); });
      Object.keys(flag).forEach(function (k) { flag[k].classList.remove('over'); });
      var h = ev.type === 'pointerup' && moved ? under(ev.clientX, ev.clientY) : null;
      if (h) return drop(c, h);
      c.classList.remove('drag'); c.style.transform = '';
      if (moved) hold(null);
    }
    c.addEventListener('pointermove', move); c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }

  function drop(c, h) {
    var s = c.dataset.s; if (c.classList.contains('busy')) return;
    if (home[s] !== h) {
      miss++; Sound.play('wrong'); c.classList.remove('drag'); c.style.transform = ''; hold(null);
      flag[h].classList.remove('no'); void flag[h].offsetWidth; flag[h].classList.add('no'); help.textContent = T.wrong;
      if (miss >= 3 && !easy) { easy = true; help.textContent = T.easy; }
      return;
    }
    c.classList.add('busy'); hold(null); placed.push(s); State.save();
    seat(s); flag[h].classList.remove('yes'); void flag[h].offsetWidth; flag[h].classList.add('yes'); Sound.play('right'); C.earn(T.each, flag[h]); c.remove(); help.textContent = easy ? T.easy : T.help;
    if (placed.length === names.length) { C.finish(task); hint.remove(); C.later(1500, C.next); }
  }

  hint.onclick = function () {
    var c = held || tray.firstChild; if (!c) return;
    if (!C.spend(CONTENT.prices.hint)) { help.textContent = F.hintPoor; Sound.play('wrong'); return; }
    Sound.play('magic'); hold(c); glow(home[c.dataset.s]);
  };
};
