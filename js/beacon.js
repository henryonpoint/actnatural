// Finding your friends: a colored beam in the sky, a tag that sticks to the edge of the screen, and a big dot on both maps.
import * as THREE from 'three';
import { spots, groundH } from './city.js';
import { G, P, cam, scene, toast } from './main.js';
import { crew } from './crew.js';
import { setWay } from './gps.js';
import { meetDraw } from './meet.js';
const { hypot, max, min, atan2, sin, round } = Math, HUES = ['#ff4f8b', '#1fa8ff', '#ff9a1f', '#8a5bff', '#17c29a', '#ff5b3a', '#e0c020', '#c94fe0'];
export const pcol = id => { const L = [crew.net?.id || 'me', ...crew.peers.keys()].sort(); return HUES[max(0, L.indexOf(id)) % 8]; };
// where a friend is on the outdoor map. Indoors, that is the door they went in by
export function whereIs(p) {
  const l = p.s.l; if (!l) return { x: p.x, z: p.z, y: p.y }; if (l === 'L') return { t: 'in the lair' }; if (l === 'S') return { t: 'in the sewers' }; if (l === 'D') return { t: 'in the Shadow Cave' }; if (l === 'M') return { t: 'in the Marble Caves' };
  const n = parseInt(l.slice(1)), d = l[0] === 'r' ? spots.doors.find(d => d.i === n) : spots.doors.find(d => d.b && String(d.b.id) === String(n)); return d ? { x: d.x, z: d.z, y: d.y || 0, t: `in ${d.name}` } : { t: 'indoors' };
}
export function follow(p) { const w = whereIs(p); if (w.x === undefined) { toast(`${p.s.n} is ${w.t}.`); return; } setWay({ x: w.x, z: w.z, n: p.s.n, pid: p.id }); toast(`Following ${p.s.n}. The blue arrows keep up with them.`); }
/* ---------- the maps ---------- */
export function friendDots(put) { for (const p of crew.peers.values()) { const w = whereIs(p); if (w.x !== undefined && w.z < 900) put(w.x, w.z, pcol(p.id), p.s.n, !!w.t); } }
export function pin(g, x, y, c, n, R, inside, spin = 0) { // a round badge with their initial and a ring that pulses
  const k = (G.t * .8) % 1; g.save(); g.translate(x, y); g.rotate(spin); g.globalAlpha = 1 - k; g.strokeStyle = c; g.lineWidth = R * .3; g.beginPath(); g.arc(0, 0, R * (1 + k * 1.1), 0, 7); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * 1.24, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); if (inside) { g.setLineDash([R * .5, R * .4]); g.strokeStyle = c; g.lineWidth = R * .22; g.beginPath(); g.arc(0, 0, R * 1.5, 0, 7); g.stroke(); g.setLineDash([]); } g.fillStyle = '#fff'; g.font = `700 ${R * 1.25}px Lexend, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(([...n.replace(/\u2060/g, '')][0] || '?').toUpperCase(), 0, R * .08); g.restore();
}
/* ---------- the sky beam and the tag at the edge of the screen ---------- */
const box = document.createElement('div'); box.id = 'frn'; document.querySelector('#hud').append(box); const V = new THREE.Vector3(); let geo = null;
const gone = p => { p.beam?.removeFromParent(); p.beam?.material.dispose(); p.beam = null; p.tag?.remove(); p.tag = null; };
export const dropBeacon = gone;
export function beaconDraw() {
  meetDraw(.016);
  if (!crew.net) { if (box.firstChild) box.textContent = ''; return; } const off = G.state === 'title' || G.back === 'title' || P.in || G.slide?.flush, W = innerWidth, H = innerHeight;
  for (const p of crew.peers.values()) {
    const w = whereIs(p), c = pcol(p.id), d = w.x === undefined ? 0 : hypot(w.x - P.x, w.z - P.z), on = !off && w.x !== undefined && d > 24 && P.ride !== p.id && !(p.s.rd === crew.net.id);
    if (!p.beam) { geo ||= new THREE.CylinderGeometry(1, 1, 90, 16, 1, true).translate(0, 45, 0); p.beam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false, depthTest: false, fog: false })); p.beam.renderOrder = 8; p.beam.frustumCulled = false; scene.add(p.beam); }
    p.beam.visible = on; if (on) { const r = max(.5, min(6, d / 70)); p.beam.material.color.set(c); p.beam.material.opacity = .24 + sin(G.t * 3) * .07; p.beam.position.set(w.x, max(-1, w.y ?? 0), w.z); p.beam.scale.set(r, 1, r); }
    if (!p.tag) { const t = p.tag = document.createElement('button'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); t.append(i, b, s); t.onclick = e => { e.stopPropagation(); follow(p); }; box.append(t); }
    const T = p.tag; T.style.display = on ? '' : 'none'; if (!on) continue; const tx = `${p.s.n}|${round(d / 5) * 5} m|${c}`; if (p.tk !== tx) { p.tk = tx; const [n, m] = tx.split('|'); T.children[1].textContent = n; T.children[2].textContent = m; T.style.setProperty('--c', c); }
    V.set(w.x, (w.y || 0) + 3.4, w.z).project(cam); let x = V.x, y = V.y; const back = V.z > 1; if (back) { x = -x; y = -1; } const edge = back || Math.abs(x) > .9 || Math.abs(y) > .8, k = back ? 1 / max(.001, Math.abs(x)) : 1; if (edge && back) { x *= k; } let sx = (x * .5 + .5) * W, sy = (-y * .5 + .5) * H; const x0 = 62, x1 = W - 62, y0 = min(210, H * .34), y1 = H * .62; const cx = max(x0, min(x1, sx)), cy = max(y0, min(y1, sy)); T.classList.toggle('edge', edge || cx !== sx); T.style.transform = `translate(${round(cx)}px,${round(cy)}px) translate(-50%,-50%)`; T.firstChild.style.transform = `rotate(${edge || cx !== sx ? atan2(cy - H * .45, cx - W / 2) * 57.3 + 90 : 180}deg)`;
  }
  const w = G.way; if (w && w.pid) { const p = crew.peers.get(w.pid), q = p && whereIs(p); if (!p) G.way = null; else if (q.x !== undefined) { w.x = q.x; w.z = q.z; } }
}
