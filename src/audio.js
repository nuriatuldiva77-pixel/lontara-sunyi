// Audio sintetis (tanpa file) memakai Web Audio API
let ctx, master, vol = 0.6, ambientOn = false;
let storyMode = null;
let storyNodes = [];
let storyTimers = [];

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = vol;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setVolume(v) {
  vol = v;
  if (master) master.gain.value = v;
}

function tone(f, d = 0.2, type = 'sine', g = 0.2, when = 0) {
  const c = ac();
  const o = c.createOscillator();
  const a = c.createGain();
  o.type = type;
  o.frequency.value = f;
  const t0 = c.currentTime + when;
  a.gain.setValueAtTime(0.0001, t0);
  a.gain.linearRampToValueAtTime(g, t0 + 0.01);
  a.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(a);
  a.connect(master);
  o.start(t0);
  o.stop(t0 + d + 0.05);
}

export const sfx = {
  tone,
  click: () => tone(520, 0.08, 'triangle', 0.12),
  pick: () => { tone(660, 0.15, 'sine', 0.2); tone(990, 0.28, 'sine', 0.15, 0.08); },
  ok: () => { tone(587, 0.15, 'triangle', 0.18); tone(880, 0.25, 'triangle', 0.18, 0.1); },
  bad: () => tone(150, 0.3, 'sawtooth', 0.1),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, 'triangle', 0.18, i * 0.12)),
  drum: (l = 0) => {
    const f = [110, 140, 170, 210][l % 4];
    tone(f, 0.3, 'sine', 0.5);
    tone(f * 2, 0.08, 'square', 0.05);
  }
};

export function startAmbient() {
  if (ambientOn) return;
  ambientOn = true;
  const c = ac();
  [110, 164.8, 220].forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.value = 0.025;
    lfo.frequency.value = 0.05 + i * 0.03;
    lg.gain.value = 0.015;
    lfo.connect(lg);
    lg.connect(g.gain);
    o.connect(g);
    g.connect(master);
    o.start();
    lfo.start();
  });
}

function createPinkNoiseBuffer(c, seconds = 4) {
  const length = Math.floor(c.sampleRate * seconds);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const out = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
    b6 = white * 0.115926;
  }
  return buffer;
}

export function stopStoryAmbient() {
  storyMode = null;
  storyTimers.forEach((id) => clearTimeout(id));
  storyTimers = [];

  const activeBatch = [...storyNodes];
  storyNodes = [];

  activeBatch.forEach(({ gain, stoppables }) => {
    if (gain && ctx) {
      try {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
      } catch (_) {}
    }

    stoppables.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch (_) {}
      try {
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch (_) {}
    });
  });
}

// Pudarkan suara latar cerita perlahan (hujan -> ombak) tanpa memotongnya mendadak.
export function fadeOutStoryAmbient(sec = 2.5) {
  storyMode = null;
  storyTimers.forEach((id) => clearTimeout(id));
  storyTimers = [];
  const batch = [...storyNodes];
  storyNodes = [];
  batch.forEach(({ gain, stoppables }) => {
    if (gain && ctx) {
      try {
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + sec);
      } catch (_) {}
    }
    setTimeout(() => stoppables.forEach((n) => {
      try { if (typeof n.stop === 'function') n.stop(); } catch (_) {}
      try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (_) {}
    }), sec * 1000 + 100);
  });
}

// Derit kayu kapal sesekali (hanya untuk adegan di atas kapal)
function scheduleCreak() {
  const id = setTimeout(() => {
    if (storyMode !== 'waves') return;
    const c = ac(), t0 = c.currentTime;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'sawtooth';
    const base = 75 + Math.random() * 45;
    o.frequency.setValueAtTime(base, t0);
    o.frequency.linearRampToValueAtTime(base * (0.8 + Math.random() * 0.5), t0 + 0.9);
    f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = 4;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + 1.1);
    scheduleCreak();
  }, 2500 + Math.random() * 4000);
  storyTimers.push(id);
}

export function startRain() {
  if (storyMode === 'rain') return;
  stopStoryAmbient();
  storyMode = 'rain';

  const c = ac();
  const now = c.currentTime;

  const src = c.createBufferSource();
  src.buffer = createPinkNoiseBuffer(c, 4);
  src.loop = true;

  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1150;
  filter.Q.value = 0.65;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.45, now + 0.5);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(now);

  storyNodes.push({
    gain,
    stoppables: [src, filter, gain]
  });
}

