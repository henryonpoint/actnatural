// Shopping: every shop has real products on real shelves, a browse screen, and somebody at the till to argue with.
import { S as SFX } from './audio.js';
import { G, P, $, toast, save, openSheet, closeSheets, PK, burst, openShop } from './main.js';
import { STOCK, priceOf } from './goods.js';
import { FOOD, EAT, edible } from './food.js';
import { thumb, useOf, chew, full, stash } from './items.js';
import { npcSay } from './chat.js';
import { tr } from './heroes.js';

export const stockOf = d => !d ? null : STOCK[d.name] || STOCK[d.kind] || (d.kind === 'shop' ? STOCK['Juice Almighty'] : null);
const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = tr(x); if (c) e.className = c; return e; }, btn = (t, f, c) => { const b = el('button', t, c); b.onclick = f; return b; }, cap = t => t[0].toUpperCase() + t.slice(1);
const HELLO = ['"Looking for anything? Or just looking?"', '"Everything on that shelf is for sale. Almost everything over there is glued down."', '"Welcome in! Nice... coat."', '"If you lick it, you bought it."', '"Take your time. We close in 2041."'], THANKS = ['"Pleasure. Truly. I mean it. Mostly."', '"No returns. No refunds. No eye contact."', '"Great choice. I say that to everyone. This time I mean it."', '"Do you want a bag? You ARE a bag guy."', '"Receipt? I will just remember you."'], TESTS = ['"Sir. SIR. You break it, you buy it."', '"We do have a try-before-you-buy policy. We did not think it through."', '"That is... one way to use it."'];
const WEAR = { 'Sole Mates': ['shoe', 'Try on shoes'], 'Jean Therapy': ['leg', 'Try on pants'], 'Spex in the City': ['eyes', 'Try on glasses'], 'Tan Talize': ['neck', 'Try on necklaces'], 'Shear Madness': ['hat', 'Try on hats'], 'Board Silly': ['shoe', 'Try on skates'], 'Sock It To Me': ['leg', 'Try on shorts'] };
let pick = null, St = null, R0 = null, note = '';
const cost = k => Math.max(FOOD[k][1] + 1, Math.round(priceOf(FOOD[k][1]) * (R0.deal || 1)));
const who = R => R.npcs.filter(p => p.path || p.apron).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
export function openStore(R, st = stockOf(R.door), first) { St = st; R0 = R; pick = first || null; note = R.deal < 1 ? '"Fine. FINE. The discount stands."' : R.deal > 1 ? '"Prices went up. Because of you."' : PK(HELLO); paint(); if (G.state !== 'menu') openSheet('store'); }
function buy(k, now) {
  const c = cost(k); if (G.coins < c) { note = PK([`"That is $${c}. You have $${G.coins}. I can do math. Can you?"`, '"We do not take fish as payment. Again."']); SFX.bust(); return paint(); } if (!now && full()) return;
  G.coins -= c; SFX.coin(); (G.bought ||= {})[k] = 1; note = PK(THANKS); const p = who(R0); if (p) { p.st = 'wave'; setTimeout(() => { if (p.st === 'wave') p.st = 'post'; }, 1500); }
  if (now) { closeSheets(); chew(k); } else { stash(k); paint(); } save();
}
function haggle() {
  if (R0.deal) { note = '"We already did this. I was there."'; return paint(); } const w = Math.random();
  if (w < .45) { R0.deal = .8; SFX.win(); note = PK(['"Twenty percent off. Tell NO ONE."', '"You drive a hard bargain for a man with no eyebrows. Twenty off."']); } else if (w < .8) { R0.deal = 1; note = PK(['"No." "Mrrgh?" "Still no."', '"The price is the price. The price has feelings."']); SFX.ui(); } else { R0.deal = 1.1; SFX.bust(); note = '"Rude. Everything just went up ten percent."'; } paint();
}
function paint() {
  $('#stt').textContent = tr(R0.name.length > 24 ? 'The shop' : cap(R0.name)); $('#stc').textContent = '$' + G.coins; $('#stw').textContent = tr(St.clerk + ' at the till'); $('#stn').textContent = tr(note); const g = $('#stg'); g.textContent = '';
  for (const [k, line] of St.l) { const b = btn('', () => { pick = k; SFX.ui(); paint(); }, 'slot' + (pick === k ? ' on' : '')), i = new Image(); i.src = thumb(k); i.alt = ''; b.append(i, el('span', cap(FOOD[k][0])), el('em', '$' + cost(k))); b.title = tr(line); g.append(b); }
  const d = $('#std'); d.textContent = ''; const r = el('div', '', 'pr');
  if (pick) { const [, line] = St.l.find(q => q[0] === pick); d.append(el('b', cap(FOOD[pick][0])), el('p', `${line} ${edible(pick) ? `Fills ${Math.round(EAT[pick] * 100)}% of your energy.` : useOf(pick) ? `You can: ${useOf(pick)[0].toLowerCase()}.` : ''}`)); r.append(btn(`Buy it, $${cost(pick)}`, () => buy(pick), 'pri')); if (edible(pick)) r.append(btn('Buy and eat it now', () => buy(pick, 1))); else if (useOf(pick) && !['parcel', 'atlas', 'seeds', 'tp', 'marbles'].includes(pick)) r.append(btn('Try it out first', () => { const f = useOf(pick)[1], p = who(R0), k = pick; closeSheets(); f(-1); if (p) npcSay(p, PK(TESTS)); R0.tried = k; })); }
  else d.append(el('b', St.t), el('p', 'Tap anything to see what it is, try it or buy it.'));
  const w = WEAR[R0.door?.name]; if (w) r.append(btn(w[1], () => openShop(true, w[0], R0.door.name), pick ? '' : 'pri')); r.append(btn('Haggle', haggle)); d.append(r);
}
// a shelf unit full of what this shop really sells, for the decorator
export function shelfUnit(L, S, st, acts = 1) {
  const c = S.R.pal[1], K = st.l.map(q => q[0]), o = Math.floor(Math.random() * K.length); L.b(0, 0, 0, 2.2, .16, .62, c); L.b(0, .16, -.26, 2.2, 1.95, .1, '#fff4e0', .03); for (const u of [-1.08, 1.08]) L.b(u, 0, 0, .08, 2.15, .62, c, .03); L.b(0, 2.11, -.02, 2.3, .26, .66, c, .06);
  for (let y = 0; y < 3; y++) { L.b(0, .16 + y * .62, .02, 2.08, .06, .56, '#e8c39a', .02); L.b(0, .17 + y * .62, .31, 2.08, .08, .02, '#fff', .005); const a = K[(o + y * 2) % K.length], b = K[(o + y * 2 + 1) % K.length]; for (let i = 0; i < 5; i++) { const k = i < 3 ? a : b; L.item(k, -.82 + i * .41, .225 + y * .62, .08, 1.22, (i % 2) * .16 - .08); } for (const u of [-.55, .5]) L.b(u, .17 + y * .62, .325, .2, .075, .01, '#ffd23f', .004); }
  L.s(0, 0, 2.2, .62, 2.3); if (acts) L.act(0, .95, 1.35, 'Browse the shelf', () => openStore(S.R, st, K[o % K.length]));
}
