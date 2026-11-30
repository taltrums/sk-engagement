/* Everything you hear is synthesised in the browser (no recordings):
   a shehnai duo (lead + sur drone) in Raag Brindavani Sarang, the noon raag, over tanpura and a dholak keeping keharwa,
   plus temple bells, ghungroo and diya sounds. */

import { TUNE } from '../config.js';

let ac = null, out = null, music = null, sfx = null, drums = null, wet = null, tuneBus = null;
let lead = null, sur = null, timer = 0, on = false;
let segEvents = null, segStart = 0, segLen = 0, idx = 0, lastF = 0;
const listeners = new Set();
const playing = () => on && (mode === 'tune' && tuneEl ? !tuneEl.paused : !!ac && ac.state === 'running');
const emit = () => listeners.forEach(f => f(playing()));

/* iPhones mute web audio when the ring/silent switch is on. Ask for the "playback" audio session
   (Safari 17+), or on older iOS keep a silent <audio> loop running, which does the same thing. */
const isIOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
let silentEl = null;
function silentWav() {
  const rate = 8000, n = 4000, bytes = n * 2, b = new Uint8Array(44 + bytes), dv = new DataView(b.buffer);
  const w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); w(8, 'WAVE'); w(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true);
  dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, bytes, true);
  let str = ''; for (let i = 0; i < b.length; i++) str += String.fromCharCode(b[i]);
  return 'data:audio/wav;base64,' + btoa(str);
}
function unlockSession() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { /* not offered */ }
  if (isIOS) {
    try {
      if (!silentEl) { silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); }
      if (silentEl.paused) { const p = silentEl.play(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { /* ignore */ }
  }
}
function resume() {
  if (!ac) return;
  try { const r = ac.resume(); if (r && r.then) r.then(emit, () => {}); } catch (e) { /* ignore */ }
}

const SA = 293.66; // Sa = D4
const hz = s => SA * 2 ** (s / 12);
const SW = { 'P,': -5, 'n,': -2, 'N,': -1, S: 0, R: 2, M: 5, P: 7, n: 10, N: 11, "S'": 12, "R'": 14, "M'": 17 };
const UP = { 'N,': 'S', S: 'R', R: 'M', M: 'P', P: 'n', n: "S'", N: "S'", "S'": "R'", "R'": "M'" };
const SPB = 0.6; // one matra

/* ---------- the score ---------- */
const ALAAP = [
  ['n,', .4], ['S', 2.0, .22], ['R', .7], ['M', .45], ['R', 1.2, .16], [null, .25],
  ['M', .45], ['P', .5], ['N', .6], ["S'", 2.0, .2], ['n', .45], ['P', .9, .12], ['M', .45], ['R', .7], ['S', 2.2, .2], [null, .6]
];
const GAT = [
  [['R', 1], ['M', 1], ['P', 1.5], ['N', .5], ["S'", 2], ['n', .5], ['P', .5], ['M', 1]],
  [['R', 1], ['M', .5], ['R', .5], ['S', 1], ['N,', 1], ['S', 3], [null, 1]],
  [['M', .5], ['P', .5], ['N', 1], ["S'", 1], ["R'", 1], ["S'", .5], ['n', .5], ['P', 1], ['M', 1], ['P', 1]],
  [['n', .5], ['P', .5], ['M', 1], ['R', 1], ['M', .5], ['R', .5], ['S', 3], [null, 1]],
  [['M', 1], ['P', 1], ['N', 1], ["S'", 1], ["S'", .5], ["R'", .5], ["S'", 1], ['N', 1], ["S'", 1]],
  [["R'", 1], ["M'", 1], ["R'", .5], ["S'", .5], ['n', 1], ['P', 3], [null, 1]],
  [['N', .5], ["S'", .5], ["R'", 1], ["S'", 1], ['n', .5], ['P', .5], ['M', 1], ['P', 1], ['n', 1], ['P', 1]],
  [['M', 1], ['R', 1], ['P', .5], ['M', .5], ['R', 1], ['S', 3], [null, .5], ['N,', .5]]
];
/* keharwa, 8 matras: dha ge na ti | na ka dhi na */
const KEHARWA = [[0, 'dha', 1], [1, 'ge', .7], [2, 'na', .8], [3, 'ti', .6], [3.5, 'ge', .35], [4, 'na', .8], [5, 'ka', .6], [6, 'dhi', .9], [7, 'na', .8], [7.5, 'ti', .4]];
const FILL = [[0, 'dha', 1], [1, 'ge', .7], [2, 'na', .8], [3, 'ti', .6], [4, 'na', .8], [5, 'ka', .6], [6, 'tr', .55], [6.25, 'tr', .5], [6.5, 'tr', .6], [6.75, 'tr', .7], [7, 'dha', 1]];

function melody(list, secs) {
  const ev = [];
  let t = 0, prev = null;
  for (const [sw, d0, gl] of list) {
    const d = secs ? d0 : d0 * SPB;
    if (sw === null) ev.push({ t, k: 'rest' });
    else {
      const kan = d >= 1.1 && prev !== null && UP[sw] ? SW[UP[sw]] : null;
      ev.push({ t, k: 'note', s: SW[sw], d, kan, glide: gl || (d < .4 ? .018 : .05) });
    }
    prev = sw; t += d;
  }
  return [ev, t];
}

function buildSegments() {
  const [aMel, aLen] = melody(ALAAP, true);
  const alaap = [...aMel];
  for (let t = 0, i = 0; t < aLen - .3; t += .62, i++) alaap.push({ t, k: 'tan', s: [-17, -12, -12, -24][i % 4] });
  [[aLen - .6, .5], [aLen - .45, .55], [aLen - .3, .62], [aLen - .15, .7]].forEach(([t, v]) => alaap.push({ t, k: 'drum', kind: 'tr', v }));
  alaap.sort((a, b) => a.t - b.t);

  const [gMel, gLen] = melody(GAT.flat(), false);
  const gat = [...gMel];
  const cycles = Math.round(gLen / (8 * SPB));
  for (let c = 0; c < cycles; c++) {
    const pat = c % 4 === 3 ? FILL : KEHARWA;
    pat.forEach(([b, kind, v]) => gat.push({ t: (c * 8 + b) * SPB + (Math.random() - .5) * .012, k: 'drum', kind, v }));
  }
  for (let t = 0, i = 0; t < gLen - .05; t += SPB, i++) gat.push({ t, k: 'tan', s: [-17, -12, -12, -24][i % 4] });
  gat.sort((a, b) => a.t - b.t);
  return { alaap: [alaap, aLen], gat: [gat, gLen] };
}
let SEG = null;

/* ---------- instruments ---------- */
let reedWave = null, noiseBuf = null;

function makeNoise(c) {
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function makeReed(c) {
  const amps = [0, .5, 1, .9, .74, .66, .55, .46, .4, .34, .28, .24, .2, .17, .14, .12, .1, .085, .07, .06, .05, .04, .034, .028];
  const real = new Float32Array(amps.length), imag = new Float32Array(amps);
  return c.createPeriodicWave(real, imag);
}
function softClip() {
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); }
  return curve;
}
function impulse(c, sec, decay) {
  const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return b;
}

