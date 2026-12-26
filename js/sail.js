// Sailing: one shared wind, sails that swing and fill, and a little dial that shows what the wind is doing.
import * as THREE from 'three';
import { G, P, K, $, cars, scene, axis, toast, damp, wrap, clamp, PK, rr } from './main.js';
import { S as SFX } from './audio.js';
import { WATER } from './city.js';
import { puff } from './play.js';
const { sin, cos, abs, min, max, sign, exp, hypot, PI, random } = Math, NOGO = .66, IN = .1, OUT = 1.48;
/* ---------- the wind: worked out from the clock, so everybody playing together feels the same one ---------- */
export const wind = { to: 0, v: 1, t: null }; // to: the way it blows. v: how hard, about .75 to 1.25
export function blow() { const t = wind.t ?? Date.now() / 1000 % 864000; wind.to = wrap(.9 + 1.5 * sin(t / 210) + .8 * sin(t / 97 + 1) + .1 * sin(t / 11)); wind.v = 1 + .13 * sin(t / 41) + .1 * sin(t / 17 + 2) + .05 * sin(t / 5); return wind; }
const rel = h => wrap(wind.to + PI - h); // where the wind comes from, seen from the boat. plus is the left side
// how well a boat goes at each angle to the wind: nothing straight into it, best with it on the side
const PL = [[0, 0], [NOGO - .06, 0], [NOGO + .16, .6], [1.05, .82], [1.5, 1], [2.05, 1.04], [2.6, .92], [PI, .74]], polar = a => { for (let i = 1; i < PL.length; i++) if (a <= PL[i][0]) { const [x, p] = PL[i - 1], [y, q] = PL[i]; return p + (q - p) * (a - x) / (y - x); } return .74; };
export const best = a => clamp(.16 + (a - .7) * .55, IN, OUT);
const start = c => c.sl ||= { trim: .7, phi: 0, belly: 0, side: 0, eff: 0, msg: '', row: 0 };
/* ---------- sailing ---------- */
export function sailPush(c, dt, th, vf) { // new forward speed. also leaves c.push (sideways) and c.heel behind
  blow(); const s = start(c), r = rel(c.h), a = abs(r), sd = sign(r) || 1, T = c.S.top * 1.12, b = best(a), down = !!K.Space, irons = a < NOGO; s.row = 0;
  if (!down) { if (th > .2) s.trim += clamp(b - s.trim, -.85 * dt, .85 * dt); else if (th < -.2) s.trim = min(OUT, s.trim + .9 * dt); }
  const off = (s.trim - b) / .5, luff = s.trim > a - .03, eff = s.eff = down || irons || luff ? 0 : off > 0 ? max(0, 1 - off * off) : max(.3, 1 - off * off * .8), vt = T * polar(a) * eff * wind.v;
  if (vf < vt) vf += (vt - vf) * dt * (c.S.L > 9 ? .3 : .46); else vf -= (vf - vt) * dt * (down ? .9 : irons ? .22 : .3);
  if (irons || down || eff < .2) { if (th > .2 && vf < 2.4) { vf += 2.6 * dt; s.row = 1; } else if (th < -.2 && vf < 1.6) { vf = max(-2.4, vf - 3 * dt); s.row = -1; } }
  const side = eff * wind.v * max(0, sin(a)) * (a > 2.4 ? .5 : 1); c.push = -sd * side * 1.5; c.heel = damp(c.heel || 0, sd * side * (c.S.L > 9 ? .17 : .33) * clamp(abs(vf) / 6, .35, 1), 2.2, dt);
  if (s.side && sd !== s.side && a > .02) { const gybe = a > 1.7; if (abs(vf) > 2.5) { SFX.whip(); if (gybe) { G.shake = .2; SFX.land(); } if ((G.tacks = (G.tacks || 0) + 1) < 6 || random() < .2) toast(gybe ? PK(['DUCK! The sail swings right over your head.', 'WHOOMP. New side. Same hat.']) : PK(['Nice tack! Now the wind is on the other side.', 'You turned right through the wind. That is a tack!'])); } } s.side = sd;
  s.msg = down ? 'Sail down' : s.row ? (s.row > 0 ? 'Rowing' : 'Backing up') : irons ? 'Into the wind. Steer out of the red' : eff < .7 ? (G.touch ? 'Push the stick up to set the sail' : 'Hold W to set the sail') : a > 2.6 ? 'Wind behind you. Nice and lazy' : a < 1.15 ? 'Zigzagging into the wind' : wind.v > 1.12 ? 'A gust! Hold on' : 'Full sail!';
  if (!G.sailTip) { G.sailTip = 1; toast(G.touch ? 'No motor! Steer with the stick and push it up to set the sail. You cannot sail into the red. Zigzag instead.' : 'No motor! A and D steer, hold W to set the sail, S lets it out. You cannot sail into the red. Zigzag instead.'); }
  return vf;
}
export const rudder = v => sign(v || 1) * max(.3, min(1, abs(v) / 8)); // slow boats still turn a little, or nobody would ever get out of the red
/* ---------- the sails themselves ---------- */
const AX = new THREE.Vector3();
function pose(c, dt, mine) {
  const R = c.g.userData.rigs; if (!R) return; const s = start(c), r = rel(c.h), a = abs(r), sd = sign(r) || 1, going = mine || abs(c.v || 0) > 2, trim = !going || K.Space && mine ? OUT : mine ? s.trim : best(a), ang = min(trim, a, OUT), lf = !going || trim > a - .03 || a < NOGO || K.Space && mine, fl = lf ? sin(G.t * 17 + c.x) * .1 + sin(G.t * 23) * .05 : 0;
  s.phi = damp(s.phi, sd * ang + fl * (going ? 1 : .4), a > 1.7 ? 4.5 : 6, dt); s.belly = damp(s.belly, lf ? sin(G.t * 13) * .28 - sd * .12 : -sd * (.7 + .35 * wind.v), 6, dt);
  for (const q of R) if (q.k === 'flag') q.o.rotation.y = wrap(wind.to - c.h + PI) + q.r + sin(G.t * 9) * .14; else { if (q.k === 'jib') q.o.quaternion.setFromAxisAngle(AX.set(...q.ax), clamp(s.phi * .8, -1.05, 1.05)); else q.o.rotation.y = s.phi; q.m.scale.x = abs(s.belly) < .04 ? .04 : s.belly; }
  if (mine && lf && going && !(K.Space) && (s.ft = (s.ft || 0) - dt) < 0) { s.ft = .13; SFX.flap(); }
}
/* ---------- wisps of wind you can see ---------- */
const N = 34; let W = null, air = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(), bits = [];
function wisps(dt, on) {
  air = damp(air, on ? 1 : 0, 3, dt); if (!W) { if (!on) return; const g = new THREE.PlaneGeometry(.13, 1, 1, 1).rotateX(PI / 2); W = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false }), N); W.frustumCulled = false; scene.add(W); for (let i = 0; i < N; i++) bits.push({ x: 0, y: 0, z: 0, l: 0, T: 1 }); }
  W.visible = air > .03; if (!W.visible) return; const f = sin(wind.to), k = cos(wind.to), sp = 15 * wind.v; W.material.opacity = .7 * air;
  bits.forEach((b, i) => { b.l -= dt; if (b.l <= 0) { b.T = b.l = rr(1.1, 2.1); const u = rr(-26, 12), v = rr(-24, 24); b.x = P.x + f * u + k * v; b.z = P.z + k * u - f * v; b.y = WATER + rr(.4, 7); } b.x += f * sp * dt; b.z += k * sp * dt; const q = sin((1 - b.l / b.T) * PI); M.compose(A.set(b.x, b.y + sin(G.t * 2 + i) * .15, b.z), Q.setFromEuler(E.set(0, wind.to, 0)), B.set(1, 1, .01 + q * 3.6)); W.setMatrixAt(i, M); }); W.instanceMatrix.needsUpdate = true;
}
/* ---------- the dial ---------- */
let D = null, was = ''; const deg = v => (v * 180 / PI).toFixed(1), wedge = (r, h) => `M0 0L${-sin(h) * r} ${-cos(h) * r}A${r} ${r} 0 0 1 ${sin(h) * r} ${-cos(h) * r}Z`;
function dial(c) {
  if (!D) { D = document.createElement('div'); D.id = 'saild'; D.innerHTML = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="55" fill="#0f5a7a" stroke="#fff4e0" stroke-width="4"/><g id="sdw"><path d="${wedge(53, NOGO)}" fill="#ff5b4a" opacity=".85"/><path d="M0 -29L-8 -46L-3 -44L-3 -58L3 -58L3 -44L8 -46Z" fill="#fff" stroke="#1c1a2b" stroke-width="1.5"/></g><path d="M0 -26C11 -12 11 8 7 22L-7 22C-11 8 -11 -12 0 -26Z" fill="#f2b56b" stroke="#1c1a2b" stroke-width="2.5"/><g id="sdb"><path d="M0 0L-7.5 34A35 35 0 0 0 7.5 34Z" fill="#5fe07a" opacity=".95"/></g><g id="sds"><line y1="-8" y2="31" stroke="#1c1a2b" stroke-width="7" stroke-linecap="round" transform="translate(0 0)"/><line y1="-8" y2="31" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></g></svg><b></b>`; $('#hud').append(D); D.w = D.querySelector('#sdw'); D.b = D.querySelector('#sdb'); D.s = D.querySelector('#sds'); D.t = D.querySelector('b'); }
  const on = !!c && G.state === 'play'; if (D.on !== on) { D.on = on; D.style.display = on ? '' : 'none'; } if (!on) return; const s = start(c), r = rel(c.h), a = abs(r), sd = sign(r) || 1; D.w.setAttribute('transform', `rotate(${deg(-r)})`); D.b.style.display = a < NOGO ? 'none' : ''; D.b.setAttribute('transform', `rotate(${deg(-sd * best(a))})`); D.s.setAttribute('transform', `rotate(${deg(-s.phi)})`); if (s.msg !== was) { was = s.msg; D.t.textContent = was; D.t.className = s.eff > .7 ? 'ok' : a < NOGO ? 'no' : ''; }
}
export function sailTick(dt, peers) {
  const mine = P.car?.S.sail && !P.in ? P.car : null; blow(); for (const c of cars) if (c.S.sail && (c === mine || hypot(c.x - P.x, c.z - P.z) < 170)) pose(c, dt, c === mine); if (peers) for (const p of peers.values()) if (p.car?.S.sail) pose(p.car, dt, false);
  wisps(dt, !!mine); if (mine || D) dial(mine); if (mine) { const s = start(mine), v = hypot(mine.vx, mine.vz); if ((s.br = (s.br || 0) - dt) < 0) { s.br = 1.5; SFX.breeze(.05 + wind.v * .04 + v * .003); } if (s.row && (s.or = (s.or || 0) - dt) < 0) { s.or = .9; SFX.step(1); const k = cos(mine.h), f = sin(mine.h); for (const q of [-1, 1]) puff(mine.x + k * q * (mine.S.W * .5 + .5), WATER + .15, mine.z - f * q * (mine.S.W * .5 + .5), '#f4fdff', .3); } }
}
