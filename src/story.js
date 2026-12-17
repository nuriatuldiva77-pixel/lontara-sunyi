// Seluruh alur cerita & kuis. Ubah isi file ini untuk mengganti dialog/pertanyaan.
// who: 'narr' = narasi (miring, tanpa nama). Selain itu = nama pembicara.
const N = (text, snd) => (snd ? { who: 'narr', text, snd } : { who: 'narr', text });
const S = (who, text, snd) => (snd ? { who, text, snd } : { who, text });

export const PROLOG = [
  N('Malam itu, hujan turun pelan-pelan. Di sebuah rumah kayu, seorang kakek sedang menemani cucunya yang belum juga tidur.'),
  N('Cucunya malah sibuk bertanya macam-macam.'),
  S('Cucu', 'Kek, ceritakan kisah waktu Kakek masih muda, dong!'),
  S('Kakek', 'Kisah yang mana? Kakek dulu banyak sekali petualangannya.'),
  S('Cucu', 'Yang paling seru! Yang ada misterinya!'),
  N('Kakek terdiam sebentar. Ia melihat ke arah jendela, lalu tersenyum kecil.'),
  S('Kakek', 'Hmm... Kakek pernah tersesat di sebuah pulau. Pulau yang tidak pernah Kakek lupakan sampai sekarang.'),
  S('Cucu', 'Tersesat? Di hutan?'),
  S('Kakek', 'Bukan. Di sebuah pulau yang punya museum.'),
  S('Cucu', 'Museum? Terus kenapa misterius?'),
  S('Kakek', 'Karena museum itu... tidak seperti museum biasa.'),
  S('Cucu', 'Maksudnya?'),
  S('Kakek', 'Benda-benda di sana bisa bicara.'),
  S('Cucu', 'Hah?!'),
  S('Kakek', 'Sudah, tidur dulu. Kakek ceritakan semuanya.'),
  N('Lampu kamar mulai diredupkan. Suara hujan perlahan berubah menjadi suara ombak.')
];

export const SEA = [
  N('Kakek muda sedang berlayar menggunakan kapal Pinisi bersama beberapa awak kapal. Perjalanan awalnya berjalan lancar, sampai tiba-tiba kabut tebal datang menutupi laut.'),
  S('Awak kapal', 'Kapten! Kabutnya makin tebal!'),
  S('Kakek muda', 'Tenang! Kita cari arah dulu!'),
  N('Tiba-tiba, terdengar suara aneh dari arah laut.  Duuuuung...'),
  S('Kakek muda', 'Eh, suara apa itu?'),
  S('Awak kapal', 'Tidak tahu, Kapten. Tapi sepertinya dari pulau di depan!'),
  N('Mereka melihat sebuah pulau yang tidak tercantum di peta. Karena cuaca makin buruk, kapal akhirnya terdampar di pantai pulau tersebut.')
];

export const SHORE = [
  S('Kakek muda', 'Aduh... bagaimana ini? Pulau apa lagi ini?'),
  N('Ia turun dari kapal untuk mencari pertolongan.'),
  S('Kakek muda', 'Halo! Ada orang di sini?'),
  N('Tidak ada jawaban. Hanya suara ombak dan burung-burung yang terdengar.'),
  N('Kakek muda berjalan menyusuri pantai sampai menemukan sebuah jalan setapak yang menuju bangunan besar. Di depannya terdapat papan bertuliskan: MUSEUM WARISAN BUDAYA SULAWESI SELATAN.'),
  S('Kakek muda', 'Museum? Di pulau terpencil begini?'),
  N('Ia menggaruk kepala.'),
  S('Kakek muda', 'Ya sudah, daripada keliling tidak jelas, mending masuk dulu.')
];

