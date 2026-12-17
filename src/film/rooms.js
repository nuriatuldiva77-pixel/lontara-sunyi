import * as THREE from 'three';
import { mat, woodTexture, stoneTexture, fabricTexture, fireGlowTexture } from './textures.js';
import { makeTongkonan, makePinisi, makeGendang } from './props.js';
import { makeBadik, makeLontara, makeSultan, makeCoto, makeLosari } from './props2.js';
import { makeKakekMuda, makeBalla, animatePerson, animateBalla } from './characters.js';

const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, material, x = 0, y = 0, z = 0, parent) => {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)); m.position.set(x, y, z); if (parent) parent.add(m); return m;
};

// Konfigurasi tiap ruangan: warna dinding, kain, intensitas cahaya, dan relik
export const ROOMS = [
  { id: 'tongkonan', wall: '#7a4a28', cloth: ['#7a1f16', '#d9a441'], light: 1.0, relic: makeTongkonan, ped: 0.55 },
  { id: 'pinisi', wall: '#5a6a5a', cloth: ['#2a4a5a', '#e8d6a8'], light: 1.0, relic: () => makePinisi(false), ped: 0.55 },
  { id: 'gendang', wall: '#8a5a30', cloth: ['#8a2a1a', '#e0b050'], light: 1.05, relic: makeGendang, ped: 0.15 },
  { id: 'badik', wall: '#4a3a2e', cloth: ['#2a1a10', '#b8903a'], light: 0.85, relic: makeBadik, ped: 0.2 },
  { id: 'lontara', wall: '#33231a', cloth: ['#3a1a10', '#8a6a30'], light: 0.55, relic: makeLontara, ped: 0.0 },
  { id: 'sultan', wall: '#6a2a1e', cloth: ['#8c1a14', '#e0b050'], light: 1.1, relic: makeSultan, ped: 0.0 },
  { id: 'coto', wall: '#8a5a32', cloth: ['#7a2a14', '#e8c070'], light: 1.15, relic: makeCoto, ped: 0.0 },
  { id: 'losari', wall: '#8a6a40', cloth: ['#9a4a20', '#f0c070'], light: 1.1, relic: makeLosari, ped: 0.45 }
];

