// Fireworks you buy, set down, light and run away from.
import * as THREE from 'three';
import { G, P, scene, crowd, toast, save, burst, yaw, PK, rr, clamp, cam } from './main.js';
import { S as SFX } from './audio.js';
import { groundH, WATER } from './city.js';
import { itemMesh } from './items.js';
import { tellFw } from './crew.js';
const { sin, cos, PI, random, hypot, sqrt, exp, max, min, abs, floor } = Math, N = 9000, HOT = ['#ff4b5c', '#ffc53d', '#4ce0b8', '#5aa8ff', '#c77dff', '#ff8fd0', '#ffffff'];
export const FW = { fwspark: 'fountain', fwbee: 'bee', fwcandle: 'candle', fwrocket: 'rocket', fwheart: 'heart', fwsmile: 'smile', fwpop: 'pop', fwgator: 'gator', fwfinale: 'finale' };
/* ---------- a few thousand glowing dots ---------- */
let pts = null, A = null, head = 0, live = 0; const C = new THREE.Color();
function mk() {
  const g = new THREE.BufferGeometry(), at = (n, k) => { const q = new THREE.BufferAttribute(new Float32Array(N * k), k); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); return q; }; A = { p: at('position', 3), c: at('col', 4), s: at('sz', 1), v: new Float32Array(N * 3), t: new Float32Array(N), T: new Float32Array(N), g: new Float32Array(N), d: new Float32Array(N), z: new Float32Array(N), f: new Uint8Array(N) };
  pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 900 } }, vertexShader: 'uniform float h;attribute vec4 col;attribute float sz;varying vec4 v;void main(){v=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sz*h*1.9/max(1.,-m.z);}', fragmentShader: 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=smoothstep(.5,.36,d)+.5*(1.-smoothstep(.1,1.,d));gl_FragColor=vec4(mix(v.rgb,vec3(1.),smoothstep(.38,0.,d)*.8),v.a*min(1.,k));\n#include <colorspace_fragment>\n}' })); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
}
function dot(x, y, z, vx, vy, vz, c, t = 1.6, s = .5, g = 5, d = 1.1, f = 0) { if (!pts) mk(); const i = head = (head + 1) % N; A.p.array.set([x, y, z], i * 3); A.v.set([vx, vy, vz], i * 3); C.set(c); A.c.array.set([C.r, C.g, C.b, 1], i * 4); A.t[i] = A.T[i] = t; A.z[i] = s; A.g[i] = g; A.d[i] = d; A.f[i] = f; live = 1; }
const near = (x, z) => 1 - clamp(hypot(P.x - x, P.z - z) / 160, 0, 1);
/* ---------- the shapes in the sky ---------- */
const HEART = t => [16 * sin(t) ** 3 / 16, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 15];
function picture(k) { // [x, y, color] dots, about one unit across
  const L = [], ring = (x, y, r, n, c, a = 0, b = PI * 2, sy = 1) => { for (let i = 0; i < n; i++) { const t = a + (b - a) * i / (n - 1 || 1); L.push([x + cos(t) * r, y + sin(t) * r * sy, c]); } };
  if (k === 'heart') { for (const s of [1, .78, .56]) for (let i = 0; i < 60 * s; i++) { const [x, y] = HEART(i / (60 * s) * PI * 2); L.push([x * s, y * s, s === 1 ? '#ff3f6e' : s > .6 ? '#ff8fb4' : '#ffffff']); } }
  if (k === 'smile') { ring(0, 0, 1, 74, '#ffd23f'); ring(-.35, .28, .1, 10, '#5aa8ff'); ring(.35, .28, .1, 10, '#5aa8ff'); ring(0, -.02, .6, 30, '#ff5b6e', PI * 1.12, PI * 1.88); }
  if (k === 'gator') { ring(-.42, .62, .24, 22, '#ffffff'); ring(.42, .62, .24, 22, '#ffffff'); ring(-.4, .62, .07, 7, '#ffc53d'); ring(.44, .62, .07, 7, '#ffc53d'); ring(0, .1, .78, 34, '#5fe07a', .75, PI - .75); ring(0, -.3, 1, 46, '#5fe07a', PI, PI * 2, .55); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) L.push([s * (.62 + i * .042), .5 - i * .09, '#5fe07a']); for (let i = 0; i < 9; i++) { const x = -.8 + i * .2; for (let j = 0; j < 4; j++) { L.push([x + j * .025, -.3 - j * .055, '#fff']); L.push([x + .15 - j * .025, -.3 - j * .055, '#fff']); } } ring(-.14, .05, .05, 6, '#1f8a4a'); ring(.14, .05, .05, 6, '#1f8a4a'); }
  return L;
}
function shell(x, y, z, kind, cs, r = 1, face = yaw()) {
  const v = near(x, z); if (v > .02) { SFX.boom(); if (hypot(P.x - x, P.z - z) < 60) G.shake = max(G.shake || 0, .12); } const c = cs || [PK(HOT), PK(HOT)], P2 = picture(kind); dot(x, y, z, 0, 0, 0, c[0], .13, 6 * r, 0, 0);
  if (P2.length) { const a = cos(face), b = -sin(face); for (const [u, w, q] of P2) for (let j = 0; j < 2; j++) { const s = 21 * r * (1 - j * .05); dot(x, y, z, -u * s * a, w * s + 1.2, -u * s * b, q, rr(2.1, 2.7), .95, 2.2, 1.15); } return; }
  const n = 230 * r; for (let i = 0; i < n; i++) { const u = rr(-1, 1), a = random() * PI * 2, q = sqrt(1 - u * u), s = (i % 3 ? rr(20, 23) : rr(9, 12)) * r; dot(x, y, z, cos(a) * q * s, u * s + 1.5, sin(a) * q * s, c[i % 3 ? 0 : 1], rr(1.5, 2.5), .85, kind === 'willow' ? 7 : 4.5, kind === 'willow' ? .9 : 1.15, kind === 'pop' && i % 4 === 0 ? 1 : i % 3 === 0 ? 2 : i % 2 ? 3 : 0); }
}
/* ---------- things on the ground waiting to go off ---------- */
const lit = [], up = [], trail = []; const _q = new THREE.Vector3();
export function lightAt(k, x, y, z, theirs) { const m = itemMesh(k, 1.7); m.geometry.boundingBox || m.geometry.computeBoundingBox(); m.position.set(x, y - m.geometry.boundingBox.min.y * 1.7, z); scene.add(m); lit.push({ k, x, y, z, m, t: 2.4, on: 0, n: 0, theirs, face: yaw(), a: 0 }); SFX.spray(); }
export const canLight = () => P.in ? 'Not indoors! You promised Leo. You pinky promised.' : P.car || G.skate ? 'Stop moving first. Fire and wheels do not mix.' : P.swim ? 'Wet fireworks are just sticks.' : !P.on ? 'Feet on the ground first.' : lit.length > 5 ? 'One thing at a time! Let those finish.' : '';
export function light(k, i) { // from the backpack
  const no = canLight(); if (no) { toast(no, 1); return; } const f = P.h, x = P.x + sin(f) * 2.2, z = P.z + cos(f) * 2.2, y = groundH(x, z, P.y, .6); if (y < WATER - .3 || abs(y - P.y) > 1) { toast('Find a flat, dry spot.', 1); return; } if (i >= 0) G.snacks.splice(i, 1); lightAt(k, x, y, z); tellFw(k, x, y, z); G.lit = (G.lit || 0) + 1; toast(PK(['Fuse is lit. Now BACK UP. More. More.', 'Light it, then run. That is the whole rule.', 'It is hissing. Step back, step back, STEP BACK!'])); save();
}
const rocket = (q, kind, cs, h = rr(30, 38), r = 1) => { up.push({ x: q.x, y: q.y + .6, z: q.z, vx: rr(-1.6, 1.6), vz: rr(-1.6, 1.6), t: rr(.95, 1.15), h, y0: q.y + .6, u: 0, kind, cs, r, face: q.face }); if (near(q.x, q.z) > .05) SFX.whip(); };
function look(q, n = 34) { let w = 0; for (const p of crowd.list) if (!p.role && !p.kidnap && p.st !== 'flee' && hypot(p.x - q.x, p.z - q.z) < n) { p.st = 'photo'; p.tm = 3.2; p.h = Math.atan2(q.x - p.x, q.z - p.z); w++; } return w; }
const DUR = { fountain: 6, bee: 5.5, candle: 6.4, rocket: .2, heart: .2, smile: .2, pop: .2, gator: .2, finale: 17 };
function burn(q, dt) { // true when it is spent
  const k = FW[q.k]; q.on += dt; const every = (s, f) => { if ((q.a -= dt) <= 0) { q.a += s; f(); } };
  if (k === 'fountain') { const w = min(1, q.on * 2) * min(1, (DUR.fountain - q.on) * 1.5); for (let i = 0; i < 5; i++) { const a = random() * 6.3, s = random() * 2.3; dot(q.x, q.y + .5, q.z, cos(a) * s, rr(7, 11) * (.4 + .6 * w), sin(a) * s, PK(['#ffe9a0', '#ffc53d', '#fff', PK(HOT)]), rr(.6, 1.1), .34, 12, .4); } every(.5, () => near(q.x, q.z) > .4 && SFX.spray()); }
  if (k === 'bee') { const r = q.on * .9 + .4, a = q.on * 9; q.m.position.set(q.x + cos(a) * r, q.y + .5 + abs(sin(q.on * 4)) * (.4 + q.on * .5), q.z + sin(a) * r); q.m.rotation.y = -a * 2; for (let i = 0; i < 3; i++) dot(q.m.position.x, q.m.position.y, q.m.position.z, rr(-1, 1), rr(-.5, 1.5), rr(-1, 1), PK(['#ffd23f', '#ffffff', '#ff8a2a']), rr(.5, .9), .45, 3, 1); every(.35, () => near(q.x, q.z) > .3 && SFX.blip(2.2)); if (q.on > DUR.bee - dt) { const o = q.m.position; for (let i = 0; i < 60; i++) { const a2 = random() * 6.3, u = rr(-1, 1); dot(o.x, o.y, o.z, cos(a2) * 6, u * 6, sin(a2) * 6, PK(HOT), .8, .4, 5, 1.6); } SFX.pop(); } }
  if (k === 'candle') { every(.75, () => { const c = HOT[q.n++ % 6]; up.push({ x: q.x, y: q.y + .9, z: q.z, vx: rr(-2, 2), vz: rr(-2, 2), t: .75, h: rr(13, 18), y0: q.y + .9, u: 0, kind: 'mini', cs: [c, '#fff'], r: .42, face: q.face }); near(q.x, q.z) > .1 && SFX.whip(); }); }
  if (k === 'finale') { every(q.on < 11 ? .42 : .2, () => { q.n++; if (q.on < 16) rocket({ ...q, x: q.x + rr(-1.5, 1.5) }, q.n % 9 === 4 ? 'heart' : q.n % 9 === 7 ? 'smile' : q.n === 26 ? 'gator' : PK(['ball', 'ball', 'willow', 'pop']), null, rr(22, 44), rr(.8, 1.15)); }); if (random() < dt * 40) dot(q.x, q.y + .7, q.z, rr(-2, 2), rr(6, 10), rr(-2, 2), PK(HOT), .8, .26, 12, .4); }
  if (!q.n && ['rocket', 'heart', 'smile', 'pop', 'gator'].includes(k)) { q.n = 1; rocket(q, k === 'rocket' ? 'ball' : k, k === 'pop' ? ['#ffc53d', '#fff'] : null, k === 'gator' ? 40 : undefined, k === 'gator' ? 1.35 : 1.1); }
  return q.on > DUR[k];
}
export function boomTick(dt) {
  for (let i = lit.length - 1; i >= 0; i--) { const q = lit[i]; if (q.t > 0) { q.t -= dt; for (let j = 0; j < 2; j++) dot(q.x, q.y + .75, q.z, rr(-1.6, 1.6), rr(.6, 2.6), rr(-1.6, 1.6), PK(['#ffe9a0', '#ff8a2a', '#fff']), .32, .16, 8, .6); q.m.rotation.z = sin(G.t * 40) * .03; if (q.t <= 0) { q.m.rotation.z = 0; if (!P.in && !P.car && hypot(P.x - q.x, P.z - q.z) < 1.9) { const a = Math.atan2(P.x - q.x, P.z - q.z); Object.assign(P, { stun: .6, vx: sin(a) * 9, vz: cos(a) * 9, vy: 6, on: false }); burst(P.x, P.y + 1.6, P.z, 20, ['#4a4458', '#8a8598'], .22, 2, 2, -1); SFX.slap(); toast('TOO CLOSE! Covered in soot. Next time, back way up.', 1); } if (['rocket', 'finale', 'gator'].includes(FW[q.k])) burst(q.x, q.y + .4, q.z, 14, ['#fff', '#cfd4da'], .3, 3, 1, -.5); } continue; }
    if (burn(q, dt)) { q.m.removeFromParent(); lit.splice(i, 1); if (!q.theirs && FW[q.k] === 'finale') { const w = look(q, 60), c = min(60, w * 6); if (c) { G.coins += c; SFX.win(); toast(`The whole block is cheering! They throw $${c}.`); save(); } else toast('Magnificent. Nobody saw it. You did.'); } else for (let j = 0; j < 5; j++) burst(q.x, q.y + .5, q.z, 1, ['#cfd4da'], .25, .4, .8, -1); } else if ((q.lk = (q.lk || 0) - dt) < 0) { q.lk = 1.2; look(q); } }
  for (let i = up.length - 1; i >= 0; i--) { const r = up[i]; r.u += dt / r.t; const e = 1 - (1 - r.u) ** 2, x = r.x + r.vx * r.u * 2, z = r.z + r.vz * r.u * 2, y = r.y0 + r.h * e; for (let j = 0; j < 2; j++) dot(x + rr(-.1, .1), y - j * .4, z + rr(-.1, .1), rr(-.4, .4), rr(-3, -1), rr(-.4, .4), r.kind === 'mini' ? r.cs[0] : PK(['#ffe9a0', '#ffb04a']), .42, r.kind === 'mini' ? .9 : .6, 2, .6); if (r.u >= 1) { up.splice(i, 1); shell(x, y, z, r.kind, r.cs, r.r, r.face); if (random() < .5) look({ x, z }, 46); } }
  if (!live) return; live = 0; const p = A.p.array, v = A.v, c = A.c.array; for (let i = 0; i < N; i++) { if (A.t[i] <= 0) { A.s.array[i] = 0; continue; } live = 1; A.t[i] -= dt; const j = i * 3, k = exp(-A.d[i] * dt); v[j] *= k; v[j + 1] = v[j + 1] * k - A.g[i] * dt; v[j + 2] *= k; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; const u = max(0, A.t[i] / A.T[i]), tw = A.f[i] === 2 && u < .5 ? .4 + random() * .6 : 1; c[i * 4 + 3] = min(1, u * 2.2) * tw; A.s.array[i] = A.z[i] * (.45 + .55 * u); if (A.f[i] === 3 && u > .35 && random() < dt * 24) { trail.push(p[j], p[j + 1], p[j + 2], c[i * 4], c[i * 4 + 1], c[i * 4 + 2]); } if (A.f[i] === 1 && A.t[i] <= 0) { for (let q = 0; q < 7; q++) dot(p[j], p[j + 1], p[j + 2], rr(-4, 4), rr(-4, 4), rr(-4, 4), PK(['#ffffff', '#ffd23f']), rr(.3, .6), .38, 3, 1.5); if (random() < .25) SFX.pop(); } }
  for (let i = 0; i < trail.length; i += 6) { dot(trail[i], trail[i + 1], trail[i + 2], 0, -.6, 0, '#fff', .5, .5, 1, .5); A.c.array.set([trail[i + 3], trail[i + 4], trail[i + 5]], head * 4); } trail.length = 0; pts.material.uniforms.h.value = G.R.domElement.height || 900;
  A.p.needsUpdate = A.c.needsUpdate = A.s.needsUpdate = true; pts.visible = !P.in;
}
export const fwBusy = () => lit.length + up.length;
