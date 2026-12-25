// Прихована панель Хранителя: 5 швидких дотиків по місяцю.
var Keeper = (function () {
  var T = CONTENT.keeper, taps = [];

  function btn(act, val, text, cls) {
    return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '" data-val="' + val + '">' + text + '</button>';
  }

  function draw(box, view) {
    var d = State.data, html = '<h2>' + T.title + '</h2>';
    if (view === 'sure') {
      html += '<p>' + T.sure + '</p><div class="row">' + btn('wipe', '', T.yes, 'btn-danger') + btn('home', '', T.no) + '</div>';
    } else {
      if (!State.works()) html += '<p class="warn">' + T.noSave + '</p>';
      html += '<h3>' + T.chapter + '</h3><div class="keeper-list">' + CONTENT.chapters.map(function (c) {
        return btn('jump', c.id, c.id + '. ' + c.name, d.entered && c.id === d.chapter ? 'is-now' : 'btn-quiet');
      }).join('') + '</div>';
      html += '<h3>' + T.coins + ' (' + d.coins + ')</h3><div class="row">' +
        [10, 50, 100].map(function (n) { return btn('coins', n, '+' + n, 'btn-quiet'); }).join('') + '</div>';
      if (d.coupons.length) html += '<h3>' + T.coupons + '</h3><ul class="spell-list">' + d.coupons.map(function (c, i) { var it = CONTENT.shop.coupons.filter(function (x) { return x.id === c.id; })[0]; return it ? '<li>' + it.name + (c.used ? ' – ' + CONTENT.shop.used_ : ' ' + btn('given', i, T.give, 'btn-quiet')) + '</li>' : ''; }).join('') + '</ul>';
      if (Tale.count() < 7) html += '<div class="row">' + btn('pages', '', T.pages, 'btn-quiet') + '</div>';
      html += view === 'spells'
        ? '<ul class="spell-list">' + CONTENT.chapters.filter(function (c) { return c.spells.length; }).map(function (c) {
            return '<li>' + c.id + '. ' + c.spells.join(' / ') + '</li>';
          }).join('') + '</ul>'
        : '<div class="row">' + btn('spells', '', T.spells, 'btn-quiet') + '</div>';
      html += '<div class="row row-end">' + btn('ask', '', T.reset, 'btn-danger') + btn('close', '', T.close) + '</div>';
    }
    box.innerHTML = html;
  }

  function open() {
    var view = 'home';
    App.modal(function (box) {
      draw(box, view);
      box.onclick = function (e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var act = b.dataset.act, val = +b.dataset.val;
        if (act === 'close') return App.closeModal();
        if (act === 'jump') { State.jump(val); App.closeModal(); return App.start(true); }
        if (act === 'wipe') { State.reset(); App.closeModal(); return App.start(); }
        if (act === 'coins') { State.addCoins(val); App.bar(); }
        if (act === 'pages') { for (var i = 1; i < 8; i++) State.data.pages[i] = true; State.save(); Tale.refresh(); }
        if (act === 'given') { State.data.coupons[val].used = true; State.save(); }
        if (act === 'ask') view = 'sure';
        if (act === 'home') view = 'home';
        if (act === 'spells') view = 'spells';
        draw(box, view);
      };
    });
  }

  return {
    tap: function () {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < 2500; });
      taps.push(now);
      if (taps.length >= 5) { taps = []; open(); }
    }
  };
})();
