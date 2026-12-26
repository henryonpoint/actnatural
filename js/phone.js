// Your phone. Calls 911, and keeps everything else one tap away. The screen has been cracked since the day you got it.
import { G, P, $, toast, openSheet, closeSheets, save, PK, openMap } from './main.js';
import { S as SFX } from './audio.js';
import { snap } from './photo.js';
import { openGps, setWay } from './gps.js';
import { openChat } from './chat.js';
import { openPets } from './pets.js';
import { openCrew } from './crew.js';
import { choices, treat, stash } from './items.js';
import { give } from './hand.js';
import { trouble, dispatch, callHome, homeWay } from './rob.js';
import { metroSpots } from './metro.js';
import { setLife } from './life.js';
import { farName } from './lands.js';
const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }, msgs = []; let ringing = 0, view = '', tm = 0;
const I = { pals: '<circle cx="11" cy="11" r="5" fill="#fff"/><circle cx="22" cy="12" r="4" fill="#fff"/><path d="M2 26c0-6 4-9 9-9s9 3 9 9zM21 26h9c0-5-3-8-8-8-1 0-2 0-3 .600 1.500 2 2 4.500 2 7.400z" fill="#fff"/>', map: '<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" fill="#fff"/><path d="M12 5v19M20 8v19" stroke="#2f9b6a" stroke-width="2"/>', gps: '<path d="M16 3a9 9 0 0 1 9 9c0 7-9 17-9 17S7 19 7 12a9 9 0 0 1 9-9z" fill="#fff"/><circle cx="16" cy="12" r="3.6" fill="#e8384f"/>', cam: '<rect x="4" y="9" width="24" height="17" rx="4" fill="#fff"/><rect x="11" y="5.500" width="10" height="6" rx="2" fill="#fff"/><circle cx="16" cy="17.500" r="5" fill="#7a5bd0"/>', chat: '<path d="M5 6h22a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H15l-7 6v-6H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#fff"/>', pet: '<ellipse cx="16" cy="21" rx="6.500" ry="5.500" fill="#fff"/><circle cx="7.500" cy="14" r="3" fill="#fff"/><circle cx="12.500" cy="8.500" r="3" fill="#fff"/><circle cx="19.500" cy="8.500" r="3" fill="#fff"/><circle cx="24.500" cy="14" r="3" fill="#fff"/>', pizza: '<path d="M4 9c8-5 16-5 24 0L16 29z" fill="#ffd98a"/><path d="M4 9c8-5 16-5 24 0l-1.500 3C19 8 13 8 5.500 12z" fill="#fff"/><circle cx="14" cy="15" r="2.200" fill="#d5452f"/><circle cx="19" cy="17" r="2.200" fill="#d5452f"/><circle cx="16" cy="22" r="2" fill="#d5452f"/>', metro: '<circle cx="16" cy="16" r="12" fill="#ffd23f"/><path d="M9 22V10l7 7 7-7v12" fill="none" stroke="#2a2438" stroke-width="3.600"/>', book: '<path d="M4 6h11v20H4zM17 6h11v20H17z" fill="#fff"/><path d="M7 11h5M7 15h5M20 11h5M20 15h5" stroke="#d5487f" stroke-width="2"/>' };
export function buzz(t, urgent) { msgs.unshift({ t, day: G.day }); if (msgs.length > 6) msgs.pop(); if (urgent) ringing = 1; $('#phb')?.classList.toggle('buzz', !!ringing); SFX.beep?.(0); setTimeout(() => SFX.beep?.(0), 180); }
const clock = () => { const h = Math.floor(G.day * 24) % 24, m = Math.floor(G.day * 1440) % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export function openPhone() {
  if (G.state !== 'play') return; if (P.swim) { toast('It is not a waterproof phone. You learned that twice.', 1); return; } ringing = 0; $('#phb')?.classList.remove('buzz'); home(); openSheet('phone');
}
const go = f => () => { closeSheets(); f(); };
function home() {
  view = 'home'; const u = $('#phs'); u.textContent = ''; const { street: S, home: H } = trouble(), bar = el('div', '', 'phb0'); bar.append(el('span', clock()), el('span', '3% battery')); u.append(bar);
  if (H && !H.called) { const c = el('div', '', 'phm hot'); c.append(el('b', `Robbers at ${homeWay()?.n || 'your house'}!`)); const r = el('div', '', 'phr'), a = el('button', 'Call 911'), b = el('button', 'Take me there'); a.onclick = () => call('home'); b.onclick = go(() => { const w = homeWay(); if (w) { G.guide = 0; setWay(w); } }); r.append(a, b); c.append(r); u.append(c); }
  const big = el('button', '', 'ph911'); big.append(el('b', '911'), el('span', S || H ? 'Emergency' : 'Only for emergencies')); big.onclick = () => call(); u.append(big);
  const g = el('div', '', 'phg'), app = (n, k, c, f) => { const b = el('button'), i = el('i'); i.style.background = c; i.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${I[k]}</svg>`; b.append(i, el('span', n)); b.onclick = f; g.append(b); };
  app('Map', 'map', '#4cc98a', go(() => openMap())); app('GPS', 'gps', '#2f9bff', go(openGps)); app('Camera', 'cam', '#8a6be8', go(snap)); app('Chat', 'chat', '#4fc3e0', go(openChat)); app('Friends', 'pals', '#5fae3f', go(() => openCrew())); app('Pets', 'pet', '#f0933a', go(() => openPets())); app('Subway', 'metro', '#1287a8', subway); app('Pizza', 'pizza', '#e8593f', pizza); app(G.life ? 'Story' : 'Take a break', 'book', '#e8628a', go(() => setLife(!G.life))); u.append(g);
  if (msgs.length) { const m = el('div', '', 'phl'); m.append(el('h3', 'Messages')); for (const q of msgs.slice(0, 3)) m.append(el('p', q.t)); u.append(m); }
}
const back = (t, s) => { const u = $('#phs'); u.textContent = ''; const b = el('button', 'Back', 'phx'); b.onclick = () => { clearTimeout(tm); home(); }; const h = el('div', '', 'phh'); h.append(b, el('b', t)); u.append(h); if (s) u.append(el('p', s)); return u; };
function subway() { const u = back('The Wiggle Line', 'Pick a station and the GPS will take you to the stairs.'), g = el('div', '', 'phst'); for (const m of metroSpots().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))) { const b = el('button', m.n), s = el('small', P.in ? '' : `${Math.round(Math.hypot(m.x - P.x, m.z - P.z) / 10) * 10} m`); b.style.borderLeft = `10px solid ${m.c}`; b.append(s); b.onclick = go(() => { G.guide = 0; setWay(m); toast(`Going to ${m.n}. Follow the blue arrows.`); }); g.append(b); } u.append(g); }
let pz = 0; function pizza() { const u = back('Pizza Pie Guy', G.pzT > G.t ? '"It is ON THE WAY. We told you. Four times."' : '"Pizza Pie Guy. One pizza is $15, and we find you anywhere. ANYWHERE."'); if (G.pzT > G.t) return; const b = el('button', 'One pizza, please ($15)', 'phgo'); b.disabled = G.coins < 15; b.onclick = go(() => { G.coins -= 15; SFX.coin(); G.pzT = G.t + 20; pz = 1; save(); toast('"Twenty seconds or it is... still $15."'); }); u.append(b); }
/* ---------- 911 ---------- */
function call(w) {
  const u = back('911', 'Calling...'); view = '911'; SFX.beep?.(1); clearTimeout(tm); tm = setTimeout(() => { if (view !== '911' || $('#phone').classList.contains('hide')) return; const { street: S, home: H } = trouble(), q = back('911'), line = t => q.append(el('p', t, 'phq')), opt = (t, f) => { const b = el('button', t, 'phgo'); b.onclick = f; q.append(b); }, say = t => { const z = back('911'); z.append(el('p', t, 'phq')); const b = el('button', 'Hang up', 'phgo'); b.onclick = () => closeSheets(); z.append(b); };
    if (G.heat) { line('"911, what is your... wait. Is this the guy with the TAIL? Sir, we are ALREADY coming to you."'); opt('Hang up very fast', () => { closeSheets(); toast('You hang up. You hide the phone. You hide.'); }); return; }
    line(PK(['"911. What is your emergency?"', '"911. Please hold. Okay, I am back. What is it?"', '"911, this is Brenda."'])); if (H && !H.called) opt('Somebody is robbing my house!', go(() => callHome())); if (S && !S.cop && S.k === 'mug') opt('I am being robbed!', go(() => send())); const near = S && S.k === 'gang' && !S.cop && Math.hypot(S.x - P.x, S.z - P.z) < 60; if (near) opt('There is a gang in the alley!', go(() => send()));
    if (S?.cop || H?.called) line('"A car is already on the way, sir."'); if (!near && !(S && S.k === 'mug')) opt('I see something suspicious', () => say(PK(['"Is it a very tall man with a tail? We get that call a lot. Go look in the alleys and call us when you SEE somebody."', '"Where? Get a little closer so you can tell us where they are. Not TOO close."'])));
    opt('My sandwich is gone', () => { G.prank = (G.prank || 0) + 1; if (G.prank % 4 === 0) { const f = Math.min(10, G.coins); G.coins -= f; say(`"Sir. That is a $10 fine for silly calls." ${f ? `-$${f}` : 'You have no money. She sighs.'}`); save(); } else say(PK(['"Did you eat it?" ... "Sir. Did you eat it?"', '"This line is for emergencies, sir. ...What kind of sandwich?"', '"I am so sorry for your loss. Goodbye."'])); }); opt('Wrong number', () => closeSheets());
  }, w ? 500 : 900);
}
function send() { if (farName(P.x, P.z, P.y) || !dispatch()) toast('"We do not have a car out there, sir. Run. You have good legs."', 1); }
export function phoneTick() { if (pz && G.t > G.pzT) { if (P.in === 'sewer' || P.car || P.swim || G.slide || G.state !== 'play') return; pz = 0; give('pizza', 'Hot. Cheesy. Nobody asks how he found you.'); SFX.ding(); toast(P.in ? 'Ding dong! A pizza slides in under the door.' : 'A guy on a scooter throws you a pizza without stopping.'); } }
