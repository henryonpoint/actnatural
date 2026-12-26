// The cartoon look: soft blended "clay" sculpting, cel shading, and ink outlines over the whole frame.
import * as THREE from 'three';
import { BAKED } from './baked.js';

/* ---------- cel shading ---------- */
let ramp;
export function rampTex() {
  if (ramp) return ramp; const n = 128, d = new Uint8Array(n * 4), S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < n; i++) { const x = i / (n - 1), v = .03 + .6 * S(.44, .74, x) + .37 * S(.64, .98, x); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v * 255; d[i * 4 + 3] = 255; }
  ramp = new THREE.DataTexture(d, n, 1); ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true; return ramp;
}
// gloss: a crisp cartoon highlight. rim: a light edge so characters pop.
export function toon({ gloss = 0, rim = 0, mask = null, ...o } = {}, extra) {
  const m = new THREE.MeshToonMaterial({ gradientMap: rampTex(), ...o });
  m.onBeforeCompile = s => {
    if (mask) { s.uniforms.tMask = { value: mask }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMask;').replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(1.), vColor.rgb, texture2D(tMask, vMapUv).r);'); }
    if (gloss || rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 tv = normalize(vViewPosition); vec3 tl = normalize((viewMatrix * vec4(.45, .8, .4, 0.)).xyz); float tg = smoothstep(.93, .985, dot(normal, normalize(tv + tl))); float tr = smoothstep(.55, .9, 1. - dot(tv, normal)) * smoothstep(-.1, .5, normal.y);
      outgoingLight += (diffuseColor.rgb * .35 + .3) * tg * ${gloss.toFixed(2)} + diffuseColor.rgb * tr * ${rim.toFixed(2)};\n#include <opaque_fragment>`);
    if (extra) extra(s);
  }; m.customProgramCacheKey = () => [gloss, rim, !!mask, extra ? extra.toString().length : 0].join();
  return m;
}

/* ---------- ink outlines, read from the depth buffer ---------- */
export class Ink {
  constructor(R) {
    this.R = R; this.rt = null; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene();
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.NoBlending, uniforms: { t: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, th: { value: 1 }, pr: { value: new THREE.Vector2() }, far: { value: 1 }, a: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D t,d;uniform vec2 px,nf,pr;uniform float th,far,a;
float Z(vec2 p){float z=texture2D(d,p).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
vec3 P(vec2 p,float z){return vec3((p*2.-1.)*pr*z,z);}
void main(){vec4 c=texture2D(t,v);vec2 o=px*th;float z=Z(v),l=Z(v-vec2(o.x,0.)),r=Z(v+vec2(o.x,0.)),u=Z(v+vec2(0.,o.y)),b=Z(v-vec2(0.,o.y));
// second difference of 1/z is zero on any flat surface, so only real edges light up
float iz=1./z,lx=1./l+1./r-2.*iz,ly=1./u+1./b-2.*iz;float e=max(max(lx,ly),0.)*z;float edge=smoothstep(.035,.075,e);
vec3 p0=P(v,z);vec3 dx1=P(v+vec2(o.x,0.),r)-p0,dx0=p0-P(v-vec2(o.x,0.),l),dy1=P(v+vec2(0.,o.y),u)-p0,dy0=p0-P(v-vec2(0.,o.y),b);
float cr=max(1.-dot(normalize(dx1),normalize(dx0)),1.-dot(normalize(dy1),normalize(dy0)));float near=1.-smoothstep(14.,46.,z);edge=max(edge*.95,smoothstep(.24,.55,cr)*.6*near);
edge*=1.-smoothstep(90.*far,430.*far,z);if(z>nf.y*.8)edge=0.;
vec3 ink=c.rgb*vec3(.13,.1,.2);c.rgb=mix(c.rgb,ink,edge);
float g=dot(c.rgb,vec3(.3,.59,.11));c.rgb=max(vec3(0.),mix(vec3(g),c.rgb,1.13));
gl_FragColor=vec4(c.rgb,mix(1.,c.a,a));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); this.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m)); this.sc.children[0].frustumCulled = false;
  }
  size(w, h) { this.rt?.dispose(); this.rt?.depthTexture.dispose(); const dt = new THREE.DepthTexture(w, h); dt.type = THREE.UnsignedIntType; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt }); this.w = w; this.h = h; }
  // keep: draw on top of what behind() put there first, seen through holes
  behind(scene, cam) { const R = this.R, v = R.getDrawingBufferSize(new THREE.Vector2()); if (!this.rt || v.x !== this.w || v.y !== this.h) this.size(v.x, v.y); R.setRenderTarget(this.rt); R.render(scene, cam); R.clearDepth(); R.setRenderTarget(null); }
  render(scene, cam, alpha = 0, keep = 0) {
    const R = this.R, v = R.getDrawingBufferSize(new THREE.Vector2()); if (!this.rt || v.x !== this.w || v.y !== this.h) this.size(v.x, v.y); const u = this.m.uniforms;
    R.setRenderTarget(this.rt); if (keep) { R.autoClear = false; R.shadowMap.autoUpdate = false; } R.render(scene, cam); if (keep) { R.autoClear = true; R.shadowMap.autoUpdate = true; } R.setRenderTarget(null); u.t.value = this.rt.texture; u.d.value = this.rt.depthTexture; u.px.value.set(1 / v.x, 1 / v.y); u.nf.value.set(cam.near, cam.far); u.th.value = Math.max(1, v.y / 720 * 1.05); const q = Math.tan(cam.fov * Math.PI / 360); u.pr.value.set(q * cam.aspect, q); u.a.value = alpha; R.render(this.sc, this.cam);
  }
}

