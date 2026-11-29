import { getDrafts } from '@/lib/sleeper';
import { SleeperDown } from '../../components';

export const revalidate = 86400;
export const metadata = { title: 'NFIF drafts' };

const label = (d) => {
  const r = d.settings?.rounds;
  if (r >= 20) return `${d.season} startup draft`;
  if (r <= 5) return `${d.season} rookie draft`;
  return `${d.season} draft`;
};

export default async function Drafts({ searchParams }) {
  const sp = (await searchParams) || {};
  let drafts;
  try {
    drafts = await getDrafts();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const pick = drafts.find((d) => d.draft_id === sp.d) || drafts[0];
  if (!pick) return <p className="notice">No completed drafts yet.</p>;
  const userName = Object.fromEntries((pick.users || []).map((u) => [u.user_id, u.metadata?.team_name || u.display_name]));
  const rounds = {};
  for (const p of pick.picks) (rounds[p.round] ||= []).push(p);

  return (
    <>
      <section className="section">
        <h1>Drafts</h1>
        <p className="lede">Every NFIF draft on Sleeper, pick by pick.</p>
        <nav className="toc" aria-label="Choose a draft">
          {drafts.map((d) => (
            <a key={d.draft_id} href={`?d=${d.draft_id}`} aria-current={d.draft_id === pick.draft_id ? 'page' : undefined}>{label(d)}</a>
          ))}
        </nav>
      </section>
      <section className="section" aria-label={label(pick)}>
        <h2>{label(pick)}</h2>
        {Object.entries(rounds).map(([r, picks]) => (
          <details key={r} className="round" open={Number(r) <= 3}>
            <summary>Round {r}</summary>
            <ol className="picks">
              {picks.sort((a, b) => a.pick_no - b.pick_no).map((p) => (
                <li key={p.pick_no}>
                  <span className="pick">{r}.{String(p.draft_slot && pick.type === 'linear' ? p.draft_slot : ((p.pick_no - 1) % (pick.settings?.teams || 10)) + 1).padStart(2, '0')}</span>
                  <span className="pos-chip">{p.metadata?.position}</span>
                  <span className="pl-name">{p.metadata?.first_name} {p.metadata?.last_name}</span>
                  <span className="muted">{p.metadata?.team || 'FA'}</span>
                  <span className="by">{userName[p.picked_by] || 'Unknown'}</span>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </section>
    </>
  );
}