export const HALL = [
  N('Kakek muda membuka pintu museum.  Kreeeek...', 'creak'),
  N('Di dalamnya terdapat banyak ruangan, miniatur rumah adat, kapal, alat musik, dan benda-benda bersejarah. Semuanya terlihat seperti museum biasa. Sampai...'),
  N('TING!  Sebuah benda tiba-tiba bersinar. Tiba-tiba, muncul seorang avatar di hadapannya.', 'ting'),
  S('Kakek muda', 'Eh? Apa itu tadi?'),
  S('Avatar', 'Selamat datang, pengunjung.'),
  S('Kakek muda', 'ASTAGA! Siapa kamu?!'),
  S('Avatar', 'Tenang, tenang. Aku tidak menggigit.'),
  S('Kakek muda', 'Ya iyalah! Kamu kan avatar!'),
  N('Avatar itu tertawa kecil.'),
  S('Macca', 'Namaku Macca. Aku pemandu museum ini.'),
  S('Kakek muda', 'Oh... aku kira siapa. Macca, bisa bantu aku pulang?'),
  S('Macca', 'Bisa. Tapi ada satu masalah.'),
  S('Kakek muda', 'Apa?'),
  S('Macca', 'Pintu keluar museum hanya bisa dibuka setelah kamu menjelajahi seluruh ruangan.'),
  S('Kakek muda', 'Hah?! Jadi aku harus keliling dulu?'),
  S('Macca', 'Betul.'),
  S('Kakek muda', 'Aduh, panjang sekali urusannya.'),
  N('Macca menunjuk sebuah pintu besar di ujung lorong.'),
  S('Macca', 'Ayo, kita mulai dari sana. Siapa tahu ada sesuatu yang bisa membantumu pulang.')
];


// ---------- Galeri Pembuka (bagian awal permainan, dari proyek Pameran Budaya Sulsel) ----------
export const GALLERY_INTRO = [
  N('Selamat datang di Pameran Kebudayaan Sulawesi Selatan. Di tengah galeri berdiri tiga pajangan: sebuah baju adat, sebuah rumah adat mungil, dan sebilah badik. Seorang pemandu menunggu di dekatnya.'),
  S('Macca', 'Halo, pengunjung! Namaku Macca, pemandu pameran ini.'),
  S('Macca', 'Sebelum petualanganmu dimulai, kenali dulu tiga pajangan ini. Dekati tiap pajangan dan tekan E.'),
  S('Macca', 'Setelah itu, bicara lagi denganku. Ada dua misi kecil untukmu.')
];
export const GALLERY_MISSION_START = [
  S('Macca', 'Bagus, semua pajangan sudah kamu lihat. Sekarang saatnya misi!')
];
export const GALLERY_AFTER_FIRST = [
  S('Macca', 'Satu misi selesai. Hadiahnya langsung tersimpan di lemari pakaianmu.')
];
export const GALLERY_DONE = [
  S('Macca', 'Dua misi selesai! Pintu lengkung di ujung galeri sudah menyala. Lewat sana, kamu bisa memilih tokohmu dan memulai petualangan.'),
  N('Sebuah pintu lengkung di ujung galeri bersinar keemasan.')
];

const Q = (q, opts, a, why) => ({ q, opts, a, why });

