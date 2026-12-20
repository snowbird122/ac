// ===== Audio: synthesized SFX, ambience and original music =====
let AC = null, COMP = null, MASTER = null, MUS = null, SFXB = null, AMBB = null, REV = null, NOISE = null, MUSF = null;
const AUD = { music: 7, sfx: 8, amb: 7, musicOn: true };
function audioUnlock() {
  try {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = new C();
      COMP = AC.createDynamicsCompressor(); COMP.threshold.value = -16; COMP.knee.value = 12; COMP.ratio.value = 4; COMP.attack.value = 0.004; COMP.release.value = 0.2;
      MASTER = AC.createGain(); MASTER.gain.value = 0.9; COMP.connect(MASTER); MASTER.connect(AC.destination);
      // reverb send
      REV = AC.createConvolver(); const len = Math.floor(AC.sampleRate * 2.2), ir = AC.createBuffer(2, len, AC.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      REV.buffer = ir; const rg = AC.createGain(); rg.gain.value = 0.32; REV.connect(rg); rg.connect(COMP);
      MUSF = AC.createBiquadFilter(); MUSF.type = 'lowpass'; MUSF.frequency.value = 12000; MUSF.connect(COMP);
      MUS = AC.createGain(); MUS.connect(MUSF);
      SFXB = AC.createGain(); SFXB.connect(COMP);
      AMBB = AC.createGain(); AMBB.connect(COMP);
      const nl = AC.sampleRate * 2; NOISE = AC.createBuffer(1, nl, AC.sampleRate); const nd = NOISE.getChannelData(0); for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
      applyVolumes(); startAmbience();
    }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
}
function applyVolumes() {
  if (!AC) return;
  const v = x => Math.pow(x / 10, 1.6);
  MUS.gain.setTargetAtTime(AUD.musicOn ? v(AUD.music) * 0.55 : 0, AC.currentTime, 0.1);
  SFXB.gain.setTargetAtTime(v(AUD.sfx) * 0.9, AC.currentTime, 0.05);
  AMBB.gain.setTargetAtTime(v(AUD.amb) * 0.8, AC.currentTime, 0.2);
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
// one oscillator voice
function tone(o) {
  if (!AC) return;
  const t = AC.currentTime + (o.t || 0), d = o.dur || 0.2, at = o.a == null ? 0.005 : o.a, rel = o.r == null ? d : o.r;
  const os = AC.createOscillator(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f, t);
  if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.slide || d));
  if (o.det) os.detune.value = o.det;
  const g = AC.createGain(); const v = o.v == null ? 0.2 : o.v;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at);
  if (o.hold) g.gain.setValueAtTime(v, t + at + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + at + (o.hold || 0) + rel);
  let node = os;
  if (o.lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 0.7; node.connect(f); node = f; }
  node.connect(g); g.connect(o.bus || SFXB);
  if (o.rev) { const s = AC.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(REV); }
  if (o.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibd || 6; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + at + (o.hold || 0) + rel + 0.05); }
  os.start(t); os.stop(t + at + (o.hold || 0) + rel + 0.05);
}
function noise(o) {
  if (!AC) return;
  const t = AC.currentTime + (o.t || 0), d = o.dur || 0.2;
  const s = AC.createBufferSource(); s.buffer = NOISE; s.playbackRate.value = o.rate || 1;
  const f = AC.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 1;
  if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  const g = AC.createGain(); const v = o.v == null ? 0.2 : o.v, at = o.a || 0.005;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(o.bus || SFXB);
  if (o.rev) { const r = AC.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(REV); }
  s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
}
function bell(f, t, v, d) { tone({ f, t, v, dur: d || 0.8, type: 'sine', rev: 0.3 }); tone({ f: f * 2.01, t, v: v * 0.35, dur: (d || 0.8) * 0.6, rev: 0.3 }); tone({ f: f * 3.98, t, v: v * 0.12, dur: (d || 0.8) * 0.3 }); }
function arp(notes, step, v, type, t0) { notes.forEach((m, i) => tone({ f: mtof(m), t: (t0 || 0) + i * step, v: v || 0.14, dur: 0.25, type: type || 'triangle', rev: 0.25 })); }

