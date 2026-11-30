import { NavLink, TabBar } from '@/app/nav';
import { LeagueSwitcher } from '@/app/switcher';

// Mobile: five big tabs. "More" holds everything else as a full labeled list.
const tabs = [
  { href: '/nfif', label: 'Home', icon: 'home', exact: true },
  { href: '/nfif/matchups', label: 'This Week', icon: 'vs' },
  { href: '/nfif/standings', label: 'Standings', icon: 'table' },
  { href: '/nfif/teams', label: 'Teams', icon: 'crown' },
  { href: '/nfif/more', label: 'More', icon: 'more' },
];

// Desktop: the whole league menu in one row, in the order the big apps use.
const desktop = [
  ['/nfif', 'Home', true],
  ['/nfif/matchups', 'This Week'],
  ['/nfif/standings', 'Standings'],
  ['/nfif/teams', 'Teams'],
  ['/nfif/activity', 'Trades & Moves'],
  ['/nfif/draft', 'Draft'],
  ['/nfif/history', 'History'],
  ['/nfif/rules', 'League Rules'],
];

export default function NfifLayout({ children }) {
  return (
    <div className="league-world">
      <header className="topbar league">
        <LeagueSwitcher current="nfif" />
        <nav className="topnav global" aria-label="All leagues">
          <NavLink href="/" exact>New Era home</NavLink>
          <NavLink href="/commissioner">AI Commissioner</NavLink>
          <NavLink href="/rules">Rulebook</NavLink>
          <NavLink href="/hall">Hall of Kangaroos</NavLink>
          <NavLink href="/purge" className="purge-link">The Purge</NavLink>
        </nav>
      </header>
      <nav className="leaguenav" aria-label="NFIF">
        <div className="leaguenav-inner">
          {desktop.map(([href, label, exact]) => (
            <NavLink key={href} href={href} exact={exact}>{label}</NavLink>
          ))}
        </div>
      </nav>
      <main id="main">{children}</main>
      <footer className="footer">
        <p>No Friends in Fantasy, part of the New Era family since 2010. Commissioner Khader, co-commissioner Big Blue.</p>
        <p className="fine">Data from Sleeper, refreshed every few minutes. Set your lineup in the Sleeper app.</p>
      </footer>
      <TabBar items={tabs} />
    </div>
  );
}
