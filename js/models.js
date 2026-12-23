// Characters and vehicles. Each one is sculpted as a single blended skin (see toon.js). Forward is +z.
import * as THREE from 'three';
import { Geo } from './city.js';
import { toon, sculpt, rc, el, rb, cy, to, mir } from './toon.js';
import { HEROES, headParts, jawParts, handParts, tailParts } from './heroes.js';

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

export const M = {};
export function initMats() {
  M.char = toon({ vertexColors: true, rim: .3 }); M.shiny = toon({ vertexColors: true, gloss: .5 }); M.gold = toon({ color: '#ffc93d', gloss: 1 }); M.trim = toon({ vertexColors: true, gloss: .55 }); M.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); M.paint = {};
}
const paint = c => M.paint[c] || (M.paint[c] = toon({ color: c, gloss: .75, rim: .25 }));
const mesh = (g, m) => { const q = new THREE.Mesh(g instanceof Geo ? g.build() : g, m); q.castShadow = true; q.receiveShadow = true; return q; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const dk = (c, k = .72) => new THREE.Color(c).multiplyScalar(k).getStyle();

/* =============== vehicles =============== */
// hb belt line, hr roof, zc/cl cabin centre and length
export const CARS = {
  compact: { n: 'Pipsqueak', L: 3.3, W: 1.76, hb: 1.02, hr: 1.78, zc: -.3, cl: 2.1, top: 27, acc: 13, grip: 9, wr: .42, cols: ['#ff5b4a', '#36b6a8', '#ffd04a', '#6fb1ff', '#f7f3ea', '#ff8fb4'] },
  sedan: { n: 'Beigemobile', L: 4.3, W: 1.9, hb: 1.0, hr: 1.66, zc: -.25, cl: 2.35, top: 30, acc: 13, grip: 8.5, wr: .42, cols: ['#3f7fd5', '#d9dee2', '#b03a4c', '#2f8d70', '#fff1d8', '#e8923d'] },
  sport: { n: 'Zoomerang', L: 4.2, W: 2, hb: .84, hr: 1.34, zc: -.35, cl: 1.9, top: 46, acc: 24, grip: 9.5, wr: .44, cols: ['#ff3d2e', '#1fb7ff', '#a4e22b', '#ff7a1a', '#8a4bff'], wing: 1 },
  pickup: { n: 'Hauler', L: 4.7, W: 2.06, hb: 1.16, hr: 1.96, zc: .35, cl: 1.75, top: 30, acc: 15, grip: 7.5, wr: .52, cols: ['#e8502e', '#2f7fbf', '#fff1d8', '#5b9f3f'], bed: 1 },
  van: { n: 'Critter Control', L: 4.5, W: 2.06, hb: 1.2, hr: 2.3, top: 32, acc: 17, grip: 8, wr: .44, box: 1, cols: ['#f7f3ea'], cc: 1 },
  icecream: { n: 'Ice Cream Truck', L: 4.8, W: 2.16, hb: 1.25, hr: 2.6, top: 29, acc: 14, grip: 7.5, wr: .46, box: 1, cols: ['#fff3e2'], ice: 1 },
  bus: { n: 'City Bus', L: 8.6, W: 2.6, hb: 1.3, hr: 3.05, top: 24, acc: 9, grip: 7, wr: .54, box: 1, cols: ['#2f9fe0', '#f0693f'], bus: 1 },
  moped: { n: 'Putt Putt', L: 1.75, W: .62, hb: .8, hr: .82, top: 23, acc: 15, grip: 10, wr: .3, bike: 1, cols: ['#ff8fb4', '#36b6a8', '#ffd04a', '#ff5b4a'] },
  boat: { n: 'Seas the Day', L: 5, W: 2, hb: .8, hr: .8, top: 30, acc: 13, grip: 2.2, wr: .5, boat: 1, cols: ['#ff5b4a', '#fff1d8', '#1fb7ff'] }
};
CARS.taxi = { ...CARS.sedan, n: 'Taxi', top: 33, acc: 15, cols: ['#ffc21f'], taxi: 1 };
const wheelGeo = {};
function wheel(r, w) {
  const k = r + '_' + w; if (wheelGeo[k]) return wheelGeo[k]; const a = [];
  return wheelGeo[k] = sculpt([{ col: '#2b2d35', h: .035, k: .05, P: [cy([0, 0, 0], r - .07, w / 2 - .07)].map(q => q), inf: .06 }, { col: '#fff6e6', h: .03, k: .03, P: mir(el([w / 2 - .01, 0, 0], [.05, r * .56, r * .56])) }, { col: '#c9ced6', h: .025, k: .03, P: mir(el([w / 2 + .03, 0, 0], [.04, r * .2, r * .2]), ...[0, 1, 2, 3, 4].map(i => el([w / 2 + .025, Math.sin(i * 1.2566) * r * .36, Math.cos(i * 1.2566) * r * .36], [.03, r * .09, r * .09]))) }]);
}
const bodyCache = {};
function carGeo(type) {
  if (bodyCache[type]) return bodyCache[type]; const S = CARS[type], { L, W, hb, hr, wr } = S, hw = W / 2, hl = L / 2, wz = L * .31, g = .3, T = [], E = [], X = new Geo(), GL = '#23405c', cr = '#fff6e6'; let P, h = .05;
  if (S.bike) {
    P = { k: .09, h: .032, P: [rc([0, .3, -.5], [0, .3, .35], .1, .09), rc([0, .3, .35], [0, .85, .62], .09, .05), el([0, .62, .52], [.24, .34, .1], [-.35, 0, 0]), el([0, .5, -.45], [.2, .22, .38]), el([0, .42, .72], [.12, .13, .24]), rc([0, .3, .3], [0, .3, -.1], .16, .16)] };
    T.push({ col: '#5a3a2c', k: .05, h: .03, P: [rb([0, .74, -.42], [.17, .07, .36], .07)] }, { col: '#2b2d35', k: .03, h: .026, P: [rc([-.34, .98, .5], [.34, .98, .5], .035), rc([0, .8, .6], [0, .98, .5], .04)] }); E.push({ col: '#fffbe0', h: .03, P: [el([0, .82, .66], [.12, .12, .1])] }, { col: '#ff3b30', h: .03, P: [el([0, .55, -.84], [.1, .06, .05])] });
  } else if (S.boat) {
    P = { k: .12, h: .055, P: [rb([0, .3, -.45], [hw, .42, 2], .3), el([0, .36, 1.35], [.82, .42, 1.35])], cut: [rb([0, .85, -.55], [hw - .26, .5, 1.45], .2)] };
    T.push({ col: '#c98d5a', h: .05, k: .05, P: [rb([0, .34, -.55], [hw - .22, .06, 1.5], .05), rb([0, .55, -1.2], [hw - .3, .14, .25], .09)] }, { col: cr, h: .05, k: .05, P: P.P, and: [rb([0, .66, 0], [2, .06, 4], .02)] }, { col: GL, h: .04, k: .05, P: [rb([0, .98, .55], [.66, .26, .05], .05, [-.5, 0, 0])] }, { col: '#2b2d35', h: .04, k: .06, P: [rb([0, .7, -2.5], [.24, .32, .2], .12), rc([0, .5, -2.55], [0, -.2, -2.55], .09)] });
  } else {
    const ymid = (hb + hr) / 2 + .02, yh = (hr - hb) / 2 - .09, fen = mir(el([hw - .2, wr + .14, wz], [.26, wr + .14, wr + .32]), el([hw - .2, wr + .14, -wz], [.26, wr + .14, wr + .32])), wells = [...mir(cy([hw, wr + .02, wz], wr + .08, .24), cy([hw, wr + .02, -wz], wr + .08, .24))]; let body, cab, gls;
    if (S.box) {
      const hood = S.bus ? 0 : .72; cab = [rb([0, (g + hr) / 2, -hood / 2], [hw - .03, (hr - g) / 2, (L - hood) / 2], .34, null, .04)]; body = [...cab]; if (hood) body.push(rb([0, (g + hb) / 2 + .02, hl - .62], [hw - .06, (hb - g) / 2, .62], .3)); const fz = hl - hood;
      gls = [rb([0, S.bus ? 2.05 : ymid + .04, fz], [hw - .24, S.bus ? .52 : yh * .86, .42], .14)]; if (S.bus) for (let i = 0; i < 5; i++) gls.push(...mir(rb([hw, 2.1, -3.25 + i * 1.42], [.3, .42, .54], .14))); else gls.push(...mir(rb([hw, ymid + .04, fz - .95], [.3, yh * .82, .42], .14)));
      if (S.ice) gls.push(rb([hw, 1.72, -.95], [.3, .42, .8], .1)); if (!S.bus) gls.push(...mir(rb([hw * .42, ymid + .1, -hl], [.3, yh * .55, .3], .1)));
    } else {
      const r = Math.min(.26, (hb - g) / 2 - .02); body = [rb([0, (g + hb) / 2, 0], [hw - .05, (hb - g) / 2, hl], r)]; if (S.wing) body.push(el([0, .74, 1.0], [.7, .16, .95])); else body.push(el([0, hb - .06, hl * .55], [hw - .3, .16, hl * .5]));
      cab = [rb([0, (hb + hr) / 2 - .14, S.zc], [hw - .1, (hr - hb) / 2 + .14, S.cl / 2], S.wing ? .24 : .3, null, .15)]; body.push(...cab.map(q => ({ ...q, k: .16 })));
      const fr = S.zc + S.cl / 2, bk = S.zc - S.cl / 2; gls = [rb([0, ymid, fr], [hw - .3, yh, .36], .12), rb([0, ymid, bk], [hw - .32, yh * .85, .34], .12)]; if (S.bed) gls.push(...mir(rb([hw, ymid, S.zc], [.36, yh, .5], .12))); else gls.push(...mir(rb([hw, ymid, S.zc + S.cl * .19], [.36, yh, S.cl * .15], .11), rb([hw, ymid, S.zc - S.cl * .17], [.36, yh, S.cl * .15], .11)));
    }
    P = { k: .12, h, P: [...body, ...fen], cut: [...wells, rb([0, -.12, 0], [3, .4, 9], .02), ...(S.bed ? [rb([0, 1.25, -1.35], [hw - .26, .38, .86], .12)] : [])] }; const skin = P.P, cut = P.cut;
    T.push({ col: GL, h: .042, k: .1, P: cab, and: gls, inf: .02 }, { col: '#8fd0ee', h: .042, k: .1, P: cab, inf: .026, and: gls.map(q => ({ ...q, h: [q.h[0] * .8, q.h[1] * .16, q.h[2] * .8].map((v, i) => i === 1 ? .055 : v), r: .05, c: [q.c[0], q.c[1] + q.h[1] * .52, q.c[2]] })) }, { col: '#1d1f27', h: .05, k: .05, P: wells.map(q => ({ ...q, r: wr + .04, l: .06, c: [Math.sign(q.c[0]) * (hw - .3), q.c[1], q.c[2]] })) });
    const fy = S.box && S.bus ? .95 : hb - .24, lz = hl - .06; E.push({ col: '#fffbe0', h: .035, k: .03, P: mir(el([hw - .38, fy, lz], [.2, .2, .12])) }, { col: '#ff3b30', h: .035, k: .03, P: mir(rb([hw - .34, hb - .2, -hl + .02], [.17, .09, .06], .05)) }); T.push({ col: '#2b2d35', h: .035, k: .03, P: mir(to([hw - .38, fy, lz + .02], .2, .035, [Math.PI / 2, 0, 0])) }, { col: '#2b2d35', h: .04, k: .06, P: skin, cut, and: [rb([0, S.bus ? .95 : hb - .25, hl], [hw - .68, .075, .3], .07)], inf: .02 });
    T.push({ col: S.cc ? '#2b2d35' : cr, h: .045, k: .05, P: [rb([0, .42, hl], [hw - .06, .11, .13], .1), rb([0, .42, -hl], [hw - .06, .11, .13], .1)] }); if (!S.bus) P.P = [...P.P, ...mir({ ...el([hw + .05, hb + .1, (S.box ? hl - .85 : S.zc + S.cl / 2 - .3)], [.13, .1, .08]), k: .06 })];
    const band = (c, y, t, z0 = 0, zl = 9) => T.push({ col: c, h: .05, k: .12, P: skin, cut, inf: .013, and: [rb([0, y, z0], [3, t, zl], .02)] });
    if (S.taxi) { band('#2b2d35', .72, .055, 0, L * .2); E.push({ col: '#fff1b8', h: .035, k: .03, P: [rb([0, hr + .09, S.zc], [.34, .13, .15], .08)] }); }
    if (S.wing) { P.P.push(...mir({ ...rc([.62, .8, -1.8], [.62, 1.16, -1.95], .06), k: .08 }), { ...rb([0, 1.2, -1.98], [.98, .05, .22], .05), k: .06 }); T.push({ col: '#fff', h: .045, k: .12, P: skin, cut, inf: .013, and: mir(rb([.24, 1, 0], [.11, 2, 9], .02)).map(q => ({ ...q })) , }); }
    if (S.cc) { band('#ff7a3d', .82, .13); T.push({ col: '#ff7a3d', h: .045, k: .1, P: cab, inf: .022, and: mir(el([hw, 1.55, -.85], [.3, .44, .44])) }, { col: '#f7f3ea', h: .045, k: .1, P: cab, inf: .03, and: mir(el([hw, 1.55, -.85], [.3, .34, .34])) }, { col: '#6fae3c', h: .035, k: .08, P: mir(el([hw - .02, 1.5, -.85], [.08, .13, .24]), el([hw - .02, 1.64, -.72], [.08, .09, .09])) }, { col: '#ff3b30', h: .035, k: .02, P: mir(rc([hw + .02, 1.8, -1.1], [hw + .02, 1.3, -.6], .045)) }); }
    if (S.ice) { band('#ff8fb4', .86, .16); band('#5fc4dc', .62, .05); T.push({ col: '#e0a35a', h: .045, k: .05, P: [rc([0, 2.55, -.5], [0, 3.05, -.5], .08, .32)] }, { col: '#ff8fb4', h: .05, k: .16, P: [el([0, 3.3, -.5], [.46, .4, .46]), ...[0, 1, 2, 3, 4].map(i => el([Math.cos(i * 1.26) * .34, 3.1, -.5 + Math.sin(i * 1.26) * .34], .16))] }, { col: '#fff6e2', h: .045, k: .12, P: [el([.02, 3.72, -.5], [.33, .3, .33])] }, { col: '#e8384f', h: .035, P: [el([.04, 4.06, -.5], .12)] }); for (let i = 0; i < 6; i++) X.add(new THREE.BoxGeometry(.64, .06, .3), hw + .24, 2.24, -1.7 + i * .3, i % 2 ? '#fff' : '#ff8fb4', 1, 1, 1, 0, 0, -.35); }
    if (S.bus) { band(cr, 1.32, .09); E.push({ col: '#ffb648', h: .05, P: [rb([0, 2.78, hl - .04], [.8, .12, .06], .05)] }); }
  }
  const t = sculpt(T); if (X.p.length) { const a = new Geo(); a.add(t, 0, 0, 0, null).add(X.build(), 0, 0, 0, null); return bodyCache[type] = [sculpt([P]), a.build(), sculpt(E)]; } return bodyCache[type] = [sculpt([P]), t, E.length ? sculpt(E) : new THREE.BufferGeometry()];
}
export const warmCars = () => { for (const t in CARS) carGeo(t); };
export function makeCar(type, c) {
  const S = CARS[type], g = new THREE.Group(), body = grp(g), [p, t, e] = carGeo(type); c ||= S.cols[Math.floor(Math.random() * S.cols.length)]; const pm = mesh(p, paint(c)); body.add(pm, mesh(t, M.trim)); if (e.attributes.position) body.add(new THREE.Mesh(e, M.glow)); const wz = S.L * .31, wh = [];
  if (!S.boat) for (const [x, z] of S.bike ? [[0, 1.05], [0, -.98]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const h = grp(g, x * (S.W / 2 - .17), S.wr, z * wz), w = mesh(wheel(S.wr, S.bike ? .16 : .3), M.trim); h.add(w); wh.push([h, w, z > 0]); }
  if (S.cc) { const q = [-.33, .33].map(x => { const m = new THREE.Mesh(sirenGeo ||= sculpt([{ h: .035, P: [rb([0, 0, 0], [.27, .12, .16], .1)] }]), new THREE.MeshBasicMaterial({ color: '#ff8a1f' })); m.position.set(x, S.hr + .06, .2); body.add(m); return m; }); g.userData.siren = q; }
  g.userData.body = body; g.userData.wheels = wh; g.userData.setPaint = q => { pm.material = paint(q); }; return g;
}
let sirenGeo;

/* =============== Willie =============== */
const SK = '#74bb3c', SK2 = '#4f9430', BELLY = '#f3ee9f';
export const FITS = {
  hoodie: { n: 'Just a hoodie', cost: 0, blend: .12, d: 'Fools nobody. Comfy though.', top: '#ff6b4a', arm: '#ff6b4a', leg: '#2e4468', shoe: '#ffffff', hood: 1 },
  trench: { n: 'Trench coat', cost: 60, blend: .62, d: 'Two kids on shoulders energy.', top: '#c9a36b', arm: '#c9a36b', leg: '#4a3b34', shoe: '#5a3a28', coat: '#bd9458', hat: 'fedora' },
  worker: { n: 'Construction crew', cost: 120, blend: .7, d: 'Nobody questions a hard hat.', top: '#ffb020', arm: '#3f6fb5', leg: '#3a4a63', shoe: '#b57a3c', vest: 1, hat: 'hard' },
  suit: { n: 'Business gator', cost: 220, blend: .8, d: 'Synergy. Quarterly. Teeth.', top: '#26334d', arm: '#26334d', leg: '#26334d', shoe: '#1b1b1f', tie: '#e8384f', case: 1 },
  chef: { n: 'Noodle chef', cost: 160, blend: .74, d: 'Smells right, looks almost right.', top: '#fdfbf5', arm: '#fdfbf5', leg: '#333a44', shoe: '#22262b', hat: 'chef', apron: 1 },
  tourist: { n: 'Lost tourist', cost: 90, blend: .66, d: 'Which way to the big statue?', top: '#1fa7a0', arm: '#1fa7a0', leg: '#d9c295', shoe: '#ffffff', hat: 'bucket', flowers: 1 },
  hero: { n: 'Captain Slap', cost: 400, blend: .3, d: 'Terrible disguise. Runs way faster.', top: '#7b3fe4', arm: '#7b3fe4', leg: '#7b3fe4', shoe: '#ffd23f', cape: '#ffd23f', fast: 1.25 }
};
const rigid = {}; // parts shared by every outfit
export function makeHero(kind = 'gator') {
  const HX = HEROES[kind], X = kind !== 'gator', own = (k, f) => rigid[kind + k] ||= sculpt(f());
  const root = new THREE.Group(), body = grp(root), hips = grp(body, 0, .82, 0), torso = grp(hips, 0, .05, 0), R = { root, body, hips, torso, fit: null, kind, HX }, add = (p, g, m = M.char) => { const q = mesh(g, m); p.add(q); return q; };
  const neck = grp(torso, 0, .7, 0), head = grp(neck, 0, .1, .02); R.head = head; R.neck = neck;
  R.arms = [-1, 1].map(s => { const a = grp(torso, s * .25, .53, 0), e = grp(a, 0, -.31, 0), hand = grp(e, 0, -.31, 0); return { a, e, hand, s }; });
  R.legs = [-1, 1].map(s => { const a = grp(hips, s * .16, 0, 0), k = grp(a, 0, -.38, 0), f = grp(k, 0, -.34, 0); return { a, k, f, s }; });
  R.tail = []; let par = grp(hips, 0, .0, -.16); for (let i = 0; i < 7; i++) { R.tail.push(par); par = grp(par, 0, 0, -.25); }
  const bones = [hips, torso, neck, ...R.arms.flatMap(a => [a.a, a.e]), ...R.legs.flatMap(l => [l.a, l.k]), ...R.tail], B = { hips: 0, torso: 1, neck: 2, arm: i => 3 + i * 2, leg: i => 7 + i * 2, tail: i => 11 + i };
  const bind = () => { R.arms.forEach(a => { a.a.rotation.set(0, 0, a.s * 1.05); a.e.rotation.set(0, 0, 0); }); R.legs.forEach(l => { l.a.rotation.set(0, 0, l.s * .2); l.k.rotation.set(0, 0, 0); }); hips.position.set(0, .82, 0); for (const b of [root, body, hips, torso, neck, ...R.tail]) { b.rotation.set(0, 0, 0); if (b === root) { b.position.set(0, 0, 0); b.scale.setScalar(1); } } const p = root.parent; if (p) p.remove(root); root.updateMatrixWorld(true); return p; };
  const skin = (g, m = M.char) => { const q = new THREE.SkinnedMesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; root.add(q); q.updateMatrixWorld(true); q.bind(R.skel ||= new THREE.Skeleton(bones), new THREE.Matrix4()); return q; };
  bind();
  /* head: one piece, from skull to snout */
  const b = (n, q) => ({ ...q, bn: n });
  if (!X) rigid.head ||= sculpt([{ col: SK, k: .11, h: .023, P: [el([0, .13, -.1], [.27, .23, .25]), el([0, .06, .22], [.225, .125, .34]), el([0, .065, .6], [.215, .115, .24]), el([0, .1, -.22], [.2, .2, .2]), ...mir(el([.15, .31, -.03], [.165, .165, .15]), { ...el([.095, .155, .73], [.07, .06, .07]), k: .05 }, el([.2, .02, .06], [.1, .1, .16])), ...[0, 1, 2].map(i => ({ ...el([0, .33 - i * .11, -.24 - i * .06], [.035, .075, .06], [-.6 - i * .3, 0, 0]), k: .03, col: SK2 }))] }, { col: '#2c4a1c', h: .014, P: mir(el([.1, .205, .755], [.026, .016, .022])) }, { col: '#fffdf2', h: .016, k: .02, P: mir(rc([.185, .0, .36], [.18, -.06, .365], .026, .008), rc([.2, .0, .55], [.195, -.075, .56], .03, .008), rc([.12, .01, .8], [.115, -.05, .81], .024, .007)) }]);
  add(head, X ? own('head', headParts[kind]) : rigid.head); head.scale.setScalar(X ? 1.32 : 1.2);
  const jaw = grp(head, 0, -.03, -.1); R.jaw = jaw; if (!X) rigid.jaw ||= sculpt([{ col: BELLY, k: .09, h: .023, P: [el([0, -.05, .14], [.23, .1, .26]), el([0, -.045, .5], [.195, .065, .36]), el([0, -.045, .72], [.19, .06, .16])] }, { col: '#c23c4e', k: .05, h: .023, P: [el([0, .005, .42], [.15, .03, .36])] }, { col: '#ff8a94', k: .05, h: .023, P: [el([0, .02, .5], [.095, .03, .24])] }]); add(jaw, X ? own('jaw', jawParts[kind]) : rigid.jaw);
  R.lids = []; R.pup = []; const lidG = new Geo().add(new THREE.SphereGeometry(.163, 28, 14, 0, 6.2832, 0, Math.PI / 2), 0, 0, 0, HX.lid).build(), [ex, ey, ez, es] = HX.eye;
  for (const s of [-1, 1]) {
    const e = grp(head, s * ex, ey, ez); e.scale.setScalar(es); add(e, new Geo().add(sph(.15, 28, 20), 0, 0, 0, HX.wh), M.glow); const pq = grp(e), p = grp(pq); pq.rotation.y = X ? s * HX.sp : -s * .1; const pm = new THREE.Mesh(new Geo().add(sph(.1, 22, 16), 0, 0, .06, HX.iris, 1, 1.05, .94).add(sph(.062, 18, 14), 0, 0, .1, '#1a1410', .85, 1.15, .96).add(sph(.024, 10, 8), .03, .042, .152, '#fff').build(), M.glow); p.add(pm); R.pup.push(p);
    const l = grp(e); add(l, lidG); l.rotation.z = s * .16; R.lids.push(l); const lo = grp(e); add(lo, new Geo().add(new THREE.SphereGeometry(.16, 24, 10, 0, 6.2832, Math.PI * .72, Math.PI * .28), 0, 0, 0, kind === 'possum' ? '#4a4654' : kind === 'penguin' ? '#ffffff' : HX.lid));
  }
  if (!X) rigid.hand ||= sculpt([{ col: SK, k: .05, h: .02, P: [el([0, -.04, .01], [.095, .11, .085]), rc([-.06, -.09, .02], [-.075, -.17, .035], .042, .036), rc([0, -.1, .02], [0, -.195, .04], .044, .037), rc([.06, -.09, .02], [.075, -.17, .035], .042, .036), rc([0, -.03, .06], [0, -.09, .13], .042, .035)] }]); R.arms.forEach(a => { add(a.hand, X ? own('hand', handParts[kind]) : rigid.hand); a.hand.scale.setScalar(1.12); });
  if (X) rigid[kind + 'tail'] ||= sculpt(tailParts[kind](b, B.neck, B.tail), bones); else rigid.tail ||= sculpt([{ col: SK, k: .1, h: .028, P: [b(B.neck, rc([0, -.1, 0], [0, .1, 0], .16, .15)), ...R.tail.map((_, i) => b(B.tail(i), rc([0, 0, .03], [0, 0, -.25], .2 * (1 - i / 8.2), .2 * (1 - (i + 1) / 8.2)))), ...R.tail.map((_, i) => b(B.tail(i), { ...el([0, .19 * (1 - i / 8), -.12], [.03, .085 * (1 - i / 11), .075], [-.5, 0, 0]), k: .035, col: SK2 }))] }], bones);
  skin(X ? rigid[kind + 'tail'] : rigid.tail); const hatG = grp(head, ...HX.hat.slice(0, 3)); hatG.scale.setScalar(HX.hat[3]);
  const wear = []; const geos = {};
  R.wear = id => {
    if (R.fit === id) return; R.fit = id; const F = FITS[id], cut = F.coat ? .0 : 0; wear.splice(0).forEach(q => q.parent.remove(q)); const on = (p, g, m) => { const q = add(p, g, m); wear.push(q); return q; };
    if (!geos[id]) {
      const pos = root.position.clone(), rot = root.rotation.clone(), sc = root.scale.clone(), par = bind(), T = B.torso, d = dk(F.top), sleeve = [0, 1].flatMap(i => [b(B.arm(i), rc([0, 0, 0], [0, -.3, 0], .115, .1)), b(B.arm(i) + 1, rc([0, 0, 0], [0, -.25, 0], .1, .108))]);
      const chest = [b(B.hips, rc([0, .02, 0], [0, .06, 0], .27)), b(T, rc([0, .05, .01], [0, .32, 0], .285, .235)), b(T, rc([0, .32, 0], [0, .58, -.01], .225, .15))], top = [...chest, ...sleeve]; if (F.hood) top.push(b(T, el([0, .55, -.2], [.21, .17, .15])), b(T, { ...to([0, .67, -.02], .165, .075, [.16, 0, 0]), k: .04 })); if (F.coat) top.push(b(B.hips, rc([0, .02, 0], [0, -.42, 0], .28, .35)));
      const box = [{ col: F.coat || F.top, k: .08, h: .03, P: top, cut: [b(B.hips, rb([0, F.coat ? -.72 : -.36, 0], [.7, .25, .7], .02))] }], ink = (c, and, inf = .016, P = chest) => box.push({ col: c, k: .08, h: .022, P, and: and.map(q => b(T, q)), inf });
      box.push({ col: F.hood || F.fast ? d : dk(F.coat || F.arm), k: .05, h: .024, P: [0, 1].map(i => b(B.arm(i) + 1, to([0, -.29, 0], .088, .035))) });
      if (F.hood) { ink(d, [rb([0, .14, .3], [.17, .1, .2], .06)], .022); box.push({ col: '#fff', h: .016, k: .02, P: mir(b(T, rc([.07, .6, .19], [.085, .4, .25], .017))) }); }
      if (F.coat) { box.push({ col: '#7a5230', h: .024, k: .04, P: [b(B.hips, to([0, .06, 0], .282, .035))] }, { col: '#ffd45e', h: .02, k: .02, P: [b(B.hips, rb([0, .06, .31], [.055, .05, .02], .02))] }, { col: dk(F.coat, .84), h: .022, k: .04, P: mir(b(T, rb([.11, .56, .19], [.085, .13, .03], .03, [-.35, .2, .5]))) }, { col: '#5a3a22', h: .016, P: mir(b(T, el([.08, .22, .277], .025)), b(T, el([.08, .36, .235], .025))) }); }
      if (F.vest) ink('#f4fff0', [...mir(rb([.15, .3, 0], [.04, .5, 1], .01)), rb([0, .12, 0], [1, .04, 1], .01)]); if (F.tie) { ink('#fff', [rb([0, .5, .3], [.12, .24, .25], .04, null, .4)]); ink(F.tie, [rb([0, .34, .3], [.045, .2, .25], .03, null, -.3), rb([0, .56, .3], [.05, .04, .25], .02)], .03); }
      if (F.apron) ink('#f0593f', [rb([0, .14, .3], [.2, .3, .26], .08)], .024); if (F.flowers) { for (const [c, s] of [['#ffd84d', 0], ['#ff8fb4', 2.1], ['#fff', 4.2]]) ink(c, [0, 1, 2, 3, 4, 5, 6].map(i => { const a = s + i * 1.7, y = .02 + ((i * .37 + s) % 1) * .5; return el([Math.sin(a) * .28, y, Math.cos(a) * .28], [.07, .07, .07]); }), .014); }
      if (F.cape) { box.push({ col: F.cape, h: .03, k: .08, P: [b(T, rb([0, .1, -.34], [.3, .52, .03], .03, [.16, 0, 0], -.3)), b(T, { ...to([0, .61, 0], .15, .05), k: .1 })] }); ink('#ffd23f', [el([0, .36, .3], [.12, .12, .15])], .02); }
      const legs = [b(B.hips, el([0, .0, 0], [.255, .17, .225])), ...[0, 1].flatMap(i => [b(B.leg(i), rc([0, 0, 0], [0, -.36, 0], .16, .135)), b(B.leg(i) + 1, rc([0, 0, 0], [0, -.25, 0], .135, .145))])], g = sculpt([{ col: F.leg, k: .09, h: .03, P: legs }, ...box], bones);
      const shoe = sculpt([{ col: F.shoe, k: .08, h: .022, P: [el([0, .02, -.03], [.12, .13, .15]), el([0, -.02, .15], [.145, .105, .2])], cut: [rb([0, -.17, 0], [1, .09, 1], .01)] }, { col: F.shoe === '#ffffff' ? '#ff6b4a' : '#fff4e0', k: .06, h: .022, P: [rb([0, -.062, .08], [.13, .05, .255], .05)] }, { col: '#fff', k: .02, h: .016, P: [0, 1, 2].map(i => rc([-.05, .1 - i * .025, .1 + i * .055], [.05, .1 - i * .025, .1 + i * .055], .014)) }]);
      geos[id] = [g, shoe]; root.position.copy(pos); root.rotation.copy(rot); root.scale.copy(sc); if (par) par.add(root);
    }
    const m = new THREE.SkinnedMesh(geos[id][0], M.char); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); m.bind(R.skel, new THREE.Matrix4()); wear.push(m); R.legs.forEach(l => on(l.f, geos[id][1]));
    if (F.case) on(R.arms[1].hand, sculpt([{ col: '#8a5430', k: .03, h: .026, P: [rb([0, -.37, 0], [.055, .17, .23], .05)] }, { col: '#ffd45e', k: .03, h: .02, P: [to([0, -.2, 0], .06, .016, [0, 0, 1.57])] }]));
    const H = [], sk = [el([0, .13, -.1], [.27, .23, .25])];
    if (F.hat === 'fedora') H.push({ col: '#9a7446', k: .05, h: .026, P: [rb([0, .5, -.16], [.42, .025, .4], .025), rc([0, .52, -.16], [0, .68, -.16], .22, .16)] }, { col: '#3a2a20', k: .04, h: .024, P: [to([0, .555, -.16], .215, .03)] });
    if (F.hat === 'hard') H.push({ col: '#ffd21f', k: .06, h: .026, P: [el([0, .5, -.16], [.29, .27, .3]), rb([0, .5, -.08], [.33, .03, .36], .03), rc([0, .76, -.32], [0, .78, 0], .05)], cut: [rb([0, .3, 0], [1, .17, 1], .01)] });
    if (F.hat === 'chef') H.push({ col: '#fff', k: .08, h: .028, P: [rc([0, .5, -.16], [0, .7, -.16], .19), ...[0, 1, 2, 3, 4, 5].map(i => el([Math.cos(i * 1.05) * .16, .8, -.16 + Math.sin(i * 1.05) * .16], .15)), el([0, .88, -.16], .17)] });
    if (F.hat === 'bucket') H.push({ col: '#fff6e0', k: .06, h: .026, P: [rc([0, .5, -.16], [0, .66, -.16], .24, .19), to([0, .49, -.16], .3, .06)] }, { col: '#ff6b4a', k: .04, h: .024, P: [to([0, .56, -.16], .23, .03)] });
    if (F.cape) on(head, geos.mask ||= sculpt([{ col: '#ffd23f', k: .03, h: .02, P: mir(to([ex, ey, ez + .07 * es], .16 * es, .03, [1.57, 0, X ? HX.sp * .8 : 0])) }])); if (H.length) on(hatG, geos['h' + id] ||= sculpt(H));
    if (F.flowers) on(torso, geos.cam ||= sculpt([{ col: '#2f3540', k: .03, h: .02, P: [rb([0, .2, .34], [.1, .07, .05], .03)] }, { col: '#8a96a0', k: .02, h: .018, P: [el([0, .2, .4], [.05, .05, .05])] }]));
  };
  R.wear('hoodie'); return R;
}
// procedural animation. s: {v speed 0..1.., run, sneak, air, swim, whip, drive, t phase, talk}
export function animGator(R, s, dt) {
  const { hips, torso, head, arms, legs, tail, body } = R, k = 1 - Math.exp(-14 * dt), L = (o, p, v) => { o[p] += (v - o[p]) * k; }; const t = s.t, S = Math.sin, C = Math.cos, mv = Math.min(1, s.v / 2.5);
  R.bt = (R.bt || 0) + dt; const id = S(R.bt * 2.2); let q = { hy: .82, bx: 0, tx: .03, hx: -.02, ty: 0 };
  if (s.drive) { legs.forEach(l => { L(l.a.rotation, 'x', -1.45); L(l.k.rotation, 'x', 1.25); L(l.f.rotation, 'x', 0); }); arms.forEach(a => { L(a.a.rotation, 'x', -1.15); L(a.a.rotation, 'z', a.s * -.05); L(a.e.rotation, 'x', -.35); }); q.hy = .55; }
  else if (s.swim) { q.bx = 1.35; q.hx = -1.1; q.hy = .5; legs.forEach(l => { L(l.a.rotation, 'x', .1 + S(t * 1.2 + (l.s > 0 ? 3.1 : 0)) * .4); L(l.k.rotation, 'x', .4); }); arms.forEach(a => { L(a.a.rotation, 'x', .3 + S(t * 1.2) * .5); L(a.a.rotation, 'z', a.s * .5); L(a.e.rotation, 'x', -.3); }); }
  else if (s.air) { legs.forEach(l => { L(l.a.rotation, 'x', l.s > 0 ? -1 : .35); L(l.k.rotation, 'x', l.s > 0 ? 1.3 : .7); }); arms.forEach(a => { L(a.a.rotation, 'x', s.glide ? -2.9 : -1.1); L(a.a.rotation, 'z', a.s * (s.glide ? .1 : 1.2)); L(a.e.rotation, 'x', -.4); }); q.tx = .1; if (R.kind === 'pigeon') { const f = s.flap > 0 ? 30 : s.glide ? 9 : 20; arms.forEach(a => { a.a.rotation.x = -.05; a.a.rotation.z = a.s * (1.45 + S(R.bt * f) * (s.glide ? .22 : .75)); a.e.rotation.x = 0; }); q.bx = .55; q.hx = -.5; } }
  else if (s.dead) { q.bx = -1.5; q.hy = .24; q.hx = -.1; legs.forEach(l => { L(l.a.rotation, 'x', -.75 + l.s * .12); L(l.k.rotation, 'x', 1.1); L(l.f.rotation, 'x', .3); }); arms.forEach(a => { L(a.a.rotation, 'x', -1.35); L(a.a.rotation, 'z', a.s * .35); L(a.e.rotation, 'x', -1.2); }); }
  else if (s.run && R.kind === 'penguin') { q.bx = 1.5; q.hx = -1.25; q.hy = .3 + Math.abs(S(t * .5)) * .03; legs.forEach(l => { L(l.a.rotation, 'x', .25); L(l.k.rotation, 'x', .3 + S(t * 1.4 + l.s) * .25); L(l.f.rotation, 'x', .8); }); arms.forEach(a => { L(a.a.rotation, 'x', .5 + S(t) * .35); L(a.a.rotation, 'z', a.s * .75); L(a.e.rotation, 'x', -.1); }); body.rotation.z = S(t * .5) * .1; }
  else if (s.run && R.kind === 'pigeon') { q.bx = .3; q.hx = -.15 + S(t * 2) * .14; q.hy = .8 + Math.abs(S(t)) * .07; legs.forEach(l => { const p = t + (l.s > 0 ? Math.PI : 0); L(l.a.rotation, 'x', S(p) * -.95); L(l.k.rotation, 'x', .3 + Math.max(0, C(p)) * 1.2); L(l.f.rotation, 'x', 0); }); arms.forEach(a => { L(a.a.rotation, 'x', .15); L(a.a.rotation, 'z', a.s * (1.1 + S(R.bt * 24) * .55)); L(a.e.rotation, 'x', -.1); }); }
  else if (s.run) { // all fours gallop: extremely not suspicious
    q.bx = 1.12; q.hx = -.95; q.hy = .62 + Math.abs(S(t)) * .13; legs.forEach(l => { const p = t + (l.s > 0 ? .5 : 0); L(l.a.rotation, 'x', -.95 + S(p) * .95); L(l.k.rotation, 'x', .85 + C(p) * .6); L(l.f.rotation, 'x', .2); }); arms.forEach(a => { const p = t + 2.2 + (a.s > 0 ? .5 : 0); L(a.a.rotation, 'x', -1.35 + S(p) * .95); L(a.a.rotation, 'z', a.s * .1); L(a.e.rotation, 'x', -.45 - C(p) * .4); }); body.rotation.z = S(t) * .05;
  } else if (s.sneak) { q.hy = .7 + S(t * 2) * .03 * mv; q.tx = .42; q.hx = -.38; legs.forEach(l => { const p = t + (l.s > 0 ? Math.PI : 0); L(l.a.rotation, 'x', -.55 + S(p) * .65 * mv); L(l.k.rotation, 'x', .85 + Math.max(0, C(p)) * .9 * mv); L(l.f.rotation, 'x', -.15); }); arms.forEach(a => { const p = t + (a.s > 0 ? 0 : Math.PI); L(a.a.rotation, 'x', -1.1 + S(p) * .3 * mv); L(a.a.rotation, 'z', a.s * .18); L(a.e.rotation, 'x', -1.3); }); q.ty = S(t) * .12 * mv; }
  else { q.hy = .82 + Math.abs(S(t)) * .055 * mv - .02 * mv; legs.forEach(l => { const p = t + (l.s > 0 ? Math.PI : 0); L(l.a.rotation, 'x', S(p) * -.62 * mv); L(l.k.rotation, 'x', (.15 + Math.max(0, C(p)) * .95) * mv); L(l.f.rotation, 'x', S(p) * .2 * mv); }); arms.forEach(a => { const p = t + (a.s > 0 ? Math.PI : 0), idl = 1 - mv; L(a.a.rotation, 'x', S(p) * .62 * mv + idl * (s.carry ? -1.2 : .05 + id * .03)); L(a.a.rotation, 'z', a.s * (.24 + .02 * id)); L(a.e.rotation, 'x', -.38 * mv - .42); }); q.ty = S(t) * .13 * mv; q.tx = .03 + mv * .06 + id * .012; body.rotation.z = S(t) * .035 * mv; }
  if (!s.run && (s.air || s.swim || s.sneak)) body.rotation.z *= .9;
  L(hips.position, 'y', q.hy); L(hips.rotation, 'x', q.bx); L(torso.rotation, 'x', q.tx); L(torso.rotation, 'y', q.ty); L(head.rotation, 'x', q.hx + id * .02); L(head.rotation, 'y', -q.ty + (s.look || 0)); hips.position.z = -q.bx * .32;
  if (s.whip > 0) { const w = 1 - s.whip; body.rotation.y = -w * Math.PI * 2; arms.forEach(a => { a.a.rotation.z = a.s * 1.5; }); } else body.rotation.y = 0;
  if (s.dance) { const q = R.bt * 9; body.rotation.y = Math.sin(q * .5) * .9; hips.position.y += Math.abs(Math.sin(q)) * .12; arms.forEach(a => { a.a.rotation.z = a.s * (1.6 + Math.sin(q + a.s) * .8); }); }
  const tb = s.run ? -.75 : s.swim ? -.9 : s.drive ? .5 : s.dead ? -.3 : s.sneak ? .1 : R.HX.bird ? .25 : -.05; tail.forEach((b, i) => { const p = R.bt * (s.run || s.swim ? 9 : 2.2) + (s.run ? 0 : t) - i * .55; b.rotation.y = S(p) * (s.run ? .16 : s.swim ? .3 : .1 + .04 * mv) + (s.whip > 0 ? -.28 : 0); b.rotation.x += ((i === 0 ? tb - .25 : i < 3 ? -.13 : .16) - b.rotation.x) * k; });
  // face
  R.bl = (R.bl ?? 2) - dt; if (R.bl < -.13) R.bl = 1.5 + Math.random() * 3.5; const cl = s.dead ? .9 : R.bl < 0 ? 1.7 : s.sneak ? .5 : s.scared ? -.5 : R.kind === 'gator' ? .12 : -.2; R.lids.forEach(l => { l.rotation.x += (cl - l.rotation.x) * Math.min(1, dt * 28); });
  const jo = s.dead ? .55 : s.talk ? Math.abs(S(R.bt * 13)) * .35 : s.whip > 0 || s.scared ? .5 : s.run ? .28 + S(t) * .08 : s.air ? .3 : .035; L(R.jaw.rotation, 'x', jo); const lx = S(R.bt * .7) > .75 ? .3 : S(R.bt * .53) < -.8 ? -.3 : 0; R.pup.forEach(p => { p.rotation.y += ((s.sneak ? S(R.bt * 2.6) * .5 : lx) - p.rotation.y) * Math.min(1, dt * 10); });
}

const PK = a => a[Math.floor(Math.random() * a.length)];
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
const solid = {};
export const duckGeo = () => solid.duck ||= sculpt([{ col: '#ffd21f', k: .1, h: .03, P: [el([0, .2, -.02], [.25, .2, .3]), el([0, .5, .13], [.19, .18, .18]), rc([0, .26, -.24], [0, .4, -.38], .12, .03)] }, { col: '#ff7a1a', k: .03, h: .022, P: [el([0, .47, .34], [.1, .04, .1])] }, { col: '#1a1410', h: .015, P: mir(el([.09, .55, .275], .034)) }]);
export const burgerGeo = () => solid.burger ||= sculpt([{ col: '#e8a44a', k: .1, h: .04, P: [el([0, .25, 0], [.82, .5, .82])], cut: [rb([0, -.2, 0], [1, .42, 1], .02)] }, { col: '#fff4d8', k: .02, h: .025, P: [...Array(14)].map((_, i) => { const a = i * 2.4, r = .15 + i * .038; return el([Math.cos(a) * r, .25 + .5 * Math.sqrt(1 - (r / .82) ** 2) + .005, Math.sin(a) * r], [.045, .025, .045]); }) }, { col: '#7cc24f', k: .06, h: .03, P: [...Array(12)].map((_, i) => el([Math.cos(i * .5236) * .72, .17 + (i % 2) * .05, Math.sin(i * .5236) * .72], [.2, .07, .2])) }, { col: '#ffc93d', k: .02, h: .03, P: [rb([0, .1, 0], [.68, .03, .68], .02, [0, .5, 0])] }, { col: '#7a4226', k: .06, h: .035, P: [rb([0, -.03, 0], [.76, .1, .76], .1), el([0, -.03, 0], [.8, .12, .8])] }, { col: '#e8a44a', k: .1, h: .04, P: [el([0, -.2, 0], [.8, .2, .8])] }]);
export const crateGeo = () => solid.crate ||= sculpt([{ col: '#c79253', k: .02, h: .035, P: [rb([0, .45, 0], [.52, .42, .52], .04)] }, { col: '#8a5a34', k: .02, h: .03, P: [.08, .82].flatMap(y => [rb([0, y, 0], [.57, .07, .57], .03)]).concat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => rb([x * .5, .45, z * .5], [.075, .44, .075], .03))) }, { col: '#ff7a3d', k: .02, h: .025, P: mir(rb([0, .45, .52], [.2, .035, .03], .01, [0, 0, .785])).concat(mir(rb([0, .45, -.52], [.2, .035, .03], .01, [0, 0, .785]))) }]);
export const cowGeo = () => solid.cow ||= (() => { const L = mir(rc([.3, .7, .62], [.3, .08, .64], .13, .11), rc([.3, .7, -.62], [.3, .08, -.66], .14, .11)), B = [rc([0, 1.08, -.55], [0, 1.1, .5], .43, .4), el([0, .9, -.1], [.42, .36, .7]), rc([0, 1.25, .6], [0, 1.55, .85], .26, .2)], Hd = [el([0, 1.68, .98], [.25, .27, .27]), el([0, 1.52, 1.2], [.2, .17, .2])]; return sculpt([{ col: '#fffaf2', k: .12, h: .045, P: [...B, ...L, ...Hd, rc([0, 1.3, -.95], [0, .75, -1.08], .045, .035)] }, { col: '#3a3344', k: .12, h: .04, P: [...B, ...Hd], inf: .015, and: [el([.38, 1.2, .1], [.3, .34, .36]), el([-.34, 1.3, -.5], [.32, .36, .34]), el([.2, 1.42, -.72], [.3, .26, .22]), el([-.4, .95, .32], [.24, .26, .26]), el([.17, 1.78, .95], [.15, .2, .22])] }, { col: '#ffb0b8', k: .04, h: .035, P: [el([0, 1.46, 1.33], [.19, .13, .11]), el([0, .68, -.36], [.22, .14, .22])] }, { col: '#3a3344', k: .02, h: .02, P: mir(el([.07, 1.48, 1.43], [.028, .035, .02])) }, { col: '#fffaf2', k: .04, h: .03, P: mir(el([.33, 1.72, .9], [.16, .075, .06], [0, 0, -.3])) }, { col: '#f0e0b0', k: .03, h: .025, P: mir(rc([.14, 1.9, .92], [.24, 2.08, .92], .05, .02)) }, { col: '#fff', k: .01, h: .02, P: mir(el([.12, 1.76, 1.2], [.075, .085, .05])) }, { col: '#1a1410', k: .01, h: .015, P: mir(el([.115, 1.75, 1.245], [.036, .045, .02])) }, { col: '#ffd23f', k: .02, h: .025, P: [el([0, 1.1, .98], [.1, .12, .09])] }]); })();
export function critterGeo(i) {
  const c = ['#9a94a4', '#f0883a', '#dcc8a8', '#454554', '#a8683a'][i], w = '#fff6e2', P = [el([0, .34, 0], [.24, .25, .3]), el([0, .72, .16], [.24, .22, .22]), el([0, .66, .34], [.13, .1, .12]), ...mir(rc([.13, .14, .16], [.14, .06, .2], .08), rc([.13, .14, -.12], [.14, .06, -.1], .08), { ...el([.16, .93, .1], [.075, .11, .05]), k: .04 })];
  return solid['c' + i] ||= sculpt([{ col: c, k: .1, h: .032, P }, { col: w, k: .1, h: .028, P, inf: .012, and: [el([0, .33, .3], [.15, .2, .2]), el([0, .63, .42], [.12, .09, .14])] }, { col: i === 1 ? w : c, k: .12, h: .034, P: [rc([0, .3, -.28], [0, .5, -.5], .1, .15), rc([0, .5, -.5], [0, .72, -.54], .15, .06)] }, { col: '#fff', h: .02, P: mir(el([.09, .77, .335], [.06, .07, .05])) }, { col: '#1a1410', h: .014, P: [...mir(el([.085, .77, .385], [.028, .038, .016])), el([0, .7, .465], [.04, .03, .03])] }, ...(i === 0 ? [{ col: '#3a3844', k: .1, h: .028, P, inf: .012, and: mir(el([.11, .76, .3], [.12, .075, .15])) }] : [])]);
}
// Mo the sewer rat
export function makeMo() {
  const g = new THREE.Group(), b = grp(g), f = '#9a94a4', pk = '#ffb0ae', bd = [rc([0, .28, 0], [0, .62, 0], .33, .21), el([0, .3, .06], [.31, .3, .3])];
  b.add(mesh(solid.mo ||= sculpt([{ col: f, k: .1, h: .03, P: [...bd, ...mir(rc([.24, .66, .04], [.34, .48, .16], .085, .075), rc([.34, .48, .16], [.25, .4, .3], .075, .06))] }, { col: '#ffd04a', k: .1, h: .028, P: bd, inf: .02, and: [rb([0, .36, .3], [.21, .3, .22], .09)] }, { col: pk, k: .05, h: .026, P: [...mir(el([.17, .07, .16], [.12, .07, .2]), el([.245, .4, .33], .075)), ...[0, 1, 2, 3, 4, 5].map(i => rc([Math.sin(i * .7) * .14, .1 + i * .015, -.3 - i * .11], [Math.sin((i + 1) * .7) * .14, .1 + (i + 1) * .015, -.3 - (i + 1) * .11], .055 - i * .006, .05 - i * .006))] }]), M.char));
  const h = grp(b, 0, .95, .04); h.scale.setScalar(1.15); h.add(mesh(solid.moh ||= sculpt([{ col: f, k: .09, h: .027, P: [el([0, .06, 0], [.22, .19, .2]), rc([0, .02, .12], [0, .0, .34], .13, .055), ...mir({ ...el([.22, .24, -.03], [.16, .16, .05]), k: .05 })] }, { col: pk, k: .03, h: .022, P: [el([0, .02, .41], .05), ...mir(el([.22, .24, .015], [.11, .11, .03]))] }, { col: '#fffef8', h: .02, P: mir(el([.088, .13, .15], [.075, .085, .06])) }, { col: '#1a1410', h: .015, P: mir(el([.075, .13, .205], [.032, .042, .016])) }, { col: '#ffc93d', h: .016, k: .01, P: mir(to([.09, .13, .2], .085, .013, [1.57, 0, 0])) }, { col: '#fffdf2', h: .018, P: [rb([0, -.085, .35], [.035, .045, .015], .012)] }, { col: '#f0593f', k: .05, h: .026, P: [rc([0, .24, -.02], [0, .3, -.02], .17), rb([0, .24, .17], [.14, .02, .13], .02)] }]), M.char)); g.userData.head = h; g.userData.b = b; return g;
}
