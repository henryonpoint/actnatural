// Every sound is synthesised, no files.
let A, master, mus, sfx, eng, noiseBuf, sir, brown, J = null, crunchy;
export const snd = { on: true, mode: 'walk', hol: '' };
export function initAudio() {
  if (A) { A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = A.createGain(); master.gain.value = snd.on ? .8 : 0; const c = A.createDynamicsCompressor(); master.connect(c); c.connect(A.destination);
  mus = A.createGain(); mus.gain.value = .2; mus.connect(master); sfx = A.createGain(); sfx.gain.value = .55; sfx.connect(master);
  noiseBuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const g = A.createGain(), f = A.createBiquadFilter(), o = A.createOscillator(), o2 = A.createOscillator(), sq = A.createBufferSource(), sg = A.createGain(), sf = A.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 500; o.type = 'sawtooth'; o2.type = 'square'; o.connect(f); o2.connect(f); f.connect(g); g.connect(sfx); o.start(); o2.start();
  sq.buffer = noiseBuf; sq.loop = true; sf.type = 'bandpass'; sf.frequency.value = 1500; sf.Q.value = 5; sg.gain.value = 0; sq.connect(sf); sf.connect(sg); sg.connect(sfx); sq.start(); eng = { g, f, o, o2, sg };
  brown = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const b = brown.getChannelData(0); let l = 0; for (let i = 0; i < b.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; b[i] = l * 3.5; } } // deep rumbling noise
  crunchy = A.createWaveShaper(); { const c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 5) * .8; } crunchy.curve = c; } crunchy.connect(sfx);
  jetInit(); const s = A.createOscillator(), sgn = A.createGain(); s.type = 'triangle'; sgn.gain.value = 0; s.connect(sgn); sgn.connect(sfx); s.start(); sir = { s, g: sgn };
  next = A.currentTime + .1; setInterval(() => { sched(); if (J && J.on && A.currentTime - J.last > .35) jetOff(); if (J && A.currentTime - J.bl > .5) J.fg.gain.setTargetAtTime(0, A.currentTime, .2); }, 60);
}
export const mute = v => { snd.on = !v; if (master) master.gain.value = v ? 0 : .8; };
const env = (g, t, a, p, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, d = .15, { type = 'triangle', v = .3, to, t = 0, bus = sfx, a = .005, lp } = {}) { if (!A) return; const T = A.currentTime + t, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d); env(g, T, a, v, d); if (lp) { const q = A.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); q.connect(g); } else o.connect(g); g.connect(bus); o.start(T); o.stop(T + d + a + .05); }
function hiss(d = .1, { f = 2000, q = 1, v = .3, to, t = 0, type = 'bandpass', bus = sfx } = {}) { if (!A) return; const T = A.currentTime + t, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseBuf; b.type = type; b.frequency.setValueAtTime(f, T); if (to) b.frequency.exponentialRampToValueAtTime(to, T + d); b.Q.value = q; env(g, T, .003, v, d); s.connect(b); b.connect(g); g.connect(bus); s.start(T, Math.random() * .5); s.stop(T + d + .05); }
// low, dirty noise: walls coming down, not bells
function rumble(d, { f = 400, to = 60, v = .8, t = 0, q = .7, a = .004, bus = sfx, rate = 1, type = 'lowpass' } = {}) { if (!A) return; const T = A.currentTime + t, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = brown; s.loop = true; s.playbackRate.value = rate; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(to, T + d); env(g, T, a, v, d); s.connect(b); b.connect(g); g.connect(bus); s.start(T, Math.random() * 2); s.stop(T + d + a + .05); }
const thump = (f, to, d, v, t = 0) => tone(f, d, { type: 'sine', to, v, t, a: .003 }), rnd = (a, b) => a + Math.random() * (b - a);
// lots of separate pieces landing one after the other
const clatter = (n, d, v, t = 0) => { for (let i = 0; i < n; i++) { const u = Math.random() ** 1.6 * d, k = v * (1 - u / d * .8); hiss(rnd(.03, .11), { f: rnd(160, 900), q: 1.4, v: k * rnd(.5, 1.2), t: t + u }); if (i % 3 === 0) thump(rnd(70, 150), 40, .09, k * .7, t + u); } };
let lastBig = -9; const busy = g => { if (!A || A.currentTime - lastBig < g) return true; lastBig = A.currentTime; return false; };
function jetInit() { // a real engine is mostly air: a roar, a whine on top, wind, and wheels on the ground
  const N = (buf, type, f, q, rate = 1) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); s.start(); return { s, b, g }; }, out = A.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 9000; out.connect(sfx);
  const roar = N(brown, 'lowpass', 300, .5), air = N(noiseBuf, 'bandpass', 700, .5), wind = N(noiseBuf, 'highpass', 2600, .4), wheel = N(brown, 'bandpass', 70, 1.2, .6), w1 = A.createOscillator(), w2 = A.createOscillator(), wf = A.createBiquadFilter(), wg = A.createGain(), fan = A.createOscillator(), fg0 = A.createGain(); for (const q of [roar, air, wind, wheel]) q.g.connect(out); w1.type = w2.type = 'sawtooth'; wf.type = 'bandpass'; wf.Q.value = 3; wg.gain.value = 0; w1.connect(wf); w2.connect(wf); wf.connect(wg); wg.connect(out); fan.type = 'triangle'; fg0.gain.value = 0; fan.connect(fg0); fg0.connect(out); w1.start(); w2.start(); fan.start();
  const bl = N(brown, 'lowpass', 900, .4, 1.6); bl.g.connect(sfx); J = { roar, air, wind, wheel, w1, w2, wf, wg, fan, fg0, out, last: 0, on: 0, sp: 0, fg: bl.g, bl: 0 };
}
function jetOff() { J.on = 0; const t = A.currentTime; for (const g of [J.roar.g, J.air.g, J.wind.g, J.wheel.g, J.wg, J.fg0]) g.gain.setTargetAtTime(0, t, .25); }
// v: speed 0 to about 1.1, air: off the ground, thr: how hard the engines push, vol: 1 is right here, muff: inside the cabin
export function jet(vol, v, air, thr = .6, muff = 1) { if (!A || !J) return; const t = A.currentTime, L = (p, x, k = .12) => p.setTargetAtTime(x, t, k); J.last = t; J.on = 1; J.sp += ((.35 + thr * .45 + v * .25) - J.sp) * .06; const s = J.sp;
  L(J.roar.g.gain, vol * (.55 + thr * .75) * (.6 + v * .5)); L(J.roar.b.frequency, 160 + s * 420 + thr * 160); L(J.air.g.gain, vol * (.05 + thr * .13)); L(J.air.b.frequency, 380 + s * 900); L(J.wind.g.gain, vol * min2(1, v * v) * .11 * (air ? 1 : .35)); L(J.wind.b.frequency, 1500 + v * 1500); L(J.wheel.g.gain, air ? 0 : vol * min2(1, v * 2.2) * 1.5); L(J.wheel.b.frequency, 45 + v * 85); L(J.wheel.s.playbackRate, .5 + v * 1.2);
  L(J.w1.frequency, 420 + s * 1500); L(J.w2.frequency, 427 + s * 1517); L(J.wf.frequency, 600 + s * 1700); L(J.wg.gain, vol * .022 * (.5 + s)); L(J.fan.frequency, 62 + s * 96); L(J.fg0.gain, vol * (.06 + thr * .08)); L(J.out.frequency, muff < 1 ? 620 : 9000); }
