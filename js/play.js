// Gameplay: walking, driving, traffic, people, Critter Control, pickups and the mission runner.
import { wongTick, wongActs } from './wong.js';
import { stepManta, mantaKey, mantaTick } from './manta.js';
import { mgrTick, noticed } from './manager.js';
import { flyR, liftOff, gadget, ratzoTick } from './ratzo.js';
import { skyActs, skyTick, skyPool } from './ratz.js';
import { c4Tick, c4Key } from './c4.js';
import { standActs } from './comics.js';
import { startCustom, honk } from './custom.js';
import { partsTick } from './carparts.js';
import { serving } from './attend.js';
import { homeLabel } from './homes.js';
import { mayorTick, mayorActs, isLaw, lawJump } from './mayor.js';
import { bellActs } from './hall.js';
import { agencyTick } from './agency.js';
import { robTick, robActs } from './rob.js';
import { metroTick, metroActs } from './metro.js';
import { openPhone, phoneTick } from './phone.js';
import { guberKey } from './guber.js';
import { chapterDone } from './life.js';
import { jonTick, jonActs, jonStart } from './spar.js';
import { gooseActs } from './tales.js';
import * as THREE from 'three';
import { P as PITCH, N, X, WATER, edgeOK, grid, baseH, groundH, pushOut, losClear, spots } from './city.js';
import { CARS, makeCar, animGator, FITS, SEAT } from './models.js';
import { S as SFX, engine, siren } from './audio.js';
import { MISSIONS, STORIES } from './missions.js';
import { petTick, petActs, has, maybeDog, throwBall } from './pets.js';
import { sewerActs, sewerTick, sewerTop, looActs } from './sewer.js';
import { woodsActs, woodsTick } from './woods.js';
import { caveActs, caveTick, caveTop } from './marble.js';
import { denActs, denTick, denTop } from './den.js';
import { holTick, holActs, festive } from './holiday.js';
import { susTick, susActs } from './sus.js';
import { enter as enterRoom, roomActs, roomTick, dropRoom as leaveRoom } from './rooms.js';
import { searchT, SEE, target, onFoot, heliSees, huntTick, away, awaySpot } from './hunt.js';
import { west, countryCar, countryDrive, countryPed, nextNode, chaseTo, copSpot, tilt, crime, arrest, worldActs, worldTick } from './world.js';
import { jobActs, endJob } from './jobs.js';
import { openSafe } from './safe.js';
import { grocActs } from './grocer.js';
import { shiftAct, shiftTick } from './work.js';
import { folkActs } from './folk.js';
import { SLOTS } from './clothes.js';
import { roofActs } from './outside.js';
import { parkActs, rented } from './carpark.js';
import { houseActs } from './airhouse.js';
import { lostInAir } from './aloft.js';
import { softRub } from './chaos.js';
import { over, upside, lying, posed, flipStep, flipBack, flipActs } from './flip.js';
import { big, perch, rolls } from './bigfoot.js';
import { loopDrive } from './island.js';
import { openGps, gpsTick } from './gps.js';
import { garage, dealerTick } from './dealer.js';
import { poseAt } from './doing.js';
import { raidInit, raidAgent, raidTick, raidOut, raidActs, raid, lampOff, lampDraw } from './raid.js';
import { kartActs, kartTick } from './kart.js';
import { fairActs, fairTick, wheelStep, wheelOff } from './fair.js';
import { snap } from './photo.js';
import { perform, doStep, poseNow, finish as stopDoing } from './doing.js';
import { slideStep, hopOffRide, farActs, farTick } from './far.js';
import { keepIn, wild, onMoon, zoneAt } from './lands.js';
import { liftTop, skiActs, skiStep, skiTick, skiPose, chairStep, hopOff, takeOff, offSnow } from './ski.js';
import { skateStep, skateDraw, skateAnim, skateOff, skateKey, skateActs, stepOff } from './skate.js';
import { boomTick } from './boom.js';
import { toyTick } from './toys.js';
import { openCo, coKey } from './co.js';
import { handKey, holding } from './hand.js';
import { groundActs, groundTick } from './bag.js';
import { decoKey, decorating } from './decor.js';
import { careerAct, careerTick } from './career.js';
import { courtActs, courtTick, sportAct, sportOff, sportPose, sportStep, end as sportEnd } from './courts.js';
import { craneActs, craneAct, craneOff, craneStep, craneTick } from './crane.js';
import { crew, crewActs, crewTick, crewSlap, rideStep, rideDraw, hopOut, speak } from './crew.js';
import { landH } from './terrain.js';
export { leaveRoom };
import { EAT, eatOne, openPack, treat, full, stash } from './items.js';
import { quitTick } from './quit.js';
import { rudder, sailPush, sailTick } from './sail.js';
import { FOOD, funActs, funTick, taxiAct, golfStep, endGolf, endTaxi, newMap } from './fun.js';
import { G, P, K, J, scene, cam, gator, crowd, marker, wheelG, mo, gfx, LX, cars, carts, ducks, pgrid, setProp, shelfDucks, axis, yaw, cur, toast, banner, say, openMap, openShop, save, nightV, clamp, wrap, damp, PK, rr } from './main.js';

let slidePose = () => null; export const setSlidePose = f => { slidePose = f; };
const { sin, cos, abs, min, max, hypot, exp, PI, random, floor, atan2, sqrt } = Math;
const _o = new THREE.Object3D(), _m = new THREE.Matrix4(), nv = { x: 0, z: 0, b: null }, info = {};
const near = (x, z, r) => hypot(P.x - x, P.z - z) < r;
const pickups = [], parts = [], cones = [], loose = [], jets = [], emo = [];

/* ---------- particles, emotes, cones ---------- */
export function burst(x, y, z, n, cols, s = .12, sp = 4, up = 3, g = 9) { for (let i = 0; i < n && parts.length < 490; i++) { const a = random() * 6.28, v = random() * sp; parts.push({ x, y, z, vx: cos(a) * v, vz: sin(a) * v, vy: random() * up + up * .4, s: s * rr(.5, 1.2), t: rr(.5, 1.1), g, c: new THREE.Color(PK(cols)) }); } }
export const puff = (x, y, z, c = '#dfe3e4', s = .3) => { if (parts.length < 480) parts.push({ x: x + rr(-.25, .25), y: y + rr(0, .15), z: z + rr(-.25, .25), vx: rr(-.5, .5), vz: rr(-.5, .5), vy: rr(.3, .9), s: s * rr(.6, 1.7), t: rr(.4, .7), g: -.5, c: new THREE.Color(c), grow: 1 }); };
export function updParts(dt) {
  let n = 0; for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g > 0 && p.y < .1 && p.y > -.5 && !P.in) { p.y = .1; p.vy *= -.3; } const s = p.s * (p.grow ? min(1, p.t * 3) * (1.6 - p.t) : min(1, p.t * 3)); _m.makeScale(s, s, s).setPosition(p.x, p.y, p.z); gfx.pt.setMatrixAt(n, _m); gfx.pt.setColorAt(n++, p.c); }
  gfx.pt.count = n; gfx.pt.instanceMatrix.needsUpdate = true; gfx.pt.instanceColor.needsUpdate = true;
}
export function emote(x, y, z, t, k = .85) {
  let e = emo.find(e => e.t <= 0 && e.k === t);
  if (!e) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 56, 48, 0, 7); g.fill(); g.beginPath(); g.moveTo(48, 96); g.lineTo(64, 124); g.lineTo(80, 96); g.fill(); g.fillStyle = '#ff3b1f'; g.font = '700 84px Lexend, sans-serif'; g.textAlign = 'center'; g.fillText(t, 64, 86); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; e = { k: t, s: new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false, map: tx, fog: false })) }; scene.add(e.s); emo.push(e); }
  e.t = 1.3; e.sc = k; e.s.position.set(x, y + .3, z); e.s.visible = true;
}
function cone() {
  let c = cones.find(c => !c.u);
  if (!c) { const n = 18, p = [0, 0, 0], ix = []; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 1.75; p.push(sin(a), 0, cos(a)); if (i) ix.push(0, i, i + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); scene.add(c); cones.push(c); }
  c.u = true; c.visible = true; return c;
}
export const freeCone = c => { if (c) { c.u = false; c.visible = false; } };
export const inCone = (p, r, x, z) => { const dx = x - p.x, dz = z - p.z; return hypot(dx, dz) < r && abs(wrap(atan2(dx, dz) - p.h - (p.look || 0))) < .87; };

/* ---------- breakable street stuff ---------- */
function propsNear(x, z, fn) { const a = floor(x / 24), b = floor(z / 24); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const p of pgrid[i * 1000 + j] || []) if (!p.st) fn(p); }
export function coins(x, y, z, n) { for (let i = 0; i < n; i++) pickups.push({ k: 'coin', x, y, z, vx: rr(-2.5, 2.5), vy: rr(3, 6), vz: rr(-2.5, 2.5), t: 0 }); }
function kick(p, dx, dz, pw) {
  if (p.t === 'vend' && pw < 9) { p.rz = random() < .5 ? .12 : -.12; setProp(p); setTimeout(() => { if (!p.st) { p.rz = 0; setProp(p); } }, 130); SFX.clank(); if (!(p.cd > G.t)) { p.cd = G.t + 40; coins(p.x - dx, p.y + .8, p.z - dz, 4); } return; }
  Object.assign(p, { st: 1, tm: 0, sl: 0, vx: dx * pw + rr(-1, 1), vz: dz * pw + rr(-1, 1), vy: 3 + pw * .35, wx: rr(-9, 9), wz: rr(-9, 9) }); loose.push(p); SFX.clank();
  if (p.t === 'hydrant') { jets.push({ x: p.ox, z: p.oz, t: 14 }); SFX.splash(); } if (p.t === 'meter') coins(p.ox, 1.2, p.oz, 2); if (p.t === 'crate' && random() < .5) coins(p.x, .8, p.z, 2); if (p.t === 'bin') { burst(p.x, .8, p.z, 8, ['#fff', '#8a5a34', '#7fbf5a']); const q = random(); if (q < .35) { G.peels++; toast('Banana peel! Drop it with B'); } else if (q < .47) newMap(); } if (p.t === 'mail' || p.t === 'news') burst(p.x, 1, p.z, 16, ['#fff', '#f4efe0'], .22, 5);
}
function updLoose(dt) {
  for (let i = loose.length - 1; i >= 0; i--) {
    const p = loose[i]; p.tm += dt; if (p.tm > 25 && hypot(p.ox - P.x, p.oz - P.z) > 40) { Object.assign(p, { st: 0, sl: 0, x: p.ox, y: p.oy, z: p.oz, rx: 0, rz: 0 }); setProp(p); loose.splice(i, 1); continue; } if (p.sl) continue;
    p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.rz += p.wz * dt; if (pushOut(p, p.D.r * .7, p.y + .1, p.y + .6, nv)) { const v = p.vx * nv.x + p.vz * nv.z; if (v < 0) { p.vx -= nv.x * v * 1.5; p.vz -= nv.z * v * 1.5; } }
    const g = groundH(p.x, p.z, p.y) + p.D.r * .6; if (p.y < g && p.vy < 0) { p.y = g; p.vy *= -.38; p.vx *= .68; p.vz *= .68; p.wx *= .6; p.wz *= .6; if (abs(p.vy) < 1 && hypot(p.vx, p.vz) < .5) { p.sl = 1; p.rx = Math.round(p.rx / 1.571) * 1.571; p.rz = Math.round(p.rz / 1.571) * 1.571; p.y = g - (cos(p.rx) * cos(p.rz) > .5 ? p.D.r * .6 : 0); } } setProp(p);
  }
}

