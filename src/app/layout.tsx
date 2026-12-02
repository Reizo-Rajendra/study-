import type { Metadata, Viewport } from 'next';
import { Nunito, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KisiMain | Latihan Kisi-Kisi Guru, Materi Belajar & Mini-Game',
  description:
    'Masukkan kisi-kisi dari guru untuk otomatis membuat soal ABC sesuai isi materi, pelajari jalur materi umum, jaga streak harian, dan mainkan mini-game belajar.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('kisimain-color-scheme');
    var val = (saved === 'light' || saved === 'dark') ? saved : 'light';
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', val);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
