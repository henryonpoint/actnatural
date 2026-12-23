// Characters and vehicles, all built from lofted shapes. Forward is +z.
import * as THREE from 'three';
import { Geo } from './city.js';

const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// sections: [z, halfWidth, yBottom, yTop, xOffset?] -> smooth superellipse tube
export function loft(sec, { n = 2.4, seg = 24, sub = 4, axis = 'z' } = {}) {
  const S = [], g = i => sec[Math.max(0, Math.min(sec.length - 1, i))];
  for (let i = 0; i < sec.length - 1; i++) for (let k = 0; k < sub; k++) { const t = k / sub; S.push([0, 1, 2, 3, 4].map(q => q ? cr(g(i - 1)[q] || 0, g(i)[q] || 0, g(i + 1)[q] || 0, g(i + 2)[q] || 0, t) : g(i)[0] + (g(i + 1)[0] - g(i)[0]) * t)); }
  S.push([...sec[sec.length - 1], 0]);
  const p = [], ix = [], sg = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  for (const [z, w, a, b, xo] of S) for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2, x = Math.max(.001, w) * sg(Math.cos(t)) + (xo || 0), y = (a + b) / 2 + Math.max(.001, (b - a) / 2) * sg(Math.sin(t)); axis === 'z' ? p.push(x, y, z) : p.push(x, z, y); }
  const L = S.length; for (let i = 0; i < L - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; ix.push(a, b, c, b, d, c); }
  const cap = (i, f) => { const c = p.length / 3, s = S[i], y = (s[2] + s[3]) / 2; axis === 'z' ? p.push(s[4] || 0, y, s[0]) : p.push(s[4] || 0, s[0], y); for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; f ? ix.push(c, b, a) : ix.push(c, a, b); } };
  cap(0, true); cap(L - 1, false);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (axis === 'y') for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } G.setIndex(ix); G.computeVertexNormals(); return G;
}
const sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), cap = (r, l, a = 6, b = 14) => new THREE.CapsuleGeometry(r, l, a, b), cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
const cylX = (r, w, s = 24) => new THREE.CylinderGeometry(r, r, w, s).rotateZ(Math.PI / 2);

