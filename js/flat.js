// Living together. The owner of the penthouse gives friends a bedroom of their own. Whoever lives in a room decides what it looks like, and the owner can change any of them.
// The owner's game holds the house. Roommates ask it for every change. If the owner is not playing, the changes wait here and go over the next time you meet.
import { putOut } from './manager.js';
import { G, P, $, toast, banner, save, burst, openSheet, closeSheets } from './main.js';
import { S as SFX } from './audio.js';
import { crew, askHome } from './crew.js';
import { homeAt, guestHere } from './visit.js';
import { hereR, reFloor, toL } from './ratz.js';
import { HUES, pieces } from './decor.js';
import { onSafe, applyTo } from './safe.js';
import { clean } from './chat.js';
import { HEROES } from './heroes.js';
const { max, min, round, abs, PI } = Math, ID = 'super', el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }, word = s => String(s || '').replace(/[^\w]/g, '').slice(0, 12);
export const pid = () => G.pid ||= [...crypto.getRandomValues(new Uint8Array(9))].map(v => (v % 36).toString(36)).join(''); // which player you are, whatever you call yourself today
/* ---------- the rooms ---------- */
export const COL = ['#ff5b4a', '#ff8a2a', '#ffc53d', '#5fae4a', '#2fa8a0', '#3f7fd5', '#7a5bd0', '#ff7ab8', '#fff4e0', '#b5764a', '#5a6b86', '#2a2438', '#c9a8ff', '#9fe3f0', '#ffd0e4', '#c8e87a', '#8a2a3a', '#1b2450']; // only ever add to the end
export const THEMES = ['The Deep End', 'Outer Space', 'The Jungle', 'Sugar Rush', 'Just a nice bed', 'Empty room']; const TC = [['#2f8fd0', '#8fdcf2'], ['#4a3fa8', '#ffc53d'], ['#3f9a4a', '#c8e87a'], ['#ff7ab8', '#ffe27a'], ['#2fa8a0', '#fff4e0'], ['#2fa8a0', '#fff4e0']];
export const AREA = [{ n: 'Bedroom 1', d: 'By the balcony', k: 1, r: [-23.8, -13, -5, 4.4] }, { n: 'Bedroom 2', d: 'By the balcony', k: 1, r: [-13, -2.6, -5, 4.4] }, { n: 'Bedroom 3', d: 'At the back', k: 1, r: [-23.8, -13, 8, 17] }, { n: 'Bedroom 4', d: 'At the back', k: 1, r: [-13, -2.6, 8, 17] }, { n: 'The master bedroom', d: 'The big one', k: 2, r: [-23.8, -5, -5, 9] }, { n: 'The game room floor', d: 'Walls, trim and stone', k: 2 }, { n: 'The library floor', d: 'Walls, trim and stone', k: 1 }, { n: 'The great hall', d: 'Walls, trim and stone', k: 0 }];
const DR = [[-15.9, 2.6], [-4.9, 2.6], [-15.9, 2.6], [-4.9, 2.6]], hue = v => COL[v];
export const lives = (H, i) => H?.rm?.[i] || null;
// what a room looks like right now
export function design(H, i) { const d = H?.rd?.[i] || {}, t = i < 4 ? d.t ?? i : 0, w = lives(H, i); return { t, w: hue(d.w), f: hue(d.f), c: hue(d.c) || (i < 4 ? TC[t][0] : undefined), a: hue(d.a) || (i < 4 ? TC[t][1] : undefined), name: w ? `${w.n}'s room` : i < 4 ? t < 4 ? THEMES[t] : AREA[i].n : AREA[i].n, who: w }; }
export const floorLook = (H, k) => design(H, 7 - k);
// paint: a thin coat on the inside of the walls, and on the floor
export function paint(S, i) {
  const D = design(S.H, i), [x0, x1, z0, z1] = AREA[i].r, T = S.ht - .55, B = 1.2; if (D.f) S.st.box(S.ox + (x0 + x1) / 2, .014, (z0 + z1) / 2, x1 - x0 - .5, .008, z1 - z0 - .5, D.f); if (!D.w) return; const c = D.w;
  const V = (x, a, b, y0 = B, y1 = T) => S.a.box(S.ox + x, y0, (a + b) / 2, .03, y1 - y0, b - a, c), F = (z, a, b, y0 = B, y1 = T) => S.a.box(S.ox + (a + b) / 2, y0, z, b - a, y1 - y0, .03, c), run = (f, at, a, b, gaps) => { let p = a; for (const [u, w, h] of gaps) { f(at, p, u - w / 2 - .5); f(at, u - w / 2 - .5, u + w / 2 + .5, h); p = u + w / 2 + .5; } f(at, p, b); };
  if (i < 4) { const front = i < 2; V(x1 - .2, z0 + (front ? .5 : .2), z1 - .2); if (i % 2) V(x0 + .2, z0 + (front ? .5 : .2), z1 - .2); run(F, front ? z1 - .2 : z0 + .2, x0 + .2, x1 - .2, [[...DR[i], 5.1]]); if (!front) run(F, z1 - .22, x0 + .2, x1 - .2, i === 3 ? [[-5.6, 1.3, 3.5]] : []); }
  else { run(V, x1 - .2, z0 + .5, z1 - .2, [[2, 3.2, 6.1]]); run(F, z1 - .2, x0 + .2, x1 - .2, [[-20, 2.6, 5.1], [-9.7, 2.4, 5], [-6.5, 1.9, 4.5]]); }
}
// what a floor is made of, as text: if it is the same, there is nothing to build again
export const floorSig = (H, k) => H ? JSON.stringify([H.p || 0, (H.put || []).filter(q => (q.v || 0) === k).map(q => [q.k, q.c ?? '', ((round(q.r / (PI / 4)) % 8) + 8) % 8, round(q.x * 100), round(q.z * 100)]), AREA.map((A, i) => A.k === k ? design(H, i) : 0), k === 3 ? H.cars : 0]) : '';
/* ---------- who may change what ---------- */
const mineH = () => (G.homes || {})[ID] || null, viewH = () => { const R = hereR(); return R?.sky ? homeAt(R.door).H : null; }, inR = (i, x, z, m = 0) => { const r = AREA[i].r; return x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m; };
const roomOf = (H, u) => { for (let i = 0; i < 4; i++) if (H?.rm?.[i]?.u === u) return i; return -1; };
export const myRoom = () => { const R = hereR(); return R?.sky && guestHere() ? roomOf(viewH(), pid()) : -1; };
export const livesHere = () => !!hereR()?.sky && (!guestHere() || myRoom() >= 0);
export const roomHere = () => { const i = myRoom(), R = hereR(); if (i < 0 || R.k !== AREA[i].k) return null; const l = toL(R); return inR(i, l.x, l.z) ? viewH() : null; }; // for decorating: only while you stand in it
export const fits = (x, z) => { const i = myRoom(); return i >= 0 && inR(i, x, z); };
export const canDesign = i => !hereR()?.sky ? false : guestHere() ? myRoom() === i : !!mineH();
const hostU = () => { const H = viewH(); return H?.own || ''; }, hostP = u => u ? [...crew.peers.values()].find(p => p.s.u === u && p.s.hs?.[ID]) : null;
/* ---------- the owner's side: every change goes through here ---------- */
const int = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? min(b, max(a, round(v))) : a; }, opt = (v, n) => v === undefined || v === null || v === '' || !(Number(v) >= 0) ? undefined : int(v, 0, n), tidyD = d => { const o = {}; for (const [k, n] of [['t', 5], ['w', COL.length - 1], ['c', COL.length - 1], ['a', COL.length - 1], ['f', COL.length - 1]]) { const v = opt(d?.[k], n); if (v !== undefined) o[k] = v; } return o; };
function change(H, i, u, o) { // u is who is asking. Returns null if it could not be done
  const L = H.put ||= []; if (o.o === 'p') { if (!Object.hasOwn(pieces(), String(o.k)) || L.length >= 300) return null; const x = int(o.x * 100, -2400, 2400) / 100, z = int(o.z * 100, -1700, 1700) / 100; if (!inR(i, x, z)) return null; const q = { k: String(o.k), c: int(o.c, 0, HUES.length - 1), r: int(o.r / (PI / 4), 0, 8) * PI / 4, x, z, v: AREA[i].k }; if (o.m) q.u = u; L.push(q); return 1; }
  if (o.o === 'l') { const n = L.findIndex(q => q.k === o.k && (q.v || 0) === AREA[i].k && abs(q.x - o.x) < .03 && abs(q.z - o.z) < .03 && inR(i, q.x, q.z)); if (n < 0) return null; const [q] = L.splice(n, 1); return { c: q.c ?? '', m: q.u === u ? 1 : 0 }; }
  if (o.o === 'd') { (H.rd ||= {})[i] = tidyD(o.d); return 1; } return null;
}
const give = (u, q) => ((G.backs ||= {})[u] ||= []).push({ k: q.k, c: q.c });
export const giveBack = q => { if (!q.u) return false; const H = mineH(), w = Object.values(H?.rm || {}).find(w => w?.u === q.u); give(q.u, q); toast(`That one belongs to ${w ? w.n : 'an old roommate'}. It goes back to them.`); return true; };
function clearOut(H, i) { const w = H.rm?.[i]; if (!w) return; H.put = (H.put || []).filter(q => { if (q.u !== w.u) return true; give(w.u, q); return false; }); delete H.rm[i]; }
export function sellOut(H) { for (let i = 0; i < 4; i++) clearOut(H, i); for (const q of H.put || []) if (q.u) give(q.u, q); H.put = (H.put || []).filter(q => !q.u); if (H.sh) { const s = G.safe ||= { coins: 0, items: [] }; s.coins += H.sh.coins; s.items.push(...H.sh.items); H.sh = null; } }
// everything on the shared shelf goes to the safe in the lair. If there is no other home, so does the private safe
export function moveShelf(H, all) { const s = G.safe ||= { coins: 0, items: [] }, n = H.sh && (H.sh.coins || H.sh.items.length); for (const b of [H.sh, all ? G.hsafe : null]) if (b) { s.coins += b.coins; s.items.push(...b.items); b.coins = 0; b.items = []; } return !!n; }
export function homeAsk(p, o) { // a roommate wants something
  const H = mineH(), u = p.s.u; if (!u || !o || typeof o !== 'object') return null; if (o.o === 'b') { const L = G.backs?.[u] || [], q = L.splice(0, 6); if (!L.length && G.backs) delete G.backs[u]; save(); return q; } if (!H) return null; const i = roomOf(H, u); if (i < 0) return null;
  if (o.o === 'v') return applyTo(shelf(H), o.q, 60); if (o.o === 's') { if (!Object.hasOwn(pieces(), String(o.k))) return null; (G.decoS ||= []).push({ k: String(o.k), c: int(o.c, 0, HUES.length - 1) }); save(); return 1; }
  if (o.o === 'x') { clearOut(H, i); toast(`${p.s.n} moved out.`); save(); reFloor(1); return 1; } const r = change(H, i, u, o); if (r !== null) { save(); reFloor(1); } return r;
}
/* ---------- the roommate's side ---------- */
export async function edit(o) {
  const i = myRoom(), H = viewH(), u = hostU(); if (i < 0) return null; const p = hostP(u), F = G.flats?.[u]; if (p) { const r = await askHome(p.id, o); if (r !== null && o.o !== 's') { change(H, i, pid(), o); if (viewH() === H) reFloor(1); } else if (r === null) toast(`${p.s.n} did not answer. Try again.`, 1); return r; }
  if (!F) return null; const r = o.o === 's' ? 1 : change(H, i, pid(), o); if (r === null) return null; if (F.H !== H) F.H = H; F.q.push(o); save(); reFloor(1); return r;
}
// everything I learn about a friend's penthouse comes past here
export function flatSeen(p, H) {
  const u = p.s.u; if (!u) return; H.own = u; const i = roomOf(H, pid()), L = G.flats ||= {}, F = L[u]; if (i < 0) { if (F) { delete L[u]; banner('Moving day', `You do not live with ${p.s.n} any more. Your furniture comes back to you.`, 4200); save(); } return; }
  if (!F) { if (Object.keys(L).length > 5) return; L[u] = { n: p.s.n, r: i, H, q: [] }; SFX.win(); burst(P.x, P.y + 2, P.z, 60, ['#ffd23f', '#ff8fb4', '#8fdcf2'], .16, 6, 6); banner('You got a room!', `${p.s.n} gave you ${AREA[i].n.toLowerCase()} in the Ratz-Curlton. Decorate it any way you like.`, 5200); } else { if (F.r !== i) toast(`Your room is now ${AREA[i].n.toLowerCase()}.`); F.n = p.s.n; F.r = i; if (!F.q.length) F.H = H; } save();
}
export const snap = u => G.flats?.[u] ? { v: '~', H: Object.assign(G.flats[u].H, { own: u }) } : null, anyFlat = () => { const u = Object.keys(G.flats || {})[0]; return u ? { u, n: G.flats[u].n } : null; };
export const flatOut = () => { const o = { u: pid() }, H = mineH(), us = new Set([...crew.peers.values()].map(p => p.s.u)); if (H?.rm && Object.values(H.rm).some(w => w && us.has(w.u))) { const s = shelf(H); o.hq = [s.coins, ...s.items]; } const b = Object.keys(G.backs || {}).filter(u => us.has(u)); o.bk = b.slice(0, 6); return o; };
export const flatClean = (q, FOOD) => ({ u: word(q.u), hq: Array.isArray(q.hq) ? { coins: int(q.hq[0], 0, 1e9), items: q.hq.slice(1, 61).filter(k => Object.hasOwn(FOOD, String(k))) } : null, bk: Array.isArray(q.bk) ? q.bk.slice(0, 6).map(word) : [] });
let next = 0, busy = 0, js = ''; const gone = {};
export function flatTick() {
  const t = performance.now(); if (t < next) return; next = t + 400; if (!crew.net) return; const L = G.flats || {}; { const v = hostP(hostU()), k = JSON.stringify(v?.s.hq || 0); if (k !== js) { js = k; onSafe(); } }
  for (const p of crew.peers.values()) { const F = L[p.s.u]; if (F && !p.s.hs?.[ID]) { gone[p.s.u] ||= t; if (t - gone[p.s.u] > 5000) { delete L[p.s.u]; delete gone[p.s.u]; toast(`${p.s.n} does not have the penthouse right now, so your room is gone too.`); if (G.sky && !P.in && !mineH() && !Object.keys(L).length) putOut(); save(); } } else delete gone[p.s.u]; if (busy) continue;
    if (p.s.bk.includes(pid())) { busy = 1; askHome(p.id, { o: 'b' }).then(q => { busy = 0; next = performance.now() + 1500; if (!Array.isArray(q)) return; const A = pieces(), K = q.filter(q => q && Object.hasOwn(A, String(q.k))).slice(0, 6); for (const q of K) (G.decoS ||= []).push({ k: q.k, c: int(q.c, 0, HUES.length - 1) }); if (K.length) toast(`${K.length} of your things came back from ${p.s.n}'s place. They are in your furniture.`); save(); }); }
    else if (F?.q.length) { busy = 1; const o = F.q[0]; askHome(p.id, o).then(r => { busy = 0; if (r === null && (F.miss = (F.miss || 0) + 1) < 3) return; F.miss = 0; F.q.shift(); if (!F.q.length) toast(`${p.s.n} has seen what you did with your room.`); save(); }); } }
}
/* ---------- the shared shelf in the giant safe ---------- */
const shelf = H => H.sh ||= { coins: 0, items: [] };
export const houseBox = () => { if (!hereR()?.sky) return null; if (!guestHere()) { const H = mineH(); return H ? { s: shelf(H), n: '' } : null; } const p = hostP(hostU()); return myRoom() >= 0 && p?.s.hq ? { s: p.s.hq, n: p.s.n, id: p.id } : null; };
export const houseWhy = () => guestHere() ? myRoom() < 0 ? 'Only people who live here can open this shelf. You can still use the one that is just for you.' : 'The shared shelf opens when the owner of the penthouse is playing too.' : '';
/* ---------- choosing colors, and who lives where ---------- */
let cur = 0, wait = 0; const head = t => { const b = $('#flatb'); b.textContent = ''; $('#flatt').textContent = t; return b; }, show = () => { if (G.state !== 'menu') openSheet('flat'); }, btn = (t, f, c) => { const b = el('button', t, c); b.onclick = f; return b; };
export function openHouse() {
  const H = mineH(); if (!H) return; const b = head('Rooms and roommates'); b.append(el('p', 'Pick any room to change how it looks. Give a bedroom to a friend and they can decorate it too.')); const g = el('div', '', 'flg');
  AREA.forEach((A, i) => { const D = design(H, i), c = el('div', '', 'flc'), s = el('div', '', 'fls'); for (const k of [D.w || '#fdf6ea', D.c || '#e8b23a', D.a, D.f || '#f4ecdc']) if (k) { const e = el('i'); e.style.background = k; s.append(e); } c.append(s, el('b', A.n), el('small', i > 3 ? A.d : D.who ? `${D.who.n} lives here` : `${A.d}. Nobody lives here yet`), btn('Change the look', () => openRoom(i), 'pri')); if (i < 4) c.append(D.who ? btn(`Move ${D.who.n} out`, () => evict(i)) : btn('Give it to a friend', () => pick(i))); g.append(c); }); b.append(g); show();
}
function pick(i) {
  const H = mineH(), b = head(`Who gets ${AREA[i].n.toLowerCase()}?`), L = [...crew.peers.values()].filter(p => p.s.u); if (!L.length) b.append(el('p', crew.net ? 'Nobody else is in your game right now. When a friend joins, you can give them this room here.' : 'You need a friend in your game first. Open the menu, start a game with friends, and come back here when they have joined.')); const g = el('div', '', 'flg');
  for (const p of L) { const r = roomOf(H, p.s.u), c = el('div', '', 'flc'); c.append(el('b', p.s.n), el('small', r >= 0 ? `Lives in ${AREA[r].n.toLowerCase()}` : HEROES[p.s.k].n), btn(r >= 0 ? 'Move them here' : 'Give them this room', () => { move(p, i); openHouse(); }, 'pri')); g.append(c); } b.append(g); const r = el('div', '', 'pr'); r.append(btn('Back', openHouse)); b.append(r); show();
}
export function move(p, i) { const H = mineH(), r = roomOf(H, p.s.u); if (r >= 0) clearOut(H, r); (H.rm ||= {})[i] = { u: p.s.u, n: name(p.s.n) }; SFX.win(); toast(`${p.s.n} lives in ${AREA[i].n.toLowerCase()} now.`); save(); reFloor(1); }
function evict(i) { const H = mineH(), n = H.rm[i].n; clearOut(H, i); SFX.door(); toast(`${n} moved out. Their own furniture goes back to them.`); save(); reFloor(1); openHouse(); }
export const name = n => clean(String(n || 'Friend').replace(/\u2060/g, '')).replace(/[|;,<>\u0000-\u001f\u2060]/g, '').trim().slice(0, 14).replace(/^(.)/u, '$1\u2060') || 'Friend';
export function openRoom(i) {
  if (!canDesign(i)) return; cur = i; const guest = guestHere(), H = viewH() || mineH(), D = (H.rd || {})[i] || {}, b = head(design(H, i).name), row = (t, k, n, no) => { const r = el('div', '', 'flr'), s = el('div', '', 'flw'); r.append(el('b', t)); const one = (v, l, bg) => { const q = el('button', bg ? '' : l); q.setAttribute('aria-label', `${t}: ${l}`); q.setAttribute('aria-pressed', String((D[k] ?? '') === v)); if (bg) q.style.background = bg; else q.className = 'tx'; q.onclick = () => set(i, k, v); s.append(q); }; one('', no); for (let c = 0; c < n; c++) one(c, `color ${c + 1}`, COL[c]); r.append(s); b.append(r); };
  if (i < 4) { const r = el('div', '', 'flr'), s = el('div', '', 'flw'); r.append(el('b', 'Theme')); THEMES.forEach((t, c) => { const q = el('button', t, 'tx'); q.setAttribute('aria-pressed', String((D.t ?? i) === c)); q.onclick = () => set(i, 't', c); s.append(q); }); r.append(s); b.append(r); }
  row('Walls', 'w', COL.length, 'Same as the house'); row(i < 4 ? 'Bed and rug' : i === 4 ? 'Bed and curtains' : 'Trim', 'c', COL.length, 'Usual'); if (i < 5) row(i < 4 ? 'Pillows and closet' : 'Sofa', 'a', COL.length, 'Usual'); row('Floor', 'f', COL.length, 'White marble');
  if (i < 4 && (D.t ?? i) === 5) b.append(el('p', 'An empty room is all yours. Fill it with your own furniture, and do not forget a bed.')); const r = el('div', '', 'pr'); if (i < 5) r.append(btn('Add furniture', () => { closeSheets(); import('./decor.js').then(m => m.openDecor()); }, 'pri')); if (guest) r.append(btn('Give the room back', () => leaveRoom(i))); else r.append(btn('All rooms', openHouse)); b.append(r); show();
}
async function set(i, k, v) { const H = viewH() || mineH(), D = tidyD({ ...(H.rd || {})[i], [k]: v }); SFX.spray(); if (guestHere()) { (H.rd ||= {})[i] = D; openRoom(i); clearTimeout(wait); wait = setTimeout(() => edit({ o: 'd', d: D }), 500); reFloor(AREA[i].k); return; } (H.rd ||= {})[i] = D; save(); reFloor(AREA[i].k); openRoom(i); }
function leaveRoom(i) { const b = head('Give the room back?'); b.append(el('p', 'You will not live here any more. The furniture you bought comes back to you.')); const r = el('div', '', 'pr'); r.append(btn('No, stay', () => openRoom(i), 'pri'), btn('Yes, move out', async () => { const u = hostU(), p = hostP(u); if (!p) { toast('You can move out when the owner is playing too.', 1); return; } closeSheets(); await askHome(p.id, { o: 'x' }); })); b.append(r); }
