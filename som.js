// sons feitos na hora (sem arquivos): tique do relógio, bolha ao revelar, acorde da maioria e o "uó" do peixe do contra
(function (G) {
  var AC = G.AudioContext || G.webkitAudioContext, ctx = null, S = { on: true };
  function c() { if (!AC) return null; if (!ctx) try { ctx = new AC(); } catch (e) { return null; } if (ctx.state !== 'running') ctx.resume().catch(function () { }); return ctx; }
  function tom(f, d, tipo, vol, ini, f2) { var x = c(); if (!x || !S.on) return; var t = x.currentTime + (ini || 0), o = x.createOscillator(), g = x.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + d + .05); }
  S.sfx = function (n) {
    if (n === 'tic') tom(1250, .06, 'square', .05);
    else if (n === 'bolha') { tom(420, .16, 'sine', .22, 0, 980); }
    else if (n === 'resp') tom(880, .12, 'triangle', .12);
    else if (n === 'vez') { tom(523, .18, 'triangle', .18); tom(784, .3, 'triangle', .18, .12); }
    else if (n === 'maioria') { [523, 659, 784, 1047].forEach(function (f, i) { tom(f, .5, 'triangle', .16, i * .09); }); }
    else if (n === 'empate') { tom(440, .25, 'square', .07); tom(415, .35, 'square', .07, .22); }
    else if (n === 'contra') { tom(392, .3, 'sawtooth', .09, 0, 330); tom(330, .55, 'sawtooth', .09, .28, 196); }
    else if (n === 'fim') { [392, 523, 659, 784, 659, 1047].forEach(function (f, i) { tom(f, .45, 'triangle', .17, i * .14); }); }
  };
  S.acorda = function () { c(); };
  ['keydown', 'pointerdown', 'click', 'touchend'].forEach(function (t) { G.addEventListener(t, S.acorda); });
  G.SOM = S;
})(window);
