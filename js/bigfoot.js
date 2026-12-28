// Monster trucks do not stop for cars. The tyres are taller than a bonnet, so they climb up, roll across and drop off the far side. Nothing gets squashed: the car underneath just waits, and complains.
import { G, P, cars, toast, PK } from './main.js';
import { puff } from './play.js';
import { S as SFX } from './audio.js';
import { upside, lying } from './flip.js';
const { sin, cos, abs, min, max, sqrt, atan, hypot } = Math;
export const big = c => c.S.lift > .5 && c.mode !== 'traffic' && c.mode !== 'parked' && !c.fl;
const small = o => !o.S.boat && !o.S.fly && !o.S.lift && o.S.hr < 2.75 && o.S.L < 8.5;
// how tall a car is at a spot measured from its own middle
function tall(o, a, b) { const S = o.S, hl = S.L / 2, ly = upside(o) ? lying(o) : null; if (abs(a) > hl || abs(b) > (ly ? ly.hw : S.W / 2)) return 0; if (ly) return ly.top; if (S.box) return S.hr; const d = abs(a - (S.zc || 0)) - (S.cl || 0) * .36; return d <= 0 ? S.hr : max(S.hb, S.hr - d * 1.1); }
const under = (c, o) => o.by === c && o.bt > G.t;
// two cars are touching: is one of them a monster truck going over the other?
export function rolls(a, b, nx, nz) { return one(a, b, nx, nz) || one(b, a, -nx, -nz); }
function one(c, o, nx, nz) {
  if (!big(c) || !small(o) || o.hit) return false; const go = c.vx * nx + c.vz * nz, come = -(o.vx * nx + o.vz * nz);
  if (!under(c, o) && !(c.y > o.y + .45) && !(go > .25 && go > come)) return false; // if the other one drives into a truck that is standing still, that is an ordinary bump
  if (!under(c, o)) hello(c, o); o.by = c; o.bt = G.t + .3; const q = .8; if (o.mode !== 'parked') { o.vx *= q; o.vz *= q; o.w *= q; } return true;
}
function hello(c, o) { if (o.hi > G.t) return; o.hi = G.t + 3; const d = hypot(c.x - P.x, c.z - P.z); if (d > 60) return; SFX.land(); for (let i = 0; i < 5; i++) puff(o.x + (Math.random() - .5) * 2, o.y + .3, o.z + (Math.random() - .5) * 2); if (o.mode === 'traffic') SFX.horn(0); if (c !== P.car) return; G.shake = max(G.shake || 0, .12); if (!G.bigfoot) { G.bigfoot = 1; toast('Those wheels just roll right over cars!'); } else if (o.mode === 'traffic' && Math.random() < .3) toast(PK(['"Excuse me! I am under here!"', '"Did it just get dark?"', '"I just WASHED it!"', '"Nice undercarriage, buddy."'])); }
// how high each wheel is held up by the cars below it, over the ground g
export function perch(c, g) {
  let L = null; for (const o of cars) if (o !== c && under(c, o) && abs(o.y - g) < 1.2) (L ||= []).push(o); if (!L) return null;
  const S = c.S, f = sin(c.h), k = cos(c.h), wz = S.wz || S.L * .31, wx = S.W / 2 - .17, r = S.wr, at = (a, b) => { const x = c.x + f * a + k * b, z = c.z + k * a - f * b; let h = 0; for (const o of L) { const F = sin(o.h), K = cos(o.h), dx = x - o.x, dz = z - o.z, t = tall(o, dx * F + dz * K, dx * K - dz * F); if (t) h = max(h, o.y + t - g); } return h; };
  const wheel = (a, b) => { let h = 0; for (let i = -4; i <= 4; i++) { const t = i / 4 * r * .98, q = at(a + t, b); if (q) h = max(h, q + sqrt(r * r - t * t) - r); } return h; };
  const A = wheel(wz, wx), B = wheel(wz, -wx), C = wheel(-wz, wx), D = wheel(-wz, -wx), y = max((A + B + C + D) / 4, at(0, 0) - r - .1);
  return y < .01 ? null : { y, rp: -atan((A + B - C - D) / 2 / (wz * 2)), tz: atan((A + C - B - D) / 2 / (wx * 2)) };
}
