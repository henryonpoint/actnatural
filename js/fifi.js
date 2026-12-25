// Fifi's Home Goods: furniture, art and nice things for the house. Fifi is a named cast member in people.js; what she sells is the catalog in decor.js.
import { mats } from './city.js';
import { S as SFX } from './audio.js';
import { G, P, toast, PK, burst, save } from './main.js';
import { counter, till, part, mat } from './biz.js';
import { RX, plant } from './rooms.js';
import { CAT, piece, pieces, openDecor } from './decor.js';
const { sin, cos, abs, PI } = Math, W = '#fff4e0', NAVY = '#22305c', GO = '#f0c050', WD = '#9a5a34', DK = '#2a2438';
// put a piece from the catalog out on the floor, with a price
const show = (S, k, x, z, r = 0, hue) => { const D = pieces()[k], m = piece(k, hue), t = r * S.fx; m.position.set(RX + x * S.fx, 0, z); m.rotation.y = t; S.g.add(m); const w = abs(cos(r)) * D[2] + abs(sin(r)) * D[3], d = abs(sin(r)) * D[2] + abs(cos(r)) * D[3]; if (D[4]) { S.s(x, z, w * .9, d * .9, D[4]); S.rec(x, 0, z, w, D[4], d); } else if (D[3] < .3) S.rec(x, .9, z, w + .2, 1.8, .4); else S.rec(x, 0, z, w, .03, d); return [D, w, d]; };
const sell = (S, k, x, z, ax, az) => { const D = pieces()[k]; S.act(ax, az, 1.25, `Look at the ${D[0].toLowerCase()} ($${D[1]})`, () => openDecor(Object.keys(CAT).find(c => CAT[c][k]))); };
const paintIt = () => { SFX.spray(); burst(P.x, 1.7, P.z, 30, ['#ff5b4a', '#ffc53d', '#4cc9b0', '#7a5bd0', '#ff8fb4'], .13, 4, 4); const n = G.arts = (G.arts || 0) + 1; if (n % 3) { toast(PK(['You paint with your tail. It is bold. It is also on the ceiling.', 'You paint a self portrait. "What a lovely cucumber," says a customer.', 'You sign it "A Human."'])); return; } G.coins += 12; SFX.coin(); toast('Somebody BUYS it. $12. Fifi: "I told you! You have an eye. Two of them, even!"'); save(); };
export const FIFI = { fifi: { m: "Fifi's", n: "Fifi's Home Goods", from: 'shop', at: [-27, -139], k: 'home', w: 2, c: [NAVY, '#ffe2a8'], pal: ['#f7ead0', NAVY, '#d3a878'], size: [26, 18], build(S) {
  S.sign("Fifi's Home Goods", 0, 3.1, -8.86, 8, 1.1, NAVY, '#ffe2a8', 'Shrikhand');
  // the art gallery along the back wall
  const wall = [['fishp', -11.2], ['flowp', -9.2], ['splat', -6.7], ['sunset', -3.8], ['gport', 3.6], ['gallery', 6.4]]; for (const [k, x] of wall) { show(S, k, x, -8.84); sell(S, k, x, 0, x, -7.2); } S.b(-7.6, .006, -7, 9.6, .02, 3, '#c9423c', .004); for (const x of [-12, -3.2]) { S.c(x, 0, -5.4, .16, .05, GO); S.c(x, 0, -5.4, .035, .95, GO); S.o(x, 1, -5.4, .08, GO); }
  show(S, 'bust', -11.4, -4.2, .3, 8); sell(S, 'bust', 0, 0, -10.2, -4); show(S, 'bgator', -7, -3.8, -.3); sell(S, 'bgator', 0, 0, -7, -2.5);
  // Fifi at the counter, in the middle of the room
  counter(S, 0, -4.4, 4.6, 1, NAVY); till(S, 1.3, -4.4); S.c(-1.7, 1.12, -4.4, .1, .26, '#7ec8c0', .15); for (let i = 0; i < 5; i++) S.o(-1.7 + cos(i * 1.26) * .13, 1.52 + (i % 2) * .08, -4.4 + sin(i * 1.26) * .13, .09, ['#ff8fb4', '#fff', '#ffc53d'][i % 3]);
  const F = S.npc(0, -5.45, { cast: 'fifi', fem: 1, path: [[-1, -5.45], [.7, -5.45]], post: 1, calm: 1 }); if (F) Object.assign(F, { nm: 'Fifi', lk: 1, ty: { t: 'cheerful', hi: ['"Hi! I am Fifi! Touch everything. That is how you know."', '"Welcome in! What does your house NEED? Trick question. Pillows."', '"I love your jacket. I love your... skin? Is that a texture?"'], c: 1 } });
  S.act(1.3, -3.1, 1.5, 'Shop with Fifi', () => openDecor('Art')); S.act(-1.3, -3.1, 1.3, 'Ask Fifi for advice', () => { if (F) { F.st = 'wave'; setTimeout(() => { if (F.st === 'wave') F.st = 'post'; }, 1800); } toast('Fifi: ' + PK(['"Every room needs one weird thing. In your house, that is you!"', '"Hang art at eye level. YOUR eye level. Wow, okay, up there."', '"Big rug, always. Small rugs look like a bath mat got lost."', '"Turn a lamp on and the big light off. Trust me."', '"Push a painting right up to the wall and it hangs itself. Magic."'])); });
  S.rec(-.3, 0, 5, 7.6, .5, 3.4); // keep the way in clear of automatic clutter
  // a living room you want to move into
  show(S, 'rugs', -8.4, 3, 0, 5); show(S, 'sofa', -8.4, 1.1, 0, 5); show(S, 'coffee', -8.4, 3.2); show(S, 'arm', -11.3, 3, PI / 2, 2); show(S, 'lamp', -10.7, .8); show(S, 'vase', -6, .9, 0, 8); sell(S, 'sofa', 0, 0, -8.4, 2.2); sell(S, 'coffee', 0, 0, -8.4, 4.4); sell(S, 'arm', 0, 0, -10, 3);
  // a dining corner, a sideboard under the mirror wall, and small things
  show(S, 'rugr', 8.6, 3, 0, 4); show(S, 'round', 8.6, 3, 0, 9); for (const [a, h] of [[0, 1], [2.1, 3], [4.2, 5]]) show(S, 'chair', 8.6 + sin(a) * 1.25, 3 + cos(a) * 1.25, a + PI, h); sell(S, 'round', 0, 0, 8.6, 5.6);
  show(S, 'side', 11, -8.4); sell(S, 'side', 0, 0, 11, -7.1); show(S, 'mirrort', 12.3, -4.6, -PI / 2, 9); sell(S, 'mirrort', 0, 0, 11.2, -4.6); show(S, 'clockg', 12.4, -1.4, -PI / 2); sell(S, 'clockg', 0, 0, 11.2, -1.4); show(S, 'screen', 5.4, -4, 0, 4); sell(S, 'screen', 0, 0, 5.4, -2.9); show(S, 'pillow', 3.6, 1.2); sell(S, 'pillow', 0, 0, 3.6, 2.5);
  // shelves of little things in the middle
  S.bs(-2, 0, 1.4, 3, .5, .9, WD); S.b(-2, .5, 1.4, 2.4, .5, .6, WD, .04); S.item('candle', -2.9, 1, 1.4, .9); for (let i = 0; i < 4; i++) { S.c(-2.4 + i * .42, 1, 1.4, .1, .18 + (i % 2) * .1, ['#7ec8c0', '#ff8fb4', '#ffc53d', '#7a5bd0'][i], .07); S.o(-3.1 + i * .72, .6, 1.72, .12, ['#ffc53d', '#ff5b4a', '#fff', '#4cc9b0'][i]); } S.loot('ff', -2, 2.5, 'Pocket a fancy candle', 'candle', 1, 1.1);
  // the easel
  const e = 4.4, z = 6.2; for (const s of [-.35, .35]) S.b(e + s, 0, z, .07, 1.9, .07, WD, .02); S.b(e, .74, z + .06, .9, .07, .16, WD, .02); S.b(e, .82, z + .05, 1.1, .95, .06, W, .02); for (let i = 0; i < 6; i++) S.o(e - .3 + (i % 3) * .3, 1.12 + (i >> 1) * .16, z + .08, .1, ['#ff5b4a', '#ffc53d', '#4cc9b0', '#7a5bd0', '#ff8fb4', '#3f7fd5'][i], 1.2, .8, .3); S.s(e, z, 1, .4, 1.6); S.act(e, z + 1.1, 1.2, 'Paint a masterpiece', paintIt);
  for (const [x, z] of [[-12.2, 7.8], [12.2, 7.8], [12.2, 1.2], [-4.6, -4.4]]) plant(S, x, z); show(S, 'lantern', -3.4, 7.8, 0, 11); show(S, 'lantern', 3.2, 8, 0, 11);
} } };
