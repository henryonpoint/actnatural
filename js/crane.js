// The dock cranes. Climb into the cab, swing the hook about, pick containers up and stack them as high as you dare.
import * as THREE from 'three';
import { G, P, K, axis, scene, toast, burst, save, yaw, ducks } from './main.js';
import { warp } from './play.js';
import { S as SFX } from './audio.js';
import { spots, grid, groundH, mats } from './city.js';
import { Geo } from './city.js';
import { crew, tellBoxes } from './crew.js';
const { abs, min, max, sin, cos, hypot, round, floor, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v)), TOP = 19.2, COL = { '#c94b33': 'red', '#2c7f8c': 'teal', '#e0a02d': 'yellow', '#3b5f9a': 'blue', '#5a8f52': 'green', '#d9d4c6': 'white', wood: 'wooden' }, SW = { wood: '#c98d5a' };
export const boxes = []; const yards = []; let C = null, ring = null, line = null, padM = null, built = false, hud = null, told = '';
const geos = {}; function boxGeo(c) {
  if (geos[c]) return geos[c]; const g = new Geo(), dk = q => '#' + new THREE.Color(q).multiplyScalar(.78).getHexString();
  if (c === 'wood') { g.box(0, .06, 0, 2.34, 2.28, 2.34, '#c98d5a'); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.box(s * 1.1, 0, t * 1.1, .26, 2.4, .26, '#8a5a34'); g.box(0, t > 0 ? 2.14 : 0, s * 1.1, 2.4, .26, .26, '#8a5a34'); g.box(s * 1.1, t > 0 ? 2.14 : 0, 0, .26, .26, 2.4, '#8a5a34'); } for (const s of [-1, 1]) { g.add(new THREE.BoxGeometry(2.7, .24, .08), 0, 1.2, s * 1.19, '#a8703f', 1, 1, 1, 0, 0, .72); g.add(new THREE.BoxGeometry(.08, .24, 2.7), s * 1.19, 1.2, 0, '#a8703f', 1, 1, 1, 0, .72); } }
  else { const d = dk(c); g.box(0, 0, 0, 6.1, 2.42, 2.45, c); for (let q = -2.7; q <= 2.8; q += .6) g.box(q, .15, 0, .22, 2.1, 2.56, d); g.box(0, 0, 0, 6.2, .16, 2.55, d); g.box(0, 2.3, 0, 6.2, .14, 2.55, d); for (const s of [-1, 1]) { g.box(3.06, .2, s * .55, .06, 1.95, .95, d); for (const q of [-1, 1]) g.box(s * 2.95, 2.4, q * 1.15, .26, .08, .26, '#3a3f4c'); } }
  return geos[c] = g.build();
}
const mesh = g => { const m = new THREE.Mesh(g, mats.plain); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
function gridAt(b) { if (b.b) grid.del(b.b); b.b = grid.add({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, z0: b.z - b.d / 2, z1: b.z + b.d / 2, y0: b.y - .15, y1: b.y + b.h }); }
function build() {
  built = true; const mv = G.yard || {}; const add = (y, x, yy, z, c) => { const i = boxes.length, wd = c === 'wood', b = { i, yd: y, c, w: wd ? 2.4 : 6.1, d: wd ? 2.4 : 2.45, h: wd ? 2.4 : 2.5, x, y: yy, z, vx: 0, vz: 0, vy: 0, tilt: 0, rest: 1 }, s = mv[i]; if (s) { b.x = s[0]; b.y = s[1]; b.z = s[2]; } b.m = mesh(boxGeo(c)); b.m.position.set(b.x, b.y, b.z); gridAt(b); boxes.push(b); };
  spots.cranes.forEach(([x, z], i) => {
    const boom = new Geo(), Y = '#f0a52b', D = '#c97f14'; boom.box(-13.5, 20.7, 0, 43, .9, 1.5, Y); for (let q = -34; q < 7; q += 2.05) boom.add(new THREE.BoxGeometry(.2, 1.5, .2), q, 22.3, 0, D, 1, 1, 1, 0, 0, floor(q) % 2 ? .75 : -.75); boom.box(-13.5, 22.8, 0, 42, .3, .5, Y); boom.box(1, 21.4, 0, 1, 4, 1, D); boom.box(5.6, 19.6, 0, 3, 1.5, 3, '#6b7382');
    boom.box(-2.2, 17.2, 2.2, 2.4, 2.7, 2.4, '#f7f3ea'); boom.box(-3.42, 17.9, 2.2, .06, 1.6, 2, '#23405c'); boom.box(-2.2, 17.9, 3.43, 1.9, 1.5, .06, '#23405c'); boom.box(-2.2, 19.9, 2.2, 2.7, .25, 2.7, '#ff6b4a'); boom.box(-2.2, 19.9, 1, .4, 1, .4, D);
    const tr = new Geo(); tr.box(0, 20.2, 0, 2.2, .6, 2.2, '#3a3f4c'); for (const s of [-1, 1]) for (const t of [-1, 1]) tr.add(new THREE.CylinderGeometry(.26, .26, .3, 14).rotateX(1.57), s * .8, 20.75, t * .95, '#8a96a8'); const hk = new Geo(); hk.box(0, .1, 0, 5.4, .34, .5, Y); hk.box(0, .1, 0, .5, .3, 2.3, Y); hk.box(0, .4, 0, 1.4, .5, 1, '#d8452f'); for (const s of [-1, 1]) for (const t of [-1, 1]) hk.box(s * 2.5, -.08, t * .9, .3, .3, .3, '#3a3f4c'), hk.box(s * 2.5, .1, 0, .3, .26, 2.1, Y); const cb = new Geo(); for (const s of [-1, 1]) for (const t of [-1, 1]) cb.box(s * .5, 0, t * .35, .07, 1, .07, '#2b2d35');
    yards.push({ i, x, z, bx: x + 2, bz: z, vx: 0, vz: 0, hy: 14, sx: 0, sz: 0, ux: 0, uz: 0, held: null, st: 'idle', boom: mesh(boom.build()), tr: mesh(tr.build()), hk: mesh(hk.build()), cb: mesh(cb.build()) });
    for (const [a, b, c, n] of spots.yard.filter(s => s[4] === i)) for (let q = 0; q < n; q++) add(i, a, .15 + q * 2.5, b, c[q]);
    for (const [a, b] of [[x - 6.6, z - 6.6], [x - 9.6, z - 6.6], [x + 6.4, z + 1]]) add(i, a, .15, b, 'wood');
  });
}
const mine = y => boxes.filter(b => b.yd === y.i), over = (a, b, m = .12) => abs(a.x - b.x) < (a.w + b.w) / 2 - m && abs(a.z - b.z) < (a.d + b.d) / 2 - m;
// what is right under this box, and is its middle actually on something?
function under(b, y) { let h = max(.15, groundH(b.x, b.z, .4) - 0), on = []; h = .15; for (const o of mine(y)) if (o !== b && o !== y.held && over(b, o) && o.y + o.h <= b.y + .35) { const t = o.y + o.h; if (t > h + .05) { h = t; on = [o]; } else if (abs(t - h) < .06) on.push(o); } return { h, on, ok: !on.length || on.some(o => abs(b.x - o.x) < o.w / 2 && abs(b.z - o.z) < o.d / 2) || on.length > 1 }; }
function thud(b, v) { SFX.land(); if (v > 5) { SFX.crash(min(1, v / 18)); if (hypot(P.x - b.x, P.z - b.z) < 60) G.shake = min(.6, v * .03); for (let i = 0; i < 4; i++) burst(b.x + (i % 2 ? 1 : -1) * b.w / 2, b.y + .2, b.z + (i > 1 ? 1 : -1) * b.d / 2, 6, ['#e8e0d0', '#fff', '#cfc6b4'], .25, 3, 2, 1.5); } }
function fall(y, dt) {
  for (const b of mine(y)) {
    if (b === y.held) continue; const u = under(b, y); if (b.rest) { if (u.h < b.y - .06 || !u.ok) { b.rest = 0; b.vy = 0; } else continue; }
    if (b.y > u.h + .02) { b.vy -= 24 * dt; b.y += b.vy * dt; if (b.y <= u.h) { b.y = u.h; const v = -b.vy; b.vy = 0; thud(b, v); } }
    if (b.y <= u.h + .03) { b.y = u.h; if (u.ok) { b.rest = 1; b.vx = b.vz = 0; b.say = 0; gridAt(b); settle(y, b); } else { const o = u.on[0]; let dx = b.x - o.x, dz = b.z - o.z; const px = abs(dx) / o.w, pz = abs(dz) / o.d; if (px > pz) { dz = 0; dx = Math.sign(dx) || 1; } else { dx = 0; dz = Math.sign(dz) || 1; } b.vx += dx * 14 * dt; b.vz += dz * 14 * dt; b.tl = dx ? -dx : dz; b.ta = dx ? 'z' : 'x'; b.tilt = min(.42, b.tilt + dt * 1.6); if (!b.say) { b.say = 1; SFX.scream(); toast('It is tipping!'); } } }
    b.x = clamp(b.x + b.vx * dt, y.x - 17, y.x + 15.5); b.z = clamp(b.z + b.vz * dt, y.z - 17, y.z + 17); if (b.y > u.h + .4 || b.rest) b.tilt = max(0, b.tilt - dt * 2);
  }
}
/* ---------- orders ---------- */
const PADX = 6.5, PADZ = -6.5;
function order(y) { // a tower to build on the painted pad, colour by colour
  const all = mine(y).filter(b => b.c !== 'wood' && !stuck(b)), n = min(all.length, 2 + min(3, floor((G.crn || 0) / 2))), w = []; const pool = all.slice(); while (w.length < n && pool.length) w.push(pool.splice(floor(Math.random() * pool.length), 1)[0].c); y.ord = { w, t: 0 };
}
const padStack = y => mine(y).filter(b => b.rest && b !== y.held && abs(b.x - y.x - PADX) < 1.7 && abs(b.z - y.z - PADZ) < 1.3).sort((a, b) => a.y - b.y);
export function orderAt(y) { const s = padStack(y); let n = 0; while (n < y.ord.w.length && s[n]?.c === y.ord.w[n]) n++; return [n, s]; }
function settle(y, b) {
  if (C !== y) return; const s = mine(y).reduce((m, o) => max(m, o.rest ? round((o.y + o.h - .15) / 2.45) : 0), 0); if (s > (G.crTop || 3)) { G.crTop = s; SFX.win(); toast(s > 6 ? `A tower of ${s}! That is as high as the crane goes!` : `New record: ${s} high!`); G.coins += s * 5; burst(b.x, b.y + 3, b.z, 40, ['#ffd23f', '#ff6b4a', '#7ff0e0', '#fff'], .3, 7, 6); }
  if (y.ord) { const [n, st] = orderAt(y); if (n === y.ord.w.length && st.length === n) { const fast = max(0, 60 + n * 25 - y.ord.t), pay = 25 * n + round(fast / 4) * 2; G.coins += pay; G.crn = (G.crn || 0) + 1; SFX.win(); SFX.horn(1); toast(`Order done! $${pay}${fast > 0 ? ' with a speed bonus' : ''}. The next one is already here.`); burst(y.x + PADX, b.y + 3, y.z + PADZ, 50, ['#ffd23f', '#7ff0e0', '#fff'], .3, 7, 7); y.ord = null; y.wait = 2.5; } else if (st.includes(b)) { if (b.c === y.ord.w[st.indexOf(b)] && n > st.indexOf(b)) { SFX.coin(); toast('Lovely. Perfectly placed.'); } else toast(`That should be a ${COL[y.ord.w[min(n, y.ord.w.length - 1)]]} one. Lift it off again.`, 1); } }
  tellAll(y); keep(); save();
}
function keep() { G.yard = {}; for (const b of boxes) if (b.rest) G.yard[b.i] = [b.x, b.y, b.z].map(v => round(v * 100) / 100); }
const tellAll = y => { if (crew.net) tellBoxes(mine(y).filter(b => b !== y.held).map(b => [b.i, ...[b.x, b.y, b.z].map(v => round(v * 100) / 100)])); };
export function hearBoxes(l) { if (!built || !Array.isArray(l)) return; for (const q of l.slice(0, 40)) { const b = Array.isArray(q) && boxes[q[0]]; if (!b || q.some(v => !Number.isFinite(v)) || C && C.held === b) continue; const y = yards[b.yd]; if (abs(q[1] - y.x) > 18 || abs(q[3] - y.z) > 18 || q[2] < 0 || q[2] > 24) continue; b.x = q[1]; b.y = q[2]; b.z = q[3]; b.rest = 1; b.vx = b.vz = b.vy = b.tilt = 0; gridAt(b); } }
export const craneOut = () => C ? [C.i, ...[C.bx, C.bz, C.hy].map(v => round(v * 100) / 100), C.held ? C.held.i : -1] : null;
export const craneClean = q => Array.isArray(q) && q.length === 5 && q.every(Number.isFinite) ? q : null;
const duckOn = b => ducks.some(d => !d.got && abs(d.x - b.x) < 2 && abs(d.z - b.z) < 1.5 && d.y > b.y), stuck = duckOn;
const inUse = y => { for (const p of crew.peers.values()) if (p.s?.cn && p.s.cn[0] === y.i) return p.s.n; return ''; };
/* ---------- in the cab ---------- */
export function craneActs(o) { if (!built) return; for (const y of yards) if (abs(y.x + 18.5 - P.x) < 9 && abs(y.z - P.z) < 18) for (const s of [-13, 13]) o(y.x + 17, y.z + s, 3, inUse(y) ? `${inUse(y)} is up there` : 'Take the crane controls', () => { if (inUse(y)) return; start(y); }, .2); }
export const craneAct = () => C ? { label: C.st === 'idle' ? C.held ? 'Lower it' : 'Grab' : '...', now: 1, x: P.x, z: P.z, fn: grab } : null;
export const startCrane = i => { if (!built) build(); start(yards[i]); };
function start(y) {
  if (P.car) return; document.body.classList.add('crn'); C = G.crane = y; y.st = 'idle'; y.held = null; y.hy = 14; y.vx = y.vz = 0; P.hide = null; P.sneak = false; SFX.clank(); if (!y.ord) order(y); told = ''; if (!hud) { hud = document.createElement('div'); hud.id = 'crn'; document.body.append(hud); }
  if (!G.crHi) { G.crHi = 1; toast(G.touch ? 'Left thumb moves the hook. Tap Grab to pick up, tap again to set it down.' : 'Move the hook with W A S D. E grabs and sets down. Space lets go from up high. F climbs out.'); }
}
export function craneOff() { const y = C; if (!y) return; if (y.held) { const b = y.held; y.held = null; b.rest = 0; b.vy = 0; } y.st = 'idle'; C = G.crane = null; hud.style.display = 'none'; document.body.classList.remove('crn'); ring.visible = line.visible = false; if (padM) padM.visible = false; warp(y.x + 16.6, y.z + 11, .2); P.h = Math.PI; G.crCam = 0; keep(); save(); }
function pickAt(y) { let t = null; for (const b of mine(y)) if (b.rest && abs(y.bx - b.x) < b.w / 2 + .3 && abs(y.bz - b.z) < b.d / 2 + .3 && (!t || b.y > t.y)) t = b; return t; }
function grab() { const y = C; if (!y || y.st !== 'idle') return; if (y.held) { y.st = 'down'; SFX.clank(); return; } const b = pickAt(y); if (!b) { toast('Nothing under the hook. Line up the ring with a box.', 1); SFX.ui(); return; } if (duckOn(b)) { toast('There is a rubber duck on that one. You could never. Climb up and get it first.', 1); return; } y.tgt = b; y.st = 'reach'; SFX.clank(); }
export function craneStep(dt) {
  const y = C, [mx, my] = axis(), fx = sin(yaw()), fz = cos(yaw()), busy = y.st !== 'idle', w = busy ? 0 : 1, sp = 9.5, ax = (fx * my - fz * mx) * w * sp, az = (fz * my + fx * mx) * w * sp, ox = y.vx, oz = y.vz, k = 1 - Math.exp(-3.4 * dt);
  y.vx += (ax - y.vx) * k; y.vz += (az - y.vz) * k; if (busy) { y.vx *= 1 - min(1, dt * 6); y.vz *= 1 - min(1, dt * 6); } y.bx += y.vx * dt; y.bz += y.vz * dt; const cx = clamp(y.bx, y.x - 15.2, y.x + 13.5), cz = clamp(y.bz, y.z - 14, y.z + 14); if (cx !== y.bx) { y.bx = cx; y.vx = 0; } if (cz !== y.bz) { y.bz = cz; y.vz = 0; }
  // the load swings behind the trolley like a load does
  const L = max(2, 20 - y.hy), pull = 9.8 / L * 2.2; y.ux += (-(y.vx - ox) / dt * .16 - y.sx * pull - y.ux * 1.5) * dt * 1; y.uz += (-(y.vz - oz) / dt * .16 - y.sz * pull - y.uz * 1.5) * dt; y.sx = clamp(y.sx + y.ux * dt, -1.6, 1.6); y.sz = clamp(y.sz + y.uz * dt, -1.6, 1.6); if (busy) { y.sx *= 1 - min(1, dt * 5); y.sz *= 1 - min(1, dt * 5); }
  if (y.st === 'reach') { const b = y.tgt, t = b.y + b.h + .02; y.bx += (b.x - y.bx) * min(1, dt * 6); y.bz += (b.z - y.bz) * min(1, dt * 6); y.hy = max(t, y.hy - 15 * dt); if (y.hy <= t + .001 && abs(y.bx - b.x) + abs(y.bz - b.z) < .1) { y.held = b; b.rest = 0; b.tilt = 0; if (b.b) { grid.del(b.b); b.b = null; } y.st = 'up'; SFX.grab(); SFX.clank(); } }
  else if (y.st === 'up') { const t = y.held ? 18.6 : 14; y.hy = min(t, y.hy + 13 * dt); if (y.hy >= t) y.st = 'idle'; else if (y.hy > 18.6) y.st = 'idle'; }
  else if (y.st === 'down') { const b = y.held, u = (b.x = y.bx, b.z = y.bz, b.y = y.hy - b.h, under(b, y)); const g = b.y - u.h; y.hy = max(u.h + b.h, y.hy - max(2.2, min(13, g * 4)) * dt); if (y.hy <= u.h + b.h + .005) { b.y = u.h; b.vy = 0; b.vx = b.vz = 0; b.rest = 0; y.held = null; y.st = 'up'; thud(b, 2); } }
  else if (!y.held && y.hy < 14) y.hy = min(14, y.hy + 9 * dt); else if (!y.held && y.hy > 14) y.hy = max(14, y.hy - 9 * dt);
  if (P.jb > 0) { P.jb = 0; if (y.held && y.st === 'idle') { const b = y.held; y.held = null; b.vx = y.vx * .8 + y.ux; b.vz = y.vz * .8 + y.uz; b.vy = 0; b.rest = 0; SFX.clank(); SFX.whip(); if (!G.crBomb) { G.crBomb = 1; toast('Bombs away!'); } } }
  if (y.held) Object.assign(y.held, { x: y.bx + y.sx, z: y.bz + y.sz, y: y.hy - y.held.h }); if (!y.ord) { if ((y.wait -= dt) < 0 || y.wait === undefined) order(y); } else y.ord.t += dt;
  if (abs(y.vx) + abs(y.vz) > 1 && (y.hum = (y.hum || 0) - dt) < 0) { y.hum = .5; SFX.ui(); }
  Object.assign(P, { x: y.x + 16.3, y: 17.35, z: y.bz + 2.2, h: atan2(y.bx - y.x - 16, y.bz - y.bz - 1.2), vx: 0, vz: 0, vy: 0, on: true, mv: false, run: false, swim: false, sneak: false });
}
export const craneFocus = () => { const y = C, h = y.held ? y.hy - 2 : y.hy * .5; return [y.bx, max(3.5, min(11, h)), y.bz]; };
/* ---------- every frame ---------- */
export function craneTick(dt) {
  if (!spots.cranes) return; if (!built) build(); if (P.in && !C) return; for (const y of yards) {
    const nr = abs(P.x - y.x) < 190 && abs(P.z - y.z) < 190; if (nr !== y.nr) { y.nr = nr; for (const m of [y.boom, y.tr, y.hk, y.cb]) m.visible = nr; for (const b of mine(y)) b.m.visible = nr; } if (!nr) continue;
    let q = null; if (y !== C) { for (const p of crew.peers.values()) if (p.s?.cn && p.s.cn[0] === y.i) q = p.s.cn; if (q) { const k = min(1, dt * 9); y.bx += (clamp(q[1], y.x - 16, y.x + 16) - y.bx) * k; y.bz += (clamp(q[2], y.z - 16, y.z + 16) - y.bz) * k; y.hy += (clamp(q[3], 0, 20) - y.hy) * k; const b = boxes[q[4]]; if (b && b.yd === y.i) { if (y.held !== b) { y.held = b; if (b.b) { grid.del(b.b); b.b = null; } } Object.assign(b, { x: y.bx, z: y.bz, y: y.hy - b.h }); } else if (y.held) { y.held.rest = 0; y.held.vy = 0; y.held = null; } y.peer = 1; } else if (y.peer) { y.peer = 0; if (y.held) { y.held.rest = 0; y.held = null; } } }
    if (y === C || q || y.live > G.t) { if (y === C) y.live = G.t + 8; fall(y, dt); }
    y.boom.visible = !(y === C && G.crHide); y.boom.position.set(y.x + 18.5, 0, y.bz); y.tr.position.set(y.bx, 0, y.bz); y.hk.position.set(y.bx + y.sx, y.hy, y.bz + y.sz); const h = 20.2 - y.hy - .8; y.cb.position.set(y.bx + y.sx * .5, y.hy + .8, y.bz + y.sz * .5); y.cb.scale.y = h; y.cb.rotation.set(-y.sz / h, 0, y.sx / h);
    for (const b of mine(y)) { b.m.position.set(b.x, b.y, b.z); b.m.rotation.set(b.ta === 'x' ? b.tilt * b.tl : 0, 0, b.ta === 'z' ? b.tilt * b.tl : 0); if (b === y.held) b.m.rotation.set(-(y.sz || 0) * .06, 0, (y.sx || 0) * .06); }
  }
  if (!ring) { ring = new THREE.Mesh(new THREE.BoxGeometry(1, .06, 1), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .55, depthWrite: false })); line = new THREE.Mesh(new THREE.BoxGeometry(.07, 1, .07), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .6 })); const g = new Geo(); for (const s of [-1, 1]) { g.box(0, 0, s * 1.5, 7, .05, .22, '#ffd23f'); g.box(s * 3.4, 0, 0, .22, .05, 3.2, '#ffd23f'); g.box(s * 1.7, 0, 0, .3, .05, 2.4, '#ffd23f'); } padM = mesh(g.build()); padM.castShadow = false; scene.add(ring, line); ring.visible = line.visible = padM.visible = false; }
  if (C) {
    const y = C, b = y.held, probe = b || { x: y.bx, z: y.bz, w: .6, d: .6, y: 40, h: 1 }, u = under({ ...probe, y: b ? b.y : 40 }, y), t = b ? null : pickAt(y); padM.visible = true; padM.position.set(y.x + PADX, .17, y.z + PADZ); ring.visible = line.visible = y.st === 'idle' || y.st === 'down'; ring.scale.set(b ? b.w : t ? t.w + .3 : 1.4, 1, b ? b.d : t ? t.d + .3 : 1.4); ring.position.set(b ? b.x : t ? t.x : y.bx, u.h + .06, b ? b.z : t ? t.z : y.bz); if (t) ring.position.y = t.y + t.h + .08; ring.material.color.set(b ? u.ok ? '#6fe07f' : '#ff5b3a' : t ? '#6fe07f' : '#ffd23f'); const lo = ring.position.y, hi = b ? b.y : y.hy; line.scale.y = max(.1, hi - lo); line.position.set(b ? b.x : y.bx, (hi + lo) / 2, b ? b.z : y.bz);
    const [n] = y.ord ? orderAt(y) : [0], k = y.ord ? y.ord.w.join() + n + y.st + !!b + G.touch : 'w' + G.touch; hud.style.display = G.state === 'play' ? 'flex' : 'none'; if (k !== told) { told = k; hud.textContent = ''; const s = document.createElement('span'); s.textContent = y.ord ? 'Stack on the yellow pad:' : 'Next order coming up'; hud.append(s); if (y.ord) y.ord.w.forEach((c, i) => { const e = document.createElement('i'); e.style.background = SW[c] || c; e.textContent = i < n ? '✓' : i + 1; e.title = COL[c]; e.className = i === n ? 'now' : ''; hud.append(e); }); const f = document.createElement('button'); f.textContent = G.touch ? 'Climb out' : 'F  Climb out'; f.onclick = craneOff; hud.append(f); }
  }
}
