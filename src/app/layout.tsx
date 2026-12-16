import type { Metadata } from 'next';
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from 'next/font/google';
import './globals.css';
import { ClientShell } from '@/components/layout/ClientShell';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const syne = Syne({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Yash Sawant — Deep Learning, Computer Vision & DSP',
  description:
    'Portfolio of Yash Sawant. Architecting end-to-end systems—from Himalayan glacier remote sensing to real-time posture tracking and neural audio synthesis.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${syne.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = window.localStorage.getItem('yash_sawant_theme');
                  var theme = (stored === 'light' || stored === 'dark') ? stored : 'dark';
                  document.documentElement.setAttribute('data-theme', theme);
                  document.documentElement.style.colorScheme = theme;

                  var seen = window.sessionStorage.getItem('yash_sawant_preloader_seen') === '1';
                  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  document.documentElement.setAttribute('data-preloader', (!seen && !reduced) ? 'active' : 'done');
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="bg-obsidian text-ink-primary antialiased">
        <div
          id="preloader-boot"
          aria-hidden="true"
          className="fixed inset-0 z-[99] hidden flex-col items-center justify-center px-6 bg-obsidian select-none"
        >
          <div className="flex items-center gap-4">
            <span className="inline-block w-2 h-2 rounded-full bg-signal shrink-0" />
            <span className="font-display font-medium text-[clamp(1.75rem,3.6vw,3rem)] tracking-tight text-ink-primary">
              Hello
            </span>
          </div>
          <span className="absolute bottom-8 font-mono text-[10px] tracking-index uppercase text-ink-secondary/60">
            CLICK OR ESC TO SKIP
          </span>
        </div>
        <ClientShell>
          <Header />
          <main>{children}</main>
          <Footer />
        </ClientShell>
      </body>
    </html>
  );
}
