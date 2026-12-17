import * as THREE from 'three';
import { mat, woodTexture, stoneTexture, sandTexture, skyTexture, fabricTexture, fireGlowTexture } from './textures.js';
import { makePinisi } from './props.js';
import { createPerson, makeKakekMuda, makeAwakKapal, makeKakekTua, makeCucuKecil, makeCucuDewasa, animatePerson } from './characters.js';

const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, material, x = 0, y = 0, z = 0, parent) => {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)); m.position.set(x, y, z); if (parent) parent.add(m); return m;
};

function baseScene(bg, fogColor, fogNear, fogFar) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  s.fog = new THREE.Fog(fogColor, fogNear, fogFar);
  return s;
}
function sky(scene, top, mid, low, r = 120) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ map: skyTexture(top, mid, low), side: THREE.BackSide, fog: false }));
  scene.add(dome); return dome;
}
function sun(scene, color, intensity, pos) {
  const d = new THREE.DirectionalLight(color, intensity);
  d.position.set(...pos); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024);
  Object.assign(d.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  d.shadow.bias = -0.0005;
  scene.add(d); return d;
}
function ocean(scene, color = '#6a7a6a', size = 160) {
  const geo = new THREE.PlaneGeometry(size, size, 70, 70); geo.rotateX(-Math.PI / 2);
  const base = geo.attributes.position.array.slice();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.25, flatShading: true }));
  m.receiveShadow = true; scene.add(m);
  m.userData.update = (t) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, Math.sin(x * 0.35 + t * 1.2) * 0.22 + Math.cos(z * 0.3 + t * 0.9) * 0.2); }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}
function fogBanks(scene, n = 14, color = '#e7d6b0') {
  const list = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlowTexture(), color, transparent: true, opacity: 0.5, depthWrite: false }));
    s.scale.set(14 + Math.random() * 10, 7 + Math.random() * 4, 1);
    s.position.set((Math.random() - 0.5) * 60, 2 + Math.random() * 4, -4 - Math.random() * 40);
    s.userData.seed = Math.random() * 10; scene.add(s); list.push(s);
  }
  return (t) => list.forEach((s) => { s.position.x += Math.sin(t * 0.1 + s.userData.seed) * 0.004; s.material.opacity = 0.35 + Math.sin(t * 0.5 + s.userData.seed) * 0.1; });
}
function palm(h = 3) {
  const t = new THREE.Group();
  const trunk = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.2, h * 0.5, 0.1), new THREE.Vector3(0.6, h, 0)]), 12, 0.14, 8), mat.wood('#6b4a2a'))); t.add(trunk);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const f = sh(new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.9, 4), new THREE.MeshStandardMaterial({ color: '#5a6f28', roughness: 0.9 }))); f.scale.set(1, 1, 0.1);
    f.position.set(0.6 + Math.cos(a) * 0.8, h - 0.1, Math.sin(a) * 0.8); f.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); t.add(f);
  }
  return t;
}
function rain(scene, area = 12) {
  const n = 500, g = new THREE.BufferGeometry(), a = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * area, y = Math.random() * 10, z = -2 - Math.random() * area; a.set([x, y, z, x, y - 0.5, z], i * 6); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#d8c8a0', transparent: true, opacity: 0.45 }));
  scene.add(l);
  return (dt) => { const p = g.attributes.position; for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) { let y = p.getY(i * 2 + k) - dt * 14; if (y < 0) y += 10; p.setY(i * 2 + k, y); } } p.needsUpdate = true; };
}
function flame(parent, pos, color = '#ffb454', intensity = 1.4, dist = 12) {
  const l = new THREE.PointLight(color, intensity, dist, 1.6); l.position.set(...pos); l.castShadow = false;
  parent.add(l); return l;
}

