// Adegan film 3D dari versi cerita: rumah (prolog), laut berkabut, pantai, lobi museum + Macca,
// kapal Pinisi datang, dan epilog. Berjalan di renderer & kamera game; dialog memakai UI.say.
import * as THREE from 'three';
import { makeProlog, makeSea, makeShore, makeEpilog } from './scenes.js';
import { makeRoom } from './rooms.js';
import { PROLOG, SEA, SHORE, HALL, FINALE, EPILOG, EPILOG2 } from '../story.js';
import * as UI from '../ui.js';
import { sfx, startRain, startCalmWaves, stopStoryAmbient, fadeOutStoryAmbient } from '../audio.js';

let renderer, camera, canvas, cur = null, active = false, savedFov = 55, skipped = false, skipPart = false;
// skipped = lewati SEMUA adegan, skipPart = lewati bagian adegan yang sedang berjalan saja
const off = () => skipped || skipPart;
const sleep = (ms) => (off() ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
const ease = (k) => k * k * (3 - 2 * k);
const tweens = [];
const tween = (dur, fn) => new Promise((res) => tweens.push({ t: 0, dur, fn, res }));

const view = {
  pos: new THREE.Vector3(0, 3, 10), look: new THREE.Vector3(),
  goalPos: new THREE.Vector3(0, 3, 10), goalLook: new THREE.Vector3(),
  yaw: 0, pitch: 0, goalYaw: 0, goalPitch: 0, zoom: 1, goalZoom: 1, limit: 0.6
};
function setShot(pos, look, snap = false, limit = 0.6) {
  view.goalPos.set(...pos); view.goalLook.set(...look); view.limit = limit;
  view.goalYaw = view.goalPitch = 0; view.goalZoom = 1;
  if (snap) { view.pos.copy(view.goalPos); view.look.copy(view.goalLook); view.yaw = view.pitch = 0; view.zoom = 1; }
}
function show(api, shot) {
  cur = api;
  const c = api.cam;
  setShot(shot ? shot[0] : c.pos, shot ? shot[1] : c.look, true, c.orbit);
}
function walkTo(actor, x, z, dur = 3000) {
  const sx = actor.position.x, sz = actor.position.z;
  actor.rotation.y = Math.atan2(x - sx, z - sz);
  actor.userData.mode = 'walk';
  return tween(dur / 1000, (k) => { actor.position.x = sx + (x - sx) * k; actor.position.z = sz + (z - sz) * k; })
    .then(() => { actor.userData.mode = 'idle'; });
}
function dispose(api) {
  if (!api) return;
  api.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
  });
}

// dialog: ucapan diberi tanda kutip, narasi dibiarkan miring tanpa nama
const say = (lines, sceneTag = '') => off() ? Promise.resolve() : UI.say(sceneTag, lines.map((l) => (l.who === 'narr' ? l : { ...l, text: `“${l.text}”` })));
const card = (title, sub, ms) => (off() ? Promise.resolve() : UI.titleCard(title, sub, ms));
const dark = (on) => (off() ? Promise.resolve() : UI.curtain(on));

function skip() {
  if (!active || skipped) return;
  skipped = true; stopStoryAmbient(); UI.cancelActive(); UI.curtain(true);
}
// lewati hanya bagian yang sedang tayang (prolog / laut / pantai / lobi / dst.), lalu lanjut ke bagian berikutnya
function skipOne() {
  if (!active || skipped || skipPart) return;
  skipPart = true; stopStoryAmbient(); UI.cancelActive(); UI.curtain(true);
}

function begin() {
  skipped = false; skipPart = false;
  document.getElementById('bSkip').hidden = false; document.getElementById('bSkipPart').hidden = false;
  active = true; savedFov = camera.fov; camera.fov = 50; camera.updateProjectionMatrix();
  document.body.classList.add('cine');
  canvas.style.filter = 'sepia(0.42) saturate(1.15) contrast(1.06)';
}
function end() {
  stopStoryAmbient();
  document.getElementById('bSkip').hidden = true; document.getElementById('bSkipPart').hidden = true;
  skipPart = false; active = false; camera.fov = savedFov; camera.updateProjectionMatrix();
  document.body.classList.remove('cine');
  canvas.style.filter = '';
  dispose(cur); cur = null;
}

