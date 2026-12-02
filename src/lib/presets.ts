import type { DifficultyLevel, OptionCount } from './types';

export interface BlueprintPreset {
  id: string;
  label: string;
  subject: string;
  defaultDifficulty: DifficultyLevel;
  defaultOptions: OptionCount;
  blueprint: string;
}

export const BLUEPRINT_PRESETS: BlueprintPreset[] = [
  {
    id: 'biologi-sel',
    label: 'Biologi: Sel & Metabolisme',
    subject: 'Biologi SMA',
    defaultDifficulty: 'menengah',
    defaultOptions: 5,
    blueprint: [
      '1. Struktur dan fungsi organel sel eukariotik (mitokondria, ribosom, badan Golgi, retikulum endoplasma)',
      '2. Mekanisme transpor pasif dan aktif melewati membran sel (difusi, osmosis, pompa ion)',
      '3. Tahapan respirasi seluler aerob (glikolisis, siklus Krebs, transpor elektron)',
      '4. Reaksi terang dan siklus Calvin pada proses fotosintesis',
      '5. Cara kerja enzim, faktor penghambat (inhibitor kompetitif dan nonkompetitif), serta sifat katalis',
    ].join('\n'),
  },
  {
    id: 'sejarah-ri',
    label: 'Sejarah: Proklamasi ke KMB',
    subject: 'Sejarah Indonesia',
    defaultDifficulty: 'menengah',
    defaultOptions: 4,
    blueprint: [
      '1. Peristiwa Rengasdengklok dan perbedaan pendapat golongan tua serta golongan muda',
      '2. Perumusan teks Proklamasi di rumah Laksamana Maeda dan pengesahan UUD 1945 oleh PPKI',
      '3. Diplomasi awal kemerdekaan: Perundingan Linggarjati, Renville, dan Roem-Royen',
      '4. Konferensi Meja Bundar (KMB) 1949 dan pengakuan kedaulatan Indonesia',
    ].join('\n'),
  },
  {
    id: 'algoritma-dasar',
    label: 'Informatika: Logika & Struktur Data',
    subject: 'Dasar Pemrograman',
    defaultDifficulty: 'hots',
    defaultOptions: 4,
    blueprint: [
      '1. Perbedaan struktur data Stack (LIFO) dan Queue (FIFO) beserta contoh kasus nyata',
      '2. Analisis kompleksitas waktu Big-O pada pencarian linear dan binary search',
      '3. Prinsip fungsi rekursif, base case, dan risiko stack overflow',
      '4. Logika percabangan majemuk dan operator boolean (AND, OR, NOT)',
    ].join('\n'),
  },
  {
    id: 'inggris-utbk',
    label: 'Bahasa Inggris: Tenses & Reading',
    subject: 'Bahasa Inggris UTBK',
    defaultDifficulty: 'menengah',
    defaultOptions: 5,
    blueprint: [
      '1. Conditional sentences tipe 1, 2, dan 3 beserta pola inversion',
      '2. Passive voice pada berbagai bentuk tense untuk teks akademik',
      '3. Menentukan main idea dan author tone dalam paragraf bacaan',
      '4. Subject-verb agreement pada kalimat dengan frasa preposisi dan klausa relatif',
    ].join('\n'),
  },
];