/* ===== PROLOG: rumah kayu, hujan, kakek & cucu ===== */
export function makeProlog() {
  const scene = baseScene('#2a170a', '#2a170a', 8, 28);
  scene.add(new THREE.HemisphereLight('#f0c890', '#3a2010', 0.45));
  const floor = sh(new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 9), new THREE.MeshStandardMaterial({ map: woodTexture('#6b4020', [5, 4]), roughness: 0.8 }))); floor.position.y = -0.1; scene.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ map: woodTexture('#7a4a28', [4, 2]), roughness: 0.9 });
  box(10, 4, 0.2, wallM, 0, 2, -4.5, scene);
  box(0.2, 4, 9, wallM, -5, 2, 0, scene); box(0.2, 4, 9, wallM, 5, 2, 0, scene);
  box(10, 0.15, 9, mat.darkWood(), 0, 4, 0, scene);
  for (let x = -4; x <= 4; x += 2) box(0.2, 0.2, 9, mat.darkWood(), x, 3.85, 0, scene);
  // jendela dengan hujan
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), new THREE.MeshBasicMaterial({ color: '#33414a' })); win.position.set(-2.2, 2.3, -4.38); scene.add(win);
  box(2.8, 0.1, 0.12, mat.darkWood(), -2.2, 3.3, -4.35, scene); box(2.8, 0.1, 0.12, mat.darkWood(), -2.2, 1.3, -4.35, scene);
  box(0.1, 2.1, 0.12, mat.darkWood(), -3.55, 2.3, -4.35, scene); box(0.1, 2.1, 0.12, mat.darkWood(), -0.85, 2.3, -4.35, scene); box(0.08, 2.0, 0.1, mat.darkWood(), -2.2, 2.3, -4.35, scene);
  const rainRoot = new THREE.Group(); rainRoot.position.set(-2.2, 1.3, -4.2); rainRoot.scale.set(0.2, 0.2, 0.03); scene.add(rainRoot);
  const rainStep = rain(rainRoot, 14); // hujan kecil di balik jendela
  // tempat tidur
  box(2.6, 0.5, 1.5, mat.wood('#4a2a12'), 2.4, 0.25, -3.5, scene);
  box(2.4, 0.2, 1.3, new THREE.MeshStandardMaterial({ color: '#d8c49a', roughness: 1 }), 2.4, 0.6, -3.5, scene);
  const blanket = box(1.6, 0.18, 1.35, new THREE.MeshStandardMaterial({ map: fabricTexture('#8c3a22', '#d9a441', [2, 2]), roughness: 1 }), 2.9, 0.75, -3.5, scene);
  const pillow = sh(new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), new THREE.MeshStandardMaterial({ color: '#efe0bc' }))); pillow.scale.set(1, 0.45, 0.8); pillow.position.set(1.5, 0.82, -3.5); scene.add(pillow);
  // lampu minyak
  const lamp = new THREE.Group(); lamp.position.set(0.3, 0.9, -3.8); scene.add(lamp);
  box(0.8, 0.9, 0.8, mat.wood('#5a3418'), 0.3, 0.45, -3.8, scene);
  const lbase = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.12, 12), mat.gold())); lamp.add(lbase);
  const lglass = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd890' })); lglass.position.y = 0.18; lamp.add(lglass);
  const fl = flame(lamp, [0, 0.4, 0.2], '#ffb050', 2.6, 14); fl.castShadow = true;
  // karpet tenun
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshStandardMaterial({ map: fabricTexture('#7a2a1a', '#d9a441', [4, 4]), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.01, -1.2); rug.receiveShadow = true; scene.add(rug);
  // kursi goyang
  const chair = new THREE.Group(); chair.position.set(-1.5, 0, -2.2); chair.rotation.y = 0.5; scene.add(chair);
  box(0.9, 0.1, 0.8, mat.wood('#5a3418'), 0, 0.5, 0, chair); box(0.9, 0.9, 0.1, mat.wood('#5a3418'), 0, 0.95, -0.4, chair);
  [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]].forEach(([x, z]) => box(0.08, 0.5, 0.08, mat.darkWood(), x, 0.25, z, chair));
  // kakek & cucu
  const kakek = makeKakekTua(); kakek.position.set(-1.5, 0.26, -2.2); kakek.rotation.y = 1.95; scene.add(kakek);
  const cucu = makeCucuKecil(); cucu.position.set(1.9, 0.5, -3.4); cucu.rotation.y = -1.2; scene.add(cucu);
  // hiasan dinding: kain tenun + badik kecil
  const tapestry = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshStandardMaterial({ map: fabricTexture('#6a1f16', '#d9a441', [3, 4]), roughness: 1 })); tapestry.position.set(1.0, 2.5, -4.38); scene.add(tapestry);
  return {
    scene, name: 'Prolog', cam: { pos: [0.5, 2.1, 5.2], look: [0.2, 1.1, -2.2], orbit: 0.6, dist: [3.5, 8] }, target: new THREE.Vector3(0.2, 1.1, -2.2),
    update: (t, dt) => {
      rainStep(dt); fl.intensity = 2.4 + Math.sin(t * 9) * 0.25 + Math.sin(t * 23) * 0.15; lglass.scale.setScalar(1 + Math.sin(t * 9) * 0.05);
      animatePerson(kakek, t, kakek.userData.mode || 'sit', 1); animatePerson(cucu, t, 'sit', 0.6);
    },
    actors: { kakek, cucu }
  };
}

