// Konten game. Seluruh CERITA (dialog, info, kuis, ending) ada di story.js (berasal dari versi cerita).
// File ini hanya menggabungkan cerita itu dengan data permainan: warna ruangan, benda yang dicari, mini-game, pakaian.
import { PROLOG, SEA, SHORE, HALL, ROOM_STORY, FINALE, EPILOG, EPILOG2, GALLERY_INTRO, GALLERY_MISSION_START, GALLERY_AFTER_FIRST, GALLERY_DONE } from './story.js';

export { PROLOG, SEA, SHORE, HALL, FINALE, EPILOG, EPILOG2 };

export const DEFAULT_COSTUME = {
  id: 'pelaut-muda', name: 'Pelaut Muda',
  top: '#c9a27a', bottom: '#5a3825', trim: '#e0a93f', acc: 'none',
  desc: 'Pakaian awal sang pelayar muda.'
};

// Macca, pemandu museum (muncul di semua ruangan)
export const BALLA = { name: 'Macca', gender: 'female', hair: '#2a1a12', eye: '#2f6d62' };
export const BALLA_COSTUME = { id: 'balla', name: 'Macca', top: '#f0e6d2', bottom: '#2f6d62', trim: '#e0a93f', acc: 'none', desc: 'Pemandu museum.' };

// Papan di depan museum (dari cerita)
export const SIGN = [
  'MUSEUM WARISAN BUDAYA SULAWESI SELATAN',
  'Pintu keluar museum hanya bisa dibuka setelah kamu menjelajahi seluruh ruangan.'
];

