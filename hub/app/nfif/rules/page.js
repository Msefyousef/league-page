import Link from 'next/link';
import { getScoring } from '@/lib/extra';

export const revalidate = 3600;

export const metadata = { title: 'NFIF league rules' };

// Plain-English summaries of the NFIF rules people ask about most. The full text lives in the Rulebook.
const rules = [
  {
    id: '31b',
    title: 'Rookie draft order goes by potential points',
    body: 'The whole rookie draft order is set by lowest season potential points: the best lineup each team could have set, every week. Standings and record do not matter. Leaving lineup spots empty does not help you; gutting your roster is what moves you up, and that is punished under 34f.',
  },
  {
    id: '34f',
    title: 'Lineup integrity and roster gutting',
    body: 'Every starting spot must be filled with a player who can play. An empty spot, or an injured, out or bye-week starter when a free fix existed, is a violation. So is gutting your roster (dropping useful players without replacing them, adding zero-point players, or trading producers for injured or bye-week players). First offense costs your own 2nd-round pick in the next rookie draft; every offense after that costs your own 1st. Picks you got in trades are never taken.',
  },
  {
    id: 'Minimum lineup',
    title: 'What counts as a free fix',
    body: 'Nobody is forced to drop a player. An injured starter is only a violation if one of these was available: a healthy player on your bench who fits the spot; an open IR spot plus a healthy bench player; or an open bench spot plus a playable free agent. If your bench and IR are full and nobody healthy fits, you are excused. News that breaks about 90 minutes or less before kickoff is not held against you.',
  },
  {
    id: '35b',
    title: "Poacher's Post",
    body: 'You can poach another team’s taxi-squad rookie by offering a same-round pick from one of the next two drafts (3rd-rounders and free-agent pickups cost a 3rd). The owner has 24 hours from when the poach is sent to promote the player or take the pick. If time runs out, the poach goes through. Trades made by the defending team during the window are cancelled and the league is told.',
  },
  {
    id: '13c',
    title: 'Trade deadline',
    body: 'Trading closes at the deadline and nobody in leadership can extend it. Only the Purge can reopen trading.',
  },
  {
    id: '9d',
    title: 'Dropping players',
    body: 'Dropping players to dodge rules or help someone else carries harsh penalties in NFIF, including stripped draft picks.',
  },
];

export default async function NfifRules() {
  let scoring = null;
  try {
    scoring = await getScoring();
  } catch {}
  return (
    <>
      <section className="section page-head">
        <h1>League rules</h1>
        <p className="lede">The NFIF rules that come up the most, in plain English. Rulings come from Commissioner Khader and the Game Warden; the AI Commissioner only advises.</p>
        <Link className="btn" href="/rules">Read the full Rulebook</Link>
      </section>
      <div className="rule-list">
        {rules.map((r) => (
          <article key={r.id} className="rule">
            <span className="rule-id">{/^\d/.test(r.id) ? `Rule ${r.id}` : r.id}</span>
            <h2>{r.title}</h2>
            <p>{r.body}</p>
          </article>
        ))}
      </div>
      {scoring && (
        <section className="section" aria-labelledby="sc-h">
          <h2 id="sc-h">Scoring, straight from Sleeper</h2>
          <p className="muted">This is what Sleeper is actually using in {scoring.season}. It updates on its own whenever the settings change.</p>
          <div className="score-groups">
            {scoring.groups.map(([name, rows]) => (
              <div key={name} className="score-card">
                <h3>{name}{name.startsWith('Defensive players') && <span className="temp-tag">{scoring.season} temporary scoring</span>}</h3>
                <ul>
                  {rows.map((r) => (
                    <li key={r.key}><span>{r.label}</span><b>{r.pts > 0 ? '+' : ''}{r.pts}</b></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
