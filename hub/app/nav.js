'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// One nav link that knows when it's the page you're on.
export function NavLink({ href, exact, children, className = '' }) {
  const path = usePathname();
  const active = exact ? path === href : path === href || path.startsWith(href + '/');
  return (
    <Link href={href} className={`${className}${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
      {children}
    </Link>
  );
}

// Icons drawn inline so they stay crisp and need no extra files.
const paths = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  vs: 'M4 5h6v14H4zM14 5h6v14h-6zM10 12h4',
  table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
  swap: 'M7 7h13l-4-4M17 17H4l4 4',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  mask: 'M6 4l2 5M18 4l-2 5M4 10q8-6 16 0l-2 8q-6 5-12 0zM8 13l3 1M16 13l-3 1M9 17l1.5-1 1.5 1 1.5-1 1.5 1',
  crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z',
};

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function TabBar({ items }) {
  return (
    <nav className="tabbar" aria-label="Main" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((t) => (
        <NavLink key={t.href} href={t.href} exact={t.exact}>
          <Icon name={t.icon} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