/* ===== LAUT: kapal Pinisi diselimuti kabut ===== */
export function makeSea() {
  const scene = baseScene('#b99a68', '#cbb084', 12, 55);
  scene.add(new THREE.HemisphereLight('#f3dcaa', '#6a4a28', 0.95));
  const s = sun(scene, '#ffd69a', 1.65, [-10, 16, 8]);
  const fillLight = new THREE.DirectionalLight('#ffe4b5', 0.65);
  fillLight.position.set(10, 8, 12);
  scene.add(fillLight);

  sky(scene, '#6b4a2a', '#c99a60', '#efd9a8');
  const sea = ocean(scene, '#6b7a62');
  const ship = makePinisi(true); ship.position.set(0, 0, 0); scene.add(ship);

  const deckY = 0.78;
  if (Array.isArray(ship.userData.crew)) {
    ship.userData.crew.forEach((p) => { if (p.parent) p.parent.remove(p); });
  }
  const crew = [];
  const crewSpots = [
    { x: 0.62, z: -0.12, sc: 0.54, rotY: Math.PI / 2 + 0.12, mode: 'sail' },
    { x: 0.34, z: 0.12,  sc: 0.54, rotY: Math.PI / 2 - 0.12, mode: 'sail' },
    { x: 0.04, z: -0.12, sc: 0.54, rotY: Math.PI / 2 + 0.08, mode: 'sail' },
    { x: -0.26, z: 0.12, sc: 0.54, rotY: Math.PI / 2 - 0.10, mode: 'idle' },
    { x: -0.74, z: 0.10, sc: 0.54, rotY: Math.PI / 2 + 0.15, mode: 'idle' }
  ];
  crewSpots.forEach((sp, i) => {
    const c = makeAwakKapal(i);
    c.scale.setScalar(sp.sc);
    c.position.set(sp.x, deckY, sp.z);
    c.rotation.y = sp.rotY;
    c.userData.mode = sp.mode;
    ship.userData.ship.add(c);
    crew.push(c);
  });

  const captain = makeKakekMuda();
  captain.scale.setScalar(0.56);
  captain.position.set(0.92, deckY, 0.12);
  captain.rotation.y = Math.PI / 2 - 0.1;
  captain.userData.mode = 'sail';
  ship.userData.ship.add(captain);
  ship.userData.crew = [captain, ...crew];

  // siluet pulau samar di kejauhan
  const isl = new THREE.Mesh(new THREE.ConeGeometry(7, 5, 7), new THREE.MeshStandardMaterial({ color: '#5a4a32', roughness: 1 })); isl.position.set(26, 1, -34); scene.add(isl);
  const isl2 = isl.clone(); isl2.scale.set(1.3, 0.7, 1); isl2.position.set(-34, 0, -40); scene.add(isl2);
  const fog = fogBanks(scene, 18);
  return {
    scene, name: 'Laut', cam: { pos: [7, 3.2, 8], look: [0, 1.7, 0], orbit: 0.9, dist: [6, 16] }, target: new THREE.Vector3(0, 1.7, 0),
    update: (t, dt) => {
      sea.userData.update(t); ship.userData.anim(t); fog(t);
      crew.forEach((c, i) => animatePerson(c, t, c.userData.mode || (i % 2 ? 'sail' : 'idle'), 1));
      animatePerson(captain, t, captain.userData.mode || 'sail', 1);
    },
    actors: { ship, captain, crew },
    setFog: (near, far) => { scene.fog.near = near; scene.fog.far = far; }
  };
}

