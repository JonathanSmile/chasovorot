// Картка вліво чи вправо: «Канон чи фанон?», «Книга чи фільм?». Одна спроба.
Games.swipe = function (task, C) {
  var S = CONTENT.swipe, T = S[task.set], fresh = { marks: [], ids: C.shuffle(T.list.map(function (_, i) { return i; })).slice(0, T.count || 99) }, part = C.part(task, fresh);
  if (!part.ids) part = State.data.parts[task.id] = fresh;
  C.view('task');
  function ask() {
    var i = part.marks.length; if (i >= part.ids.length) { C.finish(task); return C.next(); }
    var it = T.list[part.ids[i]], u = C.put('center swipe'), card = C.make('div', 'paper card'), row = C.make('div', 'choices'), over = false, id = null, x0 = 0, dx = 0;
    var stamps = [C.make('b', 'stamp left', T.left), C.make('b', 'stamp right', T.right)], why = C.make('p', 'why', '\u00a0');
    card.appendChild(C.make('p', 'claim', it.s)); card.appendChild(why); card.appendChild(stamps[0]); card.appendChild(stamps[1]);
    [T.left, T.right].forEach(function (t, k) { var b = C.make('button', 'btn choice choice-' + k, t); b.onclick = function () { pick(k); }; row.appendChild(b); });
    u.appendChild(C.dots(part.marks, part.ids.length)); u.appendChild(card); u.appendChild(row); u.appendChild(C.make('p', 'small help', S.help));

    function lean(d) { dx = d; card.style.transform = 'translate(' + d + 'px,' + Math.abs(d) * 0.05 + 'px) rotate(' + d * 0.04 + 'deg)'; stamps[0].style.opacity = Math.min(1, Math.max(0, -d / 110)); stamps[1].style.opacity = Math.min(1, Math.max(0, d / 110)); }
    card.addEventListener('pointerdown', function (e) { if (over || id !== null) return; e.preventDefault(); id = e.pointerId; x0 = e.clientX; card.classList.remove('back'); window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); });
    function move(e) { if (e.pointerId === id) lean(e.clientX - x0); }
    function end(e) {
      if (e.pointerId !== id) return; id = null; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, k) { window.removeEventListener(t, k ? end : move); });
      if (over) return; if (e.type === 'pointerup' && Math.abs(dx) > 110) pick(dx < 0 ? 0 : 1); else { card.classList.add('back'); lean(0); }
    }
    function pick(k) {
      if (over) return; var ok = k === it.ok; if (!ok && C.rewind()) { card.classList.add('back'); lean(0); return; } over = true;
      card.classList.add('back'); card.style.transform = ''; stamps[1 - it.ok].style.opacity = 0; stamps[it.ok].style.opacity = 1; stamps[it.ok].classList.add('hit'); card.classList.add(ok ? 'yes' : 'nope');
      row.children[it.ok].classList.add('good'); if (!ok) row.children[k].classList.add('bad');
      if (it.why) why.textContent = it.why;
      part.marks.push(ok ? 1 : 0); State.save();
      if (ok) { Sound.play('right'); C.earn(T.each, card); } else Sound.play('wrong');
      C.later(it.why ? 2800 : ok ? 1400 : 2200, ask);
    }
  }
  if (part.marks.length) ask(); else C.intro(T.intro, ask);
};
