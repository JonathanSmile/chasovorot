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

  var sounds = {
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
