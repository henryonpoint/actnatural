// The shape of the Shadow Cave, in plain numbers. It lives far away on the map, like every indoor place, and has loops in it so there is always another way round.
const { min, max, hypot, exp, log, sin, floor } = Math, sm = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const hs = (i, j) => { const q = sin(i * 91.7 + j * 263.3) * 43758.5; return q - floor(q); }, ns = (x, z) => { const i = floor(x), j = floor(z), u = sm(0, 1, x - i), v = sm(0, 1, z - j), a = hs(i, j), b = hs(i + 1, j), c = hs(i, j + 1), d = hs(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const DX = 3000, inDenBox = x => x > 2600;
export const ROOMS = [
  { x: 0, z: 0, r: 8, y: 30, H: 7, n: 'The Nest' }, { x: 0, z: -28, r: 10, y: 28, H: 11, n: 'The Crossing' }, { x: -36, z: -32, r: 12, y: 26, H: 11, n: 'The Stone Choir' },
  { x: 36, z: -26, r: 12, y: 27, H: 9, n: 'The Lost and Found' }, { x: 46, z: -70, r: 16, y: 25, H: 17, n: 'The Crooked Bridge' }, { x: -32, z: -70, r: 7, y: 22, H: 9, n: 'The Ribs' },
  { x: 4, z: -98, r: 13, y: 20, H: 14, n: 'The Moon Door' }, { x: 4, z: -158, r: 6, y: 38, H: 8, n: 'The Way Out' }, { x: -66, z: -52, r: 6.5, y: 27, H: 7, n: 'The Cozy Nook' }, { x: 6, z: -62, r: 5.5, y: 24, H: 8, n: 'The Squeeze' }];
export const PATHS = [[0, 1, 2.8], [1, 2, 3], [1, 3, 3], [3, 4, 3], [2, 5, 2.8], [2, 8, 2.6], [8, 5, 2.6], [5, 6, 3], [4, 6, 3], [1, 9, 2.6], [9, 6, 2.6], [6, 7, 3.2]];
for (const h of ROOMS) h.x += DX;
// the crooked bridge: a thin winding ledge over nothing, with one round island in the middle
const B = ROOMS[4]; export const LEDGE = [[-3.6, 17], [-4, 12.5], [1.5, 10], [5.5, 6.5], [1, 3.4], [0, 0], [4, -4], [1, -8.5], [-6, -6.5], [-9, -9.5], [-15.5, -10.5]].map(([x, z]) => [B.x + x, B.z + z]);
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const ledgeD = (x, z) => { let m = hypot(x - B.x, z - B.z) - 2.6; for (let i = 0; i < LEDGE.length - 1; i++) m = min(m, seg(x, z, LEDGE[i], LEDGE[i + 1]) - 1.15); return m; };
const pit = (x, z) => { const d = hypot(x - B.x, z - B.z); return d > 15.5 ? 0 : sm(14.6, 12.6, d) * sm(.1, .9, ledgeD(x, z)); };
const K = .9; export function den(x, z) { let S = 0, Y = 0, H = 0; const put = (d, y, h) => { const w = exp(min(40, d * K)); S += w; Y += w * y; H += w * h; }; for (const q of ROOMS) { const d = q.r - hypot(x - q.x, z - q.z); if (d > -14) put(d, q.y, q.H); }
  for (const [a, b, w] of PATHS) { const A = ROOMS[a], C = ROOMS[b], dx = C.x - A.x, dz = C.z - A.z, L = hypot(dx, dz), t = max(0, min(1, ((x - A.x) * dx + (z - A.z) * dz) / (L * L))), d = w - hypot(x - A.x - dx * t, z - A.z - dz * t); if (d < -14) continue; put(d, A.y + (C.y - A.y) * max(0, min(1, (t * L - A.r * .8) / max(1, L - A.r * .8 - C.r * .8))), 5.2); }
  if (!S) return { d: -20, y: 0, h: 5 }; return { d: log(S) / K + (ns(x / 4.1, z / 4.1) - .5) * 1.5, y: Y / S, h: H / S }; }
const lip = 1.4; export const levelH = (x, z, q = den(x, z)) => q.y + ns(x / 3.4, z / 3.4) * .4 + sm(2.4, 0, q.d) * lip; // the floor if there were no hole in it
export const denFloor = (x, z, q = den(x, z)) => { const y = levelH(x, z, q) - 11 * pit(x, z); return q.d < 0 ? y - q.d * 7 : y; };
export const denRoof = (x, z, q = den(x, z)) => { const b = q.y + ns(x / 3.4, z / 3.4) * .4 + lip; return q.d <= 0 ? b : b + (q.h - lip) * (1 - exp(-q.d / (1 + q.h * .1))) * (.8 + ns(x / 2.6 + 9, z / 2.6) * .4); };
export const roomAt = (x, z) => { let b = 0, m = 1e9; ROOMS.forEach((h, i) => { const d = hypot(x - h.x, z - h.z) - h.r; if (d < m) { m = d; b = i; } }); return b; };
export function keepDen(p, r = .9) { for (let i = 0; i < 3; i++) { const q = den(p.x, p.z); if (q.d >= r) return; const e = .25, gx = den(p.x + e, p.z).d - den(p.x - e, p.z).d, gz = den(p.x, p.z + e).d - den(p.x, p.z - e).d, l = hypot(gx, gz) || 1, k = min(2, r - q.d); p.x += gx / l * k; p.z += gz / l * k; } }
export const openLine = (a, b, x, z) => { const n = Math.ceil(hypot(x - a, z - b)); for (let i = 1; i < n; i++) if (den(a + (x - a) * i / n, b + (z - b) * i / n).d < .4) return false; return true; };
// from any room to any other: which room comes next. The shadows know every shortcut
export const NEXT = ROOMS.map((_, s) => { const via = Array(ROOMS.length).fill(-1), Q = [s]; via[s] = s; while (Q.length) { const a = Q.shift(); for (const [u, v] of PATHS) { const o = u === a ? v : v === a ? u : -1; if (o >= 0 && via[o] < 0) { via[o] = a === s ? o : via[a]; Q.push(o); } } } return via; });
