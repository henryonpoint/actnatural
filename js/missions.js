// Story missions. Each run() is a generator: yield a condition, continue when it comes true.
const talk = (a, ...l) => { a.say(...l); return () => a.G.state === 'play'; };
const never = () => false;
const guards = (a, paths, o) => paths.map(p => {
  const g = a.crowd.add({ role: 'guard', x: p[0][0], z: p[0][1], st: 'post', post: 1, path: p, wi: 1, ...o });
  a.kill.push(() => { if (!g) return; g.path = null; if (g.cone) { g.cone.u = false; g.cone.visible = false; g.cone = null; } a.crowd.remove(g); });
  return g;
});
export const MISSIONS = [
  { n: 'Snack Run', sub: 'Every legend starts hungry', pay: 20, at: 'mo', *run(a) {
    const { G, P } = a, s0 = G.clean || 0;
    yield talk(a, ['mo', 'Slappy! You popped up in the park again. In daylight. In a hoodie.'], ['mo', 'Okay, listen. I run a snack business. You swipe, I pay, nobody asks a rat for receipts.'], ['me', 'Mrrrgh.'], ['mo', 'Sneak up to a food cart. When the vendor turns around his cone goes green. THAT is when you swipe.']);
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
    yield talk(a, ['mo', 'They are all aboard. The possum is seasick. It is the happiest day of my life.'], ['brock', 'This is not over, reptile. I have a whiteboard.'], ['mo', 'So. City is yours, Slappy. Rooftop ducks, fast cars, a thousand unattended donuts. Go be a myth.']);
  } }
];
