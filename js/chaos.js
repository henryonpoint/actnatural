// What happens after the crunch: rubble that lies around until somebody drives into it, fires that spread, things that go bang and break more, and water that goes everywhere.
import * as THREE from 'three';
import { G, P, cars, crowd, scene, toast, burst, PK, rr } from './main.js';
import { groundH, baseH } from './city.js';
import { puff } from './play.js';
import { toon } from './toon.js';
import { S as SFX } from './audio.js';
const { sin, cos, abs, min, max, hypot, random, PI, floor, sqrt } = Math, o3 = new THREE.Object3D(), C = new THREE.Color(), HID = new THREE.Matrix4().makeScale(0, 0, 0);
let H = {}; export const hook = o => { H = { ...H, ...o }; }; // smash.js hands over the things only it knows how to do
const me = () => P.car || P, dist = (x, y, z) => { const c = G.cam.position; return hypot(c.x - x, c.y - y, c.z - z); };
/* ---------- pools ---------- */
const pool = (geo, mat, n, sh) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = !!sh; m.receiveShadow = !!sh; for (let i = 0; i < n; i++) { m.setMatrixAt(i, HID); m.setColorAt(i, C.set('#fff')); } m.count = 0; scene.add(m); return m; };
let R = null; const NR = 1300, NF = 90, NB = 260, NS = 240, NW = 1700;
function make() {
  if (R) return; const chunk = new THREE.IcosahedronGeometry(.62, 0), p = chunk.attributes.position; for (let i = 0; i < p.count; i++) { const k = .78 + .4 * abs(sin(p.getX(i) * 31 + p.getY(i) * 17 + p.getZ(i) * 53)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } chunk.computeVertexNormals();
  const flame = new THREE.LatheGeometry([[0, 0], [.34, .06], [.46, .3], [.4, .62], [.24, 1.02], [.1, 1.4], [0, 1.72]].map(v => new THREE.Vector2(...v)), 9);
  R = { a: pool(chunk, toon({}), NR, 1), b: pool(new THREE.BoxGeometry(1, 1, 1), toon({}), NR, 1), f: pool(flame, new THREE.MeshBasicMaterial({ transparent: true, opacity: .93, depthWrite: false }), NF * 5), s: pool(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false }), NS), e: pool(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({}), NB), w: pool(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85 }), NW), o: pool(new THREE.RingGeometry(.8, 1, 44).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f4fdff', transparent: true, opacity: .8, depthWrite: false }), 40), d: pool(new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 160) }; R.f.renderOrder = 3; R.s.renderOrder = 4;
}
/* ---------- rubble ---------- */
const bits = [], fires = [], smoke = [], balls = [], drops = [], marks = [], later = []; let bi = 0, mi = 0;
const KINDS = [['a', 1, 1, 1], ['a', 1, .8, 1.2], ['b', .8, .4, .42], ['b', 2.6, .26, .3], ['b', 1.5, .08, 1.1], ['b', .5, .5, .5]];
export function rubble(x, y, z, v, s, c, hot = 0, life = 240) {
  make(); const k = KINDS[floor(random() * KINDS.length)], q = { x, y, z, vx: v[0], vy: v[1], vz: v[2], rx: random() * 6, ry: random() * 6, rz: 0, wx: rr(-9, 9), wy: rr(-6, 6), wz: rr(-9, 9), k: k[0], sx: k[1] * s, sy: k[2] * s, sz: k[3] * s, s, c, hot, t: life + rr(-20, 20), g: -99, gt: 0, st: 0 }; if (bits.length < NR) bits.push(q); else { bits[bi] = q; bi = (bi + 1) % NR; } return q;
}
function rubbleTick(dt) {
  let na = 0, nb = 0, lit = 0; for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t <= 0) { bits[i] = bits[bits.length - 1]; bits.pop(); bi = 0; }
  for (const b of bits) {
    b.t -= dt; if (!b.st) { b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.wx * dt; b.ry += b.wy * dt; b.rz += b.wz * dt; if ((b.gt -= 1) < 0) { b.gt = 3; b.g = groundH(b.x, b.z, b.y + .5); } const h = b.g + min(b.sy, b.sx) * .45; if (b.y < h) { if (b.g < -1.2) { drop(b.x, -1.2, b.z, b.s); b.t = 0; continue; } b.y = h; if (b.vy < -7 && b.s > .7 && !(thud > G.t)) { thud = G.t + .07; const d = dist(b.x, b.y, b.z); if (d < 90) SFX.thud(min(1, b.s * .5) * (1 - d / 90)); } b.vy = b.vy < -3 ? -b.vy * .33 : 0; b.vx *= .72; b.vz *= .72; b.wx *= .55; b.wy *= .55; b.wz *= .55; if (abs(b.vx) + abs(b.vy) + abs(b.vz) < .9) { b.st = 1; if (b.k === 'b') { b.rx = 0; b.rz = rr(-.08, .08); } if (b.hot > 0 && random() < .5) { fire(b.x, b.g, b.z, 2); b.hot = 0; } } } }
    if (b.hot > 0) { b.hot -= dt; if (lit < 40 && random() < dt * 14) { lit++; ball(b.x, b.y, b.z, rr(.25, .5) * b.s + .15, .35, 1); } }
    const q = min(1, b.t); o3.position.set(b.x, b.y, b.z); o3.rotation.set(b.rx, b.ry, b.rz); o3.scale.set(b.sx * q, b.sy * q, b.sz * q); o3.updateMatrix(); const m = R[b.k], n = b.k === 'a' ? na++ : nb++; m.setMatrixAt(n, o3.matrix); m.setColorAt(n, C.set(b.c));
  }
  for (const [m, n] of [[R.a, na], [R.b, nb]]) { m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
}
let thud = 0, bonk = 0;
// something moving runs into the mess: q has x y z vx vz, how long, how wide and how heavy it is
function plough(q, L, W, up, car) {
  const v = hypot(q.vx, q.vz); if (v < 3) return; const f = q.vx / v, k = q.vz / v; let n = 0, big = 0; const hit = (b, s) => { const dx = b.x - q.x, dz = b.z - q.z; if (abs(dx) > L + 3 || abs(dz) > L + 3 || b.y < q.y - 1.2 || b.y > q.y + up) return 0; const a = dx * f + dz * k, l = dx * k - dz * f; if (abs(a) > L + s || abs(l) > W + s) return 0; const o = Math.sign(l) || 1; b.vx = f * v * rr(.7, 1.25) + k * o * rr(1, 7); b.vz = k * v * rr(.7, 1.25) - f * o * rr(1, 7); b.vy = rr(2, 6) + v * .22; b.wx = rr(-12, 12); b.wy = rr(-9, 9); b.wz = rr(-12, 12); b.st = 0; n++; if (s > big) big = s; return 1; };
  for (const b of bits) if (b.s > .3 || b.st) hit(b, b.s * .5); for (const c of H.chunks?.() || []) { const b = { x: c.p[0], y: c.p[1], z: c.p[2] }; if (hit(b, 1)) { c.v = [b.vx, b.vy, b.vz]; c.w = [b.wx * .5, b.wy * .5, b.wz * .5]; c.st = 0; } }
  if (n && car && q === P.car) { const t = min(.3, n * .012 + big * .07); q.vx *= 1 - t; q.vz *= 1 - t; if (big > .8 && q.on) { q.vy = max(q.vy || 0, 2 + big * 1.5); q.on = false; q.airT = 0; } if (!(bonk > G.t)) { bonk = G.t + .12; SFX.crash(min(1, .3 + big * .4)); G.shake = max(G.shake || 0, .1 + big * .12); } burst(q.x + f * L, q.y + .6, q.z + k * L, 8, ['#fff', '#d8c8b0', '#ffd23f'], .2, 6, 4); } return n;
}
/* ---------- fire ---------- */
export function fire(x, y, z, fuel = 3, fix = 0) { make(); if (fires.length >= NF || y < -1.1) return; for (const f of fires) if (hypot(f.x - x, f.z - z) + abs(f.y - y) < 1.5) { f.t = max(f.t, 14); return; } fires.push({ x, y, z, fuel, fix, t: rr(26, 48), a: 0, s: rr(.8, 1.5), p: random() * 9, n: rr(3, 7), sm: 0 }); mark(x, y, z, rr(1.1, 2)); }
const mark = (x, y, z, r) => { make(); marks[mi] = { x, y: y + .06 + mi * .0002, z, r, t: 200 }; mi = (mi + 1) % 160; };
const F1 = ['#ff5a1f', '#ff8a1f', '#ff7010', '#ffb52e', '#fff0a0'];
function fireTick(dt) {
  let n = 0; for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; f.t -= dt; f.a = min(1, f.a + dt * 1.6); f.p += dt; if (f.t <= 0) { fires.splice(i, 1); continue; } const k = min(1, f.t / 4) * f.a * f.s; if ((f.n -= dt) < 0) { f.n = rr(4, 8); if (f.fuel > 0) { const a = random() * 6.28, r = rr(1.7, 3.4), x = f.x + cos(a) * r, z = f.z + sin(a) * r, y = f.fix ? f.y : groundH(x, z, f.y + 1); if (abs(y - f.y) < 1.6) fire(x, y, z, f.fuel - (random() < .6 ? 1 : 0), f.fix); f.fuel -= .5; } }
    if ((f.sm -= dt) < 0) { f.sm = rr(.35, .7); smoke.length < NS && smoke.push({ x: f.x + rr(-.4, .4), y: f.y + 1.6 * k, z: f.z + rr(-.4, .4), s: rr(.4, .8) * f.s, t: 0, l: rr(2.4, 4), c: PK(['#5a5464', '#6e6878', '#4a4454']) }); }
    for (let j = 0; j < 5; j++) { const a = j * 2.4 + f.p * .4, r = j < 4 ? .42 * k : 0, w = j < 4 ? .8 : .55, h = (j < 4 ? 1 : .8) * (.8 + .35 * sin(f.p * (7 + j * 1.7) + j * 2)); o3.position.set(f.x + cos(a) * r, f.y, f.z + sin(a) * r); o3.rotation.set(sin(f.p * 5 + j) * .14, f.p + j, cos(f.p * 4 + j) * .14); o3.scale.set(k * w, k * h * 1.15, k * w); o3.updateMatrix(); R.f.setMatrixAt(n, o3.matrix); R.f.setColorAt(n++, C.set(F1[j])); }
    if (!f.fix) { for (const c of cars) if (abs(c.x - f.x) < 2.6 && abs(c.z - f.z) < 2.6 && abs(c.y - f.y) < 1.6 && !c.S.boat && !c.own && c !== P.car && !c.rem) { c.burn = (c.burn || 0) + dt; if (c.burn > 3.2 && !c.blown) boomCar(c); } const q = P; if (!P.in && !P.car && !G.slide && P.on && abs(q.x - f.x) < .8 && abs(q.z - f.z) < .8 && abs(q.y - f.y) < 1 && !(P.hot > G.t)) { P.hot = G.t + 2; P.vy = 8; P.on = false; SFX.scream(1.4); burst(P.x, P.y + .6, P.z, 14, ['#ffd23f', '#ff8a1f', '#6e6878'], .18, 3, 4); toast(PK(['HOT HOT HOT HOT HOT', 'Your tail is a little bit toasted.', 'Ow! That is what fire does!'])); } }
  } R.f.count = n; R.f.instanceMatrix.needsUpdate = R.f.instanceColor.needsUpdate = true; SFX.blaze?.(near(fires));
  n = 0; for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; if (s.t > s.l) { smoke[i] = smoke[smoke.length - 1]; smoke.pop(); } } for (const s of smoke) { const u = s.t / s.l; s.y += dt * 3.4; s.x += dt * .9; const q = s.s * (1 + u * 3) * min(1, (1 - u) * 3); o3.position.set(s.x, s.y, s.z); o3.rotation.set(s.t, s.x, 0); o3.scale.setScalar(q); o3.updateMatrix(); R.s.setMatrixAt(n, o3.matrix); R.s.setColorAt(n++, C.set(s.c)); } R.s.count = n; R.s.instanceMatrix.needsUpdate = R.s.instanceColor.needsUpdate = true;
  n = 0; for (const m of marks) { if (!m || (m.t -= dt) <= 0) continue; o3.position.set(m.x, m.y, m.z); o3.rotation.set(0, m.r * 9, 0); o3.scale.set(m.r * min(1, m.t / 5), 1, m.r * .8 * min(1, m.t / 5)); o3.updateMatrix(); R.d.setMatrixAt(n, o3.matrix); R.d.setColorAt(n++, C.set('#2a2430')); } R.d.count = n; R.d.instanceMatrix.needsUpdate = R.d.instanceColor.needsUpdate = true;
}
const near = L => { let d = 60; for (const f of L) d = min(d, dist(f.x, f.y, f.z)); return max(0, 1 - d / 60); };
/* ---------- bang ---------- */
const ball = (x, y, z, r, l, k = 0) => { make(); if (balls.length < NB) balls.push({ x, y, z, r, t: 0, l, k, vx: rr(-1, 1) * r, vy: rr(.4, 1.6) * r, vz: rr(-1, 1) * r }); };
export function explode(x, y, z, r = 6, o = {}) {
  make(); const d = dist(x, y, z), g = groundH(x, z, y + 1); for (let i = 0; i < 6 + r * 1.6; i++) { const a = random() * 6.28, b = rr(-.3, 1), q = random() * r * .62; ball(x + cos(a) * q, y + b * r * .5, z + sin(a) * q, r * rr(.22, .5), rr(.45, 1)); } ball(x, y, z, r * .85, .34, 2);
  for (let i = 0; i < 16 + r * 5; i++) { const a = random() * 6.28, s = rr(8, 26); rubble(x + rr(-1, 1), y + rr(0, 1.4), z + rr(-1, 1), [cos(a) * s, rr(7, 24), sin(a) * s], random() < .2 ? rr(.9, 1.7) : rr(.28, .8), PK(o.cols || ['#cbb9a2', '#a89a90', '#6a6880', '#e6d3bd', '#8a4a34']), random() < .3 ? rr(2, 5) : 0); }
  for (let i = 0; i < 7; i++) smoke.length < NS && smoke.push({ x: x + rr(-r, r) * .4, y: y + rr(0, r) * .4, z: z + rr(-r, r) * .4, s: r * rr(.2, .34), t: 0, l: rr(2.6, 4.6), c: PK(['#3a3444', '#5a5464', '#6e6878']) });
  if (y - g < 3) { mark(x, g, z, r * .7); for (let i = 0; i < 4; i++) { const a = random() * 6.28, q = rr(1, r * .7), X = x + cos(a) * q, Z = z + sin(a) * q; fire(X, groundH(X, Z, g + 1), Z, 3); } } SFX.explode(max(.12, 1 - d / 260)); G.shake = max(G.shake || 0, min(.9, 9 * r / max(12, d * d * .12 + 20) * .25));
  // everything close by goes for a ride
  const R2 = r * 1.7, pushed = (q, k) => { const dx = q.x - x, dz = q.z - z, e = hypot(dx, dz) || 1; if (e > R2 || abs((q.y || 0) - y) > r + 2) return null; const f = (1 - e / R2) * k; return [dx / e * f, dz / e * f, f]; };
  for (const b of bits) if (b.st) { const q = pushed(b, 24); if (q) { b.st = 0; b.vx = q[0]; b.vz = q[1]; b.vy = 4 + q[2] * .7; b.wx = rr(-9, 9); } } for (const c of H.chunks?.() || []) if (c.st) { const q = pushed({ x: c.p[0], y: c.p[1], z: c.p[2] }, 18); if (q) { c.st = 0; c.v = [q[0], 4 + q[2] * .7, q[1]]; } }
  for (const c of cars) { if (c.S.boat || c.sunk || c.mode === 'ai' || c.rem || c === o.not) continue; const q = pushed(c, 20); if (!q) continue; if (c !== P.car) { c.mode = 'loose'; if (c.slot) { c.slot.off = G.t + 60; c.slot.car = null; c.slot = null; } if (!c.own && !c.blown && q[2] > 7 && random() < .6) later.push({ t: rr(.5, 1.6), fn: () => cars.includes(c) && c !== P.car && boomCar(c) }); } c.vx += q[0]; c.vz += q[1]; c.vy = max(c.vy, 5 + q[2] * .7); c.y += .2; c.on = false; c.airT = 0; c.w = rr(-4, 4); }
  for (const p of crowd.list) { if (p.rd || p.st === 'dive' || p.role === 'vendor') continue; const q = pushed(p, 14); if (q) { Object.assign(p, { st: 'dive', tm: 0, dvx: q[0], dvz: q[1], hv: 6 + q[2] * .3 }); if (random() < .4) SFX.scream(rr(.8, 1.3)); } }
  if (!P.in && !P.car && !P.ride && !G.slide) { const q = pushed(P, 22); if (q) { if (P.doing) P.doing = null; Object.assign(P, { stun: 1.1, vx: q[0], vz: q[1], vy: 9 + q[2] * .5, on: false }); SFX.scream(1.3); toast(PK(['KABOOM! You went up. You are coming down.', 'Your eyebrows are over there now.', 'That was VERY loud.'])); } }
  if (o.wall !== 0) H.blast?.(x, y, z, r * (o.k || .8), o.far);
}
export function boomCar(c) { if (c.blown) return; c.blown = 1; const { x, y, z } = c; explode(x, y + .8, z, 4.6, { not: c, cols: [c.g.userData.col || '#e8384f', '#3a3444', '#8a96a8', '#dfe6ee'] }); c.mode = 'loose'; if (c.slot) { c.slot.off = G.t + 90; c.slot.car = null; c.slot = null; } c.vy = rr(13, 19); c.y += .3; c.on = false; c.airT = 0; c.vx += rr(-5, 5); c.vz += rr(-5, 5); c.w = rr(-6, 6); c.g.userData.setPaint?.('#3a3640'); }
// a seeded little dice, so that friends see the same bangs in the same places
const dice = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// called for every hole a plane makes: far is somebody else's plane
export function wreck(x, y, z, dx, dz, col, far, wall = 1) {
  make(); const D = dice(floor(abs(x * 91 + z * 57 + y * 13) * 10) % 2147483646 + 1), cols = [col, '#cbb9a2', '#e6d3bd', '#8a4a34', '#a89a90', '#6a6880', '#c98d5a'];
  for (let i = 0; i < 150; i++) { const out = random() < .62 ? 1 : -.7, s = rr(5, 34) * out, l = rr(-15, 15); rubble(x + dx * out * 5 + dz * rr(-7, 7), y + rr(-4, 4.5), z + dz * out * 5 - dx * rr(-7, 7), [dx * s + dz * l, rr(-2, 19), dz * s - dx * l], random() < .16 ? rr(1, 2.1) : rr(.25, .9), PK(cols), random() < .22 ? rr(2, 6) : 0); }
  for (let i = 0; i < 9; i++) ball(x + rr(-4, 4), y + rr(-3, 3), z + rr(-4, 4), rr(1.4, 3.2), rr(.5, 1)); for (let i = 0; i < 12; i++) smoke.length < NS && smoke.push({ x: x + rr(-6, 6), y: y + rr(-4, 4), z: z + rr(-6, 6), s: rr(1, 2.2), t: 0, l: rr(3, 5), c: PK(['#b8a894', '#cbb9a2', '#6e6878']) });
  const n = 2 + (D() < .6 ? 1 : 0); for (let i = 0; i < n; i++) { const a = D() * 6.28, q = 4 + D() * 7, X = x + cos(a) * q, Y = max(5, y + (D() - .55) * 11), Z = z + sin(a) * q, r = 4.6 + D() * 2.6; later.push({ t: .7 + i * (1 + D() * 1.4), fn: () => explode(X, Y, Z, r, { far, wall: wall && i < 2 ? 1 : 0 }) }); }
  for (let i = 0; i < 7; i++) fire(x + rr(-6, 6), y + rr(-3.2, -1.4), z + rr(-6, 6), 2, 1);
}
/* ---------- water ---------- */
let foam = 0; const rings = []; const drop = (x, y, z, s, v) => { make(); if (drops.length < NW) drops.push({ x, y, z, s: s * .5 + .1, vx: v ? v[0] : rr(-2, 2), vy: v ? v[1] : rr(3, 7), vz: v ? v[2] : rr(-2, 2), c: PK(['#ffffff', '#cfeef8', '#8fdcf2', '#5fc4e8']), t: 5 }); };
export function gush(x, z, vx, vz, k = 1) { // k: 1 is a whole plane going in
  make(); const v = hypot(vx, vz) || 1, f = vx / v, q = vz / v, y = -1.4; for (let i = 0; i < 5; i++) rings.push({ x: x + f * i * 2, z: z + q * i * 2, t: -i * .16, r: rr(18, 34) * (.5 + k * .5) }); for (let i = 0; i < 820 * k; i++) { const m = i % 3, a = random() * 6.28; if (m === 0) { const s = rr(1, 24), big = random() < .3; drop(x + cos(a) * 3, y, z + sin(a) * 3, big ? rr(1.6, 3) : rr(.3, 1.3), [cos(a) * s + f * v * .3, rr(14, 48 - s) * (.5 + k * .5), sin(a) * s + q * v * .3]); } else { const o = i % 2 ? 1 : -1, u = rr(-10, 10), s = rr(8, 46); drop(x + f * u + q * o * 2, y, z + q * u - f * o * 2, random() < .25 ? rr(1.4, 2.6) : rr(.25, 1.1), [q * o * s + f * v * rr(.1, .8), rr(8, 30), -f * o * s + q * v * rr(.1, .7)]); } }
  for (let i = 0; i < 26 * k; i++) puff(x + rr(-9, 9), y + rr(.4, 3), z + rr(-9, 9), i % 2 ? '#ffffff' : '#d8f4ff', rr(1.6, 3)); const d = dist(x, 0, z); SFX.geyser(max(.1, 1 - d / 240) * k); G.shake = max(G.shake || 0, d < 80 ? .6 * k : 0);
  for (const c of cars) if (c.S.boat && !c.rem) { const e = hypot(c.x - x, c.z - z); if (e < 26) { c.vx += (c.x - x) / (e || 1) * (26 - e) * .7; c.vz += (c.z - z) / (e || 1) * (26 - e) * .7; c.w = (c.w || 0) + rr(-1, 1); } }
  if (!P.in && !P.car && !G.slide) { const e = hypot(P.x - x, P.z - z); if (e < 22) { Object.assign(P, { vx: (P.x - x) / (e || 1) * 16, vz: (P.z - z) / (e || 1) * 16, vy: 11, on: false, swim: false }); toast('SPLOOOSH! You are wetter than the ocean.'); } }
}
// skimming just above the sea throws up two walls of spray
export function wake(x, z, vx, vz, h, dt) { const v = hypot(vx, vz) || 1, f = vx / v, q = vz / v, n = dt * 330 * (1 - h / 5); make(); for (let i = 0; i < n || random() < n - i; i++) { const o = random() < .5 ? 1 : -1; drop(x - f * rr(0, 9) + q * o * 2, -1.4, z - q * rr(0, 9) - f * o * 2, rr(.4, 1.3), [q * o * rr(4, 13) + f * v * .25, rr(5, 14), -f * o * rr(4, 13) + q * v * .25]); if (i > 40) break; } if (!(foam > G.t)) { foam = G.t + .22; SFX.spray2?.(1 - h / 5); } }
/* ---------- every frame ---------- */
export function chaosTick(dt) {
  if (!R) return; for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) { const f = later[i].fn; later.splice(i, 1); f(); }
  if (bits.length) { if (P.car && !P.car.S.fly && !P.car.S.boat) plough(P.car, P.car.S.L / 2, P.car.S.W / 2, 2.2, 1); for (const c of cars) if (c !== P.car && !c.S.boat && c.mode !== 'parked' && hypot(c.vx, c.vz) > 4) plough(c, c.S.L / 2, c.S.W / 2, 2, 1); if (!P.car && !P.in && !G.slide && hypot(P.vx, P.vz) > 3) plough({ x: P.x, y: P.y, z: P.z, vx: P.vx * .6, vz: P.vz * .6 }, .5, .5, 1); }
  if (bits.length || R.a.count || R.b.count) rubbleTick(dt); if (fires.length || smoke.length || R.f.count || R.s.count || marks.length) fireTick(dt);
  if (balls.length || R.e.count) { let n = 0; for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; if ((b.t += dt) > b.l) { balls[i] = balls[balls.length - 1]; balls.pop(); } } for (const b of balls) { const u = b.t / b.l, s = b.r * (b.k === 2 ? .4 + u * 1.1 : sqrt(min(1, u * 3)) * (1 - max(0, u - .5) * 1.7)); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; o3.position.set(b.x, b.y, b.z); o3.rotation.set(b.t * 3, b.x, 0); o3.scale.setScalar(max(.01, s)); o3.updateMatrix(); R.e.setMatrixAt(n, o3.matrix); R.e.setColorAt(n++, C.set(u < .16 ? '#fffbe0' : u < .36 ? '#ffd84a' : u < .6 ? '#ff8a1f' : u < .8 ? '#d5481f' : '#4a3a44')); } R.e.count = n; R.e.instanceMatrix.needsUpdate = R.e.instanceColor.needsUpdate = true; }
  if (rings.length || R.o.count) { let n = 0; for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 1.9) rings.splice(i, 1); for (const q of rings) { if (q.t < 0 || n > 38) continue; const u = q.t / 1.9; o3.position.set(q.x, -1.34 + n * .004, q.z); o3.rotation.set(0, q.r, 0); o3.scale.setScalar((3 + sqrt(u) * q.r) * min(1, (1 - u) * 6 + .01)); o3.updateMatrix(); R.o.setMatrixAt(n, o3.matrix); R.o.setColorAt(n++, C.set(u > .6 ? '#9fe0f4' : '#ffffff')); } R.o.count = n; R.o.instanceMatrix.needsUpdate = R.o.instanceColor.needsUpdate = true; }
  if (drops.length || R.w.count) { let n = 0; for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy -= 24 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.t -= dt; if (d.t < 0 || d.vy < 0 && d.y < -1.5) { drops[i] = drops[drops.length - 1]; drops.pop(); } } for (const d of drops) { const st = 1 + min(1.2, abs(d.vy) * .05); o3.position.set(d.x, d.y, d.z); o3.rotation.set(0, d.x, 0); o3.scale.set(d.s, d.s * st, d.s); o3.updateMatrix(); R.w.setMatrixAt(n, o3.matrix); R.w.setColorAt(n++, C.set(d.c)); } R.w.count = n; R.w.instanceMatrix.needsUpdate = R.w.instanceColor.needsUpdate = true; }
}
export const ploughAt = q => { if (R && bits.length) { plough(q, 9.5, 2.2, 5); plough({ ...q, x: q.x, z: q.z }, 3, 11, 3.4); } }; // a whole plane going through it
export const chaosNow = () => ({ bits: bits.length, fires: fires.length, later: later.length, drops: drops.length, balls: balls.length });
