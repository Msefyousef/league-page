/* eslint-disable @next/next/no-img-element */
export function TeamCell({ team }) {
  return (
    <div className="team-cell">
      {team.avatar ? <img className="avatar" src={team.avatar} alt="" width={30} height={30} /> : <span className="avatar" />}
      <div>
        <div>{team.team}</div>
        {team.team !== team.owner && <div className="owner">{team.owner}</div>}
      </div>
    </div>
  );
}

export const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function SleeperDown({ error }) {
  return (
    <div className="notice" role="status">
      Sleeper didn&apos;t send league data just now ({error}). Refresh in a minute.
    </div>
  );
}

export function Matchup({ pair }) {
  const [a, b] = pair;
  const lead = a.points === b.points ? null : a.points > b.points ? 0 : 1;
  return (
    <div className="matchup">
      {pair.map((side, i) => (
        <div key={side.team?.rosterId ?? i} className={`row${lead === i ? ' lead' : ''}`}>
          {side.team ? <TeamCell team={side.team} /> : <span>Unknown team</span>}
          <span className="pts">{fmt(side.points)}</span>
        </div>
      ))}
    </div>
  );
}
