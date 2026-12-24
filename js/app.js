// Екрани, вхід, верхня панель і поведінка на планшеті.
var App = (function () {
  var E = CONTENT.entry, misses = 0, busy = false;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function el(id) { return document.getElementById(id); }
  function wait(ms, fn) { setTimeout(fn, calm.matches ? Math.min(ms, 60) : ms); }

  /* ---------- Верхня панель ---------- */
  function bar() {
    var d = State.data, got = 0, s = '';
    CONTENT.chapters.forEach(function (c) { if (d.chests[c.id]) got++; });
    for (var i = 1; i <= 7; i++) s += '<i class="shard' + (d.chests[i] ? ' on' : '') + '"></i>';
    el('shards').innerHTML = s;
    el('shards').setAttribute('aria-label', 'Уламки часоворота: ' + got + ' із 7');
    el('coins-n').textContent = d.coins;
    el('bar').classList.toggle('in-game', d.entered);
    if (d.faculty) document.documentElement.dataset.faculty = d.faculty;
    else delete document.documentElement.dataset.faculty;
    muteIcon();
  }

  function muteIcon() {
    var off = State.data.muted;
    el('mute').setAttribute('aria-label', off ? CONTENT.sound.off : CONTENT.sound.on);
    el('mute').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>' +
      (off ? '<path d="M16 9l5 6M21 9l-5 6"/>' : '<path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11"/>') + '</svg>';
  }

  /* ---------- Екрани ---------- */
  function show(name) {
    ['entry', 'map'].forEach(function (n) { el('screen-' + n).hidden = n !== name; });
  }

  function start(animate) {
    bar();
    if (State.data.entered) { show('map'); GameMap.render(!!animate); }
    else { resetEntry(); show('entry'); }
  }

  /* ---------- Вхід ---------- */
  function resetEntry() {
    misses = 0; busy = false;
    el('folded').hidden = false;
    el('folded').classList.remove('open');
    el('gate').hidden = true;
    el('gate-a').value = '';
    el('gate-msg').textContent = '';
    el('gate-help').hidden = true;
  }

  function unfold() {
    if (busy) return;
    busy = true;
    Sound.play('paper');
    el('folded').classList.add('open');
    wait(750, function () {
      el('folded').hidden = true;
      el('gate').hidden = false;
      busy = false;
    });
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
    spill(function () { start(true); busy = false; });
  }

  // Чорнило заливає екран, під ним змінюється сцена.
  function spill(change) {
    var ink = el('ink'), s = '';
    [[50, 45], [18, 25], [82, 30], [28, 80], [76, 78]].forEach(function (p, i) {
      s += '<i style="left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + i * 0.09 + 's"></i>';
    });
    ink.innerHTML = s;
    ink.className = '';
    ink.hidden = false;
    wait(1300, function () {
      change();
      ink.className = 'dry';
      wait(1100, function () { ink.hidden = true; ink.innerHTML = ''; });
    });
  }

  /* ---------- Вікно поверх гри ---------- */
  function modal(fill) {
    var box = el('modal-box');
    box.onclick = null;
    fill(box);
    el('modal').hidden = false;
    box.scrollTop = 0;
  }
  function closeModal() { el('modal').hidden = true; el('modal-box').innerHTML = ''; }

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
    if (!el('screen-map').hidden) GameMap.layout();
  }

  function init() {
    el('folded-hint').textContent = E.folded;
    el('gate-lead').textContent = E.lead;
    el('gate-q').textContent = E.question;
    el('gate-ok').textContent = E.ok;
    el('gate-help').textContent = E.help;

    el('folded').addEventListener('click', unfold);
    el('gate').addEventListener('submit', answer);
    el('gate-help').addEventListener('click', function () { el('gate-msg').textContent = E.helpText; });
    el('mute').addEventListener('click', function () { Sound.toggle(); muteIcon(); Sound.play('tap'); });
    document.querySelector('.moon').addEventListener('click', Keeper.tap);
    el('map-points').addEventListener('click', function (e) {
      var b = e.target.closest('.point');
      if (!b) return;
      var c = CONTENT.chapters[b.dataset.id - 1], n = State.data.chapter;
      Sound.play('tap');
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

    GameMap.init();
    start();
    fit();
  }

  return { init: init, start: start, bar: bar, modal: modal, closeModal: closeModal };
})();
App.init();
