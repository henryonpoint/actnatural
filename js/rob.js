// The Sock Gang: robbers who follow you down the street, whisper in alleys, and come for your house while you are out. A pet at home sends them running, and so does a call to 911.
import * as THREE from 'three';
import { S as SFX } from './audio.js';
import { G, P, $, scene, crowd, toast, banner, save, burst, wrap, clamp, PK, rr } from './main.js';
import { grid, Geo, mats, pushOut, groundH, baseH, losClear, spots, X, edgeOK } from './city.js';
import { mkCar, delCar, bonk, emote, puff } from './play.js';
import { npcSay } from './chat.js';
import { FOOD } from './food.js';
import { PETS, body as petBody, active } from './pets.js';
import { PROPS, FURN2 } from './homes.js';
import { guestHere } from './visit.js';
import { RX, redo } from './rooms.js';
import { buzz } from './phone.js';
import { ROBBER, sock } from './posse.js';
const { sin, cos, abs, min, max, hypot, PI, atan2, floor, random, sign } = Math, D2 = (a, b) => hypot(a.x - b.x, a.z - b.z);
const COP = { role: 'npc', law: 1, wr: ['police', 'under', 'eyes', 'browA', 'noseA', 'smile', 'long', 'tie', 'badge', 'pants'], kid: false };
const NAMES = ['Lefty', 'Righty', 'Big Toe', 'Argyle', 'Fuzzy', 'Itchy', 'Two Socks', 'Darn'];
let S = null, H = null, nextS = 130 + random() * 90, nextG = 50 + random() * 40, nextH = 200 + random() * 120, swagG = null; const live = p => p && crowd.list.includes(p), homes = () => Object.keys(G.homes || {}).filter(k => PROPS[k]), swag = () => G.swag ||= { c: 0, i: [], f: [] };
export const guardOf = id => (G.pets || []).find(p => p.at === id);
export const trouble = () => ({ street: S, home: H });
/* ---------- the people ---------- */
const bagM = () => { if (!swagG) { const g = new Geo(); g.add(new THREE.SphereGeometry(.3, 18, 14), 0, 0, 0, '#c9a06a', 1, 1.1, .9).add(new THREE.CylinderGeometry(.07, .14, .16, 12), 0, .36, 0, '#a8814e').add(new THREE.TorusGeometry(.09, .03, 8, 16).rotateX(PI / 2), 0, .33, 0, '#e8384f'); g.box(0, -.12, .265, .05, .26, .03, '#5a3f22'); g.box(0, -.12, .265, .18, .05, .03, '#5a3f22'); swagG = g.build(); } const m = new THREE.Mesh(swagG, mats.plain); m.castShadow = true; m.visible = false; scene.add(m); return m; };
function robber(x, z, y, o = {}) { const p = crowd.add({ ...ROBBER, ...sock(), x, z, y, st: 'post', fem: random() < .4, s: rr(.98, 1.12), wd: rr(.95, 1.35), hat: PK(['#2a2438', '#7a2430', '#22346a', '#2f5a3a']), ...o }); if (!p) return null; Object.assign(p, { rob: 1, hp: 2, md: 'lurk', name: PK(NAMES), bagM: bagM(), side: random() < .5 ? 1 : -1 }); return p; }
const gone = (p, fx) => { if (!p) return; if (fx) for (let i = 0; i < 7; i++) puff(p.x + rr(-.3, .3), p.y + rr(.2, 1.5), p.z + rr(-.3, .3), '#fff', .5); p.bagM?.removeFromParent(); if (live(p)) crowd.remove(p); };
function move(p, x, z, v, dt) { // walk at something, and slide round whatever is in the way
  let a = atan2(x - p.x, z - p.z); if (p.dt > 0) { p.dt -= dt; a = p.da; } p.h += wrap(a - p.h) * min(1, dt * 9); p.v = v; const x0 = p.x, z0 = p.z, n = { x: 0, z: 0 }; p.x += sin(p.h) * v * dt; p.z += cos(p.h) * v * dt;
  if (pushOut(p, .34, p.y + .5, p.y + 1.5, n) && hypot(p.x - x0, p.z - z0) < v * dt * .5) { const t = atan2(n.z, -n.x); p.da = p.side > 0 ? t : t + PI; p.dt = .6; if (random() < .15) p.side *= -1; } return hypot(x - p.x, z - p.z);
}
const face = (p, q, dt) => { p.h += wrap(atan2(q.x - p.x, q.z - p.z) - p.h) * min(1, dt * 7); };
const free = (x, z) => baseH(x, z) > .05 && !pushOut({ x, z }, .5, .4, 1.8), ahead = (x, z) => { const c = G.cam.position, h = G.cam.rotation; const v = new THREE.Vector3(); G.cam.getWorldDirection(v); const d = hypot(x - c.x, z - c.z) || 1; return ((x - c.x) * v.x + (z - c.z) * v.z) / d > .35; };
const calm = () => G.state === 'play' && !G.heat && !G.mission && !G.job && !G.shift && !G.slide && !G.golf && !G.sport && !P.net && !P.dead && !P.hide && !G.co && !G.cell;
const inTown = () => abs(P.x) < 258 && abs(P.z) < 258;
/* ---------- losing things and getting them back ---------- */
function rob(p) {
  const W = swag(), c = min(80, floor(G.coins * .2)); p.has = { c: 0, i: null }; if (c > 0) { G.coins -= c; p.has.c = c; } else if (G.snacks.length) p.has.i = G.snacks.pop(); p.md = 'run'; p.t0 = G.t; SFX.grab(); SFX.scream(1.2); G.shake = .25; burst(P.x, P.y + 1.2, P.z, 16, ['#ffd23f', '#fff'], .12, 4);
  if (!c && !p.has.i) { p.has = null; G.coins += 2; npcSay(p, '"You have NOTHING? Oh. Here. Take two dollars."'); toast('They felt sorry for you. +$2'); return; } W.c += c; if (p.has.i) W.i.push(p.has.i); banner('Robbed!', c ? `They took $${c}. Slap them, or call 911!` : `They took your ${FOOD[p.has.i][0]}! Slap them, or call 911!`, 3000); npcSay(p, PK(['"Thank you for shopping with the Sock Gang!"', '"Nothing personal! Nice coat!"', '"RUN, Lefty, RUN!"']));
}
function giveBack(p) { const h = p.has, W = swag(); if (!h) return; p.has = null; if (h.c) { const c = min(h.c, W.c); W.c -= c; G.coins += c; SFX.coin(); toast(`You got your $${c} back!`); } if (h.i) { const i = W.i.indexOf(h.i); if (i >= 0) W.i.splice(i, 1); G.snacks.push(h.i); toast(`Your ${FOOD[h.i][0]} is safe!`); } burst(p.x, p.y + 1, p.z, 24, ['#ffd23f', '#fff'], .14, 5, 5); save(); }
function recover() { // the police always find the whole pile
  const W = swag(), L = []; if (W.c) { G.coins += W.c; L.push(`$${W.c}`); W.c = 0; } for (const k of W.i) { if (G.snacks.length < G.cap + 4) G.snacks.push(k); } if (W.i.length) L.push(`${W.i.length} snack${W.i.length > 1 ? 's' : ''}`); W.i = []; for (const { id, k } of W.f) { const h = (G.homes || {})[id]; if (h && !h.f.includes(k)) { h.f.push(k); L.push(`your ${FURN2[k]?.[0] || k}`); } } W.f = []; return L.length ? `They found your things: ${L.join(', ')}.` : '';
}
/* ---------- in the street ---------- */
const end = q => { if (!S) return; for (const p of S.L) gone(p, q); if (S.crate) S.crate.removeFromParent(); const C = S.cop; if (C) { for (const c of C.L) gone(c); if (C.car && !C.left) { C.left = 1; leaveCar(C.car); } } S = null; nextS = rr(300, 520) * (G.life ? .8 : 1.2); nextG = rr(150, 260); };
export function startMug(n) {
  for (let t = 0; t < 40; t++) { const a = G.cam ? atan2(P.x - G.cam.position.x, P.z - G.cam.position.z) + PI + rr(-.9, .9) : random() * 6.28, d = rr(13, 20), x = P.x + sin(a) * d, z = P.z + cos(a) * d; if (abs(groundH(x, z, P.y + 1) - P.y) > .5 || !free(x, z)) continue; const L = []; for (let i = 0; i < n; i++) { const p = robber(x + i * .9, z + i * .5, P.y); if (p) { p.md = 'stalk'; p.h = a + PI; p.wait = i * .5; L.push(p); } } if (!L.length) return false; S = { k: 'mug', L, t: 0, x, z }; npcSay(L[0], PK(['"Psst. Hey. Nice backpack."', '"Hello friend. Is that coat... heavy?"', '"Excuse us! Wallet inspection!"'])); SFX.alert(); toast(n > 1 ? 'Robbers! Slap them (Q), run, or call 911 (L).' : 'A robber! Slap them (Q), run, or call 911 (L).', 1); return true; } return false;
}
export function startGang(far = [46, 120]) {
  const L = []; grid.near(P.x, P.z, far[1], b => { if (b.hide) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, d = hypot(x - P.x, z - P.z); if (d > far[0] && d < far[1] && abs(x) < 250 && abs(z) < 250 && !(d < 70 && ahead(x, z))) L.push({ x, z }); } }); for (let t = 0; t < 14 && L.length; t++) {
    const o = L.splice(floor(random() * L.length), 1)[0], C = []; for (let r = 1.9; r < 5 && !C.length; r += .5) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, x = o.x + sin(a) * r, z = o.z + cos(a) * r; if ([0, 1, 2, 3, 4].every(q => free(x + sin(q * 1.57) * (q ? 1.25 : 0), z + cos(q * 1.57) * (q ? 1.25 : 0)))) { C.push([x, z]); break; } } if (!C.length) continue; const [cx, cz] = C[0], y = groundH(cx, cz, 1), n = 3 + (random() < .5 ? 1 : 0), Q = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .4, p = robber(cx + sin(a) * 1.2, cz + cos(a) * 1.2, y); if (p) { p.h = a + PI; p.md = 'lurk'; Q.push(p); } } if (Q.length < 2) { Q.forEach(p => gone(p)); return false; }
    const g = new Geo(); g.box(0, 0, 0, .8, .5, .6, '#a8703f'); g.box(0, .5, 0, .86, .06, .66, '#c98d5a'); for (let i = 0; i < 9; i++) g.add(new THREE.SphereGeometry(.11, 10, 8), (i % 3 - 1) * .22, .58 + (i % 2) * .06, (floor(i / 3) - 1) * .18, ['#ff5b4a', '#ffd23f', '#4cc9b0', '#fff', '#8a5bf0'][i % 5], 1.3, .8, 1); const crate = new THREE.Mesh(g.build(), mats.plain); crate.castShadow = true; crate.position.set(cx, y, cz); scene.add(crate); S = { k: 'gang', L: Q, t: 0, x: cx, z: cz, crate, say: 2 }; return true;
  } return false;
}
const WHISPER = ['"Did you bring the left ones?"', '"Only the LEFT ones. Boss was very clear."', '"The blue house. Tonight. After cartoons."', '"What if there is a dog?" "There is ALWAYS a dog."', '"Is anybody watching?" "Just that very tall man with the tail."', '"I took a whole sofa. It was a mistake. It is so heavy."', '"Shh. Act natural." "YOU act natural."'];
function street(dt) {
  const q = S; q.t += dt; q.L = q.L.filter(live); const C = q.cop; if (!q.L.length && !C) return end(); const near = min(...q.L.map(p => D2(p, P)), 1e9);
  for (const p of q.L) {
    p.bagM.visible = !!p.has && p.md !== 'cuff'; p.bagM.position.set(p.x - sin(p.h) * .34, p.y + 1.15 * p.s, p.z - cos(p.h) * .34); p.bagM.rotation.y = p.h; if (p.md === 'cuff') continue;
    if (p.st === 'dizzy') { if (!p.dz) { p.dz = 1; p.hp--; p.tm = 2.6; giveBack(p); if (p.md === 'lurk') angry(); if (p.hp <= 0) { p.md = 'ko'; p.tm = 15; npcSay(p, PK(['"Mommy."', '"I want to go home."', '"Okay. OKAY. Ow. Nice tail."'])); if (!q.beat && q.L.every(r => r.hp <= 0)) { q.beat = 1; G.beaten = (G.beaten || 0) + 1; G.coins += 15; toast('You beat the robbers! +$15. Call 911 to have them taken away.'); SFX.win(); save(); } } } continue; } p.dz = 0;
    if (p.md === 'ko') { p.md = 'flee'; p.t0 = G.t; } p.y += (groundH(p.x, p.z, p.y + .3) - p.y) * min(1, dt * 10); const D = D2(p, P);
    if (p.md === 'lurk') { face(p, D < 7 && !P.sneak ? P : q, dt); p.st = 'post'; p.v = 0; }
    else if (p.md === 'stalk') { if ((p.wait -= dt) > 0) { p.st = 'post'; p.v = 0; continue; } if (P.in || P.car || P.ride || P.swim) { p.lost = (p.lost || 0) + dt; p.v = 0; p.st = 'post'; if (p.lost > 4 || P.car && D > 12) p.md = 'flee', p.t0 = G.t; continue; } if (D > 42) { p.md = 'flee'; p.t0 = G.t; if (!q.out) { q.out = 1; toast('You lost them. Good legs.'); G.coins += 5; } continue; } p.st = 'post'; if (D > 1.35) { move(p, P.x, P.z, q.t < 3 ? 3.6 : 5.6, dt); p.gr = max(0, (p.gr || 0) - dt); } else { face(p, P, dt); p.v = 0; p.carry = true; p.gr = (p.gr || 0) + dt; if (p.gr > .55 && !(P.whip > 0)) { p.carry = false; rob(p); q.L.forEach(r => { if (r !== p && r.md === 'stalk') { r.md = 'flee'; r.t0 = G.t; } }); } } }
    else { const a = atan2(p.x - P.x, p.z - P.z) + (p.zig ||= rr(-.5, .5)); move(p, p.x + sin(a) * 8, p.z + cos(a) * 8, p.md === 'run' ? 6.3 : 6.8, dt); p.st = 'post'; if (D > 64 || G.t - p.t0 > 26 && D > 30) { if (p.has) { toast('They got away with it. The police may still find it.'); p.has = null; save(); } gone(p); } }
  }
  { const b = petBody(), a = active(); if (b && a && !P.in && !P.car) for (const p of q.L) if (['stalk', 'run', 'lurk'].includes(p.md) && D2(p, b) < 3.4 && !(b.rob > G.t)) { b.rob = G.t + 4; b.say(1.4); emote(p.x, p.y + 2.4, p.z, '!'); if (PETS[a.k].does === 'guard' || random() < .4) { giveBack(p); p.md = 'flee'; p.t0 = G.t; npcSay(p, PK(['"IT HAS TEETH!"', '"Nope. Nope nope nope."', '"Nobody said there was a PET!"'])); toast(`${a.name} scares one off!`); } } }
  if (q.k === 'gang') {
    if ((q.say -= dt) < 0 && near < 16) { q.say = rr(3.4, 5.5); npcSay(PK(q.L), WHISPER[q.wi = ((q.wi ?? -1) + 1) % WHISPER.length], 3); } if (!q.seen && near < 26 && !P.in && losClear(P.x, P.y + 1.4, P.z, q.x, 1.4, q.z)) { q.seen = 1; SFX.alert(); toast('Those people look shady. Call 911 on your phone (L), or sneak in and listen.', 1); } if (near < 3 && !P.sneak && !P.car && !P.in && !C) angry(); if (!C && (hypot(q.x - P.x, q.z - P.z) > 190 || q.t > 400)) return end();
  }
  if (C) copStreet(C, dt); else if (q.k === 'mug' && q.t > 90) end();
}
function angry() { if (!S || S.k === 'mug') return; S.k = 'mug'; S.t = 1; const p = S.L[0]; npcSay(p, PK(['"HEY! This is a PRIVATE alley!"', '"Spy! It is a SPY! With a TAIL!"'])); for (const r of S.L) if (r.md === 'lurk') { r.md = 'stalk'; r.wait = rr(.1, .8); } while (S.L.filter(r => r.md === 'stalk').length > 2) { const r = S.L.filter(r => r.md === 'stalk').pop(); r.md = 'flee'; r.t0 = G.t; } SFX.alert(); }
export function robActs(o) { if (S?.k === 'gang' && !S.cop && S.seen) { if (P.sneak && !S.heard) o(S.x, S.z, 8.5, 'Listen in', () => { if (S) { S.heard = 1; S.say = 0; G.coins += 6; toast(PK(['They are planning to steal every left sock in the city. You must tell somebody. +$6 for the tip', 'They know where YOU live. Rude. You write down their names. +$6'])); } }); o(S.x, S.z, 17, 'Call 911 about these people', () => dispatch()); } }
/* ---------- the police, on your side for once ---------- */
const leaveCar = c => { let v = 0; c.brain = (q, dt) => { v = min(16, v + dt * 7); q.x += sin(q.h) * v * dt; q.z += cos(q.h) * v * dt; q.v = v; q.vx = sin(q.h) * v; q.vz = cos(q.h) * v; if (D2(q, P) > 75 || abs(q.x) > 258 || abs(q.z) > 258) { q.keep = false; delCar(q); } }; };
export function dispatch() {
  if (!S || S.cop) return false; const T = S.L[0] && S.k !== 'gang' ? S.L[0] : S, L = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { if (edgeOK(i, j, 0, 1)) { const z = clamp(T.z, X(j) + 6, X(j + 1) - 6); L.push([hypot(X(i) - T.x, z - T.z), X(i), z, 0]); } if (edgeOK(j, i, 1, 0)) { const x = clamp(T.x, X(j) + 6, X(j + 1) - 6); L.push([hypot(x - T.x, X(i) - T.z), x, X(i), 1]); } } L.sort((a, b) => a[0] - b[0]); const [, qx, qz, ax] = L[0], s = (ax ? qx : qz) > 0 ? -1 : 1, d = s * 62, h = ax ? (s > 0 ? -PI / 2 : PI / 2) : s > 0 ? PI : 0, off = 2.9, ox = ax ? 0 : -cos(h) * off, oz = ax ? sin(h) * off : 0;
  const c = mkCar('police', qx + (ax ? d : 0) + ox, qz + (ax ? 0 : d) + oz, h, 'ai'), end = [qx + ox, qz + oz]; c.keep = true; let v = 17; const C = S.cop = { car: c, L: [], t: 0, x: end[0], z: end[1] }; c.brain = (q, dt) => { const r = hypot(end[0] - q.x, end[1] - q.z); if (C.out) { q.vx = q.vz = q.v = 0; return; } v = min(17, max(1.5, r * 1.15)); if (r < .4 || C.t > 9) { q.x = end[0]; q.z = end[1]; C.out = 1; arrive(C); return; } q.x += (end[0] - q.x) / r * v * dt; q.z += (end[1] - q.z) / r * v * dt; q.h = h; q.v = v; q.vx = sin(h) * v; q.vz = cos(h) * v; };
  SFX.ding(); toast('"911. We are on our way. Stay where you are, sir. And your tail."'); G.called = (G.called || 0) + 1; return true;
}
function arrive(C) { SFX.door(); for (const s of [-1, 1]) { const p = crowd.add({ ...COP, x: C.x + cos(C.car.h) * 1.7 * s, z: C.z - sin(C.car.h) * 1.7 * s, y: .15, st: 'post', fem: s > 0, s: 1.1, wd: 1.15 }); if (p) { p.help = 1; p.side = s; C.L.push(p); } } const p = C.L[0]; if (p) npcSay(p, PK(['"FREEZE! Drop the socks!"', '"Police! Everybody be cool!"', '"Nobody move! Except us!"'])); for (const r of S.L) if (r.md === 'lurk' || r.md === 'stalk') { r.md = 'flee'; r.t0 = G.t; r.slow = 1; } }
function copStreet(C, dt) {
  C.t += dt; if (!C.out) { if (abs(C.t % 1.6 - .8) < dt) SFX.beep?.(0); return; } const open = S.L.filter(p => p.md !== 'cuff'); let busy = 0; const hurry = C.t > 34;
  C.L.forEach((c, i) => {
    if (!live(c)) return; c.y += (groundH(c.x, c.z, c.y + .3) - c.y) * min(1, dt * 10); c.st = 'post'; if (c.st0 === 'dizzy') c.st0 = 0; if (c.got) { busy = 1; const r = c.got, d = move(c, C.x, C.z, 3.6, dt); if (live(r)) { r.x += (c.x + sin(c.h) * .8 - r.x) * min(1, dt * 8); r.z += (c.z + cos(c.h) * .8 - r.z) * min(1, dt * 8); r.h = c.h; r.v = 3; r.st = 'net'; } if (d < 3 || (c.gt += dt) > 9) { gone(r, 1); S.L = S.L.filter(q => q !== r); SFX.door(); c.got = null; S.got = (S.got || 0) + 1; } return; }
    const r = open.filter(p => !C.L.some(o => o !== c && o.want === p) || open.length === 1).sort((a, b) => D2(a, c) - D2(b, c))[0]; c.want = r; if (!r) return; busy = 1; const d = move(c, r.x, r.z, 9.6, dt); if (d < 1.3 || hurry) { giveBack(r); r.md = 'cuff'; r.bagM.visible = false; r.st = 'net'; c.got = r; c.gt = 0; SFX.clank(); npcSay(r, PK(['"It was MY sock!"', '"I want my lawyer. And my mom."', '"The alley told us to do it."', '"Aw, beans."'])); }
  });
  if (!busy) { const n = S.got || 0; if (!C.bye) { C.bye = 1; C.bt = 2.6; const near = C.L.filter(live).sort((a, b) => D2(a, P) - D2(b, P))[0], b = 20 + n * 10, w = recover(); G.busts = (G.busts || 0) + 1; G.coins += b; SFX.win(); banner('Busted!', `The police took ${n} robber${n === 1 ? '' : 's'} away. Reward +$${b}`, 3600); if (w) toast(w); if (near) npcSay(near, PK(['"Good call, citizen. Nice... coat."', '"We have been after the Sock Gang for weeks!"', '"Thank you, sir. Is that a TAIL? Never mind. Thank you."'])); save(); } else if ((C.bt -= dt) < 0) { for (const c of C.L) gone(c, 1); C.L = []; end(); } else for (const c of C.L) face(c, P, dt); }
}
/* ---------- your house ---------- */
const nm = id => PROPS[id].n, here = id => P.in === 'room' && G.room?.door?.prop === id && !guestHere();
export function startHome(id = PK(homes())) {
  if (!id || H) return false; const pet = guardOf(id), at = here(id); if (pet && !at) { petWins(pet, id); return true; }
  H = { id, t: at ? 70 : 100, L: [], scene: 0, called: 0, pet }; if (at) { scene2(1); return true; } SFX.alert(); buzz(`Somebody is breaking into ${nm(id)}!`, 1); toast(`Your phone buzzes. Robbers at ${nm(id)}!`, 1); if (!G.petTip) { G.petTip = 1; toast('Tip: a pet that lives there would scare them off.'); } return true;
}
function petWins(pet, id) { const n = 8 + floor(random() * 18); pet.saves = (pet.saves || 0) + 1; pet.love = min(50, (pet.love || 0) + 3); G.coins += n; SFX.win(); buzz(`${pet.name} chased robbers out of ${nm(id)}!`); banner(`Good ${PETS[pet.k].cat ? 'kitty' : 'job'}, ${pet.name}!`, `Robbers tried ${nm(id)}. They ran away and dropped $${n}`, 3800); save(); H = null; nextH = rr(420, 700); }
function scene2(sudden) { // robbers in the room with you
  const R = G.room, hd = R.D / 2; H.scene = 1; H.R = R; for (let i = 0; i < 2; i++) { const a = sudden ? [RX + (i ? .8 : -.8), hd - 1.2 - i * .5] : spot(R), p = robber(a[0], a[1], 0, {}); if (!p) continue; p.h = PI; p.md = 'loot'; p.has2 = 1; R.npcs.push(p); H.L.push(p); } const p = H.L[0]; if (!p) return finish(1);
  SFX.alert(); G.shake = .2; if (H.pet) { H.t = 6; npcSay(p, '"Nice and easy. Nobody is home. And there is no..."'); setTimeout(() => { if (H?.L[1] && live(H.L[1])) npcSay(H.L[1], `"${PETS[H.pet.k].cat ? 'CAT' : PETS[H.pet.k].n.toUpperCase()}! RUN!"`); }, 1500); } else { npcSay(p, PK(sudden ? ['"Knock knock. It is the... pizza."', '"Oh. You are home. Awkward."'] : ['"He is BACK! Grab the lamp!"', '"This is not what it looks like!"'])); toast('Robbers in your house! Slap them out, or call 911 (L).', 1); }
}
const spot = R => { for (let t = 0; t < 30; t++) { const x = RX + rr(-R.W / 2 + 1.4, R.W / 2 - 1.4), z = rr(-R.D / 2 + 1.4, R.D / 2 - 2.2); if (!pushOut({ x, z }, .5, .05, 1.8) && hypot(x - P.x, z - P.z) > 2) return [x, z]; } return [RX, 0]; };
function finish(win, by) {
  const q = H; if (!q) return; for (const p of q.L) gone(p, 1); if (q.C) for (const c of q.C) gone(c, 1); H = null; nextH = rr(420, 720) * (G.life ? .8 : 1.2);
  if (win) { if (by === 'cops') { const w = recover(); G.busts = (G.busts || 0) + 1; G.coins += 25; SFX.win(); buzz(`The police caught them at ${nm(q.id)}.`); banner('Busted!', `Nothing is missing from ${nm(q.id)}. Reward +$25`, 3600); if (w) toast(w); } else if (by === 'pet') petWins(q.pet, q.id); else { G.beaten = (G.beaten || 0) + 1; G.coins += 30; SFX.win(); banner('And STAY out!', `You chased them out of ${nm(q.id)}. They dropped $30`, 3600); } save(); return; }
  const h = G.homes[q.id], W = swag(), f = h.f.length ? PK(h.f) : null, fr = G.fridge || [], n = min(3, fr.length); if (f) { h.f = h.f.filter(k => k !== f); W.f.push({ id: q.id, k: f }); } for (let i = 0; i < n; i++) W.i.push(fr.pop()); SFX.bust(); const L = []; if (f) L.push(`your ${FURN2[f]?.[0] || f}`); if (n) L.push(`${n} snack${n > 1 ? 's' : ''} from the fridge`); buzz(L.length ? `They took ${L.join(' and ')}.` : 'They found nothing to steal.', 0); banner('Your house was robbed', L.length ? `They took ${L.join(' and ')}. Your safe is fine. If the police catch a gang, you get it back` : 'They found nothing. They left a note: "Nice walls."', 4600); if (here(q.id) && f) setTimeout(() => { if (here(q.id) && G.state === 'play') redo(); }, 60); save();
}
function house(dt) {
  const q = H; q.t -= dt; const at = here(q.id); if (at && !q.scene && !(q.called && q.t2 < 1)) scene2(0); if (q.scene && (!at || G.room !== q.R)) { for (const p of q.L) p.bagM?.removeFromParent(); q.L = []; q.C = null; q.scene = 0; if (q.pet) return finish(1, 'pet'); }
  if (q.called && (q.t2 -= dt) < 0 && !q.C) { if (!q.scene) return finish(1, 'cops'); q.C = []; const hd = q.R.D / 2; SFX.door(); for (const s of [-1, 1]) { const c = crowd.add({ ...COP, x: RX + s * .8, z: hd - 1.2, y: 0, st: 'post', h: PI, fem: s > 0, s: 1.08 }); if (c) { c.help = 1; c.side = s; q.C.push(c); q.R.npcs.push(c); } } if (q.C[0]) npcSay(q.C[0], '"POLICE! Put down the lamp!"'); q.ct = 0; }
  if (q.scene) {
    q.L = q.L.filter(live); const door = { x: RX, z: q.R.D / 2 - .7 };
    for (const p of q.L) {
      p.bagM.visible = p.md !== 'cuff'; p.bagM.position.set(p.x - sin(p.h) * .34, p.y + 1.15 * p.s, p.z - cos(p.h) * .34); p.bagM.rotation.y = p.h; if (p.md === 'cuff') { p.st = 'net'; continue; } if (p.md === 'out') p.st = 'post'; if (p.st === 'dizzy') { if (!p.dz) { p.dz = 1; p.hp--; p.tm = 1.5; if (p.hp <= 0) { p.md = 'out'; npcSay(p, PK(['"NOT THE TAIL!"', '"We are LEAVING! We are leaving!"'])); } } continue; } p.dz = 0; p.st = 'post';
      if (q.pet && q.t < 3.4) p.md = 'out'; if (p.md === 'out') { if (move(p, door.x, door.z, 6.4, dt) < .8 || (p.ot = (p.ot || 0) + dt) > 5) { SFX.door(); gone(p, 1); } continue; }
      if (!p.go || hypot(p.go[0] - p.x, p.go[1] - p.z) < .6 || (p.gt -= dt) < 0) { p.go = spot(q.R); p.gt = 3; p.pick = 1; if (random() < .4) npcSay(p, PK(['"Ooh. A lamp."', '"Who has this many hats?"', '"Is this a TOOTH?"', '"Socks! Left ones!"', '"The safe will not open. I licked it."'])); SFX.grab(); } if (p.pick > 0) { p.pick -= dt; p.v = 0; p.carry = true; } else { p.carry = false; move(p, p.go[0], p.go[1], D2(p, P) < 2.6 ? 5 : 2.8, dt); }
    }
    if (q.C) { q.ct += dt; q.C.forEach((c, i) => { c.st = 'post'; const r = q.L.filter(p => p.md !== 'cuff')[i] || q.L.find(p => p.md !== 'cuff'); if (!r) { face(c, P, dt); c.v = 0; return; } if (move(c, r.x, r.z, 7, dt) < 1.2 || q.ct > 8) { r.md = 'cuff'; SFX.clank(); npcSay(r, '"Aw, beans."'); } }); if (q.L.every(p => p.md === 'cuff')) { q.dt = (q.dt || 0) + dt; if (q.dt > 1.8) return finish(1, 'cops'); } return; }
    if (!q.L.length) return finish(1, q.pet ? 'pet' : 'you');
  }
  if (q.t <= 0) finish(0);
}
export const callHome = () => { if (!H || H.called) return false; H.called = 1; H.t2 = H.scene ? 7 : 13; H.t = max(H.t, H.t2 + 12); G.called = (G.called || 0) + 1; toast(`"911. A car is on the way to ${nm(H.id)}."`); return true; };
export const homeWay = () => { const d = H && PROPS[H.id] && spots.doors.find(d => d.prop === H.id); return d && { x: d.x + d.nx * 1.4, z: d.z + d.nz * 1.4, n: nm(H.id) }; };
export const robDots = put => { if (P.in) return; if (S && (S.k === 'mug' || S.seen)) for (const p of S.L) put(p.x, p.z, '#2a2438'); if (S?.cop) put(S.cop.car.x, S.cop.car.z, '#3f7fd5'); const w = homeWay(); if (w) put(w.x, w.z, '#e8384f'); };
/* ---------- every frame ---------- */
export function robTick(dt) {
  if (S) { if (G.heat && !S.cop) { end(); } else street(dt); } if (H) house(dt); if (!calm()) return;
  if (!S && !P.in && !P.car && !P.ride && inTown() && (nextS -= dt * (G.day > .8 || G.day < .22 ? 1.7 : 1)) < 0) { if (G.coins < 12 || !startMug(random() < .45 ? 2 : 1)) nextS = 20; } if (!S && !P.in && inTown() && (nextG -= dt) < 0) { if (!startGang()) nextG = 12; }
  if (!H && homes().length && (nextH -= dt) < 0 && !(P.in === 'room' && !here(G.room?.door?.prop) && G.room?.kind === 'cabin')) { const L = homes().filter(k => !here(k)); startHome(L.length && random() < .8 ? PK(L) : PK(homes())); if (!H) nextH = rr(420, 700); }
}
