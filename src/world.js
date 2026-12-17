import * as THREE from 'three';
import { toon, box, cyl, cone, sph, glow, canvasTex, labelSprite, orb, boatGeo, mulberry32 } from './util.js';
import { createCharacter } from './character.js';
import { loadArtifactModel } from './artifacts.js';
import { ROOMS, BALLA, BALLA_COSTUME, GALLERY } from './data.js';

export const FLOOR_R = 18;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function makeObstacle(x, z, r) {
  return { x, z, r };
}

function makeClimbableObstacle(x, z, r, topY = 0.85) {
  return { x, z, r, topY };
}

function registerClimbableRing(colliders, n, r, radius = 0.65, topY = 2.2) {
  if (!Array.isArray(colliders)) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    colliders.push(makeClimbableObstacle(Math.sin(a) * r, -Math.cos(a) * r, radius, topY));
  }
}

// ---------- pembantu umum ----------
function floorDisc(g, color, r = FLOOR_R) {
  const f = cyl(r, r + 0.3, 0.5, color, 0, -0.25, 0, g, 64);
  f.castShadow = false;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.18, 8, 64), toon('#e0a93f'));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.02;
  g.add(ring);
  return f;
}

function skyDome(top, bottom, stars = false) {
  const geo = new THREE.SphereGeometry(90, 24, 16);
  const c1 = new THREE.Color(top), c2 = new THREE.Color(bottom), cols = [];
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = Math.min(1, Math.max(0, (p.getY(i) + 20) / 90));
    const c = c2.clone().lerp(c1, k);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  if (stars) {
    const rnd = mulberry32(5), pos = [];
    for (let i = 0; i < 260; i++) {
      const a = rnd() * Math.PI * 2, b = rnd() * 1.2 + 0.1, r = 85;
      pos.push(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    m.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffe9b8', size: 0.9, fog: false })));
  }
  return m;
}

function motes(g, anim, color = '#ffd9a0', n = 140, spread = 20) {
  const rnd = mulberry32(99), pos = [];
  for (let i = 0; i < n; i++) pos.push((rnd() - 0.5) * spread * 2, rnd() * 9, (rnd() - 0.5) * spread * 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.12, transparent: true, opacity: 0.7, depthWrite: false }));
  g.add(pts);
  anim.push((t) => { pts.rotation.y = t * 0.02; pts.position.y = Math.sin(t * 0.3) * 0.3; });
}

function wall(g, r, h, color, y = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 56, 1, true), toon(color, { side: THREE.BackSide }));
  m.position.y = y + h / 2;
  g.add(m);
  return m;
}

function lamp(g, x, y, z, color = '#ffb347') {
  glow(color, x, y, z, 0.22, g);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, depthWrite: false }));
  halo.position.set(x, y, z);
  g.add(halo);
}

function pillarRing(g, n, r, h, color, lampColor) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = Math.sin(a) * r, z = -Math.cos(a) * r;
    cyl(0.45, 0.55, h, color, x, h / 2, z, g, 12);
    cyl(0.6, 0.6, 0.25, '#e0a93f', x, 0.12, z, g, 12);
    if (lampColor) lamp(g, x * 0.92, h + 0.3, z * 0.92, lampColor);
  }
}

function clothPlane(w, h, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(color, { side: THREE.DoubleSide }));
  m.castShadow = true;
  return m;
}

function archway(color, w = 3.4, h = 5) {
  const a = new THREE.Group();
  for (const s of [-1, 1]) {
    cyl(0.32, 0.38, h, '#4a2c1a', s * w / 2, h / 2, 0, a, 10);
    cyl(0.45, 0.45, 0.3, '#e0a93f', s * w / 2, 0.15, 0, a, 10);
  }
  box(w + 1.1, 0.7, 0.9, '#5a3825', 0, h + 0.2, 0, a);
  box(w + 1.3, 0.14, 1.0, '#e0a93f', 0, h + 0.62, 0, a);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, h - 0.2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  gl.position.set(0, h / 2, -0.05);
  a.add(gl);
  a.userData.glow = gl;
  return a;
}

// ---------- dekorasi tiap ruangan ----------
function tongkonan(g, x, z, ry, s = 1) {
  const h = new THREE.Group();
  h.position.set(x, 0, z); h.rotation.y = ry; h.scale.setScalar(s);
  for (const px of [-1.6, -0.5, 0.5, 1.6]) for (const pz of [-0.9, 0.9]) cyl(0.16, 0.16, 1.6, '#4a2c1a', px, 0.8, pz, h, 8);
  box(4.4, 1.4, 2.2, '#7a3b22', 0, 2.1, 0, h);
  box(4.5, 0.15, 2.3, '#c9a27a', 0, 1.42, 0, h);
  box(4.42, 0.26, 0.05, '#c0392b', 0, 2.35, 1.12, h);
  box(4.42, 0.18, 0.05, '#e6cfa8', 0, 1.95, 1.12, h);
  box(4.42, 0.16, 0.05, '#111111', 0, 2.65, 1.12, h);
  const roof = new THREE.Mesh(boatGeo(7.4, 2.7, 3.3), toon('#3b2a1a'));
  roof.position.set(0, 2.78, 0); roof.castShadow = true;
  h.add(roof);
  cyl(0.1, 0.1, 3.2, '#4a2c1a', 2.15, 1.6, 1.25, h, 8);
  for (let i = 0; i < 4; i++) box(0.5, 0.2, 0.18, '#f0e2c0', 2.15, 2.2 + i * 0.35, 1.25, h);
  g.add(h);
  return h;
}

