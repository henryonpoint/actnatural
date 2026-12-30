// Visiting friends' homes. Everybody says which homes they own; the walls, extras and furniture travel in small slices to whoever has not seen them yet.
import { G, P, toast } from './main.js';
import { spots } from './city.js';
import { crew } from './crew.js';
import { hereR, reSky, syncSky } from './ratz.js';
import { baysNow } from './skygar.js';
import { CARS } from './models.js';
import { PROPS, saleSigns, inOwn } from './homes.js';
import { pieces, HUES } from './decor.js';
import { redo } from './rooms.js';
import { flatSeen, flatTick, flatOut, snap, anyFlat, name } from './flat.js';
const { floor, min, max, round, hypot, PI } = Math, CUT = 1100, MAXP = 300, idOf = d => d ? d.prop || (d.kind === 'mine' ? 'mine' : '') : '', word = s => String(s || '').replace(/[^\w]/g, '').slice(0, 16), bare = n => n; // friends' names carry an invisible mark so the game never swaps them for your own name
export const myHome = id => id === 'mine' ? G.home?.own ? G.home : null : (G.homes ||= {})[id] || null;
const known = id => id === 'mine' || Object.hasOwn(PROPS, id), hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
/* ---------- a home as one short line of text ---------- */
export const wins = () => [G.kartWins, G.slalom && G.slalom < 28, G.fair, G.yeti, (G.dug || 0) > 0, G.escaped].map(v => v ? 1 : 0);
const pack = (H, id) => [H.p || 0, H.f.join('.'), Object.keys(G.fish || {}).slice(0, 8).join('.'), wins().join(''), (H.put || []).slice(0, MAXP).map(q => [q.k, q.c ?? '', ((round(q.r / (PI / 4)) % 8) + 8) % 8, round(q.x * 100), round(q.z * 100), q.v || 0, ...(q.u ? [q.u] : [])].join(',')).join(';'), ...(id === 'super' ? [baysNow(), [0, 1, 2, 3].filter(i => H.rm?.[i]).map(i => [i, H.rm[i].u, H.rm[i].n].join(',')).join(';'), Object.entries(H.rd || {}).map(([i, d]) => [i, d.t ?? '', d.w ?? '', d.c ?? '', d.a ?? '', d.f ?? ''].join(',')).join(';')] : [])].join('|');
const int = (v, a, b) => { const n = parseInt(v, 10); return Number.isFinite(n) ? min(b, max(a, n)) : 0; };
function unpack(s) { const [p, f, fi, w, put, cr, rm, rd] = s.split('|'), A = pieces(), O = v => v === '' || v === undefined ? undefined : int(v, 0, HUES.length + 5); return { rm: Object.fromEntries((rm || '').split(';').slice(0, 4).map(t => t.split(',')).filter(q => q.length === 3 && q[1]).map(q => [int(q[0], 0, 3), { u: word(q[1]), n: name(q[2]) }])), rd: Object.fromEntries((rd || '').split(';').slice(0, 8).map(t => t.split(',')).filter(q => q.length === 6).map(q => [int(q[0], 0, 7), { t: q[1] === '' ? undefined : int(q[1], 0, 5), w: O(q[2]), c: O(q[3]), a: O(q[4]), f: O(q[5]) }])), cars: (cr || '').split(';').slice(0, 12).map(t => t.split(',')).filter(q => Object.hasOwn(CARS, q[1]) && !CARS[q[1]].boat && !CARS[q[1]].fly && /^[0-9a-f]{6}$/i.test(q[2])).map(q => [int(q[0], 0, 11), q[1], q[2]]), p: int(p, 0, 7), f: (f || '').split('.').slice(0, 30).map(word).filter(Boolean), fi: (fi || '').split('.').slice(0, 8).map(word), w: [...(w || '')].slice(0, 6).map(c => c === '1' ? 1 : 0), put: (put || '').split(';').slice(0, MAXP).map(t => t.split(',')).filter(q => Object.hasOwn(A, q[0])).map(q => ({ k: q[0], c: q[1] === '' ? undefined : int(q[1], 0, HUES.length - 1), r: int(q[2], 0, 7) * PI / 4, x: int(q[3], -2400, 2400) / 100, z: int(q[4], -1700, 1700) / 100, v: int(q[5], 0, 2), ...(q[6] ? { u: word(q[6]) } : {}) })) }; }
// every home worth driving to: mine first, then each friend's. For the GPS and for searching
export function homesToGo() {
  const at = id => { const d = id === 'mine' ? spots.doors.find(d => d.kind === 'mine') : PROPS[id].door; return d && { x: d.x + d.nx * 1.6, z: d.z + d.nz * 1.6, name: d.name }; }, L = [], put = (id, who) => { const q = at(id); if (q) L.push({ who, name: q.name, id, at: { x: q.x, z: q.z, n: who ? `${who}'s home` : q.name } }); }, ids = [...Object.keys(PROPS), 'mine'];
  for (const id of ids) if (myHome(id)) put(id, ''); for (const p of crew.peers.values()) for (const id of ids) if (Object.hasOwn(p.s.hs, id)) put(id, bare(p.s.n)); return L;
}
/* ---------- telling and asking ---------- */
let mineT = 0, list = {}, text = {}, want = null, turn = 0; const got = new Map(), later = new Map();
function fresh() { const n = performance.now(); if (n < mineT) return; mineT = n + 700; list = {}; text = {}; for (const id of [...Object.keys(PROPS), 'mine']) { const H = myHome(id); if (H) list[id] = hash(text[id] = pack(H, id)); } }
export function visitOut() {
  fresh(); const o = flatOut(); o.hs = list; /* even when it is empty: friends have to hear that you have no home any more */ if (want) o.hw = [want.o, want.id, want.v, want.L.findIndex(t => t === undefined)];
  const A = [...crew.peers.values()].map(p => p.s.hw).filter(w => w && w[0] === crew.net?.id && list[w[1]] === w[2]); if (A.length) { const [, id, v, i] = A[floor(performance.now() / 900) % A.length], s = text[id], n = max(1, Math.ceil(s.length / CUT)); if (i < n) o.hd = [id, v, i, n, s.slice(i * CUT, i * CUT + CUT)]; } return o;
}
export function visitClean(q) {
  const hs = {}; if (q.hs && typeof q.hs === 'object') for (const k in q.hs) if (known(k)) hs[k] = word(q.hs[k]); const w = Array.isArray(q.hw) ? q.hw : null, d = Array.isArray(q.hd) ? q.hd : null;
  return { hs, hw: w && known(w[1]) ? [String(w[0]).slice(0, 60), w[1], word(w[2]), int(w[3], 0, 20)] : null, hd: d && known(d[0]) && typeof d[4] === 'string' ? [d[0], word(d[1]), int(d[2], 0, 20), int(d[3], 1, 20), d[4].slice(0, CUT)] : null };
}
const has = (p, id) => p.s.hs && Object.hasOwn(p.s.hs, id), key = (o, id) => o + '/' + id, homeOf = (o, id) => o?.[0] === '~' ? snap(o.slice(1)) : got.get(key(o, id));
function fetch() {
  const t = performance.now(); for (const p of crew.peers.values()) if (got.size && p.s.hs) for (const k of got.keys()) if (k.startsWith(p.id + '/') && !Object.hasOwn(p.s.hs, k.slice(p.id.length + 1))) got.delete(k); /* gone. If it comes back it is news again */
  if (want) { const p = crew.peers.get(want.o); if (!p || p.s.hs[want.id] !== want.v) want = null; else { const d = p.s.hd; if (d && d[0] === want.id && d[1] === want.v) { if (want.L.length !== d[3]) want.L = Array(d[3]).fill(undefined); if (d[2] < d[3] && want.L[d[2]] === undefined) { want.L[d[2]] = d[4]; want.t = t; } if (!want.L.includes(undefined)) { const H = unpack(want.L.join('')); if (want.id === 'super') flatSeen(p, H); got.set(key(want.o, want.id), { v: want.v, H }); want = null; } } if (want && t - want.t > 9000) { later.set(key(want.o, want.id), t + 6000); want = null; } } }
  if (want && !(V && V.o && !ready() && want.id !== V.id)) return; const L = []; for (const p of crew.peers.values()) for (const id in p.s.hs) if (homeOf(p.id, id)?.v !== p.s.hs[id] && !(later.get(key(p.id, id)) > t)) L.push([p.id, id, p.s.hs[id]]); if (!L.length) return; const q = V && L.find(q => q[0] === V.o && q[1] === V.id) || L[turn++ % L.length]; if (want && want.o === q[0] && want.id === q[1]) return; want = { o: q[0], id: q[1], v: q[2], L: [undefined], t };
}
/* ---------- whose version of a home am I looking at? V.o: 'me', a friend, or '' for the empty one that is for sale ---------- */
let V = null, sk = ''; const ready = () => V.o === 'me' || !V.o || !!homeOf(V.o, V.id), friends = id => [...crew.peers.values()].filter(p => has(p, id));
const first = d => { const id = idOf(d); if (!id) return null; const p = myHome(id) ? null : friends(id).find(p => G.flats?.[p.s.u]) || friends(id)[0], f = !p && !myHome(id) && id === 'super' ? anyFlat() : null; if (f) return { d, id, o: '~' + f.u, n: f.n, v: '~' }; return { d, id, o: myHome(id) ? 'me' : p ? p.id : '', n: p ? p.s.n : '', v: p ? homeOf(p.id, id)?.v : undefined }; };
export const arrive = d => { V = first(d); };
const look = d => V && V.d === d ? V : first(d);
const EMPTY = { p: 0, f: [], put: [], fi: [], w: [] };
export function homeAt(d) { const v = look(d); if (!v || !v.o) return { H: null, guest: false, n: '' }; if (v.o === 'me') return { H: myHome(v.id), guest: false, n: '' }; return { H: homeOf(v.o, v.id)?.H || EMPTY, guest: true, n: bare(v.n) }; }
const inHome = R => !!R && !!idOf(R.door) && inOwn(R);
export const guestHere = () => inHome(hereR()) && homeAt(hereR().door).guest, safeHome = R => inHome(R) && !!homeAt(R.door).H;
// two people in two versions of one home are not in the same room
export const homeTag = () => { if (!crew.net || !inHome(G.room)) return ''; const v = look(G.room.door); return v && v.o ? '~' + hash(v.o === 'me' ? crew.net.id : v.o).slice(-4) : ''; };
export const ownerOf = id => { const p = friends(id)[0]; return p ? bare(p.s.n) : id === 'super' ? anyFlat()?.n || '' : ''; };
function show(o, n) { V.o = o; V.n = n; V.v = homeOf(o, V.id)?.v; const D = P.doing; hereR()?.sky ? reSky() : redo(); if (D) P.doing = D; }
// a little doorbell by the door when more than one of you owns the same place
export function doorbell(S, x, z) {
  const d = S.R.door, v = look(d); if (!v) return; const L = [...(myHome(v.id) ? [['me', 'your own place']] : v.o ? [['', 'the empty one for sale']] : []), ...friends(v.id).map(p => [p.id, `${bare(p.s.n)}'s place`])]; if (!L.some(q => q[0] !== v.o)) return; const i = L.findIndex(q => q[0] === v.o), q = L[(i + 1) % L.length]; S.b(x, 1.3, S.R.D / 2 - .2, .3, .42, .1, '#ffd23f', .03); S.o(x, 1.55, S.R.D / 2 - .27, .06, '#e8384f'); S.act(x, z, .8, `Switch to ${q[1]}`, () => { V = v; V.had = 1; show(q[0], q[0] && q[0] !== 'me' ? crew.peers.get(q[0])?.s.n || '' : ''); toast(`This is ${q[1]}.`); });
}
export function visitTick() {
  const k = crew.net ? [...crew.peers.values()].map(p => p.id + p.s.n + Object.keys(p.s.hs).join()).join() : ''; if (k !== sk) { sk = k; saleSigns(); } if (!crew.net) { want = null; return; } fetch(); flatTick();
  const HR = hereR(); if (!inHome(HR)) return; if (!V || V.d !== HR.door) arrive(HR.door); if (!V || V.o === 'me' || G.state !== 'play') return;
  if (!V.o) { if (V.had) return; const p = friends(V.id)[0]; if (!p) return; V.had = 1; toast(`${p.s.n} bought this place!`); show(p.id, p.s.n); return; }
  if (!crew.peers.has(V.o)) { const p = friends(V.id).find(p => V.o[0] === '~' ? p.s.u === V.o.slice(1) : p.s.n === V.n); if (!p || !homeOf(p.id, V.id)) return; V.o = p.id; } const q = homeOf(V.o, V.id); if (q && q.v !== V.v) { const n = crew.peers.get(V.o).s.n; if (hereR().sky && n === V.n && V.v) { V.v = q.v; syncSky(); } else show(V.o, n); }
}
