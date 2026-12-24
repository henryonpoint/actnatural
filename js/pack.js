// Big shapes, stored small: normals in bytes, colors in shorts, and no picture coordinates where there is no picture. About half the memory, same look.
import * as THREE from 'three';
const MAPS = ['map', 'emissiveMap', 'alphaMap'];
export function pack(root) {
  const use = new Map(); root.traverse(m => { const g = m.geometry; if (!g?.userData.geo || g.userData.packed || g.attributes.position.count < 900) return; const L = [].concat(m.material); use.set(g, (use.get(g) || false) || L.some(q => MAPS.some(k => q[k]) || q.isShaderMaterial)); });
  for (const [g, uv] of use) {
    g.userData.packed = 1; g.boundingSphere || g.computeBoundingSphere(); const n = g.attributes.position.count, N = g.attributes.normal.array, C = g.attributes.color.array, a = new Int8Array(n * 4), c = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { a[i * 4 + k] = Math.round(N[i * 3 + k] * 127); c[i * 4 + k] = Math.min(65535, Math.max(0, Math.round(C[i * 3 + k] * 65535))); }
    for (let i = 0; i < n; i++) c[i * 4 + 3] = 65535; g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); if (!uv) g.deleteAttribute('uv');
  }
}
