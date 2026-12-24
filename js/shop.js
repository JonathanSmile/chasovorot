// Крамниця: товари для гри й талони, які Хранитель виконує в житті.
var Shop = (function () {
  var S = CONTENT.shop, tab = 'goods', watchers = [];
  var ICON = {
    scroll: '<path d="M14 10h30q6 0 6 6v32H20q-6 0-6-6z" fill="#f3e3b8" stroke="#8a5a1c" stroke-width="2.500"/><path d="M20 48h34q0 8-7 8H22q-8 0-8-8" fill="#d9bd80" stroke="#8a5a1c" stroke-width="2.500"/><path d="M27 24q1-6 6-6t6 5-6 7v4" fill="none" stroke="#8a2f1f" stroke-width="3.500" stroke-linecap="round"/><circle cx="33" cy="40" r="2.300" fill="#8a2f1f"/>',
    candle: '<rect x="23" y="26" width="18" height="30" rx="3" fill="#f4e4bd"/><path d="M23 32q4 9 7 1t6 4 5-5v-3q0-3-3-3H26q-3 0-3 3z" fill="#fff8e2"/><path d="M32 4c8 9 7 13 6 17s-4 6-6 6-5-2-6-6 1-9 6-17z" fill="#ffb02e"/><path d="M32 13c4 5 3 7 3 9s-2 4-3 4-3-2-3-4 0-5 3-9z" fill="#fff3b8"/>',
    sand: '<path d="M16 8h32M16 56h32M19 10c0 14 11 15 11 22S19 40 19 54M45 10c0 14-11 15-11 22s11 8 11 22" fill="none" stroke="#e2ab45" stroke-width="4" stroke-linecap="round"/><path d="M23 52q2-9 9-12 7 3 9 12zM25 20h14q-3 7-7 9-4-2-7-9z" fill="#ffd25c"/>',
    potion: '<path d="M26 8h12v14q14 5 14 19 0 17-20 17T12 41q0-14 14-19z" fill="rgba(210,230,255,.25)" stroke="#dbe9f7" stroke-width="2.500"/><path d="M15 39q8-4 17 0t17 0q2 17-17 17T15 39z" fill="#f4b52e"/><rect x="24" y="4" width="16" height="8" rx="2.500" fill="#9a6838"/><circle cx="26" cy="47" r="2" fill="#fff3c0"/><circle cx="36" cy="44" r="2.500" fill="#fff3c0"/>',
    bean: '<path d="M14 24q4-14 18-10 6 2 12-1 10-2 10 11-2 24-24 27Q12 53 11 38q0-8 3-14z" fill="#e2557a"/><path d="M19 25q3-7 10-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="36" cy="34" r="2" fill="#a92b50"/><circle cx="28" cy="42" r="2" fill="#a92b50"/><circle cx="44" cy="26" r="2" fill="#a92b50"/>',
    film: '<rect x="8" y="26" width="48" height="28" rx="4" fill="#2c2440" stroke="#e2b252" stroke-width="2.500"/><path d="M8 24l46-12 2 9L10 32z" fill="#f1e2bd"/><path d="M18 21l7 8M31 18l7 8M44 14l7 8" stroke="#2c2440" stroke-width="5"/><path d="M27 34l13 7-13 7z" fill="#ffd25c"/>',
    hands: '<path d="M32 54C10 40 8 26 15 19t17 4q10-11 17-4t-17 35z" fill="#c8375a"/><path d="M18 25q3-5 8-3" stroke="#ffc4d2" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M44 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe08a"/>',
    dinner: '<ellipse cx="32" cy="50" rx="25" ry="6" fill="#d9a544"/><path d="M10 47a22 22 0 0 1 44 0z" fill="#f0c866" stroke="#8a5a1c" stroke-width="2"/><circle cx="32" cy="22" r="4" fill="#ffe3a0" stroke="#8a5a1c" stroke-width="2"/><path d="M17 42q3-11 12-13" stroke="#fff6d8" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M20 16q-3-4 0-8M44 16q3-4 0-8" stroke="#ff9db0" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    cup: '<path d="M12 26h32v14q0 14-16 14T12 40z" fill="#a83a2e"/><path d="M44 30q11-1 11 7t-12 8" fill="none" stroke="#a83a2e" stroke-width="5"/><ellipse cx="28" cy="26" rx="16" ry="5" fill="#5b2f18"/><circle cx="23" cy="25" r="3.500" fill="#fff6ea"/><circle cx="31" cy="26" r="3.500" fill="#fff6ea"/><path d="M22 17q-3-4 0-8M33 17q-3-4 0-8" stroke="#f1e2bd" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    crown: '<path d="M10 48L6 20l14 11L32 10l12 21 14-11-4 28z" fill="#f0bd4a" stroke="#8a5a1c" stroke-width="2.500" stroke-linejoin="round"/><rect x="10" y="47" width="44" height="8" rx="2" fill="#c8882a"/><circle cx="32" cy="38" r="4" fill="#c8375a"/><circle cx="19" cy="41" r="3" fill="#4a8fd8"/><circle cx="45" cy="41" r="3" fill="#4a8fd8"/>'
  };
  function make(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }
  function art(k) { var i = make('span', 'art'); i.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[k] + '</svg>'; return i; }

  // Кнопки підказок і свічки на екрані мають одразу бачити покупку
  function watch(el, fn) { watchers.push([el, fn]); fn(); }
  function changed() { watchers = watchers.filter(function (w) { return w[0].isConnected; }); watchers.forEach(function (w) { w[1](); }); }

  function coupon(id) { return S.coupons.filter(function (c) { return c.id === id; })[0]; }
  function buy(it, isCoupon) {
    var d = State.data; if (d.coins < it.price) { Sound.play('wrong'); return null; }
    var note = S.bought; State.addCoins(-it.price);
    if (isCoupon) d.coupons.push({ id: it.id, used: false });
    else if (it.bean) {
      var all = S.beans.reduce(function (s, b) { return s + b.w; }, 0), r = Math.random() * all, b = S.beans[0]; for (var i = 0; i < S.beans.length; i++) { r -= S.beans[i].w; if (r <= 0) { b = S.beans[i]; break; } }
      State.addCoins(b.c); if (b.h) d.bag.hints += b.h; if (b.k) d.bag.candles += b.k; note = b.t;
    } else d.bag[it.bag] += it.n;
    State.save(); App.bar(); changed(); Sound.play(isCoupon ? 'fanfare' : 'coin'); return note;
  }

  function draw(box, note) {
    var d = State.data; box.innerHTML = ''; box.className = 'shop';
    var head = make('div', 'shop-head'), tabs = make('div', 'tabs'); head.appendChild(make('h2', '', S.title)); var purse = make('b', 'purse price', String(d.coins)); head.appendChild(purse); box.appendChild(head);
    [['goods', S.goods], ['mine', S.mine]].forEach(function (t) { var b = make('button', 'tab' + (tab === t[0] ? ' on' : ''), t[1]); b.onclick = function () { tab = t[0]; Sound.play('tap'); draw(box); }; tabs.appendChild(b); });
    var x = make('button', 'tab shut', S.close); x.onclick = function () { Sound.play('tap'); App.closeModal(); changed(); }; tabs.appendChild(x); box.appendChild(tabs);
    var chest = d.chapter < 7 && !d.chests[d.chapter];
    box.appendChild(make('p', 'shop-note' + (note ? ' news' : ''), note || (tab === 'goods' && chest ? S.keep : '\u00a0')));
    var list = make('div', 'shelf'); box.appendChild(list);
    function card(it, real) {
      var c = make('div', 'ware' + (real ? ' real' : '')), t = make('div', 'about'); c.appendChild(art(it.icon)); t.appendChild(make('b', '', it.name)); t.appendChild(make('p', '', it.text)); c.appendChild(t);
      var b = make('button', 'btn btn-coin'); b.setAttribute('aria-label', S.buy + ': ' + it.name); b.dataset.id = it.id; b.appendChild(make('span', 'price', String(it.price))); if (d.coins < it.price) b.classList.add('btn-off');
      b.onclick = function () { var n = buy(it, real), y = list.scrollTop; draw(box, n || S.poor); box.querySelector('.shelf').scrollTop = y; }; c.appendChild(b); return c;
    }
    if (tab === 'goods') { list.appendChild(make('h3', '', S.magic)); S.items.forEach(function (i) { list.appendChild(card(i)); }); list.appendChild(make('h3', '', S.real)); S.coupons.forEach(function (i) { list.appendChild(card(i, true)); }); return; }
    var any = false;
    S.items.forEach(function (i) { if (!i.bag || !d.bag[i.bag]) return; any = true; var c = make('div', 'ware'), t = make('div', 'about'); c.appendChild(art(i.icon)); t.appendChild(make('b', '', i.name)); t.appendChild(make('p', '', S.left + ': ' + d.bag[i.bag])); c.appendChild(t); list.appendChild(c); });
    d.coupons.forEach(function (k) { var i = coupon(k.id); if (!i) return; any = true; var c = make('div', 'ware real' + (k.used ? ' spent' : '')), t = make('div', 'about'); c.appendChild(art(i.icon)); t.appendChild(make('b', '', i.name)); t.appendChild(make('p', '', k.used ? S.used_ : i.text)); c.appendChild(t); if (!k.used) { var b = make('button', 'btn', S.use); b.onclick = function () { Sound.play('tap'); ticket(box, k, i); }; c.appendChild(b); } list.appendChild(c); });
    if (!any) list.appendChild(make('p', 'shop-empty', S.empty));
  }
  // Великий талон, який показують Хранителю
  function ticket(box, k, it) {
    box.innerHTML = ''; var t = make('div', 'ticket'), row = make('div', 'row row-mid'), yes = make('button', 'btn', S.sure), no = make('button', 'btn btn-dark', S.later);
    t.appendChild(art(it.icon)); t.appendChild(make('h2', '', it.name)); t.appendChild(make('p', '', it.text)); box.appendChild(t); box.appendChild(make('p', 'shop-note news', S.show));
    yes.onclick = function () { k.used = true; State.save(); Sound.play('fanfare'); draw(box); }; no.onclick = function () { Sound.play('tap'); draw(box); }; row.appendChild(yes); row.appendChild(no); box.appendChild(row);
  }
  return { open: function () { tab = 'goods'; App.modal(function (box) { draw(box); }); }, watch: watch, changed: changed };
})();
