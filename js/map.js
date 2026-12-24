// Карта: малюнок чорнилом, сім точок і сліди між ними.
var GameMap = (function () {
  // Положення у відсотках: [лежачи], [стоячи]
  var GATE = [[67, 96], [68, 96.5]];
  var POS = [
    [[50, 63], [50, 58]],
    [[86, 66], [80, 74]],
    [[75, 29], [79, 38]],
    [[13.5, 64], [19, 70]],
    [[35, 82], [45, 86]],
    [[25, 29], [21, 38]],
    [[50, 26], [50, 19]]
  ];
  var ink = document.createElement('canvas');

  function el(id) { return document.getElementById(id); }

  /* ---------- Перо ---------- */
  function Pen(c, k) {
    var s = 11;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function j(n) { return (r() - 0.5) * 2 * n * k; }
    var P = { r: r, j: j };
    function trace(p, shake) {
      c.beginPath(); c.moveTo(p[0][0] + j(shake), p[0][1] + j(shake));
      for (var i = 1; i < p.length; i++) {
        var a = p[i - 1], b = p[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (22 * k)));
        for (var q = 1; q <= n; q++) c.lineTo(a[0] + (b[0] - a[0]) * q / n + j(shake), a[1] + (b[1] - a[1]) * q / n + j(shake));
      }
    }
    P.line = function (p, w, alpha) {
      c.globalAlpha = alpha || 1; c.lineWidth = (w || 1.5) * k; trace(p, 0.55); c.stroke();
      if ((w || 1.5) > 1.2) { c.globalAlpha *= 0.35; c.lineWidth *= 0.6; trace(p, 1.3); c.stroke(); }
      c.globalAlpha = 1;
    };
    P.clear = function (p) {
      c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath();
      p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fill(); c.restore();
    };
    P.fill = function (p, alpha) {
      c.globalAlpha = alpha || 1; c.beginPath(); p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fill(); c.globalAlpha = 1;
    };
    P.shape = function (p, w) { P.clear(p); P.line(p.concat([p[0]]), w); };
    P.arc = function (x, y, rx, ry, a, b, w, alpha) {
      var p = [], n = Math.max(6, Math.round(Math.abs(b - a) * Math.max(rx, ry) / (7 * k)));
      for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; p.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); }
      P.line(p, w, alpha); return p;
    };
    P.hatch = function (x, y, w, h, gap, alpha) {
      for (var i = 0; i < h; i += gap * k) { var l = w * (0.55 + r() * 0.45); P.line([[x + w - l, y + i + l * 0.35], [x + w, y + i]], 0.8, alpha || 0.6); }
    };
    P.arch = function (x, y, w, h, dark) { // вікно або двері, y – низ
      var p = [[x - w / 2, y], [x - w / 2, y - h + w / 2]];
      for (var i = 0; i <= 8; i++) { var t = Math.PI + Math.PI * i / 8; p.push([x + Math.cos(t) * w / 2, y - h + w / 2 + Math.sin(t) * w / 2]); }
      p.push([x + w / 2, y]);
      P.clear(p); if (dark) P.fill(p, dark); P.line(p.concat([p[0]]), 1.1); return p;
    };
    P.tower = function (x, base, w, h, roof, flag) {
      var t = base - h, l = x - w / 2, q = x + w / 2, f = w * 0.14;
      P.shape([[l, base], [l, t], [q, t], [q, base]], 1.7);
      P.hatch(l + w * 0.62, t + f, w * 0.36, h - f, 5);
      for (var y = t + w * 0.75, n = 0; y < base - w * 0.2; y += w * 0.82, n++) P.arch(x - w * (n % 2 ? 0.2 : 0.02), y, w * 0.19, w * 0.4, 0.85);
      for (n = 0; n < h / (15 * k); n++) { var bx = l + r() * w * 0.55, by = t + r() * h; P.line([[bx, by], [bx + w * 0.13, by]], 0.8, 0.5); }
      P.shape([[l - f, t], [l - f, t - f * 1.1], [q + f, t - f * 1.1], [q + f, t]], 1.5);
      var ry = t - f * 1.1, a = [x, ry - roof];
      P.shape([[l - f * 1.5, ry], a, [q + f * 1.5, ry]], 1.8);
      for (n = 1; n < 9; n++) { var g = n / 9; P.line([[x + (w / 2 + f) * 0.05 + (w / 2 + f) * g * 0.1, ry - roof * (1 - g)], [x + (w / 2 + f * 1.4) * g, ry - roof * (1 - g) + 1]], 1, 0.75); }
      for (n = 1; n < 5; n++) P.line([[x, ry - roof * 0.94], [x + (w / 2 + f) * n / 5, ry]], 0.8, 0.55);
      if (flag) { P.line([a, [x, a[1] - w * 0.4]], 1.3); P.fill([[x, a[1] - w * 0.4], [x + w * 0.42, a[1] - w * 0.29], [x, a[1] - w * 0.17]], 0.9); }
    };
    P.pine = function (x, y, h) {
      var w = h * 0.27, left = [], right = [], n = 5;
      for (var i = 0; i <= n; i++) {
        var ty = y - h + h * 0.88 * i / n, tw = w * (i / n);
        left.push([x - tw, ty]); right.push([x + tw, ty]);
        if (i && i < n) { left.push([x - tw * 0.5, ty - h * 0.02]); right.push([x + tw * 0.5, ty - h * 0.02]); }
      }
      P.clear(left.concat(right.slice().reverse()));
      P.line([[x, y], [x, y - h * 0.12]], 2);
      P.line(left, 1.2); P.line(right, 1.2); P.line([left[left.length - 1], right[right.length - 1]], 1);
      for (i = 0; i < 9; i++) { var g = 0.2 + i * 0.075; P.line([[x + w * g * 0.1, y - h * (0.99 - g * 0.86)], [x + w * g * 0.85, y - h * (0.95 - g * 0.86)]], 1, 0.75); }
    };
    P.peak = function (x, y, w, h) {
      P.clear([[x - w, y], [x - w * 0.1, y - h], [x + w, y]]);
      P.line([[x - w, y], [x - w * 0.55, y - h * 0.42], [x - w * 0.38, y - h * 0.52], [x - w * 0.1, y - h], [x + w * 0.2, y - h * 0.66], [x + w * 0.42, y - h * 0.5], [x + w, y]], 1.6);
      for (var i = 0; i < 12; i++) { var g = i / 12; P.line([[x - w * 0.1 + w * g * 0.95, y - h * (1 - g) * 0.95], [x - w * 0.1 + w * g * 0.55, y - h * (1 - g) * 0.95 + h * 0.17]], 0.9, 0.6); }
    };
    P.wave = function (x, y, w) {
      var p = []; for (var i = 0; i <= 18; i++) p.push([x + w * i / 18, y + Math.sin(i * 1.05) * 2.6 * k]); P.line(p, 1.1, 0.75);
    };
    return P;
  }

  function frame(P, w, h, S, k) {
    var PI = Math.PI, g;
    [[14, 2], [20, 0.9]].forEach(function (b) { var m = b[0] * Math.min(1, k + 0.15); P.line([[m, m], [w - m, m], [w - m, h - m], [m, h - m], [m, m]], b[1]); });
    [[1, 1, 0, 0], [-1, 1, w, 0], [1, -1, 0, h], [-1, -1, w, h]].forEach(function (q) {
      var m = 20 * Math.min(1, k + 0.15), ox = q[2] + q[0] * m, oy = q[3] + q[1] * m, z = S * 0.36;
      for (var n = 1; n < 4; n++) {
        var a = [], t, g; for (t = 0; t <= 12; t++) { g = t / 12 * PI / 2; a.push([ox + q[0] * Math.cos(g) * z * n / 3, oy + q[1] * Math.sin(g) * z * n / 3]); } P.line(a, n === 3 ? 1.5 : 0.9);
      }
      for (n = 1; n < 6; n++) { g = n / 6 * PI / 2; P.line([[ox + q[0] * Math.cos(g) * z * 0.36, oy + q[1] * Math.sin(g) * z * 0.36], [ox + q[0] * Math.cos(g) * z * 0.97, oy + q[1] * Math.sin(g) * z * 0.97]], 0.9, 0.7); }
    });
  }
  function lake(P, lx, ly, lr, S) {
    var PI = Math.PI, i;
    P.arc(lx, ly, lr, lr * 0.4, 0, PI * 2, 1.6); P.arc(lx, ly, lr * 0.94, lr * 0.35, 0.3, 2.6, 0.9, 0.6);
    for (i = 0; i < 9; i++) P.wave(lx - lr * 0.62 + P.r() * lr * 0.9, ly - lr * 0.24 + i * lr * 0.06, S * 0.24);
    [[-0.3, 0.42, 1], [-0.08, 0.6, -1], [0.16, 0.5, 1], [0.38, 0.34, -1]].forEach(function (t) {
      var a = lx + lr * t[0], v = S * t[1], e = [], f = [];
      for (var n = 0; n <= 16; n++) { var u = n / 16, cx = a + t[2] * Math.sin(u * 4.6) * S * 0.09 * (0.3 + u), z = S * 0.05 * (1 - u * 0.88); e.push([cx - z, ly + S * 0.06 - v * u]); f.push([cx + z, ly + S * 0.06 - v * u]); }
      P.clear(e.concat(f.slice().reverse())); P.line(e, 1.5); P.line(f, 1.5);
      for (n = 2; n < 14; n += 2) P.arc(f[n][0] - S * 0.02, f[n][1], S * 0.011, S * 0.011, 0, PI * 2, 0.9);
    });
  }
  function rose(P, rx, ryy, R) {
    var PI = Math.PI, i;
    P.arc(rx, ryy, R * 0.62, R * 0.62, 0, PI * 2, 1.3); P.arc(rx, ryy, R * 0.55, R * 0.55, 0, PI * 2, 0.8);
    for (i = 0; i < 8; i++) {
      var an = (i % 2 ? PI / 4 : 0) + Math.floor(i / 2) * PI / 2, len = 0; an = i * PI / 4; len = i % 2 ? R * 0.6 : R;
      var tip = [rx + Math.cos(an) * len, ryy + Math.sin(an) * len], z1 = [rx + Math.cos(an + PI / 4) * R * 0.18, ryy + Math.sin(an + PI / 4) * R * 0.18], z2 = [rx + Math.cos(an - PI / 4) * R * 0.18, ryy + Math.sin(an - PI / 4) * R * 0.18];
      P.shape([[rx, ryy], z1, tip], 1.2); P.fill([[rx, ryy], z2, tip], 0.92);
    }
  }

  /* ---------- Земля для тривимірної карти ---------- */
  function ground(w, h, spots, u) {
    ink.width = w; ink.height = h;
    var c = ink.getContext('2d'), k = u / 95, P = Pen(c, k), tall = h > w, PI = Math.PI, i, n;
    c.strokeStyle = c.fillStyle = '#23130a'; c.lineCap = c.lineJoin = 'round';
    function at(q) { return [w / 2 + q[0] * u, h / 2 + q[1] * u]; }
    var all = [spots.gate].concat(spots.points).map(at);
    frame(P, w, h, u * 1.5, k * 1.1);
    // Горизонталі навколо кожного місця
    all.slice(1).forEach(function (q, j) {
      for (n = 0; n < 4; n++) {
        var r = u * (2.12 + n * 0.17), a, e = [];
        for (i = 0; i <= 60; i++) { a = i / 60 * PI * 2; var m = r * (1 + 0.07 * Math.sin(a * 3 + j * 2 + n * 0.3) + 0.04 * Math.sin(a * 5 + j)); e.push([q[0] + Math.cos(a) * m, q[1] + Math.sin(a) * m * 0.78]); }
        P.line(e, n ? 0.8 : 1.3, 0.55 - n * 0.1);
      }
    });
    // Стежки
    for (i = 0; i < 7; i++) {
      var a = all[i], b = all[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), s = i % 2 ? 1 : -1;
      for (var d = u * 1.2; d < len - u * 1.2; d += u * 0.24) { var t = d / len, z = 4 * t * (1 - t) * len * 0.2 * s, x = a[0] + dx * t - dy / len * z, y = a[1] + dy * t + dx / len * z; P.line([[x, y], [x + dx / len * u * 0.11, y + dy / len * u * 0.11]], 1.6, 0.5); }
    }
    var L = at(tall ? [4.3, 7.2] : [7.3, 5.05]); lake(P, L[0], L[1], u * (tall ? 1.35 : 1.6), u * 1.1);
    var R = at(tall ? [-4.6, 6.6] : [-8.1, 4.7]); rose(P, R[0], R[1], u * 0.85);
    // Горбки, трава й самотні ялинки у вільних місцях
    var busy = all.slice(1).map(function (q) { return [q[0], q[1], 2.75]; }).concat([[L[0], L[1], 2], [R[0], R[1], 1.3], [all[0][0], all[0][1], 1]]), put = 0;
    for (i = 0; i < 900 && put < 60; i++) {
      var hx = u * 0.9 + P.r() * (w - u * 1.8), hy = u * 0.9 + P.r() * (h - u * 1.8);
      if (busy.some(function (q) { return Math.hypot(q[0] - hx, (q[1] - hy) * 1.15) < q[2] * u; })) continue;
      busy.push([hx, hy, 0.62]); put++;
      if (put % 3 === 0) P.pine(hx, hy + u * 0.2, u * (0.42 + P.r() * 0.2));
      else if (put % 3 === 1) { P.arc(hx, hy, u * 0.3, u * 0.17, PI, PI * 2, 1.4); for (n = 0; n < 5; n++) P.line([[hx + u * (0.05 + n * 0.045), hy - u * (0.14 - n * 0.022)], [hx + u * (0.1 + n * 0.045), hy - u * 0.01]], 0.8, 0.6); }
      else for (n = -1; n < 2; n++) P.line([[hx + n * u * 0.05, hy], [hx + n * u * 0.09, hy - u * 0.12]], 1.1, 0.7);
    }
  }

  /* ---------- Малюнок (запасний варіант без 3D) ---------- */
  function draw(w, h, p, gate, S) {
    var d = Math.min(window.devicePixelRatio || 1, 2, 2400 / Math.max(w, h));
    ink.width = Math.round(w * d); ink.height = Math.round(h * d);
    var c = ink.getContext('2d'); c.scale(d, d);
    c.strokeStyle = c.fillStyle = '#23130a'; c.lineCap = c.lineJoin = 'round';
    var k = S / 105, P = Pen(c, k), tall = h > w, i, x, y, PI = Math.PI;
    var hall = p[0], pitch = p[1], lib = p[2], wood = p[3], dun = p[4], pre = p[5], room = p[6], base = hall[1] + S * 0.42;

    frame(P, w, h, S, k);

    // Гори на обрії
    var my = tall ? h * 0.27 : h * 0.2;
    [[0.1, 1], [0.19, 0.72], [0.31, 0.62], [0.69, 0.66], [0.81, 0.78], [0.91, 1]].forEach(function (m) { P.peak(w * m[0], my, S * 0.85 * m[1], S * 0.85 * m[1]); });

    // Скеля під замком
    x = [];
    for (i = 0; i <= 40; i++) { var g = i / 40; x.push([pre[0] - S * 0.3 + (lib[0] - pre[0] + S * 0.6) * g, base + S * 0.1 + Math.sin(g * PI) * S * 0.24 + P.j(4)]); }
    P.line(x, 1.6);
    for (i = 2; i < 39; i++) for (var n = 0; n < 2; n++) P.line([[x[i][0] + P.j(5), x[i][1] + 2], [x[i][0] - S * 0.05 + P.j(4), x[i][1] + S * (0.09 + P.r() * 0.13)]], 0.9, 0.55);

    // Замок: дальні вежі, стіни, головна вежа
    var span = lib[0] - pre[0], top = room[1] - S * 0.62;
    [[-0.36, 0.42, 0.30], [0.36, 0.45, 0.30], [-0.27, 0.62, 0.36], [0.28, 0.60, 0.34], [-0.17, 0.52, 0.30], [0.175, 0.70, 0.32]].forEach(function (t, q) {
      P.tower(hall[0] + span * t[0], base, S * t[2], (base - top) * t[1], S * 0.5, q % 2 === 0);
    });
    [-1, 1].forEach(function (s) {
      var a = hall[0] + s * span * 0.39, b = hall[0] + s * S * 0.3, l = Math.min(a, b), r = Math.max(a, b), t = base - S * 0.5;
      P.shape([[l, base], [l, t], [r, t], [r, base]], 1.6);
      var teeth = [[l, t]], z = S * 0.075; for (var q = l; q < r - z; q += z * 2) teeth.push([q, t - z], [q + z, t - z], [q + z, t], [q + z * 2, t]);
      P.line(teeth, 1.3); P.hatch(r - S * 0.18, t + 4, S * 0.16, S * 0.42, 5);
      for (q = l + S * 0.18; q < r - S * 0.1; q += S * 0.24) P.arch(q, base - S * 0.13, S * 0.08, S * 0.2, 0.85);
    });
    P.tower(room[0], base, S * 0.78, base - room[1] + S * 0.42, S * 0.6, true);
    // Двері, яких ніхто не може знайти
    P.clear([[room[0] - S * 0.36, room[1] + S * 0.4], [room[0] - S * 0.36, room[1] - S * 0.4], [room[0] + S * 0.36, room[1] - S * 0.4], [room[0] + S * 0.36, room[1] + S * 0.4]]);
    P.arch(room[0], room[1] + S * 0.38, S * 0.56, S * 0.76); P.arch(room[0], room[1] + S * 0.38, S * 0.42, S * 0.66);
    P.line([[room[0], room[1] + S * 0.38], [room[0], room[1] - S * 0.28]], 1.3);
    [-1, 1].forEach(function (s) {
      P.arc(room[0] + s * S * 0.1, room[1] + S * 0.18, S * 0.055, S * 0.09, 0, PI * 2, 1); P.arc(room[0] + s * S * 0.1, room[1] - S * 0.04, S * 0.055, S * 0.09, 0, PI * 2, 1);
      P.arc(room[0] + s * S * 0.035, room[1] + S * 0.08, 1.8 * k, 1.8 * k, 0, PI * 2, 2);
    });

    // Велика зала
    var hw = S * 0.88, hb = hall[1] + S * 0.42, ht = hall[1] - S * 0.12;
    P.shape([[hall[0] - hw, hb], [hall[0] - hw, ht], [hall[0] + hw, ht], [hall[0] + hw, hb]], 1.8);
    P.shape([[hall[0] - hw - S * 0.07, ht], [hall[0] - hw * 0.8, ht - S * 0.4], [hall[0] + hw * 0.8, ht - S * 0.4], [hall[0] + hw + S * 0.07, ht]], 1.8);
    for (i = 1; i < 6; i++) P.line([[hall[0] - hw + S * 0.02 * i, ht - S * 0.065 * i], [hall[0] + hw - S * 0.02 * i, ht - S * 0.065 * i]], 0.8, 0.5);
    for (i = 0; i < 40; i++) { x = hall[0] + P.j(hw / k * 0.9); y = ht - P.r() * S * 0.34; P.line([[x, y], [x, y + S * 0.05]], 0.8, 0.55); }
    for (i = -3; i <= 3; i++) {
      if (!i) continue;
      P.arch(hall[0] + i * S * 0.235, hb - S * 0.07, S * 0.14, S * 0.4, 0.8);
      P.line([[hall[0] + i * S * 0.235 + S * 0.118, hb], [hall[0] + i * S * 0.235 + S * 0.118, ht]], 1.2);
    }
    P.shape([[hall[0] - S * 0.19, hb], [hall[0] - S * 0.19, ht - S * 0.12], [hall[0], ht - S * 0.46], [hall[0] + S * 0.19, ht - S * 0.12], [hall[0] + S * 0.19, hb]], 1.8);
    P.arch(hall[0], hb, S * 0.2, S * 0.32, 0.9);
    P.arc(hall[0], ht - S * 0.09, S * 0.075, S * 0.075, 0, PI * 2, 1.3);
    for (i = 0; i < 6; i++) P.line([[hall[0], ht - S * 0.09], [hall[0] + Math.cos(i * PI / 3) * S * 0.07, ht - S * 0.09 + Math.sin(i * PI / 3) * S * 0.07]], 0.9);

    // Вежа старост на власній скелі
    function rock(q, r, y0) {
      var e = []; for (var n = 0; n <= 14; n++) { var a = n / 14; e.push([q[0] - r + 2 * r * a, y0 + Math.sin(a * PI) * r * 0.42 + P.j(4)]); } P.line(e, 1.5);
      for (n = 1; n < 14; n++) P.line([[e[n][0], e[n][1]], [e[n][0] + P.j(3), y0 + 3]], 0.9, 0.55);
      P.line([[q[0] - r, y0], [q[0] + r, y0]], 1.4);
    }
    rock(pre, S * 0.52, pre[1] + S * 0.38);
    P.tower(pre[0] - S * 0.3, pre[1] + S * 0.38, S * 0.24, S * 0.42, S * 0.3);
    P.tower(pre[0] + S * 0.06, pre[1] + S * 0.38, S * 0.42, S * 0.72, S * 0.54, true);

    // Бібліотека: будівля з куполом і стос книжок
    rock(lib, S * 0.56, lib[1] + S * 0.38);
    P.shape([[lib[0] - S * 0.44, lib[1] + S * 0.38], [lib[0] - S * 0.44, lib[1] - S * 0.04], [lib[0] + S * 0.3, lib[1] - S * 0.04], [lib[0] + S * 0.3, lib[1] + S * 0.38]], 1.7);
    var dome = []; for (i = 0; i <= 16; i++) { g = PI + PI * i / 16; dome.push([lib[0] - S * 0.07 + Math.cos(g) * S * 0.3, lib[1] - S * 0.1 + Math.sin(g) * S * 0.36]); }
    P.shape(dome, 1.8); P.line([[lib[0] - S * 0.43, lib[1] - S * 0.09], [lib[0] + S * 0.29, lib[1] - S * 0.09]], 1.5);
    for (i = -2; i <= 2; i++) P.arc(lib[0] - S * 0.07, lib[1] - S * 0.1, S * 0.07 * Math.abs(i) * 2 + 1, S * 0.35, i < 0 ? PI : -PI / 2, i < 0 ? PI * 1.5 : 0, 0.9, 0.7);
    P.line([[lib[0] - S * 0.07, lib[1] - S * 0.46], [lib[0] - S * 0.07, lib[1] - S * 0.6]], 1.5);
    for (i = 0; i < 4; i++) P.arch(lib[0] - S * 0.34 + i * S * 0.18, lib[1] + S * 0.32, S * 0.1, S * 0.3, 0.85);
    [[0, 0.34, 0.1], [0.03, 0.28, 0.09], [-0.02, 0.31, 0.1], [0.04, 0.24, 0.08]].reduce(function (yy, b) {
      var l = lib[0] + S * (0.29 + b[0]), z = S * b[1], u = S * b[2];
      P.shape([[l, yy], [l, yy - u], [l + z, yy - u], [l + z, yy]], 1.5); P.line([[l + z * 0.16, yy], [l + z * 0.16, yy - u]], 1.2); P.line([[l + z * 0.24, yy - u * 0.5], [l + z, yy - u * 0.5]], 0.7, 0.6);
      return yy - u;
    }, lib[1] + S * 0.42);

    // Поле для квідичу
    P.clear(P.arc(pitch[0], pitch[1] + S * 0.2, S * 0.72, S * 0.25, 0, PI * 2, 1.8)); P.arc(pitch[0], pitch[1] + S * 0.2, S * 0.72, S * 0.25, 0, PI * 2, 1.8);
    P.arc(pitch[0], pitch[1] + S * 0.2, S * 0.6, S * 0.19, 0, PI * 2, 0.9, 0.7);
    [-0.66, -0.42, 0.42, 0.66].forEach(function (o) {
      var a = pitch[0] + S * o, b = pitch[1] + S * (Math.abs(o) > 0.5 ? 0.24 : 0.06), z = S * 0.075, t = b - S * 0.46;
      P.shape([[a - z, b], [a - z * 0.8, t], [a + z * 0.8, t], [a + z, b]], 1.4); P.hatch(a, t + 3, z * 0.8, S * 0.42, 5);
      P.shape([[a - z * 1.3, t], [a, t - S * 0.16], [a + z * 1.3, t]], 1.4); P.fill([[a, t - S * 0.16], [a, t - S * 0.28], [a + S * 0.12, t - S * 0.23]], 0.9);
    });
    [[-0.17, 0.42], [0, 0.6], [0.17, 0.42]].forEach(function (o) {
      var a = pitch[0] + S * o[0], b = pitch[1] + S * 0.24, t = b - S * o[1];
      P.line([[a, b], [a, t]], 2); P.arc(a, t - S * 0.085, S * 0.085, S * 0.085, 0, PI * 2, 2.1);
    });

    // Озеро
    var ly = tall ? h * 0.93 : h * 0.86, lx = tall ? w * 0.84 : w * 0.85, lr = tall ? S * 0.85 : S * 1.05;
    lake(P, lx, ly, lr, S);

    // Заборонений ліс
    var trees = [];
    for (i = 0; i < 40; i++) { var a = P.r() * PI * 2, q = Math.sqrt(P.r()); trees.push([wood[0] + Math.cos(a) * q * S * 0.95, wood[1] + S * 0.12 + Math.sin(a) * q * S * 0.42, S * (0.36 + P.r() * 0.26)]); }
    trees.sort(function (m, n) { return m[1] - n[1]; }).forEach(function (t) { if (t[0] > S * 0.35) P.pine(t[0], t[1] + S * 0.1, t[2]); });

    // Підземелля: печера в розрізі
    var cave = []; for (i = 0; i <= 26; i++) { g = PI + PI * i / 26; cave.push([dun[0] + Math.cos(g) * S * (0.74 + P.r() * 0.05), dun[1] + S * 0.4 + Math.sin(g) * S * (0.76 + P.r() * 0.05)]); }
    P.shape(cave, 2);
    for (i = 1; i < 26; i++) { var o = cave[i], vx = o[0] - dun[0], vy = o[1] - dun[1] - S * 0.4; P.line([[o[0] + vx * 0.02, o[1] + vy * 0.02], [o[0] + vx * (0.12 + P.r() * 0.08), o[1] + vy * (0.12 + P.r() * 0.08)]], 1, 0.65); }
    [-1, 1].forEach(function (s) { P.arch(dun[0] + s * S * 0.42, dun[1] + S * 0.4, S * 0.24, S * 0.48, 0.16); P.line([[dun[0] + s * S * 0.42, dun[1] + S * 0.4], [dun[0] + s * S * 0.42, dun[1] - S * 0.08]], 0.9); });
    var pot = []; for (i = 0; i <= 18; i++) { g = -0.35 + (PI + 0.7) * i / 18; pot.push([dun[0] + Math.cos(g) * S * 0.21, dun[1] + S * 0.17 + Math.sin(g) * S * 0.18]); }
    P.shape(pot, 2); P.clear(P.arc(dun[0], dun[1] + S * 0.1, S * 0.22, S * 0.05, 0, PI * 2, 1.8)); P.arc(dun[0], dun[1] + S * 0.1, S * 0.22, S * 0.05, 0, PI * 2, 1.8);
    P.hatch(dun[0] + S * 0.04, dun[1] + S * 0.17, S * 0.14, S * 0.13, 4);
    [-0.13, 0.13].forEach(function (s) { P.line([[dun[0] + S * s, dun[1] + S * 0.3], [dun[0] + S * s * 1.4, dun[1] + S * 0.4]], 2); });
    for (i = 0; i < 3; i++) { var st = []; for (n = 0; n <= 12; n++) st.push([dun[0] + S * (i - 1) * 0.11 + Math.sin(n * 0.8 + i) * S * 0.035, dun[1] + S * 0.05 - n * S * 0.026]); P.line(st, 1.2, 0.8); }

    // Роза вітрів
    var rx = tall ? w * 0.16 : w * 0.075, ryy = tall ? h * 0.9 : h * 0.86, R = S * (tall ? 0.42 : 0.4);
    rose(P, rx, ryy, R);

    // Місце під підписи
    p.forEach(function (q, n) {
      var lw = S * [1.25, 1.35, 1.25, 1.45, 1.1, 1.2, 1.35][n], yy = q[1] + S * 0.62, gr;
      c.save(); c.globalCompositeOperation = 'destination-out'; c.translate(q[0], yy); c.scale(lw / 2, S * 0.2);
      gr = c.createRadialGradient(0, 0, 0.55, 0, 0, 1.15); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(-1.2, -1.2, 2.4, 2.4); c.restore();
    });
  }

  /* ---------- Точки й сліди ---------- */
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var LOCK = '<svg viewBox="0 0 20 20"><path d="M6 9V6.500a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="9" width="12" height="8.500" rx="1.800" fill="currentColor"/></svg>';
  function points() {
    var d = State.data;
    el('map-points').innerHTML = CONTENT.chapters.map(function (c, i) {
      var st = c.id < d.chapter ? 'done' : c.id === d.chapter ? 'now' : 'closed';
      return '<button type="button" class="point ' + st + '" data-id="' + c.id + '"><span class="tag"><b class="name"><i class="num">' + (st === 'closed' ? LOCK : ROMAN[i]) + '</i>' + c.name + '</b></span></button>';
    }).join('');
  }

  // 3D: підписи й зони дотику щокадру стоять під своїми моделями.
  var drawn = '', sizes = '', drop = 18;
  function solid(fast, first) {
    var a = el('app'), tall = a.clientWidth / a.clientHeight < 0.95, wh = Stage.board.size(tall), u = 100, key = tall ? 'tall' : 'wide', hud = el('bar').offsetHeight + (tall ? 8 : 26);
    var m = { hud: hud, now: State.data.chapter, fast: fast, first: first, w: wh[0] * u, h: wh[1] * u };
    if (key !== drawn) { drawn = key; ground(m.w, m.h, Stage.board.spots(tall), u); m.ink = ink; }
    sizes = '';
    Stage.setMap(m);
  }
  Stage.onMap = function (list) {
    var kids = el('map-points').children, top = el('screens').offsetTop, resize = !sizes; sizes = 'ok';
    list.forEach(function (p, i) {
      var b = kids[i]; if (!b) return;
      if (resize) { b.style.width = Math.max(64, p.half * 2) + 'px'; b.style.height = Math.max(60, p.y - p.top + 18) + 'px'; b.dataset.dx = Math.max(64, p.half * 2) / 2; b.dataset.dy = Math.max(60, p.y - p.top + 18); drop = top < 70 ? 4 : 18; }
      b.style.transform = 'translate(' + (p.x - b.dataset.dx).toFixed(1) + 'px,' + (p.y + drop - b.dataset.dy - top).toFixed(1) + 'px)';
    });
  };

  var memo = '';
  function layout(fresh, fast) {
    if (Stage.ok) return solid(fast, fresh);
    var box = el('map'), w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    var o = h > w ? 1 : 0, S = o ? Math.min(w * 0.155, h * 0.125) : Math.min(w * 0.1, h * 0.172);
    var all = [GATE].concat(POS).map(function (p) { return [p[o][0] * w / 100, p[o][1] * h / 100]; });
    var key = [w, h, State.data.chapter].join();
    if (key !== memo || fresh) {
      memo = key;
      draw(w, h, all.slice(1), all[0], S);
      if (!ink.parentNode) { ink.id = 'map-ink'; box.insertBefore(ink, box.firstChild); }
    }
    Array.prototype.forEach.call(el('map-points').children, function (b, i) {
      b.style.left = all[i + 1][0] + 'px'; b.style.top = all[i + 1][1] + 'px';
      b.style.width = Math.max(64, S * 1.24) + 'px'; b.style.height = Math.max(56, S * 1.42) + 'px';
    });

    var svg = el('map-steps'), out = '', n = State.data.chapter, gap = Math.max(12, S * 0.19), z = Math.max(0.62, S / 105);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    for (var k = 0; k < n; k++) {
      var p = all[k], q = all[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), last = k === n - 1;
      var bend = (k % 2 ? 1 : -1) * len * 0.16, nx = -dy / len, ny = dx / len, from = k ? S * 0.72 : 0;
      var count = Math.max(2, Math.floor((len - from - S * 0.72) / gap)), loop = count * 0.3 + 3.2;
      for (var j = 0; j <= count; j++) {
        var t = (from + j * gap) / len, u = 4 * t * (1 - t), side = (j % 2 ? 5.5 : -5.5) * z;
        var x = p[0] + dx * t + nx * (bend * u + side), y = p[1] + dy * t + ny * (bend * u + side);
        var ang = Math.atan2(dy + ny * bend * 4 * (1 - 2 * t), dx + nx * bend * 4 * (1 - 2 * t)) * 180 / Math.PI + 90;
        out += '<g class="step' + (last ? ' walk' : '') + '"' + (last ? ' style="animation-duration:' + loop.toFixed(1) + 's;animation-delay:' + (j * 0.3).toFixed(1) + 's"' : '') + '>' +
          '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(0) + ') scale(' + z.toFixed(2) + ')">' +
          '<path d="M0-8.500C3.200-8.500 3.900-5 3.300-2 2.900 0 2.400 1.200 0 1.200S-2.900 0-3.300-2C-3.900-5-3.200-8.500 0-8.500zM-2.200 3h4.400c.5 3-.4 5.200-2.200 5.200S-2.700 6-2.200 3z"/></g></g>';
      }
    }
    svg.innerHTML = out;
  }

  return {
    render: function (fast) { points(); layout(true, fast); },
    layout: function () { layout(false, true); }
  };
})();
