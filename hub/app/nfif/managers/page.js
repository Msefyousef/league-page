import { careerTable, getHistory } from '@/lib/history';
import { Mgr, SleeperDown } from '@/app/components';

export const revalidate = 3600;
export const metadata = { title: 'NFIF managers' };

export default async function Managers() {
  let h;
  try {
    h = await getHistory();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const career = careerTable(h);
  return (
    <>
      <section className="section">
        <h1>Managers</h1>
        <p className="lede">Everyone who has run a team in NFIF. Open a manager for their career, best weeks and every rivalry.</p>
      </section>
      <div className="mgr-grid">
        {career.map((c) => (
          <a key={c.id} className="mgr-card" href={`/nfif/managers/${c.id}`}>
            <Mgr m={h.managers[c.id]} link={false} />
            <div className="muted">{c.w}-{c.l} regular season{c.titles ? `, ${c.titles} title${c.titles > 1 ? 's' : ''}` : ''}</div>
          </a>
        ))}
      </div>
    </>
  );
}
