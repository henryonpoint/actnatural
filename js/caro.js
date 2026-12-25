// Pho Caro: a pho restaurant in Noodle Row. Caro, who owns it, is a named cast member in people.js; her menu is in cafe.js.
import * as THREE from 'three';
import { spots } from './city.js';
import { S as SFX } from './audio.js';
import { G, P, toast, PK, burst } from './main.js';
import { EAT, bigSign, counter, sit } from './biz.js';
import { RX, plant } from './rooms.js';
import { choices, rest } from './items.js';
import { counterAct } from './cafe.js';
const { sin, cos, PI, random } = Math, W = '#fff4e0', WD = '#8a5a3c', DK = '#2a2438', MT = '#c9d3dd', JADE = '#1f7a55', RED = '#d9433b';
const herbs = () => choices('The herb table', 'Caro grows these on the roof. Put some on your bowl. Or on your head.', [
  ['Basil', () => { rest(.06); SFX.eat(); toast('You smell like a garden now. A fancy garden.'); }, 'Fresh and leafy'],
  ['Lime', () => { rest(.06); SFX.blip(1.6); toast('Your whole face folds in half. Delicious.'); }, 'Squeeze it'],
  ['Bean sprouts', () => { rest(.08); SFX.eat(); toast('Crunch crunch crunch. The whole room turns around.'); }, 'Very loud'],
  ['One tiny chili', () => { P.zoom = G.t + 20; G.shake = .3; SFX.win(); burst(P.x, 2, P.z, 26, ['#ff5b3a', '#ffc53d'], .12, 4, 3); toast('TINY. NOT TINY. Your legs are leaving without you!'); }, 'Caro is shaking her head']]);
