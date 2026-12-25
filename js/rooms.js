// Тривимірні кімнати розділів і скриня з уламком.
function Rooms(K) {
  var T = THREE, PI = Math.PI, time = K.time, between = K.between, rnd = K.rnd, ease = K.ease, clamp = K.clamp;
  var HOUSE = { gryffindor: 0xa3241a, slytherin: 0x1c6e46, ravenclaw: 0x2a55a8, hufflepuff: 0xe0a51c };

  /* Однакові деталі одним викликом малювання */
  function Kit(parent) {
    var lists = {};
    return {
      part: function (geo, mat, x, y, z, sx, sy, sz, color, rx, ry, rz) {
        var k = geo.uuid + mat.uuid; (lists[k] = lists[k] || { g: geo, m: mat, p: [] }).p.push([x, y, z, sx, sy, sz, color || '#ffffff', rx || 0, ry || 0, rz || 0]);
      },
      finish: function () {
        var o = new T.Object3D(), c = new T.Color();
        Object.keys(lists).forEach(function (k) {
          var l = lists[k], m = new T.InstancedMesh(l.g, l.m, l.p.length);
          l.p.forEach(function (p, i) { o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.rotation.set(p[7], p[8], p[9]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[6])); });
          m.castShadow = m.receiveShadow = !l.m.isMeshBasicMaterial; m.frustumCulled = false; parent.add(m);
        });
      }
    };
  }
  var G = {
    box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 24), cone: new T.ConeGeometry(1, 1, 20), ball: new T.SphereGeometry(1, 20, 14),
    arch: new T.TorusGeometry(1, 0.045, 8, 36, PI), plate: new T.CylinderGeometry(1, 0.7, 1, 24)
  };
  var wall = K.rich(new T.MeshStandardMaterial({ roughness: 0.95 }), 'inner'), wood = K.rich(new T.MeshStandardMaterial({ roughness: 0.6 }), 'timber');
  var pave = K.rich(new T.MeshStandardMaterial({ roughness: 0.42, envMap: K.env, envMapIntensity: 0.3 }), 'pave');
  var lit = new T.MeshBasicMaterial({ toneMapped: false, fog: false });

  /* ================= Велика зала ================= */
  function hall() {
    var scene = new T.Scene(), kit = Kit(scene), i, s, z;
    scene.fog = new T.FogExp2(0x141029, 0.016);
    var sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), K.skySharp); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);

    scene.add(new T.HemisphereLight(0x8a90d8, 0x3a2212, 0.85));
    var key = new T.SpotLight(0xffdcae, 420, 46, 0.62, 0.7, 1.6); key.position.set(-5, 14, 14); key.target.position.set(0, 1.4, 1); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 4; key.shadow.camera.far = 46; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04;
    var moon = new T.DirectionalLight(0x9db6ff, 0.9); moon.position.set(-14, 18, -20); scene.add(key, key.target, moon);
    var warm = [[-7, 4.5, -4], [7, 4.5, -4], [0, 5.5, -13]].map(function (p) { var l = new T.PointLight(0xff9a48, 60, 22, 1.7); l.position.set(p[0], p[1], p[2]); scene.add(l); return l; });
    var tint = new T.PointLight(0xffb050, 0, 26, 1.4); tint.position.set(0, 7, 4); scene.add(tint);

    var floor = new T.Mesh(new T.PlaneGeometry(26, 60), pave); floor.rotation.x = -PI / 2; floor.position.z = -4; floor.receiveShadow = true; scene.add(floor);
    [-1, 1].forEach(function (s) {
      kit.part(G.box, wall, s * 10.6, 4.6, -4, 1, 9.2, 44, '#8f8791');
      kit.part(G.box, wall, s * 10.2, 9.2, -4, 1.6, 0.5, 44, '#a89ea2');
      kit.part(G.box, wall, s * 10.1, 1.1, -4, 0.5, 2.2, 44, '#7d757f');
      for (i = 0; i < 8; i++) {
        z = 12 - i * 5;
        kit.part(G.cyl, wall, s * 9.9, 4.6, z, 0.42, 9.2, 0.42, '#b3a9ab'); kit.part(G.cyl, wall, s * 9.9, 0.35, z, 0.62, 0.7, 0.62, '#9b9196'); kit.part(G.cyl, wall, s * 9.9, 8.9, z, 0.66, 0.6, 0.66, '#beb3b3');
        // вікно з місячним світлом
        kit.part(G.box, lit, s * 10.07, 5.4, z - 2.5, 0.06, 4.2, 1.7, '#4a63b8'); kit.part(G.cyl, lit, s * 10.06, 7.5, z - 2.5, 0.85, 0.07, 0.85, '#5d78d0', 0, 0, PI / 2);
        kit.part(G.box, wall, s * 10.02, 5.7, z - 2.5, 0.1, 5, 0.1, '#5e5662'); kit.part(G.box, wall, s * 10.02, 5.4, z - 2.5, 0.1, 0.1, 1.7, '#5e5662'); kit.part(G.box, wall, s * 10.02, 6.8, z - 2.5, 0.1, 0.1, 1.7, '#5e5662');
        // смолоскип
        kit.part(G.cone, K.oldGold, s * 9.3, 3.5, z, 0.2, 0.6, 0.2, '#ffffff', PI); kit.part(G.box, K.oldGold, s * 9.6, 3.35, z, 0.6, 0.08, 0.08);
      }
    });
    // Склепіння з балок, крізь які видно небо
    for (i = 0; i < 8; i++) { z = 12 - i * 5; var rib = new T.Mesh(G.arch, wood); rib.scale.set(10.1, 6.2, 9); rib.position.set(0, 9.2, z); scene.add(rib); kit.part(G.box, wood, 0, 11.4, z, 18.6, 0.22, 0.26, '#4a2c17'); }
    // Торцева стіна з великим вікном
    kit.part(G.box, wall, -7, 5.6, -25, 8, 11.2, 1, '#857d8a'); kit.part(G.box, wall, 7, 5.6, -25, 8, 11.2, 1, '#857d8a'); kit.part(G.box, wall, 0, 1.4, -25, 7, 2.8, 1, '#857d8a');
    kit.part(G.box, lit, 0, 6.2, -25.2, 6, 7, 0.1, '#6d86e0'); kit.part(G.cyl, lit, 0, 9.7, -25.2, 3, 0.1, 3, '#7f97ec', PI / 2);
    for (i = -2; i <= 2; i++) kit.part(G.box, wall, i * 1.2, 7, -24.9, 0.14, 9, 0.2, '#544d5a'); for (i = 0; i < 4; i++) kit.part(G.box, wall, 0, 4 + i * 1.9, -24.9, 6, 0.12, 0.2, '#544d5a');
    // Поміст
    for (i = 0; i < 3; i++) kit.part(G.box, wall, 0, 0.14 + i * 0.26, -15 - i * 0.8, 17 - i, 0.28, 9, '#a59ba0');
    kit.part(G.box, wood, 0, 2, -17, 11, 0.18, 1.8, '#6b3f20'); for (i = -2; i <= 2; i++) { kit.part(G.box, wood, i * 2.4, 1.4, -17, 0.25, 1.2, 1.4, '#4d2b14'); kit.part(G.box, wood, i * 2.2, 2.7, -18.6, 1.1, 2.6 + (i ? 0 : 0.9), 0.16, '#5a3218'); }
    // Чотири столи
    [-7, -3.7, 3.7, 7].forEach(function (x, n) {
      kit.part(G.box, wood, x, 1.02, -3, 1.35, 0.13, 19, '#7a4a26');
      [-1, 1].forEach(function (s) { kit.part(G.box, wood, x + s * 1.1, 0.55, -3, 0.42, 0.1, 19, '#5f3719'); });
      for (i = 0; i < 6; i++) { kit.part(G.box, wood, x, 0.5, 5.4 - i * 3.3, 0.9, 1, 0.2, '#4d2b14'); [-1, 1].forEach(function (s) { kit.part(G.box, wood, x + s * 1.1, 0.27, 5.4 - i * 3.3, 0.36, 0.54, 0.14, '#4d2b14'); }); }
      for (i = 0; i < 13; i++) [-1, 1].forEach(function (s) {
        z = 5.8 - i * 1.42; kit.part(G.plate, K.gold, x + s * 0.42, 1.11, z, 0.21, 0.035, 0.21); kit.part(G.cone, K.oldGold, x + s * 0.16, 1.2, z + 0.34, 0.075, 0.22, 0.075, '#ffffff', PI);
      });
      for (i = 0; i < 5; i++) { z = 5 - i * 3.9; kit.part(G.cyl, K.gold, x, 1.24, z, 0.05, 0.36, 0.05); kit.part(G.plate, K.gold, x, 1.42, z, 0.3, 0.06, 0.3); for (s = 0; s < 6; s++) kit.part(G.ball, K.plain, x + Math.cos(s) * 0.15, 1.5 + (s % 2) * 0.09, z + Math.sin(s) * 0.15, 0.1, 0.1, 0.1, ['#b3261e', '#d98b1f', '#6e8f2a'][(s + n) % 3]); }
    });

    // Прапори факультетів
    var clothG = new T.PlaneGeometry(1, 1, 10, 24), p = clothG.attributes.position;
    for (i = 0; i < p.count; i++) if (p.getY(i) < -0.49) p.setY(i, -0.5 - 0.09 * (1 - Math.abs(p.getX(i)) * 2));
    var banners = [];
    [['gryffindor', '#f0c04a'], ['slytherin', '#d3dbe0'], ['ravenclaw', '#c98d4e'], ['hufflepuff', '#2a211b']].forEach(function (h, n) {
      [0, 1].forEach(function (far) {
        var m = new T.MeshStandardMaterial({ color: HOUSE[h[0]], roughness: 0.75, side: T.DoubleSide }), u = { uTrim: { value: new T.Color(h[1]) }, uT: time };
        m.onBeforeCompile = function (q) {
          q.uniforms.uTrim = u.uTrim; q.uniforms.uT = time;
          q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying vec2 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=uv;transformed.z+=sin(position.x*7.+uT*.9+position.y*3.)*.07*(1.-uv.y)+sin(position.x*13.)*.035;');
          q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTrim;varying vec2 vB;')
            .replace('#include <color_fragment>', '#include <color_fragment>\n{vec2 b=vB;float e=min(min(b.x,1.-b.x)*1.,(1.-b.y)*3.);float w=fwidth(e);float tr=smoothstep(.05-w,.05,e)*smoothstep(.095+w,.095,e);vec2 d=abs((b-vec2(.5,.62))*vec2(1.,3.1));float q=d.x+d.y;float di=smoothstep(.27+w,.27,q)*smoothstep(.215-w,.215,q)+smoothstep(.13+w,.13,q);diffuseColor.rgb=mix(diffuseColor.rgb,uTrim,clamp(tr+di,0.,1.));diffuseColor.rgb*=.82+.18*sin(b.x*22.);}');
        };
        m.customProgramCacheKey = function () { return 'banner'; };
        var b = new T.Mesh(clothG, m); b.scale.set(2, 5.6, 1); b.position.set([-7.4, -4.2, 4.2, 7.4][n], far ? 7.4 : 8.2, far ? -23.9 : -9); b.castShadow = true; scene.add(b);
        kit.part(G.cyl, K.gold, b.position.x, b.position.y + 2.85, b.position.z, 0.06, 2.4, 0.06, '#ffffff', 0, 0, PI / 2);
        banners.push({ m: m, u: u, base: new T.Color(HOUSE[h[0]]), trim: new T.Color(h[1]), own: h[0] });
      });
    });

    // Табурет
    kit.part(G.cyl, wood, 0, 1.18, 2.4, 0.8, 0.14, 0.8, '#7d4b26'); for (i = 0; i < 4; i++) kit.part(G.cyl, wood, Math.cos(i * PI / 2 + 0.78) * 0.55, 0.58, 2.4 + Math.sin(i * PI / 2 + 0.78) * 0.55, 0.075, 1.16, 0.075, '#5c3417', 0, 0, 0);
    kit.part(G.cyl, wall, 0, 0.05, 2.4, 2.2, 0.1, 2.2, '#8d3a34');
    kit.finish();

    // Свічки в повітрі й полум'я смолоскипів
    var N = 76, spots = [];
    for (i = 0; i < N; i++) spots.push({ x: between(-8.6, 8.6), y: between(5, 9.4), z: between(-23, 9), h: between(0.4, 0.75), f: rnd() * 6.28 });
    var candle = K.candles(N + 16); scene.add(candle.wax, candle.flames);
    for (i = 0; i < 16; i++) spots.push({ x: (i % 2 ? 1 : -1) * 9.3, y: 3.72, z: 12 - Math.floor(i / 2) * 5, h: 0.01, f: 0, still: true });

    /* Капелюх */
    var hat = makeHat(); hat.group.position.set(0, 1.25, 2.4); scene.add(hat.group);

    var houseTo = null, mix = 0, joy = 0;
    return {
      scene: scene, sky: sky,
      views: {
        note: [[0, 4.2, 14.5], [0, 5, -10], [0, 5, 17], [0, 5.6, -10]],
        hat: [[0, 3, 11.2], [0, 0.95, 2.4], [0, 3.4, 11.6], [0, 1.3, 2.4]],
        joy: [[0, 2.3, 12.4], [0, 4.7, -6], [0, 2.6, 14.5], [0, 4.5, -6]],
        drag: [[0, 6.5, 13], [0, 6.6, -10], [0, 6.5, 15], [0, 6.8, -10]],
        chest: [[0, 3.5, 14.2], [0, 0.75, 7.2], [0, 3.8, 14.6], [0, 1.1, 7.2]]
      },
      chestAt: [0, 0, 7.4], page: [3.72, 1.22, 2.1, -1.2, 0.5, 0.6],
      update: function (dt, t, view) {
        spots.forEach(function (c, j) { candle.set(j, c.x, c.still ? c.y : c.y + Math.sin(t * 0.7 + c.f) * 0.14, c.z, c.h); }); candle.done();
        warm.forEach(function (l, j) { l.intensity = 58 + 6 * Math.sin(t * (6 + j) + j * 2) * Math.sin(t * 2.7 + j); });
        hat.update(dt, t); hat.group.visible = view !== 'chest';
        mix += ((houseTo ? 1 : 0) - mix) * Math.min(1, dt * 1.7);
        banners.forEach(function (b) { b.m.color.copy(b.base); if (houseTo) { b.m.color.lerp(houseTo.color, mix); b.u.uTrim.value.copy(b.trim).lerp(houseTo.trim, mix); } });
        joy = Math.max(0, joy - dt); tint.intensity = joy > 0 ? 150 * Math.min(1, joy / 2) : 0;
        if (joy > 1.2) for (var n = 0; n < 5; n++) K.spark(between(-6, 6), between(5, 9), between(-6, 6), between(-1, 1), between(-1, 1.5), between(-1, 1), between(1.4, 2.6));
      },
      hat: hat,
      house: function (name, party) { if (!name) { houseTo = null; return; } var b = banners.filter(function (q) { return q.own === name; })[0]; houseTo = { color: b.base.clone(), trim: b.trim.clone() }; tint.color.set(HOUSE[name]).lerp(new T.Color(0xffffff), 0.25); if (party) joy = 4.5; else mix = 1; }
    };
  }

  /* Капелюх: зім'ята шкіра зі складками замість обличчя */
  function makeHat() {
    var R = 90, S = 120, pos = [], uv = [], idx = [], i, j;
    for (i = 0; i <= R; i++) for (j = 0; j <= S; j++) {
      var t = i / R, a = (j / S - 0.5) * PI * 2, h = Math.max(0, (t - 0.2) / 0.8), r, y, front = Math.cos(a);
      if (t < 0.2) { var b = t / 0.2; r = 1.95 - b * 0.93; y = 0.1 * Math.sin(b * PI) + 0.12 * Math.sin(a * 3 + 1) * (1 - b) + 0.09 * Math.sin(a * 2) * (1 - b) + 0.05 * b; }
      else {
        r = 1.02 * Math.pow(1 - h, 0.78) + 0.02; y = 0.05 + h * 2.75;
        r *= 1 + 0.055 * Math.sin(h * 24 + Math.sin(a * 2) * 1.6) * (1 - h * 0.5) + 0.035 * Math.sin(a * 5 + h * 9);
        var f = Math.max(0, front), g = function (c, w) { return Math.exp(-Math.pow((h - c) / w, 2)); }, aa = function (c, w) { return Math.exp(-Math.pow((Math.abs(a) - c) / w, 2)); };
        r += f * (0.17 * g(0.45, 0.045) * aa(0.36, 0.34) + 0.15 * g(0.3, 0.06) * Math.exp(-a * a / 0.03) + 0.09 * g(0.23, 0.04) * aa(0.55, 0.25) - 0.09 * g(0.385, 0.03) * aa(0.36, 0.2) + 0.08 * g(0.09, 0.03) * Math.exp(-a * a / 0.35));
      }
      var x = Math.sin(a) * r, z = Math.cos(a) * r, bend = Math.pow(Math.max(0, h - 0.3), 1.6);
      x += bend * 1.35; z -= bend * 0.55; y -= Math.pow(Math.max(0, h - 0.62), 2) * 4.4;
      var n = (K.ridge(x * 1.1 + 4, y * 1.1, z * 1.1) - 0.5) * 0.1; pos.push(x + Math.sin(a) * n, y, z + Math.cos(a) * n); uv.push(a, h);
      if (i < R && j < S) { var q = i * (S + 1) + j; idx.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1); }
    }
    var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); g2.computeVertexNormals();
    var U = { uTalk: { value: 0 }, uBlink: { value: 0 } }, m = new T.MeshStandardMaterial({ color: 0x6d4a2c, roughness: 0.86, side: T.DoubleSide });
    m.onBeforeCompile = function (q) {
      q.uniforms.uTalk = U.uTalk; q.uniforms.uBlink = U.uBlink;
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTalk;varying vec2 vF;varying vec3 vL;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv;vL=position;float fr=exp(-uv.x*uv.x/.45);transformed.y-=uTalk*.13*fr*smoothstep(.17,.10,uv.y)*step(.001,uv.y);transformed.y+=uTalk*.07*fr*smoothstep(.17,.24,uv.y);');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTalk,uBlink;varying vec2 vF;varying vec3 vL;float gH;\n' + K.NOISE)
        .replace('#include <color_fragment>', [
          '#include <color_fragment>', '{float a=vF.x,h=vF.y,n=fbm(vL.xy*2.6+vL.z*1.7),n2=fbm(vL.xz*7.+vL.y*5.);',
          'diffuseColor.rgb*=.50+.95*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.33,.19),smoothstep(.55,.75,n2)*.35);diffuseColor.rgb*=.72+.28*smoothstep(-1.,.3,sin(h*24.+sin(a*2.)*1.6));',
          // латка зі стібками
          'vec2 p=vec2((a-1.0)*.9,(h-.2)*2.6);vec2 d=abs(p)-vec2(.20,.17);float bx=max(d.x,d.y);float st=step(.5,fract((p.x+p.y)*16.));if(bx<0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.20,.13),.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.62,.38),smoothstep(.016,.008,abs(bx+.012))*st*.8);',
          // стрічка над крисами
          'float bd=smoothstep(.012,.018,h)*smoothstep(.062,.056,h);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.10,.055),bd*.85);',
          // рот і очі
          'float cv=h-.165-.055*a*a+.012*sin(a*9.);float mo=(1.-smoothstep(.55,.72,abs(a)));float op=.010+uTalk*.040;float mouth=mo*smoothstep(op+.012,op-.004,abs(cv));',
          'float ea=abs(a)-.36;float ey=h-.392+ea*.13;float eh=.020*(1.-uBlink)+.003;float eye=smoothstep(1.15,.8,length(vec2(ea/.17,ey/eh)));float lid=smoothstep(.02,.0,abs(ey-.028))*smoothstep(.27,.15,abs(ea));',
          'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.008,.004),clamp(mouth+eye,0.,1.)*.96);diffuseColor.rgb*=1.-.45*lid;gH=n*.05+n2*.018;}'
        ].join('\n'))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(gH)*r1+dFdy(gH)*r2));}');
    };
    m.customProgramCacheKey = function () { return 'hat'; };
    var group = new T.Group(), mesh = new T.Mesh(g2, m); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); mesh.scale.setScalar(1.02);
    var talk = 0, nod = 0, shake = 0;
    return {
      group: group,
      talk: function (sec) { talk = sec; }, nod: function () { nod = 1; }, think: function (sec) { shake = sec; },
      update: function (dt, t) {
        talk = Math.max(0, talk - dt); nod = Math.max(0, nod - dt * 1.5); shake = Math.max(0, shake - dt);
        var want = talk > 0 ? 0.25 + 0.75 * Math.abs(Math.sin(t * 9.5) * Math.sin(t * 5.7 + 1)) : 0;
        U.uTalk.value += (want - U.uTalk.value) * Math.min(1, dt * 16);
        U.uBlink.value = (t % 4.3 < 0.16 || shake > 0) ? 1 : 0;
        group.rotation.x = Math.sin(nod * PI * 2) * 0.09 + Math.sin(t * 1.1) * 0.015; group.rotation.y = Math.sin(t * 0.6) * 0.1; group.rotation.z = Math.sin(t * 0.8) * 0.025 + (shake > 0 ? Math.sin(t * 26) * 0.045 : 0);
        var sq = 1 + U.uTalk.value * 0.02 + Math.sin(t * 1.7) * 0.008; mesh.scale.set(1.02 / Math.sqrt(sq), 1.02 * sq, 1.02 / Math.sqrt(sq));
      }
    };
  }

  /* ================= Закрита секція ================= */
  var bookMat = K.rich(new T.MeshStandardMaterial({ roughness: 0.62 }), 'book'), boards = K.rich(new T.MeshStandardMaterial({ roughness: 0.5, envMap: K.env, envMapIntensity: 0.2 }), 'wood');
  var INK = ['#5b1f22', '#23402f', '#26355c', '#4a2f5c', '#5a3a1c', '#2e2a2c', '#6e4a22', '#1f4a50', '#742b1c', '#3a3f24'];
  function shelf(kit, x, z0, z1, h, dir, rows) { // стелаж уздовж z, dir – куди дивляться корінці
    var step = h / rows, z, r;
    kit.part(G.box, wood, x - dir * 0.42, h / 2, (z0 + z1) / 2, 0.08, h, z1 - z0, '#3a2110');
    for (r = 0; r <= rows; r++) kit.part(G.box, wood, x, r * step + 0.05, (z0 + z1) / 2, 0.92, 0.1, z1 - z0, '#5e3519');
    for (z = z0; z <= z1 + 0.01; z += (z1 - z0) / Math.round((z1 - z0) / 3)) kit.part(G.box, wood, x + dir * 0.02, h / 2, z, 0.96, h, 0.14, '#6b3d1e');
    for (r = 0; r < rows; r++) for (z = z0 + 0.15; z < z1 - 0.25;) {
      var w = between(0.09, 0.23), bh = step * between(0.58, 0.86), gap = rnd() < 0.05 ? between(0.2, 0.6) : 0, lean = rnd() < 0.08 ? between(-0.16, 0.16) : 0;
      kit.part(G.box, bookMat, x + dir * between(0.02, 0.1), r * step + 0.1 + bh / 2, z + w / 2, 0.62, bh, w * 0.94, INK[Math.floor(rnd() * INK.length)], lean); z += w + gap;
    }
    kit.part(G.box, wood, x + dir * 0.05, h + 0.2, (z0 + z1) / 2, 1.1, 0.3, z1 - z0 + 0.2, '#7a4824');
  }
  function openBook(size) { // розгорнута книжка зі сторінками, що ледь гойдаються
    var g = new T.Group(), page = new T.MeshStandardMaterial({ color: 0xf3e4bf, roughness: 0.85, side: T.DoubleSide, emissive: 0xffc870, emissiveIntensity: 0.12 }), halves = [];
    [-1, 1].forEach(function (s) {
      var h = new T.Group(), c = new T.Mesh(G.box, K.plain); c.scale.set(1.06, 0.05, 1.5); c.position.x = s * 0.53; h.add(c);
      for (var i = 0; i < 3; i++) { var q = new T.PlaneGeometry(1, 1.4, 14, 1), p = q.attributes.position; for (var j = 0; j < p.count; j++) { var u = p.getX(j) + 0.5; p.setXYZ(j, s * u, Math.sin(u * PI) * (0.13 + i * 0.035) + 0.05 + i * 0.012, p.getY(j)); } q.computeVertexNormals(); var m = new T.Mesh(q, page); m.receiveShadow = true; h.add(m); }
      halves.push(h); g.add(h);
    });
    g.scale.setScalar(size); g.halves = halves; return g;
  }
  function library() {
    var scene = new T.Scene(), kit = Kit(scene), i, s;
    scene.background = new T.Color(0x0a0710); scene.fog = new T.FogExp2(0x140d18, 0.03);
    scene.add(new T.HemisphereLight(0x8c86c8, 0x3a2212, 0.75));
    var key = new T.SpotLight(0xffd29a, 260, 34, 0.7, 0.8, 1.6); key.position.set(3, 11, 9); key.target.position.set(0, 0.8, 0.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 2; key.shadow.camera.far = 34; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
    var warm = [[-3.2, 4, 1], [3.2, 4, -5], [-3.2, 4, -11], [3.2, 4, -17]].map(function (p) { var l = new T.PointLight(0xff9a48, 40, 14, 1.7); l.position.set(p[0], p[1], p[2]); scene.add(l); return l; });
    var blue = new T.PointLight(0x6f8dff, 120, 30, 1.5); blue.position.set(0, 7, -23); scene.add(blue);
    var floor = new T.Mesh(new T.PlaneGeometry(20, 50), boards); boards.color.set(0x6b4022); floor.rotation.x = -PI / 2; floor.position.z = -6; floor.receiveShadow = true; scene.add(floor);
    kit.part(G.box, K.plain, 0, 0.02, -8, 2.9, 0.04, 34, '#6d1c22'); [-1, 1].forEach(function (s) { kit.part(G.box, K.plain, s * 1.32, 0.03, -8, 0.12, 0.04, 34, '#c79a45'); });
    shelf(kit, -5.4, -24, 8, 9.6, 1, 8); shelf(kit, 5.4, -24, 8, 9.6, -1, 8);
    // Склепіння й дальнє вікно
    for (i = 0; i < 7; i++) { var rib = new T.Mesh(G.arch, wood); rib.scale.set(5.6, 3.6, 10); rib.position.set(0, 9.9, 6 - i * 5); scene.add(rib); }
    kit.part(G.box, wall, -4, 6.8, -25, 4.4, 13.6, 1, '#6e6672'); kit.part(G.box, wall, 4, 6.8, -25, 4.4, 13.6, 1, '#6e6672'); kit.part(G.box, wall, 0, 1.3, -25, 4, 2.6, 1, '#6e6672');
    kit.part(G.box, lit, 0, 6, -25.2, 3.8, 7, 0.1, '#6f8cf0'); kit.part(G.cyl, lit, 0, 9.5, -25.2, 1.9, 0.1, 1.9, '#86a0ff', PI / 2);
    [-0.63, 0.63].forEach(function (x) { kit.part(G.box, wall, x, 6.8, -24.8, 0.1, 9, 0.16, '#3f3845'); }); for (i = 0; i < 5; i++) kit.part(G.box, wall, 0, 3.4 + i * 1.5, -24.8, 3.8, 0.08, 0.16, '#3f3845');
    var ray = K.sprite(0x7f9cff, 1, 0.16); ray.scale.set(15, 22, 1); ray.position.set(0, 5, -20); scene.add(ray);
    // Драбина
    [-0.36, 0.36].forEach(function (d) { kit.part(G.box, wood, -4.1, 3.9, -2 + d, 0.1, 8, 0.1, '#8a5a30', 0, 0, 0.14); }); for (i = 0; i < 12; i++) kit.part(G.box, wood, -3.6 - i * 0.087, 0.5 + i * 0.62, -2, 0.09, 0.07, 0.72, '#9a6838');
    // Канат: далі лише для обраних
    [-1.9, 1.9].forEach(function (x) { kit.part(G.cyl, K.gold, x, 0.6, -5, 0.06, 1.2, 0.06); kit.part(G.ball, K.gold, x, 1.24, -5, 0.13, 0.13, 0.13); kit.part(G.cyl, K.gold, x, 0.04, -5, 0.3, 0.08, 0.3); });
    for (i = 0; i < 26; i++) { var u = i / 25 * 2 - 1; kit.part(G.ball, K.plain, u * 1.85, 0.72 + u * u * 0.4, -5, 0.075, 0.06, 0.06, '#8d1f28'); }
    // Стоси книжок на підлозі
    [[-3.6, 3.4, 7], [3.7, 1.6, 9], [-3.7, -7, 6], [3.8, -9, 8]].forEach(function (c) { var y = 0; for (var n = 0; n < c[2]; n++) { var t = between(0.13, 0.24); kit.part(G.box, bookMat, c[0] + between(-0.08, 0.08), y + t / 2, c[1] + between(-0.08, 0.08), 0.95, 1.2, t, INK[(n * 3) % 10], PI / 2, 0, between(-0.5, 0.5)); y += t; } });
    // Пюпітр
    kit.part(G.cyl, wood, 0, 0.12, 1.2, 0.75, 0.24, 0.75, '#5c3417'); kit.part(G.cyl, wood, 0, 0.75, 1.2, 0.17, 1.2, 0.17, '#7a4824'); kit.part(G.ball, K.oldGold, 0, 0.75, 1.2, 0.26, 0.15, 0.26); kit.part(G.box, wood, 0, 1.4, 1.2, 2.5, 0.12, 1.75, '#7a4824', 0.42);
    kit.finish();
    var big = openBook(1.05); big.position.set(0, 1.53, 1.2); big.rotation.x = 0.42; scene.add(big);
    var glow = K.sprite(0xffb350, 5, 0.32); glow.position.set(0, 2.1, 1.1); var gl = new T.PointLight(0xffb860, 14, 7, 1.6); gl.position.set(0, 2.6, 1.4); scene.add(glow, gl);
    // Книжки-птахи
    var birds = []; for (i = 0; i < 9; i++) { var b = openBook(between(0.34, 0.5)); b.userData = { r: between(1.4, 3.4), y: between(4, 7.6), z: between(-13, -1), v: between(0.25, 0.5) * (i % 2 ? 1 : -1), f: rnd() * 6 }; birds.push(b); scene.add(b); }
    var set = K.candles(20), spots = []; for (i = 0; i < 20; i++) spots.push([(i % 2 ? 1 : -1) * between(2.4, 3.9), between(3.4, 7), 5 - i * 1.4, between(0.35, 0.6), rnd() * 6]); scene.add(set.wax, set.flames);
    return {
      scene: scene, chestAt: [0, 0, 3.2], page: [-3.5, 1.65, -1.7, -0.3, 0.5, 0.62],
      views: {
        note: [[0, 3.6, 10.5], [0, 4, -8], [0, 4, 12.5], [0, 4.4, -8]], task: [[0, 3.1, 7.6], [0, 1.35, -1], [0, 3.6, 9], [0, 0.6, -1]],
        chest: [[0, 3.5, 10], [0, 0.75, 3], [0, 3.8, 10.4], [0, 1.1, 3]]
      },
      update: function (dt, t, view) {
        spots.forEach(function (c, j) { set.set(j, c[0], c[1] + Math.sin(t * 0.7 + c[4]) * 0.12, c[2], c[3]); }); set.done();
        warm.forEach(function (l, j) { l.intensity = 38 + 5 * Math.sin(t * (6 + j) + j) * Math.sin(t * 2.3 + j); });
        big.halves.forEach(function (h, j) { h.children.forEach(function (m, n) { if (n) m.rotation.z = (j ? 1 : -1) * Math.max(0, Math.sin(t * 0.8 + n * 1.7)) * 0.07 * n; }); }); gl.intensity = 13 + 3 * Math.sin(t * 1.8); big.visible = view !== 'chest';
        if (view !== 'chest' && Math.random() < dt * 14) K.spark(between(-0.9, 0.9), 1.8, between(0.6, 1.7), between(-0.15, 0.15), between(0.6, 1.3), 0, 2.2);
        birds.forEach(function (b) { var d = b.userData, a = t * d.v + d.f, fl = Math.sin(t * 7 + d.f * 3) * 0.5 + 0.25; b.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * 0.9 + d.f) * 0.5, d.z + Math.sin(a) * 3); b.rotation.set(0.25, -a + (d.v > 0 ? 0 : PI), 0); b.halves[0].rotation.z = -fl; b.halves[1].rotation.z = fl; });
      }
    };
  }

  /* ================= Вежа старост ================= */
  function tower() {
    var scene = new T.Scene(), kit = Kit(scene), i, s, a, R = 8;
    scene.background = new T.Color(0x0b0812); scene.fog = new T.FogExp2(0x1a0f14, 0.016);
    scene.add(new T.HemisphereLight(0xa08cc0, 0x5a2c14, 0.7));
    var key = new T.SpotLight(0xffcf98, 210, 30, 0.75, 0.8, 1.6); key.position.set(-3, 9.5, 8); key.target.position.set(0, 0.6, -0.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 2; key.shadow.camera.far = 28; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
    var fireL = new T.PointLight(0xff7a28, 70, 16, 1.5); fireL.position.set(0, 1.5, -5.2); var treeL = new T.PointLight(0xffc060, 14, 8, 1.6); treeL.position.set(5, 3, -2.6); scene.add(fireL, treeL);
    var shell = new T.Mesh(new T.CylinderGeometry(R, R, 11, 72, 1, true), K.rich(new T.MeshStandardMaterial({ color: 0x9a8c90, roughness: 0.95, side: T.BackSide }), 'inner')); shell.position.y = 5.5; shell.receiveShadow = true; scene.add(shell);
    var floor = new T.Mesh(new T.CircleGeometry(R, 64), boards.clone()); floor.material = K.rich(new T.MeshStandardMaterial({ color: 0x7a4a28, roughness: 0.5, envMap: K.env, envMapIntensity: 0.2 }), 'wood'); floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);
    [[4.3, '#5a1a24'], [4, '#c99c48'], [3.8, '#1f4a38'], [2.4, '#c99c48'], [2.25, '#5a1a24'], [0.9, '#c99c48'], [0.75, '#1f4a38']].forEach(function (c, n) { var m = new T.Mesh(new T.CylinderGeometry(c[0], c[0], 0.05, 72), new T.MeshStandardMaterial({ color: c[1], roughness: 0.95 })); m.position.set(0, 0.02 + n * 0.006, 0.2); m.receiveShadow = true; scene.add(m); });
    for (i = 0; i < 12; i++) { a = i / 12 * PI * 2; kit.part(G.box, wood, Math.sin(a) * R * 0.52, 9.6, Math.cos(a) * R * 0.52, 0.24, 0.3, R, '#4a2a14', -0.3, a); }
    // Камін
    [-1.75, 1.75].forEach(function (x) { kit.part(G.box, wall, x, 1.5, -6.7, 0.9, 3, 1.6, '#b3a49c'); kit.part(G.box, wall, x, 0.15, -6.5, 1.15, 0.3, 2, '#c4b6ac'); });
    kit.part(G.box, wall, 0, 2.95, -6.7, 4.4, 0.8, 1.6, '#b3a49c'); kit.part(G.box, wood, 0, 3.45, -6.5, 5, 0.22, 2.1, '#6b3d1e'); kit.part(G.box, wall, 0, 6.6, -7.1, 3.2, 6.2, 1.2, '#a3958f'); kit.part(G.box, wall, 0, 0.06, -5.7, 3.8, 0.12, 1.6, '#8d8079');
    kit.part(G.box, K.plain, 0, 1.4, -7.3, 2.7, 2.6, 0.1, '#120a08'); for (i = 0; i < 4; i++) kit.part(G.cyl, wood, (i - 1.5) * 0.42, 0.28 + (i % 2) * 0.17, -6.5, 0.13, 1.6, 0.13, '#3c2112', 0, 0.4 * (i % 2 ? 1 : -1), PI / 2);
    // Вінок
    for (i = 0; i < 46; i++) { a = i / 46 * PI * 2; kit.part(G.cone, K.plain, Math.cos(a) * 0.95 + between(-0.08, 0.08), 5.6 + Math.sin(a) * 0.95, -6.35 + between(0, 0.12), 0.13, 0.46, 0.13, i % 2 ? '#24573a' : '#1b4630', between(0, 0.9), 0, a + between(-0.7, 0.7)); if (i % 5 === 0) kit.part(G.ball, K.plain, Math.cos(a) * 0.95, 5.6 + Math.sin(a) * 0.95, -6.15, 0.1, 0.1, 0.1, '#c2281f'); }
    kit.part(G.ball, K.gold, 0, 4.62, -6.15, 0.16, 0.16, 0.12); [-1, 1].forEach(function (s) { kit.part(G.cone, K.plain, s * 0.27, 4.62, -6.16, 0.17, 0.46, 0.08, '#b0261f', 0, 0, s * PI / 2); });
    // Вікна з морозною ніччю
    [-1, 1].forEach(function (s) {
      a = s * 0.86; var wx = Math.sin(a) * -7.75 * -1, wz = -Math.cos(a) * 7.75; function at(dx, y, sx, sy, sz, c, m, d) { kit.part(G.box, m, wx + Math.cos(a) * dx - Math.sin(a) * (d || 0), y, wz + Math.sin(a) * dx + Math.cos(a) * (d || 0), sx, sy, sz, c, 0, -a); }
      at(0, 4.4, 2, 3.8, 0.1, '#4560c0', lit, 0.05); at(0, 4.4, 0.09, 3.8, 0.14, '#4d3a30', wood, 0.12); for (i = -1; i <= 1; i++) at(0, 4.4 + i * 1.1, 2, 0.08, 0.14, '#4d3a30', wood, 0.12); [-1, 1].forEach(function (k) { at(k * 1.1, 4.4, 0.24, 4.2, 0.3, '#6b3d1e', wood, 0.12); at(k * 1.5, 4.3, 0.62, 4.6, 0.24, s < 0 ? '#23543c' : '#7a1f28', K.plain, 0.26); }); at(0, 2.4, 2.7, 0.2, 0.6, '#7a4824', wood, 0.2); at(0, 6.7, 4, 0.14, 0.14, '#ffffff', K.gold, 0.35); at(0, 2.56, 2, 0.12, 0.3, '#e8efff', K.plain, 0.15);
    });
    // Два крісла: зелене й червоне
    [[-2.9, '#1f5a40', '#17442f', 0.62], [2.9, '#8a2229', '#661419', -0.62]].forEach(function (c) {
      var x = c[0], z = -1.9, q = c[3]; function P(g, dx, y, dz, sx, sy, sz, col, rx, rz) { kit.part(g, K.plain, x + Math.cos(q) * dx + Math.sin(q) * dz, y, z - Math.sin(q) * dx + Math.cos(q) * dz, sx, sy, sz, col, rx || 0, q, rz || 0); }
      P(G.box, 0, 0.55, 0, 1.7, 0.6, 1.5, c[2]); P(G.box, 0, 0.93, 0.12, 1.24, 0.26, 1.3, c[1]); P(G.box, 0, 1.55, -0.66, 1.6, 1.7, 0.36, c[1]); P(G.cyl, 0, 2.4, -0.66, 0.8, 0.36, 0.34, c[1], PI / 2);
      [-1, 1].forEach(function (k) { P(G.box, k * 0.8, 0.95, 0.05, 0.3, 0.7, 1.5, c[1]); P(G.cyl, k * 0.8, 1.32, 0.05, 0.21, 1.52, 0.21, c[1], PI / 2); P(G.ball, k * 0.8, 1.32, 0.82, 0.1, 0.1, 0.05, '#d9a83e'); P(G.cyl, k * 0.7, 0.13, 0.6, 0.08, 0.26, 0.08, '#3a2110'); });
      P(G.box, 0.1, 1.32, -0.36, 0.72, 0.62, 0.24, '#d9b25e', -0.35, 0.5);
    });
    // Столик: дві чашки, книжка, лист
    kit.part(G.cyl, wood, 0, 1, -2.7, 0.95, 0.09, 0.95, '#7d4a25'); kit.part(G.cyl, wood, 0, 0.5, -2.7, 0.1, 1, 0.1, '#5c3417'); kit.part(G.cyl, wood, 0, 0.06, -2.7, 0.5, 0.1, 0.5, '#5c3417');
    [-0.42, 0.42].forEach(function (x, n) { kit.part(G.plate, K.plain, x, 1.07, -2.35, 0.2, 0.03, 0.2, '#efe6d4'); kit.part(G.cyl, K.plain, x, 1.16, -2.35, 0.1, 0.16, 0.1, n ? '#a3342c' : '#2a6b4b'); }); kit.part(G.box, bookMat, 0.1, 1.12, -2.95, 0.6, 0.8, 0.14, '#23402f', PI / 2, 0, 0.3); kit.part(G.box, K.plain, 0.1, 1.2, -2.93, 0.42, 0.015, 0.3, '#f3e8cb', 0, 0.2);
    // Ялинка
    for (i = 0; i < 6; i++) for (var j = 0; j < 14; j++) { a = j / 14 * PI * 2 + i * 0.3; var rr = 1.55 - i * 0.24; kit.part(G.cone, K.plain, 5 + Math.cos(a) * rr * 0.55, 1.15 + i * 0.62, -3.3 + Math.sin(a) * rr * 0.55, 0.3, rr * 1.15, 0.3, (i + j) % 2 ? '#1f4f34' : '#17402a', Math.sin(a) * 1.95, 0, -Math.cos(a) * 1.95); }
    kit.part(G.cone, K.plain, 5, 4.9, -3.3, 0.34, 1.1, 0.34, '#1f4f34'); kit.part(G.cyl, wood, 5, 0.4, -3.3, 0.18, 0.9, 0.18, '#4a2a14'); kit.part(G.cyl, K.oldGold, 5, 0.24, -3.3, 0.5, 0.48, 0.5);
    for (i = 0; i < 46; i++) { var h = rnd(), rd = 1.62 * (1 - h) + 0.12; a = i * 2.4; kit.part(G.ball, i % 3 ? K.plain : K.gold, 5 + Math.cos(a) * rd, 0.95 + h * 3.7, -3.3 + Math.sin(a) * rd, 0.12, 0.12, 0.12, ['#c2281f', '#2f8a5a', '#d9a83e', '#c8d3e6'][i % 4]); }
    kit.part(G.cone, K.gold, 5, 5.72, -3.3, 0.13, 0.5, 0.13); kit.part(G.cone, K.gold, 5, 5.5, -3.3, 0.13, 0.5, 0.13, '#ffffff', PI); [-1, 1].forEach(function (s) { kit.part(G.cone, K.gold, 5 + s * 0.13, 5.6, -3.3, 0.12, 0.46, 0.12, '#ffffff', 0, 0, -s * PI / 2); });
    // Книжкова шафа ліворуч
    for (i = 0; i < 6; i++) { kit.part(G.box, wood, -6, 0.3 + i * 0.95, -3.7, 2.5, 0.1, 0.7, '#6b3d1e', 0, 1.02); for (var bx = -1.1; bx < 1.05 && i < 5;) { var bw = between(0.1, 0.22), bh = between(0.5, 0.78); kit.part(G.box, bookMat, -6 + Math.cos(1.02) * (bx + bw / 2), 0.36 + i * 0.95 + bh / 2, -3.7 - Math.sin(1.02) * (bx + bw / 2), 0.5, bh, bw * 0.94, INK[Math.floor(rnd() * 10)], 0, 1.02 + PI / 2); bx += bw + (rnd() < 0.08 ? 0.25 : 0); } }
    [-1.28, 1.28].forEach(function (d) { kit.part(G.box, wood, -6 + Math.cos(1.02) * d, 2.7, -3.7 - Math.sin(1.02) * d, 0.12, 5.4, 0.74, '#5c3417', 0, 1.02); });
    kit.finish();
    // Вогонь
    var fire = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: time }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vU;uniform float uT;\n' + K.NOISE + 'void main(){vec2 p=vec2((vU.x-.5)*2.,vU.y);float n=fbm(vec2(p.x*2.6,p.y*2.-uT*1.7))+.45*fbm3(vec2(p.x*6.,p.y*4.-uT*3.1));float f=n*1.15-p.y*1.05-p.x*p.x*1.15+.12;f*=smoothstep(0.,.1,p.y);float a=smoothstep(.02,.55,f);vec3 c=mix(vec3(.9,.13,.01),vec3(1.,.55,.08),smoothstep(.1,.45,f));c=mix(c,vec3(1.,.94,.6),smoothstep(.45,.85,f));gl_FragColor=vec4(c*a*1.5,1.);}' }));
    fire.position.set(0, 1.35, -6.2); scene.add(fire); var fg = K.sprite(0xff7a28, 8, 0.36); fg.position.set(0, 1.6, -5.9); scene.add(fg);
    var bulbs = []; for (i = 0; i < 26; i++) { var hh = i / 26, rb = 1.66 * (1 - hh) + 0.16; a = i * 1.1; bulbs.push(K.sprite([0xffc860, 0xff8a50, 0xfff0b0][i % 3], 0.42, 0.9)); bulbs[i].position.set(5 + Math.cos(a) * rb, 0.95 + hh * 3.8, -3.3 + Math.sin(a) * rb); scene.add(bulbs[i]); }
    var star = K.sprite(0xffd070, 2.2, 0.6); star.position.set(5, 5.6, -3.2); scene.add(star);
    var set = K.candles(17), spots = [[-1.9, 3.85, -6, 0.6], [-1.5, 3.75, -5.8, 0.42], [1.9, 3.85, -6, 0.6], [1.5, 3.75, -5.8, 0.4], [-0.02, 1.25, -2.55, 0.4]]; for (i = 0; i < 12; i++) spots.push([between(-5.5, 5.5), between(6, 8.2), between(-5, 2.5), between(0.35, 0.55), rnd() * 6]); scene.add(set.wax, set.flames);
    // Сніг за вікнами видно як м'які цятки перед шибками
    var flakes = []; [-1, 1].forEach(function (s) { for (i = 0; i < 16; i++) { var f = K.sprite(0xdfe8ff, 0.12, 0.9); f.userData = { a: s * 0.86, x: between(-0.9, 0.9), y: rnd() * 3.6, v: between(0.25, 0.6) }; flakes.push(f); scene.add(f); } });
    return {
      scene: scene, chestAt: [0, 0, 2.2], page: [3, 1.32, -1.45, -0.75, -0.5, 0.6],
      views: {
        note: [[0, 3.4, 9.4], [0, 3, -5], [0, 3.8, 12.4], [0, 3.6, -5]], task: [[0, 3.2, 8.8], [0, 1.9, -5], [0, 3.6, 12], [0, 1.6, -5]], puzzle: [[0, 4.4, 8.4], [0, 2.4, -4], [0, 5, 11], [0, 2.6, -4]],
        chest: [[0, 3.5, 9], [0, 0.75, 2], [0, 3.8, 9.4], [0, 1.1, 2]]
      },
      update: function (dt, t) {
        spots.forEach(function (c, j) { set.set(j, c[0], c[1] + (c[4] ? Math.sin(t * 0.7 + c[4]) * 0.12 : 0), c[2], c[3]); }); set.done();
        fireL.intensity = 66 + 16 * Math.sin(t * 9) * Math.sin(t * 4.1) + 8 * Math.sin(t * 17); fg.material.opacity = 0.32 + 0.06 * Math.sin(t * 8);
        bulbs.forEach(function (b, j) { b.material.opacity = 0.45 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + j * 1.9), 2); });
        flakes.forEach(function (f) { var d = f.userData; d.y -= d.v * dt; if (d.y < 0) d.y = 3.6; var x = d.x + Math.sin(t + d.v * 20) * 0.08; f.position.set(Math.sin(d.a) * 7.55 + Math.cos(d.a) * x, 2.6 + d.y, -Math.cos(d.a) * 7.55 + Math.sin(d.a) * x); });
        if (Math.random() < dt * 9) K.spark(between(-0.7, 0.7), 0.6, -5.9, between(-0.2, 0.2), between(1, 2.2), between(0, 0.5), 1.5);
      }
    };
  }

  /* ================= Поле для квідичу ================= */
  var turf = K.rich(new T.MeshStandardMaterial({ roughness: 1 }), 'turf');
  function pitch() {
    var scene = new T.Scene(), kit = Kit(scene), i, j, s, a;
    scene.fog = new T.FogExp2(0x1a2450, 0.0055);
    var sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), K.skySharp); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);
    scene.add(new T.HemisphereLight(0x93a6ee, 0x26301f, 1.15));
    var moon = new T.DirectionalLight(0xc3d2ff, 2.1); moon.position.set(-34, 46, -12); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.1;
    (function (c) { c.left = -46; c.right = 46; c.top = 52; c.bottom = -52; c.near = 1; c.far = 150; })(moon.shadow.camera); scene.add(moon);
    var warm = [[-20, 9, -18], [20, 9, -18], [0, 7, 14]].map(function (p) { var l = new T.PointLight(0xffa552, 420, 60, 1.6); l.position.set(p[0], p[1], p[2]); scene.add(l); return l; });
    var snow = new T.Mesh(new T.CircleGeometry(230, 48), new T.MeshStandardMaterial({ color: 0x9fb2dc, roughness: 1 })); snow.rotation.x = -PI / 2; snow.position.y = -0.12; snow.receiveShadow = true; scene.add(snow);
    var field = new T.Mesh(new T.CylinderGeometry(1, 1, 0.1, 96), turf); field.scale.set(20, 1, 34); field.receiveShadow = true; scene.add(field);
    // Кільця
    [-1, 1].forEach(function (s) { [[-4.6, 10], [0, 13.4], [4.6, 10]].forEach(function (h) { kit.part(G.cyl, K.gold, h[0], h[1] / 2, s * 27, 0.2, h[1], 0.2); kit.part(G.cyl, K.oldGold, h[0], 0.4, s * 27, 0.6, 0.8, 0.6); var t = new T.Mesh(new T.TorusGeometry(1.75, 0.17, 14, 56), K.gold); t.position.set(h[0], h[1] + 1.8, s * 27); t.castShadow = true; scene.add(t); }); });
    // Трибуни-вежі у кольорах факультетів
    var CLOTH = [['#a3241a', '#e8b83e'], ['#1c6e46', '#cfd8dc'], ['#2a55a8', '#b9804a'], ['#dfa41c', '#2a211b']], lamps = [], flags = [];
    for (i = 0; i < 16; i++) {
      a = i / 16 * PI * 2 + 0.196; var x = Math.sin(a) * 27, z = Math.cos(a) * 42, h = 9 + (i % 3) * 2.4, c = CLOTH[i % 4], q = Math.atan2(x, z);
      for (j = 0; j < 6; j++) { var o = (j - 2.5) * 1.05; kit.part(G.box, K.plain, x + Math.cos(q) * o, h / 2 + 1.5, z - Math.sin(q) * o, 1.06, h - 3, 5.4, c[j % 2], 0, q); }
      [-3, 3].forEach(function (o) { [-2.5, 2.5].forEach(function (d) { kit.part(G.box, wood, x + Math.cos(q) * o + Math.sin(q) * d, h / 2, z - Math.sin(q) * o + Math.cos(q) * d, 0.34, h, 0.34, '#6b3f20', 0, q); }); });
      kit.part(G.box, wood, x, h + 0.1, z, 7, 0.35, 6.2, '#7d4c28', 0, q);
      for (j = 0; j < 3; j++) kit.part(G.box, wood, x + Math.sin(q) * (j * 1.5 - 1), h + 0.7 + j * 0.7, z + Math.cos(q) * (j * 1.5 - 1), 6.2, 0.28, 1.1, '#94603a', 0, q);
      kit.part(G.cone, K.plain, x, h + 6.4, z, 5, 3.6, 5, c[0], 0, q); [-3, 3].forEach(function (o) { kit.part(G.cyl, K.oldGold, x + Math.cos(q) * o, h + 2.6, z - Math.sin(q) * o, 0.12, 5, 0.12); });
      kit.part(G.cyl, K.gold, x, h + 9.2, z, 0.08, 2.4, 0.08); flags.push([x, h + 9.9, z, c[1]]);
      lamps.push([x - Math.sin(q) * 3.4, h + 1.2, z - Math.cos(q) * 3.4]);
    }
    for (i = 0; i < 64; i++) { a = i / 64 * PI * 2; kit.part(G.box, K.plain, Math.sin(a) * 22.6, 0.9, Math.cos(a) * 37, 2.6, 1.9, 0.2, CLOTH[Math.floor(i / 2) % 4][i % 2], 0, Math.atan2(Math.sin(a) * 37, Math.cos(a) * 22.6)); if (i % 4 === 0) { kit.part(G.cyl, wood, Math.sin(a) * 22.2, 1.6, Math.cos(a) * 36.4, 0.13, 3.2, 0.13, '#5c3417'); lamps.push([Math.sin(a) * 22.2, 3.5, Math.cos(a) * 36.4]); } }
    // Замок удалині
    for (i = 0; i < 15; i++) { var cx = -46 + i * 6.4 + (i % 2) * 2, ch = 20 + (i * 7 % 5) * 6 + (i === 7 ? 18 : 0), r = 2.6 + (i % 3); kit.part(G.cyl, wall, cx, ch / 2 + 6, -150 - (i % 3) * 6, r, ch, r, '#5f6484'); kit.part(G.cone, K.plain, cx, ch + 6 + r * 1.9, -150 - (i % 3) * 6, r * 1.3, r * 3.8, r * 1.3, '#28304e'); for (j = 0; j < 4; j++) kit.part(G.box, lit, cx + (j % 2 ? 0.9 : -0.8), 12 + j * ch / 5, -150 - (i % 3) * 6 + r + 0.05, 0.7, 1.5, 0.1, '#ffc060'); }
    for (i = 0; i < 150; i++) { a = rnd() * PI * 2; var d = between(64, 120), th = between(6, 13); for (j = 0; j < 3; j++) kit.part(G.cone, K.plain, Math.sin(a) * d, th * (0.26 + j * 0.24), Math.cos(a) * d, th * (0.27 - j * 0.065), th * 0.42, th * (0.27 - j * 0.065), j === 2 ? '#8fa3cc' : '#1d3142'); }
    kit.finish();
    var fl = new T.PlaneGeometry(1, 1, 8, 1), cloths = flags.map(function (f) { var m = new T.Mesh(fl.clone(), new T.MeshStandardMaterial({ color: f[3], side: T.DoubleSide, roughness: 0.8 })); m.scale.set(2.6, 1.2, 1); m.position.set(f[0] + 1.3, f[1], f[2]); scene.add(m); return m; });
    var set = K.candles(lamps.length); scene.add(set.wax, set.flames); lamps.forEach(function (l, k) { set.set(k, l[0], l[1], l[2], 0.5); }); set.done();
    lamps.forEach(function (l, k) { if (k % 2) return; var g = K.sprite(0xff9a40, 4.2, 0.4); g.position.set(l[0], l[1] + 0.3, l[2]); scene.add(g); });
    var clouds = []; for (i = 0; i < 14; i++) { var cl = K.sprite(0x9fb0e6, 1, 0.12, true); cl.scale.set(between(24, 44), between(5, 9), 1); cl.position.set(between(-60, 60), between(12, 34), between(-90, -30)); cl.userData.v = between(0.6, 1.6); clouds.push(cl); scene.add(cl); }

    /* Снич */
    var snitch = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(0.3, 40, 28), K.gold); snitch.add(ball);
    [0, 1.05, -1.05].forEach(function (r, k) { var t = new T.Mesh(new T.TorusGeometry(k ? 0.262 : 0.303, 0.014, 8, 48), K.oldGold); t.rotation.set(PI / 2, r * 0.6, 0); if (k) t.position.y = (k === 1 ? 1 : -1) * 0.15; snitch.add(t); });
    var featherG = (function () { var p = [], id = [], n = 7; for (var f = 0; f < n; f++) { var len = 1.15 - f * 0.12, an = 0.42 - f * 0.17, w = 0.075, b0 = p.length / 3; for (var u = 0; u <= 6; u++) { var t = u / 6, l = t * len, hw = w * Math.sin(Math.min(1, t * 1.15) * PI * 0.86 + 0.3), cx = Math.cos(an) * l, cy = Math.sin(an) * l - t * t * 0.16; p.push(cx - Math.sin(an) * hw, cy + Math.cos(an) * hw, f * 0.012, cx + Math.sin(an) * hw, cy - Math.cos(an) * hw, f * 0.012); if (u < 6) { var q = b0 + u * 2; id.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; })();
    var wingM = new T.MeshStandardMaterial({ color: 0xfff0c8, metalness: 0.55, roughness: 0.32, envMap: K.env, envMapIntensity: 1.3, side: T.DoubleSide, emissive: 0xffc060, emissiveIntensity: 0.16, fog: false }), wings = [1, -1].map(function (s) { var p = new T.Group(), m = new T.Mesh(featherG, wingM); m.scale.set(s * 0.82, 0.82, 0.82); p.position.set(s * 0.22, 0.12, 0); p.add(m); snitch.add(p); return p; });
    var aura = K.sprite(0xffc050, 2.6, 0.55); snitch.add(aura); snitch.visible = false; var sl = new T.PointLight(0xffc860, 0, 14, 1.6);
    /* Бладжери */
    var iron = new T.MeshStandardMaterial({ color: 0x3a3c48, metalness: 0.75, roughness: 0.42, envMap: K.env, envMapIntensity: 0.9, fog: false });

    /* Погоня: три доріжки, дві висоти. Перешкоди летять назустріч, кільця наближають до снича. */
    var X0 = 400, LX = [-3.2, 0, 3.2], LY = [1.7, 4.7], run = new T.Group(), scroll = { value: 0 }, g = null, cam0 = null, shake = 0; run.position.x = X0; run.visible = false; scene.add(run);
    var L = [{ v: 29, step: 1, ring: 6.2, hit: 11, pull: 0.8, move: 0.15, mix: 0.35 }, { v: 41, step: 0.7, ring: 5.6, hit: 13, pull: 0.5, move: 0.45, mix: 0.6 }, { v: 50, step: 0.57, ring: 5.2, hit: 15, pull: 0.3, move: 0.65, mix: 0.8 }];
    var track = new T.Mesh(new T.PlaneGeometry(150, 330), K.rich(new T.MeshStandardMaterial({ roughness: 1 }), 'run', scroll)); track.rotation.x = -PI / 2; track.position.z = -140; run.add(track);
    // Замок попереду, до якого летимо
    var ck = Kit(run); for (i = 0; i < 13; i++) { var bx = -42 + i * 7, bh = 22 + (i * 5 % 4) * 7 + (i === 6 ? 24 : 0), br = 3 + (i % 3) * 0.7; ck.part(G.cyl, wall, bx, bh / 2, -215 - (i % 2) * 8, br, bh, br, '#6a6f92'); ck.part(G.cone, K.plain, bx, bh + br * 1.9, -215 - (i % 2) * 8, br * 1.3, br * 3.8, br * 1.3, '#28304e'); for (j = 0; j < 5; j++) ck.part(G.box, lit, bx + (j % 2 ? 1.1 : -1), 6 + j * bh / 6, -215 - (i % 2) * 8 + br + 0.1, 0.9, 2, 0.1, '#ffc060'); } ck.finish();
    // Узбіччя: трибуни, ялинки, ліхтарі. Їх переставляємо вперед, щойно пролетіли.
    var side = []; for (i = 0; i < 30; i++) { var grp = new T.Group(), sk = Kit(grp), sd = i % 2 ? 1 : -1, cc = CLOTH[Math.floor(i / 2) % 4]; if (i % 6 < 2) { for (j = 0; j < 5; j++) sk.part(G.box, K.plain, (j - 2) * 1.1, 5.5, 0, 1.12, 8, 5, cc[j % 2]); sk.part(G.box, wood, 0, 1, 0, 5.2, 2, 4.6, '#5c3417'); sk.part(G.box, wood, 0, 9.7, 0, 6.6, 0.4, 6, '#7d4c28'); sk.part(G.cone, K.plain, 0, 14, 0, 4.8, 3.8, 4.8, cc[0]); [-2.6, 2.6].forEach(function (o) { sk.part(G.cyl, K.oldGold, o, 11, 0, 0.12, 3, 0.12); }); } else for (j = 0; j < 4; j++) { var qx = (j - 1.5) * 2.6, qz = (j % 2) * 3, qh = 5 + (i * 3 + j * 5) % 5; for (var k = 0; k < 3; k++) sk.part(G.cone, K.plain, qx, qh * (0.26 + k * 0.24), qz, qh * (0.27 - k * 0.065), qh * 0.42, qh * (0.27 - k * 0.065), k === 2 ? '#9db2d8' : '#1f3a44'); } sk.finish(); var lampS = K.sprite(0xff9a40, 3.4, 0.7); lampS.position.set(-sd * 3.6, 3, 2); grp.add(lampS); grp.position.set(sd * (11.5 + (i % 3) * 1.6), 0, -i / 30 * 210); run.add(grp); side.push(grp); }
    var runL = new T.PointLight(0xffc070, 60, 34, 1.4); runL.position.set(0, 9, -5); run.add(runL);

    // Гравчиня на мітлі: плащ у кольорі факультету
    var rider = new T.Group(), capeM = new T.MeshStandardMaterial({ color: 0x3a2a55, roughness: 0.8, side: T.DoubleSide }), capeG = new T.PlaneGeometry(1.25, 1.9, 12, 14); capeG.translate(0, -0.95, 0);
    function bit(geo, mat, x, y, z, sx, sy, sz, rx) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.x = rx || 0; rider.add(m); return m; }
    var stick = new T.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.6 }), straw = new T.MeshStandardMaterial({ color: 0xc99a4e, roughness: 1 }), robe = new T.MeshStandardMaterial({ color: 0x1b1626, roughness: 0.9 }), hair = new T.MeshStandardMaterial({ color: 0x5a3520, roughness: 0.9 });
    bit(G.cyl, stick, 0, 0, -0.3, 0.05, 3, 0.05, PI / 2); bit(G.cone, straw, 0, 0, 1.45, 0.3, 1.2, 0.3, -PI / 2); bit(G.cyl, K.gold, 0, 0, 0.95, 0.12, 0.16, 0.12, PI / 2); bit(G.ball, robe, 0, 0.5, 0.05, 0.36, 0.52, 0.4, -0.5); bit(G.ball, hair, 0, 1.12, -0.32, 0.27, 0.3, 0.28); bit(G.ball, hair, 0, 0.88, -0.05, 0.25, 0.42, 0.2, 0.5); [-0.2, 0.2].forEach(function (x) { bit(G.cyl, robe, x, -0.22, 0.5, 0.1, 0.9, 0.1, 1); });
    var cape = new T.Mesh(capeG, capeM); cape.position.set(0, 0.92, 0.12); cape.rotation.x = -1.02; rider.add(cape); rider.visible = false; run.add(rider);
    run.add(snitch, sl);

    // Перешкоди й кільця з невеликого запасу
    var pool = { ball: [], pole: [], beam: [], ring: [] }, things = [];
    function take(kind) {
      var o = pool[kind].pop(); if (o) { o.visible = true; return o; } o = new T.Group();
      if (kind === 'ball') { o.add(new T.Mesh(new T.IcosahedronGeometry(1, 4), iron)); for (var n = 0; n < 14; n++) { var y = 1 - (n + 0.5) / 7, rr = Math.sqrt(1 - y * y), s = new T.Mesh(G.ball, K.oldGold); s.scale.setScalar(0.12); s.position.set(Math.cos(n * 2.4) * rr, y, Math.sin(n * 2.4) * rr); o.add(s); } o.add(K.sprite(0xff3a1c, 4.6, 0.6)); }
      if (kind === 'pole') { var c = CLOTH[Math.floor(rnd() * 4)]; [0, 1, 2, 3].forEach(function (n) { var m = new T.Mesh(G.cyl, new T.MeshStandardMaterial({ color: c[n % 2], roughness: 0.8 })); m.scale.set(1.12, 2.1, 1.12); m.position.y = 1.05 + n * 2.1; o.add(m); }); var h = new T.Mesh(G.cone, K.gold); h.scale.set(1.35, 1.5, 1.35); h.position.y = 9.1; o.add(h); }
      if (kind === 'beam') { var b = new T.Mesh(G.box, wood); b.scale.set(12.4, 1.5, 0.8); o.add(b); for (n = 0; n < 7; n++) { var f = new T.Mesh(G.box, new T.MeshStandardMaterial({ color: CLOTH[n % 4][0], roughness: 0.8 })); f.scale.set(1.3, 0.95, 0.9); f.position.x = -5.1 + n * 1.7; o.add(f); } [-6.4, 6.4].forEach(function (x) { var p = new T.Mesh(G.cyl, K.oldGold); p.scale.set(0.2, 9, 0.2); p.position.set(x, 0, 0); o.add(p); }); }
      if (kind === 'ring') { o.add(new T.Mesh(new T.TorusGeometry(1.15, 0.13, 12, 44), K.gold), K.sprite(0xffc850, 4.2, 0.6)); }
      run.add(o); return o;
    }
    function drop(t) { t.o.visible = false; pool[t.kind].push(t.o); }
    function put(kind, x, y, extra) { var o = take(kind); o.position.set(x, y, g.at); o.rotation.set(0, 0, 0); var t = { kind: kind, o: o, x: x, y: y, z: g.at, done: false }; for (var q in extra) t[q] = extra[q]; things.push(t); return t; }
    // Хвиля завжди лишає вільну клітинку не далі ніж за один-два рухи від попередньої.
    function wave() {
      var l = g.l, block = {}, r = rnd(), free = [], a = Math.floor(rnd() * 3), b = Math.floor(rnd() * 3); g.at = -128;
      function shut(x, y) { block[x + ',' + y] = 1; }
      if (r < 0.26) { put('beam', 0, rnd() < 0.5 ? LY[0] : LY[1]); var low = things[things.length - 1].y === LY[0] ? 0 : 1; [0, 1, 2].forEach(function (x) { shut(x, low); }); if (rnd() < l.mix) { put('ball', LX[a], LY[1 - low], { r: 1 }); shut(a, 1 - low); } }
      else if (r < 0.62) { put('pole', LX[a], 0); shut(a, 0); shut(a, 1); if (b !== a && rnd() < l.mix + 0.2) { put('pole', LX[b], 0); shut(b, 0); shut(b, 1); } }
      else { var n = 1 + (rnd() < l.mix ? 1 : 0) + (rnd() < l.mix ? 1 : 0); while (n--) { a = Math.floor(rnd() * 3); b = Math.floor(rnd() * 2); if (block[a + ',' + b]) continue; var to = a + (rnd() < 0.5 ? -1 : 1), slide = rnd() < l.move && to >= 0 && to < 3; put('ball', LX[a], LY[b], slide ? { to: LX[to] } : {}); shut(a, b); if (slide) shut(to, b); } }
      for (var x = 0; x < 3; x++) for (var y = 0; y < 2; y++) if (!block[x + ',' + y]) free.push([x, y]);
      if (!free.length) return; free.sort(function (p, q) { return (Math.abs(p[0] - g.way[0]) + Math.abs(p[1] - g.way[1])) - (Math.abs(q[0] - g.way[0]) + Math.abs(q[1] - g.way[1])); });
      var near = free.filter(function (p) { return Math.abs(p[0] - g.way[0]) + Math.abs(p[1] - g.way[1]) <= 2; }), c = (near.length ? near : free)[Math.floor(rnd() * (near.length || free.length))]; g.way = c; g.waves.push({ z: g.at, way: c });
      if (rnd() < 0.74) put('ring', LX[c[0]], LY[c[1]]);
    }
    var game = {
      // cb: tick(секунди, відстань 0..1), ring(), hit(), won(), late()
      start: function (round, time, gap, cb) { things.forEach(drop); things = []; g = { l: L[round], round: round, x: 0, y: LY[0], tx: 0, ty: LY[0], held: false, wait: true, time: time, gap: gap, cb: cb, next: 0.2, way: [1, 0], waves: [], slow: 0, stun: 0, on: true, end: 0, at: -128 }; capeM.color.set(HOUSE[State.data.faculty] || 0x5a3a86); run.visible = rider.visible = snitch.visible = true; },
      stop: function () { g = null; run.visible = rider.visible = snitch.visible = false; things.forEach(drop); things = []; },
      slow: function (s) { if (g) g.slow = s; },
      // Рух пальця в одиницях сцени: мітла повторює його один до одного
      drag: function (dx, dy) { if (!g || !g.on) return; g.wait = false; g.tx = clamp(g.tx + dx, -4, 4); g.ty = clamp(g.ty + dy, 1.3, 5.3); },
      hold: function (on) { if (!g) return; g.held = on; if (on) { g.wait = false; g.tx = g.x; g.ty = g.y; } },
      steer: function (dx, dy) { if (g) this.go(near(g.tx, LX) + dx, near(g.ty, LY) + dy); },
      go: function (lane, row) { if (!g || !g.on) return; g.wait = false; g.tx = LX[clamp(lane, 0, 2)]; g.ty = LY[clamp(row, 0, 1)]; },
      state: function () { return g && { on: g.on, wait: g.wait, x: g.x, y: g.y, lane: near(g.tx, LX), row: near(g.ty, LY), gap: g.gap, time: g.time, things: things.filter(function (t) { return !t.done; }).map(function (t) { return [t.kind, t.x, t.y, t.z, t.to]; }), v: g.l.v }; }
    };
    var still, hid = false;
    function near(v, list) { var b = 0; list.forEach(function (q, k) { if (Math.abs(q - v) < Math.abs(list[b] - v)) b = k; }); return b; }
    function chase(dt, t) {
      shake = Math.max(0, shake - dt); if (shake > 0) { cam0.rotateZ(Math.sin(t * 55) * shake * 0.03); cam0.updateMatrixWorld(); }
      var slow = g.slow > 0 ? 0.55 : 1, v = g.l.v * slow * (g.stun > 0 ? 0.45 : 1), live = g.on && !g.wait && !K.paused(); if (K.paused()) return;
      g.slow = Math.max(0, g.slow - dt); g.stun = Math.max(0, g.stun - dt); scroll.value += v * dt;
      side.forEach(function (s) { s.position.z += v * dt; if (s.position.z > 16) s.position.z -= 210; });
      var ox = g.x, oy = g.y; if (!g.held) { g.tx += (LX[near(g.tx, LX)] - g.tx) * Math.min(1, dt * 3); g.ty += (LY[near(g.ty, LY)] - g.ty) * Math.min(1, dt * 3); }
      g.x += (g.tx - g.x) * (1 - Math.exp(-dt * 26)); g.y += (g.ty - g.y) * (1 - Math.exp(-dt * 26)); var bank = clamp((ox - g.x) / Math.max(dt, 0.004) * 0.045, -0.7, 0.7); g.bank = (g.bank || 0) + (bank - (g.bank || 0)) * Math.min(1, dt * 12);
      rider.position.set(g.x, g.y + Math.sin(t * 5) * 0.06, 0); rider.rotation.set(clamp((g.y - oy) / Math.max(dt, 0.004) * 0.03, -0.4, 0.4) + 0.05, g.bank * 0.35, g.bank + (g.stun > 0 ? Math.sin(t * 40) * 0.3 : 0));
      var p = capeG.attributes.position; for (var q = 0; q < p.count; q++) { var yy = -p.getY(q) / 1.9; p.setZ(q, Math.sin(yy * 6 - t * 13 + p.getX(q) * 2) * 0.17 * yy); } p.needsUpdate = true; capeG.computeVertexNormals();
      // Снич петляє попереду; що менша відстань, то він ближче
      var far = -7 - g.gap * 0.27, sx = Math.sin(t * 1.9) * 2.6 + Math.sin(t * 3.3) * 0.9, sy = 3.6 + Math.sin(t * 2.6) * 1.4; if (g.end > 0) { g.end += dt; var c = ease(g.end / 0.7); far = -7 * (1 - c) - 1.4 * c; sx = sx * (1 - c) + g.x * c; sy = sy * (1 - c) + (g.y + 0.7) * c; }
      snitch.position.set(sx, sy, far); snitch.rotation.set(0, 0, Math.sin(t * 3) * 0.3); snitch.scale.setScalar(1.7 + g.gap * 0.012); var fl = Math.sin(t * 38) * 0.62; wings[0].rotation.set(0, -0.25 + fl * 0.35, fl); wings[1].rotation.set(0, 0.25 - fl * 0.35, -fl); aura.material.opacity = 0.7; sl.position.set(sx, sy, far); sl.intensity = 30;
      K.spark(X0 + sx, sy, far, between(-0.5, 0.5), between(-0.5, 0.2), 9, 0.7); if (Math.random() < 0.5) K.spark(X0 + between(-9, 9), between(0.5, 9), -between(12, 40), 0, 0, v * 1.4, 0.8);
      if (live) {
        g.time -= dt; g.gap = Math.max(0, g.gap - g.l.pull * dt); g.next -= dt * slow * (g.stun > 0 ? 0.45 : 1); if (g.next <= 0 && !g.end) { wave(); g.next += g.l.step * between(0.92, 1.1); }
      }
      things = things.filter(function (o) {
        var z0 = o.z; o.z += v * dt; if (o.to !== undefined && o.z > -62) o.x += (o.to - o.x) * Math.min(1, dt * 3.4 * slow); o.o.position.set(o.x, o.kind === 'pole' ? 0 : o.y, o.z); if (o.kind === 'ball') o.o.rotation.set(t * 5, t * 3, 0); if (o.kind === 'ring') { o.o.rotation.z = t; o.o.children[1].material.opacity = 0.5 + 0.15 * Math.sin(t * 6); }
        if (live && !o.done && z0 < 0.4 && o.z >= -0.4) {
          var dx = Math.abs(g.x - o.x), dy = Math.abs(g.y - o.y), n, a;
          if (o.kind === 'ring') { if (dx < 1.9 && dy < 1.75) { o.done = true; g.gap = Math.max(0, g.gap - g.l.ring); for (n = 0; n < 22; n++) { a = n / 22 * 6.283; K.spark(X0 + o.x + Math.cos(a) * 1.1, o.y + Math.sin(a) * 1.1, 0, Math.cos(a) * 3, Math.sin(a) * 3, 3, 0.7); } drop(o); g.cb.ring(); return false; } }
          else if (g.stun <= 0 && (o.kind === 'pole' ? dx < 1.62 : o.kind === 'beam' ? dy < 1.52 : dx < 1.61 && dy < 1.52)) { o.done = true; g.gap = Math.min(110, g.gap + g.l.hit); g.stun = 0.55; shake = 0.5; for (n = 0; n < 24; n++) K.spark(X0 + g.x, g.y, 0, between(-5, 5), between(-4, 5), between(-2, 4), 0.7); g.cb.hit(); }
        }
        if (o.z > 14) { drop(o); return false; } return true;
      });
      if (!live || g.end) return;
      g.cb.tick(Math.max(0, g.time), g.gap / 100);
      if (g.gap <= 0) { g.end = 0.01; var me = g; g.time += 5; for (n = 0; n < 60; n++) { a = rnd() * 6.283; K.spark(X0 + sx, sy, far, Math.cos(a) * between(1, 7), Math.sin(a) * between(1, 7), 5, 1.2); } setTimeout(function () { if (g === me) { g.on = false; g.cb.won(); } }, 900); }
      else if (g.time <= 0) { g.on = false; g.cb.late(); }
    }
    return {
      scene: scene, chestAt: [0, 0.05, 14], page: [5.7, 0.32, 2, -0.8, -0.3, 1], game: game, sky: sky, direct: 'fly',
      viewAt: function (name, wide, t) {
        var tall = wide < 1;
        if (name === 'fly') { var gx = g ? g.x : 0, gy = g ? g.y : 2; return [[X0 + gx * 0.42, 5 + gy * 0.2, tall ? 14 : 10.8], [X0 + gx * 0.3, 3.2 + gy * 0.16, -14]]; }
        if (name === 'chest') return [[0, tall ? 3.9 : 3.6, tall ? 21.4 : 21], [0, tall ? 1.15 : 0.85, 14]];
        return [[0, 3.6, 24], [0, tall ? 10 : 8.6, -20]];
      },
      update: function (dt, t, view, cam, w, h) {
        cam0 = cam; vw = w; vh = h; var flying = view === 'fly' && !!g; if (still === undefined) still = scene.children.filter(function (c) { return c !== run && c !== sky && !c.isLight && !c.isPoints && !c.userData.keep; }); if (flying !== hid) { hid = flying; still.forEach(function (c) { c.visible = !flying; }); }
        if (flying) { chase(dt, t); return; }
        warm.forEach(function (l, k) { l.intensity = 400 + 40 * Math.sin(t * (5 + k) + k); });
        cloths.forEach(function (m, k) { m.rotation.y = Math.sin(t * 0.7 + k) * 0.3; var p = m.geometry.attributes.position; for (var q = 0; q < p.count; q++) p.setZ(q, Math.sin(p.getX(q) * 6 - t * 5 + k) * 0.18 * (p.getX(q) + 0.5)); p.needsUpdate = true; });
        clouds.forEach(function (c) { c.position.x += c.userData.v * dt; if (c.position.x > 75) c.position.x = -75; });
        for (var n = 0; n < 2; n++) if (Math.random() < dt * 8) K.spark(between(-14, 14) + cam.position.x, between(-4, 7) + cam.position.y, cam.position.z - between(8, 20), between(-0.4, 0.4), -0.2, 0, 1.6);
        shake = Math.max(0, shake - dt); if (shake > 0) { cam.rotateZ(Math.sin(t * 55) * shake * 0.05); cam.rotateX(Math.sin(t * 43) * shake * 0.03); cam.updateMatrixWorld(); }
      }
    };
  }

  /* ================= Заборонений ліс ================= */
  function forest() {
    var scene = new T.Scene(), kit = Kit(scene), i, j, a, AX = 0, AZ = 80; // галявина для записки й скрині стоїть осторонь від лабіринту
    scene.fog = new T.FogExp2(0x0c1424, 0.03); scene.background = new T.Color(0x060a14);
    var bark = K.rich(new T.MeshStandardMaterial({ roughness: 1 }), 'timber'), leaf = K.plain, mossM = new T.MeshStandardMaterial({ color: 0x2c3d34, roughness: 1 });
    var hemi = new T.HemisphereLight(0x6f8cd8, 0x141a12, 0.9), moon = new T.DirectionalLight(0x9fbaff, 1.5); moon.position.set(-12, 26, AZ - 14); moon.target.position.set(0, 0, AZ); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.06;
    (function (c) { c.left = -18; c.right = 18; c.top = 22; c.bottom = -22; c.near = 1; c.far = 70; })(moon.shadow.camera); scene.add(hemi, moon, moon.target);
    var ground = new T.Mesh(new T.PlaneGeometry(90, 90, 60, 60), K.rich(new T.MeshStandardMaterial({ roughness: 1 }), 'moss')); (function (p) { for (var q = 0; q < p.count; q++) { var x = p.getX(q), y = p.getY(q); p.setZ(q, (K.ridge(x * 0.12 + 3, 1, y * 0.12) - 0.5) * 1.6 * Math.min(1, Math.max(0, Math.abs(x) - 3) / 6)); } })(ground.geometry.attributes.position); ground.geometry.computeVertexNormals(); ground.rotation.x = -PI / 2; ground.position.set(0, 0, AZ); ground.receiveShadow = true; scene.add(ground);
    // Старі дерева обабіч стежки
    for (i = 0; i < 74; i++) {
      var s = i % 2 ? 1 : -1, z = AZ + 9 - Math.floor(i / 2) * 1.35 + between(-0.6, 0.6), x = s * (4.3 + Math.pow(rnd(), 1.4) * 13 + Math.max(0, z - AZ) * 0.12), r = between(0.28, 0.72), h = between(12, 18), tilt = between(-0.06, 0.06);
      kit.part(G.cyl, bark, x, h / 2, z, r, h, r, ['#4a3a32', '#3d3029', '#554339'][i % 3], tilt, 0, -s * between(0, 0.07)); for (j = 0; j < 5; j++) { a = j * 1.26 + i; kit.part(G.cone, bark, x + Math.cos(a) * r * 1.3, 0.35, z + Math.sin(a) * r * 1.3, r * 0.5, 1.5, r * 0.5, '#3d3029', Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05); }
      for (j = 0; j < 4; j++) { a = rnd() * 6.28; var bh = between(4, 10), bl = between(1.6, 3.4); kit.part(G.cone, bark, x + Math.cos(a) * bl * 0.45, bh, z + Math.sin(a) * bl * 0.45, 0.1, bl, 0.1, '#3a2c25', Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); }
      if (i % 3 === 0) for (j = 0; j < 5; j++) kit.part(G.cone, leaf, x * 1.25, 1.2 + j * 1.6, z - 1, 2.3 - j * 0.4, 2.4, 2.3 - j * 0.4, j > 2 ? '#7f97bd' : '#1c3a30');
    }
    var caps = []; for (i = 0; i < 34; i++) { x = (i % 2 ? 1 : -1) * between(2.2, 5); z = AZ + between(-16, 8); var ms = between(0.1, 0.26); kit.part(G.cyl, leaf, x, ms * 0.8, z, ms * 0.3, ms * 1.6, ms * 0.3, '#d8e6d2'); kit.part(G.ball, lit, x, ms * 1.7, z, ms, ms * 0.62, ms, ['#3fd6b0', '#54b8e8', '#8f7cf0'][i % 3]); if (i % 2) { var cg = K.sprite([0x3fd6b0, 0x54b8e8, 0x8f7cf0][i % 3], ms * 9, 0.4); cg.position.set(x, ms * 1.7, z); caps.push(cg); scene.add(cg); } }
    // Павутина між деревами
    var webM = new T.LineBasicMaterial({ color: 0xc8d6ff, transparent: true, opacity: 0.3 }); [[-4.4, 5, AZ - 3, 0.5], [4.6, 4.4, AZ + 1.5, -0.6]].forEach(function (w) { var p = []; for (var q = 0; q < 12; q++) { var c1 = q / 12 * 6.283, c2 = (q + 1) / 12 * 6.283; p.push(0, 0, 0, Math.cos(c1) * 1.8, Math.sin(c1) * 1.8, 0); for (var k = 1; k < 7; k++) p.push(Math.cos(c1) * k * 0.27, Math.sin(c1) * k * 0.27, 0, Math.cos(c2) * k * 0.27, Math.sin(c2) * k * 0.27, 0); } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); var m = new T.LineSegments(g, webM); m.position.set(w[0], w[1], w[2]); m.rotation.y = w[3]; scene.add(m); });
    kit.finish();
    var orb = K.sprite(0xdfe9ff, 9, 0.9); orb.position.set(-7, 17, AZ - 40); orb.material.fog = false; var orb2 = K.sprite(0x86a6ff, 38, 0.34); orb2.position.copy(orb.position); scene.add(orb, orb2);
    var mist = []; for (i = 0; i < 16; i++) { var m = K.sprite(0x8fb0d8, 1, between(0.05, 0.12), true); m.scale.set(between(9, 17), between(2, 4), 1); m.position.set(between(-10, 10), between(0.6, 2.4), AZ + between(-26, 4)); m.userData.v = between(0.2, 0.6) * (i % 2 ? 1 : -1); mist.push(m); scene.add(m); }
    var glade = new T.PointLight(0x63e0c0, 16, 16, 1.6); glade.position.set(3, 1.6, AZ + 1); scene.add(glade); var hearth = new T.PointLight(0xffb35c, 40, 18, 1.6); hearth.position.set(-1.5, 4, AZ + 6); scene.add(hearth);
    var eyes = []; for (i = 0; i < 5; i++) { var e = new T.Group(); [-0.13, 0.13].forEach(function (d) { var q = K.sprite(0xffd23c, 0.3, 0.9); q.position.x = d; e.add(q); }); e.position.set((i % 2 ? 1 : -1) * between(5.2, 8), between(1, 3.4), AZ - 3 - i * 3); e.userData.f = i * 2.1; eyes.push(e); scene.add(e); }

    /* ---- Лабіринт ---- */
    var SIZE = [[11, 6], [14, 8], [17, 10]], SMALL = [[8, 5], [10, 6], [12, 7]], DRAIN = [44, 42, 40], BUGS = [4, 6, 8], SHADES = [1, 2, 3], ORBS = [1, 2, 3], PACE = [0.95, 1.15, 1.35];
    var maze = new T.Group(); scene.add(maze); var floor = new T.Mesh(new T.PlaneGeometry(44, 44), K.rich(new T.MeshStandardMaterial({ roughness: 1 }), 'path')); floor.rotation.x = -PI / 2; floor.position.y = -0.01; maze.add(floor);
    var trees = null, trunks = null, stones = null, lamp = new T.PointLight(0xffd9a0, 0, 5, 1.1), wisp = new T.Group(); wisp.add(K.sprite(0xffc566, 1.5, 0.85), K.sprite(0xffffff, 0.5, 1)); scene.add(lamp, wisp);
    var gate = new T.Group(); [-1, 1].forEach(function (s) { var p = new T.Mesh(G.cyl, K.oldGold); p.scale.set(0.05, 0.9, 0.05); p.position.set(s * 0.36, 0.45, 0); gate.add(p); }); var ga = new T.Mesh(new T.TorusGeometry(0.36, 0.05, 10, 28, PI), K.gold); ga.position.y = 0.9; gate.add(ga); var gg = K.sprite(0x9fd8ff, 1.9, 0.75); gg.position.y = 0.6; gate.add(gg); scene.add(gate);
    var bugs = []; for (i = 0; i < 8; i++) { var bg = new T.Group(); for (j = 0; j < 5; j++) bg.add(K.sprite(0xc8ff5a, 0.34, 0.9)); bg.add(K.sprite(0x9adf3a, 1.1, 0.3)); bugs.push(bg); scene.add(bg); }
    // Тінь: рваний плащ, що ширяє над стежкою
    var shadeU = { uT: time }, cloakM = null, dems = [], orbs = [];
    for (i = 0; i < 3; i++) { var ob = new T.Group(), oc = new T.Mesh(G.ball, new T.MeshBasicMaterial({ color: 0xe8f6ff, toneMapped: false })); oc.scale.setScalar(0.09); ob.add(oc, K.sprite(0x9fd4ff, 1.5, 0.85)); orbs.push(ob); scene.add(ob); }
    for (i = 0; i < 3; i++) (function () { var dem = new T.Group(), cloak = new T.Mesh(new T.ConeGeometry(0.34, 1.25, 28, 14, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: shadeU, vertexShader: 'varying vec2 vU;uniform float uT;void main(){vU=uv;vec3 p=position;float k=1.-uv.y;p.x+=sin(uT*3.+p.y*5.+uv.x*12.)*.09*k;p.z+=cos(uT*2.6+p.y*4.+uv.x*9.)*.09*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 vU;uniform float uT;\n' + K.NOISE + 'void main(){float n=fbm3(vec2(vU.x*14.,vU.y*3.-uT*.5));float a=smoothstep(.0,.42,vU.y-(n-.35)*.75);vec3 c=mix(vec3(.10,.14,.24),vec3(.008,.008,.02),smoothstep(.1,.75,vU.y));gl_FragColor=vec4(c,a*.95);}' }));
    cloak.position.y = 0.75; dem.add(cloak); var hood = new T.Mesh(G.ball, new T.MeshBasicMaterial({ color: 0x04040a })); hood.scale.set(0.17, 0.2, 0.17); hood.position.y = 1.25; dem.add(hood); var chill = K.sprite(0x5f9cff, 2.6, 0.75); chill.position.y = 0.6; dem.add(chill); dem.visible = false; dem.userData.chill = chill; dems.push(dem); scene.add(dem); })();

    var g = null, tall = false, fitKey = '', eye = [[0, 10, 4], [0, 0, 0]], vw = 1, vh = 1, cam0 = null, o3 = new T.Object3D(), col = new T.Color(), ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), -0.3), hit = new T.Vector3(), hudTop = 150;
    // Логіка завжди в довгій (u) та короткій (v) осях, на вертикальному екрані лабіринт просто повертається.
    function toX(u, w) { return tall ? w - g.m / 2 : u - g.n / 2; } function toZ(u, w) { return tall ? u - g.n / 2 : w - g.m / 2; }
    function generate(n, m, seed) {
      var q = seed; function r() { q = (q * 16807) % 2147483647; return q / 2147483647; }
      var right = [], down = [], seen = [], st = [[0, 0]], c, k; for (k = 0; k < n * m; k++) { right.push(true); down.push(true); seen.push(false); } seen[0] = true;
      while (st.length) { c = st[st.length - 1]; var o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) { var a = c[0] + d[0], b = c[1] + d[1]; return a >= 0 && b >= 0 && a < n && b < m && !seen[b * n + a]; }); if (!o.length) { st.pop(); continue; } var d = o[Math.floor(r() * o.length)], a = c[0] + d[0], b = c[1] + d[1]; if (d[0]) right[c[1] * n + Math.min(c[0], a)] = false; else down[Math.min(c[1], b) * n + c[0]] = false; seen[b * n + a] = true; st.push([a, b]); }
      // кілька зайвих проходів, щоб тінь можна було обійти
      for (k = 0; k < Math.floor(n * m / 7); k++) { var x = Math.floor(r() * (n - 1)), y = Math.floor(r() * (m - 1)); if (r() < 0.5) right[y * n + x] = false; else down[y * n + x] = false; }
      return { right: right, down: down, r: r };
    }
    function open(a, b, d) { var n = g.n; if (d === 0) return a < n - 1 && !g.w.right[b * n + a]; if (d === 1) return a > 0 && !g.w.right[b * n + a - 1]; if (d === 2) return b < g.m - 1 && !g.w.down[b * n + a]; return b > 0 && !g.w.down[(b - 1) * n + a]; }
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    function flood(a, b) { var dist = [], q = [[a, b]], k; for (k = 0; k < g.n * g.m; k++) dist.push(-1); dist[b * g.n + a] = 0; while (q.length) { var c = q.shift(); for (k = 0; k < 4; k++) if (open(c[0], c[1], k)) { var x = c[0] + D[k][0], y = c[1] + D[k][1]; if (dist[y * g.n + x] < 0) { dist[y * g.n + x] = dist[c[1] * g.n + c[0]] + 1; q.push([x, y]); } } } return dist; }
    function path(a, b, c, d) { var f = flood(c, d), p = [[a, b]], guard = 0; while ((a !== c || b !== d) && guard++ < 200) for (var k = 0; k < 4; k++) if (open(a, b, k) && f[(b + D[k][1]) * g.n + a + D[k][0]] === f[b * g.n + a] - 1) { a += D[k][0]; b += D[k][1]; p.push([a, b]); break; } return p; }
    function walls() { // відрізки стін: [u0,v0,u1,v1]
      var w = [], x, y; for (y = 0; y < g.m; y++) for (x = 0; x < g.n; x++) { if (x < g.n - 1 && g.w.right[y * g.n + x]) w.push([x + 1, y, x + 1, y + 1]); if (y < g.m - 1 && g.w.down[y * g.n + x]) w.push([x, y + 1, x + 1, y + 1]); }
      for (x = 0; x < g.n; x++) w.push([x, 0, x + 1, 0], [x, g.m, x + 1, g.m]); for (y = 0; y < g.m; y++) w.push([0, y, 0, y + 1], [g.n, y, g.n, y + 1]); return w;
    }
    function plant() {
      [trees, trunks, stones].forEach(function (m) { if (m) { maze.remove(m); m.dispose(); } }); var w = g.segs, per = 5, OUT = 420, N = w.length * per + OUT, q = 77; function r() { q = (q * 16807) % 2147483647; return q / 2147483647; }
      trees = new T.InstancedMesh(new T.ConeGeometry(1, 1, 9), leaf, N * 3); trunks = new T.InstancedMesh(G.cyl, bark, N); stones = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), wall, w.length);
      function tree(id, x, z, h, rad, odd) {
        o3.rotation.set((r() - 0.5) * 0.12, r() * 6, (r() - 0.5) * 0.12); o3.position.set(x, h * 0.12, z); o3.scale.set(rad * 0.18, h * 0.28, rad * 0.18); o3.updateMatrix(); trunks.setMatrixAt(id, o3.matrix); trunks.setColorAt(id, col.set('#5a4336'));
        for (var j = 0; j < 3; j++) { var rr = rad * (1 - j * 0.26); o3.position.y = h * (0.36 + j * 0.24); o3.scale.set(rr, h * 0.44, rr); o3.updateMatrix(); trees.setMatrixAt(id * 3 + j, o3.matrix); trees.setColorAt(id * 3 + j, col.set(j === 2 && r() < 0.6 ? '#9fb6d6' : odd ? '#2f6b4a' : '#24523b')); }
      }
      // густий ліс довкола галявини
      for (var e2 = 0; e2 < OUT; e2++) { var hu = g.n / 2, hv = g.m / 2, eu, ev, tries = 0; do { eu = (r() - 0.5) * (g.n + 9); ev = (r() - 0.5) * (g.m + 9); tries++; } while (tries < 60 && Math.abs(eu) < hu + 0.45 && Math.abs(ev) < hv + 0.45); tree(w.length * per + e2, toX(eu + hu, ev + hv), toZ(eu + hu, ev + hv), 0.7 + r() * 0.7, 0.26 + r() * 0.12, e2 % 2); }
      w.forEach(function (s, k) { for (var i = 0; i < per; i++) {
        var t = (i + 0.5) / per, u = s[0] + (s[2] - s[0]) * t + (r() - 0.5) * 0.08, vv = s[1] + (s[3] - s[1]) * t + (r() - 0.5) * 0.08; tree(k * per + i, toX(u, vv), toZ(u, vv), 0.55 + r() * 0.42, 0.17, i % 2);
      } o3.position.set(toX(s[0], s[1]), 0.05, toZ(s[0], s[1])); o3.rotation.set(r() * 3, r() * 3, 0); o3.scale.set(0.11, 0.09, 0.11); o3.updateMatrix(); stones.setMatrixAt(k, o3.matrix); stones.setColorAt(k, col.set('#8c93a4')); });
      [trees, trunks, stones].forEach(function (m) { m.frustumCulled = false; maze.add(m); });
      gate.position.set(toX(g.exit[0] + 0.5, g.exit[1] + 0.5), 0, toZ(g.exit[0] + 0.5, g.exit[1] + 0.5));
    }
    function reset(full) { g.u = g.safe[0] + 0.5; g.v = g.safe[1] + 0.5; g.want = null; g.light = full ? 1 : Math.max(0.75, g.light); g.still = 0.7; }
    function moveTo(du, dv) { // коло з радіусом 0.2 проти відрізків стін
      var len = Math.hypot(du, dv), n = Math.max(1, Math.ceil(len / 0.08)); for (var k = 0; k < n; k++) { g.u += du / n; g.v += dv / n; for (var it = 0; it < 2; it++) g.segs.forEach(function (s) { var cu = clamp(g.u, s[0], s[2]), cv = clamp(g.v, s[1], s[3]), a = g.u - cu, b = g.v - cv, d = Math.hypot(a, b); if (d < 0.2) { if (d < 1e-4) return; g.u = cu + a / d * 0.2; g.v = cv + b / d * 0.2; } }); }
    }
    // Куди йти далі: найближчий світлячок, а коли їх немає, то ворота
    function goal() { var f = flood(Math.floor(g.u), Math.floor(g.v)), best = null, bd = 1e9; g.bugs.forEach(function (b) { var d = f[b.c[1] * g.n + b.c[0]]; if (b.on && d < bd) { bd = d; best = b.c; } }); return best || g.exit; }
    // Тіні починають якнайдалі від вогника
    function farCell(i) { var f = flood(Math.floor(g.u || 0), Math.floor(g.v || 0)), l = f.map(function (d, k) { return [d, k]; }).filter(function (q) { return q[1] !== g.exit[1] * g.n + g.exit[0]; }).sort(function (a, b) { return b[0] - a[0]; }), k = l[Math.min(l.length - 1, Math.floor(l.length * (0.04 + i * 0.13)))][1]; return [k % g.n, Math.floor(k / g.n)]; }
    function scatter() { g.dems.forEach(function (q, i) { q.c = farCell(i); q.u = q.c[0]; q.v = q.c[1]; q.d = null; q.from = -1; q.gone = 0; }); g.power = 0; }
    // Поведінка: одна тінь женеться, друга перетинає шлях, третя стереже світлячків. Час від часу всі просто блукають.
    function choose(q, t) {
      var o = [0, 1, 2, 3].filter(function (k) { return open(q.c[0], q.c[1], k); }), pu = Math.floor(g.u), pv = Math.floor(g.v), hunt = (t + q.kind * 4) % 13 < 8, aim = null;
      if (g.power > 0) { var fl = flood(pu, pv); return o.sort(function (a, b) { return fl[(q.c[1] + D[b][1]) * g.n + q.c[0] + D[b][0]] - fl[(q.c[1] + D[a][1]) * g.n + q.c[0] + D[a][0]]; })[0]; }
      if (hunt) { aim = [pu, pv]; if (q.kind === 1) for (var s = 0; s < 3; s++) if (open(aim[0], aim[1], g.dir)) aim = [aim[0] + D[g.dir][0], aim[1] + D[g.dir][1]]; if (q.kind === 2) { var b = goal(); if (Math.abs(q.c[0] - pu) + Math.abs(q.c[1] - pv) > 5) aim = b; } if (aim[0] === q.c[0] && aim[1] === q.c[1]) aim = [pu, pv]; }
      if (aim) { var f = flood(aim[0], aim[1]), here = f[q.c[1] * g.n + q.c[0]], w = o.filter(function (k) { return f[(q.c[1] + D[k][1]) * g.n + q.c[0] + D[k][0]] < here; }); if (w.length) return w[0]; }
      var fw = o.filter(function (k) { return k !== q.from; }); fw = fw.length ? fw : o; return fw[Math.floor(rnd() * fw.length)];
    }
    var game = {
      // cb: light(0..1), bug(лишилось), orb(), banish(), lost('dark'|'shade'), won(), shut()
      start: function (level, seed, at, cb, small) {
        var dim = (small ? SMALL : SIZE)[level]; g = { level: level, n: dim[0], m: dim[1], need: 0, power: 0, dir: 0, cb: cb, light: 1, on: true, trail: 0 }; g.w = generate(g.n, g.m, seed); g.exit = [g.n - 1, g.m - 1]; g.safe = [0, 0]; g.segs = walls();
        // Світлячки й срібні вогні розкидані далеко одне від одного. Ворота відчиняться, коли зібрано всіх світлячків.
        var spotsAt = [[0, 0], g.exit], self = g; function pickCell(min) { for (var tr = 0; tr < 300; tr++) { var x = Math.floor(self.w.r() * self.n), y = Math.floor(self.w.r() * self.m), want = min * (1 - tr / 300); if (spotsAt.every(function (q) { return Math.abs(q[0] - x) + Math.abs(q[1] - y) >= want; }) && !spotsAt.some(function (q) { return q[0] === x && q[1] === y; })) { spotsAt.push([x, y]); return [x, y]; } } return [1, 1]; }
        g.bugs = []; for (var k = 0; k < BUGS[level] - (small ? 1 : 0); k++) g.bugs.push({ c: pickCell(4), on: true }); g.orbs = []; for (k = 0; k < ORBS[level]; k++) g.orbs.push({ c: pickCell(3), on: true });
        g.dems = []; for (k = 0; k < SHADES[level]; k++) g.dems.push({ kind: k, c: [0, 0], from: -1, t: 0, d: null, gone: 0, u: 0, v: 0 }); scatter();
        reset(true); if (at) { g.safe = at.safe; g.bugs.forEach(function (b, k) { b.on = !at.eaten[k]; }); g.orbs.forEach(function (b, k) { b.on = !(at.orbs && at.orbs[k]); }); reset(true); g.light = Math.max(0.12, at.light); }
        fitKey = ''; plant();
      },
      save: function () { return g && { safe: g.safe, light: g.light, eaten: g.bugs.map(function (b) { return b.on ? 0 : 1; }), orbs: g.orbs.map(function (b) { return b.on ? 0 : 1; }) }; },
      stop: function () { g = null; dems.forEach(function (d) { d.visible = false; }); orbs.forEach(function (o) { o.visible = false; }); gate.visible = false; wisp.visible = false; lamp.intensity = 0; bugs.forEach(function (b) { b.visible = false; }); },
      hud: function (px) { hudTop = px; fitKey = ''; },
      aim: function (px, py) { if (!g || !g.on || !cam0) return; ray.setFromCamera({ x: px / vw * 2 - 1, y: 1 - py / vh * 2 }, cam0); if (!ray.ray.intersectPlane(plane, hit)) return; g.want = tall ? [hit.z + g.n / 2, hit.x + g.m / 2] : [hit.x + g.n / 2, hit.z + g.m / 2]; },
      release: function () { if (g) g.want = null; }, again: function (hold) { if (g) { reset(true); scatter(); g.on = !hold; } },
      show: function (sec) { if (g) { g.trail = sec; var a = goal(); g.way = path(Math.floor(g.u), Math.floor(g.v), a[0], a[1]); } },
      state: function () { if (!g || !cam0) return null; function px(u, w) { var p = new T.Vector3(toX(u, w), 0.3, toZ(u, w)).project(cam0); return [(p.x + 1) / 2 * vw, (1 - p.y) / 2 * vh]; } var p = path(Math.floor(g.u), Math.floor(g.v), g.exit[0], g.exit[1]); return { at: px(g.u, g.v), next: px((p[1] || p[0])[0] + 0.5, (p[1] || p[0])[1] + 0.5), left: p.length - 1, light: g.light, corners: [px(0, 0), px(g.n, 0), px(0, g.m), px(g.n, g.m)], raw: g, cell: [Math.floor(g.u), Math.floor(g.v)], goal: goal(), px: px, open: open, D: D, flood: flood }; }
    };
    function fit(w, h) { // уся галявина вміщається під панеллю завдання
      var c = new T.PerspectiveCamera(w < h ? 56 : 44, w / h, 0.1, 200), X = (tall ? g.m : g.n) / 2 + 0.25, Z = (tall ? g.n : g.m) / 2 + 0.25, tilt = tall ? 1.2 : 1.04, top = 1 - 2 * hudTop / h, low = -0.96, p = new T.Vector3(), az = 0, d;
      function look(a) { c.position.set(0, Math.sin(tilt) * d, a + Math.cos(tilt) * d); c.lookAt(0, 0, a); c.updateMatrixWorld(); var e = [9, -9, 0]; [[-X, 0.5, -Z], [X, 0.5, -Z], [-X, 0, Z], [X, 0, Z]].forEach(function (q) { p.set(q[0], q[1], q[2]).project(c); e[0] = Math.min(e[0], p.y); e[1] = Math.max(e[1], p.y); e[2] = Math.max(e[2], Math.abs(p.x)); }); return e; }
      // Камера має бути далі за край галявини, інакше ближні кути опиняться за нею
      for (d = Z + 2; d < 90; d += 0.2) {
        var lo = -Z - d, hi = Z + d, e = null; for (var it = 0; it < 22; it++) { az = (lo + hi) / 2; e = look(az); if ((e[0] + e[1]) / 2 < (top + low) / 2) lo = az; else hi = az; }
        if (e[2] < 0.97 && e[1] - e[0] < top - low && e[1] <= top + 0.01 && e[0] >= low - 0.01) break;
      }
      eye = [[0, Math.sin(tilt) * d, az + Math.cos(tilt) * d], [0, 0, az]];
    }
    game.stop();
    return {
      scene: scene, chestAt: [0, 0.02, AZ + 2], page: [-3.7, 0.5, AZ - 2.9, -0.8, 0.5, 0.75], game: game, steady: 'maze',
      viewAt: function (name, wide, t, w, h) {
        if (name === 'maze' && g) { var k = [Math.round(w), Math.round(h), g.level, hudTop].join(); if (k !== fitKey) { var was = tall; tall = w < h; if (was !== tall || !trees) plant(); fitKey = k; fit(w, h); } return eye; }
        if (name === 'chest') return [[0, wide < 1 ? 3.9 : 3.6, AZ + 9.4], [0, wide < 1 ? 1.15 : 0.8, AZ + 2]];
        return [[Math.sin(t * 0.13) * 0.4, 2.7, AZ + 11], [0, 4.2, AZ - 12]];
      },
      update: function (dt, t, view, cam, w, h) {
        cam0 = cam; vw = w; vh = h; var inMaze = view === 'maze'; hemi.intensity = inMaze ? 0.3 : 0.9; moon.intensity = inMaze ? 0.12 : 1.5; maze.visible = inMaze; scene.fog.density = inMaze ? 0.004 : 0.03; hearth.intensity = inMaze ? 0 : 38 + 4 * Math.sin(t * 5); glade.intensity = inMaze ? 0 : 15 + 4 * Math.sin(t * 1.3);
        mist.forEach(function (m) { m.position.x += m.userData.v * dt; if (Math.abs(m.position.x) > 13) m.position.x *= -0.98; }); caps.forEach(function (c, k) { c.material.opacity = 0.3 + 0.16 * Math.sin(t * 1.4 + k); }); eyes.forEach(function (e) { e.visible = !inMaze && Math.sin(t * 0.5 + e.userData.f) > -0.2 && (t + e.userData.f) % 3.7 > 0.18; });
        if (!inMaze && Math.random() < dt * 7) K.spark(between(-4, 4), between(0.4, 3), AZ + between(-4, 5), between(-0.3, 0.3), between(0.2, 0.7), 0, 2.4);
        if (!g || !inMaze) { wisp.visible = gate.visible = false; dems.concat(orbs).forEach(function (d) { d.visible = false; }); lamp.intensity = 0; bugs.forEach(function (b) { b.visible = false; }); return; }
        var live = g.on && !K.paused(); g.still = Math.max(0, g.still - dt);
        if (live) {
          g.light = Math.max(0, g.light - dt / DRAIN[g.level]);
          if (g.want && !g.still) { var du = g.want[0] - g.u, dv = g.want[1] - g.v, d = Math.hypot(du, dv), sp = Math.min(d, Math.min(4.2, d * 7) * dt); if (d > 0.02) moveTo(du / d * sp, dv / d * sp); if (d > 0.3) g.dir = Math.abs(du) > Math.abs(dv) ? (du > 0 ? 0 : 1) : (dv > 0 ? 2 : 3); }
          g.bugs.forEach(function (b) { if (b.on && Math.hypot(b.c[0] + 0.5 - g.u, b.c[1] + 0.5 - g.v) < 0.42) { b.on = false; g.safe = b.c; g.light = Math.min(1, g.light + 0.55); for (var n = 0; n < 18; n++) K.spark(wisp.position.x, 0.5, wisp.position.z, between(-1.4, 1.4), between(0.4, 2.4), between(-1.4, 1.4), 0.9); g.cb.bug(g.bugs.filter(function (x) { return x.on; }).length); } });
          g.power = Math.max(0, g.power - dt);
          g.orbs.forEach(function (b) { if (b.on && Math.hypot(b.c[0] + 0.5 - g.u, b.c[1] + 0.5 - g.v) < 0.42) { b.on = false; g.power = 8; g.dems.forEach(function (q) { q.d = null; q.c = [clamp(Math.round(q.u), 0, g.n - 1), clamp(Math.round(q.v), 0, g.m - 1)]; q.u = q.c[0]; q.v = q.c[1]; }); for (var n = 0; n < 50; n++) { var a = rnd() * 6.283; K.spark(wisp.position.x, 0.5, wisp.position.z, Math.cos(a) * between(1, 5), between(0.2, 1.6), Math.sin(a) * between(1, 5), 1); } g.cb.orb(); } });
          g.dems.forEach(function (q) {
            if (!g || !g.on) return; if (q.gone > 0) { q.gone -= dt; if (q.gone <= 0) { q.c = farCell(q.kind); q.u = q.c[0]; q.v = q.c[1]; q.d = null; } return; }
            if (!q.d) { q.d = { k: choose(q, t) }; q.t = 0; } q.t += dt * PACE[g.level] * (g.power > 0 ? 0.6 : 1); var kk = Math.min(1, q.t); q.u = q.c[0] + D[q.d.k][0] * kk; q.v = q.c[1] + D[q.d.k][1] * kk; if (q.t >= 1) { q.c = [q.c[0] + D[q.d.k][0], q.c[1] + D[q.d.k][1]]; q.from = q.d.k ^ 1; q.d = null; }
            if (!g.still && Math.hypot(q.u + 0.5 - g.u, q.v + 0.5 - g.v) < 0.46) { if (g.power > 0) { q.gone = 6; for (var n = 0; n < 40; n++) K.spark(toX(q.u + 0.5, q.v + 0.5), between(0.2, 1.2), toZ(q.u + 0.5, q.v + 0.5), between(-3, 3), between(0, 3), between(-3, 3), 1); g.cb.banish(); } else { g.on = false; g.cb.lost('shade'); } }
          });
          if (g && g.on && g.light <= 0) { g.on = false; g.cb.lost('dark'); }
          if (g && g.on && Math.hypot(g.exit[0] + 0.5 - g.u, g.exit[1] + 0.5 - g.v) < 0.36 && g.bugs.some(function (b) { return b.on; })) { if (!g.told) { g.told = true; g.cb.shut(); } }
          else if (g && g.on && Math.hypot(g.exit[0] + 0.5 - g.u, g.exit[1] + 0.5 - g.v) < 0.36) { g.on = false; for (var n = 0; n < 60; n++) K.spark(gate.position.x, 0.6, gate.position.z, between(-2, 2), between(0.5, 4), between(-2, 2), between(0.6, 1.5)); g.cb.won(); }
          if (g) g.cb.light(g.light);
        }
        if (!g) return;
        wisp.visible = gate.visible = true; wisp.position.set(toX(g.u, g.v), 0.42 + Math.sin(t * 3) * 0.04, toZ(g.u, g.v)); var L = 0.25 + 0.75 * g.light, fl = 1 + 0.05 * Math.sin(t * 11) * Math.sin(t * 5.3);
        lamp.position.set(wisp.position.x, 0.95, wisp.position.z); lamp.distance = 1.5 + 3.7 * L; lamp.intensity = (1.2 + 3 * L) * fl; wisp.scale.setScalar(0.5 + 0.55 * L);
        if (live && Math.random() < dt * 26) K.spark(wisp.position.x, 0.4, wisp.position.z, between(-0.25, 0.25), between(0.1, 0.6), between(-0.25, 0.25), 0.8);
        var openG = !g.bugs.some(function (b) { return b.on; }); gg.material.color.setHex(openG ? 0xffd070 : 0x5a6a90); gg.scale.setScalar(openG ? 3 + 0.4 * Math.sin(t * 4) : 1.3); gg.material.opacity = openG ? 0.95 : 0.45; wisp.children[0].material.color.setHex(g.power > 0 ? 0x9fd8ff : 0xffc566); lamp.color.setHex(g.power > 0 ? 0xc0e6ff : 0xffd9a0); orbs.forEach(function (o, k) { var q = g.orbs[k]; o.visible = !!q && q.on; if (o.visible) { o.position.set(toX(q.c[0] + 0.5, q.c[1] + 0.5), 0.4 + Math.sin(t * 2 + k) * 0.06, toZ(q.c[0] + 0.5, q.c[1] + 0.5)); o.children[1].scale.setScalar(1.3 + 0.35 * Math.sin(t * 3 + k)); } }); gate.rotation.y = tall ? PI / 2 * 0 : 0;
        bugs.forEach(function (b, k) { var q = g.bugs[k]; b.visible = !!q && q.on; if (!b.visible) return; b.position.set(toX(q.c[0] + 0.5, q.c[1] + 0.5), 0.35, toZ(q.c[0] + 0.5, q.c[1] + 0.5)); b.children.forEach(function (s, n) { if (n > 4) { s.material.opacity = 0.24 + 0.1 * Math.sin(t * 3 + k); return; } s.position.set(Math.sin(t * (1.1 + n * 0.3) + n * 2) * 0.2, Math.sin(t * 1.7 + n) * 0.14, Math.cos(t * (0.9 + n * 0.25) + n) * 0.2); s.material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(t * 2.6 + n * 1.9 + k)); }); });
        dems.forEach(function (d, k) { var q = g.dems[k]; d.visible = !!q && q.gone <= 0; if (!d.visible) return; d.position.set(toX(q.u + 0.5, q.v + 0.5), Math.sin(t * 1.4 + k) * 0.06, toZ(q.u + 0.5, q.v + 0.5)); d.rotation.y = Math.sin(t + k) * 0.4; d.scale.setScalar(g.power > 0 ? 0.75 : 1); d.userData.chill.material.color.setHex(g.power > 0 ? (g.power < 2.2 && Math.sin(t * 18) > 0 ? 0xff5a4a : 0xe8f4ff) : [0x5f9cff, 0xb06cff, 0x4fe0d0][k]); });
        if (g.trail > 0) { g.trail -= dt; for (n = 0; n < 3; n++) { var c = g.way[Math.floor(rnd() * g.way.length)]; K.spark(toX(c[0] + 0.5, c[1] + 0.5) + between(-0.12, 0.12), 0.25, toZ(c[0] + 0.5, c[1] + 0.5) + between(-0.12, 0.12), 0, 0.35, 0, 1.1); } }
      }
    };
  }

  /* ================= Підземелля ================= */
  var ironM = K.rich(new T.MeshStandardMaterial({ roughness: 0.55, metalness: 0.5, side: T.DoubleSide }), 'iron'), potG = (function () { var p = [], i; for (i = 0; i <= 22; i++) { var a = i / 22; p.push(new T.Vector2(Math.sin(0.2 + a * 2.35) * 1 + (a > 0.93 ? 0.16 : 0), a * 1.5)); } return new T.LatheGeometry(p, 48); })();
  function brewMat(live) { var m = K.rich(new T.MeshBasicMaterial({ toneMapped: false, fog: false }), 'brew', live); return m; }
  function dungeon() {
    var scene = new T.Scene(), kit = Kit(scene), i, j, a, s, z;
    scene.background = new T.Color(0x060a0c); scene.fog = new T.FogExp2(0x0b1816, 0.034);
    scene.add(new T.HemisphereLight(0x8898b0, 0x2a2018, 0.6));
    var key = new T.SpotLight(0xffd2a0, 230, 32, 0.75, 0.8, 1.6); key.position.set(-4, 9, 9); key.target.position.set(0, 0.6, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 2; key.shadow.camera.far = 32; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; scene.add(key, key.target);
    var glowL = new T.PointLight(0x5dffa6, 20, 11, 1.7); glowL.position.set(0, 3, -1.4); var sideL = [[-6.4, 3.4, -4, 0xffa050], [6.4, 3.4, -4, 0x9a6bff], [0, 4, -11, 0x5dffb0]].map(function (p) { var l = new T.PointLight(p[3], 20, 12, 1.6); l.position.set(p[0], p[1], p[2]); scene.add(l); return l; }); scene.add(glowL);
    var floor = new T.Mesh(new T.PlaneGeometry(24, 40), pave); floor.rotation.x = -PI / 2; floor.position.z = -5; floor.receiveShadow = true; scene.add(floor);
    [-1, 1].forEach(function (s) { kit.part(G.box, wall, s * 8.4, 3.5, -5, 1, 7, 34, '#66706c'); for (i = 0; i < 6; i++) { z = 6 - i * 4; kit.part(G.cyl, wall, s * 5.6, 2.3, z, 0.5, 4.6, 0.5, '#7f8a84'); kit.part(G.cyl, wall, s * 5.6, 0.25, z, 0.75, 0.5, 0.75, '#6d7772'); kit.part(G.cyl, wall, s * 5.6, 4.6, z, 0.75, 0.4, 0.75, '#8d9891'); } });
    kit.part(G.box, wall, 0, 4, -16, 18, 8, 1, '#5c6662'); kit.part(G.box, wall, 0, 8.2, -5, 18, 0.6, 34, '#4c5552');
    for (i = 0; i < 6; i++) { z = 6 - i * 4; [[0, 5.6, 2.9], [-7, 1.5, 1.6], [7, 1.5, 1.6]].forEach(function (r) { var m = new T.Mesh(G.arch, wall); m.scale.set(r[1], r[2], 10); m.position.set(r[0], 4.7, z); scene.add(m); }); }
    // Полиці з банками
    var JAR = ['#4fe39a', '#a16bff', '#ffb24a', '#58c7ff', '#ff6d7f', '#d6e36a'];
    [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) { kit.part(G.box, wood, s * 7.55, 0.9 + i * 1.05, -4, 0.8, 0.1, 15, '#4a2d18'); for (j = 0; j < 26; j++) { var jz = 3 - j * 0.56 + between(-0.08, 0.08), h = between(0.32, 0.66), r = between(0.12, 0.2); if (rnd() < 0.14) continue; kit.part(G.cyl, rnd() < 0.4 ? lit : K.plain, s * 7.5, 0.95 + i * 1.05 + h / 2, jz, r, h, r, JAR[Math.floor(rnd() * 6)]); kit.part(G.cyl, wood, s * 7.5, 0.99 + i * 1.05 + h, jz, r * 0.7, 0.09, r * 0.7, '#8a5c34'); } } });
    for (i = 0; i < 3; i++) { kit.part(G.box, wood, 0, 2.2 + i * 1.3, -15.2, 11, 0.12, 0.8, '#4a2d18'); for (j = 0; j < 24; j++) { h = between(0.4, 0.85); kit.part(j % 3 ? G.cyl : G.ball, j % 4 ? K.plain : lit, -5.2 + j * 0.45, 2.27 + i * 1.3 + h / 2, -15.2, 0.16, h * (j % 3 ? 1 : 0.5), 0.16, JAR[(j + i) % 6]); } }
    // Столи з котлами
    [[-3.6, -3.4], [3.6, -3.4], [-3.6, -7.6], [3.6, -7.6]].forEach(function (t, n) { kit.part(G.box, wood, t[0], 0.95, t[1], 2.7, 0.14, 1.5, '#5f3a1e'); [-1.1, 1.1].forEach(function (x) { kit.part(G.box, wood, t[0] + x, 0.45, t[1], 0.16, 0.9, 1.2, '#432813'); }); kit.part(G.box, bookMat, t[0] + 0.85, 1.1, t[1] + 0.2, 0.55, 0.75, 0.15, INK[n], PI / 2, 0, 0.4); for (j = 0; j < 4; j++) kit.part(G.cyl, K.plain, t[0] - 1.05 + j * 0.2, 1.16, t[1] + 0.45, 0.06, between(0.2, 0.34), 0.06, JAR[(j + n) % 6]); });
    var pots = [[0, 0.45, -1.6, 1.35], [-3.6, 1.02, -3.4, 0.46], [3.6, 1.02, -3.4, 0.46], [-3.6, 1.02, -7.6, 0.46], [3.6, 1.02, -7.6, 0.46]].map(function (p) { var m = new T.Mesh(potG, ironM); m.position.set(p[0], p[1], p[2]); m.scale.setScalar(p[3]); m.castShadow = m.receiveShadow = true; scene.add(m); var b = new T.Mesh(new T.CircleGeometry(0.86, 40), brewMat()); b.rotation.x = -PI / 2; b.position.set(p[0], p[1] + 1.34 * p[3], p[2]); b.scale.setScalar(p[3]); scene.add(b); return p; });
    for (i = 0; i < 3; i++) { a = i / 3 * PI * 2 + 0.5; kit.part(G.cyl, K.oldGold, Math.cos(a) * 0.95, 0.4, -1.6 + Math.sin(a) * 0.95, 0.1, 0.8, 0.1); } for (i = 0; i < 9; i++) kit.part(G.cyl, wood, Math.cos(i * 0.7) * 0.5, 0.12, -1.6 + Math.sin(i * 0.7) * 0.5, 0.09, 1, 0.09, '#3a2010', PI / 2, 0, i * 0.7);
    kit.finish();
    var ember = K.sprite(0xff7a2a, 3.4, 0.6); ember.position.set(0, 0.25, -1.4); var aura = K.sprite(0x4dff9a, 6, 0.4); aura.position.set(0, 2.7, -1.8); scene.add(ember, aura);
    var steam = []; for (i = 0; i < 26; i++) { var st = K.sprite(i % 5 ? 0x8affc0 : 0xffffff, 1, 0, i % 2 === 0); st.userData = { p: pots[i < 14 ? 0 : 1 + i % 4], o: rnd(), k: rnd() * 6 }; steam.push(st); scene.add(st); }
    var spots = [], set = K.candles(26); for (i = 0; i < 12; i++) spots.push([(i % 2 ? 1 : -1) * 4.95, 3.1, 6 - Math.floor(i / 2) * 4, 0.36, 0]); for (i = 0; i < 14; i++) spots.push([between(-4, 4), between(4.6, 6.2), between(-12, 5), between(0.3, 0.5), rnd() * 6 + 0.1]); scene.add(set.wax, set.flames);
    return {
      scene: scene, chestAt: [0, 0, 3.4], page: [-4.25, 1.28, -2.9, -0.95, 0.3, 0.65],
      views: { note: [[0, 3.2, 10.4], [0, 2.7, -6], [0, 3.6, 12.6], [0, 2.9, -6]], task: [[0, 3.6, 8], [0, 0.95, -2], [0, 4, 9.6], [0, 0.4, -2]], board: [[0, 3.8, 9.4], [0, 2.4, -4], [0, 4.2, 11], [0, 2.4, -4]], chest: [[0, 3.5, 10.2], [0, 0.75, 3.2], [0, 3.8, 10.6], [0, 1.1, 3.2]] },
      // Котел спалахує, коли туди летить інгредієнт
      puff: function (n) { for (var q = 0; q < n; q++) K.spark(between(-0.9, 0.9), 2.4, -1.6 + between(-0.7, 0.7), between(-0.8, 0.8), between(1.4, 4), between(-0.3, 0.9), between(0.7, 1.6)); this.flash = 1; }, flash: 0,
      update: function (dt, t, view) {
        this.flash = Math.max(0, this.flash - dt * 1.4);
        spots.forEach(function (c, j) { set.set(j, c[0], c[1] + (c[4] ? Math.sin(t * 0.7 + c[4]) * 0.12 : 0), c[2], c[3]); }); set.done();
        glowL.intensity = 18 + 4 * Math.sin(t * 2.1) + this.flash * 60; aura.material.opacity = 0.34 + 0.07 * Math.sin(t * 1.7) + this.flash * 0.4; ember.material.opacity = 0.5 + 0.14 * Math.sin(t * 9) * Math.sin(t * 4); sideL.forEach(function (l, j) { l.intensity = 19 + 3 * Math.sin(t * 1.3 + j * 2); });
        steam.forEach(function (s) { var d = s.userData, l = (t * 0.16 + d.o) % 1, k = d.p[3]; s.position.set(d.p[0] + Math.sin(l * 5 + d.k) * 0.5 * k, d.p[1] + 1.4 * k + l * 3 * Math.sqrt(k), d.p[2] + Math.cos(l * 4 + d.k) * 0.3 * k); s.scale.setScalar((0.6 + l * 2.2) * Math.sqrt(k)); s.material.opacity = Math.sin(l * PI) * 0.2; });
        if (Math.random() < dt * 8) K.spark(between(-0.8, 0.8), 2.35, -1.6 + between(-0.6, 0.6), between(-0.1, 0.1), between(0.5, 1.2), 0, 1.4);
      }
    };
  }

  /* ================= Кімната на вимогу ================= */
  function wish() {
    var scene = new T.Scene(), kit = Kit(scene), i, j, a, s, P = K.turner, CY = 7.2, CZ2 = -13;
    scene.background = new T.Color(0x07060f); scene.fog = new T.FogExp2(0x14102a, 0.018);
    scene.add(new T.HemisphereLight(0x9a8ce0, 0x3a2412, 0.7));
    var key = new T.SpotLight(0xffdca6, 330, 40, 0.65, 0.75, 1.6); key.position.set(-5, 13, 11); key.target.position.set(0, 1.5, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 3; key.shadow.camera.far = 40; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; scene.add(key, key.target);
    var back = new T.PointLight(0xffb45a, 210, 34, 1.4), heartL = new T.PointLight(0xffb850, 26, 14, 1.6); back.position.set(0, CY, CZ2 + 4); heartL.position.set(0, 3.6, 1.8); scene.add(back, heartL);
    var floor = new T.Mesh(new T.PlaneGeometry(50, 50), pave); floor.rotation.x = -PI / 2; floor.position.z = -6; floor.receiveShadow = true; scene.add(floor);
    // Колони й склепіння
    [-1, 1].forEach(function (s) { for (i = 0; i < 6; i++) { var z = 8 - i * 4.6; kit.part(G.cyl, wall, s * 11.5, 6, z, 0.8, 12, 0.8, '#7f7790'); kit.part(G.cyl, wall, s * 11.5, 0.4, z, 1.2, 0.8, 1.2, '#6b647a'); kit.part(G.cyl, K.oldGold, s * 11.5, 11.7, z, 1.1, 0.5, 1.1); } kit.part(G.box, wall, s * 15, 7, -6, 1, 14, 46, '#4a4458'); });
    for (i = 0; i < 6; i++) { var rib = new T.Mesh(G.arch, wall); rib.scale.set(11.5, 6.5, 14); rib.position.set(0, 12, 8 - i * 4.6); scene.add(rib); }
    kit.part(G.box, wall, 0, 9, CZ2 - 1.6, 32, 18, 1, '#3f3a50');
    // Велетенський годинник
    var glassM = new T.MeshBasicMaterial({ color: 0x8f6a34, fog: false }), face = new T.Mesh(new T.CircleGeometry(6, 96), glassM); face.position.set(0, CY, CZ2); scene.add(face);
    [[6.1, 0.3], [5.35, 0.07], [3.7, 0.06], [1, 0.1]].forEach(function (r) { var m = new T.Mesh(new T.TorusGeometry(r[0], r[1], 14, 120), r[1] > 0.2 ? K.gold : K.oldGold); m.position.set(0, CY, CZ2 + 0.08); scene.add(m); });
    for (i = 0; i < 60; i++) { a = i / 60 * PI * 2; var big = i % 5 === 0, r = big ? 5 : 5.55; kit.part(G.box, big ? K.gold : K.oldGold, Math.sin(a) * r, CY + Math.cos(a) * r, CZ2 + 0.14, big ? 0.22 : 0.07, big ? 0.9 : 0.24, 0.1, '#ffffff', 0, 0, -a); if (big) kit.part(G.box, K.oldGold, Math.sin(a) * 2.35, CY + Math.cos(a) * 2.35, CZ2 + 0.06, 0.07, 2.7, 0.06, '#ffffff', 0, 0, -a); }
    function hand(len, w) { var g = new T.Group(), m = new T.Mesh(G.box, K.gold), t = new T.Mesh(G.cone, K.gold), c = new T.Mesh(G.ball, K.oldGold); m.scale.set(w, len, 0.12); m.position.y = len / 2 - 0.4; t.scale.set(w * 1.8, w * 5, 0.1); t.position.y = len - 0.4 + w * 2; c.scale.set(w * 1.6, w * 1.6, 0.12); c.position.y = len * 0.62; g.add(m, t, c); g.position.set(0, CY, CZ2 + 0.34); scene.add(g); return g; }
    var hour = hand(3, 0.24), minute = hand(4.5, 0.16), hub = new T.Mesh(G.ball, K.gold); hub.scale.setScalar(0.36); hub.position.set(0, CY, CZ2 + 0.4); scene.add(hub);
    // Шестерні
    var gears = [[-8, 11.4, 1.9, 14], [8, 10.4, 2.4, 18], [-8.6, 4.2, 2.6, 20], [8.8, 3.8, 1.8, 14], [-5.9, 14, 1.2, 10], [6.2, 14.4, 1.4, 11]].map(function (q, n) { var g = new T.Group(), rim = new T.Mesh(new T.TorusGeometry(q[2] * 0.82, q[2] * 0.13, 8, 56), n % 2 ? K.gold : K.oldGold), sub = Kit(g); g.add(rim); for (i = 0; i < q[3]; i++) { a = i / q[3] * PI * 2; sub.part(G.box, n % 2 ? K.gold : K.oldGold, Math.cos(a) * q[2], Math.sin(a) * q[2], 0, q[2] * 0.22, q[2] * 0.17, 0.3, '#ffffff', 0, 0, a); } for (i = 0; i < 5; i++) { a = i / 5 * PI; sub.part(G.box, K.oldGold, 0, 0, 0, q[2] * 1.6, 0.13, 0.14, '#ffffff', 0, 0, a); } sub.finish(); g.position.set(q[0], q[1], CZ2 + 0.5); g.userData.v = (n % 2 ? 1 : -1) * 2.2 / q[2]; scene.add(g); return g; });
    // Гори загублених речей
    var COL = ['#6b3d1e', '#7a2a2a', '#2f4f6a', '#4c3a63', '#8a6a34', '#2f5a44', '#5a5560'];
    [-1, 1].forEach(function (s) { for (i = 0; i < 230; i++) { var u = rnd(), x = s * (4.8 + Math.pow(rnd(), 0.8) * 6), z = 5 - rnd() * 15, top = Math.max(0.3, (Math.abs(x) - 4.4) * 0.62 + Math.sin(z * 0.9 + s) * 0.7), y = Math.pow(u, 0.7) * top, c = COL[Math.floor(rnd() * 7)], q = rnd(), e1 = between(-0.4, 0.4), e2 = rnd() * 3, e3 = between(-0.4, 0.4);
      if (q < 0.34) kit.part(G.box, bookMat, x, y + 0.12, z, 0.5, 0.75, 0.16, INK[i % 10], PI / 2 + e1, e3, e2); else if (q < 0.56) { var sz = between(0.4, 1); kit.part(G.box, wood, x, y + sz * 0.3, z, sz, sz * 0.62, sz * 0.7, c, e1, e2, e3); kit.part(G.box, K.oldGold, x, y + sz * 0.62, z, sz * 1.03, 0.05, sz * 0.74, '#ffffff', e1, e2, e3); } else if (q < 0.68) kit.part(G.ball, K.gold, x, y + 0.2, z, 0.2, 0.26, 0.2); else if (q < 0.78) { kit.part(G.cyl, K.oldGold, x, y + 0.5, z, 0.05, 1.1, 0.05, '#ffffff', e1, 0, e3); kit.part(G.plate, K.gold, x, y + 1, z, 0.24, 0.1, 0.24); } else if (q < 0.9) { kit.part(G.box, K.gold, x, y + 0.6, z, 0.9, 1.15, 0.08, '#ffffff', e1 * 0.7, e2 * 0.3, e3); kit.part(G.box, K.plain, x, y + 0.6, z + 0.03, 0.74, 0.98, 0.09, c, e1 * 0.7, e2 * 0.3, e3); } else kit.part(G.ball, K.plain, x, y + 0.24, z, 0.36, 0.26, 0.36, c); } });
    // П'єдестал
    kit.part(G.cyl, wall, 0, 0.12, 0, 3.2, 0.24, 3.2, '#8d84a0'); kit.part(G.cyl, wall, 0, 0.36, 0, 2.6, 0.24, 2.6, '#a198b2'); kit.part(G.cyl, wall, 0, 0.8, 0, 0.75, 0.9, 0.75, '#b6adc4'); kit.part(G.cyl, K.gold, 0, 1.28, 0, 0.95, 0.1, 0.95); kit.part(G.cyl, K.oldGold, 0, 0.5, 0, 2.62, 0.05, 2.62);
    kit.finish();
    var halo = K.sprite(0xffae4a, 9, 0.34), faceGlow = K.sprite(0xffb450, 24, 0.3); halo.position.set(0, 3.5, -0.8); faceGlow.position.set(0, CY, CZ2 + 1); scene.add(halo, faceGlow);
    var spots = [], set = K.candles(34); for (i = 0; i < 34; i++) spots.push([between(-9, 9), between(4.4, 11), between(-10, 5), between(0.35, 0.65), rnd() * 6]); spots.forEach(function (c) { if (Math.abs(c[0]) < 3.4) c[0] += c[0] < 0 ? -3.4 : 3.4; }); scene.add(set.wax, set.flames);
    var gems = []; for (i = 0; i < 7; i++) { var g = new T.Mesh(K.shardGeo, K.shardMat); g.add(K.sprite(0xffa640, 1.1, 0.5)); g.visible = false; g.userData = { on: 0, t: 0 }; gems.push(g); scene.add(g); }
    var done = 0, whole = 0, spin = 0.4, cx = 0, cy = 3.55, SC = 0.92;
    return {
      scene: scene, chestAt: [0, 0, 5], page: [-4.3, 7.4, CZ2 + 0.75, 0, 0.12, 1.5],
      views: { note: [[0, 4.4, 13.6], [0, 5, -8], [0, 5, 17], [0, 5.6, -8]], task: [[0, 4.2, 11.4], [0, 2, -2], [0, 4.8, 13.4], [0, 1.4, -2]], board: [[0, 4.6, 13], [0, 4.4, -8], [0, 5, 16.4], [0, 4.6, -8]], turner: [[0, 3.9, 9.4], [0, 3.3, -2], [0, 4.2, 12], [0, 3.2, -2]] },
      enter: function () { scene.add(P.group); done = whole = 0; gems.forEach(function (g) { g.visible = false; g.userData.on = 0; }); minute.rotation.z = 0.105; hour.rotation.z = 0.02; glassM.color.setHex(0x8f6a34); },
      // Уламки стають довкола часоворота
      gems: function (n, now) { gems.forEach(function (g, k) { var d = g.userData; if (k < n && !d.on) { d.on = 1; d.t = now ? 9 : 0; } }); },
      finish: function () { done = 0.001; },
      update: function (dt, t, view, cam) {
        spots.forEach(function (c, j) { set.set(j, c[0], c[1] + Math.sin(t * 0.7 + c[4]) * 0.14, c[2], c[3]); }); set.done();
        if (done) { done += dt; whole = ease(done / 2.2); var k = ease((done - 0.8) / 1.8); minute.rotation.z = 0.105 * (1 - k); hour.rotation.z = 0.02 * (1 - k); glassM.color.setRGB(0.56 + 0.5 * k, 0.41 + 0.36 * k, 0.2 + 0.2 * k); for (var n = 0; n < 6 && done < 4; n++) { var a1 = rnd() * 6.28; K.spark(Math.cos(a1) * 1.6, cy + Math.sin(a1) * 1.6, 0, Math.cos(a1) * between(1, 5), Math.sin(a1) * between(1, 5), between(0, 3), between(0.6, 1.5)); } }
        else minute.rotation.z = 0.105 + (t % 1 < 0.12 ? Math.sin(t * 60) * 0.006 : 0);
        gears.forEach(function (g) { g.rotation.z += g.userData.v * dt * (done ? 0.7 * whole : 0) + (done ? 0 : Math.sin(t * 21) * 0.0009); });
        spin += ((done ? 0.5 + 9 * whole : 0.45) - spin) * Math.min(1, dt * 2); P.a.rotation.y += dt * spin; P.b.rotation.x += dt * spin * 0.8; P.a.rotation.z = Math.sin(t * 0.5) * 0.1; P.heart.rotation.x = Math.sin(t * 0.4) * 0.25;
        P.group.visible = true; P.group.position.set(cx, cy + Math.sin(t * 0.9) * 0.08, 0); P.group.scale.setScalar(SC); P.core.material.opacity = 0.5 + 0.1 * Math.sin(t * 3) + whole * 0.4; halo.material.opacity = 0.3 + 0.05 * Math.sin(t * 2) + whole * 0.32; halo.scale.setScalar(9 + whole * 7); heartL.intensity = 26 + whole * 50; back.intensity = 200 + 20 * Math.sin(t * 3) + whole * 120; faceGlow.material.opacity = 0.28 + whole * 0.16;
        gems.forEach(function (g, k) { var d = g.userData; g.visible = !!d.on; if (!d.on) return; d.t += dt; var f = ease(d.t / 1.1), a = PI / 2 - k / 7 * PI * 2 + t * 0.12, r = (2.25 - whole * 0.55) * SC; g.position.set(cx + Math.cos(a) * r + (1 - f) * (k % 2 ? 5 : -5), cy + Math.sin(a) * r + (1 - f) * 5, (1 - f) * 4); g.rotation.set((1 - f) * 9, (1 - f) * 7 + Math.sin(t + k) * 0.25, a - PI / 2); g.scale.setScalar(1 + 0.7 * (1 - f)); if (f < 1 && f > 0) K.spark(g.position.x, g.position.y, g.position.z, between(-0.5, 0.5), between(-0.5, 0.5), 0, 0.7); });
        if (Math.random() < dt * 10) K.spark(between(-1.6, 1.6), cy + between(-1.6, 1.4), 0.4, 0, 0.4, 0, 1.6);
      }
    };
  }

  /* ================= Темрява й одна свічка ================= */
  function dark() {
    var scene = new T.Scene(), i; scene.background = new T.Color(0x020103);
    var cloth = new T.Mesh(new T.PlaneGeometry(24, 14, 90, 60), new T.MeshStandardMaterial({ color: 0x3a0d18, roughness: 0.95 })), p = cloth.geometry.attributes.position; for (i = 0; i < p.count; i++) p.setZ(i, (K.ridge(p.getX(i) * 0.35 + 2, 0.4, p.getY(i) * 0.5) - 0.5) * 0.5 * Math.min(1, Math.hypot(p.getX(i), p.getY(i)) / 2.4)); cloth.geometry.computeVertexNormals(); cloth.rotation.x = -PI / 2; cloth.receiveShadow = true; scene.add(cloth);
    var wax = new T.MeshStandardMaterial({ color: 0xf6e6c4, roughness: 0.5, emissive: 0xffb070, emissiveIntensity: 0.12 }); function add(g, m, x, y, z, rx) { var q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.x = rx || 0; q.castShadow = true; q.receiveShadow = true; scene.add(q); return q; }
    add(new T.CylinderGeometry(0.34, 0.38, 1.9, 40), wax, 0, 1.15, 0); add(new T.TorusGeometry(0.31, 0.07, 12, 40), wax, 0, 2.1, 0, PI / 2); for (i = 0; i < 7; i++) { var l = between(0.3, 1.1); add(new T.CapsuleGeometry(0.06, l, 4, 10), wax, Math.cos(i * 0.95) * 0.35, 2.06 - l / 2, Math.sin(i * 0.95) * 0.35); }
    add(new T.CylinderGeometry(1, 0.7, 0.2, 56), K.oldGold, 0, 0.14, 0); add(new T.TorusGeometry(1, 0.07, 12, 64), K.gold, 0, 0.24, 0, PI / 2); add(new T.TorusGeometry(0.26, 0.055, 10, 36), K.gold, 1.2, 0.26, 0, PI / 2);
    var light = new T.PointLight(0xffa24a, 26, 16, 1.7); light.position.set(0, 2.75, 0.25); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.002; var front = new T.PointLight(0xffc890, 7, 12, 1.6); front.position.set(1.6, 2.6, 3.4); scene.add(light, front, new T.HemisphereLight(0x55407a, 0x120608, 0.35));
    var set = K.candles(1, 3.2); scene.add(set.flames); var glow = K.sprite(0xff9a3c, 6, 0.4); glow.position.set(0, 2.6, -0.2); scene.add(glow); var burst = 0;
    return {
      scene: scene, chestAt: [0, 0, 0], views: { note: [[0, 3.1, 7.4], [0, 3.05, 0], [0, 3.4, 9.6], [0, 3.6, 0]] }, burst: function () { burst = 2.6; },
      update: function (dt, t) { set.set(0, 0, 1.75, 0, 0.8); set.done(); light.intensity = 25 + 3 * Math.sin(t * 8) * Math.sin(t * 3.3) + burst * 60; glow.material.opacity = 0.36 + 0.04 * Math.sin(t * 7) + burst * 0.2; if (burst > 0) { burst = Math.max(0, burst - dt); for (var n = 0; n < 9; n++) { var a = rnd() * 6.283, s = between(1, 6); K.spark(Math.cos(a) * 0.4, 3 + Math.sin(a) * 0.4, 0.8, Math.cos(a) * s, Math.sin(a) * s + 1, between(0, 3), between(0.7, 1.8)); } } }
    };
  }

  /* ================= Скриня ================= */
  function chest() {
    var group = new T.Group(), body = new T.Group(), lid = new T.Group(), kb = Kit(body), kl = Kit(lid), i, s;
    var W = 3, D = 1.9, H = 1.25;
    kb.part(G.box, wood, 0, 0.12, 0, W, 0.16, D, '#6d3f1f');
    [[0, D / 2 - 0.07, W, 0.14], [0, -D / 2 + 0.07, W, 0.14]].forEach(function (p) { for (i = 0; i < 4; i++) kb.part(G.box, wood, 0, 0.22 + i * 0.3, p[1], p[2], 0.285, p[3], ['#7d4a25', '#6f411f'][i % 2]); });
    [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) kb.part(G.box, wood, s * (W / 2 - 0.07), 0.22 + i * 0.3, 0, 0.14, 0.285, D - 0.1, '#74441f'); });
    [-1.38, -0.62, 0.62, 1.38].forEach(function (x) {
      kb.part(G.box, K.oldGold, x, H / 2 + 0.06, D / 2 + 0.02, 0.2, H + 0.06, 0.07); kb.part(G.box, K.oldGold, x, H / 2 + 0.06, -D / 2 - 0.02, 0.2, H + 0.06, 0.07);
      for (i = 0; i < 4; i++) kb.part(G.ball, K.gold, x, 0.22 + i * 0.3, D / 2 + 0.06, 0.05, 0.05, 0.035);
    });
    kb.part(G.box, K.gold, 0, 0.09, 0, W + 0.12, 0.13, D + 0.12); kb.part(G.box, K.gold, 0, H + 0.03, D / 2, W + 0.08, 0.1, 0.12);
    [-1, 1].forEach(function (s) { kb.part(G.box, K.gold, s * W / 2, H + 0.03, 0, 0.12, 0.1, D); for (var z = -1; z < 2; z += 2) kb.part(G.ball, K.gold, s * (W / 2 - 0.1), 0.02, z * (D / 2 - 0.1), 0.17, 0.14, 0.17); });
    kb.finish();
    // кришка – половина циліндра з дощок
    var r = D / 2;
    for (i = 0; i < 9; i++) { var a = (i + 0.5) / 9 * PI; kl.part(G.box, wood, 0, Math.sin(a) * (r - 0.06), r + Math.cos(a) * (r - 0.06), W, 0.13, 0.36, ['#7d4a25', '#6b3d1d'][i % 2], -a + PI / 2); }
    [-1, 1].forEach(function (s) { kl.part(G.cyl, wood, s * (W / 2 - 0.08), 0, r, r - 0.06, 0.1, r - 0.06, '#6f411f', 0, 0, PI / 2); });
    [-1.38, -0.62, 0.62, 1.38].forEach(function (x) { for (i = 0; i < 14; i++) { a = (i + 0.5) / 14 * PI; kl.part(G.box, K.oldGold, x, Math.sin(a) * (r + 0.02), r + Math.cos(a) * (r + 0.02), 0.2, 0.06, 0.25, '#ffffff', -a + PI / 2); if (i % 3 === 1) kl.part(G.ball, K.gold, x, Math.sin(a) * (r + 0.06), r + Math.cos(a) * (r + 0.06), 0.05, 0.05, 0.05); } });
    kl.part(G.box, K.gold, 0, 0.03, D, W + 0.08, 0.1, 0.12); kl.part(G.box, K.gold, 0, -0.12, D + 0.09, 0.56, 0.66, 0.12); kl.part(G.cyl, K.oldGold, 0, -0.06, D + 0.16, 0.11, 0.05, 0.11, '#ffffff', PI / 2); kl.part(G.box, K.oldGold, 0, -0.2, D + 0.16, 0.07, 0.2, 0.05);
    kl.finish();
    lid.position.set(0, H + 0.09, -D / 2); group.add(body, lid);
    var glow = K.sprite(0xffb040, 7, 0), core = K.sprite(0xfff0c0, 3, 0), light = new T.PointLight(0xffb040, 0, 14, 1.5); glow.position.set(0, 1.7, 0); core.position.set(0, 1.4, 0); light.position.set(0, 1.9, 0.5); group.add(glow, core, light);
    var treasure = new T.Group(), tk = Kit(treasure); for (i = 0; i < 70; i++) tk.part(G.cyl, i % 3 ? K.gold : K.oldGold, between(-1.25, 1.25), 0.9 + rnd() * 0.2, between(-0.7, 0.7), 0.17, 0.035, 0.17, '#ffffff', between(-0.5, 0.5), 0, between(-0.5, 0.5)); tk.finish(); group.add(treasure);
    var gem = new T.Mesh(K.shardGeo, K.shardMat); gem.add(K.sprite(0xffa640, 1.8, 0.7)); gem.visible = false;
    var st = 'hidden', since = 0, done = null, from = new T.Vector3(), to = new T.Vector3(), v = new T.Vector3();
    return {
      group: group, gem: gem,
      place: function (at, opened) { group.position.set(at[0], at[1], at[2]); st = opened ? 'opened' : 'drop'; since = opened ? 9 : 0; gem.visible = false; },
      hide: function () { st = 'hidden'; gem.visible = false; },
      shake: function () { if (st === 'idle' || st === 'drop') { st = 'locked'; since = 0; } },
      open: function (cb) { st = 'open'; since = 0; done = cb; },
      // Уламок без скрині: з'являється в повітрі й летить у панель
      gift: function (at, cb) { st = 'gift'; since = 0; done = cb; group.position.set(at[0], at[1], at[2]); },
      // slot: точка на екрані (-1..1), куди летить уламок
      update: function (dt, t, cam, slot) {
        since += dt; group.visible = st !== 'hidden' && st !== 'gift';
        if (st === 'gift') {
          var gu = ease(since / 1.2), gf = clamp((since - 2.4) / 1, 0, 1); gem.visible = gf < 1; from.set(group.position.x, group.position.y + gu * 0.5, group.position.z);
          v.set(slot.x, slot.y, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(4.5).add(cam.position); gem.position.copy(from).lerp(v, gf * gf * (3 - 2 * gf)); gem.rotation.set(0.2, t * 2.4, 0.15); gem.scale.setScalar((0.2 + gu * 2.4) * (1 - 0.78 * gf));
          for (var m = 0; m < 4; m++) { var ga = rnd() * 6.283; K.spark(gem.position.x, gem.position.y, gem.position.z, Math.cos(ga) * 1.4, Math.sin(ga) * 1.4, between(-0.4, 0.8), 0.9); }
          if (gf >= 1) { st = 'hidden'; if (done) { var gc = done; done = null; gc(); } } return;
        }
        if (!group.visible) return;
        var o = st === 'open' ? clamp((since - 0.55) / 1.3, 0, 1) : st === 'opened' ? 1 : 0, y = 0;
        if (st === 'drop') { var f = clamp(since / 0.75, 0, 1); y = (1 - f * f) * 7 + (f >= 1 ? Math.abs(Math.sin((since - 0.75) * 9)) * 0.3 * Math.exp(-(since - 0.75) * 6) : 0); if (since > 1.6) st = 'idle'; }
        group.position.y = y;
        group.rotation.z = st === 'locked' ? Math.sin(since * 38) * 0.03 * Math.max(0, 1 - since * 2) : st === 'open' && since < 0.55 ? Math.sin(since * 46) * 0.022 : 0; if (st === 'locked' && since > 0.6) st = 'idle';
        group.rotation.y = -0.32 + Math.sin(t * 0.5) * 0.05;
        lid.rotation.x = -1.95 * (1 - Math.pow(1 - o, 3)) + (o >= 1 ? 0 : 0) - (st === 'open' && since < 0.55 ? Math.abs(Math.sin(since * 23)) * 0.05 : 0);
        var g = st === 'open' ? ease(o) * (1 - 0.55 * ease((since - 3.4) / 1.4)) : st === 'opened' ? 0.45 : 0;
        glow.material.opacity = g * 0.75; core.material.opacity = g * 0.9; light.intensity = g * 26;
        if (st === 'open') {
          if (o > 0.1 && since < 2.4) for (var n = 0; n < 5; n++) K.spark(group.position.x + between(-1.2, 1.2), 1.3, group.position.z + between(-0.5, 0.5), between(-1.2, 1.2), between(2.4, 6), between(-0.4, 1.6), between(0.8, 1.8));
          var up = ease((since - 1) / 1.3), fly = clamp((since - 2.7) / 1, 0, 1);
          gem.visible = since > 1 && fly < 1;
          from.set(group.position.x, 1.2 + up * 1.75, group.position.z + 0.25);
          v.set(slot.x, slot.y, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(4.5).add(cam.position); to.copy(v);
          gem.position.copy(from).lerp(to, fly * fly * (3 - 2 * fly)); gem.rotation.set(0.2, t * 2.4, 0.15); gem.scale.setScalar((0.4 + up * 1.5) * (1 - 0.72 * fly));
          if (fly > 0 && fly < 1) for (n = 0; n < 3; n++) K.spark(gem.position.x, gem.position.y, gem.position.z, between(-0.5, 0.5), between(-0.5, 0.5), between(-0.5, 0.5), 0.8);
          if (fly >= 1 && done) { var cb = done; done = null; cb(); }
          if (since > 5.2) st = 'opened';
        }
      }
    };
  }
  /* Схована сторінка: одна на всі кімнати, переставляється туди, де грають */
  function page() {
    var g = new T.Group(), c = document.createElement('canvas'), x = c.getContext('2d'), i, y, seed = 3; c.width = 256; c.height = 340; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    x.fillStyle = '#efdfb6'; x.fillRect(0, 0, 256, 340); for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(150,100,45,' + r() * 0.07 + ')'; x.beginPath(); x.arc(r() * 256, r() * 340, 8 + r() * 40, 0, 7); x.fill(); }
    x.strokeStyle = '#3a2413'; x.lineWidth = 2.6; x.lineCap = 'round'; for (y = 36; y < 310; y += 21) { x.beginPath(); var px = 26 + (r() < 0.25 ? 18 : 0), end = 150 + r() * 82; x.moveTo(px, y); while (px < end) { px += 6; if (r() < 0.14) { px += 7; x.moveTo(px, y); } else x.lineTo(px, y + (r() - 0.5) * 7); } x.stroke(); }
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    var geo = new T.PlaneGeometry(1, 1.33, 12, 16), p = geo.attributes.position; for (i = 0; i < p.count; i++) p.setZ(i, Math.pow(Math.abs(p.getX(i) + p.getY(i) * 0.4), 2) * 0.22 + Math.sin(p.getY(i) * 5) * 0.02); geo.computeVertexNormals();
    var m = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide, emissive: 0xffd9a0, emissiveMap: tex, emissiveIntensity: 0.12, fog: false }), sheet = new T.Mesh(geo, m), glow = K.sprite(0xffd890, 2.1, 0); sheet.castShadow = true; g.add(sheet, glow); g.visible = false;
    var at = null, taken = 0, v = new T.Vector3(), tick = 0;
    return {
      group: g, place: function (pos) { at = pos; taken = 0; g.visible = !!pos; if (pos) { g.position.set(pos[0], pos[1], pos[2]); g.rotation.set(pos[3], pos[4], 0, 'YXZ'); g.scale.setScalar(pos[5]); m.transparent = false; m.opacity = 1; } },
      // Чи влучив дотик: зона щонайменше 46 пікселів довкола аркуша
      hit: function (px, py, cam, w, h) { if (!at || taken) return false; v.copy(g.position).project(cam); return v.z < 1 && Math.hypot((v.x + 1) / 2 * w - px, (1 - v.y) / 2 * h - py) < Math.max(46, h * 0.05); },
      spot: function (cam, w, h) { if (!at || taken) return null; v.copy(g.position).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; },
      take: function () { taken = 0.001; for (var n = 0; n < 40; n++) { var a = rnd() * 6.283; K.spark(g.position.x, g.position.y, g.position.z, Math.cos(a) * between(0.5, 3), between(0.5, 3), Math.sin(a) * between(0.5, 3), 1.2); } },
      update: function (dt, t, cam) {
        if (!at) return;
        if (taken) { taken += dt; var k = ease(taken / 1.1); cam.getWorldDirection(v).multiplyScalar(3.2).add(cam.position); g.position.lerp(v, Math.min(1, dt * 5)); g.quaternion.slerp(cam.quaternion, Math.min(1, dt * 6)); g.scale.setScalar(at[5] + (0.9 - at[5]) * k); glow.material.opacity = 0.5 * k; if (taken > 1.5) { m.transparent = true; m.opacity = Math.max(0, 1 - (taken - 1.5) * 2.4); glow.material.opacity *= m.opacity; } if (taken > 2) { g.visible = false; at = null; } return; }
        var beat = Math.pow(Math.max(0, Math.sin(t * 1.15)), 6); m.emissiveIntensity = 0.1 + beat * 0.55; glow.material.opacity = 0.04 + beat * 0.42; g.rotation.z = Math.sin(t * 1.7) * 0.03;
        tick -= dt; if (tick <= 0) { tick = 0.35 + rnd() * 0.5; K.spark(g.position.x + between(-0.3, 0.3) * at[5], g.position.y + 0.1, g.position.z + 0.1, between(-0.1, 0.1), 0.45, 0, 1.4); }
      }
    };
  }
  return { page: page, hall: hall, library: library, tower: tower, pitch: pitch, forest: forest, dungeon: dungeon, wish: wish, dark: dark, chest: chest };
}
