import * as THREE from 'three';
import { ROOMS, FINALE, SIGN, DEFAULT_COSTUME, GOLD_COSTUME, GALLERY, allCostumes } from './data.js';
import { createCharacter, tryLoadGLB, HAIRS } from './character.js';
import { buildHub, buildRoom, buildStage, buildGallery } from './world.js';
import { orb, angleDiff } from './util.js';
import * as UI from './ui.js';
import * as MG from './minigames.js';
import { sfx, startAmbient } from './audio.js';
import { Cinema } from './film/cinema.js';
import { setHero } from './film/characters.js';
import { setGender } from './persona.js';

// ---------- penyimpanan ----------
const KEY = 'kontrak-sunyi-v1';
const fresh = () => ({ name: '', gender: 'male', hair: 0, completed: [], stars: {}, costume: DEFAULT_COSTUME.id, seenProlog: false, secretOpened: false, finished: false, galleryDone: false, gallery: { intro: false, seen: [], done: [] } });
function load() { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } }
export const S = load();
setGender(S.gender);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* abaikan */ } }
const heroName = () => (S.name || 'Pelayar').trim() || 'Pelayar';

export const costumeById = (id) => allCostumes().find((c) => c.id === id) || DEFAULT_COSTUME;
export function unlockedIds() {
  const ids = [DEFAULT_COSTUME.id];
  ROOMS.forEach((r) => { if (S.completed.includes(r.id)) ids.push(r.costume.id); });
  GALLERY.missions.forEach((m) => { if (S.gallery.done.includes(m.id)) ids.push(m.costume.id); });
  if (S.finished) ids.push(GOLD_COSTUME.id);
  return ids;
}

// ---------- three.js dasar ----------
let renderer, scene, camera, clock, sun, hemi;
let mode = 'dashboard', cur = null, player = null, busy = false, R = null;
let heading = Math.PI, camYaw = 0, camPitch = 0.38, camDist = 7.5, tAll = 0;
const pos = new THREE.Vector3(0, 0, 8);
const GRAV = 24, JUMP_V = 8.4;
let vy = 0, grounded = true, miniSkipTimer = 0;
const keys = new Set();
let interactables = [], nearest = null;
const $ = (s) => document.querySelector(s);
export const hooks = { dash: () => {} };

function resolveWorldCollisions(p, world, playerRadius = 0.45) {
  if (!p || !world || !Array.isArray(world.colliders)) return;
  const climbables = Array.isArray(world.climbableColliders) ? world.climbableColliders : [];
  for (const ob of world.colliders) {
    if (climbables.some((c) => c.x === ob.x && c.z === ob.z)) continue;
    const dx = p.x - ob.x;
    const dz = p.z - ob.z;
    const dist = Math.hypot(dx, dz);
    const minDist = ob.r + playerRadius;
    if (dist < minDist) {
      if (dist > 0.0001) {
        const push = (minDist - dist) / dist;
        p.x += dx * push;
        p.z += dz * push;
      } else {
        p.z += minDist;
      }
    }
  }
}

function resolveClimbableFloorAndWalls(p, world, dt = 0.016, playerRadius = 0.45) {
  let supportY = 0;
  if (!p || !world || !Array.isArray(world.climbableColliders)) return supportY;

  const projectedY = p.y + Math.max(0, vy * dt);

  for (const ob of world.climbableColliders) {
    const topY = typeof ob.topY === 'number' ? ob.topY : 1.0;
    const dx = p.x - ob.x;
    const dz = p.z - ob.z;
    const dist = Math.hypot(dx, dz);
    const minDist = ob.r + playerRadius;

    if (dist < minDist) {
      const canStepOrLand =
        (p.y >= topY - 0.25) ||
        (projectedY >= topY - 0.55 && vy >= -5.0);

      if (canStepOrLand) {
        if (topY > supportY) supportY = topY;
      } else if (dist > 0.0001) {
        const push = (minDist - dist) / dist;
        p.x += dx * push;
        p.z += dz * push;
      } else {
        p.z += minDist;
      }
    }
  }
  return supportY;
}

function setEnv(bg, fog, density, lum = 0.5) {
  if (!scene || !hemi || !sun) return;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(fog, density);
  hemi.intensity = 0.7 + lum * 1.2;
  sun.intensity = 0.8 + lum * 1.6;
}

