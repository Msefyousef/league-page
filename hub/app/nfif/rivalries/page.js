import { getHistory, rivalry } from '@/lib/history';
import { Mgr, SleeperDown, fmt } from '@/app/components';
import { getPlayers } from '@/lib/sleeper';
import { getAllTrades } from '@/lib/extra';
import { HistoryTrade } from '@/app/trade';

export const revalidate = 3600;
export const metadata = { title: 'NFIF rivalries' };

const when = (g) => `${g.season} week ${g.week}${g.kind === 'playoff' ? ' in the playoffs' : ''}`;

function story(r, A, B) {
  if (!r.list.length) return [`${A} and ${B} haven't met yet. Somebody check the schedule.`];
  const lines = [];
  const leader = r.aw === r.bw ? null : r.aw > r.bw ? A : B;
  lines.push(
    leader
      ? `${leader} leads the series ${Math.max(r.aw, r.bw)}-${Math.min(r.aw, r.bw)}${r.ties ? `-${r.ties}` : ''} across ${r.list.length} meetings, and has outscored the other side ${fmt(Math.max(r.aPts, r.bPts))} to ${fmt(Math.min(r.aPts, r.bPts))}.`
      : `Dead even: ${r.aw}-${r.bw}${r.ties ? `-${r.ties}` : ''} in ${r.list.length} meetings. ${A} has scored ${fmt(r.aPts)}, ${B} ${fmt(r.bPts)}.`
  );
  if (r.streak.n >= 2 && r.streak.who !== 't') lines.push(`${r.streak.who === 'a' ? A : B} has won the last ${r.streak.n} in a row.`);
  if (r.biggest && Math.abs(r.biggest.margin) >= 30) {
    const w = r.biggest.margin > 0 ? A : B;
    lines.push(`The beatdown everyone remembers: ${w} won by ${fmt(Math.abs(r.biggest.margin))} in ${when(r.biggest)} (${fmt(Math.max(r.biggest.aPts, r.biggest.bPts))} to ${fmt(Math.min(r.biggest.aPts, r.biggest.bPts))}).`);
  }
  if (r.closest && Math.abs(r.closest.margin) < 10) {
    const w = r.closest.margin > 0 ? A : B;
    lines.push(`Closest call: ${w} survived by ${fmt(Math.abs(r.closest.margin))} in ${when(r.closest)}.`);
  }
  if (r.playoffs.length) {
    const pw = r.playoffs.filter((g) => g.margin > 0).length;
    lines.push(`They've met ${r.playoffs.length} time${r.playoffs.length > 1 ? 's' : ''} in the playoffs. ${A} is ${pw}-${r.playoffs.length - pw} in those.`);
  }
  if (r.highestCombined) lines.push(`Highest-scoring meeting: ${fmt(r.highestCombined.aPts + r.highestCombined.bPts)} combined in ${when(r.highestCombined)}.`);
  return lines;
}

export default async function Rivalries({ searchParams }) {
  const sp = (await searchParams) || {};
  let h;
  try {
    h = await getHistory();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const current = h.seasons[0].standings.map((s) => s.userId).filter((id) => h.managers[id]);
  const everyone = Object.keys(h.managers).filter((id) => h.games.some((g) => g.a.id === id || g.b.id === id));
  const ids = [...new Set([...current, ...everyone])];
  const a = ids.includes(sp.a) ? sp.a : ids[0];
  const b = ids.includes(sp.b) && sp.b !== a ? sp.b : ids.find((x) => x !== a);
  const r = rivalry(h, a, b);
  const A = h.managers[a]?.team, B = h.managers[b]?.team;
  let deals = [], players = {};
  try {
    const [tr, p] = await Promise.all([getAllTrades(), getPlayers()]);
    players = p;
    deals = tr.filter((t) => t.sides.some((x) => x.userId === a) && t.sides.some((x) => x.userId === b));
  } catch {}

  return (
    <>
      <section className="section">
        <h1>Rivalries</h1>
        <p className="lede">Pick any two managers for their full head-to-head history: every meeting, every blowout, every escape.</p>
        <form className="rival-form" method="get">
          <label>Manager<select name="a" defaultValue={a}>{ids.map((id) => <option key={id} value={id}>{h.managers[id].team}</option>)}</select></label>
          <span className="vs">vs</span>
          <label>Manager<select name="b" defaultValue={b}>{ids.map((id) => <option key={id} value={id}>{h.managers[id].team}</option>)}</select></label>
          <button type="submit">Show rivalry</button>
        </form>
      </section>

      <section className="section rival-head" aria-label="Series score">
        <div className="rival-side"><Mgr m={h.managers[a]} /><div className="rival-wins">{r.aw}</div></div>
        <div className="rival-mid">{r.ties ? `${r.ties} tie${r.ties > 1 ? 's' : ''}` : 'Series'}</div>
        <div className="rival-side right"><Mgr m={h.managers[b]} /><div className="rival-wins">{r.bw}</div></div>
      </section>

      <section className="section story" aria-label="The story">
        {story(r, A, B).map((l, i) => <p key={i}>{l}</p>)}
      </section>

      {r.list.length > 0 && (
        <section className="section" aria-labelledby="mt-h">
          <h2 id="mt-h">Every meeting</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">When</th><th scope="col" className="num">{A}</th><th scope="col" className="num">{B}</th><th scope="col">Winner</th><th scope="col" className="num">Margin</th></tr></thead>
              <tbody>
                {[...r.list].reverse().map((g, i) => (
                  <tr key={i}>
                    <td>{g.season} week {g.week}{g.kind !== 'regular' && <span className="tag">{g.kind === 'playoff' ? 'Playoffs' : g.kind === 'exhibition' ? 'Exhibition' : 'Consolation'}</span>}</td>
                    <td className={`num ${g.margin > 0 ? 'win' : ''}`}>{fmt(g.aPts)}</td>
                    <td className={`num ${g.margin < 0 ? 'win' : ''}`}>{fmt(g.bPts)}</td>
                    <td>{g.margin === 0 ? 'Tie' : g.margin > 0 ? A : B}</td>
                    <td className="num">{fmt(Math.abs(g.margin))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="deal-h">
        <h2 id="deal-h">Trades between them ({deals.length})</h2>
        {deals.length ? deals.map((t) => <HistoryTrade key={t.id} t={t} managers={h.managers} players={players} />) : <p className="notice">These two have never traded. No friends in fantasy.</p>}
      </section>

      <section className="section" aria-labelledby="grid-h">
        <h2 id="grid-h">Head-to-head grid</h2>
        <p className="muted">Row manager&apos;s record against each column manager. Tap a cell to open that rivalry.</p>
        <div className="table-wrap">
          <table className="h2h">
            <thead>
              <tr><th scope="col"></th>{current.map((id) => <th key={id} scope="col">{h.managers[id].name}</th>)}</tr>
            </thead>
            <tbody>
              {current.map((rowId) => (
                <tr key={rowId}>
                  <th scope="row">{h.managers[rowId].name}</th>
                  {current.map((colId) => {
                    if (rowId === colId) return <td key={colId} className="muted">–</td>;
                    const x = rivalry(h, rowId, colId);
                    const cls = x.aw > x.bw ? 'win' : x.aw < x.bw ? 'loss' : '';
                    return <td key={colId} className={cls}><a href={`?a=${rowId}&b=${colId}`}>{x.aw}-{x.bw}</a></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
