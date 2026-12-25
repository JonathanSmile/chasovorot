// Цикл розділу: записка, завдання, скриня, печатка, закляття.
var Games = {};
var Chapter = (function () {
  var F = CONTENT.flow, n = 0, run = 0, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var seeking = false;
  // Дотик повз кнопки й панелі може влучити в сховану сторінку. Під час ігор на весь екран не заважаємо.
  function probe(e) {
    if (e.target !== ui() || ui().classList.contains('arena')) return; var a = el('app').getBoundingClientRect(); if (!Stage.touch || !Stage.touch(e.clientX - a.left, e.clientY - a.top)) return;
    e.stopPropagation(); Tale.found(n); if (seeking) later(2300, function () { App.start(); });
  }
  function el(id) { return document.getElementById(id); }
  function ui() { return el('room-ui'); }

  // Відкладена дія, яка не спрацює, якщо гравчиня вже вийшла з кімнати.
  function later(ms, fn) { var r = run; setTimeout(function () { if (r === run) fn(); }, calm.matches ? Math.min(ms, 80) : ms); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
  function put(cls) { var u = ui(); u.className = cls || ''; u.innerHTML = ''; u.scrollTop = 0; return u; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function view(v) { Stage.view(v); }

  // search: зайти лише по сховану сторінку
  function enter(num, search) {
    n = num; seeking = !!search; var r = ++run, S = CONTENT.story[n];
    Sound.play('fly'); Stage.dive(n);
    el('map').className = 'drawing';
    setTimeout(function () {
      if (r !== run) return;
      el('fade').className = 'on';
      setTimeout(function () {
        if (r !== run) { el('fade').className = ''; return; }
        App.show('room'); put();
        Stage.enter(S.room, 'note', !State.data.pages[n]);
        if (State.data.faculty && Stage.room && Stage.room.house) Stage.room.house(State.data.faculty);
        el('fade').className = '';
        if (seeking) { if (Stage.chest) Stage.view(Stage.room.views && !Stage.room.views.chest ? 'turner' : 'chest'); var q = make('p', 'say seek', CONTENT.tale.here); put('bottom').appendChild(q); return; }
        next();
      }, calm.matches ? 50 : 480);
    }, Stage.ok && !calm.matches ? 850 : 50);
  }

  // Наступний незавершений крок. Після перезавантаження починаємо з нього ж.
  function next() {
    var d = State.data, S = CONTENT.story[n];
    if (!d.notes[n]) return note(S);
    for (var i = 0; i < S.tasks.length; i++) if (!d.tasks[S.tasks[i].id]) return Games[S.tasks[i].game](S.tasks[i], api);
    if (!d.chests[n]) return chest();
    seal(S);
  }
  function finish(task) { State.data.tasks[task.id] = true; delete State.data.parts[task.id]; State.save(); }

  // Монети летять від місця, де їх зароблено, до лічильника.
  function earn(sum, from) {
    var bag = State.data.bag; if (bag.luck > 0) { bag.luck--; sum += Math.min(10, sum); Shop.changed(); }
    State.addCoins(sum); Sound.play('coin'); fly(from, el('coins'), Math.min(8, Math.max(2, Math.round(sum / 5)))); setTimeout(App.bar, calm.matches ? 0 : 520);
  }
  function fly(from, to, count) {
    if (calm.matches || !from || !from.animate) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    for (var i = 0; i < count; i++) (function (i) {
      var c = make('i', 'flying'); el('app').appendChild(c);
      var mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 220, my = Math.min(y0, y1) + Math.abs(y0 - y1) * 0.35 - 60 * Math.random();
      c.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)', opacity: 0 }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.15) rotateY(260deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.6) rotateY(620deg)', opacity: 0.9 }],
        { duration: 720, delay: i * 55, easing: 'cubic-bezier(.45,.05,.5,1)', fill: 'both' }).onfinish = function () { c.remove(); };
    })(i);
  }

  /* Записка на берегах підручника: слова проступають чорнилом */
  function note(S) { view('note'); letter(S.note, function () { State.data.notes[n] = true; State.save(); next(); }); }
  function letter(lines, go, cls) {
    var u = put(cls || 'center'), p = make('div', 'paper letter'), t = 0.5;
    lines.forEach(function (l) {
      var q = make('p', l[0] === 'Д. М.' ? 'draco' : 'hermione');
      l[1].split(' ').forEach(function (w) { var s = make('span', '', w); s.style.animationDelay = t.toFixed(2) + 's'; t += 0.09 + w.length * 0.018; q.appendChild(s); q.appendChild(document.createTextNode(' ')); });
      var a = make('span', 'sign', '– ' + l[0]); a.style.animationDelay = t.toFixed(2) + 's'; t += 0.7; q.appendChild(a); p.appendChild(q);
    });
    var b = make('button', 'btn', F.next); b.style.animationDelay = t.toFixed(2) + 's'; b.classList.add('late');
    b.onclick = function () { Sound.play('tap'); go(); };
    p.appendChild(b); u.appendChild(p); Sound.play('paper');
  }

  /* Скриня */
  function chest() {
    view('chest');
    if (Stage.chest) { Stage.chest.place(Stage.room.chestAt); later(720, function () { Sound.play('thud'); }); }
    var u = put('bottom'), p = make('div', 'plate'), price = CONTENT.prices.chest, rich = State.data.coins >= price;
    p.appendChild(make('p', 'say', rich ? F.chest : F.chestPoor));
    var row = make('div', 'row row-mid'), go = make('button', 'btn btn-coin', F.chestOpen); go.appendChild(make('span', 'price', String(price)));
    if (!rich) go.classList.add('btn-off');
    row.appendChild(go);
    if (!rich) { var q = make('button', 'btn', F.bonus); q.appendChild(make('span', 'price', '+' + CONTENT.prices.bonus)); q.onclick = function () { Sound.play('tap'); Games.bonus(api, chest); }; row.appendChild(q); }
    go.onclick = function () {
      if (State.data.coins < price) { Sound.play('wrong'); if (Stage.chest) Stage.chest.shake(); return; }
      go.onclick = null;
      // Спершу зберігаємо, щоб перезавантаження не з'їло монети.
      State.data.chests[n] = true; State.addCoins(-price);
      fly(el('coins'), go, 7); Sound.play('chest'); p.classList.add('gone');
      var done = function () { App.bar(); Sound.play('magic'); later(900, function () { seal(CONTENT.story[n]); }); };
      if (!Stage.chest) { later(400, done); return; }
      var r = run, s = el('shards').children[n - 1].getBoundingClientRect(), a = el('app').getBoundingClientRect();
      Stage.slot(s.left + s.width / 2 - a.left, s.top + s.height / 2 - a.top);
      App.coins();
      Stage.chest.open(function () { if (r === run) done(); });
    };
    p.appendChild(row); u.appendChild(p);
  }

  /* Печатка для Хранителя, потім закляття з бирки */
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function wax(k, mark) {
    return '<svg class="wax" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="wx" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#e2574a"/><stop offset=".45" stop-color="#a5231f"/><stop offset="1" stop-color="#560d10"/></radialGradient></defs>' +
      '<path d="M100 6c17-3 27 8 42 11s27 11 32 26 17 25 18 41-8 27-8 43-9 31-24 37-24 18-41 23-31-3-47 1-31-7-41-19-24-20-25-37 5-29 2-44 3-32 16-42 20-24 35-31 26-7 41-9z" fill="url(#wx)"/>' +
      '<circle cx="100" cy="99" r="66" fill="none" stroke="#4d0a0d" stroke-width="7" opacity=".75"/><circle cx="101" cy="101" r="66" fill="none" stroke="#f08a78" stroke-width="1.6" opacity=".6"/>' +
      (mark ? '<text class="big" x="101.500" y="137" text-anchor="middle" fill="#f3a08e">' + mark + '</text><text class="big" x="100" y="135" text-anchor="middle" fill="#4d0a0d">' + mark + '</text><g>' : '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#4d0a0d" stroke-width="6"><path d="M76 58h48M76 128h48M81 60c0 22 17 23 17 33s-17 11-17 33M119 60c0 22-17 23-17 33s17 11 17 33"/></g><g stroke="#f3a08e" stroke-width="1.700" transform="translate(1.500 2)"><path d="M76 58h48M76 128h48M81 60c0 22 17 23 17 33s-17 11-17 33M119 60c0 22-17 23-17 33s17 11 17 33"/></g>') + '</g>' +
      (mark ? '' : '<text x="100" y="156" text-anchor="middle" fill="#4d0a0d">' + ROMAN[k - 1] + '</text>') + '<path d="M44 58c12-24 34-36 60-37" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/></svg>';
  }
  function seal(S) {
    view('chest');
    if (Stage.chest && !Stage.chest.group.visible) Stage.chest.place(Stage.room.chestAt, true);
    var u = put('center'), p = make('div', 'paper sealed');
    p.innerHTML = wax(n);
    p.appendChild(make('h2', '', F.seal)); p.appendChild(make('p', 'hint', '«' + S.hint + '»'));
    var b = make('button', 'btn', F.sealNext); b.onclick = function () { Sound.play('tap'); spell(); }; p.appendChild(b); u.appendChild(p); Sound.play('thud');
  }

  // Українською й латиною, без різниці г/ґ, регістру, пробілів, апострофів. У довгому закляті прощаємо одну-дві описки.
  function norm(s) { return s.toLowerCase().replace(/ґ/g, 'г').replace(/[’'ʼ`"«».,!]/g, '').replace(/[\s\-–—]+/g, ' ').trim(); }
  function far(a, b) {
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; } }
    return p[b.length];
  }
  function matches(text, list) { var a = norm(text); return list.some(function (s) { var b = norm(s); return far(a.replace(/ /g, ''), b.replace(/ /g, '')) <= Math.floor(b.length / 8); }); }

  function spell() {
    var u = put('center'), f = make('form', 'paper spell'), miss = 0; f.noValidate = true; f.autocomplete = 'off';
    f.appendChild(make('p', 'lead', F.spell));
    var row = make('div', 'row'), i = make('input'), b = make('button', 'btn', F.spellOk), m = make('p', 'msg'); b.type = 'submit'; m.setAttribute('aria-live', 'polite');
    i.type = 'text'; i.setAttribute('aria-label', F.spellPlace); i.placeholder = F.spellPlace; i.maxLength = 40; ['autocomplete', 'autocorrect', 'autocapitalize'].forEach(function (k) { i.setAttribute(k, 'off'); }); i.spellcheck = false;
    row.appendChild(i); row.appendChild(b); f.appendChild(row); f.appendChild(m); u.appendChild(f);
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!norm(i.value)) { m.textContent = F.spellEmpty; return; }
      if (!matches(i.value, CONTENT.chapters[n - 1].spells)) {
        m.textContent = F.spellWrong[Math.min(miss++, F.spellWrong.length - 1)]; Sound.play('wrong');
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return;
      }
      f.onsubmit = function (e) { e.preventDefault(); }; i.blur();
      var d = State.data; if (d.spells.indexOf(n) < 0) d.spells.push(n); d.chapter = Math.min(7, n + 1); State.save();
      Sound.play('burst'); f.classList.add('cast');
      later(900, function () { el('flash').className = 'on'; later(450, function () { el('flash').className = 'off'; App.start(); }); });
    };
  }

  /* Три життя: свічки, що гаснуть */
  function lives(left) {
    var box = make('div', 'lives'), i; box.setAttribute('role', 'img');
    for (i = 0; i < CONTENT.lives; i++) { var c = make('i'); c.innerHTML = '<svg viewBox="0 0 24 44" aria-hidden="true"><rect x="6" y="19" width="12" height="23" rx="2.500" fill="#f1dfb4"/><path d="M6 23q2 5 4 1t4 2 4-3v-2.500q0-2-2-2H8q-2 0-2 2z" fill="#fff6dc"/><path d="M12 19v-4" stroke="#4a3018" stroke-width="1.600"/><path class="fire" d="M12 1c5 6 5.500 9 4.500 12S14 17 12 17s-3.500-1-4.500-4S7 7 12 1z" fill="#ffb02e"/><path class="fire" d="M12 7c2.500 3 2.500 5 2 6.500S13 16 12 16s-1.500-.7-2-2.500S9.500 10 12 7z" fill="#fff3b8"/></svg>'; box.appendChild(c); }
    box.set = function (n) { box.setAttribute('aria-label', F.lives + ': ' + n); Array.prototype.forEach.call(box.querySelectorAll('i'), function (c, k) { c.classList.toggle('off', k >= n); }); };
    box.set(left);
    var more = make('b', 'spare'); box.appendChild(more);
    Shop.watch(box, function () { more.textContent = State.data.bag.candles ? '+' + State.data.bag.candles : ''; }); return box;
  }
  function hintButton(price, use) {
    var b = make('button', 'btn btn-coin btn-hint', F.hint), tag = make('span', 'price', String(price)), bag = State.data.bag; b.appendChild(tag);
    b.onclick = function () {
      if (bag.hints > 0) { if (use() !== false) { bag.hints--; State.save(); Sound.play('magic'); Shop.changed(); } return; }
      if (State.data.coins < price) { Sound.play('wrong'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      if (use() !== false) { State.addCoins(-price); App.bar(); Sound.play('magic'); }
    };
    b.fresh = function () { bag = State.data.bag; tag.textContent = bag.hints > 0 ? bag.hints : price; tag.classList.toggle('free', bag.hints > 0); b.classList.toggle('btn-off', !bag.hints && State.data.coins < price); };
    Shop.watch(b, b.fresh); return b;
  }
  // Вступ до випробування: коротке пояснення й кнопка
  function intro(text, go, skip, label) {
    var u = put('bottom'), p = make('div', 'plate'), r = make('div', 'row row-mid'), b = make('button', 'btn', label || F.start); p.appendChild(make('p', 'say', text));
    b.onclick = function () { Sound.play('tap'); go(); }; r.appendChild(b);
    if (skip) { var s = make('button', 'btn btn-dark', F.skip); s.onclick = function () { Sound.play('tap'); skip(); }; r.appendChild(s); }
    p.appendChild(r); u.appendChild(p);
  }
  // Зміна ракурсу через коротке затемнення
  function cut(v, fn) { put(); el('fade').className = 'on'; later(480, function () { Stage.view(v, true); el('fade').className = ''; fn(); }); }
  function dots(marks, total) { // 1 – правильно, 0 – ні
    var d = make('div', 'dots'); for (var i = 0; i < total; i++) d.appendChild(make('i', i < marks.length ? (marks[i] ? 'on' : 'miss') : i === marks.length ? 'now' : '')); return d;
  }
  function part(task, fresh) { var g = State.data.parts; if (!g[task.id]) { g[task.id] = fresh; State.save(); } return g[task.id]; }

  // Помилка: спершу згорає запасна свічка, якщо вона є
  function hurt(part) {
    var bag = State.data.bag; if (bag.candles > 0) { bag.candles--; toast(CONTENT.shop.used.candle); } else part.lives--;
    State.save(); Shop.changed(); return part.lives;
  }
  // Піщинка часу: хибна відповідь не зараховується
  function rewind() { var bag = State.data.bag; if (!bag.sand) return false; bag.sand--; State.save(); Shop.changed(); Sound.play('magic'); toast(CONTENT.shop.used.sand); return true; }
  function toast(text) { var o = document.querySelector('.toast'); if (o) o.remove(); var p = make('p', 'toast', text); el('app').appendChild(p); setTimeout(function () { p.remove(); }, 2600); }

  /* Перетягування. Тягнемо копію поверх екрана, а сама картка лишається на місці:
     тому ні цілі, ні сусіди не зсуваються. Місця цілей запам'ятовуємо на початку. */
  var dragging = false;
  function drag(e, c, o) { // o: targets, pick(), drop(індекс), miss()
    if (dragging || e.button > 0) return; e.preventDefault(); dragging = true; o.pick();
    var app = el('app').getBoundingClientRect(), r = c.getBoundingClientRect(), x = e.clientX, y = e.clientY, far = false, ghost = null, spots = o.targets.map(function (t) { return t.getBoundingClientRect(); }), hot = -1;
    function at(v) { for (var i = 0; i < spots.length; i++) if (v.clientX >= spots[i].left && v.clientX <= spots[i].right && v.clientY >= spots[i].top && v.clientY <= spots[i].bottom) return i; return -1; }
    function mark(i) { if (i === hot) return; if (hot >= 0) o.targets[hot].classList.remove('over'); hot = i; if (i >= 0) o.targets[i].classList.add('over'); }
    function shift(dx, dy, s) { ghost.style.transform = 'translate(' + (r.left - app.left + dx) + 'px,' + (r.top - app.top + dy) + 'px) scale(' + s + ')'; }
    function move(v) {
      if (v.pointerId !== e.pointerId) return; var dx = v.clientX - x, dy = v.clientY - y; if (!far && Math.hypot(dx, dy) < 12) return;
      if (!far) { far = true; ghost = c.cloneNode(true); ghost.classList.add('ghost'); ghost.classList.remove('enter'); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px'; el('app').appendChild(ghost); c.classList.add('lift'); }
      shift(dx, dy - 12, 1.06); mark(at(v));
    }
    function end(v) {
      if (v.pointerId !== e.pointerId) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, k) { window.removeEventListener(t, k ? end : move); }); dragging = false; mark(-1); if (!ghost) return;
      var i = v.type === 'pointerup' && c.isConnected && Math.hypot(v.clientX - x, v.clientY - y) > 30 ? at(v) : -1, ok = i >= 0 && o.drop(i);
      if (ok || !c.isConnected) { ghost.remove(); c.classList.remove('lift'); return; }
      ghost.style.transition = 'transform .25s cubic-bezier(.2, .9, .3, 1)'; shift(0, 0, 1); setTimeout(function () { ghost.remove(); c.classList.remove('lift'); }, 250); if (i < 0) o.miss();
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  function leave() { run++; Array.prototype.forEach.call(document.querySelectorAll('.ghost,.toast'), function (g) { g.remove(); }); Stage.onBoom = null; el('app').classList.remove('hush'); el('flash').className = el('flash').className === 'on' ? 'off' : el('flash').className; if (Stage.room && Stage.room.game) Stage.room.game.stop(); if (el('fade')) el('fade').className = ''; if (ui()) put(); }

  var api = {
    enter: enter, leave: leave, init: function () { ui().addEventListener('pointerdown', probe, true); }, next: next, finish: finish, earn: earn, fly: function (from) { fly(from, el('coins'), 8); }, later: later, make: make, put: put, shuffle: shuffle, view: view, matches: matches, lives: lives, hint: hintButton, hurt: hurt, rewind: rewind, toast: toast, drag: drag, intro: intro, letter: letter, wax: wax, guard: function (fn) { var r = run; return function () { if (r === run) fn(); }; }, cut: cut, dots: dots, part: part,
    ready: function (k) { return !!CONTENT.story[k]; },
    spend: function (sum) { if (State.data.coins < sum) return false; State.addCoins(-sum); App.bar(); return true; }
  };
  return api;
})();
