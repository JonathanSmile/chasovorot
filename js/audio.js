// Звуки створюються кодом, без аудіофайлів. Вмикаються лише після першого дотику.
var Sound = (function () {
  var ctx = null, master = null;

  function unlock() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = State.data.muted ? 0 : 0.5;
        master.connect(ctx.destination);
        wind();
      }
      // Після блокування екрана iPad ставить звук на паузу.
      if (ctx.state !== 'running') ctx.resume().catch(function () {});
    } catch (e) { ctx = null; }
  }
  ['touchend', 'click', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  });

  function tone(freq, at, len, vol, type) {
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + 0.05);
  }

  function rustle(len, vol) {
    var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * (0.4 + 0.6 * Math.random());
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.6;
    g.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start();
  }

  // Вітер над озером: тихий фон, поки триває гра
  function wind() {
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), v = 0, i;
    for (i = 0; i < n; i++) { v = v * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = v * 7; }
    for (i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ctx.sampleRate;
    f.type = 'lowpass'; f.frequency.value = 480; g.gain.value = 0.1;
    l.frequency.value = 0.09; lg.gain.value = 210; l.connect(lg); lg.connect(f.frequency); l.start();
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }

  function whoosh(len, vol) {
    var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), t = ctx.currentTime;
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / n), 2);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(1900, t + len * 0.75); f.frequency.exponentialRampToValueAtTime(500, t + len);
    g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start();
  }

  var sounds = {
    snitch: function () { [2093, 2637, 3136].forEach(function (f, i) { tone(f, i * 0.05, 0.4, 0.09); }); whoosh(0.4, 0.35); },
    hit: function () { tone(70, 0, 0.35, 0.5); tone(48, 0.03, 0.5, 0.4, 'triangle'); whoosh(0.3, 0.6); },
    glow: function () { [880, 1175, 1760].forEach(function (f, i) { tone(f, i * 0.09, 0.8, 0.09); }); },
    cold: function () { [220, 208, 196, 175].forEach(function (f, i) { tone(f, i * 0.16, 0.9, 0.14, 'triangle'); }); whoosh(1.6, 0.5); },
    bell: function () { [[98, 0.5, 4.5], [196, 0.28, 3.6], [233, 0.2, 2.8], [294, 0.16, 2.2], [392, 0.14, 1.8], [523, 0.07, 1.1]].forEach(function (p) { tone(p[0], 0, p[2], p[1]); }); },
    boom: function () { tone(52 + Math.random() * 16, 0, 0.6, 0.22); whoosh(0.5, 0.22); },
    swap: function () { tone(520, 0, 0.08, 0.1, 'triangle'); },
    brew: function () { [330, 440, 554].forEach(function (f, i) { tone(f + Math.random() * 20, i * 0.05, 0.3, 0.1); }); tone(140, 0.02, 0.25, 0.16); },
    hope: function () { [392, 494, 587, 784, 988, 1175].forEach(function (f, i) { tone(f, i * 0.24, 2.8, 0.1); }); },
    coin: function () { tone(1568, 0, 0.12, 0.12, 'triangle'); tone(2093, 0.07, 0.35, 0.12, 'triangle'); },
    right: function () { [659, 880, 1319].forEach(function (f, i) { tone(f, i * 0.08, 0.5, 0.14); }); },
    hum: function () { [98, 110, 92].forEach(function (f, i) { tone(f, i * 0.22, 0.34, 0.3, 'triangle'); tone(f * 2.01, i * 0.22, 0.3, 0.1, 'sawtooth'); }); },
    drum: function () { for (var i = 0; i < 26; i++) tone(74 + (i % 2) * 6, i * 0.085, 0.13, 0.1 + i * 0.008); },
    fanfare: function () { [[392, 0], [523, 0.16], [659, 0.32], [784, 0.48], [1047, 0.72]].forEach(function (n) { tone(n[0], n[1], 1.3, 0.16, 'triangle'); tone(n[0] / 2, n[1], 1.3, 0.12); }); whoosh(1.6, 0.5); },
    thud: function () { tone(62, 0, 0.4, 0.5); tone(98, 0.01, 0.16, 0.3, 'triangle'); },
    chest: function () { tone(140, 0, 0.1, 0.3, 'square'); tone(180, 0.18, 0.1, 0.25, 'square'); whoosh(1.9, 0.5); [523, 659, 784, 988, 1319, 1568].forEach(function (f, i) { tone(f, 0.75 + i * 0.12, 1.5, 0.12); }); },
    burst: function () { whoosh(2.2, 0.9); for (var i = 0; i < 16; i++) tone([784, 988, 1175, 1568, 1976, 2349][i % 6], 0.7 + i * 0.075, 0.9, 0.07); },
    fly: function () { whoosh(3, 1.1); [262, 330, 392, 523].forEach(function (f, i) { tone(f, i * 0.35, 2.6, 0.12); }); },
    ink: function () { rustle(1.6, 0.35); [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, 0.5 + i * 0.22, 1.6, 0.06); }); },
    tap: function () { tone(420, 0, 0.09, 0.15, 'triangle'); },
    paper: function () { rustle(0.7, 0.5); },
    wrong: function () { tone(196, 0, 0.25, 0.25, 'triangle'); tone(165, 0.14, 0.35, 0.25, 'triangle'); },
    magic: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.11, 0.9, 0.18); }); },
    step: function () { tone(110, 0, 0.07, 0.2); }
  };

  return {
    play: function (name) {
      if (!ctx || State.data.muted) return;
      try { sounds[name](); } catch (e) { /* без звуку гра теж працює */ }
    },
    toggle: function () {
      State.data.muted = !State.data.muted;
      State.save();
      if (master) master.gain.value = State.data.muted ? 0 : 0.5;
    }
  };
})();