/* ===== PANTAI & PINTU MUSEUM ===== */
export function makeShore() {
  const scene = baseScene('#c6a46c', '#d8bf8a', 18, 70);
  scene.add(new THREE.HemisphereLight('#f6deae', '#6a4a28', 0.8));
  sun(scene, '#ffcf8a', 1.7, [12, 14, 10]);
  sky(scene, '#734e2c', '#d09e62', '#f1dcae');
  const sea = ocean(scene, '#6e7e66'); sea.position.set(0, -0.3, 30);
  const island = sh(new THREE.Mesh(new THREE.CylinderGeometry(24, 28, 1, 48), new THREE.MeshStandardMaterial({ map: sandTexture(), roughness: 1 }))); island.position.set(0, -0.5, -12); scene.add(island);
  // jalan setapak batu
  for (let i = 0; i < 9; i++) { const st = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.1, 10), mat.stone('#a08a68'))); st.position.set(Math.sin(i * 0.5) * 0.9, 0.02, 4 - i * 1.3); scene.add(st); }
  // pohon kelapa & semak
  [[-6, -2], [-9, -6], [7, -3], [10, 0], [6, -9], [-5, -10]].forEach(([x, z], i) => { const p = palm(3 + (i % 3) * 0.5); p.position.set(x, 0, z); p.rotation.y = i; scene.add(p); });
  // bukit hijau-cokelat
  [[-16, -22, 7], [14, -26, 9], [0, -34, 11]].forEach(([x, z, r]) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a6a32', roughness: 1 })); h.position.set(x, -0.5, z); h.scale.y = 0.7; scene.add(h); });
  // bangunan museum (rumah panggung Bugis)
  const mus = new THREE.Group(); mus.position.set(0, 0, -12); scene.add(mus);
  const stoneM = mat.stone('#a8906a');
  box(11, 0.5, 6, stoneM, 0, 0.25, 0, mus);
  for (let i = -4; i <= 4; i++) { const col = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.4, 12), mat.wood('#6b3f1d'))); col.position.set(i * 1.2, 2.2, 2.7); mus.add(col); }
  box(11, 2.8, 5, mat.wood('#8a5a2e'), 0, 2.0, -0.4, mus);
  // atap tumpuk bergaya rumah adat
  const roof1 = sh(new THREE.Mesh(new THREE.ConeGeometry(9, 3.2, 4, 1), new THREE.MeshStandardMaterial({ map: woodTexture('#5a3418', [6, 2]), roughness: 0.9 }))); roof1.position.set(0, 5.3, -0.2); roof1.rotation.y = Math.PI / 4; roof1.scale.set(1, 1, 0.58); mus.add(roof1);
  const roof2 = roof1.clone(); roof2.scale.set(0.55, 0.9, 0.34); roof2.position.y = 7.2; mus.add(roof2);
  [0, 1].forEach((i) => { const tip = sh(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat.gold())); tip.position.set(0, i ? 8.9 : 6.9, -0.2); mus.add(tip); });
  // pintu besar
  box(2.4, 2.6, 0.2, mat.darkWood(), 0, 1.8, 2.15, mus);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ color: '#ffd890' })); door.position.set(0, 1.7, 2.28); mus.add(door);
  // papan nama
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#4a2a12'; g.fillRect(0, 0, 1024, 192); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 176);
  g.fillStyle = '#f0d9a0'; g.textAlign = 'center'; g.font = 'bold 64px Georgia, serif'; g.fillText('MUSEUM WARISAN BUDAYA', 512, 90); g.font = '38px Georgia, serif'; g.fillText('SULAWESI SELATAN', 512, 145);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.125), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c) })); sign.position.set(0, 3.95, 2.9); mus.add(sign);
  const lantern = (x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffc060' })); l.position.set(x, 3.2, 3.0); mus.add(l); flame(mus, [x, 3.2, 3.2], '#ffb050', 1.2, 8); };
  lantern(-2.6); lantern(2.6);
  // kapal terdampar
  const ship = makePinisi(true); ship.position.set(7, -0.1, 6.5); ship.rotation.set(0, -0.8, 0.12); scene.add(ship);
  const kakek = makeKakekMuda(); kakek.position.set(0, 0.05, 5); kakek.rotation.y = Math.PI; scene.add(kakek);
  const fog = fogBanks(scene, 8);
  return {
    scene, name: 'Pantai Pulau', cam: { pos: [-4, 2.6, 11], look: [0, 2.2, -8], orbit: 0.7, dist: [6, 18] }, target: new THREE.Vector3(0, 1.8, 0),
    update: (t) => { sea.userData.update(t); ship.userData.anim(t); fog(t); animatePerson(kakek, t, kakek.userData.mode || 'idle', 1); },
    actors: { kakek, ship }
  };
}

