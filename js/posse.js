// Shared police. Whoever is being chased runs the chase in their own game and tells the crew where every van, cruiser and officer is.
import { G, P, scene, cars, crowd, damp, wrap } from './main.js';
import { CARS, makeCar } from './models.js';
import { placeCar, bonk } from './play.js';
const { sin, cos, min, max, hypot, floor, atan2, round } = Math, MAX = 14, ST = ['chase', 'dizzy', 'net', 'fall', 'dive'], r1 = v => round(v * 10) / 10, r2 = v => round(v * 100) / 100, wr = h => r2(atan2(sin(h), cos(h)));
let ids = 0;
// everyone in the Sock Gang wears a brightly coloured sock over their head, and gloves to match
const SOCK = ['#7fd0c4', '#ffb35c', '#b7a2f0', '#f58fb0', '#a8d86a', '#7ab6f2']; let sk = 0; export const sock = () => { const c = SOCK[sk++ % SOCK.length]; return { skin: c, hair: c }; };
export const ROBBER = { role: 'npc', wr: ['beanie', 'under', 'mask', 'eyes', 'browA', 'noseB', 'smirk', 'long', 'stripes', 'pants'], shirt: '#fff6ea', acc: '#2a2438', pant: '#3a3a4c', shoe: '#2a2438', hat: '#2a2438', kid: false };
const officers = () => crowd.list.filter(p => p.role === 'agent' && !p.post && (p.pid || G.heat) || p.rob && !P.in || p.help && !P.in);
/* what I send: [id, kind, x, z, y, heading, speed, state]. Kind 0 van, 1 cruiser, 2 critter agent, 3 police officer */
export function posseOut() {
  if (G.state === 'title') return; const go = G.state === 'play', A = [];
  if (!P.in) for (const c of cars) { if (c === P.car || c.sunk || !(c.mode === 'cop' || c.mode === 'copstop' || c.pid && c.mode === 'loose' || c.S.police && c.mode === 'ai')) continue; c.pid ||= ++ids; A.push([c.pid, c.S.police ? 1 : 0, r1(c.x), r1(c.z), r1(c.y), wr(c.h), go ? r1(c.v || 0) : 0, c.mode === 'loose' ? 0 : 1]); }
  for (const p of officers()) { p.pid ||= ++ids; A.push([p.pid, p.rob ? 4 : p.law ? 3 : 2, r1(p.x), r1(p.z), r1(p.y), wr(p.h), go ? r1(p.v || 0) : 0, max(0, ST.indexOf(p.st))]); }
  if (A.length > MAX) A.sort((a, b) => hypot(a[2] - P.x, a[3] - P.z) - hypot(b[2] - P.x, b[3] - P.z)); return A.length ? A.slice(0, MAX) : undefined;
}
const num = (v, a, b) => Number.isFinite(v) ? min(b, max(a, v)) : 0;
export const posseClean = q => (Array.isArray(q) ? q : []).slice(0, MAX).filter(Array.isArray).map(a => ({ i: floor(num(a[0], 0, 1e9)), k: floor(num(a[1], 0, 4)), x: num(a[2], -950, 1400), z: num(a[3], -13500, 6200), y: num(a[4], -20, 900), h: num(a[5], -4, 4), v: num(a[6], -60, 60), s: floor(num(a[7], 0, ST.length - 1)) }));
/* drawing a friend's chase */
const gone = (p, i, o) => { if (o.car) scene.remove(o.g); else { const j = crowd.extra.indexOf(o); if (j >= 0) crowd.extra.splice(j, 1); } p.law.delete(i); };
export const posseDrop = p => { if (p.law) for (const [i, o] of [...p.law]) gone(p, i, o); };
export function posseDraw(p, vis, dt) {
  const L = p.law ||= new Map(), age = min(.4, (performance.now() - p.at) / 1000), on = new Set();
  for (const q of p.s.px) {
    const key = q.i + ':' + q.k, tx = q.x + sin(q.h) * q.v * age, tz = q.z + cos(q.h) * q.v * age; on.add(key); let o = L.get(key);
    if (!o) {
      if (q.k < 2) { const type = q.k ? 'police' : 'van', g = makeCar(type); scene.add(g); o = { car: 1, g, S: CARS[type], type, st: 0, spin: 0, roll: 0, pitch: 0, rp: 0, vx: 0, vz: 0 }; }
      else { o = crowd.add(q.k === 4 ? { ...ROBBER, ...sock() } : { role: 'agent', law: q.k === 3 ? 1 : 0 }); if (!o) continue; crowd.list.splice(crowd.list.indexOf(o), 1); crowd.extra.push(o); }
      Object.assign(o, { id0: q.i, x: tx, z: tz, y: q.y, h: q.h }); L.set(key, o);
    }
    if (hypot(tx - o.x, tz - o.z) > 22) Object.assign(o, { x: tx, z: tz, y: q.y, h: q.h }); o.x = damp(o.x, tx, 12, dt); o.z = damp(o.z, tz, 12, dt); o.y = damp(o.y, q.y, 12, dt); o.h += wrap(q.h - o.h) * (1 - Math.exp(-12 * dt)); o.v = q.v; o.vis = vis;
    if (o.car) { o.vx = sin(o.h) * q.v; o.vz = cos(o.h) * q.v; o.mode = q.s ? 'cop' : 'loose'; o.g.visible = vis; placeCar(o, dt); } else { o.st = ST[q.s]; o.hidden = !vis; }
  }
  for (const [i, o] of [...L]) if (!on.has(i)) gone(p, i, o);
}
export const posseCars = p => p.law ? [...p.law.values()].filter(o => o.car && o.vis) : [];
export const posseDots = (peers, put) => { if (!P.in) for (const p of peers.values()) if (p.law) for (const o of p.law.values()) if (o.vis && (!o.car || o.mode === 'cop')) put(o.x, o.z, o.car ? 9 : 6); };
/* a slap from a friend knocks an officer silly in the game that owns him */
export function posseSlap(p, hit) { let n = 0; if (p.law) for (const o of p.law.values()) if (!o.car && o.vis && hypot(o.x - P.x, o.z - P.z) < 2.5 && Math.abs(o.y - P.y) < 1.6) { hit(o.id0); n++; } return n; }
export function posseHit(i, by) { const p = officers().find(p => p.pid === i); if (p && p.st !== 'dizzy' && hypot(p.x - by.s.x, p.z - by.s.z) < 7) bonk(p); }