function disposeGroup(g) {
  if (!g) return;
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
  });
}

function clearCurrent() {
  removeMiniSkip();
  if (cur && scene) { scene.remove(cur.group); disposeGroup(cur.group); cur = null; }
  if (player && scene) scene.remove(player.group);
  interactables = []; nearest = null; R = null;
}

// ---------- tokoh ----------
const glbCache = {};
function applyCostume(p) { if (p && typeof p.setCostume === 'function') p.setCostume(costumeById(S.costume)); }

function fallbackCharacter() {
  const h = HAIRS[S.hair] || HAIRS[0];
  const p = createCharacter({ gender: S.gender, hair: h.hair, eye: h.eye });
  applyCostume(p);
  return p;
}

async function makePlayer() {
  try {
    if (!(S.gender in glbCache)) glbCache[S.gender] = await tryLoadGLB(S.gender);
    const p = glbCache[S.gender] || fallbackCharacter();
    applyCostume(p);
    return p;
  } catch {
    return fallbackCharacter();
  }
}

// ---------- HUD ----------
function hudBadges() {
  const el = $('#hudBadges');
  if (el) el.innerHTML = ROOMS.map((r) => `<i class="${S.completed.includes(r.id) ? 'on' : ''}" title="${UI.esc(r.name)}"></i>`).join('');
}

function setObj() {
  const room = $('#hudRoom'), obj = $('#hudObj'), hint = $('#hudHint');
  if (hint) hint.textContent = '';
  hudBadges();
  if (!room || !obj) return;
  if (mode === 'hub') {
    room.textContent = 'Aula Museum';
    obj.textContent = S.completed.length < 8
      ? `Lewati Gerbang ${(ROOMS.find((r) => !S.completed.includes(r.id)) || ROOMS[0]).id} untuk masuk. (${S.completed.length}/8 selesai)`
      : S.secretOpened
        ? 'Lewati Pintu Keluar di balik meja peta.'
        : 'Susun delapan lambang di meja peta untuk memunculkan Pintu Keluar.';
  } else if (mode === 'gallery') {
    const G = S.gallery;
    room.textContent = GALLERY.title;
    obj.textContent = G.done.length >= GALLERY.missions.length
      ? 'Lewati pintu lengkung di ujung galeri untuk memilih tokoh.'
      : G.seen.length < GALLERY.displays.length
        ? `Lihat tiga pajangan (${G.seen.length}/3), lalu bicara dengan Macca.`
        : `Bicaralah dengan Macca untuk memulai misi (${G.done.length}/${GALLERY.missions.length}).`;
  } else if (mode === 'room' && R) {
    room.textContent = `${R.room.title}`;
    obj.textContent = {
      intro: `Bicaralah dengan ${R.room.guardian.name}.`,
      collect: `Temukan benda bercahaya (${R.found}/3)`,
      mini: R.parkour ? 'Lompati peti-peti sampai puncak tiang! (Spasi / tombol Lompat)' : 'Selesaikan tantangan.',
      artifact: 'Sentuh benda bercahaya di tengah ruangan.',
      done: 'Ruangan selesai. Kembali ke aula lewat pintu di kanan.'
    }[R.stage];
  }
}

// ---------- alur layar ----------
function showHud(on) { const el = $('#hud'); if (el) el.hidden = !on; }
function showDashEl(on) { const el = $('#dashboard'); if (el) el.hidden = !on; }

export async function showDashboard() {
  busy = true; mode = 'dashboard';
  clearCurrent();
  cur = buildStage();
  if (scene && cur) scene.add(cur.group);
  setEnv('#1c0f09', '#1c0f09', 0.0, 0.35);
  player = await makePlayer();
  if (player && scene) {
    player.group.position.set(0, 0, 0);
    player.group.rotation.y = 0;
    scene.add(player.group);
  }
  showHud(false); showDashEl(true);
  hooks.dash();
  busy = false;
}

export async function refreshPreview() {
  if (mode !== 'dashboard') return;
  if (player && scene) scene.remove(player.group);
  player = await makePlayer();
  if (player && scene) {
    player.group.position.set(0, 0, 0);
    scene.add(player.group);
  }
}

