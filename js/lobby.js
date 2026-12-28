// The list of open games in Play together. A leader's game calls out every few seconds, and whoever has the list open hears it. The list never
// holds the crew code: you knock, the leader sees your name and says yes or no, and only then does the code travel, locked so only you can open it.
import { G, $, toast } from './main.js';
import { S as SFX } from './audio.js';
import { HEROES, heroName } from './heroes.js';
import { clean } from './chat.js';
import { inClaude, mqtt, RELAYS } from './net.js';
const T = 'actnat/lobby/1', BEAT = 4000, GONE = 14000, WAIT = 45000, OFF = 'an-unlisted', TE = new TextEncoder(), TD = new TextDecoder(), rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join(''), okId = s => typeof s === 'string' && /^[0-9a-z]{12}$/.test(s);
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), nm = s => clean(String(s ?? '').slice(0, 16)).slice(0, 14).trim() || 'Somebody', now = () => performance.now();
export const listed = () => { try { return !localStorage.getItem(OFF); } catch { return true; } }, setListed = v => { try { v ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, 1); } catch { } };
/* ---------- a fresh pair of keys for each visit ---------- */
const keys = async () => { const k = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); return { k, pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; };
const shared = async (K, pub) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', unb(pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, K.k.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const lock = async (K, pub, t) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await shared(K, pub), TE.encode(t)); return b64(iv) + '.' + b64(c); }, unlock = async (K, pub, t) => { const [i, c] = t.split('.'); return TD.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(i) }, await shared(K, pub), unb(c))); };
/* ---------- two ways to call out: public relays on the website, the page's own room inside Claude ---------- */
// ear: 'open' hears every game, anything else is a private letterbox. up: called when a line opens
function lines(ear, hear, up) {
  let dead = false; if (inClaude()) { let r = null, off = null, mine = {}; const seen = new Set(), had = new Map(); (async () => { try { const R = await window.claude.use('room'); if (!R || dead) return; r = await R.join('lobby'); if (dead) return r.leave(); off = r.onPeers(c => { if (ear === 'open') { const at = new Map(); for (const p of c.peers) { const o = p.presence?.lob?.open; if (!p.sameTab && o?.id && !o.x) at.set(p.peer, o.id); } for (const [p, id] of had) if (at.get(p) !== id) hear({ id, x: 1 }); had.clear(); for (const [p, id] of at) had.set(p, id); } for (const p of c.peers) if (!p.sameTab) for (const [to, o] of Object.entries(p.presence?.lob || {})) { if (to !== ear) continue; const s = p.peer + JSON.stringify(o); if (ear !== 'open' && seen.has(s)) continue; seen.add(s); hear(o); } }); up?.(); } catch { } })(); return { up: () => !!r, say(to, o) { mine = { ...mine, [to]: o }; const k = Object.keys(mine); if (k.length > 6) delete mine[k.find(q => q !== 'open')]; r?.presence({ lob: mine }).catch(() => { }); }, close() { dead = true; off?.(); r?.leave().catch(() => { }); } }; }
  const L = RELAYS().map(q => mqtt(q, T + '/' + ear, b => { if (dead || b.length > 2000) return; let o; try { o = JSON.parse(TD.decode(b)); } catch { return; } if (o && typeof o === 'object') hear(o); }, () => up?.()));
  return { up: () => L.some(l => l.up), say(to, o) { const b = TE.encode(JSON.stringify(o)); for (const l of L) l.send(T + '/' + to, b); }, close() { dead = true; setTimeout(() => L.forEach(l => l.close()), 250); } };
}
/* ================= the leader's side ================= */
let H = null; // info() gives { c: how many are in, m: how many fit, code }
export const open = () => !!H;
export async function host(info) {
  unhost(); if (!listed() || !crypto.subtle) return; const h = H = { info, id: rid(), no: new Set(), done: new Map(), q: [] }; try { h.K = await keys(); } catch { if (H === h) H = null; return; } if (H !== h) return;
  h.beat = () => { const i = info(); if (i) h.L.say('open', { v: 1, id: h.id, n: heroName(), k: G.hero || G.look, c: i.c, m: i.m, p: h.K.pub, t: Date.now() }); };
  h.L = lines(h.id, o => { // somebody knocks
    if (H !== h || !okId(o.id)) return; if (o.x) { h.q = h.q.filter(q => q.id !== o.id); return card(); } if (typeof o.p !== 'string' || o.p.length > 120) return; if (h.done.has(o.id)) return h.L.say(o.id, h.done.get(o.id)); if (h.no.has(o.p) || h.q.some(q => q.id === o.id) || h.q.length > 3) return; const i = info(); if (!i) return; if (i.c >= i.m) return answer(h, { id: o.id, p: o.p }, 0, 'full'); h.q.push({ id: o.id, p: o.p, n: nm(o.n), k: HEROES[o.k] ? o.k : 'gator', at: now() }); if (h.q.length === 1) SFX.ding(); card();
  }, h.beat); h.t = setInterval(() => { h.beat(); const n = h.q.length; h.q = h.q.filter(q => now() - q.at < WAIT); if (h.q.length !== n) card(); }, BEAT);
}
export function unhost() { const h = H; H = null; if (!h) return; clearInterval(h.t); if (h.L) { h.L.say('open', { v: 1, id: h.id, x: 1 }); h.L.close(); } card(); }
async function answer(h, q, yes, why) { h.q = h.q.filter(o => o !== q); card(); let o = { v: 1, no: why || 'no', h: h.id }; const i = h.info(); if (yes && i) try { o = { v: 1, h: h.id, yes: await lock(h.K, q.p, i.code) }; } catch { } else if (!why) h.no.add(q.p); h.done.set(q.id, o); if (h.done.size > 40) h.done.delete(h.done.keys().next().value); if (H === h) h.L.say(q.id, o); }
let box = null; function card() {
  const q = H?.q[0]; if (!q) { box?.remove(); box = null; return; } if (box?.q === q) return; box?.remove(); box = document.createElement('div'); box.q = q; box.t = now(); box.id = 'knock'; box.setAttribute('role', 'alert'); const t = document.createElement('p'), b = document.createElement('b'); b.textContent = q.n; t.append(b, ` the ${HEROES[q.k].n.toLowerCase()} wants to join your game`); const mk = (l, k, y) => { const e = document.createElement('button'); e.textContent = G.touch ? l : `${l} (${k})`; e.onclick = () => say(y); e.className = y ? 'y' : ''; return e; }; box.append(t, mk('Let them in', 'Y', 1), mk('No', 'N', 0)); document.body.append(box);
}
const say = y => { const h = H, q = h?.q[0]; if (!q) return; SFX.ui(); if (y) toast(`${q.n} is on the way.`); answer(h, q, y); };
addEventListener('keydown', e => { if (!box || now() - box.t < 900 || e.repeat || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !['KeyY', 'KeyN'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); say(e.code === 'KeyY'); }, true);
/* ================= the list ================= */
let R = null; const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
export function shutList() { if (!R) return; clearInterval(R.t); R.L.close(); R.box?.L.close(); R = null; }
// go(code): what to do once somebody lets you in. Gives back the element to put on the page
export function gameList(go, busy) {
  if (!crypto.subtle) return null; if (R) { R.go = go; draw(); return R.el; } const r = R = { go, el: el('div', '', 'lob'), M: new Map(), at: now(), ask: null }; r.el.setAttribute('aria-live', 'polite');
  r.L = lines('open', o => { if (R !== r || !okId(o.id)) return; if (o.x) { if (r.M.delete(o.id)) draw(); return; } if (typeof o.p !== 'string' || o.p.length > 120 || r.M.size > 60 && !r.M.has(o.id)) return; const c = Math.max(1, Math.min(8, o.c | 0)), m = Math.max(1, Math.min(8, o.m | 0)); r.M.set(o.id, { id: o.id, n: nm(o.n), k: HEROES[o.k] ? o.k : 'gator', c, m, p: o.p, at: now() }); draw(); });
  r.t = setInterval(() => { if (busy()) return shutList(); let ch = 0; for (const [k, g] of r.M) if (now() - g.at > GONE) { r.M.delete(k); ch = 1; } const a = r.ask; if (a) { if (now() - a.at > WAIT) quit('No answer. They might be busy driving. Try again, or pick another game.'); else if (!r.M.has(a.g.id) && now() - a.at > GONE) quit('That game just closed.'); else if (now() - a.last > 5000) knock(); } if (ch || r.sig !== sig()) draw(); }, 1000); draw(); return r.el;
}
const sig = () => { const r = R, w = now() - r.at > 7000; return [w, r.L.up(), r.ask?.g.id, r.note, ...[...r.M.values()].map(g => [g.id, g.n, g.k, g.c, g.m].join())].join('|'); };
function draw() {
  const r = R; if (!r) return; const s = sig(); if (r.sig === s) return; r.sig = s; const had = r.el.contains(document.activeElement) && document.activeElement.dataset.g; r.el.textContent = ''; r.el.append(el('h3', 'Games you can join')); if (r.note) r.el.append(el('p', r.note, 'cerr'));
  const L = [...r.M.values()].sort((a, b) => (a.c >= a.m) - (b.c >= b.m) || b.c - a.c || (a.id < b.id ? -1 : 1)); if (!L.length) { r.el.append(el('p', now() - r.at < 7000 ? 'Looking for open games...' : r.L.up() ? 'Nobody has a game open right now. Start one, and it shows up here for everybody else.' : 'Could not load the list. You can still use a code.', 'cnote')); return; }
  const u = el('ul', '', 'cls'); for (const g of L) { const l = el('li'), full = g.c >= g.m, me = r.ask?.g.id === g.id, w = el('span', `${HEROES[g.k].n}, ${g.c} of ${g.m} playing`), b = el('button', me ? 'Cancel' : full ? 'Full' : 'Ask to join', me ? '' : 'jn'); l.append(el('b', `${g.n}'s game`), w); if (me) l.append(el('i', `Waiting for ${g.n} to say yes...`)); b.disabled = !me && (full || !!r.ask); b.dataset.g = g.id; b.setAttribute('aria-label', me ? 'Stop asking' : full ? `${g.n}'s game is full` : `Ask to join ${g.n}'s game`); b.onclick = () => me ? quit() : ask(g); l.append(b); u.append(l); } r.el.append(u); if (had) r.el.querySelector(`[data-g="${had}"]`)?.focus();
}
async function ask(g) {
  const r = R; if (!r || r.ask) return; r.note = ''; const a = r.ask = { g, id: rid(), at: now(), last: 0 }; draw(); try { a.K = await keys(); } catch { return quit('That did not work. Use a code instead.'); } if (R !== r || r.ask !== a) return;
  r.box = { L: lines(a.id, async o => { if (r.ask !== a || o.h !== g.id) return; if (o.no) return quit(o.no === 'full' ? `${g.n}'s game just filled up.` : `${g.n} said not right now.`); if (typeof o.yes !== 'string') return; let c = ''; try { c = await unlock(a.K, g.p, o.yes); } catch { return; } if (r.ask !== a || !/^[A-Z]{5}$/.test(c)) return; const go = r.go; r.ask = null; shutList(); go(c); }, () => knock()) };
}
function knock() { const r = R, a = r?.ask; if (!a?.K || !r.box) return; a.last = now(); r.box.L.say(a.g.id, { v: 1, id: a.id, n: heroName(), k: G.hero || G.look, p: a.K.pub }); }
function quit(t) { const r = R; if (!r) return; if (r.box && r.ask && !t) r.box.L.say(r.ask.g.id, { v: 1, id: r.ask.id, x: 1 }); r.box?.L.close(); r.box = null; r.ask = null; r.note = t || ''; draw(); }