export function startCalmWaves({ ship = false, fadeIn = 0.8 } = {}) {
  if (storyMode === 'waves') return;
  stopStoryAmbient();
  storyMode = 'waves';

  const c = ac();
  const now = c.currentTime;
  const buffer = createPinkNoiseBuffer(c, 6);

  const surfSrc = c.createBufferSource();
  surfSrc.buffer = buffer;
  surfSrc.loop = true;

  const surfFilter = c.createBiquadFilter();
  surfFilter.type = 'bandpass';
  surfFilter.frequency.value = 780;
  surfFilter.Q.value = 0.55;

  const surfGain = c.createGain();
  surfGain.gain.setValueAtTime(0.1, now);

  const swellSrc = c.createBufferSource();
  swellSrc.buffer = buffer;
  swellSrc.loop = true;

  const swellFilter = c.createBiquadFilter();
  swellFilter.type = 'lowpass';
  swellFilter.frequency.value = 210;
  swellFilter.Q.value = 0.9;

  const swellGain = c.createGain();
  swellGain.gain.setValueAtTime(0.22, now);

  // bus: fade-in halus; di atas kapal ombaknya lebih terasa
  const bus = c.createGain();
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.exponentialRampToValueAtTime(ship ? 1.7 : 1, now + Math.max(0.1, fadeIn));
  bus.connect(master);

  const lfo = c.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.133;

  const filterMod = c.createGain();
  filterMod.gain.value = 420;
  lfo.connect(filterMod);
  filterMod.connect(surfFilter.frequency);

  const surfMod = c.createGain();
  surfMod.gain.value = 0.24;
  lfo.connect(surfMod);
  surfMod.connect(surfGain.gain);

  const swellMod = c.createGain();
  swellMod.gain.value = 0.16;
  lfo.connect(swellMod);
  swellMod.connect(swellGain.gain);

  surfSrc.connect(surfFilter);
  surfFilter.connect(surfGain);
  surfGain.connect(bus);

  swellSrc.connect(swellFilter);
  swellFilter.connect(swellGain);
  swellGain.connect(bus);

  surfSrc.start(now);
  swellSrc.start(now);
  lfo.start(now);

  storyNodes.push({
    gain: bus,
    stoppables: [
      surfSrc, surfFilter, surfGain, surfMod,
      swellSrc, swellFilter, swellGain, swellMod,
      lfo, filterMod, bus
    ]
  });
  if (ship) scheduleCreak();
}

// ---------- Efek suara yang mengikuti teks dialog (dipicu lewat properti `snd` pada baris dialog) ----------
function noiseHit(dur, type, freq, q, g, when = 0) {
  const c = ac(), t0 = c.currentTime + when;
  const src = c.createBufferSource();
  src.buffer = createPinkNoiseBuffer(c, Math.max(1, Math.ceil(dur)));
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const a = c.createGain();
  a.gain.setValueAtTime(0.0001, t0);
  a.gain.linearRampToValueAtTime(g, t0 + Math.min(0.25, dur / 3));
  a.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(a); a.connect(master);
  src.start(t0); src.stop(t0 + dur + 0.05);
}
function glide(f0, f1, dur, type, g, when = 0) {
  const c = ac(), t0 = c.currentTime + when;
  const o = c.createOscillator(), a = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.linearRampToValueAtTime(f1, t0 + dur);
  a.gain.setValueAtTime(0.0001, t0);
  a.gain.linearRampToValueAtTime(g, t0 + 0.03);
  a.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(a); a.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

const CUES = {
  ting: () => { tone(1568, 1.2, 'sine', 0.12); tone(2093, 0.9, 'sine', 0.06, 0.03); },
  shine: () => [784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.9, 'sine', 0.07, i * 0.11)),
  knock: () => [0, 0.2, 0.4].forEach((t) => tone(150, 0.12, 'square', 0.08, t)),
  creak: () => glide(110, 80, 0.9, 'sawtooth', 0.05),
  // ombak + lonceng kapal (Pinisi, Losari)
  waves: () => { noiseHit(3.4, 'bandpass', 700, 0.5, 0.35); noiseHit(3.4, 'lowpass', 200, 0.9, 0.4, 0.1); tone(880, 1.4, 'sine', 0.05, 0.6); },
  // Dum... tak... dum... tak...
  drum: () => [0, 0.5, 1.0, 1.5].forEach((t, i) => { if (i % 2 === 0) tone(105, 0.4, 'sine', 0.5, t); else { tone(210, 0.18, 'triangle', 0.35, t); noiseHit(0.12, 'highpass', 2500, 0.7, 0.12, t); } }),
  // logam badik dalam kaca
  clink: () => { tone(2400, 0.6, 'triangle', 0.08); tone(3600, 0.4, 'sine', 0.05, 0.02); },
  blade: () => { noiseHit(0.6, 'highpass', 5000, 0.8, 0.12); glide(2600, 4200, 0.5, 'sine', 0.05); },
  // naskah lontar bergemerisik, lalu Tik... tik... tik...
  scroll: () => noiseHit(1.1, 'bandpass', 3200, 0.7, 0.14),
  tick: () => [0, 0.55, 1.1].forEach((t) => tone(1900, 0.05, 'square', 0.07, t)),
  door: () => { noiseHit(2.2, 'lowpass', 150, 0.8, 0.5); glide(70, 55, 2.0, 'sawtooth', 0.05); },
  // kokok ayam jantan
  rooster: () => { glide(420, 800, 0.22, 'square', 0.05); glide(800, 560, 0.12, 'square', 0.05, 0.26); glide(560, 980, 0.3, 'square', 0.05, 0.42); glide(980, 320, 0.6, 'square', 0.05, 0.78); },
  // kuah coto mendidih
  sizzle: () => { noiseHit(2.2, 'highpass', 4200, 0.6, 0.1); [0.2, 0.6, 1.0, 1.4].forEach((t) => tone(300 + t * 100, 0.1, 'sine', 0.04, t)); },
  gong: () => { tone(98, 3, 'sine', 0.35); tone(147, 2.4, 'sine', 0.15); tone(196, 1.8, 'sine', 0.08); }
};
export function cue(name) {
  try { if (name && CUES[name]) CUES[name](); } catch (_) { /* abaikan */ }
}
