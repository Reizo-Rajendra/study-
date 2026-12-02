import { getAllowedKeys, normalizeBundle, parseBlueprintLines } from './quiz-helpers';
import type { DifficultyLevel, OptionCount, QuizBundle, QuizQuestion } from './types';

interface CuratedBank {
  id: string;
  keywords: string[];
  title: string;
  questions: Array<{
    topicTag: string;
    question: string;
    options: [string, string, string, string, string];
    correctIndex: number;
    explanation: string;
    memoryTip: string;
  }>;
  trueFalse: Array<{ topicTag: string; statement: string; isTrue: boolean; correction: string }>;
  matchPairs: Array<{ term: string; definition: string }>;
  catchRounds: Array<{ prompt: string; correctChip: string; distractors: string[] }>;
}

const CURATED_BANKS: CuratedBank[] = [
  {
    id: 'biologi-sel',
    keywords: ['mitokondria', 'ribosom', 'glikolisis', 'fotosintesis', 'enzim', 'organel', 'osmosis'],
    title: 'Biologi: Sel, Enzim & Metabolisme',
    questions: [
      {
        topicTag: 'Struktur & fungsi organel sel',
        question: 'Organel sel eukariotik yang memiliki membran ganda dengan lipatan krista untuk memperluas area sintesis ATP adalah ...',
        options: ['Mitokondria', 'Ribosom', 'Lisosom', 'Badan Golgi', 'Sentrosom'],
        correctIndex: 0,
        explanation: 'Mitokondria memiliki membran dalam berlipat-lipat (krista) sebagai tempat rantai transpor elektron dan produksi utama ATP.',
        memoryTip: 'Krista pada membran dalam mitokondria memperluas bidang pembentukan ATP.',
      },
      {
        topicTag: 'Transpor membran sel',
        question: 'Ketika sel darah merah dimasukkan ke dalam larutan garam berkonsentrasi tinggi (hipertonik), peristiwa yang terjadi adalah ...',
        options: [
          'Sel membengkak lalu pecah karena air masuk terus-menerus',
          'Sel mengerut (krenasi) karena air berosmosis keluar sel',
          'Ion natrium dipompa keluar tanpa memerlukan energi ATP',
          'Dinding sel menahan tekanan turgor hingga sel tetap kaku',
          'Zat terlarut berpindah keluar melalui fagositosis',
        ],
        correctIndex: 1,
        explanation: 'Pada larutan hipertonik, konsentrasi zat terlarut di luar sel lebih tinggi sehingga air keluar dari sel secara osmosis dan sel mengalami krenasi.',
        memoryTip: 'Air bergerak dari larutan hipotonik (encer) menuju hipertonik (pekat).',
      },
      {
        topicTag: 'Respirasi seluler aerob',
        question: 'Tahapan glikolisis dalam respirasi aerob berlangsung di ... dan menghasilkan hasil bersih per 1 molekul glukosa berupa ...',
        options: [
          'Matriks mitokondria; 2 asetil Ko-A dan 6 NADH',
          'Sitoplasma; 2 asam piruvat, 2 ATP, dan 2 NADH',
          'Krista mitokondria; 34 ATP dan molekul air',
          'Stroma kloroplas; 2 ATP dan oksigen bebas',
          'Retikulum endoplasma; 4 ATP dan CO2',
        ],
        correctIndex: 1,
        explanation: 'Glikolisis terjadi di sitoplasma secara anaerob maupun aerob, memecah 1 glukosa menjadi 2 asam piruvat dengan hasil bersih 2 ATP dan 2 NADH.',
        memoryTip: 'Glikolisis = di sitoplasma = 2 piruvat + 2 ATP + 2 NADH.',
      },
      {
        topicTag: 'Fotosintesis: Reaksi terang & Calvin',
        question: 'Pada proses fotosintesis tumbuhan hijau, gas oksigen (O2) dilepaskan secara langsung sebagai hasil dari ...',
        options: [
          'Fiksasi CO2 oleh enzim RuBisCO di dalam stroma',
          'Reduksi PGA menjadi PGAL pada siklus Calvin',
          'Fotolisis molekul air pada reaksi terang di tilakoid',
          'Fermentasi glukosa di jaringan mesofil daun',
          'Regenerasi RuBP menggunakan energi NADPH',
        ],
        correctIndex: 2,
        explanation: 'Di membran tilakoid selama reaksi terang, energi cahaya memecah molekul air (fotolisis) menjadi H+, elektron, dan oksigen (O2).',
        memoryTip: 'Oksigen fotosintesis berasal dari pemecahan air (H2O), bukan dari CO2.',
      },
      {
        topicTag: 'Enzim dan inhibitor',
        question: 'Inhibitor nonkompetitif menghambat laju kerja enzim dengan cara ...',
        options: [
          'Menempati sisi aktif enzim karena bentuknya mirip substrat',
          'Menempel pada sisi alosterik sehingga mengubah bentuk sisi aktif',
          'Menaikkan energi aktivasi dengan memanaskan molekul substrat',
          'Menghancurkan ikatan peptida pada seluruh rantai polipeptida',
          'Menambah jumlah substrat sehingga reaksi berjalan jenuh',
        ],
        correctIndex: 1,
        explanation: 'Inhibitor nonkompetitif berikatan di luar sisi aktif (sisi alosterik), menyebabkan perubahan bentuk sisi aktif sehingga substrat tidak cocok menempel.',
        memoryTip: 'Kompetitif rebut sisi aktif; nonkompetitif ubah bentuk lewat sisi alosterik.',
      },
      {
        topicTag: 'Jalur sintesis & sekresi protein',
        question: 'Urutan jalur yang benar sejak protein disintesis hingga dikemas untuk dikirim ke luar sel adalah ...',
        options: [
          'Lisosom -> Ribosom bebas -> Nukleolus -> Membran plasma',
          'Ribosom pada RE kasar -> Badan Golgi -> Vesikel sekretori -> Membran plasma',
          'Mitokondria -> RE halus -> Peroksisom -> Membran plasma',
          'Badan Golgi -> RE kasar -> Sentriol -> Membran plasma',
          'Vakuola -> Kloroplas -> Ribosom -> Dinding sel',
        ],
        correctIndex: 1,
        explanation: 'Protein sekretori dibuat di ribosom pada RE kasar, dimodifikasi di Badan Golgi, lalu diangkut vesikel ke membran plasma.',
        memoryTip: 'RE Kasar (buat) -> Badan Golgi (kemas) -> Vesikel (kirim).',
      },
    ],
    trueFalse: [
      {
        topicTag: 'Respirasi seluler',
        statement: 'Glikolisis berlangsung di dalam matriks mitokondria dan wajib memakai oksigen.',
        isTrue: false,
        correction: 'Salah. Glikolisis terjadi di sitoplasma dan dapat berjalan tanpa oksigen.',
      },
      {
        topicTag: 'Fotosintesis',
        statement: 'Gas O2 pada fotosintesis berasal dari pemecahan molekul air (fotolisis).',
        isTrue: true,
        correction: 'Benar. Fotolisis H2O pada reaksi terang di tilakoid melepaskan O2.',
      },
      {
        topicTag: 'Enzim',
        statement: 'Inhibitor kompetitif bersaing langsung dengan substrat untuk menempati sisi aktif enzim.',
        isTrue: true,
        correction: 'Benar. Inhibitor kompetitif meniru bentuk substrat di sisi aktif.',
      },
      {
        topicTag: 'Transpor membran',
        statement: 'Osmosis memindahkan zat terlarut dari konsentrasi rendah ke tinggi memakai ATP.',
        isTrue: false,
        correction: 'Salah. Osmosis adalah perpindahan pelarut (air) melalui membran semipermeabel tanpa ATP.',
      },
    ],
    matchPairs: [
      { term: 'Mitokondria', definition: 'Penghasil utama ATP lewat respirasi aerob' },
      { term: 'Tilakoid', definition: 'Lokasi reaksi terang dan fotolisis air' },
      { term: 'Stroma', definition: 'Tempat fiksasi CO2 pada siklus Calvin' },
      { term: 'Krenasi', definition: 'Sel hewan mengerut dalam larutan hipertonik' },
      { term: 'Sisi Alosterik', definition: 'Tempat menempel inhibitor nonkompetitif' },
      { term: 'Glikolisis', definition: 'Pemecahan glukosa jadi 2 piruvat di sitoplasma' },
    ],
    catchRounds: [
      { prompt: 'Di bagian sel manakah glikolisis berlangsung?', correctChip: 'Sitoplasma', distractors: ['Matriks Mitokondria', 'Tilakoid', 'Nukleolus'] },
      { prompt: 'Organel pengemas protein sebelum dikirim ke luar sel?', correctChip: 'Badan Golgi', distractors: ['Peroksisom', 'Sentrosom', 'Vakuola'] },
      { prompt: 'Larutan dengan zat terlarut lebih pekat dari sel disebut ...', correctChip: 'Hipertonik', distractors: ['Hipotonik', 'Isotonik', 'Netral'] },
    ],
  },
  {
    id: 'mtk-aljabar',
    keywords: ['spldv', 'gradien', 'persamaan linear', 'pindah ruas', 'garis lurus'],
    title: 'Matematika: Persamaan Linear & SPLDV',
    questions: [
      {
        topicTag: 'Persamaan linear satu variabel',
        question: 'Jika 3x - 7 = 2x + 5, maka nilai dari x + 4 adalah ...',
        options: ['12', '16', '8', '10', '14'],
        correctIndex: 1,
        explanation: 'Dari 3x - 7 = 2x + 5, kurangi 2x pada kedua ruas menjadi x - 7 = 5, sehingga x = 12. Maka x + 4 = 16.',
        memoryTip: 'Setelah ketemu x, periksa lagi apa yang ditanyakan soal (x + 4, bukan x saja).',
      },
      {
        topicTag: 'SPLDV eliminasi dan substitusi',
        question: 'Harga 2 buku dan 1 pulpen adalah Rp17.000, sedangkan 1 buku dan 1 pulpen Rp10.000. Harga 1 buku adalah ...',
        options: ['Rp5.000', 'Rp6.000', 'Rp7.000', 'Rp8.000', 'Rp9.000'],
        correctIndex: 2,
        explanation: 'Eliminasi pulpen: (2b + p) - (b + p) = 17.000 - 10.000, sehingga b = Rp7.000.',
        memoryTip: 'Kurangkan dua persamaan langsung jika koefisien salah satu variabel sudah sama.',
      },
      {
        topicTag: 'Gradien dua titik',
        question: 'Gradien garis lurus yang melalui titik A(2, 3) dan B(6, 11) adalah ...',
        options: ['1', '2', '3', '4', '0,5'],
        correctIndex: 1,
        explanation: 'm = (y2 - y1) / (x2 - x1) = (11 - 3) / (6 - 2) = 8 / 4 = 2.',
        memoryTip: 'Gradien m = selisih Y dibagi selisih X dengan urutan titik yang konsisten.',
      },
      {
        topicTag: 'Persamaan garis y = mx + c',
        question: 'Persamaan garis dengan gradien 3 yang memotong sumbu Y di titik (0, -4) adalah ...',
        options: ['y = -4x + 3', 'y = 3x + 4', 'y = 3x - 4', 'y = -3x - 4', '3y = x - 4'],
        correctIndex: 2,
        explanation: 'Pada bentuk y = mx + c, nilai m = 3 dan titik potong sumbu Y adalah c = -4, sehingga y = 3x - 4.',
        memoryTip: 'Pada y = mx + c, m selalu menempel di depan x dan c konstanta potong sumbu Y.',
      },
    ],
    trueFalse: [
      {
        topicTag: 'Gradien',
        statement: 'Garis dengan persamaan y = -2x + 7 memiliki gradien sebesar 7.',
        isTrue: false,
        correction: 'Salah. Gradien adalah koefisien x yaitu -2, sedangkan 7 adalah titik potong sumbu Y.',
      },
      {
        topicTag: 'SPLDV',
        statement: 'Dua garis dengan gradien sama namun konstanta c berbeda tidak memiliki titik potong.',
        isTrue: true,
        correction: 'Benar. Kedua garis sejajar sehingga SPLDV tersebut tidak memiliki penyelesaian.',
      },
      {
        topicTag: 'Substitusi',
        statement: 'Mengalikan kedua ruas persamaan dengan bilangan bukan nol tidak mengubah himpunan penyelesaian.',
        isTrue: true,
        correction: 'Benar. Operasi setara menjaga keseimbangan kedua ruas persamaan.',
      },
      {
        topicTag: 'Gradien dua titik',
        statement: 'Garis yang naik dari kiri ke kanan memiliki nilai gradien negatif.',
        isTrue: false,
        correction: 'Salah. Garis yang naik dari kiri ke kanan memiliki gradien positif.',
      },
    ],
    matchPairs: [
      { term: 'm pada y = mx + c', definition: 'Kemiringan atau gradien garis lurus' },
      { term: 'c pada y = mx + c', definition: 'Titik potong garis pada sumbu Y' },
      { term: 'Eliminasi', definition: 'Menghilangkan satu variabel dengan menjumlah/mengurang' },
      { term: 'Garis sejajar', definition: 'Memiliki nilai gradien m1 = m2' },
    ],
    catchRounds: [
      { prompt: 'Nilai x yang memenuhi 4x - 8 = 12 adalah ...', correctChip: 'x = 5', distractors: ['x = 1', 'x = 4', 'x = 6'] },
      { prompt: 'Gradien garis y = 5x - 9 adalah ...', correctChip: '5', distractors: ['-9', '9', '-5'] },
      { prompt: 'Rumus gradien melalui dua titik adalah ...', correctChip: '(y2-y1)/(x2-x1)', distractors: ['(x2-x1)/(y2-y1)', 'x1 + y1', 'mx + c'] },
    ],
  },
  {
    id: 'mtk-barisan',
    keywords: ['aritmatika', 'geometri', 'barisan', 'deret', 'rasio', 'tak hingga'],
    title: 'Matematika: Barisan & Deret Bilangan',
    questions: [
      {
        topicTag: 'Barisan aritmatika Un',
        question: 'Diketahui barisan aritmatika 4, 9, 14, 19, ... Suku ke-10 barisan tersebut adalah ...',
        options: ['44', '49', '54', '45', '50'],
        correctIndex: 1,
        explanation: 'a = 4 dan b = 5. U10 = a + 9b = 4 + 9(5) = 4 + 45 = 49.',
        memoryTip: 'Un aritmatika = a + (n - 1)b.',
      },
      {
        topicTag: 'Deret aritmatika Sn',
        question: 'Jumlah 8 suku pertama dari deret aritmatika 3 + 7 + 11 + ... adalah ...',
        options: ['120', '136', '144', '128', '152'],
        correctIndex: 1,
        explanation: 'a = 3, b = 4, n = 8. S8 = (8/2)(2(3) + 7(4)) = 4(6 + 28) = 4 x 34 = 136.',
        memoryTip: 'Sn = (n/2) x (2a + (n - 1)b).',
      },
      {
        topicTag: 'Barisan geometri',
        question: 'Suku ke-5 dari barisan geometri 2, 6, 18, ... adalah ...',
        options: ['54', '108', '162', '324', '81'],
        correctIndex: 2,
        explanation: 'a = 2, r = 3. U5 = 2 x 3^(5-1) = 2 x 81 = 162.',
        memoryTip: 'Un geometri = a x r^(n - 1).',
      },
      {
        topicTag: 'Deret geometri tak hingga',
        question: 'Jumlah deret geometri tak hingga 12 + 6 + 3 + ... adalah ...',
        options: ['18', '21', '24', '36', '20'],
        correctIndex: 2,
        explanation: 'a = 12 dan r = 6/12 = 1/2. S_inf = a / (1 - r) = 12 / (1 - 0,5) = 24.',
        memoryTip: 'S_tak hingga = a / (1 - r) berlaku untuk -1 < r < 1.',
      },
    ],
    trueFalse: [
      { topicTag: 'Aritmatika', statement: 'Beda (b) pada barisan aritmatika diperoleh dari U2 dibagi U1.', isTrue: false, correction: 'Salah. Beda diperoleh dari pengurangan U2 - U1.' },
      { topicTag: 'Geometri', statement: 'Pada barisan geometri, rasio antar suku berurutan selalu tetap.', isTrue: true, correction: 'Benar. r = U2/U1 = U3/U2.' },
      { topicTag: 'Tak hingga', statement: 'Deret geometri dengan rasio r = 2 memiliki jumlah tak hingga yang konvergen.', isTrue: false, correction: 'Salah. Agar konvergen, syaratnya -1 < r < 1.' },
      { topicTag: 'Deret', statement: 'Sn selalu menyatakan jumlah dari suku pertama sampai suku ke-n.', isTrue: true, correction: 'Benar. Sn = U1 + U2 + ... + Un.' },
    ],
    matchPairs: [
      { term: 'b = U2 - U1', definition: 'Beda tetap pada barisan aritmatika' },
      { term: 'r = U2 / U1', definition: 'Rasio tetap pada barisan geometri' },
      { term: 'a / (1 - r)', definition: 'Rumus deret geometri tak hingga konvergen' },
      { term: 'a + (n-1)b', definition: 'Rumus suku ke-n barisan aritmatika' },
    ],
    catchRounds: [
      { prompt: 'Suku ke-4 barisan geometri 3, 6, 12, ... adalah ...', correctChip: '24', distractors: ['18', '36', '48'] },
      { prompt: 'Beda barisan aritmatika 20, 17, 14, ... adalah ...', correctChip: '-3', distractors: ['3', '-2', '17'] },
      { prompt: 'Syarat rasio deret geometri tak hingga konvergen adalah ...', correctChip: '-1 < r < 1', distractors: ['r > 1', 'r = 0', 'r < -1'] },
    ],
  },
  {
    id: 'mtk-peluang',
    keywords: ['permutasi', 'kombinasi', 'peluang', 'komplemen', 'frekuensi harapan'],
    title: 'Matematika: Kaidah Pencacahan & Peluang',
    questions: [
      {
        topicTag: 'Permutasi vs Kombinasi',
        question: 'Dari 6 siswa dipilih 2 orang untuk menjadi ketua dan wakil ketua kelas. Banyak susunan yang mungkin adalah ...',
        options: ['12', '15', '30', '36', '24'],
        correctIndex: 2,
        explanation: 'Karena jabatan ketua dan wakil memperhatikan urutan, pakai permutasi P(6, 2) = 6 x 5 = 30.',
        memoryTip: 'Urutan jabatan berbeda -> Permutasi; sekadar pilih anggota tim -> Kombinasi.',
      },
      {
        topicTag: 'Peluang kejadian',
        question: 'Sebuah dadu bersisi enam dilempar satu kali. Peluang munculnya mata dadu bilangan prima adalah ...',
        options: ['1/6', '1/3', '1/2', '2/3', '5/6'],
        correctIndex: 2,
        explanation: 'Bilangan prima pada dadu ada 3 yaitu {2, 3, 5} dari total 6 sisi, jadi P = 3/6 = 1/2.',
        memoryTip: 'Angka 1 bukan bilangan prima. Prima pada dadu hanya 2, 3, dan 5.',
      },
      {
        topicTag: 'Peluang komplemen',
        question: 'Peluang turun hujan hari ini adalah 0,35. Peluang hari ini tidak turun hujan adalah ...',
        options: ['0,35', '0,55', '0,65', '0,75', '0,45'],
        correctIndex: 2,
        explanation: 'P(tidak hujan) = 1 - P(hujan) = 1 - 0,35 = 0,65.',
        memoryTip: 'Jumlah peluang suatu kejadian dan komplemennya selalu 1.',
      },
      {
        topicTag: 'Frekuensi harapan',
        question: 'Sekeping uang logam dilempar 80 kali. Frekuensi harapan munculnya sisi angka adalah ...',
        options: ['20 kali', '30 kali', '40 kali', '50 kali', '60 kali'],
        correctIndex: 2,
        explanation: 'Peluang muncul angka = 1/2. Frekuensi harapan = P(A) x N = 1/2 x 80 = 40 kali.',
        memoryTip: 'Frekuensi harapan = peluang kejadian x banyaknya percobaan.',
      },
    ],
    trueFalse: [
      { topicTag: 'Bilangan prima', statement: 'Angka 1 termasuk bilangan prima saat menghitung peluang dadu.', isTrue: false, correction: 'Salah. Bilangan prima pada dadu hanya 2, 3, dan 5.' },
      { topicTag: 'Peluang', statement: 'Nilai peluang suatu kejadian pasti berada di antara 0 sampai 1.', isTrue: true, correction: 'Benar. 0 berarti mustahil dan 1 berarti pasti terjadi.' },
      { topicTag: 'Kombinasi', statement: 'Memilih 3 anggota tim basket dari 8 orang memakai kombinasi karena urutan tidak berpengaruh.', isTrue: true, correction: 'Benar. Tim yang berisi A, B, C sama dengan C, B, A.' },
      { topicTag: 'Komplemen', statement: 'Jika P(A) = 0,8 maka P(bukan A) = 0,8 juga.', isTrue: false, correction: 'Salah. P(bukan A) = 1 - 0,8 = 0,2.' },
    ],
    matchPairs: [
      { term: 'Permutasi', definition: 'Susunan yang memperhatikan urutan (AB beda dari BA)' },
      { term: 'Kombinasi', definition: 'Pemilihan acak tanpa melihat urutan' },
      { term: 'P(A) = 0', definition: 'Kejadian mustahil terjadi' },
      { term: 'Frekuensi Harapan', definition: 'Peluang dikalikan jumlah percobaan' },
    ],
    catchRounds: [
      { prompt: 'Jika P(lulus) = 0,82, maka peluang tidak lulus adalah ...', correctChip: '0,18', distractors: ['0,28', '0,82', '1,18'] },
      { prompt: 'Dari 5 calon dipilih 2 orang panitia tanpa jabatan khusus. Rumus yang dipakai?', correctChip: 'Kombinasi C(5,2)', distractors: ['Permutasi P(5,2)', '5 pangkat 2', '2 faktorial'] },
      { prompt: 'Frekuensi harapan muncul dadu genap dari 60 lemparan adalah ...', correctChip: '30 kali', distractors: ['10 kali', '20 kali', '45 kali'] },
    ],
  },
  {
    id: 'ipa-fisika-newton',
    keywords: ['newton', 'usaha', 'energi kinetik', 'energi potensial', 'mekanik', 'gaya gesek'],
    title: 'Fisika: Hukum Newton, Usaha & Energi',
    questions: [
      {
        topicTag: 'Hukum II Newton',
        question: 'Sebuah balok bermassa 4 kg ditarik dengan resultan gaya horizontal 20 N pada lantai licin. Percepatan balok adalah ...',
        options: ['4 m/s^2', '5 m/s^2', '8 m/s^2', '16 m/s^2', '80 m/s^2'],
        correctIndex: 1,
        explanation: 'Menurut Hukum II Newton, a = F / m = 20 / 4 = 5 m/s^2.',
        memoryTip: 'Sigma F = m x a.',
      },
      {
        topicTag: 'Usaha dan daya',
        question: 'Seseorang mendorong meja dengan gaya 50 N sehingga berpindah sejauh 4 meter searah gaya dalam 10 detik. Daya yang dihasilkan adalah ...',
        options: ['10 Watt', '20 Watt', '50 Watt', '200 Watt', '40 Watt'],
        correctIndex: 1,
        explanation: 'Usaha W = F x s = 50 x 4 = 200 Joule. Daya P = W / t = 200 / 10 = 20 Watt.',
        memoryTip: 'Hitung usaha W = F . s dahulu, lalu bagi dengan waktu t untuk mendapat daya.',
      },
      {
        topicTag: 'Energi kinetik dan potensial',
        question: 'Benda bermassa 2 kg bergerak dengan kelajuan 6 m/s. Energi kinetik benda tersebut adalah ...',
        options: ['12 Joule', '18 Joule', '36 Joule', '72 Joule', '6 Joule'],
        correctIndex: 2,
        explanation: 'Ek = 1/2 . m . v^2 = 1/2 . 2 . 6^2 = 36 Joule.',
        memoryTip: 'Jangan lupa mengkuadratkan kecepatan v pada Ek = 1/2 m v^2.',
      },
      {
        topicTag: 'Kekekalan energi mekanik',
        question: 'Saat sebuah kelapa jatuh bebas dari pohonnya (gesekan udara diabaikan), pernyataan yang benar selama kelapa turun adalah ...',
        options: [
          'Energi potensial bertambah dan energi kinetik berkurang',
          'Energi potensial berkurang berubah menjadi energi kinetik',
          'Energi mekanik total terus mengecil hingga nol di tengah udara',
          'Kecepatan benda konstan karena tidak ada gaya gravitasi',
          'Energi potensial dan energi kinetik sama-sama menghilang',
        ],
        correctIndex: 1,
        explanation: 'Selama jatuh, ketinggian h turun (Ep berkurang) sementara kelajuan v naik (Ek bertambah), sedangkan jumlah energi mekanik Em = Ep + Ek tetap.',
        memoryTip: 'Energi mekanik kekal: Ep berkurang persis sebesar Ek yang bertambah.',
      },
    ],
    trueFalse: [
      { topicTag: 'Hukum I Newton', statement: 'Benda yang bergerak lurus beraturan memiliki resultan gaya sama dengan nol.', isTrue: true, correction: 'Benar. Kecepatan konstan berarti percepatan nol sehingga Sigma F = 0.' },
      { topicTag: 'Usaha', statement: 'Mengangkat tas diam di tempat selama 1 jam menghasilkan usaha fisika yang sangat besar.', isTrue: false, correction: 'Salah. Karena perpindahan s = 0, usaha W = F x 0 = 0 Joule.' },
      { topicTag: 'Energi Kinetik', statement: 'Jika kecepatan benda naik 2 kali lipat, energi kinetiknya naik 4 kali lipat.', isTrue: true, correction: 'Benar. Ek sebanding dengan kuadrat kelajuan (v^2).' },
      { topicTag: 'Hukum III Newton', statement: 'Gaya aksi dan reaksi bekerja pada satu benda yang sama sehingga saling meniadakan.', isTrue: false, correction: 'Salah. Aksi dan reaksi bekerja pada dua benda berbeda yang saling berinteraksi.' },
    ],
    matchPairs: [
      { term: 'Sigma F = 0', definition: 'Hukum I Newton (diam atau GLB)' },
      { term: 'Sigma F = m . a', definition: 'Hukum II Newton tentang percepatan' },
      { term: '1/2 m v^2', definition: 'Rumus energi kinetik benda bergerak' },
      { term: 'm . g . h', definition: 'Rumus energi potensial gravitasi' },
    ],
    catchRounds: [
      { prompt: 'Satuan SI untuk usaha dan energi adalah ...', correctChip: 'Joule', distractors: ['Newton', 'Watt', 'Pascal'] },
      { prompt: 'Gaya 30 N bekerja pada massa 5 kg. Percepatannya adalah ...', correctChip: '6 m/s^2', distractors: ['150 m/s^2', '25 m/s^2', '0,16 m/s^2'] },
      { prompt: 'Jika gaya tegak lurus arah perpindahan (90 derajat), nilai usahanya adalah ...', correctChip: '0 Joule', distractors: ['Maksimal', 'Negatif', '10 Joule'] },
    ],
  },
  {
    id: 'ipa-kimia-ikatan',
    keywords: ['ikatan ion', 'kovalen', 'bronsted', 'elektrolit', 'skala ph', 'kepolaran'],
    title: 'Kimia: Ikatan Kimia & Larutan',
    questions: [
      {
        topicTag: 'Ikatan ion vs kovalen',
        question: 'Pasangan senyawa berikut yang terbentuk melalui ikatan ion akibat serah terima elektron antara logam dan nonlogam adalah ...',
        options: ['H2O dan CO2', 'NaCl dan MgO', 'NH3 dan CH4', 'HCl dan O2', 'N2 dan Cl2'],
        correctIndex: 1,
        explanation: 'Na dan Mg adalah logam (cenderung melepas elektron), sedangkan Cl dan O adalah nonlogam (menerima elektron), sehingga membentuk ikatan ion.',
        memoryTip: 'Ikatan ion = Logam + Nonlogam; Kovalen = Nonlogam + Nonlogam.',
      },
      {
        topicTag: 'Ikatan hidrogen & kepolaran',
        question: 'Titik didih air (H2O) jauh lebih tinggi dibanding H2S meskipun massa molekul air lebih kecil karena molekul air memiliki ...',
        options: [
          'Ikatan ion antarmolekul yang sangat rapat',
          'Ikatan hidrogen antarmolekul karena atom O sangat elektronegatif',
          'Konfigurasi gas mulia yang menghalangi penguapan',
          'Ikatan logam bebas di antara atom hidrogen',
          'Muatan listrik total positif di dalam inti air',
        ],
        correctIndex: 1,
        explanation: 'Atom H yang terikat pada F, O, atau N membentuk ikatan hidrogen antarmolekul yang kuat sehingga butuh energi kalor lebih tinggi untuk mendidih.',
        memoryTip: 'Ikatan hidrogen terjadi saat H bertemu F, O, atau N.',
      },
      {
        topicTag: 'Asam basa Bronsted-Lowry',
        question: 'Menurut teori asam-basa Bronsted-Lowry, suatu spesi bertindak sebagai asam apabila mampu ...',
        options: [
          'Menerima pasangan elektron bebas',
          'Mendonorkan proton (ion H+) kepada spesi lain',
          'Melepaskan ion hidroksida (OH-) dalam pelarut air',
          'Menetralkan warna kertas lakmus menjadi biru',
          'Meningkatkan pH larutan hingga di atas 12',
        ],
        correctIndex: 1,
        explanation: 'Bronsted-Lowry mendefinisikan asam sebagai donor proton (H+) dan basa sebagai akseptor proton (H+).',
        memoryTip: 'Bronsted-Lowry: Asam = donor H+, Basa = penerima H+.',
      },
      {
        topicTag: 'Elektrolit kuat dan lemah',
        question: 'Pada uji daya hantar listrik, larutan yang membuat lampu menyala terang dan menghasilkan banyak gelembung gas termasuk ...',
        options: [
          'Nonelektrolit seperti larutan gula',
          'Elektrolit lemah seperti asam cuka encer',
          'Elektrolit kuat yang terionisasi sempurna dalam air',
          'Koloid netral tanpa ion bebas',
          'Pelarut organik murni seperti etanol',
        ],
        correctIndex: 2,
        explanation: 'Elektrolit kuat (seperti HCl, NaOH, NaCl) terurai sempurna menjadi ion bebas (alpha = 1), sehingga menghantarkan listrik sangat baik.',
        memoryTip: 'Terionisasi sempurna -> banyak ion bebas -> lampu menyala terang.',
      },
    ],
    trueFalse: [
      { topicTag: 'Ikatan kovalen', statement: 'Ikatan kovalen terbentuk melalui pemakaian bersama pasangan elektron antar atom nonlogam.', isTrue: true, correction: 'Benar. Contohnya H2O, CO2, dan CH4.' },
      { topicTag: 'Skala pH', statement: 'Larutan dengan pH = 2 bersifat lebih basa daripada larutan dengan pH = 9.', isTrue: false, correction: 'Salah. Semakin kecil pH di bawah 7, semakin kuat sifat asamnya.' },
      { topicTag: 'Elektrolit', statement: 'Larutan gula (C12H22O11) tergolong nonelektrolit karena tidak terurai menjadi ion.', isTrue: true, correction: 'Benar. Gula tetap berupa molekul netral di dalam air.' },
      { topicTag: 'Ikatan hidrogen', statement: 'Ikatan hidrogen hanya terbentuk antara atom H dengan C, S, atau P.', isTrue: false, correction: 'Salah. Ikatan hidrogen terbentuk dengan unsur sangat elektronegatif: F, O, atau N.' },
    ],
    matchPairs: [
      { term: 'Ikatan Ion', definition: 'Serah terima elektron (logam + nonlogam)' },
      { term: 'Ikatan Kovalen', definition: 'Pemakaian bersama pasangan elektron' },
      { term: 'Asam Bronsted', definition: 'Zat yang mendonorkan proton (H+)' },
      { term: 'Elektrolit Kuat', definition: 'Terionisasi sempurna menjadi ion bebas' },
    ],
    catchRounds: [
      { prompt: 'Senyawa berikut yang berikatan ion adalah ...', correctChip: 'NaCl', distractors: ['CO2', 'CH4', 'H2O'] },
      { prompt: 'Pada suhu 25 C, air murni yang netral memiliki nilai pH ...', correctChip: '7', distractors: ['0', '4', '14'] },
      { prompt: 'Larutan yang tidak menyalakan lampu dan tanpa gelembung disebut ...', correctChip: 'Nonelektrolit', distractors: ['Elektrolit Kuat', 'Elektrolit Lemah', 'Basa Kuat'] },
    ],
  },
  {
    id: 'sejarah-ri',
    keywords: ['rengasdengklok', 'proklamasi', 'ppki', 'linggarjati', 'renville', 'roem-royen', 'kmb'],
    title: 'Sejarah: Proklamasi hingga KMB 1949',
    questions: [
      {
        topicTag: 'Peristiwa Rengasdengklok',
        question: 'Tujuan utama golongan muda membawa Soekarno dan Moh. Hatta ke Rengasdengklok pada 16 Agustus 1945 adalah ...',
        options: [
          'Menghindari serangan mendadak pasukan Sekutu di Jakarta',
          'Menjauhkan keduanya dari pengaruh Jepang agar segera memproklamasikan kemerdekaan',
          'Menunggu izin resmi dari Marsekal Terauchi di Dalat',
          'Menyelenggarakan sidang pertama PPKI bersama tokoh daerah',
          'Menyusun naskah UUD 1945 bersama BPUPKI',
        ],
        correctIndex: 1,
        explanation: 'Golongan muda ingin Proklamasi diumumkan atas kekuatan bangsa sendiri tanpa campur tangan atau persetujuan PPKI bentukan Jepang.',
        memoryTip: 'Rengasdengklok: mengamankan dwitunggal dari tekanan dan pengaruh Jepang.',
      },
      {
        topicTag: 'Perumusan Proklamasi & PPKI',
        question: 'Keputusan penting dalam sidang pertama PPKI pada tanggal 18 Agustus 1945 adalah ...',
        options: [
          'Membentuk Kabinet Parlementer dan membubarkan KNIP',
          'Mengesahkan UUD 1945 serta memilih Soekarno dan Hatta sebagai Presiden dan Wakil Presiden',
          'Menandatangani gencatan senjata dengan pasukan Belanda',
          'Menetapkan pembagian 12 kementerian sekaligus',
          'Membentuk Badan Keamanan Rakyat di seluruh provinsi',
        ],
        correctIndex: 1,
        explanation: 'Sidang pertama PPKI pada 18 Agustus 1945 mengesahkan UUD 1945, memilih Presiden dan Wapres, serta membentuk KNIP.',
        memoryTip: 'Sidang PPKI 18 Agustus: UUD 1945, Presiden & Wapres, dan KNIP.',
      },
      {
        topicTag: 'Perundingan Linggarjati',
        question: 'Wilayah Republik Indonesia yang diakui secara de facto oleh Belanda berdasarkan Perundingan Linggarjati meliputi ...',
        options: [
          'Seluruh bekas wilayah Hindia Belanda kecuali Papua',
          'Jawa, Sumatra, dan Madura',
          'Jawa Tengah, Yogyakarta, dan Sumatra Selatan',
          'Kalimantan, Sulawesi, dan Maluku',
          'Jawa dan Bali saja',
        ],
        correctIndex: 1,
        explanation: 'Dalam Perundingan Linggarjati, Belanda mengakui kekuasaan de facto RI atas Jawa, Sumatra, dan Madura.',
        memoryTip: 'Linggarjati mengakui de facto Jawa, Sumatra, dan Madura.',
      },
      {
        topicTag: 'Perjanjian Renville',
        question: 'Dampak langsung Perjanjian Renville pada Januari 1948 bagi kekuatan militer Indonesia adalah ...',
        options: [
          'Pasukan TNI bebas beroperasi di seluruh Jawa Barat dan Jawa Timur',
          'TNI harus hijrah dari kantong gerilya di belakang Garis Van Mook ke wilayah RI',
          'Belanda langsung menyerahkan kedaulatan penuh kepada RIS',
          'Ibu kota RI dipindahkan dari Yogyakarta kembali ke Jakarta',
          'Pasukan Sekutu menyerahkan seluruh persenjataan berat kepada TNI',
        ],
        correctIndex: 1,
        explanation: 'Perjanjian Renville mempersempit wilayah RI di balik Garis Van Mook sehingga Divisi Siliwangi dan pasukan TNI lainnya harus hijrah ke Yogyakarta.',
        memoryTip: 'Renville = Garis Van Mook = hijrahnya TNI ke wilayah RI yang makin sempit.',
      },
      {
        topicTag: 'Perundingan Roem-Royen',
        question: 'Salah satu kesepakatan utama Perundingan Roem-Royen pada Mei 1949 adalah ...',
        options: [
          'Pembubaran seluruh negara bagian bentukan BFO',
          'Pengembalian pemerintahan RI ke Yogyakarta dan penghentian perang gerilya',
          'Pembentukan Uni Indonesia-Belanda yang dipimpin langsung oleh Ratu Belanda',
          'Penyerahan Irian Barat secara langsung kepada pemerintah RI',
          'Penarikan seluruh wakil Indonesia dari Perserikatan Bangsa-Bangsa',
        ],
        correctIndex: 1,
        explanation: 'Roem-Royen membuka jalan bagi pulangnya pemimpin RI ke Yogyakarta serta persiapan menuju Konferensi Meja Bundar.',
        memoryTip: 'Roem-Royen mengembalikan pemerintah RI ke Yogyakarta dan membuka jalan KMB.',
      },
      {
        topicTag: 'Konferensi Meja Bundar (KMB)',
        question: 'Dalam Konferensi Meja Bundar (KMB) di Den Haag tahun 1949, masalah yang ditunda penyelesaiannya selama satu tahun adalah ...',
        options: [
          'Status kewarganegaraan penduduk di Jawa dan Madura',
          'Kedudukan Irian Barat antara Indonesia dan Belanda',
          'Pembentukan Angkatan Perang Republik Indonesia Serikat',
          'Pemilihan ibu kota resmi Republik Indonesia Serikat',
          'Penggunaan mata uang rupiah di seluruh kepulauan',
        ],
        correctIndex: 1,
        explanation: 'KMB menghasilkan pengakuan kedaulatan RIS pada 27 Desember 1949, tetapi status Irian Barat ditunda perundingannya selama satu tahun.',
        memoryTip: 'KMB 1949: kedaulatan diakui, masalah Irian Barat ditunda 1 tahun.',
      },
    ],
    trueFalse: [
      { topicTag: 'Perumusan Proklamasi', statement: 'Naskah Proklamasi dirumuskan di rumah Laksamana Tadashi Maeda pada malam menjelang 17 Agustus 1945.', isTrue: true, correction: 'Benar. Rumah Laksamana Maeda dipilih karena aman dari pengawasan Angkatan Darat Jepang.' },
      { topicTag: 'Sidang PPKI', statement: 'Pemilihan Presiden dan Wakil Presiden RI pertama kali diputuskan pada sidang PPKI tanggal 22 Agustus 1945.', isTrue: false, correction: 'Salah. Pengesahan UUD 1945 serta pemilihan Presiden dan Wapres terjadi pada 18 Agustus 1945.' },
      { topicTag: 'Perjanjian Renville', statement: 'Perjanjian Renville berlangsung di atas geladak kapal perang AS USS Renville.', isTrue: true, correction: 'Benar. Perundingan digelar di atas kapal netral USS Renville di Teluk Jakarta.' },
      { topicTag: 'KMB 1949', statement: 'Dalam KMB, Belanda langsung menyerahkan Irian Barat kepada RIS tanpa penundaan.', isTrue: false, correction: 'Salah. Penyerahan status Irian Barat ditunda satu tahun setelah pengakuan kedaulatan.' },
    ],
    matchPairs: [
      { term: '16 Agustus 1945', definition: 'Peristiwa pengamanan ke Rengasdengklok' },
      { term: '18 Agustus 1945', definition: 'Sidang PPKI mengesahkan UUD 1945' },
      { term: 'Linggarjati', definition: 'Pengakuan de facto Jawa, Sumatra, Madura' },
      { term: 'Renville', definition: 'Batas wilayah memakai Garis Van Mook' },
      { term: 'Roem-Royen', definition: 'Mengembalikan pemerintah RI ke Yogyakarta' },
      { term: '27 Desember 1949', definition: 'Pengakuan kedaulatan RIS oleh Belanda' },
    ],
    catchRounds: [
      { prompt: 'Di kediaman siapa teks Proklamasi dirumuskan pada malam 16 Agustus 1945?', correctChip: 'Laksamana Maeda', distractors: ['Marsekal Terauchi', 'Ahmad Soebardjo', 'Jenderal Sudirman'] },
      { prompt: 'Wilayah RI makin menyempit di balik Garis Van Mook adalah akibat perjanjian ...', correctChip: 'Renville', distractors: ['Linggarjati', 'Roem-Royen', 'Bongaya'] },
      { prompt: 'Masalah wilayah yang ditunda penyelesaiannya pada KMB 1949 adalah ...', correctChip: 'Irian Barat', distractors: ['Madura', 'Aceh', 'Timor Barat'] },
    ],
  },
  {
    id: 'algoritma-dasar',
    keywords: ['stack', 'queue', 'big-o', 'binary search', 'rekursi', 'lifo', 'fifo', 'boolean'],
    title: 'Informatika: Logika & Struktur Data',
    questions: [
      {
        topicTag: 'Struktur Data Stack vs Queue',
        question: 'Fitur tombol Undo (Ctrl+Z) pada editor teks paling tepat diimplementasikan menggunakan struktur data ...',
        options: [
          'Queue, karena aksi pertama harus dibatalkan terlebih dahulu (FIFO)',
          'Stack, karena aksi terakhir yang dilakukan harus dibatalkan pertama (LIFO)',
          'Hash Map, karena setiap karakter tidak perlu menjaga urutan waktu',
          'Binary Heap, karena aksi diurutkan berdasarkan panjang kata',
          'Linked List melingkar tanpa penunjuk ujung',
        ],
        correctIndex: 1,
        explanation: 'Stack bekerja dengan prinsip Last-In First-Out (LIFO), cocok untuk Undo karena perubahan terbaru dibatalkan lebih dulu.',
        memoryTip: 'Stack = LIFO (tumpukan piring, Undo). Queue = FIFO (antrean kasir).',
      },
      {
        topicTag: 'Kompleksitas Waktu Big-O',
        question: 'Syarat mutlak sebelum menjalankan algoritma Binary Search pada sebuah array adalah ...',
        options: [
          'Jumlah elemen array harus berupa bilangan prima',
          'Seluruh elemen di dalam array harus sudah terurut (sorted)',
          'Array tidak boleh memiliki angka negatif maupun nol',
          'Ukuran array maksimal 1.000 elemen agar tidak overflow',
          'Setiap elemen harus disimpan di struktur data Queue',
        ],
        correctIndex: 1,
        explanation: 'Binary Search membandingkan elemen tengah dan membuang setengah ruang pencarian setiap langkah, sehingga data wajib terurut.',
        memoryTip: 'Binary Search = O(log n), syarat wajib: array sudah terurut.',
      },
      {
        topicTag: 'Fungsi Rekursif & Base Case',
        question: 'Apa akibat langsung jika sebuah fungsi rekursif tidak memiliki kondisi berhenti (base case) yang pernah terpenuhi?',
        options: [
          'Kompiler otomatis mengubah fungsi menjadi loop berkecepatan konstan',
          'Fungsi memanggil dirinya sendiri terus-menerus hingga memicu stack overflow',
          'Fungsi langsung mengembalikan nilai nol pada pemanggilan pertama',
          'Memori heap dikosongkan setiap sepuluh pemanggilan',
          'Hasil keluaran otomatis diurutkan dari kecil ke besar',
        ],
        correctIndex: 1,
        explanation: 'Setiap pemanggilan fungsi menaruh frame baru ke call stack. Tanpa base case yang tercapai, call stack penuh dan terjadi stack overflow.',
        memoryTip: 'Setiap fungsi rekursif wajib punya base case yang makin dekat di tiap langkah.',
      },
      {
        topicTag: 'Logika Boolean',
        question: 'Jika `lulus = true`, `tugas = false`, dan `izin = true`, nilai ekspresi `(lulus && tugas) || (!tugas && izin)` adalah ...',
        options: [
          'false, karena tugas bernilai false',
          'true, karena cabang kanan bernilai true',
          'error tipe data karena mencampur AND dan OR',
          'null, karena operator negasi membatalkan tanda kurung',
          'false, karena ekspresi OR butuh kedua sisi bernilai true',
        ],
        correctIndex: 1,
        explanation: 'Cabang kiri `(true && false)` bernilai `false`, tetapi cabang kanan `(!false && true)` bernilai `true`. Operator `||` menghasilkan `true`.',
        memoryTip: 'A || B bernilai true cukup jika salah satu sisi true.',
      },
      {
        topicTag: 'Operasi Queue',
        question: 'Sebuah antrean cetak (Queue) menerima dokumen: `A`, `B`, `C`. Setelah satu kali `dequeue` dan satu kali `enqueue(D)`, urutan antrean dari depan ke belakang adalah ...',
        options: ['A, B, D', 'B, C, D', 'D, B, C', 'C, B, D', 'D, C, B'],
        correctIndex: 1,
        explanation: '`dequeue` mengeluarkan paling depan (`A`), tersisa `B, C`. Lalu `enqueue(D)` menambah `D` di belakang menjadi `B, C, D`.',
        memoryTip: 'Queue keluar dari depan (dequeue), masuk dari belakang (enqueue).',
      },
    ],
    trueFalse: [
      { topicTag: 'Big-O', statement: 'Pencarian linear pada data acak berukuran n memiliki kompleksitas terburuk O(n).', isTrue: true, correction: 'Benar. Di kasus terburuk, linear search memeriksa seluruh n elemen.' },
      { topicTag: 'Stack', statement: 'Operasi pop pada Stack menghapus elemen yang paling pertama kali dimasukkan.', isTrue: false, correction: 'Salah. Stack bersifat LIFO sehingga pop mengambil elemen paling akhir masuk.' },
      { topicTag: 'Rekursi', statement: 'Base case berfungsi menghentikan rantai pemanggilan fungsi rekursif.', isTrue: true, correction: 'Benar. Tanpa base case, rekursi memicu stack overflow.' },
      { topicTag: 'Boolean', statement: 'Ekspresi (true && false) bernilai true selama salah satu operannya true.', isTrue: false, correction: 'Salah. Operator AND (&&) hanya bernilai true jika kedua sisi true.' },
    ],
    matchPairs: [
      { term: 'Stack', definition: 'Prinsip LIFO: masuk terakhir keluar pertama' },
      { term: 'Queue', definition: 'Prinsip FIFO: masuk pertama keluar pertama' },
      { term: 'Binary Search', definition: 'Kompleksitas O(log n) pada data terurut' },
      { term: 'Base Case', definition: 'Syarat penghenti pemanggilan rekursif' },
    ],
    catchRounds: [
      { prompt: 'Struktur data apa yang memakai prinsip FIFO (First-In First-Out)?', correctChip: 'Queue', distractors: ['Stack', 'Binary Tree', 'Call Frame'] },
      { prompt: 'Kompleksitas waktu kasus terburuk Binary Search adalah ...', correctChip: 'O(log n)', distractors: ['O(n^2)', 'O(n!)', 'O(n)'] },
      { prompt: 'Error akibat rekursif tidak mencapai base case disebut ...', correctChip: 'Stack Overflow', distractors: ['Syntax Error', 'Null Pointer', 'Race Condition'] },
    ],
  },
  {
    id: 'inf-sql',
    keywords: ['primary key', 'foreign key', 'group by', 'inner join', 'left join', 'having', 'sql'],
    title: 'Informatika: Basis Data & Query SQL',
    questions: [
      {
        topicTag: 'Primary Key vs Foreign Key',
        question: 'Fungsi utama Foreign Key dalam desain basis data relasional adalah ...',
        options: [
          'Mempercepat pengurutan abjad kolom teks secara otomatis',
          'Menghubungkan baris pada suatu tabel ke Primary Key di tabel lain demi menjaga integritas referensi',
          'Menghapus data duplikat tanpa perlu indeks tabel',
          'Mengubah seluruh tipe data angka menjadi varchar',
          'Menggantikan perintah SELECT pada setiap query',
        ],
        correctIndex: 1,
        explanation: 'Foreign Key merujuk pada Primary Key tabel induk sehingga relasi antar tabel valid dan tidak ada data yatim.',
        memoryTip: 'Primary Key mengidentifikasi unik di tabel sendiri; Foreign Key menunjuk tabel lain.',
      },
      {
        topicTag: 'WHERE vs HAVING',
        question: 'Untuk menyaring hasil pengelompokan yang memiliki jumlah siswa lebih dari 5 orang setelah `GROUP BY kelas`, klausa yang tepat adalah ...',
        options: [
          'WHERE COUNT(*) > 5',
          'HAVING COUNT(*) > 5',
          'ORDER BY COUNT(*) > 5',
          'DISTINCT COUNT(*) > 5',
          'FILTER COUNT(*) > 5',
        ],
        correctIndex: 1,
        explanation: 'Klausa WHERE menyaring baris individu sebelum agregasi, sedangkan HAVING menyaring kelompok yang dibentuk oleh GROUP BY.',
        memoryTip: 'WHERE sebelum GROUP BY (baris); HAVING setelah GROUP BY (agregat).',
      },
      {
        topicTag: 'INNER JOIN vs LEFT JOIN',
        question: 'Saat menggabungkan tabel `siswa` (kiri) dengan `nilai` (kanan), query yang tetap menampilkan seluruh siswa meskipun belum punya nilai adalah ...',
        options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN', 'UNION ALL'],
        correctIndex: 1,
        explanation: 'LEFT JOIN mempertahankan seluruh baris tabel kiri dan mengisi NULL untuk kolom tabel kanan jika belum ada padanan.',
        memoryTip: 'LEFT JOIN = semua data tabel kiri tetap ikut tampil.',
      },
      {
        topicTag: 'Fungsi Agregasi SQL',
        question: 'Untuk menghitung jumlah baris unik kategori jurusan pada tabel `pendaftar`, penulisan fungsi COUNT yang tepat adalah ...',
        options: [
          'SELECT COUNT(ALL jurusan) FROM pendaftar;',
          'SELECT COUNT(DISTINCT jurusan) FROM pendaftar;',
          'SELECT SUM(jurusan) FROM pendaftar;',
          'SELECT AVG(jurusan) FROM pendaftar;',
          'SELECT TOP(jurusan) FROM pendaftar;',
        ],
        correctIndex: 1,
        explanation: '`COUNT(DISTINCT nama_kolom)` hanya menghitung nilai unik dan mengabaikan duplikat.',
        memoryTip: 'Tambahkan DISTINCT di dalam COUNT(...) untuk menghitung nilai unik saja.',
      },
    ],
    trueFalse: [
      { topicTag: 'Primary Key', statement: 'Sebuah Primary Key boleh bernilai NULL selama baris lainnya berbeda.', isTrue: false, correction: 'Salah. Primary Key wajib unik dan tidak boleh NULL.' },
      { topicTag: 'HAVING', statement: 'Klausa HAVING digunakan untuk menyaring hasil fungsi agregasi seperti COUNT atau SUM.', isTrue: true, correction: 'Benar. HAVING bekerja setelah GROUP BY.' },
      { topicTag: 'LEFT JOIN', statement: 'INNER JOIN hanya mengembalikan baris yang cocok di kedua tabel.', isTrue: true, correction: 'Benar. Baris tanpa pasangan dihilangkan oleh INNER JOIN.' },
      { topicTag: 'SQL', statement: 'Perintah ORDER BY selalu dieksekusi sebelum WHERE pada mesin database.', isTrue: false, correction: 'Salah. WHERE menyaring baris lebih dulu, ORDER BY mengurutkan di akhir.' },
    ],
    matchPairs: [
      { term: 'Primary Key', definition: 'Penanda unik tiap baris dan tidak boleh NULL' },
      { term: 'HAVING', definition: 'Menyaring hasil grup setelah GROUP BY' },
      { term: 'LEFT JOIN', definition: 'Menjaga semua baris tabel kiri tetap muncul' },
      { term: 'DISTINCT', definition: 'Menghilangkan baris duplikat pada hasil query' },
    ],
    catchRounds: [
      { prompt: 'Klausa penyaring hasil agregat setelah GROUP BY adalah ...', correctChip: 'HAVING', distractors: ['WHERE', 'ORDER BY', 'LIMIT'] },
      { prompt: 'JOIN yang hanya menampilkan data cocok di kedua tabel adalah ...', correctChip: 'INNER JOIN', distractors: ['LEFT JOIN', 'FULL JOIN', 'CROSS JOIN'] },
      { prompt: 'Kata kunci untuk menghitung nilai unik dalam COUNT(...) adalah ...', correctChip: 'DISTINCT', distractors: ['UNIQUE', 'PRIMARY', 'GROUP'] },
    ],
  },
  {
    id: 'inggris-utbk',
    keywords: ['conditional', 'passive voice', 'main idea', 'subject-verb', 'tenses', 'utbk'],
    title: 'Bahasa Inggris: Grammar & Reading UTBK',
    questions: [
      {
        topicTag: 'Conditional Sentence Type 3',
        question: 'Choose the best completion: "Had the research team verified the calibration earlier, the lab ... inaccurate readings yesterday."',
        options: ['will not record', 'would not have recorded', 'does not record', 'would not record', 'had not recorded'],
        correctIndex: 1,
        explanation: 'Pola "Had + S + V3" adalah inversi Conditional Type 3, sehingga klausa utama memakai "would have + V3".',
        memoryTip: 'Inversi Type 3: Had + S + V3, S + would have + V3.',
      },
      {
        topicTag: 'Passive Voice Academic Context',
        question: 'Select the accurate passive form: "Several ancient manuscripts ... by the university archive before the digital catalog launched."',
        options: ['have been restoring', 'had been restored', 'were restoring', 'are restored', 'had restored'],
        correctIndex: 1,
        explanation: 'Subjek "manuscripts" menerima tindakan (pasif) sebelum kejadian lampau lain ("launched"), sehingga memakai Past Perfect Passive: "had been restored".',
        memoryTip: 'Past Perfect Passive = had + been + V3.',
      },
      {
        topicTag: 'Subject-Verb Agreement',
        question: 'Identify the correct verb: "The collection of rare botanical sketches donated by alumni ... displayed in the east gallery this semester."',
        options: ['are', 'were', 'is', 'have been', 'are being'],
        correctIndex: 2,
        explanation: 'Inti subjek adalah "The collection" (tunggal), bukan "sketches" atau "alumni", sehingga memakai "is".',
        memoryTip: 'Abaikan frasa preposisi ("of...") dan cari kata benda inti subjek.',
      },
      {
        topicTag: 'Main Idea & Author Tone',
        question: 'If a passage outlines rising urban heat islands, cites cooling benefits of street canopies, and warns against cutting maintenance budgets, the primary purpose is to ...',
        options: [
          'entertain readers with anecdotes about city parks',
          'argue for sustained investment in urban tree canopies to counter heat',
          'compare rainfall records across rural farming regions',
          'criticize homeowners for planting ornamental shrubs',
          'list historical dates when city squares were paved',
        ],
        correctIndex: 1,
        explanation: 'Ide pokok merangkum seluruh alur: masalah panas kota, manfaat kanopi pohon, dan seruan menjaga anggaran perawatan.',
        memoryTip: 'Main idea merangkum masalah, bukti, dan fokus utama penulis.',
      },
    ],
    trueFalse: [
      { topicTag: 'Subject-Verb', statement: 'Pada frasa "A box of apples", kata kerjanya mengikuti kata "apples" yang jamak.', isTrue: false, correction: 'Salah. Kata benda inti subjek adalah "box" (tunggal).' },
      { topicTag: 'Conditional Type 3', statement: '"Had I known" merupakan bentuk inversi yang setara dengan "If I had known".', isTrue: true, correction: 'Benar. Menghilangkan "if" pada Type 3 memindahkan "Had" ke depan subjek.' },
      { topicTag: 'Passive Voice', statement: 'Setiap kalimat passive voice wajib memuat struktur "be + V3".', isTrue: true, correction: 'Benar. Inti kalimat pasif bahasa Inggris adalah auxiliary be + V3.' },
      { topicTag: 'Every / Each', statement: 'Subjek yang diawali "Each" atau "Every" memakai verb jamak.', isTrue: false, correction: 'Salah. Each dan Every selalu tunggal.' },
    ],
    matchPairs: [
      { term: 'Type 1', definition: 'If + Present Simple, will + V1' },
      { term: 'Type 2', definition: 'If + Past Simple, would + V1' },
      { term: 'Type 3', definition: 'If + Past Perfect, would have + V3' },
      { term: 'Every / Each', definition: 'Selalu memakai kata kerja tunggal' },
    ],
    catchRounds: [
      { prompt: 'Verb tepat untuk "The list of required books ... on the desk."', correctChip: 'is', distractors: ['are', 'were', 'have been'] },
      { prompt: 'Pasangan untuk "Had we left earlier, we ..." adalah ...', correctChip: 'would have arrived', distractors: ['will arrive', 'would arrive', 'arrived'] },
      { prompt: 'Rumus dasar kalimat Passive Voice adalah ...', correctChip: 'be + Verb 3', distractors: ['do + Verb 1', 'has + Verb-ing', 'will + Verb 2'] },
    ],
  },
];