// Setiap ruangan: kartu judul, dialog masuk, panel info, 2 pertanyaan, dialog keluar
export const ROOM_STORY = [
  {
    title: 'Ruangan 1 — Tongkonan', sub: 'Rumah yang Bersinar',
    intro: [N('Kakek muda memasuki ruangan pertama. Di tengah ruangan, terdapat miniatur rumah Tongkonan yang bersinar keemasan.'), S('Kakek muda', 'Eh, kok ada rumah yang bersinar, yah?'), S('Macca', 'Coba sentuh. Sepertinya benda itu ingin menunjukkan sesuatu.')],
    info: { title: 'Tongkonan', body: ['Tongkonan adalah rumah adat masyarakat Toraja di Sulawesi Selatan. Namanya berasal dari kata "tongkon" yang berarti duduk, karena rumah ini dulu menjadi tempat keluarga bangsawan berkumpul dan bermusyawarah.', 'Rumah ini berbentuk panggung dari kayu, dengan atap melengkung ke atas dan ujung yang menjulang. Dindingnya dihiasi ukiran berwarna merah, hitam, kuning, dan putih.'], facts: ['Asal: Tana Toraja, Sulawesi Selatan', 'Bentuk: rumah panggung beratap melengkung', 'Fungsi: tempat tinggal keluarga dan pusat upacara adat'] },
    quiz: [
      Q('Tongkonan adalah rumah adat yang berasal dari daerah mana?', ['Toraja', 'Minangkabau', 'Dayak', 'Jawa'], 0, 'Tongkonan adalah rumah adat suku Toraja di Sulawesi Selatan.'),
      Q('Apa makna penting Tongkonan bagi masyarakat setempat?', ['Tempat berdagang di pasar', 'Pusat keluarga dan upacara adat', 'Benteng pertahanan perang', 'Gudang penyimpanan kapal'], 1, 'Tongkonan menjadi pusat keluarga, tempat bermusyawarah, dan tempat upacara adat.')
    ],
    outro: [S('Kakek muda', 'Wah, ternyata rumah ini punya cerita panjang juga.'), S('Macca', 'Baru satu ruangan, masih banyak yang menunggu.'), S('Kakek muda', 'Iya, iya. Jangan buru-buru juga, dong!'), N('Mereka melanjutkan perjalanan.')]
  },
  {
    title: 'Ruangan 2 — Kapal Pinisi', sub: 'Kapal dari Lautan',
    intro: [N('Di ruangan kedua, kakek muda melihat miniatur kapal Pinisi yang cukup besar.'), S('Kakek muda', 'Lho, ini kan mirip kapal yang tadi kupakai!'), S('Macca', 'Benar. Ini kapal Pinisi, salah satu warisan budaya Sulawesi Selatan.')],
    info: { title: 'Kapal Pinisi', body: ['Pinisi adalah kapal layar tradisional buatan para pengrajin Bugis-Makassar, terutama dari Bulukumba, Sulawesi Selatan. Kapal ini berlayar dengan dua tiang dan beberapa layar.', 'Sejak dulu Pinisi dipakai untuk mengangkut barang dan berlayar antarpulau. Seni pembuatan perahu Pinisi diakui UNESCO sebagai warisan budaya takbenda pada tahun 2017.'], facts: ['Asal: Bulukumba, Sulawesi Selatan', 'Dibuat oleh suku Bugis-Makassar', 'Fungsi: pengangkut barang dan pelayaran antarpulau'] },
    quiz: [
      Q('Kapal Pinisi berasal dari daerah mana?', ['Sulawesi Selatan', 'Kalimantan Timur', 'Papua', 'Sumatera Barat'], 0, 'Pinisi dibuat oleh pengrajin Bugis-Makassar, terutama di Bulukumba, Sulawesi Selatan.'),
      Q('Apa kegunaan utama kapal Pinisi sejak dahulu?', ['Tempat tinggal di darat', 'Alat pertanian', 'Mengangkut barang dan berlayar antarpulau', 'Menangkap burung'], 2, 'Pinisi adalah kapal layar untuk pelayaran dan perdagangan antarpulau.')
    ],
    outro: [S('Kakek muda', 'Kalau begitu, kapal tadi juga punya sejarah yang hebat, ya.'), S('Macca', 'Tentu. Lautan bukan hanya tempat mencari ikan. Bagi masyarakat kita, laut juga menjadi jalan penghubung.'), S('Kakek muda', 'Pantas saja tadi aku bisa tersesat sampai sini.'), S('Macca', 'Nah, itu yang harus kita cari tahu.'), N('Kakek muda mulai merasa penasaran. Ia mengikuti Macca menuju ruangan berikutnya.')]
  },
  {
    title: 'Ruangan 3 — Gendang', sub: 'Suara dari Masa Lalu',
    intro: [N('Begitu memasuki ruangan, terdengar suara gendang.  Dum... tak... dum... tak...'), S('Kakek muda', 'Eh! Ada orang main musik?'), S('Macca', 'Sepertinya bukan orang.'), S('Kakek muda', 'Lho, terus siapa?')],
    info: { title: 'Gendang', body: ['Gendang adalah alat musik tradisional yang dibunyikan dengan cara dipukul. Badannya dari kayu, dan kedua sisinya ditutup kulit yang diikat dengan tali.', 'Di Sulawesi Selatan, gendang mengiringi tarian dan upacara adat, misalnya tari Pakarena dari Gowa. Iramanya menjadi penanda suasana, dari pesta hingga penyambutan tamu.'], facts: ['Jenis: alat musik pukul (membranofon)', 'Bahan: kayu dan kulit hewan', 'Fungsi: mengiringi tarian dan upacara adat'] },
    quiz: [
      Q('Gendang termasuk jenis alat musik apa?', ['Alat musik tiup', 'Alat musik pukul', 'Alat musik petik', 'Alat musik gesek'], 1, 'Gendang dibunyikan dengan dipukul, jadi termasuk alat musik pukul.'),
      Q('Dalam kegiatan budaya, gendang biasa dipakai untuk apa?', ['Menangkap ikan', 'Menentukan arah angin', 'Mengiringi tarian dan upacara adat', 'Membuat tulisan'], 2, 'Gendang mengiringi tarian seperti Pakarena dan berbagai upacara adat.')
    ],
    outro: [S('Kakek muda', 'Wah, ternyata gendang juga bisa memberi petunjuk!'), S('Macca', 'Coba dengar baik-baik. Irama itu seperti mengarah ke pintu berikutnya.'), N('Kakek muda mengikuti arah suara.'), S('Kakek muda', 'Jangan-jangan nanti ada alat musik yang bisa ngomong juga.'), S('Macca', 'Siapa tahu.')]
  },
  {
    title: 'Ruangan 4 — Badik', sub: 'Benda yang Menyimpan Kisah',
    intro: [N('Di ruangan ini, terdapat sebuah badik yang tersimpan dalam lemari kaca.'), S('Kakek muda', 'Wah, benda apa ini? Kenapa disimpan di dalam kaca?'), S('Macca', 'Itu badik. Benda bersejarah yang memiliki nilai penting dalam budaya Bugis dan Makassar.')],
    info: { title: 'Badik', body: ['Badik adalah senjata tradisional suku Bugis dan Makassar. Bentuknya berupa pisau pendek dengan bilah melengkung atau lurus, gagang kayu, dan sarung.', 'Badik bukan sekadar senjata. Ia melambangkan keberanian, kehormatan, dan siri\' (harga diri) pemiliknya, serta sering diwariskan turun-temurun.'], facts: ['Asal: suku Bugis dan Makassar', 'Bagian: bilah, gagang, dan sarung', 'Makna: keberanian, kehormatan, dan siri\''] },
    quiz: [
      Q('Badik merupakan benda budaya milik suku apa?', ['Bugis dan Makassar', 'Betawi', 'Sunda', 'Asmat'], 0, 'Badik adalah senjata tradisional suku Bugis dan Makassar.'),
      Q('Apa nilai simbolis yang melekat pada badik?', ['Kekayaan dan perdagangan', 'Kehormatan, keberanian, dan harga diri (siri\')', 'Kesuburan tanah', 'Kecepatan berlayar'], 1, 'Badik melambangkan keberanian dan harga diri (siri\').')
    ],
    outro: [S('Kakek muda', 'Jadi, benda ini bukan sekadar senjata, ya.'), S('Macca', 'Benar. Setiap benda bersejarah punya cerita yang bisa kita pelajari.'), N('Kakek muda mengangguk.'), S('Kakek muda', 'Aku mulai suka museum ini.'), S('Macca', 'Bagus. Tapi jangan terlalu lama. Kita masih punya banyak ruangan.')]
  },
  {
    title: 'Ruangan 5 — Lontara', sub: 'Tulisan yang Terlupakan', secret: true,
    intro: [N('Ruangan berikutnya lebih gelap daripada ruangan sebelumnya. Di tengah ruangan, terdapat sebuah naskah kuno yang bersinar.'), S('Kakek muda', 'Tulisan apa ini? Kok bentuknya aneh sekali.'), S('Macca', 'Itu aksara Lontara. Coba sentuh naskahnya.')],
    info: { title: 'Aksara Lontara', body: ['Lontara adalah aksara tradisional masyarakat Bugis dan Makassar. Namanya berasal dari daun lontar, bahan yang dulu dipakai untuk menulis.', 'Aksara ini dipakai untuk mencatat sejarah, silsilah, hukum adat, dan pengetahuan masyarakat Sulawesi Selatan. Epos besar La Galigo juga ditulis dengan aksara Lontara.'], facts: ['Pengguna: Bugis dan Makassar', 'Media: daun lontar', 'Isi: sejarah, silsilah, hukum adat, dan epos La Galigo'] },
    quiz: [
      Q('Aksara Lontara digunakan oleh masyarakat mana?', ['Bugis dan Makassar', 'Aceh', 'Bali', 'Minahasa'], 0, 'Lontara adalah aksara tradisional Bugis dan Makassar di Sulawesi Selatan.'),
      Q('Aksara Lontara dipakai untuk menuliskan apa?', ['Hanya angka belanja', 'Peta bintang saja', 'Sejarah dan pengetahuan masyarakat', 'Resep masakan modern'], 2, 'Lontara mencatat sejarah, silsilah, hukum adat, dan pengetahuan masyarakat.')
    ],
    outro: [N('Ketika pertanyaan kedua selesai, tiba-tiba terdengar suara dari dalam naskah.  Tik... tik... tik...'), S('Kakek muda', 'Eh? Macca, kamu dengar itu?'), S('Macca', 'Iya. Sepertinya ada sesuatu di dalam naskah.'), S('Kakek muda', 'Jangan-jangan ada orang di dalamnya?'), S('Macca', 'Tidak mungkin.'), N('Tiba-tiba, sebuah simbol di naskah menyala. Sebuah pintu rahasia terbuka di dinding.'), S('Kakek muda', 'LHO?! ADA PINTU?!'), S('Macca', 'Sepertinya kita harus masuk.'), N('Kakek muda menelan ludah.'), S('Kakek muda', 'Aku mulai tidak yakin ini museum biasa.')]
  },
  {
    title: 'Ruangan 6 — Sultan Hasanuddin', sub: 'Ayam Jantan dari Timur', ayam: true,
    intro: [N('Di balik pintu rahasia, terdapat ruangan besar dengan lukisan seorang raja dan patung ayam jantan.'), S('Kakek muda', 'Eh, kok ada ayam, yah?'), S('Macca', 'Bukan ayam biasa. Ini simbol keberanian.')],
    info: { title: 'Sultan Hasanuddin', body: ['Sultan Hasanuddin adalah Raja Gowa ke-16, yang memerintah di abad ke-17. Ia dikenal gigih melawan VOC yang ingin menguasai perdagangan rempah di timur Nusantara.', 'Karena keberanian dan keteguhannya, ia dijuluki "Ayam Jantan dari Timur". Ia kemudian diangkat sebagai Pahlawan Nasional Indonesia.'], facts: ['Kerajaan: Gowa, Sulawesi Selatan', 'Lawan: VOC (Belanda)', 'Julukan: Ayam Jantan dari Timur'] },
    quiz: [
      Q('Sultan Hasanuddin adalah raja dari kerajaan mana?', ['Gowa', 'Majapahit', 'Sriwijaya', 'Mataram'], 0, 'Beliau adalah Raja Gowa yang berpusat di Sulawesi Selatan.'),
      Q('Mengapa ia dijuluki Ayam Jantan dari Timur?', ['Karena suka memelihara ayam', 'Karena keberanian dan keteguhannya melawan VOC', 'Karena suaranya keras', 'Karena tinggal di kandang'], 1, 'Julukan itu menggambarkan keberanian dan keteguhannya melawan VOC.')
    ],
    outro: [N('Tiba-tiba patung ayam jantan bergerak.'), S('Kakek muda', 'Macca... ayamnya bergerak!'), S('Macca', 'Sepertinya dia ingin menunjukkan sesuatu.'), N('Ayam jantan itu berlari menuju pintu berikutnya.'), S('Kakek muda', 'Eh, tunggu! Jangan lari dulu!'), N('Kakek muda mengejar ayam tersebut.')]
  },
  {
    title: 'Ruangan 7 — Coto Makassar', sub: 'Misi Mencari Makan',
    intro: [N('Setelah berlari mengikuti ayam, kakek muda sampai di sebuah ruangan yang penuh aroma makanan.'), S('Kakek muda', 'Aduh, lapar sekali. Dari tadi jalan terus!'), S('Macca', 'Kamu tahu tidak makanan khas Makassar?'), S('Kakek muda', 'Apa itu?'), S('Macca', 'Coto Makassar!')],
    info: { title: 'Coto Makassar', body: ['Coto Makassar adalah sup tradisional khas Makassar. Kuahnya kental dan kaya rempah, berisi daging sapi dan jeroan yang direbus lama, dengan taburan bawang goreng dan kacang tanah halus.', 'Biasanya Coto disantap bersama ketupat atau burasa, ditambah perasan jeruk nipis dan sambal sesuai selera.'], facts: ['Asal: Makassar, Sulawesi Selatan', 'Bahan utama: daging sapi dan jeroan, rempah, kacang tanah', 'Pendamping: ketupat atau burasa'] },
    quiz: [
      Q('Apa bahan utama Coto Makassar?', ['Ikan teri', 'Daging sapi dan jeroan', 'Tahu dan tempe', 'Daging bebek'], 1, 'Coto Makassar dibuat dari daging sapi dan jeroan dengan kuah rempah.'),
      Q('Biasanya Coto Makassar disantap dengan apa?', ['Roti tawar', 'Mi instan', 'Ketupat atau burasa', 'Kerupuk udang saja'], 2, 'Coto lazim disantap dengan ketupat atau burasa.')
    ],
    outro: [S('Kakek muda', 'Wah, ternyata makanan ini punya sejarah juga.'), S('Macca', 'Iya. Kuliner juga bagian dari budaya.'), S('Kakek muda', 'Kalau begitu, setelah ini kita makan, yuk!'), S('Macca', 'Boleh. Tapi kita harus menyelesaikan perjalanan dulu.'), N('Kakek muda menghela napas.'), S('Kakek muda', 'Yah, padahal sudah lapar sekali.')]
  },
  {
    title: 'Ruangan 8 — Pantai Losari', sub: 'Gerbang Pulang', final: true,
    intro: [N('Pintu terakhir terbuka. Kakek muda melihat sebuah miniatur Pantai Losari yang bersinar.'), S('Kakek muda', 'Wah, ini Pantai Losari, ya?'), S('Macca', 'Benar. Tempat yang terkenal dengan pemandangan laut dan matahari terbenam.')],
    info: { title: 'Pantai Losari', body: ['Pantai Losari berada di Kota Makassar, Sulawesi Selatan, menghadap Selat Makassar. Tempat ini menjadi salah satu ikon kota dan ruang berkumpul warga.', 'Pantai ini terkenal dengan pemandangan matahari terbenamnya yang indah, serta kuliner di sepanjang anjungannya.'], facts: ['Lokasi: Kota Makassar', 'Menghadap: Selat Makassar', 'Daya tarik: matahari terbenam dan kuliner'] },
    quiz: [
      Q('Di kota mana Pantai Losari berada?', ['Makassar', 'Manado', 'Surabaya', 'Palembang'], 0, 'Pantai Losari adalah ikon Kota Makassar.'),
      Q('Apa keistimewaan Pantai Losari?', ['Gunung berapi aktif', 'Pemandangan matahari terbenam', 'Salju di musim panas', 'Hutan lebat'], 1, 'Losari terkenal dengan pemandangan matahari terbenam di Selat Makassar.')
    ],
    outro: [N('Tiba-tiba, seluruh ruangan museum menyala.  Duuuuung...  Pintu besar yang sebelumnya tertutup mulai terbuka.'), S('Kakek muda', 'Macca! Pintu keluar!'), S('Macca', 'Selamat. Kamu sudah menyelesaikan semua ruangan.')]
  }
];