/* a shehnai voice: reedy wave, gentle overdrive, nasal formants, breath noise, vibrato on the detune */
function voice(c, dest, level, lowpass, highpass) {
  const osc = c.createOscillator(); osc.setPeriodicWave(reedWave);
  const vib = c.createOscillator(); vib.frequency.value = 5.6;
  const vibAmt = c.createGain(); vibAmt.gain.value = 0;
  vib.connect(vibAmt); vibAmt.connect(osc.detune);
  const pre = c.createGain(); pre.gain.value = 1.5;
  const sh = c.createWaveShaper(); sh.curve = softClip(); sh.oversample = '2x';
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = highpass; hp.Q.value = .7;
  const f1 = c.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 1150; f1.Q.value = 1.3; f1.gain.value = 8;
  const f2 = c.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2750; f2.Q.value = 1.8; f2.gain.value = 5;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lowpass; lp.Q.value = .5;
  const env = c.createGain(); env.gain.value = 0;
  osc.connect(pre); pre.connect(sh); sh.connect(hp); hp.connect(f1); f1.connect(f2); f2.connect(lp); lp.connect(env);
  const nz = c.createBufferSource(); nz.buffer = noiseBuf; nz.loop = true;
  const nbp = c.createBiquadFilter(); nbp.type = 'bandpass'; nbp.frequency.value = 2300; nbp.Q.value = .8;
  const ng = c.createGain(); ng.gain.value = .05;
  nz.connect(nbp); nbp.connect(ng); ng.connect(env);
  const lv = c.createGain(); lv.gain.value = level;
  env.connect(lv); lv.connect(dest);
  osc.start(); vib.start(); nz.start();
  return { osc, env, vibAmt };
}