// soft toon-ish rim so characters pop off the street
export const rimMat = (o = {}, rim = .5) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, ...o });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rm = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.); outgoingLight += diffuseColor.rgb * rm * ${rim.toFixed(2)} + vec3(.10,.12,.14) * rm * ${rim.toFixed(2)};\n#include <opaque_fragment>`); };
  return m;
};
export const M = {};
export function initMats() {
  M.char = rimMat(); M.shiny = rimMat({ roughness: .18 }, .2); M.gold = new THREE.MeshStandardMaterial({ color: '#ffc93d', metalness: .9, roughness: .22 });
  M.trim = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .15 }); M.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); M.paint = {};
}
const paint = c => M.paint[c] || (M.paint[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, metalness: .12, clearcoat: 1, clearcoatRoughness: .08 }));
const mesh = (g, m) => { const q = new THREE.Mesh(g instanceof Geo ? g.build() : g, m); q.castShadow = true; q.receiveShadow = true; return q; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

/* =============== vehicles =============== */
export const CARS = {
  compact: { n: 'Pipsqueak', L: 3.7, W: 1.72, top: 27, acc: 13, grip: 9, wr: .33, r: 1, b: [[-1.85, .6, .42, .72], [-1.76, .8, .3, .98], [-.9, .86, .26, 1.02], [.4, .86, .26, 1], [1.2, .84, .27, .93], [1.72, .74, .32, .8], [1.85, .56, .42, .66]], c: [[-1.72, .5, .86, .95], [-1.35, .68, .88, 1.52], [-.4, .7, .9, 1.62], [.45, .67, .9, 1.53], [1.1, .56, .86, .95]], rf: [-1.3, .35, 1.6], cols: ['#ff5b4a', '#36b6a8', '#ffd04a', '#7fb8ff', '#f7f3ea', '#ff8fb4'] },
  sedan: { n: 'Beigemobile', L: 4.5, W: 1.86, top: 30, acc: 13, grip: 8.5, wr: .35, r: 1.05, b: [[-2.25, .66, .42, .74], [-2.15, .88, .31, .95], [-1.3, .93, .26, 1.0], [.3, .93, .26, .98], [1.4, .91, .27, .92], [2.1, .8, .32, .8], [2.25, .6, .42, .66]], c: [[-1.75, .56, .88, .95], [-1.05, .73, .9, 1.42], [-.2, .75, .9, 1.52], [.4, .72, .9, 1.44], [1.25, .62, .87, .93]], rf: [-1, .3, 1.5], cols: ['#3f6fb5', '#c9ced2', '#7a2f3c', '#2f5d50', '#f1ece0', '#32383e', '#d98a3d'] },
  taxi: { n: 'Taxi', of: 'sedan', top: 33, acc: 15, cols: ['#ffc21f'], taxi: 1 },
  sport: { n: 'Zoomerang', L: 4.3, W: 1.94, top: 46, acc: 24, grip: 9.5, wr: .37, r: 1.05, b: [[-2.15, .7, .45, .8], [-2.08, .94, .32, .98], [-1.2, .98, .22, 1.02], [0, .95, .2, .84], [1.1, .96, .2, .78], [1.95, .84, .24, .62], [2.15, .6, .3, .48]], c: [[-1.7, .5, .84, .92], [-.95, .68, .84, 1.2], [-.3, .7, .8, 1.26], [.2, .66, .78, 1.15], [1.05, .54, .74, .78]], rf: [-.85, .1, 1.245], cols: ['#ff3d2e', '#1fb7ff', '#a4e22b', '#ff7a1a', '#8a4bff'], wing: 1 },
  pickup: { n: 'Hauler', L: 5.1, W: 2, top: 30, acc: 15, grip: 7.5, wr: .43, r: 1.15, b: [[-2.55, .84, .5, 1.05], [-2.48, .95, .42, 1.18], [-1, .98, .38, 1.2], [.6, .98, .38, 1.18], [1.7, .96, .38, 1.14], [2.4, .88, .42, 1.02], [2.55, .7, .5, .88]], c: [[-.75, .74, 1.1, 1.2], [-.55, .8, 1.1, 1.78], [.2, .8, 1.1, 1.86], [.75, .77, 1.1, 1.76], [1.35, .66, 1.08, 1.14]], rf: [-.5, .65, 1.835], cols: ['#d9502e', '#2f6f9f', '#f2efe6', '#5b7f3f'], bed: 1 },
  van: { n: 'Critter Control', L: 4.9, W: 2, top: 32, acc: 17, grip: 8, wr: .38, r: 1.15, b: [[-2.45, .9, .4, 1.9], [-2.38, .96, .3, 2.1], [-1, .98, .27, 2.16], [.5, .98, .27, 2.14], [1.15, .96, .27, 1.86], [1.75, .94, .28, 1.2], [2.3, .84, .32, .98], [2.45, .66, .42, .84]], box: 1, cols: ['#f4f1ea'], cc: 1 },
  icecream: { n: 'Ice Cream Truck', L: 5.2, W: 2.1, top: 29, acc: 14, grip: 7.5, wr: .4, r: 1.2, b: [[-2.6, .94, .42, 2.3], [-2.52, 1.0, .32, 2.5], [-1, 1.03, .28, 2.56], [.8, 1.03, .28, 2.54], [1.4, 1.0, .28, 2.2], [1.95, .97, .28, 1.3], [2.45, .88, .33, 1.05], [2.6, .7, .42, .9]], box: 1, cols: ['#fff3e2'], ice: 1 },
  bus: { n: 'City Bus', L: 9.4, W: 2.5, top: 24, acc: 9, grip: 7, wr: .48, r: 1.45, b: [[-4.7, 1.1, .5, 2.7], [-4.6, 1.22, .36, 2.95], [-2, 1.25, .32, 3], [2, 1.25, .32, 3], [4.45, 1.22, .34, 2.95], [4.7, 1.08, .5, 2.6]], box: 1, cols: ['#2f8fd0', '#e8593f'], bus: 1 }
};
Object.assign(CARS.taxi, { ...CARS.sedan, ...CARS.taxi });
const wheelGeo = {};
function wheel(r, w) {
  const k = r + '_' + w; if (wheelGeo[k]) return wheelGeo[k];
  const g = new Geo(), t = new THREE.TorusGeometry(r - .1, .115, 10, 26).rotateY(Math.PI / 2); g.add(t, -w * .22, 0, 0, '#23262a').add(t, w * .22, 0, 0, '#23262a').add(cylX(r - .02, w * .5), 0, 0, 0, '#23262a').add(cylX(r * .62, w + .02), 0, 0, 0, '#8d969c');
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) g.add(new THREE.BoxGeometry(.05, r * .56, r * .2), s * (w / 2 + .015), Math.sin(i * 1.2566) * r * .3, Math.cos(i * 1.2566) * r * .3, '#e9eef1', 1, 1, 1, 0, -i * 1.2566 + Math.PI / 2); g.add(cylX(r * .16, .06, 12), s * (w / 2 + .03), 0, 0, '#e9eef1'); g.add(cylX(r * .56, .02, 24), s * (w / 2 + .002), 0, 0, '#3a4147'); }
  return wheelGeo[k] = g.build();
}
const bodyCache = {};
function carGeo(type) {
  if (bodyCache[type]) return bodyCache[type];
  const S = CARS[type], { L, W, wr, b } = S, P = new Geo(), T = new Geo(), E = new Geo(), wz = L * .31, tw = .24, hw = W / 2;
  P.add(loft(b, { n: S.box ? 7 : 5, seg: 40, sub: 5 }));
  const surf = z => { for (let i = 0; i < b.length - 1; i++) if (z >= b[i][0] && z <= b[i + 1][0]) { const t = (z - b[i][0]) / (b[i + 1][0] - b[i][0]); return b[i].map((v, q) => v + (b[i + 1][q] - v) * t); } return b[0]; };
  if (S.c) {
    T.add(loft(S.c, { n: 4.5, seg: 32, sub: 5 }), 0, 0, 0, '#14202a'); const [z0, z1, y] = S.rf, w = S.c[2][1] - .06;
    P.add(loft([[z0 - .06, w * .8, y - .06, y - .02], [z0 + .06, w * .97, y - .07, y + .03], [(z0 + z1) / 2, w, y - .05, y + .05], [z1, w * .95, y - .08, y + .02], [z1 + .12, w * .8, y - .1, y - .05]], { n: 5, seg: 28 }));
    const pil = (za, ya, zb, yb, x0, x1) => { for (const s of [-1, 1]) { const dy = yb - ya, dz = zb - za, l = Math.hypot(dy, dz); P.add(new THREE.BoxGeometry(.07, l, .09), s * (x0 + x1) / 2, (ya + yb) / 2, (za + zb) / 2, '#fff', 1, 1, 1, 0, Math.atan2(dz, dy), s * Math.atan2(x0 - x1, l)); } };
    const c = S.c; pil(c[4][0] - .12, c[4][3] - .02, z1 + .06, y - .04, c[4][1] - .02, w - .03); pil(c[0][0] + .12, c[0][3], z0, y - .04, c[0][1] + .08, w - .03); pil((z0 + z1) / 2 - .05, .95, (z0 + z1) / 2 - .05, y - .02, w + .055, w - .01);
  } else {
    // boxy: windscreen + side windows
    const H = b[2][3], fz = type === 'bus' ? L / 2 - .05 : type === 'icecream' ? 1.62 : 1.42;
    if (type === 'bus') { T.add(new THREE.BoxGeometry(2.1, 1.25, .1), 0, 1.98, L / 2 - .02, '#14202a'); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) T.add(new THREE.BoxGeometry(.06, .95, 1.2), s * (hw - .005), 2.05, -3.7 + i * 1.38, '#14202a'); T.box(0, .95, 0, W + .02, .16, L - .6, '#fff3d6'); E.box(0, 2.66, L / 2 - .04, 1.5, .24, .1, '#ffb648'); }
    else { const ty = H - .32, by = type === 'icecream' ? 1.42 : 1.3, ang = type === 'icecream' ? .47 : .72, l = type === 'icecream' ? 1.02 : .92; T.add(new THREE.BoxGeometry(W * .84, l, .06), 0, (ty + by) / 2 + .02, fz + .03, '#14202a', 1, 1, 1, 0, -ang); for (const s of [-1, 1]) { T.add(new THREE.BoxGeometry(.05, .62, .85), s * (hw - .035), 1.6, .72, '#14202a'); if (S.cc) { T.box(s * (hw - .02), .78, -.3, .05, .22, 4, '#ff7a3d'); T.add(cylX(.42, .05, 28), s * (hw - .012), 1.5, -1.1, '#ff7a3d'); T.add(cylX(.33, .06, 28), s * (hw - .008), 1.5, -1.1, '#f4f1ea'); T.add(sph(.2), s * (hw), 1.48, -1.1, '#6d9a45', .12, .7, 1); T.add(new THREE.BoxGeometry(.07, .74, .08), s * (hw - .004), 1.5, -1.1, '#ff7a3d', 1, 1, 1, 0, .8); } } }
  }
  for (const s of [-1, 1]) {
    for (const z of [-wz, wz]) T.add(cylX(wr + .09, .12, 26), s * (hw - .055), wr + .02, z, '#101316');
    const lw = surf(L / 2 - .12), hy = type === 'bus' ? .8 : (lw[2] + lw[3]) / 2 + .09; T.add(loft([[-.12, .17, -.09, .09], [0, .19, -.1, .1], [.06, .15, -.07, .07]], { n: 3.5, seg: 14 }), s * (lw[1] - .2), hy, L / 2 - .1, '#d9e6ea'); E.add(sph(.105, 12, 8), s * (lw[1] - .2), hy, L / 2 - .07, '#fffbe6', 1.2, .8, .7);
    const rw = surf(-L / 2 + .1); E.add(new THREE.BoxGeometry(.3, .13, .1), s * (rw[1] - .2), type === 'bus' ? .9 : (rw[2] + rw[3]) / 2 + (S.box ? -.25 : .12), -L / 2 + .02, '#ff3b30');
    if (type !== 'bus') { const mz = S.c ? S.c[4][0] - .25 : .95, my = S.c ? S.c[4][3] + .12 : 1.42; P.add(sph(.11, 12, 8), s * (hw + .06), my, mz, '#fff', 1, .8, .7); }
    if (S.c) { const dz = (S.rf[0] + S.rf[1]) / 2 - .05; for (const z of [dz, S.c[4][0] - .15, S.c[0][0] + .45]) if (Math.abs(z) < L * .4) T.add(new THREE.BoxGeometry(.012, .5, .018), s * (surf(z)[1] + .001), .66, z, '#0d1114'); T.add(new THREE.BoxGeometry(.03, .035, .16), s * (surf(dz)[1] + .012), .82, dz - .2, '#dfe6ea'); T.box(s * (hw - .03), .2, 0, .05, .1, L * .4, '#1a1d20'); }
  }
  const f = surf(L / 2 - .1); T.add(loft([[-.1, f[1] * .62, -.09, .09], [.04, f[1] * .6, -.08, .08]], { n: 5, seg: 20, sub: 2 }), 0, (f[2] + f[3]) / 2 - (type === 'bus' ? .5 : .06), L / 2 + .02, '#1a1f24'); T.add(new THREE.BoxGeometry(.46, .13, .03), 0, type === 'bus' ? .62 : .5, -L / 2 - .02, '#ffe9a8');
  if (S.taxi) { E.box(0, 1.56, -.3, .62, .2, .26, '#fff1b8'); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) T.add(new THREE.BoxGeometry(.01, .07, .1), s * (surf(-1.1 + i * .17)[1] + .004), .74 + (i % 2) * .07, -1.1 + i * .17, '#15181b'); }
  if (S.wing) { P.add(new THREE.BoxGeometry(1.7, .05, .32), 0, 1.2, -1.95); for (const s of [-.6, .6]) T.box(s, .95, -1.95, .06, .26, .2, '#15181b'); T.box(0, .18, 2.02, 1.5, .05, .3, '#15181b'); for (const s of [-.22, .22]) T.add(loft([[-2.1, .12, .985, 1.0], [-1.7, .12, 1.0, 1.035], [-1.1, .12, 1.0, 1.03]], { n: 6, seg: 8 }), s, 0, 0, '#fff'); for (const s of [-.35, .35]) T.add(new THREE.CylinderGeometry(.07, .07, .2, 12).rotateX(Math.PI / 2), s, .4, -2.15, '#c9d1d6'); }
  if (S.bed) { T.box(0, 1.02, -1.65, 1.66, .2, 1.6, '#23282c'); for (const s of [-1, 1]) P.box(s * .9, 1.15, -1.65, .1, .1, 1.7, '#fff'); T.box(0, .5, 2.52, 1.7, .2, .16, '#c9d1d6'); T.box(0, .5, -2.52, 1.7, .18, .16, '#c9d1d6'); }
  if (S.ice) { T.box(0, .62, -L / 2 - .01, 1.5, .28, .05, '#ff8fb4'); for (const s of [-1, 1]) { T.box(s * .38, 1.5, -L / 2 - .01, .5, .5, .05, '#14202a'); T.box(s * .06, .95, -L / 2 - .02, .03, 1.35, .03, '#c9b9a6'); } for (const s of [-1, 1]) { T.box(s * (hw - .02), .7, -.7, .06, .3, 3.5, '#ff8fb4'); T.box(s * (hw - .015), .55, -.7, .05, .1, 3.5, '#5fc4dc'); } T.box(hw - .02, 1.35, -.9, .08, .8, 1.7, '#14202a'); for (let i = 0; i < 6; i++) T.add(new THREE.BoxGeometry(.6, .05, .32), hw + .24, 2.2, -1.7 + i * .32, i % 2 ? '#fff' : '#ff8fb4', 1, 1, 1, 0, 0, -.35); T.add(cone(.3, .8, 14), 0, 2.98, -.4, '#e0a35a', 1, 1, 1, 0, Math.PI); T.add(sph(.4), 0, 3.5, -.4, '#ff8fb4'); T.add(sph(.32), 0, 3.95, -.4, '#fff6e2'); T.add(sph(.1), 0, 4.3, -.4, '#e8384f'); }
  if (S.cc) { T.box(0, 2.14, .2, 1.3, .1, .4, '#22282d'); }
  return bodyCache[type] = [P.build(), T.build(), E.build()];
}
export function makeCar(type, col) {
  const S = CARS[type], g = new THREE.Group(), body = grp(g), [p, t, e] = carGeo(type); col ||= S.cols[Math.floor(Math.random() * S.cols.length)];
  const pm = mesh(p, paint(col)); body.add(pm, mesh(t, M.trim)); const em = new THREE.Mesh(e, M.glow); body.add(em);
  const wz = S.L * .31, wh = []; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const h = grp(g, x * (S.W / 2 - .1), S.wr, z * wz), w = mesh(wheel(S.wr, .25), M.trim); h.add(w); wh.push([h, w]); }
  if (S.cc) { const s = [new THREE.Mesh(new THREE.BoxGeometry(.5, .16, .3), new THREE.MeshBasicMaterial({ color: '#ff8a1f' })), new THREE.Mesh(new THREE.BoxGeometry(.5, .16, .3), new THREE.MeshBasicMaterial({ color: '#fff' }))]; s[0].position.set(-.33, 2.32, .2); s[1].position.set(.33, 2.32, .2); body.add(...s); g.userData.siren = s; }
  g.userData.body = body; g.userData.wheels = wh; g.userData.setPaint = c => { pm.material = paint(c); }; return g;
}