export const FINALE = [
  S('Kakek muda', 'Terima kasih, Macca. Aku tidak akan melupakan petualangan ini.'),
  S('Macca', 'Tunggu. Ada satu hal lagi.'),
  S('Kakek muda', 'Apa?'),
  S('Macca', 'Pulau ini tidak pernah muncul di peta. Dan kamu bukan orang pertama yang tersesat di sini.'),
  S('Kakek muda', 'Maksudmu?'),
  S('Macca', 'Lihat ke sana.'),
  N('Di kejauhan, terlihat sebuah kapal Pinisi yang sedang berlayar menuju pulau.'),
  S('Kakek muda', 'Eh... kapal itu...'),
  S('Macca', 'Sepertinya ada pengunjung baru.'),
  S('Kakek muda', 'Tunggu! Maksudmu ada orang lain yang tersesat juga?'),
  N('Namun Macca sudah menghilang.'),
  S('Kakek muda', 'Macca? Macca?!'),
  N('Tidak ada jawaban. Kakek muda berlari menuju pantai. Ia melihat kapal Pinisi itu semakin mendekat.')
];

export const EPILOG = [
  N('Kembali ke masa kini. Kakek sudah selesai bercerita. Cucunya tertidur pulas.'),
  S('Kakek', 'Sudah tidur, ya? Semoga kamu tidak pernah mengalami hal yang sama, Nak.'),
  N('Kakek mematikan lampu dan keluar dari kamar.')
];
export const EPILOG2 = [
  N('Bertahun-tahun kemudian, cucunya sudah dewasa. Suatu hari, ia menemukan sebuah peta tua di antara barang-barang peninggalan kakeknya.'),
  N('Di peta tersebut terdapat sebuah pulau yang sama persis dengan pulau dalam cerita kakeknya.'),
  S('Cucu dewasa', 'Ini... pulau yang pernah diceritakan Kakek?'),
  N('Ia memutuskan untuk mencari pulau tersebut. Kini pemuda itu berdiri di atas kapal Pinisi, memandang pulau misterius yang terlihat dari kejauhan.'),
  S('Pemuda', 'Akhirnya... ketemu juga.')
];

export const STORY_AUDIO_MAP = {
  PROLOG: {
    start: 'rain',
    atIndex: {
      0: 'rain',
      [PROLOG.length - 1]: 'waves'
    }
  },
  SEA: {
    start: 'waves',
    atIndex: {
      0: 'waves'
    }
  },
  SHORE: {
    stop: true
  },
  HALL: {
    stop: true
  },
  FINALE: {
    stop: true
  },
  EPILOG: {
    stop: true
  },
  EPILOG2: {
    stop: true
  }
};

export function getStoryAudioAt(sectionName, index = 0) {
  const cfg = STORY_AUDIO_MAP[sectionName];
  if (!cfg) return null;
  if (cfg.atIndex && Object.prototype.hasOwnProperty.call(cfg.atIndex, index)) {
    return cfg.atIndex[index];
  }
  if (cfg.stop) return 'stop';
  return cfg.start || null;
}