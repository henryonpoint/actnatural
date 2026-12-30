// The city: layout, procedural textures, buildings, props and collision.
import { buildCourts } from './courtgeo.js';
import { snowify } from './snow.js';
import * as THREE from 'three';
import { toon, sculpt, rc, el } from './toon.js';
import { under } from './wongland.js';
import { landH } from './terrain.js';
import { inCaveBox, floorH } from './cavern.js';
import { inDenBox, denFloor } from './denmap.js';
import { buildCountry, dressCountry } from './country.js';

export const P = 64, N = 8, HALF = 256, R = 8;           // block pitch, blocks per side, half size, half road width
export const X = i => (i - 4) * P;                       // road line i -> world coordinate
export const WATER = -1.25;

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const pick = a => a[Math.floor(rnd() * a.length)];
const rr = (a, b) => a + rnd() * (b - a);

// D downtown, B brownstones, N Noodle Row, K docks, P park, S seaside, M museum, H Critter Control HQ
export const MAP = ['BBNNNNKK', 'BBNNNDKK', 'BBDDDDKH', 'BNDDDDDK', 'BBPPDDDK', 'BBPPDMDK', 'BGBBDDNK', 'SSSSSSSS'];
export const DNAME = { D: 'Downtown', B: 'Brickside', N: 'Noodle Row', K: 'The Docks', P: 'Puddle Park', S: 'The Boardwalk', M: 'City Museum', G: 'Putt Putt Golf', H: 'Critter Control HQ' };

export const edgeOK = (i, j, dx, dz) => {
  const a = i + dx, b = j + dz;
  if (a < 0 || b < 0 || a > N || b > N) return false;
  if ((i === 3 && j === 5) || (a === 3 && b === 5)) return false;   // the park has no roads through it
  return true;
};

/* ---------- collision ---------- */
export class Grid {
  constructor(c = 16) { this.c = c; this.m = new Map(); this.q = 0; }
  add(b) {
    const c = this.c;
    for (let i = Math.floor(b.x0 / c); i <= Math.floor(b.x1 / c); i++) for (let j = Math.floor(b.z0 / c); j <= Math.floor(b.z1 / c); j++) {
      const k = i * 4096 + j; (this.m.get(k) || this.m.set(k, []).get(k)).push(b);
    }
    return b;
  }
  near(x, z, r, fn) {
    const c = this.c, q = ++this.q;
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++) for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
      const l = this.m.get(i * 4096 + j); if (!l) continue;
      for (const b of l) if (b.q !== q) { b.q = q; if (!b.off) fn(b); }
    }
  }
}
export const grid = new Grid();
grid.del = b => { const c = grid.c; for (let i = Math.floor(b.x0 / c); i <= Math.floor(b.x1 / c); i++) for (let j = Math.floor(b.z0 / c); j <= Math.floor(b.z1 / c); j++) { const l = grid.m.get(i * 4096 + j), k = l ? l.indexOf(b) : -1; if (k >= 0) l.splice(k, 1); } };
export const ramps = [];
let clear = 0; // while this is on, nothing solid is left behind: the lot is being cleared for C.C.C.C.
export const addBox = (x, z, w, d, y0, y1, o) => clear ? {} : grid.add({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1, ...o });

const inCity = (x, z) => x > -271 && x < 271 && z > -271 && z < 271;
export function baseH(x, z) {
  if (x > 900) return inDenBox(x) ? denFloor(x, z) : inCaveBox(x) ? floorH(x, z) : 0;                                  // the sewer lair lives far away
  if (!inCity(x, z)) {
    if (x < -312 || z < -424 || z > 470 || x > 318) return landH(x, z);                       // the countryside
    if (z <= -271 && x > 12 && x < 273) return landH(x, z); // the ballpark and the golf course
    if (z >= 271 && z < 320 && Math.abs(x) < 271) return .15 - Math.max(0, z - 276) * .07;
    return -3.4;
  }
  if (Math.abs(x) > 264 || Math.abs(z) > 264) return .15;
  const fx = Math.abs(((x + HALF) % P + P) % P - P / 2), fz = Math.abs(((z + HALF) % P + P) % P - P / 2);
  if (fx < 24 && fz < 24) return .15;
  if (x > -128 && x < 0 && z > 0 && z < 128 && !(Math.abs(x) < 8 || Math.abs(x + 128) < 8 || z < 8 || z > 120)) return .15;
  return 0;
}
// height of whatever you'd be standing on at x,z if your feet are at y
export function groundH(x, z, y, step = .45, info) {
  let h = baseH(x, z); if (x < -468 && x > -640 && z > 500 && z < 678) { const c = under(x, z, y, h); if (c !== null) h = c; } /* Wong Island is hollow */
  grid.near(x, z, .1, b => { if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= y + step && b.y1 > h) { h = b.y1; if (info) info.b = b; } });
  for (const r of ramps) {
    const dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > (r.R || 120)) continue;
    const f = dx * r.sx + dz * r.sz, s = dx * r.sz - dz * r.sx;
    if (Math.abs(s) < r.w / 2 && Math.abs(f) < r.l / 2) { const q = (f / r.l + .5) * r.h + (r.y || 0); if (q <= y + .9 && q > h) { h = q; if (info) { info.ramp = r; info.b = null; } } }
  }
  return h;
}
// push a circle out of walls; returns the push normal if it hit
export function pushOut(p, r, y0, y1, out) {
  let hit = false;
  grid.near(p.x, p.z, r, b => {
    if (b.y1 <= y0 || b.y0 >= y1 || b.soft) return;
    const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
    let dx = p.x - cx, dz = p.z - cz, d = dx * dx + dz * dz;
    if (d >= r * r) return;
    if (d < 1e-8) {
      const a = p.x - b.x0, c = b.x1 - p.x, e = p.z - b.z0, f = b.z1 - p.z, m = Math.min(a, c, e, f);
      if (m === a) { p.x = b.x0 - r; dx = -1; dz = 0; } else if (m === c) { p.x = b.x1 + r; dx = 1; dz = 0; }
      else if (m === e) { p.z = b.z0 - r; dx = 0; dz = -1; } else { p.z = b.z1 + r; dx = 0; dz = 1; }
    } else { d = Math.sqrt(d); dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; }
    hit = true; if (out) { out.x = dx; out.z = dz; out.b = b; }
  });
  return hit;
}
export function losClear(ax, ay, az, bx, by, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 1.2);
  for (let i = 1; i < n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t; let s = false;
    grid.near(x, z, .05, b => { if (!b.soft && !b.thin && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1) s = true; });
    if (s) return false;
  }
  return true;
}

/* ---------- geometry builder ---------- */
const C = new THREE.Color();
export const rgb = c => { C.set(c); return [C.r, C.g, C.b]; };
// a list of numbers that grows. Plain arrays took four times the memory, and phones ran out
class Buf {
  constructor() { this.a = new Float32Array(192); this.length = 0; }
  room(n) { const l = this.length + n; if (l > this.a.length) { const b = new Float32Array(Math.max(l, Math.ceil(this.a.length * 1.6))); b.set(this.a.subarray(0, this.length)); this.a = b; } return this.a; }
  push(...v) { const a = this.room(v.length); for (let i = 0; i < v.length; i++) a[this.length++] = v[i]; }
}
const gm = new THREE.Matrix4(), gn = new THREE.Matrix3(), gp = new THREE.Vector3(), gs = new THREE.Vector3(), gq = new THREE.Quaternion(), ge = new THREE.Euler();
class Geo {
  constructor() { this.p = new Buf(); this.n = new Buf(); this.u = new Buf(); this.c = new Buf(); }
  quad(a, b, c, d, uv, col, col2) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) { const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; nx = wy * vz - wz * vy; ny = wz * vx - wx * vz; nz = wx * vy - wy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) ny = 1; } const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const c1 = Array.isArray(col) ? col : rgb(col), c2 = col2 ? rgb(col2) : c1;
    for (const [v, t, k] of [[a, 0, c1], [b, 1, c1], [c, 2, c2], [a, 0, c1], [c, 2, c2], [d, 3, c2]]) {
      this.p.push(...v); this.n.push(nx, ny, nz); this.u.push(uv[t * 2], uv[t * 2 + 1]); this.c.push(...k);
    }
  }
  wall(ax, az, bx, bz, y0, y1, uv, col) { this.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]], col); }
  top(x0, z0, x1, z1, y, col, s = 1 / 4) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [x0 * s, -z1 * s, x1 * s, -z1 * s, x1 * s, -z0 * s, x0 * s, -z0 * s], col); }
  box(x, y, z, w, h, d, col, topCol) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, y1 = y + h, u = [0, 0, w / 4, h / 4], v = [0, 0, d / 4, h / 4]; col = rgb(col);
    this.wall(a, f, b, f, y, y1, u, col); this.wall(b, f, b, e, y, y1, v, col); this.wall(b, e, a, e, y, y1, u, col); this.wall(a, e, a, f, y, y1, v, col);
    this.top(a, e, b, f, y1, topCol ? rgb(topCol) : col);
    if (y > .4) this.quad([a, y, e], [b, y, e], [b, y, f], [a, y, f], [0, 0, 1, 0, 1, 1, 0, 1], col);
  }
  add(g, x = 0, y = 0, z = 0, col = '#fff', sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) {
    const E = gm.compose(gp.set(x, y, z), gq.setFromEuler(ge.set(rx, ry, rz)), gs.set(sx, sy, sz)).elements, F = gn.getNormalMatrix(gm).elements, A = g.attributes, I = g.index, n = I ? I.count : A.position.count, k = rgb(col || '#fff'), C = col === null ? A.color : null, P = this.p.room(n * 3), M = this.n.room(n * 3), U = this.u.room(n * 2), K = this.c.room(n * 3); let o = this.p.length, w = this.u.length;
    for (let i = 0; i < n; i++, o += 3) {
      const v = I ? I.getX(i) : i, a = A.position.getX(v), b = A.position.getY(v), c = A.position.getZ(v), d = A.normal.getX(v), e = A.normal.getY(v), f = A.normal.getZ(v), X = F[0] * d + F[3] * e + F[6] * f, Y = F[1] * d + F[4] * e + F[7] * f, Z = F[2] * d + F[5] * e + F[8] * f, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
      P[o] = E[0] * a + E[4] * b + E[8] * c + E[12]; P[o + 1] = E[1] * a + E[5] * b + E[9] * c + E[13]; P[o + 2] = E[2] * a + E[6] * b + E[10] * c + E[14]; M[o] = X / l; M[o + 1] = Y / l; M[o + 2] = Z / l;
      if (C) { K[o] = C.getX(v); K[o + 1] = C.getY(v); K[o + 2] = C.getZ(v); } else { K[o] = k[0]; K[o + 1] = k[1]; K[o + 2] = k[2]; } U[w++] = 0; U[w++] = 0;
    }
    this.p.length = this.n.length = this.c.length = o; this.u.length = w;
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(); for (const [k, b, w] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) { b.a = b.a.slice(0, b.length); g.setAttribute(k, new THREE.BufferAttribute(b.a, w)); }
    g.userData.geo = 1; return g;
  }
}
export { Geo };