/* =============== Slappy =============== */
const SK = '#6fae3c', SK2 = '#4e8a30', BELLY = '#e6e79a';
export const FITS = {
  hoodie: { n: 'Just a hoodie', cost: 0, blend: .12, d: 'Fools nobody. Comfy though.', top: '#ff6b4a', arm: '#ff6b4a', leg: '#2e4468', shoe: '#ffffff', hood: 1 },
  trench: { n: 'Trench coat', cost: 60, blend: .62, d: 'Two kids on shoulders energy.', top: '#c9a36b', arm: '#c9a36b', leg: '#4a3b34', shoe: '#5a3a28', coat: '#bd9458', hat: 'fedora' },
  worker: { n: 'Construction crew', cost: 120, blend: .7, d: 'Nobody questions a hard hat.', top: '#ffb020', arm: '#3f6fb5', leg: '#3a4a63', shoe: '#b57a3c', vest: 1, hat: 'hard' },
  suit: { n: 'Business gator', cost: 220, blend: .8, d: 'Synergy. Quarterly. Teeth.', top: '#26334d', arm: '#26334d', leg: '#26334d', shoe: '#1b1b1f', tie: '#e8384f', case: 1 },
  chef: { n: 'Noodle chef', cost: 160, blend: .74, d: 'Smells right, looks almost right.', top: '#fdfbf5', arm: '#fdfbf5', leg: '#333a44', shoe: '#22262b', hat: 'chef', apron: 1 },
  tourist: { n: 'Lost tourist', cost: 90, blend: .66, d: 'Which way to the big statue?', top: '#1fa7a0', arm: '#1fa7a0', leg: '#d9c295', shoe: '#ffffff', hat: 'bucket', flowers: 1 },
  hero: { n: 'Captain Slap', cost: 400, blend: .3, d: 'Terrible disguise. Runs way faster.', top: '#7b3fe4', arm: '#7b3fe4', leg: '#7b3fe4', shoe: '#ffd23f', cape: '#ffd23f', fast: 1.25 }
};
export function makeGator() {
  const root = new THREE.Group(), body = grp(root), hips = grp(body, 0, .82, 0), torso = grp(hips, 0, .05, 0), R = { root, body, hips, torso, fit: null }, add = (p, g, m = M.char) => { const q = mesh(g, m); p.add(q); return q; };
  // head
  const neck = grp(torso, 0, .72, .0), head = grp(neck, 0, .12, .02); R.head = head; R.neck = neck;
  add(neck, new Geo().add(cap(.17, .2), 0, .02, 0, SK));
  const h = new Geo();
  h.add(loft([[-.33, .04, .08, .16], [-.3, .2, -.03, .27], [-.14, .3, -.07, .33], [.04, .31, -.07, .29], [.2, .26, -.04, .2], [.38, .225, -.02, .15], [.58, .235, -.02, .15], [.72, .225, -.02, .16], [.8, .15, .0, .13], [.83, .03, .04, .09]], { n: 2.5, seg: 32, sub: 6 }), 0, 0, 0, SK);
  for (const s of [-1, 1]) { h.add(sph(.062, 14, 10), s * .095, .15, .71, SK, 1, .62, 1); h.add(sph(.022, 8, 6), s * .1, .183, .745, '#2c4a1c', 1.2, .6, 1); h.add(sph(.155), s * .16, .3, -.09, SK); h.add(sph(.1, 14, 10), s * .245, .03, .05, '#83c24a', .6, .8, 1); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) h.add(cone(.045, .1, 6), s * .07, .33 - i * .045, -.2 - i * .035, SK2, 1, 1, 1, 0, -.5);
  for (let i = 0; i < 5; i++) h.add(sph(.02, 6, 5), (i % 2 ? 1 : -1) * (.05 + i * .017), .15, .36 + i * .055, SK2, 1, .4, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = .3 + i * .08, w = [.225, .21, .212, .215, .218, .2][i], b = i % 3 === 1; h.add(cone(b ? .026 : .019, b ? .085 : .055, 8), s * w * .97, b ? -.012 : .0, z, '#fffdf2', 1, 1, 1, 0, Math.PI); }
  add(head, h);
  const jaw = grp(head, 0, -.03, -.1); R.jaw = jaw;
  const j = new Geo().add(loft([[-.1, .1, -.11, .0], [0, .25, -.14, .0], [.2, .24, -.12, .0], [.45, .2, -.09, .0], [.68, .205, -.085, .0], [.82, .16, -.07, .0], [.88, .03, -.045, -.01]], { n: 2.6, seg: 28, sub: 5 }), 0, 0, 0, BELLY).add(loft([[.12, .16, .0, .025], [.5, .13, .0, .03], [.72, .1, .0, .025]], { n: 2.4 }), 0, -.008, 0, '#e8717f');
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) j.add(cone(.017, .045, 7), s * [.2, .185, .185, .165][i], .012, .42 + i * .11, '#fffdf2'); add(jaw, j);
  // eyes
  R.lids = []; R.pup = [];
  for (const s of [-1, 1]) {
    const e = grp(head, s * .15, .365, .05); add(e, new Geo().add(sph(.15, 26, 18), 0, 0, 0, '#fffef8'), M.shiny);
    const p = grp(e); p.rotation.y = -s * .1; p.add(mesh(new Geo().add(sph(.095, 20, 14), 0, 0, .066, '#f2a51d', 1, 1, .92).add(sph(.056, 16, 12), 0, 0, .106, '#16130f', .8, 1.1, .92).add(sph(.021, 8, 6), .026, .036, .15, '#fff'), M.shiny)); R.pup.push(p);
    const l = grp(e); add(l, new Geo().add(new THREE.SphereGeometry(.163, 24, 12, 0, 6.2832, 0, Math.PI / 2), 0, 0, 0, SK).add(new THREE.TorusGeometry(.155, .017, 6, 26), 0, 0, 0, SK2, 1, 1, 1, 0, Math.PI / 2)); l.rotation.z = s * .16; R.lids.push(l);
    const lo = grp(e); add(lo, new Geo().add(new THREE.SphereGeometry(.16, 22, 10, 0, 6.2832, Math.PI * .7, Math.PI * .3), 0, 0, 0, SK));
  }
  // arms
  R.arms = [-1, 1].map(s => { const a = grp(torso, s * .285, .54, .0), e = grp(a, 0, -.31, 0), hand = grp(e, 0, -.33, 0); add(hand, new Geo().add(sph(.09), 0, -.03, 0, SK, .85, 1.1, .75).add(cap(.03, .06, 4, 8), -.05, -.12, .015, SK, 1, 1, 1, 0, -.15).add(cap(.03, .07, 4, 8), 0, -.135, .015, SK, 1, 1, 1, 0, -.15).add(cap(.03, .06, 4, 8), .05, -.12, .015, SK, 1, 1, 1, 0, -.15).add(cap(.03, .05, 4, 8), -s * .06, -.05, .06, SK, 1, 1, 1, 0, -.5, s * .4)); return { a, e, hand, s }; });
  R.legs = [-1, 1].map(s => { const a = grp(hips, s * .17, 0, 0), k = grp(a, 0, -.38, 0), f = grp(k, 0, -.34, 0); return { a, k, f, s }; });
  // tail
  R.tail = []; let par = grp(hips, 0, .02, -.2); for (let i = 0; i < 7; i++) { const r = .2 * (1 - i / 8), g = new Geo().add(loft([[.1, r * .8, -r * .8, r * .8], [0, r * 1.05, -r, r], [-.26, r * .9, -r * .85, r * .85], [-.32, r * .5, -r * .5, r * .5]], { seg: 16, sub: 3 }), 0, 0, 0, SK); for (const s of [-1, 1]) g.add(cone(.05 * (1.1 - i / 9), .14 * (1.1 - i / 10), 5), s * r * .35, r * .95, -.12, SK2, 1, 1, 1, 0, -.35); add(par, g); R.tail.push(par); par = grp(par, 0, 0, -.26); }
  const wear = []; R.wear = (id) => {
    if (R.fit === id) return; R.fit = id; const F = FITS[id]; wear.splice(0).forEach(q => { q.parent.remove(q); q.geometry.dispose(); }); const on = (p, g, m) => { const q = add(p, g, m); wear.push(q); return q; };
    const t = new Geo(), dk = new THREE.Color(F.top).multiplyScalar(.72).getStyle();
    t.add(loft([[-.12, .22, -.2, .19], [0, .28, -.24, .23], [.2, .315, -.27, .24], [.42, .3, -.23, .22], [.58, .24, -.18, .18], [.7, .15, -.12, .12]], { axis: 'y', n: 2.5, seg: 30 }), 0, 0, 0, F.top);
    if (F.hood) { t.add(new THREE.TorusGeometry(.2, .085, 12, 24), 0, .69, -.03, dk, 1.05, .95, 1, 0, Math.PI / 2 + .25); t.add(sph(.2), 0, .6, -.24, F.top, 1.1, 1, .7); for (const s of [-1, 1]) t.add(cap(.014, .2, 3, 6), s * .07, .5, .215, '#fff', 1, 1, 1, 0, -.1); t.add(loft([[-.02, .2, 0, .02], [.14, .15, 0, .02]], { axis: 'y', n: 5, sub: 2 }), 0, .04, .245, dk); }
    if (F.coat) { t.add(loft([[-.62, .36, -.34, .3], [-.3, .33, -.3, .28], [0, .3, -.27, .26], [.2, .325, -.28, .26]], { axis: 'y', n: 2.6, seg: 30 }), 0, 0, 0, F.coat); t.add(new THREE.TorusGeometry(.29, .035, 8, 28), 0, .02, .0, '#6b4a2a', 1.03, .9, 1, 0, Math.PI / 2); t.box(0, -.03, .245, .1, .09, .04, '#e3bf5b'); for (const s of [-1, 1]) { t.add(new THREE.BoxGeometry(.13, .2, .05), s * .11, .58, .175, F.coat, 1, 1, 1, 0, -.35, s * .5); for (const y of [.18, .34]) t.add(sph(.022, 8, 6), s * .07, y, .262, '#5a3a22'); } }
    if (F.vest) { for (const s of [-1, 1]) t.add(loft([[-.1, .035, -.255, .245], [.2, .035, -.29, .26], [.42, .035, -.25, .24], [.62, .035, -.18, .19]], { axis: 'y', n: 3, seg: 14 }), s * .15, 0, 0, '#e8f3f0'); t.add(new THREE.TorusGeometry(.3, .03, 6, 28), 0, .13, 0, '#e8f3f0', 1.04, .88, 1.3, 0, Math.PI / 2); }
    if (F.tie) { t.add(loft([[.12, .13, .1, .245], [.4, .1, .1, .232], [.64, .07, .05, .19]], { axis: 'y', n: 3 }), 0, 0, 0, '#fff'); t.add(loft([[.1, .015, .22, .275], [.16, .055, .22, .28], [.5, .03, .2, .255], [.58, .045, .18, .24]], { axis: 'y', n: 3 }), 0, 0, 0, F.tie); }
    if (F.apron) t.add(loft([[-.4, .28, -.05, .29], [0, .29, -.05, .275], [.4, .22, .0, .25], [.5, .19, .0, .235]], { axis: 'y', n: 3 }), 0, 0, .0, '#e8593f');
    if (F.flowers) for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -.05 + (i % 9) * .075, q = .3; t.add(new THREE.CircleGeometry(.045, 5), Math.sin(a) * q * (y > .5 ? .93 : 1.03), y, Math.cos(a) * q * (y > .5 ? .74 : .83), ['#ffd84d', '#ff8fb4', '#fff'][i % 3], 1, 1, 1, a); }
    if (F.cape) { for (let i = 0; i < 6; i++) t.add(new THREE.BoxGeometry(.14 + i * .004, .95, .025), (i - 2.5) * .125, .18, -.32 - Math.abs(i - 2.5) * -.015, F.cape, 1, 1, 1, 0, .16, (i - 2.5) * .06); t.add(sph(.13, 14, 10), 0, .38, .2, '#ffd23f', 1, 1, .4); }
    on(torso, t);
    const lg = new THREE.Color(F.leg).multiplyScalar(.85).getStyle();
    for (const a of R.arms) { on(a.a, new Geo().add(sph(.112), 0, 0, 0, F.arm).add(loft([[-.33, .083, -.083, .083], [-.16, .092, -.092, .092], [0, .108, -.108, .108]], { axis: 'y' }), 0, 0, 0, F.arm)); on(a.e, new Geo().add(sph(.084), 0, 0, 0, F.arm).add(loft([[-.3, .07, -.07, .07], [-.27, .086, -.086, .086], [-.14, .084, -.084, .084], [0, .082, -.082, .082]], { axis: 'y' }), 0, 0, 0, F.arm).add(new THREE.TorusGeometry(.066, .02, 6, 18), 0, -.29, 0, dk, 1, 1, 1.4, 0, Math.PI / 2)); }
    if (F.case) on(R.arms[1].hand, new Geo().add(loft([[-.24, .05, -.17, .17], [-.2, .07, -.19, .19], [.2, .07, -.19, .19], [.24, .05, -.17, .17]], { n: 6 }), 0, -.36, 0, '#7a4a2c').add(new THREE.TorusGeometry(.06, .015, 6, 14, Math.PI), 0, -.18, 0, '#caa14a', 1, 1, 1, Math.PI / 2));
    for (const l of R.legs) {
      on(l.a, new Geo().add(sph(.15), 0, 0, 0, F.leg).add(loft([[-.4, .115, -.115, .115], [-.2, .135, -.135, .135], [0, .15, -.15, .15]], { axis: 'y' }), 0, 0, 0, F.leg)); on(l.k, new Geo().add(sph(.115), 0, 0, 0, F.leg).add(loft([[-.3, .115, -.115, .12], [-.27, .13, -.13, .135], [-.1, .118, -.118, .118], [0, .112, -.112, .112]], { axis: 'y' }), 0, 0, 0, F.leg).add(new THREE.TorusGeometry(.115, .022, 6, 18), 0, -.28, 0, lg, 1, 1, 1, 0, Math.PI / 2));
      const s = new Geo(); s.add(loft([[-.18, .06, -.09, .04], [-.14, .11, -.1, .09], [0, .12, -.1, .1], [.14, .135, -.1, .03], [.28, .13, -.1, 0], [.35, .05, -.09, -.04]], { n: 3, seg: 22 }), 0, .03, 0, F.shoe); s.add(loft([[-.2, .06, -.13, -.07], [-.15, .125, -.13, -.06], [.12, .145, -.13, -.06], [.3, .14, -.13, -.055], [.38, .06, -.12, -.06]], { n: 4, seg: 22 }), 0, .03, 0, F.shoe === '#ffffff' ? '#ff6b4a' : '#f4efe4'); for (let i = 0; i < 3; i++) s.add(cap(.012, .1, 3, 6), 0, .11 - i * .03, .07 + i * .055, '#fff', 1, 1, 1, 0, 0, Math.PI / 2); on(l.f, s);
    }
    const H = new Geo(); // hats
    if (F.hat === 'fedora') H.add(new THREE.CylinderGeometry(.46, .44, .035, 32), 0, .5, -.14, '#8a6a44', 1, 1, .92).add(loft([[.5, .27, -.25, .25], [.62, .26, -.24, .24], [.78, .22, -.21, .2], [.82, .1, -.14, .12]], { axis: 'y', n: 2.4 }), 0, 0, -.14, '#8a6a44').add(new THREE.CylinderGeometry(.268, .275, .07, 28), 0, .55, -.14, '#3a2a20', 1, 1, .95);
    if (F.hat === 'hard') H.add(new THREE.SphereGeometry(.31, 24, 12, 0, 6.2832, 0, Math.PI / 2), 0, .47, -.14, '#ffd21f', 1, .95, 1.05).add(new THREE.CylinderGeometry(.37, .37, .03, 28), 0, .48, -.1, '#ffd21f', 1, 1, 1.05).add(cap(.03, .4, 4, 8), 0, .75, -.14, '#ffe25a', 1.4, 1, 1, 0, Math.PI / 2);
    if (F.hat === 'chef') { H.add(new THREE.CylinderGeometry(.22, .21, .24, 24), 0, .58, -.14, '#fff'); for (let i = 0; i < 7; i++) H.add(sph(.15, 14, 10), Math.cos(i * .9) * .15, .8, -.14 + Math.sin(i * .9) * .15, '#fffdf8'); H.add(sph(.17, 14, 10), 0, .87, -.14, '#fffdf8'); }
    if (F.hat === 'bucket') H.add(loft([[.46, .4, -.38, .38], [.53, .27, -.26, .26], [.72, .23, -.22, .22], [.75, .15, -.15, .15]], { axis: 'y', n: 2.2 }), 0, 0, -.14, '#f7f0dc').add(new THREE.CylinderGeometry(.262, .272, .05, 26), 0, .57, -.14, '#ff6b4a');
    if (F.cape) for (const s of [-1, 1]) H.add(new THREE.TorusGeometry(.165, .035, 8, 24), s * .165, .4, .09, '#ffd23f');
    if (H.p.length) on(head, H);
    if (F.flowers) on(torso, new Geo().add(new THREE.BoxGeometry(.2, .13, .1), 0, .2, .32, '#2a2f36').add(new THREE.CylinderGeometry(.05, .05, .09, 16).rotateX(Math.PI / 2), 0, .2, .4, '#59646c').add(new THREE.TorusGeometry(.24, .012, 5, 20), 0, .44, .1, '#2a2f36', 1, 1.15, 1, 0, -.35));
  };
  R.wear('hoodie'); return R;
}
// procedural animation. s: {v speed 0..1.., run, sneak, air, swim, whip, drive, t phase, talk}
export function animGator(R, s, dt) {
  const { hips, torso, head, arms, legs, tail, body } = R, k = 1 - Math.exp(-14 * dt), L = (o, p, v) => { o[p] += (v - o[p]) * k; }; const t = s.t, S = Math.sin, C = Math.cos, mv = Math.min(1, s.v / 2.5);
  R.bt = (R.bt || 0) + dt; const id = S(R.bt * 2.2); let q = { hy: .82, bx: 0, tx: .03, hx: -.02, ty: 0 };
  if (s.drive) { legs.forEach(l => { L(l.a.rotation, 'x', -1.45); L(l.k.rotation, 'x', 1.25); L(l.f.rotation, 'x', 0); }); arms.forEach(a => { L(a.a.rotation, 'x', -1.15); L(a.a.rotation, 'z', a.s * -.05); L(a.e.rotation, 'x', -.35); }); q.hy = .55; }
  else if (s.swim) { q.bx = 1.35; q.hx = -1.1; q.hy = .5; legs.forEach(l => { L(l.a.rotation, 'x', .1 + S(t * 1.2 + (l.s > 0 ? 3.1 : 0)) * .4); L(l.k.rotation, 'x', .4); }); arms.forEach(a => { L(a.a.rotation, 'x', .3 + S(t * 1.2) * .5); L(a.a.rotation, 'z', a.s * .5); L(a.e.rotation, 'x', -.3); }); }
  else if (s.air) { legs.forEach(l => { L(l.a.rotation, 'x', l.s > 0 ? -1 : .35); L(l.k.rotation, 'x', l.s > 0 ? 1.3 : .7); }); arms.forEach(a => { L(a.a.rotation, 'x', s.glide ? -2.9 : -1.1); L(a.a.rotation, 'z', a.s * (s.glide ? .1 : 1.2)); L(a.e.rotation, 'x', -.4); }); q.tx = .1; }
  else if (s.run) { // all fours gallop: extremely not suspicious
    q.bx = 1.12; q.hx = -.95; q.hy = .62 + Math.abs(S(t)) * .13; legs.forEach(l => { const p = t + (l.s > 0 ? .5 : 0); L(l.a.rotation, 'x', -.95 + S(p) * .95); L(l.k.rotation, 'x', .85 + C(p) * .6); L(l.f.rotation, 'x', .2); }); arms.forEach(a => { const p = t + 2.2 + (a.s > 0 ? .5 : 0); L(a.a.rotation, 'x', -1.35 + S(p) * .95); L(a.a.rotation, 'z', a.s * .1); L(a.e.rotation, 'x', -.45 - C(p) * .4); }); body.rotation.z = S(t) * .05;
  } else if (s.sneak) { q.hy = .7 + S(t * 2) * .03 * mv; q.tx = .42; q.hx = -.38; legs.forEach(l => { const p = t + (l.s > 0 ? Math.PI : 0); L(l.a.rotation, 'x', -.55 + S(p) * .65 * mv); L(l.k.rotation, 'x', .85 + Math.max(0, C(p)) * .9 * mv); L(l.f.rotation, 'x', -.15); }); arms.forEach(a => { const p = t + (a.s > 0 ? 0 : Math.PI); L(a.a.rotation, 'x', -1.1 + S(p) * .3 * mv); L(a.a.rotation, 'z', a.s * .18); L(a.e.rotation, 'x', -1.3); }); q.ty = S(t) * .12 * mv; }
  else { q.hy = .82 + Math.abs(S(t)) * .055 * mv - .02 * mv; legs.forEach(l => { const p = t + (l.s > 0 ? Math.PI : 0); L(l.a.rotation, 'x', S(p) * -.62 * mv); L(l.k.rotation, 'x', (.15 + Math.max(0, C(p)) * .95) * mv); L(l.f.rotation, 'x', S(p) * .2 * mv); }); arms.forEach(a => { const p = t + (a.s > 0 ? Math.PI : 0), idl = 1 - mv; L(a.a.rotation, 'x', S(p) * .62 * mv + idl * (s.carry ? -1.2 : .05 + id * .03)); L(a.a.rotation, 'z', a.s * (.24 + .02 * id)); L(a.e.rotation, 'x', -.38 * mv - .42); }); q.ty = S(t) * .13 * mv; q.tx = .03 + mv * .06 + id * .012; body.rotation.z = S(t) * .035 * mv; }
  if (!s.run && (s.air || s.swim || s.sneak)) body.rotation.z *= .9;
  L(hips.position, 'y', q.hy); L(hips.rotation, 'x', q.bx); L(torso.rotation, 'x', q.tx); L(torso.rotation, 'y', q.ty); L(head.rotation, 'x', q.hx + id * .02); L(head.rotation, 'y', -q.ty + (s.look || 0)); hips.position.z = -q.bx * .32;
  if (s.whip > 0) { const w = 1 - s.whip; body.rotation.y = -w * Math.PI * 2; arms.forEach(a => { a.a.rotation.z = a.s * 1.5; }); } else body.rotation.y = 0;
  const tb = s.run ? -.75 : s.swim ? -.9 : s.drive ? .5 : s.sneak ? .1 : -.05; tail.forEach((b, i) => { const p = R.bt * (s.run || s.swim ? 9 : 2.2) + (s.run ? 0 : t) - i * .55; b.rotation.y = S(p) * (s.run ? .16 : s.swim ? .3 : .1 + .04 * mv) + (s.whip > 0 ? -.28 : 0); b.rotation.x += ((i === 0 ? tb - .25 : i < 3 ? -.13 : .16) - b.rotation.x) * k; });
  // face
  R.bl = (R.bl ?? 2) - dt; if (R.bl < -.13) R.bl = 1.5 + Math.random() * 3.5; const cl = R.bl < 0 ? 1.7 : s.sneak ? .5 : s.scared ? -.5 : .12; R.lids.forEach(l => { l.rotation.x += (cl - l.rotation.x) * Math.min(1, dt * 28); });
  const jo = s.talk ? Math.abs(S(R.bt * 13)) * .35 : s.whip > 0 || s.scared ? .5 : s.run ? .28 + S(t) * .08 : s.air ? .3 : .035; L(R.jaw.rotation, 'x', jo); const lx = S(R.bt * .7) > .75 ? .3 : S(R.bt * .53) < -.8 ? -.3 : 0; R.pup.forEach(p => { p.rotation.y += ((s.sneak ? S(R.bt * 2.6) * .5 : lx) - p.rotation.y) * Math.min(1, dt * 10); });
}

