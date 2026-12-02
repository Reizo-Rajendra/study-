# KisiMain (`study-`)

> **Status Pengembangan: 45% (Tahap Prototipe Interaktif & UI Inti)**

Aplikasi web latihan soal berbasis kisi-kisi ujian dari guru dan peta belajar mandiri, dilengkapi selingan mini-game konsep agar sesi belajar tetap fokus dan tidak membosankan.

## Progres Pengembangan (45%)

```text
[#########-----------] 45%
```

### Sudah Dikerjakan (45%)
- [x] **Generator Soal dari Kisi-Kisi Guru**: Tempel poin kisi-kisi atau unggah file `.txt`/`.md`, jumlah soal menyesuaikan indikator (`1x`, `2x`, atau manual), lengkap dengan kunci jawaban dan pembahasan.
- [x] **Integrasi Gemini API (`@google/genai`) + Mode Demo Lokal**: Mendukung pemanggilan terstruktur via server route (`/api/generate`) dengan `GEMINI_API_KEY` maupun API key pribadi di menu Pengaturan, serta fallback kurasi lokal.
- [x] **Jalur Jelajah Materi & Topik Bebas**: 5 mata pelajaran terstruktur dengan unit belajar, kartu ringkasan (flashcard) interaktif, serta input topik bebas.
- [x] **3 Mini-Game Selingan Berbasis Materi**: Kilat Benar/Salah, Jodohkan Konsep, dan Tangkap Jawaban di Lajur yang muncul otomatis tiap beberapa nomor soal.
- [x] **Daily Streak, XP & Riwayat Lokal**: Pelacakan streak harian, target XP harian, dan rapor penguasaan per indikator menggunakan `localStorage`.
- [x] **UI/UX Modern Terang & Gelap**: Tampilan putih-biru-hijau responsif untuk desktop, tablet, dan mobile dengan dukungan aksesibilitas keyboard.

### Rencana Berikutnya (Menuju 100%)
- [ ] Ekstraksi kisi-kisi langsung dari file PDF atau foto catatan guru (OCR / multimodal)
- [ ] Autentikasi pengguna & sinkronisasi streak/riwayat ke database cloud
- [ ] Mode uji coba waktu ujian (tryout timer penuh) dan ekspor soal ke PDF
- [ ] Pengaturan bank soal pribadi & berbagi paket latihan lewat tautan
- [ ] Pengujian menyeluruh dengan Gemini API produksi & deployment online

## Menjalankan Secara Lokal

1. Pasang dependensi:

```bash
npm install
```

2. (Opsional) Salin `.env.example` menjadi `.env.local` dan isi `GEMINI_API_KEY` untuk mengaktifkan penyusunan soal dinamis dari Gemini API:

```bash
cp .env.example .env.local
```

3. Jalankan server pengembangan:

```bash
npm run dev
```

Buka `http://localhost:3000` di peramban.