function findCuratedBank(blueprint: string): CuratedBank | null {
  const lower = blueprint.toLowerCase();
  let best: { bank: CuratedBank; hits: number } | null = null;
  for (const bank of CURATED_BANKS) {
    const hits = bank.keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (hits >= 2 && (!best || hits > best.hits)) {
      best = { bank, hits };
    }
  }
  return best ? best.bank : null;
}

function extractTermAndDetail(line: string): { term: string; detail: string } {
  const colonSplit = line.split(':');
  if (colonSplit.length >= 2 && colonSplit[0].trim().length >= 3 && colonSplit[0].trim().length <= 45) {
    return {
      term: colonSplit[0].trim(),
      detail: colonSplit.slice(1).join(':').trim(),
    };
  }
  const parenMatch = line.match(/^([^(]{4,50})\(([^)]{3,})\)/);
  if (parenMatch) {
    return {
      term: parenMatch[1].trim(),
      detail: parenMatch[2].trim(),
    };
  }
  const words = line.split(/\s+/);
  if (words.length > 5) {
    return {
      term: words.slice(0, 4).join(' '),
      detail: line,
    };
  }
  return { term: line, detail: line };
}

export function generateDemoQuiz(
  blueprint: string,
  questionCount: number,
  difficulty: DifficultyLevel,
  optionCount: OptionCount,
  reasonNote?: string,
  customTitle?: string,
  unitId?: string
): QuizBundle {
  const allowedKeys = getAllowedKeys(optionCount);
  const curated = findCuratedBank(blueprint);

  if (curated) {
    const pickedQuestions: QuizQuestion[] = [];
    for (let i = 0; i < questionCount; i++) {
      const template = curated.questions[i % curated.questions.length];
      const slicedOptions = template.options.slice(0, optionCount);
      const safeCorrectIdx = template.correctIndex < optionCount ? template.correctIndex : 0;
      if (template.correctIndex >= optionCount) {
        slicedOptions[0] = template.options[template.correctIndex];
      }
      pickedQuestions.push({
        id: `demo-${curated.id}-${i + 1}`,
        topicTag: template.topicTag,
        question:
          difficulty === 'hots'
            ? `[Analisis] ${template.question}`
            : template.question,
        options: allowedKeys.map((key, idx) => ({
          key,
          text: slicedOptions[idx],
        })),
        correctKey: allowedKeys[safeCorrectIdx],
        explanation: template.explanation,
        memoryTip: template.memoryTip,
      });
    }

    return normalizeBundle(
      {
        title: customTitle || curated.title,
        blueprintItems: parseBlueprintLines(blueprint),
        questions: pickedQuestions,
        trueFalseBank: curated.trueFalse.map((t, idx) => ({ id: `tf-${idx}`, ...t })),
        matchPairs: curated.matchPairs.map((p, idx) => ({ id: `pair-${idx}`, ...p })),
        catchRounds: curated.catchRounds.map((c, idx) => ({ id: `catch-${idx}`, ...c })),
      },
      blueprint,
      questionCount,
      optionCount,
      'demo',
      undefined,
      reasonNote ??
        'Paket belajar kurasi lokal aktif. Hubungkan GEMINI_API_KEY di Pengaturan untuk membuat variasi soal tanpa batas dari kisi-kisi guru mana pun.',
      unitId
    );
  }

  const lines = parseBlueprintLines(blueprint);
  const safeLines = lines.length > 0 ? lines : ['Konsep inti materi yang diujikan'];
  const parsedTerms = safeLines.map(extractTermAndDetail);

  const questions: QuizQuestion[] = Array.from({ length: questionCount }, (_, idx) => {
    const item = safeLines[idx % safeLines.length];
    const current = parsedTerms[idx % parsedTerms.length];
    const otherTerms = parsedTerms
      .filter((_, tIdx) => tIdx !== idx % parsedTerms.length)
      .map((t) => t.term);

    const distractorPool = [
      ...otherTerms.map((t) => `Fokus utama berada pada indikator "${t}"`),
      'Mengabaikan hubungan konsep dengan indikator kisi-kisi terkait',
      'Hanya berlaku sebagai hafalan istilah tanpa penerapan pada soal',
      'Merupakan pengecualian yang tidak dibahas pada kisi-kisi ini',
      'Menukar urutan proses utama dan hasil akhirnya secara terbalik',
    ];

    const correctIdx = idx % optionCount;
    const correctText =
      current.detail !== current.term
        ? `Menguasai "${current.term}" dengan cakupan: ${current.detail}`
        : `Menerapkan konsep "${item}" secara tepat sesuai konteks soal`;

    const opts = allowedKeys.map((key, kIdx) => {
      if (kIdx === correctIdx) {
        return { key, text: correctText };
      }
      const dist = distractorPool[(idx + kIdx) % distractorPool.length];
      return { key, text: dist };
    });

    const stem =
      difficulty === 'hots'
        ? `Berdasarkan kisi-kisi "${item}", pendekatan analisis manakah yang paling tepat untuk menjawab soal?`
        : `Berdasarkan indikator kisi-kisi "${item}", pernyataan manakah yang paling sesuai?`;

    return {
      id: `custom-demo-${idx + 1}`,
      topicTag: current.term,
      question: stem,
      options: opts,
      correctKey: allowedKeys[correctIdx],
      explanation: `Indikator "${item}" menguji penguasaan materi pada cakupan ${current.detail}. Catatan: pasang Gemini API key di Pengaturan agar AI menyusun soal ujian faktual mendalam sesuai mata pelajaranmu.`,
      memoryTip: `${current.term}: ${current.detail}`,
    };
  });

  const trueFalseBank = parsedTerms.flatMap((entry, idx) => [
    {
      id: `tf-custom-t-${idx}`,
      topicTag: entry.term,
      statement: `Indikator "${entry.term}" mencakup materi ${entry.detail}.`,
      isTrue: true,
      correction: `Benar, indikator ini tercantum langsung pada kisi-kisimu.`,
    },
    {
      id: `tf-custom-f-${idx}`,
      topicTag: entry.term,
      statement: `Topik "${entry.term}" tidak berhubungan dengan kisi-kisi yang kamu masukkan.`,
      isTrue: false,
      correction: `Salah, "${entry.term}" merupakan salah satu indikator utama kisi-kisimu.`,
    },
  ]);

  const matchPairs = parsedTerms.map((entry, idx) => ({
    id: `pair-custom-${idx}`,
    term: entry.term.slice(0, 42),
    definition: entry.detail.slice(0, 88),
  }));

  return normalizeBundle(
    {
      title: customTitle || `Latihan Kisi-Kisi (${safeLines.length} Indikator)`,
      blueprintItems: safeLines,
      questions,
      trueFalseBank,
      matchPairs,
    },
    blueprint,
    questionCount,
    optionCount,
    'demo',
    undefined,
    reasonNote ??
      'Mode Demo Lokal aktif untuk kisi-kisi kustom. Masukkan Gemini API key di Pengaturan atau .env.local agar AI menyusun soal ujian faktual spesifik.',
    unitId
  );
}
