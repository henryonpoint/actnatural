// The safe at home. Money and stolen goods in here survive an arrest. All reads and writes go through `box`, so a shared online safe could replace it later.
import { G, $, P, toast, save, openSheet } from './main.js';
import { S as SFX } from './audio.js';
import { FOOD } from './fun.js';
export const ROOM = 40;
export const box = { get: () => G.safe ||= { coins: 0, items: [] }, set(s) { G.safe = s; save(); } };
const cash = n => { const s = box.get(), v = n > 0 ? Math.min(n, G.coins) : -Math.min(-n, s.coins); if (!v) { toast(n > 0 ? 'No cash on you' : 'No cash in the safe', 1); return; } G.coins -= v; box.set({ ...s, coins: s.coins + v }); SFX.coin(); openSafe(); };
const put = i => { const s = box.get(); if (s.items.length >= ROOM) { toast('The safe is full', 1); return; } const [k] = G.snacks.splice(i, 1); box.set({ ...s, items: [...s.items, k] }); SFX.land(); openSafe(); };
const take = i => { const s = box.get(); if (G.snacks.length >= G.cap) { toast('Backpack is full', 1); return; } const items = [...s.items], [k] = items.splice(i, 1); G.snacks.push(k); box.set({ ...s, items }); SFX.grab(); openSafe(); };
export function openSafe() {
  const s = box.get(), side = (el, c, list, fn, sg) => { el.querySelector('.am').textContent = '$' + c; const b = el.querySelector('.cb'); b.textContent = ''; for (const [t, v] of [['$10', 10], ['$50', 50], ['All', 1e9]]) { const q = document.createElement('button'); q.textContent = t; q.disabled = !c; q.setAttribute('aria-label', `${sg > 0 ? 'Put in' : 'Take out'} ${t}`); q.onclick = () => cash(sg * v); b.append(q); } const u = el.querySelector('.it'); u.textContent = ''; if (!list.length) u.textContent = 'Nothing'; list.forEach((k, i) => { const q = document.createElement('button'); q.textContent = `${FOOD[k][0]}  $${FOOD[k][1]}`; q.onclick = () => fn(i); u.append(q); }); };
  side($('#sa'), G.coins, G.snacks, put, 1); side($('#sb'), s.coins, s.items, take, -1); if (G.state !== 'menu') openSheet('safe');
}
