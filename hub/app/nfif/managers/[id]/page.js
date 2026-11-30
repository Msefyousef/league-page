/* eslint-disable @next/next/no-img-element */
import { notFound } from 'next/navigation';
import { careerTable, getHistory, records, rivalry } from '@/lib/history';
import { getPlayers, getRosters } from '@/lib/sleeper';
import { getAllTrades } from '@/lib/extra';
import { HistoryTrade } from '@/app/trade';
import { Mgr, SleeperDown, fmt, wk } from '@/app/components';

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
  let players = {}, roster = null, trades = [];
  try {
    const [p, rs, tr] = await Promise.all([getPlayers(), getRosters(), getAllTrades()]);
    players = p;
    roster = rs.find((r) => r.userId === id) || null;
    trades = tr.filter((t) => t.sides.some((s) => s.userId === id));
  } catch {}
  const rec = records(h);
  const holds = [];
  if (rec.highest[0]?.me.id === id) holds.push(['League record', `Highest score: ${fmt(rec.highest[0].me.pts)}`]);
  if (rec.blowouts[0] && (rec.blowouts[0].a.pts > rec.blowouts[0].b.pts ? rec.blowouts[0].a.id : rec.blowouts[0].b.id) === id) holds.push(['League record', 'Biggest blowout win']);
  if (rec.lowest[0]?.me.id === id) holds.push(['Infamy', `Lowest score: ${fmt(rec.lowest[0].me.pts)}`]);
  const order = careerTable(h).map((x) => x.id);
  const pos = order.indexOf(id);
  const prev = pos > 0 ? order[pos - 1] : order[order.length - 1];
  const next = pos >= 0 && pos < order.length - 1 ? order[pos + 1] : order[0];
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

      <section className="section" aria-label="Trophy case">
        <h2>Trophy case</h2>
        <div className="trophy-case">
          {h.seasons.filter((x) => x.champion === id).map((x) => <div key={x.season} className="trophy"><b>🏆 {x.season}</b>NFIF Kangaroo</div>)}
          {h.seasons.filter((x) => x.runnerUp === id).map((x) => <div key={`r${x.season}`} className="trophy"><b>🥈 {x.season}</b>Runner-up</div>)}
          {holds.map(([k, v], i) => <div key={`h${i}`} className="trophy"><b>{k}</b>{v}</div>)}
          {best[0] && <div className="trophy"><b>{fmt(best[0].me.pts)}</b>Career-best week</div>}
          <div className="trophy"><b>{c.w}-{c.l}</b>Regular season</div>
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

      {roster && (
        <section className="section" aria-labelledby="ro-h">
          <h2 id="ro-h">Current roster</h2>
          <details className="roster" open>
            <summary><span>{roster.players.length} players, {roster.record}</span><span className="muted">Starters marked</span></summary>
            <div className="roster-body">
              <ul className="plist">
                {[...roster.players]
                  .sort((a, b) => (players[a]?.pos || 'Z').localeCompare(players[b]?.pos || 'Z'))
                  .map((p) => (
                    <li key={p}>
                      <span className="pos-chip">{players[p]?.pos}</span>
                      <span className="pl-name">{players[p]?.name || 'Unknown'}</span>
                      <span className="muted">{players[p]?.team}{players[p]?.age ? `, ${players[p].age}` : ''}</span>
                      {roster.ir.includes(p) && <span className="inj">IR</span>}
                      {roster.taxi.includes(p) && <span className="tag">Taxi</span>}
                      {roster.starters.includes(p) && <span className="tag">Starting</span>}
                    </li>
                  ))}
              </ul>
            </div>
          </details>
        </section>
      )}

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

      <section className="section" aria-labelledby="tr-h">
        <h2 id="tr-h">Every trade ({trades.length})</h2>
        {trades.length ? trades.map((t) => <HistoryTrade key={t.id} t={t} managers={h.managers} players={players} />) : <p className="notice">No trades yet.</p>}
      </section>

      <nav className="mgr-nav" aria-label="Other managers">
        <a className="btn ghost" href={`/nfif/managers/${prev}`}>‹ {h.managers[prev]?.team}</a>
        <a className="btn ghost" href={`/nfif/managers/${next}`}>{h.managers[next]?.team} ›</a>
      </nav>
    </>
  );
}
