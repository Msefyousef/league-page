import { getNfif } from '@/lib/sleeper';
import { SleeperDown, TeamCell, fmt } from '../components';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tank Watch' };

export default async function TankWatch() {
  let d = null;
  let error = null;
  try {
    d = await getNfif();
  } catch (e) {
    error = e.message;
  }

  return (
    <>
      <section className="section">
        <h1>Tank Watch</h1>
        <p className="lede">
          The whole NFIF rookie draft order goes by lowest potential points: the best lineup each team could have set, every week.
          Empty lineup slots don&apos;t move you up this list. Gutting your roster does, and rule 34f costs picks for it.
        </p>
      </section>

      {error && <SleeperDown error={error} />}

      {d && (
        <section className="section" aria-labelledby="order-h">
          <div className="section-head">
            <h2 id="order-h">Projected 2027 rookie draft order</h2>
            <span className="muted">As of week {d.week}</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Pick</th>
                  <th scope="col">Team</th>
                  <th scope="col" className="num">Potential points</th>
                  <th scope="col" className="num">Behind the pick ahead</th>
                  <th scope="col" className="num">Record</th>
                </tr>
              </thead>
              <tbody>
                {d.tankOrder.map((t, i) => {
                  const prev = d.tankOrder[i - 1];
                  return (
                    <tr key={t.rosterId}>
                      <td className="pick">1.{String(i + 1).padStart(2, '0')}</td>
                      <td><TeamCell team={t} /></td>
                      <td className="num">{fmt(t.maxPf)}</td>
                      <td className="num gap">{prev ? `+${fmt(t.maxPf - prev.maxPf)}` : 'Holds the 1.01'}</td>
                      <td className="num">{t.wins}-{t.losses}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ marginTop: 14 }}>Picks traded away still follow this order; the team that owns the pick makes it.</p>
        </section>
      )}
    </>
  );
}
