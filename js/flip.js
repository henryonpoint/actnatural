// Cars that get hit hard enough go over: onto one side, onto the roof, and sometimes all the way round. Then somebody has to push them back.
import { G, P, cars, crowd, toast, burst, PK, rr } from './main.js';
import { groundH, pushOut } from './city.js';
import { puff } from './play.js';
import { S as SFX } from './audio.js';
const { sin, cos, abs, min, max, hypot, exp, PI, floor, sign, random } = Math, Q = PI / 2, nv = { x: 0, z: 0, b: null };
const can = c => c && !c.S.boat && !c.S.fly && !c.S.kart && !c.sunk && !c.rem && c.mode !== 'ai', norm = a => Math.atan2(sin(a), cos(a));
const W2 = c => c.S.W / 2, H2 = c => max(.4, (c.S.hr || 1.5) / 2);
export const over = c => !!(c.fl || c.fv), upside = c => !!c.fl && abs(norm(c.fl)) > .5;
// how much room it takes while it lies there: half as wide as this, and this tall
export const lying = c => { const s = abs(sin(c.fl)), k = abs(cos(c.fl)); return { hw: W2(c) * k + H2(c) * s, top: 2 * (W2(c) * s + H2(c) * k) }; };
// turn the drawing of the car around its own middle, and keep the lowest corner on the ground
export function posed(c, g) { if (!c.fl) return; const a = c.fl, h = H2(c), e = W2(c) * abs(sin(a)) + h * abs(cos(a)), s = sin(a) * h; g.position.x += cos(c.h) * s; g.position.z -= sin(c.h) * s; g.position.y += e - cos(a) * h; g.rotation.z += a; }
const wake = c => { if (c.mode === 'traffic' && !c.rd) { const p = crowd.add({ x: c.x + cos(c.h) * 2.4, z: c.z - sin(c.h) * 2.4, y: c.y }); if (p) { p.st = 'flee'; p.tm = 5; p.fa = c.h + Q; p.y = c.y; } SFX.scream(rr(.8, 1.3)); if (hypot(c.x - P.x, c.z - P.z) < 40) toast(PK(['"I am fine! My sandwich is not!"', '"Which way is up?!"', '"This is NOT how I parked it."', '"My coffee is on the ceiling!"'])); } if (c.mode === 'traffic' || c.mode === 'parked') { c.mode = 'loose'; if (c.slot) { c.slot.car = null; c.slot.off = G.t + 90; c.slot = null; } } };
export function tip(c, w, up = 0) { if (!can(c) || c === P.car && (G.krace || G.race)) return; wake(c); c.fl ||= 1e-4 * sign(w); c.fv = max(-11, min(11, (c.fv || 0) + w)); c.fix = 0; c.ly = 0; if (up) { c.vy = max(c.vy || 0, up); c.on = false; c.airT = 0; c.y += .08; } }
// car c has just been shoved dv along the direction n. A push from the side is what does it
export function shoved(c, nx, nz, dv) { if (!can(c)) return; const s = nx * cos(c.h) - nz * sin(c.h), mine = c === P.car, big = c.type === 'bus' ? 1.7 : 1, k = abs(s) * dv / big; if (k > (mine ? 9.5 : 6.4)) tip(c, -sign(s) * min(9, 2.4 + k * .3), min(8, 2 + dv * .22)); else if (!mine && dv / big > 13 && random() < .5) tip(c, (random() < .5 ? -1 : 1) * rr(3.4, 6), 5); }
export function flipBack(c) { if (!upside(c)) return; c.fix = -sign(norm(c.fl)) || 1; c.vy = 3.4; c.on = false; c.y += .05; SFX.grab(); P.sw = .3; toast(PK(['HEAVE! And over she goes.', 'You are stronger than you look.', 'One, two, three, FLIP!'])); G.flips = (G.flips || 0) + 1; }
export function flipActs(o) { if (P.car || P.in) return; for (const c of cars) if (upside(c) && !c.fv && abs(c.x - P.x) < 6 && abs(c.z - P.z) < 6 && abs(c.y - P.y) < 2.6) o(c.x, c.z, max(2.6, c.S.L / 2 + 1.2), 'Flip the car back over', () => flipBack(c)); }
// a small world of its own while the car is not on its wheels
export function flipStep(c, dt, th, st) {
  const mine = c === P.car, w = W2(c), h = H2(c), I = (w * w + h * h) * 4 / 3, K = 19 / I; c.ly = (c.ly || 0) + dt; if (mine && !c.said && upside(c) && c.ly > .8) { c.said = 1; toast(G.touch ? 'You are upside down! Steer to roll over, or hop out and flip it.' : 'You are upside down! Press A or D to roll over, or press F and flip it yourself.'); }
  if (c.mode === 'cop' && c.ly > 3.5 && !c.fv && !c.fix) c.fix = -sign(norm(c.fl)) || 1; // their friends come and help
  if (mine && c.on && upside(c) && !c.fix && abs(st) > .3) c.fix = -sign(st); const push = c.fix ? c.fix * 1.6 : 0, a = c.fl, m = floor(a / Q), s0 = a / Q - Math.round(a / Q);
  if (c.on) { const d = w * cos(a) * (sin(a) < 0 ? -1 : 1) - h * sin(a) * (cos(a) < 0 ? -1 : 1), rest = abs(s0) < 1e-3 && abs(c.fv) < .02; if (rest) { const need = Math.round(a / Q) % 2 ? h : w; c.fv = push ? sign(push) * .06 : 0; if (push && abs(push) * max(w, h) <= need * 1.02) c.fv = 0; } else c.fv += (-d * K + push * max(w, h) * K) * dt; c.fv = max(-4.6, min(4.6, c.fv)) * exp(-.25 * dt); }
  c.fl += c.fv * dt; const m2 = floor(c.fl / Q);
  if (c.on && m2 !== m && c.fv) { const e = max(m, m2) * Q; const v = abs(c.fv); if (v > .5 && abs(e - a) > .02) { SFX.crash(min(.8, v * .16)); burst(c.x, c.y + .3, c.z, 9, ['#fff', '#ffd23f', '#9aa4aa'], .1, 5, 2); if (mine) G.shake = max(G.shake || 0, .15); } if (abs(e - a) > .02) { if (v < 2.5) { c.fl = norm(e); c.fv = 0; } else c.fv *= .62; } if (c.fix && !upside({ fl: e })) { c.fl = norm(e); c.fv = 0; c.fix = 0; } }
  if (c.on && !c.fv && abs(norm(c.fl)) < .02) { c.fl = c.fv = c.fix = c.ly = c.said = 0; c.on = true; SFX.land(); return; }
  c.h += (c.w || 0) * dt; c.w = (c.w || 0) * exp(-(c.on ? 1.6 : .2) * dt); c.x += c.vx * dt; c.z += c.vz * dt; const p = { x: c.x, z: c.z }; if (pushOut(p, max(w, h), c.y + .62, c.y + 1.3, nv)) { c.x = p.x; c.z = p.z; const v = c.vx * nv.x + c.vz * nv.z; if (v < 0) { c.vx -= nv.x * v * 1.35; c.vz -= nv.z * v * 1.35; if (v < -4) SFX.crash(.4); } }
  const g = groundH(c.x, c.z, c.y, .58), v = hypot(c.vx, c.vz); if (c.on) { if (g < c.y - .35) { c.on = false; c.airT = 0; } else { c.y = g; c.vy = 0; } const f = exp(-(upside(c) ? 1.5 : .7) * dt); c.vx *= f; c.vz *= f; if (v < .3) c.vx = c.vz = 0; else if (v > 4 && random() < dt * 30) { burst(c.x + rr(-1, 1), g + .15, c.z + rr(-1, 1), 3, ['#ffe14a', '#ff8a1f', '#fff'], .08, 4, 3); if (!(c.gr > G.t)) { c.gr = G.t + .16; if (hypot(c.x - P.x, c.z - P.z) < 50) SFX.grind?.(min(1, v / 22)); } } }
  else { c.airT = (c.airT || 0) + dt; c.vy -= 19 * dt; c.y += c.vy * dt; if (c.y <= g) { c.y = g; const q = c.vy; if (q < -6) { SFX.crash(min(1, -q / 18)); for (let i = 0; i < 8; i++) puff(c.x + rr(-1.4, 1.4), g + .2, c.z + rr(-1.4, 1.4)); if (mine) G.shake = .3; } c.vy = q < -9 ? -q * .24 : 0; c.on = c.vy < 1; } }
  if (g < -2 && c.y < -1.4) { c.sunk = true; SFX.splash(); } c.rp *= exp(-8 * dt); c.tz = (c.tz || 0) * exp(-8 * dt); c.roll = c.pitch = c.slip = 0; c.v = mine ? th * 12 : 0;
}
