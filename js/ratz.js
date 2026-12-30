// The Ratz-Curlton: a real hotel tower downtown, next to the park. The three floors on top are the super penthouse, and they are really up there: the balconies hang over the real city.
import * as THREE from 'three';
import { Geo, mats, addBox, grid, spots } from './city.js';
import { toon } from './toon.js';
import { S as SFX } from './audio.js';
import { G, P, crowd, toast, PK, burst, nightV } from './main.js';
import { RX, rbox, enter, dropRoom, POP } from './rooms.js';
import { counter, mat, sofa } from './biz.js';
import { warp } from './play.js';
import { itemGeo, choices, rest } from './items.js';
import { flushDown } from './sewer.js';
import { arrive, homeAt } from './visit.js';
import { settle } from './doing.js';
import { one, two, three, NM } from './tippy.js';
import { skyPal } from './homes.js';
import { marble, arcade } from './grand.js';
import { garageShell, garageFill, liftActs, GD } from './skygar.js';
const { sin, cos, PI, min, max, abs, hypot, round, atan2 } = Math, W = '#fff4e0', WH = '#ffffff', DK = '#2a2438', GO = '#e8b23a', RED = '#a8233f', CR = '#fff0d8', STEP = 12, HS = [9.4, 5.4, 5.4, 5.4]; // how tall each floor is. The first one is for showing off
export const CX = 32, HALF = 24, HD = 17, ZB = -5, BASE = 100, YS = [BASE, BASE + 9.4, BASE + 14.8, BASE - 5.95], OZ = [-20, -20 - STEP, -20 - 2 * STEP, -32], DEEP = [HD, HD, HD, GD]; // each floor steps back twelve meters, so every balcony is open to the sky
// inside a floor, x and z are its own: the balcony is toward minus z. Outside, that is south, over the park
export const toW = (k, x, z) => [CX - x, OZ[k] - z], toL = R => ({ x: CX - P.x, z: OZ[R.k] - P.z, y: P.y - R.y, h: P.h - PI });
/* ---------- materials ---------- */
const lift = { value: .3 }; let M = null; // rooms keep their own light, day and night
const mt = () => M ||= { in: toon({ vertexColors: true }, s => { s.uniforms.uLift = lift; s.fragmentShader = 'uniform float uLift;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uLift;\n#include <opaque_fragment>'); }), st: marble(lift), glass: new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }) };
const cyl = (r, h, r2 = r, s = 20) => new THREE.CylinderGeometry(r2, r, h, s).translate(0, h / 2, 0);
/* ---------- the kit: the same building blocks the rooms use, but at the top of a real tower ---------- */
export { sign as skySign };
export function kit(k, door, solid) {
  const g = new THREE.Group(), a = new Geo(), n = new Geo(), gl = new Geo(), st = new Geo(), y0 = YS[k]; g.position.set(CX + RX, y0, OZ[k]); g.rotation.y = PI; const boxes = [], add = (x, z, w, d, a0, a1, o) => { const [p, q] = toW(k, x, z), b = addBox(p, q, w, d, y0 + a0, y0 + a1, o); boxes.push(b); return b; };
  const R = { sky: 1, k, y: y0, door, fl: k + 1, fn: k === 3 ? 'The Sky Garage' : 'Penthouse ' + (k + 1), ht: HS[k], name: 'the Ratz-Curlton penthouse', kind: 'prop', g, acts: [], npcs: [], tick: [], W: 48, D: 34, bx: [], walls: [], gaps: [], paths: [], rug: [], desks: [], chairs: [], loos: [], mx: 1, boxes, pal: door ? skyPal(door) : [] };
  const S = { a, n, g, R, gl, st, ht: HS[k], fx: 1, ox: RX, mute: 0, y: y0, k }; S.rec = () => { };
  S.b = (x, y, z, w, h, d, c, r = .07) => { a.add(rbox(w, h, d, r), RX + x, y + h / 2, z, c); }; S.s = (x, z, w, d, h, y = 0) => add(x, z, w, d, y, h); S.thin = (x, z, w, d, h, y = 0) => add(x, z, w, d, y, h, { thin: 1 }); S.soft = (x, z, w, d, h, y = 0) => add(x, z, w, d, y, h, { soft: 1 }); S.bs = (x, y, z, w, h, d, c, r) => { S.b(x, y, z, w, h, d, c, r); S.s(x, z, w, d, y + h, y); };
  S.c = (x, y, z, r, h, c, r2) => { a.add(cyl(r, h, r2, 18), RX + x, y, z, c); }; S.o = (x, y, z, r, c, sx = 1, sy = 1, sz = 1) => { a.add(new THREE.SphereGeometry(r, 16, 12), RX + x, y, z, c, sx, sy, sz); }; S.glow = (x, y, z, w, h, d, c) => n.box(RX + x, y, z, w, h, d, c);
  S.item = (q, x, y, z, s = 1, ry = 0) => { const B = itemGeo(q); B.boundingBox || B.computeBoundingBox(); a.add(B, RX + x, y - B.boundingBox.min.y * s, z, null, s, s, s, ry); };
  S.act = (x, z, r, label, fn) => { const [p, q] = toW(k, x, z), o = { x: p, z: q, r, label, fn: label === 'Flush yourself down the toilet' ? () => flushDown(p, q, y0) : fn, dy: 0 }; R.acts.push(o); return o; }; S.talk = (x, z, label, lines) => S.act(x, z, 1.9, label, () => { toast(PK(lines)); SFX.blip(1); }); S.loot = () => { };
  S.sign = (t, x, y, z, w, h, bg, fg, f) => { if (y > 2.9) { y = max(3.62, y); z += .1; } const m = sign(t, w, h, bg, fg, f); m.position.set(RX + x, y, z); g.add(m); return m; };
  S.npc = (x, z, o = {}) => { const [p, q] = toW(k, x, z), c = crowd.add({ role: 'npc', st: 'post', ...o, path: undefined, x: p, z: q, y: y0, h: (o.h || 0) + PI }); if (c) R.npcs.push(c); return c; };
  S.at = o => { const [p, q] = toW(k, o.x, o.z); settle({ ...o, x: p, z: q, y: y0 + o.y, h: o.h + PI }); }; S.bu = (x, y, z, ...r) => { const [p, q] = toW(k, x, z); burst(p, y0 + y, q, ...r); }; S.loc = () => toL(R);
  S.flush = city => { const mk = (q, m, sh) => { if (!q.p.length) return; const e = new THREE.Mesh(q.build(), m); e.castShadow = !!sh; e.receiveShadow = !!sh; g.add(e); return e; }; mk(a, mt().in, !solid); mk(st, mt().st, !solid); mk(n, mats.neon); const e = mk(gl, mt().glass); if (e) e.renderOrder = 3; (city || G.scene).add(g); return R; };
  return S;
}
function sign(t, w, h, bg, fg, font = 'Lexend') { const c = document.createElement('canvas'); c.width = 1024; c.height = round(1024 * h / w); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 1024, c.height); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = c.height * (bg ? .62 : .9); do { g.font = `${font === 'Lexend' ? 600 : 400} ${s}px ${font}, sans-serif`; s -= 4; } while (g.measureText(t).width > 960); g.fillText(t, 512, c.height * .53); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: x, transparent: !bg, alphaTest: bg ? 0 : .3 })); }
/* ---------- the parts of the penthouse that are always there: floors, glass, railings, roof ---------- */
const DOORS = [[-15.6, 0, 10.4], [-14.4, -2.4, 9.6, 21.4], [-14, 3, 15]];
function shell(k, city) {
  const H = HS[k], S = kit(k, null, 1), { b, gl } = S, slab = (z0, z1, y, c = '#efe2cc') => { const m = (z0 + z1) / 2, d = z1 - z0; S.a.box(RX, y - .45, m, 48.4, .45, d, c); addBox(...toW(k, 0, m), 48.4, d, YS[k] + y - .45, YS[k] + y, { soft: 1 }); S.a.box(RX, y - .5, m, 48.9, .3, d + .5, GO); { const p = RX - 24.45, q = RX + 24.45, u = m - d / 2 - .25, v = m + d / 2 + .25, t = y - .52; S.a.quad([p, t, u], [q, t, u], [q, t, v], [p, t, v], [0, 0, 1, 0, 1, 1, 0, 1], new THREE.Color('#fff4e0').multiplyScalar(1.5)); } };
  slab(-HD, HD, 0); S.st.top(RX - 24, -HD, RX + 24, ZB, .03, '#efe2cc'); for (const z of [-HD + .9, ZB - .7]) b(0, .03, z, 48, .012, .12, GO, .002); if (k === 2) { slab(ZB - 1.4, HD, H, '#d9cdb8'); }
  // the glass wall, with sliding doors standing open
  if (!k) { arcade(S, { a: -HALF, b: HALF, at: ZB, h: H - .5, t: .8, ops: [...Array(9)].map((_, i) => { const c = -20.8 + i * 5.2; return { c, w: 4, s: 5.4, y0: DOORS[0].some(d => abs(d - c) < .1) ? 0 : .02, gl: DOORS[0].some(d => abs(d - c) < .1) ? 0 : 1 }; }) }); for (const s of [-1, 1]) arcade(S, { ax: 'z', a: ZB, b: HD, at: s * (HALF - .2), h: H - .5, t: .5, ops: [-1.8, 3.2, 8.2].map(c => ({ c, w: 3.2, s: 5.8, y0: .9, gl: 1 })) }); S.s(0, HD + .1, 48, .3, H - .45); }
  else { const cut = [-HALF, ...DOORS[k].flatMap(d => [d - 1.4, d + 1.4]), HALF]; for (let i = 0; i < cut.length; i += 2) { const p = cut[i], q = cut[i + 1], m = (p + q) / 2, l = q - p; if (l < .1) continue; gl.box(RX + m, .1, ZB, l, H - .7, .06, WH); b(m, 0, ZB, l, .12, .26, WH, .03); S.thin(m, ZB, l, .3, H - .45); const c = max(1, round(l / 3)); for (let j = 0; j <= c; j++) b(p + l * j / c, 0, ZB, .14, H - .5, .22, WH, .03); } b(0, H - .74, ZB, 48, .3, .36, WH, .05); for (const d of DOORS[k]) for (const s of [-1, 1]) b(d + s * 1.46, 1.2, ZB + .2, .07, .6, .08, GO, .02); }
  // the sides are windows too, and on the top floor so is the back
  const band = (x0, z0, x1, z1) => { const h = z0 === z1, l = h ? x1 - x0 : z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, bx = (y, hh, t, c) => b(mx, y, mz, h ? l : t, hh, h ? t : l, c, .03); bx(0, .9, .3, CR); bx(.9, .1, .44, WH); bx(H - 1.1, .65, .3, CR); gl.box(RX + mx, 1, mz, h ? l : .06, H - 2.1, h ? .06 : l, WH); const n = round(l / 3.6); for (let i = 0; i <= n; i++) b(h ? x0 + l * i / n : x0, .9, h ? z0 : z0 + l * i / n, .2, H - 1.9, .2, WH, .03); S.s(mx, mz, h ? l : .34, h ? .34 : l, .95); S.thin(mx, mz, h ? l : .34, h ? .34 : l, H - 1.1, .95); S.s(mx, mz, h ? l : .34, h ? .34 : l, H - .45, H - 1.1); };
  if (k) for (const s of [-1, 1]) band(s * (HALF - .1), ZB, s * (HALF - .1), HD); if (k === 2) band(-HALF, HD - .1, HALF, HD - .1); else if (k) S.s(0, HD + .1, 48, .3, H - .45);
  // railings: glass, waist high. You could jump over. Bring a glider
  const rail = (x0, z0, x1, z1) => { const h = z0 === z1, l = h ? x1 - x0 : z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; gl.box(RX + mx, .1, mz, h ? l : .08, .95, h ? .08 : l, WH); b(mx, 1.05, mz, h ? l + .1 : .14, .1, h ? .14 : l + .1, GO, .04); const n = round(l / 3); for (let i = 0; i <= n; i++) b(h ? x0 + l * i / n : x0, 0, h ? z0 : z0 + l * i / n, .1, 1.1, .1, WH, .02); S.thin(mx, mz, h ? l : .2, h ? .2 : l, 1.15); }; rail(-HALF + .1, -HD + .15, HALF - .1, -HD + .15); for (const s of [-1, 1]) rail(s * (HALF - .1), -HD + .15, s * (HALF - .1), ZB);
  S.flush(city); return S;
}
/* ---------- the tower ---------- */
export function buildRatz(city) {
  const B = spots.ratz; if (!B) return; const a = new Geo(), n = new Geo(), H = B.body, put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; city.add(m); return m; }, box = (x, y, z, w, h, d, c, s = 1) => { a.box(x, y, z, w, h, d, c); if (s) addBox(x, z, w, d, y, y + h); };
  if (spots.parks) spots.parks = spots.parks.filter(p => ![[57, -32, 6.5], [32, -57, 4.5], [26, -7, 4.5]].some(q => hypot(p[0] - q[0], p[1] - q[1]) < q[2])); // nobody parks in front of the doors
  // the bottom: gold band, and corners
  for (const i of [-1, 1]) for (const j of [-1, 1]) { a.box(CX + i * 17, .15, -32 + j * 17, 1.3, H - .2, 1.3, '#f3dcb8'); a.add(new THREE.SphereGeometry(.5, 14, 10), CX + i * 17, 4.9, -32 + j * 17, GO); } a.box(CX, 4.3, -32, 34.5, .5, 34.5, GO); for (let y = 21; y < H - 4; y += 17) a.box(CX, y, -32, 35, .5, 35, GO);
  // it gets wider toward the top, like a cake that was put on upside down
  const T = [[37, 38], [40, 43], [43.5, 49], [47, 55]]; T.forEach(([w, d], i) => { box(CX, H + i * 1.3, -32, w, 1.3, d, i % 2 ? '#f3dcb8' : CR); a.box(CX, H + i * 1.3 + 1.05, -32, w + .5, .28, d + .5, GO); }); const y1 = H + 5.2;
  const wins = (x0, x1, z0, z1, y, h) => { for (const [ax, az, bx, bz, nx, nz] of [[x1, z1, x1, z0, 1, 0], [x1, z0, x0, z0, 0, -1], [x0, z0, x0, z1, -1, 0]]) { const l = hypot(bx - ax, bz - az), c = round(l / 3.6); for (let i = 0; i < c; i++) { const t = (i + .5) / c, x = ax + (bx - ax) * t + nx * .06, z = az + (bz - az) * t + nz * .06; a.box(x, y - .12, z, nx ? .24 : 2.3, h + .24, nx ? 2.3 : .24, WH); (i * 7 + (y | 0)) % 3 ? a.box(x + nx * .1, y, z + nz * .1, nx ? .2 : 1.9, h, nx ? 1.9 : .2, '#4f9fc4') : n.box(x + nx * .1, y, z + nz * .1, nx ? .2 : 1.9, h, nx ? 1.9 : .2, '#ffdf90'); } } };
  // staff rooms behind the first two floors hold up the ones above
  for (const [k, z0, z1] of [[0, OZ[0] - 41, OZ[0] - HD], [1, OZ[1] - 29, OZ[1] - HD]]) { box(CX, YS[k], (z0 + z1) / 2, 48, HS[k] - .45, z1 - z0, CR); if (k) wins(CX - 24, CX + 24, z0, z1, YS[k] + 1, 2.4); }
  // the name, in letters you can read from the beach
  for (const [x, z, r, w] of [[CX, -2.75, 0, 44], [CX, -61.1, PI, 44], [CX + 24.25, -32, PI / 2, 46], [CX - 24.25, -32, -PI / 2, 46]]) put(sign('The Ratz-Curlton', w, w * .13, null, RED, 'Shrikhand'), x, r === PI ? BASE + 4.4 : (y1 + BASE) / 2 - .2, z, r);
  // the way in: gold doors, a red carpet, a canopy, and two very proud rats
  for (const [d, wide] of B.ways) { const { x, z, nz } = d, q = (dx, y, o, w, h, t, c, G2 = a) => G2.box(x + dx, y, z + nz * (o - .9), w, h, t, c), Z = o => z + nz * (o - .9); q(0, .15, .1, 4.6, 3.95, .4, GO); q(0, .15, .3, 3.9, 3.5, .2, DK); for (const s of [-1, 1]) { q(s * .95, .3, .42, 1.6, 3.1, .12, '#8fd8ee', n); q(s * .2, 1.2, .55, .1, .9, .1, GO); } q(0, .15, 2.8, 3, .05, 5, RED); q(0, 3.9, 2.6, 6.4, .5, 5, RED); q(0, 3.82, 2.6, 6.1, .1, 4.7, '#fff3c8', n); q(0, 4.36, 2.6, 6.7, .16, 5.3, GO); addBox(x, Z(2.6), 6.4, 5, 3.9, 4.5);
    for (const s of [-1, 1]) { a.add(cyl(.12, 3.8, .12, 14), x + s * 2.9, .15, Z(4.8), GO); addBox(x + s * 2.9, Z(4.8), .3, .3, 0, 3.9); const X = x + s * 4.1, V = Z(2.2); a.add(cyl(.75, .8, .7), X, .15, V, CR); a.add(cyl(.55, .1, .6), X, .92, V, GO); a.add(new THREE.SphereGeometry(.5, 18, 14), X, 1.5, V, GO, 1, 1.15, .9); a.add(new THREE.SphereGeometry(.4, 18, 14), X, 2.3, V + nz * .08, GO); a.add(new THREE.ConeGeometry(.2, .5, 14).rotateX(nz * PI / 2), X, 2.22, V + nz * .5, GO); a.add(new THREE.SphereGeometry(.08, 10, 8), X, 2.22, V + nz * .76, RED); for (const e of [-1, 1]) { a.add(new THREE.CylinderGeometry(.24, .24, .07, 18).rotateX(PI / 2), X + e * .33, 2.64, V, GO); a.add(new THREE.SphereGeometry(.055, 8, 6), X + e * .14, 2.4, V + nz * .43, DK); } a.add(cyl(.2, .3, .2), X, 2.66, V, RED); addBox(X, V, 1.5, 1.5, 0, 2.8); }
    put(sign('The Ratz-Curlton', 6.2, 1.02, RED, '#ffe9a8', 'Shrikhand'), x, 4.95, Z(5.16), nz > 0 ? 0 : PI); q(0, 4.4, 5.06, 6.4, 1.14, .16, GO); }
  // the roof: a place to land
  { const y = YS[2] + HS[2] + .02, z = OZ[2] - 6; a.add(cyl(8, .3, 8, 48), CX, y, z, '#4a5062'); a.add(new THREE.RingGeometry(7, 7.5, 48).rotateX(-PI / 2), CX, y + .32, z, GO); for (const [p, q, w, d] of [[-1.7, 0, 1, 6], [1.7, 0, 1, 6], [0, 0, 2.6, 1]]) a.box(CX + p, y + .3, z + q, w, .03, d, WH); addBox(CX, z, 13.6, 13.6, y, y + .3, { soft: 1 }); for (let i = 0; i < 14; i++) n.add(new THREE.SphereGeometry(.16, 10, 8), CX + cos(i * .449) * 7.8, y + .38, z + sin(i * .449) * 7.8, i % 2 ? '#7dffb0' : '#ffef9a'); (spots.occ ||= []).push([CX - 8, CX + 8, z - 8, z + 8, y]); for (const s of [-1, 1]) { const x = CX + s * 21; a.add(cyl(.09, 4.4, .06, 10), x, y, z + 6, GO); a.box(x + 1.2, y + 2.9, z + 6, 2.4, 1.4, .06, RED); addBox(x, z + 6, .3, .3, y, y + 6); } }
  (spots.towers ||= []).push({ x: CX, z: -32, w: 34, d: 34, y: 0, H: 88, col: '#f3dcb8', keep: 1 }, { x: CX, z: -32, w: 48, d: 58, y: 92, H: YS[2] + HS[2], col: CR, keep: 1 });
  for (const [q, m] of [[a, mats.plain], [n, mats.neon]]) { const e = new THREE.Mesh(q.build(), m); e.castShadow = e.receiveShadow = m === mats.plain; city.add(e); }
  for (let k = 0; k < 3; k++) shell(k, city); garageShell(city, y1);
}
/* ---------- coming and going ---------- */
const L = [null, null, null, null], BUILD = [one, two, three, garageFill], NAME = k => k === 3 ? 'The Sky Garage' : 'Penthouse ' + (k + 1); let far = 0;
export const hereR = () => P.in === 'room' ? G.room : !P.in && G.sky || null; // the room you are in, wherever it really is
const door = () => spots.ratz?.ways[0][0];
function load(k) { if (L[k]) return; const d = door(), H = HS[k], S = kit(k, d), { b, R } = S, [wal, tr, fl] = R.pal;
  // polished stone underfoot, with a gold line round the edge, and walls you can paint
  if (k < 3) { S.st.top(RX - 23.8, ZB + .1, RX + 23.8, HD, .012, new THREE.Color('#fffaf2').lerp(new THREE.Color(fl), .2).getStyle()); for (const [x, z, w, l] of [[0, ZB + .9, 46.4, .1], [0, HD - .9, 46.4, .1], [-23.2, 6, .1, 20.2], [23.2, 6, .1, 20.2]]) b(x, .012, z, w, .014, l, GO, .003); }
  if (k && k < 3) for (const s of [-1, 1]) { b(s * 23.7, .02, 6, .12, .84, 21.8, tr, .02); b(s * 23.7, H - 1.1, 6, .12, .62, 21.8, wal, .02); }
  if (k < 2) { b(0, 0, HD - .1, 47.6, H - .46, .14, wal, .02); b(0, 0, HD - .18, 47.6, 1.05, .12, tr, .02); b(0, 1.05, HD - .2, 47.6, .12, .16, W, .03); } else if (k === 2) { b(0, .02, HD - .32, 47.6, .84, .12, tr, .02); b(0, H - 1.1, HD - .32, 47.6, .62, .12, wal, .02); }
  { const x = 23.2, z = k === 3 ? 25.4 : 15.1; S.bs(x, 0, z, .9, 3.2, 2.8, '#8a96a8', .05); for (const s of [-1, 1]) b(x - .46, .06, z + s * .52, .08, 2.6, 1.02, '#dfe6ee', .03); b(x - .5, 2.72, z, .1, .2, 2.4, GO, .03); S.glow(x - .52, 1.2, z + 1.27, .04, .3, .14, '#ffb52e'); const m = sign(NAME(k), 2.1, .42, DK, '#ffd23f'); m.position.set(RX + x - .54, 2.98, z); m.rotation.y = -PI / 2; S.g.add(m); S.act(x - 1.2, z, 1.4, 'Take the elevator', () => choices('Which way?', 'The Ratz-Curlton', [...[2, 1, 0, 3].map(i => [`${YS[i] > YS[k] ? '▲  ' : i !== k ? '▼  ' : ''}${NAME(i)}`, () => goSky(i), i === k ? 'You are here' : NM[i], i === k]), ['▼  Hotel lobby', () => { G.sky = null; enter(d); }, 'The front desk and the hotel floors'], ['▼  Straight to the street', () => { const [w] = spots.ratz.ways[0]; G.sky = null; warp(w.x + w.nx, w.z + w.nz, .15); P.h = atan2(w.nx, w.nz); G.setCam(P.h, .2); SFX.ding(); }, 'Out by the red carpet']])); }
  BUILD[k](S); L[k] = S.flush();
}
function unload(k) { const R = L[k]; if (!R) return; L[k] = null; R.dead = 1; if (G.sky === R) G.sky = null; R.g.removeFromParent(); R.g.traverse(m => { if (m.isMesh && !m.isSkinnedMesh) { m.geometry.dispose(); m.material.map?.dispose(); } }); for (const b of R.boxes) grid.del(b); for (const p of R.npcs) crowd.remove(p); }
export function goSky(k, x = 21.3, z = k === 3 ? 25.4 : 15.1, dy = 0) { // step out of the elevator, way up there
  if (P.in === 'room') dropRoom(); arrive(door()); load(k); const [p, q] = toW(k, x, z); warp(p, q, YS[k] + dy); P.h = PI / 2; G.setCam(.25, .3); G.sky = L[k]; G.sus = 0; P.hold = .1; SFX.ding(); if (!G.ratz1) { G.ratz1 = 1; toast('That is the real city down there. Go and look over the edge.'); } }
