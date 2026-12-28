// Story missions: the main story plus side stories told by people on the street.
import * as THREE from 'three';
import { M, burgerGeo, crateGeo } from './models.js';
import { Pet, addPet, active } from './pets.js';
import { addBox, pushOut, WATER, X } from './city.js';
import { TALES } from './tales.js';
import { MAYT } from './mayortale.js';
import { SPIES } from './agents.js';
import { STOCKS } from './stock.js';
// Each run() is a generator: yield a condition, continue when it comes true.
export const talk = (a, ...l) => { a.say(...l); return () => a.G.state === 'play'; };
export const never = () => false;
// a question with funny answers: pick(i) can return extra lines
export const ask = (a, who, t, o, pick) => { a.say([who, t, o, pick]); return () => a.G.state === 'play'; };
export const thing = (a, geo, x, y, z, s = 1, m = M.char) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; q.position.set(x, y, z); q.scale.setScalar(s); a.scene.add(q); a.kill.push(() => a.scene.remove(q)); return q; };
export const pet = (a, k, x, z) => { const p = new Pet(k, x, z, a.groundH(x, z, 1)).into(a.scene); a.kill.push(() => { if (!p.gone) p.drop(); }); return p; };
const door = (a, f) => a.spots.doors.filter(f).sort((p, q) => a.hypot(p.x - a.P.x, p.z - a.P.z) - a.hypot(q.x - a.P.x, q.z - a.P.z))[0];
export const watched = a => a.G.room && a.G.room.npcs.some(p => p.cone && a.inCone(p, 7.4, a.P.x, a.P.z));
const PAW = new THREE.MeshBasicMaterial({ color: '#7a4a2a', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
let pawG; const paws = (a, x, z, h) => { pawG ||= [[0, -.02, .13], [-.14, .13, .06], [-.05, .2, .065], [.05, .2, .065], [.14, .13, .06]]; for (let i = 0; i < 4; i++) for (const [px, pz, r] of pawG) { const s = i % 2 ? .22 : -.22, f = i * .62, lx = px + s, lz = pz + f, wx = x + lx * Math.cos(h) + lz * Math.sin(h), wz = z - lx * Math.sin(h) + lz * Math.cos(h), q = thing(a, new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), wx, a.groundH(wx, wz, 1) + .03, wz, 1, PAW); q.castShadow = false; } };
// a line of animals trotting after the leader
export const parade = (a, L, dt, gap = .85, sp = 4.6) => { let t = a.P; L.forEach((p, i) => { const d = a.hypot(t.x - p.x, t.z - p.z); if (d > (i ? gap : 1.5)) p.go(t.x, t.z, Math.min(sp, (d - (i ? gap : 1.5)) * 4 + 1), dt); else p.v *= .8; p.ground(dt, a.P.y); p.pose(dt); t = p; }); };
export const ticker = a => { let l = a.G.t; return () => { const d = Math.min(.1, a.G.t - l); l = a.G.t; return d; }; };
export const guards = (a, paths, o) => paths.map(p => {
  const g = a.crowd.add({ role: 'guard', x: p[0][0], z: p[0][1], st: 'post', post: 1, path: p, wi: 1, ...o });
  a.kill.push(() => { if (!g) return; g.path = null; if (g.cone) { g.cone.u = false; g.cone.visible = false; g.cone = null; } a.crowd.remove(g); });
  return g;
});
export const MISSIONS = [
  { n: 'Snack Run', sub: 'Every legend starts hungry', pay: 20, at: 'mo', *run(a) {
    const { G, P } = a, s0 = G.clean || 0;
    yield talk(a, ['mo', 'Willie! You popped up in the park again. In daylight. In a hoodie.'], ['mo', 'Okay, listen. I run a snack business. You swipe, I pay, nobody asks a rat for receipts.'], ['me', 'Mrrrgh.'], ['mo', 'Sneak up to a food cart. When the vendor turns around his cone goes green. THAT is when you swipe.']);
    const near = () => { let b = null, d = 1e9; for (const c of G.carts) if (c.cd < G.t) { const q = a.hypot(c.x - P.x, c.z - P.z); if (q < d) { d = q; b = c; } } return b; };
    const c = near(); G.obj = { t: 'Swipe a snack while the vendor looks away', x: c.x, z: c.z }; let tm = 0;
    yield () => { if (G.t > tm) { tm = G.t + 1; const q = near(); if (q) { G.obj.x = q.x; G.obj.z = q.z; } } return G.snacks.length > 0; };
    const m = a.spots.manholes.slice().sort((p, q) => a.hypot(p.x - P.x, p.z - P.z) - a.hypot(q.x - P.x, q.z - P.z))[0];
    yield talk(a, ['mo', (G.clean || 0) > s0 ? 'Smooth. Smooth like warm butter on a warmer rat.' : 'He SAW you. Everybody saw you. Never mind. Get underground.'], ['mo', 'Manholes are your front door. Dive in and bring me the goods.']);
    const s = G.sold || 0; G.obj = { t: 'Dive down the manhole', x: m.x, z: m.z }; yield () => P.in;
    G.obj = { t: 'Sell your snacks to Mo', x: a.LX - 6.5, z: -3 }; yield () => (G.sold || 0) > s || !G.snacks.length;
    yield talk(a, ['mo', 'Beautiful. Come see me when you want a real job.']);
  } },
  { n: 'Human Costume', sub: 'Coat first, questions later', pay: 30, at: 'mo', *run(a) {
    const { G } = a, s = a.spots.costume; if (!G.owned.includes('trench') && !G.paidCoat) { G.coins += 60; G.paidCoat = true; }
    yield talk(a, ['mo', 'That suspicion meter up top? People stare, it fills. It fills all the way, somebody screams.'], ['mo', 'So we get you a disguise. Here is sixty bucks. Go to Disguise the Limit, south of the park, and buy the trench coat.'], ['mo', 'Walk there. WALK. When you run on all fours it really undercuts the whole human thing.']);
    G.obj = { t: 'Buy the trench coat', x: s.x, z: s.z }; yield () => G.owned.includes('trench');
    G.obj = { t: 'Put on the trench coat', x: s.x, z: s.z }; yield () => G.fit === 'trench' && G.state === 'play';
    yield talk(a, ['me', 'Mrrgh. Taxes.'], ['mo', 'Wow. I would sell you insurance. My cousin at Noodle King needs a driver, by the way. Take any car. Nobody will miss it.']);
  } },
  { n: 'Hot Noodles', sub: 'Three orders, one clock, no license', pay: 90, at: 'noodle', hint: 'Noodle King needs a driver', *run(a) {
    const { G, P, X } = a;
    yield talk(a, ['chef', 'You are the new driver? You are very tall. And green. Are you sick?'], ['me', 'Mrrgh.'], ['chef', 'Good, no small talk. Three deliveries. Noodles get cold, I get sad. Grab a car and GO.']);
    if (!P.car) { G.obj = { t: 'Get in a car (F)' }; yield () => P.car; }
    const D = [[X(1) + 32, X(1) - 3, 'Brickside'], [X(5) + 32, X(3) + 3, 'Downtown'], [X(3) + 32, X(7) + 3, 'the Boardwalk']]; let end = G.t + 14;
    for (const [i, [x, z, n]] of D.entries()) {
      end = Math.max(end, G.t) + a.hypot(x - P.x, z - P.z) / 8 + 10; let bad = false;
      G.obj = { t: () => `Noodles to ${n} (${i + 1}/3)  ${Math.max(0, Math.ceil(end - G.t))}s `, x, z, r: 5 };
      yield () => { if (G.t > end) { bad = true; return true; } return a.near(x, z, 6.5) && a.hypot(P.vx, P.vz) < 7; };
      if (bad) { G.failM('Cold noodles'); yield never; }
      a.SFX.coin(); a.burst(x, 1.5, z, 24, ['#fff', '#ffd98a', '#e8384f']); G.coins += 10; a.toast(['"Thanks, mister... scales?"', '"You drive like an animal!" (tips $10)', '"Is that a tail? Cool."'][i]);
    }
    yield talk(a, ['chef', 'Zero complaints! Two bites on the steering wheel, but zero complaints.']);
  } },
  { n: 'The Golden Plunger', sub: 'City Museum, sculpture garden', pay: 140, at: 'mo', *run(a) {
    const { G, P, spots } = a; G.gotPl = false;
    yield talk(a, ['mo', 'See this empty spot over the stove? That is where Grandpa kept the Golden Plunger.'], ['mo', 'He unclogged this WHOLE city with it. Then the museum dug it up and called it "ceremonial spoon, unknown".'], ['mo', 'It is in the sculpture garden. Three guards. Sneak with C, stay out of the cones, hug the hedges. Bring Grandpa home.']);
    G.obj = { t: 'Go to the City Museum garden', x: spots.museum.x, z: spots.museum.z }; yield () => a.near(spots.museum.x, spots.museum.z, 9);
    guards(a, spots.guards); G.onSpot = () => { a.addHeat(2); a.toast('"Sir, put down the spoon!"', 1); G.onSpot = () => { }; };
    let got = false; G.obj = { t: 'Sneak to the Golden Plunger', x: spots.plunger[0], z: spots.plunger[2] };
    G.acts = [{ x: spots.plunger[0], z: spots.plunger[2], label: 'Take the Golden Plunger', r: 2.4, fn: () => { got = true; } }]; yield () => got;
    G.gotPl = true; G.acts = []; a.SFX.win(); a.burst(P.x, 2, P.z, 40, ['#ffd23f', '#fff']); if (!G.heat) a.toast('Not a soul saw you. Ghost gator.');
    const m = spots.manholes.find(m => m.n === 'Museum'); G.obj = { t: 'Get it to a manhole', x: m.x, z: m.z }; yield () => P.in;
    yield talk(a, ['mo', 'Grandpa. You are so shiny.'], ['mo', 'I am going to be a mess for a minute. Take the money. Go.']);
  } },
  { n: 'Too Hot', sub: 'Be seen. Then do not be seen.', pay: 120, at: 'mo', *run(a) {
    const { G } = a;
    yield talk(a, ['mo', 'New boss at Critter Control. Captain Brock. Big jaw, small imagination.'], ['mo', 'I need to know how fast his vans are. So go get three stars, let them all come to you, and then vanish.'], ['mo', 'To lose them, break line of sight. Dumpsters, manholes, the harbor, a fresh coat of paint. Drop banana peels with B.']);
    G.obj = { t: () => `Get 3 stars of attention (${Math.min(3, G.heat)}/3)` }; yield () => G.heat >= 3;
    const l = G.lost || 0; G.obj = { t: 'Now lose them!' }; yield () => (G.lost || 0) > l;
    yield talk(a, ['brock', 'Attention, large reptile. This is Captain Brock. I WILL find you, and I WILL be calm about it.'], ['mo', 'Fast vans, dull driver. Got it. Hey, a kid named Zip races down by the docks. You need the practice.']);
  } },
  { n: 'Dockside Dash', sub: 'First gator across wins', pay: 180, at: 'race', hint: 'Zip is racing at the docks. Bring something fast.', label: 'Race Zip', *run(a) {
    const { G, P, X } = a;
    if (!P.car) {
      yield talk(a, ['zip', 'You came to a car race on FOOT? Respect. But no. Come back with wheels.']);
      G.obj = { t: 'Find a fast car' }; yield () => P.car;
      G.obj = { t: 'Drive to the start', x: a.spots.race.x, z: a.spots.race.z, r: 5 }; yield () => P.car && a.near(a.spots.race.x, a.spots.race.z, 8);
    }
    yield talk(a, ['zip', 'One lap around the docks. No rules, except the one about not being last.']);
    const c = P.car, W = [[6, 2], [6, 4], [7, 4], [8, 4], [8, 6], [7, 6], [6, 6], [5, 6], [5, 4], [5, 3], [6, 3], [7, 3], [7, 1], [6, 1]].map(([i, j]) => [X(i), X(j)]), last = W.length;
    const sx = X(6), sz = X(1) + 22; Object.assign(c, { x: sx - 2.6, z: sz, y: 0, h: 0, vx: 0, vz: 0, w: 0, keep: true }); G.setCam(0, .2);
    for (const q of [...a.cars]) if (q !== c && a.hypot(q.x - sx, q.z - sz) < 28) a.delCar(q);
    let my = 0; const dist = (i, p) => i < last ? a.hypot(W[i][0] - p.x, W[i][1] - p.z) : 0;
    const riv = [['sport', 2.6, 0, .93], ['compact', -2.6, -7.5, 1.06], ['taxi', 2.6, -7.5, .98]].map(([t, o, b, k]) => {
      const v = a.mkCar(t, sx + o, sz + b, 0, 'ai'); Object.assign(v, { keep: true, cp: 0, k, o: o * .7, brain: (v, dt) => {
        if (!v.go) return; const [x, z] = W[v.cp];
        if (dist(v.cp, v) < 11 && ++v.cp >= last) { v.fin = true; v.go = false; v.mode = 'loose'; return; }
        const lead = v.cp - my + (v.cp === my ? (dist(my, P) - dist(my, v)) / 64 : 0);
        a.aim(v, x + v.o, z + v.o, dt, 29 * k * (lead > .8 ? .84 : lead < -1 ? 1.25 : 1));
        if ((v.sk || 0) > 1.1) { v.lost = (v.lost || 0) + dt; if (v.lost > .3) { v.lost = 0; v.sk = 0; v.x = x; v.z = z; v.vx = v.vz = 0; } }
      } }); return v; });
    a.kill.push(() => { c.keep = false; riv.forEach(v => { v.keep = false; if (v.mode === 'ai') v.mode = 'loose'; }); });
    const t0 = G.t; let n = 4; yield () => { c.vx = c.vz = 0; const q = 3 - Math.floor(G.t - t0); if (q < n) { n = q; if (q > 0) { a.banner(String(q), '', 900); a.SFX.beep(0); } } return G.t - t0 > 3; };
    a.banner('Go!', '', 900); a.SFX.beep(1); riv.forEach(v => { v.go = true; });
    while (my < last) {
      const [x, z] = W[my]; let bad = false;
      G.obj = { t: () => { let p = 1; for (const v of riv) if (v.cp > my || v.fin || (v.cp === my && dist(my, v) < dist(my, P))) p++; return `Checkpoint ${Math.min(my + 1, last)}/${last}  Place ${p} of 4 `; }, x, z, r: 8 };
      yield () => { if (!P.car) bad = true; return bad || a.near(x, z, 12); };
      if (bad) { G.failM('Lost your wheels'); yield never; }
      my++; a.SFX.grab(); if (my === last && riv.some(v => v.fin)) { G.failM('Beaten'); yield never; }
    }
    yield talk(a, ['zip', 'NO WAY. You drove that with CLAWS.'], ['zip', 'Fine. You are cool. You should know, Critter Control locked up a bunch of animals this morning. At HQ. My raccoon guy is in there.']);
  } },
  { n: 'Jailbreak', sub: 'Critter Control HQ. All of them.', pay: 400, at: 'mo', *run(a) {
    const { G, P, spots } = a, h = spots.hq, cg = G.cages, F = G.followers; F.length = 0;
    cg.forEach(c => { c.open = false; c.m.visible = true; c.cr.visible = true; c.cr.position.set(c.x, .27, c.z); c.b.off = false; });
    yield talk(a, ['mo', 'Five friends in five cages. The lot is fenced, the gate is on the south side, and Brock parks an ice cream truck out front. As BAIT. Can you believe it.'], ['me', 'Mrrgh?'], ['mo', 'No, you may not eat it. You open the cages, you load everybody in, and you drive that truck to the pier. My boat guy does the rest.']);
    G.obj = { t: 'Go to Critter Control HQ', x: h.x, z: h.z }; yield () => a.near(h.x, h.z, 14);
    guards(a, spots.hqGuards, { role: 'agent' }); G.onSpot = () => { if (G.heat < 2) a.addHeat(2); };
    const z0 = a.X(3) - 2.9; for (const q of [...a.cars]) if (q !== P.car && a.hypot(q.x - h.x, q.z - z0) < 9) a.delCar(q);
    const tr = a.mkCar('icecream', h.x, z0, -Math.PI / 2, 'loose'); tr.keep = true; a.kill.push(() => { tr.keep = false; });
    let n = 0, tm = 0; G.acts = cg.map((c, i) => { const o = { x: c.x, z: c.z, r: 2.7, label: 'Pop the cage open', fn: () => { c.open = true; c.m.visible = false; c.b.off = true; G.acts = G.acts.filter(q => q !== o); n++; F.push(c.cr); a.SFX.quack(); a.burst(c.x, 1, c.z, 20, ['#ffd23f', '#fff', '#ff7a3d']); a.toast(['Raccoon', 'Fox', 'Possum', 'Skunk', 'Beaver'][i] + ' is free!'); } }; return o; });
    G.obj = { t: () => `Free the critters (${n}/5) `, x: cg[0].x, z: cg[0].z };
    yield () => { if (G.t > tm) { tm = G.t + .5; let b = null, d = 1e9; for (const c of cg) if (!c.open) { const q = a.hypot(c.x - P.x, c.z - P.z); if (q < d) { d = q; b = c; } } if (b) { G.obj.x = b.x; G.obj.z = b.z; } } return n >= 5; };
    G.onSpot = () => { }; G.acts = [];
    yield talk(a, ['brock', 'MY COLLECTION! All vans! ALL of the vans!'], ['me', 'MRRRRRGH!']);
    a.addHeat(4); G.lockHeat = true; G.obj = { t: 'Get in the ice cream truck (F)', x: tr.x, z: tr.z }; yield () => { G.obj.x = tr.x; G.obj.z = tr.z; return P.car === tr; };
    const p = { x: 96, z: 288 }, go = () => ({ t: 'Drive to the pier!', x: p.x, z: p.z, r: 5 }); G.obj = go(); let bad = false;
    yield () => { G.heat = Math.max(4, G.heat); if (tr.sunk) bad = true; if (P.car !== tr) G.obj = { t: 'Get back in the truck!', x: tr.x, z: tr.z }; else if (G.obj.z !== p.z) G.obj = go(); return bad || (P.car === tr && a.near(p.x, p.z, 7)); };
    if (bad) { G.failM('Glug glug'); yield never; }
    G.lockHeat = false; a.clearHeat('Vans hate piers.'); F.forEach(c => { c.visible = false; }); F.length = 0; let k = 0, nx = G.t; G.obj = { t: 'Enjoy the show' };
    yield () => { if (G.t > nx) { nx = G.t + .3; k++; a.burst(96 + (Math.random() - .5) * 26, 12 + Math.random() * 9, 318, 44, [['#ff5b3a', '#ffc93d'], ['#7ff0e0', '#fff'], ['#e8628a', '#ffd23f']][k % 3], .3, 11, 6, 5); a.SFX.boom(); } return k > 9; };
    yield talk(a, ['mo', 'They are all aboard. The possum is seasick. It is the happiest day of my life.'], ['brock', 'This is not over, reptile. I have a whiteboard.'], ['mo', 'So. City is yours, Willie. Rooftop ducks, fast cars, a thousand unattended donuts. Go be a myth.']);
  } },
  /* ---------- act two: The Big Flush ---------- */
  { n: 'The Whiteboard', sub: 'Business casual espionage', pay: 160, at: 'mo', *run(a) {
    const { G, P } = a, d = a.spots.doors.find(d => d.name === 'Yes Sir Inc.' && d.x > -30 && d.z > -20) || door(a, d => d.kind === 'office');
    yield talk(a, ['mo', 'Bad news. Brock said he had a whiteboard, and Willie... he really has a whiteboard.'], ['mo', 'He rents a desk at Yes Sir Inc., north of the park. Get in there and read his notes.'], ['mo', 'There is a security guy who walks in circles. Stay out of his cone when you snoop. Three slips and you are out.'], ['me', 'Mrrgh.'], ['mo', 'Yes, wear something nice.']);
    if (a.FITS[G.fit].blend < .5) { G.obj = { t: 'Put on a real disguise (wardrobe in the lair)', x: a.LX + 10, z: 2.5 }; yield () => a.FITS[G.fit].blend >= .5; }
    let n = 0, slip = 0, out = false, cd = 0; const C = [[-6.4, -.4, 'Read the sticky notes', 'Sticky note: "BUY MORE STICKY NOTES."'], [.8, 3.4, 'Peek at the desk', 'A drawing of a giant toilet handle. With eyelashes.'], [7.4, -3.2, 'Read the whiteboard', 'It says THE FLUSHER 3000. It is underlined nine times.']];
    G.acts = C.map(([x, z, label, note]) => { const o = { x: 1300 + x, z, r: 1.7, label, fn: () => { if (G.t < cd) return; if (watched(a)) { slip++; cd = G.t + 1.5; a.SFX.alert(); a.toast(['"Sir? Do you work here?"', '"Sir. Your tail is in the copier."', '"SIR."'][slip - 1], 1); if (slip > 2) out = true; return; } n++; a.SFX.win(); a.toast(note); G.acts = G.acts.filter(q => q !== o); } }; return o; });
    G.obj = { t: 'Go into Yes Sir Inc.', x: d.x, z: d.z };
    yield () => { const inn = G.room && G.room.kind === 'office' && !G.room.fl; if (inn) { const o = G.acts[0]; G.obj = { t: `Snoop when the guard looks away (${n}/3)`, x: o ? o.x : undefined, z: o ? o.z : undefined }; } else if (G.obj.x !== d.x) G.obj = { t: 'Go into Yes Sir Inc.', x: d.x, z: d.z }; return n > 2 || out; };
    if (out) { G.failM('Escorted out'); yield never; }
    yield talk(a, ['me', 'Mrrrgh?!'], ['mo', '(on the phone) A FLUSHER? For the whole SEWER? Willie, my couch is down here! OUR couch is down here!'], ['mo', 'He has to be building it somewhere. We follow his van. Get a car and come see me.']);
  } },
  { n: 'Follow That Van', sub: 'Not too close. Not too far.', pay: 180, at: 'mo', *run(a) {
    const { G, P, X } = a; yield talk(a, ['mo', 'Brock leaves HQ every day at the same time, drives the same route, and hums the same song. Tail him.'], ['mo', 'Too close and he spots you. Too far and he is gone. Think of him as the sun.']);
    if (!P.car) { G.obj = { t: 'Get in a car (F)' }; yield () => P.car; }
    const W = [[6, 2], [5, 2], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [8, 4], [7, 4], [7, 3], [7, 2]].map(([i, j]) => [X(i), X(j)]), s = [X(6) - 2.9, X(1) + 26]; G.obj = { t: 'Meet the van at the docks', x: s[0], z: s[1], r: 6 }; yield () => P.car && a.near(s[0], s[1], 16);
    for (const q of [...a.cars]) if (q !== P.car && a.hypot(q.x - s[0], q.z - s[1] - 14) < 14) a.delCar(q); const v = a.mkCar('van', s[0], s[1] + 16, 0, 'ai'); let cp = 0, hot = 0, cold = 0, fin = false, bad = ''; const tk = ticker(a);
    Object.assign(v, { keep: true, brain: (c, dt) => { if (fin) return; const [x, z] = W[cp]; if (a.hypot(x - c.x, z - c.z) < 10 && ++cp >= W.length) { fin = true; c.mode = 'loose'; return; } const T = W[Math.min(cp, W.length - 1)]; a.aim(c, T[0], T[1], dt, 14.5); if ((c.sk || 0) > 1.1) { c.lost = (c.lost || 0) + dt; if (c.lost > .4) { c.lost = 0; c.sk = 0; c.x = T[0]; c.z = T[1]; c.vx = c.vz = 0; } } } }); a.kill.push(() => { v.keep = false; if (v.mode === 'ai') v.mode = 'loose'; });
    G.obj = { x: v.x, z: v.z, r: .1, t: () => { const d = a.hypot(v.x - P.x, v.z - P.z); return `${d < 13 ? 'Back off! He is looking!' : d > 70 ? 'Catch up! You are losing him!' : 'Tail the van'}  ${Math.round(cp / W.length * 100)}%`; } };
    yield () => { const dt = tk(), d = a.hypot(v.x - P.x, v.z - P.z); G.obj.x = v.x; G.obj.z = v.z; hot = Math.max(0, hot + (d < 13 ? dt : -dt * .5)); cold = Math.max(0, cold + (d > 80 || !P.car ? dt : -dt)); if (hot > 4) bad = 'Spotted'; if (cold > 9) bad = 'Lost him'; return bad || fin; };
    if (bad) { G.failM(bad); yield never; }
    yield talk(a, ['brock', '(on the radio) Yes, six crates. By BOAT. What do you mean they fell off? All of them?'], ['mo', 'Did he say crates? Fell off a boat? In the harbor, where YOU are basically a submarine?'], ['mo', 'Grab those parts before he does.']);
  } },
  { n: 'Finders Keepers', sub: 'It is only stealing if it is on land', pay: 220, at: 'pier', hint: 'Meet at the pier. The parts are floating away!', label: 'Start: Finders Keepers', *run(a) {
    const { G, P } = a; yield talk(a, ['mo', '(on the phone) I am looking through binoculars. They are the wrong way round, but I see six crates.'], ['mo', 'Take a boat. Brock has one too, and he is a very serious boater. If he touches you he takes a crate back.']);
    const S = [[140, 352], [186, 392], [112, 410], [30, 388], [-34, 352], [-88, 380]], L = S.map(([x, z]) => ({ x, z, m: thing(a, crateGeo(), x, WATER - .3, z, 1.5) })); let n = 0, cd = 0, bad = false; const boat = () => P.car && P.car.S.boat;
    const b = a.mkCar('boat', 210, 330, -1.5, 'ai'); b.keep = true; b.brain = (c, dt) => { const far = a.hypot(P.x - c.x, P.z - c.z) > 170; a.aim(c, far ? 60 : P.x + P.vx * .4, far ? 380 : P.z + P.vz * .4, dt, boat() ? 11.5 : 3); }; a.kill.push(() => { a.delCar(b); });
    const gt = () => `Grab the crates (${n}/6)`; G.obj = { t: 'Get in a boat at the pier (F)', x: 106.5, z: 306 }; yield () => boat(); let end = G.t + 130;
    yield () => { if (G.t > end) bad = true; let q = null, qd = 1e9; for (const c of L) { if (c.got) continue; c.m.position.y = WATER - .3 + Math.sin(G.t * 2 + c.x) * .12; c.m.rotation.y = G.t * .3; const d = a.hypot(c.x - P.x, c.z - P.z); if (d < 4.6) { c.got = true; c.m.visible = false; n++; a.SFX.grab(); a.burst(c.x, 1, c.z, 24, ['#c79253', '#fff', '#9fe3f0'], .2, 5, 6); a.toast(['A giant spring!', 'A chrome handle!', 'Nine feet of pipe!', 'A very large float ball!', 'The instructions! In Swedish!', 'A bag of screws. There are always extra.'][n - 1] || 'Got it back!'); } else if (d < qd) { qd = d; q = c; } }
      if (boat() && G.t > cd && a.hypot(b.x - P.x, b.z - P.z) < 4.2) { cd = G.t + 6; b.vx *= -.6; b.vz *= -.6; a.SFX.horn(1); const g = L.filter(c => c.got).pop(); if (g) { g.got = false; g.m.visible = true; g.x = P.x + (P.x > 40 ? -40 : 40); g.z = Math.max(350, Math.min(400, P.z + 12)); g.m.position.set(g.x, WATER, g.z); n--; a.toast('Brock knocked a crate loose!', 1); } }
      if (!boat()) G.obj = { t: 'Get back in a boat!', x: 106.5, z: 306 }; else G.obj = { t: () => `${gt()}  ${Math.max(0, Math.ceil(end - G.t))}s `, x: q ? q.x : 0, z: q ? q.z : 360, r: 4 }; return bad || n > 5; };
    if (bad) { G.failM('They floated away'); yield never; }
    yield talk(a, ['mo', 'Six crates! He has nothing! We did it! We...'], ['brock', '(over a loudspeaker) JOKE IS ON YOU, REPTILE. THOSE WERE THE SPARES.'], ['mo', 'Who buys SPARES?'], ['mo', 'Okay. He needs the Mayor to sign off. She is at the museum gala tonight. And so, my friend, are you.']);
  } },
  { n: 'Black Tie, Green Guy', sub: 'City Museum annual gala', pay: 260, at: 'mo', *run(a) {
    const { G, P } = a, d = a.spots.doors.find(d => d.kind === 'museum'); yield talk(a, ['mo', 'My cousin irons shirts. This one fell off the iron. Put it on.'], ['mo', 'You mingle. You find the Mayor. You make small talk like a person. If you say anything about eating ducks, I am hanging up.']);
    if (!G.owned.includes('suit')) { G.owned.push('suit'); a.toast('New outfit: Business gator'); } if (G.fit !== 'suit') { G.obj = { t: 'Wear the Business gator suit', x: a.LX + 10, z: 2.5 }; yield () => G.fit === 'suit' && G.state === 'play'; }
    const go = () => ({ t: 'Go to the gala at the City Museum', x: d.x, z: d.z }); let odd = 0, met = 0, built = null; const Q = [
      ['guest', -5, 3.4, 'Good evening. And what do YOU do?', ['I am in waterfront property.', 'I live in a pipe.', 'I bite.'], 0, 'Waterfront! How exclusive.', 'I beg your pardon?'],
      ['patty', 3, 3.6, 'Have you tried the tiny sandwiches?', ['I have had four hundred.', 'What is a sandwich?', 'I prefer pigeons.'], 0, 'HA! A man of appetite! I like him!', 'Oh. Um. Security?'],
      ['mayor', 6.6, -3, 'I am told you are very quiet and very green. Are you with the environmental office?', ['Extremely.', 'I am with the ducks.', 'RAAAWR.'], 0, 'Finally, somebody who cares about water!', 'Is he... growling?']];
    const setup = () => { built = G.room; Q.forEach((q, i) => { if (i < met) return; const p = a.crowd.add({ role: 'npc', cast: q[0], x: 1300 + q[1], z: q[2], y: 0, st: 'post', h: 0 }); if (p) { G.room.npcs.push(p); q.p = p; } }); };
    G.obj = go(); let bad = false; const step = () => { G.acts = []; if (met > 2 || !built) return; const q = Q[met]; G.obj = { t: `Mingle (${met}/3)  Awkward: ${odd}/3 `, x: 1300 + q[1], z: q[2], r: 1 }; G.acts = [{ x: 1300 + q[1], z: q[2], r: 2.3, label: 'Mingle', fn: () => { const o = q[4].map((t, i) => [t, i]).sort(() => Math.random() - .5); if (q.p) q.p.h = Math.atan2(P.x - q.p.x, P.z - q.p.z); a.say([q[0], q[3], o.map(v => v[0]), i => { if (o[i][1] === q[5]) { met++; a.SFX.coin(); step(); return [[q[0], q[6]]]; } odd++; if (odd > 2) bad = true; step(); return [[q[0], q[7]]]; }]); } }]; };
    yield () => { const inn = G.room && G.room.kind === 'museum' && !G.room.fl; if (inn && built !== G.room) { setup(); step(); } if (!inn && built) { built = null; G.acts = []; G.obj = go(); } return G.state === 'play' && (bad || met > 2); }; if (bad) { G.failM('Too awkward'); yield never; }
    yield talk(a, ['mayor', 'Captain Brock wants to flush the entire sewer tomorrow at noon. He says it is full of gators. Imagine!'], ['me', 'Mrrgh. Ha. Ha.'], ['mayor', 'I told him: bring me ONE gator, and I will sign. He has never brought me one. Between us, I think the man needs a hobby.'], ['brock', '(bursting in) I do not NEED a signature! The Flusher rolls TONIGHT!'], ['mo', '(in your ear) Willie. Get out of there. Get a car. A BIG car.']);
  } },
  { n: 'The Big Flush', sub: 'Everything goes down the drain', pay: 600, at: 'mo', *run(a) {
    const { G, P, X, spots } = a, F = spots.fountain; yield talk(a, ['mo', 'This is it. The Flusher 3000 is driving to the main drain in the park. If it gets there, the lair goes bye-bye.'], ['mo', 'It is basically a bus with a grudge. Ram it. Ram it a LOT.'], ['me', 'MRRRGH.'], ['mo', 'For Grandpa. For the couch.']);
    if (!P.car) { G.obj = { t: 'Get in a car. Big is good. (F)' }; yield () => P.car; }
    const W = [[6, 2], [6, 3], [7, 3], [7, 4], [8, 4], [8, 6], [7, 6], [6, 6], [6, 5], [5, 5], [5, 4], [5, 3], [4, 3], [4, 2], [5, 2]].map(([i, j]) => [X(i), X(j)]), s = [X(6) - 2.9, X(1) + 30]; for (const q of [...a.cars]) if (q !== P.car && a.hypot(q.x - s[0], q.z - s[1]) < 16) a.delCar(q);
    const v = a.mkCar('bus', s[0], s[1], 0, 'ai'); v.g.userData.setPaint && v.g.userData.setPaint('#8a4bff'); let hp = 6, cp = 0, laps = 0, cd = 0, bad = false; const pipe = thing(a, crateGeo(), 0, 0, 0, 1.6), end = G.t + 210; a.scene.remove(pipe); v.g.userData.body.add(pipe); pipe.position.set(0, 3, -1.5); a.kill.push(() => { v.keep = false; v.g.userData.body.remove(pipe); if (v.mode === 'ai') v.mode = 'loose'; });
    Object.assign(v, { keep: true, hit: pw => { if (G.t < cd || pw < 4 || hp <= 0) return; cd = G.t + 1.1; hp--; a.SFX.boom(); a.burst(v.x, v.y + 2, v.z, 40, ['#8a4bff', '#ffd23f', '#fff', '#7ff0e0'], .2, 8, 7); a.toast(['It is down! IT IS DOWN!', 'One more! ONE MORE!', '"My cup holder!"', '"Those were NEW hubcaps!"', '"Stop hitting my dream!"', '"HEY!"'][hp]); }, brain: (c, dt) => { if (hp <= 0) return; const [x, z] = W[cp % W.length]; if (a.hypot(x - c.x, z - c.z) < 12) cp++; a.aim(c, x, z, dt, 12 + (6 - hp) * .9); if ((c.sk || 0) > 1.1) { c.lost = (c.lost || 0) + dt; if (c.lost > .6) { c.lost = 0; c.sk = 0; c.x = x; c.z = z; c.vx = c.vz = 0; } } } });
    G.obj = { x: v.x, z: v.z, r: .1, t: () => `Ram the Flusher!  ${'■'.repeat(Math.max(0, hp))}${'□'.repeat(6 - Math.max(0, hp))}  ${Math.max(0, Math.ceil(end - G.t))}s ` }; yield () => { G.obj.x = v.x; G.obj.z = v.z; if (G.t > end) bad = true; return bad || hp <= 0; }; if (bad) { G.failM('Flushed'); yield never; }
    v.mode = 'loose'; yield talk(a, ['brock', 'You broke it! You broke my beautiful... wait. What is that rumbling?'], ['mo', 'The pressure has nowhere to go! It is coming up through the PARK! Willie! The valves!'], ['mo', 'Four valves around the fountain. Slap them shut with your tail. GO!']); if (P.car) { G.obj = { t: 'Get to Puddle Park', x: F[0], z: F[2], r: 6 }; yield () => a.near(F[0], F[2], 34); }
    const V = [[-15, -12], [15, -13], [14, 14], [-16, 13]].map(([x, z]) => { const p = { x: F[0] + x, z: F[2] + z }; pushOut(p, .8, .4, 2); const g = new THREE.TorusGeometry(.5, .1, 10, 24).rotateX(Math.PI / 2), m = thing(a, g, p.x, 1.05, p.z, 1, new THREE.MeshToonMaterial({ color: '#e8384f' })), q = thing(a, new THREE.CylinderGeometry(.13, .18, 1.1, 14), p.x, .5, p.z, 1, new THREE.MeshToonMaterial({ color: '#59646c' })); return { ...p, m, q }; }); let shut = 0, jt = 0; const e2 = G.t + 75;
    G.obj = { t: () => `Slap the valves shut (${shut}/4)  ${Math.max(0, Math.ceil(e2 - G.t))}s `, x: V[0].x, z: V[0].z }; yield () => { let b = null, bd = 1e9; for (const q of V) { if (q.ok) continue; const d = a.hypot(q.x - P.x, q.z - P.z); q.m.rotation.y = Math.sin(G.t * 20) * .1; if (P.whip > 0 && P.whip < .8 && d < 2.7) { q.ok = true; shut++; q.m.rotation.y = 2; a.SFX.clank(); a.SFX.coin(); a.burst(q.x, 1, q.z, 24, ['#fff', '#8fd8ec'], .15, 5, 5); } else if (d < bd) { bd = d; b = q; } } if (G.t > jt) { jt = G.t + .9; for (const q of V) if (!q.ok) a.jet(q.x + 1.8, q.z + 1.2, .9); } if (b) { G.obj.x = b.x; G.obj.z = b.z; } if (G.t > e2) bad = true; return bad || shut > 3; }; if (bad) { G.failM('Very, very wet'); yield never; }
    // everybody comes to look
    const N = []; for (let i = 0; i < 14; i++) { const an = Math.atan2(P.x - F[0], P.z - F[2]) + (i - 6.5) * .16, r = 5.2 + (i % 2) * 1.5, p = { x: P.x + Math.sin(an) * r, z: P.z + Math.cos(an) * r }; pushOut(p, .4, .4, 2); const c = a.crowd.add({ role: 'npc', cast: ['mayor', 'chef', 'patty', 'zip', 'pickle', 'dot'][i], ...p, h: Math.atan2(P.x - p.x, P.z - p.z), st: 'photo', y: a.groundH(p.x, p.z, 1) }); if (c) N.push(c); } a.kill.push(() => setTimeout(() => N.forEach(p => a.crowd.remove(p)), 14000));
    yield talk(a, ['mayor', 'Everybody saw it! That... person... saved the park!'], ['zip', 'That is no person. Look at the TAIL. Look at the TEETH.'], ['brock', 'YES! THANK YOU! It is a GATOR! I have been SAYING!']);
    yield ask(a, 'mayor', 'Well? The whole city is watching. What ARE you?', ['Just a guy in a costume.', 'Mrrrgh.', '(Do a little dance)'], i => { if (i === 2) P.dance = 4; return [[['me', 'Mrrgh. Costume. Very expensive.'], ['me', 'MRRRRRGH!'], ['me', '...mrgh. (shimmy, shimmy)']][i]]; });
    yield talk(a, ['pickle', 'Oh, it is a COSTUME! What wonderful stitching!'], ['chef', 'I knew it. No real gator drives stick.'], ['mayor', 'Then it is settled. I name this fine actor the official City Mascot! Captain Brock, please apologize to the mascot.'], ['brock', '...Sorry. Mascot.'], ['mo', '(sniffling) You hid in plain sight so hard they gave you a JOB. Grandpa would be so proud.'], ['brock', '(quietly) I have a second whiteboard.']);
    N.forEach(p => { p.st = 'dance'; }); P.dance = 7; let k = 0, nx = G.t; G.obj = { t: 'Enjoy the party' }; yield () => { if (G.t > nx) { nx = G.t + .35; k++; a.burst(F[0] + (Math.random() - .5) * 24, 10 + Math.random() * 8, F[2] + (Math.random() - .5) * 20, 44, [['#ff5b3a', '#ffc93d'], ['#7ff0e0', '#fff'], ['#e8628a', '#ffd23f'], ['#8fe05a', '#fff']][k % 4], .3, 11, 6, 5); a.SFX.boom(); } return k > 18; };
  } }
];
/* ================= side story: Lost and Found ================= */
const PETST = [
  { n: 'The Missing Corgi', sub: 'Dot, Junior Detective, is on the case', pay: 40, at: [-76, 80], hint: 'A kid detective in the park needs help', *run(a) {
    const { G, P } = a; yield talk(a, ['dot', 'Halt! I am Dot, Junior Detective. You are tall, green, and suspicious. You are PERFECT.'], ['dot', 'A corgi named Biscuit is missing. I found the first clue. Paw prints! Follow them. I will supervise.']);
    const C = [[-86, 66, 'Muddy paw prints, heading west'], [-112, 74, 'A chewed-up stick. Fresh drool.'], [-78, 108, 'Half a hot dog. He is a professional.'], [-40, 104, 'Fur on the bench. Orange. Fluffy.']].map(([x, z, t]) => { const p = { x, z }; pushOut(p, .8, .3, 2); return { ...p, t }; });
    for (const [i, c] of C.entries()) { let ok = false; const nx = C[i + 1] || { x: -34, z: 60 }; paws(a, c.x, c.z, Math.atan2(nx.x - c.x, nx.z - c.z)); G.obj = { t: `Follow the clues (${i}/4)`, x: c.x, z: c.z }; G.acts = [{ x: c.x, z: c.z, r: 2.6, label: 'Inspect the clue', fn: () => { ok = true; } }]; yield () => ok; G.acts = []; a.SFX.grab(); a.toast(c.t); }
    const c = pet(a, 'corgi', -34, 60), tk = ticker(a), S = [[-28, 44], [-52, 34], [-90, 40], [-108, 60], [-76, 78], [-38, 92], [-26, 70]]; let i = 0, got = false; c.say(1.4); a.toast('There he is!');
    G.obj = { t: 'Catch Biscuit! (hold Shift to run)', x: c.x, z: c.z, r: 1.2 }; yield () => { const dt = tk(), D = a.hypot(P.x - c.x, P.z - c.z); G.obj.x = c.x; G.obj.z = c.z; if (D < 1.5) { got = true; return true; } if (D < 11) { const [x, z] = S[i % S.length]; if (c.go(x, z, 6.9, dt) < 1.4 || (c.st2 = c.v < 1 ? (c.st2 || 0) + dt : 0) > .8) { i++; c.st2 = 0; } c.wantSit = 0; } else { c.v *= .9; c.wantSit = 1; } if (Math.random() < dt * .6) c.say(.7); c.ground(dt); c.pose(dt); return got; };
    a.emote(c.x, c.y + 1, c.z, '♥'); a.SFX.win(); c.say(); a.toast('Got him! He is mostly fluff.'); G.obj = { t: 'Bring Biscuit back to Dot', x: -76, z: 80 }; yield () => { parade(a, [c], tk(), 1, 9); return a.near(-76, 80, 3.4); };
    yield talk(a, ['dot', 'BISCUIT! Case closed! Wait. He is sitting on your foot.'], ['dot', 'He never sits on MY foot. My mom sneezes when he looks at her, so he needs a new home anyway.'], ['dot', 'He picked you. That is how it works. I do not make the rules.']); c.drop(); if (!(G.pets || []).some(q => q.k === 'corgi')) addPet('corgi'); a.toast('Biscuit is your pet! Throw a ball with G');
    yield talk(a, ['dot', 'You can pet him with E and throw a ball with G. Paws & Claws has more pets, and tiny hats.'], ['dot', 'Come back later. This city is FULL of mysteries.']);
  } },
  { n: 'Cat Burglar', sub: 'What goes up must be talked down', pay: 90, at: [-76, 80], hint: 'Dot has a new case', *run(a) {
    const { G, P } = a, s = a.spots.costume, rx = s.x, rz = s.z + 9; let ry = a.groundH(rx, rz, 40); yield talk(a, ['dot', 'New case. Mrs. Pickle\'s cat is on the roof of the costume shop. His name is Professor Socks and he will not explain himself.'], ['dot', 'I borrowed a trampoline from gym class. Bounce on it, then bounce off the awning, and you will reach the roof.'], ['dot', 'I am not allowed on roofs. You are not allowed anywhere, so it is fine.']);
    const tx = s.x + 2.2, tz = s.z - 1.5, y0 = a.groundH(tx, tz, 1), T = thing(a, new THREE.CylinderGeometry(1.25, 1.25, .12, 28), tx, y0 + .5, tz, 1, new THREE.MeshToonMaterial({ color: '#2f6fd0' })), R = thing(a, new THREE.TorusGeometry(1.25, .13, 10, 30).rotateX(Math.PI / 2), tx, y0 + .52, tz, 1, new THREE.MeshToonMaterial({ color: '#ffd23f' })); for (let i = 0; i < 4; i++) thing(a, new THREE.CylinderGeometry(.06, .06, .5, 8), tx + Math.cos(i * 1.57 + .8) * 1.05, y0 + .25, tz + Math.sin(i * 1.57 + .8) * 1.05, 1, new THREE.MeshToonMaterial({ color: '#59646c' })); const bx = addBox(tx, tz, 2, 2, 0, y0 + .55, { bounce: 1, thin: 1 }); a.kill.push(() => { bx.off = true; });
    const c = pet(a, 'tabby', rx, rz); c.y = ry; c.wantSit = 1; let got = false; const tk = ticker(a); G.obj = { t: 'Trampoline, awning, roof!', x: rx, z: rz, r: 1.4 }; G.acts = []; yield () => { const dt = tk(); c.y = ry; c.v = 0; c.h = Math.atan2(P.x - c.x, P.z - c.z); c.pose(dt); if (Math.random() < dt * .25) c.say(.8); const up = P.y > ry - 1.2 && a.near(rx, rz, 3.2); G.acts = up ? [{ x: rx, z: rz, r: 3, label: 'Offer a head scratch', fn: () => { got = true; } }] : []; return got; };
    G.acts = []; c.say(1.3); a.emote(c.x, c.y + 1, c.z, '♥'); a.SFX.win(); c.drop(); G.obj = { t: 'Take the Professor to Dot', x: -76, z: 80 }; a.toast('Professor Socks climbs onto your head'); yield () => a.near(-76, 80, 3.4);
    yield talk(a, ['pickle', 'Professor! You wicked creature! That is the fourth roof this week.'], ['pickle', 'I am too old for roofs, dear. You seem like a roof person. Would you look after him?'], ['me', 'Mrrgh!'], ['dot', 'Case closed. That is two. I am going to need a bigger notebook.']); if (!(G.pets || []).some(q => q.k === 'tabby')) addPet('tabby');
  } },
  { n: 'Make Way for Ducklings', sub: 'Slow and steady, and no snacking', pay: 120, at: [-76, 80], hint: 'Dot found some very small suspects', *run(a) {
    const { G, P } = a, D = []; yield talk(a, ['dot', 'Five ducklings. No mom. I interviewed all of them and they just said "peep".'], ['dot', 'Their mom is down at the beach. Walk them there. They will follow you if you go slow.'], ['dot', 'And you have to promise, promise, PROMISE not to eat them.'], ['me', '...mrgh. (promise)']);
    for (let i = 0; i < 5; i++) { const p = pet(a, 'duckling', -80 + i * .7, 86 + (i % 2) * .6); p.root.scale.setScalar(.72); D.push(p); } const mom = pet(a, 'duckling', -30, 279), tk = ticker(a); mom.root.scale.setScalar(1.9); mom.wantSit = 1; G.parade = D; let near = false, peep = 0;
    G.obj = { x: mom.x, z: mom.z, r: 3, t: () => near ? 'Walk the ducklings to the beach' : 'Wait for the ducklings!' }; yield () => { const dt = tk(); if (P.in) return false; const d = a.hypot(P.x - D[0].x, P.z - D[0].z); near = d < 15; mom.pose(dt); if (near && !P.car) parade(a, D, dt, .62, 7.4); else D.forEach(p => { p.v = 0; p.ground(dt); p.pose(dt); }); if ((peep -= dt) < 0) { peep = near ? 2.5 : 1; const p = D[Math.floor(Math.random() * 5)]; p.say(near ? .35 : .8); if (!near) a.emote(p.x, p.y + .7, p.z, '!', .5); } if (d > 14) G.obj.x = D[0].x, G.obj.z = D[0].z; else { G.obj.x = mom.x; G.obj.z = mom.z; } return D[0] && a.hypot(D[0].x - mom.x, D[0].z - mom.z) < 5; };
    for (let i = 0; i < 6; i++) a.emote(mom.x + Math.random() * 2 - 1, mom.y + 1.2 + i * .2, mom.z, '♥'); a.SFX.quack(); a.SFX.win(); const t = G.t + 2.5; yield () => { const dt = tk(); D.forEach((p, i) => { p.go(mom.x + Math.cos(i * 1.25) * 1.3, mom.z + Math.sin(i * 1.25) * 1.3, 4, dt); p.happy = 1; p.ground(dt); p.pose(dt); }); mom.happy = 1; mom.pose(dt); return G.t > t; };
    yield talk(a, ['me', 'Mrrgh. (sniff)'], ['dot', '(running up) You did it! And I counted them. All five! I am very proud and a little surprised.'], ['dot', 'Oh. There is a sixth one. In your hood. I think he lives there now.']); if (!(G.pets || []).some(q => q.k === 'duckling')) addPet('duckling');
  } },
  { n: 'The Dognapper', sub: 'Somebody is stealing every dog in town', pay: 250, at: [-76, 80], hint: 'Dot cracked the big one', *run(a) {
    const { G, P, X } = a; yield talk(a, ['dot', 'Every dog on Brick Street is gone. I have one witness. He is a pigeon, but he is a good pigeon.'], ['dot', 'He says: pink truck, top hat, smells like shampoo. It is on the avenue right now!'], ['dot', 'Stay on his tail until he gives up. Bumping is allowed. I checked.']); if (!P.car) { G.obj = { t: 'Get in a car, quick! (F)' }; yield () => P.car; }
    const W = [[4, 6], [3, 6], [2, 6], [1, 6], [1, 5], [1, 4], [1, 3], [2, 3], [2, 2], [3, 2], [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [4, 5]].map(([i, j]) => [X(i), X(j)]); let cp = 0, bd = 1e9; W.forEach((w, i) => { const d = a.hypot(w[0] - P.x, w[1] - P.z); if (d < bd && d > 30) { bd = d; cp = i; } }); const s = W[cp]; for (const q of [...a.cars]) if (q !== P.car && a.hypot(q.x - s[0], q.z - s[1]) < 10) a.delCar(q);
    const nx = W[(cp + 1) % W.length], v = a.mkCar('icecream', s[0], s[1], Math.atan2(nx[0] - s[0], nx[1] - s[1]), 'ai'); v.g.userData.setPaint && v.g.userData.setPaint('#ff8fc0'); let pr = 0, far = 0, bad = false, cd = 0; const tk = ticker(a); cp++;
    Object.assign(v, { keep: true, hit: pw => { if (pw > 3 && G.t > cd) { cd = G.t + 1; pr += .17; a.toast(['"My MOUSSE!"', '"Mind the bubbles!"', '"This is a no-honking zone!"'][Math.floor(Math.random() * 3)]); } }, brain: (c, dt) => { const [x, z] = W[cp % W.length], D = a.hypot(P.x - c.x, P.z - c.z); if (a.hypot(x - c.x, z - c.z) < 11) cp++; a.aim(c, x, z, dt, D > 60 ? 9 : 17.5 - pr * 5); if (Math.random() < dt * 5) a.burst(c.x - Math.sin(c.h) * 3, 1.4, c.z - Math.cos(c.h) * 3, 1, ['#fff', '#ffd9ea', '#d8f4fb'], .3, 1, 2, 1); if ((c.sk || 0) > 1.1) { c.lost = (c.lost || 0) + dt; if (c.lost > .5) { c.lost = 0; c.sk = 0; c.x = x; c.z = z; c.vx = c.vz = 0; } } } }); a.kill.push(() => { v.keep = false; if (v.mode === 'ai') v.mode = 'loose'; });
    G.obj = { x: v.x, z: v.z, r: .1, t: () => `Stay on his bumper!  ${Math.min(100, Math.round(pr * 100))}%` }; yield () => { const dt = tk(), D = a.hypot(P.x - v.x, P.z - v.z); G.obj.x = v.x; G.obj.z = v.z; if (P.car && D < 19) pr += dt * .075; far = D > 150 ? far + dt : 0; if (far > 12) bad = true; return bad || pr >= 1; }; if (bad) { G.failM('He got away, bubbles and all'); yield never; }
    v.mode = 'loose'; yield talk(a, ['fluff', 'STOP! Stop! I surrender! Do not hurt my hair dryer!'], ['fluff', 'I am Baron Fluff. I did not STEAL them. I BORROWED them. For... haircuts.'], ['fluff', 'Nobody ever comes to my salon. But dogs? Dogs never say "just a trim".']);
    yield ask(a, 'me', '(What do you tell the Baron?)', ['Say sorry to the owners.', 'Open a pet salon!', 'Can you do scales?'], i => [['fluff', ['You are right. I will write notes. On scented paper.', 'A salon. For PETS. Why did I not... I will need so many bows!', 'For you, my large damp friend? A complimentary buff and shine.'][i]]]);
    const L = ['husky', 'beagle', 'poodle', 'dachs', 'corgi'].map((k, i) => { const p = pet(a, k, v.x + Math.sin(i * 1.25) * 3.2, v.z + Math.cos(i * 1.25) * 3.2); p.hat(['bow', 'party', 'crown', 'bow', 'fedora'][i]); p.say(.5); return p; }); G.parade = L; if (P.car && Math.hypot(P.vx, P.vz) > 1) { P.car.vx = P.car.vz = 0; }
    G.obj = { t: 'Lead the dogs back to Dot', x: -76, z: 80 }; yield () => { const dt = tk(); if (P.car) { L.forEach((p, i) => { const tx = P.x - Math.sin(P.h) * (4.5 + i * 1.3), tz = P.z - Math.cos(P.h) * (4.5 + i * 1.3), d = a.hypot(tx - p.x, tz - p.z); if (d > 45) { p.x = tx; p.z = tz; } p.go(tx, tz, Math.max(6, d * 2.4), dt, 0); p.ground(dt); p.pose(dt); }); } else { if (a.hypot(L[0].x - P.x, L[0].z - P.z) > 45) L.forEach((p, i) => { p.x = P.x - i - 1; p.z = P.z; }); parade(a, L, dt, 1.25, 11); } if (Math.random() < dt * .5) L[Math.floor(Math.random() * 5)].say(.5); return a.near(-76, 80, 9); };
    yield talk(a, ['dot', 'All of them! And they look FABULOUS! Is that dog wearing a CROWN?'], ['dot', 'The Baron is opening a real salon. He gave me these. He said they are for "the green gentleman".'], ['dot', 'You are the best partner a Junior Detective ever had. Even if you are obviously a gator.'], ['me', 'MRGH?!'], ['dot', 'Relax. I have known since day one. I am a DETECTIVE.']); for (const h of ['bow', 'party', 'crown']) if (!(G.hats ||= []).includes(h)) G.hats.push(h); a.toast('New pet hats: bow, party hat and crown'); if (!(G.pets || []).some(q => q.k === 'poodle')) { addPet('poodle'); a.toast('Duchess the poodle would not leave. She is yours.'); }
  } }
];
/* ================= side story: Noodle War ================= */
const NOOD = [
  { n: 'The Secret Sauce', sub: 'Somebody took a bite out of the recipe', pay: 120, at: 'noodle', hint: 'Chef Noodle has lost his recipe', *run(a) {
    const { G, P } = a, fs = () => Object.values(G.fish || {}).reduce((p, q) => p + q, 0), f0 = fs(); yield talk(a, ['chef', 'Driver! Disaster! A burger lady called Patty is opening across the street, and my secret sauce recipe is GONE.'], ['chef', 'I remember three things in it. A fish. Something fancy. And a cookie. Do not ask about the cookie.'], ['chef', 'Bring me all three. Any fish will do. The fancy cheese is in a blue crate at a warehouse. Cookies are in kitchens.']);
    const H = {}; const eat = (k, t) => { const i = G.snacks.indexOf(k); if (i >= 0 && !H[k]) { G.snacks.splice(i, 1); H[k] = 1; a.SFX.coin(); a.toast(t); } }; let tm = 0; const pond = { x: -96, z: 109.5 };
    G.obj = { t: () => `Fish ${H.fish ? '✓' : '✗'}   Fancy cheese ${H.fancy ? '✓' : '✗'}   Cookie ${H.cookie ? '✓' : '✗'}`, ...pond }; yield () => { if (!H.fish && fs() > f0) { H.fish = 1; a.toast('One fish for the sauce!'); a.SFX.coin(); } eat('fancy', 'That cheese has a passport.'); eat('cookie', 'One suspicious cookie!'); if (G.t > tm) { tm = G.t + 1; let T; if (!H.fish) T = pond; else if (!H.fancy) T = door(a, d => d.kind === 'ware'); else T = door(a, d => d.kind === 'home'); if (G.room) T = G.room.kind === 'ware' && !H.fancy ? { x: 1307, z: -2.8 } : G.room.kind === 'home' && !H.cookie ? (G.room.acts.find(q => /cookie jar/.test(q.label)) || {}) : {}; G.obj.x = T.x; G.obj.z = T.z; } return H.fish && H.fancy && H.cookie; };
    const n = a.spots.noodle; G.obj = { t: 'Take it all to Chef Noodle', x: n.x, z: n.z }; yield () => !P.car && a.near(n.x, n.z, 4); yield talk(a, ['chef', 'Stir... stir... taste...'], ['chef', 'It is TERRIBLE. Wait. No. It is PERFECT. I always forget it goes through terrible first.'], ['chef', 'Now we fight back. With SPEED.']);
  } },
  { n: 'Moped Mayhem', sub: 'Throw noodles. Do not stop.', pay: 160, at: 'noodle', hint: 'Chef has a moped and a plan', *run(a) {
    const { G, P, X } = a, n = a.spots.noodle; yield talk(a, ['chef', 'Patty delivers in thirty minutes. We deliver in thirty SECONDS. Here is the moped.'], ['chef', 'Do not even stop. Ride past each customer and I trust your arm. Seven orders!']);
    const mz = X(2) - 2.9, m = a.mkCar('moped', n.x + 2, mz, -Math.PI / 2, 'loose'); for (const q of [...a.cars]) if (q !== m && q !== P.car && a.hypot(q.x - m.x, q.z - m.z) < 7) a.delCar(q); m.keep = true; a.kill.push(() => { m.keep = false; }); G.obj = { t: 'Hop on the moped (F)', x: m.x, z: m.z }; yield () => { G.obj.x = m.x; G.obj.z = m.z; return P.car === m; };
    const C = [[2, 2, 0], [1, 2, 1], [1, 4, 1], [2, 4, 0], [4, 4, 1], [4, 3, 0], [4, 2, 0]].map(([i, j, s]) => ({ x: X(i) + 7.4, z: X(j) + 24 + s * 8 })); let k = 0, end = G.t + 24, bad = '', fly = []; const N = C.map(c => a.crowd.add({ role: 'npc', x: c.x, z: c.z, st: 'wave', h: -Math.PI / 2, y: .15 })); a.kill.push(() => N.forEach(p => p && a.crowd.remove(p))); const tk = ticker(a), box = new THREE.BoxGeometry(.32, .36, .32), bm = new THREE.MeshToonMaterial({ color: '#fff4e0' });
    G.obj = { t: () => `Drive-by noodles (${k}/7)  ${Math.max(0, Math.ceil(end - G.t))}s `, x: C[0].x - 4, z: C[0].z, r: 4 }; yield () => { const dt = tk(), c = C[k]; if (G.t > end) bad = 'Cold noodles'; if (!P.car || !P.car.S.bike) { G.obj.x = m.x; G.obj.z = m.z; } else if (c) { G.obj.x = c.x - 4; G.obj.z = c.z; } if (c && P.car && P.car.S.bike && a.hypot(P.x - c.x, P.z - c.z) < 9.5) { const q = thing(a, box, P.x, P.y + 1.6, P.z, 1, bm); fly.push({ q, c, i: k, t: 0, x: P.x, y: P.y + 1.6, z: P.z }); k++; const nx = C[k]; if (nx) end = Math.max(end, G.t) + a.hypot(nx.x - c.x, nx.z - c.z) / 9 + 4; a.SFX.whip(); }
      for (const f of fly) { f.t += dt * 2.2; const u = Math.min(1, f.t); f.q.position.set(f.x + (f.c.x - f.x) * u, f.y + (1.4 - f.y) * u + Math.sin(u * Math.PI) * 1.8, f.z + (f.c.z - f.z) * u); f.q.rotation.x += dt * 12; if (u >= 1 && !f.d) { f.d = 1; f.q.visible = false; a.burst(f.c.x, 1.7, f.c.z, 20, ['#fff', '#ffd98a', '#e8384f']); a.SFX.coin(); G.coins += 5; if (N[f.i]) N[f.i].st = 'dance'; a.toast(['"Right in the FACE! Delicious!"', '"Five stars!"', '"It is in my hat! I love it!"', '"NOODLES!"', '"Nice arm, sir!"', '"Was that a LIZARD?"', '"Best delivery ever!"'][f.i]); } } return bad || (k > 6 && fly.every(f => f.d)); }; if (bad) { G.failM(bad); yield never; }
    yield talk(a, ['chef', 'SEVEN for seven! The phone is melting! Actually melting. I left it on the stove.'], ['patty', 'So YOU are the noodle guy with the big arm. Enjoy it. Tomorrow I release the BURGERS.'], ['chef', 'What does she mean, release?']);
  } },
  { n: 'Attack of the Giant Burgers', sub: 'Inflatable. Delicious looking. Everywhere.', pay: 300, at: 'noodle', hint: 'Giant burgers over Noodle Row!', *run(a) {
    const { G, P } = a, n = a.spots.noodle; yield talk(a, ['chef', 'She released them! Giant inflatable burgers! They are blocking the whole street and they are SMILING at me!'], ['chef', 'Your tail. Their balloons. Do the math.']);
    const L = []; for (let i = 0; i < 10; i++) { const p = { x: n.x - 44 + (i % 5) * 21 + (i > 4 ? 8 : 0), z: n.z + (i > 4 ? 4.5 : -.5) + (i % 2) * 1.2 }; pushOut(p, 1.2, .5, 2); L.push({ ...p, ox: p.x, oz: p.z, m: thing(a, burgerGeo(), p.x, 2, p.z, 1.15), ph: i }); } let k = 0, bad = false; const end = G.t + 95;
    G.obj = { t: () => `Slap the burgers (${k}/10)  ${Math.max(0, Math.ceil(end - G.t))}s `, x: L[0].x, z: L[0].z }; yield () => { let b = null, bd = 1e9; for (const q of L) { if (q.d) continue; q.x = q.ox + Math.sin(G.t * .8 + q.ph) * 2.4; q.m.position.set(q.x, 1.25 + Math.abs(Math.sin(G.t * 2 + q.ph)) * .7, q.z); q.m.rotation.set(Math.sin(G.t * 1.7 + q.ph) * .15, G.t * .5 + q.ph, 0); const d = a.hypot(q.x - P.x, q.z - P.z); if ((P.whip > .1 && P.whip < .85 && d < 3.1) || (P.car && d < 2.6)) { q.d = 1; q.m.visible = false; k++; a.SFX.pop(); a.burst(q.x, 1.8, q.z, 46, ['#e8a44a', '#7cc24f', '#7a4226', '#ffc93d', '#e8384f'], .24, 8, 7); if (k === 5) a.toast('"My babies!" yells Patty'); } else if (d < bd) { bd = d; b = q; } } if (b) { G.obj.x = b.x; G.obj.z = b.z; } if (G.t > end) bad = true; return bad || k > 9; }; if (bad) { G.failM('Burgered'); yield never; }
    G.obj = { t: 'Talk to Chef and Patty', x: n.x, z: n.z }; const p = a.crowd.add({ role: 'npc', cast: 'patty', x: n.x + 2.2, z: n.z + 1, st: 'angry', tm: 99, h: Math.PI / 2, y: .15 }); a.kill.push(() => setTimeout(() => p && a.crowd.remove(p), 9000)); yield () => !P.car && a.near(n.x, n.z, 4.5); if (p) { p.st = 'post'; p.h = 0; }
    yield talk(a, ['patty', 'Fine! FINE! You popped my dreams! All I ever wanted was to feed people!'], ['chef', 'You? That is all I ever wanted!'], ['patty', 'I took your recipe. I am sorry. I only wanted to know why everybody was so HAPPY over there.']);
    yield ask(a, 'chef', 'Driver. You have eaten everything in this city. What should we do?', ['Noodle burger.', 'Burger noodles.', 'Kiss.'], i => [['patty', ['A NOODLE. BURGER. With the noodles as the BUN?!', 'Burgers... cut into NOODLES. You magnificent weirdo.', 'EW. ...Maybe after lunch.'][i]]]);
    yield talk(a, ['chef', 'We open Monday. Noodle & Patty. And you, driver, eat free. Within reason.'], ['patty', 'What is his name, anyway?'], ['chef', 'I have no idea. I think he is Canadian.']); if (!G.owned.includes('chef')) { G.owned.push('chef'); a.toast('New outfit: Noodle chef'); } G.cap = Math.max(G.cap, 20); if (p) p.st = 'dance';
  } }
];
export const STORIES = [
  { id: 'main', n: 'The Myth', m: MISSIONS },
  { id: 'pets', n: 'Lost and Found', who: 'dot', whoN: 'Dot', need: 1, m: PETST },
  { id: 'noodle', n: 'Noodle War', who: 'chef', whoN: 'Chef', need: 3, m: NOOD },
  ...TALES,
  ...MAYT,
  ...SPIES,
  ...STOCKS
];
