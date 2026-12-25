// Every now and then somebody works out what you are, points, and yells it at the whole street. Nobody ever believes them.
import { S as SFX } from './audio.js';
import { G, P, gator, crowd, toast, banner, wrap, PK, rr, save } from './main.js';
import { emote, burst } from './play.js';
import { npcSay } from './chat.js';
const { hypot, atan2, min, random } = Math; let next = 110 + random() * 110, S = null;
const kind = () => gator.kind || 'gator', BIT = { gator: ['TAIL', 'It is a fashion tail.'], rat: ['EARS', 'Lots of people have ears.'], possum: ['TAIL', 'It is a belt.'], pigeon: ['BEAK', 'That is just his nose. Do not be rude.'], penguin: ['FLIPPERS', 'Those are very nice gloves.'] };
const FIRST = ['"Wait a minute..."', '"Hold on. Hold ON."', '"That face. I KNOW that face."', '"Hmm. HMMMM."'], YELL = ['"THEY\'RE NOT HUMAN! THEY\'RE NOT HUMAN!"', '"NOT HUMAN! That one! RIGHT THERE!"', '"EVERYBODY LOOK! THAT IS NOT A HUMAN!"', '"THEY\'RE NOT HUMAN! WHY IS NOBODY LOOKING?!"'], CROWD = ['"Oh no. It is happening again."', '"Last week it was the mailman."', '"You said that about my grandma."', '"Have you been sleeping, buddy?"', '"Not human? He held the door for me."', '"Okay. Sure. Let us get you some water."', '"That is a businessman. Look at him."', '"You also think the moon is a lamp."', '"Do not make eye contact. Keep walking."', '"Somebody call his sister."'], PLEA = ['"Why does nobody EVER believe me?!"', '"I am not crazy! YOU are all crazy!"', '"I have DRAWINGS! At HOME!"', '"One day you will see! ONE DAY!"', '"Fine! FINE! I am moving to the country!"'];
const live = p => crowd.list.includes(p), face = (p, q, dt) => { p.h += wrap(atan2(q.x - p.x, q.z - p.z) - p.h) * min(1, dt * 7); }, free = p => !p.role && !p.leash && !p.rd && ['walk', 'phone'].includes(p.st);
const fine = () => G.state === 'play' && !P.in && !P.car && !P.ride && !G.heat && !G.mission && !G.job && !G.slide && !G.golf && !G.sport && !P.hide && !P.net && !P.swim;
function start(far = 15) {
  const L = crowd.list.filter(p => free(p) && hypot(p.x - P.x, p.z - P.z) < far + 6).sort((a, b) => hypot(a.x - P.x, a.z - P.z) - hypot(b.x - P.x, b.z - P.z)), w = L.find(p => !p.kid && hypot(p.x - P.x, p.z - P.z) > 3.5 && hypot(p.x - P.x, p.z - P.z) < far); if (!w) return false;
  const c = L.filter(p => p !== w && hypot(p.x - w.x, p.z - w.z) < 18).slice(0, 4); if (c.length < 2) return false; S = { w, c, t: 0, n: 0, done: 0 }; w.role = 'npc'; w.st = 'post'; w.idle = false; for (const p of c) { p.sus = p.st; } return true;
}
function stop(quiet) { if (!S) return; const { w, c } = S; for (const p of [w, ...c]) if (live(p)) { if (p === w || p.role === 'npc') p.role = undefined; p.st = 'walk'; p.idle = false; p.tx = undefined; } S = null; next = rr(200, 420); if (!quiet) save(); }
const lines = q => [...q].sort(() => random() - .5);
export const susTest = () => { stop(1); return start(40); }, susOn = () => S;
export function susActs(o) { if (!S || S.t < 3 || S.won || S.t > 13) return; o(P.x, P.z, 9.3, 'Act extremely human', () => { if (!S) return; S.won = 1; SFX.win(); const c = S.c.filter(live), n = 3 + Math.floor(random() * 6); G.coins += n; G.sus = 0; P.dance = 0; toast(PK([`"Good evening, fellow taxpayer," you say. Flawless. +$${n}`, `You check a watch you do not own. The crowd is convinced. +$${n}`, `"How about that weather?" you say. Somebody hands you $${n} for your trouble.`, `You shake hands with a lamp post. Close enough. +$${n}`])); c.forEach((p, i) => { p.st = 'photo'; emote(p.x, 2.3, p.z, '♥'); if (!i) npcSay(p, PK(['"See? Perfectly normal."', '"What a gentleman."', '"He has a JOB, Dennis."'])); }); S.t = Math.max(S.t, 10.4); save(); }); }
export function susTick(dt) {
  if (!S) { if (!fine()) return; if ((next -= dt) > 0) return; if (!start()) next = 6; return; }
  const { w, c } = S; S.t += dt; const t = S.t, at = (k, f) => { if (t >= k && !(S.k ||= {})[k]) { S.k[k] = 1; f(); } }, D = hypot(w.x - P.x, w.z - P.z); if (!live(w) || w.st === 'dive' || w.st === 'flee' || G.heat || P.in || D > 46) { stop(1); return; }
  G.sus = min(G.sus, .3); if (t < 11) face(w, P, dt); const who = c.filter(p => live(p) && !['dive', 'flee', 'dizzy'].includes(p.st)); if (t > 3.4 && t < 14) for (const p of who) { if (!p.role) { p.role = 'npc'; p.st = 'post'; } if (!S.won) face(p, t < 4.6 ? P : w, dt); else face(p, P, dt); const d = hypot(p.x - w.x, p.z - w.z); if (d > 4.2 && t < 9 && !S.won) { p.v = 1.7; p.st = 'post'; p.x += (w.x - p.x) / d * 1.7 * dt; p.z += (w.z - p.z) / d * 1.7 * dt; } }
  const Q = S.q ||= lines(CROWD), [bit, ans] = BIT[kind()] || BIT.gator, say = (i, s) => { const p = who[i % (who.length || 1)]; if (p) npcSay(p, s); };
  at(.1, () => { emote(w.x, 2.4, w.z, '?'); npcSay(w, PK(FIRST)); }); at(2.6, () => { w.st = 'point'; SFX.scream(); emote(w.x, 2.5, w.z, '!'); npcSay(w, PK(YELL), 3); G.susSeen = (G.susSeen || 0) + 1; });
  at(5, () => say(0, Q[0])); if (!S.won) { at(6.6, () => npcSay(w, `"LOOK AT THE ${bit}! LOOK AT IT!"`, 2.4)); at(8.4, () => say(1, `"${ans}"`)); at(9.8, () => say(2, Q[1])); }
  at(11.2, () => { w.st = 'angry'; w.tm = 99; npcSay(w, PK(PLEA), 3.2); }); at(12.6, () => { if (!S.won) say(0, PK(['"Poor fella."', '"He used to be a dentist."', '"Anyway. Lunch?"', '"Sorry about him, sir."'])); }); at(14.4, () => { if (G.susSeen === 1) toast('Every city has one. Good thing nobody listens.'); stop(); });
}