const SND = {
  blip: () => tone({ f: 940, v: 0.07, dur: 0.05, type: 'triangle' }),
  move: () => tone({ f: 760, v: 0.06, dur: 0.04, type: 'sine' }),
  select: () => { tone({ f: 660, v: 0.1, dur: 0.07, type: 'triangle' }); tone({ f: 990, t: 0.05, v: 0.1, dur: 0.1, type: 'triangle' }); },
  back: () => { tone({ f: 620, v: 0.09, dur: 0.06, type: 'triangle' }); tone({ f: 420, t: 0.05, v: 0.08, dur: 0.1, type: 'triangle' }); },
  open: () => arp([72, 76, 79], 0.045, 0.09, 'triangle'),
  close: () => arp([79, 74, 70], 0.04, 0.07, 'triangle'),
  error: () => { tone({ f: 180, v: 0.12, dur: 0.1, type: 'square', lp: 900 }); tone({ f: 150, t: 0.12, v: 0.12, dur: 0.14, type: 'square', lp: 900 }); },
  pickup: () => { tone({ f: 520, f2: 1040, slide: 0.07, v: 0.16, dur: 0.12, type: 'sine' }); tone({ f: 1560, t: 0.06, v: 0.06, dur: 0.15, rev: 0.4 }); },
  pop: () => { tone({ f: 300, f2: 900, slide: 0.05, v: 0.2, dur: 0.08 }); noise({ f: 3000, v: 0.06, dur: 0.05, q: 0.5 }); },
  rustle: () => { for (let i = 0; i < 5; i++) noise({ t: i * 0.07, f: 2600 + Math.random() * 1500, q: 0.8, v: 0.09, dur: 0.12, ft: 'bandpass' }); },
  thud: () => { tone({ f: 160, f2: 60, slide: 0.12, v: 0.3, dur: 0.16 }); noise({ f: 400, v: 0.08, dur: 0.08, ft: 'lowpass' }); },
  boing: () => tone({ f: 220, f2: 520, slide: 0.15, v: 0.12, dur: 0.22, type: 'triangle', vib: 18, vibd: 30 }),
  dig: () => { noise({ f: 700, f2: 300, v: 0.25, dur: 0.22, ft: 'lowpass' }); tone({ f: 110, f2: 70, v: 0.2, dur: 0.15, t: 0.04 }); noise({ t: 0.1, f: 2500, v: 0.05, dur: 0.15, q: 0.6 }); },
  chop: () => { tone({ f: 240, f2: 120, slide: 0.06, v: 0.3, dur: 0.09, type: 'square', lp: 1200 }); noise({ f: 1800, v: 0.14, dur: 0.07, q: 1.5 }); },
  rock: () => { tone({ f: 1250, v: 0.16, dur: 0.18, type: 'triangle' }); tone({ f: 1890, v: 0.07, dur: 0.12 }); noise({ f: 3500, v: 0.08, dur: 0.05, q: 2 }); },
  swing: () => noise({ f: 500, f2: 2600, v: 0.16, dur: 0.22, q: 1.2 }),
  cast: () => { noise({ f: 900, f2: 3000, v: 0.12, dur: 0.3, q: 1 }); tone({ f: 2200, f2: 1400, v: 0.03, dur: 0.3 }); },
  plop: () => { tone({ f: 700, f2: 180, slide: 0.12, v: 0.2, dur: 0.14 }); noise({ f: 1600, v: 0.07, dur: 0.12, q: 0.8, t: 0.02 }); },
  nibble: () => { tone({ f: 900, f2: 400, slide: 0.06, v: 0.1, dur: 0.07 }); },
  bite: () => { noise({ f: 1200, f2: 500, v: 0.35, dur: 0.4, q: 0.6 }); tone({ f: 260, f2: 90, slide: 0.2, v: 0.28, dur: 0.25 }); },
  splash: () => { noise({ f: 1500, f2: 600, v: 0.25, dur: 0.35, q: 0.5 }); tone({ f: 400, f2: 150, v: 0.12, dur: 0.18 }); },
  catch: () => { arp([72, 76, 79, 84], 0.08, 0.15, 'triangle'); bell(mtof(88), 0.34, 0.13, 1.2); tone({ f: mtof(60), t: 0.32, v: 0.1, dur: 0.6, type: 'sine' }); },
  bigcatch: () => { arp([67, 72, 76, 79, 84, 88], 0.07, 0.15, 'triangle'); [76, 79, 84].forEach(m => bell(mtof(m), 0.46, 0.1, 1.5)); },
  miss: () => { tone({ f: 520, f2: 260, slide: 0.35, v: 0.13, dur: 0.4, type: 'triangle', vib: 9, vibd: 14 }); },
  coins: () => { bell(1318, 0, 0.12, 0.5); bell(1760, 0.07, 0.12, 0.6); noise({ f: 6000, v: 0.05, dur: 0.15, q: 2, ft: 'highpass' }); },
  door: () => { tone({ f: 190, f2: 260, slide: 0.35, v: 0.06, dur: 0.4, type: 'sawtooth', lp: 700 }); tone({ f: 120, f2: 70, t: 0.32, v: 0.22, dur: 0.12 }); },
  bell2: () => { bell(1046, 0, 0.1, 1); bell(1318, 0.15, 0.1, 1.2); },
  water: () => { for (let i = 0; i < 6; i++) noise({ t: i * 0.06, f: 2200 + Math.random() * 2000, v: 0.06, dur: 0.15, q: 1.5 }); },
  weed: () => { noise({ f: 1800, v: 0.14, dur: 0.1, q: 0.7 }); tone({ f: 500, f2: 800, t: 0.06, v: 0.1, dur: 0.08 }); },
  plant: () => { tone({ f: 200, f2: 120, v: 0.2, dur: 0.12 }); noise({ f: 800, v: 0.08, dur: 0.12, ft: 'lowpass' }); arp([84, 88, 91], 0.06, 0.05, 'sine', 0.12); },
  craft: () => { for (let i = 0; i < 4; i++) { tone({ t: i * 0.22, f: 320 + i * 20, f2: 160, slide: 0.05, v: 0.22, dur: 0.08, type: 'square', lp: 1500 }); noise({ t: i * 0.22, f: 2500, v: 0.1, dur: 0.05, q: 2 }); } arp([79, 84, 88, 91], 0.07, 0.1, 'triangle', 0.95); },
  wish: () => { for (let i = 0; i < 10; i++) tone({ t: i * 0.05, f: mtof(84 + [0, 4, 7, 11, 12, 16, 19, 23, 24, 28][i]), v: 0.05, dur: 0.4, rev: 0.6 }); },
  star: () => { tone({ f: 3000, f2: 900, slide: 0.8, v: 0.04, dur: 0.9, rev: 0.6 }); },
  balloonpop: () => { noise({ f: 2500, v: 0.4, dur: 0.12, q: 0.4 }); tone({ f: 900, f2: 300, v: 0.15, dur: 0.1 }); },
  sling: () => tone({ f: 260, f2: 1100, slide: 0.1, v: 0.16, dur: 0.14, type: 'triangle' }),
  buzz: () => { tone({ f: 210, v: 0.08, dur: 1.4, hold: 1.0, type: 'sawtooth', lp: 1300, vib: 30, vibd: 18 }); tone({ f: 233, v: 0.06, dur: 1.4, hold: 1, type: 'sawtooth', lp: 1300, vib: 26, vibd: 15 }); },
  ouch: () => { tone({ f: 700, f2: 300, v: 0.16, dur: 0.3, type: 'square', lp: 2000 }); },
  letter: () => { bell(988, 0, 0.09, 0.6); bell(1319, 0.12, 0.09, 0.9); },
  stamp: () => { tone({ f: 140, f2: 80, v: 0.3, dur: 0.1 }); arp([84, 88, 91, 96], 0.06, 0.09, 'sine', 0.1); },
  sparkle: () => { for (let i = 0; i < 4; i++) tone({ t: i * 0.06 + Math.random() * 0.03, f: 2000 + Math.random() * 2500, v: 0.04, dur: 0.25, rev: 0.5 }); },
  newday: () => { [72, 76, 79, 84].forEach((m, i) => bell(mtof(m), i * 0.18, 0.1, 1.4)); },
  eat: () => { for (let i = 0; i < 3; i++) noise({ t: i * 0.14, f: 1500, v: 0.14, dur: 0.07, q: 1 }); tone({ f: 500, f2: 900, t: 0.45, v: 0.1, dur: 0.15 }); },
  shell: () => { bell(1567, 0, 0.07, 0.5); },
  firework: () => { tone({ f: 400, f2: 1400, slide: 0.6, v: 0.03, dur: 0.6, type: 'triangle' }); noise({ t: 0.6, f: 700, f2: 120, v: 0.35, dur: 0.9, ft: 'lowpass' }); noise({ t: 0.65, f: 4000, v: 0.05, dur: 0.8, q: 0.5 }); },
  hop: () => tone({ f: 300, f2: 600, slide: 0.08, v: 0.08, dur: 0.1, type: 'triangle' }),
  giggle: () => { for (let i = 0; i < 4; i++) tone({ t: i * 0.07, f: 700 + i * 60, v: 0.05, dur: 0.06, type: 'triangle' }); },
};
function sfx(n) { try { if (AC && SND[n]) SND[n](); } catch (e) {} }

