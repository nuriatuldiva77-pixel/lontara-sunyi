import * as THREE from 'three';
import { mat, woodTexture, fabricTexture, fireGlowTexture } from './textures.js';
import { makeKakekMuda, makeAwakKapal, animatePerson } from './characters.js';

export function addGlow(group, radius = 1.2, y = 0.8, color = '#ffd27a') {
  const g = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), mat.glow(color));
  g.position.y = y; g.userData.isGlow = true;
  group.add(g);
  group.userData.glow = g;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
  sp.scale.setScalar(radius * 3.4); sp.position.y = y; sp.userData.isGlow = true;
  group.add(sp);
  group.userData.halo = sp;
  return g;
}
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, material, x = 0, y = 0, z = 0, parent) => {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)); m.position.set(x, y, z); if (parent) parent.add(m); return m;
};

// Penempatan 6 orang (1 kapten + 5 awak kapal) di atas dek Pinisi tanpa menembus layar/tirai
export function attachPinisiCrew(holder, count = 5) {
  const ship = holder?.userData?.ship;
  if (!ship) return [];

  if (Array.isArray(holder.userData.crew)) {
    holder.userData.crew.forEach((p) => {
      if (p.parent) p.parent.remove(p);
    });
  }

  const deckY = 0.78;
  const captain = makeKakekMuda();
  captain.scale.setScalar(0.56);
  captain.position.set(0.92, deckY, 0.12);
  captain.rotation.y = Math.PI / 2 - 0.1;
  captain.userData.mode = 'sail';
  ship.add(captain);

  const crewList = [captain];
  const spots = [
    { x: 0.62, z: -0.12, sc: 0.54, rotY: Math.PI / 2 + 0.12, mode: 'sail' },
    { x: 0.34, z: 0.12,  sc: 0.54, rotY: Math.PI / 2 - 0.12, mode: 'sail' },
    { x: 0.04, z: -0.12, sc: 0.54, rotY: Math.PI / 2 + 0.08, mode: 'sail' },
    { x: -0.26, z: 0.12, sc: 0.54, rotY: Math.PI / 2 - 0.10, mode: 'idle' },
    { x: -0.74, z: 0.10, sc: 0.54, rotY: Math.PI / 2 + 0.15, mode: 'idle' }
  ];

  const totalCrew = Math.max(0, Math.min(count, spots.length));
  for (let i = 0; i < totalCrew; i++) {
    const sp = spots[i];
    const awak = makeAwakKapal(i);
    awak.scale.setScalar(sp.sc);
    awak.position.set(sp.x, deckY, sp.z);
    awak.rotation.y = sp.rotY;
    awak.userData.mode = sp.mode;
    ship.add(awak);
    crewList.push(awak);
  }

  holder.userData.crew = crewList;
  return crewList;
}

// ---------- 1. TONGKONAN ----------
export function makeTongkonan() {
  const g = new THREE.Group();
  const wood = mat.wood('#6b3f1d'), dark = mat.darkWood();
  // tiang panggung
  for (let ix = -2; ix <= 2; ix++) for (let iz = -1; iz <= 1; iz += 2) {
    const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.9, 10), dark)); p.position.set(ix * 0.42, 0.45, iz * 0.38); g.add(p);
  }
  // lantai & badan rumah
  box(2.3, 0.08, 1.05, wood, 0, 0.92, 0, g);
  const bodyW = box(2.0, 0.55, 0.85, mat.wood('#8a5026'), 0, 1.24, 0, g);
  // ukiran pada dinding depan (merah, hitam, kuning, putih khas Toraja)
  const carve = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.42), new THREE.MeshStandardMaterial({ map: fabricTexture('#2a1a10', '#d9a441', [2, 1.4]), roughness: 0.8 }));
  carve.position.set(0, 1.24, 0.431); g.add(carve);
  [-1, 1].forEach((s) => {
    const c2 = carve.clone(); c2.scale.set(0.5, 1, 1); c2.position.set(s * 0.7, 1.24, 0.431); g.add(c2);
  });
  // atap berbentuk perahu melengkung
  const L = 2.0, W = 0.78, seg = 48;
  const geo = new THREE.PlaneGeometry(2, 2, seg, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i), v = pos.getY(i);
    const ridge = 2.05 + 0.95 * Math.pow(Math.abs(u), 2.4) + 0.12 * Math.abs(u);
    const y = ridge - Math.abs(v) * (0.5 + 0.2 * (1 - Math.abs(u)));
    pos.setXYZ(i, u * L * 0.5 * 1.15, y, v * W);
  }
  geo.computeVertexNormals();
  const roofMat = new THREE.MeshStandardMaterial({ map: woodTexture('#5a3418', [8, 2]), roughness: 0.9, side: THREE.DoubleSide });
  const roof = sh(new THREE.Mesh(geo, roofMat)); g.add(roof);
  // papan depan (gable) menjulang
  [-1, 1].forEach((s) => {
    const shape = new THREE.Shape();
    shape.moveTo(-W, 0); shape.lineTo(W, 0); shape.lineTo(0.05, 0.62); shape.lineTo(-0.05, 0.62); shape.closePath();
    const gable = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), mat.wood('#7a4a22')));
    gable.rotation.y = Math.PI / 2; gable.position.set(s * 1.13, 1.52, 0.02 * s); g.add(gable);
    const horn = sh(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat.gold())); horn.position.set(s * 1.3, 3.2, 0); g.add(horn);
  });
  // tanduk kerbau di tiang depan (tongkonan)
  const post = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 8), dark)); post.position.set(1.15, 1.45, 0); g.add(post);
  // tangga
  for (let i = 0; i < 4; i++) box(0.4, 0.04, 0.12, wood, -0.9, 0.2 + i * 0.2, 0.6 + (3 - i) * 0.1, g).rotation.z = 0.0;
  g.userData.height = 2.5;
  g.scale.setScalar(0.9);
  const holder = new THREE.Group(); holder.add(g); g.position.y = 0.5; // tinggi di atas meja
  addGlow(holder, 1.6, 1.9);
  return holder;
}

