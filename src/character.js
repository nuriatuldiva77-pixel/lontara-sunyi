import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { toon, outline, canvasTex } from './util.js';

export const HAIRS = [
  { name: 'Espresso', hair: '#2a1a12', eye: '#7a4a2a' },
  { name: 'Kastanye', hair: '#7a4423', eye: '#2f6d62' },
  { name: 'Madu', hair: '#c98b3a', eye: '#3b5ba5' },
  { name: 'Perak', hair: '#d9d2c3', eye: '#8a3b3b' }
];

const SKIN = '#f3c9a3';

function eyeTex(iris) {
  return canvasTex(128, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#fffaf0';
    g.beginPath(); g.ellipse(64, 86, 46, 62, 0, 0, 7); g.fill();
    const gr = g.createLinearGradient(0, 30, 0, 150);
    gr.addColorStop(0, '#1a0f0a'); gr.addColorStop(0.38, iris); gr.addColorStop(1, '#f3e2c0');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(64, 90, 36, 54, 0, 0, 7); g.fill();
    g.fillStyle = '#120a06';
    g.beginPath(); g.ellipse(64, 92, 17, 27, 0, 0, 7); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(50, 66, 12, 0, 7); g.fill();
    g.beginPath(); g.arc(80, 114, 6, 0, 7); g.fill();
    g.strokeStyle = '#1a0f0a'; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.ellipse(64, 86, 46, 62, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  });
}

function mouthTex() {
  return canvasTex(64, 32, (g) => {
    g.strokeStyle = '#8a3b2a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(32, 8, 14, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
  });
}

