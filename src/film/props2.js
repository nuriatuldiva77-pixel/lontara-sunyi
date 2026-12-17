import * as THREE from 'three';
import { mat, woodTexture, parchmentTexture, sandTexture, fabricTexture } from './textures.js';
import { addGlow } from './props.js';
import { createPerson, makeAyamJantan, animatePerson, animateAyam } from './characters.js';

const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, material, x = 0, y = 0, z = 0, parent) => {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)); m.position.set(x, y, z); if (parent) parent.add(m); return m;
};

// ---------- 4. BADIK ----------
export function makeBadik() {
  const holder = new THREE.Group();
  box(1.5, 0.14, 1.0, mat.darkWood(), 0, 0.07, 0, holder);
  box(1.3, 0.5, 0.8, mat.wood('#5a3418'), 0, 0.39, 0, holder);
  // kaca vitrin
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#d8c8a0', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false }));
  glass.position.y = 1.09; glass.userData.isGlass = true; holder.add(glass);
  const frameM = mat.gold();
  [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]].forEach(([x, z]) => box(0.04, 0.9, 0.04, frameM, x, 1.09, z, holder));
  box(1.34, 0.04, 0.84, frameM, 0, 1.55, 0, holder);
  // badik: bilah melengkung dengan pamor
  const bl = new THREE.Shape();
  bl.moveTo(0, 0); bl.bezierCurveTo(0.03, 0.12, 0.09, 0.3, 0.04, 0.55); bl.lineTo(0, 0.58);
  bl.bezierCurveTo(-0.05, 0.3, -0.03, 0.1, -0.02, 0); bl.closePath();
  const blade = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(bl, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#b7b0a2', metalness: 0.9, roughness: 0.25 })));
  const badik = new THREE.Group(); badik.add(blade);
  // gagang (pamennang) melengkung
  const hilt = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.12, 0.01), new THREE.Vector3(0.03, -0.2, 0.0), new THREE.Vector3(0.1, -0.24, 0.0)]), 14, 0.028, 8), mat.wood('#8a5a2a')));
  badik.add(hilt);
  const guard = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.03, 12), mat.gold())); guard.position.y = 0.01; badik.add(guard);
  badik.position.set(-0.15, 0.87, 0); badik.rotation.z = -0.2; badik.scale.setScalar(1.2);
  holder.add(badik);
  // sarung badik di samping
  const sheath = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.55, 6, 10), mat.wood('#4a2a12'))); sheath.position.set(0.28, 1.0, 0); sheath.rotation.z = 0.15; holder.add(sheath);
  const band = sh(new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.01, 6, 12), mat.gold())); band.position.copy(sheath.position); band.position.y += 0.1; band.rotation.x = Math.PI / 2; band.rotation.y = 0.15; holder.add(band);
  holder.userData.anim = (t) => { badik.position.y = 0.87 + Math.sin(t * 1.5) * 0.02; badik.rotation.y = Math.sin(t * 0.7) * 0.35; };
  addGlow(holder, 1.1, 1.1);
  return holder;
}

// ---------- 5. LONTARA ----------
export function makeLontara() {
  const holder = new THREE.Group();
  const stand = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.7, 20), mat.stone('#8a7355'))); stand.position.y = 0.35; holder.add(stand);
  const top = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.08, 20), mat.darkWood())); top.position.y = 0.74; holder.add(top);
  const book = new THREE.Group(); book.position.y = 1.3; holder.add(book);
  // lembar lontar (melengkung)
  const pg = new THREE.PlaneGeometry(1.3, 0.8, 20, 1);
  const p = pg.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 0.65) * 1.2) * 0.04 + Math.pow(p.getX(i), 2) * 0.12);
  pg.computeVertexNormals();
  const page = sh(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: parchmentTexture(true), roughness: 0.9, side: THREE.DoubleSide })));
  book.add(page);
  // gulungan kayu di ujung
  [-1, 1].forEach((s) => {
    const r = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 12), mat.wood('#6b3f1d'))); r.position.set(s * 0.68, 0, 0.09); book.add(r);
    [-1, 1].forEach((e) => { const k = sh(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat.gold())); k.position.set(s * 0.68, e * 0.48, 0.09); book.add(k); });
  });
  // simbol yang menyala
  const sym = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.1, 3), new THREE.MeshBasicMaterial({ color: '#ffd27a', side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
  sym.position.set(0, 0.0, 0.07); book.add(sym);
  // huruf melayang
  const letters = [];
  for (let i = 0; i < 8; i++) {
    const l = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.8 }));
    l.userData.seed = i; holder.add(l); letters.push(l);
  }
  holder.userData.anim = (t) => {
    book.position.y = 1.3 + Math.sin(t * 1.3) * 0.06; book.rotation.y = Math.sin(t * 0.5) * 0.25;
    sym.rotation.z = t; sym.material.opacity = 0.5 + Math.sin(t * 3) * 0.4;
    letters.forEach((l) => { const a = t * 0.8 + l.userData.seed * 0.8; l.position.set(Math.cos(a) * 0.9, 1.3 + Math.sin(a * 1.7) * 0.35 + 0.1, Math.sin(a) * 0.5); l.rotation.set(a, a * 1.3, 0); });
  };
  addGlow(holder, 1.2, 1.3);
  return holder;
}

