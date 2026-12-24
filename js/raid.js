// When the people chasing you follow you indoors. They come through the door, look behind things, ride the elevator after you, and give up if you are clever.
import * as THREE from 'three';
import { S as SFX } from './audio.js';
import { G, P, scene, crowd, toast, PK, burst, clamp, wrap, rr } from './main.js';
import { grid, losClear, spots, baseH } from './city.js';
import { npcSay } from './chat.js';
import { owned } from './homes.js';
import { Geo } from './city.js';
const { sin, cos, abs, hypot, atan2, min, max, floor, ceil, random, PI } = Math, RX = 1300, Q = .4;
let api = null; export const raidInit = o => { api = o; }; // cone, freeCone, inCone, bonk, busted, clearHeat, popOut, slip
let R = null; export const raid = () => R;
const agents = () => crowd.list.filter(p => p.raid);
/* ---------- finding the way round the furniture ---------- */
function mapRoom(room) {
  const nx = ceil(room.W / Q), nz = ceil(room.D / Q), free = new Uint8Array(nx * nz), x0 = RX - room.W / 2, z0 = -room.D / 2;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + .5) * Q, z = z0 + (j + .5) * Q; let hit = i < 1 || j < 1 || i > nx - 2 || j > nz - 2; if (!hit) grid.near(x, z, .37, b => { if (hit || b.soft || b.thin || b.y1 <= .5 || b.y0 >= 1.5) return; const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1); if (hypot(x - cx, z - cz) < .37) hit = true; }); free[j * nx + i] = hit ? 0 : 1; }
  const at = (x, z) => [clamp(floor((x - x0) / Q), 0, nx - 1), clamp(floor((z - z0) / Q), 0, nz - 1)], near = (x, z) => { const [i, j] = at(x, z); for (let r = 0; r < 9; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (max(abs(a), abs(b)) !== r) continue; const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < nx && v < nz && free[v * nx + u]) return v * nx + u; } return -1; };
  const field = (x, z) => { const D = new Int16Array(nx * nz).fill(-1), s = near(x, z); if (s < 0) return { D, s }; const q = [s]; D[s] = 0; for (let h = 0; h < q.length; h++) { const k = q[h], i = k % nx, j = floor(k / nx); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, m = v * nx + u; if (u < 0 || v < 0 || u >= nx || v >= nz || D[m] >= 0 || !free[m]) continue; D[m] = D[k] + 1; q.push(m); } } return { D, s, n: q.length }; };
  return { nx, nz, near, field, pos: k => [x0 + (k % nx + .5) * Q, z0 + (floor(k / nx) + .5) * Q], cell: (x, z) => { const [i, j] = at(x, z); return j * nx + i; } };
}
// one step along the shortest way to a place. True when we are there
function go(p, x, z, v, dt) {
  const M = R.map, goal = M.near(x, z); if (goal < 0) return true; if (p.gk !== goal || p.gm !== M) { p.gk = goal; p.gm = M; p.f = M.field(x, z); }
  let k = M.near(p.x, p.z), D = p.f.D; if (k < 0 || D[k] < 0) return true; if (D[k] <= 1) return true;
  for (let s = 0; s < 3; s++) { let b = k; const i = k % M.nx, j = floor(k / M.nx); for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const u = i + a, w = j + c, m = w * M.nx + u; if (u < 0 || w < 0 || u >= M.nx || w >= M.nz || D[m] < 0) continue; if (a && c && (D[j * M.nx + u] < 0 || D[w * M.nx + i] < 0)) continue; if (D[m] < D[b]) b = m; } k = b; }
  const [tx, tz] = M.pos(k), a = atan2(tx - p.x, tz - p.z); p.h += wrap(a - p.h) * min(1, dt * 9); p.x += sin(a) * v * dt; p.z += cos(a) * v * dt; p.v = v; for (const o of agents()) if (o !== p) { const d = hypot(o.x - p.x, o.z - p.z); if (d < .8 && d > .01) { p.x += (p.x - o.x) / d * dt * 2; p.z += (p.z - o.z) / d * dt * 2; } } api.push(p); return false;
}
/* ---------- places to hide ---------- */
const arrowG = new THREE.ConeGeometry(.22, .42, 14).rotateX(PI), arrowM = [new THREE.MeshBasicMaterial({ color: '#5fe04a' }), new THREE.MeshBasicMaterial({ color: '#5fd0ff' })];
function findSpots(room) {
  const S = [], seen = new Set(), F = R.map.field(P.x, P.z); grid.near(RX, 0, max(room.W, room.D), b => { if (seen.has(b) || b.thin || b.soft || !b.room) return; seen.add(b); const w = b.x1 - b.x0, d = b.z1 - b.z0; if (b.y0 > .3 || b.y1 < .75 || b.y1 > 2.7 || min(w, d) < .55 || max(w, d) > 4.6) return; const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; if (abs(x - RX) > room.W / 2 - .3 || abs(z) > room.D / 2 - .3) return; let e = null, ed = 9; for (const [u, v] of [[x, b.z1 + .5], [x, b.z0 - .5], [b.x1 + .5, z], [b.x0 - .5, z]]) { const k = R.map.near(u, v); if (k < 0 || F.D[k] < 0) continue; const [ex, ez] = R.map.pos(k), q = hypot(ex - u, ez - v); if (q < .5 && q < ed) { ed = q; e = [ex, ez]; } } if (e && !(room.lf && hypot(x - RX - room.lf.s * (room.mx || 1) * room.W / 2, z - room.lf.z) < 2)) S.push({ x, z, ex: e[0], ez: e[1], b }); });
  S.sort(() => random() - .5); const L = []; for (const s of S) if (L.length < 5 && L.every(q => hypot(q.x - s.x, q.z - s.z) > 3)) L.push(s); return L;
}
const backWindow = room => !room.fl && !['arcade', 'ware', 'cinema', 'radio', 'gym', 'jail', 'museum', 'bank'].includes(room.kind) ? [-1, 1].map(s => [RX + s * room.W * .41, -room.D / 2 + .8]).map(([x, z]) => { const k = R.map.near(x, z); return k < 0 ? null : R.map.pos(k); }).filter((q, i) => q && abs(q[1] + room.D / 2) < 1.9) : [];
// somewhere clear behind the building
function behind(d) { for (let t = 5; t < 46; t += .8) for (const s of [0, 1.5, -1.5, 3, -3]) { const x = d.x - d.nx * t + d.nz * s, z = d.z - d.nz * t - d.nx * s; let hit = baseH(x, z) < -.1; grid.near(x, z, .8, b => { if (b.y1 > .5 && b.x1 > x - .8 && b.x0 < x + .8 && b.z1 > z - .8 && b.z0 < z + .8) hit = true; }); if (!hit) return { x: x + d.nx * .7, z: z + d.nz * .7, nx: -d.nx, nz: -d.nz }; } return d; }
/* ---------- starting and stopping ---------- */
const safeHere = room => room.kind === 'jail' || room.kind === 'mine' && G.home?.own || room.door.prop && owned(room.door.prop), staged = room => G.lockHeat || G.mission && ['bank', 'museum'].includes(room.kind);
const law = () => G.law ? 'The police' : 'Critter Control', wipe = () => { for (const p of agents()) { api.freeCone(p.cone); p.cone = null; crowd.remove(p); } }, unmark = () => { for (const m of R?.marks || []) scene.remove(m); if (R) R.marks = []; }, end = () => { wipe(); unmark(); lampOff(); R = null; };
function setRoom(room) { unmark(); R.room = room; R.fl = room.fl || 0; R.map = mapRoom(room); R.spots = findSpots(room); R.wins = backWindow(room); R.marks = []; const put = (x, y, z, k) => { const m = new THREE.Mesh(arrowG, arrowM[k]); m.position.set(x, y, z); m.userData.y = y; scene.add(m); R.marks.push(m); }; for (const s of R.spots) put(s.x, s.b.y1 + .55, s.z, 0); for (const [x, z] of R.wins) put(x, 2.1, z, 1); R.todo = []; }
function begin(room) {
  const home = safeHere(room); R = { door: room.door, st: home ? 'safe' : 'miss', t: 0, h: G.heat, n0: G.heat, marks: [], said: 0 }; setRoom(room); unmark(); if (home) { if (room.kind !== 'jail') toast('Home. Nobody gets past your front door.'); return; } if (staged(room)) { R.st = 'safe'; return; }
  const close = crowd.list.some(p => p.role === 'agent' && hypot(p.x - G.last.x, p.z - G.last.z) < 40) || api.vans(45); if (G.unseen < 2.5) knock(5.5 - G.heat * .4, `${law()} saw you go in! Hide, find a window, or run.`); else if (close && random() < .6) { R.late = rr(3, 6); toast('They did not see which door you used. Yet.'); } else toast('They did not see which door you used. Stay quiet.');
}
function knock(t, msg) { setRoom(G.room); R.st = 'knock'; R.t = R.t0 = max(3, t); toast(msg, 1); SFX.alert(); if (!G.raidTip) { G.raidTip = 1; setTimeout(() => toast('Green arrows are hiding places. Blue arrows are windows you can climb out of.'), 1400); } }
const entry = () => R.up && R.room.lf ? [RX + R.room.lf.s * (R.room.mx || 1) * (R.room.W / 2 - 1.2), R.room.lf.z] : [RX, R.room.D / 2 - 1];
function burstIn() {
  R.st = 'in'; R.t = 0; R.limit = 17 + G.heat * 4; R.left = min(4, 1 + ceil(G.heat / 2)); R.next = 0; const [x, z] = entry(); R.ex = [x, z]; SFX.crash(.7); SFX.door(); G.shake = .35; burst(x, 1.4, z, 26, ['#fff4e0', '#d9a878', '#fff'], .16, 5, 3); toast(R.up ? 'Ding. They took the elevator.' : PK(G.law ? ['"POLICE! Nobody move! Especially anyone with a tail!"', '"Open up! Oh. It was open."'] : ['"CRITTER CONTROL! Everybody stay human!"', '"Nobody panic! We have a very big net!"']), 1);
  R.todo = R.spots.filter(() => random() < .1 + G.heat * .07); const who = (R.room.npcs || []).filter(p => !p.law); who.slice(0, 3).forEach((p, i) => setTimeout(() => { if (R && crowd.list.includes(p)) npcSay(p, PK(['"Is this a surprise party?"', '"I did not see a gator. I saw a very tall green man."', '"Shoes! SHOES! We just mopped!"', '"He went that way. Or the other way."', '"Do you have a reservation?"', '"Finally, something happened in here."'])); }, 900 + i * 1500));
}
function addAgent() { const [x, z] = R.ex, p = crowd.add({ role: 'agent', x: x + rr(-.4, .4), z: z + rr(-.2, .2), h: R.up ? atan2(RX - x, 0) : PI, y: 0, law: G.law ? 1 : 0 }); if (p) { p.raid = 1; p.st = 'chase'; p.wt = 0; SFX.clank(); } return p; }
/* ---------- the lamp trick ---------- */
let shade = null; function lampOn() { P.lamp = { a: 0, t: 0 }; P.vx = P.vz = 0; P.sneak = false; if (!shade) { const g = new Geo(); g.add(new THREE.CylinderGeometry(.5, .82, .72, 26, 1, true).translate(0, .33, 0), 0, 0, 0, '#ffd98a'); g.add(new THREE.CylinderGeometry(.505, .505, .05, 26).translate(0, .7, 0), 0, 0, 0, '#e8593f'); g.add(new THREE.CylinderGeometry(.83, .825, .06, 26, 1, true).translate(0, .03, 0), 0, 0, 0, '#e8593f'); shade = new THREE.Mesh(g.build(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); } scene.add(shade); SFX.clank(); toast(PK(['You are a lamp. You have always been a lamp.', 'Lamp mode. Do not blink.', 'Be the lamp.'])); }
export function lampOff() { if (!P.lamp) return; P.lamp = null; if (shade) scene.remove(shade); }
export function lampDraw(y) { if (P.lamp && shade) { shade.position.set(P.x, P.y + y, P.z); shade.rotation.z = P.lamp.w > 0 ? sin(G.t * 30) * .05 : 0; } }
/* ---------- things you can do about it ---------- */
export function raidActs(o, act) {
  if (P.lamp) { return { label: 'Stop being a lamp', fn: lampOff }; } if (!R || !['knock', 'in'].includes(R.st) || R.room !== G.room || !G.heat) return act;
  let b = null, bd = 1.7; for (const s of R.spots) { const d = min(hypot(P.x - s.ex, P.z - s.ez), hypot(P.x - s.x, P.z - s.z)); if (d < bd) { bd = d; b = { label: 'Hide in here', x: s.x, z: s.z, now: 1, fn: () => { P.hide = s; s.saw = G.seen; Object.assign(P, { x: s.x, z: s.z, vx: 0, vz: 0, sneak: false }); SFX.clank(); } }; } }
  for (const [x, z] of R.wins) { const d = hypot(P.x - x, P.z - z); if (d < min(bd, 1.5)) { bd = d; b = { label: 'Climb out the window', x, z, now: 1, fn: () => { const d = R.door, seen = G.seen; R.win = seen ? 1 : 2; api.outWindow(behind(d)); } }; } }
  return b || act || (G.seen || !P.on || R.st === 'in' && R.lampOut ? act : { label: 'Act like a lamp', x: P.x, z: P.z, now: 1, fn: lampOn });
}
/* ---------- one agent, thinking hard ---------- */
const MISS = ['"Nothing here but dust."', '"Clear! I think. What does clear mean?"', '"I found a sandwich."', '"This plant looks suspicious."', '"Here, gator gator gator."', '"I smell swamp."', '"Just a cushion. A guilty cushion."'], LAMP = ['"Nice lamp."', '"My aunt has that lamp."', '"Why does the lamp have shoes?"', '"This lamp is breathing. Good lamp."'];
const hidden = () => P.hide || P.lamp || P.dead;
export function raidAgent(p, dt, D) {
  if (!R || R.room !== G.room) { crowd.remove(p); api.freeCone(p.cone); return; } p.st = 'chase'; p.look = 0; p.carry = false; if (P.net > 0) { p.v = 0; p.h = atan2(P.x - p.x, P.z - p.z); return; } if (api.slip(p)) return;
  if (p.bye || R.st === 'leave') { p.tm = (p.tm || 0) + dt; if (go(p, ...R.ex, 3.6, dt) || p.tm > 12) { api.freeCone(p.cone); p.cone = null; crowd.remove(p); } return; }
  const c = p.cone ||= api.cone(), vis = !hidden() && (D < 1.7 || api.inCone(p, 10, P.x, P.z)) && losClear(p.x, 1.55, p.z, P.x, P.y + (P.sneak ? .8 : 1.25), P.z); p.sees = vis;
  if (vis) { if (!R.seen) { api.emote(p.x, 2.5, p.z, '!'); if (R.st !== 'chase' && G.t - (R.yell || -9) > 6) { R.yell = G.t; npcSay(p, PK(['"THERE! By the furniture!"', '"GATOR! Indoor gator!"', '"I see a tail!"', '"Freeze! Please!"'])); } } G.last.x = P.x; G.last.z = P.z; R.lost = 0; p.wt = 0; p.goal = null; p.h += wrap(atan2(P.x - p.x, P.z - p.z) - p.h) * min(1, dt * 8);
    if (D < 1.45 && abs(P.y - p.y) < 1.3) { p.wind = (p.wind || 0) + dt; p.carry = true; if (p.wind > .5 && !(P.whip > 0)) { p.st = 'net'; api.busted(); } } else { p.wind = max(0, (p.wind || 0) - dt); go(p, P.x, P.z, 5.3 + G.heat * .3, dt); } }
  else { p.wind = 0; if (p.wt > 0) { p.wt -= dt; p.v = 0; p.look = sin(G.t * 2.6 + p.x) * .85; if (p.wt <= 0 && p.goal) { const s = p.goal.s; if (s && P.hide === s) { P.hide = null; R.found = (R.found || 0) + 1; toast('"AHA! Behind the furniture! Classic!"', 1); SFX.bust(); P.x = s.ex; P.z = s.ez; } else if (random() < .45 && G.t - (R.yell || -9) > 2.5) { R.yell = G.t; npcSay(p, PK(MISS)); } p.goal = null; } }
    else { if (!p.goal) { if (R.lost < 2.5 && R.saw) p.goal = { x: G.last.x, z: G.last.z, w: .7 }; else if (R.todo.length) { const s = R.todo.pop(); p.goal = { x: s.ex, z: s.ez, s, w: 1.2 }; } else { const M = R.map; for (let i = 0; i < 20 && !p.goal; i++) { const k = M.near(RX + rr(-.45, .45) * R.room.W, rr(-.45, .45) * R.room.D); if (k >= 0) { const [x, z] = M.pos(k); if (hypot(x - p.x, z - p.z) > 3) p.goal = { x, z, w: rr(.5, 1.3) }; } } } }
      if (p.goal && go(p, p.goal.x, p.goal.z, R.lost < 4 && R.saw ? 4.8 : 3.3, dt)) p.wt = p.goal.w; }
    if (P.lamp && D < 2.3) { p.h += wrap(atan2(P.x - p.x, P.z - p.z) - p.h) * min(1, dt * 5); P.lamp.a += dt * (.2 + G.heat * .09); P.lamp.w = .3; if (!p.lamp) { p.lamp = 1; p.wt = 1.3; npcSay(p, PK(LAMP)); } if (P.lamp.a > 2.6) { lampOff(); R.lampOut = 1; toast('"Lamps do not SWEAT!"', 1); SFX.bust(); } } }
  c.visible = true; c.position.set(p.x, .07, p.z); c.rotation.y = p.h + p.look; c.scale.setScalar(vis ? 7 : 8); c.material.color.set(vis ? '#ff4a2a' : '#ffd23f'); c.material.opacity = vis ? .5 : .32;
}
/* ---------- every frame. True means the raid is in charge of the heat ---------- */
export function raidTick(dt) {
  if (P.lamp) { P.lamp.t += dt; P.lamp.w = max(0, (P.lamp.w || 0) - dt); if (P.in !== 'room') lampOff(); }
  if (R) for (const m of R.marks) { m.position.y = m.userData.y + sin(G.t * 4) * .1; m.visible = R.st === 'knock' || R.st === 'in' || R.st === 'follow'; }
  if (P.in !== 'room' || G.cell) { if (!R) return false; const out = P.in === false && !G.cell && G.heat > 0 && ['knock', 'in', 'follow'].includes(R.st), n = agents().length || (R.st !== 'in' ? 0 : 1), win = R.win, was = R.st; end(); P.hide = null; if (out) { G.last.x = P.x; G.last.z = P.z; if (win === 2) { G.unseen = 3.5; toast(PK(['Out the window. Very smooth. You lost a shoe. You got it back.', 'You land in a bush. Good bush.'])); } else { G.unseen = 0; const q = win ? 2.6 : was === 'knock' ? .1 : 1.1; chase = { t: q, n: min(3, n || 1), x: P.x, y: P.y, z: P.z, h: P.h }; toast(win ? '"The WINDOW! He used the WINDOW!"' : was === 'knock' ? 'You run right into them!' : 'They are right behind you!', 1); } } return false; }
  if (!G.heat) { if (R) { if (R.st === 'leave' || agents().length) { if (R.st !== 'leave') { R.st = 'leave'; } if (!agents().length) end(); } else end(); } return false; }
  const room = G.room; if (!R || R.door !== room.door || R.st === 'leave') { if (R) end(); begin(room); } if (R.st === 'safe') return false;
  if (R.st === 'miss') { if (G.heat > R.h) knock(R.n0 ? 5 : 8, `Somebody called it in! ${law()} ${G.law ? 'are' : 'is'} on the way.`); else if (R.late && (R.late -= dt) <= 0) knock(4.5, 'They are checking every door on the street. This one is next.'); else { R.h = G.heat; if ((room.fl || 0) !== R.fl) R.fl = room.fl || 0; return false; } }
  if ((room.fl || 0) !== R.fl) { const up = R.st === 'in' || R.st === 'follow'; wipe(); P.hide = null; lampOff(); setRoom(room); if (up) { R.st = 'follow'; R.up = 1; R.t = R.t0 = 6 - G.heat * .4; toast('You hear the elevator going back down for them.', 1); } } else if (room !== R.room) setRoom(room);
  G.seen = false; if (R.st === 'knock' || R.st === 'follow') { const w = ceil(R.t); R.t -= dt; G.unseen = 0; R.msg = R.st === 'follow' ? `They are coming up! ${max(1, ceil(R.t))}` : `At the door in ${max(1, ceil(R.t))}`; if (ceil(R.t) !== w) SFX.step(1); if (R.t <= 0) { if (R.st === 'knock') R.up = 0; burstIn(); } return true; }
  if (R.left > 0 && (R.next -= dt) <= 0) { R.left--; R.next = .8; addAgent(); }
  const A = agents(), seen = A.some(p => p.sees && p.st !== 'dizzy'); for (const p of A) if (p.st === 'dizzy' && p.cone) { p.cone.visible = false; p.sees = false; } R.seen = seen; G.seen = seen; R.lost = seen ? 0 : (R.lost ?? 9) + dt; if (seen) { R.saw = 1; R.t = max(0, min(R.t, R.limit - 11)); } else R.t += dt; R.msg = seen ? 'They see you!' : hidden() ? 'Shhh. Do not move' : 'They are searching'; G.unseen = (6 + G.heat * 1.6) * clamp(R.t / R.limit, 0, .99);
  if (R.t >= R.limit) { const p = A[0]; if (p) npcSay(p, PK(['"No gator. Just a really nice lamp shop feeling."', '"Wrong building. Again. Do NOT tell the boss."', '"He is a ghost. A big green ghost. Lunch?"'])); R.st = 'leave'; unmark(); api.clearHeat('They gave up. You are free to come out.'); } return true;
}
// they come out of the building after you
let chase = null; export function raidOut(dt) { if (!chase) return; if (P.in || !G.heat) { chase = null; return; } if ((chase.t -= dt) > 0) return; const p = crowd.add({ role: 'agent', x: chase.x, z: chase.z, y: chase.y, h: chase.h, law: G.law ? 1 : 0 }); if (p) { p.st = 'chase'; SFX.door(); } if (--chase.n <= 0) chase = null; else chase.t = .7; }
