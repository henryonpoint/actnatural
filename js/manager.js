// Mr. Grimsby Pennywhistle, manager of the Ratz-Curlton. He follows you around the lobby. He comes up for "a quick look". He writes everything down.
// He has a number in his head, from 0 to 100. It goes up when he sees something odd and down when you behave. At 100 you are out on the street.
import { G, P, $, crowd, toast, banner, save, burst, PK } from './main.js';
import { groundH, pushOut } from './city.js';
import { S as SFX } from './audio.js';
import { choices } from './items.js';
import { warp } from './play.js';
import { leave, RX } from './rooms.js';
import { leaveGarage } from './dealer.js';
import { inGarage } from './skygar.js';
import { guestHere } from './visit.js';
import { saleSigns } from './homes.js';
import { tool } from './staff.js';
import { moveShelf } from './flat.js';
import { toW, YS } from './ratz.js';
const { sin, cos, PI, hypot, atan2, min, max, random, abs } = Math, ID = 'super', NAME = 'The manager', FEE = 5000;
const LOOK = { skin: '#eab98f', hair: '#24222c', wr: ['quiff', 'eyes', 'lids', 'browA', 'noseC', 'stache', 'frown', 'jacket', 'tie', 'pants'], shirt: '#4a2a5a', inn: '#fffaf0', acc: '#e8b23a', pant: '#2f1c3a', shoe: '#14101a', s: 1.16, wd: .86 };
const mine = () => G.homes?.[ID], M = () => G.mgr ||= { s: 0, n: 150 }, lvl = s => s < 25 ? 'Calm' : s < 50 ? 'Curious' : s < 75 ? 'Suspicious' : 'VERY suspicious';
const wrap = a => atan2(sin(a), cos(a)), say = (t, bad) => toast(`${NAME}: "${t}"`, bad);
let L = null, V = null, quiet = 0, nat = 0, last = '', shown = '', out = 0, callT = 0;
/* ---------- the number in his head ---------- */
export function suspect(n, why) {
  if (!mine() || out) return; const m = M(), a = m.s; m.s = max(0, min(100, a + n)); if (n > 0 && why && G.t > quiet) { quiet = G.t + 4.5; say(why, 1); SFX.blip(.55); }
  for (const [v, t, d] of [[50, 'The manager is suspicious', 'He is writing in his notebook. In capital letters.'], [75, 'First warning', 'One more week like this and you are out, he says.'], [90, 'FINAL warning', 'Behave. Talk to him. Give him cheese. Something.']]) if (a < v && m.s >= v) { SFX.bust(); banner(t, d, 3600); quiet = G.t + 5; } if (m.s >= 100) out = 1.2; else if ((a / 5 | 0) !== (m.s / 5 | 0)) save();
}
// can he see you from where he is?
const sees = p => { const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz); if (d > 9.5 || abs(P.y - p.y) > 3.4 || P.hide || P.cloak > G.t) return false; const n = d * 2 | 0; for (let i = 1; i < n; i++) if (pushOut({ x: p.x + dx * i / n, z: p.z + dz * i / n }, .04, p.y + 1.55, p.y + 1.65)) return false; return true; };
const ODD = [[/CANNONBALL|trampoline/i, 5, ['Did you just... no. No, no, no.', 'That is NOT in the brochure.']], [/chute|golden pole/i, 6, ['Where does that GO?', 'That is not on my floor plan.']], [/secret door|red book|How to Hide|Socks|wardrobe|bookcase/i, 6, ['Since when does that move?', 'I measured this wall. Twice.']], [/luggage cart/i, 5, ['That cart is for LUGGAGE.', 'Get. Off. The cart.']], [/free cheese/i, 3, ['That is your ninth piece. I counted.', 'One per guest. ONE.']], [/chest|scream|rocket|Flush|drum|Dance|disco|arcade/i, 3, ['There have been complaints. From me.', 'Noise. I am writing down "noise".']], [/ladder|globe|piano|burgers|grill|gumball|fountain|sofa|crown/i, 2, ['Mm-hm. Interesting. Very interesting.', 'Is that how you people live?']]];
// everything you do goes past here
export function noticed(label) {
  if (!mine()) return; const p = V?.p || (L && G.room === L.R ? L.p : null), w = ODD.find(q => q[0].test(label)); if (!w) return; if (p && sees(p)) suspect(w[1], PK(w[2])); else if (/trampoline|chute/i.test(label) && !guestHere() && G.t > callT) { callT = G.t + 40; const t = /tramp/i.test(label); setTimeout(() => { if (!mine()) return; suspect(3); toast(t ? 'Your phone buzzes. "This is the manager. A neighbor saw you. In the AIR."' : 'Your phone buzzes. "This is the manager. The laundry vent is making noises again."'); }, 9500); }
}
// the little things: hopping, dancing, tiptoeing, being chased by the police
// one visit of this can only ever cost you so much (`p.fed`). To get thrown out you have to work at it
let tick = 0, hop = 0; function watch(p, dt) { const small = (n, w) => { if ((p.fed = (p.fed || 0) + n) < 18) suspect(n, w); };
  if (!sees(p)) return false; if (P.vy > 3.5 && !P.on) { if (!hop) { hop = 1; small(1.2, PK(['We do not hop here.', 'Both feet on the floor, please.', 'Is that bouncing? Is that a BOUNCE?'])); } } else if (P.on) hop = 0; if ((tick += dt) < .5) return true; tick = 0; if (G.heat) small(.4, PK(['Is that a police siren? For YOU?', 'Friends of yours? In uniform?'])); else if (P.dance > 0) small(.5, PK(['Dancing. On a weekday.', 'I see. Dancing.'])); else if (P.sneak) small(.35, PK(['Why are you walking like that?', 'You are tiptoeing. I invented tiptoeing.'])); return true;
}
/* ---------- how he moves ---------- */
const MUT = ['He looks at the ceiling. He was not following you. Obviously.', 'He studies a lamp. He has never seen a lamp before, apparently.', 'He whistles. Badly.', 'He pretends to be a plant. It is not working.'];
let caught = 0; function walk(p, tx, tz, v, dt, full) { const dx = tx - p.x, dz = tz - p.z, d = hypot(dx, dz); if (d < .1) { p.v = 0; return true; } const s = full ? v : min(v, d * 4), x = p.x, z = p.z, y = p.y; p.x += dx / d * s * dt; p.z += dz / d * s * dt; pushOut(p, .32, y + .3, y + 1.7); { const g = groundH(p.x, p.z, y + .4); if (abs(g - y) > .34) { p.x = x; p.z = z; } else p.y = g; } p.v = hypot(p.x - x, p.z - z) / max(dt, .001); const h = atan2(dx, dz); p.h += wrap(h - p.h) * min(1, dt * 7); return d < .35; }
function follow(p, dt, keep = 2.5, k = -1) {
  const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz) || 1, look = -(sin(P.h) * dx + cos(P.h) * dz) / d; p.arm = [-.95, -.35, -1.25]; if (look > .6 && d < 7 && P.v !== 0) { p.v = 0; p.look = .85; p.arm = null; if ((caught += dt) > .5 && G.t > (p.mu || 0)) { p.mu = G.t + 24; toast(PK(MUT)); } return; } caught = 0; p.look = sin(G.t * 1.3) * .35;
  if (d > keep && k >= 0) go(k, p, P.x, P.z, d > 7 ? 4.6 : 2.3, dt); else if (d > keep) walk(p, P.x - dx / d * keep * .9, P.z - dz / d * keep * .9, d > 7 ? 4.6 : 2.3, dt); else { p.v = 0; p.h += wrap(atan2(dx, dz) - p.h) * min(1, dt * 5); }
}
/* ---------- finding a way around the furniture: half meter squares over the whole floor ---------- */
let NX = 98, NZ = 66, AX = 24.25, AZ = 15.75, grid = null; const CX = i => -AX + i * .5, CZ = j => -AZ + j * .5;
export const relay = () => { grid = null; };
export function lay(k) { [NX, NZ, AX, AZ] = k === 5 ? [190, 124, 47.25, 30.75] : k > 3 ? [136, 68, 33.75, 16.75] : [98, 66, 24.25, 15.75]; const y = YS[k], g = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const [x, z] = toW(k, CX(i), CZ(j)); g[j * NX + i] = !pushOut({ x, z }, .33, y + .3, y + 1.7) && abs(groundH(x, z, y + .4) - y) < .34 ? 1 : 0; } grid = { k, g }; }
const cell = (k, x, z) => { const [ox, oz] = toW(k, 0, 0), i = Math.round((ox - x + AX) * 2), j = Math.round((oz - z + AZ) * 2); let b = -1, bd = 1e9; for (let v = -4; v < 5; v++) for (let u = -4; u < 5; u++) { const a = i + u, c = j + v; if (a < 0 || c < 0 || a >= NX || c >= NZ || !grid.g[c * NX + a]) continue; const d = u * u + v * v; if (d < bd) { bd = d; b = c * NX + a; } } return b; };
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function route(k, p, x, z) {
  if (grid?.k !== k) lay(k); const a = cell(k, p.x, p.z), b = cell(k, x, z); if (a < 0 || b < 0) return null; const from = new Int32Array(NX * NZ).fill(-1), q = [b]; from[b] = b; for (let h = 0; h < q.length && from[a] < 0; h++) { const c = q[h], i = c % NX, j = c / NX | 0; for (const [u, v] of DIR) { const m = i + u, n = j + v, w = n * NX + m; if (m < 0 || n < 0 || m >= NX || n >= NZ || from[w] >= 0 || !grid.g[w] || u && v && (!grid.g[j * NX + m] || !grid.g[n * NX + i])) continue; from[w] = c; q.push(w); } } if (from[a] < 0) return null; const out = []; for (let c = a; c !== b; c = from[c]) out.push(from[c]); return out.map(c => toW(k, CX(c % NX), CZ(c / NX | 0)));
}
// walks there around things. true once he is there, or if there is no way there
export function go(k, p, x, z, v, dt) { const r = p.way; if (!r || (r.t -= dt) <= 0 && hypot(r.x - x, r.z - z) > .8 || r.k !== k || hypot(r.x - x, r.z - z) > 3) p.way = { x, z, k, t: .7, l: route(k, p, x, z) }; const l = p.way.l; if (!l) { p.v = 0; return true; } while (l.length > 1 && hypot(l[0][0] - p.x, l[0][1] - p.z) < .45) l.shift(); if (!l.length || l.length < 2 && hypot(l[0][0] - p.x, l[0][1] - p.z) < .4) { p.v = 0; return true; } walk(p, l[0][0], l[0][1], v, dt, 1); return false; }
/* ---------- talking to him ---------- */
function talk(p) {
  const m = M(), own = mine(); p.h = atan2(P.x - p.x, P.z - p.z); SFX.blip(.6); const ok = k => (m[k] || 0) < Date.now(), wait = (k, s) => { m[k] = Date.now() + s * 1000; };
  if (!own) { choices('The manager', G.evicted ? 'He folds his arms. "You. Again."' : 'He looks at your shoes. Then at your tail. He writes something down.', [['Why are you following me?', () => say(PK(['Following? I happen to walk where you walk. It is a small lobby.', 'I am not following you. You are leading me.']))], ['What are you writing?', () => say(PK(['"Tail. Suspicious." ...Nothing. Shopping list.', 'Your height. Your weight. Your favorite soup.']))], [G.evicted ? 'Can I have my penthouse back?' : 'I might buy the penthouse', () => say(G.evicted ? 'For the full price. It is exactly how you left it. I checked. Every drawer.' : 'YOU? Hm. HM. We shall see.')]]); return; }
  choices('The manager', `He is ${lvl(m.s).toLowerCase()}. He squints at you with one eye, then the other.`, [
    ['Act natural', () => { if (!ok('a')) { say('You did that already. It was not very natural.'); return; } wait('a', 45); nat = 4; toast('Do not move. Do not even blink. Four seconds.'); }],
    ['"What a wonderful mustache."', () => { if (!ok('b')) { say('Yes, yes. You said. It IS wonderful.'); return; } wait('b', 60); suspect(-6); SFX.pop(); say(PK(['You... you noticed? I use butter.', 'My mother did not like it. Thank you.'])); }],
    ['Give him a very fancy cheese basket ($100)', () => { if (!ok('c')) { say('I am still eating the last one.'); return; } if (G.coins < 100) { toast('You need $100 for a basket that fancy.', 1); return; } wait('c', 90); G.coins -= 100; suspect(-20); SFX.coin(); burst(p.x, p.y + 1.6, p.z, 30, ['#ffc53d', '#fff2c0'], .12, 4, 4); say('Is that... aged? I saw nothing today. Nothing at all.'); save(); }],
    ['Why are you following me?', () => { suspect(1); say(PK(['An innocent person would not ask that.', 'Interesting question. Very interesting. *writes*'])); }]
  ]);
}
const label = () => mine() ? `Talk to the manager (${lvl(M().s)})` : 'Talk to the manager';
/* ---------- the lobby ---------- */
export function mgrLobby(S) {
  const p = S.npc(-5.4, -1.4, { ...LOOK }); if (!p) return; Object.assign(p, { mgr: 1, boss: 1, calm: 1, fixed: 1, y: 0 }); const a = S.act(-5.4, -1.4, 1.7, label, () => talk(p)); p.tool = tool('lens'); L = { p, R: S.R, tool: p.tool }; S.R.tick.push(dt => { follow(p, dt); a.x = p.x; a.z = p.z; if (mine()) { if (watch(p, dt) && G.heat && !L.h) { L.h = 1; suspect(5); } } });
}
/* ---------- a quick look around ---------- */
const TOUR = [[[14, -2.2], [8.8, 6.2], [1.2, 2.6], [-9, 8.2]], [[20.4, 6.9], [9, 7], [1.4, 6.4], [-9, 6.2], [-17, 6.2]], [[19.6, 1.5], [12, 7], [1, -2.4], [-9, 1.8], [-16.8, 1.4]]], HMM = ['He runs one finger along the wall. He looks at the finger. He looks at you.', 'He counts the spoons. Out loud.', 'He opens a drawer. He closes it. He opens it again, faster.', 'He knocks on a wall. "Hollow," he whispers.', 'He sniffs a cushion. "Swamp," he says.', 'He looks under a rug. There is more floor.', 'He takes a photo of a lamp.', 'He stares at a painting. The painting stares back.'];
function arrive(k) { const [x, z] = toW(k, 20.4, k === 0 ? 13.4 : 14.6), p = crowd.add({ role: 'npc', st: 'post', x, z, y: YS[k], h: 0, ...LOOK }); if (!p) return null; Object.assign(p, { mgr: 1, boss: 1, calm: 1, fixed: 1 }); p.tool = tool('lens'); SFX.ding(); lay(k); return p; }
function vanish() { if (!V) return; V.p.tool?.removeFromParent(); V.p.tool = null; crowd.remove(V.p); for (const R of [V.R, G.sky]) if (R) { const i = R.acts.indexOf(V.a); if (i >= 0) R.acts.splice(i, 1); } V = null; }
function visit(dt) {
  const R = G.sky, p = V.p; if (!R || R.k > 2) { if ((V.gone += dt) > 6) { vanish(); M().n = 200; } return; } V.gone = 0; if (R !== V.R) { if (R.k !== V.k) { if ((V.mv += dt) < 5) return; const o = V; vanish(); const q = arrive(R.k); if (!q) return; q.fed = o.p.fed; V = { ...o, p: q, k: R.k, mv: 0, i: 0, tour: TOUR[R.k].slice(0, 2) }; V.a = null; toast('Ding. He took the elevator. He is on this floor now.'); } V.R = R; } if (!V.a) V.a = { x: p.x, z: p.z, r: 1.7, label, fn: () => talk(V.p), dy: 0 }; if (!R.acts.includes(V.a)) R.acts.push(V.a);
  const q = V.p; V.a.x = q.x; V.a.z = q.z; const s = watch(q, dt); V.t -= dt * (s ? 1 : 1.5); for (const d of R.sd || []) if (d.open() && !V.seen.has(d)) { const [x, z] = toW(R.k, d.x, d.z); if (hypot(x - q.x, z - q.z) < 7.5) { V.seen.add(d); suspect(12, PK(['WHAT is behind that?!', 'That bookcase is a DOOR. Why is it a DOOR?'])); } }
  if (V.t <= 0) { const [x, z] = toW(V.k, 20.4, 13.6); if (!V.bye) { V.bye = 14; say(M().s < 40 ? 'Everything seems to be in order. For now.' : 'I will be back. You will not know when. Around four.'); suspect(V.bad ? 0 : -3); } V.bye -= dt; if (go(V.k, q, x, z, 3.2, dt) || V.bye <= 0) { SFX.ding(); vanish(); M().n = 240 + random() * 200; save(); } return; }
  if (V.i < V.tour.length) { const [x, z] = toW(V.k, ...V.tour[V.i]); if (V.w > 0) { V.w -= dt; q.v = 0; q.look = sin(G.t * 2) * .7; q.arm = [-1.5 + sin(G.t * 3) * .15, -.2, -.5]; if (V.w <= 0) V.i++; } else { q.arm = null; V.st = (V.st || 0) + dt; if (go(V.k, q, x, z, 2.6, dt) || V.st > 14) { V.st = 0; V.w = 3; if (G.t > quiet) toast(PK(HMM)); } } } else follow(q, dt, 3, V.k);
}
/* ---------- out ---------- */
export function putOut() { G.slide = null; G.pole = null; if (P.in === 'room') leave(); warp(32, -56.5, groundH(32, -56.5, 2)); P.h = PI; G.setCam(PI, .15); }
export function evict() {
  const H = mine(); if (!H) return; const paid = H.pd || 5000, fee = min(FEE, paid / 2 | 0), back = paid - fee, D = JSON.parse(JSON.stringify(H)), saved = moveShelf(H, Object.keys(G.homes).length < 2 && !G.home?.own); D.sh = null; G.evicted = D; delete G.homes[ID]; for (const a of G.pets || []) if (a.at === ID) delete a.at; vanish(); leaveGarage(inGarage); putOut(); G.coins += back; G.mgr = { s: 20, n: 200 };
  SFX.bust(); SFX.slam?.(); G.shake = .5; P.stun = max(P.stun || 0, 1); burst(P.x, P.y + 1.6, P.z, 40, ['#fff', '#f4ecdc', '#e8b23a'], .16, 5, 4); banner('EVICTED!', `"I KNEW it." You get $${back} back. The manager keeps $${fee}.`, 5200); saleSigns(); save(); setTimeout(() => toast(`${saved ? 'What was on the shared shelf' : 'Everything you kept'} is in your other safes, and any cars are at the curb.`), 5400); setTimeout(() => toast('He is not allowed to touch your decorating. Buy it back and it will be just how you left it.'), 9800);
}
/* ---------- every frame ---------- */
export function mgrTick(dt) {
  if (L && G.room !== L.R) { L.tool?.removeFromParent(); L.p.tool = null; L = null; } const H = mine(), m = M(), up = G.sky && !P.in && G.sky.k < 3 && !guestHere() ? 1 : 0; if (H && !V && !L) m.s = max(0, m.s - dt * .022);
  if (out > 0) { if (G.state === 'play' && !P.doing && !P.car && !G.slide && (out -= dt) <= 0) { out = 0; if (H) evict(); } }
  if (nat > 0) { if (abs(P.vx) + abs(P.vz) > .4 || !P.on || P.dance > 0) { nat = 0; suspect(3, 'You moved. Innocent people do not move.'); } else if ((nat -= dt) <= 0) { nat = 0; suspect(-14); SFX.clear(); say('Hm. That was... very natural.'); } }
  if (V) visit(dt); else if (H && up) { m.n -= dt; if (m.n < 12 && !m.k) { m.k = 1; SFX.door(); setTimeout(() => SFX.door(), 350); setTimeout(() => SFX.door(), 700); toast('Knock knock knock. "Manager! Just a quick look around!" Close your secret doors. Act natural.', 1); } if (m.n <= 0) { m.k = 0; const k = G.sky.k, p = arrive(k); if (p) V = { p, k, R: null, t: 55, tour: TOUR[k].slice(0, 4), i: 0, w: 0, seen: new Set(), mv: 0, gone: 0 }; else m.n = 60; } } else if (m.k) { m.k = 0; m.n = 60; }
  // what you see of it: only while he is around, or getting close to it
  const e = $('#mgr'); if (!e) return; const on = H && (V || L || up && (m.s >= 50 || m.k)), t = on ? lvl(m.s) + '|' + (m.s | 0) : ''; if (t === shown) return; shown = t; e.classList.toggle('hide', !on); if (on) { e.querySelector('b').textContent = `Manager: ${lvl(m.s)}`; const i = e.querySelector('i i'); i.style.width = m.s + '%'; i.style.background = m.s < 25 ? '#5fae4a' : m.s < 50 ? '#ffc53d' : m.s < 75 ? '#ff8a2a' : '#e8384f'; }
}
