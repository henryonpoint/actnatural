// The far away lands: the snowy north, Coconut Island in the south, Cape Banana in the east, and the moon.
const { min, max, sin, cos, abs, hypot, floor, exp, PI, atan2 } = Math, cl = (v, a, b) => max(a, min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const hs = (i, j) => { const q = sin(i * 127.1 + j * 311.7) * 43758.5; return q - floor(q); }, ns = (x, z) => { const i = floor(x), j = floor(z), u = sm(0, 1, x - i), v = sm(0, 1, z - j); return mix(mix(hs(i, j), hs(i + 1, j), u), mix(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
const flat = (h, x, z, [cx, cz, a, b, y], f = 16) => { const d = max(abs(x - cx) - a, abs(z - cz) - b); return mix(y, h, sm(0, f, d)); };
const roadD = (p, x, z) => { let b = 1e9, y = 0; for (let i = 0; i < p.length - 1; i++) { const [ax, az, ay] = p[i], [bx, bz, by] = p[i + 1], dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = hypot(x - ax - dx * t, z - az - dz * t); if (d < b) { b = d; y = ay + (by - ay) * t; } } return [b, y]; };
export const LANDS = [], land = (id, x0, x1, z0, z1, s, raw, col) => { const L = { id, x0, x1, z0, z1, s, raw, col, H: null, W: floor((x1 - x0) / s) + 1, D: floor((z1 - z0) / s) + 1 }; LANDS.push(L); return L; };
export function grid0(L) { if (!L.H) { L.H = new Float32Array(L.W * L.D); for (let j = 0; j < L.D; j++) for (let i = 0; i < L.W; i++) L.H[j * L.W + i] = L.raw(L.x0 + i * L.s, L.z0 + j * L.s); } return L; }
export const landAt = (x, z) => { for (const L of LANDS) if (x > L.x0 && x < L.x1 - L.s && z > L.z0 && z < L.z1 - L.s) return L; return null; };
export function gridH(L, x, z) { const { H, W } = grid0(L), u = (x - L.x0) / L.s, v = (z - L.z0) / L.s, i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * W + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + W], h11 = H[k + W + 1]; return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b); }

// a coast that wanders: how far inside the shore you are, with rounded corners, bays and headlands. ex and ez are distances to the nearest sides
const coast = (ex, ez, R) => { const a = max(0, R - ex), b = max(0, R - ez); return a > 0 && b > 0 ? R - hypot(a, b) : min(ex, ez); }, wob = (t, s, big, small) => (ns(t / 95, s) - .42) * big + (ns(t / 34, s + 7) - .5) * small + (ns(t / 13, s + 3) - .5) * 7;
/* ================= Mount Yep, across the water to the north =================
   u runs from 0 at the village to 1 at the top. Downhill is toward the city. */
export const YEP = { zb: -650, zt: -1190, base: 10 };
export const Zu = u => YEP.zb + (YEP.zt - YEP.zb) * u, Uz = z => (z - YEP.zb) / (YEP.zt - YEP.zb);
const sg = (x, c, w) => exp(-(((x - c) / w) ** 4)), top = x => 52 + 280 * sg(x, 0, 132) + 350 * sg(x, -300, 88) + 150 * sg(x, 245, 82);
const C = u => cl(u, 0, 1);
export const RUNS = [
  { n: 'Easy Does It', c: '#5fae3f', k: 'easy', x: u => 66 * sin(PI * C(u)) + 9 * sin(C(u) * 19), w: 17, top: .985 },
  { n: 'Wiggle Room', c: '#3f7fd5', k: 'medium', x: u => 9 * sin(PI * 2 * C(u)), w: 15, top: .985 },
  { n: 'Big Regret', c: '#2a2438', k: 'why', x: u => -68 * sin(PI * C(u)), w: 15, top: .985 },
  { n: 'The Big Nope', c: '#d5242f', k: 'do not', x: u => -300 + 24 * sin(C(u) * 8), w: 15, top: .97 },
  { n: 'Baby Steps', c: '#8fd060', k: 'very easy', x: u => 218 + 6 * sin(C(u) * 14), w: 17, top: .43 }];
export const PIPE = { x: 279, a: .06, b: .37, r: 13 };
const prof = (x, u) => { if (u <= 0) return 0; const st = sg(x, -300, 88), a = mix(u, sm(0, 1, u), .55), b = u ** 1.45; let p = mix(a, b, st); if (u > 1.05) p -= (u - 1.05) * 6; return max(-.02, u > 1 ? min(1, p + (u > 1.05 ? 0 : 1)) : p); };
const hill = (x, u) => YEP.base + (top(x) - YEP.base) * prof(x, u);
const NROAD = [[0, -436, 4], [0, -470, 4.4], [14, -510, 6], [6, -548, 8.6], [0, -590, 10]];
const NFLAT = [[0, -606, 118, 34, 10], [-190, -624, 100, 14, 10], [205, -624, 110, 14, 10]];
function north(x, z) {
  const u = Uz(z); let h; if (u <= 0) h = 3 + ns(x / 50, z / 50) * 6 + ns(x / 18, z / 18) * 1.4 + sm(-500, -600, z) * 4; else { h = hill(x, u); const rough = sm(.02, .14, u); h += rough * ((1 - abs(ns(x / 46 + 3, z / 46) * 2 - 1)) * 20 + ns(x / 15, z / 15) * 5 - 9) * mix(.5, 1.25, sm(0, .8, u)); }
  if (u > 0) for (const R of RUNS) { if (u > R.top + .09) continue; const c = R.x(u), w = sm(R.w + 12, R.w, abs(x - c)); if (!w) continue; let g = hill(c, u); const e = sm(.05, .14, u) * sm(R.top, R.top - .12, u); g += e * (R === RUNS[4] ? .7 : 1.9) * sin(u * 58 + c * .02); if (R === RUNS[3]) for (const [a, d] of [[.3, 7], [.55, 10], [.78, 8]]) g += d * sm(a - .012, a + .012, u) - d * sm(a - .25, a + .25, u); g += ((x - c) / R.w) ** 2 * 1.8 * e; h = mix(h, g, w); }
  if (u > PIPE.a - .06 && u < PIPE.b + .05) { const d = abs(x - PIPE.x), e = sm(PIPE.a - .04, PIPE.a, u) * sm(PIPE.b + .04, PIPE.b, u); if (d < PIPE.r + 16) { const g = hill(PIPE.x, u) + 1; h = mix(h, g + (min(d, PIPE.r) / PIPE.r) ** 2.4 * 7 * e - 3.4 * e, sm(PIPE.r + 16, PIPE.r + 4, d) * sm(PIPE.a - .06, PIPE.a - .02, u) * sm(PIPE.b + .05, PIPE.b + .02, u)); } }
  if (u > .955 && u < 1.055) { const w = sm(74, 46, abs(x)) * sm(.955, .985, u); h = mix(h, YEP.base + (332 - YEP.base) * .985, w); const w2 = sm(44, 26, abs(x + 300)) * sm(.94, .97, u); h = mix(h, hill(-300, .965), w2); }
  if (u > .4 && u < .5) h = mix(h, hill(232, .437), sm(48, 26, abs(x - 236)) * sm(.415, .435, u) * sm(.5, .47, u));
  for (const f of NFLAT) h = flat(h, x, z, f, u > 0 ? 6 : 22); { const [d, y] = roadD(NROAD, x, z); h = mix(y, h, sm(5, 17, d)); }
  const mid = sm(34, 80, abs(x)), e = coast(min(x + 456 + wob(z, 5, 120, 34), 372 - x + wob(z, 21, 130, 34)), min(-434 - z - mid * (26 + max(0, wob(x, 33, 150, 40))), z + 1268 + wob(x, 47, 90, 30)), 120) + ns(x / 26, z / 26) * 10 - 5; const br = sm(16, 7, abs(x)) * sm(-430, -436, z) * sm(-640, -600, z); return mix(-4.6, h, max(sm(0, 30, e), br * sm(-430, -438, z)));
}
export const NORTH = land('north', -560, 480, -1340, -424, 4, north, (h, st, z) => h < .5 ? '#e8eef6' : st > 1.45 ? '#8a86a4' : st > 1.05 ? '#b0aec6' : '#ffffff');
export const snowW = (x, z) => z > -424 || z < -1340 || x < -560 || x > 480 ? 0 : sm(1.2, 3, gridH(NORTH, cl(x, -556, 472), cl(z, -1336, -430)));
export const nroad = NROAD;
/* ================= Coconut Island ================= */
export const ISLETS = [[214, 540, 26], [-226, 742, 30], [176, 796, 22]], VOLC = [30, 640], ISLE_FLAT = [[-70, 560, 42, 26, 2.2], [104, 566, 26, 20, 2.4], [-104, 662, 22, 20, 6]];
export const ISLE = land('isle', -300, 290, 452, 852, 4, (x, z) => {
  const a0 = atan2((x + 10) / 178, (z - 636) / 132), d = min(hypot((x + 10) / 178, (z - 636) / 132) + (ns(x / 40, z / 40) - .5) * .2 - .13 * sin(3 * a0 + 8.55) - .09 * sin(5 * a0 + 14.25), ...ISLETS.map(([a, b, r]) => hypot(x - a, z - b) / r * .82 + (ns(x / 12, z / 12) - .5) * .3)); let h = mix(9, -4.6, sm(.5, 1, d)) + ns(x / 24, z / 24) * 3 * sm(.95, .6, d); const v = hypot(x - VOLC[0], z - VOLC[1]), k = 92 * exp(-((v / 44) ** 1.5)); h += k + (v > 14 ? (1 - abs(ns(x / 17, z / 17) * 2 - 1)) * k * .16 : 0); if (v < 17) h = mix(56, h, sm(8, 17, v)); for (const f of ISLE_FLAT) h = flat(h, x, z, f, 18); const [q, y] = roadD([[-60, 580, 3], [-88, 640, 5.4], [-104, 662, 6]], x, z); return mix(y, h, sm(2, 9, q));
}, (h, st) => h < 1.7 ? '#ffe2a0' : h > 44 ? '#6a4a52' : st > .8 ? '#8a6a5e' : h > 26 ? '#7a8a4e' : '#6fc454');
/* ================= Cape Banana ================= */
export const PAD = [548, -36], LAGOON = [530, 190], LIGHT = [728, 108];
export const CAPE = land('cape', 288, 812, -190, 412, 4, (x, z) => { const a = atan2(x - LAGOON[0], LAGOON[1] - z), e = 104 * Math.sqrt(max(0, 1 - (a / (a < 0 ? 1.34 : 2.4)) ** 2)) - (a < -1.34 || a > 2.4 ? 60 : 0) + wob(a * 235, 61, 34, 22) - abs(hypot(x - LAGOON[0], z - LAGOON[1]) - 235) + ns(x / 24, z / 24) * 8 - 4, side = min(x - 296 - ns(z / 26, 81) * 20 - ns(z / 9, 85) * 5, 804 - x - ns(z / 26, 91) * 18 - ns(z / 9, 95) * 5); let h = 2.4 + ns(x / 40, z / 40) * 2.4 + ns(x / 16, z / 16) * .5; h += 17 * exp(-(((x - LIGHT[0]) / 34) ** 2) - ((z - LIGHT[1]) / 40) ** 2) + 5 * exp(-(((x - 640) / 40) ** 2) - ((z + 60) / 36) ** 2); for (const f of [[548, -36, 40, 40, 3], [420, 10, 54, 46, 3], [470, -64, 120, 10, 3], [LIGHT[0], LIGHT[1], 7, 7, 19]]) h = flat(h, x, z, f, 14); const b = sm(15, 8, abs(z + 64)) * sm(384, 366, x) * sm(308, 326, x); return mix(-4.6, mix(h, 3, b), max(sm(0, 26, min(e, side)), b)); // side: the shore always meets the water before the map of the cape runs out
  }, h => h < 1.4 ? '#ffe2a0' : '#93c653');
/* ================= Whispering Pines: the big Montana forest north of Cape Banana =================
   A long island. The gate is at the south end, hills, rivers and lakes fill the middle, and past DARK the woods turn strange. */
export const WOODS_X = [514, 884], DARK = -1000, WGATE = [590, -284], WBR = [590, -118, -262, 3.4]; // the bridge: x, from z, to z, height
export const BIGLAKE = [752, -590, 66, 48], PONDW = [590, -484, 29, 25, 6], TARN = [664, -934, 31, 25, 47], MEADOW = [738, -446, 44, 36, 7], CABINW = [806, -852, 27], CAVEW = [778, -330, 5];
// rivers: x, z and the height of the water. A step down over a few metres is a waterfall
export const RIVER = [
  { w: 3.6, p: [[668, -912, 47], [673, -893, 46.6], [674, -888, 30], [679, -874, 29.6], [698, -852, 28.6], [714, -824, 27.4], [708, -794, 26], [692, -770, 25.2], [689, -765, 13], [684, -750, 12.6], [696, -726, 11.6], [724, -706, 10.2], [741, -688, 9.4], [744, -684, 4], [750, -664, 2.6], [756, -640, -.4], [756, -622, -1.6]] },
  { w: 3, p: [[574, -716, 36], [586, -676, 34.4], [590, -656, 33.6], [591, -651, 18], [595, -636, 17.6], [604, -610, 15.4], [597, -578, 12.4], [585, -546, 9.4], [587, -516, 6.6], [589, -500, 6]] },
  { w: 3, p: [[572, -472, 5.8], [556, -458, 4], [540, -450, .6], [524, -446, -2]] }];
export const FALLS = [[0, 1], [0, 8], [0, 12], [1, 2]]; // river, and the point where it goes over the edge
export const TRAIL = [ // where people walk. The first one is the tour, the last two are fainter
  { w: 2.4, p: [[590, -262], [590, -292], [604, -326], [592, -364], [604, -404], [630, -436], [634, -478], [640, -520], [630, -562], [626, -604], [618, -642], [640, -668], [660, -704], [662, -742]] },
  { w: 2.2, p: [[660, -704], [688, -690], [696, -656], [688, -620], [676, -588], [682, -546], [702, -510], [716, -474], [706, -430], [676, -388], [650, -348], [604, -326]] },
  { w: 2.2, p: [[590, -292], [640, -304], [690, -312], [738, -318], [764, -326]] },
  { w: 2, p: [[662, -742], [640, -782], [630, -830], [642, -872], [622, -906], [616, -950], [610, -992]] },
  { w: 1.5, p: [[640, -782], [668, -802], [698, -808], [722, -806], [752, -824], [782, -842], [800, -845]] }];
const segs = p => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const [x, z] of p) { a = min(a, x - 30); b = max(b, x + 30); c = min(c, z - 30); e = max(e, z + 30); } return (x, z) => x < a || x > b || z < c || z > e ? [99, 0] : roadD(p, x, z); }, RD = RIVER.map(r => segs(r.p)); let TD = null;
const pk = (x, z, cx, cz, r, h) => { const d = hypot(x - cx, z - cz) / r; return d > 1.7 ? 0 : h * exp(-(d ** 1.7) * 1.9) * (1 + (abs(ns(x / 15, z / 15) * 2 - 1) - .5) * .34); };
function woodsH(x, z, trail) {
  const n = ns(x / 64 + 5, z / 64), up = sm(-300, -470, z); let h = 5 + up * (n * 17 + ns(x / 27, z / 27) * 7) + ns(x / 11, z / 11) * 1.1 + sm(-600, -900, z) * 10; h = mix(h, 9 + ns(x / 30, z / 30) * 10 + ns(x / 9, z / 9) * 1.6, sm(DARK + 30, DARK - 50, z));
  h += pk(x, z, 560, -842, 52, 92) + pk(x, z, 846, -742, 48, 74) + pk(x, z, 740, -962, 42, 52) + pk(x, z, 806, -346, 34, 34) + pk(x, z, 566, -664, 40, 20) + pk(x, z, 838, -482, 30, 20) + pk(x, z, 700, -1130, 40, 26) + pk(x, z, 610, -1210, 36, 22);
  for (const [cx, cz, a, b, y] of [MEADOW]) h = mix(y + ns(x / 14, z / 14) * 1.4, h, sm(.7, 1.3, hypot((x - cx) / a, (z - cz) / b)));
  h = flat(h, x, z, [590, -280, 40, 17, 3.6], 22); h = flat(h, x, z, [CABINW[0], CABINW[1], 11, 10, CABINW[2]], 24); h = flat(h, x, z, [764, -324, 6, 7, CAVEW[2]], 9);
  // lakes, each with a shore that wanders a little
  { const [cx, cz, a, b] = BIGLAKE, d = hypot((x - cx) / a, (z - cz) / b) + (ns(x / 22, z / 22) - .5) * .22; if (d < 1.5) h = mix(-4.6, mix(min(h, 1.6), h, sm(1, 1.5, d)), sm(.76, 1.06, d)); }
  { const d = abs(z + 582 - sin(x / 14) * 4); if (x > 792) h = mix(-4, h, sm(6, 26, d)); }   // and a way out to the sea, for boats
  for (const [cx, cz, a, b, y] of [PONDW, TARN]) { const d = hypot((x - cx) / a, (z - cz) / b) + (ns(x / 15, z / 15) - .5) * .16; h = mix(y + .7, h, sm(1.06, 1.7, d)); h = mix(y - 1.05, h, sm(.9, 1.08, d)); }
  if (!trail) { TD ||= TRAIL.map(t => { // the path takes the ground as it finds it, with the bumps smoothed out
    const q = []; for (let i = 0; i < t.p.length - 1; i++) { const [a, b] = t.p[i], [c, e] = t.p[i + 1], m = Math.ceil(hypot(c - a, e - b) / 5); for (let k = 0; k < m; k++) { const X = a + (c - a) * k / m, Z = b + (e - b) * k / m; q.push([X, Z, woodsH(X, Z, 1)]); } } { const [X, Z] = t.p[t.p.length - 1]; q.push([X, Z, woodsH(X, Z, 1)]); } for (let s = 0; s < 14; s++) for (let i = 1; i < q.length - 1; i++) q[i][2] = (q[i - 1][2] + q[i][2] * 2 + q[i + 1][2]) / 4; t.l = q; return segs(q); });
    TD.forEach((f, i) => { const [d, y] = f(x, z), w = TRAIL[i].w; if (d < w + 11) h = mix(y, h, sm(w * .7, w + 11, d)); }); }
  RD.forEach((f, i) => { const [d, y] = f(x, z), w = RIVER[i].w; if (d > w + 26) return; h = mix(y + .75, h, sm(w + 4, w + 26, d)); h = mix(y - .75, h, sm(w - 1.4, w + 2.6, d)); });
  for (const [cx, cz, a, b, y] of [PONDW, TARN]) { const d = hypot((x - cx) / a, (z - cz) / b) + (ns(x / 15, z / 15) - .5) * .16; if (d < 1.08) h = min(h, mix(y - 1.05, y + .7, sm(.9, 1.08, d))); } { const [cx, cz, a, b] = BIGLAKE, d = hypot((x - cx) / a, (z - cz) / b) + (ns(x / 22, z / 22) - .5) * .22; if (d < 1.06) h = min(h, mix(-4.6, 1.4, sm(.76, 1.06, d))); }
  return h;
}
export const WOODS = land('woods', 498, 900, -1330, -226, 4, (x, z) => { const e = coast(min(x - WOODS_X[0] - wob(z, 71, 16, 12) + 6, WOODS_X[1] - x - wob(z, 73, 16, 12) + 6), min(-250 - z + sm(12, 40, abs(x - 590)) * -12, z + 1312 - wob(x, 75, 20, 14)), 60), br = sm(17, 10, abs(x - 590)) * sm(-252, -257, z) * sm(-300, -280, z); if (e <= 0 && br <= 0) return -4.6; const h = woodsH(x, z); return mix(-4.6, h, max(sm(0, 20, e), br)); }, (h, st, z = 0) => h < -.6 ? '#c8b48a' : h > 74 && st < 1.5 ? '#ffffff' : st > 1.05 ? '#8d8a9c' : st > .78 ? '#9a9382' : z && z < DARK ? '#3f5a4c' : h > 52 ? '#8fa27c' : '#56834a');
export const gloomAt = (x, z) => landAt(x, z) === WOODS ? sm(DARK + 46, DARK - 74, z) : 0;
/* ================= the moon ================= */
const CR = [[-60, 1780, 34, 9], [70, 1720, 26, 7], [30, 1890, 44, 12], [-120, 1880, 22, 6], [130, 1840, 30, 8], [-20, 1660, 18, 5], [-150, 1720, 26, 7], [150, 1660, 20, 5], [-60, 1950, 24, 6], [100, 1950, 20, 5]];
export const MOON = land('moon', -260, 260, 5540, 6060, 4, (x, z6) => { const z = z6 - 4000; let h = 8 + ns(x / 60, z / 60) * 9 + ns(x / 17, z / 17) * 1.6; for (const [cx, cz, r, d] of CR) { const q = hypot(x - cx, z - cz) / r; if (q < 1.6) h += q < 1 ? -d * (1 - q * q) + d * .34 * sm(.7, 1, q) : d * .34 * (1 - sm(1, 1.6, q)); } h = flat(h, x, z, [0, 1800, 16, 16, 11], 12); const e = hypot(x, z - 1800); return h + sm(205, 250, e) * 50 * (.6 + ns(x / 20, z / 20)); }, (h, st) => st > .7 ? '#a7a3ba' : '#d8d4e4');
/* ================= Fair Play Park, on the north waterfront: a ballpark and three holes of golf ================= */
export const PLATE = [48, -291], GOLF = [{ n: 'Easy Peasy', par: 3, t: [130, -287], g: [137, -388], gr: 8.5 }, { n: 'The Elbow', par: 4, t: [162, -396], m: [200, -345], g: [160, -290], gr: 7.5 }, { n: 'Splash Landing', par: 4, t: [236, -286], m: [216, -340], g: [230, -392], gr: 8 }];
for (const h of GOLF) h.d = hypot(h.g[0] - h.t[0], h.g[1] - h.t[1]); export const BUNK = [[127, -379, 4.4, 3.2], [148, -384, 3.4, 4.4], [173, -297, 4, 3], [150, -298, 3.4, 3.6], [186, -352, 4.6, 3.6], [218, -385, 3.4, 4.6]], POND = [226, -338, 17, 11];
export const FAIR = land('sport', 12, 276, -424, -264, 3, (x, z) => { if (z > -270.5) return -1; const e = coast(min(x - 24, 258 - x), z + 411, 30) + (z < -285 ? wob(x + z, 61, 9, 6) : 0), w = sm(116, 132, x) * sm(-276, -292, z); let h = .15 + w * (ns(x / 24, z / 24) * 3.2 + ns(x / 9, z / 9) * .35); for (const q of GOLF) { h = mix(.9 + (z - q.g[1]) * .018 + (x - q.g[0]) * .012, h, sm(q.gr + 2, q.gr + 14, hypot(x - q.g[0], z - q.g[1]))); h = mix(z > -300 ? .6 : 1.4, h, sm(3, 12, hypot(x - q.t[0], z - q.t[1]))); } for (const [a, b, r] of BUNK) h -= .55 * sm(r + 1, r - 2, hypot(x - a, z - b)); h = mix(-2.6, h, sm(.72, 1.12, hypot((x - POND[0]) / POND[2], (z - POND[1]) / POND[3]))); return mix(-4.5, h, sm(z > -276 ? -9 : 0, 11, e)); }, (h, st) => h < -.2 ? '#ffe2a0' : st > .7 ? '#c9a36a' : '#7fc94f');
/* ================= the airport: an island of its own in the south ocean, flat as a table =================
   Five terminals in a row, five runways around them, and a long bridge back to the Boardwalk. */
