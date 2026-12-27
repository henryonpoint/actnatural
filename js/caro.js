// Pho Caro: a pho restaurant in Noodle Row, and then one more in every place you can get to. Caro is behind the counter in all of them. Nobody knows how.
// She is a named cast member in people.js; her menus are in cafe.js.
import * as THREE from 'three';
import { spots, addBox, ramps } from './city.js';
import { kit, sign } from './far.js';
import { useKit, win, awn, bush } from './facade.js';
import { landH } from './terrain.js';
import { ABROAD } from './lands.js';
import { S as SFX } from './audio.js';
import { G, P, toast, PK, burst, save } from './main.js';
import { EAT, bigSign, counter, sit } from './biz.js';
import { RX, plant } from './rooms.js';
import { choices, rest } from './items.js';
import { counterAct, MENU } from './cafe.js';
const { sin, cos, PI, random } = Math, W = '#fff4e0', WD = '#8a5a3c', DK = '#2a2438', MT = '#c9d3dd', JD = '#1f7a55', RD = '#d9433b'; let JADE = JD, RED = RD; // the noodle shops swap the two colors
const herbs = () => choices('The herb table', 'Caro grows these on the roof. Put some on your bowl. Or on your head.', [
  ['Basil', () => { rest(.06); SFX.eat(); toast('You smell like a garden now. A fancy garden.'); }, 'Fresh and leafy'],
  ['Lime', () => { rest(.06); SFX.blip(1.6); toast('Your whole face folds in half. Delicious.'); }, 'Squeeze it'],
  ['Bean sprouts', () => { rest(.08); SFX.eat(); toast('Crunch crunch crunch. The whole room turns around.'); }, 'Very loud'],
  ['One tiny chili', () => { P.zoom = G.t + 20; G.shake = .3; SFX.win(); burst(P.x, 2, P.z, 26, ['#ff5b3a', '#ffc53d'], .12, 4, 3); toast('TINY. NOT TINY. Your legs are leaving without you!'); }, 'Caro is shaking her head']]);