export function reSky() { const k = G.sky?.k; for (let i = 0; i < 4; i++) unload(i); if (k != null) { load(k); G.sky = L[k]; } }
export const skyActs = o => { const R = G.sky; if (P.in) return; if (P.car) { liftActs(o); return; } if (!R) return; for (const a of R.acts) if (!a.ok || a.ok()) o(a.x, a.z, a.r, typeof a.label === 'function' ? a.label() : a.label, a.fn, R.y + a.dy); };
export function skyTick(dt) {
  if (P.in || !spots.ratz) { G.sky = null; G.skyIn = 0; if (P.in) return; } const d = hypot(P.x - CX, P.z + 32), near = d < 150 && P.y > 42; far = near ? 0 : far + dt; if (near && !(G.homeV > G.t)) { const k = [0, 1, 2, 3].filter(k => !L[k]).sort((p, q) => abs(YS[p] - P.y) - abs(YS[q] - P.y))[0]; if (k != null) { if (!L.some(Boolean)) arrive(door()); load(k); } } else if (far > 4 && L.some(Boolean)) { const k = L.findIndex(Boolean); unload(k); }
  let R = null; for (const k of [2, 1, 0, 3]) { const x = CX - P.x, z = OZ[k] - P.z; if (abs(x) < HALF + .3 && abs(z) < DEEP[k] + .3 && P.y > YS[k] - .7 && P.y < YS[k] + (k === 3 || z > ZB ? HS[k] - .2 : 9)) { R = L[k]; break; } } G.sky = R; G.skyIn = R && (R.k === 3 || OZ[R.k] - P.z > ZB) ? 1 : 0; if (G.skyIn && P.vy > 0) { const top = R.y + R.ht - 2.35; if (P.y > top) { P.y = top; P.vy = -.5; SFX.blip(.5); } } for (const q of L) if (q) for (const f of q.tick) f(dt);
}
export const skyLight = (sun, hemi) => { const v = nightV || 0; lift.value = .16 + .26 * v; if (!G.sky) return; const y = P.y; sun.position.y += y; sun.target.position.y = y; if (G.skyIn) hemi.intensity += .35 + .3 * v; };
export const sky3 = () => { if (P.in === 'room') dropRoom(); if (!L.some(Boolean)) arrive(door()); load(3); return L[3]; };
export const skyPool = () => { const p = !P.in && G.sky?.pool; return p && P.x > p.x0 && P.x < p.x1 && P.z > p.z0 && P.z < p.z1 ? p : null; };
export const isSky = R => !!R?.sky, level = R => R?.sky ? R.k : 0;
/* ---------- the hotel lobby ---------- */
export function ratzLobby(S) {
  const { b, bs, c, o, act } = S; mat(S, 0, 1.5, 4, 14, RED); for (const x of [-7.6, 7.6]) for (const z of [-3.4, 3.6]) { c(x, 0, z, .42, .3, GO); c(x, .3, z, .32, 3.4, WH); c(x, 3.6, z, .44, .3, GO); S.s(x, z, .8, .8, 4); } counter(S, 0, -5, 8, 1.1, RED); b(0, 1.13, -5, 8.3, .06, 1.3, GO); S.npc(-1.6, -6.3, { calm: 1, slv: 1, tie: 1, post: 1 }); S.npc(1.8, -6.3, { calm: 1, slv: 1, tie: 1, fem: 1, post: 1 }); S.sign('The Ratz-Curlton', 0, 2.9, -7.85, 9, 1.3, RED, '#ffe9a8', 'Shrikhand'); S.item('cheese', 3, 1.2, -4.9, 1.5);
  for (const s of [-1, 1]) { sofa(S, s * 10.8, -4.6, 3.6, RED, 0); sofa(S, s * 10.8, 1.6, 3.6, RED, PI); c(s * 10.8, 0, -1.5, .8, .42, GO); c(s * 10.8, .42, -1.5, .9, .06, WH); for (let i = 0; i < 6; i++) o(s * 10.8 + cos(i) * .2, .72 + (i % 2) * .14, -1.5 + sin(i) * .2, .15, POP[i]); c(s * 4.4, 0, -7, .34, .6, GO, .42); o(s * 4.4, 1.25, -7, .62, '#4fae4a', 1, 1.3, 1); }
  bs(6, 0, 6.2, 1.6, .16, .8, GO); for (const x of [5.3, 6.7]) c(x, .1, 6.2, .04, 1.7, GO); b(6, 1.75, 6.2, 1.5, .07, .07, GO, .02); for (const [y, k] of [[.18, RED], [.62, '#3f7fd5'], [.98, '#e8b23a']]) b(6, y, 6.2, 1.2 - y * .3, .36, .6, k, .08);
  S.talk(0, -3.4, 'Talk to the front desk', ['"Welcome to the Ratz-Curlton. No relation to anybody."', '"The penthouse? Up, and up, and then up a bit more."', '"Checkout is at eleven. Cheese is at four."', '"We have a strict no-cats policy. You are fine."']); act(6, 4.9, 1.2, 'Ride the luggage cart', () => { P.dance = 3; SFX.whoosh(1); toast(PK(['Wheee. The bellhop pretends not to see.', 'You are now somebody\'s luggage.'])); }); act(3, -3.4, 1, 'Take the free cheese', () => { rest(.12); SFX.pop(); toast('It is very old cheese. That is a compliment, apparently.'); }); act(-10.8, -3, 1.4, 'Sit like a rich person', () => { rest(.1); toast('You cross one leg. Then the other. Money.'); });
}
