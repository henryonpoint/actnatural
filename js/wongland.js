// Wong Island, south of Pudding Point: a green plateau on top of tall cliffs. It is hollow. Shhh.
import { land } from './lands.js';
const { min, max, abs, hypot, floor, sin } = Math, cl = (v, a, b) => max(a, min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const hs = (i, j) => { const q = sin(i * 91.7 + j * 253.3) * 43758.5; return q - floor(q); }, ns = (x, z) => { const i = floor(x), j = floor(z), u = sm(0, 1, x - i), v = sm(0, 1, z - j); return mix(mix(hs(i, j), hs(i + 1, j), u), mix(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
export const TOP = 26, FL = 1.2, SEA = -5, CAVE = [-518, 644, 48, 32], HOUSE = [-470, 652], MOUTH = -600, DOOR2 = 538, TX = -532, TZ = 644, TW = 10, NW = 7; // TX: the car tunnel. TZ: the sea tunnel
export const DRIVE = [[-451, 500], [-450, 520], [-447, 545], [-446, 570], [-450, 592], [-459, 604]], BRIDGE = [-451, 400, 508];
const seg = (x, z) => { let b = 1e9; for (let i = 0; i < DRIVE.length - 1; i++) { const [ax, az] = DRIVE[i], [bx, bz] = DRIVE[i + 1], dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); b = min(b, hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
const slope = z => 4 + (TOP - 4) * sm(508, 598, z);
const coast = (x, z) => { const w = (ns(x / 31, z / 31) - .5) * 13 + (ns(x / 11 + 5, z / 11) - .5) * 5, ax = min(x + 626, -326 - x), az = min(z - 474, 800 - z), R = 56, a = max(0, R - ax), b = max(0, R - az); return (a > 0 && b > 0 ? R - hypot(a, b) : min(ax, az)) + w * sm(150, 40, abs(z - 800) < 150 || x < -560 || x > -380 ? 0 : 90); };
export const WONG = land('wong', -640, -312, 452, 812, 4, (x, z) => {
  const e = coast(x, z); let h = slope(z); const rim = e - 17 + (ns(x / 14, z / 14) - .5) * 5, up = sm(0, 11, rim); // the cliffs
  h = mix(min(h, 2.6 + ns(x / 20, z / 20) * 1.6), h, z < 530 ? 1 : up); h = mix(-4.5, h, sm(-6, 10, e)); { const d = seg(x, z); h = mix(slope(z), h, sm(5, 15, d)); if (z < 520 && d < 24) h = mix(4, h, sm(9, 24, d)); }
  if (z > 590 && x > -596 && x < -350 && z < 780) h = mix(h, TOP, up); // flat enough for croquet
  if (x < MOUTH + 1) h = mix(SEA, h, sm(12.5, 21, abs(z - TZ))); { const d = abs(x - TX); if (z < DOOR2 - 1 && z > 500) h = mix(mix(4, 2, sm(508, 522, z)), h, max(sm(8.5, 17, d), sm(508, 502, z))); }
  return h;
}, (h, st) => h < 1.2 ? '#f2dca0' : st > 1.5 ? '#6f7088' : st > .8 ? '#8d8ba2' : h > 20 ? '#7cc455' : '#86c258');
// pieces of ground that are not there: the two holes you can drive through
WONG.cut = (x, z) => x > MOUTH && x < MOUTH + 4 && abs(z - TZ) < 12 || z > DOOR2 - 2 && z < DOOR2 + 2 && abs(x - TX) < 8;
const main = (x, z) => ((x - CAVE[0]) / CAVE[2]) ** 4 + ((z - CAVE[1]) / CAVE[3]) ** 4, inSea = (x, z) => x > -640 && x < -560 && abs(z - TZ) <= TW, inCar = (x, z) => z > 500 && z < 624 && abs(x - TX) <= NW;
// how high the floor is down there. null means solid rock
export function caveH(x, z) {
  if (x > -468 || z < 500 || z > 678 || x < -640) return null; const m = main(x, z) < 1; if (inSea(x, z) && !m) return SEA; if (m) { if (x < -526 && abs(z - TZ) <= TW) return x < -541 ? SEA : mix(SEA, FL, (x + 541) / 15); return FL; } if (inCar(x, z)) return z < DOOR2 - 1 ? null : mix(2, FL, sm(560, 606, z)); return null;
}
export function caveTop(x, z) { const m = main(x, z); let t = -9; if (m < 1) t = 7 + 14.5 * Math.sqrt(1 - m); if (inSea(x, z)) { const d = (z - TZ) / (TW + .4); t = max(t, 4.5 + 10 * Math.sqrt(max(0, 1 - d * d))); } if (inCar(x, z)) { const d = (x - TX) / (NW + .4); t = max(t, FL + 3.6 + 4.4 * Math.sqrt(max(0, 1 - d * d))); } return t; }
// is this spot, at this height, inside the rock?
export const under = (x, z, y, top) => { const c = caveH(x, z); return c !== null && (y < top - 3 || x < MOUTH + 4 && x > -640 && y < 14) ? c : null; };
