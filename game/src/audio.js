// Tiny procedural sound effects for Lantern Rock: every sound is synthesized with
// the Web Audio API at play time, so the game ships no audio files at all.
// Sounds are created lazily on the first user gesture (browsers require one).

let audioCtx = null;
let muted = false;

/** Create (or reuse) the shared AudioContext after a user gesture. */
export function ensureAudio() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

/** One oscillator note with a quick attack and an exponential fade. */
function tone(ctx, freq, startAt, dur, type, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(vol, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + dur + 0.05);
}

/** A short burst of filtered noise, for rain-like or thunder-like sounds. */
function noiseBurst(ctx, startAt, dur, vol, cutoff) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, startAt);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(startAt);
}

/** Named effects the game triggers: click, pickup, unlock, pour, strike, thunder. */
export function playSfx(name) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (name === 'click') {
    tone(ctx, 660, now, 0.07, 'triangle', 0.12);
  } else if (name === 'pickup') {
    tone(ctx, 523, now, 0.12, 'sine', 0.16);
    tone(ctx, 784, now + 0.09, 0.18, 'sine', 0.16);
  } else if (name === 'unlock') {
    tone(ctx, 180, now, 0.1, 'square', 0.1);
    tone(ctx, 392, now + 0.12, 0.14, 'triangle', 0.14);
    tone(ctx, 587, now + 0.24, 0.2, 'triangle', 0.12);
  } else if (name === 'pour') {
    noiseBurst(ctx, now, 0.5, 0.08, 900);
  } else if (name === 'strike') {
    noiseBurst(ctx, now, 0.12, 0.16, 3200);
    tone(ctx, 880, now + 0.05, 0.3, 'sine', 0.14);
    tone(ctx, 1318, now + 0.18, 0.5, 'sine', 0.12);
  } else if (name === 'thunder') {
    noiseBurst(ctx, now, 1.4, 0.22, 220);
  } else if (name === 'win') {
    [523, 659, 784, 1046].forEach((f, i) => tone(ctx, f, now + i * 0.14, 0.5, 'sine', 0.15));
  } else if (name === 'step') {
    tone(ctx, 140, now, 0.05, 'sine', 0.05);
  }
}