const DECOR = {
  1(g, anim) {
    const rnd = mulberry32(11);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, r = 32 + rnd() * 6, hh = 10 + rnd() * 10;
      const c = cone(6 + rnd() * 4, hh, i % 2 ? '#8c7a58' : '#6e6046', Math.cos(a) * r, hh / 2 - 3, Math.sin(a) * r, g, 7);
      c.castShadow = false;
    }
    tongkonan(g, -8.5, -10, 0.35, 1);
    tongkonan(g, 9.5, -10.5, -0.4, 0.9);
    tongkonan(g, 0, -15.5, 0, 0.75);
    for (const [x, z] of [[-13, 2], [13, -1]]) {
      for (const [px, pz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) cyl(0.12, 0.12, 1.3, '#4a2c1a', x + px, 0.65, z + pz, g, 8);
      box(1.7, 1.0, 1.7, '#7a3b22', x, 1.8, z, g);
      const rf = new THREE.Mesh(boatGeo(3.2, 1.1, 2.0), toon('#3b2a1a')); rf.position.set(x, 2.35, z); g.add(rf);
    }
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, r = 4 + rnd() * 13;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 3 && z > 8) continue;
      cyl(0.15, 0.2, 1.2, '#5a3a22', x, 0.6, z, g, 6);
      cone(0.9, 2.0, '#4f5d2f', x, 2.0, z, g, 8);
    }
    const clouds = new THREE.Group(); g.add(clouds);
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Group(), a = (i / 8) * Math.PI * 2, r = 24 + rnd() * 6;
      c.position.set(Math.cos(a) * r, 4 + rnd() * 6, Math.sin(a) * r);
      for (let k = 0; k < 4; k++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 1.6, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0.85 }));
        s.position.set(k * 2.2 - 3, rnd(), rnd()); c.add(s);
      }
      clouds.add(c);
    }
    anim.push((t) => { clouds.rotation.y = t * 0.012; });
  },

  2(g, anim) {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 44, 44), toon('#2f6f8f'));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -0.7;
    g.add(sea);
    const p = sea.geometry.attributes.position, base = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i)]);
    anim.push((t) => {
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(base[i][0] * 0.3 + t) * 0.22 + Math.cos(base[i][1] * 0.4 + t * 1.3) * 0.16);
      p.needsUpdate = true;
    });
    for (let i = -8; i <= 8; i++) box(0.04, 0.02, 34, '#5a3825', i * 2.1, 0.01, 0, g).castShadow = false;
    const ship = new THREE.Group(); ship.position.set(-2, 2.8 - 3.2, -19); ship.rotation.y = 0.12; g.add(ship);
    const hull = new THREE.Mesh(boatGeo(18, 3.2, 4, true), toon('#6b3a1f')); hull.castShadow = true; ship.add(hull);
    box(18, 0.3, 4.2, '#c9a27a', 0, 3.2, 0, ship);
    box(5, 1.6, 3, '#8b5e3c', -5.5, 4.1, 0, ship);
    for (const mx of [-2, 4]) {
      cyl(0.18, 0.22, 13, '#4a2c1a', mx, 9.5, 0, ship, 8);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 9); sh.lineTo(5.2, 0); sh.closePath();
      const sail = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon('#f0e2c0', { side: THREE.DoubleSide }));
      sail.position.set(mx + 0.25, 3.6, 0); ship.add(sail);
      anim.push((t) => { sail.rotation.y = Math.sin(t * 0.8 + mx) * 0.07; });
    }
    anim.push((t) => { ship.position.y = -0.4 + Math.sin(t * 0.9) * 0.18; ship.rotation.z = Math.sin(t * 0.7) * 0.025; });
    const lh = new THREE.Group(); lh.position.set(15, 0, -9); g.add(lh);
    for (let i = 0; i < 4; i++) cyl(1.3 - i * 0.16, 1.45 - i * 0.16, 2.2, i % 2 ? '#f5e9d3' : '#b3252d', 0, 1.1 + i * 2.2, 0, lh, 16);
    cone(1.5, 1.5, '#4a2c1a', 0, 10.2, 0, lh);
    glow('#ffd37a', 0, 9.2, 0, 0.6, lh);
    const lt = new THREE.PointLight('#ffd37a', 30, 22); lt.position.set(15, 9.2, -9); g.add(lt);
    for (const [x, z] of [[-12, 6], [12, 7], [-14, 2], [13, 2]]) { box(1.1, 1.1, 1.1, '#9a6a3c', x, 0.55, z, g); cyl(0.5, 0.5, 1.1, '#7a4b2a', x + 1.2, 0.55, z + 0.4, g, 12); }
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.52; cyl(0.12, 0.12, 2.2, '#4a2c1a', Math.sin(a) * 17, 1.1, -Math.cos(a) * 17, g, 8); lamp(g, Math.sin(a) * 17, 2.4, -Math.cos(a) * 17); }
  },

  3(g, anim) {
    wall(g, 20, 12, '#2a1a12');
    pillarRing(g, 12, 17.5, 9, '#4a2c1a', '#ffb347');
    const rings = [6, 10, 14].map((r) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 64), new THREE.MeshBasicMaterial({ color: '#e0a93f', transparent: true, opacity: 0.5 }));
      t.rotation.x = Math.PI / 2; t.position.y = 0.04; g.add(t); return t;
    });
    anim.push((t) => rings.forEach((r, i) => { r.material.opacity = 0.3 + 0.35 * Math.max(0, Math.sin(t * 2.4 - i * 0.9)); }));
    const drum = new THREE.Group(); drum.position.set(0, 1.7, -10); g.add(drum);
    cyl(1.0, 1.0, 3.4, '#7a3b22', 0, 0, 0, drum, 28).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const f = cyl(1.12, 1.12, 0.12, '#e6cfa8', s * 1.7, 0, 0, drum, 28); f.rotation.z = Math.PI / 2; }
    for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.05, 6, 28), toon('#e0a93f')); b.rotation.y = Math.PI / 2; b.position.x = i * 0.6; drum.add(b); }
    box(0.3, 1.4, 0.3, '#4a2c1a', -1.2, -1.3, 0, drum); box(0.3, 1.4, 0.3, '#4a2c1a', 1.2, -1.3, 0, drum);
    const hang = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, r = 14;
      if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0.6) continue;
      const d = new THREE.Group(); d.position.set(Math.sin(a) * r, 2.6 + (i % 2) * 1.2, -Math.cos(a) * r); d.rotation.y = -a;
      cyl(0.55, 0.55, 1.1, '#8b4a2a', 0, 0, 0, d, 20).rotation.z = Math.PI / 2;
      cyl(0.02, 0.02, 3, '#c9a27a', 0, 1.6, 0, d, 4);
      g.add(d); hang.push(d);
    }
    anim.push((t) => hang.forEach((d, i) => { const s = 1 + Math.max(0, Math.sin(t * 3 - i)) * 0.08; d.scale.set(s, s, s); }));
  },

  4(g, anim) {
    wall(g, 20, 12, '#2a1a12');
    pillarRing(g, 10, 17, 9, '#1f130d', '#ff9a3c');
    for (let i = 0; i < 6; i++) {
      const a = 1.6 + i * 0.58, x = Math.sin(a) * 18.4, z = -Math.cos(a) * 18.4;
      const b = clothPlane(2.2, 6, i % 2 ? '#7a2e1d' : '#b3252d'); b.position.set(x, 5.5, z); b.rotation.y = -a + Math.PI; g.add(b);
    }
    for (const s of [-1, 1]) {
      const c = new THREE.Group(); c.position.set(s * 9, 0, -9); c.rotation.y = -s * 0.5; g.add(c);
      box(2.4, 0.9, 1.2, '#4a2c1a', 0, 0.45, 0, c);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 1.1), new THREE.MeshBasicMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.18, depthWrite: false })); gl.position.y = 1.7; c.add(gl);
      const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.quadraticCurveTo(0.12, 0.5, 0, 1.0); bl.quadraticCurveTo(-0.1, 0.5, 0, 0);
      const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bl, { depth: 0.04, bevelEnabled: false }), toon('#cfcfd6')); blade.position.set(-0.1, 1.2, 0); c.add(blade);
      box(0.12, 0.35, 0.1, '#5a3825', -0.1, 1.05, 0.02, c);
    }
    const shadow = box(1.2, 3.4, 0.2, '#0a0605', 0, 1.8, -15, g);
    shadow.material.transparent = true; shadow.material.opacity = 0.35;
    anim.push((t) => { shadow.material.opacity = 0.2 + 0.18 * Math.sin(t * 1.2); shadow.position.x = Math.sin(t * 0.3) * 5; });
  },

  5(g, anim) {
    wall(g, 20, 14, '#33202a');
    const rnd = mulberry32(55), cols = ['#7a2e1d', '#2f6d62', '#c9a27a', '#3b2a6b', '#8a4b2a', '#b3252d'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, x = Math.sin(a) * 18.4, z = -Math.cos(a) * 18.4;
      const sh = new THREE.Group(); sh.position.set(x, 0, z); sh.rotation.y = -a + Math.PI; g.add(sh);
      box(3.2, 9, 0.9, '#3a2418', 0, 4.5, 0, sh);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) box(0.26, 1.3, 0.55, cols[Math.floor(rnd() * cols.length)], -1.3 + k * 0.32, 1.1 + r * 1.65, 0.12, sh);
    }
    const chars = ['ᨀ', 'ᨁ', 'ᨂ', 'ᨃ', 'ᨄ', 'ᨅ', 'ᨆ', 'ᨇ'], lat = ['ka', 'ga', 'nga', 'ngka', 'pa', 'ba', 'ma', 'mpa'];
    const letters = [];
    chars.forEach((ch, i) => {
      const tex = canvasTex(256, 256, (c, w, h) => {
        c.fillStyle = 'rgba(40,24,16,0.0)'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffe3a0'; c.shadowColor = '#e0a93f'; c.shadowBlur = 22;
        c.font = '150px "Noto Sans Buginese","Leelawadee UI","Segoe UI Historic",serif'; c.textAlign = 'center'; c.fillText(ch, w / 2, 150);
        c.font = '600 44px Marcellus, serif'; c.fillText(lat[i], w / 2, 225);
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      const a = (i / 8) * Math.PI * 2; m.position.set(Math.sin(a) * 11, 3.5 + (i % 3), -Math.cos(a) * 11);
      g.add(m); letters.push(m);
    });
    anim.push((t) => letters.forEach((m, i) => { m.position.y = 3.5 + (i % 3) + Math.sin(t + i) * 0.35; m.rotation.y = t * 0.4 + i; }));
    for (const x of [-7, 7]) { box(2.6, 0.2, 1.4, '#5a3825', x, 1.1, -7, g); box(0.15, 1.1, 0.15, '#4a2c1a', x - 1.1, 0.55, -7, g); box(0.15, 1.1, 0.15, '#4a2c1a', x + 1.1, 0.55, -7, g); cyl(0.07, 0.07, 0.4, '#f5e9d3', x, 1.4, -7, g, 8); glow('#ffb347', x, 1.7, -7, 0.1, g); }
  },

  6(g, anim) {
    wall(g, 20, 12, '#3a2a1c');
    pillarRing(g, 12, 17.3, 9, '#4a2c1a', '#ff9a3c');
    for (let i = 0; i < 7; i++) {
      const a = 1.2 + i * 0.62, c = clothPlane(2.2, 7, i % 2 ? '#7a1a20' : '#b3252d');
      c.position.set(Math.sin(a) * 18.6, 5.5, -Math.cos(a) * 18.6); c.rotation.y = -a + Math.PI; g.add(c);
    }
    const fr = new THREE.Group(); fr.position.set(0, 0, -17); g.add(fr);
    box(5.2, 6.4, 0.3, '#e0a93f', 0, 4.2, 0, fr);
    box(4.6, 5.8, 0.34, '#2a1a12', 0, 4.2, 0.02, fr);
    sph(0.7, '#f3c9a3', 0, 5.3, 0.25, fr);
    cyl(0.9, 1.4, 2.0, '#7a1a20', 0, 3.6, 0.25, fr, 14);
    box(1.5, 0.35, 0.3, '#e0a93f', 0, 6.05, 0.25, fr);
    box(0.28, 0.3, 0.3, '#e0a93f', -0.5, 6.35, 0.25, fr); box(0.28, 0.4, 0.3, '#e0a93f', 0, 6.4, 0.25, fr); box(0.28, 0.3, 0.3, '#e0a93f', 0.5, 6.35, 0.25, fr);
    const ro = new THREE.Group(); ro.position.set(-8.5, 0, -7); ro.rotation.y = 0.6; g.add(ro);
    cyl(1.3, 1.6, 1.0, '#5a3825', 0, 0.5, 0, ro, 20);
    const bd = sph(0.95, '#b3472d', 0, 2.0, 0, ro); bd.scale.set(1.0, 0.9, 1.3);
    sph(0.5, '#c0392b', 0, 3.1, 0.7, ro);
    cone(0.18, 0.45, '#e0a93f', 0, 3.1, 1.2, ro, 6).rotation.x = Math.PI / 2;
    box(0.12, 0.5, 0.5, '#c0392b', 0, 3.7, 0.65, ro);
    for (let i = 0; i < 4; i++) { const t = cone(0.22, 1.5, i % 2 ? '#e0a93f' : '#1f4a63', 0, 2.5 + i * 0.25, -1.2 - i * 0.1, ro, 6); t.rotation.x = -0.9 - i * 0.12; }
    const sp = new THREE.PointLight('#ffd37a', 22, 18); sp.position.set(0, 6, -12); g.add(sp);
    const rg = box(3, 0.03, 16, '#8a1c23', 0, 0.03, -7, g); rg.castShadow = false;
    box(3.4, 0.02, 16.4, '#e0a93f', 0, 0.015, -7, g).castShadow = false;
    for (const x of [-5.5, 5.5]) { cyl(0.08, 0.08, 4.4, '#4a2c1a', x, 2.2, -12, g, 6); const fl = clothPlane(1.5, 1.0, '#b3252d'); fl.position.set(x + 0.8, 3.9, -12); g.add(fl); anim.push((t) => { fl.rotation.y = Math.sin(t * 1.5 + x) * 0.25; }); }
  },

  7(g, anim) {
    wall(g, 20, 11, '#8a5a35');
    pillarRing(g, 10, 17.3, 9, '#5a3825', '#ffb347');
    const pot = new THREE.Group(); pot.position.set(-8, 0, -8); g.add(pot);
    cyl(1.9, 1.5, 1.8, '#3a2a22', 0, 1.2, 0, pot, 28);
    cyl(1.75, 1.75, 0.1, '#a3571f', 0, 2.05, 0, pot, 28);
    for (const a of [0, 2.1, 4.2]) cyl(0.12, 0.12, 0.7, '#2a1a12', Math.cos(a) * 1.2, 0.35, Math.sin(a) * 1.2, pot, 6);
    for (let i = 0; i < 3; i++) { const f = cone(0.3, 0.6, '#ff7a1c', Math.cos(i * 2.1) * 0.8, 0.5, Math.sin(i * 2.1) * 0.8, pot, 6); f.material = new THREE.MeshBasicMaterial({ color: '#ff9a3c' }); }
    const fl = new THREE.PointLight('#ff8c3c', 25, 14); fl.position.set(-8, 1.2, -8); g.add(fl);
    const steam = [];
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0.45, depthWrite: false })); s.userData.o = i / 7; pot.add(s); steam.push(s); }
    anim.push((t) => steam.forEach((s) => { const k = (t * 0.25 + s.userData.o) % 1; s.position.set(Math.sin(s.userData.o * 20) * 0.7, 2.3 + k * 4, Math.cos(s.userData.o * 20) * 0.7); s.material.opacity = 0.45 * (1 - k); s.scale.setScalar(0.6 + k * 1.4); }));
    for (const [x, z, r] of [[8, -9, 0.2], [11, -3, -0.5], [-12, 0, 0.9]]) {
      const tb = new THREE.Group(); tb.position.set(x, 0, z); tb.rotation.y = r; g.add(tb);
      box(3, 0.2, 1.5, '#9a6a3c', 0, 1.1, 0, tb);
      for (const sx of [-1.3, 1.3]) for (const sz of [-0.6, 0.6]) box(0.15, 1.1, 0.15, '#5a3825', sx, 0.55, sz, tb);
      cyl(0.35, 0.25, 0.25, '#f5e9d3', -0.7, 1.35, 0, tb, 16); cyl(0.35, 0.25, 0.25, '#f5e9d3', 0.7, 1.35, 0.1, tb, 16);
      box(0.4, 0.4, 0.4, '#3f7a3a', 0, 1.4, -0.4, tb);
    }
    for (let i = 0; i < 6; i++) { const a = 0.8 + i * 0.5; cyl(0.5, 0.4, 0.7, '#6b4228', Math.sin(a) * 15, 4.6, -Math.cos(a) * 15, g, 14); cyl(0.015, 0.015, 3, '#c9a27a', Math.sin(a) * 15, 6.5, -Math.cos(a) * 15, g, 4); }
  },

  8(g, anim) {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(140, 140, 44, 44), toon('#2f6f8f'));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -0.8; g.add(sea);
    const p = sea.geometry.attributes.position, base = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i)]);
    anim.push((t) => { for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(base[i][0] * 0.28 + t) * 0.2 + Math.cos(base[i][1] * 0.35 + t * 1.2) * 0.15); p.needsUpdate = true; });
    const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#ffd37a', fog: false }));
    sun.position.set(-6, 8, -60); g.add(sun);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshBasicMaterial({ color: '#ffb36b', transparent: true, opacity: 0.35, fog: false, depthWrite: false }));
    halo.position.set(-6, 8, -60.5); g.add(halo);
    anim.push((t) => { halo.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04); });
    box(34, 0.3, 5, '#c9a27a', 0, 0.1, 9, g).castShadow = false;
    for (let i = -8; i <= 8; i++) box(0.04, 0.02, 5, '#8b5e3c', i * 2, 0.27, 9, g).castShadow = false;
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4; cyl(0.1, 0.12, 2.6, '#4a2c1a', x, 1.4, 6.6, g, 8); lamp(g, x, 2.9, 6.6, '#ffb347'); }
    const sign = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#4a2e1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe3a0'; c.font = '86px Marcellus, serif'; c.textAlign = 'center'; c.fillText('LOSARI', w / 2, 98); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, 3.4, -14); g.add(sg);
    box(9.4, 2.6, 0.2, '#e0a93f', 0, 3.4, -14.12, g);
    for (const x of [-4, 4]) cyl(0.18, 0.2, 3.2, '#4a2c1a', x, 1.6, -14, g, 8);
    const ship = new THREE.Group(); ship.position.set(14, -0.4, -26); g.add(ship);
    const hull = new THREE.Mesh(boatGeo(8, 1.4, 2, true), toon('#6b3a1f')); ship.add(hull);
    cyl(0.1, 0.12, 6, '#4a2c1a', 0, 4, 0, ship, 6);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 4.5); sh.lineTo(2.6, 0); sh.closePath();
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon('#f0e2c0', { side: THREE.DoubleSide })); sail.position.set(0.15, 1.2, 0); ship.add(sail);
    anim.push((t) => { ship.position.y = -0.4 + Math.sin(t * 0.9) * 0.15; });
    for (const [x, z] of [[-14, 3], [14, 4], [-15, -6], [15, -7]]) {
      const trunk = cyl(0.22, 0.32, 6, '#7a5a3a', x, 3, z, g, 8); trunk.rotation.z = x > 0 ? -0.1 : 0.1;
      for (let k = 0; k < 6; k++) { const lf = cone(0.28, 3.2, '#3f7a3a', x + Math.cos(k) * 1.4, 6.1, z + Math.sin(k) * 1.4, g, 5); lf.rotation.z = Math.cos(k) * 1.1; lf.rotation.x = Math.sin(k) * 1.1; }
    }
    const lt = new THREE.PointLight('#ffb36b', 24, 30); lt.position.set(0, 8, 0); g.add(lt);
  }
};

