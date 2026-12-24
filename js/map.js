// Карта: замок, сім точок і сліди між ними.
var GameMap = (function () {
  // Положення точок у відсотках: [лежачи], [стоячи]
  var GATE = [[66, 97], [66, 98]];
  var POS = [
    [[50, 60], [50, 61]],
    [[85, 72], [79, 77]],
    [[73, 32], [77, 42]],
    [[14, 70], [21, 72]],
    [[37, 84], [46, 90]],
    [[26, 34], [23, 42]],
    [[49, 17], [50, 17]]
  ];

  var ICONS = {
    hall: '<path d="M8 54V28L32 10l24 18v26z"/><path d="M26 54V40a6 6 0 0 1 12 0v14M16 34v8M48 34v8M32 10V4"/>',
    hoops: '<circle cx="14" cy="26" r="8"/><circle cx="32" cy="16" r="10"/><circle cx="50" cy="26" r="8"/><path d="M14 34v22M32 26v30M50 34v22"/>',
    book: '<path d="M32 18C24 11 14 11 6 14v36c8-3 18-3 26 4 8-7 18-7 26-4V14c-8-3-18-3-26 4z"/><path d="M32 18v36M13 24h11M13 32h11M40 24h11M40 32h11"/>',
    trees: '<path d="M20 6L6 30h8L4 48h32L26 30h8z"/><path d="M20 48v10M46 20l-9 16h5l-7 14h24l-8-14h5zM46 50v8"/>',
    cauldron: '<path d="M8 26h48M12 26c-6 20 4 28 20 28s26-8 20-28"/><path d="M18 52l-4 7M46 52l4 7M24 18c-4-5 4-7 0-12M38 18c-4-5 4-7 0-12"/>',
    tower: '<path d="M20 58V26h24v32zM16 26L32 4l16 22z"/><path d="M29 40a3 3 0 0 1 6 0v7h-6zM14 58h36"/>',
    door: '<path d="M14 58V26a18 18 0 0 1 36 0v32z"/><path d="M20 58V28a12 12 0 0 1 24 0v30M32 16v42"/><circle cx="28" cy="40" r="1.5"/><circle cx="36" cy="40" r="1.5"/>'
  };

  function el(id) { return document.getElementById(id); }

  function tower(x, base, w, h, roof) {
    var y = base - h, s = '<path d="M' + x + ' ' + base + 'V' + y + 'h' + w + 'V' + base + '"/>';
    s += '<path d="M' + (x - 8) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - roof) + 'L' + (x + w + 8) + ' ' + y + 'z"/>';
    for (var wy = y + 26; wy < base - 24; wy += 52) {
      s += '<path d="M' + (x + w / 2 - 5) + ' ' + (wy + 18) + 'v-12a5 5 0 0 1 10 0v12z"/>';
    }
    return s;
  }

  function drawArt() {
    var s = '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">';
    s += tower(230, 470, 62, 250, 100) + tower(330, 470, 46, 170, 74) + tower(455, 450, 90, 300, 120);
    s += tower(620, 470, 50, 190, 80) + tower(705, 470, 66, 235, 96);
    s += '<path d="M292 410H330M376 390H455M545 390H620M670 410H705"/>';
    s += '<path d="M376 390v-14h12v14h14v-14h12v14h14v-14h12v14M545 390v-14h14v14h16v-14h14v14h16v-14h14v14"/>';
    s += '<path d="M120 500c90-40 180-30 260-32h240c100 2 180-8 260 34M60 560c140-50 240 10 360-14s260-20 520 10"/>';
    s += '<path d="M90 640q18-10 36 0t36 0 36 0M640 650q18-10 36 0t36 0 36 0 36 0M420 672q14-8 28 0t28 0"/>';
    s += '</g>';
    el('map-art').innerHTML = s;
  }

  function points() {
    var d = State.data;
    el('map-points').innerHTML = CONTENT.chapters.map(function (c, i) {
      var st = c.id < d.chapter ? 'done' : c.id === d.chapter ? 'now' : 'closed';
      return '<button type="button" class="point ' + st + '" data-id="' + c.id + '">' +
        '<span class="glow"></span><svg viewBox="0 0 64 64" aria-hidden="true">' + ICONS[c.icon] + '</svg>' +
        '<span class="name">' + c.name + '</span></button>';
    }).join('');
  }

  // Розставляє точки й сліди за справжнім розміром карти. animate: пустити сліди до поточної точки.
  function layout(animate) {
    var box = el('map'), w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    var o = h > w ? 1 : 0;
    var all = [GATE].concat(POS).map(function (p) { return [p[o][0] * w / 100, p[o][1] * h / 100]; });
    Array.prototype.forEach.call(el('map-points').children, function (b, i) {
      b.style.left = all[i + 1][0] + 'px';
      b.style.top = all[i + 1][1] + 'px';
    });

    var svg = el('map-steps'), out = '', n = State.data.chapter, gap = Math.max(17, Math.min(w, h) / 30);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    for (var k = 0; k < n; k++) {
      var a = all[k], b = all[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      // Шлях трохи вигнутий, і сліди не заходять на значки.
      var bend = (k % 2 ? 1 : -1) * len * 0.12, nx = -dy / len, ny = dx / len, last = k === n - 1;
      var from = k ? 44 : 0, count = Math.floor((len - from - 46) / gap);
      for (var j = 0; j <= count; j++) {
        var t = (from + j * gap) / len, u = 4 * t * (1 - t), side = j % 2 ? 5 : -5;
        var x = a[0] + dx * t + nx * (bend * u + side), y = a[1] + dy * t + ny * (bend * u + side);
        var ang = Math.atan2(dy + ny * bend * 4 * (1 - 2 * t), dx + nx * bend * 4 * (1 - 2 * t)) * 180 / Math.PI + 90;
        out += '<g class="' + (last ? 'step fresh' : 'step') + (last && animate ? ' walk' : '') + '"' +
          (last && animate ? ' style="animation-delay:' + (0.4 + j * 0.16).toFixed(2) + 's"' : '') + '>' +
          '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(0) + ')">' +
          '<ellipse cx="0" cy="-3" rx="2.7" ry="4.6"/><ellipse cx="0" cy="5" rx="2" ry="2.3"/></g></g>';
      }
    }
    svg.innerHTML = out;
  }

  return {
    init: drawArt,
    render: function (animate) { points(); layout(animate); },
    layout: function () { layout(false); }
  };
})();
