import { getNfif } from '@/lib/sleeper';
import { getHistory } from '@/lib/history';
import { SleeperDown, TeamCell, fmt } from '../../components';

export const revalidate = 600;
export const metadata = { title: 'NFIF power rankings' };

// Score = 35% points per game, 25% potential points, 20% win rate, 20% last three weeks.
// Each piece is scaled against the league's best so one huge number can't swamp the rest.
export default async function PowerRankings() {
  let d, h;
  try {
    [d, h] = await Promise.all([getNfif(), getHistory()]);
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const cur = h.seasons[0];
  const recentWeeks = new Set([cur.lastWeek, cur.lastWeek - 1, cur.lastWeek - 2]);
  const recent = {};
  for (const g of h.games) {
    if (g.season !== cur.season || !recentWeeks.has(g.week)) continue;
    for (const s of [g.a, g.b]) (recent[s.id] ||= []).push(s.pts);
  }
  const idByRoster = Object.fromEntries(cur.standings.map((s) => [s.rosterId, s.userId]));
  const rows = d.standings.map((t) => {
    const gp = Math.max(1, t.wins + t.losses + t.ties);
    const r = recent[idByRoster[t.rosterId]] || [];
    return { ...t, ppg: t.pf / gp, winPct: (t.wins + t.ties / 2) / gp, last3: r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0 };
  });
  const max = (k) => Math.max(...rows.map((r) => r[k])) || 1;
  const m = { ppg: max('ppg'), maxPf: max('maxPf'), winPct: max('winPct'), last3: max('last3') };
  for (const r of rows) r.score = 100 * (0.35 * (r.ppg / m.ppg) + 0.25 * (r.maxPf / m.maxPf) + 0.2 * (r.winPct / m.winPct) + 0.2 * (r.last3 / m.last3));
  rows.sort((a, b) => b.score - a.score);
  const standRank = Object.fromEntries(d.standings.map((t, i) => [t.rosterId, i + 1]));

  return (
    <>
      <section className="section">
        <h1>Power rankings</h1>
        <p className="lede">Who's actually good right now, not just who got lucky. The score blends scoring per game (35%), potential points (25%), record (20%) and the last three weeks (20%).</p>
      </section>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">#</th><th scope="col">Team</th><th scope="col" className="num">Power score</th>
              <th scope="col" className="num">vs standings</th><th scope="col" className="num">Points per game</th>
              <th scope="col" className="num">Last 3 weeks</th><th scope="col" className="num">Record</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const diff = standRank[r.rosterId] - (i + 1);
              return (
                <tr key={r.rosterId}>
                  <td className="rank">{i + 1}</td>
                  <td><TeamCell team={r} /></td>
                  <td className="num"><span className="bar" style={{ '--w': `${r.score}%` }}>{r.score.toFixed(1)}</span></td>
                  <td className={`num ${diff > 0 ? 'up' : diff < 0 ? 'down' : 'muted'}`}>{diff > 0 ? `${diff} better` : diff < 0 ? `${-diff} worse` : 'Same'}</td>
                  <td className="num">{fmt(r.ppg)}</td>
                  <td className="num">{r.last3 ? fmt(r.last3) : '–'}</td>
                  <td className="num">{r.wins}-{r.losses}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
