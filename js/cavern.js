// The shape of the Marble Caves, worked out with nothing but numbers: chambers joined by tunnels, going down and down. They live far away on the map, like every indoor place.
const { min, max, hypot, exp, log, sin, floor } = Math, sm = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const hs = (i, j) => { const q = sin(i * 127.1 + j * 311.7) * 43758.5; return q - floor(q); }, ns = (x, z) => { const i = floor(x), j = floor(z), u = sm(0, 1, x - i), v = sm(0, 1, z - j), a = hs(i, j), b = hs(i + 1, j), c = hs(i, j + 1), d = hs(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const CX = 2000, CZ = 0, inCaveBox = x => x > 1800;
// x, z, how wide, height of the floor, how tall, name, colours of the crystals
export const HALLS = [
  { x: 0, z: 0, r: 7, y: 96, H: 7, n: 'The Way In', c: ['#ffc98a', '#8fe8ff'] }, { x: 2, z: -28, r: 5.5, y: 90, H: 7, n: 'The Way Down', c: ['#ffc98a'] },
  { x: 28, z: -54, r: 18, y: 81, H: 15, n: 'Hall of Pillars', c: ['#ffcf7a', '#ffe6b0', '#8fe8ff'] }, { x: 62, z: -46, r: 6, y: 73, H: 8, n: 'The Bend', c: ['#5fb8ff'] },
  { x: 88, z: -70, r: 16, y: 65, H: 15, n: 'The Blue Gallery', c: ['#4fa8ff', '#5ff0ff', '#7a8cff'] }, { x: 82, z: -103, r: 6, y: 55, H: 8, n: 'The Squeeze', c: ['#9a7aff'] },
  { x: 50, z: -134, r: 25, y: 44, H: 32, n: 'The Crystal Cathedral', c: ['#a878ff', '#ff7ae0', '#5fe8ff', '#c9a0ff'] }, { x: 12, z: -142, r: 6, y: 35, H: 8, n: 'The Long Whisper', c: ['#ff9ac8'] },
  { x: -18, z: -124, r: 14, y: 30, H: 12, n: 'The Rose Grotto', c: ['#ff7ab0', '#ffa8c8', '#ff9a7a'] }, { x: -30, z: -160, r: 6, y: 20, H: 9, n: 'The Last Stair', c: ['#6fffd0'] },
  { x: 2, z: -204, r: 33, y: 6, H: 27, n: 'Moonmilk Lake', c: ['#4fffd0', '#5fd8ff', '#8affa8', '#b0fff0'] }, { x: 50, z: -212, r: 11, y: 7, H: 14, n: 'The Stone Elk', c: ['#fff0c8', '#8fe8ff'] }, { x: 116, z: -88, r: 8, y: 62, H: 10, n: 'The Quiet Corner', c: ['#7a8cff', '#5ff0ff'] }];
export const LINKS = [[0, 1, 3.2], [1, 2, 3.2], [2, 3, 3.4], [3, 4, 3.4], [4, 5, 3], [5, 6, 3.4], [6, 7, 3.2], [7, 8, 3.2], [8, 9, 3], [9, 10, 3.6], [10, 11, 3.8], [4, 12, 2.8]], POOL = { x: 2, z: -208, r: 21, y: 5.75 };
for (const h of HALLS) { h.x += CX; h.z += CZ; } POOL.x += CX; POOL.z += CZ;
const K = .9; export function cave(x, z) { // how far inside the walls (below zero is rock), the floor, and the height of the roof above it
  let S = 0, Y = 0, H = 0; const put = (d, y, h) => { const w = exp(min(40, d * K)); S += w; Y += w * y; H += w * h; }; for (const q of HALLS) { const d = q.r - hypot(x - q.x, z - q.z); if (d > -14) put(d, q.y, q.H); }
  for (const [a, b, w] of LINKS) { const A = HALLS[a], B = HALLS[b], dx = B.x - A.x, dz = B.z - A.z, L = hypot(dx, dz), t = max(0, min(1, ((x - A.x) * dx + (z - A.z) * dz) / (L * L))), d = w - hypot(x - A.x - dx * t, z - A.z - dz * t); if (d < -14) continue; const u = max(0, min(1, (t * L - A.r * .7) / max(1, L - A.r * .7 - B.r * .7))); put(d, A.y + (B.y - A.y) * u, 5.4); }
  if (!S) return { d: -20, y: 0, h: 5 }; const d = log(S) / K + (ns(x / 5.3, z / 5.3) - .5) * 1.7; return { d, y: Y / S, h: H / S };
}
const lip = 1.5; export function floorH(x, z, q = cave(x, z)) { let y = q.y + ns(x / 4, z / 4) * .35 + sm(2.6, 0, q.d) * lip; const p = hypot(x - POOL.x, z - POOL.z) + (ns(x / 6, z / 6) - .5) * 5; y -= 1.35 * sm(POOL.r + 1, POOL.r - 4, p) * sm(1, 4, q.d); return q.d < 0 ? y - q.d * 7 : y; }
export const roofH = (x, z, q = cave(x, z)) => { const b = q.y + ns(x / 4, z / 4) * .35 + lip; return q.d <= 0 ? b : b + (q.h - lip) * (1 - exp(-q.d / (1 + q.h * .1))) * (.86 + ns(x / 3.1 + 9, z / 3.1) * .28); };
export const hallAt = (x, z) => { let b = null, m = 1e9; for (const h of HALLS) { const d = hypot(x - h.x, z - h.z) - h.r; if (d < m) { m = d; b = h; } } return b; };
export function keepCave(p, r = .9) { for (let i = 0; i < 3; i++) { const q = cave(p.x, p.z); if (q.d >= r) return; const e = .25, gx = cave(p.x + e, p.z).d - cave(p.x - e, p.z).d, gz = cave(p.x, p.z + e).d - cave(p.x, p.z - e).d, l = hypot(gx, gz) || 1, k = min(2, r - q.d); p.x += gx / l * k; p.z += gz / l * k; } }
