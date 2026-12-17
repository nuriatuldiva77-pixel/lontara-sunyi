import * as THREE from 'three';
import { mat } from './textures.js';

const M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function mesh(geo, material, pos = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

/**
 * Orang bergaya boneka kayu halus: kepala bulat, badan kapsul, lengan & kaki bersendi.
 * opts: skin, shirt, pants, hair, hat ('songkok'|'bugis'|'none'), beard, scale, sarong
 */
export function createPerson(opts = {}) {
  const o = Object.assign({ skin: '#c68a5a', shirt: '#8c3b22', pants: '#3b2a1c', hair: '#1e120a', hat: 'none', beard: null, scale: 1, sarong: null, glow: false, female: false, bun: false }, opts);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skin = M(o.skin, 0.62);
  const pantsMat = M(o.pants, 0.85);
  const shirtMat = M(o.shirt, 0.85);

  // kaki + sepatu proporsional
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.115, 0.78, 0); legR.position.set(0.115, 0.78, 0);
  [legL, legR].forEach((l) => {
    mesh(new THREE.CapsuleGeometry(0.085, 0.48, 8, 14), pantsMat, [0, -0.29, 0], l);
    mesh(new THREE.SphereGeometry(0.095, 12, 10), M('#2a1a0e', 0.75), [0, -0.65, 0.045], l).scale.set(1.02, 0.58, 1.48);
    body.add(l);
  });

  // torso + bahu menyatu halus
  const torso = new THREE.Group(); torso.position.y = 0.78; body.add(torso);
  const tg = mesh(new THREE.CapsuleGeometry(0.215, 0.4, 10, 18), shirtMat, [0, 0.32, 0], torso);
  tg.scale.set(o.female ? 0.88 : 1.02, 1, o.female ? 0.72 : 0.78);
  mesh(new THREE.CapsuleGeometry(0.08, 0.42, 6, 12), shirtMat, [0, 0.54, 0], torso).rotation.z = Math.PI / 2;

  if (o.sarong) { // sarung tenun di pinggang
    const long = o.female; // perempuan: kain panjang sampai betis
    const s = mesh(new THREE.CylinderGeometry(0.25, long ? 0.38 : 0.31, long ? 0.72 : 0.38, 20), mat.cloth(o.sarong), [0, long ? -0.12 : 0.05, 0], torso);
    s.scale.z = 0.85;
    mesh(new THREE.TorusGeometry(0.255, 0.022, 8, 24), mat.gold(), [0, 0.24, 0], torso).rotation.x = Math.PI / 2;
  }

  // leher + kepala dengan rahang, hidung, dan detail wajah lebih jelas
  mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 12), skin, [0, 0.73, 0], torso);
  const head = new THREE.Group(); head.position.y = 0.95; torso.add(head);
  mesh(new THREE.SphereGeometry(0.19, 24, 20), skin, [0, 0.015, 0], head).scale.set(0.95, 1.08, 1.02);
  mesh(new THREE.SphereGeometry(0.145, 18, 14), skin, [0, -0.075, 0.04], head).scale.set(0.92, 0.78, 0.95);
  mesh(new THREE.ConeGeometry(0.032, 0.075, 8), skin, [0, -0.015, 0.205], head).rotateX(Math.PI / 2.3);
  [-1, 1].forEach((s) => {
    mesh(new THREE.SphereGeometry(0.028, 10, 8), M('#150a04', 0.25), [s * 0.072, 0.03, 0.175], head);
    mesh(new THREE.SphereGeometry(0.034, 10, 8), skin, [s * 0.185, 0.005, 0], head).scale.set(0.65, 1.1, 0.85);
    const br = mesh(new THREE.CapsuleGeometry(0.008, 0.06, 4, 6), M(o.hair), [s * 0.072, 0.088, 0.18], head);
    br.rotation.z = Math.PI / 2 + s * 0.15;
  });
  const mouth = mesh(new THREE.TorusGeometry(0.04, 0.007, 6, 12, Math.PI), M(o.female ? '#a8322a' : '#5a2a1a'), [0, -0.075, 0.185], head);
  mouth.rotation.z = Math.PI;

  // rambut / topi
  if (o.hat === 'none') {
    mesh(new THREE.SphereGeometry(0.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), M(o.hair, 0.92), [0, 0.03, -0.01], head);
  } else if (o.hat === 'songkok') {
    mesh(new THREE.CylinderGeometry(0.18, 0.198, 0.165, 20), M('#1c1410', 0.88), [0, 0.195, 0], head);
    mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 24), mat.gold(), [0, 0.135, 0], head).rotation.x = Math.PI / 2;
  } else if (o.hat === 'bugis') { // passapu / ikat kepala
    mesh(new THREE.SphereGeometry(0.202, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat.cloth('#8f2419'), [0, 0.04, -0.01], head);
    mesh(new THREE.TorusGeometry(0.195, 0.028, 8, 24), mat.cloth('#e0ad48'), [0, 0.08, 0], head).rotation.x = Math.PI / 2;
  } else if (o.hat === 'caping') {
    mesh(new THREE.ConeGeometry(0.33, 0.19, 24), M('#b58b4a', 0.92), [0, 0.21, 0], head);
  }
  if (o.beard) mesh(new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.5), M(o.beard, 1), [0, -0.055, 0.04], head).scale.set(0.95, 1, 1.05);
  if (o.bun) { // sanggul dan tusuk konde emas (tokoh perempuan)
    mesh(new THREE.SphereGeometry(0.105, 14, 12), M(o.hair, 0.92), [0, 0.135, -0.17], head);
    const pin = mesh(new THREE.ConeGeometry(0.015, 0.24, 8), mat.gold(), [0.06, 0.155, -0.19], head); pin.rotation.z = -1.1;
    [-1, 1].forEach((sd) => mesh(new THREE.SphereGeometry(0.042, 10, 8), mat.gold(), [sd * 0.18, 0.08, 0.05], head));
  }

  // lengan rapat ke bahu
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.275, 0.58, 0); armR.position.set(0.275, 0.58, 0);
  [armL, armR].forEach((a) => {
    mesh(new THREE.CapsuleGeometry(0.068, 0.42, 8, 12), shirtMat, [0, -0.24, 0], a);
    mesh(new THREE.SphereGeometry(0.076, 12, 10), skin, [0, -0.54, 0], a);
    torso.add(a);
  });

  root.userData = { body, torso, head, armL, armR, legL, legR, t: Math.random() * 6 };
  root.scale.setScalar(o.scale);
  root.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return root;
}