function noiseHit(c, t, freq, gain, dur, type, dest) {
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = 1.1;
  const g = c.createGain();
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + .02);
}
function bass(c, t, v, up, dest) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  if (up) { o.frequency.setValueAtTime(76, t); o.frequency.linearRampToValueAtTime(104, t + .24); }
  else { o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(70, t + .12); }
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7 * v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + (up ? .55 : .34));
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + .6);
  noiseHit(c, t, 900, .1 * v, .025, 'lowpass', dest);
}
function ring(c, t, v, dest) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(615, t); o.frequency.exponentialRampToValueAtTime(565, t + .12);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.28 * v, t + .002); g.gain.exponentialRampToValueAtTime(.001, t + .2);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + .22);
  noiseHit(c, t, 3400, .2 * v, .05, 'bandpass', dest);
}
function drum(c, t, kind, v, dest) {
  if (kind === 'dha') { bass(c, t, v, false, dest); ring(c, t, v, dest); }
  else if (kind === 'dhi') { bass(c, t, v, true, dest); ring(c, t, v * .8, dest); }
  else if (kind === 'ge') bass(c, t, v, false, dest);
  else if (kind === 'na') ring(c, t, v, dest);
  else if (kind === 'ti') noiseHit(c, t, 2600, .3 * v, .04, 'bandpass', dest);
  else if (kind === 'ka') noiseHit(c, t, 1300, .34 * v, .035, 'bandpass', dest);
  else if (kind === 'tr') noiseHit(c, t, 3000, .26 * v, .03, 'bandpass', dest);
}
function pluck(c, t, F, dest) {
  const o1 = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
  o1.type = o2.type = 'sawtooth'; o1.frequency.value = F; o2.frequency.value = F * 1.0035;
  lp.type = 'lowpass'; lp.Q.value = 2.2; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(650, t + 1.7);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.045, t + .01); g.gain.exponentialRampToValueAtTime(.0006, t + 3);
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(dest);
  o1.start(t); o2.start(t); o1.stop(t + 3.05); o2.stop(t + 3.05);
}

/* one lead note: meend (glides), kan (grace notes), re-articulation and vibrato on long notes */
function playNote(e, t, v) {
  const env = v.env.gain, fr = v.osc.frequency, vib = v.vibAmt.gain;
  vib.cancelScheduledValues(t); vib.setTargetAtTime(0, t, .03);
  if (e.k === 'rest') { env.setTargetAtTime(0, t, .05); lastF = 0; return; }
  const F = hz(e.s);
  if (!lastF) {
    fr.setValueAtTime(e.kan != null ? hz(e.kan) : F, t);
    if (e.kan != null) fr.setTargetAtTime(F, t + .07, .016);
    env.setTargetAtTime(.92, t, .04);
  } else {
    if (e.kan != null) { fr.setTargetAtTime(hz(e.kan), Math.max(0, t - .02), .01); fr.setTargetAtTime(F, t + .06, .016); }
    else fr.setTargetAtTime(F, t, e.glide);
    if (Math.abs(F - lastF) < 1) { env.setTargetAtTime(.4, Math.max(0, t - .04), .012); env.setTargetAtTime(.92, t + .005, .02); }
    else env.setTargetAtTime(.92, t, .04);
  }
  if (e.d >= .85) { vib.setTargetAtTime(15, t + .3, .16); env.setTargetAtTime(1, t + .25, e.d * .45); }
  lastF = F;
}