// Data mekanik tiap ruangan (urutan sama dengan ROOM_STORY)
const MECH = [
  {
    icon: 'TG', culture: 'Rumah Adat Tongkonan, Toraja',
    sky: '#d8c3a0', fog: '#d8c3a0', floor: '#7b6a45', accent: '#c0392b',
    items: ['Ukiran Kerbau', 'Ukiran Matahari', 'Ukiran Ayam Jantan'],
    preMini: 'Tiga potongan ukiran sudah terkumpul. Sekarang pasangkan motif ukirannya!',
    mini: { type: 'memory', title: 'Pasangkan Ukiran', desc: 'Semua ukiran diperlihatkan sebentar, hafalkan letaknya! Lalu balik kartu dan pasangkan ukiran Toraja yang sama.', symbols: ['🐃', '☀️', '🐓', '🌿', '⛰️', '🏠'] },
    artifact: 'Miniatur Tongkonan',
    costume: { id: 'toraja', name: 'Pakaian Adat Toraja', top: '#2a1d16', bottom: '#3a1f1a', trim: '#e0a93f', acc: 'crown', desc: 'Setelan gelap dengan hiasan emas bermotif Toraja dan mahkota kepala.' }
  },
  {
    icon: 'PN', culture: 'Kapal Pinisi',
    sky: '#e7b98a', fog: '#e3b284', floor: '#8b5e3c', accent: '#2f6f8f',
    items: ['Kemudi Kayu', 'Tali Layar', 'Papan Lambung'],
    preMini: 'Bagian kapal sudah lengkap. Sekarang naik ke puncak tiang dan pasang layarnya. Lompati tumpukan peti di sisi kanan ruangan!',
    mini: { type: 'parkour', title: 'Pasang Layar Pinisi', desc: 'Lompati tumpukan peti (Spasi atau tombol Lompat) sampai ke puncak tiang, lalu sentuh cahaya layar.' },
    artifact: 'Miniatur Kapal Pinisi',
    costume: { id: 'pelaut', name: 'Pelaut Bugis-Makassar', top: '#e8dcc3', bottom: '#2d4a63', trim: '#b3252d', acc: 'sailor', desc: 'Pakaian pelaut dengan topi dan selempang merah, terinspirasi pelayar Bugis-Makassar.' }
  },
  {
    icon: 'GD', culture: 'Gendang Tradisional',
    sky: '#3a2418', fog: '#3a2418', floor: '#5a3825', accent: '#e0a93f',
    items: ['Tabuh Kayu', 'Tali Pengikat', 'Kulit Gendang'],
    preMini: 'Gendang kembali lengkap. Dengarkan irama, lalu pukul tepat saat nadanya tiba di garis cahaya.',
    mini: { type: 'rhythm', title: 'Irama Gendang', desc: 'Tekan D F J K (atau klik jalurnya) saat nada menyentuh garis emas.', labels: ['D', 'F', 'J', 'K'], total: 14, need: 9 },
    artifact: 'Gendang Bercahaya',
    costume: { id: 'penabuh', name: 'Penabuh Gendang', top: '#7a2e1d', bottom: '#2a1a12', trim: '#e0a93f', acc: 'headband', desc: 'Kostum penabuh dengan ikat kepala emas dan sabuk bermotif.' }
  },
  {
    icon: 'BD', culture: 'Badik, Bugis dan Makassar',
    sky: '#241610', fog: '#241610', floor: '#3b2519', accent: '#d08a3c',
    items: ['Simbol Siri’ (Kehormatan)', 'Simbol Keberanian', 'Simbol Warisan'],
    preMini: 'Simbol-simbol itu menyatu menjadi bilah yang belum jadi. Tempa dulu sampai sempurna!',
    mini: { type: 'forge', title: 'Tempa Bilah Badik', desc: 'Tekan Spasi (atau klik) saat penanda berada di area emas untuk menempa bilah. Butuh 5 tempaan tepat, maksimal 3 kali meleset.' },
    artifact: 'Badik dalam Lemari Kaca',
    costume: { id: 'bangsawan', name: 'Busana Bangsawan Bugis', top: '#3b2a6b', bottom: '#8a4b2a', trim: '#e0a93f', acc: 'songkok', desc: 'Jas tutup berwarna ungu tua, sarung bermotif, dan songkok emas.' }
  },
  {
    icon: 'LT', culture: 'Aksara Lontara',
    sky: '#2e1f2b', fog: '#33202a', floor: '#4a3322', accent: '#c9a27a',
    items: ['Aksara Ka', 'Aksara Ga', 'Aksara Nga'],
    preMini: 'Tiga aksara kembali, tetapi lembarannya berantakan. Susun ulang aksaranya!',
    mini: { type: 'slide', title: 'Susun Aksara', desc: 'Geser kepingan aksara Lontara sampai urutannya benar: ka, ga, nga, ngka / pa, ba, ma, mpa.' },
    artifact: 'Naskah Lontara',
    costume: { id: 'pujangga', name: 'Pujangga Lontara', top: '#c9a27a', bottom: '#5a3825', trim: '#7a2e1d', acc: 'scroll', desc: 'Jubah cokelat pasir dengan gulungan daun lontar di punggung.' }
  },
  {
    icon: 'SH', culture: 'Sultan Hasanuddin, Raja Gowa',
    sky: '#3a2a1c', fog: '#3a2a1c', floor: '#5a3a22', accent: '#b3252d',
    items: ['Bulu Ayam Jantan', 'Panji Kerajaan Gowa', 'Cap Kerajaan'],
    preMini: 'Ayam jantan itu menatap laut. Ada kapal VOC mendekat! Bantu pertahankan benteng.',
    mini: { type: 'defend', title: 'Benteng Gowa', desc: 'Kapal VOC mendekat! Klik atau ketuk kapal untuk menghalaunya. Halau 14 kapal; benteng hanya tahan 3 serangan. Satu kali saja, klik ayam jantan di tengah benteng untuk berkokok dan mengusir semua kapal sekaligus.' },
    artifact: 'Lukisan Sultan Hasanuddin',
    costume: { id: 'gowa', name: 'Busana Raja Gowa', top: '#7a1a20', bottom: '#2a1a12', trim: '#e0a93f', acc: 'songkok', desc: 'Busana merah tua berhias emas, terinspirasi bangsawan Kerajaan Gowa.' }
  },
  {
    icon: 'CT', culture: 'Coto Makassar',
    sky: '#d9a066', fog: '#caa070', floor: '#7a4b2a', accent: '#d9822b',
    items: ['Kacang Tanah Sangrai', 'Rempah Coto', 'Ketupat'],
    preMini: 'Bahan-bahannya lengkap! Sekarang tangkap bahan Coto yang berjatuhan ke dalam mangkuk.',
    mini: { type: 'catchGame', title: 'Tangkap Bahan Coto', desc: 'Geser mangkuk dengan A / D, panah, atau seret jari. Tangkap 10 bahan Coto dan jangan kena makanan yang salah (3 kali = gagal).' },
    artifact: 'Mangkuk Coto Emas',
    costume: { id: 'koki', name: 'Juru Masak Museum', top: '#f0e6d2', bottom: '#8b5a2b', trim: '#b3472d', acc: 'chef', desc: 'Seragam juru masak dengan apron cokelat dan topi putih.' }
  },
  {
    icon: 'LS', culture: 'Pantai Losari, Makassar',
    sky: '#f0a860', fog: '#eab080', floor: '#b39466', accent: '#2f6f8f',
    items: ['Kerang Pantai', 'Layar Kecil', 'Kepingan Matahari'],
    preMini: 'Gerbang pulang ada di ujung anjungan, mengikuti matahari terbenam. Cari jalannya!',
    mini: { type: 'maze', title: 'Labirin Anjungan', desc: 'Senja sudah gelap. Bawa lenteramu (hanya sekitar kamu yang terlihat) dan tuntun langkahmu ke matahari terbenam di ujung anjungan dengan WASD, panah, atau tombol arah.' },
    artifact: 'Miniatur Pantai Losari',
    costume: { id: 'losari', name: 'Pelancong Losari', top: '#e8dcc3', bottom: '#d9822b', trim: '#2f6d8f', acc: 'headband', desc: 'Pakaian santai senja dengan ikat kepala biru laut.' }
  }
];

