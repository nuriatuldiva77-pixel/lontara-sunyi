# Model karakter (opsional)

Game ini sudah punya karakter anime laki-laki dan perempuan bawaan (dibuat dengan kode),
jadi tidak perlu file apa pun di folder ini agar game berjalan.

Kalau ingin memakai model sendiri (bergaya Sakura School Simulator, dari Mixamo, Blender, VRoid, dll):

1. Simpan model sebagai:
   - `public/models/male.glb`
   - `public/models/female.glb`
2. Game otomatis memakainya. Jika file tidak ada / gagal dimuat, game kembali ke karakter bawaan.

## Dari Mixamo ke GLB
1. Di mixamo.com pilih karakter, unduh animasi **Idle**, **Walking**, dan (opsional) **Running**
   dengan format FBX dan opsi "With Skin" untuk yang pertama, "Without Skin" untuk sisanya.
2. Buka Blender, impor semua FBX, gabungkan animasi ke satu armature,
   beri nama aksi `idle`, `walk`, `run`.
3. Ekspor: File > Export > glTF 2.0 (.glb), centang "Animation".
4. Ganti nama menjadi `male.glb` / `female.glb` dan taruh di folder ini.

Catatan: pada model GLB, warna baju mengikuti pakaian hadiah hanya jika nama material
mengandung kata cloth / shirt / top / jacket / body / outfit.
Aksesori (mahkota, topi, dll) hanya tampil pada karakter bawaan.
