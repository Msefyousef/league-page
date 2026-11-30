import { getPlayers, getRosters } from '@/lib/sleeper';
import { SleeperDown, TeamCell } from '@/app/components';

export const revalidate = 600;
export const metadata = { title: 'NFIF teams' };

const ORDER = ['QB', 'RB', 'WR', 'TE', 'K', 'DEF', 'DL', 'DE', 'DT', 'LB', 'DB', 'CB', 'S'];
const IDP = new Set(['DL', 'DE', 'DT', 'LB', 'DB', 'CB', 'S']);

function Line({ id, players, tag }) {
  const p = players[id] || { name: 'Unknown', pos: '', team: '' };
  return (
    <li>
      <span className="pos-chip">{p.pos}</span>
      <span className="pl-name">{p.name}</span>
      <span className="muted">{p.team}{p.age ? `, ${p.age}` : ''}</span>
      {p.inj && <span className="inj">{p.inj}</span>}
      {tag && <span className="tag">{tag}</span>}
    </li>
  );
}

export default async function Rosters() {
  let rosters, players;
  try {
    [rosters, players] = await Promise.all([getRosters(), getPlayers()]);
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  return (
    <>
      <section className="section">
        <h1>Teams</h1>
        <p className="lede">Tap a team to open its roster. Ages help with the dynasty math; IR and taxi squads are listed separately.</p>
      </section>
      <div className="roster-grid">
        {rosters.map((r) => {
          const main = r.players.filter((p) => !r.ir.includes(p) && !r.taxi.includes(p));
          const sorted = [...main].sort((a, b) => {
            const pa = players[a]?.pos || 'ZZ', pb = players[b]?.pos || 'ZZ';
            return (ORDER.indexOf(pa) + 1 || 99) - (ORDER.indexOf(pb) + 1 || 99) || (players[a]?.name || '').localeCompare(players[b]?.name || '');
          });
          const off = sorted.filter((p) => !IDP.has(players[p]?.pos));
          const def = sorted.filter((p) => IDP.has(players[p]?.pos));
          return (
            <details key={r.rosterId} className="roster" open={false}>
              <summary>
                <TeamCell team={r} />
                <span className="muted">{r.record}, {r.players.length} players <span className="chev-inline" aria-hidden="true">›</span></span>
              </summary>
              <div className="roster-body">
                <a className="btn ghost" href={`/nfif/managers/${r.userId}`}>Manager page and history</a>
                <h3>Offense</h3>
                <ul className="plist">{off.map((p) => <Line key={p} id={p} players={players} tag={r.starters.includes(p) ? 'Starting' : null} />)}</ul>
                <h3>Defense (IDP)</h3>
                <ul className="plist">{def.map((p) => <Line key={p} id={p} players={players} tag={r.starters.includes(p) ? 'Starting' : null} />)}</ul>
                {r.ir.length > 0 && (<><h3>IR</h3><ul className="plist">{r.ir.map((p) => <Line key={p} id={p} players={players} />)}</ul></>)}
                {r.taxi.length > 0 && (<><h3>Taxi squad</h3><ul className="plist">{r.taxi.map((p) => <Line key={p} id={p} players={players} />)}</ul></>)}
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}