// Efek suara yang berbunyi saat teks Macca/narasi tertentu muncul: { nomorRuangan: { intro: {indeks: 'efek'}, outro: {...} } }
const CUES = {
  1: { intro: { 0: 'shine' }, outro: { 2: 'knock' } },
  2: { intro: { 0: 'waves' }, outro: { 1: 'waves' } },
  3: { intro: { 0: 'drum' }, outro: { 1: 'drum' } },
  4: { intro: { 0: 'clink', 2: 'blade' } },
  5: { intro: { 0: 'scroll' }, outro: { 0: 'tick', 5: 'door' } },
  6: { intro: { 2: 'rooster' }, outro: { 0: 'rooster' } },
  7: { intro: { 0: 'sizzle' } },
  8: { intro: { 0: 'waves' }, outro: { 0: 'gong' } }
};
const withCues = (lines, map = {}) => lines.map((l, i) => (map[i] ? { ...l, snd: map[i] } : l));

// Gabungkan: mekanik + cerita
export const ROOMS = MECH.map((m, i) => {
  const s = ROOM_STORY[i];
  const [, short] = s.title.split(' — ');
  return {
    id: i + 1,
    ...m,
    name: short || s.title,
    title: s.title,
    sub: s.sub,
    guardian: BALLA,
    intro: withCues(s.intro, (CUES[i + 1] || {}).intro),
    outro: withCues(s.outro, (CUES[i + 1] || {}).outro),
    loreTitle: s.info.title,
    lore: [...s.info.body, 'Ringkasnya:\n' + s.info.facts.map((f) => '• ' + f).join('\n')],
    questions: s.quiz.map((q) => ({ q: q.q, o: q.opts, a: q.a, e: q.why }))
  };
});

export const GOLD_COSTUME = {
  id: 'penjaga', name: 'Penjelajah Museum', top: '#d9a441', bottom: '#4a2e1c', trim: '#f5e9d3', acc: 'halo',
  desc: 'Pakaian emas yang diberikan setelah seluruh ruangan dijelajahi.'
};