function fire(c, e, t, nodes) {
  if (e.k === 'note' || e.k === 'rest') playNote(e, t, nodes.lead);
  else if (e.k === 'drum') drum(c, t, e.kind, e.v, nodes.drums);
  else if (e.k === 'tan') pluck(c, t, hz(e.s), nodes.music);
}

/* the mixer: music and effects share a little reverb, a compressor keeps it all polite */
function graph(c, dest) {
  reedWave = makeReed(c);
  noiseBuf = makeNoise(c);
  /* glue compressor, make-up gain and a limiter, so it is full and loud on a phone speaker without clipping */
  const lim = c.createDynamicsCompressor();
  lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
  lim.connect(dest);
  const make = c.createGain(); make.gain.value = 1.7; make.connect(lim);
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = .005; comp.release.value = .22;
  comp.connect(make);
  const o = c.createGain(); o.gain.value = 1; o.connect(comp);
  const rv = c.createConvolver(); rv.buffer = impulse(c, 2.4, 2.6);
  const rvg = c.createGain(); rvg.gain.value = .3; rv.connect(rvg); rvg.connect(o);
  const m = c.createGain(); m.gain.value = 0; m.connect(o); m.connect(rv);
  const d = c.createGain(); d.gain.value = .55; d.connect(m);
  const fxb = c.createGain(); fxb.gain.value = .85; fxb.connect(o); fxb.connect(rv);
  const ld = voice(c, m, .25, 5400, 210);
  const sr = voice(c, m, .06, 2600, 110);
  sr.osc.frequency.value = hz(-12);
  /* the couple's tune is already mixed and mastered: it only passes the limiter */
  const tb = c.createGain(); tb.gain.value = 1; tb.connect(lim);
  return { out: o, music: m, drums: d, sfx: fxb, lead: ld, sur: sr, tune: tb };
}

function ensure() {
  unlockSession();
  if (ac) { if (ac.state !== 'running') resume(); return ac; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ac = new AC({ latencyHint: 'playback' });
  } catch (e) {
    try { ac = new AC(); } catch (x) { ac = null; return null; }
  }
  try {
    const n = graph(ac, ac.destination);
    out = n.out; music = n.music; drums = n.drums; sfx = n.sfx; lead = n.lead; sur = n.sur; tuneBus = n.tune;
    ac.onstatechange = emit;
    resume();
  } catch (e) { ac = null; }
  return ac;
}

/* if the phone suspended or interrupted the sound, the next tap anywhere brings it back */
if (typeof document !== 'undefined') {
  const kick = () => { if (on && ac && ac.state !== 'running') { unlockSession(); resume(); } };
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, kick, { capture: true, passive: true }));
}

function sched() {
  const horizon = ac.currentTime + .4;
  for (;;) {
    if (idx >= segEvents.length) { segStart += segLen; [segEvents, segLen] = SEG.gat; idx = 0; }
    const e = segEvents[idx], t = segStart + e.t;
    if (t > horizon) break;
    if (t >= ac.currentTime - .05) fire(ac, e, t, { lead, drums, music });
    idx++;
  }
}

/* ---------- the couple's tune: a seamless loop played through web audio ----------
   The file holds the 2-beat pickup, then 12 bars; after the first pass it loops the 12 bars. */
let mode = 'idle', tuneState = 'idle', tuneBytes = null, tuneBuf = null, tuneSrc = null, tuneGain = null, tuneWait = 0;

