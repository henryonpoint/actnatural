// A Quit button you can always see while a sport or mini golf is going, plus the same thing in the menu.
import { G, $, toast, closeSheets } from './main.js';
import { S as SFX } from './audio.js';
import { sportOff } from './courts.js';
import { endGolf } from './fun.js';
let b = null, sure = 0, on = null;
const NM = { hoops: 'basketball', tennis: 'tennis', base: 'baseball', golf: 'golf' }, now = () => G.sport ? NM[G.sport.k] || 'game' : G.golf ? 'mini golf' : '';
export const quit = () => { sure = 0; if (G.sport) sportOff(); else if (G.golf) { endGolf(); toast('Clubs back in the bucket.'); } };
const text = () => { b.textContent = sure > 0 ? 'Click again to quit' : 'Quit (Q)'; b.classList.toggle('sure', sure > 0); };
export function quitTick(dt) {
  const k = now(); document.body.classList.toggle('spo', !!G.sport && !G.mission?.co); if (!b) { if (!k) return; b = document.createElement('button'); b.id = 'quitb'; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); }; b.onclick = e => { e.stopPropagation(); b.blur(); if (!now()) return; SFX.ui(); if (sure > 0) quit(); else sure = 3; text(); }; const p = $('#quitp'); p.onclick = () => { closeSheets(); quit(); }; }
  b.style.display = k && !G.touch ? '' : 'none'; if (sure > 0) sure -= dt; const home = k && G.sport ? $('#spt') || $('#hud') : $('#hud'); if (b.parentElement !== home) home.append(b); if (on !== k) { on = k; sure = 0; const p = $('#quitp'); p.style.display = k ? '' : 'none'; p.textContent = `Quit ${k}`; } text();
}
