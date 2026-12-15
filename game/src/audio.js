// audio.js — the wing at night, synthesized: wax thunk, trustee buzz, UV hum,
// music-box ambience. No audio files; everything is WebAudio oscillators and noise.

let ctx = null;
let master = null;
let muted = false;
let ambientTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  startMusicBox();
}

export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ctx || muted) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master); src.start();
}

// Sealing a find: filtered thump + sine drop, then a soft chime by streak.
export function waxThunk(streak = 0) {
  noiseBurst(0.12, 0.5, 420);
  tone(150, 0.22, 'sine', 0.42, 62);
  tone(880 + Math.min(streak, 6) * 90, 0.35, 'triangle', 0.12, null, 0.05);
}

// A false accusation: the trustee's sawtooth buzz.
export function trusteeBuzz() { tone(140, 0.32, 'sawtooth', 0.16, 96); tone(147, 0.32, 'sawtooth', 0.1, 101); }

// The UV loupe hums while it sweeps.
export function uvHum() { tone(118, 0.9, 'sine', 0.07); tone(236, 0.9, 'sine', 0.035); }

// Work certified: a four-note clear motif in minor pentatonic.
export function certifiedMotif() {
  [440, 523.25, 659.25, 880].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, null, i * 0.14));
  noiseBurst(0.2, 0.35, 300);
}

export function stampSlam() { noiseBurst(0.18, 0.65, 260); tone(90, 0.4, 'sine', 0.5, 45); }

function startMusicBox() {
  const scale = [440, 523.25, 587.33, 659.25, 783.99, 880];
  let step = 0;
  const play = () => {
    if (!muted && Math.random() > 0.35) {
      const f = scale[(step * 2 + Math.floor(Math.random() * 3)) % scale.length];
      tone(f, 1.4, 'sine', 0.028);
      tone(f * 2, 0.7, 'sine', 0.008);
    }
    step++;
    ambientTimer = setTimeout(play, 1150 + Math.random() * 700);
  };
  play();
}