/* ===== bagian film ===== */
async function prolog() {
  if (skipped) return;
  startRain();
  const s = makeProlog(); show(s); await dark(false);
  await say(PROLOG.slice(0, 6), 'PROLOG');
  setShot([-0.6, 1.7, 0.8], [-1.5, 1.2, -2.2], false, 0.5);
  await say(PROLOG.slice(6), 'PROLOG');
  fadeOutStoryAmbient(2.8); // hujan baru memudar setelah dialog Kakek/Nenek selesai
  await dark(true);
  await card('Layar gelap…', 'Bertahun-tahun yang lalu…', 2800);
  dispose(s);
}
async function sea() {
  if (skipped) return;
  startCalmWaves({ ship: true, fadeIn: 2.5 }); // ombak + derit kapal selama adegan di atas kapal
  const s = makeSea(); show(s);
  await card('Chapter 1', 'Pulau yang Tidak Ada di Peta', 3200);
  await dark(false);
  await say(SEA.slice(0, 3), 'SEA'); s.setFog(2, 22);
  sfx.tone(110, 1.6, 'sine', 0.4); await say(SEA.slice(3), 'SEA');
  await dark(true); dispose(s);
}
async function shore() {
  if (skipped) return;
  startCalmWaves();
  const s = makeShore(); show(s); await dark(false);
  await say(SHORE.slice(0, 4), 'SHORE');
  setShot([-3.5, 2.6, -1.5], [0, 2.6, -13], false, 0.5);
  walkTo(s.actors.kakek, 0, -3, 5000);
  await say(SHORE.slice(4), 'SHORE');
  await dark(true); dispose(s);
}
async function hall() {
  if (skipped) return;
  stopStoryAmbient();
  const s = makeRoom(0); s.relic.visible = false; s.openDoor(); s.balla.visible = false;
  show(s); await dark(false);
  await say(HALL.slice(0, 2), 'HALL');
  sfx.win(); s.balla.visible = true; s.balla.scale.setScalar(0.01);
  tween(1.2, (k) => s.balla.scale.setScalar(Math.max(0.01, ease(k))));
  await say(HALL.slice(2), 'HALL');
  await dark(true); dispose(s);
}
async function finalShore() {
  if (skipped) return;
  startCalmWaves();
  const s = makeShore(); show(s, [[-1.5, 1.9, 3.5], [3, 1.3, 18]]);
  const { kakek, ship } = s.actors; kakek.position.set(0, 0.05, 6); kakek.rotation.y = 0.3;
  ship.position.set(34, -0.1, 42); ship.rotation.set(0, 2.2, 0);
  await dark(false);
  walkTo(kakek, 1.5, 9.5, 4500);
  tween(14, (k) => { ship.position.x = 34 + (9 - 34) * k; ship.position.z = 42 + (13 - 42) * k; });
  await say(FINALE.slice(12), 'FINALE');
  await sleep(1500);
  await dark(true);
  await card('BERSAMBUNG…', '', 2400);
  dispose(s);
}
async function epilog() {
  if (skipped) return;
  stopStoryAmbient();
  const s = makeProlog(); show(s); s.actors.cucu.visible = true; await dark(false);
  await card('Kembali ke masa kini', 'Anak yang Menemukan Peta', 2600);
  await say(EPILOG, 'EPILOG');
  await dark(true); dispose(s);
  const e = makeEpilog(); show(e); await dark(false);
  await say(EPILOG2, 'EPILOG2');
  await dark(true); dispose(e);
}

/* ===== API ===== */
async function playIntro() {
  begin(); await dark(true);
  try { for (const part of [prolog, sea, shore, hall]) { if (skipped) break; skipPart = false; await part(); } } finally { end(); }
}
async function playEnding() {
  begin(); await dark(true);
  try { for (const part of [finalShore, epilog]) { if (skipped) break; skipPart = false; await part(); } } finally { end(); }
}

function update(dt) {
  const t = performance.now() / 1000;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k);
    if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
  if (!cur) return;
  cur.update(t, dt);
  const a = 1 - Math.exp(-dt * 2.2);
  view.pos.lerp(view.goalPos, a); view.look.lerp(view.goalLook, a);
  view.yaw += (view.goalYaw - view.yaw) * a * 1.5; view.pitch += (view.goalPitch - view.pitch) * a * 1.5; view.zoom += (view.goalZoom - view.zoom) * a;
  const off = view.pos.clone().sub(view.look).multiplyScalar(view.zoom);
  off.applyAxisAngle(new THREE.Vector3(0, 1, 0), view.yaw + Math.sin(t * 0.25) * 0.03);
  const right = new THREE.Vector3().crossVectors(off, new THREE.Vector3(0, 1, 0)).normalize();
  off.applyAxisAngle(right, -view.pitch);
  camera.position.copy(view.look).add(off); camera.position.y = Math.max(0.6, camera.position.y);
  camera.lookAt(view.look);
  renderer.render(cur.scene, camera);
}

function init(r, cam, cv) {
  renderer = r; camera = cam; canvas = cv;
  document.getElementById('bSkip').onclick = skip;
  document.getElementById('bSkipPart').onclick = skipOne;
  addEventListener('keydown', (e) => { if (e.code === 'Escape') skip(); });
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { if (active) drag = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointermove', (e) => {
    if (!active || !drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    view.goalYaw = THREE.MathUtils.clamp(view.goalYaw - dx * 0.005, -view.limit, view.limit);
    view.goalPitch = THREE.MathUtils.clamp(view.goalPitch + dy * 0.004, -0.15, 0.3);
  });
}

export const Cinema = { init, update, playIntro, playEnding, get active() { return active; } };