// High-detail heads for named characters: a smooth modelled face with painted features, and layered hair with real strands.
import * as THREE from 'three';
const { sin, cos, PI, abs, max, min, hypot, sqrt, round } = Math, mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* ---------- the head: a few soft ellipsoids blended together, sampled outward from the middle ---------- */
const E = [[0, .29, -.012, .2, .198, .2, 0], [0, .17, .02, .142, .12, .15, .1], [-.078, .172, .07, .078, .066, .086, .09], [.078, .172, .07, .078, .066, .086, .09], [0, .064, .09, .044, .038, .054, .09], [-.081, .222, .118, .058, .05, .062, .045], [.081, .222, .118, .058, .05, .062, .045], [0, .157, .193, .0135, .0125, .019, .03], [0, .19, .182, .008, .03, .012, .035], [0, .103, .163, .036, .016, .026, .03]];
const sdf = (x, y, z) => { let d = 9; for (const [a, b, c, rx, ry, rz, k] of E) { const u = (x - a) / rx, v = (y - b) / ry, w = (z - c) / rz, k0 = sqrt(u * u + v * v + w * w), k1 = sqrt((u / rx) ** 2 + (v / ry) ** 2 + (w / rz) ** 2), e = k1 < 1e-6 ? -.05 : k0 * (k0 - 1) / k1; if (!k) d = min(d, e); else { const h = max(0, k - abs(d - e)) / k; d = min(d, e) - h * h * k * .25; } } return d; };
const X0 = .24, Y0 = -.02, SP = .48; // the painted square: x -.24 to .24, y -.02 to .46
let headG; function headGeo() {
  if (headG) return headG; const N = 132, M = 100, pos = [], nor = [], uv = [], ix = [], C = [0, .2, .02], e = .0012;
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, q = a + sin(a) * .55, b = j / M * PI, dx = sin(q) * sin(b), dy = cos(b), dz = cos(q) * sin(b); let r = .32; for (let n = 0; n < 40; n++) { const d = sdf(C[0] + dx * r, C[1] + dy * r, C[2] + dz * r); r -= d * .8; if (abs(d) < 1e-5) break; } const x = C[0] + dx * r, y = C[1] + dy * r, z = C[2] + dz * r; pos.push(x, y, z); let nx = sdf(x + e, y, z) - sdf(x - e, y, z), ny = sdf(x, y + e, z) - sdf(x, y - e, z), nz = sdf(x, y, z + e) - sdf(x, y, z - e); const l = hypot(nx, ny, nz) || 1; nor.push(nx / l, ny / l, nz / l); uv.push(z < -.02 ? .02 : (x + X0) / SP, z < -.02 ? .5 : (y - Y0) / SP); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  headG = new THREE.BufferGeometry(); headG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); headG.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); headG.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); headG.setIndex(ix); return headG;
}
/* ---------- the paint ---------- */
const bez = (p, t) => { const m = 1 - t; return [0, 1].map(i => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i]); };
const UP = [[-.047, -.007], [-.034, .038], [.022, .052], [.05, .008]], LO = [[.05, .008], [.036, -.037], [-.024, -.041], [-.047, -.007]];
function paint(L, mode) {
  const S = 1024, v = document.createElement('canvas'); v.width = v.height = S; const g = v.getContext('2d'); g.fillStyle = L.skin; g.fillRect(0, 0, S, S); g.setTransform(S / SP, 0, 0, -S / SP, X0 * S / SP, (Y0 + SP) * S / SP); g.lineCap = g.lineJoin = 'round';
  const soft = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, c + round(a * 255 * (1 - ss(0, 1, i / 6))).toString(16).padStart(2, '0')); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  // soft color: cheeks, nose tip, eyelids, chin, a glow on the forehead
  for (const s of [-1, 1]) { soft(s * .118, .148, .072, .055, L.blush, L.bl ?? .62); soft(s * .085, .27, .07, .03, L.shade, .34); soft(s * .083, .186, .05, .016, L.shade, .22); } soft(0, .158, .034, .024, L.blush, .3); soft(0, .34, .11, .08, '#ffffff', .1); soft(0, .062, .05, .024, '#ffffff', .09); soft(0, .083, .034, .009, L.shade, .4);
  // nose: a touch of light on the tip, two soft nostrils
  soft(-.003, .1655, .009, .0075, '#ffffff', .55); for (const s of [-1, 1]) soft(s * .0088, .1455, .0062, .0036, L.line, .55);
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * .0855, .2215); g.scale(s * 1.2, 1.2); const path = (P, f) => { f ? g.moveTo(...P[0]) : g.lineTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); };
    const shut = mode === 'blink', U = shut ? [[-.047, -.012], [-.028, -.034], [.024, -.034], [.05, .0]] : UP;
    if (!shut) {
      g.save(); g.beginPath(); path(UP, 1); path(LO); g.closePath(); g.fillStyle = '#fdfaf6'; g.fill(); g.clip();
      const ix = -.001 - s * .001, iy = .001, R = .0325; let q = g.createRadialGradient(ix, iy, R * .3, ix, iy, R); q.addColorStop(0, L.iris[0]); q.addColorStop(.62, L.iris[1]); q.addColorStop(.86, L.iris[0]); q.addColorStop(1, '#1a0f0a'); g.fillStyle = q; g.beginPath(); g.arc(ix, iy, R, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(ix, iy, R * .92, 0, 7); g.clip(); g.lineWidth = .0006; const r = rng(7); for (let i = 0; i < 90; i++) { const a = r() * 7; g.strokeStyle = r() < .5 ? L.iris[2] + '66' : '#1a0f0a44'; g.beginPath(); g.moveTo(ix + cos(a) * R * .5, iy + sin(a) * R * .5); g.lineTo(ix + cos(a) * R * .88, iy + sin(a) * R * .88); g.stroke(); } soft(ix, iy - R * .62, R * .8, R * .5, L.iris[2], .85); g.restore();
      g.fillStyle = '#0d0706'; g.beginPath(); g.arc(ix, iy, R * .5, 0, 7); g.fill(); soft(0, .034, .06, .026, '#3a2218', .5);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix + s * .0115, iy + .0125, .0082, .0092, 0, 0, 7); g.fill(); g.globalAlpha = .75; g.beginPath(); g.arc(ix - s * .011, iy - .0125, .0036, 0, 7); g.fill(); g.restore();
      g.strokeStyle = L.line + '88'; g.lineWidth = .0014; g.beginPath(); path(LO, 1); g.stroke(); g.strokeStyle = L.line + '66'; g.lineWidth = .0018; g.beginPath(); g.moveTo(-.04, .012); g.bezierCurveTo(-.024, .049, .024, .062, .053, .024); g.stroke();
    }
    // lash line, thick in the middle and winged at the corner, then the lashes
    g.fillStyle = '#1b100d'; g.beginPath(); const n = 26, A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, p = bez(U, t), w = .0012 + .0058 * sin(PI * min(1, t * .62 + .06)) * L.lash; A.push(p); B.push([p[0] + (t - .4) * .004, p[1] + (shut ? -w * .7 : w)]); } A.push([.059, .0165 - (shut ? .02 : 0)]); [...A, ...B.reverse()].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
    for (let i = 0; i < 9; i++) { const t = .2 + i * .1, p = bez(U, min(1, t)), l = (.008 + .012 * ss(.15, .95, t)) * L.lash, a = shut ? -PI / 2 + (t - .45) * 1.25 : mix(2.0, .42, t), c = cos(a), d = sin(a), bx = p[0], by = p[1] + (shut ? -.002 : .003), k = shut ? -.28 : .3; g.beginPath(); g.moveTo(bx - d * .0016, by + c * .0016); g.quadraticCurveTo(bx + c * l * .6, by + d * l * .45, bx + c * l - d * l * k * .3, by + d * l + abs(c) * l * k); g.quadraticCurveTo(bx + c * l * .7, by + d * l * .3, bx + d * .0016, by - c * .0016); g.fill(); }
    if (!shut) for (let i = 0; i < 5; i++) { const p = bez(LO, .12 + i * .09); g.strokeStyle = '#1b100d99'; g.lineWidth = .0009; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + .0035, p[1] - .0055); g.stroke(); }
    g.restore();
    // brows, drawn hair by hair over a soft base
    const BW = [[.04, .3], [.066, .3165], [.104, .3215], [.144, .298]], r = rng(11); const bw = t => L.brow * (.42 + .58 * sin(PI * min(1, t * .74 + .2))) * (t > .7 ? 1 - (t - .7) * 2.7 : 1); g.fillStyle = L.brows; for (const [k, a] of [[1.25, .28], [1, .45], [.72, .7]]) { g.globalAlpha = a; g.beginPath(); for (let q = 0; q < 2; q++) for (let i = 0; i <= 24; i++) { const t = q ? 1 - i / 24 : i / 24, b = bez(BW, t); g.lineTo(s * b[0], b[1] + (q ? -.5 : .5) * bw(t) * k); } g.fill(); } g.globalAlpha = 1;
    for (let i = 0; i < 90; i++) { const t = r(), b = bez(BW, t), o = (r() - .5) * bw(t) * .9, a = mix(1.05, -.4, t); g.strokeStyle = L.brows + 'aa'; g.lineWidth = .001; g.beginPath(); g.moveTo(s * b[0], b[1] + o); g.lineTo(s * (b[0] + cos(a) * .005), b[1] + o + sin(a) * .0042); g.stroke(); }
  }
  // the mouth
  const my = .1, w = L.grin ? .047 : .043;
  if (mode === 'talk' || L.grin) {
    const h = mode === 'talk' ? .026 : .02; g.fillStyle = L.lip; g.beginPath(); g.moveTo(-w, my + .0115); g.bezierCurveTo(-w * .5, my + .0105, -w * .22, my + .013, 0, my + .0085); g.bezierCurveTo(w * .22, my + .013, w * .5, my + .0105, w, my + .0115); g.bezierCurveTo(w * .62, my - h - .009, -w * .62, my - h - .009, -w, my + .0115); g.fill();
    g.save(); g.beginPath(); g.moveTo(-w * .86, my + .0075); g.quadraticCurveTo(0, my - .0015, w * .86, my + .0075); g.bezierCurveTo(w * .52, my - h * .86, -w * .52, my - h * .86, -w * .86, my + .0075); g.fillStyle = '#6a1f28'; g.fill(); g.clip(); g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(-w, my + .02); g.lineTo(w, my + .02); g.lineTo(w * .8, my - .001); g.quadraticCurveTo(0, my - (mode === 'talk' ? .012 : .0145), -w * .8, my - .001); g.fill(); g.strokeStyle = '#d8cfc8'; g.lineWidth = .0005; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * .0092, my + .01); g.lineTo(i * .0089, my - .013); g.stroke(); } if (mode === 'talk') soft(0, my - .018, .02, .009, '#e8747c', .9); g.restore(); soft(0, my - h * .86 - .001, .014, .003, '#ffffff', .4);
  } else {
    g.fillStyle = L.lip; g.beginPath(); g.moveTo(-w, my + .0085); g.bezierCurveTo(-w * .55, my + .0065, -w * .26, my + .0098, 0, my + .0058); g.bezierCurveTo(w * .26, my + .0098, w * .55, my + .0065, w, my + .0085); g.bezierCurveTo(w * .55, my - .0125, -w * .55, my - .0125, -w, my + .0085); g.fill(); g.strokeStyle = L.lipd; g.lineWidth = .0017; g.beginPath(); g.moveTo(-w - .002, my + .0105); g.bezierCurveTo(-w * .6, my - .0005, -w * .25, my + .0015, 0, my + .0002); g.bezierCurveTo(w * .25, my + .0015, w * .6, my - .0005, w + .002, my + .0105); g.stroke(); soft(0, my - .0048, .013, .0024, '#ffffff', .4);
  } for (const s of [-1, 1]) soft(s * (w + .004), my + .0095, .008, .008, L.shade, .5);
  if (L.freck) { const r = rng(5); g.fillStyle = L.line; for (let i = 0; i < 16; i++) { g.globalAlpha = .16 + r() * .16; g.beginPath(); g.arc((r() - .5) * .17, .163 + (r() - .5) * .034, .0011 + r() * .0009, 0, 7); g.fill(); } g.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* ---------- the hair: sheets that start at the part, wrap the head and hang ---------- */
function strands(L) {
  const W = 512, H = 1024, v = document.createElement('canvas'); v.width = W; v.height = H; const g = v.getContext('2d'), q = g.createLinearGradient(0, 0, 0, H); L.hair.forEach((c, i) => q.addColorStop(i / (L.hair.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, W, H); const r = rng(L.seed || 3);
  for (let i = 0; i < 900; i++) { const x = r() * W, l = r() < .52, a = .06 + r() * .2, d = (r() - .5) * 26, y0 = r() * H * .5 - 100, y1 = y0 + H * (.35 + r() * .8); g.strokeStyle = l ? L.hi : '#120a08'; g.globalAlpha = a; g.lineWidth = .7 + r() * 2.4; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + d, y0 + (y1 - y0) * .33, x - d, y0 + (y1 - y0) * .66, x + d * .4, y1); g.stroke(); }
  g.globalAlpha = 1; const b = g.createLinearGradient(0, H * .1, 0, H * .36); b.addColorStop(0, L.hi + '00'); b.addColorStop(.5, L.hi + '55'); b.addColorStop(1, L.hi + '00'); g.fillStyle = b; g.fillRect(0, H * .1, W, H * .3); const t = new THREE.CanvasTexture(v); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function sheet(L, s, c0, c1, layer) { // s: side, c: 0 at the face to 1 at the back
  const N = 40, M = 56, pos = [], uv = [], ix = [], px = L.part, top = .28, front = c1 < .6;
  for (let i = 0; i <= N; i++) { const f = i / N, c = mix(c0, c1, f), rt = ss(0, 1, c), edge = Math.pow(sin(PI * cl(f, .0, 1)), .5), A = new THREE.Vector3(px * (1 - rt * .7), 1, .0), ra = mix(1.02, -.72, Math.pow(c, .8)); A.set(px * (1 - c * .6) / .22, cos(ra), sin(ra)).normalize(); const ph = mix(L.face, 3.2, Math.pow(c, .9)), B = new THREE.Vector3(s * sin(ph), 0, cos(ph)), an = A.angleTo(B), lk = sin(c * 46 + s * 2 + layer) * .0036 + sin(c * 21 + 1) * .0042, tip = L.len + sin(c * 33 + s) * .018 + (front ? f * .02 : 0) - layer * .02;
    for (let j = 0; j <= M; j++) { const u = j / M, k = .36; let x, y, z; const off = .017 + layer * -.006 + lk * ss(.04, .3, u) + .011 * edge * ss(0, .25, u);
      if (u < k) { const t = u / k, a = Math.sin((1 - t) * an) / sin(an), b = Math.sin(t * an) / sin(an), R = .2 + off; x = (A.x * a + B.x * b) * (R + .003); y = top + (A.y * a + B.y * b) * (R + .004); z = -.012 + (A.z * a + B.z * b) * (R + .002); }
      else { const t = (u - k) / (1 - k), R = .2 + off; y = mix(top, tip, t); const x1 = B.x * (R + .003), z1 = -.012 + B.z * (R + .002); let nx, nz; if (front) { nx = s * mix(.108, .2, f) * (1 + off); nz = mix(.172, .1, f * f) + off * .5; } else { nx = s * mix(.2, .0, ss(0, 1, f)); nz = mix(-.13, -.195, ss(0, .5, f)) - off; } const w = ss(.12, .72, t), bow = sin(PI * cl(t * 1.5)) * .012; x = mix(x1 * (1 - .03 * sin(PI * cl(t * 2))), nx, w) + s * bow; z = mix(z1, nz, w); const tp = ss(.8, 1, t) * .5; x = mix(x, s * (front ? .155 : .1), tp * (front ? .55 : .25)); }
      pos.push(x, y, z); uv.push(c * 2.2 + (s > 0 ? .37 : 0) + layer * .21, 1 - u); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (s < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; G.setIndex(ix); G.computeVertexNormals(); return G;
}
/* ---------- who they are ---------- */
export const DOLLS = {
  caro: { skin: '#f8d3b8', shade: '#cf8a6c', blush: '#f0705e', bl: .6, line: '#6b3524', iris: ['#2c1610', '#5e3019', '#b0683a'], lash: 1, brow: .0125, brows: '#33201a', lip: '#d9786c', lipd: '#8e3a35', freck: 1, hair: ['#2a1e1b', '#3a2a25', '#4a362f', '#5d453a'], hi: '#a88a74', part: .05, face: .93, len: -.27, seed: 3 },
  fifi: { skin: '#f3c8a8', shade: '#c47e60', blush: '#ee6a5e', bl: .5, line: '#5f2c1f', iris: ['#1d0f0b', '#40210f', '#8c5530'], lash: 1.3, brow: .0108, brows: '#3f281d', lip: '#d2606a', lipd: '#8a2f3c', grin: 1, hair: ['#35251f', '#50392d', '#74543f', '#a07c5c'], hi: '#d9b48c', part: .008, face: .97, len: -.4, seed: 9, hoops: 1 } };
const made = {};
export function doll(k) {
  const L = DOLLS[k], K = made[k] ||= { tex: { open: paint(L, 'open'), blink: paint(L, 'blink'), talk: paint(L, 'talk') }, hair: new THREE.MeshStandardMaterial({ map: strands(L), roughness: .5, side: THREE.DoubleSide }), hg: [-1, 1].flatMap(s => [sheet(L, s, .36, 1.02, 0), sheet(L, s, 0, .44, 0), sheet(L, s, .05, .5, 1)]) };
  const g = new THREE.Group(), sk = new THREE.MeshStandardMaterial({ map: K.tex.open, roughness: .58, emissive: '#ffffff', emissiveMap: K.tex.open, emissiveIntensity: .2 }), sm = new THREE.MeshStandardMaterial({ color: L.skin, roughness: .62, emissive: L.skin, emissiveIntensity: .12 }), dk = new THREE.MeshStandardMaterial({ color: L.hair[0], roughness: .8 }), add = (G, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(G, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  add(headGeo(), sk); add(new THREE.CylinderGeometry(.05, .064, .22, 28), sm, 0, -.005, -.006); for (const h of K.hg) add(h, K.hair); // skin, neck, hair
  const cap = add(new THREE.SphereGeometry(.2, 40, 28), dk, 0, .285, -.05); cap.scale.set(1, 1, .99); for (const s of [-1, 1]) { const e = add(new THREE.SphereGeometry(.03, 18, 14), sm, s * .194, .2, .01); e.scale.set(.5, 1.15, .8); }
  if (L.hoops) { const m = new THREE.MeshStandardMaterial({ color: '#f0c050', roughness: .25, metalness: .3 }); for (const s of [-1, 1]) add(new THREE.TorusGeometry(.03, .0032, 10, 36), m, s * .2, .115, .085).rotation.y = s * .5; }
  g.matrixAutoUpdate = false; g.userData.face = f => { const t = K.tex[f]; if (sk.map !== t) { sk.map = sk.emissiveMap = t; } }; return g;
}
// a picture of the face for menus, drawn once
const pics = {};
export function dollPic(k, R) { if (pics[k]) return pics[k]; const S = 320, sc = new THREE.Scene(), d = doll(k), c = new THREE.PerspectiveCamera(24, 1, .1, 9), rt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }); d.matrix.identity(); sc.add(d, new THREE.HemisphereLight('#ffffff', '#e8c8b0', 2.2)); const l = new THREE.DirectionalLight('#fff4e4', 2.2); l.position.set(.8, 1.4, 2); sc.add(l); c.position.set(.12, .27, 1.38); c.lookAt(0, .205, 0); const old = R.getRenderTarget(), ca = R.getClearAlpha(), cc = R.getClearColor(new THREE.Color()); R.setRenderTarget(rt); R.setClearColor('#ffe3ae', 1); R.clear(); R.render(sc, c); const b = new Uint8Array(S * S * 4); R.readRenderTargetPixels(rt, 0, 0, S, S, b); R.setRenderTarget(old); R.setClearColor(cc, ca); rt.dispose();
  const v = document.createElement('canvas'); v.width = v.height = S; const g = v.getContext('2d'), I = g.createImageData(S, S), e = x => { x /= 255; return 255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055); }; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = (y * S + x) * 4, o = ((S - 1 - y) * S + x) * 4; for (let i = 0; i < 3; i++) I.data[a + i] = e(b[o + i]); I.data[a + 3] = 255; } g.putImageData(I, 0, 0); return pics[k] = v.toDataURL('image/png'); }
