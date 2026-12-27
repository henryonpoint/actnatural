// The people chasing you do not give up easily. They remember where you went, spread out, search the streets, call for backup, and at three stars somebody brings a helicopter.
import * as THREE from 'three';
import { G, P, cars, crowd, scene, toast, wrap, PK, rr } from './main.js';
import { groundH, baseH } from './city.js';
import { makeCar } from './models.js';
import { S as SFX } from './audio.js';
const { sin, cos, abs, min, max, hypot, random, atan2, PI } = Math;
/* ---------- how long they keep looking once they cannot see you ---------- */
export const searchT = () => (G.law ? 30 : 24) + G.heat * 8, SEE = { van: () => 48 + G.heat * 3, foot: () => 26 + G.heat * 2 };
export const onFoot = () => crowd.list.filter(p => p.role === 'agent' && !p.post && !p.raid && !p.bye).length;
// where this one is heading: at you, to where you were last seen, or somewhere around there to look
export function target(o, r0) {
  if (G.seen) { o.look2 = null; return P; } if (G.unseen < 1.5 + G.heat * .5 || !G.last) return G.last || P; // they saw which way you ran
  const q = o.look2; if (!q || G.t > q.t || hypot(q.x - o.x, q.z - o.z) < (r0 > 20 ? 9 : 2)) { const a = random() * 6.28, r = rr(.3, 1) * min(r0, 8 + G.unseen * (r0 > 20 ? 2.2 : 1)), k = P.in ? 0 : .3 + G.heat * .05; o.look2 = { x: G.last.x + (P.x - G.last.x) * k + cos(a) * r, z: G.last.z + (P.z - G.last.z) * k + sin(a) * r, t: G.t + rr(5, 9) }; } return o.look2;
}
/* ---------- the helicopter ---------- */
let H = null, beam = null, spot = null;
const covered = () => groundH(P.x, P.z, P.y + 60) > P.y + 1.9; // a roof, an awning, a bridge
export const heliSees = () => !!H && H.on > 1 && !P.in && !P.hide && !P.dead && !covered() && hypot(H.lx - P.x, H.lz - P.z) < 6.2;
function build() { H = { g: makeCar('heli', G.law ? '#27396f' : '#f7f3ea'), x: P.x + 130, z: P.z - 90, h: 0, r: 0, on: 0, lx: P.x + 40, lz: P.z - 30, law: G.law }; H.y = baseH(P.x, P.z) + 40; H.g.traverse(m => { m.castShadow = false; }); scene.add(H.g); if (!beam) { const m = o => new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); beam = new THREE.Mesh(new THREE.CylinderGeometry(.05, 1, 1, 28, 1, true).translate(0, -.5, 0), m(.13)); spot = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-PI / 2), m(.34)); spot.material.polygonOffset = true; spot.material.polygonOffsetFactor = -3; beam.renderOrder = spot.renderOrder = 5; } scene.add(beam, spot); SFX.alert(); toast(G.law ? 'A police helicopter! Get under something!' : 'Critter Control has a HELICOPTER? Get under something!', 1); }
const land = () => { if (!H) return; scene.remove(H.g, beam, spot); H = null; }, up = new THREE.Vector3(0, -1, 0), dir = new THREE.Vector3();
function heli(dt) {
  const want = G.heat >= 3 && !G.mission && !P.in && !G.co && abs(P.x) < 1100 && P.z > -1500 && P.z < 1500 && !(P.car && P.car.S.fly); if (!H) { if (want && (G.heliT = (G.heliT || 0) + dt) > 4) { G.heliT = 0; build(); } return; }
  const gone = !G.heat || (!want && !P.in); H.on += gone ? -dt : dt; if (gone && H.on > 1) H.on = 1; const T = gone ? { x: H.x + sin(H.h) * 90, z: H.z + cos(H.h) * 90 } : target(H, 45), v = G.seen && !gone ? (P.car ? 27 : 12.4 + G.heat * .3) : 11, dx = T.x - H.lx, dz = T.z - H.lz, d = hypot(dx, dz), m = min(d, v * dt); if (d > .01) { H.lx += dx / d * m; H.lz += dz / d * m; }
  const a = G.t * .35, X = gone ? T.x : H.lx + cos(a) * 15, Z = gone ? T.z : H.lz + sin(a) * 15, ex = X - H.x, ez = Z - H.z, e = hypot(ex, ez), s = min(e, (gone ? 26 : max(14, e * 1.1)) * dt); if (e > .01) { H.x += ex / e * s; H.z += ez / e * s; } const vv = s / max(dt, .001); H.h += wrap(atan2(gone ? ex : H.lx - H.x, gone ? ez : H.lz - H.z) - H.h) * min(1, dt * 2); const base = max(baseH(H.x, H.z), groundH(H.x, H.z, 200)), Y = max(baseH(H.lx, H.lz) + 34, base + 12) + (gone ? 40 : 0); H.y += (Y - H.y) * min(1, dt * (Y > H.y ? 2.4 : .6)); H.r += dt * 26;
  const u = H.g.userData; H.g.position.set(H.x, H.y, H.z); H.g.rotation.set(min(.3, vv * .012), H.h, 0, 'YXZ'); if (u.rotor) u.rotor.rotation.y = H.r; if (u.tail) u.tail.rotation.x = H.r * 1.7; const gy = groundH(H.lx, H.lz, 200), see = G.seen && heliSees(), on = H.on > .8 && !gone; beam.visible = spot.visible = on; if (on) { dir.set(H.lx - H.x, gy - H.y, H.lz - H.z); const L = dir.length(); beam.position.set(H.x, H.y, H.z); beam.quaternion.setFromUnitVectors(up, dir.normalize()); beam.scale.set(6, L, 6); spot.position.set(H.lx, gy + .08, H.lz); spot.scale.setScalar(6.2); const c = see ? '#ff7a5a' : '#fff3b0'; beam.material.color.set(c); spot.material.color.set(c); }
  const q = hypot(H.x - P.x, H.y - P.y, H.z - P.z); if ((H.sn = (H.sn || 0) - dt) < 0 && q < 90 && !P.in) { H.sn = .11; SFX.rotor?.((1 - q / 90) * .5); } if (gone && H.on < -7 || q > 400) land();
}
/* ---------- the longer they can see you, the more of them come ---------- */
let was = 0, seenT = 0, told = 0; export function huntTick(dt) {
  heli(dt); if (!G.heat) { seenT = was = 0; return; } if (P.in) { was = 0; return; } if (G.seen) { was = 1; if (!G.mission && !G.co && !G.lockHeat && !P.net && (seenT += dt) > 22 + G.heat * 8) { seenT = 0; if (G.heat < (G.law ? 5 : 4)) { G.heat++; SFX.alert(); toast(PK(G.law ? ['"We need more cars over here!"', '"Requesting backup! Yes, for the one with the tail!"'] : ['"Send more vans! And a bigger net!"', '"All units! It is a BIG one!"']), 1); } } }
  else if (was && G.unseen > 2.2) { was = 0; if (!(told > G.t)) { told = G.t + 14; toast(PK(['They lost sight of you. Now they are searching. Stay hidden!', '"Spread out! He cannot be far!"', '"Check the alleys! Check the dumpsters!"'])); } }
}
export const heliNow = () => H && ({ x: H.x, y: H.y, z: H.z, lx: H.lx, lz: H.lz, on: H.on });