/* =============== people (instanced) =============== */
const SKIN = ['#f3c7a2', '#d99f73', '#a86c48', '#7a4a30', '#f7d6ba', '#c08457'], HAIR = ['#2a1d18', '#5a3823', '#c98a3a', '#1c1c22', '#8c3b26', '#e3c078', '#7d5bb0', '#3aa7a0'], SHIRT = ['#ff6f61', '#2ba7a0', '#ffd04a', '#5b7fd1', '#f7f3ea', '#8a5bd6', '#33404f', '#ff9f5a', '#7fbf5a', '#e887b0'], PANT = ['#2e4468', '#3a3f47', '#7a6148', '#d9c8a6', '#4c6a8a', '#5a2f45'];
const PK = a => a[Math.floor(Math.random() * a.length)];
export class Crowd {
  constructor(scene, max = 90) {
    this.max = max; this.list = []; const rig = this.rig = new THREE.Group(), n = {}; this.n = n;
    n.hips = grp(rig, 0, .88, 0); n.torso = grp(n.hips); n.head = grp(n.torso, 0, .66, 0); n.la = grp(n.hips, .1, 0, 0); n.lk = grp(n.la, 0, -.42, 0); n.ra = grp(n.hips, -.1, 0, 0); n.rk = grp(n.ra, 0, -.42, 0); n.lu = grp(n.torso, .218, .49, 0); n.le = grp(n.lu, 0, -.29, 0); n.ru = grp(n.torso, -.218, .49, 0); n.re = grp(n.ru, 0, -.29, 0);
    const W = '#fff', V = g => { const a = new Geo(); g(a); return a.build(); };
    const G = {
      torso: V(a => a.add(loft([[-.1, .155, -.12, .12], [.05, .165, -.125, .125], [.3, .2, -.135, .135], [.45, .218, -.125, .12], [.54, .17, -.1, .1], [.6, .075, -.065, .065]], { axis: 'y', n: 2.7, seg: 18, sub: 3 }), 0, 0, 0, W)),
      pelvis: V(a => a.add(loft([[-.12, .15, -.12, .12], [0, .175, -.135, .13], [.08, .165, -.128, .128]], { axis: 'y', n: 2.7, seg: 16, sub: 3 }), 0, 0, 0, W)),
      head: V(a => a.add(cap(.055, .08), 0, -.05, 0, W).add(loft([[-.02, .06, -.06, .1], [.03, .12, -.11, .15], [.13, .165, -.16, .165], [.25, .17, -.17, .155], [.34, .13, -.14, .11], [.39, .04, -.05, .03]], { axis: 'y', n: 2.3, seg: 20, sub: 4 }), 0, 0, 0, W).add(sph(.032, 10, 8), 0, .135, .175, '#ffd9cc', .9, .9, 1.1).add(sph(.035, 8, 6), .17, .15, 0, W, .6, 1, .8).add(sph(.035, 8, 6), -.17, .15, 0, W, .6, 1, .8)),
      face: V(a => { for (const s of [-1, 1]) a.add(sph(.036, 12, 8), s * .066, .19, .142, '#fff', 1, 1.15, .6).add(sph(.021, 10, 8), s * .064, .188, .162, '#1a1512', 1, 1.15, .5).add(cap(.0095, .055, 3, 6), s * .068, .255, .152, '#3a2519', 1, 1, 1, 0, 0, Math.PI / 2 + s * .12); a.add(new THREE.TorusGeometry(.045, .011, 6, 14, 2.2), 0, .105, .158, '#8d3f36', 1, 1, 1, 0, -.12, Math.PI + .47); }),
      thigh: V(a => a.add(loft([[-.44, .07, -.07, .07], [-.2, .085, -.085, .085], [0, .098, -.1, .1]], { axis: 'y', seg: 12, sub: 3 }), 0, 0, 0, W)),
      shin: V(a => a.add(loft([[-.36, .068, -.068, .068], [-.15, .075, -.078, .072], [.02, .07, -.07, .07]], { axis: 'y', seg: 12, sub: 3 }), 0, 0, 0, W)),
      shoe: V(a => a.add(loft([[-.1, .05, -.44, -.35], [0, .068, -.45, -.33], [.12, .072, -.45, -.38], [.19, .04, -.45, -.4]], { n: 3, seg: 12, sub: 3 }), 0, 0, 0, W).add(loft([[-.11, .05, -.465, -.44], [.05, .078, -.465, -.435], [.2, .05, -.465, -.435]], { n: 4, seg: 12, sub: 2 }), 0, 0, 0, '#f4efe4')),
      uarm: V(a => a.add(sph(.075, 12, 8), 0, 0, 0, W).add(loft([[-.3, .052, -.052, .052], [0, .07, -.07, .07]], { axis: 'y', seg: 10, sub: 3 }), 0, 0, 0, W)),
      farm: V(a => a.add(loft([[-.25, .036, -.036, .036], [0, .048, -.048, .048]], { axis: 'y', seg: 10, sub: 3 }), 0, 0, 0, W).add(sph(.055, 10, 8), 0, -.29, 0, W, .8, 1.2, .9)),
      h0: V(a => a.add(loft([[.15, .175, -.185, .02], [.25, .185, -.19, .12], [.36, .155, -.165, .135], [.42, .05, -.06, .05]], { axis: 'y', n: 2.3, seg: 16 }), 0, 0, 0, W)),
      h1: V(a => a.add(loft([[-.12, .15, -.19, -.04], [.08, .19, -.2, -.01], [.24, .19, -.195, .1], [.36, .155, -.165, .13], [.42, .05, -.06, .05]], { axis: 'y', n: 2.4, seg: 16 }), 0, 0, 0, W)),
      h2: V(a => { for (let i = 0; i < 16; i++) { const p = i * 2.4, y = .2 + (i / 16) * .2, r = .16 - (i / 16) * .1; a.add(sph(.085, 8, 6), Math.cos(p) * r, y + Math.max(0, Math.sin(p)) * .06, Math.sin(p) * r - .05, W); } }),
      h3: V(a => a.add(loft([[.22, .175, -.18, .165], [.32, .165, -.17, .15], [.4, .08, -.09, .08]], { axis: 'y', n: 2.4, seg: 16 }), 0, 0, 0, W).add(loft([[.1, .13, .225, .25], [.24, .12, .215, .235], [.29, .05, .21, .23]], { n: 3, seg: 12, sub: 2 }), 0, 0, 0, W)),
      apron: V(a => a.add(loft([[-.32, .19, -.02, .17], [.05, .19, -.02, .155], [.38, .13, .02, .152]], { axis: 'y', n: 3.2, seg: 14, sub: 3 }), 0, 0, 0, W))
    };
    const mat = rimMat({ roughness: .75 }, .35), I = this.I = {};
    for (const [k, c] of [['torso', 1], ['pelvis', 1], ['head', 1], ['face', 1], ['thigh', 2], ['shin', 2], ['shoe', 2], ['uarm', 2], ['farm', 2], ['h0', 1], ['h1', 1], ['h2', 1], ['h3', 1], ['apron', 1]]) { const m = new THREE.InstancedMesh(G[k], mat, max * c); m.setColorAt(0, new THREE.Color('#fff')); m.frustumCulled = false; m.castShadow = k !== 'face'; m.receiveShadow = false; m.count = 0; I[k] = m; scene.add(m); }
  }
  add(o = {}) {
    if (this.list.length >= this.max) return null; const kid = !o.role && Math.random() < .18;
    const p = { x: 0, y: .15, z: 0, h: 0, t: Math.random() * 6, v: 0, st: 'walk', tm: 0, sp: 1.15 + Math.random() * .7, s: kid ? .72 : .95 + Math.random() * .14, wd: .92 + Math.random() * .28, skin: PK(SKIN), hair: PK(HAIR), shirt: PK(SHIRT), slv: 0, pant: PK(PANT), shoe: PK(['#fff', '#33383e', '#e8593f', '#5a3a28']), hs: Math.floor(Math.random() * 4), ...o };
    if (o.role === 'agent') Object.assign(p, { shirt: '#ff7a3d', slv: 1, pant: '#2f3a45', shoe: '#1c2024', hair: '#2f3a45', hs: 3, s: 1.08, wd: 1.12 }); if (o.role === 'guard') Object.assign(p, { shirt: '#3b5f9a', slv: 1, pant: '#24324a', shoe: '#1c2024', hair: '#24324a', hs: 3, s: 1.05, wd: 1.1 }); if (o.role === 'vendor') Object.assign(p, { apron: PK(['#e8593f', '#2ba7a0', '#fff3e2']), s: 1.02, wd: 1.2 });
    if (p.hs === 3 && !o.role) p.hair = PK(SHIRT); for (const k of ['skin', 'hair', 'shirt', 'pant', 'shoe', 'apron']) if (p[k]) p['_' + k] = new THREE.Color(p[k]); p.long = p.slv || Math.random() < .5; this.list.push(p); return p;
  }
  remove(p) { const i = this.list.indexOf(p); if (i >= 0) this.list.splice(i, 1); }
  draw(dt, cam) {
    const I = this.I, n = this.n, r = this.rig, c = {}; for (const k in I) c[k] = 0; const w = new THREE.Color('#fff'), put = (k, node, col) => { const i = c[k]++; I[k].setMatrixAt(i, node.matrixWorld); I[k].setColorAt(i, col); };
    for (const p of this.list) {
      if (p.hidden) continue; const d2 = (p.x - cam.x) ** 2 + (p.z - cam.z) ** 2; if (d2 > 22000) continue;
      p.t += dt * (p.v > 3 ? 11 : p.v * 4.4); const S = Math.sin(p.t), C = Math.cos(p.t), m = Math.min(1, p.v / 1.2), run = p.v > 3, a = run ? 1 : .55; let hy = .88 + Math.abs(S) * .035 * m, bx = run ? .16 : 0, by = 0, rx = 0, rz = 0;
      const set = (l, x, z) => { l.rotation.x = x; l.rotation.z = z || 0; };
      set(n.la, -S * a * m); n.lk.rotation.x = Math.max(0, -C) * a * 1.7 * m + .04; set(n.ra, S * a * m); n.rk.rotation.x = Math.max(0, C) * a * 1.7 * m + .04;
      set(n.lu, S * a * .9 * m, .09); set(n.ru, -S * a * .9 * m, -.09); n.le.rotation.x = n.re.rotation.x = run ? -1.4 : -.25; let hx = 0, hd = p.look || 0;
      if (p.st === 'flee') { const q = Math.sin(p.t * 2.3) * .3; set(n.lu, -2.8 + q, .35); set(n.ru, -2.8 - q, -.35); n.le.rotation.x = n.re.rotation.x = -.3; hx = -.15; }
      else if (p.st === 'phone') { set(n.ru, -1.05, -.1); n.re.rotation.x = -1.3; hx = .35; } else if (p.st === 'photo') { set(n.ru, -1.5, .15); set(n.lu, -1.5, -.15); n.le.rotation.x = n.re.rotation.x = -.35; }
      else if (p.st === 'talk' || p.st === 'wave') { set(n.ru, -1.7 + Math.sin(p.t * 3) * .3, -.4); n.re.rotation.x = -.9; p.t += dt * 3; } else if (p.st === 'angry') { set(n.ru, -2.3 + Math.sin(p.t * 9) * .35, -.2); n.re.rotation.x = -.8; p.t += dt * 2; bx = .1; } else if (p.st === 'yawn') { hx = -.5; set(n.lu, -2.6, .7); set(n.ru, -2.6, -.7); }
      else if (p.st === 'dizzy') { p.t += dt * 3; bx = Math.sin(p.t) * .18; rz = Math.cos(p.t) * .14; set(n.lu, -.3, .5); set(n.ru, -.3, -.5); } else if (p.st === 'fall' || p.st === 'dive') { rx = 1.35; hy = .5; set(n.lu, -2.7, .2); set(n.ru, -2.7, -.2); } else if (p.st === 'net') { set(n.lu, -1.5, 0); set(n.ru, -1.6, 0); n.le.rotation.x = n.re.rotation.x = -.2; }
      if (p.carry) { set(n.lu, -1.2, -.05); set(n.ru, -1.2, .05); n.le.rotation.x = n.re.rotation.x = -.5; }
      n.hips.position.y = hy; n.hips.rotation.x = 0; n.torso.rotation.set(bx, S * .1 * m, 0); n.head.rotation.set(hx - bx, hd - S * .1 * m, 0); r.position.set(p.x, p.y + (p.hop || 0), p.z); r.rotation.set(rx, p.h, rz, 'YXZ'); r.scale.set(p.s * p.wd, p.s, p.s * p.wd); r.updateMatrixWorld(true);
      const sl = p.long ? p._shirt : p._skin; put('torso', n.torso, p._shirt); put('pelvis', n.hips, p._pant); put('head', n.head, p._skin); if (d2 < 3600) put('face', n.head, w); put('thigh', n.la, p._pant); put('thigh', n.ra, p._pant); put('shin', n.lk, p._pant); put('shin', n.rk, p._pant); put('shoe', n.lk, p._shoe); put('shoe', n.rk, p._shoe); put('uarm', n.lu, p._shirt); put('uarm', n.ru, p._shirt); put('farm', n.le, sl); put('farm', n.re, sl); put('h' + p.hs, n.head, p._hair); if (p._apron) put('apron', n.torso, p._apron);
    }
    for (const k in I) { I[k].count = c[k]; I[k].instanceMatrix.needsUpdate = true; I[k].instanceColor.needsUpdate = true; }
  }
}