// footsteps by surface
let _stepT = 0;
function footstep(surface, run) {
  if (!AC) return;
  const v = run ? 0.06 : 0.04;
  if (surface === 'sand') noise({ f: 1100, v, dur: 0.07, q: 0.6 });
  else if (surface === 'wood') { noise({ f: 900, v: v * 1.1, dur: 0.05, q: 2 }); tone({ f: 180, v: v * 0.8, dur: 0.05 }); }
  else if (surface === 'snow') noise({ f: 700, v: v * 1.4, dur: 0.12, q: 0.5, ft: 'lowpass' });
  else if (surface === 'floor') noise({ f: 2400, v: v * 0.8, dur: 0.04, q: 2 });
  else if (surface === 'water') noise({ f: 700, v: v * 1.6, dur: 0.2, q: 0.4, ft: 'lowpass' });
  else if (surface === 'path') noise({ f: 1500, v: v * 0.9, dur: 0.06, q: 0.9 });
  else noise({ f: 2000, v: v * 0.7, dur: 0.06, q: 0.6 });
}
// villager / NPC babble voice (generic syllable blips)
function babble(ch, pitch, kind) {
  if (!AC) return;
  const c = ch.toLowerCase(); if (!/[a-z]/.test(c)) return;
  const vowel = 'aeiou'.includes(c);
  const base = pitch * (1 + ((c.charCodeAt(0) * 7) % 9 - 4) * 0.035) * (vowel ? 1.06 : 1);
  tone({ f: base, f2: base * (vowel ? 0.92 : 1.08), slide: 0.06, v: 0.075, dur: 0.07, type: kind || 'triangle', lp: 2400, q: 3 });
  tone({ f: base * 2, v: 0.02, dur: 0.05, type: 'sine' });
}

