// Things to do as a crew: missions in several stages that everybody works on at once, and competitions with a scoreboard.
// Whoever starts one runs it. Each player only ever says what they have done themselves, and everyone adds it up, so a dropped message never breaks anything.
import { startSport, end as sportEnd } from './courts.js';
import { giveEvent } from './wardrobe.js';
import * as THREE from 'three';
import { spots, groundH, pushOut, X } from './city.js';
import { ABROAD } from './lands.js';
import { S as SFX } from './audio.js';
import { G, $, P, K, scene, toast, banner, save, openSheet, closeSheets, PK, clamp, damp } from './main.js';
import { crew, hopOut } from './crew.js';
import { pcol } from './beacon.js';
import { heroName } from './heroes.js';
import { warp, exitCar, leaveRoom, addHeat, clearHeat, burst, delCar } from './play.js';
import { endTaxi, close as closeMini, openMini, txt, rrc } from './fun.js';
import { endJob } from './jobs.js';
import { itemMesh } from './items.js';
import { bowl, dartboard } from './sports.js';
import { kartCo, kartLive } from './kart.js';
import { skiCo, takeOff } from './ski.js';
import { startFlush } from './flush.js';
import { Pet } from './pets.js';
import { whaleGeo } from './beasts.js';
import { duckGeo, M } from './models.js';
const { hypot, min, max, floor, ceil, sin, cos, PI, round, abs, random } = Math, POP = ['#ff5b4a', '#ffc53d', '#4cc9b0', '#7a5bd0', '#ff8fb4', '#7aa8f0', '#8fcf62'], RX = 1300;
const doorOf = k => spots.doors.find(d => d.name === k), out = (x, z, l, k, o) => ({ x, z, l, k, ...o }), at = (k, l, it, o) => { const s = spots[k] || doorOf(k), d = spots.doors.find(q => hypot(q.x - s.x, q.z - s.z) < 5), n = d ? [d.nx, d.nz] : [0, 1]; return out((d ? d.x : s.x) + n[0] * 2.6 + n[1] * 2.6, (d ? d.z : s.z) + n[1] * 2.6 + n[0] * 2.6, l, it, o); };
const front = (k, f, s) => { const q = spots[k], d = spots.doors.find(e => hypot(e.x - q.x, e.z - q.z) < 5) || { ...q, nx: 0, nz: 1 }; return [d.x + d.nx * f + d.nz * s, d.z + d.nz * f - d.nx * s]; }, corner = (a, b, dx = 9, dz = 9) => [X(a) + dx, X(b) + dz], room = k => { const q = spots[k]; return spots.doors.findIndex(d => hypot(d.x - q.x, d.z - q.z) < 5); };
// the runaway duck floats round and round the city streets
const LOOP = [[0, 0], [0, -128], [-128, -128], [-128, 128], [0, 128], [0, 192], [128, 192], [128, 64], [0, 64]], LL = LOOP.map((p, i) => { const q = LOOP[(i + 1) % LOOP.length]; return hypot(q[0] - p[0], q[1] - p[1]); }), LT = LL.reduce((a, b) => a + b);
const drift = c => { let d = c * 6.5 % LT; for (let i = 0; i < LOOP.length; i++) { if (d < LL[i]) { const p = LOOP[i], q = LOOP[(i + 1) % LOOP.length], t = d / LL[i]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } d -= LL[i]; } return LOOP[0]; };
const DR = i => i < 900 ? spots.doors[i] : spots.doors.find(d => d.i === i), CC = (x, z, l, k, o) => out(ABROAD.bistro[0] + x, ABROAD.bistro[1] + z, l, k, o);
/* ---------- the missions ---------- */
const HOMES = () => { const L = spots.doors.filter(d => d.kind === 'home' && abs(d.x) < 262 && abs(d.z) < 262); return [...Array(8)].map((_, i) => L[floor(L.length * (i + .35) / 8)]); };
export const TEAM = {
  heist: { n: 'The Great Cookie Heist', sub: 'The bank locked up Grandma Pearl\'s secret recipe', d: 'Case the bank, split up for gear, fool the alarm, crack the vault and get away.', ic: 'cookie', pay: 150, par: 420, st: [
    { t: 'Take sneaky photos of the bank', at: () => [[5, 11], [5, -11], [17, 3]].map(([f, s], i) => out(...front('bank', f, s), ['Take photos of the camera', 'Take photos of the vent', 'Take photos of the front door'][i], 'gadget')) },
    { t: 'Split up and grab the gear', say: 'Five things, five shops. Split up!', at: () => [at('costume', 'Grab the fake moustaches', 'wig', { car: 1 }), at('gadgets', 'Grab the vault listener', 'gadget', { car: 1 }), at('toys', 'Grab a decoy duck', 'duckie', { car: 1 }), at('market', 'Grab snacks for the guard', 'donut', { car: 1 }), at('laundry', 'Grab five guard uniforms', 'towel', { car: 1 })] },
    { t: 'Everyone meet at the bank', k: 'meet', r: 11, at: () => [out(...front('bank', 7, 0))] },
    { t: 'Stand on both alarm plates at once', k: 'plate', say: 'Inside! The alarm only sleeps while both plates are pressed.', at: () => [[-8, 5.4], [8, 5.4]].map(([x, z]) => out(RX + x, z, '', null, { rm: room('bank') })) },
    { t: 'Crack the three vault dials', say: 'Through the back. Three dials.', at: () => [-7, -4.6, -2.2].map((x, i) => out(RX + x, -5.4, `Crack dial ${i + 1}`, 'key', { rm: room('bank'), game: 'dial' })) },
    { t: 'Grab every cookie tin', say: 'It is not money in there. It is COOKIES.', at: () => [[-9.5, -3.4], [-6.6, -3.2], [-2, -3.4], [1.4, -3.4], [6.6, -3.6], [-7, 3.6], [7, 3.6], [0, 6.4]].map(([x, z]) => out(RX + x, z, 'Grab a cookie tin', 'cookie', { rm: room('bank'), r: 1.7 })) },
    { t: 'Get everyone to Grandma Pearl\'s porch', say: 'The alarm! RUN! Over the bridge to Maple Hollow!', k: 'meet', r: 16, heat: 3, at: () => [out(-404, -84)] }] },
  louvre: { n: 'The Louvre Job', sub: 'They borrowed your great great grandma in 1911. Borrow her back', d: 'Fly to Croissant City, case the Louvre, split up for gear, dodge the lasers, swap the Mona Gator and run for the river boat. Good alone, better with a crew.', ic: 'poster', pay: 250, par: 540, st: [
    { t: 'Everybody meet Colette at the glass pyramid', k: 'meet', r: 46, say: 'Not in Croissant City yet? Take a plane from the airport.', at: () => [CC(-5, 146)] },
    { t: 'Take very normal tourist photos', say: 'You are a tourist. You are just a tourist.', at: () => [[17, 134, 'Take a photo of the pyramid'], [0, 98, 'Take a photo of the big clock'], [-38, 126, 'Take a photo of the guard door'], [38, 126, 'Take a photo of the roof']].map(([x, z, l]) => CC(x, z, l, 'gadget')) },
    { t: 'Split up and get the gear', say: 'Over the bridge! Five things, five shops.', at: () => [[24, 6.6, 'Get a disguise beret', 'cap'], [41, 6.6, 'Get a hollow baguette', 'baguette'], [12, 24.4, 'Get a copy of the Mona Gator', 'poster'], [-23, 6.6, 'Get the worst cheese they have', 'fancy'], [-94, 12.6, 'Get macarons for the guards', 'macaron']].map(q => CC(...q, { car: 1 })) },
    { t: 'Everybody meet at the pyramid door', k: 'meet', r: 9, at: () => [CC(0, 140)] },
    { t: 'Stand on both alarm plates at once', k: 'plate', say: 'Inside! The alarm only sleeps while both plates are pressed.', at: () => [[-26, -14], [22, 9.6]].map(([x, z]) => out(RX + x, z, '', null, { rm: 1000 })) },
    { t: 'Get past the lasers and open her glass case', say: 'Wait for the gap. Then GO.', at: () => [20.6, 22, 23.4].map((x, i) => out(RX + x, -15.6, `Crack lock ${i + 1}`, 'key', { rm: 1000, game: 'dial', r: 1.6 })) },
    { t: 'Swap the paintings', say: 'Gently. She is a hundred and twenty years old. She bites.', at: () => [[20.4, 'Lift her off the hook'], [22, 'Hang up the copy'], [23.6, 'Roll her up inside the baguette']].map(([x, l], i) => out(RX + x, -15.6, l, ['poster', 'poster', 'baguette'][i], { rm: 1000, r: 1.5 })) },
    { t: 'Get everybody to the river boat', k: 'meet', r: 9, say: 'Walk. Act natural. ...They saw you. RUN!', at: () => [CC(24, 42)] }] },
  duck: { n: 'The Big Quack', sub: 'The parade duck is loose. It is forty feet tall', d: 'Chase a giant runaway balloon, grab the ropes, haul it down and walk it home.', ic: 'duckie', pay: 130, par: 400, prop: 'duck', st: [
    { t: 'Find ropes and a very big pump', at: () => [at('fire', 'Borrow the fire hose', 'parcel', { car: 1 }), at('gym', 'Borrow the climbing rope', 'towel', { car: 1 }), at('toys', 'Borrow the balloon pump', 'gadget', { car: 1 })] },
    { t: 'Grab the ropes under the duck', k: 'move', say: 'It is over the city! Look up. Follow the marker.', at: () => [0, 1, 2, 3].map(i => out(0, 0, 'Grab a rope', null, { car: 1, r: 7, dx: [-2, 2, -2, 2][i], dz: [-2, -2, 2, 2][i] })) },
    { t: 'PULL! Everybody pull', k: 'sum', need: 7, say: 'Got it! Now heave!', at: s => [out(...s.a, 'Pull the rope', null, { r: 9 })] },
    { t: 'Walk the duck home to the park fountain', k: 'meet', r: 13, at: () => [out(spots.fountain[0], spots.fountain[2] + 9)] },
    { t: 'Tie it down', at: () => [0, 1, 2, 3, 4].map(i => out(spots.fountain[0] + sin(i * 1.257) * 11, spots.fountain[2] + cos(i * 1.257) * 11, 'Tie a good knot', 'parcel')) }] },
  rescue: { n: 'Operation Fluffy', sub: 'Critter Control took five animals. Take them back', d: 'Find the key cards, fool the gate, hold the switches, free the animals and drive them to the farm.', ic: 'key', pay: 140, par: 420, st: [
    { t: 'Find the three key cards by the docks', at: () => [corner(6, 1), corner(6, 4), corner(7, 5)].map(p => out(...p, 'Pocket a key card', 'key', { car: 1 })) },
    { t: 'Beat both gate locks', at: () => [-3, 3].map(s => out(...front('hq', 4, s), 'Hack the gate lock', 'gadget', { game: 'simon' })) },
    { t: 'Hold down the switches together', k: 'plate', at: () => [[8, -9], [8, 0], [8, 9]].map(([f, s]) => out(...front('hq', f, s))) },
    { t: 'Open the five cages', free: 1, at: () => (spots.cages.length ? spots.cages.slice(0, 5) : []).map(c => out(c[0], c[1] + 1.2, 'Open the cage', 'key')) },
    { t: 'Everyone to Bea\'s Farm with the animals', k: 'meet', r: 17, heat: 2, say: 'The vans are coming! Drive!', at: () => [out(-396, -8)] },
    { t: 'Settle the animals in', at: () => [[-398, -2], [-390, -4], [-392, -14], [-402, -14]].map(p => out(...p, 'Give them a snack', 'apple')) }] },
  pizza: { n: 'Pizza Panic', sub: 'Eight pizzas, three minutes, one hungry whale', d: 'Gather ingredients, toss the dough, race pizzas across the city, then deal with the last customer.', ic: 'pizza', pay: 140, par: 480, st: [
    { t: 'Collect the ingredients', at: () => [at('market', 'Grab the tomatoes', 'apple', { car: 1 }), at('museum', 'Borrow some very old cheese', 'pie', { car: 1 }), at('candy', 'Grab the secret ingredient', 'candy', { car: 1 }), at('aquarium', 'Ask politely for anchovies', 'sardine', { car: 1 })] },
    { t: 'Meet at the Noodle King. He has the oven', k: 'meet', r: 10, at: () => [out(spots.noodle.x, spots.noodle.z + 5)] },
    { t: 'Toss the dough', at: () => [-3, 0, 3].map(s => out(spots.noodle.x + s, spots.noodle.z + 5, 'Toss the dough', 'pizza', { game: 'simon' })) },
    { t: 'Deliver the pizzas', time: 180, say: 'Eight pizzas! Three minutes! GO!', at: () => HOMES().map(d => out(d.x + d.nx * 2, d.z + d.nz * 2, 'Deliver a pizza', 'pizza', { car: 1, r: 5 })) },
    { t: 'Feed the whale at the end of the pier', k: 'sum', need: 5, prop: 'whale', say: 'One more order. Big customer. End of the pier.', at: () => [out(96, 335, 'Throw a pizza to the whale', 'pizza', { r: 8 })] }] }
};
/* ---------- the competitions ---------- */
const sec = v => v >= 999 ? 'Did not finish' : `${v.toFixed(1)}s`;
export const GAMES = {
  kart: { n: 'Go-kart race', d: 'Two laps of the Raceway.', ic: 'trophy', lo: 1, max: 170, f: sec, go: (i, cb, solo) => kartCo(i, cb, solo), live: () => [kartLive(), v => `${round(v * 100)}%`] },
  ski: { n: 'Ski race', d: 'Slalom down Mount Yep. Missed gates cost two seconds.', ic: 'boot', lo: 1, max: 110, f: sec, go: (i, cb) => skiCo(i, cb), live: () => [G.race ? G.race.i / 20 : 0, v => `Gate ${round(v * 20)}`] },
  bowl: { n: 'Bowling', d: 'Four frames. Most pins wins.', ic: 'soda', max: 150, f: v => `${v} pins`, go: (i, cb) => bowl(cb), live: () => [G.mini?.s?.sc || 0, v => `${v} pins`] },
  darts: { n: 'Darts', d: 'Nine darts. Highest score wins.', ic: 'donut', max: 130, f: v => `${v} points`, go: (i, cb) => dartboard(cb), live: () => [G.mini?.s?.sc || 0, v => `${v} points`] },
  hoops: { n: 'Basketball shootout', d: 'Sixty seconds at Sandy Hoops. Most points wins.', ic: 'soda', max: 85, f: v => `${v} points`, go: (i, cb) => startSport('hoops', cb), live: () => [G.sport?.sc || 0, v => `${v} points`] },
  homer: { n: 'Home run derby', d: 'Ten pitches. Homers count four, long hits one or two.', ic: 'trophy', max: 130, f: v => `${v} points`, go: (i, cb) => startSport('base', cb), live: () => [G.sport?.pts || 0, v => `${v} points`] },
  tennis: { n: 'Tennis', d: 'Ten points each against Topspin Tim. Win the most.', ic: 'trophy', max: 220, f: v => `${v} of 10`, go: (i, cb) => startSport('tennis', cb), live: () => [G.sport?.won || 0, v => `${v} won`] },
  golf: { n: 'Golf', d: 'Three holes by the water. Fewest strokes wins.', ic: 'trophy', lo: 1, max: 420, f: v => v >= 99 ? 'Did not finish' : `${v} strokes`, go: (i, cb) => startSport('golf', cb), live: () => [G.sport ? G.sport.i || 0 : 0, v => `Hole ${v + 1}`] },
  flush: { n: 'Big Flush', d: 'Down the super slide. Most diamonds wins.', ic: 'ruby', max: 70, f: v => `${v} diamonds`, go: (i, cb) => { P.in = 'sewer'; startFlush(r => { P.in = false; warp(-64, 80); cb(r.n); }); }, live: () => [G.slide?.flush ? G.slide.n || 0 : 0, v => `${v} diamonds`] }
};
const CUP = ['kart', 'ski', 'bowl', 'darts'], PTS = [5, 3, 2, 1, 1, 1, 1, 1], defOf = k => TEAM[k] || GAMES[k] || (k === 'cup' ? { n: 'The Grand Tournament', d: 'Karts, skis, bowling and darts, one after the other. Points for every round.', ic: 'trophy' } : null), rounds = k => k === 'cup' ? CUP : [k];
/* ---------- the session ---------- */
let s = null, acts = [], objs = [], prop = null, flock = [], no = new Set(), key = '', beams = [], lastU = -1; const _v = new THREE.Vector3();
export const session = () => s, myId = () => crew.net?.id || 'me', num = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0;
export const coOut = () => s ? { i: s.id, h: s.host ? 1 : 0, k: s.k, p: s.ph, st: s.st, c: round(s.c * 10) / 10, v: s.u, n: s.n, q: s.sc, f: s.f, rs: s.host ? s.rs : 0, pt: s.host ? s.pt : 0, a: s.a, tt: round(s.tt) } : null;
export const coClean = q => q && typeof q === 'object' && /^[a-z0-9]{4,12}$/.test(q.i) && defOf(String(q.k)) ? { i: q.i, h: !!q.h, k: String(q.k), p: ['lobby', 'go', 'res', 'end'].includes(q.p) ? q.p : 'lobby', st: floor(num(q.st, 0, 12)), c: num(q.c, 0, 1e5), v: floor(num(q.v, 0, 2 ** 30)), n: floor(num(q.n, 0, 999)), q: num(q.q, 0, 1e5), f: q.f === null || q.f === undefined ? null : num(q.f, 0, 1e5), rs: Array.isArray(q.rs) ? q.rs.slice(0, 8).map(r => [String(r?.[0]).slice(0, 60), num(r?.[1], 0, 1e5), num(r?.[2], 0, 9)]) : null, pt: q.pt && typeof q.pt === 'object' ? Object.fromEntries(Object.entries(q.pt).slice(0, 8).map(([k, v]) => [k.slice(0, 60), num(v, 0, 99)])) : null, a: Array.isArray(q.a) ? [num(q.a[0], -500, 500), num(q.a[1], -500, 500)] : null, tt: num(q.tt, 0, 1e5) } : null;
const team = () => s ? [...crew.peers.values()].filter(p => p.s.co && p.s.co.i === s.id) : [], here = () => team().filter(p => p.s.co.st === s.st && p.s.co.p === s.ph), size = () => team().length + 1, nameOf = id => id === myId() ? heroName() : crew.peers.get(id)?.s.n || 'Somebody';
const isGame = () => s && !TEAM[s.k], game = () => GAMES[rounds(s.k)[s.st]], stage = () => TEAM[s.k]?.st[s.st], pop = u => { let n = 0; for (; u; u &= u - 1) n++; return n; };
function busy() { return G.cell ? 'Get out of jail first.' : G.mission && !s ? 'Finish your story mission first.' : G.state === 'dialog' ? 'Finish talking first.' : ''; }
export function begin(k) { const w = busy(); if (w) { toast(w, 1); return; } if (s) leave(1); s = fresh(random().toString(36).slice(2, 10).padEnd(6, 'x'), k); s.host = true; if (crew.net && crew.peers.size) { paint(); openIt(); toast('Your crew can see the invite. Start when everybody is in.'); } else go(); }
const fresh = (id, k) => ({ id, k, host: false, ph: 'lobby', st: 0, c: 0, u: 0, n: 0, sc: 0, f: null, rs: null, pt: null, a: null, tt: 0, lost: 0, hold: 0 });
export function join(p) { const x = p.s.co, w = busy(); if (!x) return; if (w) { toast(w, 1); return; } if (s) leave(1); s = fresh(x.i, x.k); s.ph = 'lobby'; SFX.win(); inv.style.display = 'none'; if (x.p === 'lobby') { paint(); openIt(); } else toast(`You joined ${defOf(x.k).n}!`); }
export function leave(quiet) { if (!s) return; stopGame(); const n = defOf(s.k).n; s = null; tidy(1); board(); if (G.mission?.co) { G.mission = null; G.acts = []; G.obj = null; } if (!quiet) toast(`You left ${n}.`); if (!$('#co').classList.contains('hide')) paint(); }
function go() { s.ph = 'go'; s.st = 0; s.c = 0; s.pt = {}; s.tt = 0; enterStage(); }
function free() { // drop whatever you were doing
  if (G.state === 'mini') closeMini(); if (G.state === 'menu') closeSheets(); if (P.ride) hopOut(); endTaxi(); endJob(); if (P.doing) P.doing = null; G.golf = null; sportEnd(1); P.hide = null;
}
function outside() { free(); if (P.car) exitCar(true); if (G.ski) takeOff(1); G.slide = G.chair = G.wheel = null; if (P.in === 'room') leaveRoom(); P.in = false; G.room = null; if (G.heat) clearHeat('Time out. The chase waits for no game, but it waits for this one.'); }
/* ---------- a new stage or round ---------- */
function tidy(all) { for (const o of objs) scene.remove(o.m); objs = []; acts = []; key = ''; lastU = -1; for (const b of beams) b.visible = false; if (all) { if (prop) scene.remove(prop.m); prop = null; for (const p of flock) p.drop(); flock = []; } }
function enterStage() {
  tidy(); Object.assign(s, { u: 0, n: 0, sc: 0, f: null, hold: 0, ran: 0, spots: null, heated: 0, left: 0 }); if ($('#co') && !$('#co').classList.contains('hide')) closeSheets(); if (isGame()) { const g = game(); outside(); banner(g.n, s.k === 'cup' ? `Round ${s.st + 1} of ${CUP.length}. ${g.d}` : g.d, 2200); SFX.ding(); return; }
  const D = TEAM[s.k], T = stage(); if (!T) return; if (s.st === 0) { free(); G.offers = []; G.offer = null; banner(D.n, D.sub, 3000); SFX.win(); } else { SFX.ding(); banner(T.t, T.say || '', 2600); }
  s.spots = T.at(s).map(q => { if (q.rm === undefined) { const p = { x: q.x, z: q.z }, y = groundH(q.x, q.z, 3); pushOut(p, .5, y + .5, y + 1.6); q.x = p.x; q.z = p.z; q.y = groundH(p.x, p.z, 3); } else q.y = 0; return q; });
  s.spots.forEach((q, i) => { let m = null; if (T.k === 'plate') { m = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, .14, 36), new THREE.MeshBasicMaterial({ color: '#ff5b4a' })); } else if (q.k) { m = itemMesh(q.k, 2.6); } if (m) { m.visible = false; scene.add(m); objs.push({ m, i, plate: T.k === 'plate' }); } });
  if (D.prop === 'duck' && !prop) { const m = new THREE.Mesh(duckGeo(), M.char); m.scale.setScalar(13); m.castShadow = true; const L = new THREE.Group(); for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1, 8).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: '#fff4e0' })); r.position.set(x, 1, z); L.add(r); } const g = new THREE.Group(); g.add(m, L); scene.add(g); prop = { m: g, L, y: 34, k: 'duck' }; }
  if (T.prop === 'whale') { const m = new THREE.Mesh(whaleGeo(), M.char); m.scale.setScalar(4.2); m.position.set(100, -3, 352); m.rotation.y = PI; scene.add(m); prop = { m, k: 'whale' }; }
}
/* ---------- finishing one thing ---------- */
function did(i) { const T = stage(), q = s?.spots?.[i]; if (!T || !q || s.u >> i & 1) return; s.u |= 1 << i; s.mine = (s.mine || 0) + 1; SFX.coin(); G.coins += 3; burst(P.x, P.y + 1.4, P.z, 22, POP, .13, 5, 4); if (T.free && flock.length < 5) { const p = new Pet(['corgi', 'beagle', 'poodle', 'dachs', 'husky'][i % 5], q.x, q.z, q.y).into(scene); p.say(); flock.push(p); toast('Free! It is following you.'); } }
function use(i) { const q = s.spots[i], T = stage(); if (T.k === 'sum') { s.n++; SFX.land(); G.shake = .12; if (T.prop === 'whale') SFX.splash(); return; } if (q.game) { const id = s.id + s.st; MINI[q.game](q.l, ok => { if (ok && s && s.id + s.st === id) did(i); }); return; } did(i); }
const inRoom = q => P.in === 'room' && !(G.room.fl) && G.room.door.i === q.rm, okHere = q => q.rm === undefined ? !P.in : inRoom(q);
const near = (p, q, r) => (q.rm === undefined ? !p.l : p.l === 'r' + q.rm) && hypot(p.x - q.x, p.z - q.z) < r, me = () => ({ x: P.x, z: P.z, l: P.in ? (P.in === 'room' && !G.room.fl ? 'r' + G.room.door.i : '?') : '' }), all = () => [me(), ...team().map(p => ({ x: p.x, z: p.z, l: p.s.l }))];
/* ---------- every frame ---------- */
export function coTick(dt) {
  invite(); if (!s) return; const T0 = team(), H = T0.find(p => p.s.co.h);
  if (!s.host) { // do what the organizer says
    if (!H) { s.lost += dt; if (s.lost > 5) { const L = [myId(), ...T0.map(p => p.id)].sort(); if (s.ph === 'lobby' || L[0] !== myId() && s.lost > 12) { toast('The organizer left.'); return leave(1); } if (L[0] === myId()) { s.host = true; s.pt ||= {}; toast('You are running this now.'); } } }
    else { s.lost = 0; const h = H.s.co, mv = h.st !== s.st || h.p !== s.ph; s.rs = h.rs; s.pt = h.pt; s.a = h.a || s.a; s.tt = h.tt; if (abs(h.c - s.c) > .7 || mv) s.c = h.c; if (mv) { const was = s.ph; s.ph = h.p; s.st = h.st; if (h.p === 'go') enterStage(); else if (h.p === 'res') results(); else if (h.p === 'end') return finish(was); } }
  }
  if (s.ph === 'lobby') { if (!$('#co').classList.contains('hide') && (s.pt0 = (s.pt0 || 0) + dt) > .5) { s.pt0 = 0; paint(); } G.mission && G.mission.co && (G.mission = null); return; }
  s.c += dt; s.tt += dt; if (s.ph === 'end') { if (s.host && s.c > 4) { s = null; board(); } return; }
  if (!G.api || !G.mission) G.api = { ...(G.api || {}), kill: [] }; G.mission = { n: defOf(s.k).n, co: 1, pay: 0, quiet: 1 }; G.offers = []; G.offer = null; for (const p of here()) s.u |= p.s.co.v;
  isGame() ? gameTick(dt) : teamTick(dt); if (s && (s.bt = (s.bt || 0) - dt) < 0) { s.bt = .25; board(); }
}
function teamTick(dt) {
  const T = stage(); if (!T || !s.spots) return; if (T.heat && !s.heated && !P.in) { s.heated = 1; addHeat(T.heat, 1); } if (G.cell && !s.celled) { s.celled = 1; toast('Your crew can slip you a file at the police station.'); } if (!G.cell) s.celled = 0;
  const A = all(), need = T.k === 'plate' ? min(s.spots.length, A.length) : 0; let on = new Set(), n = 0, tot = s.spots.length, line = T.t, done = false;
  if (T.k === 'move') { const [x, z] = drift(s.c); s.spots.forEach(q => { q.x = x + q.dx; q.z = z + q.dz; q.y = 0; }); tot = min(4, A.length + 1); }
  if (T.k === 'plate') { for (const p of A) s.spots.forEach((q, i) => near(p, q, 1.9) && on.add(i)); n = on.size; tot = need; s.hold = n >= need ? s.hold + dt : 0; line += n >= need ? `  Hold it... ${ceil(max(0, 2.5 - s.hold))}` : ''; done = s.hold > 2.5; }
  else if (T.k === 'meet') { n = A.filter(p => near(p, s.spots[0], T.r)).length; tot = A.length; done = n >= tot; }
  else if (T.k === 'sum') { n = s.n + here().reduce((a, p) => a + p.s.co.n, 0); tot = T.need * A.length; done = n >= tot; }
  else { n = pop(s.u); done = n >= tot; } if (T.time) { const l = max(0, T.time - s.c); line += `  ${floor(l / 60)}:${String(floor(l % 60)).padStart(2, '0')}`; if (l <= 0) done = true; }
  s.prog = [min(n, tot), tot];
  // what you can press E on, rebuilt only when something changes
  const k = s.st + '|' + s.u + '|' + (P.in ? P.in + (G.room?.door?.i ?? '') + (G.room?.fl || 0) : 'o'); if (k !== key) { key = k; acts = T.k === 'meet' || T.k === 'plate' ? [] : s.spots.map((q, i) => T.k !== 'sum' && s.u >> i & 1 || !okHere(q) ? null : { x: q.x, z: q.z, r: q.r || 2.6, label: q.l, car: q.car, q, fn: () => use(i) }).filter(Boolean); if (T.k !== 'sum' && lastU >= 0 && pop(s.u) > lastU && !s.just) toast(`${pop(s.u)} of ${tot}`); lastU = pop(s.u); }
  if (T.k === 'move') for (const a of acts) { a.x = a.q.x; a.z = a.q.z; } G.acts = acts;
  // the closest thing left to do
  let b = null, bd = 1e9; s.spots.forEach((q, i) => { if (T.k !== 'sum' && T.k !== 'meet' && (T.k === 'plate' ? on.has(i) && hypot(q.x - P.x, q.z - P.z) > 2 : s.u >> i & 1)) return; const d = q.rm !== undefined && !inRoom(q) ? 5e3 : hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; b = q; } });
  const D = b && b.rm !== undefined && !inRoom(b) ? DR(b.rm) : null, tg = D ? { x: D.x, z: D.z } : b; G.obj = { title: TEAM[s.k].n, t: `${line}  ${T.k === 'sum' ? '' : `${min(n, tot)}/${tot}`}`, ...(tg && !(P.in && !D) ? { x: tg.x, z: tg.z, r: 4 } : {}) };
  // markers: beams outdoors, spinning things up close
  let bi = 0; if (!P.in) s.spots.forEach((q, i) => { const w = q.rm !== undefined ? DR(q.rm) : q; if (T.k === 'move' && i || q.rm !== undefined && i || T.k !== 'sum' && T.k !== 'meet' && T.k !== 'plate' && s.u >> i & 1) return; const m = beams[bi] ||= mkBeam(); bi++; m.visible = true; const d = hypot(w.x - P.x, w.z - P.z), r = clamp(d / 60, .5, 3.4); m.position.set(w.x, (w.y || 0) - .5, w.z); m.scale.set(T.k === 'meet' ? T.r * .9 : r, T.k === 'meet' ? .25 : 1, T.k === 'meet' ? T.r * .9 : r); m.material.opacity = (d < 5 && T.k !== 'meet' ? .1 : .3) + sin(G.t * 3 + i) * .05; }); for (; bi < beams.length; bi++) beams[bi].visible = false;
  for (const o of objs) { const q = s.spots[o.i], v = okHere(q) && (o.plate || !(s.u >> o.i & 1)); o.m.visible = v; if (!v) continue; if (o.plate) { o.m.position.set(q.x, q.y + (on.has(o.i) ? .03 : .1), q.z); o.m.material.color.set(on.has(o.i) ? '#6fe04a' : '#ff5b4a'); } else { o.m.position.set(q.x, q.y + 1.5 + sin(G.t * 2.6 + o.i) * .14, q.z); o.m.rotation.y = G.t * 1.8; } }
  if (prop) { prop.m.visible = !P.in; if (prop.k === 'duck') { const st = s.st, [x, z] = st < 2 ? drift(s.c) : st === 2 ? s.a || [0, 0] : [prop.m.position.x, prop.m.position.z]; if (st === 3) { const cx = A.filter(p => !p.l), ax = cx.reduce((a, p) => a + p.x, 0) / (cx.length || 1), az = cx.reduce((a, p) => a + p.z, 0) / (cx.length || 1); prop.m.position.x = damp(prop.m.position.x, ax, 1.4, dt); prop.m.position.z = damp(prop.m.position.z, az, 1.4, dt); } else if (st > 3) { prop.m.position.x = damp(x, spots.fountain[0], 2, dt); prop.m.position.z = damp(z, spots.fountain[2], 2, dt); } else { prop.m.position.x = x; prop.m.position.z = z; } prop.y = damp(prop.y, st < 2 ? 30 : st === 2 ? 30 - 16 * n / tot : st === 3 ? 15 : 9, 2, dt); prop.m.position.y = prop.y + sin(G.t * 1.2) * .7; prop.m.rotation.y = G.t * .15; prop.L.children.forEach(r => { r.scale.y = max(1, prop.y - .5); }); } else { prop.m.position.y = -3.2 + sin(G.t * 1.4) * .5; prop.m.rotation.x = -.12 + sin(G.t * 1.4) * .06; } }
  let t = { x: P.x, z: P.z }; for (const p of flock) { if (P.in) { p.root.visible = false; continue; } p.root.visible = !P.car || P.car.S.L > 0; const d = hypot(t.x - p.x, t.z - p.z); if (d > 40) { p.x = t.x - 2; p.z = t.z - 2; p.y = P.y; } if (P.car) { const i = flock.indexOf(p), c = P.car; p.x = c.x - sin(c.h) * (.2 + i * .5) + cos(c.h) * (i % 2 ? .5 : -.5); p.z = c.z - cos(c.h) * (.2 + i * .5) - sin(c.h) * (i % 2 ? .5 : -.5); p.y = c.y + (c.S.hr || 1) + .02; p.h = c.h; p.v = 0; p.pose(dt); continue; } if (d > 1.5) p.go(t.x, t.z, min(9, (d - 1.2) * 4 + 1), dt); else p.v *= .8; p.ground(dt, P.y); p.pose(dt); t = p; }
  if (s.host && done) { if (T.k === 'move') s.a = drift(s.c).map(v => round(v * 10) / 10); s.st++; s.c = 0; if (s.st >= TEAM[s.k].st.length) { s.st--; s.ph = 'end'; finish('go'); } else enterStage(); }
}
const mkBeam = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 44, 24, 1, true).translate(0, 22, 0), new THREE.MeshBasicMaterial({ color: '#ffc53d', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.frustumCulled = false; scene.add(m); return m; };
export const coDots = put => { if (!s || s.ph !== 'go' || !s.spots || isGame()) return; const T = stage(); s.spots.forEach((q, i) => { if (T.k === 'move' && i || T.k !== 'sum' && T.k !== 'meet' && T.k !== 'plate' && s.u >> i & 1) return; const w = q.rm !== undefined ? DR(q.rm) : q; if (q.rm === undefined || !i) put(w.x, w.z); }); };
/* ---------- competitions ---------- */
function gameTick(dt) {
  const g = game(); G.acts = [];
  if (s.ph === 'res') { if (s.host && s.c > 8) { if (s.st + 1 < rounds(s.k).length) { s.st++; s.c = 0; s.ph = 'go'; s.rs = null; enterStage(); } else { s.ph = 'end'; s.c = 0; finish('res'); } } return; }
  if (!s.ran) { G.obj = { title: g.n, t: `Get ready... ${max(1, ceil(3.2 - s.c))}` }; if (s.c > 3.2) { s.ran = 1; const id = s.id + s.st, L = [myId(), ...team().map(p => p.id)].sort(); G.obj = null; g.go(L.indexOf(myId()), v => { if (!s || s.id + s.st !== id || s.f !== null) return; s.f = v === null ? g.lo ? 9999 : 0 : round(v * 10) / 10; s.ftoast = 1; SFX.ding(); if (size() > 1) toast(`${g.f(s.f)}. Waiting for the others...`); }, size() === 1); } return; }
  if (s.f === null) { const [v] = g.live(); s.sc = round(v * 1000) / 1000; if (g === GAMES.kart && !G.krace || g === GAMES.ski && !G.race && s.c > 4) s.f = 9999; }
  if (!s.host) return; const L = [[myId(), s.f], ...here().map(p => [p.id, p.s.co.f])], late = team().length - here().length, any = L.some(q => q[1] !== null); if (any) s.left += dt;
  if (L.every(q => q[1] !== null) && (!late || s.left > 6) || s.left > 50 || s.c > g.max + 6) { const R = L.map(([id, f]) => [id, f ?? (g.lo ? 9999 : crew.peers.get(id)?.s.co?.q || s.sc || 0)]).sort((a, b) => g.lo ? a[1] - b[1] : b[1] - a[1]); let pl = 0; s.pt ||= {}; s.rs = R.map(([id, v], i) => { if (!i || R[i - 1][1] !== v) pl = i; const p = v >= 9999 ? 0 : PTS[pl]; s.pt[id] = (s.pt[id] || 0) + p; return [id, v, p]; }); s.ph = 'res'; s.c = 0; results(); }
}
function stopGame() { if (!s || !isGame()) return; if (G.state === 'mini') closeMini(); if (G.krace) kartCo(null); if (G.race) takeOff(1); if (G.slide?.flush) { G.slide = null; if (P.in === 'sewer') { P.in = false; warp(-64, 80); } } }
function results() { const g = game(), R = s.rs || []; stopGame(); if (P.car?.S.kart) { const c = P.car; exitCar(true); delCar(c); } const i = R.findIndex(r => r[0] === myId()); if (i < 0) return; const tie = R.filter(r => r[1] === R[0][1]).length > 1; banner(R[0][0] === myId() && !tie ? 'You win!' : `${nameOf(R[0][0])} wins!`, R.slice(0, 3).map((r, i) => `${i + 1}. ${nameOf(r[0])}  ${g.f(r[1])}`).join('     '), 6000); if (R[0][0] === myId()) { SFX.win(); burst(P.x, P.y + 2.4, P.z, 70, POP, .16, 8, 8); } else SFX.clear(); board(); }
/* ---------- the end ---------- */
function finish(was) {
  const D = defOf(s.k), g = isGame(); G.gm ||= {}; G.gm[s.k] = (G.gm[s.k] || 0) + 1; if (g) { const P0 = Object.entries(s.pt || {}).sort((a, b) => b[1] - a[1]), pl = P0.findIndex(p => p[0] === myId()), pay = [60, 35, 20][pl] || 10, x = s.k === 'cup' ? 3 : 1; if (size() > 1 || s.k === 'cup') { if (!pl) G.gw = (G.gw || 0) + 1; G.coins += pay * x; if (s.k === 'cup' && !pl) giveEvent('cup'); if (s.k === 'cup') banner(pl ? `${nameOf(P0[0][0])} takes the cup!` : 'TOURNAMENT CHAMPION!', P0.slice(0, 4).map((p, i) => `${i + 1}. ${nameOf(p[0])}  ${p[1]} points`).join('     '), 7000); toast(`+$${pay * x}`); SFX.win(); } }
  else { const T = round(s.tt), fast = T < D.par, pay = D.pay + (fast ? 50 : 0); G.coins += pay; if (G.heat) clearHeat('Got away clean!'); banner('Mission complete!', `${D.n} in ${floor(T / 60)}:${String(T % 60).padStart(2, '0')}${fast ? ', so fast! Bonus $50.' : '.'}  +$${pay}`, 6000); SFX.win(); for (let i = 0; i < 3; i++) burst(P.x + (i - 1) * 2, P.y + 2.6, P.z, 50, POP, .16, 8, 8); if (s.k === 'louvre') toast('Great great grandma is on the wall of your lair. She looks pleased.'); if (s.k === 'heist') giveEvent('heist'); if (s.k === 'heist') toast('The recipe says: "Buy cookies. Put them on a nice plate."'); }
  tidy(1); G.mission = null; G.acts = []; G.obj = null; save(); if (s.host) { s.ph = 'end'; s.c = 0; } else s = null; board();
}
/* ---------- two little brain teasers ---------- */
const MINI = {
  dial(title, cb) { // stop the needle in the green, three times
    const m = { a: 0, v: 2.1, g: random() * 6.28, w: .52, n: 0, t: 0, fx: 0 }, hit = () => { if (m.n > 2) return closeMini(); const d = abs(Math.atan2(sin(m.a - m.g), cos(m.a - m.g))); if (d < m.w / 2 + .05) { m.n++; m.v = -m.v * 1.22; m.g += 1.7 + random() * 2.4; m.w *= .86; SFX.clank(); if (m.n > 2) { SFX.win(); setTimeout(() => G.mini === m && closeMini(), 700); } } else { m.fx = .35; SFX.blip(.5); m.n = max(0, m.n - 1); } }; m.key = k => ['KeyE', 'Space', 'Enter'].includes(k) && hit(); m.tap = hit; m.end = () => { G.mini = null; cb(m.n > 2); };
    m.step = (dt, g) => { m.a += m.v * dt * (m.n > 2 ? 0 : 1); m.fx -= dt; g.fillStyle = '#2f6f5a'; g.fillRect(0, 0, 640, 380); g.save(); g.translate(320, 190); for (const [r, c] of [[158, '#2a2438'], [150, '#c9d2dc'], [112, '#8a96a8'], [96, '#dfe5ec']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } g.strokeStyle = '#6fe04a'; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 130, m.g - m.w / 2, m.g + m.w / 2); g.stroke(); g.strokeStyle = '#2a2438'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { const a = i * PI / 20; g.beginPath(); g.moveTo(cos(a) * 116, sin(a) * 116); g.lineTo(cos(a) * (i % 5 ? 124 : 134), sin(a) * (i % 5 ? 124 : 134)); g.stroke(); } g.rotate(m.a); rrc(g, 20, -6, 128, 12, 6, m.fx > 0 ? '#ff3b30' : '#ff8a2a'); g.restore(); for (let i = 0; i < 3; i++) { g.fillStyle = i < m.n ? '#6fe04a' : '#1d4a3c'; g.beginPath(); g.arc(560, 120 + i * 60, 20, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a2438'; g.stroke(); } txt(g, m.n > 2 ? 'Click! Open.' : 'Stop it in the green', 320, 372, 22, '#fff'); };
    openMini(m, title, 'Press E or tap when the needle is in the green. Three clicks opens it.');
  },
  simon(title, cb) { // watch the arrows, then play them back
    const A = [['KeyW', 'ArrowUp', 320, 78, '#ff5b4a', 0], ['KeyD', 'ArrowRight', 440, 190, '#ffc53d', 1], ['KeyS', 'ArrowDown', 320, 302, '#4cc9b0', 2], ['KeyA', 'ArrowLeft', 200, 190, '#7aa8f0', 3]], m = { q: [0, 1, 2].map(() => floor(random() * 4)), i: 0, t: -.7, show: 1, lit: -1, lt: 0, n: 0, bad: 0 };
    const press = k => { if (m.n > 2) return closeMini(); if (m.show || k < 0) return; m.lit = k; m.lt = .22; if (k === m.q[m.i]) { SFX.note([523, 659, 784, 988][k]); if (++m.i >= m.q.length) { m.n++; if (m.n > 2) { SFX.win(); setTimeout(() => G.mini === m && closeMini(), 700); } else { m.q.push(floor(random() * 4)); m.show = 1; m.t = -.9; m.i = 0; } } } else { SFX.blip(.4); m.bad = .5; m.show = 1; m.t = -1; m.i = 0; } }; m.key = k => press(A.findIndex(a => a[0] === k || a[1] === k)); m.tap = (x, y) => press(A.findIndex(a => hypot(a[2] - x, a[3] - y) < 58)); m.end = () => { G.mini = null; cb(m.n > 2); };
    m.step = (dt, g) => { m.t += dt; m.lt -= dt; m.bad -= dt; if (m.lt < 0) m.lit = -1; if (m.show && m.n < 3) { const k = floor(m.t / .55); if (k >= m.q.length) { m.show = 0; m.i = 0; } else if (m.t > 0 && m.t % .55 < .38) { if (m.lit !== m.q[k] || m.sk !== k) { m.sk = k; SFX.note([523, 659, 784, 988][m.q[k]]); } m.lit = m.q[k]; m.lt = .1; } } g.fillStyle = m.bad > 0 ? '#8a2f3a' : '#22346a'; g.fillRect(0, 0, 640, 380); for (const [, , x, y, c, i] of A) { const on = m.lit === i; g.globalAlpha = on ? 1 : .55; rrc(g, x - 52, y - 52, 104, 104, 26, c, on ? 8 : 4); g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(i * PI / 2); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -28); g.lineTo(26, 14); g.lineTo(-26, 14); g.fill(); g.restore(); } for (let i = 0; i < 3; i++) { g.fillStyle = i < m.n ? '#6fe04a' : '#14204a'; g.beginPath(); g.arc(580, 130 + i * 56, 17, 0, 7); g.fill(); } txt(g, m.n > 2 ? 'Done!' : m.show ? 'Watch' : 'Your turn', 90, 200, 28, '#fff'); };
    openMini(m, title, 'Watch the arrows, then play them back with W A S D, the arrow keys, or by tapping.');
  }
};
/* ---------- the scoreboard on the screen ---------- */
const bd = document.createElement('div'); bd.id = 'cob'; document.body.append(bd); let bk = '';
function board() {
  if (!s || s.ph === 'lobby' || s.ph === 'end' || G.state === 'title') { if (bk) { bk = ''; bd.textContent = ''; bd.style.display = 'none'; } return; } const g = isGame() ? game() : null, L = [[myId(), s.f, s.sc, 1], ...team().map(p => [p.id, p.s.co.st === s.st ? p.s.co.f : null, p.s.co.st === s.st ? p.s.co.q : 0, p.s.co.st === s.st])]; let rows, head;
  if (g) { if (L.length < 2 && s.k !== 'cup') { bd.style.display = 'none'; bk = ''; return; } const lv = g.live()[1]; head = s.k === 'cup' ? `Round ${s.st + 1}: ${g.n}` : g.n; if (s.ph === 'res' && s.rs) rows = s.rs.map(r => [r[0], g.f(r[1]) + (s.k === 'cup' ? `  +${r[2]}` : '')]); else rows = L.sort((a, b) => (b[1] !== null) - (a[1] !== null) || (a[1] !== null ? g.lo ? a[1] - b[1] : b[1] - a[1] : b[2] - a[2])).map(q => [q[0], q[1] !== null ? g.f(q[1]) : lv(q[2])]); if (s.k === 'cup') rows = rows.map(([id, t]) => [id, t, s.pt?.[id] || 0]); }
  else { if (L.length < 2) { bd.style.display = 'none'; bk = ''; return; } head = `Stage ${s.st + 1} of ${TEAM[s.k].st.length}`; rows = L.map(q => { const p = crew.peers.get(q[0]); return [q[0], !p ? 'you' : p.s.j ? 'in jail' : p.s.l !== me().l ? p.s.l ? 'indoors' : 'outside' : `${round(hypot(p.x - P.x, p.z - P.z))} m`]; }); }
  const k = head + JSON.stringify(rows); if (k === bk) return; bk = k; bd.textContent = ''; bd.style.display = 'block'; const h = document.createElement('b'); h.textContent = head; bd.append(h); rows.forEach(([id, t, pt], i) => { const r = document.createElement('div'), c = document.createElement('i'), n = document.createElement('span'), v = document.createElement('em'); c.style.background = pcol(id); c.textContent = g ? i + 1 : ''; n.textContent = nameOf(id); v.textContent = t; r.append(c, n, v); if (pt !== undefined) { const q = document.createElement('u'); q.textContent = pt; r.append(q); } if (id === myId()) r.className = 'me'; bd.append(r); });
}
/* ---------- the invite and the menu ---------- */
const inv = document.createElement('div'); inv.id = 'coi'; inv.style.display = 'none'; document.body.append(inv); let ik = '', ask = null;
function invite() { const p = !s && crew.net && G.state === 'play' ? [...crew.peers.values()].find(p => p.s.co && p.s.co.h && !no.has(p.s.co.i) && (p.s.co.p === 'lobby' || p.s.co.p === 'go')) : null; ask = p || null; const k = p ? p.id + p.s.co.i + p.s.co.p : ''; if (k === ik) return; ik = k; inv.style.display = p ? '' : 'none'; if (!p) return; inv.textContent = ''; const t = document.createElement('p'), y = document.createElement('button'), n = document.createElement('button'), b = document.createElement('b'); b.textContent = defOf(p.s.co.k).n; t.append(`${p.s.n} ${p.s.co.p === 'lobby' ? 'wants to play' : 'is playing'} `, b); y.textContent = G.touch ? 'Join' : 'Join (U)'; n.textContent = 'Not now'; n.className = 'no'; y.onclick = () => join(p); n.onclick = () => { no.add(p.s.co.i); inv.style.display = 'none'; }; inv.append(t, y, n); SFX.ding(); }
export const coKey = () => { if (ask) join(ask); };
const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
function openIt() { if (G.state !== 'menu') openSheet('co'); else if ($('#co').classList.contains('hide')) { closeSheets(); openSheet('co'); } }
export function openCo() { if (G.state !== 'play' && G.state !== 'menu') return; paint(); openIt(); }
function paint() {
  const b = $('#cobd'); b.textContent = ''; const btn = (t, f, c) => { const q = el('button', t, c); q.onclick = f; return q; };
  if (s) { const D = defOf(s.k); b.append(el('h3', D.n), el('p', D.d)); const u = el('div', '', 'cot'); for (const id of [myId(), ...team().map(p => p.id)]) { const r = el('span', nameOf(id) + (id === myId() ? ' (you)' : '')); r.style.setProperty('--c', pcol(id)); u.append(r); } b.append(u); const w = [...crew.peers.values()].filter(p => !team().includes(p)); if (s.ph === 'lobby') { if (w.length) b.append(el('p', `Still deciding: ${w.map(p => p.s.n).join(', ')}`, 'cnote')); b.append(s.host ? btn(size() > 1 ? `Start with ${size()} players` : 'Start without them', go, 'jump') : el('p', 'Waiting for the organizer to press start.')); } b.append(btn(s.ph === 'lobby' ? 'Never mind' : 'Leave this', () => { leave(); closeSheets(); }, 'alt')); return; }
  b.append(el('p', crew.net && crew.peers.size ? 'Pick something. Everybody in your crew gets an invite.' : 'These work alone too, but they are much better with friends. Use Play together in the menu to start a crew.'));
  const list = (h, L) => { b.append(el('h3', h)); const g = el('div', '', 'cog'); for (const k of L) { const D = defOf(k), q = btn('', () => begin(k)); const m = document.createElement('img'); m.alt = ''; m.src = G.thumb(D.ic); q.append(m, el('b', D.n), el('small', D.d)); if (G.gm?.[k]) q.append(el('em', `Played ${G.gm[k]} time${G.gm[k] > 1 ? 's' : ''}`)); g.append(q); } b.append(g); }; list('Group missions', Object.keys(TEAM)); list('Competitions', ['cup', ...Object.keys(GAMES)]);
}