/* =============== props =============== */
export const PROPS = {
  bin: { r: .34, h: 1, m: 1, g: a => { a.add(new THREE.CylinderGeometry(.33, .27, .85, 14), 0, .43, 0, '#3f6b63').add(new THREE.TorusGeometry(.33, .04, 6, 18), 0, .86, 0, '#2c4d47', 1, 1, 1, 0, Math.PI / 2).add(new THREE.SphereGeometry(.31, 14, 7, 0, 6.3, 0, 1.4), 0, .86, 0, '#2c4d47', 1, .5, 1); for (let i = 0; i < 9; i++) a.add(new THREE.BoxGeometry(.03, .7, .02), Math.cos(i * .7) * .305, .45, Math.sin(i * .7) * .305, '#558a80', 1, 1, 1, -i * .7 + 1.57); } },
  hydrant: { r: .25, h: .85, m: 3, g: a => a.add(new THREE.CylinderGeometry(.17, .2, .6, 14), 0, .3, 0, '#ff4a36').add(sph(.18, 14, 8), 0, .62, 0, '#ff4a36').add(cap(.05, .05), 0, .82, 0, '#ffd04a').add(new THREE.CylinderGeometry(.09, .09, .52, 10).rotateZ(1.5708), 0, .45, 0, '#ffd04a').add(new THREE.CylinderGeometry(.25, .25, .06, 14), 0, .03, 0, '#c93a2a') },
  mail: { r: .4, h: 1.25, m: 2, g: a => { a.add(loft([[-.28, .27, .3, 1.08], [.28, .27, .3, 1.08]], { n: 5, seg: 20, sub: 2 }), 0, 0, 0, '#2f6fd0').add(new THREE.CylinderGeometry(.27, .27, .56, 18, 1, false, 0, 6.3).rotateX(1.5708), 0, .98, 0, '#2f6fd0'); for (const x of [-.2, .2]) for (const z of [-.2, .2]) a.box(x, 0, z, .07, .35, .07, '#22508f'); a.box(0, .92, .27, .34, .05, .04, '#fff'); } },
  news: { r: .35, h: 1, m: 1, g: a => { a.box(0, .2, 0, .5, .8, .42, '#ffb020'); a.box(0, .5, .2, .4, .36, .03, '#eef4f5'); a.box(0, .28, .2, .4, .14, .03, '#d8452f'); a.box(-.17, 0, 0, .06, .2, .3, '#333'); a.box(.17, 0, 0, .06, .2, .3, '#333'); } },
  cone: { r: .22, h: .7, m: .5, g: a => { a.box(0, 0, 0, .44, .05, .44, '#ff6a1f'); a.add(new THREE.CylinderGeometry(.04, .17, .65, 14), 0, .36, 0, '#ff6a1f').add(new THREE.CylinderGeometry(.088, .118, .14, 14), 0, .42, 0, '#fff'); } },
  meter: { r: .12, h: 1.3, m: 1, g: a => a.add(new THREE.CylinderGeometry(.03, .04, 1.05, 8), 0, .52, 0, '#59646c').add(cap(.1, .16), 0, 1.2, 0, '#7c8a92').add(new THREE.BoxGeometry(.1, .08, .02), 0, 1.26, .1, '#cfeaf0') },
  crate: { r: .42, h: .75, m: 1, g: a => { a.box(0, 0, 0, .74, .74, .74, '#c79253'); for (const y of [.02, .6]) { a.box(0, y, 0, .8, .12, .8, '#a8743c'); } for (const x of [-.36, .36]) for (const z of [-.36, .36]) a.box(x, 0, z, .1, .74, .1, '#a8743c'); } },
  table: { r: .5, h: .8, m: 1, g: a => { a.add(new THREE.CylinderGeometry(.48, .48, .05, 22), 0, .75, 0, '#fff6e6').add(new THREE.CylinderGeometry(.03, .03, .75, 8), 0, .37, 0, '#444').add(new THREE.CylinderGeometry(.22, .25, .04, 16), 0, .02, 0, '#444').add(new THREE.CylinderGeometry(.05, .04, .1, 10), .15, .83, .1, '#ff6f61'); a.add(new THREE.CylinderGeometry(.02, .02, 1.6, 6), 0, 1.5, 0, '#eee'); a.add(new THREE.ConeGeometry(1.1, .45, 8, 1, false), 0, 2.4, 0, PK(['#ff6f61', '#ffb020', '#2ba7a0'])); } },
  vend: { r: .5, h: 1.9, m: 6, g: a => { a.add(loft([[-.36, .46, .05, 1.9], [.36, .46, .05, 1.9]], { n: 9, seg: 24, sub: 1 }), 0, 0, 0, '#e8384f'); a.box(-.1, .65, .34, .6, 1.1, .06, '#17303a'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) a.add(new THREE.CylinderGeometry(.045, .045, .15, 8), -.33 + x * .15, .78 + y * .26, .4, PK(['#39c0e0', '#ffd04a', '#7fd05a', '#ff8fb4'])); a.box(.33, .9, .34, .15, .5, .06, '#f4f1ea'); a.box(-.1, .25, .34, .55, .22, .06, '#111'); a.box(0, 1.68, .34, .8, .16, .06, '#fff3d6'); } }
};
export function makeCart(kind) {
  const a = new Geo(), c = { hotdog: '#ffc21f', icecream: '#ff8fb4', pretzel: '#e8793f', donut: '#8a5bd6', noodles: '#d8452f' }[kind];
  a.add(loft([[-.55, .85, .35, 1.05], [-.5, .92, .3, 1.08], [.5, .92, .3, 1.08], [.55, .85, .35, 1.05]], { n: 6, seg: 26, sub: 2 }), 0, 0, 0, c); a.box(0, 1.08, 0, 1.95, .07, 1.25, '#eef2f3'); for (const s of [-1, 1]) { a.add(new THREE.TorusGeometry(.26, .045, 8, 20), s * .5, .3, .6, '#23262a'); a.add(new THREE.TorusGeometry(.26, .045, 8, 20), s * .5, .3, -.6, '#23262a'); for (let i = 0; i < 4; i++) a.add(new THREE.BoxGeometry(.03, .5, .03), s * .5, .3, .6, '#eef2f3', 1, 1, 1, 0, 0, i * .785); } a.box(0, .62, .57, 1.5, .16, .03, '#fff'); a.add(new THREE.CylinderGeometry(.035, .035, 1.9, 8), -.7, 1.95, 0, '#eef2f3');
  for (let i = 0; i < 8; i++) { const q = new THREE.ConeGeometry(1.45, .55, 1, 1, true, i / 8 * 6.283, 6.283 / 8); a.add(q, -.25, 2.95, 0, i % 2 ? '#fff8ec' : c); a.add(q.clone().scale(-1, 1, 1), -.25, 2.94, 0, i % 2 ? '#fff8ec' : c); }
  const it = foodGeo(kind); for (let i = 0; i < 4; i++) a.add(it, -.1 + i * .27, 1.28, .3, null, .8); return a;
}
export function foodGeo(k) {
  const a = new Geo(); if (k === 'hotdog') a.add(cap(.09, .26).rotateZ(1.57), 0, 0, 0, '#e2a55c').add(cap(.055, .36).rotateZ(1.57), 0, .06, .0, '#c8452f').add(cap(.014, .28, 3, 6).rotateZ(1.57), 0, .115, 0, '#ffd84d');
  if (k === 'icecream') a.add(cone(.09, .26, 12), 0, -.06, 0, '#e0a35a', 1, 1, 1, 0, Math.PI).add(sph(.105), 0, .11, 0, '#ff8fb4').add(sph(.08), 0, .23, 0, '#fff6e2'); if (k === 'pretzel') a.add(new THREE.TorusKnotGeometry(.1, .035, 60, 8, 2, 3), 0, .02, 0, '#b5692f'); if (k === 'donut') a.add(new THREE.TorusGeometry(.1, .055, 12, 22), 0, 0, 0, '#d99a55').add(new THREE.TorusGeometry(.1, .05, 12, 22), 0, 0, .02, '#ff8fb4');
  if (k === 'noodles') { a.add(new THREE.CylinderGeometry(.13, .09, .2, 4), 0, 0, 0, '#fff').add(new THREE.BoxGeometry(.1, .1, .01), 0, 0, .085, '#e8384f').add(sph(.09, 10, 8), 0, .1, 0, '#ffd98a', 1, .6, 1).add(new THREE.CylinderGeometry(.008, .008, .3, 5), .03, .22, 0, '#8a5a34', 1, 1, 1, 0, 0, -.4); } const o = a.build(), A = o; return A;
}
export function duckGeo() { return new Geo().add(sph(.3), 0, .22, 0, '#ffd21f', .9, .75, 1.1).add(sph(.2), 0, .55, .16, '#ffd21f').add(cone(.1, .2, 10), 0, .52, .4, '#ff7a1a', 1.2, 1, .6, 0, 1.57).add(cone(.12, .24, 8), 0, .34, -.32, '#ffd21f', 1, 1, 1, 0, -2).add(sph(.035, 8, 6), .09, .61, .32, '#16130f').add(sph(.035, 8, 6), -.09, .61, .32, '#16130f').build(); }
// Mo the sewer rat
export function makeMo() {
  const g = new THREE.Group(), b = grp(g), f = '#8f8a93', a = new Geo(); a.add(loft([[0, .3, -.28, .26], [.25, .36, -.32, .34], [.55, .3, -.26, .26], [.8, .16, -.14, .14]], { axis: 'y', n: 2.2 }), 0, .1, 0, f).add(loft([[.08, .3, -.02, .32], [.35, .3, -.02, .35], [.62, .2, 0, .24]], { axis: 'y', n: 2.5 }), 0, .1, .02, '#ffd04a'); for (const s of [-1, 1]) a.add(sph(.13), s * .17, .07, .14, '#e8a3a0', 1, .55, 1.6).add(cap(.065, .28), s * .33, .55, .1, f, 1, 1, 1, 0, -.7, s * .5).add(sph(.07), s * .27, .4, .29, '#e8a3a0'); for (let i = 0; i < 9; i++) a.add(sph(.05 - i * .003, 8, 6), Math.sin(i * .5) * .12, .12 + i * .01, -.32 - i * .08, '#e8a3a0'); b.add(mesh(a, M.char));
  const h = grp(b, 0, .98, .04), q = new Geo(); q.add(loft([[-.24, .05, -.05, .08], [-.18, .19, -.12, .2], [0, .23, -.14, .24], [.18, .15, -.1, .12], [.36, .07, -.05, .05], [.42, .03, -.02, .03]], { n: 2.2 }), 0, 0, 0, f).add(sph(.045), 0, .02, .43, '#e87f8d'); for (const s of [-1, 1]) { q.add(sph(.16), s * .22, .24, -.04, f, 1, 1, .4).add(sph(.115), s * .22, .24, .0, '#e8a3a0', 1, 1, .35).add(sph(.07), s * .095, .12, .17, '#fff').add(sph(.036), s * .09, .12, .225, '#16130f'); for (let i = 0; i < 2; i++) q.add(new THREE.CylinderGeometry(.005, .005, .3, 4), s * .17, .0 + i * .04, .32, '#eee', 1, 1, 1, 0, 0, s * (1.3 + i * .2)); } q.box(0, -.11, .37, .06, .07, .02, '#fffdf2'); q.add(new THREE.TorusGeometry(.085, .012, 6, 18), .095, .12, .215, '#ffd04a').add(new THREE.TorusGeometry(.085, .012, 6, 18), -.095, .12, .215, '#ffd04a').add(new THREE.CylinderGeometry(.2, .22, .13, 18), 0, .27, -.02, '#e8593f').add(new THREE.BoxGeometry(.3, .02, .22), 0, .22, .2, '#e8593f'); h.add(mesh(q, M.char)); g.userData.head = h; g.userData.b = b; return g;
}
