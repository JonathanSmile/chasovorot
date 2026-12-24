// Зіставлення: опис перетягнути на назву. Три життя. Обслуговує зілля й останній розділ.
Games.match = function (task, C) {
  var T = CONTENT.match, S = T[task.set], list = S.list, part = C.part(task, { done: [], lives: CONTENT.lives, order: C.shuffle(list.map(function (_, i) { return i; })) }), over = false, active = false, held = null;
  C.view('board');
  var u = C.put('sorting-game matching'), head = C.make('div', 'plate head'), words = C.make('div'), help = C.make('p', 'small', T.help), side = C.make('div', 'side'), candles = C.lives(part.lives), slots = C.make('div', 'slots'), pool = C.make('div', 'pool');
  words.appendChild(C.make('p', 'say', S.title)); words.appendChild(help); side.appendChild(candles); head.appendChild(words); head.appendChild(side); u.appendChild(head); u.appendChild(slots); u.appendChild(pool);
  var ICON = {
    bottle: '<svg viewBox="0 0 60 84" aria-hidden="true"><path d="M22 10h16v18q16 7 16 28 0 22-24 22T6 56q0-21 16-28z" fill="rgba(200,225,255,.2)" stroke="#dbe9f7" stroke-width="3"/><path class="ink" d="M9 52q10-5 21 0t21 0q3 23-21 23T9 52z"/><path d="M15 42q3-7 9-10" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".8"/><rect x="20" y="3" width="20" height="10" rx="3" fill="#9a6838"/></svg>',
    wand: '<svg viewBox="0 0 60 84" aria-hidden="true"><circle cx="30" cy="42" r="27" fill="#20153a" stroke="#d9a544" stroke-width="3"/><g class="ink" transform="rotate(38 30 42)"><path d="M28.500 8h3l2 48h-7z"/><path d="M25.500 56h9l1.500 20q-6 4-12 0z"/><path d="M25 58h10M24.700 63h10.600M24.500 68h11" stroke="rgba(0,0,0,.4)" stroke-width="1.600"/></g></svg>'
  }[S.icon];
  var slot = list.map(function (it, i) { var d = C.make('div', 'slot'); d.setAttribute('role', 'button'); d.dataset.i = i; d.style.setProperty('--c', it[2]); d.innerHTML = ICON; d.appendChild(C.make('b', '', it[0])); d.appendChild(C.make('p', 'desc')); d.onclick = function () { if (held !== null) drop(held, i); }; slots.appendChild(d); if (part.done.indexOf(i) >= 0) seat(i); return d; });
  function seat(i, free) { var d = slot ? slot[i] : slots.children[i]; d.classList.add('ok'); if (free) d.classList.add('free'); d.lastChild.textContent = list[i][1]; }
  var card = {}; part.order.forEach(function (i) { var c = C.make('button', 'clue', list[i][1]); card[i] = c; c.dataset.i = i; if (part.done.indexOf(i) >= 0) c.classList.add('out'); pool.appendChild(c); c.addEventListener('pointerdown', function (e) { grab(e, i); }); });

  function hold(i) { if (held !== null) card[held].classList.remove('held'); held = i; if (i !== null) card[i].classList.add('held'); slot.forEach(function (s) { s.classList.remove('glow'); }); }
  function under(x, y) { for (var i = 0; i < slot.length; i++) { var q = slot[i].getBoundingClientRect(); if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) return i; } return null; }
  function back(i) { card[i].classList.remove('drag'); card[i].classList.add('back'); card[i].style.transform = ''; }
  function grab(e, i) {
    if (active || over || card[i].classList.contains('out') || e.button > 0) return; e.preventDefault(); active = true; hold(i); Sound.play('tap'); var c = card[i], x = e.clientX, y = e.clientY, far = false; c.classList.remove('back');
    function move(v) { if (v.pointerId !== e.pointerId) return; var dx = v.clientX - x, dy = v.clientY - y; if (!far && Math.hypot(dx, dy) < 14) return; far = true; c.classList.add('drag'); c.style.transform = 'translate(' + dx + 'px,' + (dy - 12) + 'px) scale(1.05)'; var h = under(v.clientX, v.clientY); slot.forEach(function (s, k) { s.classList.toggle('over', k === h); }); }
    function end(v) { if (v.pointerId !== e.pointerId) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, k) { window.removeEventListener(t, k ? end : move); }); active = false; if (!c.isConnected) return; slot.forEach(function (s) { s.classList.remove('over'); }); var h = v.type === 'pointerup' && Math.hypot(v.clientX - x, v.clientY - y) > 36 ? under(v.clientX, v.clientY) : null; if (h !== null) return drop(i, h); back(i); }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  function drop(i, h) {
    if (over) return; if (slot[h].classList.contains('ok')) return back(i);
    if (h !== i) { part.lives--; State.save(); candles.set(part.lives); Sound.play('wrong'); help.textContent = T.wrong; back(i); hold(null); slot[h].classList.remove('no'); void slot[h].offsetWidth; slot[h].classList.add('no'); if (part.lives <= 0) giveUp(); return; }
    hold(null); part.done.push(i); State.save(); card[i].classList.remove('drag'); card[i].classList.add('out'); card[i].style.transform = ''; seat(i); help.textContent = T.help; Sound.play('right'); C.earn(S.each, slot[i]);
    if (part.done.length === list.length) { over = true; hint.remove(); C.finish(task); Sound.play('fanfare'); C.later(2400, C.next); }
  }
  function giveUp() { over = true; help.textContent = T.out; hint.remove(); C.finish(task); var left = part.order.filter(function (i) { return part.done.indexOf(i) < 0; }); left.forEach(function (i, n) { C.later(900 + n * 420, function () { card[i].classList.add('out'); seat(i, true); Sound.play('step'); }); }); C.later(4200 + left.length * 420, C.next); }
  var hint = C.hint(CONTENT.prices.hint, function () { if (over) return false; var i = held !== null ? held : part.order.filter(function (k) { return part.done.indexOf(k) < 0; })[0]; hold(i); slot[i].classList.add('glow'); }); side.appendChild(hint);
  if (part.lives <= 0) giveUp();
};
