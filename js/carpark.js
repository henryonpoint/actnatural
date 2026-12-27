// The parking garages at the airport: real ones. Drive in, go round and up, park on the roof, forget where you parked.
import * as THREE from 'three';
import { useKit, garage } from './facade.js';
import { Geo, mats, addBox, ramps } from './city.js';
import { G, P, cars, toast, save, PK } from './main.js';
import { sign } from './far.js';
import { AIR } from './lands.js';
import { mkCar, delCar, warp } from './play.js';
import { place } from './play.js';
import { choices } from './items.js';
import { POP } from './rooms.js';
import { S as SFX } from './audio.js';
const { abs, hypot, PI, atan, atan2, floor, random } = Math, Y = AIR.y, W = '#ffffff', INK = '#2a2438', LH = 4.6, NL = 3, RL = 28, HX = 13.8, BW = 92, BD = 36, INS = ['compact', 'sedan', 'sport', 'pickup', 'bug', 'muscle', 'jeep', 'compact', 'sedan', 'taxi', 'hotrod', 'racer'];
export const level = l => Y + .08 + l * LH;
const stalls = [], lots = []; let body = null, glass = null;
const LC = ['#ff7a4a', '#4a8ff0', '#4fae5a', '#c2487f'];
export function carPark(k, x, z, c) {
  const L = lots.push({ x, z, c }) - 1, hw = BW / 2, hd = BD / 2, wallC = '#e4e0ec';
  // floors, each with a hole where the ramp comes up
  k.bx(x, Y - .3, z, BW, .38, BD, '#a8a4b8');
  for (let l = 1; l <= NL; l++) { const y = level(l), top = l === NL ? '#c4c0d0' : '#b4b0c4', sl = (a, b, w, d) => { k.bx(x + a, y - .42, z + b, w, .42, d, top); addBox(x + a, z + b, w, d, y - .42, y, { soft: 1 }); }; for (const s of [-1, 1]) { sl(-hw / 2, s * (hd + 4) / 2, hw, hd - 4); sl(hw / 2, s * (hd + 4) / 2, hw, hd - 4); sl(s * (hw + HX) / 2, 0, hw - HX, 8); } }
  // the ramps, one above the other, with walls so nobody drives off the side
  for (let l = 0; l < NL; l++) {
    const y = level(l), a = atan(LH / RL), len = hypot(LH, RL); ramps.push({ x, z, sx: 1, sz: 0, w: 8, l: RL, h: LH, y, ry: PI / 2, R: 230 }); k.g(x, z).add(new THREE.BoxGeometry(len + .3, .36, 8).rotateZ(a), x, y + LH / 2 - .2, z, '#8f8ba4');
    for (let i = 0; i < 5; i++) { const u = -10.4 + i * 5.2, yy = y + (u / RL + .5) * LH + .02; for (const s of [-1, 1]) k.g(x, z).add(new THREE.BoxGeometry(1.7, .03, .34).rotateY(s * .8).rotateZ(a), x + u, yy, z + s * .55, '#ffd23f'); }
    for (const s of [-1, 1]) { k.g(x, z).add(new THREE.BoxGeometry(len, 1.2, .22).rotateZ(a), x, y + LH / 2 + .45, z + s * 4.05, l % 2 ? W : c); for (let i = 0; i < 14; i++) { const u = -13 + i * 2, yy = y + (u / RL + .5) * LH; if (!l) k.bx(x + u, Y, z + s * 4.02, 2.02, yy - Y - .1, .18, wallC); addBox(x + u, z + s * 4.05, 2.02, .24, l ? yy - .5 : Y - 1, yy + 1, { thin: 1 }); } }
  }
  k.bx(x + 13.8, Y, z, .24, LH - .5, 8.2, wallC); addBox(x + 13.8, z, .3, 8.2, Y - 1, Y + LH - .5); // under the first ramp
  { const y = level(NL); for (const s of [-1, 1]) { k.bx(x, y, z + s * 4.1, RL, 1.1, .24, c); addBox(x, z + s * 4.1, RL, .26, y - .4, y + 1.1, { thin: 1 }); } k.bx(x - 14, y, z, .24, 1.1, 8.4, c); addBox(x - 14, z, .26, 8.4, y - .4, y + 1.1, { thin: 1 }); }
  // rails around the edge, columns, lights, and painted lines
  useKit(k); garage(x, z, BW, BD, level, NL, c); const door = a => abs(abs(a) - 30) < 6; for (let l = 0; l <= NL; l++) {
    const y = level(l), col = LC[l], rail = (a, b, w, d) => { k.bx(x + a, y - (l ? .42 : 0), z + b, w, 1.5, d, l % 2 ? W : c); k.bx(x + a, y + 1.08, z + b, w + .06, .12, d + .06, '#8a86a0'); addBox(x + a, z + b, w, d, y - .42, y + 1.2, { thin: 1 }); };
    for (const s of [-1, 1]) { rail(s * (hw - .12), 0, .24, BD); if (l) rail(0, s * (hd - .12), BW, .24); else for (const [a, w] of [[0, 48], [-41, 10], [41, 10]]) rail(a, s * (hd - .12), w, .24); }
    if (l < NL) { for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const a = x - 42 + i * 12, b = z + s * 12.2; k.bx(a, y, b, .8, LH - .42, .8, '#d8d4e4'); k.bx(a, y + .9, b, .84, .9, .84, col); addBox(a, b, .8, .8, y - .3, y + LH - .4); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.bx(x - 37 + i * 14.8, y + LH - .55, z + s * 8.2, 5, .1, .3, '#fff6d8', 'neon'); }
    for (const s of [-1, 1]) { for (let i = 0; i <= 26; i++) { const a = -39 + i * 3; if (!l && door(a) && abs(abs(a) - 30) < 5.9) continue; k.bx(x + a, y + .005, z + s * 15.1, .12, .02, 5, W); } for (let i = 0; i < 26; i++) { const a = -37.5 + i * 3; if (!l && door(a)) continue; stalls.push({ x: x + a, z: z + s * 15.1, y, h: s > 0 ? 0 : PI, l, L, i: stalls.length }); } for (let i = 0; i < 4; i++) { const a = x - 27 + i * 18; k.bx(a, y + .01, z + s * 8.2, 2, .02, .34, '#ffd23f'); k.g(a, z).add(new THREE.CylinderGeometry(.75, .75, .02, 3).rotateY(s > 0 ? -PI / 2 : PI / 2), a - s * 1.3, y + .02, z + s * 8.2, '#ffd23f'); } }
  }
  // the elevator, for people who are not a car
  { const a = x + 42.6, h = level(NL) + 3.6 - Y; k.bx(a, Y, z, 4, h, 5, wallC); k.bx(a, Y + h, z, 4.4, .4, 5.4, c); addBox(a, z, 4, 5, Y - 1, Y + h); for (let l = 0; l <= NL; l++) { const y = level(l); k.bx(a - 2.04, y, z, .1, 2.8, 2.4, '#8a96a8'); for (const s of [-1, 1]) k.bx(a - 2.1, y + .05, z + s * .56, .06, 2.6, 1.06, '#cfd8e2'); k.bx(a - 2.1, y + 1.2, z + 1.6, .08, .4, .24, '#ffd23f', 'neon'); if (l < NL) sign(a - 2.12, y + 2.75, z, -PI / 2, `Level ${l + 1}`, ['Remember this number', 'You will not remember', 'It was not this one'][l], LC[l], 3.6, 0); else sign(a - 2.12, y + 2.72, z, -PI / 2, 'Roof', 'Nice view of your mistakes', LC[l], 3.2, 0); } }
  for (const s of [-1, 1]) { sign(x, level(NL) + 1.4, z + s * (hd + .3), s > 0 ? 0 : PI, 'Parking', s > 0 ? 'You will never find it again' : 'Four floors of the same floor', c, 12, 0); for (const q of [-30, 30]) { sign(x + q, Y + 3.1, z + s * (hd + .16), s > 0 ? 0 : PI, 'In and out', 'Mind your roof rack', '#3f8f4a', 3.8, 0); k.bx(x + q, Y + .02, z + s * (hd + 2.2), 11, .05, 5, '#6f6d86'); } }
}
// the rental lot next door uses the same kind of parking spaces
export function rentLot(x, z) { for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) stalls.push({ x: x - 69 + i * 6, z: z - 11 + r * 11, y: Y + .1, h: 0, l: 0, L: -1, lot: 1, i: stalls.length }); }
/* far away a parked car is a simple one; walk up to it and it is a real one */
export function parkDone(group) {
  const a = new Geo(), b = new Geo(); a.box(0, .38, 0, 1.9, .62, 4.3, W); a.box(0, .5, .1, 1.96, .3, 3.6, W); a.box(0, 1, -.25, 1.62, .1, 2.2, W); a.box(0, 1.52, -.3, 1.5, .1, 1.7, W); b.box(0, 1.02, -.28, 1.56, .5, 2.1, '#8fd8ee'); for (const s of [-1, 1]) { for (const q of [-1.35, 1.35]) b.add(new THREE.CylinderGeometry(.36, .36, .24, 14).rotateZ(PI / 2), s * .9, .36, q, INK); b.box(s * .62, .66, 2.16, .36, .2, .04, '#fff6c8'); b.box(s * .62, .66, -2.16, .36, .2, .04, '#e8384f'); }
  let q = 7; const R = () => (q = (q * 211 + 1663) % 7875) / 7875; for (const s of stalls) { s.on = R() < (s.lot ? .66 : s.l === NL ? .3 : .55); s.ty = INS[floor(R() * INS.length)]; s.col = POP[floor(R() * POP.length)]; if (R() < .5) s.h += PI; }
  body = new THREE.InstancedMesh(a.build(), mats.plain, stalls.length); glass = new THREE.InstancedMesh(b.build(), mats.plain, stalls.length); const C = new THREE.Color(); stalls.forEach((s, i) => { low(s, s.on); body.setColorAt(i, C.set(s.col)); }); for (const m of [body, glass]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
}
const o3 = new THREE.Object3D(); function low(s, on) { if (s.low === on) return; s.low = on; o3.position.set(s.x, s.y, s.z); o3.rotation.y = s.h; o3.scale.setScalar(on ? 1 : 0); o3.updateMatrix(); for (const m of [body, glass]) { m.setMatrixAt(s.i, o3.matrix); m.instanceMatrix.needsUpdate = true; } }
let tk = 0; export function parkTick(dt) {
  if (!body || (tk -= dt) > 0) return; tk = .3; const near = [], me = P.car || P; for (const s of stalls) { const d = P.in ? 999 : hypot(s.x - me.x, s.z - me.z) + abs(s.y - me.y) * 5; if (s.car) { if (d > 46) { delCar(s.car); s.car = null; low(s, true); } continue; } if (!s.on || s.off > G.t) { if (s.low) low(s, false); continue; } if (d < 34) near.push([d, s]); else low(s, true); }
  let n = stalls.reduce((a, s) => a + (s.car ? 1 : 0), 0); near.sort((a, b) => a[0] - b[0]); for (const [, s] of near) { if (n >= 16) { low(s, true); continue; } if (cars.some(c => abs(c.y - s.y) < 2 && hypot(c.x - s.x, c.z - s.z) < 3)) { low(s, false); continue; } const c = s.car = mkCar(s.ty, s.x, s.z, s.h, 'parked'); c.y = s.y; c.slot = s; c.g.userData.setPaint?.(s.col); place(c, 0); low(s, false); n++; }
}
export const inPark = (x, z) => lots.some(q => abs(x - q.x) < BW / 2 && abs(z - q.z) < BD / 2);
export function parkActs(o) {
  if (abs(P.z - 990) > 60) return; for (const q of lots) { if (abs(P.x - q.x) > 50) continue; for (let l = 0; l <= NL; l++) o(q.x + 39.4, q.z, 2, 'Take the elevator', () => choices('Garage elevator', PK(['Which level did you park on? Be honest.', 'It smells like somebody else\'s sandwich.']), [0, 1, 2, 3].filter(n => n !== l).map(n => [n === NL ? 'Roof' : `Level ${n + 1}`, () => { SFX.ding(); warp(q.x + 38.6, q.z, level(n)); P.h = -PI / 2; G.setCam(-PI / 2, .22); }])), level(l)); }
}
// paying at the desk means the next car you take from the lot is not stealing
export function rental() { if (G.rental) { toast('"You already have the keys to one. Any car in the lot. Try not to choose a good one."'); return; } if (G.coins < 20) { toast('"Twenty dollars. The wheels are extra. Kidding. Mostly."', 1); return; } G.coins -= 20; G.rental = 1; SFX.coin(); save(); toast('"Take ANY car in the lot. Bring it back with most of it still on it."'); }
export function rented(c) { if (!c.slot?.lot || !G.rental) return false; G.rental = 0; c.mode = 'loose'; c.keep = true; c.rent = 1; toast('All paid for. Nobody is calling anybody.'); return true; }