const min2 = (a, b) => a < b ? a : b;
export const S = {
  thud: (v = 1) => { thump(rnd(80, 130), 38, .16, .5 * v); rumble(.2, { f: 700, to: 90, v: .7 * v }); },
  rotor: (v = 1) => { thump(78, 44, .07, .5 * v); hiss(.05, { f: 420, q: .8, v: .3 * v }); },
  geyser: (v = 1) => { thump(90, 28, .5, .8 * v); rumble(1.2, { f: 1600, to: 120, v: 1.3 * v }); hiss(1.5, { f: 2600, to: 500, q: .5, v: .55 * v, type: 'lowpass' }); hiss(2.4, { f: 5200, to: 1800, q: .5, v: .3 * v, t: .35 }); for (let i = 0; i < 12; i++) hiss(.08, { f: rnd(700, 2400), q: 2, v: .22 * v, t: .7 + Math.random() * 1.5 }); }, spray2: (v = 1) => hiss(.4, { f: 2400, to: 900, q: .5, v: .22 * v }),
  note: f => { tone(f, .7, { type: 'triangle', v: .34 }); tone(f * 2, .4, { v: .08 }); }, ding: () => { tone(988, .5, { v: .2 }); tone(784, .7, { v: .2, t: .18 }); },
  moo: () => { tone(150, .9, { type: 'sawtooth', to: 112, v: .3, lp: 620, a: .12 }); tone(152, .9, { type: 'triangle', to: 110, v: .3, a: .1 }); },
  door: () => { tone(180, .1, { to: 120, v: .3 }); tone(880, .3, { v: .12, t: .08 }); tone(1320, .4, { v: .1, t: .16 }); },
  step: r => hiss(.05, { f: r ? 500 : 900, v: r ? .16 : .06 }), jump: () => tone(230, .18, { to: 520, v: .16 }), land: () => hiss(.09, { f: 300, v: .25 }), boing: () => { tone(160, .35, { to: 620, type: 'sine', v: .4 }); tone(320, .3, { to: 1100, v: .12 }); },
  flap: () => hiss(.06, { f: 1100, v: .1 }), breeze: v => hiss(2.2, { f: 420, to: 760, v, q: 1 }),
  whip: () => hiss(.2, { f: 700, to: 2600, v: .4, q: 2 }), slap: () => { hiss(.07, { f: 1800, v: .8 }); tone(190, .12, { to: 70, v: .5, type: 'square', lp: 900 }); }, coin: () => { tone(988, .08, { v: .18, type: 'square', lp: 4000 }); tone(1319, .3, { v: .18, type: 'square', t: .07, lp: 4000 }); }, grab: () => { tone(520, .07, { v: .25 }); tone(780, .12, { v: .25, t: .06 }); },
  eat: () => { for (let i = 0; i < 3; i++) hiss(.06, { f: 900 + i * 200, v: .35, t: i * .11 }); }, quack: () => { for (const t of [0, .13]) { tone(520, .1, { type: 'sawtooth', to: 380, v: .25, t, lp: 1600 }); } tone(1319, .4, { t: .25, v: .15 }); },
  crash: v => { v = Math.min(1, v); thump(120, 40, .22, .55 * v); rumble(.4, { f: 2200, to: 150, v: 1 * v, bus: crunchy }); hiss(.1, { f: 1600, q: .8, v: .4 * v }); clatter(4 + v * 5 | 0, .5, .26 * v, .06); }, clank: () => { tone(740, .15, { type: 'square', v: .12, lp: 3000 }); tone(1130, .2, { v: .12 }); hiss(.06, { f: 3000, v: .25 }); },
  horn: (b = 0) => { tone(349 - b * 60, .32, { type: 'square', v: .13, lp: 1800, a: .02 }); tone(440 - b * 70, .32, { type: 'square', v: .13, lp: 1800, a: .02 }); }, scream: (p = 1) => { tone(620 * p, .5, { type: 'sawtooth', to: 940 * p, v: .11, lp: 1900, a: .03 }); tone(630 * p, .5, { to: 900 * p, v: .1, a: .03 }); }, alert: () => { tone(660, .12, { type: 'square', v: .2, lp: 3000 }); tone(880, .25, { type: 'square', v: .2, t: .12, lp: 3000 }); },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { t: i * .08, v: .2 })), win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, .25, { t: i * .11, v: .22, type: 'square', lp: 2600 }); tone(f / 2, .25, { t: i * .11, v: .2 }); }), bust: () => [392, 370, 349, 262].forEach((f, i) => tone(f, .34, { t: i * .24, v: .25, type: 'sawtooth', lp: 1200 })),
  bark: (v = 1) => { for (const t of [0, .16]) { tone(430, .09, { type: 'sawtooth', to: 210, v: .22 * v, t, lp: 1500 }); hiss(.05, { f: 1100, v: .2 * v, t }); } }, meow: (v = 1) => { tone(560, .2, { type: 'sawtooth', to: 860, v: .12 * v, lp: 2100, a: .04 }); tone(860, .32, { type: 'sawtooth', to: 480, v: .12 * v, t: .2, lp: 1900, a: .02 }); }, oink: (v = 1) => { for (const t of [0, .15]) tone(210, .11, { type: 'square', to: 130, v: .16 * v, t, lp: 900 }); }, pop: () => { hiss(.05, { f: 2600, v: .8 }); tone(620, .09, { to: 180, v: .3 }); },
  blip: (p = 1) => tone(260 * p + Math.random() * 90, .045, { type: 'square', v: .06, lp: 1800 }), ui: () => tone(620, .06, { v: .14 }), splash: () => hiss(.6, { f: 1500, to: 300, v: .5 }), spray: () => hiss(1.1, { f: 5000, v: .3 }), beep: h => tone(h ? 880 : 440, h ? .5 : .2, { type: 'square', v: .2, lp: 2500 }), boom: () => { thump(120, 30, .5, .7); rumble(1.3, { f: 900, to: 60, v: 1.1 }); clatter(6, .8, .25, .15); }
};
export function engine(on, rpm, load, skid, tone = 1) { if (!A) return; const t = A.currentTime; eng.g.gain.setTargetAtTime(on ? .07 + load * .06 : 0, t, .08); eng.o.frequency.setTargetAtTime((42 + rpm * 120) * tone, t, .05); eng.o2.frequency.setTargetAtTime((21 + rpm * 60.5) * tone, t, .05); eng.f.frequency.setTargetAtTime(260 + rpm * 900 + load * 500, t, .05); eng.sg.gain.setTargetAtTime(on ? skid * .22 : 0, t, .05); }
export function siren(v) { if (!A) return; const t = A.currentTime; sir.g.gain.setTargetAtTime(v * .12, t, .1); sir.s.frequency.setTargetAtTime(Math.sin(t * 5) > 0 ? 780 : 590, t, .03); }
/* old songs everybody knows, one string per bar, one letter per eighth note (. holds) */
const NT = { c: 60, d: 62, e: 64, f: 65, F: 66, g: 67, a: 69, h: 70, b: 71, C: 72, D: 74, E: 76, l: 59, k: 55 }, SONGS = {
  xmas: [112, ['e.e.e...', 'e.e.e...', 'e.g.c..d', 'e.......', 'f.f.f..f', 'f.e.e.ee', 'e.d.d.e.', 'd...g...', 'e.e.e...', 'e.e.e...', 'e.g.c..d', 'e.......', 'f.f.f..f', 'f.e.e.ee', 'g.g.f.d.', 'c.......'], 'CCCCFCGGCCCCFCGC'],
  deck: [126, ['g..fe.d.', 'c.d.e.c.', 'defde..d', 'c.l.c...', 'g..fe.d.', 'c.d.e.c.', 'defde..d', 'c.l.c...', 'd..ef.d.', 'e..fg.d.', 'eFg.abC.', 'b.a.g...', 'g..fe.d.', 'c.d.e.c.', 'aaaag..f', 'e.d.c...'], 'CCGCCCGCGCGGCCFC'],
  silent: [84, ['g..ag.', 'e.....', 'g..ag.', 'e.....', 'D...D.', 'b.....', 'C...C.', 'g.....', 'a...a.', 'C..ba.', 'g..ag.', 'e.....', 'D...D.', 'F..Db.', 'C.....', 'E.....', 'C.g.e.', 'g..fd.', 'c.....', 'c.....'], 'CCCCGGCCFFCCGGCCCGCC'],
  newyear: [96, ['......c.', 'f..ff.a.', 'g..fg.a.', 'f..fa.C.', 'D.....D.', 'C..aa.f.', 'g..fg.a.', 'f..dd.c.', 'f.......'], 'FFCFBFCBF']
}, CHD = { C: [48, 52, 55, 60], G: [43, 50, 55, 59], F: [41, 53, 57, 60], B: [46, 50, 53, 58] };
SONGS.newyear[2] = 'FFCFBFCDF'; CHD.D = [46, 50, 53, 58]; SONGS.silent[1][13] = 'z..Db.'; NT.z = 77;
S.tune = k => { const [bpm, L, H] = SONGS[k], d = 30 / bpm; let t = .05; L.forEach((b, i) => { for (const n of CHD[H[i]]) tone(N(n), d * b.length * .95, { t, v: .05, a: .04 }); [...b].forEach((c, j) => { if (c === '.') return; let n = 1; while (b[j + n] === '.') n++; const f = N(NT[c]); tone(f * 2, d * n * .95, { t: t + j * d, v: .16, a: .01 }); tone(f, d * n * .95, { t: t + j * d, v: .1, type: 'square', lp: 1500, a: .02 }); }); t += b.length * d; }); return t; };
/* music: little funk loops */
let next = 0, st = 0; const N = m => 440 * 2 ** ((m - 69) / 12);
const HC = k => ({ bpm: SONGS[k][0], sw: 0, tune: SONGS[k][1], ch: [...SONGS[k][2]].map(c => CHD[c].map(n => n + 12)), bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], k: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], ep: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] });
const TR = {
  xmas: HC('xmas'), deck: HC('deck'), newyear: HC('newyear'),
  walk: { bpm: 92, sw: .16, ch: [[57, 60, 64, 67], [50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64]], bass: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1], k: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], ep: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0] },
  drive: { bpm: 112, sw: .06, ch: [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]], bass: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0], k: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], ep: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0] },
  chase: { bpm: 144, sw: 0, ch: [[52, 55, 59, 64], [52, 55, 59, 64], [48, 55, 60, 64], [50, 54, 57, 62]], bass: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1], k: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], ep: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0] }
};
function sched() {
  if (!A || !snd.on) { if (A) next = A.currentTime + .1; return; } if (next < A.currentTime - .5) next = A.currentTime + .05;
  while (next < A.currentTime + .2) {
    const s = st % 16, bar = Math.floor(st / 16), HK = snd.mode === 'walk' && snd.hol && bar % 48 < 32 ? snd.hol === 'xmas' && bar % 48 > 15 ? 'deck' : snd.hol : '', T = TR[HK || snd.mode], c = T.ch[bar % T.ch.length], d = 15 / T.bpm, t = next - A.currentTime + (s % 2 ? T.sw * d : 0), o = { bus: mus, t };
    if (T.k[s]) { tone(130, .16, { ...o, to: 44, type: 'sine', v: 1 }); } if (s % 8 === 4) { hiss(.13, { ...o, f: 1900, v: .55 }); tone(200, .08, { ...o, v: .25 }); } hiss(s % 4 === 2 ? .09 : .03, { ...o, f: 8500, v: s % 2 ? .1 : .18, type: 'highpass' });
    if (T.bass[s]) tone(N(c[0] - 12 + (s % 5 === 1 ? 12 : s === 14 ? 7 : 0)), .17, { ...o, type: 'sawtooth', v: .5, lp: 520 }); if (T.ep[s]) for (const n of c) { tone(N(n + 12), .3, { ...o, v: .13, a: .01 }); }
    if (T.tune) { const L = T.tune[bar % T.tune.length], q = L[s >> 1]; if (s % 2 === 0 && q && q !== '.') { tone(N(NT[q] + 12), .5, { ...o, v: .3, a: .005 }); tone(N(NT[q] + 24), .3, { ...o, type: 'sine', v: .16 }); } if (s % 4 === 0) hiss(.05, { ...o, f: 9500, v: .22, type: 'highpass' }); }
    else if (bar % 8 > 3 && (st * 7 + bar * 3) % 5 < 2 && s % 2 === 0) { const sc = [0, 3, 5, 7, 10, 12], n = 69 + sc[(st * 5 + bar) % 6]; tone(N(n), .22, { ...o, type: 'square', v: .09, lp: 1700, a: .015 }); }
    next += d; st++;
  }
}
