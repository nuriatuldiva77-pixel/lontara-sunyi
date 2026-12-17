import * as THREE from 'three';

let _grad;
function gradient() {
  if (_grad) return _grad;
  const d = new Uint8Array([80, 170, 255]);
  _grad = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter;
  _grad.needsUpdate = true;
  return _grad;
}

export const toon = (color, extra = {}) =>
  new THREE.MeshToonMaterial({ color, gradientMap: gradient(), ...extra });

// garis tepi gaya anime (inverted hull)
export function outline(mesh, t = 0.06, color = 0x1d120b) {
  const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }));
  o.scale.setScalar(1 + t);
  mesh.add(o);
  return mesh;
}

export function mesh(geo, color, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, toon(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export const box = (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
export const cyl = (rt, rb, h, c, x, y, z, p, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z, p);
export const cone = (r, h, c, x, y, z, p, seg = 16) => mesh(new THREE.ConeGeometry(r, h, seg), c, x, y, z, p);
export const sph = (r, c, x, y, z, p) => mesh(new THREE.SphereGeometry(r, 20, 16), c, x, y, z, p);

export function glow(color, x, y, z, r, parent) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshBasicMaterial({ color }));
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function labelSprite(text, scale = 1) {
  const tex = canvasTex(640, 128, (g, w, h) => {
    g.fillStyle = 'rgba(36,21,13,0.88)';
    g.strokeStyle = '#e0a93f';
    g.lineWidth = 5;
    const r = 22;
    g.beginPath();
    g.moveTo(r, 4); g.lineTo(w - r, 4); g.quadraticCurveTo(w - 4, 4, w - 4, r);
    g.lineTo(w - 4, h - r); g.quadraticCurveTo(w - 4, h - 4, w - r, h - 4);
    g.lineTo(r, h - 4); g.quadraticCurveTo(4, h - 4, 4, h - r);
    g.lineTo(4, r); g.quadraticCurveTo(4, 4, r, 4);
    g.fill(); g.stroke();
    g.fillStyle = '#f5e9d3';
    g.font = '600 42px Marcellus, Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(5 * scale, 1 * scale, 1);
  s.renderOrder = 10;
  return s;
}

// bola cahaya yang melayang
export function orb(color = 0xffd37a, size = 0.35) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), new THREE.MeshBasicMaterial({ color }));
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(size * 1.8, 16, 12),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false })
  );
  const light = new THREE.PointLight(color, 10, 9);
  g.add(core, halo, light);
  g.userData = { core, halo, light };
  return g;
}

// bentuk lengkung perahu: dipakai untuk atap Tongkonan dan lambung pinisi
export function boatGeo(L, H, D, hull = false) {
  const s = new THREE.Shape();
  if (hull) {
    s.moveTo(-L / 2, H);
    s.quadraticCurveTo(0, -H * 1.5, L / 2, H);
    s.lineTo(-L / 2, H);
  } else {
    s.moveTo(-L / 2, H);
    s.quadraticCurveTo(0, -H * 0.6, L / 2, H);
    s.lineTo(L / 2 - 0.35, H + 0.3);
    s.quadraticCurveTo(0, -H * 0.6 + 0.55, -L / 2 + 0.35, H + 0.3);
    s.closePath();
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 20 });
  geo.translate(0, 0, -D / 2);
  return geo;
}

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a, b, t) => a + (b - a) * t;
export function angleDiff(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
