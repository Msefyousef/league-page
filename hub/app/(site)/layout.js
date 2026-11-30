import { NavLink, TabBar } from '@/app/nav';
import { LeagueSwitcher } from '@/app/switcher';

const tabs = [
  { href: '/', label: 'Home', icon: 'home', exact: true },
  { href: '/#leagues', label: 'Leagues', icon: 'crown' },
  { href: '/rules', label: 'Rulebook', icon: 'book' },
  { href: '/hall', label: 'Hall', icon: 'star' },
  { href: '/purge', label: 'Purge', icon: 'mask' },
];

export default function SiteLayout({ children }) {
  return (
    <>
      <header className="topbar">
        <LeagueSwitcher current="home" />
        <nav className="topnav" aria-label="Main">
          <NavLink href="/" exact>Home</NavLink>
          <NavLink href="/commissioner">AI Commissioner</NavLink>
          <NavLink href="/rules">Rulebook</NavLink>
          <NavLink href="/hall">Hall of Kangaroos</NavLink>
          <NavLink href="/purge" className="purge-link">The Purge</NavLink>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="footer">
        <p>The New Era Fantasy Football, est. 2010. Run by the Game Warden.</p>
        <p className="fine">League data comes from Sleeper and refreshes every few minutes. No betting, no odds, no buy-ins in here.</p>
      </footer>
      <TabBar items={tabs} />
    </>
  );
}