function blushTex() {
  return canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(232,110,110,0.55)'); gr.addColorStop(1, 'rgba(232,110,110,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
}

const M = (geo, color, parent, x = 0, y = 0, z = 0, out = 0.06) => {
  const m = new THREE.Mesh(geo, toon(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  if (out) outline(m, out);
  if (parent) parent.add(m);
  return m;
};

// Karakter anime prosedural (laki-laki / perempuan). Berhadapan ke arah +Z.
export function createCharacter({ gender = 'male', hair = '#2a1a12', eye = '#7a4a2a', skin = SKIN } = {}) {
  const fem = gender === 'female';
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const R = {};

  // kaki
  const mkLeg = (x) => {
    const p = new THREE.Group();
    p.position.set(x, 0.82, 0);
    const leg = M(new THREE.CylinderGeometry(0.075, 0.065, 0.62, 12), fem ? skin : '#5a3825', p, 0, -0.33, 0, 0.07);
    M(new THREE.BoxGeometry(0.14, 0.1, 0.25), '#2a1a12', p, 0, -0.67, 0.04, 0.08);
    body.add(p);
    return { p, leg };
  };
  R.legL = mkLeg(-0.09);
  R.legR = mkLeg(0.09);

  // badan
  R.torso = M(new THREE.CapsuleGeometry(0.16, 0.3, 6, 14), '#c9a27a', body, 0, 1.1, 0, 0.06);
  if (fem) R.torso.scale.set(0.92, 1, 0.9);
  R.belt = M(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 18), '#e0a93f', body, 0, 0.93, 0, 0.1);
  R.skirt = M(new THREE.CylinderGeometry(fem ? 0.17 : 0.0, fem ? 0.33 : 0.0, fem ? 0.3 : 0.001, 22, 1, true), '#5a3825', body, 0, 0.8, 0, 0);
  R.skirt.material.side = THREE.DoubleSide;
  R.skirt.visible = fem;
  M(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), skin, body, 0, 1.36, 0, 0.1);

  // lengan
  const mkArm = (x) => {
    const p = new THREE.Group();
    p.position.set(x, 1.28, 0);
    const sleeve = M(new THREE.CapsuleGeometry(0.05, 0.26, 4, 10), '#c9a27a', p, 0, -0.2, 0, 0.1);
    M(new THREE.SphereGeometry(0.052, 10, 8), skin, p, 0, -0.43, 0, 0.1);
    body.add(p);
    return { p, sleeve };
  };
  R.armL = mkArm(-0.235);
  R.armR = mkArm(0.235);

  // kepala
  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  body.add(head);
  R.head = head;
  const skull = M(new THREE.SphereGeometry(0.3, 28, 22), skin, head, 0, 0, 0, 0.04);
  skull.scale.set(1, 0.95, 0.95);
  const eyeT = eyeTex(eye);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.2),
      new THREE.MeshBasicMaterial({ map: eyeT, transparent: true, alphaTest: 0.05 })
    );
    e.position.set(s * 0.105, -0.03, 0.272);
    e.rotation.y = s * 0.33;
    head.add(e);
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.11),
      new THREE.MeshBasicMaterial({ map: blushTex(), transparent: true, depthWrite: false })
    );
    b.position.set(s * 0.17, -0.12, 0.235);
    b.rotation.y = s * 0.6;
    head.add(b);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.01), new THREE.MeshBasicMaterial({ color: hair }));
    brow.position.set(s * 0.105, 0.1, 0.275);
    brow.rotation.set(0, s * 0.33, -s * 0.12);
    head.add(brow);
    // telinga
    const ear = M(new THREE.SphereGeometry(0.05, 10, 8), skin, head, s * 0.295, -0.03, 0, 0.1);
    ear.scale.set(0.5, 1, 0.8);
  }
  const mouth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.07, 0.035),
    new THREE.MeshBasicMaterial({ map: mouthTex(), transparent: true })
  );
  mouth.position.set(0, -0.145, 0.283);
  head.add(mouth);

  // rambut
  const hairMat = toon(hair);
  R.hairMat = hairMat;
  const hairMesh = (geo, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, hairMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    head.add(m);
    return m;
  };
  hairMesh(new THREE.SphereGeometry(0.325, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.46), 0, 0.01, 0);
  hairMesh(new THREE.SphereGeometry(0.335, 28, 20, Math.PI, Math.PI, 0, Math.PI * 0.86), 0, 0, -0.02);
  for (let i = -2; i <= 2; i++) {
    const b = hairMesh(new THREE.SphereGeometry(1, 10, 8), i * 0.078, 0.2 - Math.abs(i) * 0.012, 0.265 - Math.abs(i) * 0.03);
    b.scale.set(0.072, 0.115, 0.05);
    b.rotation.z = -i * 0.13;
  }
  if (fem) {
    const back = hairMesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), 0, -0.42, -0.2);
    back.scale.set(1.15, 1, 0.8);
    for (const s of [-1, 1]) {
      const lock = hairMesh(new THREE.CapsuleGeometry(0.06, 0.34, 4, 10), s * 0.285, -0.2, 0.08);
      lock.rotation.z = s * 0.06;
      const rib = M(new THREE.TorusGeometry(0.045, 0.014, 6, 12), '#b3252d', head, s * 0.295, 0.12, -0.02, 0);
      rib.rotation.y = Math.PI / 2;
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const sp = hairMesh(new THREE.ConeGeometry(0.075, 0.2, 8), Math.cos(a) * 0.16, 0.3, Math.sin(a) * 0.16 - 0.03);
      sp.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    }
  }

  R.acc = new THREE.Group();     // aksesori kepala
  head.add(R.acc);
  R.accBody = new THREE.Group(); // aksesori badan
  body.add(R.accBody);

  const clear = (g) => { while (g.children.length) g.remove(g.children[0]); };

  function setCostume(c) {
    R.torso.material.color.set(c.top);
    R.armL.sleeve.material.color.set(c.top);
    R.armR.sleeve.material.color.set(c.top);
    R.skirt.material.color.set(c.bottom);
    if (!fem) { R.legL.leg.material.color.set(c.bottom); R.legR.leg.material.color.set(c.bottom); }
    R.belt.material.color.set(c.trim);
    clear(R.acc); clear(R.accBody);
    const gold = '#e0a93f';
    const A = R.acc, B = R.accBody;
    switch (c.acc) {
      case 'crown': {
        const t = M(new THREE.TorusGeometry(0.3, 0.03, 8, 28), gold, A, 0, 0.17, 0, 0);
        t.rotation.x = Math.PI / 2;
        for (let i = -2; i <= 2; i++) M(new THREE.ConeGeometry(0.04, 0.16 - Math.abs(i) * 0.02, 6), gold, A, i * 0.1, 0.27, 0.22 - Math.abs(i) * 0.02, 0);
        const s = M(new THREE.BoxGeometry(0.46, 0.05, 0.05), '#c0392b', B, 0, 1.2, 0.15, 0);
        s.rotation.z = 0.5;
        break;
      }
      case 'sailor': {
        M(new THREE.CylinderGeometry(0.29, 0.31, 0.12, 20), '#f5e9d3', A, 0, 0.3, 0, 0.05);
        M(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 20), '#2d4a63', A, 0, 0.23, 0, 0);
        const sc = M(new THREE.TorusGeometry(0.13, 0.035, 8, 18), '#b3252d', B, 0, 1.33, 0, 0);
        sc.rotation.x = Math.PI / 2;
        break;
      }
      case 'headband': {
        const t = M(new THREE.TorusGeometry(0.31, 0.035, 8, 28), '#b3252d', A, 0, 0.14, 0, 0);
        t.rotation.x = Math.PI / 2;
        M(new THREE.SphereGeometry(0.06, 10, 8), gold, A, 0.3, 0.12, -0.05, 0);
        break;
      }
      case 'songkok': {
        M(new THREE.CylinderGeometry(0.24, 0.27, 0.2, 22), '#1a1210', A, 0, 0.3, 0, 0.05);
        M(new THREE.CylinderGeometry(0.275, 0.275, 0.035, 22), gold, A, 0, 0.22, 0, 0);
        M(new THREE.BoxGeometry(0.5, 0.07, 0.04), gold, B, 0, 1.18, 0.16, 0).rotation.z = -0.55;
        break;
      }
      case 'scroll': {
        const sc = M(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 12), '#f0e2c0', B, 0.05, 1.1, -0.2, 0.1);
        sc.rotation.z = 0.5;
        M(new THREE.TorusGeometry(0.05, 0.012, 6, 10), '#7a2e1d', sc, 0, 0.1, 0, 0);
        break;
      }
      case 'flowers': {
        for (let i = 0; i < 3; i++) M(new THREE.SphereGeometry(0.04, 8, 6), gold, A, 0.26, 0.12 - i * 0.06, 0.1 - i * 0.03, 0);
        M(new THREE.ConeGeometry(0.03, 0.12, 6), '#f5e9d3', A, 0.28, 0.22, 0.06, 0);
        break;
      }
      case 'fan': {
        const fan = new THREE.Group();
        const f = M(new THREE.CylinderGeometry(0.22, 0.02, 0.01, 12, 1, false, 0, Math.PI), '#b3252d', fan, 0, 0, 0, 0);
        f.rotation.set(Math.PI / 2, 0, 0);
        M(new THREE.TorusGeometry(0.22, 0.01, 4, 12, Math.PI), gold, fan, 0, 0, 0, 0);
        fan.position.set(0, -0.5, 0.12);
        fan.rotation.x = 0.4;
        R.armR.p.add(fan);
        R.fan = fan;
        break;
      }
      case 'chef': {
        M(new THREE.CylinderGeometry(0.22, 0.25, 0.14, 18), '#ffffff', A, 0, 0.3, 0, 0.05);
        M(new THREE.SphereGeometry(0.25, 16, 12), '#ffffff', A, 0, 0.42, 0, 0.04);
        M(new THREE.BoxGeometry(0.32, 0.34, 0.03), '#8b5a2b', B, 0, 1.0, 0.17, 0.08);
        break;
      }
      case 'halo': {
        const h = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffd37a' }));
        h.position.set(0, 0.42, 0);
        h.rotation.x = Math.PI / 2;
        A.add(h);
        const aura = new THREE.PointLight('#ffd37a', 6, 5);
        aura.position.set(0, 0.3, 0.2);
        A.add(aura);
        break;
      }
      default: break;
    }
    if (c.acc !== 'fan' && R.fan) { R.armR.p.remove(R.fan); R.fan = null; }
  }

  let t = 0;
  function update(dt, moving, running, air = false) {
    if (air) { // pose lompat: tangan terangkat, kaki ditekuk
      R.armL.p.rotation.x = -2.5; R.armR.p.rotation.x = -2.5;
      R.legL.p.rotation.x = -0.6; R.legR.p.rotation.x = 0.35;
      body.position.y = 0; head.rotation.z = 0;
      return;
    }
    t += dt * (moving ? (running ? 12 : 8) : 2);
    const sw = moving ? Math.sin(t) * 0.85 : Math.sin(t) * 0.03;
    R.armL.p.rotation.x = sw;
    R.armR.p.rotation.x = -sw;
    R.legL.p.rotation.x = -sw;
    R.legR.p.rotation.x = sw;
    body.position.y = moving ? Math.abs(Math.sin(t)) * 0.05 : Math.sin(t) * 0.006;
    head.rotation.z = Math.sin(t * 0.5) * (moving ? 0.03 : 0.015);
  }

  setCostume({ top: '#c9a27a', bottom: '#5a3825', trim: '#e0a93f', acc: 'none' });
  return { group: root, setCostume, update, kind: 'procedural' };
}

