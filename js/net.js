// Two ways for friends to find each other, behind one shape: { id, set(state), leave() } plus onPeers(Map id -> state) and onEnd(why).
// Inside Claude it uses the page's live room. On an ordinary website it goes browser to browser through PeerJS, or through an encrypted
// web relay where a network blocks that. The leader passes everyone's news along.
const PRE = 'act-natural-crew-', MAX = 8, LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
export const inClaude = () => typeof window.claude?.use === 'function';
const late = (p, ms, why) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error(why)), ms))]), plain = v => { try { const s = JSON.stringify(v); return s.length < 4000 ? JSON.parse(s) : null; } catch { return null; } };
async function claudeRoom(code, lead, onPeers, onEnd) {
  const R = await late(window.claude.use('room'), 20000, 'Live play did not answer. Try again in a moment.'); if (!R) throw new Error('Live play is not available here. You need to be signed in, and the game has to be shared with you.');
  const r = await late(R.join('crew-' + code.toLowerCase()), 12000, 'Could not reach the crew. Try again.'); let id = '', dead = false;
  const push = L => { const m = new Map(); for (const p of L) { if (p.sameTab) { id = p.peer; continue; } if (p.kind === 'viewer' && p.presence && p.presence.v) m.set(p.peer, p.presence); } net.id = id; onPeers(m); }, net = { id, max: MAX, set: s => { if (!dead) r.presence(s).catch(() => { }); }, leave() { dead = true; off(); r.leave().catch(() => { }); } };
  const off = r.onPeers(c => push(c.peers), () => { if (!dead) { dead = true; onEnd('The connection closed.'); } });
  if (!lead) { for (let i = 0; i < 12 && !r.peers().some(p => !p.sameTab && p.presence.lead); i++) await new Promise(q => setTimeout(q, 500)); if (!r.peers().some(p => !p.sameTab && p.presence.lead)) { net.leave(); throw new Error('No crew with that code inside Claude. If your friend is on the web version, open the web version too.'); } if (r.peers().filter(p => p.presence.v).length >= MAX) { net.leave(); throw new Error('That crew is full.'); } } return net;
}
/* ---------- browser to browser: fastest, but some networks block it ---------- */
let lib; const loadLib = () => window.Peer ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { lib = null; no(new Error('Could not load multiplayer. Check your internet.')); }; document.head.append(s); });
const open = id => late(new Promise((ok, no) => { const p = id ? new Peer(id, window.PEER_OPTIONS || {}) : new Peer(window.PEER_OPTIONS || {}); p.on('open', () => ok(p)); p.on('error', no); p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch { } }, 1500); }); }), 14000, 'Could not connect. Check your internet.');
const others = (o, me) => { const m = new Map(); for (const k in o) if (k !== me && o[k] && o[k].v) m.set(k, o[k]); return m; };
async function joinDirect(code, hear, end) {
  await loadLib(); const p = await open(); let c; const net = { id: '', set(s) { if (c.open) c.send(s); }, leave() { p.destroy(); } };
  try {
    await late(new Promise((ok, no) => { p.on('error', e => no(e)); c = p.connect(PRE + code.toLowerCase(), { reliable: true, serialization: 'json' }); c.on('data', d => { if (d?.full) return no(new Error(FULL)); if (!d?.o) return; net.id = d.you; hear(others(d.o, d.you)); ok(); }); c.on('close', end); c.on('iceStateChanged', s => { if (s === 'failed') { no(new Error('blocked')); end(); } }); }), 15000, 'blocked');
  } catch (e) { p.destroy(); throw e; } return net;
}
/* ---------- the backup: encrypted messages through a public relay, over ordinary web traffic ---------- */
const FULL = 'That crew is full.', NOBODY = 'Nobody is running that crew right now. Check the code, and that you both opened the game at the same web address.';
export const RELAYS = () => window.RELAYS || [['wss://public.cloud.shiftr.io:443/mqtt', 'public', 'public'], ['wss://broker.emqx.io:8084/mqtt'], ['wss://broker.hivemq.com:8884/mqtt']];
const T8 = new TextEncoder(), D8 = new TextDecoder(), rid = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => (b % 36).toString(36)).join(''), str = t => { const b = typeof t === 'string' ? T8.encode(t) : t; return [b.length >> 8, b.length & 255, ...b]; };
const pack = (type, ...parts) => { const n = parts.reduce((a, p) => a + p.length, 0), h = [type]; let l = n; do { let b = l & 127; l >>= 7; if (l) b |= 128; h.push(b); } while (l); const o = new Uint8Array(h.length + n); o.set(h); let i = h.length; for (const p of parts) { o.set(p, i); i += p.length; } return o; };
// the smallest MQTT client that does the job: connect, listen to one topic, send to another
export function mqtt([url, user, pass], topic, onMsg, onUp) {
  let w, up = false, dead = false, buf = new Uint8Array(0), ping, tries = 0; const start = () => {
    if (dead) return; try { w = new WebSocket(url, 'mqtt'); } catch { return; } w.binaryType = 'arraybuffer'; buf = new Uint8Array(0);
    w.onopen = () => w.send(pack(16, str('MQTT'), [4, 2 | (user ? 192 : 0), 0, 40], str('an' + rid()), user ? str(user) : [], user ? str(pass) : []));
    w.onmessage = e => {
      const d = new Uint8Array(e.data), b = new Uint8Array(buf.length + d.length); b.set(buf); b.set(d, buf.length); buf = b;
      for (;;) { let l = 0, i = 1, k = 0, more = 1; while (more && i < buf.length && i < 5) { l |= (buf[i] & 127) << k; k += 7; more = buf[i++] & 128; } if (more || buf.length < i + l) return; const t = buf[0] >> 4, m = buf.slice(i, i + l); buf = buf.slice(i + l); if (t === 2) { if (m[1]) { dead = true; w.close(); return; } w.send(pack(130, [0, 1], str(topic), [0])); } else if (t === 9) { up = true; tries = 0; clearInterval(ping); ping = setInterval(() => w.readyState === 1 && w.send(new Uint8Array([192, 0])), 20000); onUp?.(); } else if (t === 3) onMsg(m.slice(2 + (m[0] << 8 | m[1]))); }
    };
    w.onclose = () => { up = false; clearInterval(ping); if (!dead && tries++ < 6) setTimeout(start, 1000 * tries); };
  }; start();
  return { get up() { return up; }, send(to, b) { if (up && w.bufferedAmount < 65536) w.send(pack(48, str(to), b)); }, close() { dead = true; clearInterval(ping); try { w.close(); } catch { } } };
}
// the code never leaves the page: it is stretched into a topic name and a key
async function secret(code) {
  const k = await crypto.subtle.importKey('raw', T8.encode('act-natural/' + code.toUpperCase()), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: T8.encode(PRE), iterations: 250000 }, k, 384)), key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { t: 'actnat/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''), async lock(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, T8.encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; }, async unlock(b) { try { return b.length > 65536 ? null : JSON.parse(D8.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); } catch { return null; } } };
}
const GAP = 120;
async function joinRelay(code, hear, end) {
  const S = await secret(code), me = rid(); let L = null, mine = null, last = 0, heard = 0, dead = false, watch, got, no, sq = 0;
  const push = async () => { if (dead || performance.now() - last < GAP) return; last = performance.now(); const b = await S.lock({ id: me, s: mine }); if (!dead) (L ? [L] : links).forEach(l => l.send(S.t + '/up', b)); };
  const links = RELAYS().map(r => { const l = mqtt(r, S.t + '/down', async b => { const d = await S.unlock(b); if (dead || !d || L && L !== l) return; if (d.full === me) return no(new Error(FULL)); if (d.bye) { if (L) end(); return; } if (!d.o || !d.o[me] && !d.o.lead || d.q <= sq) return; sq = d.q; heard = performance.now(); if (!L) { L = l; links.forEach(q => q !== l && q.close()); } hear(others(d.o, me)); got(); push(); }, () => push()); return l; });
  const net = { id: me, relay: 1, set(s) { mine = s; push(); }, leave() { if (L) S.lock({ id: me, bye: 1 }).then(b => { L.send(S.t + '/up', b); setTimeout(() => links.forEach(l => l.close()), 200); }); else links.forEach(l => l.close()); dead = true; clearInterval(watch); } };
  watch = setInterval(() => { if (!L) { last = 0; push(); } else if (performance.now() - heard > 20000) { net.leave(); end(); } }, 1000);
  try { await late(new Promise((a, b) => { got = a; no = b; }), 10000, NOBODY); } catch (e) { net.leave(); throw e; } return net;
}
// the leader answers on every route at once and passes everyone's news along
async function lead(code, onPeers) {
  const all = new Map(), conns = new Map(), far = new Map(); let mine = null, dead = false, last = 0, q = Date.now(), p = null; const tell = () => onPeers(new Map(all)), bye = k => { conns.delete(k); far.delete(k); if (all.delete(k)) tell(); }, room = () => conns.size + far.size < MAX - 1;
  const S = crypto.subtle ? await secret(code) : null, news = () => { const o = { lead: mine }; for (const [k, v] of all) o[k] = v; return o; };
  const cast = async () => { if (dead || !far.size || !mine || performance.now() - last < GAP) return; last = performance.now(); const b = await S.lock({ q: ++q, o: news() }); new Set([...far.values()].map(f => f.l)).forEach(l => l.send(S.t + '/down', b)); };
  const links = S ? RELAYS().map(r => { const l = mqtt(r, S.t + '/up', async b => { const d = await S.unlock(b); if (dead || !d || typeof d.id !== 'string' || !/^[0-9a-z]{9}$/.test(d.id)) return; if (d.bye) return bye(d.id); const f = far.get(d.id); if (!f && !room()) return l.send(S.t + '/down', await S.lock({ full: d.id })); far.set(d.id, { l: f && f.l.up ? f.l : l, at: performance.now() }); const s = d.s && plain(d.s); if (s && s.v) { s.lead = 0; all.set(d.id, s); tell(); } cast(); }); return l; }) : [];
  const sweep = setInterval(() => { for (const [k, f] of far) if (performance.now() - f.at > 20000) bye(k); }, 2000), quit = () => { dead = true; clearInterval(sweep); p?.destroy(); const l = [...links]; if (far.size) S.lock({ bye: 1 }).then(b => { l.forEach(x => x.send(S.t + '/down', b)); setTimeout(() => l.forEach(x => x.close()), 200); }); else l.forEach(x => x.close()); };
  const direct = (async () => { await loadLib(); p = await open(PRE + code.toLowerCase()); if (dead) return p.destroy(); p.on('error', () => { }); p.on('connection', c => { c.on('open', () => { if (!room()) { c.send({ full: 1 }); setTimeout(() => c.close(), 400); return; } conns.set(c.peer, c); }); c.on('data', d => { const s = conns.has(c.peer) && plain(d); if (s && s.v) { s.lead = 0; all.set(c.peer, s); tell(); } }); c.on('close', () => bye(c.peer)); c.on('error', () => bye(c.peer)); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(c.peer); }); }); })();
  try { await direct; } catch (e) { if (e.type === 'unavailable-id') { quit(); throw Object.assign(new Error('That code is already running somewhere else.'), { taken: 1 }); } for (let i = 0; i < 16 && !links.some(l => l.up); i++) await new Promise(r => setTimeout(r, 500)); if (!links.some(l => l.up)) { quit(); throw e; } }
  return { id: 'lead', set(s) { mine = s; if (conns.size) { const o = news(); for (const [k, c] of conns) { if (!c.open || c.dataChannel?.bufferedAmount > 65536) continue; const { [k]: _, ...r } = o; c.send({ you: k, o: r }); } } cast(); }, leave: quit };
}
// joining tries the direct route and, if that is slow or blocked, the relay. Whichever answers first wins.
async function direct(code, isLead, onPeers, onEnd) {
  if (isLead) return lead(code, onPeers); let won = null, over = false;
  const run = (f, name) => f(code, m => { if (!won) won = name; if (won === name) onPeers(m); }, () => { if (won === name && !over) { over = true; onEnd('The leader closed the crew.'); } }).then(n => { if (won !== name) { n.leave(); throw new Error('second'); } const q = n.leave; n.leave = () => { over = true; q(); }; return n; });
  let go; const slow = new Promise(r => { go = r; setTimeout(r, 3500); }), a = run(joinDirect, 'direct').catch(e => { go(); throw e; }), b = slow.then(() => { if (won) throw new Error('second'); if (!crypto.subtle) throw new Error(NOBODY); return run(joinRelay, 'relay'); });
  try { return await Promise.any([a, b]); } catch (e) { const L = e.errors || [e]; throw L.find(x => x.message === FULL) || new Error(L.some(x => x.type === 'peer-unavailable') || L[1]?.message === NOBODY ? NOBODY : 'Could not connect. Check your internet and try again.'); }
}
export const connect = (...a) => (inClaude() ? claudeRoom : direct)(...a);
