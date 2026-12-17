// Memuat model GLB untuk benda yang melayang di tengah tiap ruangan museum.
// File ada di: public/models/artifacts/
//   room-1.glb ... room-8.glb  -> khusus ruangan tersebut
//   default.glb                -> (opsional) dipakai ruangan yang tidak punya file sendiri
// Jika file tidak ada / gagal dimuat, game tetap memakai bola cahaya bawaan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const TARGET_SIZE = 1.7; // sisi terpanjang model (satuan dunia game); ubah bila terlalu besar/kecil
const cache = {};

function loadFile(name) {
  if (!(name in cache)) {
    cache[name] = new GLTFLoader()
      .loadAsync(`/models/artifacts/${name}.glb`)
      .then((g) => {
        g.scene.traverse((o) => {
          if (!o.isMesh) return;
          // mesh hasil generator AI tidak membawa normal -> hitung agar pencahayaan benar
          if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
          if (o.material) { o.material.side = THREE.DoubleSide; o.material.needsUpdate = true; }
        });
        return g.scene;
      })
      .catch(() => null);
  }
  return cache[name];
}

// Mengembalikan Group siap pakai (sudah di-skala & dipusatkan di titik 0), atau null.
export async function loadArtifactModel(roomId, targetSize = TARGET_SIZE) {
  const src = (await loadFile(`room-${roomId}`)) || (await loadFile('default'));
  if (!src) return null;
  const model = src.clone(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const k = targetSize / (Math.max(size.x, size.y, size.z) || 1);
  model.position.sub(center); // pusatkan model
  const wrap = new THREE.Group();
  wrap.add(model);
  wrap.scale.setScalar(k);
  return wrap;
}
