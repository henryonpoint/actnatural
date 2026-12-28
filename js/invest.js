// The Invest app. Eight silly companies. Every market day most of them climb, the best by about 10 percent, one or two dip a little, and the news drops hints. Nothing is yours until you press Sell.
import { G, toast, save, PK } from './main.js';
import { S as SFX } from './audio.js';
const { sin, PI, floor, round, min, max, abs } = Math;
export const DAY = 600, MOST = 2000; // seconds of playing in one market day, and the most you can have invested at once
const CO = [
  ['Pho Caro', 'PHO', '#e8593f', 'A new noodle was invented this morning. People are crying. Happy crying.', 'Somebody dropped the big soup. All of it.'],
  ['Gulp Soda', 'GULP', '#e8628a', 'Gulp is now legally a breakfast.', 'The new flavor is mayonnaise. Nobody asked for it.'],
  ['Pigeon Post', 'COO', '#5b86e8', 'Every pigeon showed up for work today. A first.', 'The pigeons found a sandwich. No mail today.'],
  ['Act Natural Air', 'FLY', '#2f9bff', 'Every plane landed on the runway. On the actual runway.', 'A plane is parked inside a building again.'],
  ['Critter Control', 'NET', '#ff7a3d', 'They bought bigger nets.', 'They caught nobody all week. One of them caught a cold.'],
  ['Wheel Good Deals', 'VROOM', '#c79a10', 'Rick sold a truck to a man who came in for directions.', 'Rick is giving cars away for free. With coupons.'],
  ['Marble Caves Inc', 'SHINY', '#7a5bd0', 'They found a new crystal. It hums a hit song.', 'Somebody keeps pocketing the crystals. Somebody with a tail.'],
  ['Banana Rockets', 'PEEL', '#4f9a3f', 'The rocket went up!', 'The rocket went up. It also came down.']
], ENDS = [.1, .1, .08, .06, .04, .02, -.02, -.04];
const dice = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
let plan = null, planD = -1; const inv = () => G.inv ||= { d: 1, t: 0, s: 1 + floor(Math.random() * 1e6), p: [42, 18, 25, 88, 31, 64, 53, 12], h: {} };
function today() { const I = inv(); if (planD === I.d + I.s * 1e4 && plan) return plan; const r = dice(I.s + I.d * 7919), o = [...Array(8).keys()]; for (let i = 0; i < 9; i++) r(); for (let i = 7; i > 0; i--) { const j = floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const g = Array(8), w = Array(8); o.forEach((c, k) => { g[c] = ENDS[k] + (r() - .5) * .012; w[c] = [r() * 6, 2 + floor(r() * 3), 5 + floor(r() * 4), .005 + r() * .009]; }); planD = I.d + I.s * 1e4;
  return plan = { g, w, news: [[o[r() < .5 ? 0 : 1], 1], [o[6 + floor(r() * 2)], 0]].sort(() => r() - .5) }; }
const rise = (i, t) => { const { g, w } = today(), [a, b, c, k] = w[i]; return g[i] * t ** .85 + sin(PI * t) * (sin(a + t * PI * 2 * b) * k + sin(a * 2 + t * PI * 2 * c) * k * .5); };
export const price = (i, t = inv().t) => inv().p[i] * (1 + rise(i, t));
const held = () => Object.keys(inv().h).map(Number), cost = () => held().reduce((a, i) => a + inv().h[i][1], 0), worth = i => round(inv().h[i][0] * price(i)), pct = v => `${v < 0 ? '' : '+'}${(v * 100).toFixed(1)}%`;
/* ---------- time goes by ---------- */
let told = 0; export function investTick(dt, buzz) {
  if (!G.inv) return; const I = inv(); I.t += dt / DAY; if (I.t > .8 && told !== I.d && held().length) { told = I.d; const b = held().sort((a, c) => worth(c) / I.h[c][1] - worth(a) / I.h[a][1])[0], q = worth(b) / I.h[b][1] - 1; buzz(`Market closes soon. ${CO[b][0]} is ${q < 0 ? 'down' : 'up'} ${abs(q * 100).toFixed(0)}% since you bought it.${q > .02 ? ' Sell?' : ''}`); toast('Your phone buzzes. The stock market closes soon.'); }
  if (I.t < 1) return; I.p = I.p.map((_, i) => { let v = price(i, 1); const h = I.h[i]; if (v > 240) { v /= 10; if (h) h[0] *= 10; } else if (v < 6) { v *= 10; if (h) h[0] /= 10; } return round(v * 100) / 100; }); I.t = 0; I.d++; plan = null; save(); if (held().length) buzz('A new market day. You still have stocks, and anything could happen to them now.');
}
/* ---------- buying and selling ---------- */
function buy(i, n) { const I = inv(); n = floor(min(n, G.coins, MOST - cost())); if (n < 1) { SFX.beep?.(); toast(G.coins < 1 ? 'You have no money. That is the main ingredient.' : `You can only have $${MOST} invested at once. Sell something first.`, 1); return; } G.coins -= n; const h = I.h[i] ||= [0, 0]; h[0] += n / price(i); h[1] += n; SFX.coin(); save(); }
function sell(i) { const I = inv(), h = I.h[i]; if (!h) return; const v = worth(i), d = v - h[1]; delete I.h[i]; G.coins += v; G.invWon = (G.invWon || 0) + d; if (d > 0) SFX.win(); else SFX.coin(); toast(d > 0 ? `Sold ${CO[i][0]} for $${v}. You made $${d}!` : d < 0 ? `Sold ${CO[i][0]} for $${v}. You lost $${-d}. ${PK(['The market is a mystery.', 'Buy low, sell... also low.', 'It happens to the best gators.'])}` : `Sold ${CO[i][0]} for $${v}. Exactly what you paid.`); save(); }
/* ---------- on the phone ---------- */
const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }, btn = (t, f, c) => { const b = el('button', t, c); b.onclick = f; return b; }, UP = '#1c8a4c', DN = '#d2333f';
function chart(i, W, H, big) { const T = max(.004, inv().t), N = big ? 60 : 26, P = [...Array(N + 1)].map((_, k) => rise(i, T * k / N)), a = min(-.02, ...P), b = max(.02, ...P), x = k => (k / N * T * (W - 8) + 4).toFixed(1), y = v => (H - 5 - (v - a) / (b - a) * (H - 10)).toFixed(1), c = P[N] < 0 ? DN : UP, s = el('span', '', 'ivc'), z = y(0); s.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="M4 ${z}H${W - 4}" stroke="#c9ced8" stroke-width="1.500" stroke-dasharray="4 4"/><path d="${P.map((v, k) => (k ? 'L' : 'M') + x(k) + ' ' + y(v)).join('')}" fill="none" stroke="${c}" stroke-width="${big ? 4 : 2.6}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(N)}" cy="${y(P[N])}" r="${big ? 6 : 3.4}" fill="${c}"/></svg>`; return s; }
const left = () => { const s = floor((1 - inv().t) * DAY); return `${floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const tone = (e, v) => { e.style.color = v < 0 ? DN : UP; return e; };
export function openInvest(back) {
  const u = back('Invest'), I = inv(), t = el('div', '', 'ivt'), c = cost(), v = held().reduce((a, i) => a + worth(i), 0); if (!G.invHi) { G.invHi = 1; save(); }
  const L = (a, b, k) => { const d = el('div'); const q = el('b', b); if (k !== undefined) tone(q, k); d.append(el('small', a), q); t.append(d); }; L('Your money', '$' + G.coins); L('Invested', '$' + v, c ? v - c : undefined); L('Day ends in', left()); u.append(t);
  const n = el('div', '', 'ivn'); n.append(el('b', "Today's news")); for (const [i, g] of today().news) n.append(el('p', `${CO[i][0]}: ${CO[i][g ? 3 : 4]}`)); u.append(n);
  const g = el('div', '', 'ivl'); [...CO.keys()].sort((a, b) => !!I.h[b] - !!I.h[a]).forEach(i => { const b = el('button'), r = rise(i, I.t), w = el('span', '', 'ivw'), q = el('span', '', 'ivp'); b.style.borderLeft = `9px solid ${CO[i][2]}`; w.append(el('b', CO[i][0]), el('small', I.h[i] ? `You have $${worth(i)}` : CO[i][1])); if (I.h[i]) w.lastChild.style.cssText = 'color:#1c6a8a;font-weight:700'; q.append(el('b', '$' + price(i).toFixed(2)), tone(el('small', pct(r)), r)); b.append(w, chart(i, 70, 34), q); b.onclick = () => { SFX.ui(); one(i, back); }; g.append(b); }); u.append(g);
  u.append(el('p', `Most companies grow. A good pick climbs about 10% by the end of the day, and a day is ten minutes of playing. Sell to keep what you made. Up to $${MOST} at a time.`, 'ivs'), el('p', 'Pretend stocks. Real ones do not do this.', 'ivs'));
}
function one(i, back) {
  const again = () => one(i, back), u = back(CO[i][0]), I = inv(), h = I.h[i], r = rise(i, I.t); u.querySelector('.phx').onclick = () => openInvest(back); const c = el('div', '', 'ivb'), top = el('div', '', 'ivh'); top.append(el('b', '$' + price(i).toFixed(2)), tone(el('span', `${pct(r)} today`), r)); c.append(top, chart(i, 290, 120, 1)); const nw = today().news.find(q => q[0] === i); if (nw) c.append(el('p', CO[i][nw[1] ? 3 : 4])); u.append(c);
  if (h) { const v = worth(i), d = v - h[1], b = el('div', '', 'ivb'); b.append(el('p', `You put in $${round(h[1])}. It is worth $${v} now.`), btn(d >= 0 ? `Sell for $${v} (you make $${round(d)})` : `Sell for $${v} (you lose $${round(-d)})`, () => { sell(i); openInvest(back); }, 'ivsell')); b.lastChild.style.background = d >= 0 ? UP : DN; u.append(b); }
  const room = floor(min(G.coins, MOST - cost())), w = el('div', '', 'ivr'); for (const n of [25, 100, 250]) { const b = btn('$' + n, () => { buy(i, n); again(); }); b.disabled = room < n; w.append(b); } const m = btn(room > 0 ? `Max $${room}` : 'Max', () => { buy(i, room); again(); }); m.disabled = room < 1; w.append(m); u.append(el('p', h ? 'Put in more' : 'How much do you want to put in?'), w, el('p', `You have $${G.coins}. The day ends in ${left()}.`, 'ivs'));
}
export const investTest = { inv, today, buy, sell, ENDS, CO };
