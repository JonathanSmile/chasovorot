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
    var sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), K.skyFull); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);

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
      scene: scene, fov: 44,
      views: {
        note: [[0, 4.2, 14.5], [0, 5, -10], [0, 5, 17], [0, 5.6, -10]],
        hat: [[0, 3, 11.2], [0, 0.95, 2.4], [0, 3.4, 11.6], [0, 1.3, 2.4]],
        joy: [[0, 2.3, 12.4], [0, 4.7, -6], [0, 2.6, 14.5], [0, 4.5, -6]],
        drag: [[0, 6.5, 13], [0, 6.6, -10], [0, 6.5, 15], [0, 6.8, -10]],
        chest: [[0, 3.5, 14.2], [0, 0.75, 7.2], [0, 3.8, 14.6], [0, 1.1, 7.2]]
      },
      chestAt: [0, 0, 7.4],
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
      // slot: точка на екрані (-1..1), куди летить уламок
      update: function (dt, t, cam, slot) {
        since += dt; group.visible = st !== 'hidden'; if (!group.visible) return;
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
  return { hall: hall, chest: chest };
}
