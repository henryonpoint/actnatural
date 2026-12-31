// Ms. Biscuit, butler of Wong Mansion. She has seen everything. She has seen nothing. She will bring cocoa.
import { G, P, crowd, toast, banner, save, burst, PK } from './main.js';
import { S as SFX } from './audio.js';
import { choices, treat } from './items.js';
import { wear } from './play.js';
import { go, relay } from './manager.js';
import { toW, YS } from './ratz.js';
import { tool } from './staff.js';
import { mantaCar, moveCar, callCar } from './dealer.js';
import { homeAt } from './visit.js';
import { FITS } from './clothes.js';
import { quickCase, caseOpen } from './wongcave.js';
import { wongDoor, padAt } from './wong.js';
import { TOP } from './wongland.js';
const { sin, cos, PI, hypot, atan2, min, max, abs, random, floor } = Math, wrap = a => atan2(sin(a), cos(a)), NAME = 'Ms. Biscuit', CY = '#5fe8ff';
const LOOK = { skin: '#e8b48c', hair: '#e8e4ee', wr: ['topbun', 'eyes', 'lash', 'browB', 'noseA', 'specs', 'smile', 'jacket', 'tie', 'pants'], shirt: '#1b2038', inn: '#ffffff', acc: CY, pant: '#1b2038', shoe: '#0f1220', s: 1.04, wd: .9 };
const HOME = [3.6, 9.4], LIFT = { 4: [9.4, -14.4], 6: [9, -13.6], 5: [-15, -8], 7: [-10, 2.6] }, KITCHEN = [-30.6, -13.4], M = () => G.bisc ||= { w: 0 }, say = (t, bad) => toast(`${NAME}: "${t}"`, bad), today = () => floor(Date.now() / 864e5);
let B = null; const cool = (k, s) => { const m = M(); if ((m[k] || 0) > Date.now()) return false; m[k] = Date.now() + s * 1000; return true; };
const hold = on => { const p = B?.p; if (!p || !!p.tool === !!on) return; if (on) p.tool = tool('tray'); else { p.tool.removeFromParent(); p.tool = null; } };
/* ---------- where she is ---------- */
function appear(k, at) { const [x, z] = toW(k, ...(at || LIFT[k])), p = crowd.add({ role: 'npc', st: 'post', x, z, y: YS[k], h: at ? PI : 0, ...LOOK }); if (!p) return false; Object.assign(p, { boss: 1, calm: 1, fixed: 1 }); B = { ...(B || {}), p, k, t: 0, a: { x, z, r: 1.9, dy: 0, label, fn: talk } }; return true; }
function leave() { if (!B?.p) return; hold(0); crowd.remove(B.p); const A = G.sky?.acts, i = A ? A.indexOf(B.a) : -1; if (i >= 0) A.splice(i, 1); B.p = null; }
export function butlerOff() { if (!B) return; leave(); B = null; }
const label = () => B?.ready ? `Take ${B.ready[1]}` : homeAt(wongDoor()).H ? `Ask ${NAME} for help` : `Talk to ${NAME}`;
/* ---------- what she can do ---------- */
const FOOD = [['juice', 'the hot cocoa', 'Hot cocoa', ['Three marshmallows. I counted.', 'It is exactly warm enough.']], ['fancy', 'the very fancy sandwich', 'A very fancy sandwich', ['I cut the crusts off. I ate the crusts.', 'Cucumber. And something I will not talk about.']], ['donut', 'the donut', 'A donut', ['On a silver tray, so it counts as dinner.', 'Freshly stolen. I mean baked.']], ['pizza', 'the pizza', 'Pizza', ['The gentleman with the hat says hello.', 'I told them it was for a meeting.']]];
const fetchIt = f => { B.job = { f, s: 0, t: 0 }; B.ready = null; say(PK(['At once.', 'I already started. I heard your belly.', 'Right away. Please do not touch anything while I am gone.'])); };
const HINTS = ['One of the library books is much redder than the others.', 'Nobody ever plays the lowest key on the organ. I wonder why.', 'The pickles in the pantry turn left. Do not ask me how I know.', 'I never vacuum under the round rug upstairs. It is... drafty.', 'One of our columns is hollow. Ask the golden duck.', 'The drainpipe behind the house has never had water in it. Not once.', 'The maze behind the house hides something new every day.', 'The slipway in the cave goes down to the sea. Drive in. It will be fine. Probably.', 'Press Q in the car. Hold on to your hat.', 'That waterfall on the west cliff is thinner than it looks.', 'You earn more for a hero case if you wear the suit.', 'There is a pile of rocks by the north road. I dust it on Tuesdays.', 'The orrery in the library is always right. Except about Tuesdays.', 'Heroes who eat run faster. That is just science.'];
function suit() { if (G.fit === 'manta') { wear(G.fit0 && FITS[G.fit0] ? G.fit0 : 'hoodie'); G.fit0 = null; SFX.ui(); say('Very ordinary. Nobody would suspect a thing.'); } else { G.fit0 = G.fit; wear('manta'); SFX.win(); burst(P.x, P.y + 1.2, P.z, 40, [CY, '#fff'], .14, 5, 4); say('I ironed the cape. It was a tablecloth again.'); } save(); }
function police() { if (!cool('p', 150)) { say('They have only just left. Let us give it a minute.'); return; } G.clearHeat(`${NAME}: "He was here all evening, officer. Reading." The police say sorry and go home.`); }
function ready() { const m = mantaCar(); if (!m) { say('It is not here. That worries me a little.'); return; } if (P.car === m) return; const cave = B?.k === 5; say(cave ? 'Turning it around for you now.' : 'I will bring it up to the front. I am a very good driver. Mind the hedge.'); setTimeout(() => { if (P.car === m) return; m.md = 0; m.jm = 0; const q = cave ? padAt() : [-483, TOP + .1, 603, PI * .8]; moveCar(m, ...q); SFX.whoosh(1); SFX.horn(0); burst(q[0], q[1] + 1, q[2], 40, [CY, '#fff'], .2, 6, 4); if (!cave) toast('Beep beep. The Manta is by the fountain. So is half a hedge.'); save(); }, 2600); }
const trouble = () => { const was = caseOpen(), n = quickCase(); say(was ? `You already have a case. "${n}." They are waiting.` : 'I packed you a snack. Do be back before breakfast.'); };
function talk() {
  if (!B?.p) return; B.p.h = atan2(P.x - B.p.x, P.z - B.p.z); if (B.ready) { const f = B.ready; B.ready = null; hold(0); treat(f[0], `${NAME}: "${PK(f[3])}"`); B.fed = G.t; return; }
  const h = homeAt(wongDoor()); SFX.blip(1); if (!h.H) { say(PK(['Welcome to Wong Mansion. Please do not touch the piano.', 'The cellar? What cellar. More tea?', 'Whoever buys this house gets me as well. I am the best part.'])); return; }
  const food = () => choices(NAME, '"What would you like?"', FOOD.map(f => [f[2], () => fetchIt(f)])), m = M(); if (h.guest) { choices(NAME, `"Any friend of ${h.n} is a friend of mine."`, [['I am hungry', food], ['Tell me a secret', () => say(PK(HINTS))]]); return; }
  choices(NAME, PK(['"How can I help?"', '"You have jam on your cape."', '"Another quiet evening at home, I see."']), [
    ...(G.heat ? [['The police are after me!', police, 'She will have a word with them']] : []), ['I am hungry', food, 'She brings it to you on a tray'], ['Get the Manta ready', ready, B.k === 5 ? 'On the turntable' : 'By the fountain, engine warm'], ['Is anybody in trouble?', trouble, 'She picks a hero case for you'], [G.fit === 'manta' ? 'Normal clothes, please' : 'Suit up!', suit, 'Changed in one second'],
    ['Freshen me up', () => { if (!cool('f', 180)) { say('You are as fresh as you are going to get.'); return; } P.energy = 1; P.zoom = G.t + 45; SFX.clear(); burst(P.x, P.y + 1.4, P.z, 30, ['#fff', '#9fe3f0'], .14, 4, 3); say('Hot towel. Cold juice. A small slap. Off you go.'); }, 'Full energy, and fast for a bit'], ['Find anything in the sofas?', () => { if (m.d === today()) { say('I looked already today. Only crumbs left. They are yours too.'); return; } m.d = today(); G.coins += 60; SFX.coin(); burst(P.x, P.y + 1.6, P.z, 24, ['#ffd23f', '#fff'], .12, 4, 4); say('Sixty dollars, a button and a fork. You may keep the fork.'); save(); }, 'Once a day'],
    ['Tell me a secret', () => say(PK(HINTS))], [m.w ? 'Come with me' : 'Please wait here', () => { m.w = m.w ? 0 : 1; say(m.w ? 'I shall stand here and judge the curtains.' : 'Right behind you.'); save(); }]]);
}
/* ---------- on the phone ---------- */
export const hasButler = () => !!G.homes?.wong; export function ringButler() { SFX.ding(); choices(`${NAME} on the phone`, '"Wong residence. Nobody is home, and nobody is a superhero."', [...(G.heat ? [['The police are after me!', police, 'She calls them. They believe her. Everyone does']] : []), ['Send the Manta', () => { const m = mantaCar(); if (!m) { say('I cannot find it. Have you looked in the sea?'); return; } m.md = 0; callCar(m); }, 'It drives itself. Do not tell anybody'], ['Is anybody in trouble?', trouble, 'A hero case, right now'], ['Just saying hello', () => say(PK(['How nice. Are you eating enough?', 'Hello. The moths say hello too.', 'I am in the middle of a pillow fight with the laundry. I am winning.']))]]); }
/* ---------- every frame ---------- */
const CHAT = [['Lovely evening for doing nothing at all. In a cape.', 'I dusted the fish. The stone one.', 'Your left shoe is on your right foot. No? My mistake.', 'I have hidden the vegetables where you will never look: the vegetable drawer.'], ['I do not see a cave. I see a very large cupboard.', 'The moths are behaving today.', 'Please use a coaster on the supercomputer.'], ['I made the bed. Twice. The first time you were still in it.', 'The game room needs dusting. I will have to test every game. Again.']];
export function butlerTick(dt, has, fl) {
  if (!has(4) && !has(5)) { butlerOff(); return; } if (!B) { relay(); if (!has(4) || !appear(4, HOME)) return; B.talk = G.t + 25; } const h = homeAt(wongDoor()), wait = M().w || !h.H, j = B.job;
  if (B.gone > 0) { B.gone -= dt; if (B.gone > 0) return; if (!fl) { B.gone = .5; return; } relay(); if (!appear(fl)) { B.gone = 1; return; } SFX.ding(); }
  if (!B.p) { B.gone = .1; return; } if (!has(B.k)) { leave(); B.gone = .3; return; } const p = B.p, D = fl === B.k ? hypot(P.x - p.x, P.z - p.z) : 99, face = () => { p.v = 0; p.h += wrap(atan2(P.x - p.x, P.z - p.z) - p.h) * min(1, dt * 5); }; B.a.x = p.x; B.a.z = p.z; if (G.sky?.k === B.k && !G.sky.acts.includes(B.a)) G.sky.acts.push(B.a); hold(B.ready || j?.s === 2); p.arm = p.tool ? [-1.05, -.2, -.6] : null; p.look = sin(G.t * .6) * .15;
  if (j) { j.t += dt; if (j.s === 0) { const [x, z] = toW(B.k, ...(B.k === 4 ? KITCHEN : LIFT[B.k])); if (go(B.k, p, x, z, 4.4, dt) || j.t > 16) { j.s = 1; j.t = 0; if (B.k !== 4) { leave(); j.s = 2; B.gone = 4; } else SFX.clank(); } } else if (j.s === 1) { p.v = 0; if (j.t > 2.4) { j.s = 2; j.t = 0; SFX.ding(); } } else { if (fl && fl !== B.k) { leave(); B.gone = 2.5; return; } if (!fl || D < 2.3) { p.v = 0; if (fl) { B.ready = j.f; B.job = null; SFX.ding(); say(`Your ${j.f[2].toLowerCase().replace(/^an? /, '')}.`); } } else go(B.k, p, P.x, P.z, 4.2, dt); } return; }
  if (wait) { if (!h.H && B.k === 4 && !go(4, p, ...toW(4, ...HOME), 2.4, dt)) return; if (D < 6) face(); else p.v = 0; return; }
  if (fl && fl !== B.k) { if ((B.t += dt) > 3.5) { leave(); B.gone = .4; B.t = 0; } p.v = 0; return; } B.t = 0; if (!fl) { p.v = 0; return; } if (D > 3.1) go(B.k, p, P.x, P.z, D > 8 ? 5 : 2.5, dt); else face();
  // she notices things
  if (!B.ready && h.H && !h.guest && P.energy < .3 && D < 9 && G.t - (B.fed ?? -99) > 60) { B.fed = G.t; say('You look like you are about to eat the furniture. One moment.'); B.job = { f: PK(FOOD), s: 0, t: 0 }; } else if (G.t > B.talk && D < 5) { B.talk = G.t + 70 + random() * 60; say(PK(CHAT[B.k === 5 ? 1 : B.k === 6 ? 2 : 0])); }
}