// ---------- tantangan lompat: tumpukan peti menuju puncak tiang layar (Ruangan 2, Pinisi) ----------
function buildParkour(g, anim) {
  const route = [[5.5, 1.5, 0.55, 1.0], [8.2, -0.8, 1.1, 1.0], [10.6, -3.6, 1.65, 0.95], [8.4, -6.6, 2.2, 0.9], [5.2, -8.6, 2.75, 0.8], [2.0, -9.6, 3.3, 0.9]];
  const platforms = route.map(([x, z, top, half]) => ({ x, z, top, half }));
  platforms.forEach((p, i) => {
    box(p.half * 2, p.top, p.half * 2, '#9a6a3c', p.x, p.top / 2, p.z, g);
    box(p.half * 2 + 0.14, 0.16, p.half * 2 + 0.14, '#5a3825', p.x, p.top - 0.08, p.z, g);
    box(p.half * 2 + 0.05, 0.1, p.half * 2 + 0.05, '#e0a93f', p.x, p.top * 0.55, p.z, g);
    if (i < platforms.length - 1) {
      cyl(0.04, 0.04, 0.9, '#4a2c1a', p.x + p.half * 0.7, p.top + 0.45, p.z - p.half * 0.7, g, 6);
      lamp(g, p.x + p.half * 0.7, p.top + 0.95, p.z - p.half * 0.7, '#ffb347');
    }
  });
  const f = platforms[platforms.length - 1];
  cyl(0.13, 0.16, 3.4, '#4a2c1a', f.x, f.top + 1.7, f.z, g, 8);
  const goal = orb(0xffe08a, 0.5); goal.position.set(f.x, f.top + 1.4, f.z); goal.visible = false; g.add(goal);
  const flag = labelSprite('Pasang layar di sini', 0.5); flag.position.set(f.x, f.top + 3.4, f.z); flag.visible = false; g.add(flag);
  const parkour = {
    top: f.top, x: f.x, z: f.z, goal, flag,
    activate() { goal.visible = true; flag.visible = true; },
    hide() { goal.visible = false; flag.visible = false; }
  };
  anim.push((t) => { goal.position.y = f.top + 1.4 + Math.sin(t * 2) * 0.15; goal.rotation.y = t * 1.4; });
  return { platforms, parkour };
}

