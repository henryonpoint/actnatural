// Two ways for friends to find each other, behind one shape: { id, set(state), leave() } plus onPeers(Map id -> state) and onEnd(why).
// Inside Claude it uses the page's live room. On an ordinary website it goes browser to browser through PeerJS, with the leader relaying.
const PRE = 'act-natural-crew-', MAX = 8, LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
export const inClaude = () => typeof window.claude?.use === 'function';
const late = (p, ms, why) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error(why)), ms))]), plain = v => { try { const s = JSON.stringify(v); return s.length < 4000 ? JSON.parse(s) : null; } catch { return null; } };
async function claudeRoom(code, lead, onPeers, onEnd) {
  const R = await late(window.claude.use('room'), 20000, 'Live play did not answer. Try again in a moment.'); if (!R) throw new Error('Live play is not available here. You need to be signed in, and the game has to be shared with you.');
  const r = await late(R.join('crew-' + code.toLowerCase()), 12000, 'Could not reach the crew. Try again.'); let id = '', dead = false;
  const push = L => { const m = new Map(); for (const p of L) { if (p.sameTab) { id = p.peer; continue; } if (p.kind === 'viewer' && p.presence && p.presence.v) m.set(p.peer, p.presence); } net.id = id; onPeers(m); }, net = { id, max: MAX, set: s => { if (!dead) r.presence(s).catch(() => { }); }, leave() { dead = true; off(); r.leave().catch(() => { }); } };
  const off = r.onPeers(c => push(c.peers), () => { if (!dead) { dead = true; onEnd('The connection closed.'); } });
  if (!lead) { for (let i = 0; i < 12 && !r.peers().some(p => !p.sameTab && p.presence.lead); i++) await new Promise(q => setTimeout(q, 500)); if (!r.peers().some(p => !p.sameTab && p.presence.lead)) { net.leave(); throw new Error('Nobody is running that crew right now. Check the code.'); } if (r.peers().filter(p => p.presence.v).length >= MAX) { net.leave(); throw new Error('That crew is full.'); } } return net;
}
let lib; const loadLib = () => window.Peer ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { lib = null; no(new Error('Could not load multiplayer. Check your internet.')); }; document.head.append(s); });
const open = id => late(new Promise((ok, no) => { const p = id ? new Peer(id, window.PEER_OPTIONS || {}) : new Peer(window.PEER_OPTIONS || {}); p.on('open', () => ok(p)); p.on('error', no); p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch { } }, 1500); }); }), 14000, 'Could not connect. Check your internet.');
async function direct(code, lead, onPeers, onEnd) {
  await loadLib(); const all = new Map(); let mine = null, dead = false;
  if (lead) {
    let p; try { p = await open(PRE + code.toLowerCase()); } catch (e) { throw e.type === 'unavailable-id' ? Object.assign(new Error('That code is already running somewhere else.'), { taken: 1 }) : e; }
    const conns = new Map(); p.on('error', () => { }); p.on('connection', c => { c.on('open', () => { if (conns.size >= MAX - 1) { c.send({ full: 1 }); setTimeout(() => c.close(), 400); return; } conns.set(c.peer, c); }); c.on('data', d => { const s = conns.has(c.peer) && plain(d); if (s && s.v) { s.lead = 0; all.set(c.peer, s); onPeers(new Map(all)); } }); const bye = () => { conns.delete(c.peer); if (all.delete(c.peer)) onPeers(new Map(all)); }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); }); });
    return { id: 'lead', set(s) { mine = s; for (const [k, c] of conns) { if (!c.open || c.dataChannel?.bufferedAmount > 65536) continue; const o = { lead: mine }; for (const [q, v] of all) if (q !== k) o[q] = v; c.send({ you: k, o }); } }, leave() { dead = true; p.destroy(); } };
  }
  const p = await open(), net = { id: '', set(s) { if (c.open) c.send(s); }, leave() { dead = true; p.destroy(); } }; let c, first; const got = new Promise((ok, no) => { first = ok; p.on('error', e => no(e.type === 'peer-unavailable' ? new Error('Nobody is running that crew right now. Check the code.') : e)); c = p.connect(PRE + code.toLowerCase(), { reliable: true, serialization: 'json' }); c.on('data', d => { if (d?.full) return no(new Error('That crew is full.')); if (!d?.o) return; net.id = d.you; first(); const m = new Map(); for (const k in d.o) { const s = d.o[k]; if (s && s.v) m.set(k, s); } onPeers(m); }); const end = () => { if (!dead) { dead = true; p.destroy(); onEnd('The leader closed the crew.'); } }; c.on('close', end); c.on('iceStateChanged', s => { if (s === 'failed') end(); }); });
  try { await late(got, 15000, 'Could not reach the crew. Check the code, or try another network.'); } catch (e) { dead = true; p.destroy(); throw e; } return net;
}
export const connect = (...a) => (inClaude() ? claudeRoom : direct)(...a);
