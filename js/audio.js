// Every sound is synthesised, no files.
let A, master, mus, sfx, eng, noiseBuf, sir;
export const snd = { on: true, mode: 'walk', hol: '' };
export function initAudio() {
  if (A) { A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = A.createGain(); master.gain.value = snd.on ? .8 : 0; const c = A.createDynamicsCompressor(); master.connect(c); c.connect(A.destination);
  mus = A.createGain(); mus.gain.value = .2; mus.connect(master); sfx = A.createGain(); sfx.gain.value = .55; sfx.connect(master);
  noiseBuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const g = A.createGain(), f = A.createBiquadFilter(), o = A.createOscillator(), o2 = A.createOscillator(), sq = A.createBufferSource(), sg = A.createGain(), sf = A.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 500; o.type = 'sawtooth'; o2.type = 'square'; o.connect(f); o2.connect(f); f.connect(g); g.connect(sfx); o.start(); o2.start();
  sq.buffer = noiseBuf; sq.loop = true; sf.type = 'bandpass'; sf.frequency.value = 1500; sf.Q.value = 5; sg.gain.value = 0; sq.connect(sf); sf.connect(sg); sg.connect(sfx); sq.start(); eng = { g, f, o, o2, sg };
  const s = A.createOscillator(), sgn = A.createGain(); s.type = 'triangle'; sgn.gain.value = 0; s.connect(sgn); sgn.connect(sfx); s.start(); sir = { s, g: sgn };
  next = A.currentTime + .1; setInterval(sched, 60);
}
export const mute = v => { snd.on = !v; if (master) master.gain.value = v ? 0 : .8; };
const env = (g, t, a, p, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, d = .15, { type = 'triangle', v = .3, to, t = 0, bus = sfx, a = .005, lp } = {}) { if (!A) return; const T = A.currentTime + t, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d); env(g, T, a, v, d); if (lp) { const q = A.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); q.connect(g); } else o.connect(g); g.connect(bus); o.start(T); o.stop(T + d + a + .05); }
function hiss(d = .1, { f = 2000, q = 1, v = .3, to, t = 0, type = 'bandpass', bus = sfx } = {}) { if (!A) return; const T = A.currentTime + t, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseBuf; b.type = type; b.frequency.setValueAtTime(f, T); if (to) b.frequency.exponentialRampToValueAtTime(to, T + d); b.Q.value = q; env(g, T, .003, v, d); s.connect(b); b.connect(g); g.connect(bus); s.start(T, Math.random() * .5); s.stop(T + d + .05); }
export const S = {
  note: f => { tone(f, .7, { type: 'triangle', v: .34 }); tone(f * 2, .4, { v: .08 }); }, ding: () => { tone(988, .5, { v: .2 }); tone(784, .7, { v: .2, t: .18 }); },
  moo: () => { tone(150, .9, { type: 'sawtooth', to: 112, v: .3, lp: 620, a: .12 }); tone(152, .9, { type: 'triangle', to: 110, v: .3, a: .1 }); },
  door: () => { tone(180, .1, { to: 120, v: .3 }); tone(880, .3, { v: .12, t: .08 }); tone(1320, .4, { v: .1, t: .16 }); },
  step: r => hiss(.05, { f: r ? 500 : 900, v: r ? .16 : .06 }), jump: () => tone(230, .18, { to: 520, v: .16 }), land: () => hiss(.09, { f: 300, v: .25 }), boing: () => { tone(160, .35, { to: 620, type: 'sine', v: .4 }); tone(320, .3, { to: 1100, v: .12 }); },
  flap: () => hiss(.06, { f: 1100, v: .1 }), breeze: v => hiss(2.2, { f: 420, to: 760, v, q: 1 }),
  whip: () => hiss(.2, { f: 700, to: 2600, v: .4, q: 2 }), slap: () => { hiss(.07, { f: 1800, v: .8 }); tone(190, .12, { to: 70, v: .5, type: 'square', lp: 900 }); }, coin: () => { tone(988, .08, { v: .18, type: 'square', lp: 4000 }); tone(1319, .3, { v: .18, type: 'square', t: .07, lp: 4000 }); }, grab: () => { tone(520, .07, { v: .25 }); tone(780, .12, { v: .25, t: .06 }); },
  eat: () => { for (let i = 0; i < 3; i++) hiss(.06, { f: 900 + i * 200, v: .35, t: i * .11 }); }, quack: () => { for (const t of [0, .13]) { tone(520, .1, { type: 'sawtooth', to: 380, v: .25, t, lp: 1600 }); } tone(1319, .4, { t: .25, v: .15 }); },
  crash: v => { hiss(.25, { f: 500, v: Math.min(.8, v), type: 'lowpass' }); tone(110, .2, { to: 45, v: Math.min(.6, v), type: 'square', lp: 500 }); hiss(.12, { f: 3500, v: v * .4, t: .02 }); }, clank: () => { tone(740, .15, { type: 'square', v: .12, lp: 3000 }); tone(1130, .2, { v: .12 }); hiss(.06, { f: 3000, v: .25 }); },
  horn: (b = 0) => { tone(349 - b * 60, .32, { type: 'square', v: .13, lp: 1800, a: .02 }); tone(440 - b * 70, .32, { type: 'square', v: .13, lp: 1800, a: .02 }); }, scream: (p = 1) => { tone(620 * p, .5, { type: 'sawtooth', to: 940 * p, v: .11, lp: 1900, a: .03 }); tone(630 * p, .5, { to: 900 * p, v: .1, a: .03 }); }, alert: () => { tone(660, .12, { type: 'square', v: .2, lp: 3000 }); tone(880, .25, { type: 'square', v: .2, t: .12, lp: 3000 }); },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, { t: i * .08, v: .2 })), win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, .25, { t: i * .11, v: .22, type: 'square', lp: 2600 }); tone(f / 2, .25, { t: i * .11, v: .2 }); }), bust: () => [392, 370, 349, 262].forEach((f, i) => tone(f, .34, { t: i * .24, v: .25, type: 'sawtooth', lp: 1200 })),
  bark: (v = 1) => { for (const t of [0, .16]) { tone(430, .09, { type: 'sawtooth', to: 210, v: .22 * v, t, lp: 1500 }); hiss(.05, { f: 1100, v: .2 * v, t }); } }, meow: (v = 1) => { tone(560, .2, { type: 'sawtooth', to: 860, v: .12 * v, lp: 2100, a: .04 }); tone(860, .32, { type: 'sawtooth', to: 480, v: .12 * v, t: .2, lp: 1900, a: .02 }); }, oink: (v = 1) => { for (const t of [0, .15]) tone(210, .11, { type: 'square', to: 130, v: .16 * v, t, lp: 900 }); }, pop: () => { hiss(.05, { f: 2600, v: .8 }); tone(620, .09, { to: 180, v: .3 }); },
  blip: (p = 1) => tone(260 * p + Math.random() * 90, .045, { type: 'square', v: .06, lp: 1800 }), ui: () => tone(620, .06, { v: .14 }), splash: () => hiss(.6, { f: 1500, to: 300, v: .5 }), spray: () => hiss(1.1, { f: 5000, v: .3 }), beep: h => tone(h ? 880 : 440, h ? .5 : .2, { type: 'square', v: .2, lp: 2500 }), boom: () => { hiss(.9, { f: 900, to: 90, v: .6, type: 'lowpass' }); for (let i = 0; i < 6; i++) hiss(.05, { f: 4000, v: .15, t: .3 + i * .07 }); }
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