/* ---------- sculpting: smooth-blended solids turned into one skin ---------- */
// shapes: rc(a,b,ra,rb) rounded limb, el(c,r,rot) ellipsoid, rb(c,half,r,rot,taper) soft box, cy(c,r,halfLen) cylinder on x, to(c,R,r,rot) ring
const V = (x, y, z) => new THREE.Vector3(x, y, z), E = r => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(r || [0, 0, 0])));
export const rc = (a, b, ra, rb = ra, o) => ({ t: 0, a, b, ra, rb, ...o }), el = (c, r, rot, o) => ({ t: 1, c, r: typeof r === 'number' ? [r, r, r] : r, rot, ...o }), rb = (c, h, r, rot, tp = 0, o) => ({ t: 2, c, h, r, rot, tp, ...o }), cy = (c, r, l, o) => ({ t: 3, c, r, l, ...o }), to = (c, R, r, rot, o) => ({ t: 4, c, R, r, rot, ...o });
export const mir = (...p) => p.flatMap(q => [q, { ...q, a: q.a && [-q.a[0], q.a[1], q.a[2]], b: q.b && [-q.b[0], q.b[1], q.b[2]], c: q.c && [-q.c[0], q.c[1], q.c[2]], rot: q.rot && [q.rot[0], -q.rot[1], -q.rot[2]] }]);
function prep(q, bones) { // into bind space
  const M = q.bn !== undefined && bones ? bones[q.bn].matrixWorld : new THREE.Matrix4(), o = { t: q.t, bn: q.bn || 0, col: q.col, k: q.k };
  if (q.t === 0) { const a = V(...q.a).applyMatrix4(M), b = V(...q.b).applyMatrix4(M); Object.assign(o, { ax: a.x, ay: a.y, az: a.z, dx: b.x - a.x, dy: b.y - a.y, dz: b.z - a.z, ra: q.ra, rb: q.rb }); o.l2 = o.dx ** 2 + o.dy ** 2 + o.dz ** 2 || 1e-9; const m = Math.max(q.ra, q.rb); o.lo = [Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m, Math.min(a.z, b.z) - m]; o.hi = [Math.max(a.x, b.x) + m, Math.max(a.y, b.y) + m, Math.max(a.z, b.z) + m]; return o; }
  const T = new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeTranslation(...q.c).multiply(E(q.rot))), I = T.clone().invert().elements; o.I = I; const p = V(0, 0, 0).applyMatrix4(T); let m;
  if (q.t === 1) { [o.rx, o.ry, o.rz] = q.r; m = Math.max(...q.r); } if (q.t === 2) { [o.hx, o.hy, o.hz] = q.h.map(v => v - q.r); o.r = q.r; o.tp = q.tp; m = Math.hypot(...q.h) * (1 + Math.abs(q.tp) * .3); } if (q.t === 3) { o.r = q.r; o.l = q.l; m = Math.hypot(q.r, q.l); } if (q.t === 4) { o.R = q.R; o.r = q.r; m = q.R + q.r; }
  o.lo = [p.x - m, p.y - m, p.z - m]; o.hi = [p.x + m, p.y + m, p.z + m]; return o;
}
function D(o, x, y, z) {
  if (o.t === 0) { const px = x - o.ax, py = y - o.ay, pz = z - o.az; let h = (px * o.dx + py * o.dy + pz * o.dz) / o.l2; h = h < 0 ? 0 : h > 1 ? 1 : h; const a = px - h * o.dx, b = py - h * o.dy, c = pz - h * o.dz; return Math.sqrt(a * a + b * b + c * c) - o.ra - (o.rb - o.ra) * h; }
  const I = o.I; let a = I[0] * x + I[4] * y + I[8] * z + I[12]; const b = I[1] * x + I[5] * y + I[9] * z + I[13], c = I[2] * x + I[6] * y + I[10] * z + I[14];
  if (o.t === 1) { const u = a / o.rx, v = b / o.ry, w = c / o.rz, k0 = Math.sqrt(u * u + v * v + w * w), p = u / o.rx, q = v / o.ry, r = w / o.rz, k1 = Math.sqrt(p * p + q * q + r * r); return k1 < 1e-6 ? -Math.min(o.rx, o.ry, o.rz) : k0 * (k0 - 1) / k1; }
  if (o.t === 2) { if (o.tp) a /= Math.max(.3, 1 - o.tp * b / (o.hy + o.r)); const u = Math.abs(a) - o.hx, v = Math.abs(b) - o.hy, w = Math.abs(c) - o.hz, U = u > 0 ? u : 0, W = v > 0 ? v : 0, Q = w > 0 ? w : 0; return Math.sqrt(U * U + W * W + Q * Q) + Math.min(0, Math.max(u, v, w)) - o.r; }
  if (o.t === 3) { const u = Math.sqrt(b * b + c * c) - o.r, v = Math.abs(a) - o.l; return Math.min(0, Math.max(u, v)) + Math.hypot(Math.max(u, 0), Math.max(v, 0)); }
  const u = Math.sqrt(a * a + c * c) - o.R; return Math.sqrt(u * u + b * b) - o.r;
}
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; }, col = new THREE.Color();
// group: { col, k, h, P, cut, and, inf }. `and` keeps only the part of the skin inside those shapes: painted-on details that hug the surface.
export const REG = new Map(); // everything sculpted this session, for tools/bake.mjs
const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };
function unpack(o) { const u = Uint8Array.from(atob(o.d), c => c.charCodeAt(0)).buffer, n = o.v; let q = 0; const G = new THREE.BufferGeometry(), P = new Uint16Array(u, q, n * 3); q += n * 6; const ix = new Uint16Array(u, q, o.i); q += o.i * 2; const N = new Int8Array(u, q, n * 3); q += n * 3; const C = new Uint8Array(u, q, n * 3); q += n * 3; const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = o.lo[i % 3] + P[i] / 65535 * o.s[i % 3]; const col = new Float32Array(n * 3), nor = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { col[i] = (C[i] / 255) ** 2; nor[i] = N[i] / 127; }
  G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.BufferAttribute(col, 3)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); const R = new Float32Array(n), r8 = new Uint8Array(u, q, n); q += n; R.set(r8); G.setAttribute('reg', new THREE.BufferAttribute(R, 1)); if (o.b) { const I = new Uint8Array(u, q, n * 4); q += n * 4; const W = new Uint8Array(u, q, n * 4), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < 4; k++) t += W[i * 4 + k]; for (let k = 0; k < 4; k++) w[i * 4 + k] = W[i * 4 + k] / t; } G.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(I), 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); } G.setIndex(new THREE.BufferAttribute(new Uint16Array(ix), 1)); return G; }