const HI = ['"Hi! I am Caro. Yes, THE Caro. It is on the sign."', '"Welcome! My rule is simple. Nobody leaves hungry."', '"I like your tail. I mean your belt. Your belt!"'];
function front(S, E, L) {
  const nd = L?.nd; JADE = nd ? '#c23a2b' : JD; RED = nd ? '#2a7f9a' : RD;
  counter(S, -4, -.2, 7.4, 1, JADE);
  const J = S.npc(-2.8, -1.25, { cast: 'caro', fem: 1, path: [[-3.6, -1.25], [-2, -1.25]], post: 1, calm: 1 }); if (J) Object.assign(J, { nm: 'Caro', lk: 1, ty: { t: 'cheerful', hi: L ? [L.hi, ...EVERY] : HI, c: 1 } });
  counterAct(S, -2.6, 1);
  // the big pot, always steaming, and bowls ready to fill
  S.c(-7, 1.12, -.2, .5, .62, MT); S.c(-7, 1.7, -.2, .53, .06, '#e8eef4'); S.c(-7, 1.75, -.2, .45, .02, '#d99a4a'); for (const s of [-1, 1]) S.b(-7 + s * .55, 1.5, -.2, .14, .07, .22, DK, .03); S.c(-6.75, 1.72, -.2, .025, .62, DK); let q = 0; S.R.tick.push(dt => { if ((q -= dt || .016) < 0) { q = .5; burst(RX - 7 * S.fx + (random() - .5) * .4, 2, -.2, 2, ['#fff', '#f4f0e8'], .16, .4, 1, -1.2); } });
  S.act(-7, 1.1, 1.3, 'Smell the broth', () => { rest(.08); toast(PK(['Star anise. Ginger. Eighteen hours. You float a little.', 'You lean in too far. Your hat is soup now.', 'Caro: "The secret is patience." Also the secret is a secret.'])); });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - (i > 1 ? 1 : 0); j++) { S.c(-5.7 + i * .52, 1.12 + j * .13, -.35, .13, .12, W, .22); S.c(-5.7 + i * .52, 1.22 + j * .13, -.35, .225, .025, JADE); } S.item('pho', -4.35, 1.3, -.05, 1.25); S.item('banhmi', -1.15, 1.24, -.05, 1.1); S.c(-.75, 1.12, -.2, .13, .3, '#e8c39a', .1); for (let i = 0; i < 6; i++) S.c(-.75 + cos(i) * .05, 1.2, -.2 + sin(i) * .05, .012, .42, WD);
  for (let i = 0; i < 5; i++) { S.c(-6.4 + i * 1.25, 0, 1, .05, .66, MT); S.c(-6.4 + i * 1.25, .64, 1, .28, .14, RED); }
  for (const [x, z] of [[-7, 4.4], [-2.8, 4.8]]) E(x, z); for (const [x, z] of [[6.6, .9], [6.6, 4.4]]) E(x, z, 'booth');
  for (const [x, z] of [[-7, 4.4], [-2.8, 4.8], [6.6, .9], [6.6, 4.4]]) { S.c(x - .25, .8, z + .3, .05, .26, RED); S.c(x - .25, 1.06, z + .3, .025, .07, '#5fae3f'); S.c(x + .22, .8, z - .3, .07, .16, W); }
  if (nd) pullTable(S); else {
  // herb table under the framed fish print
  S.bs(3, 0, -1.7, 3, .85, .9, WD); ['#4fae4a', '#a8dc4a', '#fff6e2', '#e8384f'].forEach((c, i) => { const x = 1.95 + i * .7; S.c(x, .85, -1.7, .27, .12, W, .3); for (let k = 0; k < 6; k++) S.o(x + cos(k * 1.05) * .13, 1, -1.7 + sin(k * 1.05) * .13, .09, c, 1, .7, 1); }); S.act(3, -.4, 1.5, 'Raid the herb table', herbs);
  S.b(3, 1.5, -2.24, 2.7, 1.5, .1, '#8a3f24', .03); S.b(3, 1.6, -2.19, 2.5, 1.3, .06, '#f6ecd8', .02); S.o(2.9, 2.25, -2.15, .36, '#6f7f8c', 1.9, .85, .16); S.o(2.95, 2.16, -2.12, .28, '#c3ccd0', 1.8, .7, .16); for (const s of [-1, 1]) S.b(3.72, 2.13 + s * .15, -2.15, .32, .24, .06, '#6f7f8c', .05); S.b(2.85, 2.5, -2.15, .5, .16, .05, '#6f7f8c', .05); S.o(2.46, 2.31, -2.06, .05, W); S.o(2.45, 2.31, -2.02, .027, DK);
  S.act(5.3, -1.2, 1.1, 'Admire the fish print', () => toast(PK(['A real fish, pressed in ink. It looks surprised about it.', 'You and the fish share a long, quiet moment.'])));
  }
  // lanterns, plants and a little fountain
  for (let i = 0; i < 8; i++) { if (i === 2) continue; const x = -8.4 + i * 2.4, y = 3 + (i % 2) * .22; S.n.add(new THREE.SphereGeometry(.27, 16, 12), RX + x * S.fx, y, 2.6, ['#ff6b4a', '#ffd98a', '#7fe0a8', '#ff9ac0'][i % 4], 1, 1.12, 1); S.c(x, y + .27, 2.6, .1, .06, DK); S.c(x, y - .34, 2.6, .09, .05, DK); S.c(x, y - .55, 2.6, .025, .22, '#ffc53d'); }
  for (const [x, z] of [[-9.2, 6.6], [9.2, 6.7], [9.2, -1.5], [-9.2, 1.9]]) plant(S, x, z); sit(S, 3.4, 5.6, ['You sit. A bowl of peanuts appears. You did not even ask.', 'The chair is warm. Everything here is warm.']); S.bs(3.4, 0, 6.4, 1.6, .5, .7, JADE, .1);
}
EAT['Pho Caro'] = { pal: ['#f8ecd0', JD, '#c98d5a'], item: ['pho', 'banhmi'], front: (S, E) => front(S, E) };
// the noodle shops have a table where you pull your own. Every pull is twice as many noodles
function pullTable(S) {
  S.bs(3, 0, -1.7, 3.4, .85, 1, WD); S.b(3, .85, -1.7, 3.2, .03, .9, '#fff6e2', .01); for (let i = 0; i < 3; i++) S.o(1.8 + i * .5, 1, -1.5, .2, '#ffe9b0', 1, .7, 1); for (const s of [-1, 1]) S.c(3 + s * 1.5, .85, -2.05, .04, 1.3, WD); S.b(3, 2.1, -2.05, 3.1, .06, .06, WD, .02); for (let i = 0; i < 22; i++) S.b(1.7 + i * .124, 1.05 + (i % 3) * .1, -2.05, .035, 1.05 - (i % 3) * .1, .035, i % 2 ? '#ffe9b0' : '#ffd98a', .01);
  let n = 1; S.act(3, -.4, 1.5, () => n > 1 ? `Pull again! ${n} noodles so far` : 'Pull your own noodles', () => { if (n > 1 && random() < .03 + Math.log2(n) * .025) { SFX.boing(); toast(`SNAP. It broke at ${n} noodles. Caro: "That is how you learn. Again!"`); n = 1; return; } n *= 2; SFX.note(300 + Math.log2(n) * 60); burst(P.x, 1.6, P.z - .6, 8, ['#ffe9b0', '#fff'], .1, 2); if (n < 512) { toast(`${n} noodles! ${n > 60 ? 'Careful now.' : 'Stretch, fold, stretch.'}`); return; } n = 1; rest(.3); G.coins += 25; SFX.win(); save(); toast('512 NOODLES from one lump! Caro gives you $25 and a tiny bow.'); });
}
/* ---------- every other one ---------- */
const EVERY = ['"How am I in every restaurant? I walk fast."', '"Yes, it is me. It is always me."', '"Try all of my shops! I will know. I will be there."'];
const at = (k, x, z) => [ABROAD[k][0] + x, ABROAD[k][1] + z];
// n: its number, a: where it stands, f: which way the door looks (1 is south), s: the small print on the sign
const LOCS = [
  { n: 412, a: [-25, 1013], f: 1, s: 'Last pho before takeoff', hi: '"You have a flight? Slurp now. The plane can wait. I know the pilot."' },
  { n: 88, a: [-418, 50], f: 1, s: 'Fresh from that field there', hi: '"Farm air, farm herbs. The cows send their love."' },
  { n: 7, a: [-104, 566], f: 1, s: 'Shoes optional', hi: '"Island pho! There is sand in everything except the soup. I checked."' },
  { n: 253, a: [470, -108], f: -1, s: 'Rocket fuel, but soup', hi: '"The rockets shake the bowls. Free sound effects!"' },
  { n: 32, a: [268, -500], f: 1, s: 'Defrosts any tail', hi: '"Snow outside, soup inside. This is the whole plan."' },
  { n: 64, a: at('bistro', 80, 155), f: 1, s: 'Oui, we have pho', hi: '"Bonjour! They wanted croissants in it. We talked. There are croissants in it."' },
  { n: 1001, a: at('sands', 27, 48), f: 1, s: 'Older than the pyramids. No', hi: '"Hot soup in a hot desert. Trust me. It works."' },
  { n: 519, a: at('bloom', 26, 46), f: 1, s: 'Petals fall in. That is garnish', hi: '"A petal fell in your bowl? That is good luck. Eat the luck."' },
  { n: 168, a: at('asia', 173, 62), f: 1, s: 'The lucky one', hi: '"Number 168! The luckiest number. My grandmother picked it."' },
  { n: 9000, a: [52, 5796], f: 1, s: 'Low gravity, high flavor', hi: '"Hold your bowl DOWN. Down! The noodles float here."' },
  { nd: 1, a: at('asia', -27, 242), f: 1, s: 'Pulled by hand. By Caro', hi: '"This one is just noodles. Noodles deserve their own shop."' }
];
const CITY = [{ n: 23, from: 'Pho Real', p: [18, 203], hi: '"Welcome to number 23! The other 22 are a long story."' }, { n: 777, from: 'Slurp City', p: [-173, 203], hi: '"Number 777! Pull the chopsticks. Everybody wins soup."' }, { nd: 1, from: 'Slurp City', p: [155, 180], hi: '"This one is just noodles. Noodles deserve their own shop."' }];
const NS = "Caro's Noodle Shop", nameOf = L => L.nd ? NS : `Pho Caro #${L.n}`;
function open(L) { const n = nameOf(L), B = MENU[L.nd ? NS : 'Pho Caro']; if (!L.nd) MENU[n] = { ...B, hi: [L.hi, ...B.hi.slice(1)], back: [...B.back, EVERY[0]] }; EAT[n] = { pal: L.nd ? ['#ffe6c8', '#c23a2b', '#b8784a'] : EAT['Pho Caro'].pal, item: L.nd ? ['noodles', 'dumplings'] : ['pho', 'banhmi'], front: (S, E) => front(S, E, L.nd ? { ...L, hi: PK(['"This one is just noodles. Noodles deserve their own shop."', '"Pull your own noodles! The table is right there. Be brave."']) } : L) }; return n; }
export function setupPho() {
  const near = (x, z, f) => spots.doors.filter(d => d.kind === 'cafe' && !d.shut && (!f || d.name === f)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], d = near(-27, -203); d.name = 'Pho Caro'; spots.pho = { x: d.x + d.nx, z: d.z + d.nz };
  return [bigSign('Pho Caro', [JD, '#ffe9b8'], d, 4.82, .34, 6), ...CITY.map(L => { const q = near(...L.p, L.from); q.name = open(L); return bigSign(q.name, [L.nd ? '#c23a2b' : JD, '#ffe9b8'], q, 4.82, .34, 6); })];
}
// the ones that stand on their own: a green roof with turned up corners, and a bowl on top that you can see from the plane
export function buildCaros(city) {
  const k = kit(); useKit(k); let id = 1001; for (const L of LOCS) {
    const [x, z] = L.a, f = L.f, A = L.nd ? '#c23a2b' : JD, B = L.nd ? '#2a7f9a' : RD, n = open(L); let y = -9, lo = 99; for (let i = -8; i <= 8; i += 2) for (let j = -6; j <= 9; j += 1.5) { const h = landH(x + i, z + f * j); y = Math.max(y, h); if (j > 8) lo = Math.min(lo, h); } y += .14; const F = z + f * 5, b = (a, c, d, w, h, q, col, t) => k.bx(x + a, y + c, z + f * d, w, h, q, col, t);
    // the floor it stands on, and a ramp down if the ground falls away
    b(0, -4, 1.6, 17, 4, 14.2, '#d8c8a8'); b(0, -.03, 1.6, 16.6, .05, 13.8, '#f1e3c4'); addBox(x, z + f * 1.6, 17, 14.2, y - 4, y, { soft: 1 }); const drop = Math.max(.15, y - lo + .1), l = Math.max(1.6, drop * 2.6); ramps.push({ x, z: z + f * (8.7 + l / 2), sx: 0, sz: -f, w: 7, l, h: drop, y: y - drop, ry: f > 0 ? PI : 0, R: 90 }); k.g(x, z).add(new THREE.BoxGeometry(7, .3, Math.hypot(l, drop)).rotateX(f * Math.atan2(drop, l)), x, y - drop / 2 - .14, z + f * (8.7 + l / 2), '#e4d4b2');
    // walls, windows, columns
    b(0, 0, 0, 14.6, 4.6, 10, W); b(0, 0, 0, 14.9, 1, 10.3, A); b(0, 1, 0, 14.95, .16, 10.35, '#ffc53d'); addBox(x, z, 14.6, 10, y - 3, y + 7.4); for (const s of [-1, 1]) { win(x + s * 4.4, y + 1.6, F, 4, 2, f, { n: 3, fr: WD, g: '#ffe9a8', sill: A }); awn(x + s * 4.4, y + 4.2, F, 4.6, f, B, 1.3); win(x + s * 4, y + 1.7, z - f * 5, 2.6, 1.7, -f, { fr: WD }); for (const q of [1.75, 7.1]) { k.cy(x + s * q, y, F + f * .22, .24, 4.6, B); k.cy(x + s * q, y, F + f * .22, .34, .3, '#ffc53d'); } for (const d of [-2.4, 2.4]) { b(s * 7.4, 1.6, d, .12, 1.9, 2.6, WD); b(s * 7.45, 1.75, d, .1, 1.6, 2.3, '#8fdcf2', 'neon'); } }
    // the door
    b(0, 0, 5.06, 2.3, 3, .24, '#fff4e0'); b(0, 0, 5.14, 1.9, 2.7, .22, B); b(0, 1.3, 5.26, 1.3, 1, .06, '#ffe9a8', 'neon'); b(.7, 1.1, 5.28, .14, .14, .12, '#ffd23f'); b(0, .02, 6.1, 2.4, .05, 1.5, '#8a6a52');
    // the roof, twice
    const tier = (h, w, d, u, v, t, c) => { const g = new THREE.CylinderGeometry(1, 1, 1, 4, 1).rotateY(PI / 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0, a = Math.sign(p.getX(i)), e = Math.sign(p.getZ(i)); if (Math.abs(p.getX(i)) + Math.abs(p.getZ(i)) < .01) continue; p.setXYZ(i, a * (top ? u : w), top ? t : 0, e * (top ? v : d)); } g.computeVertexNormals(); k.g(x, z).add(g.toNonIndexed(), x, y + h, z, c); b(0, h - .16, 0, w * 2 + .1, .2, d * 2 + .1, '#ffc53d'); for (const a of [-1, 1]) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.o(x + a * (w - .2 + i * .24), y + h + .06 + i * i * .1, z + e * (d - .2 + i * .24), .3 - i * .045, i === 3 ? '#ffc53d' : c); for (let i = -4; i <= 4; i++) for (const e of [-1, 1]) k.g(x, z).add(new THREE.CylinderGeometry(.09, .09, Math.hypot(d - v, t), 8).rotateX(e * -Math.atan2(d - v, t)), x + i * (w + u) / 9.6, y + h + t / 2 + .05, z + e * (d + v) / 2, L.nd ? '#a32d20' : '#176446'); };
    b(0, 4.6, 0, 11, 2.6, 6.4, W); tier(4.7, 8.6, 6.2, 5.6, 3.4, 1.5, A); tier(7.2, 6.6, 4.4, 2.6, 1.6, 1.4, A);
    // the bowl
    { const h = y + 8.5, c = (g, dy, col) => k.g(x, z).add(g, x, h + dy, z, col); k.cy(x, h, z, 1.5, .5, '#fff'); k.cy(x, h + .5, z, 1.5, 1.9, '#ffffff', 3.1, 'plain', 36); k.cy(x, h + 1.7, z, 2.72, .34, A, 2.95, 'plain', 36); k.cy(x, h + 2.3, z, 2.9, .14, L.nd ? '#e8b04a' : '#d99a4a', 2.95, 'plain', 36); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .5 + (i % 4) * .42; c(new THREE.TorusGeometry(.75, .13, 7, 18).rotateX(PI / 2 + .2 * sin(i)).translate(cos(a) * r, 0, sin(a) * r), 2.5 + (i % 3) * .1, i % 2 ? '#fff6e2' : '#ffe9b0'); } for (let i = 0; i < 3; i++) k.o(x - 1.5 + i * .5, h + 2.66, z + 1.3 - i * .3, .5, '#b5654a', 1.1, .22, .8); for (let i = 0; i < 6; i++) k.o(x + 1.3 + cos(i) * .5, h + 2.7, z - .9 + sin(i) * .5, .28, i % 2 ? '#4fae4a' : '#7cc24f', 1, .5, 1); k.o(x + 1.5, h + 2.75, z + 1.1, .5, '#a8dc4a', 1, .4, 1); for (const s of [0, .5]) c(new THREE.CylinderGeometry(.1, .07, 5.6, 8).rotateZ(-.75).rotateY(.5 + s * .3), 4 + s * .3, WD); }
    // lanterns, plants, and two tables outside
    for (let i = 0; i < 8; i++) { const a = x - 7 + i * 2; k.cy(a, y + 4.06, F + f * 1.05, .02, .5, INK); k.o(a, y + 3.8, F + f * 1.05, .3, ['#ff6b4a', '#ffd98a', '#7fe0a8', '#ff9ac0'][i % 4], 1, 1.15, 1, 'neon'); k.cy(a, y + 3.36, F + f * 1.05, .03, .14, '#ffc53d'); } for (const s of [-1, 1]) { const a = x + s * 5.2, c = z + f * 7.4; k.cy(a, y, c, .1, .74, MT); k.cy(a, y + .74, c, .8, .08, A); addBox(a, c, 1.4, 1.4, y - 1, y + .8); for (const q of [-1.15, 1.15]) { k.cy(a + q, y, c, .28, .46, B, .22); k.cy(a + q, y + .46, c, .32, .08, '#ffc53d'); } k.cy(a, y + .82, c, .16, .16, '#fff', .28); k.cy(a, y + .96, c, .25, .02, '#d99a4a'); k.cy(a + .4, y + .82, c + .3, .06, .26, RD); }
    sign(x, y + 5.5, F + f * 1.32, f > 0 ? 0 : PI, n, L.s, A, 7.4, 0); (spots.caros ||= []).push({ x, z, n }); spots.doors.push({ x, z: F + f * .9, y: y + .02, nx: 0, nz: f, kind: 'cafe', name: n, i: id++, far: 1 });
  }
  k.done(city);
}
const INK = '#2a2438';