// ---------- 2. KAPAL PINISI ----------
export function makePinisi(big = false) {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ map: woodTexture('#7a4620', [3, 1]), roughness: 0.8, side: THREE.DoubleSide });
  // lambung: setengah elipsoid memanjang
  const hullGeo = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const hull = sh(new THREE.Mesh(hullGeo, hullMat)); hull.scale.set(2.1, 0.62, 0.62); hull.position.y = 0.72; g.add(hull);
  // ujung haluan & buritan naik
  const bow = sh(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 12), hullMat)); bow.rotation.z = -1.25; bow.position.set(2.1, 1.0, 0); g.add(bow);
  const stern = sh(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.9), mat.wood('#6b3a18'))); stern.position.set(-1.85, 1.08, 0); g.add(stern);
  // dek
  box(3.6, 0.06, 1.0, mat.wood('#a0693a'), -0.05, 0.74, 0, g);
  const cabin = box(0.9, 0.38, 0.7, mat.wood('#5a3418'), -1.3, 0.97, 0, g);
  const cabinRoof = box(1.05, 0.06, 0.82, mat.darkWood(), -1.3, 1.19, 0, g);
  // tiang layar
  const mast = (x, h) => {
    const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, h, 8), mat.darkWood())); m.position.set(x, 0.75 + h / 2, 0); g.add(m);
  };
  mast(0.2, 2.6); mast(-0.55, 2.2);
  // layar bentuk segitiga/trapesium melengkung (diangkat tinggi agar bebas dari kepala/tubuh awak di dek)
  const sailMat = new THREE.MeshStandardMaterial({ color: '#efdcb0', roughness: 0.95, side: THREE.DoubleSide });
  const sail = (x0, x1, y0, y1, bulge) => {
    const geo = new THREE.PlaneGeometry(1, 1, 14, 14);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; // 0..1
      const x = x0 + (x1 - x0) * u * (1 - 0.0);
      const top = y1 - (y1 - y0) * 0.55 * u; // sisi atas miring
      const y = y0 + (top - y0) * v;
      p.setXYZ(i, x, y, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * bulge);
    }
    geo.computeVertexNormals();
    const s = sh(new THREE.Mesh(geo, sailMat)); g.add(s); return s;
  };
  const s1 = sail(0.25, 1.9, 1.72, 3.35, 0.22);
  const s2 = sail(-0.5, 0.15, 1.72, 2.95, 0.16);
  const s3 = sail(-0.6, -1.7, 1.72, 2.35, 0.14);
  const jib = sail(0.3, 2.0, 1.75, 2.25, 0.12); jib.position.y = 0.05;
  // tali layar
  const lineM = new THREE.LineBasicMaterial({ color: '#3a2412' });
  [[0.2, 3.4, 0, 2.1, 0.95, 0], [0.2, 3.4, 0, -1.4, 1.2, 0], [-0.55, 3.0, 0, -1.8, 1.2, 0], [-0.55, 3.0, 0, 1.9, 0.9, 0]].forEach((a) => {
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(a[3], a[4], a[5])]), lineM));
  });
  // bendera
  const flag = sh(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshStandardMaterial({ color: '#a8322a', side: THREE.DoubleSide }))); flag.position.set(0.4, 3.5, 0); g.add(flag);
  // tong air
  for (let i = 0; i < 3; i++) { const t = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), mat.wood('#4a2a12'))); t.position.set(0.8 + i * 0.3, 0.85, 0.25 * (i % 2 ? 1 : -1)); g.add(t); }
  g.userData.flag = flag; g.userData.sails = [s1, s2, s3, jib];
  g.scale.setScalar(big ? 1.5 : 0.62);
  const holder = new THREE.Group(); holder.add(g); g.position.y = 0.55;
  if (big) {
    g.position.y = 0.2;
    attachPinisiCrew(holder, 5);
    holder.userData.anim = (t) => {
      g.rotation.z = Math.sin(t * 1.0) * 0.05;
      g.rotation.x = Math.sin(t * 0.8) * 0.03;
      g.position.y = 0.2 + Math.sin(t * 1.3) * 0.08;
      flag.rotation.y = Math.sin(t * 5) * 0.25;
      if (Array.isArray(holder.userData.crew)) {
        holder.userData.crew.forEach((person) => {
          animatePerson(person, t, person.userData.mode || 'sail', 1);
        });
      }
    };
    holder.userData.ship = g;
    return holder;
  }
  // ombak kayu di dasar
  const sea = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.2, 40), new THREE.MeshStandardMaterial({ color: '#4a6a6a', roughness: 0.35, metalness: 0.2 }))); sea.position.y = 0.55; holder.add(sea);
  g.position.y = 0.72;
  addGlow(holder, 1.7, 1.5);
  holder.userData.anim = (t) => { g.rotation.z = Math.sin(t * 1.2) * 0.04; g.rotation.x = Math.sin(t * 0.9) * 0.025; g.position.y = 0.72 + Math.sin(t * 1.4) * 0.03; flag.rotation.y = Math.sin(t * 5) * 0.25; };
  return holder;
}