// ---------- ruangan ----------
export function buildRoom(room) {
  const g = new THREE.Group(), anim = [];
  floorDisc(g, room.floor);
  DECOR[room.id](g, anim);
  motes(g, anim);
  let platforms = null, parkour = null;
  if (room.mini && room.mini.type === 'parkour') ({ platforms, parkour } = buildParkour(g, anim));

  const ped = new THREE.Group(); ped.position.set(0, 0, -2); g.add(ped);
  cyl(1.1, 1.4, 0.7, '#5a3825', 0, 0.35, 0, ped, 24);
  cyl(0.9, 1.0, 0.14, '#e0a93f', 0, 0.77, 0, ped, 24);
  const art = orb(0x8a7a66, 0.5); art.position.set(0, 2.1, 0); ped.add(art); art.userData.light.intensity = 0.5;
  // ganti bola cahaya dengan model GLB (jika ada di public/models/artifacts/)
  loadArtifactModel(room.id).then((m) => {
    if (!m) return;
    art.userData.core.visible = false; art.userData.halo.visible = false;
    art.add(m);
    const fill = new THREE.PointLight('#ffe2b0', 14, 8); fill.position.set(1.2, 1.4, 2.2); art.add(fill); // cahaya tambahan agar warna model terlihat
  });
  const artLabel = labelSprite(room.artifact, 0.5); artLabel.position.set(0, 3.2, 0); artLabel.visible = false; ped.add(artLabel);

  const exitG = archway('#e0a93f', 3, 4.5);
  exitG.position.set(13, 0, 11); exitG.rotation.y = Math.atan2(-13, -11); g.add(exitG);
  const exitLabel = labelSprite('Kembali ke aula', 0.5); exitLabel.position.set(13, 6, 11); g.add(exitLabel);

  const gd = room.guardian;
  const guard = createCharacter({ gender: gd.gender, hair: gd.hair, eye: gd.eye });
  guard.setCostume(BALLA_COSTUME);
  guard.group.position.set(-4, 0, 6); guard.group.rotation.y = Math.atan2(4, 7);
  g.add(guard.group);
  const gl = labelSprite(gd.name, 0.5); gl.position.set(-4, 2.6, 6); g.add(gl);
  const mark = glow('#ffd37a', -4, 3.15, 6, 0.14, g);

  const itemPos = [0, 1, 2].map((i) => {
    const a = [0.8 + i * 0.35, 2.2 + i * 0.25, 4.4 + i * 0.3][i] + room.id * 0.17;
    const r = [12, 14.5, 10.5][i];
    return V(Math.sin(a) * r, 1.3, -Math.cos(a) * r);
  });

  const roomColliders = [
    makeObstacle(0, -2, 1.35),
    makeObstacle(-4, 6, 0.65),
  ];
  const climbableColliders = [
    makeClimbableObstacle(0, -2, 1.35, 0.85),
    makeClimbableObstacle(-4, 6, 0.65, 1.7),
  ];

  if (room.id === 1) {
    const t1 = [
      makeClimbableObstacle(-8.5, -10, 2.2, 2.5),
      makeClimbableObstacle(9.5, -10.5, 2.0, 2.5),
      makeClimbableObstacle(0, -15.5, 1.7, 2.5),
      makeClimbableObstacle(-13, 2, 1.2, 2.2),
      makeClimbableObstacle(13, -1, 1.2, 2.2),
    ];
    roomColliders.push(...t1);
    climbableColliders.push(...t1);
  } else if (room.id === 3) {
    registerClimbableRing(climbableColliders, 12, 17.5, 0.7, 4.0);
    climbableColliders.push(makeClimbableObstacle(0, -10, 1.8, 2.2));
  } else if (room.id === 4) {
    registerClimbableRing(climbableColliders, 10, 17, 0.7, 4.0);
    climbableColliders.push(makeClimbableObstacle(-9, -9, 1.5, 2.0), makeClimbableObstacle(9, -9, 1.5, 2.0));
  } else if (room.id === 5) {
    climbableColliders.push(makeClimbableObstacle(-7, -7, 1.3, 1.2), makeClimbableObstacle(7, -7, 1.3, 1.2));
  } else if (room.id === 6) {
    registerClimbableRing(climbableColliders, 12, 17.3, 0.7, 4.0);
    climbableColliders.push(makeClimbableObstacle(-8.5, -7, 1.5, 2.2));
  } else if (room.id === 7) {
    const t7 = [
      makeClimbableObstacle(-8, -8, 1.95, 2.1),
      makeClimbableObstacle(8, -9, 1.3, 1.2),
      makeClimbableObstacle(11, -3, 1.3, 1.2),
      makeClimbableObstacle(-12, 0, 1.3, 1.2),
    ];
    roomColliders.push(...t7);
    registerClimbableRing(climbableColliders, 10, 17.3, 0.7, 4.0);
    climbableColliders.push(...t7);
  } else if (room.id === 8) {
    climbableColliders.push(
      makeClimbableObstacle(-14, 3, 0.6, 3.0),
      makeClimbableObstacle(14, 4, 0.6, 3.0),
      makeClimbableObstacle(-15, -6, 0.6, 3.0),
      makeClimbableObstacle(15, -7, 0.6, 3.0)
    );
  }

  return {
    group: g, radius: FLOOR_R - 1, spawn: V(0, 0, 13), platforms, parkour,
    guardianPos: V(-4, 0, 6), pedestalPos: V(0, 0, -2), exitPos: V(13, 0, 11), itemPos,
    colliders: roomColliders,
    climbableColliders,
    guard, guardLabel: gl, art, artLabel, mark,
    activateArtifact() {
      art.userData.core.material.color.set('#ffd37a'); art.userData.halo.material.color.set('#ffd37a');
      art.userData.light.color.set('#ffd37a'); art.userData.light.intensity = 16; artLabel.visible = true;
    },
    update(t, dt) {
      anim.forEach((f) => f(t, dt));
      art.position.y = 2.1 + Math.sin(t * 1.5) * 0.15; art.rotation.y = t;
      mark.position.y = 3.15 + Math.sin(t * 2) * 0.08;
      guard.update(dt, false, false);
    }
  };
}

