import Link from 'next/link';

const tabs = [
  ['/nfif', 'Overview'],
  ['/nfif/power-rankings', 'Power rankings'],
  ['/nfif/transactions', 'Trades & waivers'],
  ['/nfif/rosters', 'Rosters'],
  ['/nfif/rivalries', 'Rivalries'],
  ['/nfif/records', 'Records'],
  ['/nfif/drafts', 'Drafts'],
  ['/nfif/managers', 'Managers'],
];

export default function NfifLayout({ children }) {
  return (
    <>
      <nav className="subnav" aria-label="NFIF sections">
        {tabs.map(([href, label]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      {children}
    </>
  );
}
