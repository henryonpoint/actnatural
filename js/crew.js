// Playing with friends: who is in the crew, drawing them, riding together, the shared safe, quick phrases and jail rescues.
import { BOARDS, peerBoard } from './skate.js';
import { visitOut, visitClean, visitTick, homeTag } from './visit.js';
import { mayorOut, mayorClean } from './mayor.js';
import { give, held, letGo } from './hand.js';
import { edible } from './food.js';
import { choices } from './items.js';
import { skyOut, makePlane } from './airport.js';
import { posseOut, posseClean, posseDraw, posseDrop, posseCars, posseSlap, posseHit } from './posse.js';
import { FW, lightAt } from './boom.js';
import * as THREE from 'three';
import { connect, inClaude } from './net.js';
import { spots, groundH, pushOut } from './city.js';
import { tidyDress } from './clothes.js';
import { CARS, FITS, makeCar, makeHero, animGator, SEAT } from './models.js';
import { HEROES, heroName } from './heroes.js';
import { S as SFX } from './audio.js';
import { G, $, P, scene, cars, toast, banner, save, burst, openSheet, closeSheets, clamp, wrap, damp } from './main.js';
import { mkCar, delCar, warp, exitCar, leaveRoom } from './play.js';
import { FOOD } from './fun.js';
import { onSafe, applySafe } from './safe.js';
import { poseAt } from './doing.js';
import { startJam } from './crewroom.js';
import { release } from './world.js';
import { coOut, coClean, leave as leaveCo, openCo } from './co.js';
import { dropBeacon, follow } from './beacon.js';
import { craneOut, craneClean, hearBoxes } from './crane.js';
import { cardOut, cardClean, hearCard } from './cards.js';
import { onStrip } from './airport.js';
import { smash, setTell, scrape, sweep } from './smash.js';
import { gush, explode } from './chaos.js';
import { knock } from './island.js';
import { tidyK, dress, partsTick } from './carparts.js';
import { putOn } from './custom.js';
import { PHRASES, balloon, popB, place, clean as tidy, logChat, wireChat, canType } from './chat.js';
const { sin, cos, abs, min, max, hypot, PI, round, floor, random } = Math, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ', r2 = v => round(v * 100) / 100;
export const crew = { net: null, lead: false, code: '', peers: new Map(), busy: '' }; G.crew = crew;
export const SAY = PHRASES; const muted = new Set();
let ev = [], en = 0, timer = 0, since = 0; const wait = new Map(), done = new Map();
const loc = () => P.in === true ? 'L' : P.in === 'sewer' ? 'S' : P.in ? (G.room?.FL?.l[G.room.FL.g + G.room.fl]?.sh ? 't' + G.room.door.b.id : 'r' + (G.room?.door.i ?? 0)) + (G.room?.fl ? ':' + G.room.fl : '') + homeTag() : '';
export const leader = () => crew.lead || !crew.net ? null : [...crew.peers.values()].find(p => p.s.lead) || null;
/* ---------- what I tell everyone, about 12 times a second ---------- */
function mine() {
  const c = P.car, on = G.state !== 'title'; const s = { v: 1, sk: G.skate ? G.skate.k : '', n: heroName().slice(0, 14), k: G.hero || G.look, f: G.fit, d: G.dress || {}, p: [P.x, P.y, P.z, wrap(P.h)].map(r2), m: [P.vx, P.vz].map(r2), a: [P.on ? 1 : 0, P.swim ? 1 : 0, P.sneak || P.crawl ? 1 : 0, P.run ? 1 : 0, P.glide ? 1 : 0, P.dead ? 1 : 0, P.whip > 0 ? 1 : 0, P.dance > 0 ? 1 : 0, P.hide || !on ? 1 : 0], l: loc(), b: r2(G.snacks.length / G.cap), bi: G.snacks.slice(-2), c: c ? [c.type, c.g.userData.col, r2(c.rp), r2(c.tz || 0), r2(c.st), c.on ? 1 : 0, c.g.userData.k || 0] : null, j: G.cell ? 1 : 0, w: G.heat, rd: P.ride || null, co: coOut(), cd: cardOut(), cn: craneOut(), px: posseOut(), mv: mayorOut(), pl: skyOut(), av: G.av || null, ...(crew.net ? visitOut() : {}), e: ev, en, lead: crew.lead ? since : 0, o: P.doing ? P.doing.item && P.doing.t > P.doing.showAt ? 'show' : P.doing.k : G.slide ? G.slide.pose : '' };
  if (crew.lead) { s.cm = (G.chat || 'on') === 'on' ? 0 : 1; s.safe = G.safe || { coins: 0, items: [] }; s.day = r2(G.day * 10) / 10; } return s;
}
const tell = (k, to, o = {}) => { ev.push({ i: ++en, k, to: to || '', ...o }); if (ev.length > 8) ev.shift(); send(); }, send = () => crew.net && crew.net.set(mine());
setTimeout(() => setTell((i, p, d) => { if (crew.net) tell('bonk', '', { w: i, p: p.map(r2), d: d.map(r2) }); }), 0);
/* ---------- what they tell me. Never trusted: everything is checked ---------- */
const num = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0, col = v => /^#[0-9a-f]{3,6}$/i.test(v) ? v : '#ff5b4a', arr = v => Array.isArray(v) ? v : [];
function clean(q) {
  const pl = Array.isArray(q.pl) ? q.pl.map(v => num(v, -90, 90)) : null, p = arr(q.p), m = pl ? [pl[2], pl[3]] : arr(q.m), c = arr(q.c); return { pl, av: q.av ? String(q.av).slice(0, 40) : null, sk: Object.hasOwn(BOARDS, q.sk || '') ? q.sk : '', n: tidy(q.n || 'Friend').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14).replace(/^(.)/u, '$1\u2060') || 'Friend', k: Object.hasOwn(HEROES, q.k) ? q.k : 'gator', f: Object.hasOwn(FITS, q.f) ? q.f : 'hoodie', d: tidyDress(q.d), x: num(p[0], -950, 1400), y: num(p[1], -20, 900), z: num(p[2], -13500, 6200), h: num(p[3], -9, 9), vx: num(m[0], -80, 80), vz: num(m[1], -80, 80), a: arr(q.a), l: String(q.l || '').slice(0, 16), b: num(q.b, 0, 1), bi: arr(q.bi).filter(k => Object.hasOwn(FOOD, k)).slice(0, 2), c: Object.hasOwn(CARS, c[0] || '') ? { t: c[0], col: col(c[1]), rp: num(c[2], -2, 2), tz: num(c[3], -2, 2), st: num(c[4], -1, 1), on: !!c[5], k: tidyK(c[6]) } : null, j: !!q.j, cm: !!q.cm, w: num(q.w, 0, 5), rd: q.rd ? String(q.rd) : null, lead: num(q.lead, 0, 1e15), safe: q.safe && { coins: floor(num(q.safe.coins, 0, 1e9)), items: arr(q.safe.items).filter(k => Object.hasOwn(FOOD, k)).slice(0, 40) }, day: num(q.day, 0, 1), e: arr(q.e).slice(-8), co: coClean(q.co), cd: cardClean(q.cd), cn: craneClean(q.cn), px: posseClean(q.px), mv: mayorClean(q.mv), ...visitClean(q), en: num(q.en, 0, 1e9), o: String(q.o || '').slice(0, 9) };
}
let shown = '';
function hear(M) {
  for (const [id, p] of crew.peers) if (!M.has(id)) { toast(`${p.s.n} left the crew`); drop(p); crew.peers.delete(id); if (P.ride === id) hopOut(); }
  for (const [id, raw] of M) { let p = crew.peers.get(id); const s = clean(raw); if (!p) { if (crew.peers.size > 10) continue; p = { id, s, x: s.x, y: s.y, z: s.z, h: s.h, t: 0, last: s.en, jl: '' }; crew.peers.set(id, p); toast(`${s.n} the ${HEROES[s.k].n.toLowerCase().replace(/^./, c => c + '\u2060')} joined the crew!`); SFX.win(); } const js = s.safe && JSON.stringify(s.safe); p.s = s; p.at = performance.now(); if (js && js !== p.jl) { p.jl = js; onSafe(); } for (const e of s.e) if (e && e.i > p.last) { p.last = e.i; if (!e.to || e.to === crew.net?.id) act(p, e); } }
  if (meet && G.state === 'play' && crew.net) { const L = leader(); if (L && !L.s.a[8] && !G.cell) { meet = 0; if (!P.in && !L.s.l && !L.s.c) beside(L); } }
  if (crew.net && !crew.lead) { const L = leader(); if (L) crew.lost = 0; else if (!crew.lost) crew.lost = performance.now(); if (L && !G.mission && L.s.day && abs(L.s.day - G.day) > .03) G.day = L.s.day; } if (!$('#crew').classList.contains('hide')) { const k = [crew.code, crew.lead, ...[...crew.peers].map(([i, p]) => [i, p.s.n, p.s.k, !!p.s.lead, p.s.j])].join('|'); if (k !== shown) { shown = k; paint(); } } else shown = ''; // only redraw when something changed, or the buttons vanish from under your finger
}
const NC = ['#ffc93d', '#ff9ac0', '#8fd8ff', '#c9a8ff', '#ffb27a', '#7ff0c8']; function hearChat(p, t) { if (G.chat === 'off' || muted.has(p.id)) return; bubble(p, t); SFX.blip(1.3); logChat(p.s.n, t, NC[[...crew.peers.keys()].indexOf(p.id) % 6]); }
function act(p, e) {
  if (e.k === 'say' && SAY[e.w]) hearChat(p, SAY[e.w]); else if (e.k === 'chat' && canType()) { const t = tidy(e.t); if (t && !(p.ct0 > performance.now())) { p.ct0 = performance.now() + 350; hearChat(p, t); } }
  else if (e.k === 'food') { const k = String(e.w || ''), ok = Object.hasOwn(FOOD, k) && edible(k) && !G.cell && G.state !== 'title' ? 1 : null; if (ok) { give(k, `A present from ${p.s.n}.`); SFX.win(); toast(`${p.s.n} gave you a ${FOOD[k][0]}!`); burst(P.x, P.y + 1.8, P.z, 14, ['#ff5b8a', '#ffd23f'], .12, 2, 3); } tell('ok', p.id, { r: num(e.r, 0, 1e10), v: ok }); }
  else if (e.k === 'cuff') posseHit(e.w, p);
  else if (e.k === 'bonk' && p.s.pl && num(e.w, -999, 999) < 0 && Array.isArray(e.p) && Array.isArray(e.d)) { const w = Math.round(num(e.w, -999, -1)), [x, y, z] = [0, 1, 2].map(i => num(e.p[i], -14000, 7000)), a = num(e.d[0], -80, 80), b = num(e.d[1], -80, 80), now = performance.now(); if ((p.bang ||= []).filter(t => t > now - 1000).length > 5) return; p.bang = [...p.bang.filter(t => t > now - 1000), now]; if (w === -1) gush(x, z, a, b); else if (w === -2) explode(x, num(y, -10, 400), z, 5, { far: 1 }); else if (w <= -10) knock(-10 - w, a, b, num(y, -10, 400), 1); }
  else if (e.k === 'bonk' && p.s.pl && Array.isArray(e.p) && Array.isArray(e.d) && !(p.bonk > performance.now())) { p.bonk = performance.now() + 350; smash(floor(num(e.w, 0, 999)), ...e.p.map(v => num(v, -1300, 1300)).slice(0, 3), num(e.d[0], -80, 80), num(e.d[1], -80, 80), 1); }
  else if (e.k === 'slap' && !P.car && !P.ride && !G.cell && p.vis && hypot(p.x - P.x, p.z - P.z) < 6) { Object.assign(P, { stun: .6, vx: num(e.x, -1, 1) * 9, vz: num(e.z, -1, 1) * 9, vy: 5, on: false }); SFX.slap(); G.shake = .2; toast(`${p.s.n} slapped you!`); }
  else if (e.k === 'fw' && Object.hasOwn(FW, String(e.w)) && Array.isArray(e.p) && !(p.fw0 > performance.now())) { p.fw0 = performance.now() + 400; const [x, y, z] = e.p.map(v => num(v, -1300, 6200)); if (hypot(x - p.x, z - p.z) < 30) lightAt(e.w, x, y, z, 1); }
  else if (e.k === 'free' && G.cell) { release(0); banner('Sprung!', `${p.s.n} slipped you a file.`, 3400); }
  else if (e.k === 'card') hearCard(p, e.d); else if (e.k === 'boxes') hearBoxes(e.d);
  else if (e.k === 'jam' && loc() === 'L') startJam(e.w, p.s.n);
  else if (e.k === 'safe' && crew.lead) { const key = p.id + e.r; if (!done.has(key)) { if (done.size > 200) done.clear(); done.set(key, applySafe(e.o)); } tell('ok', p.id, { r: e.r, v: done.get(key) }); }
  else if (e.k === 'ok' && wait.has(e.r)) { const w = wait.get(e.r); wait.delete(e.r); clearTimeout(w.t); w.f(e.v ?? null); }
}
export const tellFw = (w, x, y, z) => { if (crew.net) tell('fw', null, { w, p: [r2(x), r2(y), r2(z)] }); };
export const tellBoxes = d => { if (crew.net) tell('boxes', null, { d }); };
export const tellCard = (to, d) => { if (crew.net) tell('card', to, { d }); };
export const sendJam = n => { if (crew.net) tell('jam', '', { w: n }); };
// ask the leader's safe to do something; answers null if it did not happen
export const askSafe = o => new Promise(f => { const L = leader(); if (!L) return f(null); const r = Math.floor(random() * 1e9); wait.set(r, { f, t: setTimeout(() => { wait.delete(r); f(null); }, 8000) }); tell('safe', L.id, { r, o }); });
/* ---------- sharing food ---------- */
// it leaves your paws first, and comes back if your friend never got it
function hand(p, k, paw) { if (paw) { if (held() !== k) return; letGo(); } else { const i = G.snacks.indexOf(k); if (i < 0) return; G.snacks.splice(i, 1); } const r = floor(random() * 1e9), n = p.s.n, back = () => { paw ? give(k) : G.snacks.push(k); toast(`${n} could not take it. You still have your ${FOOD[k][0]}.`, 1); save(); }; wait.set(r, { f: v => { if (v) { toast(`You gave ${n} a ${FOOD[k][0]}. Good friend.`); burst(p.x, p.y + 1.8, p.z, 14, ['#ff5b8a', '#ffd23f'], .12, 2, 3); SFX.coin(); G.shared = (G.shared || 0) + 1; save(); } else back(); }, t: setTimeout(() => { wait.delete(r); back(); }, 6000) }); tell('food', p.id, { r, w: k }); SFX.grab(); save(); }
function pickFood(p) { const L = [...new Set(G.snacks.filter(edible))]; if (L.length === 1) return hand(p, L[0]); choices(`Food for ${p.s.n}`, 'What are you sharing?', L.slice(0, 12).map(k => { const c = G.snacks.filter(q => q === k).length; return [FOOD[k][0][0].toUpperCase() + FOOD[k][0].slice(1), () => hand(p, k), c > 1 ? `You have ${c}` : '']; })); }
/* ---------- drawing friends ---------- */
function label(t, big) { const c = document.createElement('canvas'), g = c.getContext('2d'), f = big ? '600 60px Lexend, sans-serif' : '600 44px Lexend, sans-serif'; g.font = f; const w = Math.ceil(g.measureText(t).width) + 48, h = big ? 100 : 72; c.width = w; c.height = h; g.font = f; g.fillStyle = big ? '#fff' : 'rgba(20,38,43,.82)'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 30); g.fill(); g.fillStyle = big ? '#14262b' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 3); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, fog: false, depthTest: false, transparent: true })); s.renderOrder = 9; s.userData.k = [w / h * (big ? .6 : .36), big ? .6 : .36]; scene.add(s); return s; }
const kill = s => { if (!s) return; s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); };
function bubble(p, t) { popB(p.b); p.b = balloon(t); p.bt = Math.min(7, 2.6 + t.length * .06); }
function drop(p) { p.pl?.removeFromParent(); posseDrop(p); p.skM?.removeFromParent(); dropBeacon(p); p.R?.root.removeFromParent(); p.car?.g.removeFromParent(); kill(p.nm); popB(p.b); }
const openTop = S => !!(S.bike || S.kart || S.boat || S.fly);
const near = (p, t) => cars.filter(c => c !== P.car && c.type === t && c.mode !== 'cop' && c.mode !== 'ai' && hypot(c.x - p.x, c.z - p.z) < 15).sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0];
export function crewDraw(dt) {
  if (me.b) { me.bt -= dt; const s = me.b; if (me.bt <= 0) { popB(s); me.b = null; } else { place(s, P.x, P.y + 2.4, P.z); } } visitTick(); if (!crew.net) return; const L = loc(), cam = G.cam.position;
  for (const p of crew.peers.values()) {
    const s = p.s, age = min(.4, (performance.now() - p.at) / 1000), tx = s.x + s.vx * age, tz = s.z + s.vz * age; if (hypot(tx - p.x, tz - p.z) > 22 || p.l !== s.l) { p.x = tx; p.z = tz; p.y = s.y; p.h = s.h; } p.l = s.l; p.x = damp(p.x, tx, 13, dt); p.z = damp(p.z, tz, 13, dt); p.y = damp(p.y, s.y, 13, dt); p.h += wrap(s.h - p.h) * (1 - Math.exp(-13 * dt));
    if (!p.R || p.k !== s.k) { p.R?.root.removeFromParent(); p.R = makeHero(p.k = s.k); p.R.root.scale.set(...p.R.HX.size); } { const dk = s.f + JSON.stringify(s.d); if (p.dk !== dk || p.dr !== p.R) { p.dk = dk; p.dr = p.R; p.R.wear(s.f, s.d); } } if (!p.nm || p.nt !== s.n) { kill(p.nm); p.nm = label(p.nt = s.n); }
    const want = s.c ? s.c.t + s.c.col + (s.c.k ? JSON.stringify(s.c.k) : '') : ''; if (p.ct !== want) { const was = p.car; if (was) { was.g.removeFromParent(); if (!s.l) { const c = mkCar(was.type, p.x, p.z, was.h, 'loose'); putOn(c, was.col, was.k); c.y = p.y; if (was.S.fly || was.S.boat) c.keep = 1; } } p.car = null; if (s.c) { const q = near(p, s.c.t); if (q) delCar(q); const g = makeCar(s.c.t, s.c.col); if (s.c.k) dress(g, s.c.t, s.c.k); scene.add(g); p.car = { g, S: CARS[s.c.t], type: s.c.t, col: s.c.col, k: s.c.k, spin: 0, rs: 26, rot: 0, h: p.h, rp: 0, tz: 0, x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, v: 0 }; } p.ct = want; }
    const vis = p.vis = s.l === L && G.state !== 'title', host = s.rd && (s.rd === crew.net.id ? { car: P.car, me: 1 } : crew.peers.get(s.rd)), r = p.R.root, sp = hypot(s.vx, s.vz); p.t += dt * (s.a[3] ? 15.5 : min(13, sp * 2.05)); p.wh = max(0, s.a[6] && !p.w0 ? 1 : (p.wh || 0) - dt / .42); p.w0 = s.a[6];
    if (s.pl && !p.pl) scene.add(p.pl = makePlane(0)); if (p.pl) { p.pl.visible = !!s.pl && vis; if (s.pl) { p.pl.position.set(p.x, p.y, p.z); p.pl.rotation.set(-damp(-p.pl.rotation.x, s.pl[0], 8, dt), p.h, damp(p.pl.rotation.z, s.pl[1], 8, dt), 'YXZ'); } }
    if (p.car) { const c = p.car, u = c.g.userData, v = s.vx * sin(p.h) + s.vz * cos(p.h); Object.assign(c, { x: p.x, y: p.y, z: p.z, h: p.h, vx: s.vx, vz: s.vz, v, on: s.c?.on, st: s.c?.st || 0 }); c.rp = damp(c.rp, s.c?.rp || 0, 10, dt); c.tz = damp(c.tz, s.c?.tz || 0, 10, dt); c.g.visible = vis; c.g.position.set(p.x, p.y, p.z); c.g.rotation.set(c.rp, p.h, c.tz, 'YXZ'); c.spin += v * dt / c.S.wr; u.wheels.forEach(([h, w, fr]) => { if (fr) h.rotation.y = c.st * .5; w.rotation.x = c.spin; }); if (u.spin?.length && vis) partsTick(c, dt, G.t); if (u.rotor) { c.rot += c.rs * dt; u.rotor.rotation.y = c.rot; u.tail.rotation.x = c.rot * 1.7; } sit(p.R, c, 0, dt, vis); }
    else if (host?.car) sit(p.R, host.car, 1, dt, vis);
    else { if (r.parent !== scene) { scene.add(r); r.scale.set(...p.R.HX.size); r.rotation.set(0, 0, 0); } r.visible = vis && !s.a[8] && !s.rd && !s.pl; r.position.set(p.x, p.y, p.z); r.rotation.y = p.h; if (r.visible) p.R.setBag(s.b, s.bi), p.ot = s.o && s.o === p.o0 ? p.ot + dt : 0, p.o0 = s.o, animGator(p.R, { act: s.o && !['run', 'dance'].includes(s.o) ? poseAt(s.o, p.ot, Math.min(1, p.ot / 1.8)) : null, v: sp, run: s.a[3] && s.a[0], sneak: s.a[2] && s.a[0], air: !s.a[0] && !s.a[1], swim: s.a[1], whip: p.wh, glide: s.a[4], flap: 0, dead: s.a[5], dance: s.a[7] || s.o === 'dance', t: p.t, scared: s.w > 0, ski: s.sk ? { k: 'board', vx: s.vx, vz: s.vz, on: s.a[0] } : null }, dt); peerBoard(p, r); }
    if (s.pl && p.pl && dt) { const q = p.pl.position, v = hypot(s.vx, s.vz); if (v > 9 && !onStrip(q.x, q.z)) { sweep({ x: q.x, y: q.y, z: q.z, vx: s.vx, vz: s.vz, n: s.n }, 1); const g = groundH(q.x, q.z, q.y + 3); if (v > 20 && g > -.6 && q.y - g < .5) scrape(p, q.x, g, q.z, s.vx, s.vz, dt); } }
    posseDraw(p, vis, dt);
    const top = p.y + (s.pl ? 7 : p.car ? p.car.S.hr + 1.1 : 2.55), d = hypot(p.x - cam.x, p.z - cam.z), z = clamp(d / 9, 1, 9), A = p.nm, on = vis && !s.rd && !(s.a[8] && !p.car); A.visible = on && d < 260; A.position.set(p.x, top + z * .1, p.z); A.scale.set(A.userData.k[0] * z, A.userData.k[1] * z, 1); if (p.b) { p.bt -= dt; if (p.bt <= 0) { popB(p.b); p.b = null; } else { place(p.b, p.x, top + z * .3, p.z, vis); } }
  }
}
function sit(R, c, side, dt, vis) { const r = R.root, S = c.S, b = c.g.userData.body, [x, y, z] = SEAT(S); if (r.parent !== b) b.add(r); r.position.set(side && !S.bike && !S.ski ? .62 : x, y, z - (side ? (S.bike || S.ski ? .5 : S.fly ? .1 : .25) : 0)); r.rotation.set(0, 0, 0); r.scale.set(...R.HX.size).multiplyScalar(.82); r.visible = vis && openTop(S); if (r.visible) animGator(R, { drive: !side && S.pose || 1, v: 0, t: 0, look: 0, scared: 0 }, dt); }
/* ---------- playing together ---------- */
export const rideCar = () => P.ride ? crew.peers.get(P.ride)?.car || null : null;
export function hopOut() { const c = rideCar(); P.ride = null; P.hide = null; if (c) warp(c.x + cos(c.h) * (c.S.W / 2 + .8), c.z - sin(c.h) * (c.S.W / 2 + .8), c.y + .3); else { P.vx = P.vz = 0; P.on = false; } }
export function rideStep(dt) { const c = rideCar(), p = crew.peers.get(P.ride); if (!c || p.s.l) return hopOut(); Object.assign(P, { x: c.x, y: c.y, z: c.z, h: c.h, vx: c.vx, vz: c.vz, vy: 0, on: true, mv: false, run: false, swim: false }); }
export function rideDraw(R, dt) { const c = rideCar(); if (c) sit(R, c, 1, dt, true); return !!c; }
export function crewActs(o) {
  if (!crew.net) return; const L = loc(); if (!P.car && !P.ride) for (const p of crew.peers.values()) { if (p.s.l !== L || p.car || p.s.pl || p.s.a[8] || abs(p.y - P.y) > 2) continue; const k = held(), any = k || G.snacks.some(edible); if (any && hypot(p.x - P.x, p.z - P.z) < 2.2) o(p.x, p.z, k ? 2.2 : 9.5, k ? `Give ${p.s.n} the ${FOOD[k][0]}` : `Give ${p.s.n} some food`, () => k ? hand(p, k, 1) : pickFood(p)); } for (const p of crew.peers.values()) { if (p.s.l !== L) continue; if (p.car && !P.car && !p.s.l && abs(p.y - P.y) < 2.5) o(p.x, p.z, p.car.S.L / 2 + 2, `Ride with ${p.s.n}`, () => { P.ride = p.id; P.hide = { ride: 1 }; P.sneak = false; SFX.door(); toast(`Riding with ${p.s.n}. E to hop out`); }); }
  if (P.in === 'room' && G.room.kind === 'jail' && !G.cell) for (const p of crew.peers.values()) if (p.s.j && p.s.l === L) o(1300 - 1.6 + .9, 0, 2.6, `Slip ${p.s.n} a file`, () => { tell('free', p.id); SFX.grab(); toast(`You sprang ${p.s.n}!`); });
}
export function crewTick(dt) { // bump into friends' cars instead of ghosting through
  const c = P.car; if (!c || !crew.net) return; for (const p of crew.peers.values()) for (const q of [p.car, ...posseCars(p)]) { if (!q || p.s.l || abs(q.y - c.y) > 1.8) continue; let best = 0, nx = 0, nz = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const oa = a * (c.S.L - c.S.W) / 2, ob = b * (q.S.L - q.S.W) / 2, x = c.x + sin(c.h) * oa - q.x - sin(q.h) * ob, z = c.z + cos(c.h) * oa - q.z - cos(q.h) * ob, d = hypot(x, z) || .01, k = (c.S.W + q.S.W) / 2 - d; if (k > best) { best = k; nx = x / d; nz = z / d; } } if (!best) continue; c.x += nx * best * .6; c.z += nz * best * .6; const v = (c.vx - q.vx) * nx + (c.vz - q.vz) * nz; if (v < 0) { c.vx -= nx * v * .75; c.vz -= nz * v * .75; if (v < -4) { SFX.crash(min(.5, -v / 30)); G.shake = .2; } } }
}
export function crewSlap() { for (const p of crew.peers.values()) { if (posseSlap(p, i => tell('cuff', p.id, { w: i }))) { SFX.slap(); G.shake = .12; } const dx = p.x - P.x, dz = p.z - P.z, d = hypot(dx, dz) || 1; if (p.vis && !p.car && d < 2.5 && abs(p.y - P.y) < 1.6) { tell('slap', p.id, { x: r2(dx / d), z: r2(dz / d) }); SFX.slap(); G.shake = .12; } } }
const me = {}; let sayT = 0; export function speak(i) { if (!crew.net || !SAY[i] || sayT > performance.now()) return; sayT = performance.now() + 700; sendChat(SAY[i], i); logChat(heroName(), SAY[i], '#8fe05a'); }
function sendChat(t, i) { bubble(me, t); SFX.blip(1.1); if (!crew.net) return; i === undefined ? tell('chat', '', { t }) : tell('say', '', { w: i }); }
wireChat({ say: sendChat, on: () => !!crew.net, locked: () => { const L = leader(); return !!(L && L.s.cm); } });
/* ---------- the crew screen ---------- */
const newCode = () => { let c = ''; for (let i = 0; i < 5; i++) c += ABC[crypto.getRandomValues(new Uint32Array(1))[0] % ABC.length]; return c; }, KEY = 'act-natural-crew';
/* ---------- phones drop out all the time: a text arrives, somebody checks the code. Come straight back ---------- */
let again = null, hid = 0, lockW = null; const awake = async () => { try { if (G.touch && crew.net && !document.hidden) lockW = await navigator.wakeLock?.request('screen'); } catch { } };
async function comeBack(lead, why) {
  if (again) return; const code = crew.code; stop('', 1); again = { code }; toast('Getting your crew back...'); const mine = again;
  for (let i = 0; i < 10 && again === mine; i++) { if (i) await new Promise(r => setTimeout(r, 2500)); if (again !== mine) return; if (document.hidden) { i--; continue; } crew.busy = ''; await go(code, lead, 1); if (crew.net) { again = null; return; } }
  if (again === mine) { again = null; crew.err = ''; toast(why || 'The crew is gone. You can start a new one from the menu.', 1); onSafe(); paint(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = performance.now(); return; } awake(); if (crew.net && !inClaude() && hid && performance.now() - hid > 5000) { if (crew.lead) comeBack(true); else setTimeout(() => { if (crew.net && [...crew.peers.values()].every(p => performance.now() - p.at > 1800)) comeBack(false); }, 2200); } });
