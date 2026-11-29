/* eslint-disable @next/next/no-img-element */
import { notFound } from 'next/navigation';
import { careerTable, getHistory, rivalry } from '@/lib/history';
import { Mgr, SleeperDown, fmt, wk } from '../../../components';

export const revalidate = 3600;

export default async function Manager({ params }) {
  const { id } = await params;
  let h;
  try {
    h = await getHistory();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const m = h.managers[id];
  if (!m) notFound();
  const c = careerTable(h).find((x) => x.id === id) || { w: 0, l: 0, pf: 0, titles: 0, pw: 0, pl: 0 };
  const mine = h.games
    .filter((g) => g.a.id === id || g.b.id === id)
    .map((g) => ({ ...g, me: g.a.id === id ? g.a : g.b, op: g.a.id === id ? g.b : g.a }));
  const best = [...mine].sort((x, y) => y.me.pts - x.me.pts).slice(0, 3);
  const seasons = h.seasons
    .map((s) => {
      const i = s.standings.findIndex((st) => st.userId === id);
      return i < 0 ? null : { season: s.season, place: i + 1, ...s.standings[i], champ: s.champion === id, status: s.status };
    })
    .filter(Boolean);
  const opponents = [...new Set(mine.map((g) => g.op.id))].filter((o) => h.managers[o]);

  return (
    <>
      <section className="hero" style={{ gridTemplateColumns: 'auto 1fr' }}>
        {m.avatar ? <img className="mgr-avatar" src={m.avatar.replace('/thumbs', '')} alt="" width={120} height={120} /> : <span />}
        <div>
          <h1>{m.team}</h1>
          <p className="lede">{m.name}. {c.w}-{c.l} in the regular season, {c.pw}-{c.pl} in the playoffs{c.titles ? `, ${c.titles} NFIF title${c.titles > 1 ? 's' : ''}` : ''}.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="ss-h">
        <h2 id="ss-h">Season by season</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Season</th><th scope="col" className="num">Finish</th><th scope="col" className="num">Record</th><th scope="col" className="num">Points for</th><th scope="col" className="num">Potential points</th><th scope="col">Result</th></tr></thead>
            <tbody>
              {seasons.map((s) => (
                <tr key={s.season}>
                  <td>{s.season}</td>
                  <td className="num">{s.place}</td>
                  <td className="num">{s.wins}-{s.losses}</td>
                  <td className="num">{fmt(s.pf)}</td>
                  <td className="num">{fmt(s.maxPf)}</td>
                  <td>{s.champ ? '🏆 Kangaroo' : s.status === 'complete' ? '' : 'In progress'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="bw-h">
        <h2 id="bw-h">Best weeks</h2>
        <ol className="best-weeks">
          {best.map((g, i) => <li key={i}><span className="rec-num">{fmt(g.me.pts)}</span> <span className="muted">{wk(g)} vs {h.managers[g.op.id]?.team}</span></li>)}
        </ol>
      </section>

      <section className="section" aria-labelledby="rv-h">
        <h2 id="rv-h">Rivalries</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Opponent</th><th scope="col" className="num">Record</th><th scope="col" className="num">Points</th><th scope="col"></th></tr></thead>
            <tbody>
              {opponents.map((o) => {
                const r = rivalry(h, id, o);
                return (
                  <tr key={o}>
                    <td><Mgr m={h.managers[o]} /></td>
                    <td className={`num ${r.aw > r.bw ? 'win' : r.aw < r.bw ? 'loss' : ''}`}>{r.aw}-{r.bw}{r.ties ? `-${r.ties}` : ''}</td>
                    <td className="num">{fmt(r.aPts)} to {fmt(r.bPts)}</td>
                    <td><a href={`/nfif/rivalries?a=${id}&b=${o}`}>Full history</a></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
