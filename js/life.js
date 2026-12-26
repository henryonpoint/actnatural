// Follow the story, or just live your life. The story always waits right where you left it.
import { G, $, toast, banner, save, closeSheets } from './main.js';
import { S as SFX } from './audio.js';
import { STORIES } from './missions.js';
import { choices } from './items.js';
const main = () => STORIES[0].m, next = () => main()[G.done];
export const inLife = () => !!G.life;
export function setLife(v, quiet) {
  const was = !!G.life; if (v && G.mission && !G.mission.co) { const n = G.mission.n; G.failM(null); toast(`"${n}" is on hold. It starts over when you come back to it.`); }
  G.life = v ? 1 : 0; if (v) { G.guide = 0; } SFX.ui(); if (!quiet || was !== !!v) banner(v ? 'Daily life' : 'Back to the story', v ? 'Work, shop, cook, fly, do nothing. The story will wait' : next() ? `Next chapter: ${next().n}. See Mo in the lair` : 'You finished the main story. Other people still need you', 3400); save(); lifeMenu();
}
// after every chapter: go on, or take a break
export function chapterDone() { const n = next(); if (!n) { G.life = 1; setTimeout(() => G.state === 'play' && banner('The end. For now', 'You finished the main story. Enjoy your life', 4000), 4200); return; } const ask = () => { if (G.mission || G.done >= main().length) return; if (G.state !== 'play' || G.heat) { if (tries++ < 20) setTimeout(ask, 1500); return; } choices('What now?', `Chapter ${G.done} of ${main().length} is done. Next up: ${n.n}.`, [['Keep the story going', () => { G.life = 0; G.guide = 1; toast('See Mo in the lair when you are ready.'); save(); }, n.sub], ['Back to daily life', () => setLife(1), 'The story waits. Pick it up again from the menu or your phone']]); }; let tries = 0; setTimeout(ask, 4000); }
export function lifeMenu() {
  const u = $('#lifeb'); if (!u) return; u.textContent = ''; const n = next(), k = main().length, mk = (t, s, on, f) => { const b = document.createElement('button'), h = document.createElement('b'), p = document.createElement('span'); h.textContent = t; p.textContent = s; b.append(h, p); b.setAttribute('aria-pressed', on); b.onclick = f; u.append(b); };
  const M = G.mission && !G.mission.co ? G.mission : null; mk('Follow the story', M ? `Now playing: ${M.n}` : n ? `The Myth, chapter ${G.done + 1} of ${k}: ${n.n}` : 'The Myth is finished. All of it', !G.life, () => { if (G.life) { closeSheets(); setLife(0); } }); mk('Daily life', M ? 'Put this mission on hold and do whatever you like' : 'No story, no arrows. Do whatever you like', !!G.life, () => { if (!G.life) { closeSheets(); setLife(1); } });
}
