import { getPickBoard } from '@/lib/extra';
import { SleeperDown } from '@/app/components';

const ord = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

export default async function PickBoard() {
  let d;
  try {
    d = await getPickBoard();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  // Next draft follows Tank Watch (lowest potential points first); later drafts are listed by team.
  const order = Object.values(d.team).sort((a, b) => a.maxPf - b.maxPf);
  return (
    <section className="section" aria-labelledby="pb-h">
      <h2 id="pb-h">Who owns which pick</h2>
      <p className="muted">Every rookie pick after all trades. Gold means the pick changed hands. The {d.seasons[0]} rows follow the current Tank Watch order.</p>
      {d.seasons.map((season, si) => (
        <div key={season} className="table-wrap" style={{ marginTop: 14 }}>
          <table className="pick-board">
            <caption className="pb-cap">{season} rookie draft</caption>
            <thead>
              <tr>
                <th scope="col">{si === 0 ? 'Slot' : ''}</th>
                <th scope="col">Original team</th>
                {Array.from({ length: d.rounds }, (_, i) => <th key={i} scope="col">{ord(i + 1)} round</th>)}
              </tr>
            </thead>
            <tbody>
              {order.map((t, i) => (
                <tr key={t.rosterId}>
                  <td className="pick">{si === 0 ? `${i + 1}` : ''}</td>
                  <td>{t.name}</td>
                  {Array.from({ length: d.rounds }, (_, r) => {
                    const ownerId = d.board[season]?.[t.rosterId]?.[r + 1];
                    const moved = ownerId && ownerId !== t.rosterId;
                    return <td key={r} className={moved ? 'moved' : 'muted'}>{moved ? d.team[ownerId]?.name : 'Own'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