// ---------- 6. SULTAN HASANUDDIN + AYAM JANTAN ----------
export function makeSultan() {
  const holder = new THREE.Group();
  const ped = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.5, 8), mat.stone('#9a8466'))); ped.position.y = 0.25; holder.add(ped);
  const king = createPerson({ skin: '#b87a4a', shirt: '#6a1c16', pants: '#d9a441', hat: 'bugis', beard: '#2a1a10', sarong: '#a8322a', scale: 1.15 });
  king.position.y = 0.5; holder.add(king);
  // keris di pinggang & jubah emas
  const keris = sh(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.5, 6), mat.iron ? mat.iron() : mat.gold())); keris.position.set(0.28, 1.0, 0.25); keris.rotation.z = Math.PI / 2 + 0.3; holder.add(keris);
  const cape = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.45, 1.1, 16, 1, true, Math.PI * 0.6, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: '#8c1a14', side: THREE.DoubleSide, roughness: 0.9 })));
  cape.position.set(0, 1.45, -0.12); holder.add(cape);
  // ayam jantan di sebelahnya
  const ayam = makeAyamJantan(0.9); ayam.position.set(1.05, 0.5, 0.3); ayam.rotation.y = -0.7; holder.add(ayam);
  // lukisan berbingkai di belakang
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#7a5530'); gr.addColorStop(1, '#3a2412'); g.fillStyle = gr; g.fillRect(0, 0, 256, 340);
  g.fillStyle = '#d9a441'; g.beginPath(); g.arc(128, 90, 60, 0, 7); g.fill();
  g.fillStyle = '#2a1608'; g.beginPath(); g.arc(128, 150, 40, 0, 7); g.fill(); g.fillRect(70, 190, 116, 150);
  g.fillStyle = '#7a1f16'; g.fillRect(70, 190, 116, 150); g.fillStyle = '#d9a441'; g.fillRect(122, 190, 12, 150);
  g.fillStyle = '#c28552'; g.beginPath(); g.arc(128, 150, 28, 0, 7); g.fill();
  g.fillStyle = '#7a1f16'; g.beginPath(); g.ellipse(128, 128, 32, 16, 0, Math.PI, 0); g.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const frame = new THREE.Group();
  box(1.6, 2.1, 0.08, mat.gold(), 0, 0, 0, frame);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); pic.position.z = 0.05; frame.add(pic);
  frame.position.set(0, 2.2, -1.6); holder.add(frame);
  holder.userData.ayam = ayam;
  holder.userData.anim = (t) => {
    animatePerson(king, t, 'idle', 0.7);
    king.position.y = 0.5 + Math.sin(t * 1.5) * 0.01;
    animateAyam(ayam, t, false);
    ayam.position.y = 0.5;
  };
  addGlow(holder, 1.6, 1.4);
  return holder;
}

// ---------- 7. COTO MAKASSAR ----------
export function makeCoto() {
  const holder = new THREE.Group();
  const table = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 32), mat.wood('#6b3f1d'))); table.position.y = 0.7; holder.add(table);
  const leg = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 0.7, 14), mat.darkWood())); leg.position.y = 0.35; holder.add(leg);
  const cloth = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 32), new THREE.MeshStandardMaterial({ map: fabricTexture('#7a1f16', '#d9a441', [3, 3]), roughness: 0.95 }))); cloth.position.y = 0.76; holder.add(cloth);
  // mangkuk (lathe)
  const prof = [[0, 0], [0.18, 0], [0.3, 0.04], [0.5, 0.22], [0.58, 0.36], [0.6, 0.38], [0.56, 0.38], [0.48, 0.2], [0.28, 0.06], [0, 0.04]].map(([x, y]) => new THREE.Vector2(x, y));
  const bowl = sh(new THREE.Mesh(new THREE.LatheGeometry(prof, 36), new THREE.MeshStandardMaterial({ color: '#d8c19a', roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide })));
  bowl.position.y = 0.78; holder.add(bowl);
  const broth = new THREE.Mesh(new THREE.CircleGeometry(0.52, 32), new THREE.MeshStandardMaterial({ color: '#7a4a1a', roughness: 0.2 })); broth.rotation.x = -Math.PI / 2; broth.position.y = 1.08; holder.add(broth);
  // daging & bawang goreng
  const meatMat = new THREE.MeshStandardMaterial({ color: '#5a2c12', roughness: 0.8 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.1 + (i % 3) * 0.13;
    const m = sh(new THREE.Mesh(new THREE.DodecahedronGeometry(0.07 + (i % 2) * 0.02, 0), meatMat));
    m.position.set(Math.cos(a) * r, 1.1, Math.sin(a) * r);
    holder.add(m);
  }
  for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshStandardMaterial({ color: '#d9a441' })); s.position.set((Math.random() - 0.5) * 0.7, 1.1, (Math.random() - 0.5) * 0.7); if (s.position.length() < 0.5) holder.add(s); }
  // ketupat
  for (let i = 0; i < 3; i++) { const k = sh(new THREE.Mesh(new THREE.OctahedronGeometry(0.14), new THREE.MeshStandardMaterial({ color: '#8aa04a', roughness: 0.8 }))); k.position.set(-0.9 + i * 0.14, 0.9, 0.55 - i * 0.1); k.rotation.y = i; holder.add(k); }
  // sendok kayu & jeruk nipis
  const sp = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.4, 4, 8), mat.wood('#c09060'))); sp.position.set(0.8, 0.82, 0.4); sp.rotation.set(1.5, 0, 0.8); holder.add(sp);
  const lime = sh(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#9bb23a' }))); lime.position.set(0.7, 0.84, -0.5); holder.add(lime);
  // uap
  const steam = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#f4e6c8', transparent: true, opacity: 0.25, depthWrite: false })); s.userData.seed = i / 14; holder.add(s); steam.push(s); }
  holder.userData.anim = (t) => steam.forEach((s) => { const k = (t * 0.25 + s.userData.seed) % 1; s.position.set(Math.sin(k * 8 + s.userData.seed * 20) * 0.12 * (1 + k), 1.15 + k * 1.1, Math.cos(k * 6 + s.userData.seed * 9) * 0.1); s.scale.setScalar(0.18 + k * 0.45); s.material.opacity = 0.28 * (1 - k); });
  addGlow(holder, 1.4, 1.3);
  return holder;
}

