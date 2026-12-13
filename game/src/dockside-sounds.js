// Little synthesized dockside sounds — no audio files, just oscillators
// doing their best impression of water, wood and a singing line.
// Everything is created lazily on the first user gesture, as browsers insist.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const now = ac.currentTime;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain || 0.08, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function splashNoise(dur, gain) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { tone(300, 0.35, 'sine', 0.05, 900); },          // line whistling out
  plop() { splashNoise(0.18, 0.16); tone(180, 0.12, 'sine', 0.06, 90); },
  nibble() { tone(660, 0.07, 'triangle', 0.05); },
  bite() { tone(880, 0.12, 'triangle', 0.1); setTimeout(() => tone(1174, 0.16, 'triangle', 0.1), 90); },
  hook() { tone(220, 0.2, 'sawtooth', 0.05, 440); splashNoise(0.25, 0.12); },
  reelTick() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.015); },
  strain() { tone(1200, 0.25, 'sine', 0.04, 1700); },       // line singing tight
  snap() { tone(900, 0.3, 'sawtooth', 0.09, 120); splashNoise(0.3, 0.14); },
  landed() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.09), i * 110)); },
  coin() { tone(1568, 0.1, 'square', 0.05); setTimeout(() => tone(2093, 0.18, 'square', 0.05), 70); },
  denied() { tone(196, 0.2, 'triangle', 0.07, 147); },
  bell() { tone(1046, 0.8, 'sine', 0.07); tone(1568, 0.6, 'sine', 0.03); },
};
