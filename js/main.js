// Act Natural: rendering, input, world setup and UI. Gameplay lives in play.js, story in missions.js.
import * as THREE from 'three';
import { landGrid, LAND, ROADS, skiW } from './terrain.js';
import { setupWorld } from './world.js';
import { JOBS } from './jobs.js';
import { PLACE, setupPlaces } from './biz.js';
import { setupHomes, saleSigns, homeList, owned } from './homes.js';
import './more.js';
import { putGoose } from './tales.js';
import { nessieGeo } from './beasts.js';
import { tidyDress } from './clothes.js';
import { openWardrobe } from './wardrobe.js';
import { buildOutside } from './outside.js';
import { buildSki , yetiMesh } from './ski.js';
import { buildKart, parkKarts } from './kart.js';
import { buildFair } from './fair.js';
import { afterDraw, albumPage, snap } from './photo.js';
import { crew, crewDraw, openCrew, rideCar } from './crew.js';
import { X, WATER, MAP, DNAME, addBox, baseH, groundH, grid, Geo, buildCity, makeMats, mats, spots } from './city.js';
import { G } from './state.js';
import { HEROES, hero, heroName, tr } from './heroes.js';
import { makeHero, animGator, FITS, PROPS, makeCart, foodGeo, duckGeo, critterGeo, warmCars, makeMo, initMats, M } from './models.js';
import { initAudio, S as SFX, snd, mute, engine, siren } from './audio.js';
import { Ink, toon } from './toon.js';
import { Crowd, CAST } from './people.js';
import { STORIES } from './missions.js';
import * as play from './play.js';
import { openPack } from './items.js';
import { chatInit, chatDraw, openChat, closeChat } from './chat.js';
import { folkClosed, talkKey } from './folk.js';
import { pcTick, pcKey, pcInit } from './pc.js';
import { buildFronts, drawFronts } from './fronts.js';
import { lairWings } from './lair.js';
import * as fun from './fun.js';
import * as pets from './pets.js';

export const $ = s => document.querySelector(s);
const { sin, cos, abs, min, max, hypot, exp, PI, random, floor, atan2 } = Math;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; }, damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), PK = a => a[floor(random() * a.length)], rr = (a, b) => a + random() * (b - a);
const tick = () => new Promise(r => setTimeout(r, 0));

/* ---------- state ---------- */
export { G };
export const P = G.P = { x: -64, y: .2, z: 88, vx: 0, vz: 0, vy: 0, h: 0, t: 0, energy: 1, whip: 0, on: true, car: null, air: 0, stun: 0, net: 0 };
const KEY = 'slappy-save-1';
export const save = G.save = () => { if (G.wiped) return; try { localStorage.setItem(KEY, JSON.stringify({ coins: G.coins, en: +P.energy.toFixed(2), fridge: G.fridge, ate: G.ate, rode: G.rode, hi2: G.hi2, snacks: G.snacks, owned: G.owned, fit: G.fit, ducks: G.ducks, done: G.done, peels: G.peels, safe: G.safe, shoes: G.shoes, mail: G.mail, loan: G.loan, shifts: G.shifts, earned: G.earned, escaped: G.escaped, arrests: G.arrests, flown: G.flown, peak: G.peak, cap: G.cap, home: G.home, dress: G.dress, homes: G.homes, belt: G.belt, bowl: G.bowl, tower: G.tower, aplus: G.aplus, strikes: G.strikes, gave: G.gave, pcb: G.pcb, days: G.days, goose: G.goose, luck: G.luck,  tenscoop: G.tenscoop, one: G.one, dug2: G.dug2, fish: G.fish, holes: G.holes, dug: G.dug, fares: G.fares, best: G.best, visited: G.visited, dig: G.dig, drove: G.drove, prog: G.prog, skiTip: G.skiTip, slalom: G.slalom, trick: G.trick, topSki: G.topSki, lifted: G.lifted, metYeti: G.metYeti, yeti: G.yeti, roofed: G.roofed, tipCone: G.tipCone, tix: G.tix, fair: G.fair, wheeled: G.wheeled, kart: G.kart, kartWins: G.kartWins, album: G.album, told: G.told, hero: G.hero, names: G.names, bar: G.bar, usual: G.usual, punch: G.punch, chat: G.chat, pets: G.pets, pet: G.pet, hats: G.hats, barked: G.barked, fetched: G.fetched })); } catch { } };
const loadSave = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { Object.assign(G, s); if (s.en !== undefined) P.energy = s.en; G.dress = tidyDress(G.dress); if (!FITS[G.fit]) G.fit = 'hoodie'; if (G.cap < 10) G.cap = 10; else if (G.cap === 12) G.cap = 20; } } catch { } };

/* ---------- renderer ---------- */
const R = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, alpha: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping;
export const ink = new Ink(R);
export const scene = G.scene = new THREE.Scene(), cam = G.cam = new THREE.PerspectiveCamera(58, 1, .3, 1600);
const sun = new THREE.DirectionalLight('#fff1d8', 3), hemi = new THREE.HemisphereLight('#bfe3ff', '#a08c72', 1.1); scene.add(sun, sun.target, hemi);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 420 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 1.8;
scene.fog = new THREE.Fog('#bfe0f0', 180, 900);
let dpr = min(devicePixelRatio || 1, 1.75);
const resize = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', resize);

