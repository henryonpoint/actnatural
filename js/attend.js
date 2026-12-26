// Flight attendant: everybody says what they want at once, you remember who wanted what, and you walk down the aisle and hand it over before the plane lands.
import * as THREE from 'three';
import { G, P, $, toast, banner, PK, burst } from './main.js';
import { thumb } from './items.js';
import { FOOD } from './food.js';
import { S as SFX } from './audio.js';
import { rank } from './work.js';
import { flightLeft } from './aloft.js';
import { emote } from './play.js';
const { sin, abs, min, max, hypot, floor, random, round } = Math;
const DR = ['coffee', 'soda', 'milk', 'cocoa'].filter(k => k), SN = ['pretzel', 'cookie', 'sandwich', 'banana', 'muffin', 'chips'], img = {}; let W = null, ui = null, pick = null; const menu = () => [...DR, ...SN].filter(k => FOOD[k]).slice(0, 8), pic = k => { if (!img[k]) { img[k] = new Image(); img[k].src = thumb(k); } return img[k]; }, isD = k => DR.includes(k), nm = k => FOOD[k][0];
export const serving = () => W;
/* ---------- what they are thinking ---------- */
function bubble(p) { const c = document.createElement('canvas'); c.width = 256; c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthFunc: THREE.AlwaysDepth, alphaTest: .5, fog: false, toneMapped: false })); m.renderOrder = 50; m.scale.set(1.12, .84, 1); m.position.set(p.x, 2.55, p.z * .8); m.c = c; m.t = t; return m; }
function draw(s, what) { // what: 'order', '?', 'ok' or 'no'
  const g = s.b.c.getContext('2d'); g.clearRect(0, 0, 256, 192); g.fillStyle = what === 'ok' ? '#c8f5b0' : what === 'no' ? '#ffc4b8' : '#fff'; g.strokeStyle = '#2a2438'; g.lineWidth = 8; g.beginPath(); g.roundRect(10, 8, 236, 138, 42); g.moveTo(112, 146); g.lineTo(128, 182); g.lineTo(150, 146); g.fill(); g.stroke(); g.fillRect(110, 136, 42, 13); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (what === 'order') { const n = s.o.length, z = n > 1 ? 104 : 124; s.o.forEach((k, i) => { const m = pic(k); if (m.complete && m.naturalWidth) g.drawImage(m, 128 + (i - (n - 1) / 2) * 108 - z / 2, 77 - z / 2, z, z); }); } else { g.fillStyle = '#2a2438'; g.font = '92px Shrikhand, Georgia'; g.fillText(what === '?' ? '?' : what === 'ok' ? 'Yum' : 'Hm.', 128, 84); } s.b.t.needsUpdate = true; s.b.visible = true; s.show = what;
}
/* ---------- the shift ---------- */
export function startService(R, add) { // R is the cabin; add puts something in it
  for (const k of menu()) pic(k); for (const a of R.acts) { const q = a.ok; a.ok = () => W?.ph !== 'serve' && (!q || q()); } const seats = R.npcs.filter(p => p.fixed && p.st === 'sit').map(p => ({ p, x: p.x, z: p.z, o: null })); for (const s of seats) { s.b = bubble(s); s.b.visible = false; add(s.b); }
  W = { R, seats, n: 0, ph: 'wait', t: 3.5, ok: 0, bad: 0, best: 0, st: 0, L: [] }; for (const s of seats) { const o = { x: s.x, z: s.z, r: 2.35, label: () => s.got.length ? 'And the other thing' : 'Serve this passenger', fn: () => open(s), ok: () => W?.ph === 'serve' && W.L.includes(s) && !s.done }; R.acts.push(o); s.got = []; } toast('Watch closely when they tell you what they want.');
}
function round_() {
  const w = W, r = rank('attendant'), n = min(w.seats.length, 7, 2 + floor(w.n * .8) + (r > 1 ? 1 : 0)), two = w.n > 1 || r > 2; w.n++; w.L = [...w.seats].sort(() => random() - .5).slice(0, n); const used = {}; for (const s of w.L) { const M = menu(), D = M.filter(isD), S = M.filter(k => !isD(k)); let o; do o = two && random() < .45 ? [PK(D), PK(S)] : [PK(M)]; while (used[o] && random() < .8); used[o] = 1; Object.assign(s, { o, got: [], done: 0, full: 0 }); draw(s, 'order'); } w.ph = 'show'; w.t = 2.2 + n * 1.05; w.T = w.t; SFX.ding(); banner(`Round ${w.n}`, 'Remember who wants what', 1500);
}
export function serviceTick(dt) {
  const w = W; if (!w) return; const left = flightLeft(); w.t -= dt; for (const s of w.seats) if (s.b.visible) s.b.position.y = 2.55 + sin(G.t * 3 + s.x) * .05;
  if (w.ph === 'wait' && w.t <= 0) { if (left < 11) { w.ph = 'over'; toast('"Cabin crew, please sit down for landing."'); } else round_(); } else if (w.ph === 'show') { for (const s of w.L) if (!s.full) { s.full = s.o.every(k => pic(k).complete && pic(k).naturalWidth); draw(s, 'order'); } if (w.t <= 0) { for (const s of w.L) draw(s, '?'); w.ph = 'serve'; SFX.ui(); } }
  else if (w.ph === 'serve' && w.L.every(s => s.done)) { const all = w.L.every(s => s.done === 1); w.ph = 'wait'; w.t = 1.7; if (all) { SFX.win(); w.perf = (w.perf || 0) + 1; toast(PK(['Perfect round! Nobody even had to ask twice.', 'Everybody claps. One person cries a little.', 'Perfect! You remember EVERYTHING.'])); } }
  for (const s of w.seats) if (s.hide > 0 && (s.hide -= dt) <= 0) s.b.visible = false; if (pick && (hypot(P.x - pick.x, P.z - pick.z) > 3.4 || pick.done || w.ph !== 'serve')) shut();
  G.obj = { port: 1, title: `Flight attendant, landing in ${max(0, round(left))} seconds`, t: w.ph === 'show' ? 'Remember who wants what!' : w.ph === 'serve' ? `Walk up and serve them: ${w.L.filter(s => !s.done).length} to go` : w.ph === 'over' ? `Time to land. ${w.ok} happy passengers` : 'Get ready...', x: 9999, z: 9999 };
}
/* ---------- the cart ---------- */
function open(s) { pick = s; if (!ui) { ui = document.createElement('div'); ui.id = 'serv'; document.body.append(ui); } ui.textContent = ''; document.exitPointerLock?.(); const h = document.createElement('p'); h.textContent = s.got.length ? 'And what else?' : 'What did they ask for?'; ui.append(h); const g = document.createElement('div'); menu().forEach((k, i) => { const b = document.createElement('button'), m = new Image(), t = document.createElement('span'); m.src = thumb(k); m.alt = ''; t.textContent = nm(k); b.append(m, t); if (!G.touch) { const q = document.createElement('i'); q.textContent = i + 1; b.append(q); } b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); give(k); }; b.onkeydown = e => { if (e.code === 'Enter') give(k); }; g.append(b); }); ui.append(g); ui.classList.add('on'); SFX.ui(); }
function shut() { pick = null; ui?.classList.remove('on'); }
export function serveKey(k) { if (!pick) return false; const n = /^(Digit|Numpad)([1-8])$/.exec(k); if (n) { const q = menu()[n[2] - 1]; if (q) give(q); return true; } if (k === 'Escape') { shut(); return true; } return false; }
function give(k) {
  const s = pick, w = W; if (!s || !w) return; const i = s.o.indexOf(k); if (i >= 0 && !s.got.includes(k)) { s.got.push(k); SFX.coin(); burst(s.x, 1.7, s.z * .85, 10, ['#ff5b8a', '#ffd23f', '#fff'], .1, 2, 3); if (s.got.length < s.o.length) { open(s); return; } s.done = 1; w.ok++; w.st++; w.best = max(w.best, w.st); draw(s, 'ok'); if (random() < .5) toast(PK(['"Exactly what I wanted!"', '"How did you KNOW?"', '"Best airline ever."', '"You remembered!"'])); }
  else { s.done = 2; w.bad++; w.st = 0; SFX.bust(); draw(s, 'no'); toast(PK([`"I asked for the ${s.o.map(nm).join(' and the ')}. But fine. I will wear it."`, `"This is not ${s.o.map(q => 'a ' + nm(q)).join(' and ')}. Is it?"`, `"Hm. I said ${s.o.map(nm).join(' and ')}. In a very clear voice."`]), 1); } s.hide = 1.8; shut();
}
export function endService() { const w = W; shut(); W = null; if (!w) return null; const n = w.ok + w.bad; return { ok: w.ok, bad: w.bad, best: w.best, perf: w.perf || 0, q: n ? w.ok / n : 0 }; }
