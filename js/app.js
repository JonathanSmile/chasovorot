// Екрани, вхід, верхня панель і поведінка на планшеті.
var App = (function () {
  var E = CONTENT.entry, misses = 0, busy = false;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function el(id) { return document.getElementById(id); }
  function wait(ms, fn) { setTimeout(fn, calm.matches ? Math.min(ms, 60) : ms); }

  /* ---------- Верхня панель ---------- */
  var GEM = '<svg viewBox="0 0 36 48" aria-hidden="true"><path class="socket" d="M18 2L33 15 27 41 18 46 9 41 3 15z"/>' +
    '<g class="gem"><path d="M18 6L29.500 16.500 18 20z" fill="#fff3c4"/><path d="M18 6L6.500 16.500 18 20z" fill="#ffd46e"/><path d="M6.500 16.500L18 20 11.500 38.500z" fill="#f0a02c"/><path d="M29.500 16.500L18 20l6.500 18.500z" fill="#ffc04a"/><path d="M18 20l6.500 18.500L18 42l-6.500-3.500z" fill="#c9701a"/><path d="M18 6l3 8-3 6-3-6z" fill="#fffbe8" opacity=".85"/></g></svg>';
  function dial(late) { // late: північ уже настала
    var s = '', i, a, R = ['XII', 'III', 'VI', 'IX'];
    for (i = 0; i < 60; i++) { a = i * 6; s += '<path d="M60 ' + (i % 5 ? 18.5 : 17) + 'V' + (i % 5 ? 20.5 : 23) + '" transform="rotate(' + a + ' 60 60)" stroke="#e9c46a" stroke-width="' + (i % 5 ? 0.7 : 1.8) + '"/>'; }
    for (i = 0; i < 24; i++) { a = i / 24 * Math.PI * 2; s += '<circle cx="' + (60 + Math.sin(a) * 49.5).toFixed(1) + '" cy="' + (60 - Math.cos(a) * 49.5).toFixed(1) + '" r="1.700" fill="#fff0bf"/>'; }
    for (i = 0; i < 4; i++) { a = i * Math.PI / 2; s += '<text x="' + (60 + Math.sin(a) * 30).toFixed(1) + '" y="' + (64.5 - Math.cos(a) * 30).toFixed(1) + '">' + R[i] + '</text>'; }
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" fill="url(#g-gold)"/><circle cx="60" cy="60" r="53.500" fill="#5b3510"/><circle cx="60" cy="60" r="52" fill="url(#g-gold2)"/><circle cx="60" cy="60" r="45" fill="#3b210a"/><circle cx="60" cy="60" r="43.500" fill="url(#g-night)"/>' + s +
      '<g stroke-linecap="round"><path d="M60 62L60 38M57.500 44h5" stroke="#ffe6a6" stroke-width="4" transform="rotate(' + (late ? 0 : -0.5) + ' 60 60)"/><path d="M60 64V25" stroke="#ffe6a6" stroke-width="2.600" transform="rotate(' + (late ? 0 : -6) + ' 60 60)"/><path class="tick" d="M60 70V23" stroke="#ff7a4a" stroke-width="1.200"/></g><circle cx="60" cy="60" r="4" fill="url(#g-gold)"/><path d="M27 42a38 38 0 0 1 62-8c-20-7-46-4-62 8z" fill="#fff" opacity=".13"/></svg>';
  }
  function bar() {
    var d = State.data, got = 0, s = '';
    CONTENT.chapters.forEach(function (c) { if (d.chests[c.id]) got++; });
    for (var i = 1; i <= 7; i++) s += '<i class="shard' + (d.chests[i] ? ' on' : '') + '">' + GEM + '</i>';
    el('shards').innerHTML = s;
    el('shards').setAttribute('aria-label', 'Уламки часоворота: ' + got + ' із 7');
    countTo(d.coins);
    el('clock').textContent = d.final ? '00:00' : '23:59';
    if (el('dial').dataset.f !== String(d.final)) { el('dial').dataset.f = d.final; el('dial').innerHTML = dial(d.final > 0); el('dial').classList.toggle('alive', d.final > 0); }
    el('bar').classList.toggle('in-game', d.entered);
    if (d.faculty) document.documentElement.dataset.faculty = d.faculty;
    else delete document.documentElement.dataset.faculty;
    muteIcon(); Tale.refresh();
  }

  // Лічильник монет докручується до нового числа, монета підстрибує.
  var shownCoins = null, counter = 0;
  function countTo(n) {
    var out = el('coins-n'), from = shownCoins, t0 = performance.now(), id = ++counter;
    shownCoins = n;
    if (from === null || from === n || calm.matches) { out.textContent = n; return; }
    el('coins').classList.remove('hop'); void el('coins').offsetWidth; el('coins').classList.add('hop');
    (function step(t) {
      if (id !== counter) return;
      var k = Math.min(1, Math.max(0, (t - t0) / 700)); out.textContent = Math.round(from + (n - from) * k);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function muteIcon() {
    var off = State.data.muted;
    el('mute').setAttribute('aria-label', off ? CONTENT.sound.off : CONTENT.sound.on);
    el('mute').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>' +
      (off ? '<path d="M16 9l5 6M21 9l-5 6"/>' : '<path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11"/>') + '</svg>';
  }

  /* ---------- Екрани ---------- */
  function show(name) {
    ['entry', 'map', 'room'].forEach(function (n) { el('screen-' + n).hidden = n !== name; });
    el('app').classList.toggle('at-entry', name === 'entry');
    el('app').classList.toggle('in-room', name === 'room');
  }

  // slow: карта вперше малюється на очах, інакше проступає швидко
  function start(slow) {
    Chapter.leave();
    bar();
    if (State.data.entered) {
      show('map');
      placeMoon();
      el('map').className = Stage.ok && !calm.matches ? 'drawing' : '';
      GameMap.render(!slow);
      Stage.openMap(function () { el('map').className = 'ready'; });
      Sound.play('ink');
    } else {
      resetEntry();
      show('entry');
      placeMoon();
      Stage.home();
    }
  }

  // На вході місяць справжній, у небі: кнопку ставимо точно на нього.
  function placeMoon() {
    var m = document.querySelector('.moon'), entry = !State.data.entered && Stage.ok;
    m.removeAttribute('style');
    if (!entry) return;
    var p = Stage.moon(), r = Math.max(30, p.r * 1.2);
    m.style.cssText = 'position:absolute;width:' + 2 * r + 'px;height:' + 2 * r + 'px;left:' + Math.max(0, p.x - r) + 'px;top:' + Math.max(0, p.y - r) + 'px';
  }

  /* ---------- Вхід ---------- */
  function resetEntry() {
    misses = 0; busy = false;
    el('cover').hidden = false;
    el('cover').className = '';
    el('scroll').hidden = true;
    el('scroll').className = '';
    el('gate-a').value = '';
    el('gate-msg').textContent = '';
    el('gate-help').hidden = true;
  }

  function unfold() {
    if (busy) return;
    busy = true;
    el('cover').className = 'gone';
    if (Stage.ok) { Sound.play('burst'); Stage.burst(unroll); }
    else unroll();
  }

  // Сувій розгортається згори вниз: вікно їде вниз, вміст стоїть на місці.
  function unroll() {
    el('cover').hidden = true;
    el('scroll').hidden = false;
    Sound.play('paper');
    var sheet = el('scroll').querySelector('.sheet'), slide = sheet.firstChild, low = el('scroll').querySelector('.roll-bottom');
    var h = sheet.offsetHeight;
    busy = false;
    if (calm.matches || !sheet.animate) return;
    var o = { duration: 1100, easing: 'cubic-bezier(.3,.1,.2,1)' };
    sheet.animate([{ transform: 'translateY(' + -h + 'px)' }, { transform: 'none' }], o);
    slide.animate([{ transform: 'translateY(' + h + 'px)' }, { transform: 'none' }], o);
    low.animate([{ transform: 'translateY(' + -h + 'px)' }, { transform: 'none' }], o);
  }

  function answer(e) {
    e.preventDefault();
    if (busy) return;
    var v = el('gate-a').value.replace(/\D/g, ''), msg = el('gate-msg');
    if (!v) { msg.textContent = E.empty; return; }
    if (v !== E.answer) {
      msg.textContent = E.wrong[Math.min(misses, E.wrong.length - 1)];
      misses++;
      el('gate-help').hidden = misses < E.wrong.length;
      el('gate-a').value = '';
      Sound.play('wrong');
      Stage.wrong();
      el('gate').classList.remove('shake');
      void el('gate').offsetWidth;
      el('gate').classList.add('shake');
      return;
    }
    busy = true;
    el('gate-a').blur();
    State.data.entered = true;
    State.save();
    Sound.play('magic');
    wait(350, depart);
  }

  // Політ над озером до замку, спалах, і на його місці карта.
  function depart() {
    el('scroll').className = 'gone';
    if (!Stage.ok) { start(true); busy = false; return; }
    Sound.play('fly');
    Stage.fly(function () {
      el('flash').className = 'on';
      wait(420, function () {
        start(true);
        el('flash').className = 'off';
        busy = false;
      });
    });
  }

  /* ---------- Вікно поверх гри ---------- */
  function modal(fill) {
    var box = el('modal-box');
    box.onclick = null; box.innerHTML = ''; box.className = 'paper';
    fill(box);
    el('modal').hidden = false;
    box.scrollTop = 0;
  }
  function closeModal() { el('modal').hidden = true; el('modal-box').className = 'paper'; el('modal-box').innerHTML = ''; }

  function say(title, text) {
    modal(function (box) {
      box.innerHTML = '<h2></h2><p></p><div class="row row-end"><button type="button" class="btn"></button></div>';
      box.querySelector('h2').textContent = title;
      box.querySelector('p').textContent = text;
      box.querySelector('.btn').textContent = CONTENT.map.ok;
      box.querySelector('.btn').onclick = closeModal;
    });
  }

  /* ---------- Планшет ---------- */
  // Висота за тим, що справді видно: враховує панелі Chrome і клавіатуру.
  function fit() {
    var v = window.visualViewport;
    if (v && v.scale > 1.01) return;
    var h = Math.round(v ? v.height : window.innerHeight);
    document.documentElement.style.setProperty('--h', h + 'px');
    document.documentElement.classList.toggle('short', h < 500);
    window.scrollTo(0, 0);
    Stage.layout();
    placeMoon();
    if (!el('screen-map').hidden) GameMap.layout();
  }

  function init() {
    el('title').textContent = E.title;
    el('folded-hint').textContent = E.folded;
    if (Stage.ok) document.documentElement.style.setProperty('--paper-img', 'url(' + Stage.paperImage(900, 640) + ')');
    el('gate-lead').textContent = E.lead;
    el('gate-q').textContent = E.question;
    el('gate-ok').textContent = E.ok;
    el('gate-help').textContent = E.help;

    el('folded').addEventListener('click', unfold);
    el('gate').addEventListener('submit', answer);
    el('gate-help').addEventListener('click', function () { el('gate-msg').textContent = E.helpText; });
    el('mute').addEventListener('click', function () { Sound.toggle(); muteIcon(); Sound.play('tap'); });
    Tale.init(); Chapter.init();
    el('shop').setAttribute('aria-label', CONTENT.shop.open);
    el('shop').addEventListener('click', function () { Sound.play('tap'); Shop.open(); });
    el('back').setAttribute('aria-label', CONTENT.flow.toMap);
    el('back').addEventListener('click', function () { Sound.play('tap'); start(); });
    document.querySelector('.moon').addEventListener('click', Keeper.tap);
    el('map-points').addEventListener('click', function (e) {
      var b = e.target.closest('.point');
      if (!b) return;
      var c = CONTENT.chapters[b.dataset.id - 1], n = State.data.chapter;
      Sound.play('tap');
      if (c.id === n && Chapter.ready(n) && (!State.data.chests[7] || n === 7)) { if (el('map').className === 'drawing') return; Chapter.enter(n); return; }
      if (c.id < n && !State.data.pages[c.id]) return Tale.offer(c);
      say(c.name, c.id === n ? CONTENT.map.soon : c.id < n ? CONTENT.map.done : CONTENT.map.closed);
    });

    // Без щипка, подвійного дотику й довгого натискання.
    ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
    });
    document.addEventListener('touchmove', function (e) {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });

    window.addEventListener('resize', fit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);

    fit();
    start();
    // Перший кадр сцени готовий: піднімаємо завісу.
    requestAnimationFrame(function () { requestAnimationFrame(function () { el('veil').className = 'up'; }); });
  }

  return { init: init, start: start, show: show, coins: function () { countTo(State.data.coins); }, bar: bar, modal: modal, closeModal: closeModal, say: say };
})();
App.init();
