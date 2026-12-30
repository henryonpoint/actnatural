// Playing with your thumbs. Left thumb walks (push further to run), right thumb looks around, and one big button does whatever makes sense right now.
import { G, P, K, J, press, look, nextLine } from './main.js';
import { S as SFX } from './audio.js';
import { edible } from './items.js';
import { tr } from './heroes.js';
const $ = q => document.querySelector(q), { hypot, min } = Math, R = 54, FAR = 76; let stick = null, eye = null, tray = false, ho = {};
const joy = $('#joy'), nub = joy.firstChild, act = $('#tact'), more = $('#tmore');
export function startTouch() { if (G.touch) return; G.touch = true; document.body.classList.add('tc'); if (G.state !== 'title') $('#touch').classList.remove('hide'); }
const rest = () => { stick = null; J.x = J.y = 0; J.far = 0; nub.style.transform = ''; joy.classList.remove('on', 'far'); joy.style.left = joy.style.top = ''; };
function move(e) { let x = e.clientX - stick.x, y = e.clientY - stick.y; const l = hypot(x, y) || 1, m = min(1, l / R); J.far = l > FAR ? 1 : 0; J.x = x / l * m; J.y = -y / l * m; const d = min(l, FAR); nub.style.transform = `translate(${x / l * d}px,${y / l * d}px)`; joy.classList.toggle('far', !!J.far); if (l > FAR + 34) { stick.x += x / l * (l - FAR - 34); stick.y += y / l * (l - FAR - 34); joy.style.left = stick.x - 67 + 'px'; joy.style.top = stick.y - 67 + 'px'; } }
// a finger lands on the world: left side is the stick, anywhere else looks around
export function touchDown(e) {
  if (e.pointerType !== 'touch') return false; startTouch(); if (G.state === 'dialog') { nextLine(); return true; } if (tray) setTray(false); if (G.state !== 'play') return true;
  if (!stick && e.clientX < innerWidth * .46 && e.clientY > innerHeight * .3) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; joy.style.left = e.clientX - 67 + 'px'; joy.style.top = e.clientY - 67 + 'px'; joy.classList.add('on'); } else if (!eye) eye = { id: e.pointerId, x: e.clientX, y: e.clientY }; return true;
}
const up = e => { if (stick?.id === e.pointerId) rest(); if (eye?.id === e.pointerId) eye = null; };
addEventListener('pointermove', e => { if (stick?.id === e.pointerId) move(e); else if (eye?.id === e.pointerId) { look((e.clientX - eye.x) * 1.9, (e.clientY - eye.y) * 1.7); eye.x = e.clientX; eye.y = e.clientY; } }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
// fingers can vanish without saying goodbye: an app switch, a phone call, the keyboard
export const letGo = () => { rest(); eye = null; for (const k in K) K[k] = 0; }; addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo); addEventListener('touchend', e => { if (!e.touches.length && (stick || eye)) letGo(); }, { passive: true }); addEventListener('touchcancel', letGo, { passive: true });
addEventListener('touchstart', startTouch, { passive: true, capture: true }); addEventListener('contextmenu', e => { if (G.touch) e.preventDefault(); }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
// phones push the page up for the keyboard and forget to put it back, which leaves every button a little off from where it looks
const typingNow = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || ''), home = () => { if (G.touch && !typingNow() && (scrollX || scrollY || document.documentElement.scrollTop || document.body.scrollTop)) { scrollTo(0, 0); document.documentElement.scrollTop = document.body.scrollTop = 0; } };
for (const t of ['focusout', 'resize', 'orientationchange', 'scroll']) addEventListener(t, () => setTimeout(home, 60), true); visualViewport?.addEventListener('resize', () => setTimeout(home, 60)); setInterval(home, 1200);
/* ---------- buttons ---------- */
const hold = b => { const k = () => b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); startTouch(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('dn'); b.held = k(); K[b.held] = 1; press(b.held); if (tray && !more.contains(b)) setTray(false); }); const off = () => { b.classList.remove('dn'); if (b.held) K[b.held] = 0; b.held = null; }; b.addEventListener('lostpointercapture', off); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); };
document.querySelectorAll('#tb button[data-k], #tact').forEach(hold); function setTray(v) { tray = v; more.classList.toggle('hide', !v); $('#tm').setAttribute('aria-expanded', v); }
$('#tm').onclick = () => { SFX.ui(); setTray(!tray); }; export const trayButton = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { setTray(false); if (G.state === 'play') f(b); }; more.append(b); return b; };
for (const [t, k] of [['Backpack', 'KeyI'], ['Map', 'KeyM'], ['Skateboard', 'KeyK'], ['Photo', 'KeyV'], ['Throw ball', 'KeyG'], ['Banana peel', 'KeyB']]) trayButton(t, () => press(k));
const set = (id, show, text) => { const k = (show ? 1 : 0) + (text || ''); if (ho[id] === k) return; ho[id] = k; const b = $(id); b.classList.toggle('hide', !show); if (text) b.textContent = text; };
export function touchTick() {
  if (!G.touch) return; const on = G.state === 'play' || G.state === 'mini', b = document.body.classList; if (ho.on !== on) { ho.on = on; b.toggle('busy', !on); if (!on) { rest(); eye = null; setTray(false); } } if (!on) return;
  const c = P.car, fly = c?.S.fly || c?.jm, a = G.act, free = !c && !G.ski && !G.golf && !G.slide && !P.ride && !G.crane && !G.sport && !G.skate; b.toggle('safe', !G.heat && G.sus < .05); set('#tact', !!a, a ? tr(a.label) : ' '); set('#tj', !G.golf && !(G.sport && G.sport.k !== 'hoops') && !(G.slide && G.slide.lock && !G.slide.pilot), G.slide?.pilot ? 'Faster' : fly ? 'Up' : c ? c.S.sail ? 'Stop' : c.S.boat ? 'Brake' : 'Drift' : G.crane ? 'Let go' : 'Jump'); set('#tk', free || fly || G.skate?.k === 'mag' || G.golf || G.sport || G.slide?.pilot, G.slide?.pilot ? 'Slower' : G.golf || G.sport ? 'Quit' : G.skate ? 'Boost' : fly ? 'Down' : P.sneak ? 'Stand up' : 'Sneak'); { const k = G.golf || G.sport ? 'KeyQ' : G.skate ? 'ShiftLeft' : 'KeyC'; if ($('#tk').dataset.k !== k) $('#tk').dataset.k = k; } set('#tq', free || c && !fly && !c.S.boat, c ? 'Honk' : 'Slap'); { const k = c ? 'KeyH' : 'KeyQ'; if ($('#tq').dataset.k !== k) $('#tq').dataset.k = k; } set('#tf', !!(c || G.car || P.ride || G.skate), G.skate ? 'Step off' : c || P.ride ? 'Get out' : 'Get in'); set('#te', P.energy < .5 && G.snacks.some(edible) && !c, 'Eat');
}
