# Lontara Sunyi: Pulau yang Hilang

Game petualangan budaya 3D Sulawesi Selatan (Three.js + Vite). Game dibuka dengan **layar judul** (gambar di `public/images/title.jpg`, tombol START GAME dan SETTINGS). Setelah START, pemain masuk dulu ke **Galeri Pembuka** (sebelum memilih tokoh)
(digabung dari proyek *Pameran Budaya Sulsel*): lihat 3 pajangan (Baju Bodo, Rumah Adat, Badik), bicara dengan **Macca**, selesaikan 2 misi kuis
(hadiah: **Set Baju Bodo** dan **Badik Emas** di lemari pakaian), lalu lewati pintu lengkung menuju dashboard pemilihan tokoh. Setelah itu: adegan film, lalu aula dengan 8 ruangan.

## Suara adegan
- Prolog (Kakek/Nenek bercerita ke cucu): suara **hujan** terus terdengar selama dialog, lalu memudar perlahan.
- Adegan di kapal (Kakek muda/Nenek muda): suara **ombak** (dengan derit kapal) memudar masuk, dan tidak lagi terpotong.

## Cara menjalankan di VS Code
1. Pasang **Node.js 18+** (`node -v`).
2. Buka folder ini di VS Code, lalu di terminal:
   ```bash
   npm install
   npm run dev
   ```
3. Buka http://localhost:5173 (terbuka otomatis).

Build: `npm run build` lalu `npm run preview`.

## Cara bermain
- **W A S D / panah**: jalan, **Shift**: lari, **Spasi** atau tombol **Lompat** (kanan bawah layar): melompat, **seret mouse**: putar kamera, **roda mouse**: zoom
- **E**: bicara / interaksi, **C**: lemari pakaian, **Esc**: jeda, **Spasi / Enter**: lanjut dialog
- Tiap ruangan: bicara dengan Macca, temukan 3 benda (petunjuk panas/dingin; benda ketiga melayang tinggi, harus diraih dengan melompat), selesaikan game khas gerbang itu,
  sentuh benda bercahaya, baca penjelasan, jawab 2 pertanyaan, dapat lencana dan pakaian.
- Setelah 8 ruangan selesai, datangi **meja peta** di tengah aula dan selesaikan puzzle penyusunan 8 lambang (ada petunjuk tiap lambang; setelah 2 kali salah, lambang yang benar bersinar).
  Setelah itu **Pintu Keluar** muncul di balik meja peta; lewati untuk melihat akhir cerita.
- Adegan film bisa dilewati: **Lewati bagian** (hanya adegan yang sedang tayang) atau **Lewati semua adegan** (atau Esc). Setiap dialog punya tombol **Lewati dialog**.
- **Tokoh mengikuti pilihan di dashboard**: pilih Perempuan, maka cerita dan adegan memakai tokoh **Nenek** (cucu memanggil "Nek"); pilih Laki-laki, memakai tokoh **Kakek**. Model tokoh di adegan film juga ikut berganti (rambut, sanggul, kain panjang untuk perempuan).

## Game tiap gerbang (semua berbeda dan punya keunikan sendiri)
| Ruangan | Game | Keunikan |
|---|---|---|
| 1 Tongkonan | Pasangkan Ukiran | memory kartu; semua ukiran diintip 2,6 detik di awal, hafalkan letaknya |
| 2 Kapal Pinisi | Pasang Layar Pinisi | **tantangan 3D**: lompati tumpukan peti makin tinggi sampai puncak tiang, sentuh cahaya layar |
| 3 Gendang | Irama Gendang | 4 jalur nada, tekan D F J K tepat di garis emas |
| 4 Badik | Tempa Bilah Badik | timing Spasi; area emas makin sempit dan makin cepat tiap tempaan |
| 5 Lontara | Susun Aksara | puzzle geser 3x3 berisi aksara Lontara |
| 6 Sultan Hasanuddin | Benteng Gowa | klik kapal VOC; **klik ayam jantan sekali** untuk berkokok dan mengusir semua kapal |
| 7 Coto Makassar | Tangkap Bahan Coto | gerakkan mangkuk, tangkap bahan benar, hindari makanan salah |
| 8 Pantai Losari | Labirin Senja | labirin acak dalam gelap, hanya sekitar lenteramu yang terlihat, matahari terbenam jadi penuntun |

Semua game punya tombol **Lewati tantangan** bila pemain kesulitan (tantangan lompat memunculkannya setelah 45 detik).

## Struktur
```
src/world.js       aula, 8 ruangan 3D, dan Galeri Pembuka (buildGallery)
src/story.js       SEMUA cerita: dialog, info, kuis (tulis "Kakek"; otomatis jadi "Nenek" bila tokoh perempuan)
src/persona.js     penggantian sebutan Kakek/Nenek sesuai tokoh yang dipilih
src/data.js        menggabungkan story.js dengan data game (warna ruangan, benda, mini-game, pakaian)
src/world.js       aula, 8 ruangan 3D
src/game.js        alur game
src/ui.js          dialog, kuis, tema cokelat
src/minigames.js   8 mini-game berbeda + puzzle akhir meja peta
src/character.js   karakter dan pemuat GLB (opsional, public/models/)
```

## Ruangan
1 Tongkonan, 2 Kapal Pinisi, 3 Gendang, 4 Badik, 5 Lontara, 6 Sultan Hasanuddin, 7 Coto Makassar, 8 Pantai Losari.

## Adegan film (dari versi cerita)
Folder `src/film/` berisi adegan 3D sinematik yang disalin dari versi cerita: rumah berhujan (kakek dan cucu), laut berkabut dengan kapal Pinisi,
pantai dan gerbang museum, lobi museum saat Macca muncul, kapal Pinisi yang datang di akhir, dan epilog.
Film pembuka diputar saat petualangan baru dimulai, film penutup diputar setelah lewat Pintu Keluar.
