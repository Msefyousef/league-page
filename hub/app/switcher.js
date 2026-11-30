import Image from 'next/image';
import Link from 'next/link';

// "Switch league" sheet: a native <details> so it works with no JavaScript and closes on navigation.
export function LeagueSwitcher({ current }) {
  const crest = current === 'nfif' ? '/brand/nfif.png' : '/brand/new-era.png';
  const title = current === 'nfif' ? 'NFIF' : 'The New Era';
  return (
    <details className="switcher">
      <summary>
        <Image src={crest} alt="" width={40} height={40} priority />
        <span className="switcher-text">
          <b>{title}</b>
          <small>Switch league</small>
        </span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </summary>
      <div className="switcher-sheet">
        <Link href="/" className={current === 'home' ? 'on' : ''}>
          <Image src="/brand/new-era.png" alt="" width={36} height={36} />
          <span><b>The New Era</b><small>Home of every league</small></span>
        </Link>
        <Link href="/nfif" className={current === 'nfif' ? 'on' : ''}>
          <Image src="/brand/nfif.png" alt="" width={36} height={36} />
          <span><b>No Friends in Fantasy</b><small>Live on Sleeper</small></span>
        </Link>
        <span className="off">
          <span className="dot" />
          <span><b>Only Kangaroos</b><small>Coming soon</small></span>
        </span>
        <span className="off">
          <Image src="/brand/ne2k.webp" alt="" width={36} height={22} style={{ objectFit: 'contain' }} />
          <span><b>NE2K</b><small>The flagship, resting in 2026</small></span>
        </span>
      </div>
    </details>
  );
}