// ---- ambience: continuous loops whose gains follow the scene ----
const AMB = {};
function loopNoise(ft, f, q) { const s = AC.createBufferSource(); s.buffer = NOISE; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = ft; fl.frequency.value = f; fl.Q.value = q || 0.7; const g = AC.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(AMBB); s.start(); return { s, fl, g }; }
function startAmbience() {
  AMB.sea = loopNoise('lowpass', 480); AMB.river = loopNoise('bandpass', 1400, 0.6); AMB.rain = loopNoise('highpass', 900); AMB.wind = loopNoise('bandpass', 380, 1.2);
  AMB.fire = loopNoise('bandpass', 2500, 0.8);
  AMB.t = 0; AMB.bird = 2; AMB.cricket = 0; AMB.crackle = 0;
}
function ambSet(n, v) { if (AMB[n]) AMB[n].g.gain.setTargetAtTime(v, AC.currentTime, 0.4); }
function updateAmbience(dt, env) {
  if (!AC || !AMB.sea) return;
  AMB.t += dt;
  const wave = 0.55 + 0.45 * Math.sin(AMB.t * 0.9) * Math.sin(AMB.t * 0.37 + 1);
  ambSet('sea', env.sea * 0.22 * wave); AMB.sea.fl.frequency.setTargetAtTime(300 + 500 * wave, AC.currentTime, 0.3);
  ambSet('river', env.river * 0.06);
  ambSet('rain', env.rain * 0.12);
  ambSet('wind', env.wind * 0.07); AMB.wind.fl.frequency.setTargetAtTime(300 + 200 * Math.sin(AMB.t * 0.3), AC.currentTime, 0.5);
  ambSet('fire', 0);
  // birds by day
  AMB.bird -= dt;
  if (AMB.bird <= 0) {
    AMB.bird = 1.5 + Math.random() * 4;
    if (env.birds > 0.1) {
      const f = 2200 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4), sp = 0.07 + Math.random() * 0.06;
      for (let i = 0; i < n; i++) tone({ t: i * sp, f: f * (1 + (Math.random() - 0.5) * 0.2), f2: f * (Math.random() < 0.5 ? 1.3 : 0.75), slide: 0.06, v: 0.025 * env.birds, dur: 0.07, bus: AMBB, rev: 0.3 });
    }
  }
  AMB.cricket -= dt;
  if (AMB.cricket <= 0) {
    AMB.cricket = 0.5 + Math.random() * 0.9;
    if (env.crickets > 0.1) { const f = 4200 + Math.random() * 600; for (let i = 0; i < 3; i++) tone({ t: i * 0.05, f, v: 0.012 * env.crickets, dur: 0.035, bus: AMBB }); }
  }
  if (env.fire) { AMB.crackle -= dt; if (AMB.crackle <= 0) { AMB.crackle = 0.05 + Math.random() * 0.3; noise({ f: 2000 + Math.random() * 3000, v: 0.03, dur: 0.03, q: 3, bus: AMBB }); } }
}

