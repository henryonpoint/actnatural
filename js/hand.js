// Food you just got: it is in your paws. Eat it now, or put it in the backpack for later.
import { S as SFX } from './audio.js';
import { G, P, K, scene, toast, save } from './main.js';
import { FOOD } from './fun.js';
import { itemMesh, chew, stash } from './items.js';
import { edible } from './food.js';
const { sin, cos } = Math, L = []; let mesh = null, mk = '', bk = '', pop = 0;
export const holding = () => L.length > 0, held = () => L[0]?.k || '', letGo = () => { L.shift(); };
export function give(k, line, fx) { if (L.length > 7) { stash(L.shift().k); } L.push({ k, line, fx }); pop = 1; SFX.grab(); }
const eat = () => { const q = L.shift(); if (!q) return; if (edible(q.k)) chew(q.k, q.line); else stash(q.k); q.fx?.(); save(); };
const keep = () => { if (!L.length) return; if (G.snacks.length >= G.cap) { toast('The backpack is full. You will have to eat it. What a shame.', 1); return; } const q = L.shift(); stash(q.k); toast(`${FOOD[q.k][0][0].toUpperCase() + FOOD[q.k][0].slice(1)}, in the backpack.`); save(); };
let quiet = 0; export function handKey(k) { if (!L.length) return k === 'KeyB' && quiet > G.t; // a second tap should not drop a banana peel
  if (k === 'KeyR') { eat(); return true; } if (k === 'KeyB') { keep(); quiet = G.t + 1; return true; } return false; }
const bar = document.createElement('div'); bar.id = 'hnd'; bar.style.display = 'none'; document.querySelector('#hud').append(bar);
function paint() { bar.textContent = ''; const q = L[0], b = document.createElement('b'), mkb = (t, f, c) => { const e = document.createElement('button'); e.textContent = t; if (c) e.className = c; e.onpointerdown = v => { v.preventDefault(); v.stopPropagation(); f(); }; e.onclick = v => { v.stopPropagation(); if (!v.detail) f(); }; return e; }; b.textContent = FOOD[q.k][0][0].toUpperCase() + FOOD[q.k][0].slice(1) + (L.length > 1 ? `  and ${L.length - 1} more` : ''); bar.append(b, mkb(G.touch ? 'Eat it' : 'Eat it (R)', eat, 'go'), mkb(G.touch ? 'Backpack' : 'Backpack (B)', keep)); }
export function handDraw(dt) {
  const q = L[0], on = !!q && G.state === 'play' && !P.net, key = on ? q.k + L.length + (G.touch ? 't' : '') : ''; if (key !== bk) { bk = key; bar.style.display = on ? '' : 'none'; if (on) paint(); }
  if ((q ? q.k : '') !== mk) { if (mesh) scene.remove(mesh); mesh = null; mk = q ? q.k : ''; if (q) { mesh = itemMesh(q.k, 1.35); scene.add(mesh); } } if (!mesh) return; pop = Math.max(0, pop - dt * 3);
  mesh.visible = !P.car && !P.ride && !P.swim && !G.slide && !P.hide && !G.shift?.has; mesh.scale.setScalar(1.35 * (1 + sin(pop * 3.1) * .5)); const f = P.low ? -.05 : .6; mesh.position.set(P.x + sin(P.h) * f, P.y + (P.low ? .92 : P.sneak ? .8 : 1.08) + sin(P.t) * .025, P.z + cos(P.h) * f); // a snake carries things on its back mesh.rotation.set(0, P.h, 0);
}
