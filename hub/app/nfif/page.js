import Image from 'next/image';
import { getNfif } from '@/lib/sleeper';
import { Matchup, SleeperDown, TeamCell, fmt } from '../components';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'No Friends in Fantasy' };

export default async function Nfif() {
  let d = null;
  let error = null;
  try {
    d = await getNfif();
  } catch (e) {
    error = e.message;
  }

  return (
    <>
      <section className="hero" style={{ gridTemplateColumns: 'auto 1fr' }}>
        <Image className="hero-crest" src="/brand/nfif.png" alt="NFIF crest" width={160} height={160} priority />
        <div>
          <h1>No Friends in Fantasy</h1>
          <p className="lede">Dynasty with IDP, 10 teams, on Sleeper. Commissioner Khader, co-commissioner Big Blue. No friends in fantasy, not even cousins.</p>
        </div>
      </section>

      {error && <SleeperDown error={error} />}

      {d && (
        <>
          <section className="section" aria-labelledby="st-h">
            <div className="section-head">
              <h2 id="st-h">Standings</h2>
              <span className="muted">{d.season} season, week {d.week}</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Team</th>
                    <th scope="col" className="num">Record</th>
                    <th scope="col" className="num">Points for</th>
                    <th scope="col" className="num">Points against</th>
                    <th scope="col" className="num">Potential points</th>
                  </tr>
                </thead>
                <tbody>
                  {d.standings.map((t, i) => (
                    <tr key={t.rosterId}>
                      <td className="rank">{i + 1}</td>
                      <td><TeamCell team={t} /></td>
                      <td className="num">{t.wins}-{t.losses}{t.ties ? `-${t.ties}` : ''}</td>
                      <td className="num">{fmt(t.pf)}</td>
                      <td className="num">{fmt(t.pa)}</td>
                      <td className="num">{fmt(t.maxPf)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" aria-labelledby="mu-h">
            <div className="section-head"><h2 id="mu-h">Week {d.week} matchups</h2></div>
            <div className="matchups">
              {d.matchups.map((pair, i) => <Matchup key={i} pair={pair} />)}
            </div>
          </section>

          <section className="section">
            <a href="https://sleeper.com/leagues/1312083874368458752" target="_blank" rel="noreferrer">Set your lineup in Sleeper</a>
          </section>
        </>
      )}
    </>
  );
}