export function preloadTune() {
  if (!TUNE || TUNE.element || tuneState !== 'idle' || typeof fetch === 'undefined') return;
  tuneState = 'loading';
  fetch(`${import.meta.env.BASE_URL}${TUNE.file}`)
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then(b => { tuneBytes = b; tuneState = 'ready'; if (on && (mode === 'wait' || mode === 'shehnai')) { if (mode === 'shehnai') quietShehnai(); beginTune(); } })
    .catch(() => { tuneState = 'failed'; if (on && mode === 'wait') beginShehnai(); });
}

function decodeTune() {
  if (tuneBuf) return Promise.resolve(tuneBuf);
  return new Promise((res, rej) => {
    try { const p = ac.decodeAudioData(tuneBytes.slice(0), res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); }
  }).then(b => { tuneBuf = b; return b; });
}

function beginTune() {
  mode = 'tune'; clearTimeout(tuneWait);
  decodeTune().then(buf => {
    if (!on || mode !== 'tune') return;
    const now = ac.currentTime;
    tuneGain = ac.createGain();
    tuneGain.gain.setValueAtTime(.0001, now); tuneGain.gain.exponentialRampToValueAtTime(.95, now + .2);
    tuneGain.connect(tuneBus);
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true; src.loopStart = TUNE.loopStart; src.loopEnd = TUNE.loopEnd;
    src.connect(tuneGain); src.start(now + .02, 0);
    tuneSrc = src; emit();
  }).catch(() => { if (on && mode === 'tune') playTuneElement(); });
}

/* phones that can't decode the file in web audio play the m4a copy through an <audio> element instead */
let tuneEl = null;
function playTuneElement() {
  try {
    if (!tuneEl) {
      tuneEl = new Audio(`${import.meta.env.BASE_URL}${TUNE.element ? TUNE.file : TUNE.file.replace(/\.wav$/, '.m4a')}`);
      tuneEl.loop = true; tuneEl.preload = 'auto'; tuneEl.setAttribute('playsinline', '');
      if (TUNE.loopEnd) tuneEl.addEventListener('timeupdate', () => { if (tuneEl.currentTime >= TUNE.loopEnd - .05) tuneEl.currentTime = TUNE.loopStart; });
    }
    try { tuneEl.currentTime = 0; } catch (e) { /* not loaded yet */ }
    tuneEl.onplaying = emit; tuneEl.onpause = emit;
    const p = tuneEl.play();
    if (p && p.catch) p.catch(() => { tuneState = 'failed'; if (on) beginShehnai(); });
    mode = 'tune'; emit();
  } catch (e) { tuneState = 'failed'; if (on) beginShehnai(); }
}
function quietShehnai() {
  clearInterval(timer);
  const now = ac.currentTime;
  music.gain.cancelScheduledValues(now); music.gain.setTargetAtTime(0, now, .2);
  lead.env.gain.cancelScheduledValues(now); lead.env.gain.setTargetAtTime(0, now + .4, .05);
  sur.env.gain.cancelScheduledValues(now); sur.env.gain.setTargetAtTime(0, now + .4, .05);
}

function beginShehnai() {
  mode = 'shehnai'; clearTimeout(tuneWait);
  if (!SEG) SEG = buildSegments();
  const now = ac.currentTime;
  [segEvents, segLen] = SEG.alaap; idx = 0; segStart = now + .35; lastF = 0;
  lead.env.gain.cancelScheduledValues(now); lead.env.gain.setValueAtTime(0, now);
  sur.env.gain.cancelScheduledValues(now); sur.env.gain.setTargetAtTime(.85, now + .2, .9);
  music.gain.cancelScheduledValues(now); music.gain.setTargetAtTime(.7, now, .4);
  clearInterval(timer); timer = setInterval(sched, 90); sched();
  emit();
}

export function startMusic() {
  if (!ensure()) { on = false; emit(); return; }
  if (on) { emit(); return; }
  on = true;
  if (TUNE && TUNE.element && tuneState !== 'failed') { playTuneElement(); emit(); return; }
  if (TUNE && tuneState !== 'failed') {
    if (tuneBytes) beginTune();
    else {
      /* still downloading: wait a little for the tune, then fall back to the shehnai */
      mode = 'wait'; preloadTune();
      clearTimeout(tuneWait); tuneWait = setTimeout(() => { if (on && mode === 'wait') beginShehnai(); }, 2500);
    }
  } else beginShehnai();
  emit();
}