// Animasi sederhana: 'idle' | 'walk' | 'wave' | 'talk' | 'sit' | 'sail'
export function animatePerson(p, t, mode = 'idle', speed = 1) {
  const u = p.userData;
  const s = t * speed + u.t;
  u.body.position.y = Math.sin(s * 2) * 0.012;
  u.torso.rotation.z = Math.sin(s) * 0.01;
  u.head.rotation.y = Math.sin(s * 0.7) * 0.12;
  if (mode === 'walk') {
    const w = s * 6;
    u.legL.rotation.x = Math.sin(w) * 0.6; u.legR.rotation.x = -Math.sin(w) * 0.6;
    u.armL.rotation.x = -Math.sin(w) * 0.5; u.armR.rotation.x = Math.sin(w) * 0.5;
    u.body.position.y = Math.abs(Math.sin(w)) * 0.05;
  } else if (mode === 'wave') {
    u.armR.rotation.z = -2.4 + Math.sin(s * 8) * 0.3; u.armR.rotation.x = 0;
    u.armL.rotation.z = 0.08;
  } else if (mode === 'talk') {
    u.armL.rotation.z = 0.15 + Math.sin(s * 3) * 0.12; u.armR.rotation.z = -0.15 - Math.sin(s * 3.3) * 0.12;
    u.armL.rotation.x = u.armR.rotation.x = -0.3 + Math.sin(s * 4) * 0.1;
    u.head.rotation.x = Math.sin(s * 5) * 0.04;
  } else if (mode === 'sit') {
    u.legL.rotation.x = u.legR.rotation.x = -1.5;
    u.body.position.y = -0.42 + Math.sin(s * 2) * 0.006;
    u.armL.rotation.x = u.armR.rotation.x = -0.9 + Math.sin(s * 3) * 0.05;
    u.armL.rotation.z = 0.12; u.armR.rotation.z = -0.12;
  } else if (mode === 'sail') {
    u.legL.rotation.x = u.legR.rotation.x = 0;
    u.torso.rotation.z = Math.sin(s * 1.4) * 0.035;
    u.torso.rotation.x = 0.04 + Math.cos(s * 1.1) * 0.02;
    u.armL.rotation.x = -0.22 + Math.sin(s * 1.8) * 0.06;
    u.armR.rotation.x = -0.28 - Math.sin(s * 1.8) * 0.06;
    u.armL.rotation.z = 0.12;
    u.armR.rotation.z = -0.12;
    u.head.rotation.y = Math.sin(s * 0.9) * 0.22;
  } else {
    u.armL.rotation.z = 0.08 + Math.sin(s * 2) * 0.02; u.armR.rotation.z = -0.08 - Math.sin(s * 2) * 0.02;
    u.armL.rotation.x = u.armR.rotation.x = 0;
    u.legL.rotation.x = u.legR.rotation.x = 0;
  }
}

