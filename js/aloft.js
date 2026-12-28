// Being a passenger. The plane really flies its route, and the cabin windows are holes that look out at the real world going by.
import * as THREE from 'three';
import { G, P, scene, toast, clamp, banner, PK, yaw, pitchNow, burst } from './main.js';
import { DEST, HOME, plan, posePlane, planeOff, startOf, piloting, walking } from './airport.js';
import { groundH } from './city.js';
import { S as SFX } from './audio.js';
import { keepIn } from './lands.js';
import { warp } from './play.js';
import { RX } from './rooms.js';
import { FY } from './jet.js';
const { sin, cos, abs, min, max, hypot, atan2, PI, exp } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
/* ---------- a plane that flies itself ---------- */
let A = null; export const auto = () => A;
function curve(L) { const c = new THREE.CatmullRomCurve3(L.map(p => V(...p)), false, 'centripetal'); c.arcLengthDivisions = 400; const l = c.getLength(); return { l, at: s => c.getPointAt(clamp(s / l, 0, 1)) }; }
export function takeOff(from, to, done, o = {}) {
  const a = startOf(from), b = startOf(to), pts = o.path || plan(from, to), j = pts.jump || 0, lift = [a.x + a.L * .56, from.y, a.z], td = [b.x + 12, to.y, b.z], near = [td[0] - 60, to.y + 9, b.z], legs = [];
  const up = [[a.x, from.y, a.z], [a.x + a.L * .3, from.y, a.z], lift, [lift[0] + 70, from.y + 9, a.z]]; if (j) { const e = pts[j - 1]; legs.push(curve([...up, ...pts.slice(0, j), [e[0] + 380, e[1] + 40, e[2]]])); legs.push(curve([pts.at, ...pts.slice(j), near, td, [td[0] + 50, to.y, b.z]])); } else legs.push(curve([...up, ...pts, near, td, [td[0] + 50, to.y, b.z]]));
  const tx = o.dock ? wayOut(o.dock, a) : null, k = o.dock || a; A = { cr: o.cruise || 76, from, to, legs, leg: 0, s: 0, v: 0, t: 0, h: o.dock ? o.dock.h : PI / 2, pit: 0, rol: 0, white: 0, roll: 0, liftS: a.L * .56, stop: to === HOME ? b.x + (o.gate ? 215 : 200) : b.x + b.L - 34, tdx: td[0], done, x: k.x, y: from.y, z: k.z, bump: 0, gate: o.gate, tx, ts: 0 }; quiet(!!tx); posePlane(A.x, A.y, A.z, A.h, 0, 0);
}
/* ---------- parked with the door open, and rolling to and from the gate ---------- */
export function dockAt(p) { A = { dk: 1, x: p.x, y: p.y, z: p.z, h: p.h, pit: 0, rol: 0, white: 0, v: 0, t: 0, legs: [], leg: 0, s: 0 }; posePlane(p.x, p.y, p.z, p.h, 0, 0); }
const turn = (L, v, rev) => { const c = new THREE.CatmullRomCurve3(L.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), l = c.getLength(); return { l, v, rev, at: s => c.getPointAt(clamp(s / l, 0, 1)) }; };
// backwards out of the gate, along the taxiway, and onto the end of the runway
function wayOut(p, a) { const s = -sin(p.h) > 0 ? 1 : -1, ax = p.x + s * 37, g = Math.sign(-300 - ax) || 1; return [turn([[p.x, p.z], [p.x + s * 18, p.z], [ax - s * 5, p.z - 2], [ax, p.z - 13]], 8, 1), turn([[ax, p.z - 13], [ax, p.z + 6], [ax, 1226], [ax + g * 16, 1248], [-300 - g * 18, 1248], [-300, 1266], [-301, 1290], [-308, 1334], [-303, 1348], [a.x + 3, a.z]], 32, 0)]; }
function wayIn(p, x, z) { const s = -sin(p.h) > 0 ? 1 : -1, ax = p.x + s * 37, g = Math.sign(100 - ax) || 1; return [turn([[x, z], [x + 40, z], [76, z], [97, 1334], [100, 1300], [100, 1268], [100 - g * 18, 1248], [ax + g * 16, 1248], [ax, 1228], [ax, p.z + 22], [ax - s * 9, p.z + 3], [p.x + s * 14, p.z], [p.x, p.z]], 30, 0)]; }
function roll(f, dt) {
  const L = f.tx[0], left = L.l - f.ts, last = f.tx.length === 1, end = last ? left : left; let v = L.v; if (end < 60) v = min(v, 2 + end * .42); if (f.ts < 1 && !f.arr) f.v = min(f.v, 3); f.v += clamp(v - f.v, -14 * dt, 7 * dt); f.ts += max(f.v, .8) * dt; const p = L.at(f.ts), q = L.at(f.ts + 2.5), q0 = L.at(f.ts - .5), w = a => atan2(sin(a), cos(a)); let h = atan2(q.x - q0.x, q.z - q0.z); if (L.rev) h += PI; f.h += w(h - f.h) * min(1, dt * 3.2); f.x = p.x; f.z = p.z; f.pit = 0; f.rol = 0; G.shake = max(G.shake || 0, f.v * .0006);
  if (left < .4) { f.tx.shift(); f.ts = 0; if (L.rev) f.v = 0; if (!f.tx.length) { f.tx = null; if (f.arr) { const g = f.gate; f.v = 0; Object.assign(f, { x: g.x, y: g.y, z: g.z, h: g.h, dk: 1 }); quiet(false); f.done(); } else { quiet(false); f.t = 0; f.v = 0; f.h = PI / 2; const s = startOf(f.from); f.x = s.x; f.z = s.z; } } }
}
export const docked = () => !!A?.dk, rolling = () => A?.tx ? A.arr ? 2 : 1 : 0; let QT = v => v; export const onQuiet = f => { QT = f; }; const quiet = v => QT(v);
export const flightLeft = () => { if (!A || A.dk || A.arr) return 0; let d = 0; A.legs.forEach((l, i) => { if (i >= A.leg) d += l.l - (i === A.leg ? A.s : 0); }); return max(0, d / (A.cr - 3) + (A.leg < A.legs.length - 1 ? 3 : 0) + 7 - (A.roll ? 7 : 0) + (A.tx || []).reduce((n, l, i) => n + (l.l - (i ? 0 : A.ts)) / l.v + 3, 0)); };
export function skipToLanding() { if (!A || A.dk) return; if (A.arr && A.tx) { A.ts = max(A.ts, A.tx[0].l - 6); A.v = 4; return; } if (A.roll) return; A.tx = null; quiet(false); const n = A.legs.length - 1; if (A.leg < n) { A.leg = n; A.s = 0; } A.s = max(A.s, A.legs[n].l - 420); A.v = 66; A.white = 0; A.hop = 1; }
export function autoStep(dt) {
  const f = A; if (!f) return; if (f.dk) { posePlane(f.x, f.y, f.z, f.h, 0, 0); return; } if (f.tx) { roll(f, dt); if (A) posePlane(f.x, f.y, f.z, f.h, 0, 0); return; } f.t += dt; const L = f.legs[f.leg], last = f.leg === f.legs.length - 1;
  if (f.roll) { f.v = max(f.gate ? 15 : 2.5, f.v - dt * f.v * f.v / max(4, 2 * (f.stop - f.x))); f.x += f.v * dt; f.y = f.to.y; f.z = f.to.r[1]; f.h = PI / 2; f.pit += (0 - f.pit) * min(1, dt * 3); f.rol += (0 - f.rol) * min(1, dt * 3); G.shake = max(G.shake || 0, .02 + f.v * .0007); if (f.x > f.stop - .6) { if (f.gate) { f.arr = 1; f.tx = wayIn(f.gate, f.x, f.z); f.ts = 0; quiet(true); toast('Rolling to the gate. Everybody stands up too early.'); } else { f.dk = 1; f.v = 0; f.done(); } } }
  else {
    const left = L.l - f.s, ground = !f.leg && f.s < f.liftS, v = f.t < 2.5 ? 0 : last && left < 420 ? 50 + (f.cr - 52) * clamp((left - 60) / 360, 0, 1) : f.cr; f.v += clamp(v - f.v, -9 * dt, (ground ? 12.5 : 9) * dt); f.s += f.v * dt; const p = L.at(f.s), q = L.at(f.s + 9), q2 = L.at(f.s + 34); let h = atan2(q.x - p.x, q.z - p.z); const w = a => atan2(sin(a), cos(a)); if (f.v < .5) h = PI / 2;
    const rol = clamp(-w(atan2(q2.x - q.x, q2.z - q.z) - h) * 1.5, -.55, .55), pit = clamp(atan2(q.y - p.y, hypot(q.x - p.x, q.z - p.z)), -.3, .34); if (f.hop) { f.hop = 0; f.h = h; f.pit = pit; } f.h += w(h - f.h) * min(1, dt * 4); f.pit += (pit + (last && left < 170 ? .06 : 0) - f.pit) * min(1, dt * 2.2); f.rol += (rol - f.rol) * min(1, dt * 1.8); Object.assign(f, { x: p.x, y: p.y, z: p.z }); if (ground) G.shake = max(G.shake || 0, .02 + f.v * .0008); else if (!f.up) { f.up = 1; SFX.whip(); toast(PK(['And up we go!', 'Your stomach stays on the ground for a second.'])); }
    if (!last && left < 190) { if (!f.cl) { f.cl = 1; toast('Into the clouds.'); } f.white = clamp(1 - (left - 40) / 150, 0, 1); if (left < 42) { f.leg++; f.s = 0; f.hop = 1; f.fade = 1.6; toast(`Hours later. ${f.to === HOME ? 'There is the city!' : f.to.n + ' is down there!'}`); } } else if (f.fade > 0) { f.fade -= dt; f.white = clamp(f.fade / 1.2, 0, 1); } else f.white = 0;
    if (last && f.x > f.tdx - 2 && left < 80) { f.roll = 1; SFX.land(); G.shake = .3; toast(PK(['Bump. Everybody claps.', 'And we are down!'])); }
  }
  if (A) posePlane(f.x, f.y, f.z, f.h, f.pit, f.rol);
}
export function stopAuto() { if (A) { A = null; planeOff(); } }
/* ---------- which plane am I sitting in? my own flight, or one that a friend is flying ---------- */
const peer = () => G.av && G.crew.peers.get(G.av); export const cabinLive = () => P.in === 'room' && G.room?.kind === 'cabin' && (A || walking() || peer()?.pl) ? 1 : 0;
export const planeNow = () => { const p = peer(); if (p?.pl) { const r = p.pl.rotation; return { x: p.pl.position.x, y: p.pl.position.y, z: p.pl.position.z, h: r.y, pit: -r.x, rol: r.z, white: p.cloud || 0, m: p.pl }; } if (walking()) return piloting(); if (A) A.own = 1; return A; };
const wc = new THREE.PerspectiveCamera(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), off = V(0, 0, 0), Y = V(0, 1, 0); let mist = null; const PV0 = V(0, 0, 0);
// where the camera really is: the cabin is bolted to the plane, so wherever the plane goes, it goes
export function outsideCam(cam) {
  const f = planeNow(); E.set(-f.pit, f.h, f.rol, 'YXZ'); Q.setFromEuler(E); off.set(-cam.position.z, cam.position.y + FY, cam.position.x - RX).applyQuaternion(Q); Q.multiply(Q2.setFromAxisAngle(Y, -PI / 2)); wc.fov = cam.fov; wc.aspect = cam.aspect; wc.near = .2; wc.far = 1600; wc.position.set(f.x + off.x, f.y + off.y, f.z + off.z); wc.quaternion.copy(Q).multiply(cam.quaternion); wc.updateProjectionMatrix(); wc.updateMatrixWorld(); return haze(f);
}
function haze(f) {
  if (!mist) { mist = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 8), new THREE.MeshBasicMaterial({ color: '#f4fbff', side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); mist.renderOrder = 99; mist.frustumCulled = false; scene.add(mist); } mist.position.copy(wc.position); mist.material.opacity = f.white || 0; mist.visible = f.white > .01; return wc;
}
export const hideMist = () => { if (mist) mist.visible = false; };
/* ---------- a window seat ---------- */
export function windowSeat(x, side) { // side -1 is the far wall, 1 the near one
  let a = side < 0 ? PI : 0, p = .12, last = null, bob = 0; P.h = a; P.vx = P.vz = 0; const back = [P.x, P.z]; SFX.ui(); G.setCam(a, .12);
  G.slide = { lock: 1, inside: 1, still: 1, win: 1, act: { label: 'Stand up', fn: () => { G.slide = null; P.x = back[0]; P.z = back[1]; P.h = side < 0 ? 0 : PI; G.setCam(P.h, .3); } }, step(R, dt) { bob += dt; if (!cabinLive()) G.slide = null; }, view(R) { const y = yaw(); a += atan2(sin(y - P.h), cos(y - P.h)); const m = side < 0 ? PI : 0, d = clamp(atan2(sin(a - m), cos(a - m)), -1.15, 1.15); a = m + d; P.h = a; const q = pitchNow(); p = clamp(q, -.55, .8); const c = G.cam, s = (G.shake || 0) * .12, j = () => (Math.random() - .5) * s; G.shake = max(0, (G.shake || 0) - .018); c.position.set(RX + x - .1 + sin(d) * .16 * side + j() * .3, 1.62 + j(), side * (1.9 + cos(d) * .1) + j()); c.lookAt(c.position.x + sin(a) * cos(p), c.position.y - sin(p), c.position.z + cos(a) * cos(p)); const fv = c.aspect < 1 ? 74 : 62; if (c.fov !== fv) { c.fov = fv; c.updateProjectionMatrix(); } } };
  if (!G.winT) { G.winT = 1; toast(G.touch ? 'Swipe to look around.' : 'Move the mouse to look around. E to stand up.'); }
}
// the empty chair next to the pilot. x and z: where that chair is
export function frontSeat(sx, sz) {
  const back = [P.x, P.z]; let a = PI / 2, p = 0, u = 0; const c0 = G.cam.position.clone(), qx = sx + .05; SFX.grab(); P.vx = P.vz = 0; P.h = PI / 2; G.setCam(P.h, .1); G.slide = { lock: 1, inside: 1, still: 1, front: 1, act: { label: 'Stand up', fn: () => { G.slide = null; P.x = back[0]; P.z = back[1]; P.h = PI / 2; G.setCam(P.h, .3); } }, step(R, dt) { u = min(1, u + dt * 1.8); if (!cabinLive()) G.slide = null; }, view() { const y = yaw(), c = G.cam, k = (G.shake || 0) * .1, j = () => (Math.random() - .5) * k; a = clamp(a + atan2(sin(y - P.h), cos(y - P.h)), PI / 2 - 2.1, PI / 2 + 2.3); P.h = a; p = clamp(pitchNow() - .1, -.7, .7); G.shake = max(0, (G.shake || 0) - .018); c.position.set(qx + j(), 1.7 + j(), sz * .96 + j()); if (u < 1) { const e = u * u * (3 - 2 * u); c.position.lerpVectors(c0, PV0.copy(c.position), e); } c.lookAt(c.position.x + sin(a) * cos(p), c.position.y - sin(p), c.position.z + cos(a) * cos(p)); const fv = 66; if (c.fov !== fv) { c.fov = fv; c.updateProjectionMatrix(); } } };
  if (!G.frT) { G.frT = 1; toast(G.touch ? 'Best seat on the plane. Swipe to look around. Do not touch anything.' : 'Best seat on the plane. Look around with the mouse. E to stand up. Do not touch anything.'); }
}
/* ---------- out of the door ---------- */
export function bailOut(leave) { const f = planeNow(); if (!f) return; const g = max(-1.4, groundH(f.x, f.z, 300)), q = { x: f.x, z: f.z }; keepIn(q); if (hypot(q.x - f.x, q.z - f.z) > 2) { toast('Nothing but ocean out here, in every direction. Wait until you can see some land.', 1); return; } if (f.y - g < 24) { toast('Too low. That is just falling.', 1); return; } const { x, y, z, h } = f; try { leave(); } catch (e) { console.error('jump', e); } P.in = false; G.slide = null; G.outAt = { x, y: y - 3, z, t: G.t }; warp(x, z, y - 3); /* this also ends whatever you were in the middle of doing in the cabin */ Object.assign(P, { x, y: y - 3, z, h, vx: sin(h) * 9, vz: cos(h) * 9, vy: -2, on: false, swim: false, air: 0, loan: 1 }); G.setCam(h, .5); G.cam.position.set(x - sin(h) * 6, y, z - cos(h) * 6); SFX.whip(); SFX.scream(1.1); burst(x, y - 1, z, 20, ['#fff', '#dfeffb'], .3, 4, 3); banner('WHEEEEE', 'Your parachute is a borrowed umbrella', 2600); }

// where the plane is right now, remembered every moment you are on board. If you ever turn up outside while still standing where the cabin was, this is where you belong
export const markPlane = () => { if (P.in !== 'room' || G.room?.kind !== 'cabin') return; const f = planeNow(); if (f) G.outAt = { x: f.x, y: f.y - 3, z: f.z, t: G.t }; };
export function lostInAir() { const o = G.outAt; if (P.in || P.x < 1200 || abs(P.z) > 60) return; if (!o) { warp(-64, 91); return; } keepIn(o); warp(o.x, o.z, max(o.y, groundH(o.x, o.z, o.y + 3))); Object.assign(P, { on: false, loan: 1, vy: -2, air: 0 }); }
