// Skateboards you own and really ride: push, carve, ollie, spin, kickflip and grind.
import * as THREE from 'three';
import { G, P, K, $, cars, scene, crowd, axis, toast, save, burst, damp, wrap, clamp, PK, rr, portraits } from './main.js';
import { S as SFX } from './audio.js';
import { Geo, mats, groundH, pushOut, WATER } from './city.js';
import { puff, scare } from './play.js';
import { choices } from './items.js';
import { SK8 } from './skatepark.js';
const { sin, cos, abs, floor, round, max, min, hypot, atan2, exp, random, sign, PI } = Math, INK = '#2a2438', POP = ['#ff5b4a', '#ffc53d', '#4cc9b0', '#7a5bd0', '#ff8fb4'];
// name, price, top speed, push, pop, one line, deck color, wheel color
export const BOARDS = {
  classic: ['The Classic', 30, 17, 15, 7.2, 'Seven layers of maple. One layer of courage.', '#e8384f', '#fff4e0'],
  banana: ['Banana Split', 45, 18, 16, 8.4, 'Extra bouncy. Smells like potassium.', '#ffd23f', '#8a5a34'],
  gator: ['Gator Grin', 60, 20, 17, 7.6, 'It has more teeth than you do. Barely.', '#5fae3f', '#ffffff'],
  glow: ['Night Light', 85, 21, 18, 7.8, 'Wheels that glow. For being seen. Loudly.', '#2a2f5c', '#7ff0e0'],
  rocket: ['Rocket Board', 150, 30, 30, 8, 'Leo taped a toy rocket to it. Two, actually.', '#ff7a1c', '#c9d2dc'],
  hover: ['Hover Board', 240, 24, 20, 9.6, 'No wheels. Works on water. Do not ask how.', '#ff8fb4', '#7ff0e0'] };
