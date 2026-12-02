import type { LearningTrack } from './types';

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'matematika-logika',
    subject: 'Matematika & Logika',
    description: 'Aljabar, barisan bilangan, fungsi kuadrat, dan peluang dasar.',
    accentKind: 'blue',
    units: [
      {
        id: 'mtk-aljabar',
        title: 'Unit 1: Persamaan Linear & SPLDV',
        summary: 'Menyelesaikan persamaan satu dan dua variabel dari soal cerita sehari-hari.',
        difficulty: 'dasar',
        optionCount: 4,
        blueprint: [
          '1. Menyelesaikan persamaan linear satu variabel dengan pindah ruas dan substitusi',
          '2. Sistem persamaan linear dua variabel (SPLDV) metode eliminasi dan substitusi',
          '3. Menentukan gradien dan persamaan garis lurus melalui dua titik',
          '4. Penerapan SPLDV pada masalah harga barang dan umur',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-mtk-1',
            front: 'Gradien garis y = mx + c',
            back: 'Nilai m adalah kemiringan (gradien), sedangkan c adalah titik potong sumbu Y.',
          },
          {
            id: 'fc-mtk-2',
            front: 'Metode Eliminasi SPLDV',
            back: 'Samakan koefisien salah satu variabel lalu jumlahkan atau kurangkan kedua persamaan.',
          },
          {
            id: 'fc-mtk-3',
            front: 'Gradien dua titik (x1,y1) & (x2,y2)',
            back: 'Rumusnya m = (y2 - y1) / (x2 - x1).',
          },
        ],
      },
      {
        id: 'mtk-barisan',
        title: 'Unit 2: Barisan & Deret Bilangan',
        summary: 'Membedakan pola aritmatika (beda tetap) dan geometri (rasio tetap).',
        difficulty: 'menengah',
        optionCount: 4,
        blueprint: [
          '1. Menentukan suku ke-n barisan aritmatika Un = a + (n - 1)b',
          '2. Menghitung jumlah n suku pertama deret aritmatika Sn',
          '3. Menentukan suku ke-n dan rasio barisan geometri Un = ar^(n-1)',
          '4. Jumlah deret geometri tak hingga konvergen S_inf = a / (1 - r)',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-mtk-4',
            front: 'Ciri Barisan Aritmatika',
            back: 'Selisih antar dua suku berurutan selalu tetap: b = U2 - U1.',
          },
          {
            id: 'fc-mtk-5',
            front: 'Ciri Barisan Geometri',
            back: 'Perbandingan antar dua suku berurutan selalu tetap: r = U2 / U1.',
          },
          {
            id: 'fc-mtk-6',
            front: 'Syarat Deret Tak Hingga Konvergen',
            back: 'Rasio harus berada di antara -1 dan 1 (-1 < r < 1).',
          },
        ],
      },
      {
        id: 'mtk-peluang',
        title: 'Unit 3: Kaidah Pencacahan & Peluang',
        summary: 'Memahami permutasi, kombinasi, dan peluang kejadian sederhana.',
        difficulty: 'menengah',
        optionCount: 4,
        blueprint: [
          '1. Membedakan permutasi (urutan penting) dan kombinasi (urutan tidak penting)',
          '2. Menghitung peluang suatu kejadian P(A) = n(A) / n(S)',
          '3. Peluang komplemen dan kejadian saling lepas',
          '4. Frekuensi harapan pada percobaan berulang',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-mtk-7',
            front: 'Permutasi vs Kombinasi',
            back: 'Permutasi memperhatikan urutan (jabatan ketua/sekretaris), kombinasi tidak (pilih tim).',
          },
          {
            id: 'fc-mtk-8',
            front: 'Peluang Komplemen',
            back: 'P(bukan A) = 1 - P(A).',
          },
        ],
      },
    ],
  },
  {
    id: 'ipa-terpadu',
    subject: 'IPA Terpadu (Biologi, Fisika, Kimia)',
    description: 'Dari sel dan metabolisme hingga gaya Newton serta ikatan kimia.',
    accentKind: 'green',
    units: [
      {
        id: 'ipa-biologi-sel',
        title: 'Unit 1: Sel, Enzim & Metabolisme',
        summary: 'Organel sel, transpor membran, glikolisis, fotosintesis, dan inhibitor enzim.',
        difficulty: 'menengah',
        optionCount: 5,
        blueprint: [
          '1. Struktur dan fungsi organel sel eukariotik (mitokondria, ribosom, badan Golgi, RE)',
          '2. Mekanisme transpor pasif dan aktif melewati membran sel (osmosis, pompa Na+/K+)',
          '3. Tahapan respirasi seluler aerob (glikolisis, siklus Krebs, transpor elektron)',
          '4. Reaksi terang dan siklus Calvin pada proses fotosintesis',
          '5. Cara kerja enzim serta inhibitor kompetitif dan nonkompetitif',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-bio-1',
            front: 'Glikolisis',
            back: 'Terjadi di sitoplasma, memecah 1 glukosa menjadi 2 asam piruvat + 2 ATP + 2 NADH.',
          },
          {
            id: 'fc-bio-2',
            front: 'Sumber Oksigen Fotosintesis',
            back: 'Berasal dari fotolisis air (H2O) di membran tilakoid selama reaksi terang.',
          },
          {
            id: 'fc-bio-3',
            front: 'Inhibitor Nonkompetitif',
            back: 'Menempel pada sisi alosterik enzim sehingga mengubah bentuk sisi aktif.',
          },
        ],
      },
      {
        id: 'ipa-fisika-newton',
        title: 'Unit 2: Hukum Newton, Usaha & Energi',
        summary: 'Analisis gaya, percepatan, usaha mekanik, dan kekekalan energi.',
        difficulty: 'menengah',
        optionCount: 4,
        blueprint: [
          '1. Hukum I, II, dan III Newton pada gerak benda dan gaya gesek',
          '2. Menghitung usaha W = F . s . cos(theta) dan daya P = W / t',
          '3. Energi kinetik Ek = 1/2 mv^2 dan energi potensial Ep = mgh',
          '4. Hukum kekekalan energi mekanik pada benda jatuh bebas',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-fis-1',
            front: 'Hukum II Newton',
            back: 'Percepatan benda berbanding lurus dengan resultan gaya dan terbalik dengan massa: Sigma F = m . a.',
          },
          {
            id: 'fc-fis-2',
            front: 'Usaha bernilai nol',
            back: 'Jika gaya tegak lurus perpindahan (cos 90 = 0) atau benda tidak berpindah.',
          },
        ],
      },
      {
        id: 'ipa-kimia-ikatan',
        title: 'Unit 3: Ikatan Kimia & Larutan',
        summary: 'Membedakan ikatan ion, kovalen, sifat asam-basa, dan derajat keasaman.',
        difficulty: 'dasar',
        optionCount: 4,
        blueprint: [
          '1. Pembentukan ikatan ion (serah terima elektron) vs ikatan kovalen (pemakaian bersama)',
          '2. Kepolaran molekul dan gaya antarmolekul (ikatan hidrogen)',
          '3. Konsep asam basa Bronsted-Lowry dan skala pH',
          '4. Membedakan larutan elektrolit kuat, lemah, dan nonelektrolit',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-kim-1',
            front: 'Ikatan Ion vs Kovalen',
            back: 'Ion terjadi antara logam dan nonlogam (transfer elektron); kovalen antarnonlogam (berbagi elektron).',
          },
          {
            id: 'fc-kim-2',
            front: 'Skala pH pada 25 C',
            back: 'pH < 7 bersifat asam, pH = 7 netral, dan pH > 7 bersifat basa.',
          },
        ],
      },
    ],
  },
  {
    id: 'informatika-coding',
    subject: 'Informatika & Coding',
    description: 'Struktur data, kompleksitas algoritma Big-O, logika boolean, dan SQL.',
    accentKind: 'blue',
    units: [
      {
        id: 'inf-struktur-data',
        title: 'Unit 1: Stack, Queue & Pencarian Data',
        summary: 'Memahami LIFO, FIFO, Big-O, fungsi rekursif, dan binary search.',
        difficulty: 'hots',
        optionCount: 4,
        blueprint: [
          '1. Perbedaan struktur data Stack (LIFO) dan Queue (FIFO) beserta contoh kasus',
          '2. Kompleksitas waktu Big-O pada linear search dan binary search',
          '3. Prinsip fungsi rekursif, base case, dan risiko stack overflow',
          '4. Logika percabangan majemuk dan operator boolean (AND, OR, NOT)',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-inf-1',
            front: 'Stack (LIFO)',
            back: 'Last-In First-Out: elemen terakhir yang masuk keluar paling awal (contoh: fitur Undo).',
          },
          {
            id: 'fc-inf-2',
            front: 'Syarat Binary Search',
            back: 'Data pada array wajib sudah terurut sehingga ruang cari bisa dibagi dua setiap langkah O(log n).',
          },
        ],
      },
      {
        id: 'inf-sql-dasar',
        title: 'Unit 2: Basis Data & Query SQL',
        summary: 'SELECT, WHERE, agregasi GROUP BY, dan relasi JOIN antar tabel.',
        difficulty: 'menengah',
        optionCount: 4,
        blueprint: [
          '1. Perbedaan Primary Key dan Foreign Key pada tabel relasional',
          '2. Menyaring baris dengan WHERE dan mengelompokkan hasil dengan GROUP BY serta HAVING',
          '3. Perbedaan INNER JOIN dan LEFT JOIN saat menggabungkan dua tabel',
          '4. Fungsi agregasi COUNT, SUM, AVG beserta urutan eksekusi query',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-sql-1',
            front: 'WHERE vs HAVING',
            back: 'WHERE menyaring baris sebelum dikelompokkan; HAVING menyaring grup setelah GROUP BY.',
          },
          {
            id: 'fc-sql-2',
            front: 'LEFT JOIN',
            back: 'Mengembalikan seluruh baris tabel kiri meskipun tidak ada pasangan cocok di tabel kanan (bernilai NULL).',
          },
        ],
      },
    ],
  },
  {
    id: 'inggris-utbk',
    subject: 'Bahasa Inggris & UTBK',
    description: 'Grammar terapan, conditional sentences, passive voice, dan reading.',
    accentKind: 'amber',
    units: [
      {
        id: 'eng-grammar-reading',
        title: 'Unit 1: Conditionals, Passive & Main Idea',
        summary: 'Penguasaan struktur kalimat akademik dan menentukan ide pokok teks.',
        difficulty: 'menengah',
        optionCount: 5,
        blueprint: [
          '1. Conditional sentences tipe 1, 2, dan 3 beserta pola inversion',
          '2. Passive voice pada berbagai bentuk tense untuk teks akademik',
          '3. Menentukan main idea dan author tone dalam paragraf bacaan',
          '4. Subject-verb agreement pada kalimat dengan frasa preposisi dan every/each',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-eng-1',
            front: 'Inversi Conditional Type 3',
            back: 'Had + S + V3, S + would have + V3 (menggantikan If + S + had + V3).',
          },
          {
            id: 'fc-eng-2',
            front: 'Subject-Verb dengan Frasa "of..."',
            back: 'Kata kerja mengikuti kata benda inti sebelum "of" (contoh: "The collection of books IS...").',
          },
        ],
      },
    ],
  },
  {
    id: 'sejarah-ppkn',
    subject: 'Sejarah & Kewarganegaraan',
    description: 'Diplomasi kemerdekaan RI hingga ketatanegaraan dan UUD 1945.',
    accentKind: 'amber',
    units: [
      {
        id: 'sej-proklamasi-kmb',
        title: 'Unit 1: Proklamasi ke KMB 1949',
        summary: 'Dari Rengasdengklok, sidang PPKI, Linggarjati, Renville, hingga KMB.',
        difficulty: 'menengah',
        optionCount: 4,
        blueprint: [
          '1. Peristiwa Rengasdengklok dan perbedaan pendapat golongan tua serta muda',
          '2. Perumusan teks Proklamasi dan pengesahan UUD 1945 oleh PPKI 18 Agustus 1945',
          '3. Diplomasi Linggarjati, Renville (Garis Van Mook), dan Roem-Royen',
          '4. Konferensi Meja Bundar (KMB) 1949 dan penundaan masalah Irian Barat',
        ].join('\n'),
        flashcards: [
          {
            id: 'fc-sej-1',
            front: 'Sidang PPKI 18 Agustus 1945',
            back: 'Mengesahkan UUD 1945, memilih Soekarno-Hatta, dan membentuk KNIP.',
          },
          {
            id: 'fc-sej-2',
            front: 'Hasil Utama KMB 1949',
            back: 'Belanda mengakui kedaulatan RIS pada 27 Desember 1949, status Irian Barat ditunda 1 tahun.',
          },
        ],
      },
    ],
  },
];