// ---- Dukungan model glTF/GLB (mis. dari Mixamo yang sudah dikonversi) ----
// Letakkan file di public/models/male.glb dan public/models/female.glb
export async function tryLoadGLB(gender) {
  try {
    const gltf = await new GLTFLoader().loadAsync(`/models/${gender}.glb`);
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y || 1;
    const s = 1.7 / h;
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    const root = new THREE.Group();
    root.add(model);

    const mixer = new THREE.AnimationMixer(model);
    const find = (re) => gltf.animations.find((a) => re.test(a.name));
    const clips = {
      idle: find(/idle|stand|breath/i) || gltf.animations[0],
      walk: find(/walk/i),
      run: find(/run|jog|sprint/i)
    };
    const acts = {};
    for (const k of Object.keys(clips)) if (clips[k]) acts[k] = mixer.clipAction(clips[k]);
    let cur = null;
    const play = (name) => {
      const a = acts[name] || acts.idle;
      if (!a || a === cur) return;
      a.reset().fadeIn(0.2).play();
      if (cur) cur.fadeOut(0.2);
      cur = a;
    };
    play('idle');

    const tintables = [];
    model.traverse((o) => {
      if (o.isMesh && o.material && /cloth|shirt|top|jacket|body|outfit/i.test(o.material.name || o.name)) tintables.push(o.material);
    });
    let halo = null;
    return {
      group: root,
      kind: 'glb',
      setCostume(c) {
        tintables.forEach((m) => m.color && m.color.set(c.top));
        if (halo) { root.remove(halo); halo = null; }
        if (c.acc === 'halo') {
          halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffd37a' }));
          halo.position.y = 1.95; halo.rotation.x = Math.PI / 2;
          root.add(halo);
        }
      },
      update(dt, moving, running) {
        play(moving ? (running && acts.run ? 'run' : acts.walk ? 'walk' : 'idle') : 'idle');
        mixer.update(dt);
      }
    };
  } catch (e) {
    return null; // tidak ada model GLB: pakai karakter prosedural
  }
}