EAT['Pho Caro'] = { pal: ['#f8ecd0', JADE, '#c98d5a'], item: ['pho', 'banhmi'], front(S, E) {
  counter(S, -4, -.2, 7.4, 1, JADE);
  const J = S.npc(-2.8, -1.25, { cast: 'caro', fem: 1, path: [[-3.6, -1.25], [-2, -1.25]], post: 1, calm: 1 }); if (J) Object.assign(J, { nm: 'Caro', m: 'beam', lk: 1, ty: { t: 'cheerful', hi: ['"Hi! I am Caro. Yes, THE Caro. It is on the sign."', '"Welcome! My rule is simple. Nobody leaves hungry."', '"I like your tail. I mean your belt. Your belt!"'], c: 1 } });
  counterAct(S, -2.6, 1);
  // the big pot, always steaming, and bowls ready to fill
  S.c(-7, 1.12, -.2, .5, .62, MT); S.c(-7, 1.7, -.2, .53, .06, '#e8eef4'); S.c(-7, 1.75, -.2, .45, .02, '#d99a4a'); for (const s of [-1, 1]) S.b(-7 + s * .55, 1.5, -.2, .14, .07, .22, DK, .03); S.c(-6.75, 1.72, -.2, .025, .62, DK); let q = 0; S.R.tick.push(dt => { if ((q -= dt || .016) < 0) { q = .5; burst(RX - 7 * S.fx + (random() - .5) * .4, 2, -.2, 2, ['#fff', '#f4f0e8'], .16, .4, 1, -1.2); } });
  S.act(-7, 1.1, 1.3, 'Smell the broth', () => { rest(.08); toast(PK(['Star anise. Ginger. Eighteen hours. You float a little.', 'You lean in too far. Your hat is soup now.', 'Caro: "The secret is patience." Also the secret is a secret.'])); });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - (i > 1 ? 1 : 0); j++) { S.c(-5.7 + i * .52, 1.12 + j * .13, -.35, .13, .12, W, .22); S.c(-5.7 + i * .52, 1.22 + j * .13, -.35, .225, .025, JADE); } S.item('pho', -4.35, 1.3, -.05, 1.25); S.item('banhmi', -1.15, 1.24, -.05, 1.1); S.c(-.75, 1.12, -.2, .13, .3, '#e8c39a', .1); for (let i = 0; i < 6; i++) S.c(-.75 + cos(i) * .05, 1.2, -.2 + sin(i) * .05, .012, .42, WD);
  for (let i = 0; i < 5; i++) { S.c(-6.4 + i * 1.25, 0, 1, .05, .66, MT); S.c(-6.4 + i * 1.25, .64, 1, .28, .14, RED); }
  for (const [x, z] of [[-7, 4.4], [-2.8, 4.8]]) E(x, z); for (const [x, z] of [[6.6, .9], [6.6, 4.4]]) E(x, z, 'booth');
  for (const [x, z] of [[-7, 4.4], [-2.8, 4.8], [6.6, .9], [6.6, 4.4]]) { S.c(x - .25, .8, z + .3, .05, .26, RED); S.c(x - .25, 1.06, z + .3, .025, .07, '#5fae3f'); S.c(x + .22, .8, z - .3, .07, .16, W); }
  // herb table under the framed fish print
  S.bs(3, 0, -1.7, 3, .85, .9, WD); ['#4fae4a', '#a8dc4a', '#fff6e2', '#e8384f'].forEach((c, i) => { const x = 1.95 + i * .7; S.c(x, .85, -1.7, .27, .12, W, .3); for (let k = 0; k < 6; k++) S.o(x + cos(k * 1.05) * .13, 1, -1.7 + sin(k * 1.05) * .13, .09, c, 1, .7, 1); }); S.act(3, -.4, 1.5, 'Raid the herb table', herbs);
  S.b(3, 1.5, -2.24, 2.7, 1.5, .1, '#8a3f24', .03); S.b(3, 1.6, -2.19, 2.5, 1.3, .06, '#f6ecd8', .02); S.o(2.9, 2.25, -2.15, .36, '#6f7f8c', 1.9, .85, .16); S.o(2.95, 2.16, -2.12, .28, '#c3ccd0', 1.8, .7, .16); for (const s of [-1, 1]) S.b(3.72, 2.13 + s * .15, -2.15, .32, .24, .06, '#6f7f8c', .05); S.b(2.85, 2.5, -2.15, .5, .16, .05, '#6f7f8c', .05); S.o(2.46, 2.31, -2.06, .05, W); S.o(2.45, 2.31, -2.02, .027, DK);
  S.act(5.3, -1.2, 1.1, 'Admire the fish print', () => toast(PK(['A real fish, pressed in ink. It looks surprised about it.', 'You and the fish share a long, quiet moment.'])));
  // lanterns, plants and a little fountain
  for (let i = 0; i < 8; i++) { if (i === 2) continue; const x = -8.4 + i * 2.4, y = 3 + (i % 2) * .22; S.n.add(new THREE.SphereGeometry(.27, 16, 12), RX + x * S.fx, y, 2.6, ['#ff6b4a', '#ffd98a', '#7fe0a8', '#ff9ac0'][i % 4], 1, 1.12, 1); S.c(x, y + .27, 2.6, .1, .06, DK); S.c(x, y - .34, 2.6, .09, .05, DK); S.c(x, y - .55, 2.6, .025, .22, '#ffc53d'); }
  for (const [x, z] of [[-9.2, 6.6], [9.2, 6.7], [9.2, -1.5], [-9.2, 1.9]]) plant(S, x, z); sit(S, 3.4, 5.6, ['You sit. A bowl of peanuts appears. You did not even ask.', 'The chair is warm. Everything here is warm.']); S.bs(3.4, 0, 6.4, 1.6, .5, .7, JADE, .1);
} };
export function setupPho() { const d = spots.doors.filter(d => d.kind === 'cafe' && !d.shut).sort((a, b) => Math.hypot(a.x + 27, a.z + 203) - Math.hypot(b.x + 27, b.z + 203))[0]; d.name = 'Pho Caro'; spots.pho = { x: d.x + d.nx, z: d.z + d.nz }; return [bigSign('Pho Caro', [JADE, '#ffe9b8'], d, 4.82, .34, 6)]; }
