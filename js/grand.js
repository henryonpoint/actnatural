// Stone for very rich people: marble that never repeats where you can see it, archways, columns with gold on top, and chandeliers the size of a car.
import * as THREE from 'three';
import { toon } from './toon.js';
const { sin, cos, PI, max, round, random, atan2, hypot } = Math, GO = '#e8b23a', WH = '#fffaf0', DK = '#2a2438';
/* ---------- marble ---------- */
function slab(tiles) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); let s = tiles ? 77 : 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); const wrap = f => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { g.save(); g.translate(a, b); f(); g.restore(); } };
  for (let i = 0; i < 26; i++) { const x = r() * N, y = r() * N, q = 90 + r() * 190, k = r() < .5 ? '196,188,178' : '232,214,190'; wrap(() => { const G = g.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, `rgba(${k},.2)`); G.addColorStop(1, `rgba(${k},0)`); g.fillStyle = G; g.fillRect(x - q, y - q, q * 2, q * 2); }); }
  for (let i = 0; i < 15; i++) { let x = r() * N, y = r() * N, a = .5 + r() * .7; const P = [[x, y]]; for (let j = 0; j < 26; j++) { a += (r() - .5) * .7; x += cos(a) * 30; y += sin(a) * 30; P.push([x, y]); } const w = 1 + r() * 3.4, k = i % 4 ? `rgba(150,142,140,${.16 + r() * .2})` : 'rgba(214,170,96,.42)'; wrap(() => { g.strokeStyle = k; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); P.forEach(([p, q], j) => j ? g.lineTo(p, q) : g.moveTo(p, q)); g.stroke(); }); }
  if (tiles) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) & 1) { g.fillStyle = 'rgba(176,160,142,.24)'; g.fillRect(i * N / 2, j * N / 2, N / 2, N / 2); } g.fillStyle = 'rgba(134,116,98,.6)'; for (const q of [0, N / 2]) { g.fillRect(q - 2, 0, 4, N); g.fillRect(0, q - 2, N, 4); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
let tex = null;
// the pattern sits in the world, not on the shape, so arches, columns and floors all look cut from one mountain
export const marble = lift => { tex ||= [slab(1), slab(0)]; return toon({ vertexColors: true }, s => { s.uniforms.uLift = lift; s.uniforms.tF = { value: tex[0] }; s.uniforms.tV = { value: tex[1] };
  s.vertexShader = 'varying vec3 vS;varying vec3 vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = position; vN2 = normal;');
  s.fragmentShader = 'uniform float uLift;uniform sampler2D tF,tV;varying vec3 vS;varying vec3 vN2;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 aN = abs(vN2); diffuseColor.rgb *= aN.y > .7 ? texture2D(tF, vS.xz * .25).rgb : aN.x > aN.z ? texture2D(tV, vS.zy * .16).rgb : texture2D(tV, vS.xy * .16).rgb;').replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uLift;\n#include <opaque_fragment>'); }); };
/* ---------- archways ---------- */
// a stone wall along x or z with arches cut out of it. o: { ax, a, b, at, h, t, col, tr, ops: [{ c, w, s, y0, gl }] } where s is how high the sides go before it turns round
export function arcade(S, o) {
  const { ax = 'x', a, b, at, h, t = .6, col = '#f4ecdc', tr = GO, ops = [], base = '#e2d4bc', y = 0 } = o, X = ax === 'x', hw = t / 2, sh = new THREE.Shape(), low = ops.filter(q => !q.y0).sort((p, q) => p.c - q.c);
  sh.moveTo(a, 0); for (const { c, w, s } of low) { sh.lineTo(c - w / 2, 0); sh.lineTo(c - w / 2, s); sh.absarc(c, s, w / 2, PI, 0, true); sh.lineTo(c + w / 2, 0); } sh.lineTo(b, 0); sh.lineTo(b, h); sh.lineTo(a, h); sh.closePath();
  for (const { c, w, s, y0 } of ops) if (y0) { const q = new THREE.Path(); q.moveTo(c - w / 2, y0); q.lineTo(c + w / 2, y0); q.lineTo(c + w / 2, s); q.absarc(c, s, w / 2, 0, PI, false); q.closePath(); sh.holes.push(q); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 14 }).translate(0, y, -hw); if (!X) g.rotateY(-PI / 2); S.st.add(g, S.ox + (X ? 0 : at), 0, X ? at : 0, col);
  const box = (G, u, yy, v, w, hh, d, c) => X ? G.box(S.ox + u, y + yy, at + v, w, hh, d, c) : G.box(S.ox + at + v, y + yy, u, d, hh, w, c), sol = (p, q, y0, y1, th) => { const m = (p + q) / 2, l = q - p; if (l < .03) return; (th ? S.thin : S.s)(X ? m : at, X ? at : m, X ? l : t, X ? t : l, y + y1, y + y0); };
  // trim: a foot, a cap, and a gold line round every arch
  let p = a; for (const { c, w } of [...low, { c: b, w: 0 }]) { const q = c - w / 2; if (q - p > .1) { box(S.st, (p + q) / 2, 0, 0, q - p + .1, .5, t + .14, base); box(S.a, (p + q) / 2, .5, 0, q - p + .06, .07, t + .1, tr); sol(p, q, 0, h); } p = c + w / 2; }
  if (o.cap !== 0) { box(S.st, (a + b) / 2, h - .42, 0, b - a, .42, t + .3, base); box(S.a, (a + b) / 2, h - .52, 0, b - a, .1, t + .2, tr); }
  for (const { c, w, s, y0 = 0, gl, bars } of ops) {
    for (const v of [-1, 1]) { const k = new THREE.TorusGeometry(w / 2 + .07, .07, 6, 26, PI); if (!X) k.rotateY(PI / 2); S.a.add(k, S.ox + (X ? c : at + v * hw), y + s, X ? at + v * hw : c, tr); for (const e of [-1, 1]) box(S.a, c + e * (w / 2 + .07), y0 || .5, v * hw, .12, s - (y0 || .5), .12, tr); box(S.st, c, s + w / 2 - .12, v * (hw + .02), .4, .62, .16, base); }
    sol(c - w / 2, c + w / 2, s + w / 2 - .1, h); if (y0) { sol(c - w / 2, c + w / 2, 0, y0); box(S.st, c, y0 - .14, 0, w + .5, .16, t + .3, base); }
    if (gl) { const e = new THREE.Shape(); e.moveTo(c - w / 2, y0 + .02); e.lineTo(c + w / 2, y0 + .02); e.lineTo(c + w / 2, s); e.absarc(c, s, w / 2, 0, PI, false); e.closePath(); const k = new THREE.ShapeGeometry(e, 14).translate(0, y, 0); if (!X) k.rotateY(-PI / 2); S.gl.add(k, S.ox + (X ? 0 : at), 0, X ? at : 0, '#ffffff'); sol(c - w / 2, c + w / 2, y0, s + w / 2, 1);
      box(S.a, c, y0, 0, w, .1, .16, WH); box(S.a, c, s - .05, 0, w, .1, .14, WH); for (const u of w > 3 ? [-w / 6, w / 6] : [0]) box(S.a, c + u, y0, 0, .09, s - y0 + (w > 3 ? w * .46 : w / 2), .14, WH); if (S.k > 3 && s - y0 > 3) { for (let i = 1; i < (s - y0) / 1.7; i++) box(S.a, c, y0 + i * 1.7, 0, w, .08, .12, WH); } else if (s - y0 > 3) box(S.a, c, y0 + (s - y0) * .5, 0, w, .08, .12, WH); }
  }
}
export function column(S, x, z, h, r = .42, col = '#f7f0e2', solid = 1) {
  const c = (y, a, hh, k, b = a, G = S.st) => G.add(new THREE.CylinderGeometry(b, a, hh, 26).translate(0, hh / 2, 0), S.ox + x, y, z, k); S.st.box(S.ox + x, 0, z, r * 2.7, .22, r * 2.7, '#e2d4bc'); c(.22, r * 1.25, .16, GO, r * 1.2, S.a); c(.38, r * 1.12, .14, '#e2d4bc', r * 1.05); c(.52, r, h - 1.5, col, r * .87); c(h - .98, r * .95, .1, GO, r * .95, S.a); c(h - .88, r * .87, .46, GO, r * 1.3, S.a); S.st.box(S.ox + x, h - .42, z, r * 2.9, .42, r * 2.9, '#e2d4bc');
  for (let i = 0; i < 8; i++) S.a.add(new THREE.SphereGeometry(r * .2, 8, 6), S.ox + x + cos(i * PI / 4) * r * 1.14, h - .58, z + sin(i * PI / 4) * r * 1.14, '#ffd97a'); if (solid) S.s(x, z, r * 2, r * 2, h);
}
// three rings of light and a lot of glass drops
export function chandelier(S, x, z, y, top, R = 1.7) {
  S.a.box(S.ox + x, y, z, .07, top - y, .07, GO); S.a.add(new THREE.SphereGeometry(.26, 16, 12), S.ox + x, y + .1, z, GO); for (const [r, h, n] of [[R, 0, 16], [R * .66, .62, 11], [R * .34, 1.16, 6]]) { S.a.add(new THREE.TorusGeometry(r, .055, 8, 44).rotateX(PI / 2), S.ox + x, y + h, z, GO); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, p = S.ox + x + cos(a) * r, q = z + sin(a) * r; S.a.add(new THREE.CylinderGeometry(.05, .035, .2, 10), p, y + h + .12, q, WH); S.n.add(new THREE.SphereGeometry(.1, 10, 8).scale(1, 1.5, 1), p, y + h + .32, q, '#fff0b0'); S.n.add(new THREE.OctahedronGeometry(.075).scale(1, 1.7, 1), p, y + h - .2, q, i % 2 ? '#dff4ff' : '#fff6d8'); } for (let i = 0; i < 4; i++) { const a = i * PI / 2 + h; S.a.add(new THREE.BoxGeometry(r, .04, .04).translate(r / 2, 0, 0).rotateY(-a), S.ox + x, y + h, z, GO); } }
}
/* ---------- real stairs ---------- */
// one flight of marble steps you can walk on. ax: which way it runs. a: where it starts. dir: 1 or -1. solid: stone all the way to the floor. Otherwise you can walk underneath
export function flight(S, { ax = 'x', a, dir = 1, at, w = 3.2, y0 = 0, y1, n = 16, run, solid, rails = [-1, 1] }) {
  const X = ax === 'x', up = (y1 - y0) / n, put = (G, u, y, v, l, h, d, c) => X ? G.box(S.ox + u, y, at + v, l, h, d, c) : G.box(S.ox + at + v, y, u, d, h, l, c), col = (f, u, v, l, d, h, y) => X ? f(u, at + v, l, d, h, y) : f(at + v, u, d, l, h, y);
  for (let i = 0; i < n; i++) { const u = a + dir * (i + .5) * run, t = y0 + up * (i + 1), b = solid ? 0 : t - .5; put(S.st, u, b, 0, run + .02, t - b, w, i % 2 ? '#fbf6ea' : '#f1e8d7'); put(S.a, u, t, 0, run + .01, .025, w * .56, '#a8233f'); put(S.a, u - dir * (run / 2 - .03), t - .02, 0, .06, .06, w, GO); if (solid) col(S.s, u, 0, run, w, t, 0); else col(S.soft, u, 0, run, w, t, t - .5);
    for (const s of rails) { const v = s * (w / 2 - .09); for (const q of [-.25, .25]) S.a.add(new THREE.CylinderGeometry(.035, .055, .92, 8), S.ox + (X ? u + q * run : at + v), t + .46, X ? at + v : u + q * run, WH); col(S.thin, u, v, run, .14, t + 1.05, t); } }
  const L = hypot(up, run) * n, A = atan2(up, run) * dir, m = a + dir * n * run / 2, y = (y0 + y1) / 2 + up / 2 + .97; for (const s of rails) { const v = s * (w / 2 - .09), g = X ? new THREE.BoxGeometry(L, .12, .18).rotateZ(A) : new THREE.BoxGeometry(.18, .12, L).rotateX(-A); S.a.add(g, S.ox + (X ? m : at + v), y, X ? at + v : m, GO); }
}
// a marble balustrade
export function rail(S, ax, a, b, at, y = 0) {
  const X = ax === 'x', l = b - a, m = (a + b) / 2, n = max(2, round(l / .34)); (X ? S.st.box(S.ox + m, y, at, l, .14, .3, '#efe6d4') : S.st.box(S.ox + at, y, m, .3, .14, l, '#efe6d4')); (X ? S.a.box(S.ox + m, y + 1, at, l + .1, .12, .26, GO) : S.a.box(S.ox + at, y + 1, m, .26, .12, l + .1, GO));
  for (let i = 0; i <= n; i++) { const u = a + l * i / n, x = X ? u : at, z = X ? at : u; S.a.add(new THREE.CylinderGeometry(.05, .06, .86, 9), S.ox + x, y + .57, z, WH); S.a.add(new THREE.SphereGeometry(.095, 9, 7), S.ox + x, y + .5, z, WH); } for (const u of [a, b]) { const x = X ? u : at, z = X ? at : u; S.st.box(S.ox + x, y, z, .38, 1.16, .38, '#f4ecdc'); S.a.add(new THREE.SphereGeometry(.22, 16, 12), S.ox + x, y + 1.34, z, GO); } X ? S.thin(m, at, l + .3, .3, y + 1.15, y) : S.thin(at, m, .3, l + .3, y + 1.15, y);
}
// a wall of books. face: '-z' or '+x', the way the spines look
export function books(S, x, z, w, h, face = '-z', y = 0, solid = 1, G = S.a, ox = S.ox) {
  const X = face === '-z', B = (u, yy, v, l, hh, d, c) => X ? G.box(ox + x + u, y + yy, z - v, l, hh, d, c) : G.box(ox + x + v, y + yy, z + u, d, hh, l, c), WO = '#7a4a2e', K = ['#8a2a3a', '#2f5f4a', '#29406f', '#b8862f', '#5a3a6a', '#a85a3a', '#e8d8b8', '#3a7a86'], rows = max(2, round(h / .66)), rh = h / rows; let s = round(abs(x * 31 + z * 17)) + 3; const r = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  B(0, 0, .06, w, h, .12, '#4a2c1c'); for (const e of [-1, 1]) B(e * (w / 2 - .07), 0, .24, .14, h + .06, .48, WO); B(0, h, .26, w + .16, .16, .56, WO); B(0, h + .16, .26, w + .24, .06, .62, GO); for (let i = 0; i < rows; i++) { B(0, i * rh, .24, w - .1, .08, .46, WO); for (let u = -w / 2 + .2; u < w / 2 - .3;) { const l = .11 + r() * .14, hh = rh * (.55 + r() * .28); if (r() < .06) { u += .3; continue; } B(u + l / 2, i * rh + .08, .22, l - .015, hh, .3, K[r() * 8 | 0]); if (r() < .3) B(u + l / 2, i * rh + .08 + hh * .7, .375, l - .015, .05, .01, GO); u += l; } } if (solid) X ? S.s(x, z - .24, w, .5, y + h, y) : S.s(x + .24, z, .5, w, y + h, y);
}
const { abs } = Math;
