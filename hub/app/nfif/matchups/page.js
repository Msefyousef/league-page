/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getPlayers, getWeek } from '@/lib/sleeper';
import { SleeperDown, fmt } from '@/app/components';

export const metadata = { title: 'NFIF: this week' };

const SLOT = { SUPER_FLEX: 'SF', WRRB_FLEX: 'W/R', FLEX: 'FLEX', IDP_FLEX: 'IDP', REC_FLEX: 'W/T' };

function Side({ s, players, slots, win }) {
  return (
    <div className={`lineup${win ? ' won' : ''}`}>
      <div className="lineup-head">
        {s.team.avatar ? <img className="avatar" src={s.team.avatar} alt="" /> : <span className="avatar" />}
        <a href={`/nfif/managers/${s.team.userId}`}><b>{s.team.team}</b></a>
        <span className="pts">{fmt(s.points)}</span>
      </div>
      <ol className="starters">
        {s.starters.map((p, i) => {
          const pl = players[p.id];
          return (
            <li key={i} className={p.id === '0' ? 'empty' : ''}>
              <span className="slot">{SLOT[slots[i]] || slots[i]}</span>
              <span className="pl-name">{p.id === '0' ? 'Empty spot' : pl?.name || 'Unknown'}</span>
              <span className="muted small">{pl ? `${pl.pos} ${pl.team}` : ''}</span>
              <span className="p-pts">{fmt(p.pts)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default async function Matchups({ searchParams }) {
  const sp = (await searchParams) || {};
  let d, players;
  try {
    [d, players] = await Promise.all([getWeek(sp.week), getPlayers()]);
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const weeks = Array.from({ length: 18 }, (_, i) => i + 1);
  return (
    <>
      <section className="section page-head">
        <h1>{d.week === d.current ? 'This week' : `Week ${d.week}`}</h1>
        <p className="lede">Tap a matchup to see both full lineups, slot by slot.</p>
        <nav className="week-picker" aria-label="Choose a week">
          {d.week > 1 && <Link className="btn ghost" href={`?week=${d.week - 1}`}>Week {d.week - 1}</Link>}
          <div className="week-chips">
            {weeks.map((w) => (
              <Link key={w} href={`?week=${w}`} className={`chip${w === d.week ? ' on' : ''}${w > d.current ? ' future' : ''}`} aria-current={w === d.week ? 'page' : undefined}>
                {w}
              </Link>
            ))}
          </div>
          {d.week < 18 && <Link className="btn ghost" href={`?week=${d.week + 1}`}>Week {d.week + 1}</Link>}
        </nav>
      </section>

      {d.matchups.length === 0 && <p className="notice">No matchups for week {d.week} yet.</p>}

      <div className="mu-list">
        {d.matchups.map((pair, i) => {
          const [a, b] = pair;
          const lead = a.points === b.points ? -1 : a.points > b.points ? 0 : 1;
          return (
            <details key={i} className="mu" open={i === 0}>
              <summary>
                {pair.map((s, j) => (
                  <span key={j} className={`mu-side${lead === j ? ' lead' : ''}`}>
                    {s.team.avatar ? <img className="avatar" src={s.team.avatar} alt="" /> : <span className="avatar" />}
                    <span className="mu-name">{s.team.team}</span>
                    <span className="pts">{fmt(s.points)}</span>
                  </span>
                ))}
                <span className="mu-open">Lineups</span>
              </summary>
              <div className="mu-body">
                <Side s={a} players={players} slots={d.slots} win={lead === 0} />
                <Side s={b} players={players} slots={d.slots} win={lead === 1} />
              </div>
            </details>
          );
        })}
      </div>

      {d.bracket.length > 0 && (
        <section className="section" aria-labelledby="br-h">
          <h2 id="br-h">Playoff bracket</h2>
          <div className="bracket">
            {[...new Set(d.bracket.map((m) => m.r))].map((r) => (
              <div key={r} className="b-round">
                <h3>Round {r} (week {d.pStart + r - 1})</h3>
                {d.bracket.filter((m) => m.r === r).map((m) => (
                  <div key={m.m} className="b-match">
                    {m.p && <span className="muted small">{m.p === 1 ? 'Championship' : m.p === 3 ? 'Third place' : `${m.p}th place`}</span>}
                    {[m.t1, m.t2].map((t, k) => (
                      <span key={k} className={`b-team${m.w && m.w === t ? ' win' : ''}`}>{t ? d.team[t]?.team : 'To be decided'}</span>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
