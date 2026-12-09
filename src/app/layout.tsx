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
  title: 'HOW TOUGH ARE U ON BEAR MARKET — Bear Activity → Bull Payoff',
  description:
    'Measure how consistently you stayed active on CT through the 2026 bear market — and calculate your Projected Bull Market Payoff if you never fold.',
  openGraph: {
    title: 'HOW TOUGH ARE U ON BEAR MARKET?',
    description:
      'Your 2026 bear-market CT grind directly prices your next bull-market payoff. Test your Toughness Index now.',
    type: 'website',
    images: ['/api/og/0xKreko'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HOW TOUGH ARE U ON BEAR MARKET?',
    description:
      'Measure your 2026 bear-market grit and see your projected Bull Market Multiplier.',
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
      <body className="min-h-full flex flex-col bg-[#070708] text-[#f2ece1] selection:bg-[#d9ff00] selection:text-[#070708]">
        {/* Brutalist Editorial Header */}
        <header className="sticky top-0 z-40 border-b border-[#f2ece1]/12 bg-[#070708]/88 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-3.5">
            <Link
              href="/"
              className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9ff00]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center bg-[#d9ff00] font-[family-name:var(--font-anton)] text-lg text-[#070708] tracking-tight">
                BT
              </span>
              <div className="leading-none">
                <span className="block font-[family-name:var(--font-anton)] text-lg sm:text-xl tracking-[0.06em] text-[#f2ece1] group-hover:text-[#d9ff00] transition-colors">
                  BEAR TOUGHNESS
                </span>
                <span className="hidden sm:block font-mono text-[10px] tracking-[0.18em] text-[#9e978b] uppercase">
                  2026 CT CONVICTION → BULL PAYOFF
                </span>
              </div>
            </Link>

            <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3 font-mono text-xs uppercase tracking-wider">
              <Link
                href="/vs/0xKreko/ct_tourist"
                className="border border-[#f2ece1]/20 px-3 py-1.5 text-[#f2ece1] hover:border-[#d9ff00] hover:text-[#d9ff00] transition-colors"
              >
                1v1 vs
              </Link>
              <Link
                href="/leaderboard"
                className="border border-[#f2ece1]/20 px-3 py-1.5 text-[#f2ece1] hover:border-[#f5b700] hover:text-[#f5b700] transition-colors"
              >
                ranks
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 relative">{children}</main>

        <footer className="border-t border-[#f2ece1]/12 bg-[#050506] py-7 mt-16">
          <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 font-mono text-[11px] tracking-wider text-[#9e978b]">
            <p>
              FORGED IN THE 2026 BEAR TRENCHES · BY{' '}
              <a
                href="https://x.com/0xKreko"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#d9ff00] underline underline-offset-4 hover:text-[#f5b700]"
              >
                @0xKreko
              </a>
            </p>
            <p>PROJECTIONS ARE FOR CT CONVICTION FUN — NOT FINANCIAL ADVICE</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
