// The countryside west of the city: its roads and the shape of the land, worked out once as a height grid.
import { landAt, gridH, snowW } from './lands.js';
import './wongland.js';
export const LAND = { x0: -924, x1: -312, z0: -444, z1: 444, s: 4 };
export const ROADS = [
  { w: 9, p: [[-318, -64], [-350, -64], [-420, -64], [-490, -64], [-550, -44], [-592, 6], [-588, 62], [-540, 100], [-480, 108], [-410, 92], [-360, 64], [-318, 64]] },   // the big loop
  { w: 8, p: [[-374, -64], [-374, -120], [-374, -186], [-430, -186], [-490, -186], [-490, -120], [-490, -64]] }, { w: 8, p: [[-374, -124], [-430, -124], [-490, -124]] },   // Maple Hollow
  { w: 8, p: [[-550, -44], [-604, -72], [-654, -110], [-700, -96], [-716, -50], [-700, 0], [-724, 44], [-768, 40], [-792, 0], [-796, -48]] },                               // up the mountain
  { w: 7, p: [[-500, 108], [-506, 132], [-506, 152]] }, { w: 7, p: [[-400, 88], [-404, 50], [-404, 16]] }, { w: 7, p: [[-604, -72], [-606, -130], [-596, -176]] },
  { w: 8, p: [[-588, 62], [-616, 104], [-638, 150], [-646, 200], [-648, 246]] }, { w: 7, p: [[-430, -186], [-432, -226], [-432, -256], [-434, -284]] },   // to Mount Yep, and to the raceway
  { w: 8, n: 1, e: 4, p: [[-346, 64], [-346, 92], [-346, 150], [-346, 206]] }, { w: 8, n: 1, s: 4, p: [[-346, 272], [-346, 300], [-346, 340], [-346, 368]] }, { w: 8, n: 1, p: [[-346, 312], [-400, 312], [-462, 312], [-484, 340], [-462, 368], [-400, 368], [-346, 368]] }];   // over the river to Pudding Point