export function setLook(p) { Object.assign(S, p); setGender(S.gender); persist(); return refreshPreview(); }
const syncHero = () => setHero({ gender: S.gender, hair: (HAIRS[S.hair] || HAIRS[0]).hair });
export function equip(id) { S.costume = id; persist(); if (player) applyCostume(player); }
export function resetProgress() {
  Object.assign(S, { completed: [], stars: {}, costume: DEFAULT_COSTUME.id, seenProlog: false, secretOpened: false, finished: false });
  persist();
}
export async function resetAll() {
  resetProgress();
  Object.assign(S, { galleryDone: false, gallery: { intro: false, seen: [], done: [] } });
  persist();
  await UI.curtain(true);
  await enterGallery(); // mulai lagi dari Galeri Pembuka
}

// Dipanggil saat tombol START GAME ditekan: Galeri Pembuka dulu (sekali), baru dashboard pemilihan tokoh.
export async function begin() {
  if (S.galleryDone) { await showDashboard(); return; }
  showDashEl(false);
  await enterGallery();
}

export async function startNew() {
  if (S.completed.length || S.seenProlog) {
    const ok = await UI.confirmBox('Mulai petualangan baru?', 'Progres lama (lencana dan pakaian) akan dihapus. Nama dan tampilan tokoh tetap.', 'Mulai baru', 'Batal');
    if (!ok) return;
    resetProgress();
    applyCostume(player);
  }
  showDashEl(false); startAmbient(); sfx.pick();
  await playOpening();
  await enterHub();
}

export async function continueGame() {
  showDashEl(false); startAmbient(); sfx.pick();
  await playOpening();
  await enterHub();
}

async function playOpening() {
  if (S.seenProlog) return;
  syncHero(); setGender(S.gender);
  await Cinema.playIntro();
  S.seenProlog = true; persist();
}

function place(p, h) {
  pos.copy(p); vy = 0; grounded = true; heading = h;
  if (player) {
    player.group.position.copy(pos);
    player.group.rotation.y = heading;
  }
}

async function enterGallery() {
  busy = true;
  showDashEl(false);
  await UI.curtain(true);
  clearCurrent();
  if (!player) player = await makePlayer();
  applyCostume(player);
  const w = buildGallery(); cur = w; scene.add(w.group);
  if (player) scene.add(player.group);
  setEnv('#3a2414', '#3a2414', 0.007, 0.55);
  mode = 'gallery';
  place(w.spawn, Math.PI); camYaw = 0;
  w.setReady(S.gallery.done.length >= GALLERY.missions.length);
  interactables = [
    ...w.displays.map((d) => ({ pos: d.pos, r: d.r, label: `Lihat ${d.label}`, fn: () => viewDisplay(d.id) })),
    { pos: w.maccaPos, r: 2.8, label: 'Bicara dengan Macca', fn: talkGallery },
    { pos: w.exitPos, r: 3.2, label: 'Lanjut memilih tokoh', fn: leaveGallery }
  ];
  showHud(true); setObj();
  await UI.curtain(false);
  if (!S.gallery.intro) {
    busy = true;
    await UI.titleCard(GALLERY.title, GALLERY.sub, 2400);
    await UI.say(GALLERY.title, GALLERY.intro);
    S.gallery.intro = true; persist();
  }
  busy = false;
}

async function viewDisplay(id) {
  const d = GALLERY.displays.find((x) => x.id === id), G = S.gallery;
  busy = true;
  await UI.info(d.title, `<p>${UI.esc(d.body)}</p>`);
  if (!G.seen.includes(id)) {
    G.seen.push(id); persist();
    UI.toast(`Pajangan dilihat (${G.seen.length}/${GALLERY.displays.length})`);
    if (G.seen.length === GALLERY.displays.length) UI.toast('Semua pajangan sudah dilihat. Bicaralah dengan Macca!', 4200);
  }
  setObj();
  busy = false;
}

async function talkGallery() {
  const G = S.gallery, total = GALLERY.missions.length;
  busy = true;
  if (G.done.length >= total) {
    await UI.say('Macca', ['Misi sudah selesai semua. Lewati pintu lengkung di ujung galeri menuju aula.']);
  } else if (G.seen.length < GALLERY.displays.length) {
    await UI.say('Macca', [`Masih ada ${GALLERY.displays.length - G.seen.length} pajangan yang belum kamu lihat. Dekati dan tekan E.`]);
  } else {
    await UI.say(GALLERY.title, GALLERY.missionStart);
    for (const m of GALLERY.missions) {
      if (G.done.includes(m.id)) continue;
      const stars = await UI.quiz(m);
      G.done.push(m.id);
      S.costume = m.costume.id; applyCostume(player); persist();
      await UI.reward(m, stars);
      if (G.done.length < total) await UI.say(GALLERY.title, GALLERY.afterFirst);
    }
    await UI.say(GALLERY.title, GALLERY.done);
    cur.setReady(true);
  }
  setObj();
  busy = false;
}

