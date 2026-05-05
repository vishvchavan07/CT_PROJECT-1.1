// Web Audio API — all sounds synthesised, zero external files

let _ctx = null;

function ctx() {
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

function sweep(fromHz, toHz, type, duration, volume) {
  try {
    const c    = ctx();
    const osc  = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, c.currentTime);
    if (fromHz !== toHz)
      osc.frequency.linearRampToValueAtTime(toHz, c.currentTime + duration);
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.linearRampToValueAtTime(0, c.currentTime + duration);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration + 0.02);
  } catch (_) { /* AudioContext blocked – silent fail */ }
}

// 200 Hz → 50 Hz sawtooth whoosh, 0.5 s
export const playWhoosh   = () => sweep(200, 50,  'sawtooth',  0.5,  0.22);

// 300 Hz → 200 Hz sine pop, 0.12 s
export const playBoing    = () => sweep(300, 200, 'sine',      0.12, 0.11);

// Ascending 80 Hz → 400 Hz sine, 0.5 s
export const playRestore  = () => sweep(80,  400, 'sine',      0.5,  0.18);

// Descending 440 Hz → 80 Hz triangle, 0.8 s (wormhole open)
export const playWormhole = () => sweep(440, 80,  'triangle',  0.8,  0.22);
