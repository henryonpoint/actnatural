// Mayor Maynott. He runs the town, he has opinions about everything you do, and he will put your ideas into law. He just might!
import * as THREE from 'three';
import { S as SFX } from './audio.js';
import { G, $, P, scene, crowd, cars, toast, banner, say, save, PK, rr, burst, portraits, wrap, nightV } from './main.js';
import { Geo, mats, spots, groundH, pushOut } from './city.js';
import { choices } from './items.js';
import { crew } from './crew.js';
import { FEST } from './people.js';
import { heroName } from './heroes.js';
import { makeHero } from './models.js';
import { clearHeat, emote, delCar } from './play.js';
import { itemGeo } from './items.js';
import { setWay } from './gps.js';
import { HALL, hallTick, paintBanner } from './hall.js';
const { sin, cos, PI, min, max, hypot, floor, round, random, atan2, abs } = Math, len = o => Array.isArray(o) ? o.length : o && typeof o === 'object' ? Object.keys(o).length : +o || 0, sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), NM = 'Mayor Maynott';
/* ---------- the little card where he talks to you, wherever you are ---------- */
const box = document.createElement('div'); box.id = 'mayc'; box.className = 'hide'; box.innerHTML = '<img alt=""><div><b></b><p></p></div>'; document.querySelector('#hud').append(box); let said = 0, wait = [], cool = 0;
export function mayorSay(t, now) { if (G.mayQ && !now) return; if (now) { wait = [t]; cool = 0; said = 0; return; } wait.push(t); if (wait.length > 2) wait.shift(); }
function card(dt) { if (said > 0) { said -= dt; if (said <= 0) box.classList.add('hide'); } cool -= dt; if (said <= 0 && cool <= 0 && wait.length && (G.state === 'play')) { const t = wait.shift(), i = box.querySelector('img'); i.src = portraits.npc_mayor || ''; box.querySelector('b').textContent = NM; box.querySelector('p').textContent = t; box.classList.remove('hide'); said = 3.4 + t.length * .045; cool = said + 7; SFX.blip(.75); } if (G.state === 'title') box.classList.add('hide'); }
export const portraitOf = k => k === 'mayor' ? portraits.npc_mayor : portraits.faceOf?.(G.hero || G.look);
/* ---------- town points: he keeps score of every nice thing you do ---------- */
export const RANKS = [[0, 'New in Town', ''], [40, 'Good Neighbor', '$50 and his phone number'], [100, 'Citizen of the Month', 'your picture in Town Hall'], [200, 'Town Hero', 'a statue of YOU by the park'], [350, 'Deputy Mayor', 'change the law as often as you like'], [600, 'Honorary Mayor', 'a golden statue and a town party']];
export const civ = () => G.civ || 0; const rankOf = v => RANKS.filter(r => v >= r[0]).length - 1; export const rank = () => rankOf(civ());
export function points(n, why) { const a = rank(); G.civ = max(0, civ() + n); if (why && n) toast(`${why}  ${n > 0 ? '+' : ''}${n} town points`); const b = rank(); if (b > a && b > (G.civR || 0)) { G.civR = b; const [, t] = RANKS[b]; setTimeout(() => { banner(t + '!', 'The Mayor has made it official.', 4200); SFX.win(); burst(P.x, P.y + 2.4, P.z, 60, ['#ffd23f', '#fff', '#ff5b4a', '#5fb0ff'], .16, 7, 6); }, 900); if (b === 1) { G.coins += 50; mayorSay('You are a Good Neighbor now! Here is $50. If the police ever chase you, come see me. I know a guy. I am the guy.', 1); } else if (b === 2) mayorSay('Citizen of the Month! Your portrait is up in Town Hall. We had to use the TALL frame.', 1); else if (b === 3) mayorSay('You are a Town Hero. I put up a statue of you by the park. It was going to be me, but the hat kept falling off.', 1); else if (b === 4) mayorSay('Deputy Mayor! Now you can change the law whenever you like. Please do not tell the judge.', 1); else if (b === 5) { mayorSay('Honorary Mayor! There is nothing left to give you. Except a GOLD statue. And a party. Look UP!', 1); party = 14; } statueFor(); } save(); }
// everything he notices. [how many so far, points each, what he says]
const W = [
  [() => (G.done || 0) + sum(G.prog), 12, ['I heard you helped somebody today. I told everyone I sent you. Did I send you?', 'Another good deed! The town newspaper wants an interview. I said you only say "Mrrgh."', 'People are talking about you! Nice things! I checked!']],
  [() => sum(G.shifts), 4, ['Hard at work! I love work. I could watch it all day.', 'You did a whole shift? I did a shift once. I still talk about it.']],
  [() => len(G.homes) + (G.home?.own ? 1 : 0), 12, ['You bought a HOUSE? Welcome to the neighborhood! I will bring a pie. I will eat some on the way.', 'A new home! Property taxes are one hug per year.']],
  [() => len(G.pets), 8, ['A new pet! I have made it an honorary citizen. It can vote now.', 'I saw your new friend. Does it need a tiny top hat? I have a tiny top hat.']],
  [() => len(G.garage), 6, ['Nice wheels! Please keep them on the road. That is the wide gray part.', 'A new car! I looked for you at the driving test. You were not on the list. Or in the building.']],
  [() => len(G.fish), 3, ['You caught a new kind of fish! I named it Greg.', 'Fishing! A calm hobby for calm people with large teeth.']],
  [() => len(G.album), 4, ['Lovely photo of the town! I am not in it. I noticed.', 'I am hanging your picture in my office. Next to me. And me.']],
  [() => (G.gm || 0) + (G.gw || 0), 8, ['Teamwork! I cried a little. It was windy.']],
  [() => len(G.ducks), 3, ['You found a golden duck! There used to be a law about those. I lost the law.']],
  [() => (G.homers || 0), 2, ['A HOME RUN! It landed in my soup. I am keeping the ball.']],
  [() => (G.ace ? 1 : 0), 10, ['A HOLE IN ONE! I am declaring a holiday. It is over now. It was short.']],
  [() => (G.kartWins || 0), 5, ['You won a race! You drive like the wind. The wind also hits things.']],
  [() => (G.cardW || 0), 2, ['You win at cards? Remind me never to bet the park again.']],
  [() => (G.belt || 0), 6, ['A new karate belt! Mine is just for my pants.']],
  [() => (G.spar || 0), 4, ['You beat Karate Jon? He taught ME karate! I learned to fall over. I am very good at it.', 'I saw your match! I sat in the front! I got a petal in my eye!']],
  [() => (G.gave || 0), 2, ['You SHARE your food? Out loud? In public? Beautiful.']],
  [() => (G.career?.lv || 0), 10, ['A promotion! Soon you will have a corner office. Then a corner of my office.']],
  [() => (G.arrests || 0), -8, ['You were ARRESTED? I told them it was a costume party. Please be good.', 'Jail again? I left you a cake. There is a spoon in it. I did not say why.']],
  [() => (G.lit || 0), 0, ['Fireworks! I thought it was my birthday. It is not. I checked my hat.']],
  [() => (G.dug || 0) > 0 ? 1 : 0, 5, ['You dug up TREASURE? In MY sand?']],
  [() => (G.flown ? 1 : 0), 4, ['Was that you in the helicopter? You waved. I waved. I dropped my sandwich.']]
]; let snap = null, look = 0;
function watch(dt) { if ((look -= dt) > 0) return; look = 1; const v = W.map(w => w[0]()); if (!snap) { snap = v; if (G.civ === undefined) { G.civ = min(95, v.reduce((a, n, i) => a + n * max(0, W[i][1]), 0) >> 1); G.civR = rank(); } statueFor(); return; } v.forEach((n, i) => { const d = n - snap[i]; if (d > 0) { const w = W[i]; if (w[1]) points(w[1] * min(d, 3), w[1] > 0 ? 'The Mayor noticed.' : 'The Mayor is disappointed.'); if (random() < .8 || w[1] < 0) mayorSay(PK(w[2])); } }); snap = v; }
/* ---------- the statue across the street ---------- */
let stat = null, sk = ''; function statueFor() {
  const at = spots.statue; if (!at) return; const r = max(rank(), G.civR || 0), k = r >= 3 ? (G.hero || G.look) + (r >= 5 ? 'g' : 's') + G.fit : 'm'; if (k === sk) return; sk = k; if (stat) stat.removeFromParent(); stat = new THREE.Group(); const gold = new THREE.MeshToonMaterial({ color: r >= 5 ? '#ffc93d' : '#aeb8bd' });
  if (r >= 3) { const H = makeHero(G.hero || G.look); H.wear(G.fit, {}); H.root.scale.set(...H.HX.size).multiplyScalar(1.25); H.root.updateMatrixWorld(true); H.root.traverse(m => { if (m.isMesh) { m.material = gold; m.castShadow = true; } }); stat.add(H.root); } else { const g = new Geo(), c = '#aeb8bd'; g.add(new THREE.SphereGeometry(.62, 26, 20), 0, 1.25, 0, c, 1, 1.05, .9).add(new THREE.SphereGeometry(.4, 24, 18), 0, 2.2, 0, c).add(new THREE.CylinderGeometry(.34, .32, .55, 24), 0, 2.78, 0, c).add(new THREE.CylinderGeometry(.55, .55, .07, 26), 0, 2.5, 0, c); for (const s of [-1, 1]) { g.add(new THREE.CapsuleGeometry(.16, .55, 6, 14), s * .25, .4, 0, c).add(new THREE.SphereGeometry(.15, 14, 10), s * .14, 2.08, -.36, c, 1.3, .6, .6); } g.add(new THREE.CapsuleGeometry(.13, .7, 6, 14).rotateZ(-.7), -.72, 1.75, 0, c).add(new THREE.CapsuleGeometry(.13, .6, 6, 14).rotateZ(.9), .7, 1.25, -.1, c); const m = new THREE.Mesh(g.build(), mats.plain); m.castShadow = true; stat.add(m); }
  stat.position.set(at[0], at[1] + 1.9, at[2]); if (r >= 3) stat.rotation.y = PI; scene.add(stat); const c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f0b93a'; g.fillRect(0, 0, 768, 256); g.fillStyle = '#2a2438'; g.textAlign = 'center'; g.font = '84px Shrikhand, Georgia'; g.fillText(r >= 3 ? heroName() : 'Me', 384, 122, 700); g.font = '600 46px Lexend, sans-serif'; g.fillText(r >= 5 ? 'Honorary Mayor' : r >= 3 ? 'Town Hero' : '(paid for by me)', 384, 198); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; spots.plaque.material.map?.dispose(); spots.plaque.material.map = t; spots.plaque.material.needsUpdate = true;
}
/* ---------- town laws ---------- */
export const LAWS = {
  dance: ['Everybody Dance Day', 'Everybody in town has to dance. Even Greg.', 'By order of ME: feet must move!'],
  big: ['Big Head Day', 'Everyone gets a very big head. Mine was first.', 'I can see my own ears. It is wonderful!'],
  free: ['Free Snack Day', 'Every food cart gives its food away.', 'Snacks are FREE! I am at a cart right now. Do not look for me.'],
  nap: ['Police Nap Day', 'The police stay in bed. So does Critter Control.', 'Shhh. The police are napping. Tiptoe!'],
  boing: ['Bouncy Day', 'Everyone jumps twice as high.', 'Gravity is only a suggestion now. Boing!'],
  pay: ['Double Pay Day', 'Every job pays double.', 'Double pay! I am giving MYSELF a job!'],
  duck: ['Duck Day', 'Every car wears a duck. Every horn quacks.', 'Quack. That is the whole speech.'],
  hats: ['Fancy Hat Day', 'Everybody has to wear a top hat, like me.', 'FINALLY. Everybody looks correct.']
}, LONG = 360; let law = null, lawN = 0; // law: [id, when it was signed]
export const isLaw = k => !!law && law[0] === k, lawLeft = () => law ? max(0, LONG - (Date.now() - law[1]) / 1000) : 0;
const pill = document.createElement('div'); pill.id = 'lawp'; pill.className = 'hide'; document.querySelector('#hud').append(pill);
function setLaw(id, at, who) { if (law) offLaw(); law = [id, at]; onLaw(); const L = LAWS[id]; banner('It is the LAW!', `${who ? who + ' made today ' : 'Today is '}${L[0]}. ${L[1]}`, 4600); SFX.win(); for (let i = 0; i < 4; i++) burst(P.x + rr(-3, 3), P.y + 3, P.z + rr(-3, 3), 22, ['#ffd23f', '#fff', '#ff5b4a', '#5fb0ff'], .15, 5, 5); mayorSay(L[2], 1); }
export function lawMenu() {
  if (law && rank() < 4 && lawLeft() > LONG - 90) { toast('"One law at a time! Let the ink dry first."', 1); return; } if (G.mission) { toast('Finish your mission first.', 1); return; }
  choices('The Law Machine', law ? `Right now it is ${LAWS[law[0]][0]}. Pick something new and pull the lever.` : 'Pick a law and pull the lever. It lasts a while, and everybody has to do it.', [...Object.entries(LAWS).map(([k, L]) => [L[0], () => { if (isLaw(k)) { toast('It already is.'); return; } SFX.clank(); G.shake = .2; setTimeout(() => { setLaw(k, Date.now(), ''); G.laws = (G.laws || 0) + 1; if (G.laws < 6) points(4); save(); }, 500); }, L[1], isLaw(k)]), ...(law ? [['Cancel the law', () => { offLaw(1); law = null; toast('The law is over. Everybody stops at once. It is awkward.'); }, 'Back to normal']] : [])]);
}
let hatsWere = null; const ducks = new Map(); let duckM = null;
function respawn() { for (const p of [...crowd.list]) if (!p.role && hypot(p.x - P.x, p.z - P.z) > 9) crowd.remove(p); for (let i = 0; i < 30; i++) G.play.spawnPed?.(true); }
function onLaw() { const k = law[0]; crowd.big = k === 'big' ? 1.75 : 1; if (k === 'hats') { hatsWere = [FEST.v]; FEST.v = ['tophat', '#2a2f5c', '#d8332e', .97]; if (!P.in) respawn(); } }
function offLaw() { if (!law) return; const k = law[0]; crowd.big = 1; if (k === 'hats' && hatsWere) { FEST.v = hatsWere[0]; hatsWere = null; if (!P.in) respawn(); } if (k === 'dance') for (const p of crowd.list) if (!p.role && p.st === 'dance') p.st = 'walk'; for (const [c, m] of ducks) m.removeFromParent(); ducks.clear(); }
export const lawJump = () => isLaw('boing') ? .5 : 1, lawPay = v => isLaw('pay') ? v * 2 : v;
let lt = 0; function lawTick(dt) {
  if (law && lawLeft() <= 0) { offLaw(); const n = LAWS[law[0]][0]; law = null; toast(`${n} is over.`); mayorSay('That law is all used up. Come to Town Hall and make me a new one!'); } if ((lt -= dt) > 0) return; lt = .5; pill.classList.toggle('hide', !law || G.state !== 'play'); if (!law) return; const s = round(lawLeft()), t = `${LAWS[law[0]][0]}  ${floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (pill.textContent !== t) pill.textContent = t;
  if (law[0] === 'dance') { for (const p of crowd.list) if (!p.role && ['walk', 'phone', 'photo'].includes(p.st)) { p.idle = false; p.st = 'dance'; } if (random() < .3) { const p = PK(crowd.list); if (p && hypot(p.x - P.x, p.z - P.z) < 25) emote(p.x, p.y + 2.4, p.z, PK(['♪', '♫']), .5); } }
  if (law[0] === 'duck') { duckM ||= new Geo().add(new THREE.SphereGeometry(.34, 20, 14), 0, .26, 0, '#ffd23f', 1, .8, 1.25).add(new THREE.SphereGeometry(.24, 18, 14), 0, .66, .24, '#ffd23f').add(new THREE.SphereGeometry(.11, 12, 8), 0, .62, .5, '#ff8a2a', 1.1, .5, 1).add(new THREE.SphereGeometry(.04, 8, 6), .1, .74, .43, '#2a2438').add(new THREE.SphereGeometry(.04, 8, 6), -.1, .74, .43, '#2a2438').build(); for (const [c, m] of ducks) if (!cars.includes(c)) { m.removeFromParent(); ducks.delete(c); } for (const c of cars) if (!ducks.has(c) && !c.S.bike && !c.S.boat && !c.S.fly && !c.S.ski) { const m = new THREE.Mesh(duckM, mats.plain); m.position.set(0, c.S.hr - (c.S.lift || 0), c.S.kart ? -.8 : c.S.zc || 0); m.scale.setScalar(1.25); m.castShadow = true; c.g.userData.body.add(m); ducks.set(c, m); } }
}
/* ---------- things he turns up for around town ---------- */
const KINDS = { ribbon: ['is cutting a ribbon', 'Cut the ribbon'], speech: ['is giving a speech', 'Clap very hard'], hat: ['has lost his hat', 'Help him find his hat'], photo: ['wants a picture with somebody tall', 'Take a selfie with the Mayor'] };
let E = null, next = 40, seen = new Set(), M = null; // E: { id, k, d (door), end }
const spotAt = d => { const x = d.x + d.nx * 1.9, z = d.z + d.nz * 1.9; return { x, z, h: atan2(d.nx, d.nz), y: groundH(x, z, d.y + 2) }; };
const okDoor = d => d && !d.shut && !d.prop && !['mine', 'jail', 'hall', 'home'].includes(d.kind) && d.y < 2;
export const callMayor = k => { const e = plan(); if (e) { if (k) e.k = k; begin(e); } return E; };
function plan() { const L = spots.doors.filter(d => okDoor(d) && abs(hypot(d.x - P.x, d.z - P.z) - 95) < 55); if (!L.length) return null; const d = PK(L), k = PK(['ribbon', 'ribbon', 'speech', 'hat', 'photo']); return { id: floor(random() * 1e8), k, d, end: Date.now() + 210000 }; }
const says = () => { const n = E.d.name; return { ribbon: `I am cutting a ribbon at ${n}! I have the big scissors! Come quick, before I cut something else!`, speech: `I am giving a speech outside ${n}. So far the crowd is a pigeon. Come and clap?`, hat: `EMERGENCY outside ${n}! My hat blew away! I feel so SHORT!`, photo: `I am outside ${n} and I need a photo with somebody tall. You are the tallest person I know.` }[E.k]; };
function begin(e, quiet) { drop(); E = e; if (!quiet) { mayorSay(says(), 1); } }
function drop() { if (M) { for (const p of M.ppl) crowd.remove(p); M.g.removeFromParent(); M = null; } E = null; }
const hatAt = () => { const s = spotAt(E.d), a = E.id % 628 / 100, p = { x: s.x + sin(a) * 26, z: s.z + cos(a) * 26 }; pushOut(p, .6, .4, 3); return p; };
function stage() {
  const s = spotAt(E.d), g = new THREE.Group(), q = new Geo(), f = [sin(s.h), cos(s.h)], r = [cos(s.h), -sin(s.h)], at = (a, b) => ({ x: s.x + r[0] * a + f[0] * b, z: s.z + r[1] * a + f[1] * b }), ppl = [], add = (o, a, b, h) => { const p = at(a, b); pushOut(p, .35, .4, 2); const c = crowd.add({ role: 'npc', st: 'post', y: groundH(p.x, p.z, s.y + 1), h, ...p, ...o }); if (c) { c.boss = 1; ppl.push(c); } return c; };
  const m = add({ cast: E.k === 'hat' ? 'mayorx' : 'mayor' }, E.k === 'ribbon' ? 1.1 : 0, 0, s.h); for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1, k = i >> 1, a = e * (3 + k * .95), b = .5 + k * .95; add({ st: 'post' }, a, b, s.h + PI + e * 1.1); }
  for (const c of [...cars]) if (c.mode === 'parked' && !c.own && hypot(c.x - s.x - f[0] * 3.4, c.z - s.z - f[1] * 3.4) < 5.4) delCar(c);
  let rib = null; if (E.k === 'ribbon') { for (const e of [-2.4, 2.4]) { const p = at(e, 1); q.add(new THREE.CylinderGeometry(.09, .12, 1.25, 16), p.x, s.y + .62, p.z, '#f0b93a').add(new THREE.SphereGeometry(.16, 16, 12), p.x, s.y + 1.3, p.z, '#ffe08a'); } rib = [-1, 1].map(e => { const w = new THREE.Group(), p = at(e * 2.4, 1); w.position.set(p.x, s.y + 1.02, p.z); w.rotation.y = s.h; const k = new THREE.Mesh(new THREE.BoxGeometry(2.4, .2, .03).translate(-e * 1.2, 0, 0), new THREE.MeshToonMaterial({ color: '#e8303a' })); w.add(k); g.add(w); return w; }); }
  if (E.k === 'speech') { const p = at(0, 1); q.add(new THREE.BoxGeometry(1.1, 1.15, .7).rotateY(s.h), p.x, s.y + .57, p.z, '#7a4a2e').add(new THREE.BoxGeometry(1.3, .1, .9).rotateY(s.h), p.x, s.y + 1.18, p.z, '#9a6238').add(new THREE.CylinderGeometry(.02, .02, .4, 8), p.x, s.y + 1.4, p.z, '#2a2438').add(new THREE.SphereGeometry(.08, 12, 10), p.x, s.y + 1.62, p.z, '#2a2438'); }
  let hat = null; if (E.k === 'hat') { const h = hatAt(); hat = new THREE.Mesh(hatG(), mats.plain); hat.castShadow = true; hat.position.set(h.x, groundH(h.x, h.z, s.y + 1) + .1, h.z); g.add(hat); M0 = h; } if (q.p.length) { const b = new THREE.Mesh(q.build(), mats.plain); b.castShadow = true; g.add(b); } scene.add(g); M = { g, ppl, m, rib, hat, s, at, n: 0, t: 0, got: 0, act: at(0, E.k === 'photo' || E.k === 'hat' ? 1.7 : 2), over: 0 };
} let M0 = null, hg = null; const hatG = () => hg ||= new Geo().add(new THREE.CylinderGeometry(.42, .42, .06, 28), 0, .03, 0, '#2a2f5c').add(new THREE.CylinderGeometry(.27, .25, .5, 28), 0, .3, 0, '#2a2f5c').add(new THREE.CylinderGeometry(.262, .258, .1, 28), 0, .12, 0, '#d8332e').build();
function finish(pay, pts, line) { seen.add(E.id); G.mayE = (G.mayE || 0) + 1; G.coins += pay; SFX.coin(); points(pts, `+$${pay}.`); mayorSay(line, 1); M.over = .01; for (const p of M.ppl) if (p !== M.m) p.st = 'dance'; if (M.m) M.m.st = 'wave'; if (G.way?.may) G.way = null; }
const CLAP = ['"My fellow citizens! And also Greg!"', '"This town has a bright future! I have seen it. I squinted!"', '"In conclusion: HATS. Thank you!"'];
export function mayorActs(o) {
  if (!M || M.over || P.in || P.car || G.mission || seen.has(E.id)) return; const k = E.k;
  if (k === 'hat') { if (!M.got) { if (M.hat) o(M0.x, M0.z, 1.9, 'Pick up a very fancy hat', () => { M.got = 1; M.hat.visible = false; SFX.grab(); toast('The hat! It smells like soup and power.'); mayorSay('Is that MY HAT? Bring it here! Gently! It has feelings!', 1); }); o(M.act.x, M.act.z, 1.9, 'Ask about the hat', () => toast('"It went THAT way! It is tall and blue and it is my best friend!"')); } else o(M.act.x, M.act.z, 2.1, 'Give the Mayor his hat', () => { M.got = 2; const p = M.m; if (p) { crowd.remove(p); M.ppl.splice(M.ppl.indexOf(p), 1); const n = crowd.add({ role: 'npc', cast: 'mayor', x: p.x, z: p.z, y: p.y, h: p.h, st: 'wave' }); if (n) { n.boss = 1; M.ppl.push(M.m = n); } } SFX.win(); finish(20, 10, 'My HAT! I am tall again! You are the best person in this town. I made a list. You are all of it.'); }); return; }
  o(M.act.x, M.act.z, 2.2, KINDS[k][1], () => {
    if (k === 'ribbon') { SFX.whip(); P.whip = 1; M.cut = .01; burst(M.act.x, P.y + 1.4, M.act.z, 50, ['#e8303a', '#ffd23f', '#fff', '#5fb0ff'], .16, 6, 6); finish(15, 8, PK([`${E.d.name} is officially OPEN! It was open before. Now it is officially open.`, 'SNIP! Perfect! And nobody lost a tie this time!'])); }
    else if (k === 'speech') { SFX.slap(); SFX.slap(); burst(P.x, P.y + 1.8, P.z, 8, ['#ffd23f'], .1, 2, 2); emote(M.s.x, M.s.y + 2.7, M.s.z, '♥', .6); toast(CLAP[M.n++]); if (M.n > 2) finish(12, 7, 'You clapped THREE times! Nobody ever claps three times! I wrote it in my diary!'); }
    else { P.h = atan2(-sin(M.s.h), -cos(M.s.h)) + PI; P.dance = 1.2; burst(P.x, P.y + 2, P.z, 20, ['#fff'], .3, 3, 1, 0); SFX.ui(); finish(10, 6, PK(['Say CHEESE! ...You said "Mrrgh." Even better.', 'Lovely! You blinked. I blinked. The photo is mostly teeth.'])); }
  });
}
function eventTick(dt) {
  if (crew.net && !crew.lead) { const L = [...crew.peers.values()].find(p => p.s.lead), m = L?.s.mv?.e; if (m && (!E || E.id !== m.id)) { const d = spots.doors[m.d]; if (okDoor(d)) begin({ id: m.id, k: m.k, d, end: Date.now() + m.left * 1000 }, seen.has(m.id)); } else if (!m && E && !M?.over) drop(); }
  else if (!E) { if (G.state === 'play' && !P.in && !G.mission && !G.heat && !G.job && !G.sport && !G.krace && !G.race && !G.co && P.z < 1500 && (next -= dt) < 0) { next = 25; const e = plan(); if (e) begin(e); } }
  if (M && !P.in && hypot(M.s.x - P.x, M.s.z - P.z) < 11 && !G.heat) G.sus = 0; // anybody standing next to the Mayor must be a person
  if (!E) return; const s = spotAt(E.d), D = hypot(s.x - P.x, s.z - P.z), busy = G.mission || G.sport; if (!M && !P.in && D < 88 && !busy && Date.now() < E.end) stage(); if (M) {
    M.t += dt; if (M.m && !M.over) { M.m.talk = E.k === 'speech'; if (E.k !== 'speech') M.m.h += wrap((D < 12 ? atan2(P.x - M.m.x, P.z - M.m.z) : M.s.h) - M.m.h) * min(1, dt * 4); if (E.k === 'hat' && M.m.st !== 'flee' && !M.got) M.m.st = D < 9 ? 'point' : 'angry'; else if (E.k !== 'hat') M.m.st = D < 14 && sin(G.t * .8) > 0 ? 'wave' : 'post'; } if (M.hat && !M.got) { M.hat.rotation.y += dt * 1.2; M.hat.position.y += sin(G.t * 4) * dt * .3; } if (M.cut) { M.cut = min(1, M.cut + dt * 2.4); M.rib.forEach((r, i) => { r.rotation.z = (i ? 1 : -1) * M.cut * 1.35; }); } if (M.over) { M.over += dt; if (M.over > 14 || D > 60) { drop(); next = rr(110, 190); return; } } if (P.in || D > 100 || busy) { const e = E; drop(); if (!seen.has(e.id)) E = e; else next = rr(110, 190); return; } }
  if (Date.now() > E.end && !(M && M.over)) { if (!seen.has(E.id) && D < 220) mayorSay(PK(['Never mind! I did it myself! I also cut my tie!', 'Too late! A pigeon helped me. It did a good job.'])); drop(); next = rr(90, 150); }
}
export const mayorDots = put => { if (E && !seen.has(E.id) && !G.mission) { if (E.k === 'hat' && M && M.got === 0 && M.hat) put(M0.x, M0.z); else { const s = spotAt(E.d); put(s.x, s.z); } } };
export const mayorWay = () => { if (!E || seen.has(E.id)) return null; const s = spotAt(E.d); return { x: s.x + sin(s.h) * 2, z: s.z + cos(s.h) * 2, n: `The Mayor, at ${E.d.name}`, may: 1 }; };
/* ---------- talking to him ---------- */
const HI = ['"There he is! The tallest person in town! Is it the shoes?"', '"Come in, come in! Touch nothing. Except that. And that."', '"Ah! My favorite citizen! I say that to everyone. With you I mean it."', '"You are green today! Or is it the light? It is a good light."'];
export function mayorMenu() {
  const r = rank(), n = RANKS[r + 1], w = mayorWay(); if (G.civN !== 1) { G.civN = 1; say(['mayor', 'Welcome to Town Hall! I am Mayor Maynott. People ask, "Will he fix the roads?" And I say: I may! Or I may NOT!'], ['me', 'Mrrgh.'], ['mayor', 'A deep thinker! I like you already. Do nice things around town and I will notice. I notice everything. Except the holes in the roads.'], ['mayor', 'And see that machine? You can make a LAW with it. A real one. Nobody has ever stopped me.']); save(); return; }
  const L = []; if (G.heat) L.push(['The police are after me!', () => { if (r < 1) { toast('"Oh dear. I only do that for a Good Neighbor. Do some nice things first!"', 1); return; } if (G.pard > G.t) { toast('"AGAIN? Give me ten minutes. My phone is still warm."', 1); return; } G.pard = G.t + 600; clearHeat('One phone call. They all go home.'); mayorSay('I told them you are my cousin. From the tall side of the family.', 1); }, r < 1 ? 'You need to be a Good Neighbor' : 'He makes one phone call']);
  if (w) L.push(['Show me where you need me', () => { setWay(w); toast('Follow the blue arrows.'); }, `He ${KINDS[E.k][0]} at ${E.d.name}`]);
  L.push(['Make a new town law', lawMenu, law ? `Now: ${LAWS[law[0]][0]}` : 'Dancing, ducks, free snacks and more']); L.push(['How am I doing?', () => say(['mayor', `You have ${civ()} town points. That makes you: ${RANKS[r][1]}!`], ['mayor', n ? `At ${n[0]} points you become ${n[1]}. That comes with ${n[2]}.` : 'There is nothing higher. I asked. I am a little jealous.'], ['mayor', 'You get points for being nice, working, finding things, helping me out, and basically everything that is not jail.']), n ? `${civ()} of ${n[0]} points for ${n[1]}` : `${civ()} points. The very top`]);
  L.push(['What does a mayor even do?', () => say(['mayor', PK(['I wave. I cut ribbons. I sign things. On Tuesdays I lose my hat.', 'Mostly I say "Good question." Good question!', 'I decide things! For example: lunch.'])])]); L.push([G.mayQ ? 'You can talk to me again' : 'Please stop messaging me', () => { G.mayQ = G.mayQ ? 0 : 1; save(); toast(G.mayQ ? 'He zips his mouth shut. He waves goodbye to the zipper.' : '"HELLO! I MISSED YOU! It was four seconds!"'); }, G.mayQ ? 'He has been very quiet' : 'He will only speak when you visit']);
  choices(NM, PK(HI), L);
}
export function complain() { choices('Complaint box', 'Write a note. The Mayor reads every single one, out loud, in the bath.', [['The ducks are too loud', () => gripe('"Too LOUD? I will ask them." He has asked them. They said quack.')], ['There are not enough ducks', () => gripe('"FINALLY somebody says it."', 'duck')], ['My snacks cost money', () => gripe('"That IS a problem," he says.', 'free')], ['Nobody dances any more', () => gripe('He reads it twice. He wipes away a tear.', 'dance')], ['Mrrrgh', () => gripe('"Beautifully put," says the Mayor.')]]); }
function gripe(t, l) { SFX.ui(); toast(t); if (l && !law && !G.mission) setTimeout(() => { if (!law) setLaw(l, Date.now(), ''); }, 1800); else if (!G.gripe) { G.gripe = 1; points(3, 'Thank you for your note.'); } }
export function goPress() { toast(PK(['"Do you have an appointment?" "Mrrgh." "Go right in."', '"The Mayor is in a meeting. With a sandwich. Go ahead."', '"Lost something? We have eleven umbrellas and one tooth."', '"To change the law, use the big green machine. To change the Mayor, you cannot."'])); }
/* ---------- friends see the same law and the same Mayor ---------- */
export const mayorOut = () => { const o = {}; if (law) o.l = law; if (E && crew.lead) o.e = [E.id, E.k, spots.doors.indexOf(E.d), max(0, round((E.end - Date.now()) / 1000))]; return o.l || o.e ? o : undefined; };
export const mayorClean = q => { if (!q || typeof q !== 'object') return null; const l = Array.isArray(q.l) && Object.hasOwn(LAWS, q.l[0]) && Number.isFinite(q.l[1]) ? [q.l[0], q.l[1]] : null, e = Array.isArray(q.e) && Object.hasOwn(KINDS, q.e[1]) && Number.isInteger(q.e[0]) && Number.isInteger(q.e[2]) && q.e[2] >= 0 && q.e[2] < spots.doors.length ? { id: q.e[0], k: q.e[1], d: q.e[2], left: min(240, max(0, +q.e[3] || 0)) } : null; return { l, e }; };
function shareLaw() { if (!crew.net) return; const now = Date.now(); for (const p of crew.peers.values()) { const l = p.s.mv?.l; if (!l || l[1] > now + 9e4 || now - l[1] > LONG * 1000 - 3000) continue; if (!law || l[1] > law[1] + 500) { setLaw(l[0], min(l[1], now), p.s.n); } } }
/* ---------- a town party, and every frame ---------- */
let party = 0, pt = 0, up = 0; const HOL = () => G.holPick !== 'off';
export function mayorStart() { const i = new Image(); i.onload = () => paintBanner(i); if (portraits.npc_mayor) i.src = portraits.npc_mayor; statueFor(); }
export function mayorTick(dt) {
  hallTick(dt); watch(dt); card(dt); shareLaw(); lawTick(dt); eventTick(dt); if ((up += dt) > 25 && G.mayHi !== new Date().toDateString()) { G.mayHi = new Date().toDateString(); mayorSay(G.civN ? PK(['Good morning, citizen! Or good night! I did not look outside!', 'You are awake! The town was boring without you. I counted bricks.']) : 'Hello! Mayor Maynott here! I have a brand new Town Hall across from Puddle Park. Come say hi! Wipe your feet! All of them!'); save(); }
  if (party > 0) { party -= dt; if ((pt -= dt) < 0) { pt = .3; const a = random() * 6.3, d = 12 + random() * 12; burst(P.x + sin(a) * d, P.y + 11 + random() * 7, P.z + cos(a) * d, 40, PK([['#ff5b3a', '#ffc93d'], ['#7ff0e0', '#fff'], ['#e8628a', '#ffd23f']]), .3, 10, 6, 5); SFX.boom(); } }
}
export const mayorDraw = () => { if (G.state === 'title') { box.classList.add('hide'); pill.classList.add('hide'); } };
