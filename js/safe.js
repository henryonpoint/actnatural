// The safe at home. Money and stolen goods in here survive an arrest. In a crew, everyone uses the leader's safe: friends ask, the leader's game decides.
import { G, $, toast, save, openSheet } from './main.js';
import { S as SFX } from './audio.js';
import { FOOD, edible } from './food.js';
import { thumb } from './items.js';
import { leader, crew, askSafe } from './crew.js';
export const ROOM = 40;
const own = () => G.safe ||= { coins: 0, items: [] }, view = () => leader()?.s.safe || own();
let busy = false;
// the only place a safe changes. Returns what came of it, or null if it could not be done
export function applySafe(o) {
  const s = own(); if (!o || typeof o !== 'object') return null; let r = null;
  if (Number.isFinite(o.c) && o.c) { const v = o.c > 0 ? Math.min(1e6, Math.floor(o.c)) : -Math.min(Math.floor(-o.c), s.coins); if (v) { s.coins += v; r = v; } }
  else if (Object.hasOwn(FOOD, o.put || '') && s.items.length < ROOM) { s.items.push(o.put); r = o.put; } else if (o.take) { const i = s.items.indexOf(o.take); if (i >= 0) { s.items.splice(i, 1); r = o.take; } } if (r !== null) save(); onSafe(); return r;
}
const run = async (o, give, back) => { if (busy) return; busy = true; const far = !!leader(); give && give(); const r = far ? await askSafe(o) : applySafe(o); busy = false; if (r === null) { back && back(); toast(far ? 'The crew safe did not answer' : 'That did not work', 1); } save(); onSafe(); return r; };
async function cash(n) { const c = n > 0 ? Math.min(n, G.coins) : -Math.min(-n, view().coins); if (!c) return; if (c > 0) await run({ c }, () => G.coins -= c, () => G.coins += c); else { const r = await run({ c }); if (r) G.coins -= r; } SFX.coin(); save(); onSafe(); }
async function put(i) { const k = G.snacks[i]; if (view().items.length >= ROOM) { toast('The safe is full', 1); return; } if (busy) return; await run({ put: k }, () => G.snacks.splice(i, 1), () => G.snacks.push(k)); SFX.land(); }
async function take(i) { const k = view().items[i]; if (G.snacks.length >= G.cap) { toast('Backpack is full', 1); return; } const r = await run({ take: k }); if (r) { G.snacks.push(r); SFX.grab(); save(); onSafe(); } }
export const onSafe = () => { if (!$('#safe').classList.contains('hide')) openSafe(); };
export function openSafe() {
  const s = view(), L = leader(), side = (e, c, list, fn, sg) => { e.querySelector('.am').textContent = '$' + c; const b = e.querySelector('.cb'); b.textContent = ''; for (const [t, v] of [['$10', 10], ['$50', 50], ['All', 1e6]]) { const q = document.createElement('button'); q.textContent = t; q.disabled = !c || busy; q.setAttribute('aria-label', `${sg > 0 ? 'Put in' : 'Take out'} ${t}`); q.onclick = () => cash(sg * v); b.append(q); } const u = e.querySelector('.it'); u.textContent = ''; u.className = 'it pics'; if (!list.length) { const n = document.createElement('div'); n.className = 'none'; n.textContent = sg > 0 ? 'Nothing to put away' : 'Empty'; u.append(n); } list.forEach((k, i) => { if (sg > 0 && edible(k)) return; const q = document.createElement('button'), m = new Image(); q.className = 'th'; m.alt = ''; m.src = thumb(k); q.append(m); q.title = `${FOOD[k][0]}, $${FOOD[k][1]}`; q.setAttribute('aria-label', q.title); q.disabled = busy; q.onclick = () => fn(i); u.append(q); }); if (sg > 0 && list.length && list.every(edible)) { const n = document.createElement('div'); n.className = 'none'; n.textContent = 'Only food. That goes in the fridge.'; u.append(n); } };
  $('#saft').textContent = L ? `${L.s.n}'s crew safe` : crew.net ? 'Crew safe' : 'Your safe'; $('#safn').textContent = L ? 'Everyone in the crew shares this one. Your own safe is waiting for when you leave.' : 'If the police catch you, they take everything on you. They never find the safe, or the fridge.'; side($('#sa'), G.coins, G.snacks, put, 1); side($('#sb'), s.coins, s.items, take, -1); if (G.state !== 'menu') openSheet('safe');
}