const { min, max, sin, cos, abs, hypot, floor } = Math, sm = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const hs = (i, j) => { const q = sin(i * 127.1 + j * 311.7) * 43758.5; return q - floor(q); }, ns = (x, z) => { const i = floor(x), j = floor(z), u = sm(0, 1, x - i), v = sm(0, 1, z - j); return mix(mix(hs(i, j), hs(i + 1, j), u), mix(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
export const FLAT = [[-432, -125, 92, 88, 1.1], [-404, 6, 54, 34, 1.3], [-640, 34, 30, 26, 2], [-796, -62, 20, 18, 56], [-560, 138, 30, 14, .9], [-592, -196, 22, 18, 3.4], [-440, -334, 82, 50, 2.4], [-404, 340, 82, 60, 3.2], [-628, 296, 26, 74, 9]]; // x, z, half sizes, height
export const LAKES = [[-520, 236, 100, 72], [-672, -236, 56, 46]];
function raw(x, z) {
  let h = 1.1 + ns(x / 60, z / 60) * 4 + ns(x / 22 + 9, z / 22) * 1.1; const m = sm(-610, -800, x) * sm(420, 250, abs(z + 20)) + sm(-520, -720, x) * sm(-190, -330, z) * .7 + sm(-660, -800, x) * sm(150, 300, z) * .6, rd = 1 - abs(ns(x / 85 + 4, z / 85 + 2) * 2 - 1); h += min(1.15, m) * (22 + rd * 62 + ns(x / 26, z / 26) * 13);
  for (const [cx, cz, a, b] of LAKES) { const d = hypot((x - cx) / a, (z - cz) / b) + (ns(x / 24, z / 24) - .5) * .18; h = mix(-5.5, h, sm(.78, 1.12, d)); if (d > 1 && d < 1.6) h = mix(min(h, cz < 0 ? 5 : 2.4), h, sm(1, 1.6, d)); }
  { const d = abs(z - 238 - sin(x / 26) * 7); if (x > -470) h = mix(-4.2, h, sm(9, 24, d)); }                      // the river mouth, so boats can reach the lake
  // bays along the west and north, a rounded corner or two, and a proper beach in the south
  const nw = sm(-545, -600, x), sw = sm(-505, -530, x) * sm(-650, -610, x), west = x + 916 - sm(-330, -290, z) * sm(175, 130, z) * ns(z / 70, 3) * 46 - ns(z / 26, 5) * 12, so = 438 - abs(z) - (z < 0 ? nw * ns(x / 75, 17) * 84 : sw * 46 * ns(x / 40, 23)) - ns(x / 26, 7) * 15, R = z < 0 ? 130 : 46, a = max(0, R - west), b = max(0, R - so), e = min(a > 0 && b > 0 ? R - hypot(a, b) : min(west, so), -311 - x); return mix(-4.5, h, sm(0, x > -345 ? 12 : 34, e));
}
// Splash Canyon: a smooth hill that runs down to the east, made for water slides
export const HILL = { x0: -868, x1: -664, z: 290, top: 104, base: 9 };
export const skiW = snowW;
export const hillW = (x, z) => sm(118, 92, abs(z - HILL.z)) * sm(-908, -888, x) * sm(-614, -636, x);
const skiH = (x, z) => { const u = max(0, min(1, (HILL.x1 - x) / (HILL.x1 - HILL.x0))); return HILL.base + (HILL.top - HILL.base) * mix(u, sm(0, 1, u), .55) + ((z - HILL.z) / 100) ** 2 * 4 * sm(.05, .3, u); };
const W = floor((LAND.x1 - LAND.x0) / LAND.s) + 1, D = floor((LAND.z1 - LAND.z0) / LAND.s) + 1; let H = null; export const roadPts = []; // points along every road: x, z, y, road index, neighbours
function build() {
  H = new Float32Array(W * D); for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const x = LAND.x0 + i * LAND.s, z = LAND.z0 + j * LAND.s; let h = raw(x, z); for (const [cx, cz, a, b, y] of FLAT) { const d = max(abs(x - cx) - a, abs(z - cz) - b); h = mix(y, h, sm(0, 22, d)); } const w = hillW(x, z); if (w) h = mix(h, skiH(x, z), w); H[j * W + i] = h; }
  const at = (x, z) => H[min(D - 1, max(0, Math.round((z - LAND.z0) / LAND.s))) * W + min(W - 1, max(0, Math.round((x - LAND.x0) / LAND.s)))];
  ROADS.forEach((R, k) => { const p = R.p, L = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(p.length - 1, i + 2)], n = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / 4); for (let q = 0; q < n; q++) { const t = q / n, f = v => .5 * (2 * b[v] + (c[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * t * t + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * t ** 3); L.push([f(0), f(1)]); } } L.push([...p[p.length - 1]]);
    let y = L.map(([x, z]) => max(.55, at(x, z))); for (const R0 of ROADS.slice(0, k)) for (const e of [0, L.length - 1]) { let b = 1e9, v = 0; for (const q of R0.l) { const d = hypot(q[0] - L[e][0], q[1] - L[e][1]); if (d < b) { b = d; v = q[2]; } } if (b < 8) y[e] = v; } if (k === 0) y[0] = y[y.length - 1] = .55; const y0 = y[0], y1 = y[y.length - 1]; if (k === 3) y[y.length - 1] = 56; if (R.e) y[y.length - 1] = R.e; if (R.s) y[0] = R.s; for (let s = 0; s < (k === 3 ? 260 : 40); s++) y = y.map((v, i) => i === 0 || i === y.length - 1 ? v : (y[i - 1] + v + y[i + 1]) / 3); R.l = L.map(([x, z], i) => [x, z, y[i]]); });
  const best = new Float32Array(W * D).fill(1e9), hy = new Float32Array(W * D), bw = new Float32Array(W * D); for (const R of ROADS) for (let q = 0; q < R.l.length - 1; q++) { const A = R.l[q], B = R.l[q + 1]; for (let s = 0; s < 2; s++) { const x = mix(A[0], B[0], s / 2), z = mix(A[1], B[1], s / 2), y = mix(A[2], B[2], s / 2), ci = Math.round((x - LAND.x0) / LAND.s), cj = Math.round((z - LAND.z0) / LAND.s); for (let j = cj - 8; j <= cj + 8; j++) for (let i = ci - 8; i <= ci + 8; i++) if (i >= 0 && j >= 0 && i < W && j < D) { const d = hypot(LAND.x0 + i * LAND.s - x, LAND.z0 + j * LAND.s - z) - R.w / 2, k = j * W + i; if (d < best[k]) { best[k] = d; hy[k] = y; } } } }
  for (let k = 0; k < W * D; k++) if (best[k] < 24) H[k] = mix(hy[k] - .04, H[k], sm(4.5, 22, best[k]));
  for (let j = 0; j < D; j++) { const z = LAND.z0 + j * LAND.s; if (abs(abs(z) - 64) > 22) for (let i = W - 6; i < W; i++) { const k = j * W + i; if (H[k] > -4.5) H[k] = mix(-4.5, H[k], sm(-312, -326, LAND.x0 + i * LAND.s)); } } // the shore facing the city slopes under the water
  // a graph of road points for cars and people
  ROADS.forEach((R, r) => { let pr = null; R.l.forEach((q, i) => { if (i % 3 && i !== R.l.length - 1) return; const n = { x: q[0], z: q[1], y: q[2], r, nb: [], i: roadPts.length }; roadPts.push(n); if (pr) { pr.nb.push(n); n.nb.push(pr); } pr = n; }); }); for (const a of roadPts) if (a.nb.length === 1) { let b = null, bd = 14; for (const c of roadPts) if (c.r !== a.r) { const d = hypot(c.x - a.x, c.z - a.z); if (d < bd) { bd = d; b = c; } } if (b && !b.nb.includes(a)) { a.nb.push(b); b.nb.push(a); } }
}
export function landH(x, z) { // exact height of the drawn surface
  const far = landAt(x, z); if (far) return gridH(far, x, z); if (!H) build(); const u = (x - LAND.x0) / LAND.s, v = (z - LAND.z0) / LAND.s; if (u < 0 || v < 0 || u >= W - 1 || v >= D - 1) return -4.5; const i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * W + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + W], h11 = H[k + W + 1]; return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
export const landGrid = () => { if (!H) build(); return { H, W, D }; };
export const nearRoad = (x, z) => { if (!H) build(); let b = null, bd = 1e9; for (const n of roadPts) { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; b = n; } } return b; };
export const onRoad = (x, z, m = 0, old) => { for (const R of ROADS) if (!old || !R.n) for (const q of R.l) if (hypot(q[0] - x, q[1] - z) < R.w / 2 + m) return true; return false; };
