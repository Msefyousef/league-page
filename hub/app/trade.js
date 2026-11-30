// One trade from league history. `managers` maps Sleeper user id -> { team, name }.
const ord = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
const when = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });

export function HistoryTrade({ t, managers, players }) {
  return (
    <article className="tx trade">
      <header>
        <span className="tx-kind">Trade</span>
        <span className="muted">{when(t.time)}</span>
      </header>
      <div className="trade-sides">
        {t.sides.map((s, i) => (
          <div key={i} className="side">
            <div className="side-team"><b>{managers[s.userId]?.team || 'Former manager'}</b>&nbsp;gets</div>
            <ul>
              {s.players.map((p) => (
                <li key={p}><b>{players[p]?.name || 'Unknown player'}</b> <span className="muted">{players[p] ? `${players[p].pos} ${players[p].team}` : ''}</span></li>
              ))}
              {s.picks.map((d, k) => (
                <li key={`p${k}`}><b>{d.season} {ord(d.round)}-round pick</b>{d.from && d.from !== s.userId && <span className="muted"> (originally {managers[d.from]?.team || 'another team'})</span>}</li>
              ))}
              {s.faab > 0 && <li><b>${s.faab} FAAB</b></li>}
              {!s.players.length && !s.picks.length && !s.faab && <li className="muted">Nothing listed</li>}
            </ul>
          </div>
        ))}
      </div>
    </article>
  );
}
