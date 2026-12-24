// Wheel Good Deals: buy a car, make it yours, and have it brought to you whenever you want.
import * as THREE from 'three';
import { G, $, P, scene, cars, toast, banner, openSheet, closeSheets, save, PK, burst } from './main.js';
import { CARS, makeCar } from './models.js';
import { mkCar, delCar, exitCar } from './play.js';
import { X, groundH, baseH, grid, spots, pushOut } from './city.js';
import { nearRoad } from './terrain.js';
import { wild, landAt, onMoon } from './lands.js';
import { S as SFX } from './audio.js';
import { counter, till, clerk, sofa, lampF, crates, mat } from './biz.js';
import { choices } from './items.js';
import { POP } from './rooms.js';
const { sin, cos, abs, min, max, hypot, round, PI, atan2 } = Math, RX = 1300;
export const SALE = { moped: [120, 'Two wheels. One of them is brave.'], compact: [260, 'Small. Loud. Yours.'], sedan: [320, 'It is beige inside. All the way inside.'], kart: [380, 'Not legal on roads. Nobody has checked.'], pickup: [480, 'Fits one couch or forty gnomes.'], taxi: [540, 'People will wave at you. Wave back.'], icecream: [760, 'Plays a song. You cannot turn off the song.'], chopper: [680, 'So loud it has its own zip code.'], racer: [880, 'Zero to oh no in two seconds.'], sport: [950, 'So fast your snacks arrive late.'], limo: [1300, 'You are always in the back. Even when you are driving.'], monster: [1600, 'It does not park. It lands.'], bus: [1900, 'Forty seats. All yours.'] };
const EXTRA = { turbo: ['Turbo', 220, 'Goes a lot faster'], glow: ['Underglow', 90, 'Pink light. No reason needed'], duck: ['Roof duck', 45, 'He guards the car'], moo: ['Cow horn', 30, 'Press H. Moo'] }, COLS = ['#ff3d2e', '#ff8a1f', '#ffd23f', '#6fc43f', '#1fb7ff', '#3a57c9', '#8a4bff', '#ff7ab8', '#fff4e0', '#23262e'], CN = ['Red', 'Orange', 'Yellow', 'Green', 'Sky blue', 'Blue', 'Purple', 'Pink', 'Cream', 'Black'];
/* ---------- the cars you own ---------- */
const mine = []; export const myCars = () => mine.filter(c => cars.includes(c)); const data = c => c.own;
let duckG = null; function trim(c) { // put the extras on
  const u = c.own.u || {}, b = c.g.userData.body, S = c.S; for (const m of c.bits || []) m.removeFromParent(); c.bits = []; const add = (m, p = b) => { p.add(m); c.bits.push(m); return m; }; c.turbo = u.turbo ? 1.22 : 1; const top = S.bike ? null : S.hr - (S.lift || 0);
  if (u.duck && top !== null) { duckG ||= new THREE.SphereGeometry(1, 16, 12); const Y = new THREE.MeshToonMaterial({ color: '#ffd23f' }), O = new THREE.MeshToonMaterial({ color: '#ff8a2a' }), K = new THREE.MeshBasicMaterial({ color: '#2a2438' }), z = S.zc || 0, q = (x, y, w, sx, sy, sz, M) => { const m = add(new THREE.Mesh(duckG, M)); m.position.set(x, top + y, z + w); m.scale.set(sx, sy, sz); m.castShadow = true; }; const o = S.kart ? -.9 : 0; q(0, .2, o, .27, .22, .34, Y); q(0, .52, o + .18, .2, .2, .2, Y); q(0, .49, o + .4, .09, .045, .11, O); for (const s of [-.09, .09]) q(s, .58, o + .34, .032, .032, .032, K); }
  if (u.glow) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(S.W * 1.5, S.L * 1.2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ff4fd0', transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending })), c.g); m.position.y = .1; }
}
function bring(o, x, z, h) { const c = mkCar(o.t, x, z, h, 'loose'); c.keep = 1; c.own = o; c.y = groundH(x, z, 60); c.g.userData.setPaint(o.c); trim(c); mine.push(c); return c; }
export function parkMine() { for (const o of G.garage ||= []) if (CARS[o.t] && SALE[o.t]) { let { x, z, h } = o; if (!Number.isFinite(x) || onMoon(z)) [x, z, h] = lot(); bring(o, x, z, h || 0); } }
export function keepMine() { for (const c of mine) { const o = c.own; o.c = c.g.userData.col; if (!c.sunk && c.on && Number.isFinite(c.x)) { o.x = round(c.x * 10) / 10; o.z = round(c.z * 10) / 10; o.h = round(c.h * 100) / 100; } } }
// a clear bit of road close to somewhere
const clearAt = (x, z, r = 2.6) => !cars.some(c => hypot(c.x - x, c.z - z) < r + c.S.L / 2) && !pushOut({ x, z }, 1.3, groundH(x, z, 60) + .5, groundH(x, z, 60) + 1.6);
function roadBy(px, pz, back) {
  const L = [], land = landAt(px, pz); if (px > -300 && !land) { for (let i = 0; i < 9; i++) for (const s of [-1, 1]) for (let q = -30; q <= 30; q += 5) { const vx = X(i) + s * 5.2, vz = pz + q, hx = px + q, hz = X(i) + s * 5.2; if (abs(vz) < 254 && abs((((vz % 64) + 96) % 64) - 32) < 21) L.push([vx, vz, s > 0 ? PI : 0]); if (abs(hx) < 254 && abs((((hx % 64) + 96) % 64) - 32) < 21) L.push([hx, hz, s > 0 ? -PI / 2 : PI / 2]); } }
  else if (px < -300) { const n = nearRoad(px, pz), m = n?.nb[0]; if (n && hypot(n.x - px, n.z - pz) < 80) for (const q of [n, ...n.nb]) L.push([q.x, q.z, m ? atan2(m.x - n.x, m.z - n.z) : 0]); }
  for (let a = 0; a < 6.28; a += .5) for (const r of [6, 9, 13]) { const x = px + sin(a) * r, z = pz + cos(a) * r, y = groundH(x, z, P.y + 2); if (abs(y - P.y) < 1.4 && baseH(x, z) > -.5) L.push([x, z, a + PI / 2, 24]); }
  return L.map(q => [...q.slice(0, 3), hypot(q[0] - px, q[1] - pz) + (q[3] || 0)]).filter(q => q[3] > 3.6 && q[3] < 80 && clearAt(q[0], q[1])).sort((a, b) => a[3] - b[3])[0] || back;
}
const lot = () => { const s = spots.dealer || { x: 0, z: 0 }; return roadBy(s.x, s.z, [s.x, s.z + 6, 0]); };
export function callCar(c) {
  if (P.in) { toast('Go outside first. Cars do not do stairs.', 1); return; } if (onMoon(P.z)) { toast('They will not deliver to the moon. You asked. They laughed.', 1); return; } if (P.car === c) { toast('You are sitting in it.'); return; } if (G.heat) { toast('The driver sees the sirens and keeps on driving.', 1); return; } const p = roadBy(P.x, P.z); if (!p || P.swim) { toast('There is nowhere to park one here.', 1); return; }
  const o = c.own, i = mine.indexOf(c); mine.splice(i, 1); if (cars.includes(c)) delCar(c); const n = bring(o, p[0], p[1], p[2]); burst(n.x, n.y + 1, n.z, 26, ['#fff', '#dfe6ee'], .3, 5, 4); o.u?.moo ? SFX.moo() : SFX.horn(0); toast(PK([`Your ${n.S.n} is here.`, 'A pigeon drops off your car, takes the keys out of its beak, and leaves.', 'Beep beep. Somebody parked it for you. Badly.'])); save();
}
export function garage() {
  if (!(G.garage || []).length) { toast('You do not own a car yet. Wheel Good Deals can fix that. It is on the GPS.'); return; }
  choices('My cars', 'Pick one', mine.map(c => [c.S.n, () => choices(c.S.n, `${CN[COLS.indexOf(c.own.c)] || 'Custom color'}. ${Object.keys(c.own.u || {}).map(k => EXTRA[k]?.[0]).filter(Boolean).join(', ') || 'No extras'}`, [['Bring it to me', () => callCar(c), 'Free, and a little bit magic'], ['Guide me to it', () => { G.way = { x: c.x, z: c.z, n: 'Your ' + c.S.n }; toast('Follow the blue arrows.'); }], ['Sell it', () => sell(c), `$${round(SALE[c.type][0] / 2)}`]]), P.car === c ? 'You are in it' : P.in ? '' : `${round(hypot(c.x - P.x, c.z - P.z))} m away`]));
}
function sell(c) { if (P.car === c) exitCar(true); const i = mine.indexOf(c); mine.splice(i, 1); G.garage.splice(G.garage.indexOf(c.own), 1); if (cars.includes(c)) delCar(c); G.coins += round(SALE[c.type][0] / 2); SFX.coin(); toast('Sold. You wave at it. It does not wave back.'); save(); }
let tick = 0; export function dealerTick(dt) { if ((tick -= dt) > 0) return; tick = 1; for (const c of [...mine]) if (c.sunk || !cars.includes(c)) { if (P.car === c) continue; const o = c.own; mine.splice(mine.indexOf(c), 1); if (cars.includes(c)) delCar(c); const p = lot(); bring(o, ...p); toast(`Your ${CARS[o.t].n} was towed back to Wheel Good Deals. It is damp.`); save(); } }
/* ---------- buying one ---------- */
const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
function look(type, show) {
  const S = CARS[type], [price, line] = SALE[type], u = $('#dealb'); let col = show ? show.userData.col : COLS[0], ex = {}; const total = () => price + Object.keys(ex).reduce((a, k) => a + (ex[k] ? EXTRA[k][1] : 0), 0), one = !!(S.taxi || S.ice || S.bus);
  const paint = () => {
    $('#dealt').textContent = S.n; $('#dealc').textContent = '$' + G.coins; u.textContent = ''; u.append(el('p', line)); const st = el('div', '', 'dst'); for (const [t, v] of [['Speed', S.top / 46], ['Zip', S.acc / 24], ['Grip', S.grip / 10]]) { const r = el('div'), b = el('i'), q = el('span'); q.style.width = min(100, v * (t === 'Speed' && ex.turbo ? 122 : 100)) + '%'; b.append(q); r.append(el('b', t), b); st.append(r); } u.append(st);
    const c = el('div', '', 'dco'); COLS.forEach((k, i) => { const b = el('button'); b.style.background = k; b.setAttribute('aria-label', CN[i]); b.setAttribute('aria-pressed', String(col === k)); b.onclick = () => { col = k; show?.userData.setPaint(k); SFX.ui(); paint(); }; c.append(b); }); u.append(c);
    const e = el('div', '', 'dex'); for (const k in EXTRA) { if (k === 'duck' && S.bike) continue; const b = el('button'), [n, p, d] = EXTRA[k]; b.append(el('b', n), el('small', `${d}. $${p}`)); b.setAttribute('aria-pressed', String(!!ex[k])); b.onclick = () => { ex[k] = !ex[k]; SFX.ui(); paint(); }; e.append(b); } u.append(e);
    const b = el('button', `Buy it for $${total()}`, 'jump'), full = (G.garage || []).length >= 8; b.disabled = full; b.onclick = () => { if (G.coins < total()) { SFX.beep?.(); toast(`You need $${total() - G.coins} more. "We also accept nothing else."`, 1); return; } G.coins -= total(); const o = { t: type, c: col, u: {} }; for (const k in ex) if (ex[k]) o.u[k] = 1; (G.garage ||= []).push(o); const n = bring(o, ...lot()); closeSheets(); SFX.win(); banner('Sold!', `Your ${S.n} is waiting outside.`, 3400); burst(P.x, P.y + 1.5, P.z, 50, POP, .16, 7, 6); G.way = { x: n.x, z: n.z, n: 'Your ' + S.n }; setTimeout(() => toast(G.touch ? 'Tap More, then My cars, to have it brought to you.' : 'Press J any time to have it brought to you.'), 2600); save(); }; u.append(b); if (full) u.append(el('p', 'Eight cars is the limit. "Sir, this is a city, not a garage."')); else if (G.coins < total()) u.append(el('p', `You have $${G.coins}.`));
  }; paint(); openSheet('deal');
}
export const DEALER = { dealer: { m: 'Cars', n: 'Wheel Good Deals', at: [100, 52], k: 'shop', w: 1, c: ['#ffc53d', '#22346a'], pal: ['#eaf2fa', '#22346a', '#c9d2dc'], size: [30, 20], build(S) {
  S.sign('Wheel Good Deals', 0, 3.1, -9.86, 9, 1.3, '#22346a', '#ffc53d', 'Shrikhand'); const put = (type, x, z, r, i) => { const c = CARS[type], g = makeCar(type, COLS[(i * 3 + 1) % 10]); S.c(x, 0, z, c.L / 2 + .5, .16, '#22346a'); S.c(x, .16, z, c.L / 2 + .4, .05, '#ffc53d'); g.position.set(RX + x * S.fx, .21, z); g.rotation.y = r * S.fx; S.g.add(g); S.s(x, z, c.L * .72, c.L * .72, c.hb); S.R.tick.push(dt => { if (abs(g.position.x - P.x) < 14) g.rotation.y += dt * .12; }); const a = c.L / 2 + 1.5; S.act(x, z + (z > 0 ? -a : a), 2.4, `Look at the ${c.n} ($${SALE[type][0]})`, () => look(type, g)); S.act(x, z + (z > 0 ? a - .3 : -a + .3), 1.6, `Look at the ${c.n} ($${SALE[type][0]})`, () => look(type, g)); };
  put('sport', -9.4, -4.6, .7, 0); put('compact', -1.8, -5.2, -.6, 1); put('pickup', 6, -4.8, .5, 2); put('moped', -11.6, 4.4, .9, 3); put('kart', -6.4, 5, -.5, 4); put('chopper', 4.4, 5.2, .7, 5); put('racer', 12.2, -4.8, -.6, 6);
  counter(S, 10.4, 3.4, 4.6, 1, '#22346a'); till(S, 9.4, 3.4); clerk(S, 10.4, 2.1, { slv: 1, tie: 1, shirt: '#ffc53d', wd: 1.2 }); S.act(9.6, 5, 2, 'Ask what else is out back', () => choices('Out back', '"The big ones do not fit through the door. We tried. That is why there is a new door."', Object.keys(SALE).map(k => [CARS[k].n, () => look(k), `$${SALE[k][0]}. ${SALE[k][1]}`]))); S.act(11.8, 5, 1.2, 'My cars', garage);
  sofa(S, 12.6, 8, 3, '#e8593f', PI); lampF(S, 14, 8.6); S.act(12.4, 6.7, 1.2, 'Drink the free coffee', () => { SFX.eat(); P.energy = min(1, P.energy + .15); toast(PK(['It has been in the pot since last spring.', 'Free coffee. You take the pot.', '"That is the fish tank, sir."'])); }); S.act(1.8, 1.6, 1.5, 'Kick a tire', () => { SFX.land(); toast(PK(['You nod. You have no idea what you are checking.', 'The salesman nods back. This is how it is done.', 'Ow.'])); }); for (let i = 0; i < 16; i++) S.o(-14 + i * 1.86, 3.7 - sin(i % 4 / 4 * PI) * .3, 8.8, .2, POP[i % 7]);
} } };
