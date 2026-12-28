// Words on your car: say anything (friendly) on the sides, the hood, the roof and the back, in your own lettering.
import * as THREE from 'three';
import { toon } from './toon.js';
import { clean } from './chat.js';
const { min, max, abs, floor } = Math;
// [what we call it, the font, its file, how big it runs]. The files are loaded the first time somebody needs one
export const FONTS = [['Plain', 'Lexend', '', .86], ['Swoosh', 'Shrikhand', '', .9], ['Comic', 'Bangers', 'bangers', 1.08], ['Graffiti', 'Sedgwick Ave Display', 'sedgwick-ave-display', 1.08], ['Marker', 'Permanent Marker', 'permanent-marker', .9], ['Racer', 'Racing Sans One', 'racing-sans-one', 1.05], ['Fancy', 'Pacifico', 'pacifico', .82], ['Pixel', 'Press Start 2P', 'press-start-2p', .74], ['Spooky', 'Creepster', 'creepster', 1.08], ['Neon', 'Monoton', 'monoton', .9], ['Block', 'Bungee', 'bungee', .84], ['Army', 'Black Ops One', 'black-ops-one', .92], ['Cowboy', 'Rye', 'rye', .86]];
export const LOOKS = ['No edge', 'Dark edge', 'White edge', 'Shadow', 'Glow'], SIZES = ['Small', 'Medium', 'Big'], SPOTS = [['s', 'Sides'], ['h', 'Hood'], ['r', 'Roof'], ['b', 'Back']], LONG = 20;
const got = {}; export function font(i) { const [, n, f] = FONTS[i]; return got[i] ||= (f ? new FontFace(n, `url(fonts/${f}.woff2)`).load().then(q => { document.fonts.add(q); }) : document.fonts.load(`700 40px ${n}`)).catch(() => { delete got[i]; }); }
const memo = new Map(), word = t => { if (memo.has(t)) return memo.get(t); if (memo.size > 300) memo.clear(); const v = clean(t.slice(0, LONG)).slice(0, LONG).trim(); memo.set(t, v); return v; };
export function tidyW(q) { if (!q || typeof q !== 'object') return null; const o = {}, n = (v, m, d = 0) => Number.isInteger(v) && v >= 0 && v < m ? v : d; for (const [s] of SPOTS) { const w = q[s]; if (!Array.isArray(w) || typeof w[0] !== 'string') continue; const t = word(w[0]); if (t) o[s] = [t, n(w[1], FONTS.length), /^#[0-9a-f]{6}$/i.test(w[2]) ? w[2] : '#ffffff', n(w[3], LOOKS.length, 1), n(w[4], 3, 1)]; } return Object.keys(o).length ? o : null; }
/* ---------- where each one goes: middle, middle, half width, half height ---------- */
const flat = S => ({ ...S, hb: S.hb - (S.lift || 0), hr: S.hr - (S.lift || 0), W: S.lift ? S.W * .79 : S.W });
export function rects(S0) { const S = flat(S0), W = S.W, zc = S.zc || 0, f = zc + (S.cl || 0) / 2, room = S.L / 2 - f, o = {}; { const h = min(S.hb * .56, ((S.wz || S.L * .31) - S.wr * 1.18) / 2); o.s = [0, S.hb * (S.box ? .7 : S.bed ? .76 : .6), h * 2, h / 2]; } if (!S.box && room > .75) { const h = min(room * .74, W * .4); o.h = [0, f + room * .52, h, h / 2]; } { const h = min(W * .36, (S.cl || S.L * .5) * .42); o.r = [0, zc, h, h / 2]; } { const h = W * .16; o.b = [0, S.hb * (S.box ? .8 : .86), h * 2, h / 2]; } return o; }
/* ---------- the lettering ---------- */
const CELL = { s: [0, 256], b: [256, 256], h: [512, 512], r: [1024, 512] };
export function letter(g, w, y0, H) {
  const [t, i, col, look, z] = w, [, fam, , k] = FONTS[i], W = 1024, f = s => { g.font = `${i ? 400 : 700} ${s}px "${fam}", Lexend, sans-serif`; }; let L = [t]; if (H > 256 && t.includes(' ') && t.length > 6) { const p = t.split(' '); let b = 1e9; for (let c = 1; c < p.length; c++) { const q = [p.slice(0, c).join(' '), p.slice(c).join(' ')], m = max(q[0].length, q[1].length); if (m < b) { b = m; L = q; } } }
  const top = (H === 256 ? 205 : L.length > 1 ? 205 : 300) * k; let s = top; f(s); const wide = max(...L.map(q => g.measureText(q).width)); s = min(top, s * (W - 90) / wide) * [.6, .8, 1][z]; f(s); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const m = g.measureText('HAMh'), up = m.actualBoundingBoxAscent, step = s * 1.04;
  g.save(); g.beginPath(); g.rect(0, y0 + 2, W, H - 4); g.clip(); L.forEach((q, n) => { const x = W / 2, y = y0 + H / 2 + up / 2 + (n - (L.length - 1) / 2) * step, e = max(6, s * .13); if (look === 1 || look === 2) { g.lineWidth = e; g.strokeStyle = look === 1 ? '#1a1c24' : '#ffffff'; g.strokeText(q, x, y); } if (look === 3) { g.fillStyle = '#1a1c24'; for (let d = 1; d <= s * .075; d += 1.5) g.fillText(q, x + d, y + d); } if (look === 4) { g.shadowColor = col; for (const r of [s * .34, s * .16]) { g.shadowBlur = r; g.fillStyle = col; g.fillText(q, x, y); } g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.fillText(q, x, y); g.globalAlpha = .45; } g.fillStyle = col; g.fillText(q, x, y); g.globalAlpha = 1; }); g.restore();
}
export function makeWords(tx, S) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1536; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.premultiplyAlpha = true; const draw = () => { g.clearRect(0, 0, 1024, 1536); for (const s in tx) letter(g, tx[s], ...CELL[s]); t.needsUpdate = true; }; let dead = 0; draw(); for (const s in tx) font(tx[s][1]).then(() => { if (!dead) draw(); });
  const R = rects(S), B = flat(S), v = s => ({ value: new THREE.Vector4(...(tx[s] && R[s] || [0, 0, 0, 0])) }); return { u: { wT: { value: t }, wS: v('s'), wH: v('h'), wR: v('r'), wB: v('b'), wD: { value: new THREE.Vector4(B.W / 2, B.L / 2, B.hb, B.hr) } }, dispose() { dead = 1; t.dispose(); } };
}
/* ---------- how it gets onto the paint ---------- */
export const WDEF = `uniform sampler2D wT;uniform vec4 wS,wH,wR,wB,wD;
vec4 wd(vec2 q,vec4 r,float y,float h){if(r.z<.01)return vec4(0.);vec2 u=(q-r.xy)/r.zw*.5+.5;if(u.x<=0.||u.x>=1.||u.y<=0.||u.y>=1.)return vec4(0.);return texture2D(wT,vec2(u.x,1.-(y+(1.-u.y)*h)/1536.));}\n`;
export const WPAT = `{vec3 p=oP,n=normalize(oN);vec4 t=vec4(0.);
if(abs(n.x)>.5&&abs(p.x)>wD.x*.55)t=wd(vec2(-(p.z-wS.x)*sign(n.x)+wS.x,p.y),wS,0.,256.);
else if(n.z<-.4&&p.z<-wD.y*.6)t=wd(vec2(-p.x,p.y),wB,256.,256.);
else if(n.y>.45&&p.y>wD.w-.34)t=wd(vec2(-p.x,p.z),wR,1024.,512.);
else if(n.y>.45&&p.z>wH.y-wH.w-.1)t=wd(vec2(p.x,2.*wH.y-p.z),wH,512.,512.);
diffuseColor.rgb=diffuseColor.rgb*(1.-t.a)+t.rgb;}`;
export const VARY = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;varying vec3 oN;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;oN=normal;'); };
// parts sit on top of the paint, so a carbon hood gets the words too
export const wordsM = (o, w) => { const m = toon(o, s => { Object.assign(s.uniforms, w.u); VARY(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;varying vec3 oN;' + WDEF).replace('#include <color_fragment>', '#include <color_fragment>\n' + WPAT); }); const k = m.customProgramCacheKey; m.customProgramCacheKey = () => 'words' + k(); m.userData.live = 1; return m; };