/* ---------- sky and time of day ---------- */
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() }, t: { value: 0 }, nt: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunD,sunC;uniform float t,nt;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));float sd=max(dot(v,sunD),0.);c+=sunC*(pow(sd,700.)*3.+pow(sd,12.)*.22);
if(v.y>.015){vec2 p=v.xz/(v.y+.16)*1.25+t*.004;float q=fb(p),q2=fb(p+sunD.xz*.16);float m=smoothstep(.555,.575,q)*smoothstep(.03,.05,v.y);
vec3 cl=mix(vec3(1.),mix(hor,vec3(.72,.78,.88),.6),smoothstep(.6,.615,q2));cl=mix(cl*mix(vec3(1.),sunC,.25),top*1.9+.03,nt);c=mix(c,cl,m);
vec2 g=floor(v.xz/(v.y+.3)*170.);c+=step(.9972,h(g))*nt*(1.-m)*h(g+3.);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; scene.add(sky);
const KF = [ // time, zenith, horizon, sun colour, sun, ambient, exposure
  [0, '#070d2b', '#1b2850', '#8fb0ff', .55, .75, 1.15], [.2, '#0e1a44', '#3d3a6b', '#8fb0ff', .5, .75, 1.12], [.26, '#3f6fb8', '#ffb27a', '#ffb06a', 1.6, .9, 1.05], [.33, '#2f8fe0', '#c9ebf7', '#fff0d2', 3.1, 1.15, 1], [.5, '#1f82dc', '#bfe6f6', '#fff6e6', 3.4, 1.2, 1], [.68, '#2c86d6', '#d6e9ea', '#ffe9c2', 3.2, 1.1, 1], [.77, '#4b5fae', '#ff9f63', '#ff9a4f', 2.1, .9, 1.06], [.83, '#16204f', '#6d4a7c', '#a9b8ff', .6, .8, 1.12], [1, '#070d2b', '#1b2850', '#8fb0ff', .55, .75, 1.15]
].map(k => [k[0], new THREE.Color(k[1]), new THREE.Color(k[2]), new THREE.Color(k[3]), k[4], k[5], k[6]]);
const dark = new THREE.Color('#17323a'), sd = new THREE.Vector3(), white = new THREE.Color('#fff'); export let nightV = 0;
function setSky(px, pz) {
  const t = G.day % 1; let i = 0; while (KF[i + 1][0] < t) i++; const a = KF[i], b = KF[i + 1], q = (t - a[0]) / (b[0] - a[0]), L = (x, y) => x + (y - x) * q;
  skyU.top.value.copy(a[1]).lerp(b[1], q); skyU.hor.value.copy(a[2]).lerp(b[2], q); sun.color.copy(a[3]).lerp(b[3], q); sun.intensity = L(a[4], b[4]) * .9; hemi.intensity = L(a[5], b[5]) * (1.55 + nightV * .5); R.toneMappingExposure = L(a[6], b[6]) * .93;
  let an = (t - .25) / .54; if (!(an > 0 && an < 1)) an = .35; sd.set(cos(an * PI) * .8, max(.3, sin(an * PI) * .95), .52).normalize(); skyU.sunD.value.copy(sd); skyU.sunC.value.copy(sun.color);
  nightV = t < .27 ? 1 - clamp((t - .22) / .05, 0, 1) : clamp((t - .76) / .06, 0, 1); skyU.nt.value = nightV; skyU.t.value = G.t;
  scene.fog.color.copy(skyU.hor.value).lerp(skyU.top.value, .12); hemi.color.copy(skyU.top.value).lerp(white, .72); hemi.groundColor.set('#c4ab8c').multiplyScalar(1 - nightV * .6); 
  if (gfx.far) gfx.far.color.copy(skyU.hor.value).lerp(skyU.top.value, .34).multiplyScalar(.86);
  for (const k of ['brick', 'stucco', 'office', 'glass', 'shop']) mats[k].emissiveIntensity = nightV * (k === 'shop' ? 1.5 : .95);
  mats.sign.emissiveIntensity = .1 + nightV * .8; mats.bill.emissiveIntensity = .1 + nightV * .75; mats.pool.opacity = nightV * .75; mats.bulb.color.set(nightV > .3 ? '#fff0c4' : '#e9e6da');
  const s = 124 / 2048, sx = Math.round(px / s) * s, sz = Math.round(pz / s) * s; sun.target.position.set(sx, 0, sz); sun.position.set(sx + sd.x * 200, sd.y * 200, sz + sd.z * 200);
}

/* ---------- boot ---------- */
export let gator, crowd, water, lair, mo, marker, city, wheelG; export const portraits = {}, gfx = {}, LX = 1000;
export { R };
export const cars = G.cars = [], carts = G.carts = [], props = G.props = [], ducks = [];
const step1 = (p, t) => { $('#lt').textContent = t; $('#bar i').style.width = p + '%'; return tick(); };
async function boot() {
  loadSave(); saleSigns(); if (G.goose) putGoose(city); resize(); chatInit(); pcInit();
  await Promise.race([Promise.all([document.fonts.load('60px Shrikhand'), document.fonts.load('600 40px Lexend')]).catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
  await step1(15, 'Painting storefronts'); makeMats(); initMats();
  await step1(40, 'Stacking skyscrapers'); city = buildCity(scene);
  { const d = spots.doors.find(d => d.name === 'Tale Waggers Books' && d.z > 100) || spots.doors.find(d => d.kind === 'shop'); d.kind = 'pets'; d.name = 'Paws & Claws'; spots.petshop = { x: d.x, z: d.z + d.nz * 1.5 }; const g = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 1.25), new THREE.MeshBasicMaterial({ map: petSign() })); g.position.set(d.x - d.nx * .75, 4.97, d.z - d.nz * .72); g.rotation.y = atan2(d.nx, d.nz); city.add ? city.add(g) : scene.add(g); }
  { const q = setupWorld(); city.add(...q, ...setupPlaces()); setupHomes(city); buildFronts(city); buildOutside(city); buildSki(city); buildKart(city); buildFair(city); }
  await step1(65, 'Filling the harbor'); buildWater(); buildSkyline();
  await step1(72, 'Inflating the cars'); warmCars(); await step1(82, 'Waking up the city'); buildProps(); buildCarts(); buildLair(); lairWings(lair); buildMisc();
  crowd = G.crowd = new Crowd(scene, 110); setHero(G.hero || G.look, 1);
  await step1(90, 'Tailoring disguises'); shoot(); bigMapArt();
  await step1(100, 'Ready'); setSky(0, 0); G.state = 'title'; for (let i = 0; i < 40; i++) play.spawnPed(true); for (let i = 0; i < 24; i++) play.spawnTraffic(true); play.boats(); parkKarts();
  $('#title').classList.remove('hide'); if (crew.invited) $('#crewt').textContent = 'Join your friend'; requestAnimationFrame(loop); const l = $('#load'); setTimeout(() => { l.style.opacity = 0; setTimeout(() => l.remove(), 500); }, 150);
}
function petSign() { const c = document.createElement('canvas'); c.width = 1024; c.height = 204; const g = c.getContext('2d'); g.fillStyle = '#ff7ab0'; g.fillRect(0, 0, 1024, 204); g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(16, 16, 992, 172); g.fillStyle = '#fff'; g.font = '98px Shrikhand, Georgia'; g.textAlign = 'center'; g.fillText('Paws & Claws', 512, 136); for (const x of [86, 938]) { for (const [a, b, r] of [[0, 14, 25], [-31, -14, 12], [-11, -30, 13], [12, -30, 13], [32, -13, 12]]) { g.beginPath(); g.arc(x + a, 104 + b, r, 0, 7); g.fill(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function setHero(k, first) { if (!first && gator && gator.kind === k) return; if (gator) gator.root.parent?.remove(gator.root); gator = G.gator = makeHero(k); gator.wear(G.fit, G.dress); gator.root.scale.set(...gator.HX.size); gator.root.position.set(P.x, P.y, P.z); scene.add(gator.root); for (const f in FITS) { delete portraits[f]; delete portraits['h_' + f]; } titleText(); }
function titleText() { $('#tag').textContent = tr('The city says sewer gators are a myth. Willie would like to keep it that way.'); }
function buildWater() {
  const wm = toon({ color: '#1fb0d0' }, s => { s.uniforms.wt = skyU.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wp;uniform float wt;
vec2 wh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float wv(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(wt*.9+6.28*wh(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}`).replace('#include <color_fragment>', `float fd=1.-smoothstep(40.,190.,length(wp-cameraPosition));float ln=1.-smoothstep(.03,.07,wv(wp.xz*.17+sin(wp.zx*.3+wt*.5)*.22));float sh=smoothstep(.0,.03,.22-wv(wp.xz*.11+4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.38,.56),sh*.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.96,1.),ln*.5*fd);`); }); wm.customProgramCacheKey = () => 'water';
  water = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-PI / 2), wm); water.position.y = WATER; water.receiveShadow = true; scene.add(water); const w2 = new THREE.Mesh(new THREE.CircleGeometry(12, 36).rotateX(-PI / 2), wm), w3 = new THREE.Mesh(new THREE.CircleGeometry(5.1, 30).rotateX(-PI / 2), wm); w2.scale.set(1.15, 1, .9); w2.position.set(...spots.pond); w3.position.set(...spots.fountain); w2.receiveShadow = w3.receiveShadow = true; scene.add(w2, w3);
}
function buildSkyline() {
  const g = new Geo(), q = new Geo(); for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283 + rr(-.02, .02), r = rr(1000, 1090), h = rr(25, 80) + (sin(a * 3) > .3 ? rr(20, 130) : 0); if (cos(a) < -.45) continue; if (sin(a) > .35) { if (i % 3) continue; q.add(new THREE.SphereGeometry(1, 12, 8), cos(a) * r, -20, sin(a) * r, PK(['#c3dcc0', '#b5d3b8', '#cfe3c0']), rr(60, 130), rr(35, 80), rr(60, 130)); } else g.box(cos(a) * r, -2, sin(a) * r, rr(22, 44), h, rr(22, 44), PK(['#e4e9ee', '#d5dde4', '#ffffff', '#ece6df'])); }
  gfx.far = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); gfx.fars = [new THREE.Mesh(g.build(), gfx.far), new THREE.Mesh(q.build(), gfx.far)]; scene.add(...gfx.fars);
}
export const PM = {}, pgrid = {};
const _o = new THREE.Object3D(), _m = new THREE.Matrix4();
export function setProp(p) { _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.rx, p.ry, p.rz); _o.scale.setScalar(1); _o.updateMatrix(); (p.m ||= new THREE.Matrix4()).copy(_o.matrix); propT = 0; }
let propT = 0; function drawProps(dt) { if ((propT -= dt) > 0) return; propT = .35; for (const t in PM) PM[t].count = 0; for (const p of props) { if ((p.x - cam.position.x) ** 2 + (p.z - cam.position.z) ** 2 > 12100) continue; const m = PM[p.t]; m.setMatrixAt(m.count++, p.m); } for (const t in PM) PM[t].instanceMatrix.needsUpdate = true; }
function buildProps() {
  const by = {}; spots.props.forEach(p => (by[p.t] ||= []).push(p));
  for (const t in by) { const a = new Geo(); PROPS[t].g(a); const m = new THREE.InstancedMesh(a.build(), mats.plain, by[t].length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); PM[t] = m; by[t].forEach((p, i) => { const q = { ...p, i, ox: p.x, oy: baseH(p.x, p.z), oz: p.z, st: 0, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, wx: 0, wz: 0, D: PROPS[t] }; q.y = q.oy; props.push(q); setProp(q); (pgrid[floor(q.x / 24) * 1000 + floor(q.z / 24)] ||= []).push(q); }); }
}
function buildCarts() {
  for (const c of spots.carts) { const k = c.k === 'N' ? 'noodles' : PK(['hotdog', 'icecream', 'pretzel', 'donut', 'hotdog']), m = new THREE.Mesh(makeCart(k).build(), mats.plain), f = c.ry + PI; m.castShadow = m.receiveShadow = true; m.position.set(c.x, .15, c.z); m.rotation.y = f; scene.add(m); carts.push({ ...c, k, m, f, cd: 0, v: null, vx: c.x + cos(f) * 1.7, vz: c.z - sin(f) * 1.7, tm: rr(0, 5), away: false }); }
}
export function brickFront(a, x0, w, z) { const uv = [0, 0, 1, 0, 1, 1, 0, 1], q = (x, y, ww, h, c, o) => a.quad([x0 + x + ww / 2, y, z - o], [x0 + x - ww / 2, y, z - o], [x0 + x - ww / 2, y + h, z - o], [x0 + x + ww / 2, y + h, z - o], uv, c); q(0, 0, w, 5, '#4d655f', 0); for (let y = 0; y < 9; y++) for (let i = 0; i < w / 1.1; i++) q((i + .5 + (y % 2) * .5) * 1.1 - w / 2, y * .55, 1.06, .51, PK(['#6f8f86', '#7d9c90', '#66857f', '#86a598']), .02); for (let i = 0; i < w / 6; i++) { const x = -w / 2 + 3 + i * 6; q(x, 1.3, 2.6, 1.9, '#d9a441', .05); q(x, 1.42, 2.36, 1.66, ['#ff8a6a', '#8fd8ee', '#ffd98a', '#c9b0ff', '#a7dfd6'][i % 5], .08); q(x, 1.7, .9, .9, ['#fff4e0', '#ffd23f', '#6cc04a', '#e8384f'][i % 4], .1); } a.quad([x0 - w / 2, 4.95, -z], [x0 + w / 2, 4.95, -z], [x0 + w / 2, 4.95, z], [x0 - w / 2, 4.95, z], uv, '#3f5a56'); for (let i = 0; i < 4; i++) a.add(new THREE.CylinderGeometry(.16, .16, w, 12).rotateZ(PI / 2), x0, 4.6 - (i % 2) * .5, -z + 1.2 + i * .2 * (i % 2), ['#e2904a', '#8a96a8', '#5a8a80', '#c9743a'][i]); }
function buildLair() {
  const a = new Geo(), n = new Geo(); lair = new THREE.Group(); const br = ['#6f8f86', '#7d9c90', '#66857f', '#86a598'];
  a.box(LX, -.3, 0, 26, .3, 18, '#8a9a8c'); for (let x = -12; x < 13; x += 2) for (let z = -8; z < 9; z += 2) a.box(LX + x + .5, 0, z + .5, 1.92, .02 + random() * .015, 1.92, PK(['#a9b3a0', '#9ba796', '#b3bba8']));
  a.box(LX, .03, 1.4, 9, .02, 6, '#d8553f'); a.box(LX, .045, 1.4, 8.2, .02, 5.2, '#ffd98a'); a.box(LX, .06, 1.4, 6.8, .02, 3.8, '#1f8a86');
  const wall = (x, z, w, d) => { const k = max(w, d), hz = w > d; for (let y = 0; y < 9; y++) for (let i = 0; i < k / 1.1; i++) { const o = (i + .5 + (y % 2) * .5) * 1.1 - k / 2; if (o > k / 2 - .2) continue; a.box(LX + x + (hz ? o : 0), y * .55, z + (hz ? 0 : o), hz ? 1.06 : .6, .51, hz ? .6 : 1.06, PK(br)); } a.box(LX + x, 0, z, hz ? w : .5, 4.95, hz ? .5 : d, '#4d655f'); addBox(LX + x, z, hz ? w : .6, hz ? .6 : d, 0, 5); };
  wall(0, -8.7, 26, .5); for (const q of [-1, 1]) { wall(q * 12.7, -1.5, .5, 14.4); wall(q * 12.7, 8.4, .5, 1.2); a.box(LX + q * 12.7, 2.9, 6.75, .6, 2.05, 2.2, '#6f8f86'); for (const z of [5.66, 7.84]) a.box(LX + q * 12.7, 0, z, .8, 2.9, .2, '#ffb648'); a.box(LX + q * 12.7, 2.85, 6.75, .8, .22, 2.4, '#ffb648'); } addBox(LX, 9.2, 26, .6, 0, 5, { soft: 0, thin: 1 });
  a.add(new THREE.TorusGeometry(1.7, .3, 10, 30), LX - 9, 1.8, -8.3, '#4a5a58'); a.add(new THREE.CircleGeometry(1.6, 28), LX - 9, 1.8, -8.32, '#12201f'); for (let y = 0; y < 9; y++) a.box(LX - 9, .3 + y * .5, -7.9, 1.1, .07, .07, '#ffb648'); for (const s of [-.55, .55]) a.box(LX - 9 + s, 0, -7.9, .08, 4.9, .08, '#ffb648');
  const sofa = new Geo(); sofa.box(0, .15, 0, 3.4, .5, 1.3, '#7b3fe4'); sofa.box(0, .6, -.55, 3.4, .75, .35, '#8a52ee'); for (const s of [-1, 1]) sofa.box(s * 1.75, .15, 0, .35, .85, 1.35, '#6a33cc'); for (const s of [-.8, .8]) sofa.box(s, .62, .08, 1.5, .18, 1, '#9b69f4'); a.add(sofa.build(), LX, 0, 5.2, null, 1, 1, 1, PI); addBox(LX, 5.2, 3.8, 1.4, 0, .75);
  a.box(LX, 0, -2.5, 2.6, .7, .8, '#b5764a'); a.box(LX, .75, -2.6, 2.2, 1.35, .2, '#1b2226'); n.box(LX, .85, -2.5, 2, 1.12, .06, '#6fe0e8'); addBox(LX, -2.5, 2.6, .9, 0, 2.1);
  a.box(LX + 9.8, 0, -5.8, 3.4, .5, 4.4, '#8a5a34'); a.box(LX + 9.8, .5, -5.8, 3.2, .3, 4.2, '#fff6e6'); a.box(LX + 9.8, .62, -5, 3.3, .25, 2.7, '#ff6b4a'); a.box(LX + 9.8, .8, -7.3, 1.8, .25, .8, '#fff'); addBox(LX + 9.8, -5.8, 3.4, 4.4, 0, .85);
  a.box(LX + 11.9, 0, 2.5, .6, 3.6, 5, '#a8643a'); for (const z of [0, 5]) a.box(LX + 11.4, 0, z, 1.4, 3.6, .15, '#a8643a'); a.box(LX + 11.4, 3.5, 2.5, 1.4, .15, 5.1, '#a8643a'); Object.values(FITS).slice(0, 7).forEach((F, i) => { a.box(LX + 11.2, 1.3, .6 + i * .63, .55, 1.45, .3, F.top); a.box(LX + 11.2, 2.7, .6 + i * .63, .3, .12, .06, '#ddd'); }); a.box(LX + 11.2, 2.85, 2.5, .06, .06, 4.8, '#ddd'); addBox(LX + 11.5, 2.5, 1.5, 5.1, 0, 3.6);
  a.box(LX - 11.8, 0, -1, 1, 1, 5, '#c98d5a'); a.box(LX - 11.8, 1, -1, 1.1, .1, 5.1, '#eef2f3'); addBox(LX - 11.7, -1, 1.4, 5.2, 0, 1.1); a.add(new THREE.CylinderGeometry(.45, .4, .6, 18), LX - 11.7, 1.4, -2, '#59646c'); n.add(new THREE.SphereGeometry(.4, 14, 8), LX - 11.7, 1.68, -2, '#ff9a3d', 1, .3, 1);
  { const x = LX - 11.7, z = 3.6; a.box(x, 0, z, 1.3, 1.5, 1.5, '#5a6b86'); a.box(x + .68, .16, z, .12, 1.16, 1.2, '#7488a8'); a.add(new THREE.TorusGeometry(.22, .055, 8, 20).rotateY(PI / 2), x + .8, .78, z - .1, '#ffd04a'); a.add(new THREE.CylinderGeometry(.07, .07, .16, 10).rotateZ(PI / 2), x + .78, .78, z - .1, '#ffd04a'); a.box(x + .76, .5, z + .4, .1, .5, .1, '#dfe6ee'); a.box(x, 1.5, z, .5, .3, .4, '#ff8fb4'); addBox(x, z, 1.5, 1.6, 0, 1.6); }
  for (let r = 0; r < 4; r++) a.box(LX + 4.5, .9 + r * .95, -8.15, 6.4, .1, .7, '#b5764a'); spots.shelf = [LX + 1.9, 1, -8.05];
  for (let i = 0; i < 26; i++) { const t = i / 25; n.add(new THREE.SphereGeometry(.1, 8, 6), LX - 12 + t * 24, 4.9 - sin((t * 3 % 1) * PI) * .6, -8.1, PK(['#ffd84d', '#ff7aa0', '#7ff0e0', '#ffb060'])); }
  n.box(LX - 3.6, 2.9, -8.32, 4.4, 1.2, .05, '#ff5b8a'); a.box(LX - 3.6, 3, -8.3, 4.2, 1, .06, '#2a1a3a');
  const t = document.createElement('canvas'); t.width = 512; t.height = 128; const g = t.getContext('2d'); g.font = '74px Shrikhand, Georgia'; g.fillStyle = '#ffe98a'; g.textAlign = 'center'; g.fillText('home sewer', 256, 88); const tx = new THREE.CanvasTexture(t); tx.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); sg.position.set(LX - 3.6, 3.5, -8.2);
  brickFront(n, LX, 26, 9); const m1 = new THREE.Mesh(a.build(), mats.plain); m1.castShadow = m1.receiveShadow = true; mo = makeMo(); mo.position.set(LX - 6.5, 0, -3); mo.scale.setScalar(1.15); mo.rotation.y = .5; lair.add(m1, new THREE.Mesh(n.build(), mats.neon), sg, mo); lair.userData.ducks = new THREE.Group(); lair.add(lair.userData.ducks); scene.add(lair); lair.visible = false;
}
export function shelfDucks() { const g = lair.userData.ducks; g.clear(); G.ducks.forEach((_, i) => { const m = new THREE.Mesh(gfx.duck, M.char); m.scale.setScalar(.75); m.position.set(spots.shelf[0] + (i % 5) * 1.25, spots.shelf[1] + floor(i / 5) * .95, spots.shelf[2]); g.add(m); }); }
const critter = i => { const m = new THREE.Mesh(critterGeo(i), M.char); m.castShadow = true; return m; };
function buildMisc() {
  gfx.duck = duckGeo();
  spots.ducks.forEach((d, i) => { if (G.ducks.includes(i)) return; const m = new THREE.Mesh(gfx.duck, M.char); m.castShadow = true; m.position.set(...d); m.scale.setScalar(1.3); scene.add(m); ducks.push({ m, i, x: d[0], y: d[1], z: d[2] }); });
  const mk = new THREE.Group(), cy = new THREE.CylinderGeometry(1.7, 1.7, 9, 32, 1, true).translate(0, 4.5, 0), cl = new Float32Array(cy.attributes.position.count * 3); for (let i = 0; i < cl.length / 3; i++) cl.fill(cy.attributes.position.getY(i) > 4 ? 0 : 1, i * 3, i * 3 + 3); cy.setAttribute('color', new THREE.BufferAttribute(cl, 3)); mk.add(new THREE.Mesh(cy, new THREE.MeshBasicMaterial({ color: '#ff9a2e', vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }))); const ar = new THREE.Mesh(new THREE.OctahedronGeometry(.5), new THREE.MeshBasicMaterial({ color: '#ffc93d', fog: false })); mk.add(ar); mk.userData.a = ar; scene.add(mk); mk.visible = false; marker = mk;
  wheelG = new THREE.Group(); const w = new Geo(), rad = 13; w.add(new THREE.TorusGeometry(rad, .22, 8, 60), 0, 0, 1.3, '#fff').add(new THREE.TorusGeometry(rad, .22, 8, 60), 0, 0, -1.3, '#fff').add(new THREE.CylinderGeometry(.7, .7, 3.6, 18).rotateX(PI / 2), 0, 0, 0, '#ff5b3a'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; for (const z of [-1.3, 1.3]) w.add(new THREE.CylinderGeometry(.08, .08, rad, 6), sin(a) * rad / 2, cos(a) * rad / 2, z, '#ffd9b0', 1, 1, 1, 0, 0, -a); } const wm = new THREE.Mesh(w.build(), mats.plain); wm.castShadow = true; wheelG.add(wm); wheelG.userData.c = [];
  for (let i = 0; i < 14; i++) { const a = new Geo(), c = ['#ff5b3a', '#ffc93d', '#2ba7a0', '#e8628a', '#5b7fd1'][i % 5]; a.add(new THREE.CylinderGeometry(1.1, .8, 1.1, 14), 0, -1.7, 0, c).add(new THREE.ConeGeometry(1.35, .7, 14), 0, -.2, 0, '#fff').add(new THREE.CylinderGeometry(.05, .05, 1.4, 5), 0, -.7, 0, '#666'); const m = new THREE.Mesh(a.build(), mats.plain); m.castShadow = true; wheelG.add(m); wheelG.userData.c.push(m); }
  const [wx, wy, wz] = spots.wheel; wheelG.position.set(wx, wy + 15.5, wz); scene.add(wheelG); const l = new Geo(); for (const z of [-2.1, 2.1]) for (const s of [-1, 1]) l.add(new THREE.CylinderGeometry(.25, .35, 16.6, 8), wx + s * 2.9, wy + 7.8, wz + z, '#2b5f8a', 1, 1, 1, 0, 0, s * .36); const lm = new THREE.Mesh(l.build(), mats.plain); lm.castShadow = true; scene.add(lm); addBox(wx, wz, 6, 5, 0, 2.2);
  const im = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.setColorAt(0, white); q.frustumCulled = false; q.count = 0; scene.add(q); return q; };
  gfx.sig = im(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial(), spots.lights.length); gfx.sig.count = spots.lights.length; spots.lights.forEach((s, i) => { _m.makeTranslation(s[0], s[1], s[2]); gfx.sig.setMatrixAt(i, _m); });
  gfx.pt = im(new THREE.IcosahedronGeometry(1, 2), toon({}), 500); gfx.coin = im(new THREE.CylinderGeometry(.2, .2, .05, 20).rotateX(PI / 2), M.gold, 60);
  gfx.plunger = new THREE.Mesh(new Geo().add(new THREE.CylinderGeometry(.04, .04, .9, 12), 0, .7, 0, '#ffd23f').add(new THREE.SphereGeometry(.22, 20, 10, 0, 6.3, 0, PI / 2), 0, .05, 0, '#ffd23f', 1, 1.15, 1).build(), M.gold); gfx.plunger.position.set(...spots.plunger); gfx.plunger.scale.setScalar(1.3); gfx.plunger.castShadow = true; scene.add(gfx.plunger);
  G.cages = spots.cages.map(([x, z], i) => { const c = new Geo(); c.box(x, .15, z, 1.8, .12, 1.8, '#4a5560'); c.box(x, 1.75, z, 1.8, .12, 1.8, '#ff7a3d'); for (let q = -4; q <= 4; q++) for (const s of [-1, 1]) { c.box(x + q * .21, .2, z + s * .85, .05, 1.6, .05, '#8d969c'); c.box(x + s * .85, .2, z + q * .21, .05, 1.6, .05, '#8d969c'); } const m = new THREE.Mesh(c.build(), mats.metal), cr = critter(i); m.castShadow = true; cr.position.set(x, .27, z); scene.add(m, cr); return { x, z, m, cr, b: addBox(x, z, 1.8, 1.8, 0, 1.85), open: false }; });
  gfx.blob = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#07232b', transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); scene.add(gfx.blob);
  const u = new Geo(); for (let i = 0; i < 8; i++) { const q = new THREE.ConeGeometry(1.05, .5, 1, 1, true, i / 8 * 6.283, 6.283 / 8); u.add(q, 0, 0, 0, i % 2 ? '#fff' : '#ff5b3a'); u.add(q.clone().scale(-1, 1, 1), 0, -.01, 0, i % 2 ? '#fff' : '#ff5b3a'); } u.add(new THREE.CylinderGeometry(.02, .02, 1, 6), 0, -.35, 0, '#5a3220'); gfx.umb = new THREE.Mesh(u.build(), mats.plain); gfx.umb.visible = false; scene.add(gfx.umb);
  { const w = new Geo(); for (let i = 0; i < 4; i++) w.add(new THREE.BoxGeometry(.5, 3, .08).translate(0, 1.7, 0), 0, 0, 0, i % 2 ? '#fff' : '#ffd23f', 1, 1, 1, 0, 0, i * PI / 2); gfx.blades = new THREE.Mesh(w.build(), mats.plain); gfx.blades.position.set(...spots.mill); gfx.blades.castShadow = true; scene.add(gfx.blades); }
  const pl = new Geo(); for (let q = 0; q < 4; q++) pl.add(new THREE.CapsuleGeometry(.05, .26, 3, 8), cos(q * 1.57) * .16, 0, sin(q * 1.57) * .16, '#ffd84d', 1.5, 1, .5, -q * 1.57 + 1.57, 1.25); gfx.peel = pl.build();
}
/* portraits and outfit thumbnails come from the real models */
function shoot() {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(28, .9, .5, 40), W = 360, H = 400;  const k = new THREE.DirectionalLight('#fff2dc', 3), b = new THREE.DirectionalLight('#8fd8ff', .7); k.position.set(2, 3, 4); b.position.set(-3, 2, -3); s.add(k, b, new THREE.HemisphereLight('#fff', '#d8c0a8', 2));
  const snap = () => { ink.render(s, c, 1); const q = document.createElement('canvas'); q.width = W; q.height = H; q.getContext('2d').drawImage(R.domElement, 0, 0); return q.toDataURL(); }; s.background = null; const begin = () => { R.setPixelRatio(1); R.setSize(W, H, false); R.toneMappingExposure = 1; R.setClearColor('#000', 0); }, end = () => { R.setClearColor('#000', 1); resize(); };
  let g = null; const face = new Map(); portraits.faceOf = k => { if (!face.has(k)) { const h = makeHero(k); begin(); s.add(h.root); h.wear('hoodie'); h.root.scale.set(...h.HX.size); h.root.rotation.y = -.4; for (let i = 0; i < 30; i++) animGator(h, { v: 0, t: 0 }, .03); h.bl = 2; h.root.updateMatrixWorld(true); c.position.set(0, 1.35, 5.5); c.lookAt(0, 1.14, 0); face.set(k, snap()); s.remove(h.root); end(); } return face.get(k); }; portraits.look = (f, D, slot, back) => { if (!g || g.kind !== (G.hero || G.look)) g = makeHero(G.hero || G.look); const z = g.HX.size[1]; g.root.scale.set(...g.HX.size); begin(); s.add(g.root); g.root.rotation.y = back ? 2.55 : slot === 'eyes' ? -.2 : -.45; g.wear(f, D); for (let i = 0; i < 30; i++) animGator(g, { v: 0, t: 0 }, .03); g.bl = 2; g.root.updateMatrixWorld(true); const [y, d] = { hat: [2.02, 3.3], eyes: [1.88, 2.7], neck: [1.12, 2.7], leg: [.62, 3], shoe: [.3, 2.2], pack: [1.05, 3.1] }[slot] || [1.24, 6.5]; c.position.set(0, (y + .18) * z, d * z); c.lookAt(0, y * z, 0); const u = snap(); s.remove(g.root); end(); return u; }; portraits.make = f => { if (portraits[f]) return; if (!g || g.kind !== (G.hero || G.look)) g = makeHero(G.hero || G.look); const z = g.HX.size; g.root.scale.set(...z); begin(); s.add(g.root); g.root.rotation.y = -.45; g.wear(f, f === G.fit ? G.dress : {}); for (let i = 0; i < 30; i++) animGator(g, { v: 0, t: 0 }, .03); g.bl = 2; g.root.updateMatrixWorld(true); c.position.set(0, 1.35 * z[1], 5.9 * z[1]); c.lookAt(0, 1.12 * z[1], 0); portraits[f] = snap(); c.position.set(0, 1.95 * z[1], 3.5 * z[1]); c.lookAt(0, 1.8 * z[1], .15); portraits['h_' + f] = snap(); s.remove(g.root); end(); }; begin(); portraits.make(G.fit); begin();
  portraits.pet = (k2, h) => { const id = 'pet_' + k2 + h; if (portraits[id]) return portraits[id]; const p = new pets.Pet(k2).into(s).hat(h), K2 = p.K; p.id = 1; p.h = -.55; p.wantSit = K2.sh || K2.duck ? 0 : 1; for (let i = 0; i < 40; i++) { p.id = 1; p.pose(.05, 0); } begin(); p.root.updateMatrixWorld(true); const y = K2.y * 1.15; c.position.set(0, y + .6, 2.15); c.lookAt(0, y + .15, 0); portraits[id] = snap(); p.drop(); end(); return portraits[id]; };
  portraits.item = q => { const h = new THREE.Group(); h.add(q); q.rotation.set(.25, -.5, 0); s.add(h); begin(); c.position.set(0, .12, 1.12); c.lookAt(0, 0, 0); const u = snap(); s.remove(h); end(); return u; };
  const m = makeMo(); s.add(m); m.rotation.y = -.35; c.position.set(0, 1.15, 3.6); c.lookAt(0, .85, 0); portraits.mo = snap(); s.remove(m); { const q = yetiMesh(); if (q) { q.position.set(0, 0, 0); q.rotation.set(0, -.35, 0); q.visible = true; s.add(q); c.position.set(0, 3, 5.6); c.lookAt(0, 2.7, 0); portraits.npc_yeti = snap(); s.remove(q); } const n = new THREE.Mesh(nessieGeo(), M.char); n.rotation.y = -.5; s.add(n); c.position.set(-.8, 3.2, 7.6); c.lookAt(-.8, 3, 0); portraits.npc_nessie = snap(); s.remove(n); }
  const cw = new Crowd(s, 4); for (const k2 in CAST) { const q = CAST[k2]; cw.add({ role: 'npc', ...q, y: 0, h: -.35, v: 0, st: 'post', bl: 9 }); cw.draw(0, { x: 0, z: 0 }); const y = (q.s || 1) * 1.04; const hh = /toque|tophat/.test(q.wr) ? .13 : /sunhat|police|afro|beanie/.test(q.wr) ? .06 : 0; c.position.set(0, 1.52 * y + hh, (1.72 + hh * 2.4) * (y < .9 ? .9 : 1)); c.lookAt(0, 1.43 * y + hh, 0); portraits['npc_' + k2] = snap(); cw.list.length = 0; } cw.draw(0, { x: 0, z: 0 });
  end();
}

/* ---------- input ---------- */
export const K = G.K = {}, J = { x: 0, y: 0 }; let camYaw = 0, camPitch = .22, camT = 0, dist = 5.2; G.setCam = (y, p) => { camYaw = y; camPitch = p ?? camPitch; camT = 0; }; export const yaw = () => camYaw;
const clearK = () => { for (const k in K) K[k] = 0; };
export function press(k) {
  if (G.state === 'mini') { fun.miniKey(k); return; }
  if (G.state === 'dialog') { const n = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (n && cur && cur.o) { choose(+n[1] - 1); return; } if (['KeyE', 'Space', 'Enter'].includes(k)) nextLine(); return; }
  if (G.state === 'menu' && k !== 'Escape' && (talkKey(k) || pcKey(k))) return; if (G.state === 'play' && ['Enter', 'NumpadEnter', 'KeyT'].includes(k)) { openChat(); return; }
  if (k === 'Escape' || k === 'KeyP') { G.state === 'play' ? openSheet('pause') : closeSheets(); return; } if (k === 'KeyM') { G.state === 'play' ? openMap() : closeSheets(); return; } if (k === 'KeyI' || k === 'Tab') { if (G.state === 'play') openPack(); else if (!$('#pack').classList.contains('hide')) closeSheets(); return; } if (G.state !== 'play') return; play.key(k);
}
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') { if (e.code === 'Enter') e.target.blur(); return; } if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && ['play', 'mini'].includes(G.state)) e.preventDefault(); if (G.state === 'play' && ['Enter', 'NumpadEnter', 'KeyT'].includes(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault(); if (e.repeat) return; if (e.target.tagName === 'BUTTON' && ['Space', 'Enter'].includes(e.code) && G.state !== 'play') return; K[e.code] = 1; press(e.code); }); addEventListener('keyup', e => { if (e.target.tagName === 'INPUT') return; K[e.code] = 0; }); addEventListener('blur', clearK);
let drag = null; const cvs = $('#c'), look = (dx, dy) => { camYaw -= dx * .0034; camPitch = clamp(camPitch + dy * .0026, -.35, 1.15); camT = G.t + 1.6; };
cvs.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } if (G.state !== 'play') return; document.activeElement?.blur?.();
  if (document.pointerLockElement === cvs || G.noLock) { if (e.button === 0) play.whip(); }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (!document.pointerLockElement && !G.noLock) try { const p = cvs.requestPointerLock(); p?.catch?.(() => { G.noLock = true; }); } catch { G.noLock = true; }
});
document.addEventListener('pointerlockerror', () => { G.noLock = true; });
addEventListener('pointermove', e => { if (document.pointerLockElement === cvs) { look(clamp(e.movementX, -120, 120), clamp(e.movementY, -120, 120)); return; } if (drag && drag.id === e.pointerId) { const k = e.pointerType === 'touch' ? 1.7 : 1.2; look((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY; } }); addEventListener('pointerup', e => { if (drag && drag.id === e.pointerId) drag = null; });
cvs.addEventListener('wheel', e => { dist = clamp(dist + e.deltaY * .004, 3.4, 9); }, { passive: true });
const joy = $('#joy'), jm = e => { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - 67) / 52, y = (e.clientY - r.top - 67) / 52; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } J.x = x; J.y = -y; joy.firstChild.style.transform = `translate(${x * 42}px,${y * 42}px)`; }; joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); jm(e); }); joy.addEventListener('pointermove', e => { if (joy.hasPointerCapture(e.pointerId)) jm(e); }); joy.addEventListener('lostpointercapture', () => { J.x = J.y = 0; joy.firstChild.style.transform = ''; });
document.querySelectorAll('#tb button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); K[b.dataset.k] = 1; press(b.dataset.k); }); b.addEventListener('lostpointercapture', () => { K[b.dataset.k] = 0; }); });
addEventListener('touchstart', () => { if (!G.touch) { G.touch = true; document.body.classList.add('tc'); if (G.state !== 'title') $('#touch').classList.remove('hide'); } }, { passive: true });
const pad = {}; export function gamepad(dt) {
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) { G.pad = null; return; } const d = v => abs(v) < .16 ? 0 : v; G.pad = { x: d(g.axes[0]), y: -d(g.axes[1]), lt: g.buttons[6]?.value || 0, rt: g.buttons[7]?.value || 0 }; const lx = d(g.axes[2]), ly = d(g.axes[3]); if (lx || ly) look(lx * 820 * dt, ly * 620 * dt);
  [['Space', 0], ['KeyC', 1], ['KeyE', 2], ['KeyF', 3], ['KeyQ', 5], ['KeyR', 4], ['KeyM', 8], ['Escape', 9], ['ShiftLeft', 10], ['KeyI', 12]].forEach(([k, i]) => { const v = !!g.buttons[i]?.pressed; if (v && !pad[i]) { K[k] = 1; press(k); } if (!v && pad[i]) K[k] = 0; pad[i] = v; });
}
export const axis = () => { const p = G.pad || { x: 0, y: 0 }; return [clamp((K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + J.x + p.x, -1, 1), clamp((K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + J.y + p.y, -1, 1)]; };

/* ---------- dialog, menus ---------- */
const el = { obj: $('#obj'), coins: $('#coins'), bag: $('#bag'), heat: $('#heat'), cov: $('#cov i'), covt: $('#covt'), covp: $('#covp'), en: $('#en i'), prompt: $('#prompt'), toast: $('#toast'), ban: $('#ban'), area: $('#area'), spd: $('#spd'), dlg: $('#dlg') };
el.heat.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 1.5l3 6.9 7.5.7-5.6 5 1.6 7.4L12 17.7l-6.5 3.8 1.6-7.4-5.6-5 7.5-.7z"/></svg>'.repeat(5);
export const toast = (t, r) => { const d = document.createElement('div'); d.textContent = tr(t); if (r) d.className = 'r'; el.toast.append(d); while (el.toast.children.length > 3) el.toast.firstChild.remove(); setTimeout(() => d.remove(), 2600); };
let bt; export const burst = (...a) => play.burst(...a);
export const banner = (t, s = '', d = 3200) => { el.ban.textContent = tr(t); const m = document.createElement('small'); m.textContent = tr(s); el.ban.append(m); el.ban.classList.remove('hide'); clearTimeout(bt); bt = setTimeout(() => el.ban.classList.add('hide'), d); };
let lines = []; export let cur = null; export const say = (...l) => { lines.push(...l); if (G.state === 'play') { G.state = 'dialog'; document.exitPointerLock?.(); nextLine(); } };
const WHO = { mo: 'Mo', me: 'Willie', brock: 'Captain Brock', chef: 'Chef Noodle', zip: 'Zip', dot: 'Dot', fluff: 'Baron Fluff', patty: 'Patty', mayor: 'Mayor Okafor', pickle: 'Mrs. Pickle', guest: 'Fancy Guest', marm: 'Miss Marmalade', barn: 'Captain Barnacle', vera: 'Velvet Vera', stan: 'Strike Stan', melody: 'Melody', sensei: 'Sensei Dan', hilda: 'Hilda', finn: 'Dr. Finn', yeti: 'Yeti', nessie: 'Penelope' }, dq = s => el.dlg.querySelector(s);
const showOpts = () => { const b = dq('.op'); if (!cur || !cur.o || b.children.length) return; cur.o.forEach((t, i) => { const q = document.createElement('button'), n = document.createElement('kbd'); n.textContent = i + 1; q.append(n, t); q.onpointerdown = e => { e.stopPropagation(); choose(i); }; b.append(q); }); };
function choose(i) { if (!cur || !cur.o || i >= cur.o.length) return; const f = cur.f; cur.n = cur.t.length; cur = null; SFX.ui(); const l = f && f(i); if (Array.isArray(l)) lines.unshift(...l); nextLine(); }
export function nextLine() { if (cur && cur.n < cur.t.length) { cur.n = cur.t.length; dq('p').textContent = cur.t; showOpts(); return; } if (cur && cur.o) { showOpts(); return; } dq('.op').textContent = ''; const l = lines.shift(); if (!l) { cur = null; el.dlg.classList.add('hide'); G.state = 'play'; clearK(); return; } const [w, t0, o0, f] = l, t = tr(t0), o = o0 && o0.map(tr); cur = { w, t, n: 0, o, f }; dq('em').textContent = o ? 'Pick one' : 'Click or press E'; el.dlg.classList.remove('hide'); if (w === 'me') portraits.make(G.fit); dq('img').src = portraits[w === 'me' ? 'h_' + G.fit : w === 'mo' ? 'mo' : 'npc_' + w]; dq('b').textContent = w === 'me' ? heroName() : WHO[w]; dq('p').textContent = ''; }
function typeLine(dt) { if (cur && cur.o && cur.n >= cur.t.length) showOpts(); if (!cur || cur.n >= cur.t.length) return; cur.n = min(cur.t.length, cur.n + dt * 55); dq('p').textContent = cur.t.slice(0, floor(cur.n)); if (floor(G.t * 14) !== floor((G.t - dt) * 14)) SFX.blip(cur.w === 'mo' ? 1.7 : cur.w === 'me' ? .6 : 1); }
el.dlg.addEventListener('pointerdown', nextLine);
export function openSheet(id) { if (id === 'pause') albumPage(); closeChat(); document.exitPointerLock?.(); G.state = 'menu'; $('#' + id).classList.remove('hide'); SFX.ui(); if (id === 'pause') fun.todo(); }
export function closeSheets() { if (G.state !== 'menu') return; for (const s of ['pause', 'shop', 'bigmap', 'heroes', 'safe', 'crew', 'pack', 'choice', 'store', 'cafe', 'pc', 'talk']) $('#' + s).classList.add('hide'); G.state = G.back || 'play'; G.back = null; clearK(); folkClosed(); save(); } document.querySelectorAll('.sheet:not(#mini) .x').forEach(b => { b.onclick = closeSheets; });
$('#petb').onclick = () => { if (G.back === 'title') return; closeSheets(); pets.openPets(); };
$('#bagb').onclick = () => { if (G.state === 'play') openPack(); };
$('#pb2').onclick = () => snap(); $('#mb').onclick = () => G.state === 'play' && openSheet('pause'); $('#snd').onclick = e => { initAudio(); mute(snd.on); e.target.textContent = 'Sound: ' + (snd.on ? 'on' : 'off'); };
$('#gfx').onclick = e => { G.hi = !G.hi; dpr = min(devicePixelRatio || 1, G.hi ? 1.75 : 1); const z = G.hi ? 2048 : 1024; sun.shadow.mapSize.set(z, z); sun.shadow.map?.dispose(); sun.shadow.map = null; resize(); e.target.textContent = 'Graphics: ' + (G.hi ? 'high' : 'fast'); };
$('#unstick').onclick = () => { if (G.back !== 'title') { if (P.in === 'room') { G.play.warp(1300, 3); closeSheets(); return; } if (P.car) play.exitCar(true); play.warp(P.in ? LX : -64, P.in ? 0 : 91); } closeSheets(); };
$('#wipe').onclick = e => { if (e.target.dataset.s) { G.wiped = true; try { localStorage.removeItem(KEY); } catch { } location.reload(); } else { e.target.dataset.s = 1; e.target.textContent = 'Sure? Press again'; } };
$('#how').onclick = () => { G.back = 'title'; openSheet('pause'); };
$('#go').onclick = () => { if (!G.hero) { initAudio(); openHeroes(1); return; } initAudio(); $('#go').blur(); $('#title').classList.add('hide'); $('#hud').classList.remove('hide'); if (G.touch) $('#touch').classList.remove('hide'); G.state = 'play'; P.h = PI; camYaw = PI; camPitch = .2; if (!G.done) play.startMission(0); else toast('Welcome back, gator'); };
/* ---------- who are you? ---------- */
export function openHeroes(start) {
  const f = $('#hcards'), was = G.state, lab = () => { $('#hgo').textContent = `${start ? 'Play' : 'Go'} as ${heroName()}`; }, pick = k => { G.hero = k; setHero(k); save(); f.querySelectorAll('.fit').forEach(c => { c.classList.toggle('on', c.dataset.k === k); c.setAttribute('aria-pressed', c.dataset.k === k); }); lab(); };
  f.textContent = ''; for (const k in HEROES) { const H = HEROES[k], d = document.createElement('div'); d.className = 'fit'; d.dataset.k = k; d.tabIndex = 0; d.setAttribute('role', 'button'); const im = document.createElement('img'); im.alt = H.n; im.src = portraits.faceOf(k); const t = document.createElement('b'); t.textContent = H.n; const n = document.createElement('input'); n.maxLength = 14; n.value = G.names[k] || H.nm; n.setAttribute('aria-label', `Name your ${H.n.toLowerCase()}`); n.onfocus = () => pick(k); n.oninput = () => { G.names[k] = n.value.trim(); lab(); titleText(); }; const p = document.createElement('span'); p.textContent = H.perk; d.append(im, t, n, p); d.onclick = () => pick(k); d.onkeydown = e => { if (e.target === d && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); pick(k); } }; f.append(d); }
  pick(G.hero || G.look); if (was === 'title') G.back = 'title'; openSheet('heroes'); $('#hgo').onclick = () => { closeSheets(); if (G.crewNext) { G.crewNext = 0; openCrew(1); return; } if (start) $('#go').click(); else if (G.state === 'play') burst(P.x, P.y + 1, P.z, 30, ['#fff', '#ffd23f', '#ff8fb4']); };
}
$('#crewt').onclick = () => { if (!G.hero) { openHeroes(1); G.crewNext = 1; return; } openCrew(1); }; $('#crewp').onclick = () => { closeSheets(); openCrew(); }; $('#who').onclick = () => openHeroes(); $('#herob').onclick = () => { closeSheets(); if (P.car) { toast('Hop out first', 1); return; } openHeroes(); };
export const openShop = (buy, tab, name) => openWardrobe(buy, tab, name);

/* ---------- maps ---------- */
let art; const MS = 1000 / 580, AX = -930, AZ = -450, AW = 1220, AH = 900, mx = v => (v - AX) * MS, mz = v => (v - AZ) * MS, MCOL = { D: '#cbbfae', B: '#d99a7c', N: '#f0a8b8', K: '#a9b4bd', P: '#8fcb6a', S: '#ffd98a', M: '#e8dcc0', H: '#ff9a6a', G: '#7ed07a' };
function bigMapArt() {
  art = document.createElement('canvas'); art.width = Math.round(AW * MS); art.height = Math.round(AH * MS); const g = art.getContext('2d'), s = MS, q = mx; g.fillStyle = '#58b7d6'; g.fillRect(0, 0, art.width, art.height);
  { const { H, W, D } = landGrid(), c = document.createElement('canvas'); c.width = W; c.height = D; const x = c.getContext('2d'), I = x.createImageData(W, D), col = (h, w) => h < -1.25 ? [88, 183, 214] : h < .4 ? [255, 230, 174] : h > 58 || w > .3 ? [255, 255, 255] : h > 26 ? [168, 163, 184] : h > 14 ? [150, 186, 118] : [151, 208, 112]; for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const k = j * W + i, a = col(H[k], skiW(LAND.x0 + i * LAND.s, LAND.z0 + j * LAND.s)), sh = H[k] > .4 ? clamp((H[k] - H[max(0, k - W - 1)]) * -9, -26, 22) : 0; I.data.set([a[0] + sh, a[1] + sh, a[2] + sh, 255], k * 4); } x.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, mx(LAND.x0 - 2), mz(LAND.z0 - 2), W * LAND.s * s, D * LAND.s * s); g.lineCap = g.lineJoin = 'round'; for (const [w, cl] of [[5, '#b9a98f'], [0, '#fff']]) for (const R of ROADS) { g.beginPath(); R.l.forEach(([a, b], i) => i ? g.lineTo(mx(a), mz(b)) : g.moveTo(mx(a), mz(b))); g.lineWidth = R.w * s + w; g.strokeStyle = cl; g.stroke(); } for (const z of [-64, 64]) { g.fillStyle = '#d9573f'; g.fillRect(mx(-322), mz(z - 7), 52 * s, 14 * s); g.fillStyle = '#fff'; g.fillRect(mx(-322), mz(z - 5), 52 * s, 10 * s); } g.fillStyle = '#d9573f'; g.fillRect(mx(-352), mz(202), 12 * s, 74 * s); g.fillStyle = '#fff'; g.fillRect(mx(-350), mz(202), 8 * s, 74 * s); g.fillStyle = '#d98a6a'; for (const d of spots.doors) if (d.x < -312) { g.beginPath(); g.roundRect(mx(d.x - d.nx * 5) - 7, mz(d.z - d.nz * 5) - 7, 14, 14, 4); g.fill(); } g.fillStyle = '#c23b34'; g.fillRect(mx(-438), mz(-9), 24, 30); }
  g.fillStyle = '#ffe6ae'; g.fillRect(mx(-271), mz(271), 542 * s, 34 * s); g.fillStyle = '#d3a472'; g.fillRect(mx(89), mz(270), 14 * s, 76 * s); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mx(-272), mz(-272), 544 * s, 544 * s, 12); g.fill();
  for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { const k = MAP[b][a]; g.fillStyle = MCOL[k]; g.beginPath(); k === 'P' ? g.rect(mx(X(a) + (a === 2 ? 8 : -1)), mz(X(b) + (b === 4 ? 8 : -1)), 58 * s, 58 * s) : g.roundRect(mx(X(a) + 8), mz(X(b) + 8), 48 * s, 48 * s, 7); g.fill(); } g.fillStyle = '#58b7d6'; g.beginPath(); g.ellipse(mx(-96), mz(96), 14 * s, 11 * s, 0, 0, 7); g.fill();
}
let zoom = 0; // 0 everything, 1 the city, 2 the country
export function openMap(travel, z = travel ? 1 : P.x < -290 && !P.in ? 2 : 1) {
  zoom = z; const V = [[AX, AZ, AW, AH], [-292, -290, 584, 640], [-860, -290, 566, 720]][z], cv = $('#bm canvas'), S = z ? 1.9 : 1.35, u = V[3] * S * .56 / 518; cv.width = V[2] * S; cv.height = V[3] * S; $('#bm').style.aspectRatio = `${V[2]} / ${V[3]}`; $('#bm').style.width = `min(100%, ${72 * V[2] / V[3]}vh)`; const g = cv.getContext('2d'), q = v => (v - V[0]) * S, r = v => (v - V[1]) * S; g.drawImage(art, (V[0] - AX) * MS, (V[1] - AZ) * MS, V[2] * MS, V[3] * MS, 0, 0, cv.width, cv.height); g.textAlign = 'center';
  const lab = (t, x, y, f, c) => { g.font = `600 ${f * u}px Lexend, sans-serif`; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineJoin = 'round'; const w = g.measureText(t).width / 2 + 6; x = clamp(q(x), w, cv.width - w); g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }, dot = (x, z, k, R = 12) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(q(x), r(z), R + 4, 0, 7); g.fill(); g.fillStyle = k; g.beginPath(); g.arc(q(x), r(z), R, 0, 7); g.fill(); };
  for (const [t, x, w, k] of [['Brickside', -192, -64, 1], ['Noodle Row', -30, -225, 1], ['Downtown', 30, -60, 1], ['The Docks', 224, -160, 1], ['Puddle Park', -64, 34, 1], ['The Boardwalk', -150, 226, 1], ['Maple Hollow', -432, -226, 2], ['Bea\'s Farm', -424, -22, 2], ['Lake Soggybottom', -520, 256, 2], ['Mount Nope', -806, -92, 2], ['Pinecone Camp', -600, 128, 2], ['Flapjack Field', -650, 6, 2], ['Mirror Pond', -672, -236, 2], ['Mount Yep', -770, 300, 2], ['The Raceway', -440, -262, 2], ['Pudding Point', -412, 418, 2]]) if (z === k) lab(t, x, r(w), 26, '#14383c'); if (!z) for (const [t, x, w] of [['The City', 0, 0], ['Maple Hollow', -432, -226], ['Lake Soggybottom', -520, 246], ['Mount Nope', -800, -90], ['Mount Yep', -770, 310], ['Pudding Point', -412, 418]]) lab(t, x, r(w), 26, '#14383c');
  if (z !== 2) for (const [k, t] of [['petshop', 'Pets'], ['costume', 'Costumes'], ['noodle', 'Noodle King'], ['paint', 'Paint shop'], ['home', 'Apartment'], ['jail', 'Police'], ...(z ? Object.keys(PLACE).filter(k => !PLACE[k].fix).map(k => [k, PLACE[k].m]) : [])]) { dot(spots[k].x, spots[k].z, k === 'jail' ? '#27396f' : PLACE[k] ? PLACE[k].c[0] : '#0f6e72', PLACE[k] ? 6 : 8); if (z) lab(t, spots[k].x, r(spots[k].z) - (PLACE[k] ? 13 : 18), PLACE[k] ? 16 : 18, '#0b4a4d'); } if (z === 1) { dot(-160, 160, '#58b84a', 8); lab('Mini golf', -160, r(160) - 18, 18, '#0b4a4d'); } for (const id in JOBS) { const J = JOBS[id], [x, w] = J.xy ||= J.at(); if (x < V[0] || x > V[0] + V[2]) continue; dot(x, w, '#e8912a', 9); if (z) lab(J.n, x, r(w) + 30 * u, 19, '#8a4a00'); } for (const p of spots.pads) if (z !== 1 || p[0] > -290) dot(p[0], p[2], '#8a96a0', 6);
  if (z) for (const [id, p] of homeList()) { const d = p.door, o = owned(id); if (z === 1 ? d.x < -290 : d.x > -290) continue; dot(d.x + d.nx * 2, d.z + d.nz * 2, o ? '#2f8f5a' : '#e8384f', o ? 9 : 6); if (o) lab(p.n, d.x, r(d.z) - 16, 17, '#1f6a42'); }
  for (const o of G.offers) { dot(o.x, o.z, '#8a4bff', 11); lab(o.m.n, o.x, r(o.z) + 32, 20, '#3d1a8a'); } if (G.dig) dot(G.dig.x, G.dig.z, '#d9432f'); if (G.way) dot(G.way.x, G.way.z, '#ff5b9a', 13); for (const p of crew.peers.values()) if (!p.s.l && p.x > V[0] && p.x < V[0] + V[2]) { dot(p.x, p.z, '#1e8fe0', 12); lab(p.s.n, p.x, r(p.z) - 20, 20, '#0b4a8a'); } if (G.obj && G.obj.x < 900) dot(G.obj.x, G.obj.z, '#ffb020'); if (!P.in) dot(P.x, P.z, '#6fae3c', 14);
  $('#bmt').textContent = travel ? 'Pop up where?' : 'Map'; document.querySelectorAll('#bm button').forEach(b => b.remove()); if (travel) for (const m of spots.manholes) { const b = document.createElement('button'); b.textContent = m.n; b.style.left = clamp((m.x - V[0]) / V[2] * 100, 13, 90) + '%'; b.style.top = (m.z - V[1]) / V[3] * 100 + '%'; b.onclick = () => { closeSheets(); play.popUp(m); }; $('#bm').append(b); }
  const T = $('#mzoom'); T.classList.toggle('hide', !!travel); [...T.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === z); b.onclick = () => openMap(false, i); }); if (G.state !== 'menu') openSheet('bigmap');
}
const mm = $('#map').getContext('2d'); let areaT = 0, areaK = '';
function minimap() {
  const g = mm, S = 356, k = P.car ? 1.05 : 1.6; g.save(); g.fillStyle = P.in ? '#26403f' : '#58b7d6'; g.fillRect(0, 0, S, S); if (P.in) { g.fillStyle = '#fff'; g.font = '600 38px Lexend, sans-serif'; g.textAlign = 'center'; g.font = '600 30px Lexend, sans-serif'; const w = (P.in === true ? 'The lair' : G.room.name).split(' '), L = ['']; for (const q of w) (L[L.length - 1] + q).length > 11 ? L.push(q) : L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + q; L.forEach((q, i) => g.fillText(q, S / 2, S / 2 + 12 + (i - (L.length - 1) / 2) * 38)); g.restore(); return; }
  g.translate(S / 2, S / 2); g.rotate(camYaw - PI); g.scale(k, k); { const z = S * .75 / k, a = mx(P.x), b = mz(P.z); g.drawImage(art, a - z, b - z, z * 2, z * 2, -z, -z, z * 2, z * 2); } const D = (x, z, c, r, edge) => { let dx = (x - P.x) * MS, dz = (z - P.z) * MS; const d = hypot(dx, dz), m = (S / 2 - 18) / k; if (d > m) { if (!edge) return; dx *= m / d; dz *= m / d; } g.fillStyle = '#fff'; g.beginPath(); g.arc(dx, dz, (r + 3) / k, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(dx, dz, r / k, 0, 7); g.fill(); };
  for (const m of spots.manholes) D(m.x, m.z, '#59646c', 7); for (const c of carts) if (c.cd < G.t) D(c.x, c.z, '#e8628a', 6); for (const q of ['costume', 'noodle', 'paint', 'petshop']) D(spots[q].x, spots[q].z, '#0f6e72', 8); for (const c of cars) if (c.S.fly && c !== P.car) D(c.x, c.z, '#8a96a0', 7); for (const id in JOBS) { const J = JOBS[id]; if (J.xy) D(J.xy[0], J.xy[1], '#e8912a', 8); } if (G.way) D(G.way.x, G.way.z, '#ff5b9a', 11, 1); for (const p of crew.peers.values()) if (!p.s.l) D(p.x, p.z, '#1e8fe0', 11, 1); for (const c of cars) if (c.mode === 'cop') D(c.x, c.z, '#ff3b1f', 9); for (const p of crowd.list) if (p.role === 'agent') D(p.x, p.z, '#ff3b1f', 6); if (G.dig) D(G.dig.x, G.dig.z, '#d9432f', 11, 1); if (spots.home) D(spots.home.x, spots.home.z, '#ff6b4a', 8); for (const h of spots.golf) D(h.tx, h.tz, '#58b84a', 6); for (const q of G.offers) D(q.x, q.z, '#8a4bff', 11, 1); if (G.obj && G.obj.x !== undefined) D(G.obj.x, G.obj.z, '#ffb020', 12, 1); g.restore();
  g.save(); g.translate(S / 2, S / 2); g.rotate(camYaw - (P.car ? P.car.h : P.h)); g.fillStyle = '#fff'; g.strokeStyle = '#14262b'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fill(); g.stroke(); g.restore();
}

/* ---------- camera ---------- */
const cp = new THREE.Vector3(0, 4, 0);
function camera(dt) {
  if (G.state === 'title' || G.back === 'title') { const a = sin(G.t * .16) * .1, nar = cam.aspect < 1; cam.fov = 46; cam.updateProjectionMatrix(); cam.position.set(P.x + (nar ? 0 : .75) + a, nar ? 1.5 : 1.02, P.z + (nar ? 6.8 : 4.4)); cam.lookAt(P.x + (nar ? 0 : -1.15) + a, nar ? 2.95 : 1.5, P.z); return; }
  const c = P.car || rideCar(), sp = hypot(P.vx, P.vz);
  if (c) { if (G.t > camT && abs(c.v) > 2) { const v = abs(c.v) * .5, tg = c.v < -3 ? c.h : atan2(c.vx * .5 + sin(c.h) * v, c.vz * .5 + cos(c.h) * v); camYaw += wrap(tg - camYaw) * min(1, dt * 3.4); camPitch = damp(camPitch, .2, 2, dt); } } else if (G.t > camT && P.mv && !P.in) { const d = wrap(P.h - camYaw); if (abs(d) < 2.3) camYaw += d * min(1, dt * (G.ski ? 2.6 : P.run ? 1.5 : .8)); }
  if (P.in) camPitch = clamp(camPitch, .1, .9);
  const D = c ? (c.S.fly ? 11.5 + sp * .07 : c.S.sail ? 12 : c.S.L > 7 ? 13 : 6 + c.S.L * .28 + sp * .045) : P.in ? 6.2 : G.wheel ? 10 : G.ski || G.chair ? dist + 1.6 + min(4, sp * .11) : dist + (P.run ? .9 : 0) - (P.sneak ? .7 : 0), H = c ? 1.5 + (c.S.fly ? 1.2 : c.S.sail ? 1.2 : 0) + (c.S.box ? .9 : 0) : P.swim ? 1.1 : P.sneak ? 1.35 : 1.6, sx = c ? 0 : .42, cpx = cos(camPitch), dx = -sin(camYaw) * cpx, dy = sin(camPitch), dz = -cos(camYaw) * cpx, ax = P.x - cos(camYaw) * sx, az = P.z + sin(camYaw) * sx, ay = P.y + H; let d = D;
  for (let t = .5; t <= D; t += .3) { let hit = false; const x = ax + dx * t, y = ay + dy * t, z = az + dz * t; grid.near(x, z, .22, b => { if (!b.thin && x > b.x0 - .22 && x < b.x1 + .22 && z > b.z0 - .22 && z < b.z1 + .22 && y > b.y0 - .1 && y < b.y1 + .15) hit = true; }); const bh = baseH(x, z); if (hit || (y < bh + .15 && bh > -1)) { d = max(.9, t - .35); break; } }
  G.cd = damp(G.cd || D, d, d < (G.cd || D) ? 22 : 4, dt); const f = 1 - exp(-18 * dt); cp.x += (ax - cp.x) * f; cp.z += (az - cp.z) * f; cp.y += (ay - cp.y) * (1 - exp(-10 * dt)); if (hypot(ax - cp.x, az - cp.z) > 12) cp.set(ax, ay, az);
  G.shake = max(0, G.shake - dt * 1.1); const s = G.shake * .3; cam.position.set(cp.x + dx * G.cd + rr(-s, s), max(cp.y + dy * G.cd, P.swim ? WATER + .3 : -9) + rr(-s, s), cp.z + dz * G.cd); const lift = c ? 0 : clamp(2.6 - G.cd, 0, 1.7) * .55; cam.position.y += lift; if (!c) gator.root.visible = !P.hide && G.cd > 1.15; cam.lookAt(cp.x, cp.y + .12 + lift * .35, cp.z);
  const fv = c ? 60 + clamp(sp / 46, 0, 1) * 20 : P.run ? 66 : 58; if (abs(cam.fov - fv) > .05) { cam.fov = damp(cam.fov, fv, 5, dt); cam.updateProjectionMatrix(); }
}
/* ---------- hud ---------- */
const ho = {}, put = (e, k, v) => { if (ho[k] !== v) { ho[k] = v; e.textContent = v; } }, show = (e, k, v) => { if (ho[k] !== v) { ho[k] = v; e.classList.toggle('hide', !v); } };
function hud(dt) {
  const act = G.act, o = G.obj, of = G.offer || G.offers[0], lim = 6 + G.heat * 1.6; put(el.coins, 'c', '$' + G.coins); put(el.bag, 'b', `${G.snacks.length}/${G.cap}`); show(el.obj, 'o', !!(o || of));
  if (o || of) { put(el.obj.firstElementChild, 'ot', tr(o ? (o.title || G.mission?.n || '') : 'Next up')); let t = o ? (typeof o.t === 'function' ? o.t() : o.t) : of.lair ? 'See Mo in the lair. Any manhole will do.' : of.hint; const T = o || of; if (T.x < 900 && !P.in && (o || !of.lair)) t += `  ${Math.round(hypot(T.x - P.x, T.z - P.z))} m`; put(el.obj.lastElementChild, 'os', tr(t)); }
  if (ho.h !== G.heat) { ho.h = G.heat; [...el.heat.children].forEach((s, i) => s.classList.toggle('on', i < G.heat)); } el.heat.classList.toggle('cool', G.heat > 0 && !G.seen);
  el.cov.style.width = (G.heat ? max(0, 100 - G.unseen / lim * 100) : G.sus * 100) + '%'; el.cov.style.background = G.heat ? (G.seen ? '#ff5b3a' : '#7fd8ff') : G.sus > .66 ? '#ff5b3a' : G.sus > .33 ? '#ff9f2e' : '#ffc93d'; put(el.covt, 'ct', G.heat ? (G.seen ? 'They see you!' : 'Stay hidden') : 'Suspicion'); put(el.covp, 'cp', G.heat || G.sus < .02 ? '' : G.sus > .66 ? 'Act natural!' : G.sus > .33 ? 'Hmm...' : 'Fine'); el.en.style.width = P.energy * 100 + '%'; { const h = P.energy < .22 ? 2 : P.energy < .5 ? 1 : 0; if (ho.eh !== h) { ho.eh = h; $('#en').dataset.h = h; $('#ent').textContent = h > 1 ? 'Starving! Eat (R)' : h ? 'Peckish' : 'Energy'; if (h > 1 && G.state === 'play') { SFX.moo(); toast('Your belly growls. Eat something to keep running.', 1); } } }
  show(el.prompt, 'p', !!(act || G.car) && G.state === 'play'); const pl = (act ? act.label : '') + '|' + (G.car || ''); if (ho.pl !== pl) { ho.pl = pl; el.prompt.textContent = ''; for (const [k, t, c] of [['E', act && act.label, 'KeyE'], ['F', G.car && 'Drive: ' + G.car, 'KeyF']]) if (t) { const d = document.createElement('div'), b = document.createElement('kbd'); b.textContent = k; d.append(b, tr(t)); d.onpointerdown = () => press(c); el.prompt.append(d); } } show(el.spd, 's', !!P.car); if (P.car) { const v = Math.round(hypot(P.vx, P.vz) * 2.24); if (ho.v !== v) { ho.v = v; el.spd.innerHTML = v + '<small>mph</small>'; } }
  const k = P.in ? (P.in === true ? 'The lair' : G.room.name.replace(/^the /, 'The ')) : P.x < -318 ? countryName() : P.x < -272 ? 'Wigglewater River' : P.x > 272 || P.z < -272 || P.z > 320 ? 'The Harbor' : P.z > 264 ? 'The Beach' : DNAME[MAP[clamp(floor((P.z + 256) / 64), 0, 7)][clamp(floor((P.x + 256) / 64), 0, 7)]]; if (k !== areaK) { areaK = k; el.area.textContent = k; el.area.style.opacity = 1; areaT = 2.6; } if (areaT > 0 && (areaT -= dt) <= 0) el.area.style.opacity = 0; if ((G.mt = (G.mt || 0) - dt) < 0) { G.mt = .05; minimap(); }
}

const countryName = () => { const x = P.x, z = P.z; return x < -626 && z > 165 && z < 415 ? 'Mount Yep' : x > -530 && x < -350 && z < -270 ? 'The Raceway' : z > 262 && x > -505 ? 'Pudding Point' : P.y < -.9 ? 'Lake Soggybottom' : P.y > 40 ? 'Mount Nope' : z < -68 && z > -222 && x > -532 ? 'Maple Hollow' : z > -30 && z < 44 && x > -486 && x < -350 ? 'Bea\'s Farm' : abs(x + 640) < 32 && abs(z - 34) < 30 ? 'Flapjack Field' : abs(x + 562) < 22 && abs(z - 140) < 16 ? 'Pinecone Camp' : z > 110 && x > -560 ? 'Lakeside' : x < -680 ? 'Mount Nope' : 'The Countryside'; };
/* ---------- loop ---------- */
export function sim(dt) {
  G.t += dt; const S = G.state;
  if (S === 'play') { G.day = (G.day + dt / 780 * (nightV > .5 ? 2 : 1)) % 1; gamepad(dt); play.update(dt); snd.mode = G.heat ? 'chase' : P.car ? 'drive' : 'walk'; }
  else { siren(0); engine(false, 0, 0, 0); if (S === 'title' || G.back === 'title') play.ambient(dt); if (S === 'dialog') typeLine(dt); if (S === 'mini') fun.miniStep(dt); if (S === 'menu') pcTick(dt); }
  play.updParts(dt);
}
G.sim = sim;
export function draw(dt) {
  lair.visible = P.in === true; city.visible = !P.in; sky.visible = !P.in; for (const f of gfx.fars) f.visible = !P.in; scene.background = P.in ? dark : null; water.visible = !P.in; mo.userData.b.position.y = abs(sin(G.t * 2.4)) * .03; mo.userData.head.rotation.y = P.in ? clamp(wrap(atan2(P.x - mo.position.x, P.z - mo.position.z) - mo.rotation.y), -.9, .9) : 0; mo.userData.head.rotation.x = cur && cur.w === 'mo' ? sin(G.t * 14) * .06 : 0;
  play.drawGator(dt); crewDraw(dt); camera(dt); chatDraw(dt); crowd.draw(dt, cam.position, sin(camYaw), cos(camYaw)); drawProps(dt); if (!P.in) drawFronts(dt, cam.position.x, cam.position.z);
  if (P.in) { const d = G.day; G.day = .7; setSky(P.x, P.z); G.day = d; const rx = P.in === true ? LX : 1300; sun.position.set(rx + 60, 170, 110); sun.target.position.set(rx, 0, 0); sun.color.set('#ffe6c0'); sun.intensity = 2.2; hemi.intensity = 2; hemi.color.set('#fff0d8'); hemi.groundColor.set(P.in === true ? '#6a9a98' : '#c8a890'); }
  else { const k = G.state === 'title' ? 0 : 28; setSky(cam.position.x + sin(camYaw) * k, cam.position.z + cos(camYaw) * k); }
  sky.position.copy(cam.position); if (G.state !== 'title') hud(dt); if (!G.noRender) ink.render(scene, cam); afterDraw();
}
G.draw = draw; G.R = R; let last = 0, slow = 0, fr = 0;
function loop(t) {
  requestAnimationFrame(loop); if (G.hold) return; const raw = (t - last) / 1000; last = t; const dt = clamp(raw, .001, .05); if (dt > .024) { sim(dt / 2); sim(dt / 2); } else sim(dt); draw(dt);
  if (raw < .3 && G.state === 'play') { fr += raw; if (++slow >= 90) { const a = fr / slow, top = min(devicePixelRatio || 1, G.hi ? 1.75 : 1); if (a > .026 && dpr > .8) { dpr = max(.75, dpr * .82); resize(); } else if (a < .0125 && dpr < top) { dpr = min(top, dpr * 1.08); resize(); } slow = fr = 0; } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); engine(false, 0, 0, 0); siren(0); } });
window.G = G; G.play = play; G.petsM = pets; G.failM = play.failM; boot().catch(e => { console.error(e); $('#lt').textContent = 'Something broke while loading: ' + e.message; });