export function stopMusic() {
  if (!on) return;
  on = false; clearInterval(timer); clearTimeout(tuneWait);
  if (ac) {
    const now = ac.currentTime;
    music.gain.cancelScheduledValues(now); music.gain.setTargetAtTime(0, now, .15);
    lead.env.gain.cancelScheduledValues(now); lead.env.gain.setTargetAtTime(0, now + .5, .05);
    sur.env.gain.cancelScheduledValues(now); sur.env.gain.setTargetAtTime(0, now + .5, .05);
    if (tuneSrc) {
      const g = tuneGain, s2 = tuneSrc;
      g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), now); g.gain.exponentialRampToValueAtTime(.0001, now + .35);
      try { s2.stop(now + .4); } catch (e) { /* ignore */ }
      tuneSrc = null; tuneGain = null;
    }
    if (tuneEl) { try { tuneEl.pause(); } catch (e) { /* ignore */ } }
  }
  mode = 'idle';
  if (silentEl) { try { silentEl.pause(); } catch (e) { /* ignore */ } }
  emit();
}

export const musicMode = () => mode;
export const musicOn = () => playing();
export const musicWanted = () => on;
export const onMusic = f => { listeners.add(f); return () => listeners.delete(f); };

/* ---------- sound effects ---------- */
function bellAt(c, t, base, gain, dest) {
  const P = [[.5, .22, 3.8], [1, 1, 3.4], [1.003, .5, 3.4], [2.02, .5, 2.4], [2.76, .38, 1.9], [4.07, .22, 1.3], [5.4, .15, .95], [6.8, .1, .6]];
  P.forEach(([r, a, d]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = base * r;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(a * gain, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05);
  });
  noiseHit(c, t, 5200, gain * .35, .03, 'highpass', dest);
}

export function ringBell(pitch = 1) {
  if (!ensure()) return;
  bellAt(ac, ac.currentTime + .01, 640 * pitch, .2, sfx);
}

export function jingle() {
  if (!ensure()) return;
  const t0 = ac.currentTime + .01;
  for (let i = 0; i < 6; i++) {
    const t = t0 + Math.random() * .14, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = 3000 + Math.random() * 2600;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.045, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .16 + Math.random() * .12);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + .32);
  }
  noiseHit(ac, t0, 7000, .05, .12, 'highpass', sfx);
}

export function lightSfx(step = 0) {
  if (!ensure()) return;
  const t = ac.currentTime + .01;
  const s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(1600, t + .22);
  const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
  s.connect(f); f.connect(g); g.connect(sfx); s.start(t); s.stop(t + .35);
  const notes = [0, 2, 5, 7, 12];
  bellAt(ac, t + .07, hz(notes[step % 5] + 24), .05, sfx);
}

export function blessSfx() {
  if (!ensure()) return;
  const t = ac.currentTime + .02;
  [0, 7, 12, 19].forEach((s, i) => bellAt(ac, t + i * .14, hz(s + 12), .06, sfx));
}

/* for tests: render the first `secs` seconds offline and return the samples */
export async function renderOffline(secs = 20) {
  const c = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100);
  const n = graph(c, c.destination);
  const seg = buildSegments();
  n.music.gain.setValueAtTime(.7, 0); n.sur.env.gain.setTargetAtTime(.85, .2, .9);
  let start = .35;
  lastF = 0;
  const runs = [seg.alaap];
  let total = seg.alaap[1];
  while (total < secs) { runs.push(seg.gat); total += seg.gat[1]; }
  for (const [ev, len] of runs) {
    for (const e of ev) { const t = start + e.t; if (t < secs) fire(c, e, t, n); }
    start += len;
  }
  bellAt(c, 1, 640, .16, n.sfx);
  const buf = await c.startRendering();
  return [buf.getChannelData(0), buf.getChannelData(1)];
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) stopMusic(); });
  preloadTune();
}
