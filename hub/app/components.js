/* eslint-disable @next/next/no-img-element */
export function TeamCell({ team }) {
  return (
    <div className="team-cell">
      {team.avatar ? <img className="avatar" src={team.avatar} alt="" width={30} height={30} /> : <span className="avatar" />}
      <div>
        <div>{team.team}</div>
        {team.team !== team.owner && <div className="owner">{team.owner}</div>}
      </div>
    </div>
  );
}

export const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function SleeperDown({ error }) {
  return (
    <div className="notice" role="status">
      Sleeper didn&apos;t send league data just now ({error}). Refresh in a minute.
    </div>
  );
}

export function Matchup({ pair }) {
  const [a, b] = pair;
  const lead = a.points === b.points ? null : a.points > b.points ? 0 : 1;
  return (
    <div className="matchup">
      {pair.map((side, i) => (
        <div key={side.team?.rosterId ?? i} className={`row${lead === i ? ' lead' : ''}`}>
          {side.team ? <TeamCell team={side.team} /> : <span>Unknown team</span>}
          <span className="pts">{fmt(side.points)}</span>
        </div>
      ))}
    </div>
  );
}

export function Mgr({ m, link = true }) {
  if (!m) return <span className="muted">Former manager</span>;
  const inner = (
    <span className="team-cell">
      {m.avatar ? <img className="avatar" src={m.avatar} alt="" width={30} height={30} /> : <span className="avatar" />}
      <span>{m.team}{m.team !== m.name && <span className="owner"> {m.name}</span>}</span>
    </span>
  );
  return link ? <a className="mgr-link" href={`/nfif/managers/${m.id}`}>{inner}</a> : inner;
}

export const wk = (g) => `${g.season} week ${g.week}${g.kind === 'playoff' ? ' (playoffs)' : g.kind === 'consolation' ? ' (consolation)' : g.kind === 'exhibition' ? ' (exhibition)' : ''}`;

// Big tappable section card: icon, title, one line of description, chevron. The whole card is the link.
export function SectionCards({ items }) {
  return (
    <div className="cards">
      {items.map((c) => (
        <a key={c.href} href={c.href} className="card-link">
          <span className="card-icon" aria-hidden="true">{c.emoji}</span>
          <span className="card-text">
            <b>{c.title}</b>
            <small>{c.desc}</small>
          </span>
          <svg className="chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </a>
      ))}
    </div>
  );
}

export const NFIF_SECTIONS = [
  { href: '/nfif/matchups', emoji: '🆚', title: 'This Week', desc: 'Every matchup and score, any week, with full lineups' },
  { href: '/nfif/standings', emoji: '📊', title: 'Standings', desc: 'Records, points, potential points and streaks' },
  { href: '/nfif/power-rankings', emoji: '⚡', title: 'Power rankings', desc: "Who's actually good right now" },
  { href: '/nfif/teams', emoji: '🦘', title: 'Teams', desc: 'Every roster with ages, injuries, IR and taxi squad' },
  { href: '/nfif/activity', emoji: '🔁', title: 'Trades & Moves', desc: 'Every trade, waiver claim, add and drop' },
  { href: '/nfif/draft', emoji: '🎯', title: 'Draft & Tank Watch', desc: 'Who picks first in 2027, plus every past draft' },
  { href: '/nfif/rivalries', emoji: '🥊', title: 'Rivalries', desc: 'Any two managers, their whole head-to-head history' },
  { href: '/nfif/history', emoji: '🏆', title: 'History', desc: 'Champions, the record book and manager careers' },
  { href: '/nfif/rules', emoji: '📜', title: 'League Rules', desc: 'NFIF rulings, scoring, draft order and lineup rules' },
  { href: '/commissioner', emoji: '⚖️', title: 'AI Commissioner', desc: 'Ask any rules question' },
];

export const GLOBAL_SECTIONS = [
  { href: '/', emoji: '🏠', title: 'New Era home', desc: 'Pick a different league' },
  { href: '/commissioner', emoji: '⚖️', title: 'AI Commissioner', desc: 'Ask any rules question, get the answer with the section number' },
  { href: '/rules', emoji: '📖', title: 'Rulebook', desc: 'The official New Era handbook, all leagues' },
  { href: '/hall', emoji: '⭐', title: 'Hall of Kangaroos', desc: 'Every champion since 2010' },
  { href: '/purge', emoji: '🎭', title: 'The Purge', desc: 'The live drum draw' },
];
