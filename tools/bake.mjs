// Slims every sculpted model and saves it to js/baked.js. Run after changing shapes in js/models.js or the trees in js/city.js:
//   npm install && npm run bake
import fs from 'node:fs'; import { MeshoptSimplifier as S } from 'meshoptimizer'; import * as THREE from 'three';
fs.writeFileSync(new URL('../js/baked.js', import.meta.url), 'export const BAKED = {};\n');
const { REG } = await import('../js/toon.js'), M = await import('../js/models.js'), C = await import('../js/city.js'), H = await import('../js/people.js'), A = await import('../js/petmodels.js'); M.initMats(); M.warmCars(); for (const t in M.CARS) M.makeCar(t);
const X = await import('../js/heroes.js'); for (const k in X.HEROES) { const g = M.makeHero(k); for (const f in M.FITS) g.wear(f); } M.makeMo(); M.duckGeo(); for (let i = 0; i < 5; i++) M.critterGeo(i); new H.Crowd(new THREE.Scene(), 2); C.treeGeos(); for (const k in A.PETS) A.petGeo(k); for (const k in A.HATS) if (k !== 'none') A.hatGeo(k); M.burgerGeo(); M.crateGeo(); M.cowGeo(); await S.ready; S.useExperimentalFeatures = true;
let out = 'export const BAKED = {\n', T0 = 0, T1 = 0;
for (const [k, G] of REG) {
  const p = G.attributes.position.array, ix = new Uint32Array(G.index.array), n = p.length / 3, w = new Float32Array(n * 6); for (let i = 0; i < n; i++) { for (let q = 0; q < 3; q++) { w[i * 6 + q] = G.attributes.normal.array[i * 3 + q]; w[i * 6 + 3 + q] = G.attributes.color.array[i * 3 + q]; } }
  G.computeBoundingBox(); const e = Math.max(...G.boundingBox.getSize(new THREE.Vector3()).toArray()), err = Math.min(.02, (e > 3 ? .011 : .0042) * G.fine / e), [r] = S.simplifyWithAttributes(ix, p, 3, w, 6, [.12, .12, .12, .3, .3, .3], null, Math.floor(ix.length * (G.fine === 1 ? .08 : .01) / 3) * 3, err, []);
  const map = new Map(), v = []; const I = Array.from(r, i => { if (!map.has(i)) { map.set(i, v.length); v.push(i); } return map.get(i); }); if (v.length > 65535) throw Error('too big'); T0 += ix.length / 3; T1 += I.length / 3; const lo = G.boundingBox.min.toArray(), s = G.boundingBox.getSize(new THREE.Vector3()).toArray(), sk = G.attributes.skinIndex;
  const P = new Uint16Array(v.flatMap(i => [0, 1, 2].map(q => Math.round((p[i * 3 + q] - lo[q]) / (s[q] || 1) * 65535)))), N = new Int8Array(v.flatMap(i => [0, 1, 2].map(q => Math.round(G.attributes.normal.array[i * 3 + q] * 127)))), K = new Uint8Array(v.flatMap(i => [0, 1, 2].map(q => Math.round(Math.sqrt(G.attributes.color.array[i * 3 + q]) * 255)))), R = new Uint8Array(v.map(i => G.attributes.reg.array[i])), B = [P, new Uint16Array(I), N, K, R];
  if (sk) B.push(new Uint8Array(v.flatMap(i => [0, 1, 2, 3].map(q => sk.array[i * 4 + q]))), new Uint8Array(v.flatMap(i => [0, 1, 2, 3].map(q => Math.round(G.attributes.skinWeight.array[i * 4 + q] * 255)))));
  out += `'${k}': ${JSON.stringify({ v: v.length, i: I.length, b: sk ? 1 : 0, lo, s, d: Buffer.concat(B.map(b => Buffer.from(b.buffer))).toString('base64') })},\n`;
}
fs.writeFileSync(new URL('../js/baked.js', import.meta.url), out + '};\n'); console.log(REG.size, 'models', T0 | 0, '->', T1 | 0, 'triangles', (out.length / 1e6).toFixed(2), 'MB');