/* ---------- hand-drawn style textures: flat colour, bold lines ---------- */
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true, rep = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const INK = '#2a2438', wob = v => v + rr(-2.5, 2.5);
// a slightly wonky rounded box, the way a cartoonist would draw it
function blobRect(g, x, y, w, h, r, fill, line = 0, ink = INK) { const p = [[wob(x), wob(y)], [wob(x + w), wob(y)], [wob(x + w), wob(y + h)], [wob(x), wob(y + h)]]; g.beginPath(); for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], c = p[(i + 3) % 4], t = (q, s) => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]); return [a[0] + (q[0] - a[0]) / l * s, a[1] + (q[1] - a[1]) / l * s]; }; const s = t(c, r), e = t(b, r); i ? g.lineTo(...s) : g.moveTo(...s); g.quadraticCurveTo(...a, ...e); } g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); } }
function shine(g, x, y, w, h, c = 'rgba(255,255,255,.38)') { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c; for (const [a, b] of [[.12, .2], [.42, .08]]) { g.beginPath(); g.moveTo(x + w * (a + .3), y); g.lineTo(x + w * (a + b + .3), y); g.lineTo(x + w * (a + b - .1), y + h); g.lineTo(x + w * (a - .1), y + h); g.fill(); } g.restore(); }
function facade(kind) {
  const S = 1024, B = 256, [a, g] = cv(S), [o, q] = cv(S), [e, k] = cv(S); k.fillStyle = '#000'; k.fillRect(0, 0, S, S); q.fillStyle = '#fff'; q.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  const GL = ['#4aa8cf', '#3f97c4', '#5cb8d6', '#3a88b5'], LIT = ['#ffd77a', '#ffe7a8', '#ffc25c', '#ffdf90'];
  if (kind === 'brick') for (let i = 0; i < 46; i++) { const x = Math.floor(rnd() * 24) * 42, y = Math.floor(rnd() * 40) * 26; for (let n = 0; n < 1 + rnd() * 2.6; n++) blobRect(g, x + n * 44 + (n % 2) * 8, y, 38, 19, 7, pick(['#dfcdd2', '#cdb6bf', '#f0e2e0'])); }
  if (kind === 'stucco') for (let i = 0; i < 9; i++) { blobRect(g, rnd() * 960, rnd() * 990, rr(24, 60), 12, 6, '#e6dde2'); }
  const win = (x, y, w, h, tall) => {
    const r = 16; blobRect(g, x - 13, y - 13, w + 26, h + 26, r + 8, '#fff8ea', 7); blobRect(q, x - 13, y - 13, w + 26, h + 26, r + 8, '#000', 7, '#000'); const c = pick(GL); blobRect(g, x, y, w, h, r, c, 5); shine(g, x + 3, y + 3, w - 6, h - 6);
    const t = rnd(); if (t < .22) { const cc = pick(['#ff8f7a', '#ffd76a', '#a7dba0', '#c9a5ee']); g.fillStyle = cc; g.beginPath(); g.moveTo(x + 4, y + 4); g.quadraticCurveTo(x + w * .3, y + h * .5, x + 5, y + h - 6); g.fill(); g.beginPath(); g.moveTo(x + w - 4, y + 4); g.quadraticCurveTo(x + w * .7, y + h * .5, x + w - 5, y + h - 6); g.fill(); } else if (t < .42) blobRect(g, x + 4, y + 4, w - 8, h * rr(.22, .5), 8, pick(['#fff1d0', '#ffd9c2', '#d8ecf2']), 4); else if (t < .5) { g.fillStyle = INK; g.beginPath(); g.ellipse(x + w * .5, y + h - 16, 22, 24, 0, 0, 7); g.arc(x + w * .5, y + h - 46, 15, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + w * .5 - 15, y + h - 50); g.lineTo(x + w * .5 - 12, y + h - 70); g.lineTo(x + w * .5 - 2, y + h - 58); g.lineTo(x + w * .5 + 12, y + h - 70); g.lineTo(x + w * .5 + 15, y + h - 50); g.fill(); }
    g.lineWidth = 6; g.strokeStyle = '#fff8ea'; if (tall) { g.beginPath(); g.moveTo(x + 2, wob(y + h * .5)); g.lineTo(x + w - 2, wob(y + h * .5)); g.stroke(); }
    blobRect(g, x - 24, y + h + 14, w + 48, 17, 7, '#fff8ea', 6); blobRect(q, x - 24, y + h + 14, w + 48, 17, 7, '#000', 6, '#000'); if (rnd() < .28) { for (let i = 0; i < 6; i++) { g.fillStyle = '#5fae4a'; g.beginPath(); g.arc(x + (i + .5) * w / 6, y + h + 8, 15, 0, 7); g.fill(); q.fillStyle = '#000'; q.beginPath(); q.arc(x + (i + .5) * w / 6, y + h + 8, 15, 0, 7); q.fill(); } for (let i = 0; i < 6; i++) { g.fillStyle = pick(['#ff6f91', '#ffd84d', '#fff']); g.beginPath(); g.arc(x + (i + .5) * w / 6, y + h + 1, 7, 0, 7); g.fill(); } }
    if (rnd() < .5) blobRect(k, x + 4, y + 4, w - 8, h - 8, r, pick(LIT));
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * B, y = j * B;
    if (kind === 'brick') win(x + 72, y + 46, 112, 146, 1); if (kind === 'stucco') win(x + 56, y + 58, 144, 124, 0);
    if (kind === 'office') { win(x + 34, y + 60, 188, 118, 0); g.fillStyle = '#e4d9de'; g.fillRect(x, y + 238, B, 11); }
    if (kind === 'glass') { q.fillStyle = '#bbb'; q.fillRect(x, y, B, B); g.fillStyle = pick(['#6cc0dc', '#5ab2d3', '#7ccbe2', '#4fa5c9']); g.fillRect(x, y, B, B); shine(g, x, y, B, 200, 'rgba(255,255,255,.26)'); g.fillStyle = '#3f86ad'; g.fillRect(x, y + 212, B, 44); g.fillStyle = '#f4fbff'; g.fillRect(x, y, 12, B); g.fillRect(x, y + 204, B, 9); g.fillRect(x, y + 247, B, 9); if (rnd() < .45) { k.fillStyle = pick(LIT); k.fillRect(x + 16, y + 8, 236, 192); } } }
  return [a, o, e];
}
function shopfront() {
  const S = 1024, [a, g] = cv(S), [o, q] = cv(S), [e, k] = cv(S); k.fillStyle = '#000'; k.fillRect(0, 0, S, S); q.fillStyle = '#fff'; q.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 256, y = j * 256, tr = ['#2f8f86', '#d9543f', '#3f62a8', '#e8a030'][j]; blobRect(g, x + 14, y + 58, 228, 214, 14, tr, 7); q.fillStyle = '#000'; q.fillRect(x + 10, y + 54, 236, 202); blobRect(g, x + 32, y + 76, 192, 124, 14, '#ffe9b8', 6); blobRect(k, x + 34, y + 78, 188, 120, 14, '#ffce7a');
    for (let n = 0; n < 4; n++) { const px = x + 58 + n * 46, c = pick(['#ff7a5c', '#5fc4b8', '#ffc53d', '#ff8fb4', '#7aa8f0', '#8fcf62']), t = Math.floor(rnd() * 4), by = y + 192; if (t === 0) blobRect(g, px - 15, by - 40 - rnd() * 16, 30, 44, 10, c, 4); if (t === 1) { g.beginPath(); g.arc(px, by - 20, 19, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } if (t === 2) { blobRect(g, px - 9, by - 62, 18, 62, 8, c, 4); blobRect(g, px - 5, by - 74, 10, 16, 4, c, 3); } if (t === 3) { g.beginPath(); g.moveTo(px - 19, by); g.lineTo(px, by - 52); g.lineTo(px + 19, by); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } }
    shine(g, x + 35, y + 79, 186, 118, 'rgba(255,255,255,.42)'); blobRect(g, x + 30, y + 216, 196, 26, 8, C.set(tr).multiplyScalar(.75).getStyle()); }
  return [a, o, e];
}
function ground(kind) {
  const S = 512, [a, g] = cv(S); g.fillStyle = { asphalt: '#fff', walk: '#fff', grass: '#fff', sand: '#fff', paver: '#fff' }[kind]; g.fillRect(0, 0, S, S);
  if (kind === 'walk') { g.strokeStyle = '#c3b6b0'; g.lineWidth = 7; g.lineCap = 'round'; for (const t of [0, 256, 512]) { g.beginPath(); g.moveTo(t, 0); g.lineTo(t, S); g.moveTo(0, t); g.lineTo(S, t); g.stroke(); } for (let i = 0; i < 4; i++) { const x = rnd() * 440 + 20, y = rnd() * 440 + 20; g.lineWidth = 5; g.strokeStyle = '#ddd2cb'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(16, 40), y + rr(-8, 8)); g.stroke(); } }
  if (kind === 'paver') for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) { if (rnd() < .45) blobRect(g, x * 128 + (y % 2) * 64 + 8, y * 128 + 8, 112, 112, 20, pick(['#f0ddd0', '#e8d2c6', '#fff6ea'])); }
  if (kind === 'grass') for (let i = 0; i < 34; i++) { const x = rnd() * S, y = rnd() * S; g.strokeStyle = pick(['#c4dcae', '#d2e6bc', '#fbffd8']); g.lineWidth = 7; g.lineCap = 'round'; for (const d of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + d * .5, y); g.lineTo(x + d * 1.3, y - 17 - (d ? 0 : 6)); g.stroke(); } }
  if (kind === 'sand') for (let i = 0; i < 16; i++) { g.strokeStyle = '#eadfc8'; g.lineWidth = 6; g.lineCap = 'round'; const x = rnd() * 430, y = rnd() * S; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 12, x + 44, y); g.quadraticCurveTo(x + 60, y + 8, x + 74, y); g.stroke(); }
  if (kind === 'asphalt') for (let i = 0; i < 12; i++) { const x = rnd() * 470, y = rnd() * 490; if (i < 4) blobRect(g, x, y, rr(40, 90), rr(24, 50), 16, '#eeeaf2'); else { g.strokeStyle = '#dcd6e4'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(12, 34), y); g.stroke(); } }
  return tex(a);
}
function snowy() { const S = 512, [a, g] = cv(S); let s = 91; const r = () => (s = (s * 211 + 1663) % 7875) / 7875; g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const x = r() * 420, y = r() * S, w = 26 + r() * 60; g.strokeStyle = r() < .5 ? '#dcecfb' : '#e8f2fd'; g.lineWidth = 7 + r() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 11, x + w, y); g.stroke(); } return tex(a); }
const SHOPS = ['Bagel Lagoon', 'Pho Real', 'Wok This Way', 'Slurp City', 'Dim Sum & Then Sum', 'Lettuce Eat', 'Pizza the Action', 'Brew Ha Ha', 'Sole Mates', 'Shear Madness', 'Sock Exchange', 'Thai Tanic', 'Nacho Average', 'Curl Up & Dye', 'Frying Nemo', 'Bread Zeppelin', 'Kicks & Giggles', 'Vinyl Frontier', 'Pane in the Glass', 'Tale Waggers Books', 'Juice Almighty', 'Sock It To Me', 'Lawn & Order', 'Spex in the City', 'Surelock Homes', 'Jean Therapy', 'Pawn Shrimp', 'Game Over Arcade', 'Bean Me Up', 'Tan Talize', 'Knead to Know', 'Board Silly',
  'DISGUISE THE LIMIT', 'NOODLE KING', 'FENDER BENDER', 'DONUT PLANET', 'CITY MUSEUM', 'CRITTER CONTROL', 'Boardwalk Arcade'];