/* ===== EPILOG: pemuda di atas Pinisi ===== */
export function makeEpilog() {
  const scene = baseScene('#7a5a34', '#d2b27a', 14, 70);
  scene.add(new THREE.HemisphereLight('#ffe2b0', '#5a3a20', 0.9));
  sun(scene, '#ffbf70', 1.9, [-12, 8, -10]);
  sky(scene, '#5a3a20', '#d39a58', '#f4dca8');
  const sea = ocean(scene, '#7a7a5a');
  const ship = makePinisi(true); scene.add(ship);
  const youth = makeCucuDewasa(); youth.scale.setScalar(0.56); youth.position.set(0.92, 0.78, 0.12); youth.rotation.y = Math.PI / 2 - 0.1; ship.userData.ship.add(youth);
  const island = new THREE.Group(); island.position.set(18, 0, -26); scene.add(island);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a6030', roughness: 1 })); hill.scale.y = 0.55; island.add(hill);
  const pav = box(3, 1.5, 2, mat.wood('#7a4a22'), 0, 3.6, 0, island); const rf = sh(new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.6, 4), mat.wood('#4a2a12'))); rf.position.set(0, 5.1, 0); rf.rotation.y = Math.PI / 4; island.add(rf);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlowTexture(), color: '#ffd27a', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(14); glow.position.set(0, 4.5, 1); island.add(glow);
  const fog = fogBanks(scene, 8);
  return {
    scene, name: 'Epilog', cam: { pos: [6, 2.8, 9], look: [2, 2, -2], orbit: 0.5, dist: [6, 14] }, target: new THREE.Vector3(2, 2, -2),
    update: (t) => { sea.userData.update(t); ship.userData.anim(t); fog(t); animatePerson(youth, t, 'sail', 1); glow.material.opacity = 0.6 + Math.sin(t * 2) * 0.2; island.position.z = -26 + Math.sin(t * 0.1) * 0.5; },
    actors: { ship, youth }
  };
}