// === Tokoh cerita ===
// Tokoh utama mengikuti pilihan di dashboard: laki-laki = Kakek, perempuan = Nenek.
export const hero = { gender: 'male', hair: '#1e120a' };
export function setHero(h) { Object.assign(hero, h); }
const isFem = () => hero.gender === 'female';
export const makeKakekMuda = () => (isFem()
  ? createPerson({ skin: '#c28552', shirt: '#b5483a', pants: '#2f2118', hair: hero.hair, hat: 'none', female: true, bun: true, sarong: '#8c2f1e' })
  : createPerson({ skin: '#c28552', shirt: '#7a3b1f', pants: '#2f2118', hair: hero.hair, hat: 'bugis', sarong: '#8c2f1e' }));
export const makeAwakKapal = (i = 0) => createPerson({
  skin: ['#c28552', '#b57848', '#cc8e5c'][i % 3],
  shirt: ['#8c6b3b', '#9c5a32', '#6d7c52'][i % 3],
  pants: '#3a291b',
  hat: i % 2 ? 'none' : 'bugis',
  scale: 0.97
});
export const makeKakekTua = () => (isFem()
  ? createPerson({ skin: '#b98355', shirt: '#7a5a3a', pants: '#3a2a1c', hair: '#d8d0c0', hat: 'none', female: true, bun: true, scale: 0.93, sarong: '#5a3a1e' })
  : createPerson({ skin: '#b98355', shirt: '#6b4a2a', pants: '#3a2a1c', hair: '#d8d0c0', beard: '#e2dccb', hat: 'songkok', scale: 0.95, sarong: '#5a3a1e' }));
export const makeCucuKecil = () => createPerson({ skin: '#c68a5a', shirt: '#b5603a', pants: '#4a3a2a', hat: 'none', scale: 0.6 });
export const makeCucuDewasa = () => createPerson({ skin: '#c68a5a', shirt: '#a0522d', pants: '#3b2a1c', hat: 'none', scale: 1.0 });