// Galeri Pembuka: tiga pajangan + dua misi Macca (digabung dari proyek Pameran Budaya Sulsel)
const QG = (q, o, a, e) => ({ q, o, a, e });
export const GALLERY = {
  title: 'Galeri Pembuka', sub: 'Pameran Budaya Sulawesi Selatan',
  intro: GALLERY_INTRO, missionStart: GALLERY_MISSION_START, afterFirst: GALLERY_AFTER_FIRST, done: GALLERY_DONE,
  displays: [
    { id: 'bodo', label: 'Baju Bodo', title: 'Zona 1: Baju Bodo Tradisional', body: 'Baju Bodo adalah pakaian adat perempuan suku Bugis, Sulawesi Selatan, yang terbuat dari kain kasa tipis dan diakui sebagai salah satu busana tertua di dunia.' },
    { id: 'rumah', label: 'Rumah Adat', title: 'Zona 2: Arsitektur Rumah Adat', body: 'Rumah adat Sulawesi Selatan meliputi Balla Lompoa milik suku Makassar dan Tongkonan milik suku Toraja yang memiliki bentuk atap melengkung menyerupai perahu.' },
    { id: 'badik', label: 'Badik', title: 'Zona 3: Senjata Tradisional Badik', body: 'Badik adalah senjata tradisional suku Bugis dan Makassar berbentuk pisau pendek dengan bilah melengkung berlekuk. Badik melambangkan keberanian, kehormatan, dan harga diri (siri\') pemiliknya.' }
  ],
  missions: [
    {
      id: 'zona-baju-adat', name: 'Misi Zona Baju Adat', title: 'Misi Zona Baju Adat',
      costume: { id: 'baju-bodo', name: 'Set Baju Bodo', top: '#8b0000', bottom: '#5a2a1a', trim: '#e0a93f', acc: 'none', desc: 'Baju Bodo merah marun khas perempuan Bugis, hadiah Misi Zona Baju Adat.' },
      questions: [
        QG('Apakah nama pakaian adat tradisional khusus perempuan suku Bugis yang terkenal berwarna cerah?', ['Baju Bodo', 'Baju Jas Mallasang', 'Baju Cele', 'Baju Nggembe'], 0, 'Baju Bodo adalah pakaian adat perempuan Bugis dari kain kasa tipis.'),
        QG('Balla Lompoa adalah rumah adat milik suku apa?', ['Makassar', 'Minangkabau', 'Batak', 'Sunda'], 0, 'Balla Lompoa milik suku Makassar, sedangkan Tongkonan milik suku Toraja.')
      ]
    },
    {
      id: 'zona-senjata', name: 'Misi Zona Senjata Tradisional', title: 'Misi Zona Senjata Tradisional',
      costume: { id: 'badik-emas', name: 'Badik Emas', top: '#3a2a1c', bottom: '#8a6a1c', trim: '#ffd700', acc: 'songkok', desc: 'Setelan gelap berhias emas lengkap dengan songkok, hadiah Misi Zona Senjata Tradisional.' },
      questions: [
        QG('Senjata tradisional khas Sulawesi Selatan yang memiliki bentuk bilah melengkung berlekuk disebut...', ['Mandau', 'Badik', 'Kris Jawa', 'Rencong'], 1, 'Badik adalah senjata tradisional khas Bugis dan Makassar.'),
        QG('Apa yang dilambangkan badik bagi pemiliknya?', ['Kekayaan dan perdagangan', 'Keberanian, kehormatan, dan harga diri (siri\')', 'Kecepatan berlayar', 'Kesuburan tanah'], 1, 'Badik melambangkan keberanian, kehormatan, dan siri\' pemiliknya.')
      ]
    }
  ]
};

export function allCostumes() {
  return [DEFAULT_COSTUME, ...GALLERY.missions.map((m) => m.costume), ...ROOMS.map((r) => r.costume), GOLD_COSTUME];
}
