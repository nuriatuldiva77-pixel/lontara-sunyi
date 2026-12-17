import * as THREE from 'three';

// Tekstur dibuat lewat canvas supaya tidak perlu file gambar.
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

export function woodTexture(base = '#7a4a25', repeat = [2, 2]) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${rnd(20, 60)},${rnd(10, 30)},5,${rnd(0.08, 0.3)})`;
      g.lineWidth = rnd(0.5, 3);
      g.beginPath();
      const y = rnd(0, h);
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + rnd(-8, 8), w * 0.7, y + rnd(-8, 8), w, y + rnd(-4, 4));
      g.stroke();
    }
    for (let i = 0; i < 4; i++) { // mata kayu
      g.strokeStyle = 'rgba(30,15,5,0.35)'; g.lineWidth = 1.5;
      const x = rnd(20, w - 20), y = rnd(20, h - 20);
      for (let r = 3; r < 14; r += 3) { g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, 7); g.stroke(); }
    }
  }, repeat);
}

export function stoneTexture(base = '#9a8466', repeat = [4, 4]) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const v = rnd(-30, 30);
      g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 235 : 0},${v > 0 ? 200 : 0},${Math.abs(v) / 260})`;
      g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 5), rnd(1, 5));
    }
    g.strokeStyle = 'rgba(40,25,10,0.35)'; g.lineWidth = 2;
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke();
    }
  }, repeat);
}

export function sandTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9a96f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = `rgba(${rnd(0, 1) > 0.5 ? '255,240,200' : '90,60,30'},${rnd(0.04, 0.2)})`;
      g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3));
    }
  }, [10, 10]);
}

export function fabricTexture(a = '#8c2f1e', b = '#d9a441', repeat = [3, 3]) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.strokeStyle = b; g.lineWidth = 3;
    for (let y = 0; y < h; y += 32) { // pola zig-zag ala tenun
      g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 16 + (x / 16 % 2 ? 8 : -8));
      g.stroke();
    }
  }, repeat);
}

// Kertas gulungan / lontar untuk naskah kuno
export function parchmentTexture(text = true) {
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#e6cf9c'); gr.addColorStop(1, '#c9a46a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(110,70,30,${rnd(0.03, 0.12)})`;
      g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(5, 40), 0, 7); g.fill();
    }
    if (text) {
      g.strokeStyle = '#4a2a10'; g.lineWidth = 3; g.lineCap = 'round';
      for (let row = 0; row < 5; row++) for (let col = 0; col < 14; col++) {
        const x = 30 + col * 32, y = 34 + row * 44;
        g.beginPath(); // bentuk mirip aksara Lontara: segitiga + titik
        g.moveTo(x, y + 14); g.lineTo(x + 9, y - 4); g.lineTo(x + 18, y + 14);
        if (Math.random() > 0.5) { g.moveTo(x + 9, y - 4); g.lineTo(x + 9, y + 20); }
        g.stroke();
        if (Math.random() > 0.6) { g.beginPath(); g.arc(x + 9, y - 12, 2, 0, 7); g.fill(); }
      }
    }
  });
}

// Latar langit sepia untuk adegan luar ruangan
export function skyTexture(top = '#5b3a1e', mid = '#c8955a', low = '#f0d9a0') {
  return canvasTex(8, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, low);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

export function fireGlowTexture() {
  return canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,230,150,1)'); gr.addColorStop(0.4, 'rgba(240,170,70,0.5)'); gr.addColorStop(1, 'rgba(200,120,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// Material siap pakai (nuansa hangat, matte)
export const mat = {
  wood: (c = '#7a4a25') => new THREE.MeshStandardMaterial({ map: woodTexture(c), roughness: 0.85, metalness: 0.0 }),
  darkWood: () => new THREE.MeshStandardMaterial({ map: woodTexture('#4a2c14'), roughness: 0.8 }),
  skin: (c = '#c68a5a') => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }),
  cloth: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }),
  gold: () => new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.35, metalness: 0.8 }),
  iron: () => new THREE.MeshStandardMaterial({ color: '#5a5048', roughness: 0.4, metalness: 0.85 }),
  stone: (c) => new THREE.MeshStandardMaterial({ map: stoneTexture(c), roughness: 0.95 }),
  glow: (c = '#ffd27a') => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })
};
