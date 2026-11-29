import './globals.css';
import Link from 'next/link';
import Image from 'next/image';
import { current } from '@/content/theme';

export const metadata = {
  title: { default: 'The New Era', template: '%s | The New Era' },
  description: 'Home of the New Era fantasy football leagues, est. 2010. NFIF, Only Kangaroos and NE2K.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/apple-icon.png' },
  appleWebApp: { capable: true, title: 'New Era', statusBarStyle: 'black-translucent' },
};

export const viewport = { themeColor: '#10131C', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

const nav = [
  { href: '/', label: 'Home', icon: '⌂' },
  { href: '/nfif', label: 'NFIF', icon: '◆' },
  { href: '/tank-watch', label: 'Tank Watch', icon: '▼' },
  { href: '/rules', label: 'Rulebook', icon: '§' },
  { href: '/hall', label: 'Hall', icon: '★' },
  { href: '/purge', label: 'Purge', icon: '✕' },
];

export default function RootLayout({ children }) {
  const themeVars = {
    '--accent': current.accent,
    '--accent-soft': current.accentSoft,
    '--glow': current.glow,
  };
  return (
    <html lang="en" style={themeVars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800;900&family=Manrope:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="topbar">
          <Link href="/" className="brand" aria-label="The New Era home">
            <Image src="/brand/new-era.png" alt="" width={40} height={40} priority />
            <span>The New Era</span>
          </Link>
          <nav className="topnav" aria-label="Main">
            {nav.slice(1, 5).map((n) => (
              <Link key={n.href} href={n.href}>{n.label}</Link>
            ))}
            <Link href="/purge" className="purge-link">The Purge</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <p>The New Era Fantasy Football, est. 2010. Run by the Game Warden.</p>
          <p className="fine">League data comes from Sleeper and refreshes every few minutes. No betting, no odds, no buy-ins in here.</p>
        </footer>
        <nav className="tabbar" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              <span aria-hidden="true">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
      </body>
    </html>
  );
}
