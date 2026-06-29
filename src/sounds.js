// C-major pentatonic across three octaves — any letter combo stays pleasant.
const NOTE_HZ = [
  261.63, 293.66, 329.63, 392.0, 440.0,
  523.25, 587.33, 659.25, 783.99, 880.0,
  1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
  2093.0, 2349.32, 2637.02, 3135.96, 3520.0,
  3920.0, 4153.0, 4698.64, 5274.04, 5873.33, 7040.0,
];

let ctx = null;

function letterIndex(letter) {
  const code = letter.toLowerCase().charCodeAt(0) - 97;
  return code >= 0 && code <= 25 ? code : 0;
}

export function initSounds() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
  }

  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  return true;
}

export function playNote(letter) {
  if (!initSounds() || !ctx) return;

  const index = letterIndex(letter);
  const freq = NOTE_HZ[index];
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(0.5, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.5);
}

export function isSoundAvailable() {
  return Boolean(window.AudioContext || window.webkitAudioContext);
}
