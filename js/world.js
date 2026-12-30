// Life outside the city, and trouble everywhere: country drivers, porch loot, cows, crimes, the police station and jail.
import { seize } from './evid.js';
import * as THREE from 'three';
import { spots, mats, Geo, pushOut, groundH, losClear } from './city.js';
import { landH, roadPts, nearRoad } from './terrain.js';
import { S as SFX } from './audio.js';
import { G, P, scene, crowd, cars, toast, banner, save, clamp, wrap, damp, PK, rr, burst } from './main.js';
import { mkCar, addHeat, popOut, toLair, warp, exitCar } from './play.js';
import { enter as enterRoom } from './rooms.js';
import { FOOD } from './fun.js';
import { full } from './items.js';
import { endJob, jobTick } from './jobs.js';
const { sin, cos, abs, min, max, hypot, PI, random, floor, atan2, exp } = Math;
export const west = x => x < -262;
/* ---------- country roads ---------- */
const lane = (a, b, o) => { const l = hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; return [b.x - dz * o, b.z + dx * o]; };
export function countryCar(types, any, ahead) { for (let t = 0; t < 14; t++) { const n = PK(roadPts), D = hypot(n.x - P.x, n.z - P.z); if (D > 200 || (!any && (D < 60 || (D < 130 && ahead(n.x, n.z)))) || !n.nb.length || cars.some(c => hypot(c.x - n.x, c.z - n.z) < 14)) continue; const b = PK(n.nb), h = atan2(b.x - n.x, b.z - n.z), c = mkCar(PK(types), n.x - cos(h) * 2.1, n.z + sin(h) * 2.1, h, 'traffic'); Object.assign(c, { gp: n, gn: b, sp: rr(8, 12), v: 8 }); return c; } }
export function countryDrive(c, dt) {
  const f = sin(c.h), k = cos(c.h), hl = c.S.L / 2; let want = c.sp; const see = (x, z, r) => { const a = (x - c.x) * f + (z - c.z) * k, b = abs((x - c.x) * k - (z - c.z) * f); if (a > hl * .8 && a < 16 + hl && b < r) want = min(want, max(0, (a - hl - 2.6) * 1.5)); };
  for (const o of cars) if (o !== c && o.mode !== 'parked' && abs(o.x - c.x) < 20 && abs(o.z - c.z) < 20) see(o.x, o.z, 1.6); if (!P.car && !P.in) see(P.x, P.z, 1.7); for (const p of crowd.list) if (abs(p.x - c.x) < 14 && abs(p.z - c.z) < 14) see(p.x, p.z, 1.3);
  const [tx, tz] = lane(c.gp, c.gn, 2.1), d = hypot(tx - c.x, tz - c.z); if (d < 5) { const o = c.gn.nb.filter(n => n !== c.gp), n = o.length ? PK(o) : c.gp; c.gp = c.gn; c.gn = n; } const dh = wrap(atan2(tx - c.x, tz - c.z) - c.h); want = min(want, abs(dh) > .6 ? 4.5 : 99); c.v += clamp(want - c.v, -16 * dt, 5 * dt); if (c.v < .05) c.v = 0; c.jam = c.v < .3 ? (c.jam || 0) + dt : 0; if (c.jam > 20 && hypot(c.x - P.x, c.z - P.z) > 45) { c.sunk = true; return; } if (c.v < .3 && c.jam > 3 && random() < dt * .3 && hypot(c.x - P.x, c.z - P.z) < 30) SFX.horn();
  c.h += clamp(dh, -1.9 * dt, 1.9 * dt) * min(1, c.v / 3); c.st = clamp(dh * 2, -1, 1); c.vx = sin(c.h) * c.v; c.vz = cos(c.h) * c.v; c.x += c.vx * dt; c.z += c.vz * dt; c.y = damp(c.y, landH(c.x, c.z), 25, dt); tilt(c, dt); c.roll = damp(c.roll, 0, 5, dt); c.pitch = 0;
}
export function tilt(c, dt) { // lean a vehicle to match the hill under it; returns how steep it is ahead
  if (c.x < -468 && c.z > 500 && c.y < landH(c.x, c.z) - 3) { c.rp = damp(c.rp, 0, 10, dt); c.tz = damp(c.tz || 0, 0, 10, dt); return 0; } /* that hill is over you */
  const f = sin(c.h), k = cos(c.h), a = 1.6, s = (landH(c.x + f * a, c.z + k * a) - landH(c.x - f * a, c.z - k * a)) / 3.2, r = (landH(c.x + k, c.z - f) - landH(c.x - k, c.z + f)) / 2; c.rp = damp(c.rp, -Math.atan(s), 10, dt); c.tz = damp(c.tz || 0, Math.atan(r), 10, dt); return s;
}
export function countryPed(any, ahead) { for (let t = 0; t < 14; t++) { const n = PK(roadPts); if (n.r === 3 || !n.nb.length) continue; const D = hypot(n.x - P.x, n.z - P.z); if (D > 85 || D < (any ? 7 : 26) || (!any && D < 55 && ahead(n.x, n.z))) continue; const s = PK([-1, 1]), b = PK(n.nb), [x, z] = lane(b, n, s * 5.6), o = crowd.add({ x, z, y: landH(x, z) }); if (o) { Object.assign(o, { rd: b, pr: n, sd: -s }); [o.tx, o.tz] = lane(n, b, -s * 5.6); o.h = atan2(o.tx - x, o.tz - z); } return o; } }
export function nextNode(p) { const o = p.rd.nb.filter(n => n !== p.pr), n = o.length ? PK(o) : p.pr; p.pr = p.rd; p.rd = n; [p.tx, p.tz] = lane(p.pr, n, p.sd * 5.6); }
/* where a police car should aim next, across the bridges and along the lanes. null means: use the city streets */
export function chaseTo(c, T, dt) {
  const cw = west(c.x), tw = west(T.x); if (!cw && !tw) return null; const bz = abs(c.z - 64) < abs(c.z + 64) ? 64 : -64; if (!cw) return hypot(c.x + 256, c.z - bz) < 13 ? [-300, bz] : { x: -256, z: bz }; if (c.x > -316) return [tw ? -330 : -250, bz];
  c.pt = (c.pt || 0) - dt; if (!c.path || c.pt < 0) { c.pt = 2.5; const a = nearRoad(c.x, c.z), b = tw ? nearRoad(T.x, T.z) : nearRoad(-318, bz), from = new Map([[a, null]]), q = [a]; while (q.length) { const n = q.shift(); if (n === b) break; for (const m of n.nb) if (!from.has(m)) { from.set(m, n); q.push(m); } } c.path = []; for (let n = b; n; n = from.get(n)) c.path.unshift(n); if (c.path.length > 1 && hypot(c.path[1].x - c.x, c.path[1].z - c.z) < hypot(c.path[1].x - c.path[0].x, c.path[1].z - c.path[0].z)) c.path.shift(); }
  while (c.path.length > 1 && hypot(c.path[0].x - c.x, c.path[0].z - c.z) < 9) c.path.shift(); const n = c.path[0]; if (!tw && c.path.length === 1 && hypot(n.x - c.x, n.z - c.z) < 14) return [-290, bz]; return n ? [n.x, n.z] : [T.x, T.z];
}
export const copSpot = ahead => { for (let t = 0; t < 40; t++) { const n = PK(roadPts), D = hypot(n.x - P.x, n.z - P.z); if (D < 50 || D > 150 || (D < 80 && ahead(n.x, n.z)) || !n.nb.length || cars.some(c => hypot(c.x - n.x, c.z - n.z) < 8)) continue; const b = PK(n.nb); return [n.x, n.z, atan2(b.x - n.x, b.z - n.z)]; } };
/* ---------- crimes ---------- */
export function crime(n = 1, shout, skip) { // you only get in trouble if somebody sees it
  if (G.heat) { addHeat(1, 1); return true; } let w = null; for (const p of crowd.list) { if (p === skip || ['flee', 'dive', 'dizzy'].includes(p.st) || p.away || p.boss) continue; const d = hypot(p.x - P.x, p.z - P.z); if (d < 17 && abs(wrap(atan2(P.x - p.x, P.z - p.z) - p.h)) < 1.35 && losClear(p.x, p.y + 1.5, p.z, P.x, P.y + 1.2, P.z)) { w = p; break; } }
  if (w) { toast(shout || PK(['"I SAW THAT! Police!"', '"Hello, police? A thief! With a TAIL!"', '"Stop! That is not yours!"']), 1); addHeat(n, 1); w.st === 'walk' && (w.idle = true); return true; } G.clean = (G.clean || 0) + 1; return false;
}
export function pickpocket(o) {
  if (!P.sneak || P.car || G.heat) return; for (const p of crowd.list) if (!p.role && !p.kid && ['walk', 'phone'].includes(p.st) && !(p.pk > G.t)) { const d = hypot(p.x - P.x, p.z - P.z); if (d < 1.9 && abs(wrap(atan2(P.x - p.x, P.z - p.z) - p.h)) > 1.7) o(p.x + (P.x - p.x) * .9, p.z + (P.z - p.z) * .9, 1.9, 'Pick a pocket', () => { p.pk = G.t + 120; SFX.grab(); G.picked = (G.picked || 0) + 1; const v = floor(rr(4, 19)); G.coins += v; toast(`Lifted $${v}. They never felt a thing.`); if (random() < .2 && G.snacks.length < G.cap) { G.snacks.push('watch'); toast('And a nice watch. Mo will want this.'); } burst(p.x, 1.2, p.z, 6, ['#ffd23f']); if (!crime(1, null, p)) p.pk = G.t + 60; }); }
}
/* ---------- porch parcels and garden gnomes ---------- */
const loot = []; let cropD = null;
export function setupWorld() {
  const box = new Geo(); box.box(0, 0, 0, .62, .44, .5, '#d9a060'); box.box(0, .441, 0, .64, .02, .14, '#fff4e0'); box.box(0, .2, .251, .2, .14, .01, '#fff4e0'); const gn = new Geo(); gn.add(new THREE.CylinderGeometry(.17, .22, .4, 14), 0, .2, 0, '#3f7fd5').add(new THREE.SphereGeometry(.16, 14, 10), 0, .5, 0, '#f0b98a').add(new THREE.ConeGeometry(.17, .42, 14), 0, .8, 0, '#e8384f').add(new THREE.SphereGeometry(.15, 12, 9), 0, .4, .08, '#fff', 1, 1.2, .8).add(new THREE.SphereGeometry(.045, 8, 6), 0, .51, .16, '#ff8a7a'); const gs = [box.build(), gn.build()];
  spots.doors.filter(d => d.kind === 'home' && west(d.x)).forEach((d, i) => { const g = i % 3 === 1, x = g ? d.x + d.nx * 4.6 + d.nz * 3 : d.x + d.nz * 1.1 - d.nx * .1, z = g ? d.z + d.nz * 4.6 - d.nx * 3 : d.z - d.nx * 1.1 - d.nz * .1, m = new THREE.Mesh(gs[+g], mats.plain); m.castShadow = true; m.position.set(x, groundH(x, z, landH(x, z) + .5), z); m.rotation.y = atan2(d.nx, d.nz); scene.add(m); loot.push({ x, z, m, k: g ? 'gnome' : 'parcel', cd: 0, y: m.position.y }); });
  // the police station takes over an office downtown
  const o = spots.doors.filter(d => ['office', 'shop'].includes(d.kind) && abs(d.x) < 200 && d.z > -130 && d.z < 130 && !d.b?.ratz).sort((a, b) => (a.kind === 'office' ? 0 : 300) + hypot(a.x - 60, a.z) - (b.kind === 'office' ? 0 : 300) - hypot(b.x - 60, b.z))[0]; o.kind = 'jail'; o.name = 'the police station'; spots.jail = o; const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const g = c.getContext('2d'); g.fillStyle = '#22346a'; g.fillRect(0, 0, 1024, 220); g.strokeStyle = '#ffd04a'; g.lineWidth = 12; g.strokeRect(16, 16, 992, 188); g.fillStyle = '#fff'; g.font = '112px Shrikhand, Georgia'; g.textAlign = 'center'; g.fillText('Police', 512, 150); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.2), new THREE.MeshBasicMaterial({ map: t })); s.position.set(o.x - o.nx * .5, o.y + 3.9, o.z - o.nz * .5); s.rotation.y = atan2(o.nx, o.nz); spots.jailSign = s; const L = new Geo(); for (const q of [-1.6, 1.6]) L.add(new THREE.SphereGeometry(.26, 14, 10), o.x - o.nx * .45 + o.nz * q, o.y + 2.6, o.z - o.nz * .45 - o.nx * q, '#5fa8ff'); s.userData.l = new THREE.Mesh(L.build(), mats.neon); return [s, s.userData.l];
}
export function worldActs(o) {
  for (const l of loot) if (l.cd < G.t && abs(l.x - P.x) < 3) o(l.x, l.z, 1.8, l.k === 'gnome' ? 'Gnome-nap the garden gnome' : 'Take the parcel', () => { if (full()) return; l.cd = G.t + 260; G.snacks.push(l.k); G.stolen = (G.stolen || 0) + 1; SFX.grab(); toast(l.k === 'gnome' ? `One gnome. Worth $${FOOD.gnome[1]}. It is smiling.` : `Somebody's parcel. Worth $${FOOD.parcel[1]}`); crime(1); }, l.y);
  if (!G.heat && spots.herd) for (const c of spots.herd) o(c.x, c.z, 2.1, 'Moo at the cow', () => { SFX.moo ? SFX.moo() : SFX.blip(.4); c.t = 3; toast(PK(['The cow moos back. You have an understanding.', 'Moo.', 'The cow has seen things. The cow will say nothing.'])); G.moo = 1; }); pickpocket(o);
}
/* ---------- arrest and jail ---------- */
export function arrest() {
  const lost = G.coins, n = G.snacks.length; G.arrests = (G.arrests || 0) + 1; const kept = [...G.snacks]; seize(lost, kept); G.coins = 0; G.snacks = []; G.heat = 0; G.sus = 0; G.law = 0; endJob(); for (const p of [...crowd.list]) if (p.role === 'agent') crowd.remove(p); for (const c of cars) if (c.mode === 'copstop' || c.mode === 'cop') c.sunk = true; const d = spots.jail; G.cell = { n: 0, cd: 0 }; enterRoom(d); warp(1300 - 4.6, -1.5, 0); banner('Busted!', lost || n ? `They took ${[lost ? '$' + lost : '', n ? `${n} item${n > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')}. Your safe is still safe, and the rest is in the evidence room at the police station.` : 'You had nothing on you. Smart.', 4200); save();
}
export function release(t) { G.cell = null; const d = spots.jail; if (t) { G.escaped = (G.escaped || 0) + 1; G.play.leaveRoom(); toLair(); banner('Jailbreak!', 'You tunnelled all the way home. Check your safe.', 3600); SFX.win(); } else { G.play.leaveRoom(); popOut(d); G.day = (G.day + .22) % 1; banner('Free to go', 'Your safe at home still has everything you stashed.', 3600); SFX.clear(); } save(); }
/* ---------- every frame ---------- */
export function worldTick(dt) {
  for (const l of loot) l.m.visible = l.cd < G.t; if (spots.fireM && west(P.x)) { spots.fireM.forEach((m, i) => { m.scale.set(1 + sin(G.t * 9 + i) * .08, 1 + sin(G.t * 13) * .16, 1); m.rotation.y = G.t * 2; }); for (const c of spots.herd) { c.t -= dt; if (c.t < 0) { c.go = random() < .4; c.th = random() * 6.28; c.t = rr(2, 6); } if (c.go) { c.h += clamp(wrap(c.th - c.h), -dt, dt); const x = c.x + sin(c.h) * .6 * dt, z = c.z + cos(c.h) * .6 * dt; if (x > -479 && x < -453 && z > -9 && z < 29) { c.x = x; c.z = z; } else c.th += dt * 2; } const d = hypot(P.x - c.x, P.z - c.z); if (d < 1.2 && !P.in) { P.x += (P.x - c.x) / (d || 1) * (1.2 - d); P.z += (P.z - c.z) / (d || 1) * (1.2 - d); } c.m.position.set(c.x, landH(c.x, c.z) + (c.go ? abs(sin(G.t * 5)) * .05 : 0), c.z); c.m.rotation.y = c.h; c.m.rotation.x = c.go ? 0 : max(0, sin(G.t * .5 + c.x)) * .08; } }
  if (G.way && !P.in && hypot(G.way.x - P.x, G.way.z - P.z) < 9) G.way = null; jobTick(dt);
}
