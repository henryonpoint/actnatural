// The Midnight Manta. It is a car. It is a jet. It is a boat. It belongs to whoever owns Wong Mansion, and it has one very, very large engine.
import * as THREE from 'three';
import { Geo, mats, groundH, pushOut, WATER } from './city.js';
import { G, P, K, cars, toast, banner, PK, burst } from './main.js';
import { S as SFX, jet } from './audio.js';
import { puff, stepBoat } from './play.js';
import { keepIn } from './lands.js';
import { caveTop, caveH } from './wongland.js';
import { crew } from './crew.js';
import { CARS } from './models.js';
import { skin, tube, LE, TE, wingF, mantaGeo } from './mantageo.js';
const { sin, cos, abs, min, max, hypot, exp, random, PI, atan2, sign } = Math, damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), clamp = (v, a, b) => max(a, min(b, v)), nv = {};
const CY = '#5fe8ff', WH = '#eef4ff', OR = '#ff9a3a', MID = '#1b2a66';
export const isM = c => c?.type === 'manta';
let WG = null; const fire = [['#5fe8ff', .8], ['#fff3c8', .95]].map(([c, o]) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
function wings(c) {
  const u = c.g.userData; if (u.mw) return u.mw; WG ||= [-1, 1].map(s => { const a = new Geo(), b = new Geo(), e = new Geo(), F = wingF(s); a.add(skin(F, 26, 26, s < 0), 0, 0, 0, '#fff'); const at = (v, k, y = .05) => { const m = LE(v) * k + TE(v) * (1 - k); return [s * v * 3.7, .16 * sin(v * PI * .9) - .1 * v * v + y, m]; }; e.add(tube([.02, .2, .4, .6, .8, .97].map(v => at(v, 1, 0)), .026, .014, 34), 0, 0, 0, CY); for (const v of [.18, .34, .5, .64]) b.add(tube([at(v, .82, .1 * (1 - v) + .01), at(v, .5, .1 * (1 - v) + .03), at(v, .16, .06)], .018, .012, 10), 0, 0, 0, MID); b.add(skin((p, q) => at(.76 + p * .22, .9 - q * .8, .055 - p * .02), 8, 6, 'top'), 0, 0, 0, WH); return [a.build(), b.build(), e.build()]; });
  const J = { v: 0, a: 0, w: [], f: [], m: 0 }; [-1, 1].forEach((s, i) => { const o = new THREE.Group(); o.position.set(s * 1.5, .97, .1); const m = new THREE.Mesh(WG[i][0], u.pms[0].material); m.castShadow = true; o.add(m); u.pms.push(m); const b = new THREE.Mesh(WG[i][1], mats.plain), e = new THREE.Mesh(WG[i][2], mats.neon); o.add(b, e); u.body.add(o); J.w.push(o); });
  for (const [r, l, x, y, z] of [[.56, 1, 0, .84, -3.95], [.17, .45, .86, .72, -3.45], [.17, .45, -.86, .72, -3.45]]) for (const i of [0, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(r * (i ? .55 : 1), 1, 18, 1, true).rotateX(-PI / 2).translate(0, 0, -.5), fire[i]); f.position.set(x, y, z); f.userData.l = l * (i ? .6 : 1); u.body.add(f); J.f.push(f); }
  return u.mw = J;
}
// m: 0 car, 1 jet, 2 boat. th: how hard the engine is working
export function mantaLook(c, m, th, dt) {
  const J = wings(c), u = c.g.userData; J.v = damp(J.v, m === 1 ? 1 : m === 2 ? .62 : .4, 5, dt); J.a = damp(J.a, m === 1 ? .05 : m === 2 ? -.2 : .98, 5, dt); J.w.forEach((o, i) => { const s = i ? 1 : -1; o.scale.set(J.v, 1, .62 + .38 * min(1, J.v * 1.2)); o.rotation.z = s * (J.a + (m === 1 ? sin(G.t * 2.2) * .035 : 0)); }); J.m = damp(J.m, m ? 1 : 0, 5, dt); J.t = damp(J.t || 0, th, 6, dt); for (const f of J.f) { const l = f.userData.l * (J.t * 4.2 * (.8 + random() * .4)); f.visible = l > .05; f.scale.set(1, 1, max(.01, l)); } for (const [h] of u.wheels) { h.rotation.z = (h.position.x > 0 ? -1 : 1) * J.m * PI / 2 * .94; h.position.y = c.S.wr + J.m * .28; }
}
/* ---------- what it does ---------- */
const CARM = () => CARS.manta, BOAT = () => CARS.manta.sea ||= { ...CARS.manta, boat: 1, top: 74, acc: 34, grip: 3.2, turn: 1.25, cam: 11 }, FAST = 178, CRUISE = 92, SLOW = 26, TOPY = 250;
const under = c => caveH(c.x, c.z) !== null && c.y < 24, deep = c => groundH(c.x, c.z, c.y + .3) < WATER - .28;
function toCar(c, y) { c.md = 0; c.jm = 0; c.S = CARM(); c.on = true; c.y = y; c.vy = 0; c.sunk = false; c.mc = G.t + .7; }
function toBoat(c, fast) { c.md = 2; c.jm = 0; c.S = BOAT(); c.y = WATER; c.vy = 0; c.on = true; c.sunk = false; c.vf = undefined; c.mc = G.t + .7; if (c !== P.car) return; SFX.splash(); burst(c.x, WATER + .3, c.z, fast ? 60 : 34, ['#fff', '#9fe3f0', CY], .24, fast ? 9 : 5, 7); if (!G.mt2) { G.mt2 = 1; banner('BOAT MODE', 'The wheels fold away. It floats. Of course it floats.', 3000); } }
export function takeOff(c) { if (c.md === 1 || G.race || G.krace) return; const wet = c.md === 2; c.md = 1; c.jm = 1; c.jt0 = 0; c.on = false; c.S = CARM(); c.vf = max(under(c) ? 34 : 64, hypot(c.vx, c.vz)); c.vy = under(c) ? 7 : 15; c.rp = -.1; c.wh = c.fl = 0; SFX.whoosh(1); SFX.explode?.(.3); G.shake = .45; for (let i = 0; i < 20; i++) puff(c.x - sin(c.h) * 4 + (random() - .5) * 4, c.y + .3, c.z - cos(c.h) * 4 + (random() - .5) * 4, wet ? '#e8fbff' : '#fff', .5); burst(c.x, c.y + 1, c.z, 60, [CY, '#fff', OR], .2, 13, 5); if (!G.mt1) { G.mt1 = 1; banner('SUPER JET', G.touch ? 'Up and Down to fly. Come down on a road or on the sea.' : 'Space up, C down, W faster, S slower. Land on a road or on the sea.', 4200); } }
function flyM(c, dt, th, st) {
  c.jt0 += dt; const up = (K.Space ? 1 : 0) - (K.KeyC || K.ControlLeft || K.ShiftLeft ? 1 : 0), launch = c.jt0 < 1.2, u = under(c), tb = c.tb > G.t ? 1.4 : 1; let f = sin(c.h), k = cos(c.h); c.jt = damp(c.jt || 0, tb > 1 ? 1.5 : th > 0 ? 1 : th < 0 ? .15 : .5, 3, dt); c.vf = damp(c.vf ?? hypot(c.vx, c.vz), (u ? .34 : 1) * tb * (th > 0 ? FAST : th < 0 ? SLOW : CRUISE), th < 0 ? 1.2 : u ? 2 : .8, dt);
  c.st += (st - c.st) * min(1, dt * 6); c.w = damp(c.w, c.st * (1.2 + 46 / (c.vf + 30)), 4, dt); c.h += c.w * dt; f = sin(c.h); k = cos(c.h); c.vy = launch && up <= 0 ? damp(c.vy, u ? 1 : 10, 1.6, dt) : damp(c.vy, up * (up > 0 ? 28 : 24) * (u ? .4 : 1), 2.8, dt); if (c.y > TOPY && c.vy > 0) c.vy = 0; c.vx = f * c.vf; c.vz = k * c.vf; c.v = c.vf; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; keepIn(c);
  if (caveH(c.x, c.z) !== null && c.y < 23 && c.x > -601) { const t = caveTop(c.x, c.z) - 1.9; if (c.y > t && c.y < t + 6) { c.y = t; c.vy = min(0, c.vy); } }
  const q = { x: c.x, z: c.z }; if (pushOut(q, 2, c.y + .3, c.y + 1.5, nv)) { c.x = q.x; c.z = q.z; const v = f * nv.x + k * nv.z; if (v < -.25) { c.vf *= .5; c.h = atan2(f - nv.x * v * 1.7, k - nv.z * v * 1.7); if (!(c.bk > G.t)) { c.bk = G.t + .4; SFX.crash(.5); G.shake = .3; toast(PK(['Bonk. The Manta did not even scratch.', '"Obstacle," says the computer. A bit late.', 'You bounce off. Very heroically.'])); } } }
  const g = groundH(c.x, c.z, c.y, .8); if (g < WATER + .1) { if (c.y < WATER + .5 && !launch) { const v = min(c.vf, 70); c.vx = f * v; c.vz = k * v; toBoat(c, 1); jet(0, 0, 0); return; } if (c.y < WATER + .5) { c.y = WATER + .5; c.vy = max(c.vy, 0); } } else if (c.y <= g + .05) { if (launch) c.y = g + .05; else { const hard = c.vy < -15, v = min(c.vf, 70); c.vx = f * v; c.vz = k * v; c.v = v; c.vf = undefined; toCar(c, g); SFX.land(); G.shake = hard ? .4 : .15; for (let i = 0; i < 12; i++) puff(c.x + (random() - .5) * 4, g + .2, c.z + (random() - .5) * 4, '#eee', .35); toast(hard ? '"Landing: three out of ten," says the computer.' : PK(['Touchdown. The wings fold. It is a car again.', '"Landing: ten out of ten," says the computer. It is only being nice.'])); jet(0, 0, 0); return; } }
  if (c.y - g < 9 && random() < dt * 30) puff(c.x - f * 4 + (random() - .5) * 3, max(g, WATER) + .2, c.z - k * 4 + (random() - .5) * 3, g < WATER ? '#e8fbff' : '#e9e2cc', .4);
  c.rp = damp(c.rp, clamp(-c.vy * .02, -.42, .42), 5, dt); c.tz = damp(c.tz || 0, clamp(-c.w * .6, -1, 1), 5, dt); c.roll = c.pitch = c.slip = 0; jet(.6, c.vf / FAST, 1, c.jt);
}
// true when the usual car rules do not apply
export function stepManta(c, dt, th, st) {
  const mine = c === P.car; if (c.md === 1) { if (!mine) { c.md = c.jm = 0; c.S = CARM(); c.on = false; c.airT = 0; return false; } flyM(c, dt, th, st); return true; }
  if (c.md === 2) { // up the beach, or up the slipway
    const f = sin(c.h), k = cos(c.h), s = Math.sign(c.v) || 1, L = 2.8 + abs(c.v) * dt * 2.2, q = groundH(c.x + f * L * s, c.z + k * L * s, .9, 1.2); if (!(c.mc > G.t) && q > WATER - .5 && q < WATER + 1.5) { const v = c.v; toCar(c, max(groundH(c.x, c.z, 1, 1), WATER - .1)); c.vx = f * v; c.vz = k * v; c.x += f * .4 * s; c.z += k * .4 * s; if (mine) SFX.clank(); return false; } stepBoat(c, dt, th, st); return true; }
  if (!(c.mc > G.t) && c.y < WATER + .5 && deep(c)) { toBoat(c); return true; } if (c.y < WATER - .2 && c.mc > G.t) c.y = WATER - .2; return false;
}
export function mantaKey(k) { // Q: wings. Z: turbo
  const c = P.car; if (!isM(c) || G.state !== 'play') return false; if (k === 'q') { if (c.md !== 1) takeOff(c); else toast(G.touch ? 'Hold Down to land. On a road or on the sea.' : 'Hold C to land. On a road or on the sea.'); return true; }
  if (c.tc > G.t) { SFX.ui(); return true; } c.tc = G.t + 5; c.tb = G.t + 2.4; SFX.whoosh(1); G.shake = .3; const f = sin(c.h), m = cos(c.h); if (c.md !== 1) { c.vx += f * 22; c.vz += m * 22; } for (let i = 0; i < 24; i++) burst(c.x - f * 4, c.y + .9, c.z - m * 4, 2, [CY, '#fff', OR], .18, 9, 3); return true;
}
let pad = null, was = null; const btn = k => { const b = document.createElement('button'); b.style.cssText = 'pointer-events:auto;border:0;border-radius:18px;padding:10px 16px;font:600 15px Lexend,sans-serif;color:#dff8ff;background:rgba(14,22,56,.92);box-shadow:0 0 0 2px #5fe8ff66,0 3px 0 rgba(10,16,40,.5);touch-action:none'; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); mantaKey(k); }; return b; }, NM = ['Car', 'Jet', 'Boat'];
export function mantaTick(dt) {
  const c = P.car, me = isM(c); if (me !== !!was) { was = me ? c : null; if (!pad) { pad = document.createElement('div'); pad.id = 'mtb'; pad.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));display:none;gap:10px;pointer-events:none;z-index:6'; pad.append(btn('q'), btn('z')); document.body.append(pad); } pad.style.display = me ? 'flex' : 'none'; if (!me) jet(0, 0, 0); else if (!G.mt0) { G.mt0 = 1; setTimeout(() => P.car && toast(G.touch ? '"Hello, hero," says the car. Tap Jet to fly. Drive into the water for boat mode.' : '"Hello, hero," says the car. Q: jet. Z: turbo. Drive into the water for boat mode.'), 1600); } }
  if (me) { const m = c.md || 0, t = m === 1 ? 'Land to drive' : 'Jet mode', w = c.tc > G.t ? 'Charging' : 'Turbo'; const [a, b] = pad.children, A = t + (G.touch || m === 1 ? '' : '  Q'), B = w + (G.touch ? '' : '  Z'); if (a.textContent !== A) a.textContent = A; if (b.textContent !== B) b.textContent = B; b.style.opacity = c.tc > G.t ? .6 : 1; pad.style.bottom = `calc(${G.touch && innerHeight > innerWidth ? 246 : 18}px + env(safe-area-inset-bottom))`; pad.style.visibility = G.state === 'play' ? 'visible' : 'hidden'; c.turbo = c.tb > G.t && m !== 1 ? 1.5 : 1; }
  for (const q of cars) if (isM(q)) { if (q !== P.car && !q.md && q.y < WATER + .5 && deep(q)) toBoat(q); mantaLook(q, q.md || 0, q !== P.car ? 0 : q.tb > G.t ? 1.5 : q.md === 1 ? q.jt || .5 : K.KeyW || K.ArrowUp || (G.pad?.rt > .1) || (G.thumb?.y > .1) ? .32 + .4 * min(1, abs(q.v) / 90) : .06, dt); }
  for (const p of crew.peers.values()) if (isM(p.car)) { const g = groundH(p.x, p.z, p.y + .5), v = hypot(p.s.vx || 0, p.s.vz || 0); mantaLook(p.car, p.y - max(g, WATER) > 1.4 && v > 12 ? 1 : g < WATER - .2 && p.y < WATER + 1 ? 2 : 0, min(1, v / 90), dt); }
}
export const modeName = c => NM[c.md || 0];

// a see-through copy of it, for the table in the cave
export function hologram() { const g = new THREE.Group(), M = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }), [a, b, e] = mantaGeo(); for (const [q, c, o] of [[a, CY, .3], [b, '#3f8fd0', .25], [e, '#ffffff', .6]]) g.add(new THREE.Mesh(q, M(c, o))); for (const s of [-1, 1]) { const m = new THREE.Mesh(skin(wingF(s), 22, 20), M(CY, .3)); m.position.set(s * 1.5, .97, .1); g.add(m); } return g; }
