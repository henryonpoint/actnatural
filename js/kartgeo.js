// The go-kart body, tinted, trim and lights.
import * as THREE from 'three';
import { Geo } from './city.js';
const PI = Math.PI, INK = '#2a2438';
export function kartGeo() {
  const p = new Geo(), t = new Geo(), e = new Geo(), c = (g, x, y, z, w, h, d, k, rx = 0) => g.add(new THREE.BoxGeometry(w, h, d, 1, 1, 1), x, y, z, k, 1, 1, 1, 0, rx); c(p, 0, .3, .62, .62, .2, .7, '#fff', .14); c(p, 0, .3, -.72, 1, .34, .4, '#fff'); for (const s of [-.52, .52]) c(p, s, .28, 0, .2, .2, 1, '#fff'); p.add(new THREE.SphereGeometry(.32, 16, 10), 0, .3, .95, '#fff', 1, .5, .8);
  c(t, 0, .16, 0, .9, .08, 1.7, INK); c(t, 0, .34, -.34, .6, .12, .5, '#3a3644'); c(t, 0, .62, -.56, .6, .5, .12, '#3a3644', -.2); t.add(new THREE.TorusGeometry(.17, .035, 8, 20), 0, .72, .3, INK, 1, 1, 1, 0, -.6); c(t, 0, .52, .42, .06, .4, .06, '#8a96a8', -.6); t.add(new THREE.CylinderGeometry(.06, .08, .5, 10).rotateX(PI / 2), .3, .46, -1, '#8a96a8'); for (const z of [1.1, -1.02]) t.add(new THREE.CapsuleGeometry(.08, z > 0 ? .8 : 1, 4, 10).rotateZ(PI / 2), 0, .26, z, '#ffc53d'); e.add(new THREE.SphereGeometry(.08, 10, 8), .24, .34, 1.12, '#fffbe0').add(new THREE.SphereGeometry(.08, 10, 8), -.24, .34, 1.12, '#fffbe0'); return [p.build(), t.build(), e.build()];
}
