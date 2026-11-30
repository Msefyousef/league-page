import Link from 'next/link';
import { getNfif } from '@/lib/sleeper';
import { SleeperDown, TeamCell, fmt } from '@/app/components';

export const revalidate = 300;
export const metadata = { title: 'NFIF standings' };

export default async function Standings() {
  let d;
  try {
    d = await getNfif();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const playoffLine = d.playoffTeams;
  return (
    <>
      <section className="section page-head">
        <h1>Standings</h1>
        <p className="lede">{d.season} season after week {d.week}. Tap a team for that manager&apos;s page.</p>
        <div className="btn-row">
          <Link className="btn" href="/nfif/power-rankings">Power rankings</Link>
          <Link className="btn ghost" href="/nfif/draft">Tank Watch</Link>
        </div>
      </section>
      <div className="table-wrap">
        <table className="click-rows">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Team</th>
              <th scope="col" className="num">Record</th>
              <th scope="col" className="num">Streak</th>
              <th scope="col" className="num">Points for</th>
              <th scope="col" className="num">Points against</th>
              <th scope="col" className="num">Potential points</th>
              <th scope="col"><span className="sr">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {d.standings.map((t, i) => (
              <tr key={t.rosterId} className={i === playoffLine - 1 ? 'cutline' : ''}>
                <td className="rank">{i + 1}</td>
                <td><a className="row-link" href={`/nfif/managers/${t.userId}`}><TeamCell team={t} /></a></td>
                <td className="num">{t.wins}-{t.losses}{t.ties ? `-${t.ties}` : ''}</td>
                <td className="num">{t.streak || '–'}</td>
                <td className="num">{fmt(t.pf)}</td>
                <td className="num">{fmt(t.pa)}</td>
                <td className="num">{fmt(t.maxPf)}</td>
                <td className="chev-cell" aria-hidden="true">›</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small" style={{ marginTop: 10 }}>The line under {playoffLine}th place marks the playoff cut.</p>
    </>
  );
}
