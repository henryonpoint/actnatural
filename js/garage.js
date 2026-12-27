// Inside Fender Bender Customs: walk in through the door, or drive up to the big ones.
import * as THREE from 'three';
import { G, P, cars, toast, save, PK, burst } from './main.js';
import { CARS, makeCar } from './models.js';
import { startCustom, putOn } from './custom.js';
import { myCars, garage } from './dealer.js';
import { counter, till, clerk, sofa, crates } from './biz.js';
import { choices } from './items.js';
import { POP } from './rooms.js';
import { spots } from './city.js';
import { S as SFX } from './audio.js';
const { sin, cos, abs, PI } = Math, RX = 1300, NV = '#22264a', PK2 = '#ff4fa0', W = '#ffffff', ST = '#8a96a8';
const pickCar = () => {
  const L = myCars().filter(c => !c.S.boat && !c.S.fly), q = spots.paint, near = c => Math.hypot(c.x - q.x, c.z - q.z), last = cars.filter(c => !c.own && !c.sunk && c.mode !== 'traffic' && !c.rd && !c.rem && !c.S.boat && !c.S.fly && near(c) < 26).sort((a, b) => near(a) - near(b)).slice(0, 4), all = [...last, ...L];
  if (!all.length) { choices('Which car?', '"You do not own a car yet. Drive ANY car up to the big doors outside and we will do that one. We never ask where it came from."', [['Ask where to buy one', () => toast('"Wheel Good Deals. Tell Rick that Denty sent you. He will charge you more."')], ['OK', () => {}]]); return; }
  choices('Which car?', '"Roll it in. Looking is free."', all.map(c => [last.includes(c) ? `The ${c.S.n} outside` : `My ${c.S.n}`, () => setTimeout(() => startCustom(c), 60), last.includes(c) ? 'Not yours, so the look will not last' : 'It keeps its new look']));
};
export const GARAGE = { custom: { n: 'Fender Bender Customs', fix: 1, k: 'stock', w: 1, ck: 1, pal: ['#39407a', PK2, '#6a6f8c'], size: [26, 17], build(S) {
  S.sign('Fender Bender', 0, 3.1, -8.36, 8, 1.2, NV, '#ff9ad0', 'Shrikhand');
  // three cars that are having a very good day, on round turning stands
  const LOOK = [['hotrod', '#7a3bd0', { p: 1, p2: '#ffd23f', w: 2, sp: 1 }], ['muscle', '#ff5b3a', { p: 2, p2: '#ffffff', w: 3, sp: 2 }], ['bug', '#39c9b8', { p: 3, p2: '#ff8fb4', w: 1, rb: 1 }]];
  LOOK.forEach(([t, col, k], i) => { const x = -8.2 + i * 6.9, z = -4.3, c = CARS[t], g = makeCar(t, col); try { putOn({ g, type: t }, col, k); } catch (e) { console.error('stand', e); } S.c(x, 0, z, c.L / 2 + .45, .16, NV); S.c(x, .16, z, c.L / 2 + .35, .05, i % 2 ? '#ffd23f' : PK2); g.position.set(RX + x * S.fx, .21, z); g.rotation.y = .6 + i; S.g.add(g); S.s(x, z, c.L * .72, c.L * .72, c.hb); S.R.tick.push(dt => { if (abs(g.position.x - P.x) < 14) g.rotation.y += dt * .3; }); S.act(x, z + c.L / 2 + 1.2, 1.8, 'Admire this one', () => { SFX.ding(); toast(PK(['"Forty hours of work. Thirty nine of them were lunch."', 'You can see your face in it. Your face looks impressed.', '"Do not touch it. Do not breathe on it. Do not think about it."'])); }); });
  // the desk, and Denty
  counter(S, 8.6, 3.2, 4.6, 1, NV); till(S, 9.8, 3.2); clerk(S, 8.6, 1.9, { shirt: PK2, slv: 1, wd: 1.25, hat: 1 }); S.act(8.2, 4.9, 2.2, 'Customize a car', pickCar); S.act(10.8, 4.9, 1.2, 'My cars', garage);
  // a wall of wheels, a tower of tires, tool chests and paint
  for (let i = 0; i < 6; i++) { const x = -11.6 + i * 1.5; S.a.add(new THREE.TorusGeometry(.5, .17, 12, 28), RX + x * S.fx, 2.5, -8.2, '#2a2438'); S.o(x, 2.5, -8.16, .36, ['#dfe6ee', '#ffd23f', PK2, '#5fd0ee', '#ff7a3a', '#8fe06a'][i], 1, 1, .3); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) S.a.add(new THREE.TorusGeometry(.46, .2, 10, 22).rotateX(PI / 2), RX + (-11.8 + j * 1.35) * S.fx, .2 + i * .38, 1.6, i % 2 ? '#38344a' : '#2a2438'); S.s(-10.45, 1.6, 4, 1.4, 1.7); S.act(-10.4, 3.2, 1.7, 'Climb in a tire', () => { SFX.boing(); P.vy = 6; P.on = false; toast(PK(['You fit perfectly. This is not a compliment to either of you.', 'Boing.'])); });
  for (const [x, c] of [[-11.6, '#e8384f'], [-9.8, '#2f8fd8']]) { S.bs(x, 0, 6.6, 1.5, 1.35, .8, c); for (let i = 0; i < 4; i++) { S.b(x, .2 + i * .3, 6.18, 1.3, .22, .05, W, .02); S.b(x, .28 + i * .3, 6.13, .5, .05, .05, ST); } } S.act(-10.7, 5.2, 1.6, 'Borrow a wrench', () => { SFX.clank?.(); toast(PK(['You turn a bolt. Something on the other side of the room falls off.', 'It is the wrong size. They are all the wrong size.'])); });
  for (let i = 0; i < 14; i++) { S.c(-6 + (i % 7) * .62, i < 7 ? 0 : .5, 7.5, .24, .46, POP[i % 7]); S.c(-6 + (i % 7) * .62, (i < 7 ? 0 : .5) + .46, 7.5, .25, .05, ST); } S.s(-4.1, 7.5, 4.6, .6, 1); S.act(-4.1, 6.3, 1.6, 'Smell the paint', () => { SFX.spray?.(); burst(P.x, P.y + 1.5, P.z, 30, POP, .16, 4); toast(PK(['Sneeze! You are now slightly purple.', '"That one is called Regret Orange."'])); });
  // horns to honk
  S.b(12.8, 1.5, -2, .1, 1.5, 3.4, '#ffd23f', .03); [[262, '#e8384f'], [330, '#ff9a3a'], [392, '#6fc43f'], [523, '#5fa8f0']].forEach(([f, c], i) => S.o(12.62, 1.9, -3.2 + i * .8, .2, c)); S.act(11.4, -2, 1.7, 'Honk all the horns', () => { [262, 330, 392, 523, 262, 523].forEach((f, i) => setTimeout(() => { SFX.note(f); if (i === 5) SFX.moo(); }, i * 140)); toast('Everybody in the shop looks at you. One of them is proud.'); });
  sofa(S, 3, 7.4, 3, PK2, PI); crates(S, [[11.6, 6.8, 0, 1.2], [12.1, 5.5]]); S.act(3, 6.1, 1.4, 'Read a car magazine', () => { SFX.blip(1); toast(PK(['"Top ten bumpers." Number three will surprise you. It is a bumper.', 'It is from before you were born. The cars look the same.'])); });
} } };
