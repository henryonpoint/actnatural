// Looking through your own eyes. On and off with X, a button, or the menu.
import { G, P, cam, gator, clamp, wrap, damp, toast, save, axis } from './main.js';
const { sin, cos, min, max, abs, hypot } = Math; let bob = 0, y = 0, was = false;
export const eyes = () => !!G.eyes && !G.slide && !G.chair && !G.golf && !G.wheel && !G.crane && !G.sport && !P.doing && !P.lamp && !P.hide && !P.ride && !(P.net > 0) && !(G.ski?.crash > 0) && !(G.skate?.crash > 0) && !['title', 'mini'].includes(G.state) && G.back !== 'title';
export function toggleEyes() { if (G.slide?.swap) return G.slide.swap(); G.eyes = G.eyes ? 0 : 1; save(); toast(G.eyes ? 'You are looking through your own eyes. They are great eyes.' : 'Back to looking at the back of your own head.'); label(); }
const btns = []; export const viewButton = b => { btns.push(b); label(); }; const label = () => { for (const b of btns) b.textContent = G.eyes ? 'View: your eyes' : 'View: behind you'; }; export const viewLabel = label;
// puts the camera behind the eyes. Returns false when the normal camera should do it
export function eyeCam(dt, yaw, pitch) {
  if (!eyes()) { if (was) { was = false; cam.near = .3; cam.updateProjectionMatrix(); } return false; } if (!was) { was = true; y = 0; cam.near = .12; cam.updateProjectionMatrix(); }
  const c = P.car, k = gator.HX.size[1], sp = hypot(P.vx, P.vz), shake = (G.shake || 0) * .18, j = () => (Math.random() - .5) * shake, cp = cos(pitch), dx = sin(yaw) * cp, dz = cos(yaw) * cp; let x, z, h;
  if (c) { const S = c.S, f = sin(c.h), q = cos(c.h), open = S.bike || S.kart || S.ski || S.boat, a = open ? S.boat && !S.ski ? .3 : .1 : S.fly ? S.L * .5 : S.box ? S.L * .5 + .1 : (S.zc || 0) + (S.cl || 2) * .5 + .55, u = open ? S.kart ? 1.35 : 1.75 : S.fly ? 1.5 : S.box ? 1.9 : S.hb + .5; x = c.x + f * a; z = c.z + q * a; h = c.y + u + sin(G.t * 34) * min(.012, sp * .0006); }
  else { bob += dt * sp * 1.55; const e = (P.swim ? .95 : P.crawl ? .78 : P.sneak ? 1.12 : 1.62) * k; y = y ? damp(y, e, 12, dt) : e; x = P.x + sin(P.h) * .12; z = P.z + cos(P.h) * .12; h = P.y + y + (P.on && !P.swim && !G.ski && !G.skate ? sin(bob * 2) * min(.05, sp * .006) : 0); if (!G.ski && !G.skate) P.h += wrap(yaw - P.h) * min(1, dt * 18); }
  G.shake = max(0, (G.shake || 0) - dt * 1.1); cam.position.set(x + j(), h + j(), z + j()); cam.lookAt(x + dx * 5, h - sin(pitch) * 5, z + dz * 5); if (!c) gator.root.visible = false; else gator.root.visible = false; const fv = (c ? 74 + min(14, sp * .3) : P.run ? 78 : 70) + (cam.aspect < 1 ? 8 : 0); if (abs(cam.fov - fv) > .05) { cam.fov = damp(cam.fov, fv, 6, dt); cam.updateProjectionMatrix(); } return true;
}