// ---------- 3. GENDANG ----------
export function makeGendang() {
  const holder = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(0.32 + Math.sin(t * Math.PI) * 0.14 - 0.06 * Math.abs(t - 0.5), -0.6 + t * 1.2)); }
  const drumMat = new THREE.MeshStandardMaterial({ map: woodTexture('#8a5028', [2, 1]), roughness: 0.6 });
  const drum = (x, z, rot, s = 1) => {
    const d = new THREE.Group();
    const body = sh(new THREE.Mesh(new THREE.LatheGeometry(prof, 32), drumMat)); d.add(body);
    [-1, 1].forEach((side) => {
      const skin = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.36 * (side > 0 ? 1 : 0.85), 0.36 * (side > 0 ? 1 : 0.85), 0.03, 32), new THREE.MeshStandardMaterial({ color: '#e8d6a8', roughness: 0.9 })));
      skin.position.y = side * 0.6; d.add(skin);
      const ring = sh(new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 8, 32), mat.darkWood())); ring.rotation.x = Math.PI / 2; ring.position.y = side * 0.6; d.add(ring);
    });
    // tali anyaman zig-zag
    const ropeM = new THREE.MeshStandardMaterial({ color: '#c8a468', roughness: 0.9 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pts = [new THREE.Vector3(Math.cos(a) * 0.37, 0.58, Math.sin(a) * 0.37), new THREE.Vector3(Math.cos(a + 0.26) * 0.46, 0, Math.sin(a + 0.26) * 0.46), new THREE.Vector3(Math.cos(a) * 0.37, -0.58, Math.sin(a) * 0.37)];
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.015, 5), ropeM); d.add(tube);
    }
    d.rotation.set(0, 0, rot); d.position.set(x, 0.75, z); d.scale.setScalar(s); holder.add(d);
    return d;
  };
  const d1 = drum(0, 0, Math.PI / 2, 1);
  const d2 = drum(0.05, 0.9, Math.PI / 2, 0.75); d2.rotation.y = 0.5;
  // dudukan
  [d1.position.z, 0.9].forEach((z) => { [-0.5, 0.5].forEach((x) => box(0.1, 0.45, 0.1, mat.darkWood(), x, 0.22, z, holder)); });
  // pemukul
  [-1, 1].forEach((s) => { const st = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.6, 8), mat.wood('#c09060'))); st.position.set(s * 0.25, 1.35, 0.45); st.rotation.z = s * 0.35; st.rotation.x = 0.3; holder.add(st); });
  holder.userData.drums = [d1, d2];
  holder.userData.anim = (t) => { const k = 1 + Math.max(0, Math.sin(t * 6)) * 0.015; d1.scale.setScalar(k); d2.scale.setScalar(0.75 * (2 - k)); };
  addGlow(holder, 1.3, 0.9);
  return holder;
}