// the first time you see your friend, you turn up right beside them
let meet = 0; function beside(p) { const a = random() * 6.28; for (let i = 0; i < 12; i++) { const x = p.s.x + sin(a + i * .8) * 2.4, z = p.s.z + cos(a + i * .8) * 2.4, y = groundH(x, z, p.s.y + .6); if (abs(y - p.s.y) < 1.2 && !pushOut({ x, z }, .5, y + .5, y + 1.6)) { warp(x, z, y); P.h = Math.atan2(p.s.x - x, p.s.z - z); G.setCam(P.h, .22); return true; } } return false; }
export const goTo = p => { if (G.heat || G.mission && !G.mission.co || G.krace || G.race || G.cell || G.state !== 'play') { toast('Not right now.', 1); return; } if (p.s.l || p.s.c?.on && CARS[p.s.c.t].fly) { toast(`${p.s.n} is ${p.s.l === 'L' ? 'in the lair. Any manhole will take you there.' : p.s.l === 'S' ? 'down in the sewers. Go to the lair and climb into the tunnels.' : p.s.l ? 'indoors right now.' : 'flying. Good luck.'}`); return; } if (P.car) exitCar(true); if (P.in) { leaveRoom(); P.in = false; G.room = null; } if (beside(p)) { SFX.whip(); toast(`There is ${p.s.n}!`); } };
function stop(t, quiet) { if (crew.net) crew.net.leave(); crew.net = null; clearInterval(timer); if (P.ride) hopOut(); for (const p of crew.peers.values()) drop(p); crew.peers.clear(); for (const w of wait.values()) { clearTimeout(w.t); w.f(null); } wait.clear(); if (!quiet) again = null; if (t) toast(t, 1); onSafe(); if (!quiet) paint(); }
async function go(code, lead, back) {
  if (crew.busy) return; crew.err = ''; crew.busy = lead ? 'Starting your crew...' : 'Finding the crew...'; paint();
  try { let n; for (let i = 0; ; i++) try { crew.lead = lead; since = Date.now(); n = await connect(code, lead, M => { if (crew.net) hear(M); else first = M; }, w => { if (crew.net && !inClaude()) comeBack(lead, w); else stop(w); }); break; } catch (e) { if (!e.taken || i > (back ? 5 : 2)) throw e; if (back) await new Promise(r => setTimeout(r, 2500)); else code = newCode(); } crew.net = n; crew.code = code; ev = []; if (lead) try { localStorage.setItem(KEY, code); } catch { } clearInterval(timer); crew.lost = 0; timer = setInterval(() => { if (!crew.lead && crew.lost && performance.now() - crew.lost > 5000) return inClaude() ? stop('The leader closed the crew.') : comeBack(false, 'The leader closed the crew.'); send(); }, 80); send(); if (first) hear(first); first = null; onSafe(); toast(back ? 'Your crew is back.' : lead ? `Your crew code is ${code}` : 'You are in! The safe is shared now.'); awake(); if (!back) { meet = lead ? 0 : 1; if (!lead) setTimeout(startNow, 500); } }
  catch (e) { crew.err = e.message && e.message.length < 140 ? e.message : 'Could not connect. Try again.'; } crew.busy = ''; paint();
}
let first = null; const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
function paint() {
  const b = $('#crewb'), foc = document.activeElement?.id === 'ccode', val = $('#ccode')?.value || ''; b.textContent = ''; const btn = (t, f, c) => { const q = el('button', t, c); q.onclick = f; return q; };
  if (again) { b.append(el('p', 'Getting your crew back...', 'cbig'), btn('Never mind', () => { again = null; paint(); })); return; } if (crew.busy) { b.append(el('p', crew.busy, 'cbig')); return; }
  if (!crew.net) {
    if (inClaude()) { const W = el('div', '', 'cweb'), a = el('a', 'Open the web version', 'big'); a.href = WEB; a.target = '_blank'; a.rel = 'noopener'; W.append(el('h3', 'Playing with friends?'), el('p', 'Everyone opens the game at the same web address, then uses a code there. No account needed. Your saved game here does not move over.'), a, el('p', WEB.replace('https://', ''), 'curl')); b.append(W, el('p', 'The codes below only work between people playing inside Claude.', 'cnote')); }
    const A = el('div'), B = el('div'); A.append(el('h3', 'Start a crew'), el('p', 'You get a code. Friends type it in and land in your city.')); let my = ''; try { my = localStorage.getItem(KEY) || ''; } catch { } A.append(btn('Start', () => go(/^[A-Z]{5}$/.test(my) ? my : newCode(), true), 'big'));
    const i = el('input'); i.id = 'ccode'; i.maxLength = 5; i.placeholder = 'CODE'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Crew code'); i.value = val || (new URLSearchParams(location.search).get('crew') || '').toUpperCase().slice(0, 5); i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); }; const join = () => i.value.length === 5 ? go(i.value, false) : (crew.err = 'The code is five letters.', paint()); i.onkeydown = e => { if (e.key === 'Enter') join(); }; B.append(el('h3', 'Join a crew'), el('p', 'Ask your friend for their code.'), i, btn('Join', join, 'big')); const w = el('div', '', 'c2'); w.append(A, B); b.append(w); if (foc) i.focus(); if (crew.err) b.append(el('p', crew.err, 'cerr'));
    b.append(el('p', 'Together you see each other, ride in the same car or helicopter, share the leader\'s safe and spring each other from jail. There are group missions and competitions too. You can see the police chasing a friend, but they only want your friend. You can walk into the homes your friends bought. Story missions and townspeople stay your own.', 'cnote')); return;
  }
  if (G.back !== 'title') b.append(btn('Group missions and games', () => { closeSheets(); openCo(); }, 'jump')); b.append(el('p', crew.lead ? 'Your crew code' : 'Crew code', 'cl'), el('div', crew.code, 'ccode'), el('p', `Tell friends: open the game${inClaude() ? ' here in Claude' : ''}, press Play together, and type this code. Already playing? Press Friends at the top right.`), btn('Copy the code', async e => { const q = e.target; try { await navigator.clipboard.writeText(crew.code); q.textContent = 'Copied'; } catch { q.textContent = `It is ${crew.code}`; } })); if (G.back === 'title') b.append(btn('Start playing', startNow, 'jump')); if (!inClaude()) b.append(btn(G.touch && navigator.share ? 'Send an invite' : 'Copy invite link', async e => { const u = location.origin + location.pathname + '?crew=' + crew.code; if (G.touch && navigator.share) { try { await navigator.share({ title: 'Act Natural', text: `Join my crew in Act Natural. The code is ${crew.code}`, url: u }); } catch { } return; } try { await navigator.clipboard.writeText(u); e.target.textContent = 'Copied'; } catch { e.target.textContent = u; } }));
  const u = el('ul', '', 'cls'), row = (n, k, x) => { const l = el('li'); l.append(el('b', n), el('span', `${HEROES[k].n}${x ? ', ' + x : ''}`)); u.append(l); }; row(heroName() + ' (you)', G.hero || G.look, crew.lead ? 'leader' : ''); for (const p of crew.peers.values()) { row(p.s.n, p.s.k, p.s.lead ? 'leader' : p.s.j ? 'in jail' : ''); const m = btn(muted.has(p.id) ? 'Unmute' : 'Mute', () => { muted.has(p.id) ? muted.delete(p.id) : muted.add(p.id); paint(); }); m.style.minHeight = '34px'; if (G.back !== 'title') { const q = btn('Go to', () => { closeSheets(); goTo(p); }); q.style.minHeight = '34px'; u.lastChild.append(q); const f = btn('Guide me', () => { closeSheets(); follow(p); }); f.style.minHeight = '34px'; u.lastChild.append(f); } u.lastChild.append(m); } b.append(u); { const T = { on: 'Chat: everyone can type', phrases: 'Chat: set phrases only', off: 'Chat: off for you' }, m = btn(T[G.chat || 'on'], () => { G.chat = { on: 'phrases', phrases: 'off', off: 'on' }[G.chat || 'on']; G.chatShow?.(); save(); paint(); }); m.style.background = '#ffe6c2'; m.style.padding = '6px 18px'; b.append(m, el('p', crew.lead ? 'You lead this crew. If you pick set phrases only, nobody in it can type.' : 'Rude words, links and phone numbers are taken out for everyone.', 'cnote')); }
  if (crew.lead) b.append(el('p', 'If you switch apps for a moment, your crew waits and joins back up by itself.', 'cnote')); b.append(btn('Leave crew', () => stop('You left the crew'), 'alt'));
}
const WEB = 'https://henryonpoint.github.io/actnatural/';
const startNow = () => { if (G.state !== 'menu' || $('#crew').classList.contains('hide')) return; const t = G.back === 'title'; closeSheets(); if (t) $('#go').click(); };
// always on screen while you play: the way to invite friends, or the code to give them
export function codeTick() { const b = $('#frb'); if (!b) return; const t = crew.net && crew.code ? crew.code : ''; if (b.dataset.c === t) return; b.dataset.c = t; b.textContent = ''; if (t) b.append(el('span', 'Crew code'), el('b', t)); else b.textContent = 'Friends'; b.setAttribute('aria-label', t ? `Crew code ${t}. Open the crew page` : 'Play with friends'); const p = $('#crewp'); if (p) p.textContent = t ? `Crew code: ${t}` : 'Play together'; const u = $('#crewn'); if (u) { u.textContent = ''; const q = el('button', '', t ? 'on' : ''); q.append(el('b', t ? `Crew code: ${t}` : 'Play with friends'), el('span', t ? 'Friends press Play together and type this. Tap to copy it or invite somebody' : 'Get a code to share, or type in the code a friend gave you')); q.onclick = () => { closeSheets(); openCrew(); }; u.append(q); } }
export function openCrew(title) { if (title) G.back = 'title'; paint(); openSheet('crew'); }
if (new URLSearchParams(location.search).get('crew')) crew.invited = 1;