async function leaveGallery() {
  if (S.gallery.done.length < GALLERY.missions.length) { UI.toast('Selesaikan dua misi Macca dulu sebelum lanjut memilih tokoh.', 3600); return; }
  busy = true;
  S.galleryDone = true; persist();
  await UI.curtain(true);
  await showDashboard(); // lanjut ke pemilihan tokoh
  await UI.curtain(false);
  busy = false;
}

async function enterHub(fromId) {
  busy = true;
  await UI.curtain(true);
  clearCurrent();
  const w = buildHub(); cur = w; scene.add(w.group);
  if (player) scene.add(player.group);
  w.refresh(S.completed, S.secretOpened);
  // gerbang terkunci tidak bisa dilewati
  w.portals.forEach((p) => { if (!gateOpen(p.id)) w.colliders.push({ x: p.pos.x * 15 / 14, z: p.pos.z * 15 / 14, r: 1.9 }); });
  setEnv('#241309', '#241309', 0.006, 0.5);
  mode = 'hub';
  if (fromId) {
    const p = w.portals.find((x) => x.id === fromId).pos.clone().multiplyScalar(0.72);
    place(p, Math.atan2(-p.x, -p.z)); camYaw = Math.atan2(p.x, p.z);
  } else { place(w.spawn, Math.PI); camYaw = 0; }
  interactables = [
    { pos: w.bookPos, r: 2.6, label: 'Baca papan museum', fn: () => say('Papan Museum', SIGN) },
    { pos: w.mirrorPos, r: 2.6, label: 'Ganti pakaian', fn: openWardrobe },
    { pos: w.tablePos, r: 4.2, get label() { return gateReady() ? 'Susun delapan lambang di meja peta' : 'Lihat peta pulau'; }, fn: () => (gateReady() ? solveGate() : showMap()) },
    { pos: w.secretPos, r: 3.2, label: 'Lewati Pintu Keluar', active: () => S.secretOpened, fn: finale }
  ];
  showHud(true); setObj();
  await UI.curtain(false);
  if (S.completed.length >= 8 && !S.secretOpened) UI.toast('Susun delapan lambang di meja peta untuk memunculkan Pintu Keluar.', 4800);
  busy = false;
}

async function enterRoom(id) {
  busy = true;
  await UI.curtain(true);
  clearCurrent();
  const room = ROOMS[id - 1], w = buildRoom(room);
  cur = w; scene.add(w.group);
  if (player) scene.add(player.group);
  const l = new THREE.Color(room.sky).getHSL({}).l;
  setEnv(room.sky, room.fog, 0.011, l);
  mode = 'room';
  R = { id, room, w, stage: 'intro', found: 0, orbs: [] };
  place(w.spawn, Math.PI); camYaw = 0;
  interactables = [
    { pos: w.guardianPos, r: 2.8, label: `Bicara dengan ${room.guardian.name}`, fn: talkGuardian },
    { pos: w.pedestalPos, r: 2.8, label: 'Sentuh benda bercahaya', fn: touchArtifact },
    { pos: w.exitPos, r: 3, label: 'Kembali ke aula', fn: () => enterHub(id) }
  ];
  showHud(true); setObj();
  await UI.curtain(false);
  UI.toast(`${room.title} · ${room.sub}`, 3600);
  busy = false;
}

async function finale() {
  busy = true;
  await UI.curtain(true);
  syncHero(); setGender(S.gender);
  await Cinema.playEnding();
  await UI.curtain(false);
  if (!S.finished) {
    S.finished = true; S.costume = GOLD_COSTUME.id; persist();
    applyCostume(player); setObj();
    UI.toast('Pakaian Penjelajah Museum diperoleh!', 3500);
  }
  const choice = await UI.ending(heroName());
  if (choice === 'dash') { await UI.curtain(true); await showDashboard(); await UI.curtain(false); busy = false; return; }
  if (choice === 'again') {
    const ok = await UI.confirmBox('Ulangi game dari awal?', 'Semua lencana dan pakaian akan di-reset. Yakin ingin mengulang petualangan?', 'Ya, ulangi', 'Tidak');
    if (ok) { resetProgress(); applyCostume(player); await enterHub(); return; }
  }
  busy = false;
}

