// THE LAST LIGHTHOUSE — sound, synthesized live: no audio files, no network.
// A click, a chime when a puzzle step lands, a foghorn when the beam answers.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playTake() {
  tone(440, 0.09, 'sine', 0.14);
  tone(660, 0.12, 'sine', 0.12, 0.07);
}

export function playChime() {
  tone(523, 0.35, 'sine', 0.16);
  tone(659, 0.35, 'sine', 0.14, 0.1);
  tone(784, 0.5, 'sine', 0.14, 0.2);
}

export function playDenied() {
  tone(180, 0.16, 'square', 0.07);
}

export function playFoghorn() {
  tone(98, 1.6, 'sawtooth', 0.1);
  tone(147, 1.6, 'sine', 0.08, 0.05);
}

export function playRainLoop() {
  // A soft filtered-noise bed, built once; the storm never leaves the pier.
  if (muted) return;
  const ac = audioContext();
  if (!ac || ac._rainStarted) return;
  ac._rainStarted = true;
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06;
    data[i] = last * 0.5;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = ac.createGain();
  g.gain.value = 0.05;
  src.connect(g);
  g.connect(ac.destination);
  src.start();
}
