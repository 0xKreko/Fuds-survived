import type { Metadata } from 'next';
import { Anton, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import Link from 'next/link';
import { getSiteUrl } from '@/lib/share';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
  display: 'swap',
});

const anton = Anton({
  variable: '--font-anton',
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'FUDS SURVIVED — 2026 Bear Market Survivor Dossier',
  description:
    'Type your X handle. Count how many 2026 crypto FUD waves you survived, uncover your most unhinged rage post, and challenge your mutuals 1v1.',
  openGraph: {
    title: 'FUDS SURVIVED — 2026 Bear Market Survivor Dossier',
    description:
      'Count how many 2026 FUD waves you survived, see your Exhibit A rage post, and mog your mutuals.',
    type: 'website',
    images: ['/api/og/0xKreko'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FUDS SURVIVED — 2026 Bear Market Survivor Dossier',
    description: 'Count how many 2026 FUD waves you survived. Built for the CT trenches.',
    images: ['/api/og/0xKreko'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${anton.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col text-[#f5f5f0] selection:bg-[#f5c518] selection:text-[#0b0c0e]">
        <header className="sticky top-0 z-40 border-b border-[#262b34] bg-[#0b0c0e]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5c518] rounded"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#f5c518] font-[family-name:var(--font-anton)] text-base text-[#0b0c0e] tracking-wider">
                FS
              </span>
              <span className="font-[family-name:var(--font-anton)] text-xl tracking-widest text-[#f5f5f0] group-hover:text-[#f5c518] transition-colors">
                FUDS SURVIVED
              </span>
            </Link>

            <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4 font-mono text-xs sm:text-sm">
              <Link
                href="/vs/0xKreko/ct_tourist"
                className="rounded border border-[#2a303b] bg-[#14171d] px-2.5 py-1.5 text-[#d1d5db] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
              >
                1v1 vs
              </Link>
              <Link
                href="/leaderboard"
                className="rounded border border-[#2a303b] bg-[#14171d] px-2.5 py-1.5 text-[#d1d5db] hover:border-[#f5c518] hover:text-[#f5c518] transition-colors"
              >
                leaderboard
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-[#222730] bg-[#090a0c] py-6 mt-12">
          <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-3 px-4 font-mono text-xs text-[#9ca3af]">
            <p>
              built for the 2026 ct trenches · inspired by{' '}
              <a
                href="https://x.com/0xKreko"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f5c518] underline decoration-[#f5c518]/40 hover:decoration-[#f5c518]"
              >
                @0xKreko
              </a>
            </p>
            <p>public data only · fear &amp; greed via alternative.me</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