// ---------- logika ruangan ----------
const speak = (l) => (l.who === 'narr' ? l : { ...l, text: `“${l.text}”` });
const tweenMs = (ms, fn) => new Promise((res) => { const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
async function say(who, lines) { busy = true; await UI.say(who, lines); busy = false; }

// Gerbang N hanya terbuka bila gerbang N-1 sudah selesai (gerbang 1 selalu terbuka)
const gateOpen = (id) => id === 1 || S.completed.includes(id - 1);
let lockToastAt = 0;
// Masuk gerbang cukup dengan berjalan melewatinya; gerbang terkunci memunculkan pesan
function hubLogic() {
  if (busy || UI.isOpen() || !cur || !cur.portals) return;
  for (const p of cur.portals) {
    const d = Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z);
    if (gateOpen(p.id)) {
      if (d < 2.2) { enterRoom(p.id); return; }
    } else if (d < 3.2 && performance.now() > lockToastAt) {
      lockToastAt = performance.now() + 2800;
      sfx.bad();
      UI.toast(`Gerbang ${p.id} terkunci. Selesaikan Gerbang ${p.id - 1} dulu.`, 2600);
    }
  }
}

const gateReady = () => S.completed.length >= 8 && !S.secretOpened;

async function solveGate() {
  busy = true;
  await UI.say('Meja Peta', [{ who: 'narr', text: 'Delapan lambang cahaya melayang di atas meja peta dan bergetar pelan, menunggu dicocokkan dengan petunjuk. Hati-hati, salah terlalu banyak akan mengacak ulang semuanya.' }]);
  await MG.gatePuzzle(ROOMS);
  S.secretOpened = true; persist();
  cur.refresh(S.completed, true); sfx.win(); setObj();
  UI.toast('Pintu Keluar muncul di balik meja peta!', 4200);
  busy = false;
}

async function showMap() {
  busy = true;
  await UI.info('Peta pulau', `<p>Setiap ruangan yang selesai menyalakan satu pulau di peta.</p>
    <p>${ROOMS.map((r) => `${S.completed.includes(r.id) ? '✔' : '○'} ${UI.esc(r.name)}`).join('<br>')}</p>
    <p>${S.completed.length} dari 8 ruangan selesai.</p>`);
  busy = false;
}

async function openWardrobe() {
  if (busy || UI.isOpen() || mode === 'dashboard') return;
  busy = true;
  const ok = unlockedIds();
  const list = allCostumes().map((c) => ({ ...c, locked: !ok.includes(c.id) }));
  const id = await UI.wardrobe(list, S.costume);
  if (id) { equip(id); sfx.pick(); }
  busy = false;
}

async function talkGuardian() {
  const room = R.room, nm = room.guardian.name;
  busy = true;
  if (R.stage === 'intro') {
    await UI.titleCard(room.title, room.sub, 2200);
    await UI.say(room.title, room.intro);
    R.stage = 'collect'; spawnOrbs(); setObj();
  } else if (R.stage === 'collect') {
    await UI.say(nm, [`Masih ada ${3 - R.found} benda bercahaya yang belum kamu temukan. Ikuti petunjuk panas dan dingin di layar.`]);
  } else if (R.stage === 'artifact') {
    await UI.say(nm, ['Benda bercahaya sudah menyala di tengah ruangan. Coba sentuh.']);
  } else if (R.stage === 'done') {
    await UI.say(nm, ['Ayo lanjut. Pintu di sebelah kanan akan membawamu kembali ke aula.']);
  }
  busy = false;
}

function spawnOrbs() {
  R.w.itemPos.forEach((p, i) => {
    const high = i === 2;
    const pp = high ? new THREE.Vector3(p.x, 2.7, p.z) : p;
    const o = orb(0xffd37a, 0.34);
    o.position.copy(pp);
    R.w.group.add(o);
    R.orbs.push({ obj: o, pos: pp, got: false, name: R.room.items[i], base: pp.y, high });
  });
  UI.toast('Tiga benda bercahaya tersembunyi di ruangan ini. Yang melayang tinggi harus diraih dengan melompat (Spasi)!', 5200);
}

// ---------- tantangan lompat 3D (gerbang Pinisi) ----------
function removeMiniSkip() {
  const b = document.getElementById('bMiniSkip'); if (b) b.remove();
  if (miniSkipTimer) { clearTimeout(miniSkipTimer); miniSkipTimer = 0; }
}

function runParkour() {
  const pk = R.w.parkour;
  return new Promise((res) => {
    R.parkour = pk; R.parkourDone = res;
    pk.activate();
    UI.toast('Lompati tumpukan peti sampai ke puncak tiang, lalu sentuh cahaya layar!', 5200);
    busy = false; setObj();
    miniSkipTimer = setTimeout(() => {
      if (!R || !R.parkour) return;
      const b = document.createElement('button');
      b.id = 'bMiniSkip'; b.textContent = 'Lewati tantangan ▶';
      b.onclick = () => finishParkour(false);
      document.body.appendChild(b);
    }, 45000);
  });
}

function finishParkour(won) {
  if (!R || !R.parkour) return;
  const done = R.parkourDone;
  R.parkour = null; R.parkourDone = null; removeMiniSkip();
  busy = true;
  R.w.parkour.hide();
  if (won) { sfx.win(); UI.toast('Layar Pinisi terpasang!', 3000); }
  done();
}

function parkourLogic() {
  const pk = R.parkour;
  if (!pk || busy) return;
  if (Math.hypot(pk.x - pos.x, pk.z - pos.z) < 1.5 && pos.y >= pk.top - 0.1) finishParkour(true);
}

async function afterCollect() {
  busy = true;
  await UI.say(R.room.guardian.name, [R.room.preMini]);
  R.stage = 'mini'; setObj();
  if (R.room.mini.type === 'parkour') await runParkour(); else await MG[R.room.mini.type](R.room.mini);
  R.stage = 'artifact'; R.w.activateArtifact();
  sfx.win(); UI.toast('Benda bercahaya di tengah ruangan kini menyala!', 3200);
  setObj();
  busy = false;
}

async function touchArtifact() {
  if (R.stage !== 'artifact') {
    UI.toast(R.stage === 'done' ? 'Ruangan ini sudah selesai.' : 'Benda ini belum bersinar. Bicaralah dengan penjaga dan temukan petunjuk.', 3000);
    return;
  }
  const room = R.room;
  busy = true;
  await UI.lore(room);
  const stars = await UI.quiz(room);
  if (!S.completed.includes(room.id)) S.completed.push(room.id);
  S.stars[room.id] = Math.max(S.stars[room.id] || 0, stars);
  S.costume = room.costume.id;
  applyCostume(player); persist();
  R.stage = 'done'; setObj();
  await UI.reward(room, stars);
  await UI.say(room.title, room.outro);
  if (room.id === 8) {
    sfx.win();
    await UI.say('Ruang Terakhir', FINALE.slice(0, 10).map(speak));
    const gd = R.w.guard.group;
    await tweenMs(1400, (k) => { gd.scale.setScalar(Math.max(0.001, 1 - k)); gd.position.y = k * 1.2; });
    gd.visible = false; R.w.guardLabel.visible = false; R.w.mark.visible = false;
    await UI.say('Ruang Terakhir', FINALE.slice(10, 12).map(speak));
    UI.toast('Kembali ke aula dan susun delapan lambang di meja peta.', 4800); setObj();
  }
  busy = false;
}

function roomLogic(dt) {
  if (R.stage === 'mini' && R.parkour) { parkourLogic(); return; }
  if (R.stage !== 'collect' || busy) return;
  let nearD = Infinity, nearOrb = null;
  for (const o of R.orbs) {
    if (o.got) continue;
    const d = Math.hypot(o.pos.x - pos.x, o.pos.z - pos.z);
    if (d < nearD) { nearD = d; nearOrb = o; }
    if (d < 1.7 && (!o.high || pos.y > 0.8)) {
      o.got = true; R.w.group.remove(o.obj); R.found++;
      sfx.pick(); UI.toast(`Ditemukan: ${o.name} (${R.found}/3)`);
      setObj();
      if (R.found >= 3) { afterCollect(); return; }
    }
  }
  let hint = nearD === Infinity ? '' : nearD < 4 ? 'Petunjuk: sangat panas!' : nearD < 8 ? 'Petunjuk: hangat' : nearD < 13 ? 'Petunjuk: sejuk' : 'Petunjuk: dingin';
  if (nearOrb && nearOrb.high && nearD < 3 && pos.y < 0.8) hint = 'Benda ini melayang tinggi: tekan Spasi / Lompat!';
  const hintEl = $('#hudHint');
  if (hintEl) hintEl.textContent = hint;
  const t = tAll;
  R.orbs.forEach((o, i) => { if (!o.got) { o.obj.position.y = o.base + Math.sin(t * 2 + i) * 0.2; o.obj.rotation.y = t * 1.5; } });
}

// ---------- gerak, kamera, interaksi ----------
function updatePlayer(dt) {
  const ui = busy || UI.isOpen();
  let mx = 0, mz = 0;
  if (!ui) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  }
  const moving = mx !== 0 || mz !== 0, run = keys.has('ShiftLeft') || keys.has('ShiftRight');
  if (moving) {
    const len = Math.hypot(mx, mz); mx /= len; mz /= len;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const dx = fx * mz + rx * mx, dz = fz * mz + rz * mx;
    let sp = run ? 8.5 : 4.8;
    if (!grounded && sp > 5.6) sp = 5.6;
    pos.x += dx * sp * dt; pos.z += dz * sp * dt;
    heading = Math.atan2(dx, dz);
    const lim = cur.radius || 17, d = Math.hypot(pos.x, pos.z);
    if (d > lim) { pos.x *= lim / d; pos.z *= lim / d; }
  }
  resolveWorldCollisions(pos, cur, 0.45);
  const baseGround = surfaceAt(pos.y);
  const obGround = resolveClimbableFloorAndWalls(pos, cur, dt, 0.45);
  const gy = Math.max(baseGround, obGround);
  vy -= GRAV * dt; pos.y += vy * dt;
  if (pos.y <= gy) { pos.y = gy; vy = 0; }
  grounded = pos.y <= gy + 0.001;
  if (player) {
    player.group.position.copy(pos);
    player.group.rotation.y += angleDiff(player.group.rotation.y, heading) * Math.min(1, dt * 12);
    player.update(dt, moving, run, !grounded);
  }
}

