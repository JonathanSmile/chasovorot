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