export function makeRoom(index) {
  const cfg = ROOMS[index];
  const scene = new THREE.Scene();
  const bg = new THREE.Color(cfg.wall).multiplyScalar(0.25);
  scene.background = bg; scene.fog = new THREE.Fog(bg, 10, 32);
  scene.add(new THREE.HemisphereLight('#f4d4a0', '#3a2010', 0.55 * cfg.light));
  const key = new THREE.DirectionalLight('#ffd9a0', 0.8 * cfg.light);
  key.position.set(4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 }); key.shadow.bias = -0.0006; scene.add(key);

  // lantai batu + karpet bundar
  const floor = sh(new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 18), new THREE.MeshStandardMaterial({ map: stoneTexture('#8a7255', [7, 9]), roughness: 0.95 }))); floor.position.set(0, -0.15, 0); scene.add(floor);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ map: fabricTexture(cfg.cloth[0], cfg.cloth[1], [5, 5]), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.y = 0.01; rug.receiveShadow = true; scene.add(rug);
  // dinding papan kayu
  const wallM = new THREE.MeshStandardMaterial({ map: woodTexture(cfg.wall, [6, 2]), roughness: 0.9 });
  box(14, 6, 0.3, wallM, 0, 3, -9, scene); box(0.3, 6, 18, wallM, -7, 3, 0, scene); box(0.3, 6, 18, wallM, 7, 3, 0, scene);
  box(14, 0.3, 18, mat.darkWood(), 0, 6.1, 0, scene);
  for (let z = -8; z <= 8; z += 4) box(14, 0.28, 0.28, mat.darkWood(), 0, 5.85, z, scene);
  // tiang dan lengkung samping
  [-1, 1].forEach((s) => { for (let z = -6; z <= 6; z += 4) {
    const col = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6, 14), mat.wood('#5a3418'))); col.position.set(s * 6.5, 3, z); scene.add(col);
    box(0.7, 0.3, 0.7, mat.gold(), s * 6.5, 0.15, z, scene);
  } });
  // kain tenun gantung di dinding
  [-4, 4].forEach((x) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshStandardMaterial({ map: fabricTexture(cfg.cloth[0], cfg.cloth[1], [2, 4]), roughness: 1, side: THREE.DoubleSide })); b.position.set(x, 3.4, -8.8); scene.add(b); box(1.8, 0.1, 0.1, mat.gold(), x, 5.0, -8.8, scene); });

  // lentera gantung
  const lanterns = [];
  [[-4.5, -3], [4.5, -3], [-4.5, 3], [4.5, 3]].forEach(([x, z], i) => {
    const l = new THREE.Group(); l.position.set(x, 4.6, z);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.5, 4), new THREE.MeshBasicMaterial({ color: '#2a1608' })); cord.position.y = 0.85; l.add(cord);
    const body = sh(new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), new THREE.MeshBasicMaterial({ color: '#ffc468' }))); body.scale.y = 1.2; l.add(body);
    const cap = sh(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 10), mat.gold())); cap.position.y = 0.4; l.add(cap);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlowTexture(), blending: THREE.AdditiveBlending, transparent: true, opacity: 0.7, depthWrite: false })); halo.scale.setScalar(2.4); l.add(halo);
    if (i < 2) { const pl = new THREE.PointLight('#ffb454', 1.6 * cfg.light, 16, 1.5); l.add(pl); l.userData.pl = pl; }
    l.userData.seed = i * 1.7; scene.add(l); lanterns.push(l);
  });

  // pedestal
  const ped = new THREE.Group(); scene.add(ped);
  const pTop = cfg.ped;
  if (pTop > 0) {
    const stepM = mat.stone('#9a8466');
    const p1 = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.18, 36), stepM)); p1.position.y = 0.09; ped.add(p1);
    const p2 = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, pTop, 36), mat.wood('#4a2a12'))); p2.position.y = 0.18 + pTop / 2; ped.add(p2);
    const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.04, 8, 40), mat.gold())); ring.rotation.x = Math.PI / 2; ring.position.y = 0.18 + pTop; ped.add(ring);
  }
  const relic = cfg.relic(); relic.position.y = pTop > 0 ? 0.18 + pTop : 0; relic.position.z = cfg.id === 'sultan' ? 0.4 : 0; scene.add(relic);
  relic.userData.isRelic = true;

  // pintu keluar di dinding belakang
  const door = new THREE.Group(); door.position.set(0, 0, -8.8); scene.add(door);
  box(3.6, 4.2, 0.4, mat.darkWood(), 0, 2.1, -0.05, door);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.6), new THREE.MeshBasicMaterial({ color: '#ffd890' })); light.position.set(0, 1.9, 0.12); light.visible = false; door.add(light);
  const panelM = new THREE.MeshStandardMaterial({ map: woodTexture('#6b3f1d', [1, 2]), roughness: 0.8 });
  const pL = box(1.4, 3.6, 0.18, panelM, -0.7, 1.9, 0.2, door), pR = box(1.4, 3.6, 0.18, panelM, 0.7, 1.9, 0.2, door);
  [pL, pR].forEach((p, i) => { const k = sh(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat.gold())); k.position.set(i ? -0.5 : 0.5, 0, 0.12); p.add(k); const e = sh(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.05), mat.gold())); e.position.set(0, 1.2, 0.1); p.add(e); });
  const lock = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlowTexture(), color: '#a8322a', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); lock.scale.setScalar(2.2); lock.position.set(0, 1.9, 0.5); door.add(lock);
  let doorOpen = 0, doorTarget = 0;

  // debu melayang
  const dustN = 90, dg = new THREE.BufferGeometry(), da = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) da.set([(Math.random() - 0.5) * 12, Math.random() * 5, (Math.random() - 0.5) * 16], i * 3);
  dg.setAttribute('position', new THREE.BufferAttribute(da, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ffe2a8', size: 0.05, transparent: true, opacity: 0.6, depthWrite: false })); scene.add(dust);

  // tokoh
  const kakek = makeKakekMuda(); kakek.position.set(-3.1, 0, 3.4); kakek.rotation.y = 0.55; scene.add(kakek);
  const balla = makeBalla(); balla.position.set(3.1, 0.25, 3.4); balla.rotation.y = -0.55; scene.add(balla);

  // ayam Sultan bisa berlari ke pintu
  let chase = null;
  const runAyam = () => {
    const ayam = relic.userData.ayam; if (!ayam) return;
    const wp = new THREE.Vector3(); ayam.getWorldPosition(wp); relic.remove(ayam); ayam.position.copy(wp); ayam.scale.setScalar(0.9); scene.add(ayam);
    chase = { ayam, t: 0 };
  };

  const state = { touched: false };
  const api = {
    scene, id: cfg.id, name: cfg.id, relic, kakek, balla, door,
    cam: { pos: [0, 2.9, 10.4], look: [0, 1.5, 0], orbit: 0.55, dist: [5, 13] }, target: new THREE.Vector3(0, 1.5, 0),
    openDoor() { doorTarget = 1; light.visible = true; lock.visible = false; },
    touch() { state.touched = true; },
    runAyam,
    update(t, dt) {
      lanterns.forEach((l) => { l.rotation.z = Math.sin(t * 0.8 + l.userData.seed) * 0.04; if (l.userData.pl) l.userData.pl.intensity = (1.5 + Math.sin(t * 8 + l.userData.seed) * 0.2) * cfg.light; });
      if (relic.userData.anim) relic.userData.anim(t);
      const g = relic.userData.glow, h = relic.userData.halo;
      const pulse = state.touched ? 0.12 : 0.3 + Math.sin(t * 3) * 0.12;
      if (g) { g.material.opacity = pulse; g.scale.setScalar(1 + Math.sin(t * 3) * 0.04); }
      if (h) h.material.opacity = state.touched ? 0.25 : 0.55 + Math.sin(t * 3) * 0.3;
      doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 2.2);
      pL.position.x = -0.7 - doorOpen * 1.3; pR.position.x = 0.7 + doorOpen * 1.3;
      lock.material.opacity = 0.35 + Math.sin(t * 4) * 0.25;
      const p = dg.attributes.position; for (let i = 0; i < dustN; i++) { p.setY(i, (p.getY(i) + dt * 0.08) % 5); p.setX(i, p.getX(i) + Math.sin(t + i) * 0.0015); } p.needsUpdate = true;
      animatePerson(kakek, t, kakek.userData.mode || 'idle', 1); animateBalla(balla, t);
      if (chase) {
        chase.t += dt; const a = chase.ayam, k = Math.min(1, chase.t / 2.8);
        a.position.x += (0 - a.position.x) * 0.04; a.position.z += (-8 - a.position.z) * Math.min(1, dt * 0.9);
        a.rotation.y = Math.PI + Math.sin(chase.t * 9) * 0.05;
        a.userData.head.position.y = 1.08 + Math.sin(chase.t * 14) * 0.03; a.userData.tail.rotation.x = Math.sin(chase.t * 10) * 0.08; a.position.y = Math.abs(Math.sin(chase.t * 12)) * 0.08;
        if (k >= 1 && !chase.done) { chase.done = true; scene.remove(a); }
      }
    },
    actors: { kakek, balla }
  };
  return api;
}
