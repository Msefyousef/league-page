import { careerTable, getHistory, records } from '@/lib/history';
import { Mgr, SleeperDown, fmt, wk } from '../../components';

export const revalidate = 3600;
export const metadata = { title: 'NFIF records' };

function GameList({ title, rows, h, single }) {
  return (
    <section className="rec-card" aria-label={title}>
      <h3>{title}</h3>
      <ol>
        {rows.map((g, i) => (
          <li key={i}>
            {single ? (
              <><Mgr m={h.managers[g.me.id]} /><span className="rec-num">{fmt(g.me.pts)}</span><span className="muted rec-when">{wk(g)}, vs {h.managers[g.op.id]?.team}</span></>
            ) : (
              <>
                <span>
                  <b>{h.managers[g.a.pts >= g.b.pts ? g.a.id : g.b.id]?.team}</b> {fmt(Math.max(g.a.pts, g.b.pts))}, {h.managers[g.a.pts >= g.b.pts ? g.b.id : g.a.id]?.team} {fmt(Math.min(g.a.pts, g.b.pts))}
                </span>
                <span className="muted rec-when">{wk(g)}</span>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function Records() {
  let h;
  try {
    h = await getHistory();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const r = records(h);
  const career = careerTable(h);
  const seasonBest = h.seasons
    .flatMap((s) => s.standings.map((st) => ({ ...st, season: s.season, done: s.status === 'complete' })))
    .filter((x) => x.pf > 0)
    .sort((a, b) => b.pf - a.pf)
    .slice(0, 5);

  return (
    <>
      <section className="section">
        <h1>Record book</h1>
        <p className="lede">Every NFIF season on Sleeper, every game. Champions, all-time records and the weeks people still talk about.</p>
      </section>

      <section className="section" aria-labelledby="ch-h">
        <h2 id="ch-h">Champions</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Season</th><th scope="col">Kangaroo</th><th scope="col">Runner-up</th><th scope="col">Third</th></tr></thead>
            <tbody>
              {h.seasons.map((s) => (
                <tr key={s.season} className="champ-row">
                  <td>{s.season}</td>
                  <td>{s.champion ? <Mgr m={h.managers[s.champion]} /> : <span className="muted">{s.status === 'complete' ? 'No playoffs played' : 'In progress'}</span>}</td>
                  <td>{s.runnerUp ? <Mgr m={h.managers[s.runnerUp]} /> : ''}</td>
                  <td>{s.third ? <Mgr m={h.managers[s.third]} /> : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="at-h">
        <h2 id="at-h">All-time standings</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Manager</th><th scope="col" className="num">Titles</th><th scope="col" className="num">Regular season</th>
                <th scope="col" className="num">Win rate</th><th scope="col" className="num">Playoffs</th><th scope="col" className="num">Points for</th>
                <th scope="col" className="num">Best week</th><th scope="col" className="num">Seasons</th>
              </tr>
            </thead>
            <tbody>
              {career.map((c) => (
                <tr key={c.id}>
                  <td><Mgr m={h.managers[c.id]} /></td>
                  <td className="num">{c.titles ? '🏆'.repeat(c.titles) : '–'}</td>
                  <td className="num">{c.w}-{c.l}{c.tie ? `-${c.tie}` : ''}</td>
                  <td className="num">{c.w + c.l ? `${Math.round((100 * c.w) / (c.w + c.l))}%` : '–'}</td>
                  <td className="num">{c.pw + c.pl ? `${c.pw}-${c.pl}` : '–'}</td>
                  <td className="num">{fmt(c.pf)}</td>
                  <td className="num">{fmt(c.best)}</td>
                  <td className="num">{c.seasons}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-label="Single-game records">
        <h2>Single-week records</h2>
        <div className="rec-grid">
          <GameList title="Highest scores" rows={r.highest} h={h} single />
          <GameList title="Lowest scores" rows={r.lowest} h={h} single />
          <GameList title="Biggest blowouts" rows={r.blowouts} h={h} />
          <GameList title="Closest games" rows={r.closest} h={h} />
          <GameList title="Shootouts (most combined points)" rows={r.shootouts} h={h} />
          <section className="rec-card" aria-label="Best seasons">
            <h3>Most points in a season</h3>
            <ol>
              {seasonBest.map((s, i) => (
                <li key={i}><Mgr m={h.managers[s.userId]} /><span className="rec-num">{fmt(s.pf)}</span><span className="muted rec-when">{s.season}{s.done ? '' : ' (so far)'}</span></li>
              ))}
            </ol>
          </section>
        </div>
      </section>
    </>
  );
}