// Baked meshes load instantly. Change a shape and its hash changes, so it is sculpted live until you run tools/bake.mjs again.
// how far forward a blended shape reaches at x, y
export function front(P, k, x, y) { const Q = P.map(q => prep(q)), F = z => { let d = 9; for (const o of Q) { const e = D(o, x, y, z), kk = o.k ?? k; d = e < d + kk ? smin(d, e, kk) : d; } return d; }; let z = .9; for (let i = 0; i < 90 && z > 0; i++) { const d = F(z); if (d < .0008) break; z -= Math.max(.0006, d * .7); } return z; }
export function sculpt(groups, bones, fine = 1, tag = '') { const k = hash(JSON.stringify(groups) + (bones ? bones.length : '') + tag); if (BAKED[k]) return unpack(BAKED[k]); const g = sculptNow(groups, bones); g.fine = fine; REG.set(k, g); return g; }
function sculptNow(groups, bones) {
  const pos = [], nor = [], clr = [], ix = [], si = [], sw = [], reg = [];
  for (const g of groups) {
    const P = g.P.map(q => prep(q, bones)), C = (g.cut || []).map(q => prep(q, bones)), A = g.and && g.and.map(q => prep(q, bones)), k = g.k ?? .06, h = g.h ?? .03, inf = g.inf ?? (A ? .012 : 0);
    const F = (x, y, z) => { let d = 9; for (const o of P) { const e = D(o, x, y, z), kk = o.k ?? k; d = e < d + kk ? smin(d, e, kk) : d; } d -= inf; for (const o of C) d = -smin(-d, D(o, x, y, z), .035); if (A) { let e = 9; for (const o of A) e = Math.min(e, D(o, x, y, z)); d = -smin(-d, -e, .02); } return d; };
    const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const o of A || P) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], o.lo[i]); hi[i] = Math.max(hi[i], o.hi[i]); } if (A) { const l2 = [9e9, 9e9, 9e9], h2 = [-9e9, -9e9, -9e9]; for (const o of P) for (let i = 0; i < 3; i++) { l2[i] = Math.min(l2[i], o.lo[i]); h2[i] = Math.max(h2[i], o.hi[i]); } for (let i = 0; i < 3; i++) { lo[i] = Math.max(lo[i], l2[i]); hi[i] = Math.min(hi[i], h2[i]); } }
    const m = h * 2.5 + k * .3, n = [0, 1, 2].map(i => Math.max(4, Math.ceil((hi[i] - lo[i] + 2 * m) / h) + 1)), [X, Y, Z] = n, o0 = lo.map(v => v - m), G = new Float32Array(X * Y * Z), B = 4, id = (x, y, z) => x + X * (y + Y * z);
    for (let z = 0; z < Z; z += B) for (let y = 0; y < Y; y += B) for (let x = 0; x < X; x += B) { const c = F(o0[0] + (x + 1.5) * h, o0[1] + (y + 1.5) * h, o0[2] + (z + 1.5) * h), far = Math.abs(c) > h * 4.6; for (let c2 = z; c2 < Math.min(Z, z + B); c2++) for (let b = y; b < Math.min(Y, y + B); b++) for (let a = x; a < Math.min(X, x + B); a++) G[id(a, b, c2)] = far ? c : F(o0[0] + a * h, o0[1] + b * h, o0[2] + c2 * h); }
    const vi = new Int32Array(X * Y * Z).fill(-1), base0 = pos.length / 3, e = h * .5, gc = col.set(g.col || '#fff').clone();
    for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
      let s = 0; for (let i = 0; i < 8; i++) if (G[id(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))] < 0) s |= 1 << i; if (!s || s === 255) continue; let px = 0, py = 0, pz = 0, c = 0;
      for (const [a, b] of EDG) if ((s >> a & 1) !== (s >> b & 1)) { const A0 = G[id(x + (a & 1), y + (a >> 1 & 1), z + (a >> 2))], B0 = G[id(x + (b & 1), y + (b >> 1 & 1), z + (b >> 2))], t = A0 / (A0 - B0); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
      const wx = o0[0] + (x + px / c) * h, wy = o0[1] + (y + py / c) * h, wz = o0[2] + (z + pz / c) * h; let nx = F(wx + e, wy, wz) - F(wx - e, wy, wz), ny = F(wx, wy + e, wz) - F(wx, wy - e, wz), nz = F(wx, wy, wz + e) - F(wx, wy, wz - e); const l = Math.hypot(nx, ny, nz) || 1; vi[id(x, y, z)] = pos.length / 3; pos.push(wx, wy, wz); nor.push(nx / l, ny / l, nz / l); reg.push(g.reg || 0);
      let cr = 0, cg = 0, cb = 0, cs = 0; const W = {}; for (const o of P) { const d = Math.max(0, D(o, wx, wy, wz)); if (o.col || P.hasCol) { } const cw = Math.exp(-d / .014) + 1e-9; col.set(o.col || g.col || '#fff'); cr += col.r * cw; cg += col.g * cw; cb += col.b * cw; cs += cw; if (bones) W[o.bn] = Math.max(W[o.bn] || 0, Math.exp(-d / .035)); } clr.push(cr / cs, cg / cs, cb / cs);
      if (bones) { const q = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const w of q) t += w[1]; for (let i = 0; i < 4; i++) { si.push(q[i] ? +q[i][0] : 0); sw.push(q[i] ? q[i][1] / t : 0); } }
    }
    for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) { const a = G[id(x, y, z)] < 0; const Q = (b, i0, i1, i2, i3) => { if (a === b) return; if (i0 < 0 || i1 < 0 || i2 < 0 || i3 < 0) return; a ? ix.push(i0, i1, i2, i0, i2, i3) : ix.push(i0, i2, i1, i0, i3, i2); };
      Q(G[id(x + 1, y, z)] < 0, vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)]); Q(G[id(x, y + 1, z)] < 0, vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)]); Q(G[id(x, y, z + 1)] < 0, vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)]); }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); G.setAttribute('reg', new THREE.Float32BufferAttribute(reg, 1)); if (bones) { G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); } G.setIndex(ix); return G;
}
const EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