// ---------- 8. PANTAI LOSARI ----------
export function makeLosari() {
  const holder = new THREE.Group();
  const base = sh(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.3, 40), mat.wood('#4a2a12'))); base.position.y = 0.15; holder.add(base);
  const sand = sh(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.08, 40, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ map: sandTexture(), roughness: 1 }))); sand.position.y = 0.34; sand.rotation.y = Math.PI * 0.5; holder.add(sand);
  const seaGeo = new THREE.CylinderGeometry(2.0, 2.0, 0.08, 40, 1, false, Math.PI, Math.PI);
  const sea = sh(new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#4f7a78', roughness: 0.25, metalness: 0.25 }))); sea.position.y = 0.34; sea.rotation.y = Math.PI * 0.5; holder.add(sea);
  // jalan promenade & lampu
  const prom = box(0.5, 0.06, 3.6, mat.stone('#a89270'), 0, 0.4, 0, holder); prom.position.x = 0.0;
  for (let i = -3; i <= 3; i += 2) { const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.55, 6), mat.iron())); p.position.set(0.3, 0.7, i * 0.45); holder.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); l.position.set(0.3, 1.0, i * 0.45); holder.add(l); }
  // pohon kelapa
  const palm = (x, z, h) => {
    const t = new THREE.Group();
    const trunk = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.08, h * 0.5, 0.03), new THREE.Vector3(0.22, h, 0)]), 10, 0.06, 7), mat.wood('#6b4a2a'))); t.add(trunk);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const f = sh(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.9, 4, 1), new THREE.MeshStandardMaterial({ color: '#5a7a2a', roughness: 0.8 }))); f.scale.set(1, 1, 0.12); f.position.set(0.22 + Math.cos(a) * 0.38, h - 0.05, Math.sin(a) * 0.38); f.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); t.add(f); }
    t.position.set(x, 0.4, z); holder.add(t); return t;
  };
  palm(-0.9, -0.8, 1.4); palm(-1.1, 0.5, 1.2); palm(-0.6, 1.3, 1.5);
  // matahari terbenam
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18), new THREE.MeshBasicMaterial({ color: '#ffb347' })); sun.position.set(1.0, 0.95, -0.2); holder.add(sun);
  const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 18), mat.glow('#ff9a3a')); sunGlow.position.copy(sun.position); holder.add(sunGlow);
  // perahu kecil
  const boats = [];
  for (let i = 0; i < 2; i++) { const b = new THREE.Group(); const h = sh(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat.wood('#7a4620'))); h.scale.set(2, 0.8, 0.8); h.rotation.x = Math.PI; b.add(h); const s = sh(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 3), new THREE.MeshStandardMaterial({ color: '#efdcb0', side: THREE.DoubleSide }))); s.position.y = 0.25; b.add(s); b.position.set(1.0 + i * 0.4, 0.5, 0.6 - i * 1.1); holder.add(b); boats.push(b); }
  // papan nama
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#5a3418'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = '#f0d9a0'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('PANTAI LOSARI', 256, 82);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.375), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c) })); sign.position.set(-0.3, 2.25, -0.2); holder.add(sign);
  [-0.9, 0.3].forEach((x) => { const pst = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), mat.darkWood())); pst.position.set(x - 0.3 + 0.3, 1.8, -0.2); holder.add(pst); });
  holder.userData.anim = (t) => { boats.forEach((b, i) => { b.position.y = 0.5 + Math.sin(t * 1.5 + i) * 0.03; b.rotation.z = Math.sin(t * 1.2 + i) * 0.08; }); sunGlow.scale.setScalar(1 + Math.sin(t * 1.4) * 0.07); };
  holder.scale.setScalar(0.62);
  addGlow(holder, 2.0, 1.2);
  return holder;
}