/* eslint-disable @next/next/no-img-element */
const when = (ms) =>
  new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });

const ord = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0] || 'th'}`;

function Player({ id, players }) {
  const p = players[id];
  if (!p) return <span>Unknown player</span>;
  return (
    <span className="pl">
      <b>{p.name}</b> <span className="muted">{p.pos} {p.team}</span>
    </span>
  );
}

export function TxCard({ t, owner, players }) {
  const kind = t.type === 'trade' ? 'Trade' : t.type === 'waiver' ? 'Waiver claim' : t.type === 'free_agent' ? 'Free agent' : 'Commissioner move';
  if (t.type === 'trade') {
    return (
      <article className="tx trade">
        <header><span className="tx-kind">{kind}</span><span className="muted">{when(t.status_updated || t.created)}</span></header>
        <div className="trade-sides">
          {t.roster_ids.map((rid) => {
            const gets = Object.entries(t.adds || {}).filter(([, r]) => r === rid).map(([p]) => p);
            const picks = (t.draft_picks || []).filter((d) => d.owner_id === rid);
            const faab = (t.waiver_budget || []).filter((b) => b.receiver === rid);
            return (
              <div key={rid} className="side">
                <div className="side-team">{owner[rid]?.avatar && <img className="avatar" src={owner[rid].avatar} alt="" />}<b>{owner[rid]?.name}</b> gets</div>
                <ul>
                  {gets.map((p) => <li key={p}><Player id={p} players={players} /></li>)}
                  {picks.map((d, i) => (
                    <li key={`pk${i}`}><b>{d.season} {ord(d.round)}-round pick</b>{d.roster_id !== rid && <span className="muted"> (originally {owner[d.roster_id]?.name})</span>}</li>
                  ))}
                  {faab.map((b, i) => <li key={`fb${i}`}><b>${b.amount} FAAB</b></li>)}
                  {!gets.length && !picks.length && !faab.length && <li className="muted">Nothing listed</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </article>
    );
  }
  const rid = t.roster_ids[0];
  const adds = Object.keys(t.adds || {});
  const drops = Object.keys(t.drops || {});
  return (
    <article className="tx">
      <header>
        <span className="tx-kind">{kind}{t.settings?.waiver_bid != null && t.type === 'waiver' ? ` for $${t.settings.waiver_bid}` : ''}</span>
        <span className="muted">{when(t.status_updated || t.created)}</span>
      </header>
      <div className="side-team">{owner[rid]?.avatar && <img className="avatar" src={owner[rid].avatar} alt="" />}<b>{owner[rid]?.name}</b></div>
      <ul className="moves">
        {adds.map((p) => <li key={`a${p}`}><span className="add">Added</span> <Player id={p} players={players} /></li>)}
        {drops.map((p) => <li key={`d${p}`}><span className="drop">Dropped</span> <Player id={p} players={players} /></li>)}
      </ul>
    </article>
  );
}
