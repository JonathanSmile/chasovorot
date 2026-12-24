// Розірваний лист: 9 клаптиків із рваними краями. Чуже місце коштує життя, повз аркуш – ні.
Games.puzzle = function (task, C) {
  var T = CONTENT.puzzle, part = C.part(task, { placed: [], lives: CONTENT.lives, order: C.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]) }), over = false, active = false, picked = null;
  C.view('puzzle');
  var u = C.put('sorting-game puzzle'), head = C.make('div', 'plate head'), words = C.make('div'), help = C.make('p', 'small', T.help), side = C.make('div', 'side'), candles = C.lives(part.lives), field = C.make('div', 'field'), board = C.make('div', 'board');
  words.appendChild(C.make('p', 'say', T.title)); words.appendChild(help); side.appendChild(candles); head.appendChild(words); head.appendChild(side); u.appendChild(head); field.appendChild(board); u.appendChild(field);

  // Рвані лінії спільні для сусідів, тому краї сходяться точно. Координати 0–1.
  var seed = 5; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
  function tear(fixed, vertical) { var p = [], n = 24; for (var i = 0; i <= n; i++) { var t = i / n, o = i % 8 === 0 ? 0 : r() * 0.03 + Math.sin(i * 0.9 + fixed * 9) * 0.012; p.push(vertical ? [fixed + o, t] : [t, fixed + o]); } return p; }
  var V = [0, 1 / 3, 2 / 3, 1].map(function (x, i) { return tear(x, true).map(function (p) { return i % 3 ? p : [x, p[1]]; }); }), H = [0, 1 / 3, 2 / 3, 1].map(function (y, i) { return tear(y, false).map(function (p) { return i % 3 ? p : [p[0], y]; }); });
  function shape(k) {
    var c = k % 3, w = Math.floor(k / 3), a = c * 8, b = a + 8, d = w * 8, e = d + 8;
    return H[w].slice(a, b + 1).concat(V[c + 1].slice(d, e + 1), H[w + 1].slice(a, b + 1).reverse(), V[c].slice(d, e + 1).reverse());
  }
  function letter() { var l = C.make('div', 'torn'); T.text.forEach(function (t, i) { l.appendChild(C.make('p', i === 3 ? 'end' : '', t)); }); return l; }

  var W = 0, HH = 0, pos = {}, pieces = [];
  for (var k = 0; k < 9; k++) (function (k) {
    var s = C.make('div', 'cell'); board.appendChild(s);
    var p = C.make('div', 'piece'), cut = C.make('div', 'cut'); cut.style.clipPath = cut.style.webkitClipPath = 'polygon(' + shape(k).map(function (q) { return (q[0] * 100).toFixed(2) + '% ' + (q[1] * 100).toFixed(2) + '%'; }).join(',') + ')'; cut.appendChild(letter()); p.appendChild(cut); p.dataset.k = k;
    var grip = C.make('div', 'grip'); grip.style.left = (k % 3) * 100 / 3 + '%'; grip.style.top = Math.floor(k / 3) * 100 / 3 + '%'; p.appendChild(grip); field.appendChild(p); pieces.push(p);
    grip.addEventListener('pointerdown', function (e) { grab(e, k); });
  })(k);
  board.addEventListener('click', function (e) { if (picked === null) return; var c = cellAt(e.clientX, e.clientY); if (c !== null) drop(picked, c); });

  // Аркуш посередині; клаптики довкола (лежачи) або під ним (стоячи).
  function layout() {
    var f = field.getBoundingClientRect(), wide = f.width > f.height * 1.05, w = wide ? Math.min(f.width * 0.46, f.height * 1.22) : Math.min(f.width * 0.86, f.height * 0.68), h = w / 1.3;
    if (wide && h > f.height - 8) { h = f.height - 8; w = h * 1.3; } W = w; HH = h;
    var bx = (f.width - w) / 2, by = wide ? (f.height - h) / 2 : 4; field.style.setProperty('--w', w + 'px'); field.style.setProperty('--hh', h + 'px'); board.style.left = bx + 'px'; board.style.top = by + 'px';
    part.order.forEach(function (k, i) {
      var cw = w / 3, ch = h / 3, x, y;
      if (wide) { var left = i < 5, n = left ? 5 : 4, m = left ? i : i - 5, col = m % 2, lane = (bx - 8) / 2; x = (left ? 0 : bx + w + 8) + lane * (n === 5 && m === 4 ? 1 : col + 0.5); y = (Math.floor(m / 2) + 0.5) * f.height / (left ? 3 : 2); }
      else { var free = f.height - by - h - 8, per = 5, rw = i < 5 ? 5 : 4; x = ((i < 5 ? i : i - 5) + 0.5) * f.width / rw; y = by + h + 8 + (Math.floor(i / per) + 0.5) * free / 2; }
      x = Math.max(cw / 2, Math.min(f.width - cw / 2, x)); y = Math.max(ch / 2, Math.min(f.height - ch / 2, y));
      pos[k] = [x - (k % 3 + 0.5) * cw, y - (Math.floor(k / 3) + 0.5) * ch, r() * 14]; if (part.placed.indexOf(k) >= 0) pos[k] = null; put(k);
    });
  }
  function put(k, dx, dy) {
    var p = pieces[k], q = pos[k]; if (!q) { p.style.transform = 'translate(' + board.offsetLeft + 'px,' + board.offsetTop + 'px)'; p.classList.add('set'); return; }
    var o = ((k % 3 + 0.5) * W / 3) + 'px ' + ((Math.floor(k / 3) + 0.5) * HH / 3) + 'px'; p.style.transformOrigin = o;
    p.style.transform = 'translate(' + (q[0] + (dx || 0)) + 'px,' + (q[1] + (dy || 0)) + 'px) rotate(' + (dx === undefined ? q[2] : 0) + 'deg) scale(' + (dx === undefined ? 1 : 1.05) + ')';
  }
  function cellAt(x, y) { var b = board.getBoundingClientRect(), c = Math.floor((x - b.left) / b.width * 3), w = Math.floor((y - b.top) / b.height * 3); return c < 0 || c > 2 || w < 0 || w > 2 ? null : w * 3 + c; }
  function pick(k) { picked = k; pieces.forEach(function (p, i) { p.classList.toggle('held', i === k); }); Array.prototype.forEach.call(board.children, function (c) { c.classList.remove('glow'); }); }

  function grab(e, k) {
    if (over || active || !pos[k] || e.button > 0) return; e.preventDefault(); e.stopPropagation(); active = true; pick(k); Sound.play('paper');
    var x = e.clientX, y = e.clientY, far = false, p = pieces[k]; p.classList.add('drag');
    function move(v) { if (v.pointerId !== e.pointerId) return; if (Math.hypot(v.clientX - x, v.clientY - y) > 14) far = true; if (far) put(k, v.clientX - x, v.clientY - y); }
    function end(v) {
      if (v.pointerId !== e.pointerId) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, i) { window.removeEventListener(t, i ? end : move); }); active = false; p.classList.remove('drag');
      if (!far || v.type !== 'pointerup') return put(k);
      // Рахуємо за центром клаптика, а не за пальцем
      var f = field.getBoundingClientRect(), cx = f.left + pos[k][0] + (k % 3 + 0.5) * W / 3 + v.clientX - x, cy = f.top + pos[k][1] + (Math.floor(k / 3) + 0.5) * HH / 3 + v.clientY - y, c = cellAt(cx, cy);
      if (c !== null) return drop(k, c);
      pos[k][0] += Math.max(f.left, Math.min(f.right, cx)) - f.left - (pos[k][0] + (k % 3 + 0.5) * W / 3); pos[k][1] += Math.max(f.top, Math.min(f.bottom, cy)) - f.top - (pos[k][1] + (Math.floor(k / 3) + 0.5) * HH / 3); put(k);
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  function drop(k, c) {
    if (over || !pos[k]) return;
    if (part.placed.indexOf(c) >= 0) { put(k); return; } // місце вже зайняте – не помилка
    if (c !== k) { part.lives--; State.save(); candles.set(part.lives); Sound.play('wrong'); help.textContent = T.wrong; put(k); pick(null); if (part.lives <= 0) giveUp(); return; }
    pos[k] = null; part.placed.push(k); State.save(); pick(null); put(k); help.textContent = T.help; Sound.play('right'); C.earn(T.each + (part.placed.length === 9 ? T.whole : 0), board.children[k]);
    if (part.placed.length === 9) whole();
  }
  function whole() {
    over = true; C.finish(task); hint.remove(); board.classList.add('whole'); head.classList.add('hid');
    C.later(900, function () { Sound.play('magic'); field.classList.add('whole'); var b = C.make('button', 'btn late next', CONTENT.flow.next); b.onclick = function () { window.removeEventListener('resize', relay); Sound.play('tap'); C.next(); }; field.appendChild(b); });
  }
  function relay() { if (field.isConnected) layout(); else window.removeEventListener('resize', relay); }
  function giveUp() { over = true; help.textContent = T.out; hint.remove(); C.finish(task); var left = part.order.filter(function (k) { return pos[k]; }); left.forEach(function (k, i) { C.later(900 + i * 240, function () { pos[k] = null; part.placed.push(k); put(k); Sound.play('step'); }); }); C.later(1500 + left.length * 240, whole); }

  var hint = C.hint(CONTENT.prices.hint, function () { if (over) return false; var k = picked !== null ? picked : part.order.filter(function (q) { return pos[q]; })[0]; if (k === undefined) return false; pick(k); board.children[k].classList.add('glow'); });
  side.appendChild(hint);
  layout(); window.addEventListener('resize', relay);
  if (part.lives <= 0) giveUp(); else if (part.placed.length === 9) whole();
};