function surfaceAt(y) {
  let ground = 0;
  const P = cur && cur.platforms;
  if (!P) return ground;
  for (const p of P) {
    const m = p.half + 0.28, dx = pos.x - p.x, dz = pos.z - p.z;
    if (Math.abs(dx) >= m || Math.abs(dz) >= m) continue;
    if (y >= p.top - 0.3) ground = Math.max(ground, p.top);
    else if (Math.abs(dx) > Math.abs(dz)) pos.x = p.x + Math.sign(dx || 1) * m;
    else pos.z = p.z + Math.sign(dz || 1) * m;
  }
  return ground;
}

export function jump() {
  if (busy || UI.isOpen() || mode === 'dashboard' || Cinema.active || !cur || !player || !grounded) return;
  vy = JUMP_V; grounded = false;
  sfx.tone(480, 0.12, 'triangle', 0.14); sfx.tone(720, 0.14, 'triangle', 0.1, 0.05);
}

function updateCamera(dt) {
  const target = new THREE.Vector3(pos.x, pos.y * 0.6 + 1.45, pos.z);
  const off = new THREE.Vector3(Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), Math.cos(camYaw) * Math.cos(camPitch)).multiplyScalar(camDist);
  const want = target.clone().add(off);
  want.y = Math.max(0.5, want.y);
  camera.position.lerp(want, 1 - Math.exp(-dt * 10));
  camera.lookAt(target);
}