function signs() {
  const [a, g] = cv(2048, 2048), cols = [['#1d2b38', '#ffd166'], ['#d5452f', '#fff4e0'], ['#0f6e62', '#ffe9b8'], ['#f4b731', '#3a2412'], ['#fff6e6', '#c23b2b'], ['#29408f', '#ffffff'], ['#e8628a', '#fff'], ['#f7f3ea', '#184f47']];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 64; i++) { const x = (i % 4) * 512, y = Math.floor(i / 4) * 128, [b, f] = i >= 32 ? [['#c2307a', '#fff2a8'], ['#d5321f', '#ffd84d'], ['#1287a8', '#fff'], ['#ff8fb4', '#5a1e3a'], ['#243447', '#f2e6c8'], ['#22303a', '#ff7a3d']][(i - 32) % 6] : cols[i % 8];
    g.fillStyle = b; g.fillRect(x, y, 512, 128); g.strokeStyle = f; g.globalAlpha = .55; g.lineWidth = 5; g.strokeRect(x + 11, y + 11, 490, 106); g.globalAlpha = 1; g.fillStyle = f;
    const t = SHOPS[i % SHOPS.length]; let s = 66; do { g.font = `600 ${s}px Lexend, Verdana, sans-serif`; s -= 3; } while (g.measureText(t).width > 450); g.fillText(t, x + 256, y + 68); }
  return tex(a, true, false);
}
function billboards() {
  const [a, g] = cv(2048, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
  const F = '"Shrikhand", "Lexend", sans-serif', L = 'Lexend, Verdana, sans-serif';
  const bb = (x, y, bg, fn) => { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 1024, 512); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, 1024, 512); fn(); g.restore(); };
  bb(0, 0, '#ff7a3d', () => { g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(800, 260, 300, 0, 7); g.fill(); g.fillStyle = '#5a1e3a'; g.beginPath(); g.arc(800, 260, 165, 0, 7); g.fill(); g.fillStyle = '#ff8fb4'; g.beginPath(); g.arc(800, 250, 150, 0, 7); g.fill(); g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(800, 250, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `110px ${F}`; g.fillText('Donut', 310, 180); g.fillText('worry.', 310, 310); g.font = `500 42px ${L}`; g.fillText('Donut Planet, open late', 310, 420); });
  bb(1024, 0, '#22303a', () => { g.strokeStyle = '#ff7a3d'; g.lineWidth = 26; g.beginPath(); g.arc(790, 250, 165, 0, 7); g.stroke(); g.fillStyle = '#7fae4b'; g.beginPath(); g.ellipse(790, 270, 100, 58, 0, 0, 7); g.fill(); g.beginPath(); g.arc(752, 210, 30, 0, 7); g.arc(828, 210, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(675, 135); g.lineTo(905, 365); g.stroke(); g.fillStyle = '#fff'; g.font = `600 78px ${L}`; g.fillText('SEEN A GATOR?', 320, 170); g.font = `400 50px ${L}`; g.fillStyle = '#ffb48f'; g.fillText('No you didn’t.', 320, 270); g.fillText('Call Critter Control.', 320, 340); });
  bb(0, 512, '#1287a8', () => { g.fillStyle = '#8fe3f2'; for (let i = 0; i < 26; i++) { g.globalAlpha = .4; g.beginPath(); g.arc(rnd() * 1024, rnd() * 512, 8 + rnd() * 40, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = `190px ${F}`; g.fillText('Gulp!', 512, 220); g.font = `500 52px ${L}`; g.fillText('The soda that burps back', 512, 400); });
  bb(1024, 512, '#f7ecd2', () => { g.fillStyle = '#c2307a'; g.font = `108px ${F}`; g.fillText('Be anybody.', 512, 190); g.fillStyle = '#3a2140'; g.font = `500 56px ${L}`; g.fillText('Disguise the Limit costumes', 512, 330); g.fillStyle = '#c2307a'; g.fillRect(212, 400, 600, 14); });
  return tex(a, true, false);
}

export const mats = {};
export const night = { v: 0 };
function facadeMat(cs) { return toon({ map: tex(cs[0]), mask: tex(cs[1], false), emissiveMap: tex(cs[2]), emissive: '#fff', emissiveIntensity: 0, vertexColors: true }); }
export function makeMats() {
  for (const k of ['brick', 'stucco', 'office', 'glass']) mats[k] = facadeMat(facade(k)); mats.shop = facadeMat(shopfront());
  for (const k of ['asphalt', 'walk', 'grass', 'sand', 'paver']) mats[k] = toon({ map: ground(k), vertexColors: true });
  mats.snow = toon({ map: snowy(), vertexColors: true, color: '#eef6ff' }); mats.road = toon({ map: mats.asphalt.map, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); mats.plain = toon({ vertexColors: true }); mats.metal = toon({ vertexColors: true, gloss: .5 }); mats.mark = toon({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const sg = signs(); mats.sign = toon({ map: sg, emissiveMap: sg, emissive: '#fff', emissiveIntensity: .12 }); const bb = billboards(); mats.bill = toon({ map: bb, emissiveMap: bb, emissive: '#fff', emissiveIntensity: .12 }); mats.neon = new THREE.MeshBasicMaterial({ vertexColors: true });
  for (const [k, v] of [['grass', .97], ['plain', .92], ['walk', .6], ['paver', .6], ['sand', .55], ['asphalt', .22], ['road', .22], ['metal', .7], ['brick', .92], ['stucco', .92], ['office', .92], ['glass', .9], ['shop', .92]]) snowify(mats[k], v);
}
/* ---------- build ---------- */
const chunks = new Map();
// while this is on, a building keeps its walls to bump into but draws nothing: the town hall brings its own outside
let ghost = null; const OWN = [[-106.6, -21.4, 'hallB'], [-85.4, -85.4, 'fbiB'], [96, 158, 'ciaB']]; // these buildings draw their own outside
export const G = (m, x, z) => { if (ghost) return ghost; const k = m + '|' + Math.floor((x + 300) / 150) + '|' + Math.floor((z + 300) / 150); return chunks.get(k) || chunks.set(k, new Geo()).get(k); };
export const spots = { manholes: [], carts: [], parks: [], ducks: [], lamps: [], trees: [], props: [], lights: [], guards: [], cages: [], benches: [], palms: [], doors: [], fronts: [], blds: [], occ: [] };
// buildings you can go up: footprint, roof height and how many stories the windows show
const storey = o => { o.id = spots.blds.length; o.doors = []; spots.blds.push(o); return o; }, enters = B => { const d = spots.doors.at(-1); d.b = B; B.doors.push(d); }, taken = (x, z, w, d, y) => spots.occ.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, y]), late = [];
const cyl = (r, h, s = 12, r2 = r) => new THREE.CylinderGeometry(r2, r, h, s).translate(0, h / 2, 0);
const BRICK = ['#e2694c', '#d1523f', '#f0935c', '#b8596a', '#f2b56b', '#c96a58', '#9a6fb0'], CANDY = ['#ff9f8a', '#74d6cb', '#ffd75e', '#8fbdf5', '#ff98c0', '#b9e27a', '#fff4e4', '#ffb46b'],
  TOWER = ['#ffffff', '#cfe3ee', '#b7d5d8', '#e8dccb', '#c7c9d8', '#9fb7c9'], OFFICE = ['#ffe3b0', '#f0b98a', '#cfe0f2', '#e08f6c', '#a9c3e0', '#ffd0a8'];

function sign(x, y, z, side, id, w = 4.2, h = 1.05) {
  const u = (id % 4) / 4, v = 1 - (Math.floor(id / 4) + 1) / 16, uv = [u + .002, v + .001, u + .248, v + .0615], g = G('sign', x, z), f = G('plain', x, z), t = .12, a = w / 2;
  const [ux, uz] = [[1, 0], [0, -1], [-1, 0], [0, 1]][side], nx = -uz, nz = ux;
  f.box(x + nx * .03, y - .06, z + nz * .03, Math.abs(ux) * (w + .15) + Math.abs(nx) * .14, h + .12, Math.abs(uz) * (w + .15) + Math.abs(nz) * .14, '#2a2f36');
  g.wall(x - ux * a + nx * t, z - uz * a + nz * t, x + ux * a + nx * t, z + uz * a + nz * t, y, y + h, uv, '#fff');
}
function awning(x, z, side, w, y, c) {
  const g = G('plain', x, z), [ux, uz] = [[1, 0], [0, -1], [-1, 0], [0, 1]][side], nx = -uz, nz = ux, n = Math.max(4, Math.round(w / .6)), dp = 1.7;
  for (let i = 0; i < n; i++) {
    const a = (i / n - .5) * w, b = ((i + 1) / n - .5) * w, col = i % 2 ? '#fff8ec' : c;
    const A = [x + ux * a + nx * dp, y, z + uz * a + nz * dp], B = [x + ux * b + nx * dp, y, z + uz * b + nz * dp], Q = [x + ux * b, y + .75, z + uz * b], D = [x + ux * a, y + .75, z + uz * a];
    g.quad(A, B, Q, D, [0, 0, 1, 0, 1, 1, 0, 1], col); g.quad(D, Q, B, A, [0, 0, 1, 0, 1, 1, 0, 1], col);
    g.quad([A[0], y - .3, A[2]], [B[0], y - .3, B[2]], B, A, [0, 0, 1, 0, 1, 1, 0, 1], col);
  }
  if (!ghost) addBox(x + nx * dp / 2, z + nz * dp / 2, Math.abs(ux) * w + Math.abs(nx) * dp, Math.abs(uz) * w + Math.abs(nz) * dp, y + .1, y + .45, { bounce: 1, thin: 1 });
}
function bld({ x, z, w, d, h, st = 'brick', col = '#fff', y0 = 0, shop = [], aw, roof = '#8d8f92', cap = true, nocol }) {
  const y = y0 || .15, base = shop.length ? 4.2 : 0, fh = 3.4, fl = Math.max(1, Math.round((h - base) / fh)), H = y + base + fl * fh, a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2;
  const S = [[a, f, b, f, w], [b, f, b, e, d], [b, e, a, e, w], [a, e, a, f, d]], ro = Math.floor(rnd() * 4), v = ro / 4;
  S.forEach(([ax, az, bx, bz, L], i) => {
    const n = Math.max(1, Math.round(L / 3.2)), u = Math.floor(rnd() * 4) / 4;
    if (base) {
      if (shop.includes(i)) { const m = Math.max(1, Math.round(L / 4.2)), r = Math.floor(rnd() * 4) / 4; if (!ghost) spots.fronts.push({ ax, az, bx, bz, L, y, col }); }
      else G('plain', x, z).wall(ax, az, bx, bz, y, y + base, [0, 0, 1, 1], C.set(col).multiplyScalar(.8).getHex());
    }
    const N2 = 5, am = Math.min(1.6, Math.max(.8, L / 14)), of = t => (-.2 * Math.sin(t * Math.PI) + .3 * t * t * t) * am, dx = (bx - ax) / L, dz = (bz - az) / L; // gentle belly and flare
    for (let q = 0; q < N2; q++) { const t0 = q / N2, t1 = (q + 1) / N2, a0 = of(t0), a1 = of(t1), Y0 = y + base + (H - y - base) * t0, Y1 = y + base + (H - y - base) * t1, V0 = v + fl / 4 * t0, V1 = v + fl / 4 * t1, pt = (px, pz, e, o) => [px + dx * e - dz * o, 0, pz + dz * e + dx * o]; const A = pt(ax, az, -a0, a0), B = pt(bx, bz, a0, a0), Q = pt(bx, bz, a1, a1), D2 = pt(ax, az, -a1, a1); A[1] = B[1] = Y0; Q[1] = D2[1] = Y1; G(st, x, z).quad(A, B, Q, D2, [u, V0, u + n / 4, V0, u + n / 4, V1, u, V1], col); }
  });
  if (!ghost) (spots.towers ||= []).push({ x, z, w, d, y: y0, H, col: st === 'glass' ? '#62bccb' : col });
  const g = G('plain', x, z);
  g.top(a - .5, e - .5, b + .5, f + .5, H, rgb(roof));
  const light = C.set(col).lerp(new THREE.Color('#fff'), .5).getStyle(), t = .5, ph = cap ? .75 : .35, fx = .3 * Math.min(1.6, Math.max(.8, w / 14)), fz = .3 * Math.min(1.6, Math.max(.8, d / 14));
  for (const [cx, cz, cw, cd] of [[x, f - t / 2 + .15 + fz, w + .6 + 2 * fx, t], [x, e + t / 2 - .15 - fz, w + .6 + 2 * fx, t], [a + t / 2 - .15 - fx, z, t, d + 2 * fz], [b - t / 2 + .15 + fx, z, t, d + 2 * fz]]) g.box(cx, H - .35, cz, cw, ph + .35, cd, light);
  if (base) for (const i of [0, 1, 2, 3]) if (shop.includes(i)) { const s = S[i], mx = (s[0] + s[2]) / 2, mz = (s[1] + s[3]) / 2, ho = i % 2 === 0; g.box(mx, y + base - .12, mz, ho ? w + .3 : .3, .24, ho ? .3 : d + .3, light); }
  if (!nocol) addBox(x, z, w, d, y0, H);
  return H;
}
function roofStuff(x, z, w, d, H, lv = 1) {
  const g = G('plain', x, z), m = G('metal', x, z), n = Math.floor(rr(1, 3.5) * lv);
  for (let i = 0; i < n; i++) { const a = x + rr(-.3, .3) * w, b = z + rr(-.3, .3) * d, s = rr(1.2, 2.2); g.box(a, H, b, s, s * .7, s, '#c9cdd0', '#8b9196'); m.add(cyl(s * .3, .12), a, H + s * .7, b, '#596067'); addBox(a, b, s, s, H, H + s * .7, {}); }
  if (rnd() < .4 && w > 7 && d > 7) { const a = x + rr(-.2, .2) * w, b = z + rr(-.2, .2) * d; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.box(a + i * .8, H, b + j * .8, .16, 1.8, .16, '#4b3a30'); g.add(cyl(1.25, 2.3, 14), a, H + 1.8, b, '#9a6a45'); g.add(new THREE.ConeGeometry(1.4, .9, 14), a, H + 4.5, b, '#5d6a70'); addBox(a, b, 2.2, 2.2, H, H + 4.1, {}); }
}
const tree = (x, z, s = 1, y = .15) => { const T = [x, y, z, s * rr(.85, 1.2), rnd() * 6.28, Math.floor(rnd() * 3)]; if (x > -116 && x < -97 && z > -11 && z < -5) return; /* keep the steps of Town Hall clear */ if (x > 179 && x < 189 && z > 12 && z < 52 || x > 141 && x < 166 && z > 50 && z < 58) return; /* and the way out of the C.C.C.C. garage */ if ([[54.9, -31], [33, -54.9], [24, -9.1]].some(q => Math.abs(x - q[0]) < .8 && Math.abs(z - q[1]) < .8)) return; /* or the doors of the Ratz-Curlton */ spots.trees.push(T); addBox(x, z, .5, .5, 0, 3, { thin: 1 }); };
const prop = (t, x, z, ry = 0, y = .15) => spots.props.push({ t, x, y, z, ry });
function dumpster(x, z, ry = 0) { const g = G('plain', x, z), w = ry ? 1.3 : 2.4, d = ry ? 2.4 : 1.3; g.box(x, .3, z, w, 1, d, '#2f7a5a'); g.box(x, 1.3, z, w + .1, .14, d + .1, '#23403a'); g.box(x, .15, z, w * .8, .2, d * .8, '#222'); addBox(x, z, w, d, 0, 1.44, { hide: 1 }); }

function rows(a, b, k) {
  const cx = X(a) + 32, cz = X(b) + 32, noodle = k === 'N', sea = k === 'S', n = noodle ? 4 : sea ? 3 : 5, lw = 40 / n, dp = noodle ? 15 : 14;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const x = cx - 20 + lw * (i + .5), z = cz + s * (20 - dp / 2), side = s > 0 ? 0 : 2, sp = SPECIAL[`${a},${b},${s},${i}`];
    const col = sp ? sp.col : noodle || sea ? pick(CANDY) : pick(BRICK), st = sp ? 'stucco' : noodle || sea ? pick(['stucco', 'brick']) : 'brick', shop = noodle || sea || sp || (rnd() < .25 && `${a},${b},${s},${i}` !== HOME);
    const h = sp ? 7.6 : noodle ? rr(9, 18) : sea ? rr(7, 11.5) : rr(9.5, 15), w = lw - (noodle ? .1 : 0);
    const sides = [side]; if (i === 0) sides.push(3); if (i === n - 1) sides.push(1);
    const H = bld({ x, z, w, d: dp, h, st, col, shop: shop ? sides : [], roof: pick(['#9a9c9e', '#b0a89c', '#7f868b']) });
    const fz = cz + s * 20, gg = G('plain', x, z), B = storey({ x, z, w, d: dp, H, rw: w, rd: dp, n: Math.round((H - .15 - (shop ? 4.2 : 0)) / 3.4) + (shop ? 1 : 0) });
    if (shop) {
      const id0 = sp ? sp.sign : Math.floor(rnd() * 32), id = sea && i === 1 && !sp && id0 !== 27 ? 38 : id0; sign(x, 4.42, fz, side, id, Math.min(lw - 1.2, 6)); if (!sp || sp.aw !== 0) awning(x, fz, side, lw - .9, 3.05, sp ? sp.awc : pick(['#d8452f', '#1e8a7a', '#e59a22', '#2f5fa8', '#c2307a']));
      if (noodle) { const c = pick(['#ff4f7a', '#39e0d0', '#ffd23f', '#ff7a3d', '#8f7bff']), nx = x + lw / 2 - .7; for (let q = 0; q < 3; q++) G('neon', x, z).box(nx, 5.6 + q * 1.35, fz + s * .75, .16, 1.1, 1.1, c); gg.box(nx, 5.4, fz + s * .75, .1, 4.3, 1.3, '#2a2f36'); if (rnd() < .6) for (let q = 0; q < 4; q++) G('neon', x, z).add(new THREE.SphereGeometry(.3, 10, 8), x - lw * .35 + q * lw * .23, 4.05, fz + s * 1.75, '#ff5a3c', 1, .85, 1); }
      if (sp) spots[sp.key] = { x, z: fz + s * 2.6, side: s }; if (sp && sp.key === 'paint') { door(x, fz, side, 'custom', 'Fender Bender Customs', .15, '#ff4fa0'); const d = spots.late = spots.doors.pop(); d.i = 985; } /* it joins the list last, so that every other door keeps its number */ else door(x, fz, side, sp && sp.key === 'costume' ? 'costume' : id === 27 || id === 38 ? 'arcade' : FOODY.includes(id) ? 'cafe' : 'shop', nameOf(id)), enters(B);
      if (rnd() < .45 && !sp) { prop('table', x - 1.6, fz + s * 2.2); prop('table', x + 1.8, fz + s * 2.2); }
    } else {
      // stoop, door and a little fire escape
      gg.box(x - 1.6, .15, fz + s * .9, 1.9, .5, 1.8, '#a58a78'); gg.box(x - 1.6, .65, fz + s * .55, 1.9, .5, 1.1, '#a58a78'); addBox(x - 1.6, fz + s * .9, 1.9, 1.8, 0, .55); addBox(x - 1.6, fz + s * .5, 1.9, 1, 0, 1.1);
      { const own = `${a},${b},${s},${i}` === HOME; door(x - 1.6, fz, side, own ? 'mine' : 'home', own ? 'Sunny Side Apartments' : pick(['the Hendersons', 'the Okafors', 'Mrs. Pickle', 'the Garcias', 'Gus', 'the Nguyens', 'Big Tony', 'the Patels', 'Aunt Bev']) , 1.15); enters(B); if (own) { spots.home = { x: x - 1.6, z: fz + s * 1.6 }; gg.box(x + 1.7, 1.2, fz + s * .3, 2.2, 1.1, .14, '#ff5b3a'); gg.box(x + 1.7, 1.3, fz + s * .36, 1.9, .9, .1, '#fff4e0'); } }
      if (rnd() < .5) { const m = G('plain', x, z); for (let y = 4.4; y < H - 2; y += 3.4) { m.box(x + 1.4, y, fz + s * .6, 3.2, .1, 1.2, '#39424a'); m.box(x + 1.4, y + .9, fz + s * 1.17, 3.2, .06, .06, '#39424a'); for (let q = -1.5; q <= 1.6; q += .5) m.box(x + 1.4 + q, y + .1, fz + s * 1.17, .05, .85, .05, '#39424a'); addBox(x + 1.4, fz + s * .6, 3.2, 1.2, y, y + .1, { thin: 1 }); } }
    }
    if (i === 0 || i === n - 1) for (const q of [0]) if (shop && rnd() < .7) awning(i ? x + w / 2 : x - w / 2, z, i ? 1 : 3, dp - 2, 3.05, pick(['#d8452f', '#1e8a7a', '#e59a22']));
    roofStuff(x, z, w, dp, H, .8);
    if (sp && sp.key === 'donut') { taken(x, z + s * 2, 7, 3.4, H); const t = new THREE.TorusGeometry(2.1, .95, 18, 36); gg.add(t, x, H + 3.4, z + s * 2, '#d99a55'); gg.add(new THREE.TorusGeometry(2.1, .86, 18, 36), x, H + 3.4, z + s * 2.22, '#ff8fb4'); for (let q = 0; q < 26; q++) { const an = rnd() * 6.28, r = rr(1.5, 2.7); gg.add(new THREE.CapsuleGeometry(.07, .2, 3, 6), x + Math.cos(an) * r, H + 3.4 + Math.sin(an) * r, z + s * (3.02 - Math.abs(r - 2.1) * .45), pick(['#fff', '#ffd84d', '#4fc3d9', '#8a5bd6']), 1, 1, 1, 0, 0, rnd() * 3); } gg.box(x, H, z + s * 2, .5, .6, .5, '#666'); }
    if (rnd() < .22) billboard(x, H, z + s * 3, side, Math.min(w - .6, 8));
    if (rnd() < .2) { spots.ducks.push([x, H + .1, z]); taken(x, z, 1.2, 1.2, H); } if (sp && sp.key === 'costume') taken(x, fz + s * 2.6 + 9, 3, 3, H);
  }
  // back alley
  const g = G('plain', cx, cz);
  G('paver', cx, cz).top(cx - 20, cz - (20 - dp), cx + 20, cz + (20 - dp), .165, '#cbbccb');
  for (let i = 0; i < 3; i++) dumpster(cx + rr(-17, 17), cz + pick([-1, 1]) * (20 - dp - .9));
  for (let i = 0; i < 5; i++) { prop(pick(['bin', 'crate', 'crate', 'bin']), cx + rr(-17, 17), cz + rr(-3.5, 3.5)); }
  if (rnd() < .6) { for (let q = -12; q <= 12; q += .9) g.box(cx + q, .15, cz, .08, 1.5, .08, '#6a4c39'); g.box(cx, .7, cz, 25, .14, .06, '#7d5b45'); g.box(cx, 1.35, cz, 25, .14, .06, '#7d5b45'); addBox(cx, cz, 25, .3, 0, 1.6, { thin: 1 }); }
}
const FOODY = [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 14, 15, 26, 28, 30, 33, 35], DC = ['#ff6b4a', '#2f9f94', '#ffb52e', '#4a78c8', '#c2487f', '#7a5bd0'];
const nameOf = id => SHOPS[id % SHOPS.length].replace('DISGUISE THE LIMIT', 'Disguise the Limit').replace('NOODLE KING', 'Noodle King').replace('FENDER BENDER', 'Fender Bender Customs').replace('DONUT PLANET', 'Donut Planet');
// a real door you can walk through
export function door(x, z, side, kind, name, y = .15, col = pick(DC)) {
  const g = G('plain', x, z), [ux, uz] = [[1, 0], [0, -1], [-1, 0], [0, 1]][side], nx = -uz, nz = ux, bx = (o, yy, w, h, t, c, a = 0) => g.box(x + nx * o + ux * a, y + yy, z + nz * o + uz * a, Math.abs(ux) * w + Math.abs(nx) * t, h, Math.abs(uz) * w + Math.abs(nz) * t, c);
  bx(.06, 0, 1.75, 2.75, .2, '#fff4e0'); bx(.12, 0, 1.4, 2.5, .2, col); bx(.2, 1.35, .85, .75, .1, '#8fd8ee'); bx(.2, .25, .95, .7, .08, dkc(col)); bx(.28, 1.05, .12, .12, .12, '#ffd23f', .5); bx(.8, 0, 1.5, .04, .9, '#8a6a52'); G('neon', x, z).box(x + nx * .2, y + 2.85, z + nz * .2, .3, .2, .3, '#ffe9a8');
  spots.doors.push({ x: x + nx * .9, z: z + nz * .9, y, nx, nz, kind, name, i: spots.doors.length });
}
const dkc = c => C.set(c).multiplyScalar(.75).getStyle();
function billboard(x, y, z, side, w) {
  taken(x, z, side % 2 ? 1.4 : w + .6, side % 2 ? w + .6 : 1.4, y); const h = w / 2, id = Math.floor(rnd() * 4), u = (id % 2) / 2, v = id < 2 ? .5 : 0, g = G('plain', x, z), [ux, uz] = [[1, 0], [0, -1], [-1, 0], [0, 1]][side], nx = -uz, nz = ux;
  for (const s of [-.35, .35]) g.box(x + ux * w * s, y, z + uz * w * s, .22, 1.5 + h, .22, '#4a5258');
  g.box(x + nx * .12, y + 1.4, z + nz * .12, Math.abs(ux) * w + .3, h + .3, Math.abs(uz) * w + .3, '#a58fc0');
  G('bill', x, z).wall(x - ux * w / 2 + nx * .3, z - uz * w / 2 + nz * .3, x + ux * w / 2 + nx * .3, z + uz * w / 2 + nz * .3, y + 1.55, y + 1.55 + h, [u, v, u + .5, v + .5], '#fff');
}
// the Ratz-Curlton: one wide stone tower where a plain glass one would have been. The bank keeps a corner of the ground floor
function ratzLot(B) {
  const s0 = seed, [bank, hotel] = B.doors, H = bld({ x: 32, z: -32, w: 34, d: 34, h: 79, st: 'office', col: '#ffe9c8', shop: [0, 1, 2, 3], roof: '#a3a7aa' }); seed = s0; Object.assign(B, { x: 32, z: -32, w: 34, d: 34, rw: 34, rd: 34, H: 117.8, n: 28, crown: 0, hut: undefined, body: H });
  Object.assign(bank, { x: 42.6, z: -14.1 }); Object.assign(hotel, { x: 32, z: -49.9 }); bank.b = { ...B, ratz: 1, n: 3, tower: 0, doors: [bank] }; B.doors = [hotel]; const front = { ...hotel, x: 26, z: -14.1, nz: 1, i: 986, ri: hotel.i, b: B }; B.doors.push(front); B.ways = [[front], [hotel]]; spots.ratz = B; spots.ratzDoor = front;
}
function downtown(a, b) {
  const cx = X(a) + 32, cz = X(b) + 32, core = Math.abs(a - 4) + Math.abs(b - 2.5), t = rnd(), all = [0, 1, 2, 3], hh = () => Math.max(18, rr(62, 100) - core * 13);
  G('paver', cx, cz).top(cx - 20, cz - 20, cx + 20, cz + 20, .165, '#efe6da');
  const tower = (x, z, w, d, h) => {
    const own = OWN.find(q => Math.abs(x - q[0]) < .1 && Math.abs(z - q[1]) < .1), c4 = cx === 160 && cz === 32, rz = cx === 32 && cz === -32; if (own || c4 || rz) ghost = new Geo(); if (c4 || rz) clear = 1;
    const st = pick(['glass', 'glass', 'office', 'brick', 'office']), col = st === 'glass' ? pick(TOWER) : st === 'brick' ? pick(BRICK) : pick(OFFICE);
    let H = bld({ x, z, w, d, h: h * .5, st, col, shop: all, roof: '#a3a7aa' }); rnd(); rnd(); const B = storey({ x, z, w, d, H: 0, rw: w - 7, rd: d - 7, n: 0, tower: 1 });
    door(x + 2.6, z + d / 2, 0, 'office', pick(['Synergy Partners', 'Blandco', 'Spreadsheets & Sons', 'Yes Sir Inc.', 'Paperclip Global', 'MegaMeh'])); enters(B); door(x + 2.6, z - d / 2, 2, 'office', pick(['Synergy Partners', 'Blandco', 'Spreadsheets & Sons', 'Paperclip Global', 'MegaMeh'])); enters(B);
    if (rnd() < .6) awning(x, z + d / 2, 0, Math.min(w - 2, 9), 3.05, pick(['#d8452f', '#1e8a7a', '#e59a22', '#2f5fa8'])); if (rnd() < .6) awning(x, z - d / 2, 2, Math.min(w - 2, 9), 3.05, pick(['#d8452f', '#1e8a7a', '#e59a22', '#2f5fa8']));
    H = bld({ x, z, w: w - 3, d: d - 3, h: h * .34, st, col, y0: H, roof: '#a3a7aa' }); H = bld({ x, z, w: w - 7, d: d - 7, h: h * .16, st, col, y0: H, roof: '#8f9498' }); B.H = H; B.n = Math.round((H - 4.35) / 3.4) + 1;
    const g = G('plain', x, z), m = G('metal', x, z); if (rnd() < .55) { taken(x, z, 1, 1, H); addBox(x, z, .7, .7, H, H + h * .2); m.add(cyl(.3, h * .2, 8, .06), x, H, z, '#dfe5e8'); G('neon', x, z).add(new THREE.SphereGeometry(.35, 8, 6), x, H + h * .2, z, '#ff4a3a'); } else if (rnd() < .5) { B.crown = 1; for (const i of [-1, 1]) for (const j of [-1, 1]) { const a = x + i * (w / 2 - 4.1), b = z + j * (d / 2 - 4.1); g.box(a, H, b, .55, 3.9, .55, '#fff4e0'); addBox(a, b, .55, .55, H, H + 3.9); } g.add(new THREE.ConeGeometry((w - 7) * .72, 7, 4).rotateY(Math.PI / 4), x, H + 7.3, z, pick(['#4d8f86', '#c79a4a', '#6c7680']), 1, 1, (d - 7) / (w - 7)); } else roofStuff(x, z, w - 8, d - 8, H); if (ghost) { if (own) spots[own[2]] = B; ghost = null; } clear = 0; if (c4) (spots.c4lot ||= []).push(B); if (rz) ratzLot(B);
  };
  if (t < .3) { tower(cx, cz - 2, 26, 26, hh() * 1.1); const rz = cx === 32 && cz === -32, T0 = spots.trees.length; if (rz) { ghost = new Geo(); clear = 1; } for (const [i, j] of [[-16, 16], [16, 16], [-16, -17], [16, -17], [0, 17]]) { G('plain', cx, cz).box(cx + i, .15, cz + j, 2.4, .6, 2.4, '#d8cdbd'); addBox(cx + i, cz + j, 2.4, 2.4, 0, .75); tree(cx + i, cz + j, .8, .7); } if (rz) { ghost = null; clear = 0; spots.trees.length = T0; } }
  else if (t < .65) { tower(cx - 10.6, cz, 18, 34, hh()); tower(cx + 10.6, cz - 9.5, 18, 19, hh() * .8); const H = bld({ x: cx + 10.6, z: cz + 11, w: 18, d: 16, h: 9, st: 'office', col: pick(OFFICE), shop: all }); roofStuff(cx + 10.6, cz + 11, 18, 16, H); const B = storey({ x: cx + 10.6, z: cz + 11, w: 18, d: 16, H, rw: 18, rd: 16, n: 2 }); late.push(k => { const id = [29, 31, 12, 23, 13, 8][k % 6]; sign(cx + 10.6, 4.42, cz + 19, 0, id, 6); door(cx + 10.6, cz + 19, 0, FOODY.includes(id) ? 'cafe' : 'shop', nameOf(id), .15, DC[k % 6]); enters(B); }); taken(cx + 10.6, cz + 9, 1.2, 1.2, H); billboard(cx + 10.6, H, cz + 15, 0, 13); spots.ducks.push([cx + 10.6, H + .1, cz + 9]); }
  else for (const i of [-1, 1]) for (const j of [-1, 1]) tower(cx + i * 10.6, cz + j * 10.6, 18, 18, hh() * rr(.6, 1.05));
}
function docks(a, b) {
  const cx = X(a) + 32, cz = X(b) + 32, g = G('plain', cx, cz);
  G('asphalt', cx, cz).top(cx - 20, cz - 20, cx + 20, cz + 20, .165, '#b3aec4', 1 / 8);
  if ((a + b) % 2) {
    const c = pick(['#8d6d5b', '#5f7f8c', '#a5523f']), H = 9, B = storey({ x: cx, z: cz - 9, w: 36, d: 18, H: 0, rw: 36, rd: 18, n: 2 }); B.H = bld({ x: cx, z: cz - 9, w: 36, d: 18, h: H, st: 'brick', col: c, roof: '#6f777d' });
    door(cx + 5.5, cz + .02, 0, 'ware', pick(['Warehouse 9', 'Crate Expectations', 'Dock & Roll Storage'])); enters(B); door(cx - 5.5, cz + .02, 0, 'ware', 'Loading Bay'); enters(B);
    for (let i = -1; i <= 1; i++) { g.box(cx + i * 11, .15, cz + .02, 6, 4.4, .2, '#d9d4c6'); for (let q = 0; q < 6; q++) g.box(cx + i * 11, .4 + q * .7, cz + .08, 5.8, .06, .2, '#9b968a'); }
    for (let i = 0; i < 4; i++) stack(cx - 14 + i * 8.5, cz + 13, 1 + Math.floor(rnd() * 2), 0);
    ramp(cx + 13, cz + 6, Math.PI / 2, 4.5, 8, 2.1); for (let i = 0; i < 6; i++) prop('crate', cx - 16 + rnd() * 20, cz + 5 + rnd() * 2);
  } else {
    for (let r = -1; r <= 1; r++) for (let i = 0; i < 3; i++) if (rnd() < .85) stack(cx - 13 + i * 13, cz + r * 13, 1 + Math.floor(rnd() * 3), 0, 1, (spots.cranes ||= []).length);
    ramp(cx - 6.5, cz + 6.5, -Math.PI / 2, 4.5, 8, 2.3); dumpster(cx + 6, cz + 6.5);
    // crane: only the legs and the rail stand still, js/crane.js moves the rest
    (spots.cranes ||= []).push([cx, cz]);
    const m = '#f0a52b', x = cx + 18.5, z = cz; for (const s of [-1, 1]) { g.box(x, .15, z + s * 13, .9, 19.6, .9, m); addBox(x, z + s * 13, .9, .9, 0, 19.6); g.box(x, .15, z + s * 13, 1.7, .7, 1.7, '#3a3f4c'); for (let q = 0; q < 20; q++) g.box(x - .55, 1 + q * .9, z + s * 13, .08, .1, .7, '#8a96a8'); g.box(x, 9, z + s * 13, 1, .5, 1, '#c97f14'); } g.box(x, 19.6, z, 1.3, 1.1, 34, m);
  }
}
function stack(x, z, n, y, dck, yd) {
  if (yd !== undefined) { const c = []; for (let i = 0; i < n; i++) c.push(pick(['#c94b33', '#2c7f8c', '#e0a02d', '#3b5f9a', '#5a8f52', '#d9d4c6'])); (spots.yard ||= []).push([x, z, c, n, yd]); if (n === 3 && rnd() < .6) spots.ducks.push([x, .2 + n * 2.5, z]); return; }
  const g = G('plain', x, z);
  for (let i = 0; i < n; i++) { const c = pick(['#c94b33', '#2c7f8c', '#e0a02d', '#3b5f9a', '#5a8f52', '#d9d4c6']), Y = .15 + i * 2.5, d = C.set(c).multiplyScalar(.78).getHex(); g.box(x, Y, z, 6.1, 2.42, 2.45, c); for (let q = -2.7; q <= 2.8; q += .6) { g.box(x + q, Y + .15, z, .22, 2.1, 2.56, d); } g.box(x, Y, z, 6.2, .16, 2.55, d); g.box(x, Y + 2.3, z, 6.2, .14, 2.55, d); addBox(x, z, 6.1, 2.45, Y - .15, Y + 2.45); }
  if (dck && n === 3 && rnd() < .6) spots.ducks.push([x, .2 + n * 2.5, z]);
}
export function ramp(x, z, ry, w, l, h, y = 0) {
  const s = Math.sin(ry), c = Math.cos(ry), g = G('plain', x, z), q = (f, r, Y) => [x + s * f + c * r, Y, z + c * f - s * r], b = -l / 2, e = l / 2, k = w / 2;
  for (let i = 0; i < 8; i++) { const a = b + l * i / 8, d = b + l * (i + 1) / 8; g.quad(q(a, k, h * i / 8 + .02), q(a, -k, h * i / 8 + .02), q(d, -k, h * (i + 1) / 8 + .02), q(d, k, h * (i + 1) / 8 + .02), [0, 0, 1, 0, 1, 1, 0, 1], i % 2 ? '#ff7a3d' : '#fff4e0'); }
  g.quad(q(e, -k, 0), q(e, k, 0), q(e, k, h), q(e, -k, h), [0, 0, 1, 0, 1, 1, 0, 1], '#39424a');
  for (const r of [k, -k]) { const A = q(b, r, 0), B = q(e, r, 0), D = q(e, r, h); g.quad(A, B, D, A, [0, 0, 1, 0, 1, 1, 0, 1], '#4a5560'); g.quad(B, A, A, D, [0, 0, 1, 0, 1, 1, 0, 1], '#4a5560'); }
  ramps.push({ x, z, sx: s, sz: c, w, l, h, ry });
}
function park() {
  const cx = -64, cz = 64, g = G('plain', cx, cz);
  for (const [x0, x1] of [[-116, -67], [-61, -12]]) for (const [z0, z1] of [[12, 61], [67, 116]]) G('grass', (x0 + x1) / 2, (z0 + z1) / 2).top(x0, z0, x1, z1, .17, '#9bd954', 1 / 6);
  G('paver', cx, cz).top(-67, 8, -61, 120, .2, '#f3dcc2'); G('paver', cx, cz).top(-120, 61, -8, 67, .205, '#f3dcc2');
  const c = new THREE.CircleGeometry(15, 40).rotateX(-Math.PI / 2); G('paver', cx, cz).add(c, cx, .21, cz, '#f7e3cc');
  // fountain with a bronze gator nobody can explain
  g.add(cyl(5.4, .8, 32, 5.2), cx, .15, cz, '#d9cfc2'); g.add(cyl(1.1, 1.7, 14, .8), cx, .15, cz, '#d9cfc2'); g.add(cyl(2.1, .3, 24, 2.4), cx, 1.7, cz, '#e4dacd'); addBox(cx, cz, 9, 9, 0, .95); addBox(cx, cz, 3, 3, 0, 2);
  spots.fountain = [cx, .8, cz];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + .26; if (i % 3) { spots.benches.push([cx + Math.cos(a) * 12.6, .15, cz + Math.sin(a) * 12.6, -a - Math.PI / 2]); } }
  for (let i = 0; i < 95; i++) { const x = rr(-116, -12), z = rr(12, 116); if (Math.abs(x - cx) < 6 || Math.abs(z - cz) < 6 || Math.hypot(x - cx, z - cz) < 19 || Math.hypot(x + 96, z - 96) < 15 || Math.hypot(x + 32, z - 32) < 12) continue; tree(x, z, rr(.9, 1.4)); }
  // pond
  G('sand', -96, 96).add(new THREE.CircleGeometry(12.6, 36).rotateX(-Math.PI / 2), -96, .19, 96, '#e8dcae', 1.15, 1, .9);
  spots.pond = [-96, .22, 96]; for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, r = rr(11.6, 13.6); g.add(new THREE.IcosahedronGeometry(rr(.3, .8), 0), -96 + Math.cos(a) * r * 1.15, .2, 96 + Math.sin(a) * r * .9, pick(['#b9b4aa', '#9a958d', '#cfc9bd']), 1, .7, 1, rnd() * 6); }
  // playground slab and stage
  g.box(-32, .15, 32, 14, .5, 9, '#c98d5a'); addBox(-32, 32, 14, 9, 0, .65); g.box(-32, .65, 28, 14, 6, .4, '#1d6f78'); addBox(-32, 28, 14, .5, 0, 6.6); g.box(-32, 6.4, 31, 15, .4, 7, '#ff7a3d'); for (const s of [-6.6, 6.6]) { g.box(-32 + s, .65, 34, .4, 5.8, .4, '#f7ecd2'); addBox(-32 + s, 34, .4, .4, 0, 6.4); } addBox(-32, 31, 15, 7, 6.4, 6.8);
  for (let q = 0; q < 9; q++) G('neon', -32, 32).add(new THREE.SphereGeometry(.18, 8, 6), -38 + q * 1.5, 6.25, 34.5, pick(['#ffd84d', '#ff5a7a', '#39e0d0']));
  for (let i = 0; i < 40; i++) { const x = rr(-110, -18), z = rr(18, 110); if (Math.abs(x - cx) < 5 || Math.abs(z - cz) < 5) continue; const k = pick(['#ff6f91', '#ffd84d', '#fff', '#ff8f3d']); for (let q = 0; q < 5; q++) g.add(new THREE.IcosahedronGeometry(.13, 0), x + rr(-.8, .8), .42, z + rr(-.8, .8), k); g.add(new THREE.IcosahedronGeometry(.55, 1), x, .2, z, '#6fae3f', 1.6, .5, 1.6); }
  spots.ducks.push([-32, 6.9, 31], [-96, .3, 85]);
}
function museum(a, b) {
  const cx = X(a) + 32, cz = X(b) + 32, g = G('plain', cx, cz), c = '#efe5d2';
  g.box(cx, .15, cz - 11, 40, 1.2, 18, '#ddd0ba'); g.box(cx, 1.35, cz - 12, 36, 10, 14, c); addBox(cx, cz - 11, 40, 18, 0, 1.35); addBox(cx, cz - 12, 36, 14, 0, 12.6);
  for (let i = 0; i < 8; i++) { g.add(cyl(.75, 9, 16, .62), cx - 15.7 + i * 4.5, 1.35, cz - 3.6, '#fbf4e6'); g.box(cx - 15.7 + i * 4.5, 1.35, cz - 3.6, 1.8, .4, 1.8, c); addBox(cx - 15.7 + i * 4.5, cz - 3.6, 1.4, 1.4, 0, 10); }
  g.box(cx, 10.3, cz - 8, 38, 1.4, 11, c); const q = (x, y, z) => [cx + x, y, cz + z]; g.quad(q(-19, 11.7, -2.5), q(19, 11.7, -2.5), q(0, 17, -2.5), q(0, 17, -2.5), [0, 0, 1, 0, 1, 1, 0, 1], '#f7eeda'); g.quad(q(19, 11.7, -2.5), q(19, 11.7, -18), q(0, 17, -18), q(0, 17, -2.5), [0, 0, 1, 0, 1, 1, 0, 1], '#4d8f86'); g.quad(q(-19, 11.7, -18), q(-19, 11.7, -2.5), q(0, 17, -2.5), q(0, 17, -18), [0, 0, 1, 0, 1, 1, 0, 1], '#4d8f86'); g.quad(q(19, 11.7, -18), q(-19, 11.7, -18), q(0, 17, -18), q(0, 17, -18), [0, 0, 1, 0, 1, 1, 0, 1], '#f7eeda');
  sign(cx, 10.45, cz - 2.45, 0, 36, 9, 1.1); for (let i = 0; i < 3; i++) { g.box(cx, .15, cz - 1.7 + i * .45 - .45, 9 - i, 1.2 - i * .4, .5, '#e8dcc6'); addBox(cx, cz - 1.7 + i * .45 - .45, 9, .5, 0, 1.35 - i * .4); } door(cx + .25, cz - 5, 0, 'museum', 'the City Museum', 1.35, '#7a4a2c');
  G('grass', cx, cz).top(cx - 20, cz - 2, cx + 20, cz + 20, .17, '#9bd954', 1 / 6); G('paver', cx, cz).top(cx - 2.4, cz - 2, cx + 2.4, cz + 20, .19, '#f3dcc2');
  const hedge = (x, z, w, d) => { g.box(cx + x, .15, cz + z, w, 1.5, d, '#4f8f3c', '#6fae48'); addBox(cx + x, cz + z, w, d, 0, 1.65); };
  hedge(-11.5, 20, 17, 1.2); hedge(11.5, 20, 17, 1.2); hedge(-19.6, 9, 1.2, 21); hedge(19.6, 9, 1.2, 21); hedge(-8, 9, 9, 1.2); hedge(8, 13, 9, 1.2); hedge(-13, 4, 1.2, 6); hedge(12, 5, 1.2, 7);
  const stat = (x, z, k) => { g.box(cx + x, .15, cz + z, 1.7, 1.1, 1.7, '#d8cbb5'); addBox(cx + x, cz + z, 1.7, 1.7, 0, 2.6); const m = G('metal', cx, cz); if (k === 0) { m.add(new THREE.TorusKnotGeometry(.55, .18, 70, 10), cx + x, 2.2, cz + z, '#d9a441'); } if (k === 1) { m.add(new THREE.SphereGeometry(.7, 18, 12), cx + x, 1.95, cz + z, '#6fb0a4'); m.add(new THREE.SphereGeometry(.42, 18, 12), cx + x, 2.95, cz + z, '#6fb0a4'); } if (k === 2) { m.add(new THREE.ConeGeometry(.7, 1.9, 5), cx + x, 2.2, cz + z, '#c56a4a'); } };
  stat(-6, 14, 0); stat(6, 7, 1); stat(-15.5, 14, 2); g.box(cx + 15.5, .15, cz + 1.5, 1.5, 1.2, 1.5, '#7b2f57'); addBox(cx + 15.5, cz + 1.5, 1.5, 1.5, 0, 1.35); spots.plunger = [cx + 15.5, 1.4, cz + 1.5]; spots.museum = { x: cx, z: cz + 22 };
  const w = (...p) => p.map(([x, z]) => [cx + x, cz + z]); spots.guards.push(w([-16, 17], [-3, 17], [-3, 11.5], [-16, 11.5]), w([3, 16.5], [16, 16.5], [16, 10.5], [3, 10.5]), w([15, 4], [15, 9.5], [3.5, 10.2], [3.5, 1]));
}
function hq(a, b) {
  const cx = X(a) + 32, cz = X(b) + 32, g = G('plain', cx, cz);
  G('asphalt', cx, cz).top(cx - 20, cz - 20, cx + 20, cz + 20, .165, '#b3aec4', 1 / 8);
  const H = bld({ x: cx, z: cz - 12, w: 38, d: 15, h: 11, st: 'office', col: '#8f9ba6', roof: '#59636b' }); sign(cx, 8.6, cz - 4.5, 0, 37, 13, 2.2); billboard(cx, H, cz - 8, 0, 12); spots.ducks.push([cx + 12, H + .1, cz - 12]);
  for (const s of [-1, 1]) { g.box(cx + s * 12, .15, cz - 4.4, 5, 3.6, .2, '#f0a52b'); }
  const fence = (x, z, w, d) => { const n = Math.round(Math.max(w, d) / 1.2); for (let i = 0; i <= n; i++) { const t = i / n - .5; g.box(cx + x + t * w, .15, cz + z + t * d, .1, 2.6, .1, '#59636b'); } g.box(cx + x, 2.6, cz + z, w || .1, .1, d || .1, '#ff7a3d'); g.box(cx + x, 1.3, cz + z, w || .06, .06, d || .06, '#59636b'); g.box(cx + x, .4, cz + z, w || .06, .06, d || .06, '#59636b'); addBox(cx + x, cz + z, w || .3, d || .3, 0, 2.7, { thin: 1 }); };
  fence(-12, 20, 16, 0); fence(12, 20, 16, 0); fence(-20, 8, 0, 24); fence(20, 8, 0, 24);
  [[-15, 13], [-9, 1], [2, 5], [10, 12], [15, 2]].forEach(([x, z]) => spots.cages.push([cx + x, cz + z]));
  for (const [x, z] of [[-6, 9], [6, 0], [13, 7.5], [-14, 6]]) { g.box(cx + x, .15, cz + z, 3, 1.5, 1.6, '#b5814f'); g.box(cx + x, .15, cz + z, 3.06, .2, 1.66, '#8c6239'); addBox(cx + x, cz + z, 3, 1.6, 0, 1.65); }
  const w = (...p) => p.map(([x, z]) => [cx + x, cz + z]); spots.hqGuards = [w([-16, 16.5], [16, 16.5]), w([-17, 9.5], [-2, 9.5], [-2, 2], [-17, 3]), w([8, 3.5], [17, 5], [17, 14.5], [6, 14.5])]; spots.hq = { x: cx, z: cz + 22 };
}
/* mini golf: three holes on one block */
function golf(a, b) {
  const cx = X(a) + 32, cz = X(b) + 32, g = G('plain', cx, cz); G('grass', cx, cz).top(cx - 20, cz - 20, cx + 20, cz + 20, .17, '#8fcf52', 1 / 6); spots.golf = [];
  const wall = (x, z, w, d, c = '#fff4e0') => { g.box(cx + x, .15, cz + z, w, .42, d, c); addBox(cx + x, cz + z, w, d, 0, .62, { thin: 1, putt: 1 }); }, green = (x0, z0, x1, z1) => G('plain', cx, cz).top(cx + x0, cz + z0, cx + x1, cz + z1, .19, '#58b84a');
  const hole = (tx, tz, hx, hz, par, n) => { g.add(cyl(.27, .012, 20), cx + hx, .193, cz + hz, '#1c2a20'); g.box(cx + hx, .19, cz + hz, .05, 2, .05, '#fff'); const f = [[0, 2.1, .7], [0, 1.6, .7]]; g.quad([cx + hx, 2.15, cz + hz], [cx + hx + .8, 1.9, cz + hz], [cx + hx, 1.6, cz + hz], [cx + hx, 1.6, cz + hz], [0, 0, 1, 0, 1, 1, 0, 1], '#ff5b3a'); g.quad([cx + hx, 1.6, cz + hz], [cx + hx + .8, 1.9, cz + hz], [cx + hx, 2.15, cz + hz], [cx + hx, 2.15, cz + hz], [0, 0, 1, 0, 1, 1, 0, 1], '#ff5b3a'); g.add(cyl(.3, .012, 16), cx + tx, .193, cz + tz, '#ffd23f'); spots.golf.push({ tx: cx + tx, tz: cz + tz, hx: cx + hx, hz: cz + hz, par, n }); };
  green(-18, -17, -10, 15); for (const [x, z, w, d] of [[-18, -1, .4, 32.4], [-10, -1, .4, 32.4], [-14, -17, 8.4, .4], [-14, 15, 8.4, .4], [-15.8, 3, 4, .5], [-12.2, -6, 4, .5]]) wall(x, z, w, d); hole(-14, 13, -14, -15, 3, 'The Zigzag');
  green(-7, -17, 6, 15); for (const [x, z, w, d] of [[-7, -1, .4, 32.4], [6, -1, .4, 32.4], [-.5, -17, 13.4, .4], [-.5, 15, 13.4, .4], [-3.9, -1, 5.8, .5], [2.9, -1, 5.8, .5]]) wall(x, z, w, d); g.box(cx - .5, .7, cz - 1, 1.6, 4.2, 1.6, '#ff6b4a', '#fff'); g.box(cx - .5, .15, cz - 1, 1.6, .1, .9, '#444'); g.add(new THREE.ConeGeometry(1.5, 1.6, 4).rotateY(.785), cx - .5, 5.7, cz - 1, '#3f86ad'); spots.mill = [cx - .5, 3.9, cz - .1]; hole(-.5, 13, -.5, -14.5, 2, 'The Windmill');
  green(9, -17, 18, 15); for (const [x, z, w, d] of [[9, -1, .4, 32.4], [18, -1, .4, 32.4], [13.5, -17, 9.4, .4], [13.5, 15, 9.4, .4]]) wall(x, z, w, d); for (const [x, z] of [[12, 6], [15.5, 3], [11.6, -2], [14.6, -6], [12.4, -10]]) { g.add(new THREE.SphereGeometry(.75, 18, 12), cx + x, .3, cz + z, '#c4bccb', 1, .8, 1); addBox(cx + x, cz + z, 1.15, 1.15, 0, .8, { thin: 1, putt: 1 }); } hole(13.5, 13, 15.5, -15, 3, 'Rock Bottom');
}
const HOME = '2,6,-1,1';
const SPECIAL = {
  '3,6,-1,2': { key: 'costume', sign: 32, col: '#f49ac1', awc: '#c2307a' }, '3,1,1,1': { key: 'noodle', sign: 33, col: '#e8593f', awc: '#f4b731' },
  '6,6,-1,1': { key: 'paint', sign: 34, col: '#5fc4dc', awc: '#1287a8' }, '2,6,-1,3': { key: 'donut', sign: 35, col: '#ffd3a1', awc: '#ff8fb4' }
};

const rail = (x, q) => { const gaps = x < 0 ? [[-70.4, -57.6], [57.6, 70.4]] : [[17.6, 22.4], [-70.4, -57.6]]; let s = [[q - 15, q + 15]]; for (const [a, b] of gaps) s = s.flatMap(([l, h]) => [[l, Math.min(h, a)], [Math.max(l, b), h]].filter(e => e[1] - e[0] > .1)); return s.map(([l, h]) => [x, (l + h) / 2, .1, h - l]); };
export function buildCity(scene) {
  const g0 = new THREE.Group(); scene.add(g0);
  // ground
  for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) G('asphalt', i * 136 + 68, j * 136 + 68).top(i * 136, j * 136, i * 136 + 136, j * 136 + 136, 0, '#8d8aa3', 1 / 10);
  const pr = (x0, z0, x1, z1) => G('walk', (x0 + x1) / 2, (z0 + z1) / 2).top(x0, z0, x1, z1, .15, '#f3e4d3');
  for (let i = -2; i < 2; i++) { const a = i * 136, b = a + 136; pr(-272, a, -264, b); pr(264, a, 272, b); pr(a, -272, b, -264); pr(a, 264, b, 272); }
  const g = G('plain', 0, 0);
  for (const [x, z, w, d] of [[-272, 0, .8, 544], [272, 0, .8, 544], [0, -272, 544, .8]]) { g.box(x, -3.4, z, w, 3.6, d, '#cfc3b2'); }
  for (let q = -270; q < 270; q += 3) for (const [x, z] of [[-271.6, q], [271.6, q], [q, -271.6]]) { if ((x < -271 && Math.abs(Math.abs(z) - 64) < 6.5) || (x > 271 && (Math.abs(z - 20) < 2.5 || Math.abs(z + 64) < 6.5)) || (z < -271 && (Math.abs(x) < 6.5 || x > 30 && x < 240 || x < -42 && x > -228))) continue; G('plain', x, z).box(x, .15, z, .12, 1, .12, '#e8f0f0'); }
  for (let q = -255; q < 270; q += 30) for (const [x, z, w, d] of [...rail(-271.6, q), ...rail(271.6, q), ...(q > 40 && q < 230 || q < -40 && q > -230 ? [] : Math.abs(q) > 21.4 ? [[q, -271.6, 30, .1]] : [[-1, (q - 15 - 6.4) / 2, q - 15], [1, (q + 15 + 6.4) / 2, q + 15]].filter(e => e[0] < 0 ? e[2] < -6.5 : e[2] > 6.5).map(e => [e[1], -271.6, Math.abs(e[2]) - 6.4, .1]))]) { G('plain', x, z).box(x, 1.12, z, w + .04, .1, d + .04, '#e8f0f0'); addBox(x, z, Math.max(w, .3), Math.max(d, .3), -1, 1.2, { thin: 1 }); }
  // beach
  for (let i = -4; i < 4; i++) for (let s = 0; s < 5; s++) { const x0 = i * 68, x1 = x0 + 68, z0 = 271 + s * 10, z1 = z0 + 10, k = 1 / 7; const y0 = baseH(0, z0 + .01), y1 = baseH(0, Math.min(319.9, z1 - .01)); G('sand', x0 + 34, z0).quad([x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], [x0 * k, -z1 * k, x1 * k, -z1 * k, x1 * k, -z0 * k, x0 * k, -z0 * k], '#ffe2a0'); }
  for (let i = 0; i < 26; i++) { const x = rr(-255, 255), z = rr(276, 284), y = baseH(x, z), off = Math.abs(x + 120) < 18, m = off ? new Geo() : G('plain', x, z); if (Math.abs(x - 96) < 14) continue; m.box(x, y, z, .1, 2.6, .1, '#fff'); const c = pick(['#ff6f61', '#2ba7a0', '#ffd84d', '#f49ac1']); for (let q = 0; q < 8; q++) { const a = q / 8 * 6.283, b = (q + 1) / 8 * 6.283, k = 1.7; m.quad([x + Math.cos(b) * k, y + 2.2, z + Math.sin(b) * k], [x + Math.cos(a) * k, y + 2.2, z + Math.sin(a) * k], [x, y + 2.8, z], [x, y + 2.8, z], [0, 0, 1, 0, 1, 1, 0, 1], q % 2 ? '#fff' : c); } m.box(x + 1.5, y, z, .9, .25, 2.2, c); if (!off) addBox(x, z, 3, 3, y + 2.1, y + 2.6, { bounce: 1, thin: 1 }); }
  for (let i = 0; i < 24; i++) { const x = -250 + i * 21.5; if (Math.abs(x - 96) > 9) { spots.palms.push([x, .15, 268.5, rr(.9, 1.25), rnd() * 6]); addBox(x, 268.5, .5, .5, 0, 4, { thin: 1 }); } }
  // pier and ferris wheel
  { const m = G('plain', 96, 300); for (let z = 270; z < 346; z += 1) m.box(96, .1, z + .5, 14, .2, .92, z % 2 ? '#c79a6b' : '#b98a5c'); addBox(96, 308, 14, 76, -3, .3); for (let z = 280; z < 346; z += 9) for (const s of [-6, 6]) m.box(96 + s, -3.4, z, .5, 3.6, .5, '#6a4c39');
    for (const s of [-6.9, 6.9]) { m.box(96 + s, 1.15, 310, .12, .12, 72, '#fff'); for (let z = 276; z < 346; z += 2.5) m.box(96 + s, .3, z, .1, .9, .1, '#fff'); addBox(96 + s, 310, .3, 72, 0, 1.3, { thin: 1 }); } m.box(96, 1.15, 345.9, 14, .12, .12, '#fff'); addBox(96, 346, 14, .3, 0, 1.3, { thin: 1 }); spots.pier = { x: 96, z: 318 }; ramp(96, 268.5, 0, 8, 5, .32); spots.wheel = [96, .3, 336]; ramp(84, 262, -Math.PI / 2, 5, 9, 2.2); }
  // lane markings
  const mk = (x, z, w, d, c) => G('mark', x, z).top(x - w / 2, z - d / 2, x + w / 2, z + d / 2, .02, c);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    for (const [dx, dz] of [[1, 0], [0, 1]]) if (edgeOK(i, j, dx, dz)) {
      const x = X(i), z = X(j);
      for (let q = 13; q < 51; q += 3.2) { const a = q + .9; mk(x + dx * a, z + dz * a, dx ? 1.9 : .18, dz ? 1.9 : .18, '#ffcc4d'); }
      for (const e of [10.4, 53.6]) for (let q = -6.6; q <= 6.7; q += 1.2) mk(x + dx * e + dz * q, z + dz * e + dx * q, dx ? 2.6 : .62, dz ? 2.6 : .62, '#f4f2ea');
      for (const s of [-1, 1]) { mk(x + dx * 32 + dz * s * 5.1, z + dz * 32 + dx * s * 5.1, dx ? 34 : .1, dz ? 34 : .1, '#d6d6d0'); for (let q = 15; q <= 49; q += 6.8) { mk(x + dx * q + dz * s * 6.5, z + dz * q + dx * s * 6.5, dx ? .1 : 2.8, dz ? .1 : 2.8, '#d6d6d0'); } }
      for (const s of [-1, 1]) for (let q = 18.4; q < 48; q += 6.8) spots.parks.push([x + dx * q + dz * s * 6.5, z + dz * q + dx * s * 6.5, dx ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : (s > 0 ? 0 : Math.PI)]);
    }
    // signals
    if (i > 0 && j > 0 && i < N && j < N && !(i === 3 && j === 5)) for (const [sx, sz, ax] of [[1, 1, 0], [-1, -1, 0], [1, -1, 1], [-1, 1, 1]]) {
      const x = X(i) + sx * 8.9, z = X(j) + sz * 8.9, m = G('plain', x, z); m.box(x, .15, z, .2, 5.6, .2, '#37444a'); addBox(x, z, .3, .3, 0, 5, { thin: 1 });
      const hx = ax ? x : x - sx * 4.4, hz = ax ? z - sz * 4.4 : z; if (ax) m.box(x, 5.55, z - sz * 2.4, .14, .14, 4.8, '#37444a'); else m.box(x - sx * 2.4, 5.55, z, 4.8, .14, .14, '#37444a');
      m.box(hx, 4.55, hz, .42, 1.3, .42, '#f0b429'); const f = ax ? [-sx, 0] : [0, -sz]; for (let b = 0; b < 3; b++) spots.lights.push([hx - f[0] * -.24, 5.55 - b * .4, hz - f[1] * -.24, ax, b, i, j]);
    }
  }
  // blocks
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    const k = MAP[b][a], cx = X(a) + 32, cz = X(b) + 32;
    if (k === 'P') { if (a === 2 && b === 4) { G('walk', -64, 64).box(-64, 0, 64, 112, .15, 112, '#f3e4d3'); } }
    else G('walk', cx, cz).box(cx, 0, cz, 48, .15, 48, '#f3e4d3');
    if (k === 'D') downtown(a, b); else if (k === 'K') docks(a, b); else if (k === 'M') museum(a, b); else if (k === 'H') hq(a, b); else if (k === 'G') golf(a, b); else if (k !== 'P') rows(a, b, k);
    // street furniture on the kerb ring
    for (let s = 0; s < 4; s++) {
      const [ux, uz] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s], ox = -uz * -23.1, oz = ux * -23.1; if (k === 'P' && ((a === 2 ? s === 1 : s === 3) || (b === 4 ? s === 2 : s === 0))) continue;
      const at = (t, o = 0) => [cx + ux * t + ox * (1 - o / 23), cz + uz * t + oz * (1 - o / 23)];
      for (const t of [-14, 14]) { const [x, z] = at(t); spots.lamps.push([x, z, s]); addBox(x, z, .3, .3, 0, 5, { thin: 1 }); }
      if (k !== 'K' && k !== 'H') for (const t of [-7, 1, 8]) if (rnd() < .75) { const [x, z] = at(t, .2); if (k === 'S') { spots.palms.push([x, .15, z, rr(.8, 1.1), rnd() * 6]); addBox(x, z, .5, .5, 0, 4, { thin: 1 }); } else tree(x, z, .78); G('plain', x, z).box(x, .15, z, 1.4, .06, 1.4, '#6b5140'); }
      { let [x, z] = at(rr(-19, -16)); prop('hydrant', x, z); [x, z] = at(rr(16.5, 19)); prop(pick(['mail', 'news', 'bin']), x, z, s * -Math.PI / 2); [x, z] = at(rr(-12, -9)); prop('bin', x, z); if (rnd() < .5) { [x, z] = at(4.5); prop(pick(['news', 'cone', 'meter']), x, z, s * -Math.PI / 2); } for (const t of [-4, 11.5]) { [x, z] = at(t); prop('meter', x, z); } }
      if (rnd() < .42 && k !== 'H') { const [x, z] = at(-2.5, 1.2); spots.carts.push({ x, z, ry: Math.atan2(ox, oz), k: k }); addBox(x, z, 2, 2, 0, 1.2); }
      if (rnd() < .3) { const [x, z] = at(11, 18.6 - (k === 'P' ? 10 : 15.5)); if (k !== 'P') { prop('vend', cx + ux * 11 + ox * (20.7 / 23.1), cz + uz * 11 + oz * (20.7 / 23.1), Math.atan2(ox, oz)); } }
    }
  }
  park();
  // manholes: [name, x, z]
  spots.manholes = [['Puddle Park', -64, 88], ['Noodle Row', X(3), X(1) + 32], ['Downtown', X(5), X(3) + 30], ['The Docks', X(7), X(4) + 32], ['The Boardwalk', X(4), X(7) + 34], ['Brickside', X(1), X(4) + 32], ['Museum', X(6), X(5) + 32], ['North Brickside', X(1), X(1) + 32], ['HQ Alley', X(7), X(3) - 4 + 32]].map(([n, x, z]) => ({ n, x, z }));
  for (const m of spots.manholes) { const q = G('metal', m.x, m.z), y = baseH(m.x, m.z) + (m.n === 'Puddle Park' ? .06 : .02); q.add(cyl(1, .05, 28), m.x, y, m.z, '#59646c'); q.add(cyl(.86, .07, 28), m.x, y, m.z, '#7c8a92'); for (let i = -3; i <= 3; i++) q.box(m.x + i * .22, y + .06, m.z, .09, .03, Math.sqrt(.6 - (i * .22) ** 2) * 1.7, '#4d5960'); }
  spots.race = { x: X(6), z: X(1) + 22 };
  // tidy ducks: keep 20
  while (spots.ducks.length > 20) spots.ducks.splice(Math.floor(rnd() * spots.ducks.length), 1);

  buildCountry(g0); spots.manholes.push({ n: 'Maple Hollow', x: -404, z: -72 }, { n: 'Pudding Point', x: -358, z: 304 }, { n: 'Splash Canyon', x: -626, z: 262 }, { n: 'Mount Yep', x: -20, z: -588 }, { n: 'Cape Banana', x: 396, z: -44 }, { n: 'Coconut Island', x: -64, z: 548 }, { n: 'The Raceway', x: -446, z: -284 });
  buildCourts(g0); late.forEach((f, k) => f(k));
  for (const [k, q] of chunks) { const m = k.split('|')[0], me = new THREE.Mesh(q.build(), mats[m]); me.receiveShadow = true; me.castShadow = !['road', 'asphalt', 'walk', 'grass', 'sand', 'paver', 'mark', 'neon'].includes(m); g0.add(me); }
  chunks.clear();
  buildTrees(g0); buildLamps(g0); dressCountry(g0); return g0;
}
export function inst(parent, geo, mat, list, shadow = true) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z, s = 1, ry = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); parent.add(m); return m;
}
function quads(l, x = 0, z = 2) { const o = {}; for (const e of l) (o[Math.floor((e[x] + 300) / 100) * 99 + Math.floor((e[z] + 300) / 100)] ||= []).push(e); return Object.values(o); }
export function treeGeos() {
  const vs = [
    [[[0, 3.6, 0, 1.5], [1.1, 3.2, .3, 1.05], [-1.05, 3.3, -.3, 1.1], [.2, 4.6, -.2, 1.05], [-.1, 3.1, 1.1, .95], [.1, 3.1, -1.05, .95]], '#6fc044', '#4d9a3a'],
    [[[0, 2.9, 0, 1.3], [.1, 4, .1, 1.05], [0, 5, -.05, .75], [0, 5.7, 0, .4]], '#3fae6a', '#2c8655'],
    [[[0, 3.4, 0, 1.45], [1.1, 3.6, -.3, 1], [-1.05, 3.7, .3, 1], [0, 4.5, .4, 1.05]], '#ff9a3d', '#e0703a']];
  return [0, 1, 2].map(v => sculpt([{ col: vs[v][1], k: .32, h: .24, P: vs[v][0].map(([x, y, z, r]) => el([x, y, z], [r, r * .9, r])) }, { col: '#8a5f45', k: .15, h: .11, P: [rc([0, 0, 0], [0, 2.9, 0], .24, .15), rc([0, 1.7, 0], [.6, 2.7, .1], .1, .08), rc([0, .0, 0], [.2, .05, .1], .26, .12)] }]));
}
function buildTrees(g) {
  const gs = treeGeos(); for (let v = 0; v < 3; v++) { const geo = gs[v]; const l = spots.trees.filter(t => (t[5] === 2 && t[4] < 3.2 ? 0 : t[5]) === v); for (const p of quads(l)) inst(g, geo, mats.plain, p); }
  const q = new Geo(); for (let i = 0; i < 7; i++) q.add(cyl(.2 - i * .012, .72, 7, .17 - i * .012), Math.sin(i * .16) * .7, i * .7, 0, i % 2 ? '#a67c55' : '#b98d62');
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = i % 2 ? '#5fae4a' : '#86cc55'; for (let s = 0; s < 4; s++) { const r0 = s * .62, r1 = r0 + .66, y = r => 5 + .45 * Math.sin(r * 1.1) - r * r * .17, w = [.12, .38, .34, .2, 0]; const pt = (r, o) => [.65 + Math.cos(a) * r - Math.sin(a) * o, y(r), Math.sin(a) * r + Math.cos(a) * o]; const A = pt(r0, w[s]), B = pt(r0, -w[s]), D = pt(r1, -w[s + 1]), E = pt(r1, w[s + 1]); q.quad(A, B, D, E, [0, 0, 1, 0, 1, 1, 0, 1], c); q.quad(E, D, B, A, [0, 0, 1, 0, 1, 1, 0, 1], c); } }
  const geo = q.build(); for (const p of quads(spots.palms)) inst(g, geo, mats.plain, p);
  const b = new Geo(); for (let i = 0; i < 3; i++) { b.box(0, .5, -.2 + i * .2, 2, .07, .16, '#b5764a'); b.box(0, .72 + i * .2, .3 + i * .03, 2, .15, .06, '#b5764a'); } for (const s of [-.8, .8]) { b.box(s, 0, 0, .1, .5, .5, '#2f3a40'); b.box(s, .5, .33, .08, .8, .06, '#2f3a40'); }
  inst(g, b.build(), mats.plain, spots.benches.map(([x, y, z, a]) => [x, y, z, 1, a]));
}
function buildLamps(g) {
  const q = new Geo(); q.add(cyl(.17, .5, 10, .12), 0, 0, 0, '#2f4a4c').add(cyl(.075, 4.8, 8, .055), 0, 0, 0, '#2f4a4c'); q.box(.55, 4.75, 0, 1.2, .08, .08, '#2f4a4c'); q.add(cyl(.34, .22, 12, .14), 1.05, 4.6, 0, '#2f4a4c');
  const bulb = new Geo().add(new THREE.SphereGeometry(.22, 12, 8), 1.05, 4.58, 0, '#fff');
  const l = spots.lamps.map(([x, z, s]) => [x, .15, z, 1, [Math.PI / 2, 0, -Math.PI / 2, Math.PI][s]]);
  for (const p of quads(l)) inst(g, q.build(), mats.plain, p);
  mats.bulb = new THREE.MeshBasicMaterial({ color: '#fff3d0' }); inst(g, bulb.build(), mats.bulb, l, false);
  const pool = new THREE.CircleGeometry(4.5, 24).rotateX(-Math.PI / 2), [c, x] = cv(128), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,205,120,.75)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  mats.pool = new THREE.MeshBasicMaterial({ map: tex(c, true, false), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  g.userData.pools = inst(g, pool, mats.pool, l.map(([a, , b, , r]) => [a + Math.cos(r), .2, b - Math.sin(r), 1, 0]), false);
}
