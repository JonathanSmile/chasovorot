// Тривимірна карта: пергамент на столі, з якого підіймаються сім місць.
// Закрите місце схоже на паперовий макет, відкрите оживає в кольорі.
function Diorama(K) {
  var T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.5, 120), time = K.time, tall = null;
  var between = K.between, ease = K.ease, clamp = K.clamp, rnd = K.rnd, PI = Math.PI;
  scene.background = new T.Color(0x0a0605);

  // Розміри аркуша й місця: [лежачи], [стоячи]
  var SIZE = [[20, 12.6], [13, 17.2]];
  var GATE = [[3.7, 5.5], [3.4, 7.9]];
  var POS = [
    [[0, 1.45], [0, 0.9]], [[7.1, 2.1], [4, 4.2]], [[5.9, -2.7], [4.1, -2.2]], [[-7, 1.5], [-4.1, 3]],
    [[-3.2, 3.95], [-0.7, 6.1]], [[-5.9, -2.7], [-4.1, -2.4]], [[0, -4.1], [0, -5.4]]
  ];
  var FRONT = [1.42, 1.15, 1.18, 1.25, 1.3, 1.02, 1.0], TOP = [2.7, 1.55, 2, 1.15, 1, 3.2, 3.8], GEM = [2.35, 1.9, 2.75, 1.9, 2, 3.9, 4.5], SCALE = [0.15, 0.145, 0.15, 0.14, 0.15, 0.145, 0.13];

  /* ---------- Світло ---------- */
  scene.add(new T.HemisphereLight(0xffdcb0, 0x2a1a12, 0.95));
  var key = new T.SpotLight(0xffd6a0, 900, 70, 0.62, 0.75, 1.7);
  key.position.set(-11, 19, 9); key.target.position.set(1, 0, -0.5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 8; key.shadow.camera.far = 45; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  var cool = new T.DirectionalLight(0x8fb0ff, 0.75); cool.position.set(9, 10, -12);
  var here = new T.PointLight(0xffa23c, 0, 7, 1.6);
  scene.add(key, key.target, cool, here);

  /* ---------- Стіл ---------- */
  var table = new T.Mesh(new T.PlaneGeometry(90, 70), K.rich(new T.MeshStandardMaterial({ color: 0x4a2813, roughness: 0.46, envMap: K.env, envMapIntensity: 0.25 }), 'wood'));
  table.rotation.x = -PI / 2; table.position.y = -0.12; table.receiveShadow = true; scene.add(table);

  /* ---------- Пергамент ---------- */
  var U = {
    uT: time, uPaper: { value: null }, uInk: { value: null }, uS: { value: new T.Vector2(20, 12.6) }, uOpen: { value: 0 }, uInkIn: { value: 0 },
    uFrom: { value: new T.Vector2() }, uNow: { value: new T.Vector2() }, uOn: { value: 0 }
  };
  var sheetMat = new T.MeshStandardMaterial({ roughness: 0.88, side: T.DoubleSide, transparent: true });
  sheetMat.onBeforeCompile = function (q) {
    Object.keys(U).forEach(function (k) { q.uniforms[k] = U[k]; });
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=vec2(uv.x,1.-uv.y);');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;uniform float uT,uOpen,uInkIn,uOn;uniform vec2 uS,uFrom,uNow;uniform sampler2D uPaper,uInk;vec3 glowE;\n' + K.NOISE)
      .replace('#include <color_fragment>', [
        '{vec2 p=(vM-.5)*uS;float D=length(uS);vec4 pa=texture2D(uPaper,vec2(vM.x,vM.y));float n=fbm3(p*1.1+20.);',
        'float o=uOpen*1.35-length(p)/D*1.7-(n-.5)*.35;float going=step(uOpen,.999);',
        'float ink=texture2D(uInk,vec2(vM.x,vM.y)).a;float w=uInkIn*1.5-distance(p,uFrom)/D*1.12-(n-.5)*.34;float on=smoothstep(0.,.05,w);',
        'vec3 c=mix(pa.rgb,vec3(.15,.07,.03),ink*on*.86);',
        'c=mix(c,vec3(.10,.03,.0),smoothstep(.16,.03,o)*going);',
        'diffuseColor=vec4(pow(c,vec3(2.2)),pa.a*mix(1.,smoothstep(0.,.012,o),going));if(diffuseColor.a<.02)discard;',
        'float em=smoothstep(0.,.015,o)*smoothstep(.10,0.,o)*going;',
        'float lead=smoothstep(-.03,0.,w)*smoothstep(.09,0.,w)*step(.001,uInkIn)*step(uInkIn,.999);',
        'glowE=vec3(3.,.75,.08)*em+vec3(2.,1.6,.7)*em*em+vec3(1.3,.62,.12)*lead*(.25+1.6*ink);',
        // чарівне коло під поточним місцем
        'vec2 d=p-uNow;d.y*=1.18;d/=1.27;float r=length(d),a=atan(d.y,d.x),fw=max(fwidth(r),.006);',
        'float c1=smoothstep(.030+fw,.030,abs(r-1.62)),c2=smoothstep(.014+fw,.014,abs(r-1.44)),c3=smoothstep(.016+fw,.016,abs(r-1.80));',
        'float tick=step(.62,fract((a+uT*.12)/6.2832*28.))*smoothstep(.07,.05,abs(r-1.53));',
        'float star=0.;for(int i=0;i<2;i++){float q=6.2832/3.;float t=a-uT*.12+float(i)*3.1416;t=mod(t,q)-q*.5;star=max(star,smoothstep(.016+fw,.016,abs(r*cos(t)-.72))*step(r,1.44));}',
        'float rune=clamp(c1+c2*.8+c3*.6+tick*.9+star*.7,0.,1.)*uOn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.05,.0),rune*.92);diffuseColor.rgb*=1.-.38*uOn*smoothstep(2.5,1.2,r);',
        'glowE+=vec3(1.,.36,.03)*rune*(.62+.3*sin(uT*2.));}'
      ].join('\n'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glowE;');
  };
  var sheet = new T.Mesh(new T.BufferGeometry(), sheetMat); sheet.receiveShadow = true; sheet.renderOrder = -1; scene.add(sheet);
  function curl(x, z, w, h) { // кути трохи загнуті, на згинах аркуш хвилястий
    var a = Math.max(0, Math.abs(x) / (w / 2) - 0.86) / 0.14, b = Math.max(0, Math.abs(z) / (h / 2) - 0.84) / 0.16;
    return a * b * 0.95 + (a * a + b * b) * 0.06 + 0.02;
  }

  /* ---------- Будівельник моделей ---------- */
  var geo = {
    cyl: new T.CylinderGeometry(1, 1.05, 1, 28), cone: new T.ConeGeometry(1, 1, 28), box: new T.BoxGeometry(1, 1, 1), prism: K.prism,
    tree: new T.ConeGeometry(1, 1, 12), dome: new T.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), hoop: new T.TorusGeometry(1, 0.1, 12, 40),
    arch: new T.TorusGeometry(1, 0.13, 10, 28, PI), win: new T.BoxGeometry(1, 1, 1), plain: new T.BoxGeometry(1, 1, 1), pole: new T.CylinderGeometry(1, 1, 1, 16), flag: new T.BufferGeometry()
  };
  geo.flag.setAttribute('position', new T.Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, 1, 0.1, 0], 3)); geo.flag.computeVertexNormals();
  var KIND = { cyl: 'stone', box: 'stone', cone: 'roof', prism: 'roof', tree: 'tree', dome: 'plain', hoop: 'metal', arch: 'metal', win: 'win', plain: 'plain', pole: 'metal', flag: 'plain' };
  var STONE = ['#a59c94', '#978e88', '#b1a79d'], LIT = ['#ffc364', '#ffae48', '#ffd98c'];
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  function Kit(roofs) {
    var lists = {}, live = { value: 0 }, group = new T.Group(), mats = {}, B = { group: group, live: live };
    B.part = function (k, x, y, z, sx, sy, sz, color, ry, rz, rx) { (lists[k] = lists[k] || []).push([x, y, z, sx, sy, sz, color, ry || 0, rz || 0, rx || 0]); };
    B.mat = function (kind) {
      if (mats[kind]) return mats[kind];
      var m = kind === 'win' ? new T.MeshBasicMaterial({ toneMapped: false })
        : new T.MeshStandardMaterial(kind === 'metal' ? { roughness: 0.28, metalness: 0.9, envMap: K.env } : { roughness: kind === 'plain' ? 0.7 : 0.92, side: kind === 'plain' ? T.DoubleSide : T.FrontSide });
      return (mats[kind] = K.rich(m, kind, live));
    };
    B.windows = function (x, z, r, y0, y1, density, step) {
      for (var y = y0; y < y1; y += step || 2.3) for (var a = -1; a <= 1; a++) {
        if (rnd() > density) continue;
        var t = a * 0.75; B.part('win', x + Math.sin(t) * r * 1.02, y, z + Math.cos(t) * r * 1.02, 0.42, 1, 0.12, pick(LIT), t);
      }
    };
    B.tower = function (x, z, r, y, h, roof, density, flag) {
      B.part('cyl', x, y + h / 2, z, r, h, r, pick(STONE));
      B.part('cyl', x, y + 0.35, z, r * 1.14, 0.7, r * 1.14, STONE[1]);
      B.part('cyl', x, y + h - 0.4, z, r * 1.22, 0.8, r * 1.22, STONE[2]);
      for (var i = 0; i < 12; i++) { var a = i / 12 * PI * 2; B.part('box', x + Math.cos(a) * r * 1.16, y + h + 0.2, z + Math.sin(a) * r * 1.16, r * 0.26, 0.55, r * 0.2, STONE[0], -a); }
      B.part('cone', x, y + h + roof / 2, z, r * 1.12, roof, r * 1.12, pick(roofs));
      B.part('pole', x, y + h + roof + 0.5, z, 0.07, 1.7, 0.07, '#d9a83e'); B.part('pole', x, y + h + roof, z, 0.2, 0.2, 0.2, '#ffcb5a');
      if (flag) B.part('flag', x, y + h + roof + 0.95, z, 1.7, 0.85, 1, flag, 0.35);
      B.windows(x, z, r, y + h * 0.28, y + h - 1.4, density || 0.6);
    };
    B.hall = function (x, z, w, h, d, y, roof) {
      B.part('box', x, y + h / 2, z, w, h, d, STONE[0]); B.part('box', x, y + h - 0.2, z, w + 0.5, 0.45, d + 0.5, STONE[2]);
      B.part('prism', x, y + h, z, w + 0.8, roof, d + 1.2, pick(roofs));
      var n = Math.floor(w / 1.9);
      for (var i = 0; i < n; i++) {
        var wx = x - w / 2 + (i + 0.5) * w / n;
        B.part('win', wx, y + h * 0.5, z + d / 2 + 0.05, 0.8, h * 0.56, 0.1, pick(LIT));
        if (i) B.part('box', wx - w / n / 2, y + h * 0.42, z + d / 2 + 0.2, 0.32, h * 0.84, 0.7, STONE[2]);
      }
    };
    B.pine = function (x, z, h) {
      var c = pick(['#24483a', '#1d3f38', '#2c5240']);
      B.part('pole', x, h * 0.06, z, h * 0.035, h * 0.16, h * 0.035, '#3a2413');
      for (var i = 0; i < 4; i++) B.part('tree', x, h * (0.26 + i * 0.2), z, h * (0.23 - i * 0.045), h * 0.32, h * (0.23 - i * 0.045), c, rnd() * 3);
    };
    B.finish = function () {
      var o = new T.Object3D(), c = new T.Color();
      Object.keys(lists).forEach(function (k) {
        var m = new T.InstancedMesh(geo[k], B.mat(KIND[k]), lists[k].length);
        lists[k].forEach(function (p, i) { o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.rotation.set(p[9], p[7], p[8]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[6])); });
        m.castShadow = k !== 'win'; m.receiveShadow = k !== 'win'; m.frustumCulled = false; group.add(m);
      });
      scene.add(group); return B;
    };
    B.mesh = function (g, kind, x, y, z) { var m = new T.Mesh(g, B.mat(kind)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
    B.rock = function (rx, h, rz, bump, x, z, steep) {
      var g = new T.SphereGeometry(1, 72, 30, 0, PI * 2, 0, PI / 2), p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = 1 + (K.ridge(a * 1.6 + x, b * 1.6 + 3, c * 1.6 + z) - 0.5) * bump;
        if (steep) { var rad = Math.hypot(a, c), th = Math.atan2(c, a), rg = K.ridge(Math.cos(th) * 1.3 + x, rad * 1.7, Math.sin(th) * 1.3 + z); p.setXYZ(i, a * rx * (0.8 + 0.4 * rg), Math.pow(Math.max(0, 1 - rad), steep) * h * (0.7 + 0.5 * rg), c * rz * (0.8 + 0.4 * rg)); }
        else p.setXYZ(i, a * rx * q, Math.min(1, b * 1.25 * (b < 0.8 ? q : 1)) * h, c * rz * q);
      }
      g.computeVertexNormals(); return B.mesh(g, 'rock', x, -0.05, z);
    };
    return B;
  }

  /* ---------- Сім місць ---------- */
  var BLUE = ['#33456f', '#2c3c64', '#3b4e7a'], RED = ['#7c3529', '#6e2d24'], TEAL = ['#2c5a5c', '#254e52'], PLUM = ['#4a3568', '#3f2d5c'];
  var places = [], b, i, a;

  b = Kit(BLUE); // Велика зала
  b.rock(13.5, 0.9, 9.5, 0.25, 0, 0);
  b.hall(0, 1.6, 15, 5.4, 6.6, 0.7, 4.4);
  b.part('box', 0, 4.4, 5.3, 4.2, 7.6, 1.5, STONE[2]); b.part('prism', 0, 8.2, 5.3, 1.9, 2.6, 4.9, BLUE[0], PI / 2);
  b.part('win', 0, 5.4, 6.1, 2.1, 3.6, 0.12, LIT[0]); b.part('arch', 0, 7.2, 6.12, 1.05, 1.05, 1, '#e0b04c');
  [-0.35, 0.35].forEach(function (x) { b.part('box', x, 5.4, 6.18, 0.12, 3.6, 0.1, STONE[1]); });
  b.part('win', 0, 1.6, 6.1, 1.5, 1.9, 0.12, '#a5561c'); b.part('plain', 0, 0.8, 7.2, 3, 0.4, 1.6, '#b9ada0'); b.part('plain', 0, 1, 6.7, 2.6, 0.4, 1, '#c5b9ab');
  [[-8.6, 4.6, 1.35, 7.6, 4.6], [8.6, 4.6, 1.35, 7.6, 4.6], [-9, -2.2, 1.6, 9.4, 5.6], [9, -2.2, 1.6, 10.2, 5.8], [-4.2, -4.6, 1.9, 12.4, 6.4], [3.8, -5, 1.7, 11, 5.8]].forEach(function (t, n) {
    b.tower(t[0], t[1], t[2], 0.5, t[3], t[4], 0.7, n > 1 ? pick(['#a4262c', '#1f6b45', '#2b4f92', '#c79a28']) : null);
  });
  b.part('box', 0, 2.6, -4.8, 14, 4.4, 2.4, STONE[1]);
  places.push(b.finish());

  b = Kit(RED); // Поле для квідичу
  b.mesh(new T.CylinderGeometry(1, 1.03, 0.5, 64), 'turf', 0, 0.2, 0).scale.set(11.5, 1, 7.4);
  [[-3.1, 5.6], [0, 7.8], [3.1, 5.6]].forEach(function (h) {
    b.part('pole', h[0], h[1] / 2, -1.2, 0.17, h[1], 0.17, '#f0b740'); b.part('hoop', h[0], h[1] + 1.3, -1.2, 1.3, 1.3, 1.5, '#ffc850');
  });
  [['#a4262c', '#f0c250'], ['#1f6b45', '#d6dbe0'], ['#2b4f92', '#c08c4a'], ['#d9a62c', '#2a2320'], ['#a4262c', '#f0c250'], ['#1f6b45', '#d6dbe0'], ['#2b4f92', '#c08c4a'], ['#d9a62c', '#2a2320']].forEach(function (c, n) {
    a = -PI * 0.93 + n * PI * 0.123 * 2.14; if (Math.sin(a) > 0.75) return;
    var x = Math.cos(a) * 10.8, z = Math.sin(a) * 6.8, h = 4.6 + (n % 2);
    for (var s = 0; s < 6; s++) { var q = s / 6 * PI * 2; b.part('plain', x + Math.cos(q) * 0.72, h / 2, z + Math.sin(q) * 0.72, 0.8, h, 0.8, c[s % 2], -q); }
    b.part('pole', x, h + 0.15, z, 1.3, 0.3, 1.3, c[1]); b.part('cone', x, h + 1.35, z, 1.5, 2.1, 1.5, c[0]);
    b.part('pole', x, h + 2.9, z, 0.06, 1.4, 0.06, '#d9a83e'); b.part('flag', x, h + 3.2, z, 1.4, 0.75, 1, c[1], 0.3);
  });
  places.push(b.finish());

  b = Kit(TEAL); // Закрита секція
  b.rock(10.5, 0.8, 7.5, 0.25, 0, 0);
  b.part('cyl', -2.2, 3.4, -0.5, 4.5, 5.6, 4.5, STONE[0]); b.part('cyl', -2.2, 6.3, -0.5, 5, 0.6, 5, STONE[2]); b.part('cyl', -2.2, 0.8, -0.5, 5.5, 0.6, 5.5, STONE[2]);
  b.part('dome', -2.2, 6.6, -0.5, 4.5, 4.2, 4.5, '#2f6a6c');
  for (i = 0; i < 12; i++) { a = i / 12 * PI * 2; b.part('cyl', -2.2 + Math.cos(a) * 5.05, 3.6, -0.5 + Math.sin(a) * 5.05, 0.34, 5, 0.34, '#c9bfb2'); }
  for (i = 0; i < 8; i++) { a = i / 8 * PI; b.part('arch', -2.2, 6.6, -0.5, 4.54, 4.24, 0.9, '#d9a83e', a); }
  b.windows(-2.2, -0.5, 4.5, 2.6, 5.4, 1, 1.9);
  b.part('cyl', -2.2, 11.2, -0.5, 0.8, 1.2, 0.8, STONE[2]); b.part('cone', -2.2, 12.5, -0.5, 1, 1.5, 1, TEAL[0]); b.part('pole', -2.2, 13.7, -0.5, 0.09, 1.2, 0.09, '#ffcb5a');
  [[0, '#7c2430', 6.4, 1.15], [0.5, '#25507a', 5.6, 1], [-0.3, '#3b6a3e', 6, 1.25], [0.2, '#7a5420', 5, 0.95], [-0.2, '#54306e', 4.4, 1.1]].reduce(function (y, k, n) {
    var r = (n % 2 ? -1 : 1) * (0.12 + n * 0.05), x = 6.4 + k[0];
    b.part('plain', x, y + k[3] / 2, 2.4, k[2], k[3], 4, k[1], r); b.part('plain', x + Math.sin(r) * 0.12, y + k[3] / 2, 2.4 + 0.12, k[2] - 0.35, k[3] * 0.72, 4.02, '#f0e2bd', r);
    return y + k[3];
  }, 0.5);
  places.push(b.finish());

  b = Kit(BLUE); // Заборонений ліс
  b.rock(13, 0.7, 8.6, 0.3, 0, 0);
  var spots = [];
  for (i = 0; i < 600 && spots.length < 52; i++) {
    a = rnd() * PI * 2; var rr = Math.sqrt(rnd()), sx = Math.cos(a) * rr * 11.4, sz = Math.sin(a) * rr * 7.2;
    if (spots.every(function (s) { return Math.hypot(s[0] - sx, (s[1] - sz) * 1.2) > 1.75; })) spots.push([sx, sz]);
  }
  spots.forEach(function (s) { b.pine(s[0], s[1], between(4.6, 7.4) * (1 - 0.18 * (s[1] / 7))); });
  places.push(b.finish());

  b = Kit(PLUM); // Підземелля
  b.rock(10.4, 9.5, 7.6, 0.55, 0, -1.6, 0.75);
  b.part('box', 0, 2.3, 3.6, 5, 4.6, 2.6, STONE[1]); b.part('win', 0, 1.9, 4.95, 2.7, 3.6, 0.1, '#3ee08a'); b.part('arch', 0, 3.1, 4.98, 1.55, 1.9, 1.5, '#8a8f96');
  [-0.8, 0, 0.8].forEach(function (x) { b.part('pole', x, 1.9, 5.1, 0.08, 3.6, 0.08, '#4c4a4c'); });
  [-1.9, 1.9].forEach(function (x) { b.part('cyl', x, 2.4, 4.9, 0.42, 4.8, 0.42, STONE[2]); b.part('cone', x, 5.3, 4.9, 0.55, 1.1, 0.55, PLUM[0]); });
  for (i = 0; i < 4; i++) b.part('plain', 0, 0.7 - i * 0.17, 5.6 + i * 0.6, 3.4 + i * 0.35, 0.35, 0.7, i % 2 ? '#8f867f' : '#a39a91');
  var pot = []; for (i = 0; i <= 16; i++) { a = i / 16; pot.push(new T.Vector2(1.55 * Math.sin(0.25 + a * 2.35) + (a > 0.93 ? 0.28 : 0), a * 2.3)); }
  b.mesh(new T.LatheGeometry(pot, 36), 'iron', 6, 0.7, 4.2).material.side = T.DoubleSide;
  b.brew = b.mesh(new T.CircleGeometry(1.3, 32), 'brew', 6, 2.72, 4.2); b.brew.rotation.x = -PI / 2; b.brew.castShadow = false;
  [0, 2.1, 4.2].forEach(function (q) { b.part('pole', 6 + Math.cos(q) * 1, 0.4, 4.2 + Math.sin(q) * 1, 0.16, 1, 0.16, '#3a383c'); });
  places.push(b.finish());

  b = Kit(PLUM); // Вежа старост
  b.rock(8.6, 3, 6.6, 0.5, 0, 0);
  b.tower(0, -0.6, 2.7, 1.6, 13, 7.4, 0.9, '#a4262c'); b.tower(5.1, 0.9, 1.7, 1, 8.6, 5, 0.8, '#1f6b45'); b.tower(-4.8, 1, 1.45, 1, 6.6, 4.2, 0.8);
  b.part('box', 2.8, 7.4, 0.2, 4, 0.9, 1.3, STONE[2], -0.28); b.part('prism', 2.8, 7.9, 0.2, 4, 0.9, 1.5, PLUM[0], -0.28);
  b.part('cyl', 0, 10.4, -0.6, 3.4, 0.45, 3.4, STONE[2]); b.part('win', 0, 3.4, 2.2, 1.3, 2.2, 0.12, '#a5561c'); b.part('arch', 0, 4.4, 2.24, 0.75, 0.85, 1, '#d9a83e');
  for (i = 0; i < 5; i++) b.part('plain', 0, 2.2 - i * 0.36, 3 + i * 0.75, 1.9, 0.4, 0.9, '#b0a599');
  places.push(b.finish());

  b = Kit(['#6d4d1c', '#7a5822']); // Кімната на вимогу
  b.rock(8.6, 2, 6.8, 0.4, 0, 0);
  b.tower(0, -1, 4.1, 0.8, 18.5, 9.6, 0.55);
  for (i = 0; i < 4; i++) { a = PI / 4 + i * PI / 2; b.tower(Math.cos(a) * 4.3, -1 + Math.sin(a) * 4.3, 0.85, 13.4, 6.4, 3.8, 0.4); }
  b.tower(-5.2, 0.8, 1.3, 0.4, 9, 4.6, 0.6); b.tower(5.2, 0.8, 1.3, 0.4, 9, 4.6, 0.6);
  b.part('box', 0, 4.6, 3.1, 5.6, 8, 1.6, STONE[2]); b.part('prism', 0, 8.6, 3.1, 2, 2.6, 6.3, '#7a5822', PI / 2);
  b.part('win', 0, 3.8, 3.96, 3.4, 5.4, 0.1, '#ffd27a');
  [-0.86, 0.86].forEach(function (x) {
    b.part('plain', x, 3.8, 4.05, 1.5, 5.3, 0.16, '#5b3014');
    [2.3, 3.9, 5.4].forEach(function (y) { b.part('pole', x, y, 4.16, 0.42, 0.1, 0.42, '#ffc850', 0, 0, PI / 2); });
  });
  b.part('arch', 0, 6.3, 3.98, 1.95, 1.8, 1.8, '#ffc850'); [-1.95, 1.95].forEach(function (x) { b.part('pole', x, 3.6, 4, 0.2, 5.6, 0.2, '#ffc850'); });
  for (i = 0; i < 4; i++) b.part('plain', 0, 1 - i * 0.24, 4.8 + i * 0.7, 5 + i * 0.5, 0.4, 0.9, i % 2 ? '#a89d92' : '#bdb2a6');
  places.push(b.finish());

  /* ---------- Гори позаду ---------- */
  var hills = Kit(BLUE); hills.live.value = 0.55;
  var peaks = []; for (i = 0; i < 11; i++) peaks.push(hills.rock(between(13, 18), between(17, 27), between(8, 11), 0.85, i * 7, 3, 1.05));
  hills.finish();

  /* ---------- Речі на столі ---------- */
  function shadowed(m) { m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
  var wax = new T.MeshStandardMaterial({ color: 0xf3e2bd, roughness: 0.55, emissive: 0xff8a2c, emissiveIntensity: 0.16 }), wicks = [], fp = new Float32Array(6 * 3), fr = new Float32Array(6);
  for (i = 0; i < 6; i++) {
    var h = [2.5, 1.7, 2.1, 1.4, 2.3, 1.6][i], g = new T.Group(); fr[i] = rnd();
    var c1 = new T.Mesh(new T.CylinderGeometry(0.36, 0.4, h, 28), wax); c1.position.y = h / 2; g.add(c1);
    var rim = new T.Mesh(new T.TorusGeometry(0.33, 0.07, 10, 28), wax); rim.rotation.x = PI / 2; rim.position.y = h; g.add(rim);
    for (a = 0; a < 5; a++) { var dl = between(0.3, h * 0.6), dr = new T.Mesh(new T.CapsuleGeometry(0.065, dl, 4, 8), wax); dr.position.set(Math.cos(a * 1.4) * 0.38, h - dl / 2, Math.sin(a * 1.4) * 0.38); g.add(dr); }
    var dish = new T.Mesh(new T.CylinderGeometry(0.85, 0.6, 0.16, 36), K.oldGold); g.add(dish);
    var lip = new T.Mesh(new T.TorusGeometry(0.85, 0.06, 10, 40), K.gold); lip.rotation.x = PI / 2; lip.position.y = 0.08; g.add(lip);
    g.traverse(function (m) { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    g.userData.h = h; wicks.push(g); scene.add(g);
  }
  var glows = [-1, 1].map(function () { var l = new T.PointLight(0xff9a44, 26, 15, 1.7); scene.add(l); return l; });
  var fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('aR', new T.BufferAttribute(fr, 1));
  var flames = new T.Points(fg, K.flameMaterial(2.1)); flames.frustumCulled = false; scene.add(flames);
  var coinG = new T.CylinderGeometry(0.3, 0.3, 0.07, 32), coins = new T.Group();
  for (i = 0; i < 12; i++) { var cn = new T.Mesh(coinG, i % 3 ? K.gold : K.oldGold); cn.position.set(between(-0.8, 0.8), i < 6 ? 0 : i * 0.02, between(-0.7, 0.7)); cn.rotation.set(between(-0.12, 0.12), 0, between(-0.12, 0.12)); cn.castShadow = cn.receiveShadow = true; coins.add(cn); }
  scene.add(coins);

  /* ---------- Уламок над поточним місцем, промінь і пил ---------- */
  var gem = new T.Mesh(K.shardGeo, K.shardMat), gemGlow = K.sprite(0xff9a30, 2, 0.42); gem.scale.setScalar(1.5); gem.add(gemGlow); gem.castShadow = true; scene.add(gem);
  var beam = new T.Mesh(new T.CylinderGeometry(1.5, 2.0, 6, 48, 1, true), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uT: time, uA: { value: 0 } },
    vertexShader: 'varying vec2 vU;varying float vE;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vE=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec2 vU;varying float vE;uniform float uT,uA;\n' + K.NOISE + 'void main(){float s=.45+.55*noise(vec2(vU.x*34.,uT*.35));gl_FragColor=vec4(vec3(1.,.66,.24)*pow(1.-vU.y,1.7)*s*smoothstep(0.,.55,vE)*.17*uA,1.);}'
  }));
  beam.position.y = 3; scene.add(beam);
  var DN = 130, dp = new Float32Array(DN * 3), dr2 = new Float32Array(DN);
  for (i = 0; i < DN; i++) { dp[i * 3] = rnd(); dp[i * 3 + 1] = rnd(); dp[i * 3 + 2] = rnd(); dr2[i] = rnd(); }
  var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('aR', new T.BufferAttribute(dr2, 1));
  var dustU = { uT: time, uPx: K.px, uNow: { value: new T.Vector3() }, uA: { value: 0 }, uS: U.uS };
  var dust = new T.Points(dg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: dustU,
    vertexShader: [
      'attribute float aR;uniform float uT,uPx,uA;uniform vec3 uNow;uniform vec2 uS;varying float vA;void main(){float l=fract(aR*7.+uT*(.08+aR*.1));vec3 p;',
      'if(aR<.45){float a=position.x*6.283+uT*.4;float r=.6+position.z*1.5;p=uNow+vec3(cos(a)*r,l*3.6,sin(a)*r);vA=sin(l*3.1416);}',
      'else{p=vec3((fract(position.x+uT*.006*aR)-.5)*uS.x*1.2,.3+position.y*4.+sin(uT*.4+aR*20.)*.3,(fract(position.z+uT*.004)-.5)*uS.y*1.1);vA=.45*(.5+.5*sin(uT*1.3+aR*60.));}',
      'vec4 m=viewMatrix*vec4(p,1.);vA*=uA;gl_PointSize=uPx*(70.+190.*fract(aR*13.))/-m.z;gl_Position=projectionMatrix*m;}'
    ].join('\n'),
    fragmentShader: 'varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((vec3(1.,.62,.2)*exp(-r*3.8)+vec3(1.,.93,.75)*exp(-r*13.))*vA*smoothstep(1.,.7,r),1.);}'
  }));
  dust.frustumCulled = false; scene.add(dust);
  var steam = []; for (i = 0; i < 5; i++) { var st = K.sprite(0x7dffb4, 1, 0); st.userData.o = i / 5; steam.push(st); scene.add(st); }

  /* ---------- Сліди ---------- */
  var MAXF = 260, footG = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(0.3, 0.48); quad.rotateX(-PI / 2);
  footG.index = quad.index; footG.setAttribute('position', quad.attributes.position); footG.setAttribute('uv', quad.attributes.uv);
  var fA = new T.InstancedBufferAttribute(new Float32Array(MAXF * 4), 4), fB = new T.InstancedBufferAttribute(new Float32Array(MAXF * 2), 2);
  footG.setAttribute('aP', fA); footG.setAttribute('aW', fB); footG.instanceCount = 0;
  var footU = { uT: time, uA: { value: 0 } };
  var feet = new T.Mesh(footG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: footU,
    vertexShader: 'attribute vec4 aP;attribute vec2 aW;varying vec2 vU;varying float vA;uniform float uT;void main(){vU=uv;float c=cos(aP.z),s=sin(aP.z);vec3 p=vec3(position.x*aP.w,0.,position.z);p=vec3(p.x*c+p.z*s,.075,-p.x*s+p.z*c)+vec3(aP.x,0.,aP.y);float t=mod(uT-aW.x,max(aW.y,.01));vA=aW.y<.01?.34:smoothstep(0.,.25,t)*smoothstep(aW.y*.86,aW.y*.62,t);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying vec2 vU;varying float vA;uniform float uA;void main(){vec2 p=(vU-.5)*vec2(2.,2.);float a=length((p-vec2(.05,.34))*vec2(1.7,1.75))-1.;float b=length((p-vec2(-.02,-.66))*vec2(2.3,3.3))-1.;float d=min(a,b);gl_FragColor=vec4(.12,.05,.02,smoothstep(.10,-.06,d)*vA*uA*.92);}'
  }));
  feet.frustumCulled = false; scene.add(feet);
  function walk(now) {
    var n = 0, o = tall ? 1 : 0, all = [GATE[o]].concat(POS.map(function (p) { return p[o]; }));
    for (var k = 0; k < now; k++) {
      var p = all[k], q = all[k + 1], end = [q[0], q[1] + FRONT[k] * 0.9], from = k ? [p[0], p[1] + FRONT[k - 1] + 0.55] : p;
      var dx = end[0] - from[0], dz = end[1] - from[1], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len, bend = (k % 2 ? 1 : -1) * Math.min(1.5, len * 0.2), cnt = Math.floor(len / 0.33), last = k === now - 1;
      for (var j = 0; j <= cnt && n < MAXF; j++, n++) {
        var t = j / cnt, u = 4 * t * (1 - t), s = j % 2 ? 0.1 : -0.1, du = 4 * (1 - 2 * t) * bend;
        fA.setXYZW(n, from[0] + dx * t + nx * (bend * u + s), from[1] + dz * t + nz * (bend * u + s), Math.atan2(-(dx + nx * du), -(dz + nz * du)), j % 2 ? 1 : -1);
        fB.setXY(n, last ? j * 0.26 : 0, last ? cnt * 0.26 + 4 : 0);
      }
    }
    footG.instanceCount = n; fA.needsUpdate = fB.needsUpdate = true;
  }

  /* ---------- Розкладання під екран ---------- */
  var W = 1, H = 1, hud = 90, dist = 24, tilt = 0.86, lift = 0, now = 1, center = new T.Vector3(), v = new T.Vector3();
  function arrange() {
    var o = tall ? 1 : 0, w = SIZE[o][0], h = SIZE[o][1], g = new T.PlaneGeometry(w, h, 90, 70); g.rotateX(-PI / 2);
    var p = g.attributes.position;
    for (var k = 0; k < p.count; k++) p.setY(k, curl(p.getX(k), p.getZ(k), w, h));
    g.computeVertexNormals(); sheet.geometry.dispose(); sheet.geometry = g;
    U.uS.value.set(w, h); U.uFrom.value.set(GATE[o][0], GATE[o][1]);
    places.forEach(function (b, k) { b.group.position.set(POS[k][o][0], 0.02, POS[k][o][1]); });
    peaks.forEach(function (m, k) { var t = k / 10; m.position.set((t - 0.5) * (w - 2.2) * 10, 0, (-h / 2 + 0.95 + Math.sin(k * 2.4) * 0.22) * 10); m.visible = Math.abs(t - 0.5) > 0.13; m.scale.setScalar(0.62 + 0.55 * Math.abs(t - 0.5)); });
    hills.group.scale.setScalar(0.1);
    var hw = w / 2 + 1.1, hh = h / 2;
    (tall ? [[-hw, -hh + 1], [hw, -hh + 1.6], [-hw, 1], [hw, 0], [-hw + 0.2, hh - 0.6], [hw, hh - 1]] : [[-hw - 0.2, -hh + 0.8], [hw + 0.3, -hh + 1], [-hw - 1.3, -hh + 2.2], [hw + 1.3, -hh + 2.6], [-hw - 0.1, hh - 0.9], [hw + 0.2, hh - 2.6]]).forEach(function (q, k) {
      wicks[k].position.set(q[0], -0.04, q[1]); fp[k * 3] = q[0]; fp[k * 3 + 1] = wicks[k].userData.h + 0.24; fp[k * 3 + 2] = q[1];
    });
    fg.attributes.position.needsUpdate = true;
    glows[0].position.set(-hw, 3.4, -hh + 1.4); glows[1].position.set(hw, 3.4, hh - 2.4);
    coins.position.set(hw + 0.1, -0.05, hh - 0.7);
  }
  function place(extra, sway) {
    var d = dist + extra;
    cam.position.set(sway.x, Math.sin(tilt) * d, Math.cos(tilt) * d); cam.lookAt(center.x + sway.x * 0.35, 0, 0);
    cam.updateMatrixWorld();
  }
  var none = new T.Vector2();
  function extent() {
    var o = tall ? 1 : 0, w = SIZE[o][0] / 2, h = SIZE[o][1] / 2, e = [9, -9, 9, -9];
    [[-w, 0, -h], [w, 0, -h], [-w, 0, h], [w, 0, h], [POS[6][o][0], 3.9, POS[6][o][1]], [0, 1.1, -h + 0.9]].forEach(function (q) {
      v.set(q[0], q[1], q[2]).project(cam); e[0] = Math.min(e[0], v.x); e[1] = Math.max(e[1], v.x); e[2] = Math.min(e[2], v.y); e[3] = Math.max(e[3], v.y);
    });
    return e;
  }
  function fit(w, h, top) {
    W = w; H = h; hud = top; tall = W / H < 0.95; cam.aspect = W / H; tilt = tall ? 1.1 : 0.92; cam.fov = 34; cam.updateProjectionMatrix();
    arrange();
    var foot = 2 * 22 / H, room = 2 - 2 * hud / H - 0.05 - foot, wide = W < 600 ? 1.98 : 1.93, e;
    for (dist = 12; dist < 80; dist += 0.25) { place(0, none); e = extent(); if (e[1] - e[0] < wide && e[3] - e[2] < room) break; }
    lift = -0.975 + foot + room / 2 - (e[2] + e[3]) / 2;
  }

  /* ---------- Рух ---------- */
  var shown = 0, quick = false, order = [0, 5, 2, 3, 1, 4, 6];
  function back(x) { x = clamp(x, 0, 1) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }
  function update(since, dt, look, calm) {
    var t = time.value, a = quick ? 0.7 : 1.7, i0 = quick ? 0.2 : 1, i1 = quick ? 1.3 : 3, r0 = quick ? 0.35 : 2.1, rs = quick ? 0.08 : 0.27, end = r0 + rs * 7 + 1;
    if (calm) since += 99;
    U.uOpen.value = clamp(since / a, 0, 1); U.uInkIn.value = ease((since - i0) / i1);
    var moving = since < end + 0.3;
    places.forEach(function (b, k) {
      var n = order.indexOf(k), s = back((since - r0 - n * rs) / 0.95), up = Math.max(0.001, s) * SCALE[k];
      b.group.visible = since > r0 + n * rs; var wide = SCALE[k] * (0.55 + 0.45 * Math.min(1, s)); b.group.scale.set(wide, up, wide);
      var want = k < now && since > r0 + n * rs + 0.5 ? 1 : 0; b.live.value += (want - b.live.value) * Math.min(1, dt * 1.6);
    });
    hills.group.scale.y = 0.1 * Math.max(0.001, back((since - r0 + 0.3) / 1.1)); hills.group.visible = since > r0 - 0.3;
    var o = tall ? 1 : 0, q = POS[now - 1][o], on = ease((since - end + 0.5) / 1);
    U.uNow.value.set(q[0], q[1] + 0.1); U.uOn.value = on; footU.uA.value = on; dustU.uA.value = calm ? 0 : on; beam.material.uniforms.uA.value = on;
    dustU.uNow.value.set(q[0], 0.1, q[1]); beam.position.x = q[0]; beam.position.z = q[1];
    gem.visible = on > 0.01; gem.position.set(q[0], GEM[now - 1] + Math.sin(t * 1.6) * 0.12, q[1]); gem.rotation.set(0, t * 1.1, 0.12); gem.scale.setScalar(1.75 * on + 0.001);
    here.position.set(q[0], 1.5, q[1] + 1.5); here.intensity = on * (5 + Math.sin(t * 2));
    glows[0].intensity = 25 + 3 * Math.sin(t * 7.1) * Math.sin(t * 3.3); glows[1].intensity = 24 + 3 * Math.sin(t * 6.3 + 1) * Math.sin(t * 2.9);
    var pp = places[4].group.position, lv = places[4].live.value;
    steam.forEach(function (s, k) { var l = (t * 0.22 + s.userData.o) % 1; s.position.set(pp.x + 0.9 + Math.sin(l * 5 + k) * 0.08, 0.46 + l * 1.3, pp.z + 0.63); s.scale.setScalar(0.35 + l * 0.75); s.material.opacity = Math.sin(l * PI) * 0.36 * lv; });
    var e = 1 - ease(since / (quick ? 1.4 : 4));
    var full = tilt; tilt = full + e * (1.45 - full) * (quick ? 0.35 : 1);
    place(e * (quick ? 2 : -5), v2.set(look.x * 1.3 + Math.sin(t * 0.16) * 0.25, 0)); tilt = full;
    var zz = 0;
    if (zoom >= 0) {
      zoomT += dt; zz = ease(zoomT / 1.15); var zp = POS[zoom][o];
      cam.position.lerp(v.set(zp[0], 2.6, zp[1] + 4.2), zz); v.set(center.x, 0, 0).lerp(new T.Vector3(zp[0], 0.8, zp[1]), Math.min(1, zz * 1.3)); cam.lookAt(v); cam.updateMatrixWorld();
    }
    cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = -lift * (1 - zz); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    return { moving: moving, ready: since > end };
  }
  var v2 = new T.Vector2(), zoom = -1, zoomT = 0;

  return {
    scene: scene, cam: cam, fit: fit, update: update,
    size: function (portrait) { return SIZE[portrait ? 1 : 0]; },
    spots: function (portrait) { var o = portrait ? 1 : 0; return { gate: GATE[o], points: POS.map(function (p) { return p[o]; }) }; },
    textures: function (paper, ink) { U.uPaper.value = paper; U.uInk.value = ink; },
    chapter: function (n, fast, first) { now = n; quick = fast; walk(n); if (first) places.forEach(function (b, k) { b.live.value = fast && k < n - 1 ? 1 : 0; }); zoom = -1; },
    dive: function (k) { zoom = k; zoomT = 0; },
    // Де на екрані підпис і верхівка кожного місця
    screen: function () {
      var o = tall ? 1 : 0;
      return places.map(function (b, k) {
        var p = POS[k][o]; v.set(p[0], 0, p[1] + FRONT[k]).project(cam); var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
        v.set(p[0], TOP[k] * 0.8, p[1]).project(cam); var y2 = (1 - v.y) / 2 * H;
        v.set(p[0] + 1.4, 0, p[1] + FRONT[k]).project(cam); return { x: x, y: y, top: y2, half: (v.x + 1) / 2 * W - x };
      });
    }
  };
}
