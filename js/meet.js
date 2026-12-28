// "Meet here!" One spot on the map for the whole crew: a gold beam in the sky, a flag on the ground, a tag at the edge of the screen and a dot on everybody's map.
import * as THREE from 'three';
import { Geo, mats, spots, groundH } from './city.js';
import { G, P, cam, scene, toast, banner, closeSheets, PK } from './main.js';
import { farName } from './lands.js';
import { crew, meetSend } from './crew.js';
import { whereIs } from './beacon.js';
import { burst } from './play.js';
import { heroName } from './heroes.js';
import { S as SFX } from './audio.js';
const { hypot, max, min, atan2, sin, round, abs, floor } = Math, V = new THREE.Vector3(), $ = q => document.querySelector(q);
// q counts up every time somebody moves the spot, so the newest one always wins. Everybody passes it on, so a friend who joins late gets it too
let M = { q: 0, n: '', x: 0, z: 0, by: '' }, here = 0, all = 0, end = 0, beam = null, flag = null, tag = null, tk = '';
export const meetNow = () => M.n ? M : null, meetReset = () => { if (G.way?.meet) G.way = null; M = { q: 0, n: '', x: 0, z: 0, by: '' }; here = all = end = 0; };
export const meetOut = () => M.q ? { q: M.q, n: M.n, x: M.x, z: M.z, by: M.by } : null;
const route = () => { G.way = { x: M.x, z: M.z, n: 'Meet at ' + M.n, meet: 1 }; };
export function setMeet(x, z, n) { if (!crew.net) return; M = { q: M.q + 1, n: n.slice(0, 40), x: round(x * 10) / 10, z: round(z * 10) / 10, by: heroName().slice(0, 14), mine: 1 }; here = all = end = 0; route(); SFX.win(); meetSend(); toast(`Everyone now sees where to meet: ${M.n}.`); }
export function endMeet(quiet) { if (!M.n) return; M = { ...M, q: M.q + 1, n: '', mine: 1 }; here = all = end = 0; if (G.way?.meet) G.way = null; meetSend(); if (!quiet) toast('The meeting point is gone.'); }
const newer = m => m.q > M.q || m.q === M.q && (m.n + m.x) > (M.n + M.x);
export function meetIn(m) { if (!m || !newer(m)) return; const was = M.n, done = all; M = { ...m }; here = all = end = 0; if (M.n) { route(); SFX.ding(); SFX.chime(1.2, 4); toast(`${M.by} wants everyone to meet at ${M.n}. Follow the blue arrows.`); } else { if (G.way?.meet) G.way = null; if (was && !done) toast('The meeting point is gone.'); } }
/* ---------- what to call a spot ---------- */
export function spotName(x, z) { let b = null, d = 24; for (const q of spots.doors) { const e = hypot(q.x - x, q.z - z); if (q.name && e < d) { d = e; b = q.name; } } if (b) return b.replace(/^the /, 'The '); const f = farName(x, z, groundH(x, z, 60)); if (f) return f; d = 60; for (const m of spots.manholes) { const e = hypot(m.x - x, m.z - z); if (m.n && e < d) { d = e; b = m.n; } } if (b) return 'the street by ' + b; d = 90; for (const q of spots.doors) { const e = hypot(q.x - x, q.z - z); if (q.name && e < d) { d = e; b = q.name; } } return b ? 'the street near ' + b.replace(/^The /, 'the ') : 'the spot on the map'; }
export function meetMe() { // right where I am, or at the door of the place I am in
  if (P.in && !(P.in === 'room' && G.room?.door)) { toast('Go outside first. Nobody can find you down here.', 1); return; } if (G.slide || P.ride) { toast('Stand still somewhere first.', 1); return; } const d = P.in ? G.room.door : null; setMeet(d ? d.x : P.x, d ? d.z : P.z, d ? d.name : spotName(P.x, P.z));
}
/* ---------- tapping the big map ---------- */
export function meetMap(v, travel) {
  const cv = $('#bm canvas'), t = $('#bmt'); cv.onclick = null; cv.style.cursor = ''; if (travel) return; t.textContent = crew.net ? 'Map: tap a spot to meet at' : 'Map: tap a spot to go to'; cv.style.cursor = 'crosshair';
  cv.onclick = e => { const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / r.width, b = (e.clientY - r.top) / r.height, x = v[0] + a * v[2], z = v[1] + b * v[3]; document.querySelectorAll('#bm button').forEach(q => q.remove()); if (groundH(x, z, 60) < -1) { toast('That is water. Pick somewhere dry.', 1); return; } const n = spotName(x, z), put = (s, dy, f, c) => { const q = document.createElement('button'); q.textContent = s; q.style.left = min(82, max(18, a * 100)) + '%'; q.style.top = min(94, max(6, b * 100 + dy)) + '%'; q.style.zIndex = 2; if (c) { q.style.background = c; q.style.color = '#2a2438'; } q.onclick = f; $('#bm').append(q); }, up = b > .8 ? -1 : 1;
    if (crew.net) put(`Everyone meet here: ${n}`, 0, () => { closeSheets(); setMeet(x, z, n); }, '#ffd23f'); put(crew.net ? 'Only guide me' : `Go here: ${n}`, crew.net ? up * 6.5 : 0, () => { closeSheets(); G.way = { x, z, n }; SFX.ding(); toast(`Going to ${n}. Follow the blue arrows.`); }); };
}
export const meetDot = put => { if (M.n && !all) put(M.x, M.z); };
/* ---------- seeing it ---------- */
const who = () => { const L = [{ x: P.x, z: P.z, o: !P.in, me: 1 }]; for (const p of crew.peers.values()) { const w = whereIs(p); L.push({ x: w.x ?? 1e5, z: w.z ?? 1e5, n: p.s.n }); } if (P.in) { const d = P.in === 'room' && G.room?.door; L[0].x = d ? d.x : 1e5; L[0].z = d ? d.z : 1e5; } return L; };
export function meetDraw(dt) {
  const box = $('#frn'), on = !!(crew.net && M.n) && !(all && end <= 0); if (!on) { if (beam) beam.visible = flag.visible = false; if (tag) tag.style.display = 'none'; return; }
  if (!beam) { beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 120, 20, 1, true).translate(0, 60, 0), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false, depthTest: false, fog: false })); beam.renderOrder = 8; const g = new Geo().add(new THREE.CylinderGeometry(.09, .11, 5.4, 10), 0, 2.7, 0, '#fff4e0').add(new THREE.SphereGeometry(.2, 12, 9), 0, 5.45, 0, '#ffd23f').add(new THREE.CylinderGeometry(1.7, 1.9, .14, 28), 0, .07, 0, '#ff5b4a').add(new THREE.CylinderGeometry(1.2, 1.2, .06, 28), 0, .17, 0, '#fff4e0').add(new THREE.CylinderGeometry(.7, .7, .06, 28), 0, .2, 0, '#ff5b4a'); flag = new THREE.Group(); const m = new THREE.Mesh(g.build(), mats.plain); m.castShadow = true; const c = new THREE.PlaneGeometry(2.3, 1.35, 12, 1).translate(1.2, 4.6, 0), f = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: '#ffd23f', side: THREE.DoubleSide })); flag.add(m, f); flag.cloth = f; for (const q of [beam, f]) q.frustumCulled = false; scene.add(beam, flag); }
  const L = who(), N = L.length, k = L.filter(q => hypot(q.x - M.x, q.z - M.z) < 15).length, d = hypot(M.x - P.x, M.z - P.z), y = max(-1, groundH(M.x, M.z, abs(P.x - M.x) + abs(P.z - M.z) < 40 && !P.in ? P.y + 2 : 60)), out = !P.in && G.state !== 'title' && G.back !== 'title';
  if (all) { end -= dt; if (end <= 0) { if (M.mine) endMeet(1); return; } } else if (!P.in || P.in === 'room') { const me = hypot(L[0].x - M.x, L[0].z - M.z) < 15; if (me && !here) { here = 1; if (G.way?.meet) G.way = null; if (k < N) { SFX.ding(); toast(`You made it. ${k} of ${N} here.`); } } }
  if (!all && N > 1 && k === N) { all = 1; end = 6; if (G.way?.meet) G.way = null; SFX.win(); banner('Everybody is here!', PK(['Now what?', 'Act natural.', 'Group photo? Group snack?']), 3200); for (let i = 0; i < 3; i++) burst(M.x, y + 3 + i, M.z, 30, ['#ffd23f', '#ff5b8a', '#3fb7ff', '#6fc43f', '#fff'], .18, 7, 6); }
  beam.visible = out && d > 14 && !all; flag.visible = out && d < 500; const r = max(.7, min(9, d / 60)); beam.position.set(M.x, y, M.z); beam.scale.set(r, 1, r); beam.material.opacity = .32 + sin(G.t * 3) * .1; flag.position.set(M.x, y, M.z); { const p = flag.cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) - .05; p.setZ(i, sin(a * 2.6 - G.t * 6) * .16 * a); } p.needsUpdate = true; }
  if (!tag) { tag = document.createElement('button'); tag.append(document.createElement('i'), document.createElement('b'), document.createElement('span')); tag.style.setProperty('--c', '#e0a010'); tag.onclick = e => { e.stopPropagation(); route(); toast(`Going to ${M.n}. Follow the blue arrows.`); }; }
  if (tag.parentNode !== box) box.append(tag); const show = out && d > 14 && !all; tag.style.display = show ? '' : 'none'; if (!show) return; const t = `Meet here|${round(d / 5) * 5} m, ${k} of ${N} there`; if (t !== tk) { tk = t; const [a, b] = t.split('|'); tag.children[1].textContent = a; tag.children[2].textContent = b; }
  const W = innerWidth, H = innerHeight; V.set(M.x, y + 6.6, M.z).project(cam); let x = V.x, v = V.y; const back = V.z > 1; if (back) { x = -x; v = -1; x *= 1 / max(.001, abs(x)); } const sx = (x * .5 + .5) * W, sy = (-v * .5 + .5) * H, cx = max(74, min(W - 74, sx)), cy = max(min(170, H * .28), min(H * .56, sy)), e = back || cx !== sx; tag.classList.toggle('edge', e); tag.style.transform = `translate(${round(cx)}px,${round(cy)}px) translate(-50%,-50%)`; tag.firstChild.style.transform = `rotate(${e ? atan2(cy - H * .45, cx - W / 2) * 57.3 + 90 : 180}deg)`;
}
/* ---------- in the Friends screen ---------- */
export function meetPanel(b, el, btn, again) {
  const w = el('div', '', 'meetp'); w.append(el('b', M.n ? `Meeting at ${M.n}` : 'Pick a meeting point'), el('span', M.n ? `Picked by ${M.by || 'a friend'}. Anyone can move it.` : 'Everyone gets a gold beam, a flag and arrows to the same spot.')); const r = el('div', '', 'meetr'); r.append(btn('Meet where I am', () => { closeSheets(); meetMe(); }), btn('Pick on the map', () => { closeSheets(); setTimeout(() => G.openMap?.(), 30); })); if (M.n) r.append(btn('Guide me', () => { closeSheets(); route(); }), btn('Remove it', () => { endMeet(); again(); })); w.append(r); b.append(w);
}