// ---------- aula utama (hub) ----------
export function buildHub() {
  const g = new THREE.Group(), anim = [];
  g.add(skyDome('#1c0f09', '#5a3825', true));
  floorDisc(g, '#4a2e1c', 21);
  for (const r of [4, 9, 14]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 72), new THREE.MeshBasicMaterial({ color: '#b9814f' })); t.rotation.x = Math.PI / 2; t.position.y = 0.03; g.add(t); }
  pillarRing(g, 16, 19.5, 10, '#3a2418', '#ffb347');
  motes(g, anim, '#ffd9a0', 180, 22);

  const table = new THREE.Group(); g.add(table);
  cyl(2.5, 2.8, 1.0, '#5a3825', 0, 0.5, 0, table, 36);
  cyl(2.4, 2.4, 0.12, '#e0a93f', 0, 1.02, 0, table, 36);
  const mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = 512;
  const mapTex = new THREE.CanvasTexture(mapCanvas); mapTex.colorSpace = THREE.SRGBColorSpace;
  const mp = new THREE.Mesh(new THREE.CircleGeometry(2.25, 48), new THREE.MeshBasicMaterial({ map: mapTex }));
  mp.rotation.x = -Math.PI / 2; mp.position.y = 1.1; table.add(mp);
  const emblems = [];
  ROOMS.forEach((r, i) => {
    const a = (i / 8) * Math.PI * 2, m = glow('#6b5a48', Math.sin(a) * 3.6, 2.4, -Math.cos(a) * 3.6, 0.2, table);
    emblems.push(m);
  });
  // ganti bola emblem dengan model GLB tiap ruangan (jika filenya ada); ruangan tanpa file tetap bola cahaya
  const emblemModels = [];
  const hubLight = new THREE.PointLight('#ffe2b0', 40, 11); hubLight.position.set(0, 4.4, 0); g.add(hubLight);
  emblems.forEach((m, i) => {
    loadArtifactModel(i + 1, 1.0).then((mdl) => {
      if (!mdl) return;
      mdl.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); // salin material agar warna tiap emblem bisa diatur sendiri
      m.material.visible = false; // sembunyikan bolanya, model tetap tampil
      m.add(mdl); emblemModels[i] = mdl;
      mdl.userData.setDone = (ok) => mdl.traverse((o) => { if (o.isMesh) o.material.color.set(ok ? '#ffffff' : '#5b4a3c'); });
      mdl.userData.setDone(hubDone.includes(i + 1));
    });
  });
  let hubDone = [];
  const ISL = [[.28, .3, .1], [.6, .22, .09], [.74, .5, .1], [.62, .74, .09], [.38, .8, .09], [.2, .58, .09], [.5, .5, .1], [.42, .32, .07]];
  function drawMap(done) {
    const c = mapCanvas.getContext('2d');
    c.fillStyle = '#e6cfa8'; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = 'rgba(122,75,42,0.35)'; c.lineWidth = 2;
    for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 512); c.moveTo(0, i * 64); c.lineTo(512, i * 64); c.stroke(); }
    c.fillStyle = 'rgba(122,75,42,0.45)'; c.font = '30px Marcellus, serif'; c.textAlign = 'center';
    c.fillText('Pulau yang belum tercatat', 256, 40);
    ISL.forEach(([x, y, r], i) => {
      c.beginPath(); c.arc(x * 512, y * 512, r * 512 * 0.9, 0, 7);
      if (done.includes(i + 1)) { c.fillStyle = '#b9814f'; c.fill(); c.strokeStyle = '#4a2e1c'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#4a2e1c'; c.font = '28px Marcellus, serif'; c.fillText(String(i + 1), x * 512, y * 512 + 9); }
      else { c.setLineDash([6, 8]); c.strokeStyle = 'rgba(122,75,42,0.45)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    });
    mapTex.needsUpdate = true;
  }

  const portals = [];
  ROOMS.forEach((r, i) => {
    const a = (i / 8) * Math.PI * 2, x = Math.sin(a) * 15, z = -Math.cos(a) * 15;
    const ar = archway(r.accent); ar.position.set(x, 0, z); ar.rotation.y = Math.atan2(-x, -z); g.add(ar);
    const lb = labelSprite(`${r.id}. ${r.name}`, 0.62); lb.position.set(x, 7.2, z); g.add(lb);
    portals.push({ id: r.id, pos: V(Math.sin(a) * 14, 0, -Math.cos(a) * 14), arch: ar });
  });

  const book = new THREE.Group(); book.position.set(7.5, 0, 7); g.add(book);
  box(1.4, 1.2, 1.0, '#5a3825', 0, 0.6, 0, book);
  const bk = box(1.1, 0.08, 0.8, '#f0e2c0', 0, 1.3, 0, book); bk.rotation.x = -0.35;
  const bl = labelSprite('Papan museum', 0.45); bl.position.set(7.5, 2.4, 7); g.add(bl);

  const mirror = new THREE.Group(); mirror.position.set(-7.5, 0, 7); mirror.rotation.y = 0.4; g.add(mirror);
  box(2, 3.2, 0.2, '#5a3825', 0, 1.8, 0, mirror);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.8), new THREE.MeshBasicMaterial({ color: '#cfe0e8', transparent: true, opacity: 0.55 })); gm.position.set(0, 1.8, 0.11); mirror.add(gm);
  const ml = labelSprite('Cermin pakaian', 0.45); ml.position.set(-7.5, 4.0, 7); g.add(ml);

  const secret = archway('#ffd37a', 3.6, 5.6); secret.position.set(0, 0, -7.5); g.add(secret);
  const sl = labelSprite('Pintu Keluar', 0.6); sl.position.set(0, 7.6, -7.5); g.add(sl);
  secret.visible = sl.visible = false;

  const hubColliders = [
    makeObstacle(0, 0, 2.7),
    makeObstacle(7.5, 7, 1.0),
    makeObstacle(-7.5, 7, 1.2),
  ];
  const hubClimbables = [
    makeClimbableObstacle(0, 0, 2.7, 1.15),
    makeClimbableObstacle(7.5, 7, 1.0, 1.35),
    makeClimbableObstacle(-7.5, 7, 1.2, 2.4),
  ];
  registerClimbableRing(hubClimbables, 16, 19.5, 0.7, 4.0);

  return {
    group: g, radius: 19, spawn: V(0, 0, 8),
    portals, bookPos: V(7.5, 0, 7), mirrorPos: V(-7.5, 0, 7), tablePos: V(0, 0, 0), secretPos: V(0, 0, -7),
    colliders: hubColliders,
    climbableColliders: hubClimbables,
    refresh(done, secretOpen) {
      drawMap(done);
      portals.forEach((p) => { const ok = done.includes(p.id), open = p.id === 1 || done.includes(p.id - 1), gm = p.arch.userData.glow.material; gm.color.set(ok ? '#ffd37a' : open ? ROOMS[p.id - 1].accent : '#3b3b3b'); gm.opacity = ok ? 0.65 : open ? 0.45 : 0.12; });
      hubDone = done.slice();
      emblems.forEach((m, i) => m.material.color.set(done.includes(i + 1) ? '#ffd37a' : '#6b5a48'));
      emblemModels.forEach((mdl, i) => mdl && mdl.userData.setDone(done.includes(i + 1)));
      secret.visible = sl.visible = !!secretOpen;
    },
    update(t) { anim.forEach((f) => f(t)); emblems.forEach((m, i) => { m.position.y = 2.4 + Math.sin(t * 1.4 + i) * 0.12; if (emblemModels[i]) emblemModels[i].rotation.y = t * 0.8 + i; }); }
  };
}

