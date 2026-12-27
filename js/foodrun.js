// The most important errand at any job: somebody is hungry. You get a list and some money, you go to a real restaurant, you order it, and you carry it back before it goes cold.
import * as THREE from 'three';
import { S as SFX } from './audio.js';
import { G, P, scene, toast, save, burst, PK, rr } from './main.js';
import { spots } from './city.js';
import { MENU } from './cafe.js';
import { FOOD } from './food.js';
import { choices } from './items.js';
import { npcSay } from './chat.js';
import { toon } from './toon.js';
const { hypot, min, max, round, sin, cos } = Math;
let F = null, bag = null, last = '';
export const foodRun = () => F, NAMES = ['Linda', 'Greg', 'Kevin', 'Dave', 'Priya', 'Bev', 'Omar', 'Tina', 'Walt', 'Rosa'];
const cost = q => max(q[2], FOOD[q[0]][1] + 1), low = t => /^(A|An|The|One|Some) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t, shuffle = L => L.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), left = () => F.who.filter(w => !w.got), list = L => L.map(w => `${w.nm}: ${w.n}`).join('. ');
/* ---------- somebody is hungry ---------- */
// o: door (where you work), room, n people, names, alive() while the job lasts, done(quality, tip), hand 'desks' or 'boss'
export function startRun(o) {
  const D = o.door, L = spots.doors.filter(d => d.kind === 'cafe' && MENU[d.name] && d !== D && d.name !== D.name && !(d.y > 1.2) && hypot(d.x - D.x, d.z - D.z) > 16).sort((a, b) => hypot(a.x - D.x, a.z - D.z) - hypot(b.x - D.x, b.z - D.z)), near = L.filter(d => hypot(d.x - D.x, d.z - D.z) < 190); if (!L.length) return false;
  const fresh = (near.length ? near : L.slice(0, 1)).filter((d, i, a) => a.length < 2 || d.name !== last), to = PK(fresh); last = to.name; const items = shuffle(MENU[to.name].m.flatMap(q => q[1])).slice(0, o.n), names = shuffle(o.names || NAMES), who = items.map((q, i) => ({ nm: names[i % names.length], k: q[0], n: q[1], c: cost(q), got: 0, ok: 0 })), cash = who.reduce((s, w) => s + w.c, 0);
  F = { ...o, to, who, cash, st: 'buy', t: 0, par: 70 + hypot(to.x - D.x, to.z - D.z) / 2.2, fl: o.room.fl || 0, fn: o.room.fn || 'the office' }; G.coins += cash; SFX.coin(); save();
  choices('Food run!', `${PK(['Everybody is starving.', 'Somebody\'s stomach just made a whale noise.', 'The vending machine is empty. This is an emergency.', 'The meeting cannot start until there is food.'])} Go to ${to.name} and bring this back. Here is $${cash} to pay for it.`, [...who.map(w => [`${w.nm} wants ${low(w.n)}`, () => toast(`${to.name}. Follow the arrow.`), `$${w.c}`]), ['On my way!', () => toast(`${to.name}. Follow the arrow, order at the counter, and bring it back.`)]]); return true;
}
export function stopRun() { if (!F) return; if (F.st === 'buy') G.coins -= min(G.coins, F.cash); if (/^Food run/.test(G.obj?.title || '') || G.obj?.food) G.obj = null; if (F.acts) G.acts = []; F = null; drop(); }
/* ---------- at the counter ---------- */
export const wanted = name => F && F.st === 'buy' && F.to.name === name ? left() : [];
export function bought(name, L) { // takes what is on the list out of an order, and puts it in the bag. What is left over is yours
  const W = wanted(name); if (!W.length) return L; const rest = [], put = []; for (const q of L) { const w = W.find(w => !w.got && w.k === q.k && w.n === q.n); if (w) { w.got = 1; put.push(w); } else rest.push(q); } if (!put.length) return L;
  SFX.grab(); if (!left().length) { F.st = 'back'; toast('Everything is in the bag. Take it back while it is hot!'); SFX.win(); } else toast(`In the bag: ${put.map(w => w.n).join(', ')}. Still need: ${left().map(w => w.n).join(', ')}.`); return rest;
}
/* ---------- the bag ---------- */
const drop = () => { if (bag) { scene.remove(bag); bag = null; } };
function carry() {
  if (!F || !F.who.some(w => w.got && !w.ok) || P.car || P.ride) { if (bag) bag.visible = false; return; }
  if (!bag) { bag = new THREE.Group(); const g = new THREE.BoxGeometry(.46, .52, .3), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { p.setX(i, p.getX(i) * .86); p.setZ(i, p.getZ(i) * .86); } g.computeVertexNormals(); const add = (G2, c, x, y, z) => { const m = new THREE.Mesh(G2, toon({ color: c })); m.position.set(x, y, z); m.castShadow = true; bag.add(m); }; add(g, '#d9a066', 0, 0, 0); add(new THREE.BoxGeometry(.48, .1, .2), '#c98a50', 0, .29, 0); add(new THREE.BoxGeometry(.2, .22, .02), '#fff7e8', .02, .02, .155); add(new THREE.BoxGeometry(.1, .1, .03), '#e8384f', .02, .05, .16); scene.add(bag); }
  bag.visible = true; bag.position.set(P.x + sin(P.h) * .62, P.y + .98 + sin(P.t || 0) * .03, P.z + cos(P.h) * .62); bag.rotation.set(0, P.h, 0);
}
/* ---------- giving it to them ---------- */
const YUM = ['"You are my favorite person. Do not tell the others."', '"Is it still WARM? You are a wizard."', '"I love you. I love this. In the other order."', '"Yes! YES! Sorry. Thank you."', '"I was about to eat the plant."'], COLD = ['"It is a little cold. So am I. Thank you."', '"I had started on my pencil. Thanks."', '"Did you go to the moon for it?"'];
function give(w, p) {
  if (w.ok) return; w.ok = 1; const hot = F.t < F.par, more = F.who.some(q => !q.ok); SFX.pop(); burst(P.x + sin(P.h), P.y + 1.3, P.z + cos(P.h), 12, ['#ffd23f', '#fff', '#ff8a5b'], .12, 3, 3); if (p) npcSay(p, PK(hot ? YUM : COLD)); else toast(`${w.nm}: ${PK(hot ? YUM : COLD)}`); if (!more) end();
}
export function giveAll(p) { for (const w of F?.who || []) w.ok = 1; if (F) { if (p) npcSay(p, PK(F.t < F.par ? YUM : COLD)); end(); } }
function end() { const f = F, hot = f.t < f.par, tip = hot ? f.who.length * 3 : 0; F = null; drop(); if (f.acts) G.acts = []; if (G.obj?.food) G.obj = null; if (tip) { G.coins += tip; SFX.coin(); toast(`Still hot! They tip you $${tip}.`); } G.runs = (G.runs || 0) + 1; save(); f.done(hot ? 1 : max(.5, 1 - (f.t - f.par) / 240), hot); }
// which desk everybody sits at. Rooms are made fresh every time you walk in, so this is worked out again when you come back
function seats(R) { if (F.at === R) return; F.at = R; const S = (R.desks || []).filter(d => d.act.staff && R.acts.includes(d.act)), free = (R.desks || [])[0]?.act; F.who.forEach((w, i) => { const d = S[i % max(1, S.length)]; w.a = d ? d.act : free || { x: P.x, z: P.z }; w.p = d ? d.act.staff : null; if (d && i < S.length) d.act.staff.nm = w.nm; }); }
export function foodTick(dt) {
  if (!F) return; if (!F.alive()) return stopRun(); if (G.mission || G.cell) { carry(); return; } const R = P.in === 'room' ? G.room : null, D = F.door, home = R && R.door === D && (R.fl || 0) === F.fl; if (!home) F.t += dt; let t, x, z; const L = left();
  if (F.st === 'buy') { const c = R && R.name === F.to.name; t = c ? `Order at the counter. ${list(L)}` : `${P.in ? 'Head outside and go to' : 'Go to'} ${F.to.name}. ${list(L)}`; if (c && R.till) { x = R.till.x; z = R.till.z; } else if (!P.in) { x = F.to.x; z = F.to.z; } }
  else if (home) { if (F.hand === 'desks') { seats(R); const W = F.who.filter(w => !w.ok), w = W.sort((a, b) => hypot(a.a.x - P.x, a.a.z - P.z) - hypot(b.a.x - P.x, b.a.z - P.z))[0]; F.acts = 1; G.acts = W.map(w => ({ x: w.a.x, z: w.a.z, r: 1.9, fl: F.fl, label: w.p ? `Give ${w.nm} the food: ${w.n}` : `Leave the food for ${w.nm}`, fn: () => give(w, w.p) })); t = `Give ${w.nm} the food: ${w.n}`; x = w.a.x; z = w.a.z; } else t = 'Hand over the food'; if (R.boss && F.hand === 'boss') { x = R.boss.x; z = R.boss.z; } }
  else { t = R && R.door === D ? `Take the elevator to ${F.fn}` : `Bring the food back to ${D.name}${F.t > F.par ? '. It is getting cold' : ' while it is hot'}`; if (!P.in) { x = D.x; z = D.z; } }
  if (!home && F.acts) { F.acts = 0; G.acts = []; } G.obj = { food: 1, title: F.title?.() || 'Food run', t, r: 1.3, x: x ?? 9999, z: z ?? 9999 }; carry();
}
