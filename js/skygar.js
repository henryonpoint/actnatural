// The Sky Garage: twelve cars, one floor below the penthouse, ninety meters above the street. A car lift brings them up. And if somebody rubs the right nose...
import * as THREE from 'three';
import { spots, groundH, addBox, Geo, mats, pushOut } from './city.js';
import { G, P, cars, toast, banner, save, PK, burst } from './main.js';
import { S as SFX } from './audio.js';
import { CARS, makeCar } from './models.js';
import { place } from './play.js';
import { choices, rest } from './items.js';
import { RX, POP } from './rooms.js';
import { sofa } from './biz.js';
import { myCars, garage, moveCar, addCar, secretCar } from './dealer.js';
import { homeAt } from './visit.js';
import { PROPS, owned, buyHome } from './homes.js';
import { arcade } from './grand.js';
import { pole } from './secret.js';
import { kit, toW, toL, YS, sky3, skySign } from './ratz.js';
const { sin, cos, PI, min, max, abs, hypot, round } = Math, GO = '#e8b23a', WH = '#fffaf0', DK = '#23242e', NV = '#1b2450', RED = '#a8233f';
export const GD = 29; // half as deep as the building
const BZ = i => -19 + (i % 6) * 7.4, BX = i => i < 6 ? 17.2 : -17.2, LZ = 22.4, VZ = -26, DOOR = -23.05, H = 5.4, STREET = { x: 54.4, z: -32 };
const bay = i => { const [x, z] = toW(3, BX(i), BZ(i)); return { x, z, y: YS[3], h: i < 6 ? PI / 2 : -PI / 2 }; }, vault = () => { const [x, z] = toW(3, 0, VZ); return { x, z, y: YS[3], h: PI }; };
let halves = null, lock = null, open = 0, want = 0;
/* ---------- the parts that are always there ---------- */
export function garageShell(city, y1) {
  const S = kit(3, null, 1), { b, glow } = S, a = S.a; S.soft(0, 0, 48.4, GD * 2 + .4, 0, -.4); a.box(RX, -.12, 0, 48.4, .12, GD * 2 + .4, '#efe2cc'); S.st.top(RX - 23.9, -GD, RX + 23.9, GD, .01, '#d9d3d0');
  { const t = -.13, p = RX - 24.2, q = RX + 24.2, d = GD + .2; a.quad([p, t, -d], [q, t, -d], [q, t, d], [p, t, d], [0, 0, 1, 0, 1, 1, 0, 1], '#e8b23a'); }
  { const t = H + .02, p = RX - 24, q = RX + 24; a.quad([p, t, -GD], [q, t, -GD], [q, t, GD], [p, t, GD], [0, 0, 1, 0, 1, 1, 0, 1], NV); } // a night blue ceiling
  // outside walls: three of stone, and one that is all windows, toward the mountains
  for (const s of [-1, 1]) { S.st.box(RX + s * 23.95, -.1, 0, .5, H + .25, GD * 2 + .4, '#fff0d8'); S.s(s * 23.95, 0, .5, GD * 2 + .4, H); } S.st.box(RX, -.1, -GD + .05, 48.4, H + .25, .5, '#fff0d8'); S.s(0, -GD + .05, 48.4, .5, H);
  arcade(S, { a: -24, b: 24, at: GD - .1, h: H + .1, t: .6, ops: [...Array(8)].map((_, i) => ({ c: -21 + i * 6, w: 4.8, s: 2.1, y0: .3, gl: 1 })) });
  // twelve alcoves, each with its own arch, its own number and its own light
  for (const s of [-1, 1]) arcade(S, { ax: 'z', a: -22, b: 21.8, at: s * 21, h: H, t: .55, ops: [0, 1, 2, 3, 4, 5].map(i => ({ c: BZ(i), w: 5.9, s: 1.85 })) }); for (const s of [-1, 1]) { S.st.box(RX + s * 22.4, 0, 21.95, 3, H, .5, '#f4ecdc'); S.s(s * 22.4, 21.95, 3, .5, H); }
  for (let i = 0; i < 12; i++) { const x = BX(i), z = BZ(i), s = Math.sign(x), m = skySign(String(i + 1), 1.7, 1.7, null, '#ffd97a', 'Shrikhand'); m.position.set(RX + s * 23.6, 2.9, z); m.rotation.y = -s * PI / 2; S.g.add(m); a.box(RX + s * 23.66, 0, z, .06, H, 6.2, NV); glow(s * 23.55, .25, z, .06, .09, 5.4, '#7fd8ff'); glow(s * 22.6, H - .1, z, .5, .06, 4.4, '#fff3c8');
    for (const e of [-1, 1]) b(x - s * .4, .012, z + e * 2.9, 6.6, .012, .09, GO, .003); b(x - s * 3.7, .012, z, .09, .012, 5.9, GO, .003); }
  // honeycomb lights over the middle
  { const r = 1.9, w = r * Math.sqrt(3); for (let j = -5; j < 7; j++) for (let i = -3; i < 3; i++) { const x = (i + (j & 1) / 2 + .25) * w, z = j * r * 1.5; if (z > 19 || z < -18) continue; for (const k of [0, 1, 2]) { const q = k * PI / 3, u = x + cos(q) * w / 2, v = z + sin(q) * w / 2; S.n.add(new THREE.BoxGeometry(.09, .05, r * .98), RX + u, H - .06, v, '#eaf6ff', 1, 1, 1, -q); } } }
  // a floor that knows where the middle is
  b(0, .012, -1, 7, .012, 36, '#2b3050', .003); for (const s of [-1, 1]) b(s * 3.6, .013, -1, .14, .014, 36, GO, .003); for (let i = 0; i < 6; i++) { const z = -15 + i * 6; S.a.add(new THREE.CylinderGeometry(1.1, 1.1, .014, 4), RX, .024, z, i % 2 ? '#e8e2d8' : GO); }
  // the car lift
  S.a.add(new THREE.CylinderGeometry(3.6, 3.7, .05, 64), RX, .03, LZ, '#4a5062'); for (const [r, w, k, G2] of [[3.45, .12, GO, S.a], [3, .07, '#7dffb0', S.n], [1.5, .05, GO, S.a]]) G2.add(new THREE.RingGeometry(r - w, r, 64).rotateX(-PI / 2), RX, .062, LZ, k); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) S.a.add(new THREE.BoxGeometry(1.1, .012, .22), RX + s * .36, .066, LZ - .8 + i * .8, '#ffd23f', 1, 1, 1, s * .75);
  // the end wall: three arches, each with a golden rat on it. They all look the same. That is the trick
  arcade(S, { a: -21.3, b: 21.3, at: -22.4, h: H, t: .8, ops: [-12.4, 0, 12.4].map(c => ({ c, w: 6.2, s: 1.7 })) }); for (const s of [-1, 1]) { b(s * 12.4, 0, DOOR, 6.8, 5, .3, '#e9dcc4', .01); face(S.a, s * 12.4); S.s(s * 12.4, DOOR, 6.8, .3, 5); }
  // and behind the one in the middle
  for (const s of [-1, 1]) { S.st.box(RX + s * 7.4, 0, -26, .5, H, 6, '#f4ecdc'); S.s(s * 7.4, -26, .5, 6, H); for (const z of [-27.6, -24.6]) { S.a.add(new THREE.CylinderGeometry(.22, .26, H - .4, 20), RX + s * 6.7, (H - .4) / 2, z, GO); S.n.add(new THREE.SphereGeometry(.2, 14, 10), RX + s * 6.2, 3.6, z, '#fff0b0'); } } b(0, 0, -28.6, 14.4, H, .12, RED, .01); for (let i = 0; i < 24; i++) S.a.add(new THREE.CylinderGeometry(.2, .24, H - .3, 10), RX - 6.9 + i * .6, (H - .3) / 2, -28.5, i % 2 ? '#8a1a32' : '#b82a48'); b(0, H - .6, -28.2, 14.4, .5, .5, GO, .05);
  { const m = skySign('Number 13', 5, 1, null, '#ffe27a', 'Shrikhand'); m.position.set(RX, 4.15, -28.1); S.g.add(m); } S.a.add(new THREE.CylinderGeometry(2.9, 3, .07, 64), RX, .035, VZ, DK); S.n.add(new THREE.RingGeometry(2.7, 2.8, 64).rotateX(-PI / 2), RX, .078, VZ, '#ffd97a'); for (const x of [-2.4, 0, 2.4]) S.n.add(new THREE.CylinderGeometry(.3, .3, .06, 20), RX + x, H - .05, VZ, '#fff8e0');
  S.flush(city);
  halves = [-1, 1].map(s => { const q = new Geo(); q.box(RX + s * 1.7, 0, DOOR, 3.4, 5, .3, '#e9dcc4'); face(q, 0, s); const m = new THREE.Mesh(q.build(), mats.plain); m.receiveShadow = true; S.g.add(m); return m; }); const [x, z] = toW(3, 0, DOOR); lock = addBox(x, z, 6.8, .4, YS[3], YS[3] + 5);
  // down on the street, on the east side: a golden door that is exactly one car wide
  { const q = new Geo(), n = new Geo(), Z = STREET.z, x0 = 49.05; q.box(x0 + .25, .1, Z, .7, 4.7, 6.6, WH); q.box(x0 + .4, .1, Z, .6, 4.2, 5.6, GO); q.box(x0 + .5, .1, Z, .5, 3.9, 5, DK); for (let i = 0; i < 9; i++) q.box(x0 + .56, .25 + i * .41, Z, .46, .34, 4.8, i % 2 ? '#d9a63a' : '#f0c04e'); q.box(x0 + .5, 4.8, Z, 1.1, .3, 7, GO); for (const s of [-1, 1]) { q.add(new THREE.SphereGeometry(.3, 16, 12), x0 + .6, 5.35, Z + s * 3.1, GO); n.box(x0 + .78, 1.2, Z + s * 3, .1, 2.2, .14, '#7dffb0'); } n.box(x0 + 5.4, .17, Z, 5, .015, .1, '#7dffb0'); q.box(x0 + 2.9, .155, Z, 5.4, .02, 5, '#4a5062'); for (let i = 0; i < 4; i++) q.box(x0 + 1.2 + i * 1.2, .176, Z, .3, .015, 4.4, '#ffd23f'); addBox(x0 + .3, Z, .9, 6.8, 0, 5);
    const m = skySign('Residents Car Lift', 6.2, .86, NV, '#ffe27a', 'Shrikhand'); m.position.set(x0 + .82, 4.42, Z); m.rotation.y = PI / 2; city.add(m); for (const [g, M] of [[q, mats.plain], [n, mats.neon]]) { const e = new THREE.Mesh(g.build(), M); e.castShadow = M === mats.plain; e.receiveShadow = true; city.add(e); } }
}
// a rat made of gold, flat against a wall. half: only the left or the right of him
function face(g, x, half) {
  const z = DOOR + .16, on = s => !half || half === s, d = (u, y, r, c, w = .06, sy = 1) => { for (const s of [-1, 1]) if (on(s)) g.add(new THREE.CylinderGeometry(r, r, w, 28, 1, false, s > 0 ? 0 : PI, PI).rotateX(PI / 2), RX + x + (u ? s * u : 0), y, z + w / 2, c, 1, sy, 1); }, ear = (u, y, r, c, w) => { for (const s of [-1, 1]) if (on(s)) g.add(new THREE.CylinderGeometry(r, r, w, 28).rotateX(PI / 2), RX + x + s * u, y, z + w / 2, c); };
  d(0, 2.3, 1.6, NV, .05); for (const s of [-1, 1]) if (on(s)) g.add(new THREE.TorusGeometry(1.6, .09, 8, 34, PI).rotateZ(s > 0 ? -PI / 2 : PI / 2), RX + x, 2.3, z + .04, GO); ear(.68, 2.98, .46, GO, .12); ear(.68, 2.98, .28, '#ff9db8', .15); d(0, 2.2, .86, GO, .18); ear(.32, 2.42, .11, DK, .24); d(0, 1.98, .15, '#ff9db8', .3); for (const s of [-1, 1]) if (on(s)) for (const e of [-.16, 0, .16]) g.add(new THREE.BoxGeometry(.8, .035, .03), RX + x + s * .72, 1.95 + e * 1.3, z + .22, '#fff4c0', 1, 1, 1, 0, 0, s * e * 1.6);
}
/* ---------- cars going up and down ---------- */
const door = () => spots.ratz.ways[0][0], may = () => !!homeAt(door()).H, fits = c => !c.S.boat && !c.S.fly && c.S.L < 8.3;
const freeAt = q => !cars.some(c => c !== P.car && abs(c.y - q.y) < 3 && hypot(c.x - q.x, c.z - q.z) < 2.6);
const put = (c, q) => { moveCar(c, q.x, q.y, q.z, q.h); if (c === P.car) { Object.assign(P, { x: q.x, y: q.y, z: q.z, h: q.h, vx: 0, vz: 0 }); G.setCam(q.h, .22); } };
function up() {
  const c = P.car; if (!may()) { SFX.beep?.(0); toast(PK(['"Residents only," says the door. It has a very expensive voice.', 'The door looks at your car. Then at you. Then it stays shut. This one is for whoever owns the penthouse.'])); return; }
  if (!fits(c)) { toast('That is not going to fit. The door is a door, not a miracle.', 1); return; } if (G.heat) { toast('The lift does not open for anybody with a siren behind them.', 1); return; } const R = sky3(), [x, z] = toW(3, 0, LZ); put(c, { x, z, y: YS[3], h: 0 }); G.sky = R; P.hold = .3; SFX.ding(); toast(PK(['Up, up, up. Your car has never been this high.', 'The lift plays a tiny bit of violin.', 'Ding. Ninety four meters. Mind the paint.']));
}
function down() { const c = P.car; let z = STREET.z, x = STREET.x + 1; if (cars.some(o => o !== c && o.y < 4 && hypot(o.x - x, o.z - z) < 4)) x = STREET.x - 1.4; G.sky = null; put(c, { x, z, y: groundH(x, z, 2), h: PI / 2 }); P.hold = .3; SFX.ding(); toast('Street level. Look both ways. Then go very fast.'); }
export function liftActs(o) {
  if (G.sky?.k === 3) { const [x, z] = toW(3, 0, LZ); o(x, z, 4.2, 'Ride the car lift down', down, YS[3]); } else if (P.y < 5) o(STREET.x, STREET.z, 6.4, 'Ride the car lift up', up);
}
export const inGarage = c => c.y > YS[3] - 1 && c.y < YS[3] + 4 && abs(c.x - 32) < 24 && abs(c.z + 32) < GD;
// which spot is every car in? Friends who visit get to see them too
export const baysNow = () => { const L = []; for (const c of myCars()) if (inGarage(c) && !c.own.sec) for (let i = 0; i < 12; i++) { const q = bay(i); if (hypot(c.x - q.x, c.z - q.z) < 2.4) { L.push([i, c.type, String(c.own.c || '').replace('#', '')].join(',')); break; } } return L.sort().join(';'); };
function parkOne(c) { if (c.own?.sec) { put(c, vault()); return true; } for (let i = 0; i < 12; i++) { const q = bay(i); if (freeAt(q)) { put(c, q); return true; } } return false; }
/* ---------- the parts that come and go ---------- */
export function garageFill(S) {
  const { b, bs, c, o, act, R } = S, { H: own, guest, n } = homeAt(R.door), mine = own && !guest; S.shut ||= () => { if (mine || guest) return 0; toast('Owners only.'); return 1; }; pole(S, 3); for (let i = 0; i < 2; i++) sofa(S, -17.4 + i * 0, i ? 27.4 : 23.4, 4.4, i ? '#1f3f8f' : '#1f3f8f', i ? PI : 0); bs(-17.4, 0, 25.4, 2.2, .42, 1, '#b5764a', .06); b(-17.4, .42, 25.4, 2.3, .06, 1.1, WH, .02); S.item('juice', -17.8, .48, 25.4, 1.2); S.item('donut', -16.9, .48, 25.4, 1.2);
  act(-14.2, 25.4, 1.4, 'Sit and look at the cars', () => { rest(.1); toast(PK(['You look at the cars. The cars look at you. Everybody is happy.', 'You are not doing nothing. You are "in the garage".'])); });
  for (const [x, k] of [[-9.6, RED], [-7.7, '#1f3f8f']]) { bs(x, 0, 27.6, 1.7, 1.5, .8, k); for (let i = 0; i < 4; i++) { b(x, .2 + i * .33, 27.16, 1.5, .25, .05, WH, .02); b(x, .3 + i * .33, 27.12, .5, .05, .05, GO, .01); } } act(-8.6, 26, 1.4, 'Polish a wrench', () => { SFX.clank(); toast(PK(['It was already clean. Now it is cleaner.', 'All of these wrenches are gold. None of them have ever been used.'])); });
  S.npc(9.4, 26.6, { calm: 1, slv: 1, tie: 1, post: 1, h: PI }); S.talk(8.9, 25, 'Talk to the valet', mine ? ['"Twelve cars, twelve spots. That is all there is. I have said too much."', '"Some people count thirteen. I count twelve. I am paid to count twelve."', '"That gold rat by the end wall? He likes it when you rub his nose. So I hear."', '"I wash the wheels twice. Nobody has asked me to."'] : ['"This is the private garage of whoever owns the penthouse. Beautiful, no?"', '"There is a story about this garage. I am only allowed to tell the owner."']);
  bs(13, 0, 25.4, 1.1, 1.05, .7, WH, .06); b(13, 1.05, 25.4, .95, .06, .6, GO, .02); S.glow(13, 1.12, 25.36, .7, .03, .4, '#7fd8ff');
  if (mine) act(13, 24.2, 1.5, 'Bring your cars up here', () => { const L = myCars().filter(q => fits(q) && q !== P.car), out = L.filter(q => !inGarage(q)); if (!L.length) { toast('You do not own a car yet. Wheel Good Deals can fix that. It is on the GPS.'); return; }
    const go = Q => { let k = 0; for (const q of Q) if (parkOne(q)) k++; SFX.ding(); burst(P.x, P.y + 1.4, P.z, 20, ['#ffd23f', '#fff'], .12, 4, 4); toast(k ? `${k > 1 ? k + ' cars' : 'One car'} parked. ${PK(['Not a scratch. Probably.', 'The valet did it. He is very fast.'])}` : 'Every spot is full.'); save(); };
    choices('The Sky Garage', out.length ? 'Which ones should come up?' : 'They are all here already.', [...(out.length > 1 ? [[`All of them (${out.length})`, () => go(out)]] : []), ...L.map(q => [q.S.n, () => go([q]), inGarage(q) ? 'Already here. Park it neatly again' : 'Out in the city'])]); });
  else if (!own) act(13, 24.2, 1.5, `Buy ${PROPS.super.n} ($${PROPS.super.c})`, () => buyHome('super')); if (mine) act(16.4, 24.2, 1.2, 'My cars', garage);
  // a friend's cars
  if (guest) for (const [i, t, k] of own.cars || []) { const g = makeCar(t, '#' + k), s = Math.sign(BX(i)); g.position.set(RX + BX(i), .02, BZ(i)); g.rotation.y = -s * PI / 2; S.g.add(g); const w = CARS[t]; S.s(BX(i), BZ(i), w.L * .9, w.W, w.hb); S.act(BX(i) - s * 3.6, BZ(i), 1.5, `Admire ${n}'s ${w.n}`, () => { SFX.ding(); toast(PK(['You do not touch it. You breathe near it. That is all.', '"Mine is nicer," you say. It is not.'])); }); }
  // the golden rat who knows
  { const x = 5.4, z = -20.9; c(x, 0, z, .52, 1.1, WH, .46); c(x, 1.1, z, .56, .1, GO); const D = (u, y, v, r, k, sy = 1) => S.a.add(new THREE.SphereGeometry(r, 20, 14), RX + x + u, y, z + v, k, 1, sy, 1); D(0, 1.5, 0, .36, GO, 1); D(0, 2.0, .04, .34, GO); S.a.add(new THREE.ConeGeometry(.17, .42, 18).rotateX(PI / 2), RX + x, 1.94, z + .42, GO); D(0, 1.94, .64, .085, '#fff2b0'); for (const s of [-1, 1]) { S.a.add(new THREE.CylinderGeometry(.21, .21, .06, 20).rotateX(PI / 2), RX + x + s * .3, 2.3, z, GO); S.a.add(new THREE.CylinderGeometry(.13, .13, .07, 20).rotateX(PI / 2), RX + x + s * .3, 2.3, z + .01, '#ff9db8'); D(s * .13, 2.1, .32, .045, DK); } S.s(x, z, 1, 1, 2.4);
    act(x, z + 1.5, 1.3, "Rub the golden rat's nose", () => { if (!mine) { SFX.pop(); toast(guest ? `The nose is cold. He only opens up for ${n}.` : 'The nose is cold. Nothing happens. He seems to be waiting for whoever owns this place.'); return; } want = want && secretCar() ? 0 : 1; SFX.ding(); G.shake = .25; SFX.creak?.(1); if (!want) { toast('The wall slides shut. There was never anything there.'); return; }
      if (secretCar()) { toast(PK(['Hello again, gorgeous.', 'The wall slides open. It never gets old.'])); return; } const q = vault(); addCar({ t: 'ratzo', c: CARS.ratzo.cols[0], u: {}, f: 1, sec: 1 }, q.x, q.y, q.z, q.h); save(); setTimeout(() => { SFX.win(); banner('Number 13', `The ${CARS.ratzo.n}. There is only one, and it belongs to whoever owns the penthouse. That is you.`, 5600); }, 1500); }); }
  R.tick.push(dt => { const v = vault(), s = secretCar(); if (P.car?.own?.sec && !want && hypot(P.x - v.x, P.z - v.z) < 13) { want = 1; SFX.ding(); } open += (want - open) * min(1, dt * 2.2); if (abs(want - open) < .004) open = want; halves[0].position.x = -open * 3.3; halves[1].position.x = open * 3.3; lock.off = open > .6; if (s && s !== P.car && !s.sunk && hypot(s.x - v.x, s.z - v.z) < .6 && abs(s.y - v.y) < 1 && open > .02) { s.h += dt * .22; place(s, 0); } if (s && s === P.car && hypot(s.x - v.x, s.z - v.z) < 1.3 && abs(s.v || 0) < 1.5) { let q = (PI - s.h) % (PI * 2); if (q > PI) q -= PI * 2; if (q < -PI) q += PI * 2; if (abs(q) > .02) { s.h += q * min(1, dt * 5); G.setCam(s.h, .22); } } });
}