function updateInteract() {
  const prompt = $('#prompt');
  if (!prompt) return;
  nearest = null;
  if (!busy && !UI.isOpen()) {
    let best = Infinity;
    for (const it of interactables) {
      if (it.active && !it.active()) continue;
      const d = Math.hypot(it.pos.x - pos.x, it.pos.z - pos.z);
      if (d < it.r && d < best) { best = d; nearest = it; }
    }
  }
  if (nearest) { prompt.hidden = false; prompt.innerHTML = `<kbd>E</kbd>${UI.esc(nearest.label)}`; } else prompt.hidden = true;
}

function interact() { if (nearest && !busy && !UI.isOpen()) { sfx.click(); nearest.fn(); } }

async function pauseMenu() {
  if (mode === 'dashboard' || busy || UI.isOpen()) return;
  busy = true;
  const a = await UI.pause();
  if (a === 'hub') { if (mode === 'gallery' && !S.galleryDone) { UI.toast('Selesaikan misi Macca di galeri dulu.', 3200); busy = false; } else if (mode === 'hub') busy = false; else await enterHub(R && R.id); }
  else if (a === 'dash') { await UI.curtain(true); await showDashboard(); await UI.curtain(false); busy = false; }
  else busy = false;
}

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  tAll += dt;
  if (Cinema.active) { Cinema.update(dt); requestAnimationFrame(frame); return; }
  if (mode === 'dashboard') {
    if (cur) cur.update(tAll);
    if (player) { player.group.rotation.y += dt * 0.55; player.update(dt, false, false); }
    camera.position.set(0, 1.75, 4.6); camera.lookAt(0, 1.15, 0);
  } else if (cur && player) {
    cur.update(tAll, dt);
    updatePlayer(dt); updateCamera(dt); updateInteract();
    if (mode === 'room' && R) roomLogic(dt);
    else if (mode === 'hub') hubLogic();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

export function init(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
  Cinema.init(renderer, camera, canvas);
  clock = new THREE.Clock();
  hemi = new THREE.HemisphereLight('#ffe2b8', '#4a2e1c', 1.4);
  sun = new THREE.DirectionalLight('#ffd9a0', 2.2);
  sun.position.set(12, 22, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0005;
  scene.add(hemi, sun, sun.target);

  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  let drag = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => (drag = false));
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || mode === 'dashboard' || Cinema.active) return;
    camYaw -= (e.clientX - lx) * 0.006;
    camPitch = Math.min(1.15, Math.max(0.1, camPitch + (e.clientY - ly) * 0.004));
    lx = e.clientX; ly = e.clientY;
  });
  canvas.addEventListener('wheel', (e) => { camDist = Math.min(13, Math.max(4, camDist + e.deltaY * 0.005)); }, { passive: true });

  addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && mode !== 'dashboard') e.preventDefault();
    keys.add(e.code);
    if (e.code === 'KeyE') interact();
    if (e.code === 'Space' && !e.repeat) jump();
    if (e.code === 'KeyC') openWardrobe();
    if (e.code === 'Escape') pauseMenu();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const bWard = $('#bWard'); if (bWard) bWard.onclick = openWardrobe;
  const bJump = $('#bJump'); if (bJump) bJump.onpointerdown = (e) => { e.preventDefault(); jump(); };
  const bPause = $('#bPause'); if (bPause) bPause.onclick = pauseMenu;
  const bInteract = $('#bInteract');
  if (bInteract) bInteract.onpointerdown = (e) => { e.preventDefault(); interact(); };

  const joyZone = document.getElementById('joystick-zone');
  const joyStick = document.getElementById('joystick-stick');
  if (joyZone && joyStick) {
    let joyId = null;
    const maxDist = 35;

    const clearMoveKeys = () => {
      ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].forEach(k => keys.delete(k));
    };

    const updateJoy = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }
      joyStick.style.transform = `translate(${dx}px, ${dy}px)`;

      clearMoveKeys();
      const deadzone = 10;
      if (dy < -deadzone) { keys.add('KeyW'); keys.add('ArrowUp'); }
      if (dy > deadzone)  { keys.add('KeyS'); keys.add('ArrowDown'); }
      if (dx < -deadzone) { keys.add('KeyA'); keys.add('ArrowLeft'); }
      if (dx > deadzone)  { keys.add('KeyD'); keys.add('ArrowRight'); }
    };

    joyZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      joyId = e.pointerId;
      joyZone.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });

    joyZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyId) return;
      e.preventDefault();
      e.stopPropagation();
      updateJoy(e.clientX, e.clientY);
    });

    const resetJoy = (e) => {
      if (e.pointerId !== joyId) return;
      joyId = null;
      joyStick.style.transform = 'translate(0px, 0px)';
      clearMoveKeys();
    };

    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);
  }
  frame();
}