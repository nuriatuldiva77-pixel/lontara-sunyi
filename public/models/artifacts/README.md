# Model benda melayang di tengah ruangan

| File | Ruangan | Benda |
|---|---|---|
| room-1.glb | 1 | Miniatur Tongkonan |
| room-2.glb | 2 | Miniatur Kapal Pinisi |
| room-3.glb | 3 | Gendang Bercahaya |
| room-4.glb | 4 | Badik (dan sarungnya) |
| room-5.glb | 5 | Papan relief 24 huruf Lontara (emas di atas kayu cokelat) |
| room-6.glb | 6 | Patung Sultan Hasanuddin |
| room-7.glb | 7 | Mangkuk Coto Emas |
| room-8.glb | 8 | Diorama Pantai Losari + Masjid 99 Kubah (laut biru, kubah warna-warni) |

Model sudah diwarnai (vertex color). Semua 8 ruangan kini punya model. Model yang sama otomatis
tampil juga sebagai emblem di meja peta aula tengah (src/world.js, buildHub). Cukup ganti file
room-N.glb untuk mengubah keduanya sekaligus; `default.glb` jadi pengganti ruangan tanpa file.
Ukuran diatur otomatis; ubah `TARGET_SIZE` di `src/artifacts.js` jika perlu.