// ---- music: original tunes, scale-degree melodies over chord progressions ----
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const deg = (root, d) => root + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
const SONGS = {
  morning: { name: 'Morning Dew', bpm: 92, root: 65, lead: 'marimba', pad: 'pad', perc: 1, swing: 0.08,
    prog: [0, 5, 3, 4, 0, 5, 1, 4],
    mel: ['4 . 2 4 7 _ 6 4', '5 _ 7 . 9 _ 7 5', '3 . 5 7 8 _ 7 5', '6 _ 4 _ . . 1 2', '4 . 2 4 7 _ 9 8', '7 _ 5 7 9 _ 11 9', '8 _ 5 . 3 _ 5 6', '4 _ _ _ . . . .'] },
  noon: { name: 'Noon Stroll', bpm: 112, root: 67, lead: 'pluck', pad: 'arp', perc: 2, swing: 0.12,
    prog: [0, 3, 4, 0, 5, 3, 1, 4],
    mel: ['0 2 4 . 4 . 5 4', '3 . 5 . 7 . 5 3', '4 _ 6 4 1 . 2 3', '4 _ _ . 2 . 0 .', '5 . 7 5 2 . 4 5', '7 . 5 . 3 5 7 8', '8 _ 6 5 3 _ 1 .', '4 . 6 . 8 _ _ .'] },
  afternoon: { name: 'Afternoon Breeze', bpm: 100, root: 74, lead: 'flute', pad: 'arp', perc: 1, swing: 0.1,
    prog: [0, 5, 1, 4, 0, 5, 3, 4],
    mel: ['2 _ 4 . 7 _ 6 _', '5 . 4 . 2 . 4 _', '3 _ 1 3 5 _ 8 _', '6 _ 4 _ _ . . .', '2 _ 4 . 7 _ 9 _', '7 . 9 . 11 _ 9 7', '8 _ 6 _ 5 _ 3 _', '4 _ _ _ . . 6 .'] },
  evening: { name: 'Golden Hour', bpm: 84, root: 63, lead: 'epiano', pad: 'pad', perc: 1, swing: 0.06,
    prog: [0, 5, 3, 1, 0, 5, 3, 4],
    mel: ['4 _ _ 2 4 _ 5 _', '4 _ 2 _ 0 _ . .', '3 _ 5 _ 7 _ 8 7', '5 _ _ _ 4 _ 3 _', '4 _ _ 2 4 _ 7 _', '9 _ 7 _ 5 _ 4 _', '3 _ 5 _ 4 _ 3 _', '2 _ _ _ . . . .'] },
  night: { name: 'Lantern Night', bpm: 76, root: 69, lead: 'bell', pad: 'pad', perc: 0, swing: 0,
    prog: [5, 3, 0, 4, 5, 3, 1, 4],
    mel: ['5 _ 7 _ 9 _ 7 _', '8 _ 7 _ 5 _ 3 _', '4 _ 2 _ 4 _ 7 _', '6 _ _ _ . . . .', '9 _ 11 _ 12 _ 11 9', '8 _ 7 _ 5 _ 7 _', '8 _ 5 _ 3 _ 1 _', '4 _ _ _ . . . .'] },
  late: { name: 'Starlight Hush', bpm: 66, root: 72, lead: 'bell', pad: 'pad', perc: 0, swing: 0,
    prog: [0, 3, 0, 4, 5, 3, 1, 4],
    mel: ['7 _ _ _ 4 _ 2 _', '5 _ _ _ 3 _ . .', '4 _ 2 _ 0 _ 2 _', '1 _ _ _ . . . .', '9 _ _ _ 7 _ 5 _', '8 _ _ _ 7 _ 5 _', '5 _ 3 _ 1 _ 3 _', '4 _ _ _ . . . .'] },
  store: { name: "Bramble's Jingle", bpm: 124, root: 72, lead: 'pluck', pad: 'arp', perc: 2, swing: 0.14,
    prog: [0, 3, 4, 0, 5, 1, 4, 0],
    mel: ['0 2 4 7 . 4 . 2', '3 5 7 . 8 7 5 .', '4 . 6 . 8 6 4 1', '0 _ 4 _ 7 _ . .', '5 . 7 . 9 7 5 2', '1 3 5 . 8 . 5 .', '4 6 8 6 4 . 1 .', '0 _ _ _ . . . .'] },
  museum: { name: 'Quiet Halls', bpm: 66, root: 70, lead: 'bell', pad: 'pad', perc: 0, swing: 0,
    prog: [0, 4, 5, 3, 0, 4, 3, 4],
    mel: ['4 _ _ _ 2 _ _ _', '1 _ _ _ 4 _ _ _', '5 _ _ _ 4 _ 2 _', '3 _ _ _ . . . .', '7 _ _ _ 6 _ 4 _', '6 _ _ _ 8 _ _ _', '5 _ 3 _ 5 _ 7 _', '4 _ _ _ . . . .'] },
  home: { name: 'Cozy Corner', bpm: 88, root: 65, lead: 'epiano', pad: 'arp', perc: 1, swing: 0.1,
    prog: [0, 5, 3, 4, 0, 5, 1, 4],
    mel: ['2 _ 4 _ 5 4 2 _', '0 _ 2 _ 5 _ _ .', '3 _ 5 _ 7 6 5 _', '4 _ _ _ . . . .', '2 _ 4 _ 7 _ 6 5', '4 _ 2 _ 0 _ 2 _', '1 _ 3 _ 5 _ 4 3', '4 _ _ _ . . . .'] },
  title: { name: 'Acorn Cove', bpm: 96, root: 67, lead: 'marimba', pad: 'arp', perc: 1, swing: 0.1,
    prog: [0, 4, 5, 3, 0, 4, 3, 4],
    mel: ['4 . 7 . 6 5 4 2', '4 _ _ . 1 2 4 .', '5 . 7 . 9 _ 7 5', '3 _ _ . 5 4 3 1', '4 . 7 . 9 _ 11 9', '8 _ 7 . 6 _ 4 .', '3 . 5 . 7 . 8 .', '7 _ _ _ . . . .'] },
  festival: { name: 'Harvest Fair', bpm: 118, root: 67, lead: 'pluck', pad: 'arp', perc: 2, swing: 0.16,
    prog: [0, 0, 3, 4, 0, 5, 3, 4],
    mel: ['0 . 4 . 7 . 4 .', '5 . 4 . 2 . 0 .', '3 5 7 5 8 7 5 3', '4 _ 6 _ 8 _ . .', '7 . 9 . 11 . 9 7', '5 . 7 . 9 _ 7 .', '8 7 5 3 5 _ 4 _', '0 _ _ _ . . . .'] },
};
for (const k in SONGS) SONGS[k].bars = SONGS[k].mel.map(s => s.split(' '));
const MUSIC = { cur: null, want: null, next: 0, step: 0, loop: 0, fade: 1 };
function inst(name, m, t, dur, v) {
  const f = mtof(m);
  switch (name) {
    case 'marimba': tone({ f, t, v, dur: 0.45, type: 'sine', rev: 0.25, bus: MUS }); tone({ f: f * 4, t, v: v * 0.18, dur: 0.12, bus: MUS }); tone({ f: f * 10, t, v: v * 0.05, dur: 0.03, bus: MUS }); break;
    case 'pluck': tone({ f, t, v, dur: 0.35 + dur * 0.3, type: 'triangle', rev: 0.25, bus: MUS, lp: 3500 }); tone({ f: f * 2, t, v: v * 0.25, dur: 0.15, bus: MUS }); break;
    case 'flute': tone({ f, t, v: v * 0.9, a: 0.05, hold: Math.max(0.02, dur - 0.1), dur: 0.25, type: 'sine', vib: 5, vibd: 4, rev: 0.4, bus: MUS }); tone({ f: f * 2, t, v: v * 0.12, a: 0.05, hold: Math.max(0.02, dur - 0.1), dur: 0.2, type: 'triangle', bus: MUS, lp: 2500 }); break;
    case 'epiano': tone({ f, t, v, dur: 0.9 + dur * 0.4, type: 'sine', rev: 0.3, bus: MUS }); tone({ f: f * 2, t, v: v * 0.3, dur: 0.4, type: 'sine', bus: MUS }); tone({ f: f * 3, t, v: v * 0.06, dur: 0.12, type: 'triangle', bus: MUS }); break;
    case 'bell': tone({ f, t, v: v * 0.9, dur: 1.4 + dur * 0.4, type: 'sine', rev: 0.5, bus: MUS }); tone({ f: f * 2.76, t, v: v * 0.18, dur: 0.6, bus: MUS, rev: 0.4 }); tone({ f: f * 5.4, t, v: v * 0.05, dur: 0.25, bus: MUS }); break;
    case 'bass': tone({ f, t, v, dur: Math.max(0.25, dur), type: 'triangle', lp: 600, bus: MUS }); tone({ f, t, v: v * 0.6, dur: Math.max(0.2, dur * 0.9), type: 'sine', bus: MUS }); break;
    case 'pad': [0, 7].forEach(dt => tone({ f: f, det: dt - 3.5, t, v: v * 0.5, a: 0.4, hold: Math.max(0.05, dur - 0.5), dur: 0.8, type: 'triangle', lp: 1100, rev: 0.6, bus: MUS })); break;
    case 'guitar': tone({ f, t, v: v * 0.9, dur: 0.5 + dur * 0.5, type: 'triangle', rev: 0.3, bus: MUS, lp: 2600 }); tone({ f: f * 2, t, v: v * 0.3, dur: 0.25, type: 'sawtooth', bus: MUS, lp: 1800 }); tone({ f: f * 3, t, v: v * 0.08, dur: 0.1, bus: MUS }); break;
    case 'arpn': tone({ f, t, v, dur: 0.3, type: 'sine', rev: 0.35, bus: MUS }); break;
  }
}
function drum(kind, t, v) {
  if (kind === 'kick') tone({ f: 120, f2: 45, slide: 0.12, t, v: v * 0.5, dur: 0.18, bus: MUS });
  else if (kind === 'shaker') noise({ t, f: 7000, v: v * 0.06, dur: 0.05, q: 0.8, ft: 'highpass', bus: MUS });
  else if (kind === 'rim') { noise({ t, f: 1800, v: v * 0.1, dur: 0.04, q: 4, bus: MUS }); tone({ f: 800, t, v: v * 0.05, dur: 0.03, type: 'triangle', bus: MUS }); }
}
function setMusic(name) { MUSIC.want = name; }
function updateMusic(dt, raining) {
  if (!AC || AC.state !== 'running') return;
  MUSF.frequency.setTargetAtTime(raining ? 1800 : 12000, AC.currentTime, 0.8);
  if (MUSIC.want !== MUSIC.cur) {
    if (!MUSIC.cur) { MUSIC.cur = MUSIC.want; MUSIC.step = 0; MUSIC.loop = 0; MUSIC.next = AC.currentTime + 0.1; }
    else if (MUSIC.step % 8 === 0) { MUSIC.fade -= dt * 1.6; if (MUSIC.fade <= 0) { MUSIC.cur = MUSIC.want; MUSIC.step = 0; MUSIC.loop = 0; MUSIC.fade = 1; MUSIC.next = AC.currentTime + 0.25; } }
  } else MUSIC.fade = Math.min(1, MUSIC.fade + dt);
  const S = SONGS[MUSIC.cur]; if (!S) return;
  const e8 = 60 / S.bpm / 2;
  while (MUSIC.next < AC.currentTime + 0.3) {
    const st = MUSIC.step, bar = Math.floor(st / 8) % 8, pos = st % 8, t0 = MUSIC.next - AC.currentTime;
    const t = t0 + (pos % 2 ? S.swing * e8 : 0);
    const fv = MUSIC.fade, loop = MUSIC.loop;
    const chordRoot = S.prog[bar];
    // melody (skips every 3rd loop's first half to breathe)
    const breathe = loop % 3 === 2 && bar < 4;
    const tok = S.bars[bar][pos];
    if (!breathe && tok !== '.' && tok !== '_') {
      let len = 1; while (pos + len < 8 && S.bars[bar][pos + len] === '_') len++;
      const oct = loop % 4 === 1 ? 12 : 0;
      inst(S.lead, deg(S.root, +tok) + oct, t, len * e8, 0.11 * fv);
      if (loop % 4 === 3) inst('arpn', deg(S.root, +tok) + 12, t + e8 * 0.5, e8, 0.03 * fv);
    }
    // bass
    if (pos === 0) inst('bass', deg(S.root - 24, chordRoot), t, e8 * 3, 0.13 * fv);
    if (pos === 4) inst('bass', deg(S.root - 24, chordRoot + 4), t, e8 * 2, 0.09 * fv);
    if (S.perc === 2 && pos === 6) inst('bass', deg(S.root - 24, chordRoot + 2), t, e8, 0.07 * fv);
    // harmony
    if (S.pad === 'pad' && pos === 0) [0, 2, 4].forEach(d => inst('pad', deg(S.root - 12, chordRoot + d), t, e8 * 8, 0.05 * fv));
    if (S.pad === 'arp') { const d = [0, 2, 4, 2, 7, 4, 2, 4][pos]; inst('arpn', deg(S.root - 12, chordRoot + d), t, e8, 0.035 * fv); }
    // percussion
    if (!raining && S.perc >= 1) { if (pos % 2 === 1) drum('shaker', t, fv); if (S.perc === 2 && (pos === 2 || pos === 6)) drum('rim', t, fv); if (S.perc === 2 && (pos === 0 || pos === 4)) drum('kick', t, fv * 0.8); }
    MUSIC.step++; if (MUSIC.step % 64 === 0) MUSIC.loop++;
    MUSIC.next += e8;
  }
}