/* ---------- what they look like ---------- */
const geos = {};
function deck(k) {
  if (geos[k]) return geos[k]; const [, , , , , , c, w] = BOARDS[k], a = new Geo(), n = new Geo(), cy = (r, l, x, y, z, col, g = a) => g.add(new THREE.CylinderGeometry(r, r, l, 16).rotateZ(PI / 2), x, y, z, col), Y = .15, sh = new THREE.Shape(); sh.absarc(0, .62, .17, 0, PI); sh.absarc(0, -.62, .17, PI, PI * 2); const slab = (h, y, col, s = 1) => { const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: .012, bevelThickness: .01, bevelSegments: 2, curveSegments: 14 }); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), t = max(0, abs(z) - .46); p.setXYZ(i, p.getX(i) * s, p.getY(i) + t * t * 1.5, z * (s < 1 ? .985 : 1)); } g.computeVertexNormals(); a.add(g, 0, y, 0, col); };
  slab(.03, Y, c); slab(.006, Y + .038, k === 'banana' ? '#fff0b0' : INK, .93);
  if (k !== 'hover') for (const z of [-.42, .42]) { a.box(0, Y - .05, z, .1, .06, .12, '#8a96a8'); cy(.018, .34, 0, Y - .08, z, '#c9d2dc'); for (const s of [-1, 1]) { cy(.062, .07, s * .15, .062, z, w, k === 'glow' ? n : a); cy(.03, .075, s * .15, .062, z, k === 'glow' ? '#fff' : INK); } }
  else { for (const z of [-.42, .42]) n.add(new THREE.CylinderGeometry(.15, .1, .05, 24), 0, Y - .04, z, w); n.add(new THREE.TorusGeometry(.13, .02, 8, 26).rotateX(PI / 2), 0, Y + .07, 0, '#fff'); }
  if (k === 'gator') { for (const s of [-1, 1]) { a.add(new THREE.SphereGeometry(.05, 12, 10), s * .08, Y + .17, .62, '#fff'); a.add(new THREE.SphereGeometry(.024, 8, 8), s * .08, Y + .185, .66, INK); for (let i = 0; i < 5; i++) a.add(new THREE.ConeGeometry(.018, .05, 6), s * .175, Y + .0, .3 + i * .09, '#fff', 1, 1, 1, 0, PI); } }
  if (k === 'rocket') for (const s of [-1, 1]) { cy(.001, .001, 0, 0, 0, c); a.add(new THREE.CylinderGeometry(.055, .055, .4, 16).rotateX(PI / 2), s * .22, Y + .06, -.35, '#e8384f'); a.add(new THREE.ConeGeometry(.055, .14, 16).rotateX(PI / 2), s * .22, Y + .06, -.08, '#fff'); a.add(new THREE.CylinderGeometry(.035, .06, .08, 14).rotateX(PI / 2), s * .22, Y + .06, -.58, INK); }
  if (k === 'banana') a.add(new THREE.CylinderGeometry(.03, .045, .12, 10), 0, Y + .15, -.78, '#8a5a34', 1, 1, 1, 0, -.6); if (k === 'classic') a.box(0, Y + .046, 0, .1, .004, .9, '#ffc53d'); if (k === 'glow') for (let i = 0; i < 7; i++) n.add(new THREE.SphereGeometry(.014 + (i % 3) * .006, 6, 6), (i % 2 ? 1 : -1) * (.03 + (i % 3) * .035), Y + .05, -.5 + i * .16, '#ffe27a');
  return geos[k] = [a.build(), n.p.length ? n.build() : null];
}
export function boardMesh(k) { const g = new THREE.Group(), [a, n] = deck(k), m = new THREE.Mesh(a, mats.plain); m.castShadow = true; g.add(m); if (n) g.add(new THREE.Mesh(n, mats.neon)); return g; }
const pic = k => portraits['bd_' + k] ||= (() => { const m = new THREE.Group(), b = boardMesh(k); b.scale.setScalar(.5); b.rotation.set(.25, 1.3, -2.25, 'YXZ'); b.position.y = .06; m.add(b); return portraits.item(m); })();
/* ---------- buying and choosing ---------- */
export const myBoards = () => (G.boards ||= []).filter(k => BOARDS[k]);
export const speedo = k => { const B = BOARDS[k]; return `Speed ${'●'.repeat(round((B[2] - 13) / 3.4))}  Pop ${'●'.repeat(round((B[4] - 6) * 1.35))}`; };
export function boardShop(first) {
  const L = Object.keys(BOARDS); choices('Skateboards', '"I test every single one. That is why I have so many bandages." Leo', L.map(k => { const [n, c, , , , d] = BOARDS[k], own = myBoards().includes(k); return [own ? `${n}: yours` : `${n}  $${c}`, () => { if (own) { G.boardK = k; toast(`${n} picked. ${how()}`); SFX.ui(); save(); return; } if (G.coins < c) { toast(`That one is $${c}. You have $${G.coins}.`, 1); SFX.bust(); return; } G.coins -= c; G.boards.push(k); G.boardK = k; SFX.win(); burst(P.x, 1.6, P.z, 30, POP, .13, 4, 4); toast(`${n} is yours! ${how()}`); save(); }, `${d}  ${speedo(k)}`]; }));
  [...document.querySelectorAll('#pkchl button')].forEach((b, i) => { const m = new Image(); m.src = pic(L[i]); m.alt = ''; m.style.cssText = 'width:96px;height:72px;object-fit:contain;float:left;margin:-2px 10px -2px -4px'; b.prepend(m); if (L[i] === first) b.style.outline = '4px solid var(--sun)'; });
}
const how = () => G.touch ? 'Go outside and tap More, then Skateboard.' : 'Go outside and press K to ride.';
export function skateKey() { if (G.skate) return stepOff(); const L = myBoards(); if (!L.length) { toast("You do not have a skateboard. Leo's Toy Shop sells good ones."); return; } hopOn(L.includes(G.boardK) ? G.boardK : L[0]); }
export function hopOn(k) {
  if (P.in) { toast(PK(['Not indoors. You tried that once. The lamp never forgave you.', 'Outside! Boards are for outside.']), 1); return; } if (P.car || P.ride || P.swim || P.net > 0 || G.ski || G.sport || G.golf || G.slide || G.crane || G.wheel || G.chair || P.hide) { toast('Not right now.', 1); return; }
  P.doing = null; P.sneak = false; G.boardK = k; const v = hypot(P.vx, P.vz); G.skate = { k, h: P.h, vx: P.vx + sin(P.h) * min(5, 3 + v), vz: P.vz + cos(P.h) * min(5, 3 + v), vy: P.vy || 0, on: P.on, spin: 0, roll: 0, air: 0, crash: 0, push: 0, lean: 0, gr: 0, combo: 0 }; SFX.land(); G.rode2 = 1; if (!G.skTip) { G.skTip = 1; toast(G.touch ? 'Push the stick up to go, steer left and right. Tap Jump to ollie, tap it again in the air to flip the board, push left or right to spin.' : 'W pushes, A and D carve, S brakes. Space to ollie, Space again in the air to flip the board, A and D to spin. K to step off.'); }
}
export function skateActs(o) { if (!SK8.box || G.skate || P.in) return; const [x, z] = SK8.box; if (abs(P.x - x) < 5) o(x, z - 1, 2, myBoards().length ? 'Hop on your skateboard' : 'Borrow a skateboard', () => { const L = myBoards(); hopOn(L.length ? L.includes(G.boardK) ? G.boardK : L[0] : 'classic'); }); }
export function stepOff(quiet) { const S = G.skate; if (!S) return; bank(S); G.skate = null; if (own) own.visible = false; const v = hypot(S.vx, S.vz); if (v > 8) { P.vx *= .5; P.vz *= .5; } P.vy = S.on ? 0 : S.vy; if (!quiet) SFX.grab(); }
export const skateOff = () => { if (G.skate && (P.in || P.car || P.ride || P.net > 0 || G.ski || G.sport || G.golf || G.slide || G.crane || G.wheel || G.chair || P.doing)) stepOff(1); };
/* ---------- riding ---------- */
const nv = { x: 0, z: 0 }, inf = {};
function wipe(S, t) { S.crash = 1.3; S.combo = S.spin = S.roll = 0; S.gr = 0; S.on = true; S.vx *= .3; S.vz *= .3; G.shake = .3; SFX.crash(.3); burst(P.x, P.y + .6, P.z, 18, ['#ffd23f', '#fff', '#c8bfae'], .16, 4, 4); toast(t || PK(['BAIL! The sidewalk says hello.', 'You and the board want different things.', 'Ten out of ten for the fall.', 'Tail first. Again.']), 1); }
function bank(S) { const c = S.combo; S.combo = 0; if (c < 12) { S.txt = ''; return; } const pay = max(1, round(c / 16)), best = c > (G.skTop || 0); if (best) G.skTop = round(c); G.coins += pay; SFX.coin(); toast(`${S.txt}  ${round(c)} points  +$${pay}${best && c > 60 ? '  Best yet!' : ''}`); if (c > 140) { SFX.win(); burst(P.x, P.y + 2, P.z, 40, POP, .16, 6, 6); for (const p of crowd.list) if (!p.role && hypot(p.x - P.x, p.z - P.z) < 14) { p.st = 'photo'; p.tm = 3; } } S.txt = ''; }
const score = (S, n, t) => { S.combo += n * (1 + min(1, S.combo / 200)); S.txt = S.txt ? S.txt.length > 44 ? S.txt : `${S.txt} + ${t}` : t; };
export function skateStep(dt) {
  const S = G.skate, B = BOARDS[S.k], hov = S.k === 'hover', [mx, my] = axis(); P.jb = (P.jb || 0) - dt; P.sneak = P.swim = P.glide = false; P.mv = true; P.run = false; P.air = 0; S.push = max(0, S.push - dt); const fast = P.zoom > G.t ? 1.25 : 1;
  const gh = (x, z, y, s) => hov ? max(WATER + .12, groundH(x, z, y, s)) : groundH(x, z, y, s);
  if (S.crash > 0) { S.crash -= dt; const q = exp(-3 * dt); S.vx *= q; S.vz *= q; }
  let f = sin(S.h), c = cos(S.h), vf = S.vx * f + S.vz * c, vl = S.vx * c - S.vz * f;
  if (S.on) {
    if (S.crash <= 0) S.h -= mx * dt * (3 - min(1.5, abs(vf) * .06)) * (S.gr ? .25 : 1); f = sin(S.h); c = cos(S.h); vf = S.vx * f + S.vz * c; vl = S.vx * c - S.vz * f; const lost = vl; vl *= exp(-7 * dt); vf += abs(lost - vl) * .5 * sign(vf || 1);
    const e = .8, hx = (gh(P.x + e, P.z, P.y + .4, .5) - gh(P.x - e, P.z, P.y + .4, .5)) / 2 / e, hz = (gh(P.x, P.z + e, P.y + .4, .5) - gh(P.x, P.z - e, P.y + .4, .5)) / 2 / e, sl = clamp(hx * f + hz * c, -.9, .9); if (!S.gr) vf -= sl * 13 * dt;
    const top = B[2] * fast; if (S.crash <= 0 && my > .2 && vf < top) { vf += B[3] * my * dt * max(.12, 1 - vf / top); if (S.push <= 0 && vf < top * .93) { S.push = .8; S.kick = .45; SFX.step(1); } } S.kick = max(0, (S.kick || 0) - dt); if (my < -.3) { vf -= sign(vf) * min(abs(vf), 17 * dt); if (abs(vf) > 5 && random() < dt * 30) puff(P.x, P.y + .1, P.z, '#d8d2c8', .2); } vf -= vf * (S.gr ? .1 : .16) * dt;
    S.vx = f * vf + c * vl; S.vz = c * vf - f * vl; S.lean = damp(S.lean, mx * min(.42, abs(vf) * .035), 9, dt);
  } else { S.air += dt; if (S.qp) { const q = min(dt * 6, PI - (S.tq || 0)); S.tq = (S.tq || 0) + q; S.h += q; } S.lean = damp(S.lean, 0, 4, dt); if (abs(my) < .25) S.arm = 1; if (S.air > .06) {
      if (abs(mx) > .3) { S.spin -= mx * 7.4 * dt; S.sd = -sign(mx); } else { const n = round((S.spin + (S.sd || 0) * .5) / PI) * PI; S.spin += clamp(n - S.spin, -6 * dt, 6 * dt); }
      if (P.jb > 0) { P.jb = 0; S.fq = (S.fq || 0) + (mx < -.3 ? -1 : 1); SFX.whip(); } else if (S.arm && abs(my) > .5 && !S.fk) { S.fk = 1; S.fq = (S.fq || 0) + sign(my); SFX.whip(); } if (abs(my) < .25) S.fk = 0;
      S.roll += clamp((S.fq || 0) * PI * 2 - S.roll, -13.5 * dt, 13.5 * dt); } S.vy -= 19 * dt; }
  const y0 = P.y, was = hypot(S.vx, S.vz); P.x += S.vx * dt; P.z += S.vz * dt; if (pushOut(P, .4, P.y + .5, P.y + 1.5, nv)) { const vn = S.vx * nv.x + S.vz * nv.z; if (vn < 0) { S.vx -= nv.x * vn * 1.25; S.vz -= nv.z * vn * 1.25; if (vn < -9 && S.crash <= 0) wipe(S, PK(['Wall. That was a wall.', 'The building did not move. They never do.'])); else if (S.on && S.crash <= 0) S.h += wrap(atan2(S.vx, S.vz) - S.h) * min(1, dt * 8); } }
  for (const q of cars) { if (q === P.car || abs(q.x - P.x) > 9 || abs(q.z - P.z) > 9 || P.y > q.y + q.S.hb) continue; const a = sin(q.h), b = cos(q.h), dx = P.x - q.x, dz = P.z - q.z, u = dx * a + dz * b, v = dx * b - dz * a, hl = q.S.L / 2 + .4, hw = q.S.W / 2 + .4; if (abs(u) > hl || abs(v) > hw) continue; const rel = hypot(S.vx - q.vx, S.vz - q.vz); if (hl - abs(u) < hw - abs(v)) { const s = sign(u) || 1; P.x += a * s * (hl - abs(u)); P.z += b * s * (hl - abs(u)); } else { const s = sign(v) || 1; P.x += b * s * (hw - abs(v)); P.z -= a * s * (hw - abs(v)); } if (rel > 8 && S.crash <= 0) { wipe(S, PK(['HONK. "Watch the paint!"', 'Car one. Gator zero.'])); S.vx += q.vx * .6; S.vz += q.vz * .6; } else { S.vx = S.vx * .5 + q.vx * .5; S.vz = S.vz * .5 + q.vz * .5; } }
  for (const p of crowd.list) if (!p.role && abs(p.x - P.x) < 2.6 && abs(p.z - P.z) < 2.6 && was > 7 && p.st !== 'flee' && p.st !== 'dive') { scare(p, .4); if (random() < .3) toast(PK(['"WHOA! Nice board!"', '"SLOW DOWN, tall kid!"', '"Do a kickflip!"'])); }
  inf.b = inf.ramp = null; const g0 = groundH(P.x, P.z, P.y, S.on ? .42 : .3, inf), g = hov ? max(WATER + .12, g0) : g0, vNow = hypot(S.vx, S.vz);
  if (!hov && g < WATER - .4) { P.x -= S.vx * dt; P.z -= S.vz * dt; S.vx *= -.4; S.vz *= -.4; if (S.on) { toast('Boards sink. You brake just in time.'); stepOff(); return; } }
  if (S.on) {
    const slope = (g - y0) / max(dt, .001); S.sy ??= slope;
    if (S.crash <= 0 && P.jb > 0) { P.jb = 0; S.on = false; S.air = S.arm = S.fq = S.fk = S.sd = 0; S.vy = max(0, min(9, S.sy)) * .8 + B[4]; P.y = max(P.y, g); SFX.jump(); S.pop = .22; }
    else if (g < P.y - .3 || S.sy - slope > 2.1 && vNow > 6 && S.sy > 1.4) { S.on = false; S.air = S.arm = S.fq = S.fk = S.sd = 0; S.vy = clamp(S.sy, 0, 12); S.gr = 0; if (S.lip && S.vy > 2.6) { const r = S.lip, k = S.vx * r.sx + S.vz * r.sz; S.vy = clamp(k * .82, 5.4, 11.5); S.vx -= r.sx * (k + 1.6); S.vz -= r.sz * (k + 1.6); const u = (P.x - r.x) * r.sx + (P.z - r.z) * r.sz - r.l / 2 + .35; P.x -= r.sx * u; P.z -= r.sz * u; S.qp = 1; SFX.whip(); score(S, 20, 'Pipe air'); } }
    else P.y = abs(g - P.y) > .25 ? g : damp(P.y, g, 26, dt);
    if (inf.ramp?.qp) { S.lip = inf.ramp; S.lt = .22; } else if ((S.lt -= dt) < 0) S.lip = null; S.sy = S.on ? S.sy + (slope - S.sy) * min(1, dt * 14) : S.vy;
    // riding along the top of something narrow is a grind
    const B2 = inf.b, bw = B2 ? B2.x1 - B2.x0 : 0, bd = B2 ? B2.z1 - B2.z0 : 0, thin = B2 && min(bw, bd) < 1.4 && max(bw, bd) > 1.6 && B2.y1 >= g - .01 && groundH(bw < bd ? B2.x1 + .5 : P.x, bw < bd ? P.z : B2.z1 + .5, P.y, .2) < P.y - .22;
    if (S.on && vNow > 2.4 && S.crash <= 0 && thin) { const ax = bw > bd ? (sin(S.h) > 0 ? PI / 2 : -PI / 2) : cos(S.h) > 0 ? 0 : PI; if (!S.gr) { SFX.clank(); score(S, 15, 'Grind'); } S.gr = (S.gr || 0) + dt; S.h += wrap(ax - S.h) * min(1, dt * 12); if (bw > bd) P.z = damp(P.z, (B2.z0 + B2.z1) / 2, 12, dt); else P.x = damp(P.x, (B2.x0 + B2.x1) / 2, 12, dt); S.vx = sin(S.h) * vNow; S.vz = cos(S.h) * vNow; S.combo += dt * 60; S.still = 0; if (random() < dt * 50) burst(P.x - f * .3, P.y + .08, P.z - c * .3, 2, ['#ffd23f', '#fff', '#ff8a2a'], .07, 3, 2); if (random() < dt * 5) SFX.clank(); } else S.gr = 0;
    S.still = S.gr ? 0 : (S.still || 0) + dt; if (S.still > .7 && S.combo) bank(S);
  } else { P.y += S.vy * dt; if (P.y <= g && S.vy <= 0) { P.y = g; S.on = true; S.sy = undefined; S.still = 0; land(S, vNow, f, c); } }
  P.vx = S.vx; P.vz = S.vz; P.vy = 0; P.on = S.on; P.h = S.h + (S.on ? 0 : S.spin); S.pop = max(0, (S.pop || 0) - dt); P.energy = max(.12, P.energy - dt * .0012);
  if (S.k === 'rocket' && vNow > 9 && random() < dt * 60) for (const s of [-1, 1]) burst(P.x - f * .7 + c * s * .22, P.y + .2, P.z - c * .7 - f * s * .22, 1, ['#ffd23f', '#ff8a2a', '#ff5b2a'], .16, .8, .6, -1); if (hov && random() < dt * 22) puff(P.x, P.y + .02, P.z, P.y < WATER + .4 ? '#e8fbff' : '#c8fff4', .16);
}
function land(S, v) {
  const n = floor((abs(S.spin) + .8) / PI), es = abs(abs(S.spin) - n * PI), T = PI * 2, r = floor((abs(S.roll) + 1.9) / T), er = abs(abs(S.roll) - r * T), air = S.air; SFX.land(); for (let i = 0; i < 3; i++) puff(P.x, P.y + .1, P.z, '#dfe3e4', .2);
  if (air > .3 && (er > 1.9 || es > 1.42 && v > 5)) return wipe(S); if (n % 2) S.h = S.h + sign(S.spin) * n * PI; if (n % 2 && v > 1) S.h = atan2(S.vx, S.vz);
  if (S.qp) { S.h += PI - (S.tq || 0); S.qp = S.tq = 0; }
  const bits = []; if (r) bits.push(`${r > 1 ? ['', '', 'Double ', 'Triple '][min(3, r)] : ''}${S.roll > 0 ? 'Kickflip' : 'Heelflip'}`); if (n) bits.push(String(n * 180)); if (bits.length) score(S, r * 45 + n * 28 + air * 14, bits.join(' ')); else if (air > .95) score(S, air * 22, 'Big air'); if (r) G.flips = (G.flips || 0) + r; S.spin = S.roll = S.fq = 0;
}
/* ---------- drawing ---------- */
let own = null, ownK = '';
export function skateDraw(r) { // stand sideways on it
  const S = G.skate; if (!S) return; if (ownK !== S.k) { if (own) scene.remove(own); own = boardMesh(ownK = S.k); scene.add(own); } own.visible = r.visible; const h = S.h + (S.on ? 0 : S.spin), f = sin(h), c = cos(h), hv = S.k === 'hover' ? .1 + sin(G.t * 5) * .025 : 0; let pit = 0; if (S.on && !S.gr) { const a = groundH(P.x + f * .5, P.z + c * .5, P.y + .3, .3), b = groundH(P.x - f * .5, P.z - c * .5, P.y + .3, .3); if (abs(a - b) < .9) pit = -atan2(a - b, 1); } else if (!S.on) pit = -clamp(S.vy * .05, -.2, .35) - (S.pop || 0) * 2; S.pit = damp(S.pit || 0, pit, 14, 1 / 60);
  r.rotation.order = 'YXZ'; if (S.crash > 0) { const u = min(1, S.crash); r.rotation.set((1.3 - S.crash) * 7 * u, h, 0); r.position.y += .3 * sin(u * PI); own.position.set(P.x + f * .9, P.y + .1, P.z + c * .9); own.rotation.set(0, h + S.crash * 3, 2.6 * u, 'YXZ'); return; }
  const lift = S.on ? 0 : min(.22, S.air * 1.2) * (abs(S.roll) > .3 ? 1.6 : .5); r.position.y += .19 + hv + lift; r.rotation.set(S.lean * .9, h + (S.kick > 0 ? .5 : 1.25), -S.pit * .6); own.position.set(P.x, P.y + hv + (S.on ? 0 : .02), P.z); own.rotation.set(S.pit, h, S.lean * .5 + S.roll, 'YXZ');
}
export const skateAnim = () => { const S = G.skate; return S ? { k: 'board', vx: S.vx, vz: S.vz, tuck: false, on: S.on } : null; };
export function peerBoard(p, r) { // a friend on a board
  const k = p.s.sk; if (p.sk0 !== k) { p.skM?.removeFromParent(); p.skM = k ? boardMesh(k) : null; if (p.skM) scene.add(p.skM); p.sk0 = k; } if (!p.skM) return; p.skM.visible = r.visible; p.skM.position.set(p.x, p.y, p.z); p.skM.rotation.set(0, p.h, 0); r.position.y += .19; r.rotation.y += 1.25;
}