// Macca: pemandu hologram emas, baju bodo & sarung tenun, melayang
export function makeBalla() {
  const p = createPerson({ skin: '#e8c88a', shirt: '#c25a3a', pants: '#d9a441', hair: '#3a2010', hat: 'none', sarong: '#a8322a', scale: 1 });
  // sanggul + hiasan emas
  const head = p.userData.head;
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), M('#2a1608'));
  bun.position.set(0, 0.12, -0.17); head.add(bun);
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.22, 8), mat.gold());
  pin.position.set(0.05, 0.14, -0.2); pin.rotation.z = -1.1; head.add(pin);
  // aura bercahaya
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 20), mat.glow('#ffd27a'));
  aura.position.y = 1.2; aura.scale.set(0.9, 1.5, 0.9); p.add(aura);
  p.userData.aura = aura;
  p.traverse((c) => { if (c.isMesh && c !== aura) { c.material = c.material.clone(); c.material.emissive = new THREE.Color('#5a3a10'); c.material.emissiveIntensity = 0.45; } });
  return p;
}
export function animateBalla(b, t) {
  animatePerson(b, t, 'talk', 0.8);
  b.position.y = 0.25 + Math.sin(t * 1.6) * 0.08;
  b.userData.aura.material.opacity = 0.28 + Math.sin(t * 2) * 0.08;
}

// Ayam jantan: simbol keberanian Sultan Hasanuddin
export function makeAyamJantan(scale = 1) {
  const g = new THREE.Group();
  const bodyM = M('#8a3a14', 0.7), tailM = M('#1f3a2a', 0.5), red = M('#b52a1a', 0.6);
  const body = mesh(new THREE.SphereGeometry(0.32, 20, 16), bodyM, [0, 0.55, 0], g); body.scale.set(0.85, 0.9, 1.25);
  const chest = mesh(new THREE.SphereGeometry(0.24, 16, 14), M('#c0702a'), [0, 0.6, 0.22], g);
  const neck = mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.35, 12), M('#d98a2a'), [0, 0.88, 0.3], g); neck.rotation.x = -0.35;
  const head = mesh(new THREE.SphereGeometry(0.115, 16, 14), M('#d98a2a'), [0, 1.08, 0.4], g);
  mesh(new THREE.ConeGeometry(0.04, 0.14, 8), M('#e8b830'), [0, 1.05, 0.52], g).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.03, 8, 8), M('#100800', 0.2), [0.09, 1.1, 0.45], g);
  mesh(new THREE.SphereGeometry(0.03, 8, 8), M('#100800', 0.2), [-0.09, 1.1, 0.45], g);
  const comb = mesh(new THREE.SphereGeometry(0.06, 10, 8), red, [0, 1.2, 0.4], g); comb.scale.set(0.5, 1.3, 1.6);
  mesh(new THREE.SphereGeometry(0.04, 8, 8), red, [0, 1.0, 0.5], g).scale.set(0.7, 1.3, 0.7);
  // ekor melengkung
  const tail = new THREE.Group(); tail.position.set(0, 0.7, -0.3); g.add(tail);
  for (let i = 0; i < 5; i++) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.45 + i * 0.03, -0.2), new THREE.Vector3((i - 2) * 0.1, 0.5 - Math.abs(i - 2) * 0.1, -0.6));
    const f = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.045 - Math.abs(i - 2) * 0.006, 8, false), i % 2 ? tailM : M('#a0521e'));
    f.castShadow = true; tail.add(f);
  }
  // sayap & kaki
  [-1, 1].forEach((s) => {
    const w = mesh(new THREE.SphereGeometry(0.2, 12, 10), M('#6e2a0e'), [s * 0.26, 0.58, -0.02], g); w.scale.set(0.3, 0.8, 1.2);
    const leg = mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.3, 8), M('#d9b040'), [s * 0.1, 0.2, 0], g);
    mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#d9b040'), [s * 0.1, 0.04, 0.05], g).scale.set(1, 0.4, 1.6);
  });
  g.userData = { head, tail };
  g.scale.setScalar(scale);
  return g;
}
export function animateAyam(a, t, running = false) {
  a.userData.head.position.y = 1.08 + Math.sin(t * (running ? 14 : 3)) * (running ? 0.03 : 0.012);
  a.userData.tail.rotation.x = Math.sin(t * (running ? 10 : 2)) * 0.08;
  a.position.y = running ? Math.abs(Math.sin(t * 12)) * 0.08 : 0;
}