// Тривимірна сцена: нічне озеро, замок, свічки, часоворот і жива карта.
// Якщо WebGL недоступний, Stage.ok = false і гра працює на простому оформленні.
var Stage = (function () {
  var none = function () {};
  var api = { ok: false, home: none, burst: none, wrong: none, fly: none, openMap: none, enter: none, dive: none, view: none, setMap: none, layout: none };
  if (!window.THREE) return api;

  var T = THREE, canvas = document.getElementById('stage'), renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return api; }

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function between(a, b) { return a + (b - a) * rnd(); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  var NOISE = [
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}',
    'float fbm3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}'
  ].join('\n');
  var OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

  /* ================= Світ ================= */
  var world = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, 0.1, 600), mirror = new T.PerspectiveCamera();
  var time = { value: 0 }, MOON = new T.Vector3(-0.36, 0.36, -1).normalize();
  var FOG = new T.Color(0x18234a);
  world.fog = new T.FogExp2(FOG, 0.0062);

  /* Небо: м'яке сяйво й хмари рахуємо в меншій текстурі, зорі й місяць малюємо в повній чіткості */
  var softSky = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), skyU = { uT: time, uMoon: { value: MOON }, uSoft: { value: softSky.texture }, uRes: { value: new T.Vector2(1, 1) } };
  function skyMaterial(part) {
    return new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, defines: part === 'soft' ? { SOFT: 1 } : part === 'sharp' ? { SHARP: 1 } : {},
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: 'varying vec3 vD;uniform float uT;uniform vec3 uMoon;uniform sampler2D uSoft;uniform vec2 uRes;\n' + NOISE + [
      'void main(){',
      ' vec3 d=normalize(vD);float y=max(d.y,0.);vec2 p=d.xy/max(-d.z,.2);',
      ' vec3 c=mix(vec3(.235,.30,.47),vec3(.03,.042,.115),smoothstep(0.,.46,y));',
      ' c+=vec3(.34,.20,.26)*exp(-y*13.);',
      ' vec2 mq=p-uMoon.xy/-uMoon.z;float m=length(mq);float cl=0.;',
      '#ifdef SHARP',
      ' vec4 so=texture2D(uSoft,gl_FragCoord.xy/uRes);c=so.rgb;cl=so.a;',
      '#else',
      // полярне сяйво
      ' for(int k=0;k<2;k++){float q=float(k);float n=fbm3(vec2(p.x*1.4+uT*.025+q*7.,uT*.04+q));',
      '  float b=.23+q*.13+.14*sin(p.x*2.1+n*4.+q*2.)+(n-.5)*.2;float r=p.y-b;',
      '  float ray=.35+.65*noise(vec2(p.x*26.+n*14.,uT*.3+q*4.));',
      '  float a=smoothstep(-.015,.05,r)*exp(-max(r,0.)*(5.+3.*q))*ray*smoothstep(1.5,.2,abs(p.x+.1));',
      '  c+=mix(vec3(.12,.80,.62),vec3(.46,.26,.80),clamp(r*3.6+q*.25,0.,1.))*a*(.52-.18*q);}',
      ' c+=vec3(.62,.66,.85)*(exp(-m*15.)*.55+exp(-m*4.5)*.2);',
      // хмари
      ' cl=smoothstep(.48,.86,fbm(p*vec2(1.5,4.6)+vec2(uT*.012,0.)));',
      ' vec3 cc=mix(vec3(.10,.13,.26),vec3(.66,.68,.82),exp(-m*5.));',
      ' c=mix(c,cc,cl*.62*smoothstep(.0,.12,y));',
      '#endif',
      '#ifndef SOFT',
      ' float open=1.-cl*.8;',
      // зорі
      ' for(int k=0;k<2;k++){float s=k==0?34.:70.;vec2 g=p*s,i=floor(g),f=fract(g)-.5;float r=hash(i+float(k)*17.);',
      '  if(r>.83){vec2 o=vec2(hash(i+3.),hash(i+9.))-.5;float tw=.55+.45*sin(uT*(1.+r*3.)+r*90.);',
      '   float big=hash(i+21.);c+=mix(vec3(.75,.85,1.),vec3(1.,.88,.7),hash(i+5.))*exp(-length(f-o*.7)*(k==0?34.-16.*big*big:20.))*tw*(k==0?1.7:.9)*smoothstep(.02,.2,y)*open;}}',
      // місяць
      ' vec2 mp=mq/.062;float disc=smoothstep(1.,.96,length(mp));',
      ' float cr=fbm(mp*1.7+4.);vec3 mc=mix(vec3(.72,.70,.66),vec3(1.,.97,.88),smoothstep(.3,.62,cr))*(1.-.28*dot(mp,mp));',
      ' c=mix(c,mc*1.35,disc*(1.-cl*.55));',
      ' gl_FragColor=vec4(pow(max(c,0.),vec3(2.1))*1.25,1.);' + OUT,
      '#else',
      ' gl_FragColor=vec4(c,cl);',
      '#endif',
      '}'
    ].join('\n')
    });
  }
  var skyFull = skyMaterial('full'), skySharp = skyMaterial('sharp');
  var sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), skySharp);
  sky.frustumCulled = false; sky.renderOrder = 0; world.add(sky);
  var softScene = new T.Scene(), softDome = new T.Mesh(sky.geometry, skyMaterial('soft')); softDome.frustumCulled = false; softScene.add(softDome);

  world.add(new T.HemisphereLight(0x7f97e0, 0x1c1a30, 1.25));
  var moonLight = new T.DirectionalLight(0xb9ccff, 2.6); moonLight.position.set(-50, 45, -8); moonLight.target.position.set(0, 6, -56); world.add(moonLight, moonLight.target);
  moonLight.castShadow = true; moonLight.shadow.mapSize.set(2048, 2048); moonLight.shadow.bias = -0.0008; moonLight.shadow.normalBias = 0.12;
  (function (c) { c.left = -48; c.right = 48; c.top = 40; c.bottom = -40; c.near = 1; c.far = 170; })(moonLight.shadow.camera);
  var rim = new T.DirectionalLight(0x6fc8d8, 0.8); rim.position.set(40, 40, -60); world.add(rim);
  var hearth = new T.PointLight(0xffa04a, 900, 60, 1.8); hearth.position.set(2, 15, -52); world.add(hearth);

  /* Збирач однакових деталей: один виклик малювання на тип */
  var kits = {};
  function part(kit, x, y, z, sx, sy, sz, color, ry, rz) {
    (kits[kit] = kits[kit] || []).push([x, y, z, sx, sy, sz, color, ry || 0, rz || 0]);
  }
  function build(kit, geo, mat) {
    var list = kits[kit] || [], mesh = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
    list.forEach(function (p, i) {
      o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.rotation.set(0, p[7], p[8]);
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, c.set(p[6]));
    });
    mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = kit !== 'win';
    world.add(mesh);
    return mesh;
  }

  var STONE = ['#8d8a96', '#7d7b8a', '#9a95a0', '#858392'], ROOF = ['#2b3350', '#252c46', '#323a5a'], LIT = ['#ffc364', '#ffab45', '#ffd98c'];
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  var CZ = -62, lights = [];

  function windows(x, z, r, y0, y1, density) {
    for (var y = y0; y < y1; y += 2.1) {
      for (var a = -1; a <= 1; a++) {
        if (rnd() > density) continue;
        var t = a * 0.72 + between(-0.12, 0.12), wx = x + Math.sin(t) * r * 1.01, wz = z + Math.cos(t) * r * 1.01;
        part('win', wx, y, wz, 0.34, 0.85, 0.1, pick(LIT), t);
        if (rnd() < 0.5) lights.push(wx, y, wz + 0.3);
      }
    }
  }
  function tower(x, z, r, y, h, roof, density) {
    roof *= 1.28;
    part('cyl', x, y + h / 2, z, r, h, r, pick(STONE));
    part('cyl', x, y + h - 0.35, z, r * 1.2, 0.7, r * 1.2, pick(STONE));
    part('cone', x, y + h + roof / 2, z, r * 1.32, roof, r * 1.32, pick(ROOF));
    part('cyl', x, y + h + roof + 0.6, z, 0.06, 1.6, 0.06, '#c9a24c');
    windows(x, z, r, y + h * 0.25, y + h - 1.2, density === undefined ? 0.5 : density);
  }
  function hall(x, z, w, h, d, y, roof) {
    part('box', x, y + h / 2, z, w, h, d, pick(STONE));
    part('prism', x, y + h, z, w + 0.6, roof, d + 0.8, pick(ROOF));
    for (var i = 0; i < Math.floor(w / 1.7); i++) {
      var wx = x - w / 2 + 1.1 + i * 1.7;
      part('win', wx, y + h * 0.52, z + d / 2 + 0.04, 0.62, h * 0.52, 0.1, pick(LIT));
      part('box', wx + 0.85, y + h * 0.45, z + d / 2 + 0.1, 0.24, h * 0.9, 0.5, STONE[0]);
      lights.push(wx, y + h * 0.5, z + d / 2 + 0.4);
    }
  }

  var G = 9; // висота скелі
  hall(-1, CZ + 9, 15, 5.5, 6, G - 0.6, 3.6);
  hall(12.5, CZ + 6, 9, 4.6, 5, G - 0.3, 2.8);
  hall(-13, CZ + 4, 8, 4.4, 5, G, 2.6);
  part('box', 0, G + 5.5, CZ - 1, 24, 11, 9, STONE[1]);
  windows(0, CZ - 1, 4.6, G + 5, G + 10, 0.9);
  tower(1.5, CZ - 1, 3.1, G, 21.5, 9.5, 0.75);
  tower(5.8, CZ + 1.5, 1.3, G, 17, 5.6);
  tower(-3.6, CZ + 1, 1.7, G, 15.5, 6.2);
  tower(-9.2, CZ, 2.3, G, 15, 7.4, 0.7);
  tower(-6.9, CZ + 6.4, 1.1, G, 9.8, 4);
  tower(9.6, CZ + 1, 2.1, G, 13, 6.6, 0.7);
  tower(7.6, CZ + 8.6, 1.25, G, 8.6, 4.6);
  tower(17, CZ + 3, 1.8, G - 1, 14.5, 6.4, 0.65);
  tower(17.4, CZ + 7.5, 1, G - 2, 7.6, 3.6);
  tower(-17.6, CZ + 2, 1.9, G - 1, 11.6, 6, 0.65);
  tower(-15.4, CZ + 8, 1, G - 1.5, 7.4, 3.4);
  tower(-21.4, CZ + 5, 1.2, G - 4, 8, 4);
  // віадук
  for (var v = 0; v < 8; v++) {
    part('box', 21 + v * 4.2, 3.4, CZ + 4 + v * 0.7, 1, 9.2, 1.4, STONE[1]);
    part('win', 21 + v * 4.2, 9.6, CZ + 4.9 + v * 0.7, 0.24, 0.4, 0.1, LIT[0]);
    lights.push(21 + v * 4.2, 9.7, CZ + 5.2 + v * 0.7);
  }
  part('box', 36, 8.2, CZ + 6.4, 33, 1.2, 2, STONE[0], -0.165);

  // Ліс по берегах
  for (var i = 0; i < 420; i++) {
    var side = i % 2 ? 1 : -1, tz = between(-100, -26), tx = side * (24 + Math.abs(tz + 45) * 0.12 + Math.pow(rnd(), 1.6) * 62);
    var th = between(2.6, 6.4), ty = 0.3 + (Math.abs(tx) - 24) * 0.075;
    for (var tl = 0; tl < 4; tl++) part('tree', tx, ty + th * (0.2 + tl * 0.2), tz, th * (0.25 - tl * 0.05), th * 0.34, th * (0.25 - tl * 0.05), ['#1c3340', '#22394a', '#182b3a'][i % 3], rnd() * 3);
  }

  // Фактура за місцем у світі: кладка, черепиця, скеля. Сніг лягає плямами.
  // Дрібний візерунок плавно зникає вдалині, щоб не рябіло. live: 0 – паперовий макет, 1 – справжній колір.
  function rich(mat, kind, live) {
    var code = {
      stone: 'vec2 bq=vec2((abs(gn.x)>abs(gn.z)?vWp.z:vWp.x)*1.5,vWp.y*2.6);float aa=clamp(1.35-fwidth(bq.y)*1.9,0.,1.);bq.x+=step(1.,mod(bq.y,2.))*.5;vec2 bf=fract(bq),bw=vec2(.05)+fwidth(vWp.xy).yy*2.;vec2 be=smoothstep(vec2(0.),bw,bf)*smoothstep(vec2(0.),bw,1.-bf);float ed=be.x*be.y;diffuseColor.rgb*=mix(.95,mix(.55,1.,ed)*(.74+.46*hash(floor(bq))),aa)*(.72+.55*fbm3(vWp.xy*.35+vWp.z*.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.80,.96),smoothstep(.75,.95,gn.y)*.85);',
      roof: 'float ty=vWp.y*3.4,aa=clamp(1.35-fwidth(ty)*1.9,0.,1.),tn=fbm3(vec2(vWp.x*.8+vWp.z*.5,vWp.y*.55)+3.);float an=atan(vNl.z,vNl.x)*7.;vec2 tf=vec2(an+mod(floor(ty),2.)*.5,ty);diffuseColor.rgb*=mix(.95,(.6+.5*smoothstep(0.,.45,fract(tf.y)))*(.75+.5*hash(floor(tf))),aa);float sn=smoothstep(.50,.62,tn+.07*(noise(vWp.xy*3.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.82,.98)*(.86+.2*noise(vWp.xy*2.)),sn*.92);',
      book: 'float ay=abs(vNl.y);diffuseColor.rgb*=.7+.5*noise(vWp.yz*9.+vWp.x*5.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.62,.24),smoothstep(.022,.012,abs(ay-.33))*.85);diffuseColor.rgb*=.62+.38*smoothstep(.5,.42,ay);',
      rock: 'float up=normalize(vSn).y,fa=clamp(1.3-fwidth(vWp.y)*2.2,0.,1.),rn=fbm(vWp.xz*.22+vWp.y*.16),rv=mix(.5,fbm(vec2(vWp.x*.5+vWp.z*.3,vWp.y*1.1)+rn*1.5),.35+.65*fa);vec3 rc=mix(vec3(.050,.058,.095),vec3(.23,.24,.32),smoothstep(.25,.75,rv));float sl=smoothstep(.50,.66,up+(rn-.5)*.75+(rv-.5)*.3);diffuseColor.rgb=mix(rc,vec3(.64,.72,.92)*(.85+.25*rn),sl);',
      inner: 'vec2 bq=vec2((abs(gn.x)>abs(gn.z)?vWp.z:vWp.x)*1.05,vWp.y*2.);float aa=clamp(1.35-fwidth(bq.y)*1.9,0.,1.);bq.x+=step(1.,mod(bq.y,2.))*.5;vec2 bf=fract(bq),bw=vec2(.03)+fwidth(vWp.xy).yy*1.5;vec2 be=smoothstep(vec2(0.),bw,bf)*smoothstep(vec2(0.),bw,1.-bf);float ed=be.x*be.y;diffuseColor.rgb*=mix(.95,mix(.5,1.,ed)*(.78+.4*hash(floor(bq))),aa)*(.62+.7*fbm(vWp.xy*.5+vWp.z*.3));',
      pave: 'vec2 sq=vWp.xy*.62,si=floor(sq),sf=fract(sq);vec2 sw=vec2(.018)+fwidth(sq);vec2 se=smoothstep(vec2(0.),sw,sf)*smoothstep(vec2(0.),sw,1.-sf);diffuseColor.rgb=vec3(.30,.27,.31)*(.62+.55*hash(si))*(.6+.7*fbm(vWp.xy*1.1))*mix(.35,1.,se.x*se.y);',
      timber: 'bool lx=length(vec3(dFdx(vNl.x),dFdy(vNl.x),0.))>length(vec3(dFdx(vNl.z),dFdy(vNl.z),0.));vec2 tq=lx?vec2(vWp.x*.7,vWp.y*6.+vWp.z*6.):vec2(vWp.z*.7,vWp.x*6.+vWp.y*6.);float gr=fbm(tq+fbm3(tq*.6)*1.4);diffuseColor.rgb*=.5+.95*gr;diffuseColor.rgb*=.85+.3*noise(tq*vec2(2.,7.));',
      tree: 'float nn=noise(vec2(vWp.x*3.+vWp.z*2.,vWp.y*4.));diffuseColor.rgb*=.5+.9*nn;float sn=smoothstep(.58,.68,fbm3(vWp.xz*1.5+vWp.y*1.1)+.2*gn.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.79,.95),sn*.8);',
      wood: 'float pl=vWp.y/3.1,id=floor(pl);vec2 gq=vec2(vWp.x*.22+hash(vec2(id,3.))*30.,vWp.y*2.6);float gr=fbm(gq+vec2(0.,fbm3(gq*vec2(1.4,.5))*2.2)),fi=noise(vec2(vWp.x*1.3,vWp.y*46.));diffuseColor.rgb*=(.42+1.05*gr)*(.80+.34*fi)*(.72+.5*hash(vec2(id,8.)));float e=min(fract(pl),1.-fract(pl));diffuseColor.rgb*=.22+.78*smoothstep(0.,.022,e);hgt=gr*.10+smoothstep(0.,.03,e)*.06;',
      run: 'vec2 rq=vec2(vWp.x,vWp.y+uLive);float rs=step(.5,fract(rq.y/11.));float rn=fbm(rq*.35);float lane=min(abs(abs(vWp.x)-1.6),abs(abs(vWp.x)-4.8));vec3 gr=mix(vec3(.11,.24,.10),vec3(.16,.33,.13),rs)*(.75+.5*rn);diffuseColor.rgb=mix(gr,vec3(.66,.74,.92),smoothstep(5.6,7.4,abs(vWp.x)+2.*(rn-.5)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.86,.5),smoothstep(.12,.05,lane)*step(.45,fract(rq.y/4.5)));',
      path: 'float pm=fbm(vWp.xy*2.4),pf=noise(vWp.xy*16.);diffuseColor.rgb=mix(vec3(.30,.27,.25),vec3(.50,.53,.62),smoothstep(.25,.7,pm))*(.82+.3*pf);',
      moss: 'float mn=fbm(vWp.xy*1.3),mm=fbm3(vWp.xy*5.);diffuseColor.rgb=mix(vec3(.10,.085,.06),vec3(.12,.20,.11),smoothstep(.35,.62,mn))*(.6+.8*mm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.64,.80),smoothstep(.56,.70,fbm(vWp.xy*.7+9.)+.12*mm)*.8);',
      turf: 'float st=step(.5,fract(vWp.x*4.));diffuseColor.rgb=mix(vec3(.10,.23,.09),vec3(.14,.31,.12),st)*(.8+.4*noise(vWp.xz*30.));float q=length(vWp.xz);float ln=smoothstep(.035,.02,abs(q-.86))+smoothstep(.03,.015,abs(q-.24));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92),clamp(ln,0.,1.)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.87,.98),smoothstep(.55,.68,fbm3(vWp.xz*4.+2.))*.6);',
      iron: 'diffuseColor.rgb=vec3(.10,.10,.115)*(.7+.6*noise(vWp.xy*4.));', brew: 'float bb=fbm3(vWp.xy*2.+uT*.5);diffuseColor.rgb=mix(vec3(.02,.30,.12),vec3(.35,1.,.5),bb)*1.4;', metal: '', plain: 'diffuseColor.rgb*=.84+.3*noise(vWp.xy*3.);', win: ''
    }[kind];
    live = live || { value: 1 };
    var paper = kind === 'win' ? 'diffuseColor.rgb=mix(vec3(.17,.085,.035),diffuseColor.rgb*1.25,uLive);'
      : kind === 'wood' || kind === 'run' ? '' : 'float lu=dot(diffuseColor.rgb,vec3(.35,.45,.2));diffuseColor.rgb=mix(mix(vec3(.30,.19,.09),vec3(.86,.70,.46),clamp(.30+lu*1.25,0.,1.)),diffuseColor.rgb,uLive);';
    mat.onBeforeCompile = function (q) {
      q.uniforms.uLive = live; q.uniforms.uT = time;
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vNl,vSn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=wq.xyz;vNl=position;vSn=normal;');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vNl,vSn;uniform float uLive,uT;float hgt;\n' + NOISE +
          'vec3 relief(vec3 p,vec3 n,float k){vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);return normalize(abs(det)*n-k*sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2));}')
        .replace('#include <color_fragment>', '#include <color_fragment>\nhgt=0.;{vec3 gn=normalize(cross(dFdx(vWp),dFdy(vWp)));' + code + paper + '}');
      if (kind === 'wood') q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=relief(-vViewPosition,normal,' + '1.' + ');');
    };
    mat.customProgramCacheKey = function () { return kind; };
    return mat;
  }
  var stone = rich(new T.MeshStandardMaterial({ roughness: 0.95 }), 'stone'), tiles = rich(new T.MeshStandardMaterial({ roughness: 0.8 }), 'roof');
  var cylG = new T.CylinderGeometry(1, 1.06, 1, 24), coneG = new T.ConeGeometry(1, 1, 24), boxG = new T.BoxGeometry(1, 1, 1);
  var prismShape = new T.Shape(); prismShape.moveTo(-0.5, 0); prismShape.lineTo(0.5, 0); prismShape.lineTo(0, 1); prismShape.closePath();
  var prismG = new T.ExtrudeGeometry(prismShape, { depth: 1, bevelEnabled: false }); prismG.translate(0, 0, -0.5); prismG.rotateY(Math.PI / 2);
  // Після повороту довжина даху йде вздовж x
  build('cyl', cylG, stone); build('cone', coneG, tiles); build('box', boxG, stone); build('prism', prismG, tiles);
  build('tree', new T.ConeGeometry(1, 1, 12), rich(new T.MeshStandardMaterial({ roughness: 1 }), 'tree'));
  build('win', boxG, new T.MeshBasicMaterial({ toneMapped: false, fog: false }));

  /* Скеля, береги й гори: сніг лягає на пологі грані */
  function h3(x, y, z) { var v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); }
  function n3(x, y, z) {
    var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = ease(x - i), b = ease(y - j), c = ease(z - k);
    function m(u, v, t) { return u + (v - u) * t; }
    return m(m(m(h3(i, j, k), h3(i + 1, j, k), a), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c);
  }
  function ridge(x, y, z) { var a = 0, f = 1, g = 0.5; for (var o = 0; o < 4; o++) { a += g * (1 - Math.abs(2 * n3(x * f, y * f, z * f) - 1)); f *= 2.1; g *= 0.5; } return a; }
  var rockMat = rich(new T.MeshStandardMaterial({ roughness: 1 }), 'rock');
  function rocky(geo, move) {
    var p = geo.attributes.position, v = new T.Vector3();
    for (var k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); move(v); p.setXYZ(k, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    var m = new T.Mesh(geo, rockMat); m.receiveShadow = true; world.add(m); return m;
  }
  var crag = rocky(new T.CylinderGeometry(23, 34, 13, 130, 22).rotateY(Math.PI), function (v) {
    var q = ridge(v.x * 0.09 + 5, v.y * 0.16 + 2, v.z * 0.09), out = v.y > 6.4 ? 0 : (q - 0.45) * 8, l = Math.hypot(v.x, v.z) || 1;
    v.x += v.x / l * out; v.z += v.z / l * out; v.y += v.y > 6.4 ? 0 : (n3(v.x * 0.4, 3, v.z * 0.4) - 0.5) * 1.6;
  });
  crag.castShadow = true; crag.position.set(-1, 2.6, CZ); crag.scale.z = 0.62;
  [-1, 1].forEach(function (s) {
    var g = new T.PlaneGeometry(110, 100, 70, 50); g.rotateX(-Math.PI / 2);
    rocky(g, function (v) { v.y = (v.x * s + 55) * 0.075 - 0.9 + n3(v.x * 0.14 + 9 * s, 1, v.z * 0.14) * 1.5; }).position.set(s * 77, 0, -62);
  });
  [[-150, 44, 3], [-225, 74, 11]].forEach(function (r) {
    rocky(new T.PlaneGeometry(640, 1, 230, 22), function (v) {
      var up = v.y + 0.5, h = r[1] * (0.18 + 0.95 * Math.pow(ridge(v.x * 0.012 + r[2], 0.5, r[2]), 1.5)) * (0.42 + 0.58 * ease(Math.abs(v.x) / 150));
      v.y = up * h - 2; v.z = (1 - up) * 60 + ridge(v.x * 0.05, up * 2.4, r[2]) * 22;
    }).position.z = r[0];
  });

  /* М'яке сяйво */
  function glowTex(stops) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function (s) { r.addColorStop(s[0], s[1]); });
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  var soft = glowTex([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.5)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
  function sprite(color, size, opacity, normal) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: soft, color: color, opacity: opacity, transparent: true, depthWrite: false, fog: false, blending: normal ? T.NormalBlending : T.AdditiveBlending }));
    s.scale.set(size, size, 1); return s;
  }
  var lampG = new T.BufferGeometry(); lampG.setAttribute('position', new T.Float32BufferAttribute(lights, 3));
  var lamps = new T.Points(lampG, new T.PointsMaterial({ map: soft, size: 5.4, color: 0xff9238, opacity: 0.62, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  world.add(lamps);
  var halo = sprite(0xff9a50, 74, 0.26); halo.position.set(0, 15, CZ - 12); world.add(halo);

  var mists = [];
  for (i = 0; i < 12; i++) {
    var ms = sprite(0x8fa6dd, 1, between(0.05, 0.13), true);
    ms.scale.set(between(36, 62), between(5, 10), 1); ms.position.set(between(-60, 60), between(1, 3.4), between(-52, -14));
    ms.userData.v = between(0.3, 0.9) * (i % 2 ? 1 : -1); mists.push(ms); world.add(ms);
  }

  /* Озеро з віддзеркаленням */
  var reflection = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType });
  var lake = new T.Mesh(new T.PlaneGeometry(700, 260), new T.ShaderMaterial({
    uniforms: { uT: time, uRefl: { value: reflection.texture }, uRes: { value: new T.Vector2(1, 1) }, uFog: { value: FOG }, uGold: { value: 1 } },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 vW;uniform float uT,uGold;uniform sampler2D uRefl;uniform vec2 uRes;uniform vec3 uFog;\n' + NOISE + [
      'void main(){',
      ' float dist=distance(vW,cameraPosition);vec2 q=vW.xz;',
      ' float a=noise(q*vec2(.55,1.5)+uT*vec2(.25,.5)),b=noise(q*vec2(1.7,4.)-uT*vec2(.3,.55));',
      ' vec2 n=vec2(a-.5,b-.5);vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;',
      ' s+=n*vec2(.018,.05)*clamp(16./dist,.25,1.4);',
      ' vec3 r=texture2D(uRefl,clamp(s,.002,.998)).rgb;',
      ' vec3 v=normalize(cameraPosition-vW);float f=.3+.7*pow(1.-max(v.y,0.),4.);',
      ' vec3 c=mix(vec3(.004,.010,.030),r,f*.92);',
      ' c+=vec3(.75,.85,1.)*smoothstep(.86,1.,noise(q*vec2(2.4,9.)+uT*vec2(.5,.9))*(.55+a*.6))*.05;',
      ' c+=vec3(1.,.55,.15)*uGold*.10*exp(-length((vW.xz-vec2(0.,6.))*vec2(.55,.4)))*(.5+b);',
      ' c=mix(c,uFog*.55,1.-exp(-dist*.0075));',
      ' gl_FragColor=vec4(c,1.);' + OUT + '}'
    ].join('\n')
  }));
  lake.rotation.x = -Math.PI / 2; lake.position.z = -90; world.add(lake);

  /* Сніг */
  var SN = 1700, sp = new Float32Array(SN * 3), sr = new Float32Array(SN);
  for (i = 0; i < SN; i++) { sp[i * 3] = rnd(); sp[i * 3 + 1] = rnd(); sp[i * 3 + 2] = rnd(); sr[i] = rnd(); }
  var snowG = new T.BufferGeometry();
  snowG.setAttribute('position', new T.BufferAttribute(sp, 3)); snowG.setAttribute('aR', new T.BufferAttribute(sr, 1));
  var snowU = { uT: time, uPx: { value: 1 }, uCam: { value: new T.Vector3() } };
  var snow = new T.Points(snowG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: snowU,
    vertexShader: [
      'attribute float aR;uniform float uT,uPx;uniform vec3 uCam;varying float vA;',
      'void main(){vec3 box=vec3(46.,26.,50.);vec3 p=position*box;',
      ' p.y-=uT*(.7+aR*1.1);p.x+=sin(uT*(.3+aR*.5)+aR*40.)*1.3+uT*.35;',
      ' vec3 o=uCam-box*vec3(.5,.42,1.);p=mod(p-o,box)+o;',
      ' vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;',
      ' vA=smoothstep(.6,3.5,d)*smoothstep(50.,18.,d)*(.35+.55*aR)*smoothstep(-.2,1.5,p.y);',
      ' gl_PointSize=min(uPx*(16.+34.*aR*aR)/d,uPx*9.);gl_Position=projectionMatrix*m;}'
    ].join('\n'),
    fragmentShader: 'varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.88,.93,1.,smoothstep(.5,.08,r)*vA);}'
  }));
  snow.frustumCulled = false; world.add(snow);

  /* Свічки в повітрі */
  var CN = 54, candles = [], fp = new Float32Array(CN * 3), fr = new Float32Array(CN);
  for (i = 0; i < CN; i++) {
    var z = between(-34, 7.5), spread = 3.6 + (13 - z) * 0.52, cx;
    do { cx = between(-spread, spread) * 1.15; } while (Math.abs(cx) < 2.6 + (z > 0 ? 1.4 : 0));
    candles.push({ x: cx, y: between(1.7, 6 + (13 - z) * 0.17), z: z, h: between(0.45, 0.85), f: rnd() * 6.28, s: between(0.5, 1.1) });
    fr[i] = rnd();
  }
  var waxG = new T.CylinderGeometry(0.075, 0.085, 1, 10, 6), wp = waxG.attributes.position, wc = new Float32Array(wp.count * 3);
  for (i = 0; i < wp.count; i++) {
    var u = wp.getY(i) + 0.5, k = 0.16 + 0.95 * Math.pow(u, 2.6);
    wc[i * 3] = k * 1.05; wc[i * 3 + 1] = k * 0.74; wc[i * 3 + 2] = k * 0.42;
  }
  waxG.setAttribute('color', new T.BufferAttribute(wc, 3));
  var wax = new T.InstancedMesh(waxG, new T.MeshBasicMaterial({ vertexColors: true }), CN); wax.frustumCulled = false; world.add(wax);
  var flameG = new T.BufferGeometry();
  flameG.setAttribute('position', new T.BufferAttribute(fp, 3)); flameG.setAttribute('aR', new T.BufferAttribute(fr, 1));
  function flameMaterial(big) { return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: time, uPx: snowU.uPx, uBig: { value: big } },
    vertexShader: 'attribute float aR;uniform float uPx,uBig;varying float vR,vF;void main(){vec4 m=viewMatrix*vec4(position,1.);vR=aR;vF=smoothstep(60.,20.,-m.z)*smoothstep(.8,2.5,-m.z);gl_PointSize=min(uBig*uPx*1700./-m.z,uPx*420.);gl_Position=projectionMatrix*m;}',
    fragmentShader: [
      'varying float vR,vF;uniform float uT;void main(){vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.)*2.;',
      ' float fl=.86+.14*sin(uT*(7.+vR*5.)+vR*50.)*sin(uT*3.1+vR*20.);',
      ' vec2 q=p*vec2(13.,6.6);q.x+=sin(uT*5.+vR*30.+q.y*1.6)*.12*max(q.y+.6,0.);q.y-=.1;',
      ' float w=.52*sqrt(max(1.-q.y,0.))*smoothstep(-.95,-.35,q.y);',
      ' float body=smoothstep(w,w*.35,abs(q.x))*step(abs(q.y),1.);',
      ' float r=length(p);float g=(exp(-r*8.)*.9+exp(-r*3.2)*.34)*smoothstep(1.,.5,r)*fl;',
      ' vec3 c=vec3(1.,.55,.18)*g+mix(vec3(1.,.55,.12),vec3(1.,.95,.72),smoothstep(.9,-.4,q.y))*body*1.2;',
      ' gl_FragColor=vec4(c*vF,1.);}'
    ].join('\n')
  }); }
  var flames = new T.Points(flameG, flameMaterial(1));
  flames.frustumCulled = false; world.add(flames);

  // Свічки для інших сцен: свій набір із тим самим воском і полум'ям
  function candleSet(n, big) {
    var w = new T.InstancedMesh(waxG, wax.material, n), g = new T.BufferGeometry(), a = new Float32Array(n * 3), r = new Float32Array(n), q = new T.Object3D();
    for (var j = 0; j < n; j++) r[j] = rnd();
    g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('aR', new T.BufferAttribute(r, 1));
    var f = new T.Points(g, flameMaterial(big || 1)); f.frustumCulled = w.frustumCulled = false;
    return {
      wax: w, flames: f,
      set: function (j, x, y, z, h) { q.position.set(x, y, z); q.scale.set(1, h, 1); q.updateMatrix(); w.setMatrixAt(j, q.matrix); a[j * 3] = x; a[j * 3 + 1] = y + h / 2 + 0.13; a[j * 3 + 2] = z; },
      done: function () { w.instanceMatrix.needsUpdate = true; g.attributes.position.needsUpdate = true; }
    };
  }

  /* Іскри */
  var PN = 700, pp = new Float32Array(PN * 3), pa = new Float32Array(PN), sparks = [], nextSpark = 0;
  for (i = 0; i < PN; i++) { sparks.push({ life: 0, max: 1, v: new T.Vector3() }); pp[i * 3 + 1] = -99; }
  var sparkG = new T.BufferGeometry();
  sparkG.setAttribute('position', new T.BufferAttribute(pp, 3)); sparkG.setAttribute('aA', new T.BufferAttribute(pa, 1));
  var sparkPts = new T.Points(sparkG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: snowU,
    vertexShader: 'attribute float aA;uniform float uPx;varying float vA;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=aA;gl_PointSize=uPx*clamp(150./-m.z,3.,42.)*(.4+aA);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((vec3(1.,.72,.28)*exp(-r*4.)+vec3(1.,.95,.8)*exp(-r*13.))*vA*smoothstep(1.,.7,r),1.);}'
  }));
  sparkPts.frustumCulled = false; world.add(sparkPts);
  function spark(x, y, z, vx, vy, vz, life) {
    var j = nextSpark, s = sparks[j]; nextSpark = (nextSpark + 1) % PN;
    s.life = s.max = life; s.v.set(vx, vy, vz); pp[j * 3] = x; pp[j * 3 + 1] = y; pp[j * 3 + 2] = z;
  }
  function moveSparks(dt) {
    for (var j = 0; j < PN; j++) {
      var s = sparks[j];
      if (s.life <= 0) { pa[j] = 0; continue; }
      s.life -= dt; s.v.multiplyScalar(1 - 1.1 * dt); s.v.y -= 0.7 * dt;
      pp[j * 3] += s.v.x * dt; pp[j * 3 + 1] += s.v.y * dt; pp[j * 3 + 2] += s.v.z * dt;
      pa[j] = Math.max(0, s.life / s.max);
    }
    sparkG.attributes.position.needsUpdate = sparkG.attributes.aA.needsUpdate = true;
  }

  /* Феєрверки: кожен залп рахує відеокарта, ми лише задаємо місце, час і колір */
  var FB = 18, FP = 190, FN = FB * FP, party = false, nextFire = 0, fireAt = 0, rockets = [];
  var fo = new Float32Array(FN * 3), fv = new Float32Array(FN * 3), fc = new Float32Array(FN * 3), ft = new Float32Array(FN), fireG = new T.BufferGeometry();
  for (i = 0; i < FN; i++) ft[i] = -99;
  fireG.setAttribute('position', new T.BufferAttribute(fo, 3)); fireG.setAttribute('aV', new T.BufferAttribute(fv, 3)); fireG.setAttribute('aC', new T.BufferAttribute(fc, 3)); fireG.setAttribute('aT', new T.BufferAttribute(ft, 1));
  var fire = new T.Points(fireG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: snowU,
    vertexShader: 'attribute vec3 aV,aC;attribute float aT;uniform float uT,uPx;varying vec3 vC;void main(){float t=uT-aT;float on=step(0.,t)*step(t,3.4);vec3 p=position+aV*(1.-exp(-1.5*t))/1.5-vec3(0.,1.1*t*t,0.);vec4 m=viewMatrix*vec4(p,1.);float f=exp(-t*1.05)*(1.-smoothstep(2.3,3.4,t))*(.72+.28*sin(uT*34.+aV.x*40.)*smoothstep(.8,1.6,t));vC=mix(vec3(1.,.95,.85),aC,smoothstep(0.,.35,t))*f*on*2.6;gl_PointSize=on*uPx*clamp(1150./-m.z,3.,46.);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*(exp(-r*3.4)+exp(-r*12.))*smoothstep(1.,.7,r),1.);}'
  }));
  fire.frustumCulled = false; world.add(fire);
  var fireLight = new T.PointLight(0xffffff, 0, 120, 1.2); world.add(fireLight);
  var HUE = [[1, 0.72, 0.22], [1, 0.28, 0.2], [0.35, 1, 0.55], [0.42, 0.62, 1], [0.95, 0.45, 1], [1, 0.95, 0.8]];
  function boom(x, y, z) {
    var c = HUE[Math.floor(Math.random() * 6)], c2 = Math.random() < 0.4 ? HUE[Math.floor(Math.random() * 6)] : c, ring = Math.random() < 0.28, power = 17 + Math.random() * 15, b = nextFire * FP; nextFire = (nextFire + 1) % FB;
    for (var j = 0; j < FP; j++) { var k = b + j, u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), q = power * (ring ? 1 : 0.75 + Math.random() * 0.35), h = j % 2 ? c : c2; fo.set([x, y, z], k * 3); fv.set(ring ? [Math.cos(a) * q, Math.sin(a) * q * 0.92, Math.sin(a) * q * 0.4] : [Math.cos(a) * s * q, u * q, Math.sin(a) * s * q], k * 3); fc.set(h, k * 3); ft[k] = time.value; }
    ['position', 'aV', 'aC', 'aT'].forEach(function (n) { fireG.attributes[n].needsUpdate = true; }); fireLight.position.set(x, y, z + 14); fireLight.color.setRGB(c[0], c[1], c[2]); fireLight.intensity = 1500; if (api.onBoom) api.onBoom();
  }
  function moveFire(dt) {
    fireLight.intensity *= Math.exp(-dt * 2.6); if (!party) return; fireAt -= dt;
    if (fireAt <= 0) { fireAt = 0.25 + Math.random() * 0.6; var tall = H > W; rockets.push({ x: (Math.random() - 0.5) * (tall ? 46 : 84), y: 2, z: CZ - 4 - Math.random() * 26, to: 34 + Math.random() * 22, v: 40 }); }
    rockets = rockets.filter(function (r) { r.y += r.v * dt; r.v *= 1 - 0.35 * dt; spark(r.x + (Math.random() - 0.5) * 0.3, r.y, r.z, 0, -2, 0, 0.7); spark(r.x, r.y - 0.4, r.z, 0, -1, 0, 0.5); if (r.y < r.to && r.v > 8) return true; boom(r.x, r.y, r.z); return false; });
  }

  /* Часоворот */
  (function env() {
    var s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1);
    s.add(new T.Mesh(new T.SphereGeometry(20, 16, 10), new T.MeshBasicMaterial({ color: 0x0b1024, side: T.BackSide })));
    [[6, 5, 6, 3, 5, 0.3, 0xffb055, 9], [-7, 4, 4, 1, 7, 3, 0x9db4ff, 3], [0, 9, 0, 8, 0.4, 5, 0xffe2b0, 5], [3, -5, 6, 7, 0.5, 2, 0xff7a28, 4], [-3, 1, 9, 0.6, 5, 0.3, 0xfff4dc, 14], [7, 0, -5, 0.5, 8, 2, 0xff9a4a, 5]].forEach(function (b) {
      var m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(b[6]).multiplyScalar(b[7]) }));
      m.position.set(b[0], b[1], b[2]); m.scale.set(b[3], b[4], b[5]); s.add(m);
    });
    var pm = new T.PMREMGenerator(renderer);
    api.env = pm.fromScene(s, 0.02).texture; pm.dispose();
  })();
  var gold = new T.MeshStandardMaterial({ color: 0xffc04d, metalness: 1, roughness: 0.2, envMap: api.env, envMapIntensity: 1.25, fog: false });
  var oldGold = new T.MeshStandardMaterial({ color: 0xc98a35, metalness: 1, roughness: 0.36, envMap: api.env, envMapIntensity: 1.1, fog: false });
  var glass = new T.MeshPhysicalMaterial({ color: 0xdfeaff, metalness: 0, roughness: 0.04, envMap: api.env, envMapIntensity: 1.7, transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false, clearcoat: 1, fog: false });
  var sandMat = new T.MeshStandardMaterial({ color: 0xffb648, emissive: 0xff8a1c, emissiveIntensity: 0.75, roughness: 0.8, fog: false });

  var turner = new T.Group(), ringA = new T.Group(), ringB = new T.Group(), heart = new T.Group();
  function add(g, geo, mat, x, y, z, rx, ry, rz) {
    var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m;
  }
  function ring(g, r, w, d, studs, marks) {
    var s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); var h = new T.Path(); h.absarc(0, 0, r - w, 0, Math.PI * 2, true); s.holes.push(h);
    var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 72 }); geo.translate(0, 0, -d / 2);
    add(g, geo, gold);
    add(g, new T.TorusGeometry(r, 0.032, 10, 96), oldGold); add(g, new T.TorusGeometry(r - w, 0.024, 10, 96), oldGold);
    for (var k = 0; k < studs; k++) {
      var a = k / studs * Math.PI * 2, big = k % (studs / 4) === 0;
      add(g, big ? new T.OctahedronGeometry(0.085) : marks, big ? gold : oldGold, Math.cos(a) * (r - w / 2), Math.sin(a) * (r - w / 2), d / 2 + 0.02, 0, 0, a);
      add(g, big ? new T.OctahedronGeometry(0.085) : marks, big ? gold : oldGold, Math.cos(a) * (r - w / 2), Math.sin(a) * (r - w / 2), -d / 2 - 0.02, 0, 0, a);
    }
  }
  ring(ringA, 1.62, 0.2, 0.09, 24, new T.BoxGeometry(0.1, 0.026, 0.03));
  ring(ringB, 1.27, 0.14, 0.08, 16, new T.SphereGeometry(0.03, 8, 6));
  [[0, 1.45], [0, -1.45]].forEach(function (p) { add(ringA, new T.CylinderGeometry(0.04, 0.04, 0.34, 10), gold, p[0], p[1]); });
  [[1.12, 0], [-1.12, 0]].forEach(function (p) { add(ringB, new T.CylinderGeometry(0.035, 0.035, 0.5, 10), gold, p[0] * 0.88, 0, 0, 0, 0, Math.PI / 2); });
  add(ringA, new T.TorusGeometry(0.14, 0.035, 10, 28), gold, 0, 1.8);

  var prof = [];
  for (i = 0; i <= 40; i++) { var t = i / 40 * 2 - 1; prof.push(new T.Vector2(0.05 + 0.4 * Math.pow(Math.sin(Math.min(1, Math.abs(t) * 1.02) * Math.PI * 0.62), 1.5), t * 0.72)); }
  add(heart, new T.LatheGeometry(prof, 40), glass);
  [1, -1].forEach(function (s) {
    add(heart, new T.CylinderGeometry(0.5, 0.54, 0.07, 36), gold, 0, s * 0.76);
    add(heart, new T.CylinderGeometry(0.34, 0.5, 0.08, 36), oldGold, 0, s * 0.835, 0, s < 0 ? Math.PI : 0);
    add(heart, new T.SphereGeometry(0.09, 16, 12), gold, 0, s * 0.93);
  });
  for (i = 0; i < 4; i++) {
    var pa4 = i * Math.PI / 2 + 0.4;
    add(heart, new T.CylinderGeometry(0.022, 0.022, 1.5, 8), gold, Math.cos(pa4) * 0.47, 0, Math.sin(pa4) * 0.47);
    add(heart, new T.SphereGeometry(0.05, 10, 8), oldGold, Math.cos(pa4) * 0.47, 0, Math.sin(pa4) * 0.47);
  }
  add(heart, new T.ConeGeometry(0.33, 0.3, 28), sandMat, 0, -0.56);
  add(heart, new T.ConeGeometry(0.25, 0.3, 28), sandMat, 0, 0.27, 0, Math.PI);
  // Піщинки зависли: час стоїть
  var grain = new T.SphereGeometry(0.011, 6, 5);
  for (i = 0; i < 26; i++) add(heart, grain, sandMat, between(-0.02, 0.02) * (1 + i * 0.1), 0.1 - i * 0.02, between(-0.02, 0.02) * (1 + i * 0.1));
  var core = sprite(0xffa640, 2.5, 0.55); heart.add(core);

  ringB.add(heart); ringA.add(ringB); turner.add(ringA); world.add(turner);
  var aura = sprite(0xff9a3a, 8.4, 0.34), lamp = new T.PointLight(0xffb050, 26, 20, 1.8);
  world.add(aura, lamp);

  var shards = [], shardMat = new T.MeshPhysicalMaterial({ color: 0xffbf5a, emissive: 0xff7a10, emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.15, envMap: api.env, envMapIntensity: 2, transparent: true, opacity: 0.86, flatShading: true, side: T.DoubleSide, fog: false });
  for (i = 0; i < 7; i++) {
    var sg = new T.OctahedronGeometry(0.27, 0), q = sg.attributes.position, sk = [between(0.5, 0.9), between(1, 1.75), 0.28];
    for (k = 0; k < q.count; k++) { var hsh = Math.sin(q.getX(k) * 41 + q.getY(k) * 17 + i * 9) * 0.035; q.setXYZ(k, q.getX(k) * sk[0] + hsh, q.getY(k) * sk[1] + hsh, q.getZ(k) * sk[2]); }
    sg.computeVertexNormals();
    var sh = new T.Mesh(sg, shardMat); sh.add(sprite(0xffb450, 0.95, 0.45));
    sh.userData = { a: i / 7 * 6.283, r: between(2.1, 2.55), y: between(-0.9, 0.9), s: between(0.5, 1), to: new T.Vector3([1.5, -9, 9.6, -17, 17, -3, 5.800][i], [32, 24, 22, 18, 20, 15, 26][i], CZ + 4) };
    shards.push(sh); world.add(sh);
  }

  ringA.rotation.y = 0.5;

  /* ================= Карта ================= */
  var ortho = new T.OrthographicCamera(0, 1, 0, 1, -10, 10), inkTex = null;
  var PAPER = [
    'vec4 paper(vec2 uv,vec2 px){vec2 q=px/420.;',
    ' float a=fbm(q*2.+3.),b=fbm(q*7.+11.),f=noise(px*vec2(.9,.05))*.5+noise(px*vec2(.05,.8))*.5,g=noise(px*.75);',
    ' vec3 c=mix(vec3(.93,.835,.635),vec3(.80,.655,.43),smoothstep(.32,.74,a));',
    ' c=mix(c,vec3(.70,.52,.30),smoothstep(.55,.8,b)*.30);c+=(f-.5)*.06+(g-.5)*.045;',
    ' float ring=abs(length(q-vec2(uS.x/420.*.82,.42))-.2-(a-.5)*.03);c=mix(c,vec3(.55,.36,.18),smoothstep(.022,.0,ring)*.20);',
    // згини
    ' for(int i=1;i<uFold;i++){float x=(uv.x-float(i)/float(uFold))*uS.x+(b-.5)*5.;c+=vec3(.11,.10,.08)*exp(-abs(x-2.)*.35)-vec3(.17,.15,.12)*exp(-abs(x+1.5)*.42)-.035*exp(-abs(x)*.03);}',
    ' {float y=(uv.y-.5)*uS.y+(b-.5)*5.;c+=vec3(.11,.10,.08)*exp(-abs(y-2.)*.35)-vec3(.17,.15,.12)*exp(-abs(y+1.5)*.42)-.035*exp(-abs(y)*.03);}',
    ' vec2 e=min(px,uS-px);float d=min(e.x,e.y)+(fbm(px*.045)-.5)*17.+(noise(px*.24)-.5)*4.-5.;',
    ' c=mix(vec3(.17,.085,.035),c,smoothstep(0.,uEdge,d)*.55+smoothstep(0.,uEdge*3.4,d)*.45);',
    ' return vec4(c,smoothstep(-.6,.9,d));}'
  ].join('\n');
  var paperTarget = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 8 });
  var bakeScene = new T.Scene(), bakeMat = new T.ShaderMaterial({
    uniforms: { uS: { value: new T.Vector2(1, 1) }, uFold: { value: 4 }, uEdge: { value: 13 } }, toneMapped: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform vec2 uS;uniform int uFold;uniform float uEdge;\n' + NOISE + PAPER + '\nvoid main(){gl_FragColor=paper(vUv,vUv*uS);}'
  });
  var bakeQuad = new T.Mesh(new T.PlaneGeometry(1, 1), bakeMat); bakeQuad.frustumCulled = false; bakeScene.add(bakeQuad);
  function bake(target, w, h, scale, folds, edge) {
    target.setSize(Math.round(w * scale), Math.round(h * scale));
    bakeMat.uniforms.uS.value.set(w, h); bakeMat.uniforms.uFold.value = folds; bakeMat.uniforms.uEdge.value = edge;
    renderer.setRenderTarget(target); renderer.render(bakeScene, ortho); renderer.setRenderTarget(null);
  }

  var shared = {
    time: time, NOISE: NOISE, rich: rich, sprite: sprite, env: api.env, gold: gold, oldGold: oldGold, shardMat: shardMat, shardGeo: shards[0].geometry, prism: prismG,
    px: snowU.uPx, flameMaterial: flameMaterial, ridge: ridge, rnd: rnd, between: between, ease: ease, clamp: clamp,
    turner: { group: turner, a: ringA, b: ringB, heart: heart, core: core }, skySharp: skySharp, candles: candleSet, spark: spark, paused: function () { return !document.getElementById('modal').hidden; }, plain: rich(new T.MeshStandardMaterial({ roughness: 0.7 }), 'plain')
  };
  var board = new Diorama(shared), rooms = new Rooms(shared), built = {}, room = null, chest = null, page = null, view = 'note', roomCam = new T.PerspectiveCamera(44, 1, 0.1, 600), rp = new T.Vector3(), ra = new T.Vector3(), slot = { x: 0, y: 0 };

  /* ================= Рух ================= */
  var mode = 'home', since = 0, W = 1, H = 1, ready = false, after = null, shake = 0, spin = 0, hud = 90;
  var look = new T.Vector2(), lookTo = new T.Vector2(), pos = new T.Vector3(), aim = new T.Vector3(), tPos = new T.Vector3(0, 3, 6), tScale = 0.8;
  var tmp = new T.Vector3(), obj = new T.Object3D();

  function set(m, cb) { mode = m; since = 0; after = cb || null; }
  function done() { var f = after; after = null; if (f) f(); }

  function moveWorld(dt, t) {
    moveFire(dt);
    var tall = H > W, fly = mode === 'fly' ? since / 2.9 : 0, ask = mode === 'ask' ? ease(since / 1.6) : mode === 'fly' ? 1 : 0;
    look.lerp(lookTo, Math.min(1, dt * 2.5));
    var e = fly * fly * fly;
    pos.set(look.x * 0.9 + Math.sin(t * 0.21) * 0.25, 3.7 - look.y * 0.45 + Math.sin(t * 0.33) * 0.12 + e * 13, 15 - e * 50);
    aim.set(look.x * 2.4, (tall ? 13.5 : 12.4) - look.y * 1.5 + e * 9, CZ);
    if (mode === 'party') { pos.set(look.x * 1.2 + Math.sin(t * 0.15) * 2.4, 5.2 + Math.sin(t * 0.2) * 0.5, 13); aim.set(look.x * 2, tall ? 20 : 17.5, CZ); }
    cam.position.copy(pos); cam.lookAt(aim);
    if (fly) { cam.rotateZ(Math.sin(fly * 5) * 0.05 * fly); cam.fov = cam.userData.fov * (1 + 0.32 * e); cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
    snowU.uCam.value.copy(cam.position);

    // Часоворот
    var burst = mode === 'burst' ? since : ask ? 9 : 0;
    var want = mode === 'burst' ? 15 * ease(since / 1.1) : ask ? 1.6 : 0.5;
    spin += ((want) - spin) * Math.min(1, dt * 3);
    if (mode === 'home') ringA.rotation.y += (0.3 + Math.sin(t * 0.5) * 0.62 - ringA.rotation.y) * Math.min(1, dt * 2); else ringA.rotation.y += dt * spin; ringB.rotation.x += dt * spin * 0.82;
    if (!burst) { ringA.rotation.z = Math.sin(t * 0.5) * 0.14; }
    heart.rotation.x = Math.sin(t * 0.4) * 0.3;
    var tx = tall ? 0 : 5.1, ty = tall ? 6.55 : 4.3;
    tPos.set(tx * ask, 4 + (ty - 4) * ask + Math.sin(t * 0.9) * 0.09, 6 - ask * 1.2);
    if (shake > 0) { shake = Math.max(0, shake - dt); tPos.x += Math.sin(t * 60) * shake * 0.22; }
    tScale = 0.7 * (1 - ask * (tall ? 0.34 : 0.2));
    turner.visible = aura.visible = mode !== 'party'; if (mode === 'party') tPos.y = -40;
    turner.position.copy(tPos); turner.scale.setScalar(tScale);
    var flash = mode === 'burst' ? Math.sin(clamp(since / 1.7, 0, 1) * Math.PI) : 0;
    aura.position.copy(tPos); aura.position.z -= 0.6;
    aura.material.opacity = 0.3 + 0.05 * Math.sin(t * 2.3) + flash * 0.7; aura.scale.setScalar((8.4 + flash * 9) * tScale / 0.7);
    aura.material.color.setHex(shake > 0 ? 0xff3a22 : 0xff9a3a);
    core.material.opacity = 0.5 + 0.08 * Math.sin(t * 3.1) + flash * 0.5;
    lamp.position.copy(tPos); lamp.position.z += 1.4; lamp.intensity = 26 + flash * 160;
    lake.material.uniforms.uGold.value = (1 + flash * 5) * (1 - ask * 0.6);

    // Уламки: кружляють, а після дотику летять до замку
    shards.forEach(function (s, j) {
      var d = s.userData, a = d.a + t * 0.28 * d.s, go = clamp((burst - 0.85 - j * 0.09) / 1.25, 0, 1), g3 = go * go * (3 - 2 * go);
      var wide = 1 + 0.35 * ease(burst / 0.8);
      tmp.set(Math.cos(a) * d.r * wide * tScale, (d.y + Math.sin(t * 0.8 + j) * 0.18) * tScale, Math.sin(a) * d.r * 0.55 * tScale).add(tPos);
      if (go > 0) { tmp.lerp(d.to, g3); tmp.y += Math.sin(go * Math.PI) * (3 + j * 0.7); tmp.x += Math.sin(go * Math.PI) * (j - 3) * 2.2; }
      s.position.copy(tmp); s.visible = go < 1;
      s.rotation.set(t * d.s + j, t * 0.7 * d.s, j); s.scale.setScalar(tScale * (1 + g3 * 2.4));
      if (go > 0 && go < 1) for (var n = 0; n < 3; n++) spark(tmp.x, tmp.y, tmp.z, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, 0.9 + Math.random() * 0.6);
    });
    if (mode === 'burst' && since < 1.5) for (var b = 0; b < 6; b++) {
      var an = Math.random() * 6.283, sp2 = 2 + Math.random() * 4;
      spark(tPos.x + Math.cos(an) * tScale, tPos.y + Math.sin(an) * tScale, tPos.z, Math.cos(an) * sp2, Math.sin(an) * sp2, Math.random() * 3, 0.7 + Math.random());
    }
    if (mode === 'home' && Math.random() < dt * 16) spark(tPos.x + (Math.random() - 0.5) * 3, tPos.y - 1 + Math.random() * 2.4, tPos.z + Math.random(), 0, 0.5, 0, 1.6);
    moveSparks(dt);

    candles.forEach(function (c, j) {
      var y = c.y + Math.sin(t * c.s + c.f) * 0.16, x = c.x + Math.sin(t * 0.3 + c.f) * 0.08;
      obj.position.set(x, y, c.z); obj.scale.set(1, c.h, 1); obj.updateMatrix(); wax.setMatrixAt(j, obj.matrix);
      fp[j * 3] = x; fp[j * 3 + 1] = y + c.h / 2 + 0.13; fp[j * 3 + 2] = c.z;
    });
    wax.instanceMatrix.needsUpdate = true; flameG.attributes.position.needsUpdate = true;
    mists.forEach(function (m) { m.position.x += m.userData.v * dt; if (Math.abs(m.position.x) > 70) m.position.x *= -0.98; });
  }

  var waterClip = [new T.Plane(new T.Vector3(0, 1, 0), 0.05)], noClip = [], reflect = true;
  function drawWorld() {
    renderer.setRenderTarget(softSky); renderer.render(softScene, cam); renderer.setRenderTarget(null);
    if (reflect) {
      sky.material = skyFull;
      mirror.copy(cam, false);
      mirror.position.set(cam.position.x, -cam.position.y, cam.position.z);
      mirror.up.set(0, 1, 0); mirror.lookAt(aim.x, -aim.y, aim.z); mirror.updateMatrixWorld();
      lake.visible = snow.visible = false; renderer.clippingPlanes = waterClip;
      renderer.setRenderTarget(reflection); renderer.clear(); renderer.render(world, mirror); renderer.setRenderTarget(null);
      lake.visible = snow.visible = true; renderer.clippingPlanes = noClip; sky.material = skySharp;
    }
    renderer.render(world, cam);
  }

  /* Кадр. Чіткість не опускаємо нижче 1,5. Якщо зменшення не пришвидшує (наприклад, планшет сам тримає 30 кадрів), повертаємо як було. */
  var last = 0, sum = 0, frames = 0, tier = 0, before = 0, fixed = false, full = ratio;
  function quality(raw) {
    if (fixed || document.hidden || since < 1 || mode === 'burst' || mode === 'fly') { sum = frames = 0; return; }
    if (raw > 200) return;
    sum += raw; frames++;
    if (frames < 100) return;
    var avg = sum / frames; sum = frames = 0;
    if (before && avg > before * 0.88) { tier--; fixed = true; }
    else if (avg > 25 && tier < 2) { before = avg; tier++; }
    else { before = 0; return; }
    ratio = [full, Math.max(1.5, full * 0.85), Math.max(1.5, full * 0.75)][tier]; ratio = Math.min(ratio, full); size();
  }
  function frame(ms) {
    requestAnimationFrame(frame);
    var raw = ms - last, dt = Math.min(0.05, raw / 1000 || 0.016); last = ms;
    quality(raw);
    var k = calm ? 0.15 : 1; time.value += dt * k; since += dt;
    renderer.clear();
    if (mode === 'map') {
      look.lerp(lookTo, Math.min(1, dt * 2.5));
      var st = board.update(since, dt, look, calm);
      if (st.moving || !ready) renderer.shadowMap.needsUpdate = true;
      renderer.render(board.scene, board.cam);
      if (api.onMap) api.onMap(board.screen());
      if (st.ready && !ready) { ready = true; done(); }
      return;
    }
    if (mode === 'room') {
      look.lerp(lookTo, Math.min(1, dt * 2.5)); aimRoom(dt); moveSparks(dt);
      room.update(dt, time.value, view, roomCam, W, H); chest.update(dt, time.value, roomCam, slot); page.update(dt, time.value, roomCam);
      // М'яка частина неба – у меншій текстурі. У погоні тіні не перемальовуємо.
      if (room.sky) { renderer.setRenderTarget(softSky); renderer.render(softScene, roomCam); renderer.setRenderTarget(null); }
      renderer.shadowMap.needsUpdate = room.direct !== view;
      renderer.render(room.scene, roomCam); api.calls = renderer.info.render.calls;
      return;
    }
    moveWorld(dt * k, time.value);
    drawWorld();
    if (mode === 'burst' && since > (calm ? 0.1 : 2.1)) { var cb = after; set('ask'); if (cb) cb(); }
    if (mode === 'fly' && since > (calm ? 0.1 : 2.7)) done();
  }

  // Камера кімнати м'яко переїжджає між видами. Для вертикального екрана свої точки.
  function aimRoom(dt) {
    var t = time.value, v = room.viewAt ? room.viewAt(view, W / H, t, W, H) : room.views[view] || room.views.note, o = !room.viewAt && W < H ? 2 : 0, p = v[o], a = v[o + 1], q = dt < 0 || room.steady === view ? 1 : 1 - Math.exp(-dt * (room.direct === view ? 14 : 2.6)), lk = room.direct === view ? 0 : 1;
    if (room.steady === view) { roomCam.position.set(p[0], p[1], p[2]); roomCam.lookAt(a[0], a[1], a[2]); roomCam.updateMatrixWorld(); rp.copy(roomCam.position); ra.set(a[0], a[1], a[2]); return; }
    rp.x += (p[0] - rp.x) * q; rp.y += (p[1] - rp.y) * q; rp.z += (p[2] - rp.z) * q;
    ra.x += (a[0] - ra.x) * q; ra.y += (a[1] - ra.y) * q; ra.z += (a[2] - ra.z) * q;
    roomCam.position.set(rp.x + lk * (look.x * 0.45 + Math.sin(t * 0.23) * 0.12), rp.y - lk * (look.y * 0.2 - Math.sin(t * 0.31) * 0.06), rp.z);
    roomCam.lookAt(ra.x + lk * look.x * 0.2, ra.y, ra.z); roomCam.updateMatrixWorld();
  }

  function size() {
    W = canvas.clientWidth || window.innerWidth; H = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    var wide = W / H, v = 45;
    if (wide < 1) v = clamp(2 * Math.atan(Math.tan(41 * Math.PI / 360) / wide) * 180 / Math.PI, 45, 66);
    cam.aspect = wide; cam.fov = cam.userData.fov = v; cam.updateProjectionMatrix();
    MOON.set(wide < 1 ? -0.2 : -0.36, wide < 1 ? 0.41 : 0.36, -1).normalize();
    softSky.setSize(Math.round(W * 0.6), Math.round(H * 0.6)); skyU.uRes.value.set(Math.floor(W * ratio), Math.floor(H * ratio));
    roomCam.aspect = wide; roomCam.fov = wide < 1 ? 56 : 44; roomCam.updateProjectionMatrix();
    if (inkTex) board.fit(W, H, hud);
    var rs = Math.min(1.5, 1300 / Math.max(W, H));
    reflection.setSize(Math.round(W * rs), Math.round(H * rs));
    lake.material.uniforms.uRes.value.set(W * ratio, H * ratio);
    snowU.uPx.value = ratio * H / 900 * (45 / v);
  }

  /* Місяць на екрані входу: де він на полотні, туди ставимо кнопку */
  api.moon = function () {
    var c = cam.clone(); c.position.set(0, 3.7, 15); c.lookAt(0, H > W ? 13.5 : 12.4, CZ); c.updateMatrixWorld();
    tmp.copy(MOON).multiplyScalar(100).add(c.position).project(c);
    return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, r: 0.062 * H / (2 * Math.tan(c.fov * Math.PI / 360)) };
  };

  /* Пергамент для сувоїв і вікон */
  api.paperImage = function (w, h) {
    var rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); bake(rt, w, h, 1, 1, 8);
    var buf = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf); rt.dispose();
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0);
    return c.toDataURL('image/png');
  };

  // Малюнок чорнилом лягає на аркуш, над ним стоять моделі.
  api.board = board;
  api.setMap = function (m) {
    hud = m.hud;
    if (m.ink) {
      if (inkTex) inkTex.dispose();
      inkTex = new T.CanvasTexture(m.ink); inkTex.flipY = false; inkTex.anisotropy = 8;
      bake(paperTarget, m.w, m.h, Math.min(1.6, 2400 / Math.max(m.w, m.h)), m.w > m.h ? 4 : 3, 13);
      board.textures(paperTarget.texture, inkTex);
    }
    board.fit(W, H, hud); board.chapter(m.now, m.fast, m.first); renderer.shadowMap.needsUpdate = true;
  };
  api.home = function () { world.add(sparkPts, turner); party = false; set('home'); spin = 0; ringA.rotation.y = 0.3; renderer.shadowMap.needsUpdate = true; };
  api.burst = function (cb) { set('burst', cb); };
  api.wrong = function () { shake = 0.6; };
  api.fly = function (cb) { set('fly', cb); };
  api.openMap = function (cb) { ready = false; set('map', cb); };
  api.layout = size;
  // Наближення до місця на карті, потім кімната розділу
  api.dive = function (n) { board.dive(n - 1); };
  // Дотик по кімнаті: чи не по схованій сторінці
  api.touch = function (x, y) { if (mode !== 'room' || !page || !page.hit(x, y, roomCam, W, H)) return false; page.take(); return true; };
  api.pageSpot = function () { return mode === 'room' && page ? page.spot(roomCam, W, H) : null; };
  api.enter = function (name, first, hidden) {
    if (!chest) chest = rooms.chest();
    room = built[name] = built[name] || rooms[name]();
    if (!page) page = rooms.page();
    room.scene.add(chest.group, chest.gem, sparkPts, page.group); chest.hide(); page.place(hidden && room.page ? room.page : null);
    if (room.enter) room.enter();
    view = first; aimRoom(-1); set('room'); api.room = room; api.chest = chest;
  };
  api.view = function (name, cut) { view = name; if (cut && room) aimRoom(-1); };
  // Нічне небо у феєрверках над замком
  api.party = function () { world.add(sparkPts, turner); if (!party) fireAt = 0; party = true; set('party'); renderer.shadowMap.needsUpdate = true; };
  // Точка екрана в пікселях, куди полетить уламок
  api.slot = function (x, y) { slot.x = x / W * 2 - 1; slot.y = 1 - y / H * 2; };

  window.addEventListener('pointermove', point, { passive: true });
  window.addEventListener('pointerdown', point, { passive: true });
  function point(e) {
    lookTo.set(e.clientX / W * 2 - 1, e.clientY / H * 2 - 1);
  }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () { size(); window.dispatchEvent(new Event('resize')); });

  api.ok = true;
  document.documentElement.classList.add('gl');
  size();
  // Готуємо карту наперед, за завісою, щоб потім не смикалося
  renderer.compile(board.scene, board.cam);
  renderer.shadowMap.needsUpdate = true;
  requestAnimationFrame(frame);
  return api;
})();