// ---------- panggung dashboard ----------
export function buildStage() {
  const g = new THREE.Group(), anim = [];
  g.add(skyDome('#1c0f09', '#6b4228', true));
  cyl(2.4, 2.7, 0.5, '#5a3825', 0, -0.25, 0, g, 40);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.07, 6, 48), new THREE.MeshBasicMaterial({ color: '#e0a93f' }));
  ring.rotation.x = Math.PI / 2; g.add(ring);
  const fl = cyl(14, 14, 0.2, '#2e1c11', 0, -0.6, 0, g, 40); fl.castShadow = false;
  const pl = new THREE.PointLight('#ffb36b', 18, 14); pl.position.set(2, 3, 3); g.add(pl);
  const pl2 = new THREE.PointLight('#e0a93f', 10, 14); pl2.position.set(-3, 2, -2); g.add(pl2);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, r = 7; cyl(0.25, 0.3, 5, '#3a2418', Math.sin(a) * r, 2.5, -Math.cos(a) * r, g, 10); lamp(g, Math.sin(a) * r, 5.3, -Math.cos(a) * r); }
  motes(g, anim, '#ffd9a0', 120, 10);
  return { group: g, update(t) { anim.forEach((f) => f(t)); } };
}

// ---------- Galeri Pembuka: pajangan Baju Bodo, Rumah Adat, Badik + Macca ----------
export function buildGallery() {
  const g = new THREE.Group(), anim = [];
  g.add(skyDome('#1c0f09', '#6b4228', true));
  const wood = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#7a5530'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(60,35,15,0.18)' : 'rgba(255,220,170,0.08)'; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(40,22,10,0.55)'; c.fillRect(0, i * 64, w, 3); }
  });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4, 4);
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.3, 0.5, 64), new THREE.MeshToonMaterial({ map: wood }));
  floor.position.y = -0.25; floor.receiveShadow = true; g.add(floor);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(15, 0.18, 8, 64), toon('#e0a93f')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; g.add(ring);
  const rug = cyl(5.5, 5.5, 0.03, '#7a1f24', 0, 0.02, 3, g, 48); rug.castShadow = false;
  cyl(5.0, 5.0, 0.035, '#a63a2a', 0, 0.03, 3, g, 48).castShadow = false;
  pillarRing(g, 12, 14, 8, '#3a2418', '#ffb347');
  motes(g, anim, '#ffd9a0', 120, 14);

  const spot = (x, z) => { const l = new THREE.PointLight('#ffd9a0', 14, 10); l.position.set(x, 5, z); g.add(l); };
  const displays = [];

  // 1. Baju Bodo: manekin di atas panggung
  const bodoPos = V(-7, 0, -2);
  cyl(1.5, 1.7, 0.5, '#5a3825', bodoPos.x, 0.25, bodoPos.z, g, 28);
  cyl(1.3, 1.3, 0.08, '#e0a93f', bodoPos.x, 0.53, bodoPos.z, g, 28);
  const dummy = createCharacter({ gender: 'female', hair: '#2a1a12', eye: '#2f6d62' });
  dummy.setCostume(GALLERY.missions[0].costume);
  dummy.group.position.set(bodoPos.x, 0.55, bodoPos.z); dummy.group.rotation.y = 0.5; g.add(dummy.group);
  const bodoLb = labelSprite('Baju Bodo', 0.5); bodoLb.position.set(bodoPos.x, 3.3, bodoPos.z); g.add(bodoLb);
  displays.push({ id: 'bodo', label: 'Baju Bodo', pos: bodoPos, r: 3.2 });
  spot(bodoPos.x, bodoPos.z);

  // 2. Rumah adat mungil di atas panggung
  const rumahPos = V(0, 0, -8);
  cyl(2.3, 2.5, 0.8, '#5a3825', rumahPos.x, 0.4, rumahPos.z, g, 32);
  cyl(2.1, 2.1, 0.08, '#e0a93f', rumahPos.x, 0.84, rumahPos.z, g, 32);
  const rumah = tongkonan(g, rumahPos.x, rumahPos.z, 0, 0.36);
  rumah.position.y = 0.88;
  const rumahLb = labelSprite('Rumah Adat', 0.5); rumahLb.position.set(rumahPos.x, 4.4, rumahPos.z); g.add(rumahLb);
  displays.push({ id: 'rumah', label: 'Rumah Adat', pos: rumahPos, r: 4.2 });
  spot(rumahPos.x, rumahPos.z);

  // 3. Badik di dalam vitrin kaca
  const badikPos = V(7, 0, -2);
  box(1.8, 1.1, 1.0, '#5a3825', badikPos.x, 0.55, badikPos.z, g);
  box(1.8, 0.06, 1.0, '#e0a93f', badikPos.x, 1.12, badikPos.z, g);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 0.9), new THREE.MeshBasicMaterial({ color: '#cfe0e8', transparent: true, opacity: 0.22, depthWrite: false }));
  glass.position.set(badikPos.x, 1.6, badikPos.z); g.add(glass);
  const bd = new THREE.Group(); bd.position.set(badikPos.x, 1.55, badikPos.z); bd.rotation.z = 0.12; g.add(bd);
  box(0.9, 0.09, 0.03, '#cfd6dc', 0.25, 0, 0, bd);
  cone(0.05, 0.25, '#cfd6dc', 0.77, 0, 0, bd).rotation.z = -Math.PI / 2;
  box(0.4, 0.12, 0.1, '#5a3825', -0.4, 0, 0, bd);
  box(0.06, 0.2, 0.12, '#e0a93f', -0.18, 0, 0, bd);
  const badikLb = labelSprite('Badik', 0.45); badikLb.position.set(badikPos.x, 3.0, badikPos.z); g.add(badikLb);
  displays.push({ id: 'badik', label: 'Badik', pos: badikPos, r: 3.0 });
  spot(badikPos.x, badikPos.z);
  anim.push((t) => { dummy.group.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.25; bd.rotation.y = Math.sin(t * 0.6) * 0.3; });

  // Macca, pemandu
  const maccaPos = V(-3, 0, 6);
  const macca = createCharacter({ gender: BALLA.gender, hair: BALLA.hair, eye: BALLA.eye });
  macca.setCostume(BALLA_COSTUME);
  macca.group.position.copy(maccaPos); macca.group.rotation.y = Math.atan2(3, 4); g.add(macca.group);
  const mLb = labelSprite(BALLA.name, 0.5); mLb.position.set(maccaPos.x, 2.6, maccaPos.z); g.add(mLb);
  glow('#ffd37a', maccaPos.x, 3.15, maccaPos.z, 0.14, g);

  // pintu lengkung menuju aula (menyala setelah dua misi selesai)
  const exitPos = V(0, 0, -13);
  const exitArch = archway('#6b5a48', 3.4, 4.6); exitArch.position.copy(exitPos); g.add(exitArch);
  const exitLb = labelSprite('Lanjut: Pilih Tokoh', 0.55); exitLb.position.set(0, 6.6, exitPos.z); g.add(exitLb);
  exitArch.userData.glow.material.opacity = 0.18;

  return {
    group: g, radius: 13.5, spawn: V(0, 0, 10),
    displays, maccaPos, exitPos,
    colliders: [makeObstacle(bodoPos.x, bodoPos.z, 1.0), makeObstacle(rumahPos.x, rumahPos.z, 2.1), makeObstacle(badikPos.x, badikPos.z, 1.0), makeObstacle(maccaPos.x, maccaPos.z, 0.65)],
    climbableColliders: [],
    setReady(on) {
      exitArch.userData.glow.material.color.set(on ? '#ffd37a' : '#6b5a48');
      exitArch.userData.glow.material.opacity = on ? 0.65 : 0.18;
    },
    update(t) { anim.forEach((f) => f(t)); }
  };
}
