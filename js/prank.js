// Two bad ideas with great views: a laundry chute that is not for laundry, and a trampoline that is a little too good.
import * as THREE from 'three';
import { Geo, mats, groundH, pushOut } from './city.js';
import { S as SFX } from './audio.js';
import { G, P, scene, cam, toast, PK, burst, save, gator } from './main.js';
import { puff } from './play.js';
import { track, at, rideOn } from './far.js';
import { RX } from './rooms.js';
import { toW } from './ratz.js';
const { sin, cos, PI, min, max, random, hypot, floor, atan2 } = Math, GO = '#e8b23a', DK = '#1d2130', POP = ['#ff5b4a', '#ffc53d', '#4cc9b0', '#7a5bd0', '#ff8fb4', '#7aa8f0', '#8fcf62'];
export const EXIT = [41, 6, -14.6]; // where it spits you out: the front of the tower, right over the street
/* ---------- flying through the air without a plan ---------- */
export function fling(x1, y1, z1, up, T, land, first) {
  const x0 = P.x, y0 = P.y, z0 = P.z; let t = 0, puffT = 0; const h = atan2(x1 - x0, z1 - z0); P.doing = null; P.sneak = false; G.setCam(h, .3);
  G.slide = { lock: 1, still: 1, fling: 1, pose: 'whee', t: 0, cam: 8, ...(T > 3 ? { view() { const u = min(1, t / T), k = min(1, t / .5), d = 4.5 + 3 * k; cam.position.set(P.x - sin(h) * d, P.y + 1.8 + 7 * u * u, P.z - cos(h) * d); cam.lookAt(P.x, P.y + .9, P.z); } } : {}), step(R, dt) {
    t += dt; R.t += dt; const u = min(1, t / T), y = y0 + (y1 - y0) * u + 4 * up * u * (1 - u), vy = (y - P.y) / max(dt, .001); Object.assign(P, { x: x0 + (x1 - x0) * u, y, z: z0 + (z1 - z0) * u, vx: (x1 - x0) / T, vz: (z1 - z0) / T, vy: 0, on: false, mv: false, air: 0, glide: false, jb: 0 }); P.h += dt * (T > 3 ? 7 * (1 - u * .6) : 3); if ((puffT -= dt) < 0 && T > 3) { puffT = .06; puff(P.x, P.y + .4, P.z, '#ffffff', .12); }
    if (first && t > .7) { first(); first = null; } if (u < 1) return; G.slide = null; P.y = y1; P.vy = 3; P.vx *= .25; P.vz *= .25; P.on = false; SFX.land(); for (let i = 0; i < 16; i++) puff(P.x + cos(i * .39) * .8, P.y + .2, P.z + sin(i * .39) * .8, '#fff6e0', .5); burst(P.x, P.y + 1.8, P.z, 26, ['#ffd23f', '#fff', '#ffe88a'], .16, 4, 4); G.shake = min(.5, T * .08); P.stun = max(P.stun || 0, T > 3 ? 1.1 : .3); land && land(); } };
}
/* ---------- the trampoline ---------- */
// somewhere about a block away with nothing in the way: not water, not a roof, not through a building
function target() {
  for (let i = 0; i < 160; i++) { const a = random() * PI * 2, d = 85 + random() * 50, x = P.x + sin(a) * d, z = P.z + cos(a) * d, y = groundH(x, z, 2.5); if (y < -.2 || y > 1.2) continue; if (pushOut({ x, z }, 1.4, y + .3, y + 4)) continue; let ok = 1; for (let u = .7; u < 1 && ok; u += .015) { const q = [P.x + (x - P.x) * u, P.y + (y - P.y) * u + 4 * 75 * u * (1 - u), P.z + (z - P.z) * u]; if (pushOut({ x: q[0], z: q[2] }, .7, q[1], q[1] + 2)) ok = 0; } if (ok) return [x, y, z]; }
  return [32, .15, -1];
}
export function boing() {
  if (G.slide || P.car || P.net > 0) return; const [x, y, z] = target(); SFX.boing(); SFX.boing(); SFX.whoosh(1); G.shake = .5; burst(P.x, P.y + .3, P.z, 40, POP, .18, 8, 9); const first = !G.tramped; G.tramped = (G.tramped || 0) + 1;
  fling(x, y, z, 75, 7.2, () => { SFX.clank(); toast(PK(['THUD. You are a block away. You have so many questions.', 'You land in front of a pigeon. The pigeon rates it a nine.', 'Ten out of ten. Would not recommend. Would do again.', 'Somewhere up there, a butler is laughing.'])); if (first) { save(); setTimeout(() => toast('Now go back up and get a friend to try it.'), 3600); } }, () => { SFX.scream(1.2); toast(PK(['AAAAAAAAAAAAAAAH!', 'THIS IS NOT A NORMAL TRAMPOLINE!', 'You can see your house from here. You can see EVERY house from here.'])); });
}
export function trampoline(S, x, z) {
  const { b, c, act, R } = S; for (let i = 0; i < 8; i++) c(x + cos(i * PI / 4) * 1.62, 0, z + sin(i * PI / 4) * 1.62, .06, .55, '#c9d3dd'); S.a.add(new THREE.TorusGeometry(1.62, .13, 10, 40).rotateX(PI / 2), RX + x, .58, z, '#3f7fd5'); for (let i = 0; i < 12; i++) S.a.add(new THREE.TorusGeometry(1.62, .145, 8, 5, .2).rotateX(PI / 2).rotateY(i * PI / 6), RX + x, .58, z, '#ffd23f');
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .05, 40), new THREE.MeshToonMaterial({ color: DK })); m.position.set(RX + x, .56, z); m.receiveShadow = true; S.g.add(m); S.soft(x, z, 2.7, 2.7, .6); c(x - 1.9, 0, z + 1.5, .05, 1.5, '#c9d3dd'); const s = S.sign('Totally normal trampoline', x - 1.9, 1.5, z + 1.5, 1.9, .46, '#ffd23f', DK); s.position.y = 1.62; for (const q of [s.clone()]) { q.rotation.y = PI; q.position.z -= .06; b(x - 1.9, 1.38, z + 1.47, 1.95, .5, .04, '#ffd23f', .01); q.position.set(RX + x - 1.9, 1.62, z + 1.44); s.position.z = z + 1.5; S.g.add(q); }
  let v = 0, y = 0, armed = 0; R.tick.push(dt => { v += (-y * 260 - v * 7) * dt; y += v * dt; m.position.y = .56 + y; const l = S.loc(), on = !P.in && !G.slide && !P.car && hypot(l.x - x, l.z - z) < 1.45 && P.y > S.y + .4 && P.y < S.y + 1; if (on && P.on) { if ((armed += dt) > .06) { armed = 0; v = 9; boing(); } } else armed = 0; });
  act(x, z + 2.3, 1.5, 'Jump on the trampoline', () => { const [X, Z] = toW(S.k, x, z); P.x = X; P.z = Z; P.y = S.y + .62; P.on = true; v = 9; boing(); });
}
/* ---------- the laundry chute ---------- */
let T = null, tube = null; const line = () => T ||= (() => { const L = [], [ex, ey, ez] = EXIT, [x0, z0] = toW(2, -16.6, 15.6); L.push([x0, 110.2, z0], [x0, 104, z0 + .2], [x0 - 1.6, 97, z0 + 5]); const N = 26, a0 = atan2(12, -8), y0 = 91, y1 = 12; for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + u * PI * 5.4, r = 11 + sin(u * 9) * 1.6; L.push([32 + sin(a) * r, y0 + (y1 - y0) * u, -34 + cos(a) * r]); } L.push([ex - 1, ey + 1.6, -27], [ex, ey + .3, -20], [ex, ey, ez]); return track(L, 1.5); })();
function build() { // you only ever see it from the inside
  const V = [], C = [], I = [], N = 16, L = T.L, k = new THREE.Color(), f = new THREE.Vector3(), u = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), n = new THREE.Vector3(); s.set(1, 0, 0);
  L.forEach((p, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)]; f.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); s.addScaledVector(f, -s.dot(f)).normalize(); n.crossVectors(f, s).normalize(); const ring = i % 6 === 0, col = ring ? '#fff6c8' : POP[floor(i / 6) % 7]; for (let j = 0; j <= N; j++) { const q = j / N * PI * 2, c = cos(q) * 1.9, d = sin(q) * 1.9; V.push(p[0] + s.x * c + n.x * d, p[1] + s.y * c + n.y * d, p[2] + s.z * c + n.z * d); k.set(col); if (!ring) k.multiplyScalar(j % 4 < 2 ? .92 : .7); C.push(k.r, k.g, k.b); } });
  for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const flat = g.toNonIndexed(), Q = flat.attributes.color; g.dispose(); for (let i = 0; i < Q.count; i += 6) for (let j = 1; j < 6; j++) Q.setXYZ(i + j, Q.getX(i), Q.getY(i), Q.getZ(i)); const m = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); return m;
}
export function chute() {
  if (G.slide) return; line(); tube?.removeFromParent(); tube = build(); const hid = new Set(), lit = new Map(), glows = o => { if (!lit.has(o)) lit.set(o, !!o.getObjectByProperty('isLight', true)); return lit.get(o); }, hide = (q = scene) => { for (const o of q.children) if (o.visible && !o.isLight && !o.isCamera && o !== tube && o !== gator.root) { if (o.children.length && glows(o)) hide(o); else { o.visible = false; hid.add(o); } } }, before = scene.onBeforeRender, done = () => { scene.onBeforeRender = before; for (const o of hid) o.visible = true; if (tube) { tube.removeFromParent(); tube.geometry.dispose(); tube.material.dispose(); tube = null; } }; scene.onBeforeRender = () => hide(); /* walls, floors and the garage are all in the way of a good slide */ SFX.whoosh(1); setTimeout(() => SFX.scream(1.1), 350); let n = 0;
  rideOn({ T, speed: 12, lock: 1, pose: 'whee', fast: 1, tick(R, dt) { R.speed = min(36, R.speed + dt * 13); if (R.t > n) { n += .9; SFX.whoosh(.6); } }, off: done,
    view(R) { const s = R.s, a = at(T, max(0, s - 3.4)), b = at(T, min(T.len, s + 5)); cam.position.set(a[0], a[1] + .75, a[2]); cam.lookAt(b[0], b[1] + .5, b[2]); cam.fov !== 74 && (cam.fov = 74, cam.updateProjectionMatrix()); },
    end() { done(); cam.fov = 58; cam.updateProjectionMatrix(); P.x = EXIT[0]; P.y = EXIT[1]; P.z = EXIT[2] + 1; const x = EXIT[0] + (random() - .5) * 3, z = 1.2; P.h = 0; SFX.pop(); SFX.boing(); burst(P.x, P.y, P.z, 50, ['#fff', '#8fdcf2', '#ffd0e4'], .18, 6, 5); fling(x, groundH(x, z, 2.5), z, 4.5, 1.25, () => toast(PK(['Ptoo. Out on the street. Nobody saw where you came from.', 'You smell like clean socks.', 'The fastest way out of any party.'])));
    } });
}
export function hatch(S, x, z) {
  const { act, R } = S; S.a.add(new THREE.CylinderGeometry(1.02, 1.06, .1, 36), RX + x, .05, z, GO); S.a.add(new THREE.CylinderGeometry(.86, .86, .02, 36), RX + x, .108, z, '#0c0e16'); const g = new Geo(), lid = new THREE.Group(); g.add(new THREE.CylinderGeometry(.92, .92, .09, 36), 0, .05, .92, '#e9f1f2'); g.add(new THREE.TorusGeometry(.7, .04, 8, 36).rotateX(PI / 2), 0, .1, .92, GO); g.box(0, .1, 1.5, .5, .06, .09, GO); const k = new THREE.Mesh(g.build(), mats.plain); k.castShadow = true; lid.add(k); lid.position.set(RX + x, .1, z + .92); lid.rotation.y = PI; S.g.add(lid); const s = S.sign('Laundry', x, 2.4, z + 1.1, 1.8, .44, '#8fdcf2', DK); s.rotation.y = PI; s.position.set(RX + x, 1.9, z + .8);
  let t = 0, v = 0; R.tick.push(dt => { v += (t - v) * min(1, dt * 12); lid.rotation.x = -v * 1.75; if (t && !G.slide && (t += dt) > 3) t = 0; });
  act(x, z - 1.3, 1.5, 'Climb into the laundry chute', () => { if (S.shut()) return; t = 1; SFX.creak(1); const [X, Z] = toW(S.k, x, z); P.hold = .6; setTimeout(() => { if (R.dead || G.slide || P.in || G.sky !== R) return; P.x = X; P.z = Z; if (!G.chuted) { G.chuted = 1; toast('This is NOT for laundry.'); } chute(); }, 420); });
}
