// Сховані сторінки фанфіка: збірка, пошук пропущених і читання після фіналу.
var Tale = (function () {
  var T = CONTENT.tale;
  function el(id) { return document.getElementById(id); }
  function make(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }
  function count() { var p = State.data.pages, n = 0; for (var i = 1; i < 8; i++) if (p[i]) n++; return n; }
  // Кнопка з'являється після першої знахідки, а після фіналу – завжди
  function refresh() { var b = el('pages'), n = count(); b.hidden = !n && State.data.final < 3; b.lastChild.textContent = n; b.setAttribute('aria-label', T.button + ': ' + n + ' / 7'); }
  function awake() { return State.data.final >= 3; }

  function found(n) {
    var first = !count(); State.data.pages[n] = true; State.save(); refresh(); Sound.play('hope'); var k = count();
    Chapter.toast(k === 7 ? T.all + (awake() ? '' : ' ' + T.wake) : first ? T.found[0] : T.found[1] + ': ' + k + ' / 7'); el('pages').classList.remove('new'); void el('pages').offsetWidth; el('pages').classList.add('new');
  }
  function seek(n) { App.closeModal(); Chapter.enter(n, true); }
  function offer(c) { App.modal(function (box) { box.appendChild(make('h2', '', c.name)); box.appendChild(make('p', '', T.left)); var r = make('div', 'row row-end'), a = make('button', 'btn', T.look), b = make('button', 'btn btn-quiet', T.close); a.onclick = function () { Sound.play('tap'); seek(c.id); }; b.onclick = App.closeModal; r.appendChild(a); r.appendChild(b); box.appendChild(r); }); }

  function open() {
    if (awake() && count() === 7) return App.modal(function (box) { read(box, 1); });
    App.modal(function (box) {
      box.appendChild(make('h2', '', T.title)); box.appendChild(make('p', '', awake() ? T.button + ': ' + count() + ' / 7' : T.asleep)); var l = make('div', 'leaves');
      T.pages.forEach(function (p, i) { var n = i + 1, have = State.data.pages[n], b = make('button', 'leaf' + (have ? '' : ' lost'), have ? n : '?'); b.appendChild(make('small', '', have || awake() || n < State.data.chapter ? p.place : '\u00a0')); b.onclick = function () { Sound.play('tap'); if (have && awake()) { box.innerHTML = ''; read(box, n); } else if (!have && (awake() || n < State.data.chapter)) seek(n); }; l.appendChild(b); });
      box.appendChild(l); var r = make('div', 'row row-end'), c = make('button', 'btn', T.close); c.onclick = App.closeModal; r.appendChild(c); box.appendChild(r);
    });
  }
  function read(box, n) {
    var p = T.pages[n - 1], have = State.data.pages[n]; box.innerHTML = ''; box.className = 'paper tale'; box.scrollTop = 0; Sound.play('paper');
    var h = make('div'); h.appendChild(make('h2', '', T.title)); h.appendChild(make('p', 'place', n + '. ' + p.place)); box.appendChild(h); var t = make('div', 'text');
    if (have) p.text.forEach(function (x, i) { var q = make('p', '', x); q.style.animationDelay = i * 0.14 + 's'; t.appendChild(q); }); else t.appendChild(make('p', '', T.missing));
    if (n === 7 && have) t.appendChild(make('p', 'fin', T.end)); box.appendChild(t);
    var f = make('div', 'foot'), a = make('button', 'btn btn-quiet', T.prev), b = make('button', 'btn', n < 7 ? T.next : T.close); if (n === 1) a.classList.add('hid'); a.onclick = function () { read(box, n - 1); }; b.onclick = function () { if (n < 7) read(box, n + 1); else App.closeModal(); };
    f.appendChild(a); f.appendChild(make('span', '', n + ' / 7')); f.appendChild(b); box.appendChild(f);
    if (n < 7) { var x = make('button', 'btn btn-quiet', T.close); x.onclick = App.closeModal; f.insertBefore(x, b); }
  }
  return { init: function () { el('pages').addEventListener('click', function () { Sound.play('tap'); open(); }); refresh(); }, found: found, count: count, refresh: refresh, offer: offer, open: open };
})();
