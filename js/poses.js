// How a body looks while it does something. Each pose gets the seconds since it began and how far along it is (0 to 1).
// l and r are arms: [forward swing, out to the side, elbow]. Negative swing lifts the arm to the front; -3 is straight up.
const { sin, cos, abs, max, min, PI, floor } = Math, S = (t, r, o = 0) => sin(t * r + o), ez = u => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); }, up = (u, a, b) => ez((u - a) / (b - a)), hump = (u, a, b) => sin(PI * max(0, min(1, (u - a) / (b - a)))), D = [.05, .16, -.25];
const talk = (t, k = 1) => ({ l: [-.55 - S(t, 5) * .35 * k, .25, -1.1 - S(t, 6.3) * .35], r: [-.7 + S(t, 4.4) * .45 * k, .3, -1 + S(t, 5.6) * .4], ty: S(t, 2.2) * .18, hy: S(t, 3.1) * .15, jaw: 1 });
export const POSE = {
  surf: t => ({ l: [-.25, 1.25 + S(t, 2) * .15, -.25], r: [-.25, 1.25 - S(t, 2) * .15, -.25], tx: .2, hx: -.1, legs: 'squat', hop: .12, jaw: .5 }),
  crawl: t => ({ l: [-1.32 + S(t, 1) * .55, .1, -.42 - S(t, 1, 1.5) * .3], r: [-1.32 - S(t, 1) * .55, .1, -.42 + S(t, 1, 1.5) * .3], bx: 1.36, tx: 0, hx: -1.12, hz: S(t, 1) * .06, legs: 'crawl' }),
  lamp: t => ({ l: [.02, .06, -.04], r: [.02, .06, -.04], tx: 0, hx: -.06, hy: S(t, 1.3) * .03 }),
  reach: (t, u) => { const o = up(u, 0, .4) - up(u, .5, .85); return { l: [.1, .2, -.5], r: [-.35 - o * 1.2, .05 - o * .1, -.9 + o * .75], tx: .08 + o * .42, hx: -o * .2, ty: -.25 * o }; },
  low: (t, u) => { const o = up(u, 0, .4) - up(u, .55, .95); return { l: [-.4 * o, .3, -.6], r: [-.5 - o * .7, 0, -.5 + o * .4], tx: .15 + o * .75, hx: -.3 * o, legs: o > .3 ? 'squat' : 0 }; },
  show: (t, u) => ({ l: [-.4, .5, -1.1], r: [-2.75 + S(t, 9) * .06, .05, -.25], tx: -.08, hx: -.35, jaw: .5, hop: abs(S(t, 8)) * .05 }),
  poke: (t, u) => { const p = up(u, .1, .35) - up(u, .5, .7); return { l: [.05, .2, -.6], r: [-1.1 - p * .4, -.05, -1 + p * .92], tx: p * .22, ty: -.2 * p, finger: 1 }; },
  open: (t, u) => { const o = up(u, .15, .6); return { l: [-.75 - o * 1.3, .1, -.5 + o * .2], r: [-.75 - o * 1.3, .1, -.5 + o * .2], tx: .45 - o * .4, hx: .1 + o * .2, legs: o < .35 ? 'squat' : 0 }; },
  dig: t => ({ l: [-1.05 + S(t, 14) * .6, .1, -.5 - S(t, 14) * .5], r: [-1.05 - S(t, 14) * .6, .1, -.5 + S(t, 14) * .5], tx: .72, hx: -.2, ty: S(t, 14) * .2, legs: 'squat' }),
  type: t => ({ l: [-1.02 + S(t, 23) * .1, -.05, -.72 + S(t, 19) * .12], r: [-1.02 + S(t, 21, 2) * .1, -.05, -.72 + S(t, 25, 1) * .12], tx: .14, hx: .04 + S(t, 5) * .05, hy: S(t, 1.7) * .12, legs: 'sit' }),
  chess: (t, u) => { // think, think, pick a piece up, wander about with it, put it down with great confidence
    if (u < .36) return { l: [-.7, .1, -1.1], r: [-1.05, -.18, -2.05 + S(t, 3) * .05], tx: .3, hx: .12, hy: S(t, 2.2) * .2 }; const a = up(u, .36, .5), b = up(u, .5, .62), c = up(u, .72, .84); return { l: [-.5, .15, -.9], r: [-1.15 - a * .1 - (b - c) * .55, -.25 + b * .4, -.3 - (b - c) * .3], tx: .5 - (b - c) * .3, hx: .05, ty: (b - .5) * .3, jaw: u > .84 ? .6 : 0, hop: u > .86 ? abs(S(t, 12)) * .06 : 0 }; },
  paint: t => ({ l: [-.8, .25, -1.35], r: [-1.55 + S(t, 7) * .4, S(t, 4.3) * .4, -.35], tx: .06, ty: S(t, 4.3) * .25, hx: -.05, hy: S(t, 1.4) * .25 }),
  write: t => ({ l: [-.85, 0, -1], r: [-1.2 + S(t, 15) * .05, -.1 + S(t, 5) * .16, -.75 + S(t, 17) * .08], tx: .35, hx: .15 }),
  read: (t, u) => ({ l: [-.95, -.05, -1.05], r: [-.95 - hump(u, .4, .55) * .2, -.05 + hump(u, .4, .55) * .5, -1.05], tx: .05, hx: .32, hy: S(t, 3.2) * .16 }),
  phone: t => ({ l: [-.35, .2, -.9 + S(t, 5) * .3], r: [-1.35, .5, -2.25], tx: -.03, hy: -.12, hx: S(t, 6) * .07, jaw: S(t, 2.1) > -.2 ? 1 : 0 }),
  look: (t, u) => ({ l: [.55, -.05, -.85], r: u > .3 ? [-1, -.15, -2.1] : [.55, -.05, -.85], tx: .16 + up(u, .1, .4) * .14, hx: -.12, hy: S(t, 2) * .22, hz: S(t, 1.6) * .2 }),
  scope: t => ({ l: [-1.5, -.2, -1.35], r: [-1.5, -.2, -1.35], tx: .38, hx: -.3, ty: S(t, 1.5) * .12 }),
  pet: t => ({ l: [-.4, .15, -.6], r: [-1.05 + S(t, 7) * .16, S(t, 7) * .16, -.3], tx: .62, hx: -.25, hz: .15, legs: 'squat' }),
  smell: (t, u) => { const o = up(u, .1, .4) - up(u, .6, .8); return { l: [-.7, .1, -1.5], r: [-.7, .1, -1.5], tx: o * .6 - (1 - o) * .1 * (u > .7 ? 1 : 0), hx: o * .1 - (u > .7 ? .4 : 0), shut: 1, jaw: u > .7 ? .3 : 0 }; },
  punch: t => { const a = max(0, S(t, 13)), b = max(0, -S(t, 13)); return { l: [-1.25 - a * .3, .05, -2 + a * 1.95], r: [-1.25 - b * .3, .05, -2 + b * 1.95], tx: .15, ty: S(t, 13) * .5, hx: -.1, legs: 'wide', hop: abs(S(t, 6.5)) * .05 }; },
  spin: (t, u) => { const o = up(u, .1, .3); return { l: [.1, .2, -.4], r: [-1.35, .7 - o * 1.3, -.35], ty: .5 - o * .95, tx: .15, hy: S(t, 9) * .2 * o }; },
  keys: t => ({ l: [-1 + S(t, 11) * .16, .1 + S(t, 2.4) * .3, -.62], r: [-1 - S(t, 11) * .16, .1 - S(t, 2.4) * .3, -.62], tx: .12 + S(t, 5.5) * .07, hx: -.2 + S(t, 5.5) * .15, hz: S(t, 2.7) * .2, legs: 'sit', jaw: .3 }),
  drum: t => ({ l: [-1.35 + S(t, 17) * .5, .25, -.6], r: [-1.35 - S(t, 17) * .5, .25, -.6], tx: .1, hx: S(t, 8.5) * .2, ty: S(t, 4) * .25, legs: 'sit', jaw: .5 }),
  strum: t => ({ l: [-.75, .75, -1.15 + S(t, 3) * .1], r: [-.35 + S(t, 14) * .2, -.05, -1.35], tx: -.1, hx: S(t, 7) * .16, ty: .2, legs: 'wide', jaw: .4 }),
  scratch: t => ({ l: [-1.4, .55, -2], r: [-1 + S(t, 13) * .12, .1 + S(t, 13) * .35, -.55], tx: .3, hx: S(t, 6.5) * .2, ty: S(t, 6.5) * .14 }),
  sing: t => ({ l: [-1.5 + S(t, 2.5) * .7, .9, -.3], r: [-1.25, -.15, -2.05], tx: -.15 + S(t, 2.5) * .12, hx: -.25, ty: S(t, 2.5) * .3, jaw: 1, shut: S(t, 1.4) > .2 }),
  talk, ask: (t, u) => u < .5 ? talk(t, .6) : { l: [-.55, .55, -1.5], r: [-.55, .55, -1.5], hz: .25, hy: S(t, 3) * .1, tx: .06 },
  gossip: t => ({ l: [-.3, .2, -.6], r: [-1.35, .1, -2.15], tx: .3, hz: -.25, hy: S(t, 4) * .3, jaw: 1 }),
  wave: t => ({ l: [.05, .18, -.3], r: [-2.75, .25 + S(t, 11) * .4, -.35], hz: .14, jaw: .4, hop: abs(S(t, 5.5)) * .04 }),
  clap: t => { const c = abs(S(t, 9)); return { l: [-1.35, -.32 + c * .45, -.6], r: [-1.35, -.32 + c * .45, -.6], hop: abs(S(t, 9)) * .05, jaw: .6, hx: -.12 }; },
  bow: (t, u) => { const o = up(u, .05, .35) - up(u, .6, .9); return { l: [-.1 - o * .3, 0, -.2], r: [-.1 - o * .3, 0, -.2], tx: o * 1.15, hx: o * .3, shut: o > .4 }; },
  five: (t, u) => { const o = up(u, .1, .35), h = hump(u, .3, .5); return { l: [.05, .2, -.4], r: [-2.6 * o - h * .2, .05, -.5 + h * .4], hop: h * .28, jaw: .6, hx: -.2 }; },
  hug: t => ({ l: [-1.4, -.3, -.75], r: [-1.4, -.3, -.75], tx: .15, hz: .3, ty: S(t, 3) * .14, shut: 1 }),
  sit: t => ({ l: [-.45, .12, -.75], r: [-.45, .12, -.75], tx: -.14, hx: -.05 + S(t, 1.8) * .05, hy: S(t, 1.2) * .25, legs: 'sit', kick: 1 }),
  boots: t => ({ l: [2.35, .5, -2.3], r: [2.35, .5, -2.3], tx: -.42, hx: .2, legs: 'desk', shut: S(t, 1.5) > 0 }),
  tv: t => ({ l: [-.4, .12, -.8], r: [-1.1 + S(t, 3.4) * .3, -.1, -1.6], tx: -.16, hx: -.05, legs: 'sit', jaw: S(t, 3.4) > .3 ? .8 : 0 }),
  nap: t => ({ l: [-.35, .25, -1.5], r: [-.35, .25, -1.5], bx: -1.5, hx: .12, legs: 'lie', shut: 1, jaw: .12 + max(0, S(t, 2.4)) * .3 }),
  bath: t => ({ l: [-1 + S(t, 8) * .35, .6, -.8], r: [-1 - S(t, 8) * .35, .6, -.8], tx: -.3, hx: .1, legs: 'sit', jaw: .5, shut: S(t, 1.4) > .3 }),
  bounce: t => ({ l: [-2.4 + S(t, 7) * .4, .7, -.3], r: [-2.4 + S(t, 7) * .4, .7, -.3], hop: abs(S(t, 7)) * .85, legs: abs(S(t, 7)) > .4 ? 'tuck' : 0, jaw: .8, hx: -.2 }),
  dive: (t, u) => u < .3 ? { l: [.8, .3, -.2], r: [.8, .3, -.2], tx: .5, legs: 'squat' } : { l: [-1.2, .1, -1.7], r: [-1.2, .1, -1.7], tx: .5, hop: sin(PI * min(1, (u - .3) / .5)) * 1.5, legs: 'tuck', jaw: 1, spin: u < .8 ? (u - .3) * 0 : 0 },
  climb: t => ({ l: [-2.35 + S(t, 7) * .55, .1, -.7 + S(t, 7) * .4], r: [-2.35 - S(t, 7) * .55, .1, -.7 - S(t, 7) * .4], tx: .08, hx: -.35, legs: 'climb', rise: 1 }),
  run: () => ({ run: 1 }), dance: () => ({ dance: 1 }),
  lift: t => { const o = .5 + .5 * S(t, 4.2); return { l: [-1.5 - o * 1.4, .3, -1.7 + o * 1.6], r: [-1.5 - o * 1.4, .3, -1.7 + o * 1.6], tx: -.05, hx: -.15, legs: o < .35 ? 'squat' : 'wide', jaw: .7, shut: o > .3 && o < .8 }; },
  toss: (t, u) => { const a = up(u, 0, .35), b = up(u, .38, .52); return { l: [-.9 * a + b * .8, .35, -.4], r: [.05 - a * 2.9 + b * 1.7, .15, -1.7 * a + b * 1.5 - .2], tx: -.2 * a + .5 * b, ty: .4 * a - .75 * b, legs: 'wide' }; },
  swing: (t, u) => { const a = up(u, 0, .4), b = up(u, .45, .6), y = a * .8 - b * 1.7; return { l: [-.7, -.2 + y * .4, -.15], r: [-.7, -.2 - y * .4, -.15], tx: .4, ty: y, hx: .1, legs: 'wide' }; },
  hammer: t => { const o = max(0, S(t, 9)); return { l: [-.9, .1, -.7], r: [-.9 - o * 1.4, .1, -.5 - o * .6], tx: .35 - o * .2, hx: 0, legs: 'squat' }; },
  bush: t => ({ l: [-1.9, 1.1, -.9 + S(t, 1.7) * .05], r: [-2.5, .7, -.7 - S(t, 1.7) * .05], hx: -.1, hy: S(t, 1.2) * .06, wide: 1 }),
  water: t => ({ l: [-.3, .25, -.4], r: [-1.25, .05 + S(t, 2.6) * .2, -.25], tx: .22, hx: .12, ty: S(t, 2.6) * .14 }),
  drink: (t, u) => { const o = up(u, .1, .32) - up(u, .8, 1); return { l: [.05, .18, -.3], r: [-.85 - o * .45, -.12, -1.15 - o * .95], tx: -.12 * o, hx: -.45 * o, jaw: .25, shut: o > .6 }; },
  eat: t => ({ l: [-.6, .1, -1.2], r: [-1.12 + S(t, 20) * .1, -.4, -1.55], hx: S(t, 10) * .06, jaw: 2 }),
  cook: t => ({ l: [-.8, .3, -.9], r: [-1.15 + cos(t * 6) * .18, S(t, 6) * .25, -.55], tx: .22, hx: .1, ty: S(t, 6) * .08 }),
  flip: t => { const o = max(0, S(t, 5)); return { l: [-.5, .2, -.8], r: [-1 - o * .5, .05, -.7 + o * .3], tx: .1 - o * .1, hx: -.35 * o, hop: o * .04, jaw: .3 }; },
  stack: (t, u) => { const o = (u * 3) % 1, h = floor(min(2.99, u * 3)) * .35; return { l: [-.8 - up(o, 0, .5) * (.4 + h), -.2, -.6], r: [-.8 - up(o, 0, .5) * (.4 + h), -.2, -.6], tx: .5 - h * .4, hx: 0, legs: h < .2 ? 'squat' : 0 }; },
  selfie: t => ({ l: [-.7, .5, -1.9], r: [-1.75, .35, -.1], hz: .22, hx: -.1, jaw: .5, tx: -.08 }),
  pose: (t, u) => { const k = floor(u * 4) % 4; return [{ l: [-.6, 1.3, -1.9], r: [-.6, 1.3, -1.9] }, { l: [.2, .5, -1.6], r: [-2.8, .3, -.1], hz: .2 }, { l: [-1.5, -.2, -1.9], r: [-1.5, -.2, -1.9], hz: -.25 }, { l: [-2.9, .5, 0], r: [-2.9, .5, 0], jaw: .7 }][k]; },
  scream: t => ({ l: [-1.35, .25, -2.2], r: [-1.35, .25, -2.2], tx: .3 + S(t, 40) * .02, hx: .1, hz: S(t, 37) * .06, jaw: 3, shut: 1 }),
  steer: t => ({ l: [-1.15 + S(t, 5) * .25, 0, -.45], r: [-1.15 - S(t, 5) * .25, 0, -.45], tx: .04, ty: S(t, 5) * .08, hz: S(t, 5) * .12, legs: 'sit', hop: abs(S(t, 24)) * .015, jaw: .4 }),
  face: (t, u) => { const o = up(u, .05, .25) - up(u, .85, 1); return { l: [-1.1, .3, -.7], r: [-1.1, .3, -.7], tx: o * 1.05, hx: o * .25, shut: 1 }; },
  wash: t => ({ l: [-1 + S(t, 14) * .1, -.28, -.75], r: [-1 - S(t, 14) * .1, -.28, -.75], tx: .28, hx: .1 }),
  toast: t => ({ l: [-.6, .1, -1], r: [-1.2 + S(t, 2) * .05, .05, -.2], tx: .3, hx: -.05, legs: 'squat' }),
  listen: t => ({ l: [-.2, .2, -.4], r: [-1.5, .55, -2.2], tx: .28, ty: .35, hz: -.3, shut: 1 }),
  salute: t => ({ l: [.05, .12, -.05], r: [-1.6, .75, -2.05], hx: -.12, tx: -.06 }),
  pull: (t, u) => { const o = abs(S(t, 6)); return { l: [-1.4 + o * .4, .05, -.2 - o * .7], r: [-1.4 + o * .4, .05, -.2 - o * .7], tx: -.12 - o * .25, hx: -.1, legs: 'wide', jaw: .3 }; },
  hang: t => ({ l: [-3, .12, -.1], r: [-3, .12, -.1], tx: -.05, hx: -.3, legs: 'dangle', jaw: .8 }), whee: t => ({ l: [-2.7 + S(t, 6) * .2, .5, -.2], r: [-2.7 - S(t, 6) * .2, .5, -.2], tx: -.25, hx: -.1, legs: 'sit', jaw: .9 }),
  float: t => ({ l: [-.6 + S(t, 1.1) * .3, 1.1, -.4], r: [-.6 - S(t, 1.1) * .3, 1.1, -.4], tx: -.4, hx: .1, legs: 'sit', shut: S(t, .8) > .2 }), press: t => ({ l: [-.5, .25, -.9], r: [-1.3 - abs(S(t, 9)) * .15, 0, -.4 + abs(S(t, 9)) * .3], tx: .2, hx: .1 })
};
const LEG = { crawl: [-1.45, 1.75, .5, .3], sit: [-1.45, 1.25, 0, .55], desk: [-1.75, .35, 0, .55], squat: [-1.25, 1.9, -.6, .5], wide: [-.12, .2, 0, .8], lie: [-.15, .2, .3, .24], tuck: [-1.6, 2, 0, .82], dangle: [-.35, .6, .3, .82] };
export function strike(R, s, L, q, S) { // put the pose on a body
  const { arms, legs, body } = R, A = s.act, g = LEG[A.legs] || [0, 0, 0, .82], t = A.t;
  legs.forEach((l, i) => { let [a, k, f] = A.lg ? A.lg[i] : g, z = 0; if (A.legs === 'climb') { a = -.75 + S(t * 7 + i * 3.14) * .55; k = 1.2; } if (A.legs === 'crawl') a += S(t + (l.s > 0 ? 3.14 : 0)) * .4; if (A.legs === 'sit' && A.kick) k += S(t * 3 + i * 3.14) * .22; if (A.legs === 'wide') z = l.s * .2; if (A.legs === 'desk') a += i * .08; L(l.a.rotation, 'x', a); L(l.k.rotation, 'x', k); L(l.f.rotation, 'x', f); L(l.a.rotation, 'z', z); });
  arms.forEach((a, i) => { const v = i ? A.r : A.l; if (!v) return; L(a.a.rotation, 'x', v[0]); L(a.a.rotation, 'z', a.s * v[1]); L(a.e.rotation, 'x', v[2]); });
  q.hy = g[3] - (A.low || 0); q.bx = A.bx || 0; q.tx = (A.tx || 0) + .02; q.ty = A.ty || 0; q.hx = A.hx || 0; q.look = (A.hy || 0) + q.ty; q.hz = A.hz || 0; q.hop = A.hop || 0;
}