export const AIR = { x0: -474, x1: 474, z0: 884, z1: 1388, y: 3.4, term: [-300, -150, 0, 150, 300] };
/* the five terminals: a letter, two colours, and the shape of the roof */
export const TERMS = [
  { l: 'A', c: '#ff7a4a', d: '#ff9a6e', n: 'Orange', f: u => sin(u * PI * 6) * 1.1 + sin(u * PI) * 2.4 },
  { l: 'B', c: '#2f9f98', d: '#4cbab0', n: 'Teal', f: u => abs(sin(u * PI * 4)) * 2.6 },
  { l: 'C', c: '#3f6fd8', d: '#5a86e6', n: 'Blue', f: u => sin(u * PI) * 6.4 },
  { l: 'D', c: '#7a5bd0', d: '#9276de', n: 'Purple', f: u => (u * 7 % 1) * 2.8 },
  { l: 'E', c: '#4f9a4a', d: '#69b463', n: 'Green', f: u => 3.4 - sin(u * PI) * 3 + sin(u * PI * 2) ** 2 * 1.2 }
].map((t, i) => ({ ...t, i, x: AIR.term[i] }));
export const FRONT = 1060, BACK = 1096, PIER = 1218, TW = 112, CURB = 1052, LOOPN = 986, LOOPS = 1040, EW = 356; // the shape of it, north to south
export const RUNWAY = { x: 0, z: 1350, l: 640, w: 24 };
export const STRIPS = [[0, 1350, 640, 24, 0], [0, 1300, 640, 24, 0], [-150, 912, 560, 22, 0], [-444, 1110, 300, 22, 1], [444, 1130, 260, 22, 1]]; // x, z, length, width, and 1 if it runs north to south
export const PORT = land('port', -492, 492, 870, 1398, 6, (x, z) => mix(-4.6, AIR.y, sm(0, 9, coast(min(x - AIR.x0, AIR.x1 - x), min(z - AIR.z0, AIR.z1 - z), 46))), (h, st) => h < 3 ? '#b9b2c4' : '#a9cf7a');
export const atAir = (x, z) => z > 868 && z < 1400 && x > -494 && x < 494;
/* ================= three places you can only fly to ================= */
const abroad = (id, cx, cz, R, seed, y, col, more) => land(id, cx - R - 24, cx + R + 24, cz - R - 24, cz + R + 24, 4, (x, z) => { const a = atan2(z - cz, x - cx), d = hypot(x - cx, (z - cz) * 1.12) / (R * (.86 + .1 * sin(a * 3 + seed) + .06 * sin(a * 5 + seed * 2))); let h = y + (more ? more(x - cx, z - cz) : 0); h = flat(h, x, z, [cx, cz + R * .52, 84, 12, y], 14); return mix(-4.6, h, sm(1.04, .86, d)); }, col);
// thousands of metres out, so that all you ever see from them is ocean
export const ABROAD = { bistro: [0, -4000, 240], sands: [0, -7000, 128], bloom: [0, -10000, 128], asia: [0, -13000, 300], london: [0, -8500, 240] };
// the Great Wall: where it goes, from its first step (0) to the slide (1), and how high the top of it is
export const WALL = u => [118 + u * 162, -214 - 26 * sin(u * 4.6) - u * 8], wallY = u => 11 + 17 * sin(min(1, u * 1.7) * 1.5708) + 5 * sin(u * 13) * min(1, u * 5) - 6 * max(0, u - .8);
export const zoneAt = z => z > -2000 ? '' : z > -5500 ? 'bistro' : z > -7750 ? 'sands' : z > -9250 ? 'london' : z > -11500 ? 'bloom' : 'asia';
// Croissant City: big and flat, with a river through the middle and one good hill
export const BISTRO = land('bistro', -268, 268, ABROAD.bistro[1] - 248, ABROAD.bistro[1] + 248, 4, (x, z) => { z -= ABROAD.bistro[1]; const e = coast(236 - abs(x), 214 - abs(z), 120) + (ns(x / 42 + 3, z / 42) - .5) * 22; let h = 2.2 + 17 * sm(56, 20, hypot(x - 136, z + 116)); h = mix(-4, h, sm(8, 11.4, abs(z - 58 - 8 * sin(x / 60)))); return mix(-4.6, h, sm(-6, 12, e)); }, h => h < 1.2 ? '#ffe2a0' : '#8fcf62');
// London: flat, green, and cut in half by a slow brown river that thinks it is blue
export const LONDON = land('london', -268, 268, ABROAD.london[1] - 248, ABROAD.london[1] + 248, 4, (x, z) => { z -= ABROAD.london[1]; const e = coast(236 - abs(x), 214 - abs(z), 110) + (ns(x / 40 + 7, z / 40) - .5) * 18, h = mix(-4.4, 2.2, sm(12.5, 16, abs(z - 42 - 4 * sin(x / 70)))); return mix(-4.6, h, sm(-6, 12, e)); }, h => h < 1.2 ? '#e8dcb0' : '#7cc45c');
export const SANDS = abroad('sands', ...ABROAD.sands, 4.1, 2.4, h => h < 1.1 ? '#ffeab0' : '#f3cf86', (x, z) => (sin(x / 13 + sin(z / 21) * 2) * .8 + ns(x / 30, z / 30) * 5) * sm(46, 80, hypot(x, z + 10)));
export const BLOOM = abroad('bloom', ...ABROAD.bloom, 2.6, 2.2, (h, st) => h < 1.2 ? '#ffe2a0' : h > 16 ? '#ffffff' : st > .9 ? '#8a86a4' : '#84c96a', (x, z) => 34 * exp(-(((x + 62) / 26) ** 2) - ((z + 66) / 24) ** 2));
// Hong Kong island: a harbour across the middle, two green hills behind the city, and a ridge for the wall
export const ASIA = land('asia', -330, 330, ABROAD.asia[1] - 310, ABROAD.asia[1] + 310, 5, (x, z) => { z -= ABROAD.asia[1]; const e = coast(296 - abs(x), 290 - abs(z), 130) + (ns(x / 46 + 9, z / 46) - .5) * 20; let h = 2.2 + 34 * sm(62, 8, hypot((x + 62) * .95, z + 172)) + 16 * sm(44, 14, hypot(x - 10, z + 172)); if (x > 88 && z < -178) { let d = 999, y = 0; for (let i = 0; i <= 24; i++) { const [a, b] = WALL(i / 24), q = hypot(x - a, z - b); if (q < d) { d = q; y = wallY(i / 24); } } h = max(h, 2.2 + (y - 4.6) * sm(34, 5, d)); } const hb = coast(118 - abs(x), 21 - abs(z - 57), 18); h = mix(h, -4, sm(-1, 6, hb)); return mix(-4.6, h, sm(-6, 12, e)); }, (h, st) => h < 1.2 ? '#ffe2a0' : st > .95 ? '#9ab07a' : '#86c862');
export const onMoon = z => z > 3400; // far, far past the airport, so nobody flies into space by accident
export const wild = (x, z) => x < -312 || !!landAt(x, z);
/* how far you can go before the world ends */
export function keepIn(p) { if (onMoon(p.z)) { const d = hypot(p.x, p.z - 5800); if (d > 226) { p.x *= 226 / d; p.z = 5800 + (p.z - 5800) * 226 / d; } return; } { const q = ABROAD[zoneAt(p.z)]; if (q) { const d = hypot(p.x - q[0], p.z - q[1]); const R = q[2] + 86; if (d > R) { p.x = q[0] + (p.x - q[0]) * R / d; p.z = q[1] + (p.z - q[1]) * R / d; } return; } } p.x = cl(p.x, -915, p.z < -212 ? 888 : 805); p.z = cl(p.z, p.x < -552 ? -432 : -1332, 1396); if (p.z > 848 && abs(p.x) > 560) { if (p.z - 848 < abs(p.x) - 560) p.z = 848; else p.x = 560 * Math.sign(p.x); } }
export const ASIAN = ['Hong Kong', 'Japan', 'Shanghai', 'Beijing', 'The Great Wall', 'Thailand', 'Singapore', 'Malaysia', 'The Peak'], asiaName = (x, z) => z > 84 ? x > -44 ? 'Singapore' : 'Malaysia' : x < -124 ? 'Thailand' : z < -192 && x > 96 ? 'The Great Wall' : x > 106 && z < -62 ? x < 192 && z > -134 ? 'Shanghai' : 'Beijing' : x > 112 ? 'Japan' : z < -84 ? 'The Peak' : 'Hong Kong';
export const farName = (x, z, y) => landAt(x, z) === WOODS ? gloomAt(x, z) > .45 ? 'The Hollow Woods' : hypot(x - CABINW[0], z - CABINW[1]) < 20 ? 'A Lonely Cabin' : hypot((x - BIGLAKE[0]) / BIGLAKE[2], (z - BIGLAKE[1]) / BIGLAKE[3]) < 1 ? 'Lake Looking Glass' : 'Whispering Pines' : atAir(x, z) ? 'Act Natural Intercontinental' : landAt(x, z) === BISTRO ? 'Croissant City' : landAt(x, z) === LONDON ? 'London' : landAt(x, z) === SANDS ? 'Sandy Triangles' : landAt(x, z) === BLOOM ? 'Blossom Island' : landAt(x, z) === ASIA ? asiaName(x, z - ABROAD.asia[1]) : z < -272 && z > -424 && x > 20 && x < 262 && y > -.9 ? x > 114 ? 'Par For The Course' : 'Big Swing Ballpark' : onMoon(z) ? 'The Moon' : z < -424 && x > -560 && x < 480 ? y > 60 ? x < -170 ? 'The Big Nope' : x > 160 ? 'Baby Steps' : 'Mount Yep' : 'Yep Village' : landAt(x, z)?.id === 'wong' ? 'Wong Mansion' : z > 470 && landAt(x, z) ? hypot(x - VOLC[0], z - VOLC[1]) < 60 ? 'Mount Hiccup' : 'Coconut Island' : x > 288 && landAt(x, z) ? hypot(x - LIGHT[0], z - LIGHT[1]) < 34 ? 'Peel Point Light' : hypot(x - LAGOON[0], z - LAGOON[1]) < 150 ? 'Banana Lagoon' : 'Cape Banana' : null;