/* ---------- vehicles ---------- */
const TYPES = ['compact', 'sedan', 'taxi', 'sedan', 'compact', 'pickup', 'sport', 'taxi', 'icecream', 'bus', 'pickup', 'chopper', 'racer', 'bus', 'compact', 'bug', 'muscle', 'jeep', 'bug', 'rosso', 'hotrod'];
// somebody has to be driving that motorcycle
function rider(c) { const S = c.S, race = S.pose === 'race', p = crowd.list.length < 78 && crowd.add({ role: 'npc', st: 'ride', x: c.x, z: c.z, y: c.y, kid: 0, s: 1, wd: 1, hs: 3, hair: race ? c.g.userData.col : '#23262e', shirt: race ? c.g.userData.col : '#2b2d35', pant: race ? '#23262e' : '#3a5080', shoe: '#22262b' }); if (p) { p.rd = race ? 2 : 1; c.rd = p; } }
function ride(c) { const p = c.rd, [, y, z] = SEAT(c.S), f = sin(c.h), k = cos(c.h); if (c.mode !== 'traffic' && !c.gub) { Object.assign(p, { rd: 0, role: undefined, st: 'flee', tm: 5, fa: c.h + PI / 2, y: baseH(c.x, c.z), x: c.x + k * 1.1, z: c.z - f * 1.1 }); c.rd = null; return; } Object.assign(p, { x: c.x + f * z, z: c.z + k * z, y: c.y + y - .02, h: c.h, v: 0 }); }
export function mkCar(type, x, z, h, mode) { const g = makeCar(type), S = CARS[type], c = { g, S, type, x, y: max(baseH(x, z), S.fly ? groundH(x, z, 60) : -99), z, h, vx: 0, vz: 0, vy: 0, w: 0, st: 0, mode, on: true, roll: 0, pitch: 0, rp: 0, spin: 0, v: 0, slip: 0, airT: 0, slot: null, r: S.W / 2 + .05, tm: 0 }; scene.add(g); cars.push(c); place(c, 0); return c; }
export function delCar(c) { if (c.rd) { crowd.remove(c.rd); c.rd = null; } scene.remove(c.g); const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); if (c.slot) c.slot.car = null; }
export const placeCar = (c, dt) => place(c, dt);
export function place(c, dt) {
  const g = c.g, u = g.userData; g.position.set(c.x, c.y, c.z); g.rotation.set(c.rp, c.h, c.tz || 0, 'YXZ'); posed(c, g); if (u.rotor) { u.rotor.rotation.y = c.rot || 0; u.tail.rotation.x = (c.rot || 0) * 1.7; } u.body.rotation.set(c.pitch - (c.wh || 0), 0, c.roll); if (c.S.wh) { const a = -(c.wh || 0), z = c.S.zr; u.body.position.set(0, sin(a) * z, z - cos(a) * z); } c.spin += c.v * dt / c.S.wr; u.wheels.forEach(([h, w, fr]) => { if (fr) h.rotation.y = c.st * .5; w.rotation.x = c.spin; }); if (u.spin?.length && dt) partsTick(c, dt, G.t);
  if (u.siren) { const on = c.mode === 'cop' || c.mode === 'copstop', o = G.t * 5 % 2 < 1; if (c.S.police) { u.siren[0].material.color.set(on && o ? '#ff4a5a' : '#a8283a'); u.siren[1].material.color.set(on && !o ? '#5fb0ff' : '#2a4fa8'); } else { u.siren[0].material.color.set(!on ? '#c9661f' : o ? '#ffcf5a' : '#8a3a0a'); u.siren[1].material.color.set(!on || o ? '#b8c4c9' : '#ffffff'); } }
}
function crashFx(c, v, x, z) { if (v < 3) return; const near1 = hypot(x - P.x, z - P.z); if (near1 < 60) SFX.crash(v / 22 * (c === P.car ? 1 : .4)); burst(x, c.y + .6, z, min(14, v | 0), ['#fff', '#ffd23f', '#9aa4aa'], .07, 6); if (c === P.car) G.shake = min(.5, v * .025); }
export function stepBoat(c, dt, th, st) {
  let f = sin(c.h), k = cos(c.h), vf = c.vx * f + c.vz * k; c.st += (st - c.st) * min(1, dt * 6); const sl = c.S.sail && c === P.car; c.w += (c.st * (sl ? rudder(vf) : clamp(vf / 9, -1, 1)) * 1.5 * (c.S.turn || 1) - c.w) * min(1, dt * 3); c.h += c.w * dt; f = sin(c.h); k = cos(c.h); vf = c.vx * f + c.vz * k; let vl = c.vx * k - c.vz * f; if (sl) { vf = sailPush(c, dt, th, vf); vl += c.push * c.S.grip * dt; } else { vf += (th > 0 ? c.S.acc * th * max(0, 1 - vf / c.S.top) : th < 0 ? -9 * max(0, 1 + vf / 7) : -vf * .5) * dt; if (c.heel) c.heel = damp(c.heel, 0, 2, dt); } vl *= exp(-c.S.grip * dt); c.vx = f * vf + k * vl; c.vz = k * vf - f * vl; c.v = vf; c.slip = 0; c.on = true;
  const x0 = c.x, z0 = c.z; c.x += c.vx * dt; c.z += c.vz * dt; for (const o of [c.S.L * .42, c.S.L * .2, 0, -c.S.L * .2, -c.S.L * .42]) for (const e of c.S.W > 3 ? [-c.S.W * .4, c.S.W * .4] : [0]) if (groundH(c.x + f * o + k * e, c.z + k * o - f * e, 1) > WATER - .35) { c.x = x0; c.z = z0; const v = hypot(c.vx, c.vz); if (v > 4) { SFX.crash(.4); G.shake = .2; } c.vx *= -.35; c.vz *= -.35; break; } keepIn(c);
  const s = hypot(c.vx, c.vz); c.y = WATER + .02 + sin(G.t * 1.8 + c.x) * .06; c.rp = damp(c.rp, -clamp(vf * .009, -.1, .22) + sin(G.t * 2.1) * .02, 4, dt); c.roll = damp(c.roll, c.w * .14 + (c.heel || 0), 4, dt); if (s > 5 && c === P.car) for (const q of [-1, 1]) puff(c.x - f * c.S.L * .46 + k * q * c.S.W * .4, WATER + .1, c.z - k * c.S.L * .46 - f * q * c.S.W * .4, '#f4fdff', c.S.L > 12 ? .55 : .2);
}
function stepHeli(c, dt, th, st, up) {
  const S = c.S, mine = c === P.car, w = mine || c.flying; c.rs = damp(c.rs || 0, w ? 26 : 0, w ? 1.6 : .8, dt); c.rot = (c.rot || 0) + c.rs * dt; const g = max(groundH(c.x, c.z, c.y, .6), WATER + .25), ready = c.rs > 13; let f = sin(c.h), k = cos(c.h);
  c.vy = damp(c.vy, !w ? -5 : !ready ? (c.on ? 0 : -3) : up * (up > 0 ? 10 : 8.5), 2.4, dt); if (c.y > 135 && c.vy > 0) c.vy = 0; if (c.on && c.vy > .4) { c.on = false; if (mine && !G.flown) { G.flown = 1; toast('You are flying! Space up, C down, W A S D to steer.'); } }
  if (c.on) { c.vx *= exp(-6 * dt); c.vz *= exp(-6 * dt); c.w = 0; } else { c.w = damp(c.w, st * 1.7, 4, dt); c.h += c.w * dt; f = sin(c.h); k = cos(c.h); let vf = c.vx * f + c.vz * k, vl = c.vx * k - c.vz * f; vf = damp(vf, th * (th > 0 ? S.top : 12), .9, dt); vl *= exp(-1.6 * dt); c.vx = f * vf + k * vl; c.vz = k * vf - f * vl; c.v = vf; }
  c.x = clamp(c.x + c.vx * dt, -915, 420); c.z = clamp(c.z + c.vz * dt, -440, 450); c.y += c.vy * dt; const q = { x: c.x, z: c.z }; if (pushOut(q, 2, c.y + .7, c.y + 2.6, nv)) { c.x = q.x; c.z = q.z; const v = c.vx * nv.x + c.vz * nv.z; if (v < 0) { c.vx -= nv.x * v * 1.5; c.vz -= nv.z * v * 1.5; if (v < -4) { SFX.crash(.4); G.shake = .25; } } }
  const g2 = max(groundH(c.x, c.z, c.y, .6), WATER + .25); if (c.y <= g2) { if (!c.on && c.vy < -6 && mine) { G.shake = .2; SFX.land(); } c.y = g2; c.vy = max(0, c.vy); if (!(w && up > 0 && ready)) c.on = true; } else if (c.y > g2 + .3) c.on = false; if (c.on) c.v = 0;
  if (c.on && west(c.x)) tilt(c, dt); else { c.rp = damp(c.rp, c.v * .011, 3, dt); c.tz = damp(c.tz || 0, -c.w * .16, 3, dt); } if (w && c.y - g < 7 && random() < dt * 40) { const a = random() * 6.28; puff(c.x + cos(a) * 3.4, g + .2, c.z + sin(a) * 3.4, g < 0 ? '#e8fbff' : '#e9e2cc', .25); } c.roll = c.pitch = 0; c.slip = 0;
}
function stepCar(c, dt, th, st, hb) {
  if (c.S.wong && stepManta(c, dt, th, st)) return;
  if (c.S.wh) c.wh = damp(c.wh || 0, c === P.car && c.on && th > .5 && !hb && c.v > .8 && c.v < c.S.top * .5 ? c.S.wh * (1 - c.v / c.S.top) * (c.boost > 1 ? 1.3 : 1) : 0, 4, dt); // pop a wheelie off the line
  if (c.S.flat) { if (flyR(c, dt, th, st)) return; liftOff(c); }
  if (c.S.fly) return stepHeli(c, dt, th, st, c === P.car ? (K.Space ? 1 : 0) - (K.KeyC || K.ControlLeft || K.ShiftLeft ? 1 : 0) : 0);
  if (c.S.boat) return stepBoat(c, dt, th, st); if (over(c)) return flipStep(c, dt, th, st);
  const S = c.S; let f = sin(c.h), k = cos(c.h), vf = c.vx * f + c.vz * k; const sv = abs(vf); c.st += (st - c.st) * min(1, dt * (abs(st) > abs(c.st) ? 6 : 10));
  if (c.on) {
    const ang = c.st * (.6 - min(.46, sv / S.top * .5)), tw = vf / (S.L * .58) * Math.tan(ang) * (hb && sv > 5 ? 1.75 : 1); c.w += (tw - c.w) * min(1, dt * (hb ? 6 : 11)); c.h += c.w * dt; f = sin(c.h); k = cos(c.h); vf = c.vx * f + c.vz * k; let vl = c.vx * k - c.vz * f; const v0 = vf;
    if (th > 0) vf += vf < -.5 ? 26 * dt : S.acc * (c.zip || 1) * th * (S.flat && vf < S.top * (c.boost || 1) ? max(.4, 1 - vf / S.top) : max(0, 1 - vf / (S.top * (c.boost || 1)))) * dt * 1.25; else if (th < 0) vf += (vf > .5 ? -28 : -9 * max(0, 1 + vf / 10)) * dt; else vf *= exp(-.5 * dt);
    if (hb) vf *= exp(-.75 * dt); const sl = abs(vl); vl *= exp(-(hb ? 1.3 : sl > 5 ? S.grip * .38 : S.grip) * (c.hold || 1) * dt); c.slip = sl; c.vx = f * vf + k * vl; c.vz = k * vf - f * vl;
    c.pitch = damp(c.pitch, clamp(-(vf - v0) / max(dt, .001) * .0035, -.05, .06), 8, dt); c.roll = damp(c.roll, S.bike ? clamp(-c.w * vf * .022, -.55, .55) : clamp(c.w * vf * .0045 + vl * .008, -.13, .13), 7, dt);
  } else { c.h += c.w * dt; c.slip = 0; }
  c.v = vf; const sp = hypot(c.vx, c.vz); c.x += c.vx * dt; c.z += c.vz * dt;
  const off = max(.05, S.L / 2 - S.W / 2); for (const o of [off, 0, -off]) { // walls: three circles along the body
    const p = { x: c.x + f * o, z: c.z + k * o }, x0 = p.x, z0 = p.z; if (!pushOut(p, c.r, c.y + .62, c.y + 1.3, nv)) continue; c.x += p.x - x0; c.z += p.z - z0; const vn = c.vx * nv.x + c.vz * nv.z; if (vn >= 0) continue;
    c.vx = (c.vx - nv.x * vn * 1.28) * .985; c.vz = (c.vz - nv.z * vn * 1.28) * .985; if (o) c.h += clamp(o * (nv.x * k - nv.z * f) * -vn * .0035, -.05, .05); if (vn < -3.5) crashFx(c, -vn, p.x - nv.x * c.r, p.z - nv.z * c.r);
  }
  info.ramp = null; info.b = null; let g = groundH(c.x, c.z, c.y, .58, info); const pr = big(c) ? perch(c, g) : null; c.top = !!pr || !!c.top && (abs(c.rp) > .01 || !c.on); if (pr) g += pr.y;
  if (c.on && (pr || c.pt)) { // up on top of somebody's car
    const y0 = c.y; if (g < c.y - .45) { c.on = false; c.airT = 0; c.vy = min(5, max(0, c.pt || 0)); c.pt = 0; } else { c.y = damp(c.y, g, g > c.y ? 14 + sv * 1.1 : 15, dt); c.vy = 0; c.pt = pr ? damp(c.pt || 0, (c.y - y0) / max(dt, .001), 12, dt) || 1e-6 : 0; c.rp = damp(c.rp, pr ? pr.rp : 0, 11 + sv * .5, dt); c.tz = damp(c.tz || 0, pr ? pr.tz : 0, 11 + sv * .5, dt); const q = exp(-.3 * dt); c.vx *= q; c.vz *= q; }
  } else if (c.on) {
    if (info.ramp) { const r = info.ramp; c.vy = (c.vx * r.sx + c.vz * r.sz) * r.h / r.l * 1.15; c.y = g; c.rp = damp(c.rp, -Math.atan(r.h / r.l) * cos(c.h - r.ry), 14, dt); }
    else if (g < c.y - (west(c.x) ? .55 : .3)) { c.on = false; c.airT = 0; } else { c.y = damp(c.y, g, 20, dt); c.vy = 0; if (wild(c.x, c.z)) { const s = tilt(c, dt); if (abs(vf) > 1) { const a = -s * 7 * dt - (s * Math.sign(vf) > .75 ? vf * min(1, 5 * dt) : 0); c.vx += f * a; c.vz += k * a; } } else { c.rp = damp(c.rp, 0, 10, dt); c.tz = damp(c.tz || 0, 0, 10, dt); } }
  }
  if (!c.on) {
    c.airT += dt; c.vy -= (onMoon(c.z) ? 4 : 19) * dt; c.y += c.vy * dt; c.rp = damp(c.rp, clamp(-c.vy * .035, -.3, .35), 3, dt);
    if (c.y <= g) { c.y = g; c.on = true; if (c.vy < -5) { if (c === P.car) SFX.crash(.3); for (let i = 0; i < 8; i++) puff(c.x + rr(-1, 1), g + .2, c.z + rr(-1, 1)); if (c === P.car) G.shake = .2; } c.vy = 0; if (c === P.car && c.airT > .75) { const n = Math.round(c.airT * 12); G.coins += n; toast(`Big air ${c.airT.toFixed(1)}s  +$${n}`); SFX.coin(); } }
  }
  if (g < WATER - .6 && c.y < WATER && !c.sunk && !c.S.wong) { c.sunk = true; SFX.splash(); burst(c.x, WATER, c.z, 40, ['#fff', '#9fe3f0'], .25, 6, 8); }
  if (sp > 1.5) propsNear(c.x, c.z, p => { if (abs(p.y - c.y) > 1.2) return; const dx = p.x - c.x, dz = p.z - c.z, a = dx * f + dz * k, b = dx * k - dz * f; if (abs(a) < S.L / 2 + p.D.r && abs(b) < S.W / 2 + p.D.r) { kick(p, c.vx / sp, c.vz / sp, sp * .75); const q = 1 - .05 * p.D.m; c.vx *= q; c.vz *= q; } });
}
const unslot = c => { if (c.slot) { c.slot.car = null; c.slot.off = G.t + 90; c.slot = null; } };
function carPairs() {
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const a = cars[i], b = cars[j]; if (a.gub || b.gub || a.mode === b.mode && (a.mode === 'parked' || a.mode === 'traffic') || a.mode === 'parked' && b.mode === 'traffic' || a.mode === 'traffic' && b.mode === 'parked') continue; const dx = b.x - a.x, dz = b.z - a.z, R2 = (a.S.L + b.S.L) / 2; if (dx * dx + dz * dz > R2 * R2 || abs(a.y - b.y) > (a.S.lift || b.S.lift ? 2.9 : 1.5)) continue;
    const oa = a.S.L / 2 - a.S.W / 2, ob = b.S.L / 2 - b.S.W / 2; let best = 0, nx, nz, pa, pb; for (const p of [oa, 0, -oa]) for (const q of [ob, 0, -ob]) { const x = b.x + sin(b.h) * q - a.x - sin(a.h) * p, z = b.z + cos(b.h) * q - a.z - cos(a.h) * p, d = hypot(x, z), o = a.r + b.r - d; if (o > best) { best = o; nx = x / (d || 1); nz = z / (d || 1); pa = p; pb = q; } } if (!best || rolls(a, b, nx, nz)) continue;
    const ma = a.type === 'bus' ? 3 : 1, mb = b.type === 'bus' ? 3 : 1, t = ma + mb, vn = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; a.x -= nx * best * mb / t; a.z -= nz * best * mb / t; b.x += nx * best * ma / t; b.z += nz * best * ma / t; if (vn >= 0) continue;
    const J = -vn * 1.35 / t; a.vx -= nx * J * mb; a.vz -= nz * J * mb; b.vx += nx * J * ma; b.vz += nz * J * ma; b.w += clamp((nx * cos(b.h) - nz * sin(b.h)) * pb * J * .22, -3, 3); a.w -= clamp((nx * cos(a.h) - nz * sin(a.h)) * pa * J * .14, -2, 2);
    if (vn < -3 && (a === P.car || b === P.car)) { a.hit && a.hit(-vn); b.hit && b.hit(-vn); } if (vn < -3) { crashFx(P.car === b ? b : a, -vn, a.x + nx * a.r, a.z + nz * a.r); for (const c of [a, b]) if (c.mode === 'traffic') { SFX.horn(); emote(c.x, 2.6, c.z, '!'); } } for (const c of [a, b]) if (c.mode === 'traffic' || c.mode === 'parked') { c.mode = 'loose'; unslot(c); }
  }
}
/* traffic follows the lanes and obeys the lights */
const phase = (i, j) => { const t = (G.t + (i * 3 + j * 5) % 7 * 2) % 18; return t < 7.5 ? 0 : t < 9 ? 1 : t < 16.5 ? 2 : 3; }, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const lane = (i, j, [dx, dz], q) => [X(i) + dx * q - dz * 2.9, X(j) + dz * q + dx * 2.9];
function route(c) {
  const [dx, dz] = c.d, bi = c.i + dx, bj = c.j + dz; let o = DIRS.filter(([a, b]) => !(a === -dx && b === -dz) && edgeOK(bi, bj, a, b)); if (!o.length) o = [[-dx, -dz]]; const s = o.find(q => q[0] === dx && q[1] === dz), n = s && random() < .55 ? s : PK(o), A = lane(bi, bj, c.d, -9), B = lane(bi, bj, n, 9), C = n === s ? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] : dx ? [B[0], A[1]] : [A[0], B[1]];
  c.q = [A]; c.stop = A; for (let t = .2; t < 1.01; t += .2) c.q.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * C[0] + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * C[1] + t * t * B[1]]); c.n = n; c.bi = bi; c.bj = bj; c.pass = false;
}
const ahead = (x, z) => { const dx = x - cam.position.x, dz = z - cam.position.z; return dx * sin(yaw()) + dz * cos(yaw()) > hypot(dx, dz) * .5; };
export function spawnTraffic(any) {
  if (P.x < -230) { if (cars.filter(c => c.gn).length < 9) countryCar(TYPES.filter(t => t !== 'bus' && !CARS[t].bike), any, ahead); if (west(P.x)) return; }
  for (let t = 0; t < 12; t++) { const i = floor(random() * 9), j = floor(random() * 9), d = PK(DIRS); if (!edgeOK(i, j, ...d)) continue; const [x, z] = lane(i, j, d, rr(12, 48)), D = hypot(x - P.x, z - P.z); if (D > 190 || (!any && (D < 60 || (D < 130 && ahead(x, z)))) || cars.some(c => hypot(c.x - x, c.z - z) < 11)) continue; const c = mkCar(PK(TYPES), x, z, atan2(...d), 'traffic'); Object.assign(c, { i, j, d, sp: rr(8.5, 12.5) }); if (c.S.bike) rider(c); c.v = c.sp; route(c); return c; }
}
function traffic(c, dt) {
  if (c.bt > G.t) { c.v = c.vx = c.vz = 0; return; } // there is a monster truck on the roof
  if (c.gn) return countryDrive(c, dt); if (c.loop !== undefined) return loopDrive(c, dt);
  const [dx, dz] = c.d, f = sin(c.h), k = cos(c.h), hl = c.S.L / 2; let want = c.pass ? min(c.sp, 7.5) : c.sp, blk = false;
  if (!c.pass && c.bi > 0 && c.bj > 0 && c.bi < N && c.bj < N) { const ph = phase(c.bi, c.bj), red = dz ? ph !== 0 : ph !== 2, ds = (c.stop[0] - c.x) * dx + (c.stop[1] - c.z) * dz - hl; if (red && ds > -2.5) want = min(want, sqrt(max(0, ds - .8) * 9)); }
  const see = (x, z, r) => { const a = (x - c.x) * f + (z - c.z) * k, b = abs((x - c.x) * k - (z - c.z) * f); if (a > hl * .8 && a < 16 + hl && b < r) { want = min(want, max(0, (a - hl - 2.6) * 1.5)); return a < hl + 6; } };
  for (const o of cars) if (o !== c && o.mode !== 'parked' && abs(o.x - c.x) < 20 && abs(o.z - c.z) < 20 && see(o.x - sin(o.h) * o.S.L * .3, o.z - cos(o.h) * o.S.L * .3, 1.7) && o === P.car) blk = true;
  if (!P.car && !P.in && P.y < 1.6 && see(P.x, P.z, 1.6)) blk = true; for (const p of G.parade || []) see(p.x, p.z, 1.6); for (const p of crowd.list) if (abs(p.x - c.x) < 14 && abs(p.z - c.z) < 14 && p.st !== 'flee') see(p.x, p.z, 1.3);
  c.v += clamp(want - c.v, -17 * dt, 6 * dt); if (c.v < .05) c.v = 0; c.jam = c.v < .3 ? (c.jam || 0) + dt : 0; if (c.jam > 25 && hypot(c.x - P.x, c.z - P.z) > 45) { c.sunk = true; return; } if (blk && c.v < .3) { c.hn = (c.hn || 0) + dt; if (c.hn > 2.2) { c.hn = -rr(1, 4); if (hypot(c.x - P.x, c.z - P.z) < 40) SFX.horn(c.type === 'bus' ? 1 : 0); } }
  let m = c.v * dt; while (m > 0 && c.q.length) { const [x, z] = c.q[0], a = x - c.x, b = z - c.z, d = hypot(a, b); if (d <= m) { c.x = x; c.z = z; m -= d; if (c.q.shift() === c.stop) c.pass = true; } else { c.x += a / d * m; c.z += b / d * m; c.th = atan2(a, b); m = 0; } } if (!c.q.length) { c.i = c.bi; c.j = c.bj; c.d = c.n; route(c); }
  if (c.v > .1 && c.th !== undefined) { const dh = wrap(c.th - c.h); c.h += clamp(dh, -2.6 * dt, 2.6 * dt); c.st = clamp(dh * 3, -1, 1); } c.vx = sin(c.h) * c.v; c.vz = cos(c.h) * c.v; c.y = baseH(c.x, c.z); c.roll = damp(c.roll, 0, 5, dt); c.pitch = damp(c.pitch, 0, 5, dt);
}
export function aim(c, x, z, dt, vmax) { // steer a physics car at a point
  const d = hypot(x - c.x, z - c.z), dh = wrap(atan2(x - c.x, z - c.z) - c.h); let th = 1, st = clamp(dh * 2.2, -1, 1); if (c.v > min(vmax, abs(dh) > .5 ? 9 : 99, 6 + d * .9)) th = -.6; c.sk = abs(c.v) < 1.2 ? (c.sk || 0) + dt : max(0, (c.sk || 0) - dt * 2); if (c.sk > 1.2 && !c.rev) c.rev = 1; if (c.rev) { c.rev -= dt; th = -1; st = -st; if (c.rev <= 0) { c.rev = 0; c.sk = 0; } } stepCar(c, dt, th, st, abs(dh) > 1 && c.v > 12);
}
/* ---------- Critter Control vans ---------- */
const node = v => clamp(Math.round(v / PITCH) + 4, 0, N);
function cop(c, dt) {
  const T = target(c, 60), d = hypot(T.x - c.x, T.z - c.z); c.tm += dt; if (d > 260 && c.tm > 6) { c.sunk = true; return; }
  if (away()) { if (!P.car && !c.crew && (d < 15 || c.tm > 3 && d < 60 && abs(c.v) < 1.6) && onFoot() < 3 + G.heat * 2) { c.crew = [spawnAgent(c, 1), spawnAgent(c, -1)]; c.mode = 'copstop'; return; } if (d > 5) aim(c, T.x, T.z, dt, G.seen ? 34 + G.heat * 2 : 22); else stepCar(c, dt, 0, 0, 1); return; }
  if (!P.car && d < 13 && G.seen && !c.crew && onFoot() < 3 + G.heat * 2) { c.crew = [spawnAgent(c, 1), spawnAgent(c, -1)]; c.mode = 'copstop'; return; }
  if (d < 30 && (G.seen || d > 5)) { const L = P.car && G.seen ? .4 : 0; aim(c, T.x + P.vx * L, T.z + P.vz * L, dt, G.seen ? 40 + G.heat : 24); return; }
  let goal = T; const via = chaseTo(c, T, dt); if (Array.isArray(via)) { aim(c, via[0], via[1], dt, 29 + G.heat * 2.6); c.nd = null; return; } if (via) goal = via;
  if (!c.nd) c.nd = [node(c.x), node(c.z)]; else if (hypot(X(c.nd[0]) - c.x, X(c.nd[1]) - c.z) < 10) { const [i, j] = c.nd; let b = 1e9, bn = [i, j]; for (const [a, e] of DIRS) if (edgeOK(i, j, a, e)) { const q = hypot(X(i + a) - goal.x, X(j + e) - goal.z) + (c.pn && c.pn[0] === i + a && c.pn[1] === j + e ? 60 : 0) + random() * 10; if (q < b) { b = q; bn = [i + a, j + e]; } } c.pn = [i, j]; c.nd = bn; }
  aim(c, X(c.nd[0]), X(c.nd[1]), dt, 30 + G.heat * 2.6);
}
function spawnCop() { const type = G.law ? 'police' : 'van'; if (west(P.x)) { const s = copSpot(ahead); return s && mkCar(type, ...s, 'cop'); } if (away()) { const s = awaySpot(ahead); G.noVan = s ? 0 : (G.noVan || 0) + 1; return s && mkCar(type, ...s, 'cop'); } G.noVan = 0; for (let t = 0; t < 40; t++) { const i = floor(random() * 9), j = floor(random() * 9), d = PK(DIRS); if (!edgeOK(i, j, ...d)) continue; const [x, z] = lane(i, j, d, rr(14, 48)), D = hypot(x - P.x, z - P.z); if (D < 45 || D > 115 || (D < 80 && ahead(x, z)) || cars.some(c => hypot(c.x - x, c.z - z) < 8)) continue; return mkCar(type, x, z, atan2(...d), 'cop'); } }
function updCars(dt) {
  if ((G.ck = (G.ck || 0) - dt) < 0) {
    G.ck = .4; let n = 0; for (const s of spots.parks) { const D = hypot(s[0] - P.x, s[1] - P.z); if (!s.car && D < 105 && !(s.off > G.t) && (s.r ??= random()) < .5 && n < 8) { if (G.t > 2 && D < 45 && ahead(s[0], s[1]) || cars.some(c => hypot(c.x - s[0], c.z - s[1]) < 4.5)) continue; s.car = mkCar(s.ty ||= PK(['compact', 'sedan', 'sport', 'pickup', 'compact', 'moped', 'taxi', 'sport', 'chopper', 'racer', 'pickup', 'bug', 'muscle', 'jeep', 'rosso', 'hotrod']), s[0], s[1], s[2], 'parked'); s.car.slot = s; n++; } else if (s.car && D > 130) delCar(s.car); }
    if (cars.filter(c => c.mode === 'traffic' && c.loop === undefined).length < 24) spawnTraffic(); if (G.heat && cars.filter(c => c.mode === 'cop' || c.mode === 'copstop').length < min(6, G.heat + 1)) spawnCop();
    for (const c of [...cars]) { const D = hypot(c.x - P.x, c.z - P.z); if (c === P.car || c.keep && !c.sunk || c.S.boat || c.S.fly) continue; if (c.sunk || (['traffic', 'loose'].includes(c.mode) && D > 200) || (!G.heat && c.mode === 'copstop' && D > 60) || (!G.heat && c.mode === 'cop' && D > 50)) delCar(c); }
  }
  for (const c of [...cars]) { if (c === P.car) continue; const m = c.mode; if (m === 'traffic') traffic(c, dt); else if (m === 'cop' && G.heat) cop(c, dt); else if (m === 'ai') c.brain(c, dt); else if (m !== 'parked') { if (c.wh) c.wh = damp(c.wh, 0, 5, dt); const q = exp(-1.6 * dt); c.vx *= q; c.vz *= q; c.w *= exp(-2 * dt); if (hypot(c.vx, c.vz) > .05 || !c.on || abs(c.w) > .05 || (c.rs || 0) > .3 || c.fv || c.fix || c.top) stepCar(c, dt, 0, 0, 0); } place(c, dt); if (c.rd) ride(c); if (hypot(c.vx, c.vz) > 4) for (const p of crowd.list) dodge(p, c); } carPairs();
}
function dodge(p, c) { // nobody ever gets hit: they leap out of the way
  const sp = hypot(c.vx, c.vz); if (p.rd || ['dive', 'dizzy'].includes(p.st) || p.role === 'vendor' || abs(p.y - c.y) > 2) return; const f = c.vx / sp, k = c.vz / sp, a = (p.x - c.x) * f + (p.z - c.z) * k, b = (p.x - c.x) * k - (p.z - c.z) * f, hl = c.S.L / 2; if (a < -hl || a > hl + sp * .5 || abs(b) > c.S.W / 2 + .75 || (c.mode === 'traffic' && a > hl + 1)) return;
  const s = b >= 0 ? 1 : -1, q = max(6, sp * .5); Object.assign(p, { st: 'dive', tm: 0, dvx: k * s * q, dvz: -f * s * q, hv: 3.6 }); p.h = atan2(p.dvx, p.dvz); if (hypot(p.x - P.x, p.z - P.z) < 40) SFX.scream(rr(.8, 1.3)); emote(p.x, 2.4, p.z, '!');
}
/* ---------- getting in, getting out, driving ---------- */
// police cars and Critter Control vans cannot be taken, unless somebody lends you one
const noTake = c => (c.S.police || c.S.cc) && !c.lent;
function nearCar(r = 3.6) {
  let b = null, bd = r, lb = null, ld = r; for (const c of cars) { const f = sin(c.h), k = cos(c.h), dx = P.x - c.x, dz = P.z - c.z, d = hypot(max(0, abs(dx * f + dz * k) - c.S.L / 2), max(0, abs(dx * k - dz * f) - c.S.W / 2)); if (c.mode === 'ai' || abs(c.y - P.y) >= (c.S.deck ? 10 : 2.4)) continue; if (noTake(c)) { if (d < ld) { ld = d; lb = c; } } else if (d < bd) { bd = d; b = c; } } return b || lb;
}
function carKey() { if (G.skate) return stepOff(); if (G.slide) return hopOffRide(); if (G.chair) return hopOff(); if (G.wheel) return wheelOff(); if (G.crane) return craneOff(); if (G.sport) return sportOff(); if (P.ride) return hopOut(); if (G.ski) { if (hypot(P.vx, P.vz) < 5) takeOff(); return; } if (P.car) { if ((P.car.S.fly || P.car.jm) && !P.car.on && !(gator.kind === 'pigeon' || G.owned.includes('umb'))) { toast('Land first. Hold C to go down.', 1); return; } exitCar(); return; } if (P.in || P.net || G.golf) return; const b = nearCar(); if (b && c4Key(b)) enter(b); }
export function enter(c) {
  if (c.mode !== 'cop' && noTake(c)) { SFX.beep?.(0); toast(PK(c.S.police ? ['Locked. Police cars are for police only.', 'The police car honks at you. It knows you are not a police officer.', 'You try the door. The radio says, "Nice try, pal."'] : ['Locked. Critter Control vans are for Critter Control only.', 'You try the door. The van smells like nets. It stays locked.', 'A critter driving the critter van? It stays locked.']), 1); return; }
  const tipped = upside(c), wob = over(c); if (tipped && hypot(c.vx, c.vz) > 14) { toast('Let it slide to a stop first.', 1); return; }
  if (c.mode === 'cop') { toast(c.S.police ? 'There is an officer in there.' : 'Nice try. That van has a crew in it.', 1); return; } const nab = Math.random() < .5, got = () => { G.clean = (G.clean || 0) + 1; toast(PK(['Nobody called it in. Lucky tail.', 'No sirens. You got away with it.', 'Everybody looked the other way.'])); }; /* half the time, somebody calls the police */ if (c.mode === 'parked' && !rented(c) && !G.mission) { if (nab) { SFX.scream(); toast('"Hey! That is my CAR! POLICE!"', 1); addHeat(1, 1); } else got(); }
  if (c.mode === 'traffic') { if (c.rd) { crowd.remove(c.rd); c.rd = null; } const who = { x: c.x + cos(c.h) * 1.9, z: c.z - sin(c.h) * 1.9, y: c.y }; let p = crowd.add(who); if (!p) { const o = crowd.list.filter(o => !o.role && o.st === 'walk').sort((a, b) => hypot(b.x - P.x, b.z - P.z) - hypot(a.x - P.x, a.z - P.z))[0]; if (o) { crowd.remove(o); p = crowd.add(who); } } if (p) { p.st = 'flee'; p.tm = 5; p.fa = c.h + PI / 2; p.y = c.y; } SFX.scream(); toast(PK(['"Take it! It\'s a GATOR!"', '"Keep the change?!"', '"I was walking anyway!"', '"My podcast was almost over!"'])); if (nab) addHeat(1, G.mission ? 0 : 1); else got(); }
  if (tipped) flipBack(c); else if (wob) c.fl = c.fv = c.fix = 0; /* no waiting for the wobble: in you go, and it rolls onto its wheels with you in it */ unslot(c); c.mode = 'player'; if (!G.drove && !c.S.sail) { G.drove = 1; toast('W to go, S to brake, Space to drift, F to get out'); } if (c.S.fly) toast('Hold Space to take off, C to come down, W A S D to steer'); P.car = c; P.sneak = false; P.hide = null; P.swim = false; SFX.grab(); banner('', c.S.n, 1500);
}
export function exitCar(force) {
  const c = P.car; if (!c) return; if (!force && hypot(c.vx, c.vz) > 9) { toast('Slow down first', 1); return; } P.car = null; c.mode = 'loose'; if (c.S.deck) { const s = SEAT(c.S)[2] - 1.5, F = sin(c.h), Q = cos(c.h); Object.assign(P, { x: c.x + F * s, z: c.z + Q * s, y: c.y + c.S.deck(s, 0) + .02, vx: 0, vz: 0, vy: 0, h: c.h, on: true, swim: false, drift: 0 }); engine(false, 0, 0, 0); if (!G.dk) { G.dk = 1; toast('Walk around on deck. F takes the wheel again.'); } return; } let q = null; const f = sin(c.h), k = cos(c.h), w = c.S.W / 2 + .7, l = c.S.L / 2 + .7;
  if (c.S.boat) for (let r = 2; r < 8 && !q; r += 1.5) for (let a = 0; a < 6.3 && !q; a += .5) { const p = { x: c.x + cos(a) * r, z: c.z + sin(a) * r }; if (groundH(p.x, p.z, 1.2) > -.6 && !pushOut({ ...p }, .4, .8, 1.8)) q = p; } if (!q) for (const [a, b] of [[0, w], [0, -w], [-l, 0], [l, 0]]) { const p = { x: c.x + f * a + k * b, z: c.z + k * a - f * b }; if (!pushOut({ ...p }, .4, c.y + .5, c.y + 1.6)) { q = p; break; } } q ||= { x: c.x, z: c.z }; Object.assign(P, { x: q.x, z: q.z, y: max(c.y, groundH(q.x, q.z, c.y + .5)), vx: 0, vz: 0, vy: 0, h: c.h, on: true, drift: 0 }); engine(false, 0, 0, 0);
}
function drive(dt) {
  softRub(1); const c = P.car, [x, y] = axis(), pd = G.pad; const th = pd ? clamp(y + pd.rt - pd.lt, -1, 1) : y; c.boost = (P.zoom > G.t ? 1.35 : 1) * (c.turbo || 1); stepCar(c, dt, th, -x, K.Space ? 1 : 0); place(c, dt); Object.assign(P, { x: c.x, y: c.y, z: c.z, h: c.h, vx: c.vx, vz: c.vz }); const sp = hypot(c.vx, c.vz), sk = c.on ? clamp((c.slip - 2.5) / 7, 0, 1) : 0, q = sp / c.S.top; engine(!c.S.sail && !c.jm, .25 + q * 4 % 1 * .7 + min(.5, q * .4), abs(th), sk, c.S.snd || 1);
  const f = sin(c.h), k = cos(c.h); if (sk > .1) for (const s of [-1, 1]) puff(c.x - f * c.S.L * .35 + k * s * .7, c.y + .15, c.z - k * c.S.L * .35 - f * s * .7, '#eef0f0', .1 + sk * .14); if (sk > .35 && sp > 9) P.drift = (P.drift || 0) + dt; else if (P.drift) { const n = min(3, floor(P.drift / 2.5)); if (n) { G.coins += n; toast(`Nice drift +$${n}`); SFX.coin(); } P.drift = 0; } // a little pocket money: long drifts only, never more than $3
  if (sp > 4 && !c.jm) for (const p of crowd.list) dodge(p, c); if (c.sunk) { exitCar(true); toast('Cars do not swim. You do.'); }
}
/* ---------- attention ---------- */
export function addHeat(n = 1, law = 0) { if (isLaw('nap') && !G.mission && !G.co && !G.heat) { if (G.t > (G.napT || 0)) { G.napT = G.t + 4; toast('You hear snoring from the police station. Nobody comes.'); } G.sus = 0; return; } const was = G.heat, nl = law && !G.law; if (!was) G.wrig = 0; if (nl) G.law = 1; G.heat = min(5, G.heat + n); G.unseen = 0; G.last = { x: P.x, z: P.z }; G.sus = 0; if (!was || nl) { SFX.alert(); toast(G.law ? 'The police are after you!' : 'Critter Control is coming!', 1); } }
G.onAct = l => noticed(l); G.clearHeat = t => clearHeat(t); export function clearHeat(t = 'You lost them!') { if (!G.heat) return; G.heat = 0; G.law = 0; G.sus = 0; SFX.clear(); toast(t); G.lost = (G.lost || 0) + 1; for (const p of crowd.list) if (p.role === 'agent' && !p.post) p.bye = true; for (const c of cars) if (c.mode === 'copstop') c.mode = 'loose'; }
// a weasel fits through any net once, then they hold it tighter
function wriggle() {
  if (gator.kind !== 'weasel' || G.wrig || P.car) return false; G.wrig = 1; for (const p of [...crowd.list]) if (p.role === 'agent' && hypot(p.x - P.x, p.z - P.z) < 5) { p.wind = 0; p.carry = false; bonk(p); }
  P.zoom = G.t + 3; P.vy = 6; P.on = false; P.sneak = false; SFX.boing(); burst(P.x, P.y + 1, P.z, 18, ['#fff', '#ffe27a', '#a5663a']); banner('Slipped right out!', 'That only works once. Run!'); return true;
}
function busted() {
  if (P.net || wriggle()) return; P.net = 2.4; SFX.bust(); banner(G.law ? 'Under arrest!' : 'Netted!', G.law ? 'You have the right to remain natural.' : 'Critter Control drops you back down the drain.'); if (P.car) exitCar(true); if (G.mission) G.failM(null);
}
function bustedEnd() { if (G.law || G.loot) return arrest(); const l = floor(G.snacks.length / 2), m = min(40, floor(G.coins * .1)); G.snacks.length -= l; G.coins -= m; G.heat = 0; G.sus = 0; for (const p of [...crowd.list]) if (p.role === 'agent') crowd.remove(p); for (const c of cars) if (c.mode === 'copstop') { c.mode = 'cop'; c.crew = null; } toLair(); if (m || l) toast(`Lost $${m}${l ? ` and ${l} snack${l > 1 ? 's' : ''}` : ''}`, 1); }
function heatTick(dt) {
  huntTick(dt); raidOut(dt); if (raidTick(dt)) return;
  if ((G.ht = (G.ht || 0) - dt) < 0) { G.ht = .15; let seen = false; if (G.heat && !P.hide && !(P.cloak > G.t) && !P.in && !P.dead && !(P.car && P.car.S.fly && P.car.y - baseH(P.x, P.z) > 14)) { const y = P.y + 1.2; seen = heliSees(); if (!seen) for (const c of cars) if (c.mode === 'cop' && hypot(c.x - P.x, c.z - P.z) < SEE.van() && losClear(c.x, c.y + 1.9, c.z, P.x, y, P.z)) { seen = true; break; } if (!seen) for (const p of crowd.list) if (p.role === 'agent' && p.st !== 'dizzy' && hypot(p.x - P.x, p.z - P.z) < SEE.foot() && losClear(p.x, p.y + 1.6, p.z, P.x, y, P.z)) { seen = true; break; } } /* climbing into a dumpster while they watch does not count as hiding */ if (G.heat && P.hide && !P.in && P.hide.caught) { if (crowd.list.some(p => p.role === 'agent' && !p.post && p.st !== 'dizzy' && hypot(p.x - P.x, p.z - P.z) < 24)) seen = true; else P.hide.caught = 0; } G.seen = seen; }
  if (G.heat) { if (G.seen) { G.unseen = 0; G.last.x = P.x; G.last.z = P.z; } else G.unseen += dt * (P.hide || P.dead ? 1.8 : P.swim ? 1.3 : 1) * (has('calmdown') ? 1.4 : 1) * (gator.kind === 'fox' ? 1.35 : 1); if (G.unseen > searchT() && !G.lockHeat) clearHeat(); return; }
  if (P.in || G.sky || P.car || P.hide || P.cloak > G.t || P.dead) { G.sus = max(0, G.sus - dt * .3); return; } /* nobody on the street can see into the penthouse */
  // how weird are you being, and who is looking
  const F = look(), w = P.run ? 1 : P.whip > 0 ? 1.5 : !P.on ? .55 : P.sneak ? (gator.kind === 'snake' ? .16 : .42) : P.mv ? .24 : .12, rg = (8 + (w > .8 ? 5 : 0)) * (gator.kind === 'rat' ? .68 : 1); let r = 0; for (const p of crowd.list) { if (p.away || p.st === 'flee' || p.st === 'dive' || abs(p.y - P.y) > 12) continue; const d = hypot(p.x - P.x, p.z - P.z); if (d < rg && abs(wrap(atan2(P.x - p.x, P.z - p.z) - p.h)) < 1.25) { r += 1 - d / rg * .7; p.spot = G.t; } }
  r = min(2.2, r) * w * (1.05 - F.blend) * (has('calm') ? .6 : 1) * (G.dapper > G.t ? .55 : 1); G.sus = r > .02 ? min(1, G.sus + r * dt * .62) : max(0, G.sus - dt * .11);
  if (G.sus >= 1) { let n = 0; for (const p of crowd.list) if (hypot(p.x - P.x, p.z - P.z) < 14 && !p.role) { scare(p); if (n++ < 2) SFX.scream(rr(.8, 1.3)); } toast(PK(['"GATOR! REAL GATOR!"', '"That man has a TAIL!"', '"Mom, the coat has teeth!"']), 1); addHeat(1); }
}
/* ---------- people ---------- */
const CN = [[-1, -1], [1, -1], [1, 1], [-1, 1]], corner = (a, b, c) => [X(a) + 32 + CN[c][0] * 21.2, X(b) + 32 + CN[c][1] * 21.2];
function nextCorner(p) { if (p.rd) return nextNode(p); const o = [[p.a, p.b, (p.c + 1) % 4], [p.a, p.b, (p.c + 3) % 4]], [sx, sz] = CN[p.c]; if (random() < .4) { const a = p.a + sx, b = p.b + sz; if (a >= 0 && a < N) o.push([a, p.b, [1, 0, 3, 2][p.c]]); if (b >= 0 && b < N) o.push([p.a, b, [3, 2, 1, 0][p.c]]); } const f = o.filter(q => !(q[0] === p.pa && q[1] === p.pb && q[2] === p.pc)); p.pa = p.a; p.pb = p.b; p.pc = p.c; [p.a, p.b, p.c] = PK(f); const [x, z] = corner(p.a, p.b, p.c); p.tx = x + rr(-1, 1); p.tz = z + rr(-1, 1); }
export function spawnPed(any) { if (P.x < -300) return crowd.list.filter(p => p.rd).length < 18 ? countryPed(any, ahead) : null; for (let t = 0; t < 14; t++) { const a = floor(random() * N), b = floor(random() * N), c = floor(random() * 4), [x0, z0] = corner(a, b, c), p = { a, b, c, pa: -1 }; nextCorner(p); const u = random(), x = x0 + (p.tx - x0) * u, z = z0 + (p.tz - z0) * u, D = hypot(x - P.x, z - P.z); if (D > 85 || D < (any ? 7 : 30) || (!any && D < 58 && ahead(x, z)) || baseH(x, z) < .1) continue; const o = crowd.add({ x, z, ...p }); if (o) { o.h = atan2(o.tx - x, o.tz - z); o.idle = random() < .3; maybeDog(o); } return o; } }
export function scare(p, k = 1) { if (p.role) return; p.st = 'flee'; p.tm = rr(2.5, 4.5) * k; p.fa = atan2(p.x - P.x, p.z - P.z) + rr(-.5, .5); }
const walkTo = (p, x, z, v, dt) => { const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz); if (d < .25) return true; p.h += wrap(atan2(dx, dz) - p.h) * min(1, dt * 7); p.x += dx / d * v * dt; p.z += dz / d * v * dt; p.v = v; return false; };
function spawnAgent(c, s) { const p = crowd.add({ role: 'agent', x: c.x + cos(c.h) * s * 1.7, z: c.z - sin(c.h) * s * 1.7, h: c.h, y: c.y, law: G.law ? 1 : 0 }); if (p) { p.st = 'chase'; SFX.clank(); } return p; }
const col = { x: 0, z: 0 };
function updPeds(dt) {
  let n = 0; for (const p of [...crowd.list]) {
    const dx = P.x - p.x, dz = P.z - p.z, D = hypot(dx, dz), face = q => { p.h += wrap(atan2(dx, dz) - p.h) * min(1, dt * q); }; p.v = 0; p.look = 0; if (!p.role) { n++; if (D > 100) { crowd.remove(p); continue; } }
    if (p.spook > 0) agent(p, dt, D, dx, dz); else if (p.st === 'dive') { p.tm += dt; p.x += p.dvx * dt; p.z += p.dvz * dt; const q = exp(-2.2 * dt); p.dvx *= q; p.dvz *= q; p.hop = max(0, (p.hop || 0) + p.hv * dt); p.hv -= 14 * dt; pushOut(p, .3, .5, 1.5); if (p.tm > 1.3) { p.hop = 0; p.st = 'angry'; p.tm = 2; } }
    else if (p.st === 'angry') { p.tm -= dt; face(8); if (p.tm < 0) p.st = p.role === 'agent' && !p.post ? 'chase' : p.role ? 'post' : 'walk'; }
    else if (p.st === 'dizzy') { p.tm -= dt; if (random() < dt * 5) burst(p.x, p.y + 2, p.z, 1, ['#ffd23f'], .1, 1, 1, 2); if (p.tm < 0) p.st = p.post ? 'post' : p.role === 'agent' ? 'chase' : 'post'; }
    else if (p.post) guard(p, dt, D); else if (p.raid) raidAgent(p, dt, D); else if (p.role === 'agent') agent(p, dt, D, dx, dz); else if (p.role) { /* vendors are driven by their cart */ }
    else if (p.st === 'flee') { p.tm -= dt; p.h += wrap(p.fa - p.h) * min(1, dt * 9); p.v = 6.6; p.x += sin(p.h) * p.v * dt; p.z += cos(p.h) * p.v * dt; if (pushOut(p, .35, .5, 1.5, col)) p.fa = atan2(col.x + sin(p.fa) * .6, col.z + cos(p.fa) * .6) + rr(-.4, .4); if (p.tm < 0) { p.st = D < 18 && random() < .5 ? 'photo' : 'walk'; p.tm = 3; } if (!p.rd) { p.x = clamp(p.x, -270, 270); p.z = clamp(p.z, -270, 285); } else if (landH(p.x, p.z) < -.6) p.fa += PI; }
    else if (p.st === 'photo') { p.tm -= dt; face(8); if (p.tm < 0) p.st = 'walk'; }
    else if (p.idle) { p.st = 'phone'; p.tm += dt; if (p.tm > 14) { p.idle = false; p.st = 'walk'; } if (p.spot > G.t - .5) p.look = clamp(wrap(atan2(dx, dz) - p.h), -1.1, 1.1); }
    else { if (p.tx === undefined) { p.a = clamp(floor((p.x + 256) / 64), 0, 7); p.b = clamp(floor((p.z + 256) / 64), 0, 7); p.c = floor(random() * 4); nextCorner(p); } let v = p.sp; if (p.spot > G.t - .4) { p.look = clamp(wrap(atan2(dx, dz) - p.h), -1.1, 1.1); if (G.sus > .55) v *= .35; } if (D < 1.3 && !P.car) v = 0; if (v && walkTo(p, p.tx, p.tz, v, dt)) nextCorner(p); if (v && pushOut(p, .32, .5, 1.5) && (p.sk = (p.sk || 0) + dt) > 2.5) { p.sk = 0; nextCorner(p); } }
    p.y = damp(p.y, groundH(p.x, p.z, p.y + .1), 16, dt);
  }
  if (n < 46 && !P.in && random() < dt * 9) spawnPed();
}
const backToVan = p => { crowd.remove(p); const v = cars.find(c => c.crew && c.crew.includes(p)); if (v) { v.crew = null; if (G.heat) { v.mode = 'cop'; v.nd = null; } } };
function agent(p, dt, D, dx, dz) {
  if (p.spook > 0) { // running out of the dark woods, screaming
    p.spook -= dt; p.st = 'flee'; p.bye = true; const south = wrap(0 - p.h); p.h += clamp(abs(wrap(p.fa - p.h)) < 1.9 && p.spook > 4.6 ? wrap(p.fa - p.h) : south, -1, 1) * min(1, dt * 6); p.v = 9.5; p.x += sin(p.h) * p.v * dt; p.z += cos(p.h) * p.v * dt; pushOut(p, .35, p.y + .5, p.y + 1.5); if (D > 60 || p.spook <= 0) crowd.remove(p); return; }
  if (p.st !== 'net') p.st = 'chase'; if (P.net > 0) { p.v = 0; p.h = atan2(dx, dz); return; }
  if (p.bye || !G.heat) { p.tm += dt; p.v = 1.5; p.h += .4 * dt; p.x += sin(p.h) * 1.5 * dt; p.z += cos(p.h) * 1.5 * dt; pushOut(p, .35, .5, 1.5); if (D > 45 || p.tm > 14) crowd.remove(p); return; } if (D > 60 || D > 38 && G.seen) { backToVan(p); return; }
  const T = target(p, 18); if (P.car && G.seen && D > 14) { p.back = (p.back || 0) + dt; if (p.back > 1) { backToVan(p); return; } }
  if (G.seen && D < (P.car ? 2.6 : 1.5) && abs(P.y - p.y) < 1.3) { p.wind = (p.wind || 0) + dt; p.carry = true; p.h = atan2(dx, dz); if (p.wind > (P.car ? 1.4 : .42) && !(P.whip > 0) && (!P.car || hypot(P.vx, P.vz) < 3)) { p.st = 'net'; busted(); } return; } p.wind = max(0, (p.wind || 0) - dt); p.carry = false;
  if (slip(p)) return;
  if (hypot(T.x - p.x, T.z - p.z) < 1) { p.h += dt * 2; if (p.look2) p.look2.t = 0; return; } let a = atan2(T.x - p.x, T.z - p.z); if (p.dt > 0) { p.dt -= dt; a = p.da; } p.h += wrap(a - p.h) * min(1, dt * 8); p.v = G.seen ? 8.7 + G.heat * .6 + (G.heat > 1 && D > 4 && D < 20 ? .5 + G.heat * .2 : 0) : 6.2; const x0 = p.x, z0 = p.z; p.x += sin(p.h) * p.v * dt; p.z += cos(p.h) * p.v * dt; if (pushOut(p, .35, p.y + .5, p.y + 1.5, col) && hypot(p.x - x0, p.z - z0) < p.v * dt * .5) { const t = atan2(col.z, -col.x); p.side ||= random() < .5 ? 1 : -1; p.da = p.side > 0 ? t : t + PI; p.dt = .7; if (random() < .15) p.side *= -1; }
}
const slip = p => { for (const b of pickups) if (b.k === 'peel' && b.land && hypot(b.x - p.x, b.z - p.z) < .6) { b.dead = true; bonk(p); toast('Slipped!'); return true; } return false; };
raidInit({ cone: () => cone(), freeCone: c => freeCone(c), inCone: (...a) => inCone(...a), busted: () => busted(), clearHeat: t => clearHeat(t), emote: (...a) => emote(...a), slip: p => slip(p), push: p => pushOut(p, .32, .5, 1.5), vans: r => cars.some(c => (c.mode === 'cop' || c.mode === 'copstop') && hypot(c.x - G.last.x, c.z - G.last.z) < r), outWindow: d => { leaveRoom(); popOut(d); SFX.boing(); } });
export function bonk(p) { if (p.role === 'vendor') return; p.st = p.role ? 'dizzy' : 'flee'; p.tm = 4.2; p.carry = false; p.wind = 0; p.fa = atan2(p.x - P.x, p.z - P.z); burst(p.x, p.y + 1.6, p.z, 12, ['#ffd23f', '#fff'], .12, 4); SFX.slap(); }
function guard(p, dt, D) {
  p.st = 'post'; const w = p.path; if (!w || !w.length) return; if (D > 90) { freeCone(p.cone); p.cone = null; return; } p.cone ||= cone(); if (p.wait > 0) { if (p.calm && w.length === 2) p.h += wrap((p.x > 1303 && p.path[0][0] === p.path[1][0] ? -PI / 2 : 0) - p.h) * min(1, dt * 5); p.wait -= dt; p.look = sin(G.t * 1.8) * .7; } else if (walkTo(p, ...w[p.wi], 1.7, dt)) { p.wi = (p.wi + 1) % w.length; p.wait = p.calm ? rr(1.6, 3.4) : rr(.8, 2); }
  const s = inCone(p, 8, P.x, P.z) && !P.hide && !(P.cloak > G.t) && P.in !== true && !P.net && !P.dead && P.y < p.y + 2.5 && losClear(p.x, 1.4, p.z, P.x, P.y + (P.sneak ? .9 : 1.3), P.z); p.al = p.calm ? 0 : clamp((p.al || 0) + (s ? dt * (P.sneak ? .8 : 1.5) * (p.home ? 1.15 - look().blend * .6 : 1) : -dt * .7), 0, 1); const c = p.cone; c.visible = !p.calm || P.sneak || !!(G.act && G.act.loot); if (c.visible && D < 9 && !G.tipCone && G.state === 'play') { G.tipCone = 1; toast('The glowing cone is what they can see. Stay out of it when you take things. Red means they see you.'); } c.position.set(p.x, p.y + .06, p.z); c.rotation.y = p.h + p.look; c.scale.setScalar(8); c.material.color.set(p.al > .02 || (p.calm && s) ? '#ff4a2a' : '#ffd23f'); c.material.opacity = .3 + p.al * .4; if (s && !p.calm) p.h += wrap(atan2(P.x - p.x, P.z - p.z) - p.h) * dt * 2;
  if (p.al >= 1) { p.al = 0; emote(p.x, 2.5, p.z, '!'); if (p.home) { toast('"There is a GATOR in my HOUSE!"', 1); SFX.scream(); if (!G.heat) addHeat(1, 1); } else if (G.onSpot) G.onSpot(p); else if (!G.heat) addHeat(2); }
}
function vendors(dt) {
  for (const c of carts) {
    const D = hypot(c.x - P.x, c.z - P.z); if (D > 70) { if (c.v) { crowd.remove(c.v); c.v = null; freeCone(c.cn); c.cn = null; } continue; } if (!c.v && !(c.v = crowd.add({ role: 'vendor', x: c.vx, z: c.vz, h: c.f, st: 'post', y: .15 }))) continue; const v = c.v; if (v.st === 'angry') { freeCone(c.cn); c.cn = null; continue; }
    c.tm -= dt; if (c.tm < 0) { c.away = !c.away; c.tm = c.away ? rr(2.8, 4.4) : rr(3, 5); c.act = PK(['phone', 'yawn', 'phone']); } if (P.run && D < 5 && c.away) { c.away = false; c.tm = 3; } v.away = c.away; v.h += wrap((c.away ? c.f + PI : c.f) - v.h) * min(1, dt * 6); v.st = c.away ? c.act : 'post';
    if (D < 22 && c.cd < G.t) { const q = c.cn ||= cone(); q.position.set(v.x, .22, v.z); q.rotation.y = v.h; q.scale.setScalar(6); q.material.color.set(c.away ? '#5fe04a' : '#ffd23f'); q.material.opacity = c.away ? .3 : .36; } else if (c.cn) { freeCone(c.cn); c.cn = null; }
  }
}
function swipe(c) {
  if (full()) return; const seen = !c.away, v = c.v, [n, p] = FOOD[c.k]; c.cd = G.t + 50; G.snacks.push(c.k); SFX.grab(); toast(`Swiped a ${n}! Eat it with R.`); burst(c.x, 1.6, c.z, 8, ['#fff', '#ffd23f']);
  if (seen && v) { v.st = 'angry'; v.tm = 5; emote(v.x, 2.5, v.z, '!'); toast('"HEY! PAY FOR THAT!"', 1); addHeat(1, G.mission ? 0 : 1); } else { G.clean = (G.clean || 0) + 1; G.sus = max(0, G.sus - .2); }
}
/* ---------- Willie ---------- */
export function key(k) {
  if (P.out > 0 && k !== 'KeyR') return;
  if (k === 'KeyL') { openPhone(); return; }
  if (decoKey(k) || handKey(k)) return;
  if (crew.net && /^Digit[1-6]$/.test(k)) return speak(+k[5] - 1);
  if (k === 'KeyE') { if (G.act) perform(G.act); else if (P.doing) P.doing.T = 0; } if (k === 'KeyF') carKey(); if (k === 'KeyQ') { if (G.golf) endGolf(); else if (G.sport) sportOff(); else whip(); } if ((k === 'KeyC' || k === 'ControlLeft') && !P.car) { P.sneak = !P.sneak; SFX.ui(); } if (k === 'KeyR') eatOne(); if (k === 'KeyV') snap(); if (k === 'KeyB') peel(); if (k === 'KeyG') throwBall(); if (k === 'Space' && !P.car) P.jb = .14;
  if ((k === 'KeyQ' || k === 'KeyZ') && P.car && (gadget(k === 'KeyQ' ? 'o' : 's') || mantaKey(k === 'KeyQ' ? 'q' : 'z'))) return;
  if (k === 'KeyK') { skateKey(); return; } if (k === 'KeyY') { guberKey(); return; } if (k === 'KeyN') { openGps(); return; } if (k === 'KeyJ') { garage(); return; } if (k === 'KeyO') { openCo(); return; } if (k === 'KeyU') { coKey(); return; } if (k === 'KeyH' && P.car) { isLaw('duck') ? SFX.quack() : P.car.own?.u?.moo && !P.car.g.userData.k?.ho ? SFX.moo() : P.car.g.userData.k?.ho ? honk(P.car) : SFX.horn(P.car.type === 'bus' ? 1 : 0); for (const p of crowd.list) if (near(p.x, p.z, 9)) scare(p, .6); }
}
export function whip() { if (P.out > 0 || P.whip > 0 || P.car || P.ride || P.net || P.swim || G.state !== 'play') return; P.whip = 1; P.hide = null; lampOff(); SFX.whip(); P.hitT = .13; }
function slapHit() {
  crewSlap();
  let h = false; propsNear(P.x, P.z, p => { const dx = p.x - P.x, dz = p.z - P.z, d = hypot(dx, dz) || 1; if (d < (gator.kind === 'gator' ? 3.2 : 2.5) && abs(p.y - P.y) < 1.5) { kick(p, dx / d, dz / d, gator.kind === 'gator' ? 11 : 8); h = true; } });
  for (const p of crowd.list) { const d = hypot(p.x - P.x, p.z - P.z) || 1; if (d < 2.4 && abs(p.y - P.y) < 1.5 && p.role !== 'vendor') { bonk(p); h = true; if (!p.role) { Object.assign(p, { st: 'dive', tm: 0, dvx: (p.x - P.x) / d * 7, dvz: (p.z - P.z) / d * 7, hv: 4 }); SFX.scream(); G.sus = min(.99, G.sus + .35); if (!G.mission && !G.heat) crime(1, '"Somebody call the POLICE!"', p); } } }
  for (const c of cars) { const d = hypot(c.x - P.x, c.z - P.z) || 1; if (d < c.S.L / 2 + 1.2 && c.mode !== 'ai') { c.vx += (c.x - P.x) / d * 3.5; c.vz += (c.z - P.z) / d * 3.5; c.w += rr(-1, 1); if (c.mode === 'parked' || c.mode === 'traffic') { c.mode = 'loose'; unslot(c); } SFX.crash(.3); h = true; } } if (h) { SFX.slap(); G.shake = .12; }
}
function peel() { if (P.in) return; if (G.peels <= 0) { toast('No peels. Slap some trash cans.', 1); return; } G.peels--; const b = P.car ? 3 : .5; pickups.push({ k: 'peel', x: P.x - sin(P.h) * b, y: P.y + .9, z: P.z - cos(P.h) * b, vx: -sin(P.h) * 2, vz: -cos(P.h) * 2, vy: 3, t: 0 }); SFX.jump(); }
const fresh = () => { gator.wear(G.fit, G.dress); burst(P.x, P.y + 1, P.z, 18, ['#fff', '#ffd23f']); if (G.heat && !G.seen) clearHeat('New look. They lost you.'); G.sus = 0; lk = ''; };
export function wear(id) { if (G.fit === id) return; G.fit = id; for (const k of ['leg', 'shoe', 'hat', 'eyes', 'neck']) delete G.dress[k]; fresh(); }
export function wearPiece(slot, id) { if (id) G.dress[slot] = id; else delete G.dress[slot]; fresh(); }
let lk = '', lv = null; // what the whole look adds up to: how well it hides you, and any perks
export const look = () => { const D = G.dress || {}, fe = festive(), q = G.fit + JSON.stringify(D) + fe; if (q === lk) return lv; lk = q; const F = FITS[G.fit], sh = SLOTS.shoe[D.shoe]?.[5] || {}, on = (k, o) => D[k] !== 'none' && (D[k] || o); return lv = { ...F, blend: min(.95, F.blend + fe + (on('hat') && !F.hat ? .05 : 0) + (on('eyes') && !F.eyes ? .07 : 0) + (on('neck') && !F.neck ? .03 : 0)), fast: (F.fast || 1) * (sh.fast || 1), hop: sh.hop || 1, swim: sh.swim || 1, slide: sh.slide }; };
export function warp(x, z, y) { if (P.doing) { const D = P.doing; P.doing = null; if (!D.fired) D.fired = 1; } Object.assign(P, { x, z, y: y ?? groundH(x, z, 2), vx: 0, vz: 0, vy: 0, on: true, swim: false, air: 0, out: 0 }); G.cd = 3; }
export function toLair() { if (P.ride) hopOut(); if (P.car) exitCar(true); endTaxi(); G.room = null; P.in = true; P.hide = null; P.sneak = false; G.sus = 0; warp(LX - 9, -5.6, 0); P.h = 0; G.setCam(PI - .35, .3); if (G.heat) { G.heat = 0; G.law = 0; SFX.clear(); toast('Down the drain. They lost you.'); G.lost = (G.lost || 0) + 1; } shelfDucks(); save(); }
export function popOut(d) { warp(d.x + d.nx * .7, d.z + d.nz * .7, d.y); P.h = atan2(d.nx, d.nz); if (d.kind === 'metro') { warp(d.x + d.nx * 1.6, d.z + d.nz * 1.6, d.y); G.setCam(P.h + PI * .72, .2); } else if (d.kind === 'louvre') { warp(d.x, d.z + 3, d.y); G.setCam(PI * .82, .16); } else G.setCam(P.h, .2); for (let i = 0; i < 26; i++) spawnPed(true); }
export function popUp(m) { P.in = false; warp(m.x, m.z + 1.4); SFX.boing(); P.vy = 7; P.on = false; }
// however hard you bounce, fly or get launched, you stay inside the room you are in
const headH = () => 1.95 * gator.HX.size[1];
function indoors() { const R = P.in === true ? { x: LX + 11.3, w: 45.7, d: 8.6 } : P.in && G.room ? { x: 1300, w: G.room.W / 2, d: G.room.D / 2 + .1 } : null; if (R) { P.x = clamp(P.x, R.x - R.w, R.x + R.w); P.z = clamp(P.z, -R.d, R.d); } }
// run until there is nothing left and the lights go out. Twenty seconds, or until somebody puts food in you
function faint() { P.out = 20; P.zz = 0; P.vx = P.vz = 0; P.mv = P.run = P.sneak = false; P.energy = 0; P.doing = null; SFX.land(); SFX.breath(1.4); G.shake = .15; burst(P.x, P.y + .6, P.z, 16, ['#ffd23f', '#fff'], .14, 3, 4); toast(PK(['You ran until your legs resigned.', 'Out of energy. Lights out.', 'Your legs have left the meeting.'])); }
function outTick(dt) { P.out -= dt; P.vx = P.vz = 0; P.mv = P.run = false; P.jb = 0; const g = groundH(P.x, P.z, P.y + .6); if (P.y > g + .05) P.y = max(g, P.y - dt * 7); if ((P.zz -= dt) < 0) { P.zz = 1.5; emote(P.x + .4, P.y + 1.5, P.z, 'z', .7); SFX.breath(.7); } if (P.energy > .1) { P.out = 0; SFX.ding(); toast(PK(['Food! You are back.', 'You wake up mid-chew.'])); } else if (P.out <= 0) { P.out = 0; P.energy = .4; SFX.ding(); toast(PK(['You wake up. Nobody saw. Everybody saw.', 'A short nap on the ground. Very refreshing.', 'Good morning! Go find a snack.'])); } }
function walk(dt) {
  if (P.out > 0 && !(P.net > 0)) { outTick(dt); return; }
  if (P.net > 0) { P.out = 0; P.net -= dt; P.vx = P.vz = 0; P.mv = P.run = false; if (P.net <= 0) { P.net = 0; bustedEnd(); } return; } if (P.doing && doStep(dt)) { P.jb = 0; return; } let [mx, my] = axis(); const l = min(1, hypot(mx, my)); if (P.hold > 0) { P.hold -= dt; P.vx = P.vz = 0; P.mv = P.run = false; return; } if (P.hide) { P.mv = P.run = false; if (l > .3 || P.jb > 0) P.hide = null; else return; } if (P.lamp) { P.mv = P.run = false; if (l > .3 || P.jb > 0) { lampOff(); P.jb = 0; } else return; }
  const fx = sin(yaw()), fz = cos(yaw()); let wx = fx * my - fz * mx, wz = fz * my + fx * mx; const wl = hypot(wx, wz) || 1; wx /= wl; wz /= wl; P.mv = l > .1; P.run = !!(K.ShiftLeft || K.ShiftRight || J.far) && P.mv && !P.swim && !P.crawl && P.stun <= 0; if (P.crawl) P.jb = 0; if (P.run) P.sneak = false; const zoom = P.zoom > G.t;
  const v = l * (P.swim ? (K.ShiftLeft ? 9 : 6.4) * ({ gator: 1.3, penguin: 1.7 }[gator.kind] || 1) * look().swim : P.run ? (P.energy > .02 || zoom ? 13.4 : 8.2) * ({ penguin: 1.12, fox: 1.18 }[gator.kind] || 1) : P.crawl ? 3.9 : P.sneak ? (gator.kind === 'snake' ? 7 : gator.kind === 'rat' || look().sly ? 6 : 3) : 6.4) * (zoom ? 1.3 : 1) * look().fast * (G.shoes ? 1.1 : 1); P.energy = P.run && !zoom ? max(0, P.energy - dt * (G.fitT > G.t ? .005 : .0085)) : !P.run && P.energy < (P.mv ? .15 : .35) ? P.energy + dt * .012 : max(.15, P.energy - dt * (P.mv ? .0008 : 0)); if (P.run && P.energy < .15 && !(P.tired > G.t)) { P.tired = G.t + 14; SFX.breath(1.2); toast('You are almost out of energy. Stop running or eat something, or you will pass out!', 1); } if (P.energy <= 0 && P.run && P.on && !P.swim) { faint(); return; }
  const k = G.ice && P.on ? 1.3 : look().slide && P.on ? 3.4 : P.on || P.swim ? 11 : 3.2; P.vx = damp(P.vx, P.mv ? wx * v : 0, k, dt); P.vz = damp(P.vz, P.mv ? wz * v : 0, k, dt); if (P.mv) P.h += wrap(atan2(wx, wz) - P.h) * min(1, dt * (P.run ? 9 : 12)); const hx = P.x, hz = P.z; P.x += P.vx * dt; P.z += P.vz * dt; if (P.on && !P.swim && !P.in && !G.under && wild(P.x, P.z)) { const s = hypot(P.x - hx, P.z - hz), a = landH(P.x, P.z) - landH(hx, hz); if (s > .001 && a / s > 1.15 && P.y < landH(hx, hz) + .3) { P.x = hx; P.z = hz; if (!(G.cl > G.t)) { G.cl = G.t + 12; toast('Too steep. Find another way up.'); } } } if (!P.in) { lostInAir(); keepIn(P); }
  P.jb = (P.jb || 0) - dt; P.co = P.on ? .1 : (P.co || 0) - dt; if (P.jb > 0 && (P.co > 0 || P.swim)) { P.vy = (P.swim ? 8.4 : P.run ? 8.6 : 7.8) * (P.swim ? 1 : look().hop); P.on = false; P.co = 0; P.jb = 0; P.swim = false; SFX.jump(); P.sw = .3; }
  else if (gator.kind === 'pigeon' && P.jb > 0 && !P.on && (P.flaps || 0) < 14) { P.flaps = (P.flaps || 0) + 1; P.jb = 0; P.vy = max(P.vy, 0) * .3 + 6.4; P.sw = .3; P.flap = .35; SFX.whip(); for (let i = 0; i < 4; i++) puff(P.x, P.y + .5, P.z, '#eef2ff', .16); if (!G.flew) { G.flew = 1; toast('Keep tapping jump to climb. Hold it to glide.'); } } if (P.on || P.swim) P.flaps = 0; P.flap = max(0, (P.flap || 0) - dt);
  P.dt = gator.kind === 'possum' && P.sneak && !P.mv && P.on ? (P.dt || 0) + dt : 0; if (P.dt > .45 && !P.dead) { P.dead = true; SFX.land(); toast(PK(['Playing dead. Very convincing.', '"Is it... okay?"', 'Bleh.'])); } if (!P.dt) P.dead = false;
  pushOut(P, .42, P.y + .46, P.y + 1.6, nv); indoors(); let cg = -99; // cars are solid, and you can stand on them
  for (const c of decks(dt)) {
    const f = sin(c.h), q = cos(c.h), dx = P.x - c.x, dz = P.z - c.z, a = dx * f + dz * q, b = dx * q - dz * f, hl = c.S.L / 2 + .1, ly = upside(c) ? lying(c) : null, hw = (ly ? ly.hw : c.S.W / 2) + .05; if (abs(a) > hl + .35 || abs(b) > hw + .35) continue; if (c.S.deck) { const e = c.S.deck(a, b); if (e === null) continue; const t = c.y + e; if (P.y > t - (P.swim ? 1.5 : .55)) { if (P.swim && P.y < t) { P.y = t; P.swim = false; P.on = true; P.vy = 0; SFX.splash(); } cg = max(cg, t); const dk = P.vy <= .5 && P.y < t + .4; if (dk) { P.y = max(t, P.y - 6 * dt); P.on = true; } if (P.on) { P.x += c.vx * dt; P.z += c.vz * dt; const w = c.w * dt; if (abs(w) > 1e-5) { const x = P.x - c.x, z = P.z - c.z; P.x = c.x + x * cos(w) + z * sin(w); P.z = c.z - x * sin(w) + z * cos(w); P.h += w; } } } else { P.x = hx; P.z = hz; P.vx *= .5; P.vz *= .5; } continue; } const top = c.y + (ly ? ly.top : c.S.box ? c.S.hr : abs(a - (c.S.zc || 0)) < (c.S.cl || 0) * .4 ? c.S.hr : c.S.hb);
    if (P.y > top - .45) { if (abs(a) < hl && abs(b) < hw) { cg = max(cg, top); if (P.on) { P.x += c.vx * dt; P.z += c.vz * dt; } } continue; }
    const pa = hl + .35 - abs(a), pb = hw + .35 - abs(b); if (pa < pb) { const s = a < 0 ? -1 : 1; P.x += f * s * pa; P.z += q * s * pa; } else { const s = b < 0 ? -1 : 1; P.x += q * s * pb; P.z -= f * s * pb; } if (hypot(c.vx, c.vz) > 5 && P.stun <= 0) { Object.assign(P, { stun: .8, vx: c.vx * 1.1, vz: c.vz * 1.1, vy: 6, on: false }); SFX.slap(); G.shake = .3; }
  } P.stun -= dt;
  info.b = null; info.ramp = null; const g = max(cg, groundH(P.x, P.z, P.y, P.on ? G.steps ? .95 : .5 : .3, info)), wtr = skyPool()?.y ?? WATER, deep = g < wtr - .5 && (!P.in || wtr !== WATER); P.sw = (P.sw || 0) - dt; P.glide = false;
  if (P.swim) { P.y = damp(P.y, wtr - .55 + sin(G.t * 2) * .06, 6, dt); P.vy = 0; if (!deep) { P.swim = false; P.on = true; P.y = max(P.y, g); } if (P.mv && random() < dt * 14) puff(P.x, wtr, P.z, '#e8fbff', .22); }
  else if (P.on) { if (g < P.y - .5 || deep && cg < -90 && P.y < wtr - .9) P.on = false; else { P.y = damp(P.y, g, 22, dt); P.vy = 0; } }
  if (!P.on && !P.swim) {
    P.air += dt; P.vy -= (P.vy > 0 && !K.Space && P.sw > -.2 ? 26 : 18) * (onMoon(P.z) && !P.in ? .2 : lawJump()) * dt; if (P.vy < 0 && (P.loan !== undefined && P.loan !== null || K.Space && (G.owned.includes('umb') || gator.kind === 'pigeon'))) { P.vy = max(P.vy, K.Space ? -2.3 : -8); P.glide = true; } P.y += P.vy * dt;
    if (P.in) { const top = max(g, (P.in === true ? 4.85 : P.in === 'sewer' ? sewerTop() : P.in === 'marble' ? caveTop(P.x, P.z) - .4 : P.in === 'den' ? denTop(P.x, P.z) - .4 : 4.15) - headH()); if (P.y > top) { P.y = top; if (P.vy > 5) { SFX.land(); burst(P.x, top + headH() - .1, P.z, 6, ['#fff', '#ffd23f']); } P.vy = min(P.vy, 0); } } // ceilings are real
    if (deep && P.y < wtr - .4) { P.swim = true; SFX.splash(); burst(P.x, wtr, P.z, 26, ['#fff', '#9fe3f0'], .2, 4, 6); }
    else if (P.y <= g && P.vy <= 0) { P.y = g; if (info.b && info.b.bounce) { P.vy = P.in ? 9.8 : 15.2; P.sw = -9; SFX.boing(); burst(P.x, P.y, P.z, 8, ['#fff', '#ffd23f']); } else { P.on = true; if (P.vy < -7) { SFX.land(); for (let i = 0; i < 5; i++) puff(P.x, P.y + .1, P.z); } P.vy = 0; } }
  } else { P.air = 0; if (P.loan != null && (P.in || P.swim || P.y < P.loan - 9)) { P.loan = null; if (!P.in) toast('You leave the umbrella by a lamp post. It knows the way home.'); } }
  propsNear(P.x, P.z, p => { const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz) || 1, r = p.D.r + .34; if (d < r && P.y < p.y + p.D.h - .3) { if (P.run && p.D.m <= 1) kick(p, -dx / d, -dz / d, 5); else { P.x = p.x + dx / d * r; P.z = p.z + dz / d * r; } } });
  const sp = hypot(P.vx, P.vz), pt = P.t; P.t += dt * (P.run ? 15.5 : P.sneak ? sp * 2.6 : min(14.6, 3.2 + sp * 1.78) * min(1, sp * 1.5)); if (P.on && sp > .5 && floor(P.t / PI) !== floor(pt / PI)) { if (!P.sneak) SFX.step(P.run); if (P.run) puff(P.x, P.y + .08, P.z, '#d9d4c8', .16); } if (P.whip > 0) { P.whip = max(0, P.whip - dt / .42); if (P.hitT > 0 && (P.hitT -= dt) <= 0) slapHit(); }
}
export function drawGator(dt) {
  if (P.eatT > 0) P.eatT -= dt; P.bagT = max(0, (P.bagT || 0) - dt); if (G.snacks.length > (P.bn ?? 99)) P.bagT = .55; P.bn = G.snacks.length; gator.setBag(G.snacks.length / G.cap, G.snacks.slice(-2)); gator.setBite(P.eatT > .25 ? P.eatK : null);
  P.low = gator.kind === 'snake' && P.on && !P.swim && !P.car && (P.run || P.sneak); const c = P.car, r = gator.root; if (P.ride && rideDraw(gator, dt)) { gfx.umb.visible = gfx.blob.visible = false; return; } if (c) { const S = c.S, b = c.g.userData.body; if (r.parent !== b) b.add(r); r.position.set(...SEAT(S)); r.rotation.set(0, 0, 0); r.scale.set(...gator.HX.size).multiplyScalar(.82); animGator(gator, { drive: S.pose || 1, v: 0, t: 0, look: -axis()[0] * .4, scared: G.heat > 0 }, dt); r.visible = !!(S.bike || S.kart || S.boat || S.fly); }
  else { if (r.parent !== scene) { scene.add(r); r.scale.set(...gator.HX.size); r.rotation.set(0, 0, 0); } r.visible = !P.hide && !(P.cloak > G.t) && !G.slide?.inside; r.position.set(P.x, P.y, P.z); r.rotation.x = 0; r.rotation.y = P.h; r.rotation.z = P.net ? sin(G.t * 20) * .05 : 0; lampDraw(1.62 * gator.HX.size[1]); const sp = hypot(P.vx, P.vz), ps = P.doing ? poseNow() : G.sport ? sportPose() : ridePose(); skiPose(r); skateDraw(r, dt); if (ps?.run) { r.userData.rt = (r.userData.rt || 0) + dt * 14; } animGator(gator, ps && (ps.run || ps.dance) ? { v: ps.run ? 9 : 0, run: !!ps.run, dance: !!ps.dance, t: r.userData.rt || 0 } : { act: ps, ski: G.skate ? skateAnim() : G.ski && !G.chair ? G.ski : null, drive: G.chair || G.wheel ? 1 : 0, carry: !!G.shift?.has || holding(), eat: P.eatT, bag: P.bagT, v: sp, run: P.run && P.on, sneak: P.sneak && P.on, air: !P.on && !P.swim, swim: P.swim, whip: P.whip, glide: P.glide, flap: P.flap, dead: P.dead || P.out > 0, dance: P.dance > 0, t: P.t, scared: G.heat > 0 || P.net > 0, talk: cur && cur.w === 'me' && cur.n < cur.t.length }, dt); }
  gfx.umb.visible = P.glide && !c && gator.kind !== 'pigeon'; if (P.glide) gfx.umb.position.set(P.x, P.y + 2.75, P.z); const g = c || P.in || P.on || P.swim ? -99 : groundH(P.x, P.z, P.y); gfx.blob.visible = g > -5; if (g > -5) { gfx.blob.position.set(P.x, g + .03, P.z); gfx.blob.scale.setScalar(clamp(.9 - (P.y - g) * .05, .3, .9)); }
}
const ridePose = () => { if (!P.doing) poseNow(); return P.lamp ? poseAt('lamp', G.t, 0) : G.slide ? slidePose() : P.crawl ? poseAt('crawl', P.crT || 0, 0) : null; };
/* ---------- things you can do ---------- */
// a friend's boat has a real deck too: work out how fast it moves from where it was a moment ago
const decks = dt => { if (!crew.net) return cars; const l = []; for (const p of crew.peers.values()) { const c = p.car; if (!c?.S.deck || p.s.l) continue; if (dt) { if (c.lx !== undefined && hypot(c.x - c.lx, c.z - c.lz) < 9) { c.vx = (c.x - c.lx) / dt; c.vz = (c.z - c.lz) / dt; c.w = wrap(c.h - c.lh) / dt; } else c.vx = c.vz = c.w = 0; c.lx = c.x; c.lz = c.z; c.lh = c.h; } l.push(c); } return l.length ? [...cars, ...l] : cars; };
const deckActs = o => { for (const c of decks(0)) if (c.S.deck && c !== P.car && abs(c.x - P.x) < 20 && abs(c.z - P.z) < 20) { const f = sin(c.h), k = cos(c.h), at = (a, b, r, l, fn) => o(c.x + f * a + k * b, c.z + k * a - f * b, r, l, fn, c.y + (c.S.deck(a, b) || 0)); if (c.S.mega) { at(-3.6, .1, 1.3, 'Slide into the hot tub', () => { P.energy = min(1, P.energy + .3); SFX.splash(); burst(P.x + 1, P.y + 1, P.z, 30, ['#fff', '#bfeaf5'], .16, 3, 3, -1); toast(PK(['Bubbles. At sea. You have made it.', 'You wear sunglasses in the tub. Nobody stops you.'])); }); at(7.4, -.6, 1.8, 'Lie on a sun lounger', () => { P.energy = min(1, P.energy + .2); toast(PK(['Tanning. You remain green.', 'A seagull lies down next to you. You nod.'])); }); at(-8, 2, 1.6, 'Order a very fancy juice', () => { SFX.ding(); treat('juice', 'It has two umbrellas and a tiny flag.'); }); at(-14.9, 0, 1.6, 'Cannonball off the back', () => { P.vy = 8; P.on = false; P.vx = -f * 9; P.vz = -k * 9; SFX.boing(); }); at(11, 0, 1.6, 'Do a dance on the helipad', () => { P.dance = 5; SFX.win(); }); } else { at(-1, 0, 1.4, 'Ring the ship\'s bell', () => { SFX.ding(); setTimeout(() => SFX.ding(), 300); toast('Ding ding! Nobody knows what it means. It feels important.'); }); at(5.6, 0, 1.4, 'Yell "LAND HO!"', () => { SFX.horn(1); toast(PK(['Land ho! It is the same land. Still counts.', '"WE KNOW," yells a fisherman.'])); }); } } };
const LINES = ['"Yes, I too enjoy taxes."', '"Greetings, fellow mammal."', '"This is my normal human nose."', '"Boy, these knees, am I right?"', '"I also pay rent."', '"How about that local sports team?"', '"I am 100 percent not wet."'];
function findAct() { if (decorating()) return null; if (G.crane) return craneAct(); if (G.sport) return sportAct(); { const w = P.net > 0 || P.ride || P.hide || G.golf || G.ski || P.hold > 0 ? null : careerAct(); if (w) return w; } // what a story wants you to do beats whatever happens to be lying next to it
  const act = findAct0(); if (!G.acts || !G.acts.length || P.net > 0 || P.ride || P.hide || G.golf) return act; let b = null, bd = 99, soft = null; for (const a of G.acts) { if (P.in === 'room' ? (a.fl || 0) !== (G.room.fl || 0) : P.in) continue; if ((P.car || G.ski) && !a.car) continue; const d = hypot(P.x - a.x, P.z - a.z); if (d > (a.r || 2.4)) continue; if (a.soft) { soft = a; continue; } if (d < bd) { bd = d; b = a; } } if (!b && !act) b = soft; return b ? { label: b.label, fn: b.fn, x: b.x, z: b.z, now: 1 } : act;
}
function findAct0() {
  let act = null, bd = 99; const o = (x, z, r, label, fn, y) => { let d = hypot(P.x - x, P.z - z); if (r === 9.5) d = 9.4; if (d < r && d < bd && (y === undefined || abs(P.y - y) < 2)) { bd = d; act = { label, fn, loot: fn.loot, x, z }; } }, of = G.offer; if (P.net > 0) return null; if (P.ride) return { label: 'Hop out', fn: hopOut }; if (G.ski) { skiActs(o); return act; } wongActs(o); skyActs(o); if (G.skyIn && act) return act; crewActs(o); skateActs(o); groundActs(o); deckActs(o); courtActs(o); if (!P.in && !P.car) craneActs(o);
  if (P.in === 'room') { if (P.hold > 0) return null; if (P.hide) return { label: 'Climb out', now: 1, fn: () => { P.hide = null; } }; if (P.lamp) return raidActs(o, null); { const w = shiftAct(); if (w) return w; } roomActs(o); if (serving()?.ph !== 'serve') folkActs(o); if (!G.room.fl) for (const a of G.acts || []) o(a.x, a.z, a.r || 2, a.label, a.fn); if (!act) petActs(o); if (!act) grocActs(o); return raidActs(o, act); }
  if (P.in === 'sewer') { sewerActs(o); if (!act) petActs(o); return act; }
  if (P.in === 'den') { denActs(o); return act; }
  if (P.in === 'marble') { caveActs(o); if (!act) petActs(o); return act; }
  if (P.in) { holActs(o); for (const a of G.lairActs || []) o(a.x, a.z, a.r, a.label, a.fn); o(mo.position.x, mo.position.z, 2.8, G.snacks.length && !(moT === G.snacks.length && of && of.lair) ? 'Sell things to Mo' : of && of.lair ? 'Talk to Mo' : 'Chat with Mo', talkMo); o(LX - 10.3, 3.6, 2.2, 'Open the safe', openSafe); o(LX + 10, 2.5, 3, 'Change outfit', () => openShop(false)); o(LX - 9, -7.6, 1.9, 'Climb out', () => openMap(true)); o(LX + 9.8, -4, 3, 'Nap', () => { const n = nightV > .4 || G.day > .76; G.day = n ? .34 : .86; SFX.clear(); toast(n ? 'Good morning, city' : 'Night shift'); }); if (!act) petActs(o); return act; }
  if (P.car) {
    if (near(spots.paint.x, spots.paint.z, 9)) act = { label: 'Customize this ' + (P.car.S.bike ? 'bike' : 'car'), fn: () => startCustom(P.car) };
    if (of && !of.lair && near(of.x, of.z, 9)) act = { label: of.label, fn: () => startMission(of.i) }; jobActs(o, 1); return act || taxiAct();
  }
  if (P.hide) return { label: 'Climb out', fn: () => { P.hide = null; } };
  for (const m of spots.manholes) o(m.x, m.z, 1.8, 'Dive down the manhole', () => { if (G.lockHeat) { toast('No time! The truck!', 1); return; } if (G.heat && G.seen && !G.mission) { toast(PK(['They would follow you right down. Get out of sight first!', 'Not while they are watching! Lose them first.']), 1); return; } SFX.splash(); toLair(); }, .2);
  mayorActs(o); bellActs(o); jonActs(o);
  for (const c of carts) if (c.cd < G.t && c.v && c.v.st !== 'angry') { const [n, v] = FOOD[c.k], pr = isLaw('free') ? 0 : Math.ceil(v * .55); if (c.away || P.sneak) o(c.x, c.z, 2.7, `Swipe the ${n}` + (c.away ? ' now' : ' (he is watching)'), () => swipe(c), .2); else o(c.x, c.z, 2.7, pr ? `Buy a ${n} ($${pr})` : `Take a free ${n}`, () => { if (G.coins < pr) { toast(`That is $${pr}. Or wait until the vendor looks away...`, 1); return; } if (P.energy > .7 && full()) return; G.coins -= pr; SFX.coin(); emote(c.v.x, 2.5, c.v.z, '♥'); treat(c.k); }, .2); }
  propsNear(P.x, P.z, p => { if (p.t === 'vend') o(p.x + sin(p.ry) * .9, p.z + cos(p.ry) * .9, 1.4, 'Buy a snack ($3)', () => { if (G.coins < 3) { toast('Three dollars. Or slap it and see what falls out.', 1); return; } G.coins -= 3; SFX.clank(); treat(PK(['chips', 'soda', 'candy', 'bar', 'juice', 'cookie'])); }); else if (p.t === 'table' && !(p.food > G.t)) o(p.x, p.z, 1.5, 'Swipe somebody\'s lunch', () => { if (full()) return; p.food = G.t + 90; const k = PK(['fries', 'burger', 'sandwich', 'leftovers', 'coffee', 'muffin', 'salad']); stash(k); toast(`One ${FOOD[k][0]}. They were probably done with it.`); crime(1, '"Hey! I was EATING that!"'); }); else if (p.t === 'bin' && P.sneak && !(p.food > G.t)) o(p.x, p.z, 1.3, 'Look through the trash', () => { p.food = G.t + 120; SFX.grab(); const q = random(); if (q < .55) { if (full()) return; const k = PK(['leftovers', 'banana', 'apple', 'pizza', 'sock', 'fries']); stash(k); toast(`Ooh. ${FOOD[k][0][0].toUpperCase() + FOOD[k][0].slice(1)}. Barely used.`); } else toast(PK(['Just trash. Good trash, though.', 'A raccoon gives you a look. Occupied.'])); }); });
  for (const d of spots.doors) if (abs(d.x - P.x) < 3 && d.kind !== 'port') o(d.x, d.z, 1.7, d.prop || d.kind === 'mine' ? homeLabel(d) : d.kind === 'home' ? `Sneak into ${d.name}'s place`.replace("s's", "s'") : `Go in: ${d.name}`, () => { if (G.lockHeat) { toast('No time!', 1); return; } enterRoom(d); }, d.y); looActs(o); susActs(o); holActs(o); metroActs(o); robActs(o); parkActs(o); houseActs(o); flipActs(o); roofActs(o); standActs(o); skiActs(o); kartActs(o); fairActs(o); farActs(o); woodsActs(o); worldActs(o); gooseActs(o, G, { SFX, toast }); jobActs(o); if (!G.heat) funActs(o); for (const q of G.offers) if (!q.lair) o(q.x, q.z, 3, q.label, () => startMission(q.i, q.line)); grid.near(P.x, P.z, 1.5, b => { if (b.hide) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; o(x, z, 2.5, 'Hide in the dumpster', () => { P.hide = b; b.caught = G.heat && G.seen ? 1 : 0; if (b.caught) toast('They saw you climb in!', 1); Object.assign(P, { x, z, y: b.y1, vx: 0, vz: 0 }); SFX.clank(); }); } }); for (const a of G.acts || []) o(a.x, a.z, a.r || 2.4, a.label, a.fn);
  if (!act && !G.heat) petActs(o); if (!act && !G.heat) for (const p of crowd.list) if (!p.role && ['walk', 'phone'].includes(p.st) && !(p.chat > G.t)) o(p.x, p.z, 1.9, 'Act natural', () => { p.chat = G.t + 30; p.st = 'photo'; p.tm = 1.6; toast(PK(LINES)); SFX.blip(.7); if (random() < look().blend + .25) G.sus = max(0, G.sus - .5); else { G.sus = min(.95, G.sus + .25); emote(p.x, 2.3, p.z, '?'); } }); return act;
}
let moT = 0; function talkMo() {
  if (G.snacks.length && !(moT === G.snacks.length && G.offer && G.offer.lair)) { moT = G.snacks.length; openPack('mo'); return; } if (G.offer && G.offer.lair && !G.mission) { const i = G.offer.i, m = G.offer.m; if (G.life) { choices('Mo', '"Living the quiet life, huh? The story is still here when you want it."', [[`Start the next chapter: ${m.n}`, () => { G.life = 0; startMission(i); }, m.sub], ['Just visiting', () => { toast(PK(['Mo: "Suit yourself. There is soup."', 'Mo: "Take your time. I am a rat. I have nowhere to be."'])); }]]); return; } startMission(i); return; }
  say(['mo', PK(['Pro tip. Run like a gator, get chased like a gator. Walk like a dad.', 'Bounce on an awning and you can reach the roofs. Rubber ducks love roofs.', 'Vendor looks away, the cone goes green. That is your window.', 'If the vans are on you, get out of sight. Dumpster, manhole, harbor. They cannot swim.', `You found ${G.ducks.length} of ${spots.ducks.length} ducks. I am not crying, it is humid.`])]);
}
/* ---------- missions ---------- */
function setOffer() {
  if (G.mission) return; G.offers = []; G.offer = null; const h = [...spots.manholes].sort((a, b) => hypot(a.x - P.x, a.z - P.z) - hypot(b.x - P.x, b.z - P.z))[0];
  for (const L of STORIES) { const i = L.id === 'main' ? G.done : G.prog[L.id] || 0, m = L.m[i]; if (!m || G.done < (L.need || 0) || L.zone && zoneAt(P.z) !== L.zone) continue; const at = typeof m.at === 'function' ? m.at(spots) : m.at, s = Array.isArray(at) ? { x: at[0], z: at[1] } : at === 'mo' ? null : spots[at], q = { i, line: L.id, m, who: m.who || L.who, lair: !s, x: s ? s.x : h.x, z: s ? s.z : h.z, label: m.label || (L.who ? `Talk to ${m.whoN || L.whoN}: ${m.n}` : 'Start: ' + m.n), hint: m.hint }; G.offers.push(q); if (L.id === 'main') G.offer = q; }
  if (G.offers.length > (G.no || 0) && G.done > 1) { const n = G.offers.filter(q => q.line !== 'main').pop(); if (n && !G.life && !(G.told ||= {})[n.line]) { G.told[n.line] = 1; toast(`New story: ${STORIES.find(l => l.id === n.line).n}. Look for the purple dot.`); } } G.no = G.offers.length;
}
/* people with a story to tell wait on the street with a mark over their head */
const givers = {}; function giverTick() {
  for (const L of STORIES) { if (!L.who) continue; const q = G.offers.find(q => q.line === L.id), g = givers[L.id]; if (g) { const D = hypot(g.p.x - P.x, g.p.z - P.z), old = !q || q.who !== g.who; if (D > 100 || (old && (D > 26 || G.mission && G.ml !== L.id)) || !crowd.list.includes(g.p)) { crowd.remove(g.p); g.s.visible = false; givers[L.id] = null; continue; } g.p.h += wrap(atan2(P.x - g.p.x, P.z - g.p.z) - g.p.h) * .06; g.p.st = !G.mission && D < 16 && D > 3 ? 'wave' : 'post'; g.p.talk = G.state === 'dialog' && cur && cur.w === g.who; g.s.visible = !G.mission && !P.in; const k = 1.05 + sin(G.t * 4) * .08; g.s.scale.set(k, k, 1); g.s.position.set(g.p.x, g.p.y + 2.1 * g.p.s + .5 + sin(G.t * 2.4) * .08, g.p.z); }
    else if (q && !q.lair && !P.in && hypot(q.x - P.x, q.z - P.z) < 90) { const p = crowd.add({ role: 'npc', cast: q.who, x: q.x, z: q.z, st: 'post', y: groundH(q.x, q.z, 1) }); if (!p) continue; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#8a4bff'; x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(64, 54, 46, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(50, 98); x.lineTo(64, 124); x.lineTo(78, 98); x.fillStyle = '#fff'; x.fill(); x.font = '700 76px Lexend, sans-serif'; x.textAlign = 'center'; x.fillText('!', 64, 81); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false })); scene.add(s); givers[L.id] = { p, s, who: q.who }; } }
}
export function startMission(i, line = 'main') { if (G.mission) return; endTaxi(); endJob(); const L = STORIES.find(l => l.id === line), m = L.m[i]; Object.assign(G, { mission: m, mi: i, ml: line, offer: null, offers: [], parade: [], acts: [], obj: null, cond: null }); G.api = { say, toast, banner, P, spots, G, LX, cars, crowd, SFX, X, mkCar, delCar, aim, near, addHeat, clearHeat, burst, kill: [], hypot, scene, FITS, inCone, groundH, wear, emote, scare, warp, enter, jet: (x, z, t) => jets.push({ x, z, t }) }; banner(m.n, m.sub, 2600); SFX.clear(); G.gen = m.run(G.api); stepM(); }
function endM() { const k = G.api.kill; Object.assign(G, { mission: null, gen: null, cond: null, obj: null, acts: [], parade: [], onSpot: null, lockHeat: false }); for (const f of k) f(); }
export const failM = t => { if (!G.mission) return; endM(); G.followers.length = 0; if (t) { banner(t, 'No big deal. Try it again.'); SFX.bust(); } G.oc = 0; };
function stepM() { if (G.sport || !G.gen || (G.cond && !G.cond())) return; const g = G.gen, r = g.next(); if (G.gen !== g) return; if (!r.done) { G.cond = r.value; return; } const m = G.mission; endM(); G.coins += m.pay; if (G.ml !== 'main') G.prog[G.ml] = max(G.prog[G.ml] || 0, G.mi + 1); else if (G.mi === G.done) { G.done++; if (!m.co) chapterDone(); } banner('Nice!', `${m.n} done  +$${m.pay}`, 3600); SFX.win(); burst(P.x, P.y + 2.5, P.z, 60, ['#ff5b3a', '#ffc93d', '#6fae3c', '#fff', '#e8628a'], .13, 7, 6); G.oc = 0; save(); }
/* ---------- pickups and scenery ---------- */
function updStuff(dt) {
  let n = 0; for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.t += dt; if (!p.land) { p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const g = groundH(p.x, p.z, p.y) + .3; if (p.y < g && p.vy < 0) { p.y = g; if (abs(p.vy) > 2 && p.k === 'coin') { p.vy *= -.45; p.vx *= .6; p.vz *= .6; } else p.land = true; } } const d = hypot(P.x - p.x, P.z - p.z);
    if (p.k === 'coin') { if (p.t > .5 && d < 3 && abs(P.y - p.y) < 3) { const q = min(1, dt * 9); p.land = true; p.x += (P.x - p.x) * q; p.z += (P.z - p.z) * q; p.y += (P.y + .8 - p.y) * q; if (d < .7) { G.coins += 1; SFX.coin(); p.dead = true; } } if (n < 60) { _o.position.set(p.x, p.y + (p.land ? sin(G.t * 4 + i) * .06 : 0), p.z); _o.rotation.set(0, G.t * 4 + i, 0); _o.updateMatrix(); gfx.coin.setMatrixAt(n++, _o.matrix); } }
    else { if (!p.m) { p.m = new THREE.Mesh(gfx.peel, gfx.umb.material); scene.add(p.m); } p.m.position.set(p.x, p.y - .2, p.z); if (p.land) for (const c of cars) if (c.mode === 'cop' && hypot(c.x - p.x, c.z - p.z) < 1.8) { c.w = PK([-7, 7]); c.mode = 'loose'; setTimeout(() => { if (G.heat && c.mode === 'loose') c.mode = 'cop'; }, 3500); p.dead = true; toast('Van wipeout!'); SFX.crash(.5); } }
    if (p.dead || p.t > 60) { if (p.m) scene.remove(p.m); pickups.splice(i, 1); }
  } gfx.coin.count = n; gfx.coin.instanceMatrix.needsUpdate = true; updLoose(dt);
  for (let i = jets.length - 1; i >= 0; i--) { const j = jets[i]; j.t -= dt; if (j.t < 0) { jets.splice(i, 1); continue; } if (near(j.x, j.z, 70)) for (let q = 0; q < 3; q++) if (parts.length < 420) parts.push({ x: j.x, y: .3, z: j.z, vx: rr(-1, 1), vz: rr(-1, 1), vy: rr(9, 12), s: rr(.08, .2), t: 1.2, g: 13, c: new THREE.Color(PK(['#fff', '#bfeaf5', '#8fd8ec'])) }); if (near(j.x, j.z, 1.1) && P.y < 2 && !P.car) { P.vy = 13; P.on = false; P.sw = -9; } }
  if (!P.in && near(spots.fountain[0], spots.fountain[2], 80) && parts.length < 380) for (let q = 0; q < 2; q++) { const a = random() * 6.28; parts.push({ x: spots.fountain[0], y: 2.1, z: spots.fountain[2], vx: cos(a) * 1.7, vz: sin(a) * 1.7, vy: rr(5, 6.4), s: rr(.06, .13), t: 1.15, g: 10, c: new THREE.Color('#d8f4fb') }); }
  for (const d of ducks) if (!d.got) { d.m.rotation.y = G.t * 1.5; d.m.position.y = d.y + .12 + sin(G.t * 3 + d.i) * .1; if (near(d.x, d.z, 1.5) && abs(P.y - d.y) < 2) { d.got = true; scene.remove(d.m); G.ducks.push(d.i); G.coins += 15; SFX.quack(); toast(`Rubber duck ${G.ducks.length} of ${spots.ducks.length}  +$15`); save(); } }
  for (const e of emo) if (e.t > 0) { e.t -= dt; e.s.position.y += dt * .35; const s = min(1, e.t * 5) * min(1, (1.35 - e.t) * 8) * e.sc; e.s.scale.set(s, s, 1); if (e.t <= 0) e.s.visible = false; }
  G.cages.forEach((c, i) => { if (!c.open) { c.cr.rotation.y = sin(G.t * 1.3 + i) * .7; c.cr.position.y = .27 + abs(sin(G.t * 4 + i * 2)) * .08; } });
  G.followers.forEach((f, i) => { const m = f.position; if (P.car && P.car.type === 'icecream') { const a = -1.7 + i * .55, b = i % 2 ? .4 : -.4; m.set(P.x + sin(P.h) * a + cos(P.h) * b, P.car.y + 2.55 + abs(sin(G.t * 6 + i)) * .12, P.z + cos(P.h) * a - sin(P.h) * b); f.rotation.y = P.h; return; } const b = P.car ? 3.2 + i * .9 : 1.5 + i * .85, tx = P.x - sin(P.h) * b, tz = P.z - cos(P.h) * b, d = hypot(tx - m.x, tz - m.z); if (d > .4) { m.x += (tx - m.x) * min(1, dt * 4); m.z += (tz - m.z) * min(1, dt * 4); f.rotation.y = atan2(tx - m.x, tz - m.z); } m.y = groundH(m.x, m.z, P.y + .5) + abs(sin(G.t * 11 + i)) * .22 * min(1, d); });
  const wr = G.t * .12; wheelG.children[0].rotation.z = -wr; wheelG.userData.c.forEach((m, i) => { const a = i / 14 * 6.283 + wr; m.position.set(sin(a) * 13, cos(a) * 13, 0); });
  if ((G.sg = (G.sg || 0) - dt) < 0) { G.sg = .4; const c = new THREE.Color(), hi = ['#ff2d1a', '#ffc21f', '#35f07a'], lo = ['#401210', '#40330e', '#0d3a1e']; spots.lights.forEach(([, , , ax, b, i, j], k) => { const p = phase(i, j), s = ax ? (p === 2 ? 2 : p === 3 ? 1 : 0) : (p === 0 ? 2 : p === 1 ? 1 : 0); gfx.sig.setColorAt(k, c.set((b === s ? hi : lo)[b])); }); gfx.sig.instanceColor.needsUpdate = true; }
  gfx.plunger.visible = !(G.gotPl || G.done > 3); gfx.plunger.rotation.y = G.t;
  const T = G.obj && G.obj.x !== undefined ? G.obj : !P.in ? G.offer : null; marker.visible = !!T && (P.in === true ? 1 : P.in ? 2 : 0) === (T.x > 1200 ? 2 : T.x > 900 ? 1 : 0); if (marker.visible) { const s = T.r ? T.r / 1.7 : 1, a = marker.userData.a; marker.position.set(T.x, max(0, groundH(T.x, T.z, 1)), T.z); marker.scale.set(s, 1, s); a.position.y = 3.4 + sin(G.t * 3) * .25; a.rotation.y = G.t * 2; a.scale.set(1 / s, 1.5, 1 / s); }
}
/* ---------- per frame ---------- */
export function update(dt) {
  ratzoTick(dt); mantaTick(dt); skyTick(dt); wongTick(dt); mgrTick(dt); robTick(dt); metroTick(); phoneTick(dt); dealerTick(dt); groundTick(); craneTick(dt); careerTick(dt); courtTick(); quitTick(dt); mayorTick(dt); agencyTick(); c4Tick(dt); if (P.ride) rideStep(dt); else if (P.car) { drive(dt); crewTick(dt); } else if (G.golf) golfStep(dt); else if (G.slide) slideStep(dt); else if (G.chair) chairStep(dt); else if (G.crane) craneStep(dt); else if (G.sport) { if (sportStep(dt) && !P.car) walk(dt); } else if (G.wheel) wheelStep(dt); else if (G.ski) skiStep(dt); else if (G.skate) skateStep(dt); else walk(dt); skateOff(); boomTick(dt); toyTick(dt); offSnow(); skiTick(dt); kartTick(dt); fairTick(); farTick(dt); sewerTick(dt); woodsTick(dt); caveTick(dt); denTick(dt); holTick(dt); susTick(dt); if (!P.in) { (softRub(1), updCars(dt), softRub(0)); vendors(dt); } sailTick(dt, G.crew.peers); updPeds(dt); heatTick(dt); G.act = G.golf ? { label: 'Hold E to swing, let go to hit. Q to quit', fn() { } } : G.slide ? G.slide.act || (G.slide.lock || G.slide.shut) ? G.slide.act || null : { label: 'Let go', fn: hopOffRide } : G.chair ? { label: 'Skip to the top', fn: liftTop } : G.wheel ? { label: 'Hop out', fn: wheelOff } : P.doing ? P.doing.stay ? { label: 'Get up', fn: () => stopDoing() } : null : findAct(); { const c = !P.car && !P.in && !P.net && !P.hide && !G.golf && nearCar(3); G.car = c && !G.skate && c.mode !== 'cop' && !noTake(c) ? c.S.n : ''; G.carUp = c ? upside(c) : false; G.carMine = !!c?.own; } funTick(dt); worldTick(dt); if (!G.peak && !P.in && hypot(P.x + 796, P.z + 62) < 16 && P.y < 60) { G.peak = 1; G.coins += 40; banner('Mount Nope', 'You made it to the top anyway.  +$40', 3400); SFX.win(); save(); } if (P.in === 'room') roomTick(dt); else if (P.in === true) for (const f of G.lairTick || []) f(dt); if (P.dance > 0) P.dance -= dt; giverTick(); jonTick(dt); jonStart(); petTick(dt); if (!G.mission && !G.offers.length && (G.oc = (G.oc || 0) + dt) > 4) setOffer(); shiftTick(dt); stepM(); updStuff(dt); let s = 0; if (!P.in) for (const c of cars) if (c.mode === 'cop' && G.heat) s = max(s, 1 - hypot(c.x - P.x, c.z - P.z) / 70); { const q = raid(); if (q && P.in === 'room' && ['knock', 'follow', 'in'].includes(q.st)) s = .4; } siren(s);
}
export function boats() { for (const [t, x, z, h] of [['speedboat', -473.5, 186, 0], ['jetski', -502.5, 184, 0], ['jetski', -499, 184, 0], ['sailboat', -484, 200, 1], ['boat', -510.5, 183, 0], ['speedboat', 283, 60, PI], ['jetski', 112, 330, 0], ['jetski', 114, 324, 0], ['sailboat', 60, 338, 1.5], ['schooner', 130, 322, 1.5], ['yacht', 40, 372, 1.5], ['sailboat', 286, 74, 0], ['schooner', 300, 130, 0], ['jetski', -298, 30, 0], ['sailboat', -690, -240, 0]]) { const c = mkCar(t, x, z, h, 'loose'); c.keep = 1; c.y = WATER; } for (const [x, y, z] of [spots.pads[0], spots.pads[2], spots.pads[3]]) { const c = mkCar('heli', x, z, x < 0 ? 0 : -PI / 2, 'loose'); c.keep = 1; c.y = y; } { const d = spots.jail; for (const s of [-4.4, 4.4]) { const c = mkCar('police', d.x + d.nx * 7.6 + d.nz * s, d.z + d.nz * 7.6 - d.nx * s, atan2(d.nz, -d.nx), 'loose'); c.keep = 1; } } for (const [x, z, h] of [[106.5, 306, 0], [85.5, 322, PI], [276, -96, 0], [276, 40, PI], [-277, 110, 0]]) { const c = mkCar('boat', x, z, h, 'loose'); c.keep = 1; c.y = WATER; } }
export function ambient(dt) { updCars(dt); updPeds(dt); updStuff(dt); }
