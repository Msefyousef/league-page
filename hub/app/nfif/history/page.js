import { getHistory } from '@/lib/history';
import { Mgr, SectionCards, SleeperDown } from '@/app/components';

export const revalidate = 3600;
export const metadata = { title: 'NFIF history' };

export default async function History() {
  let h;
  try {
    h = await getHistory();
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  return (
    <>
      <section className="section page-head">
        <h1>History</h1>
        <p className="lede">Every NFIF champion, every record and every rivalry since the first season in 2025.</p>
      </section>

      <section className="section" aria-labelledby="ch-h">
        <h2 id="ch-h">Champions</h2>
        <div className="champ-row-cards">
          {h.seasons.map((s) => (
            <div key={s.season} className={`season-card${s.champion ? ' won' : ''}`}>
              <span className="champ-year">{s.season}</span>
              {s.champion ? (
                <>
                  <span className="muted">Kangaroo</span>
                  <Mgr m={h.managers[s.champion]} />
                  {s.runnerUp && <span className="muted small">Runner-up: {h.managers[s.runnerUp]?.team}</span>}
                  {s.third && <span className="muted small">Third: {h.managers[s.third]?.team}</span>}
                </>
              ) : (
                <span className="muted">Season in progress. Playoffs start week {s.playoffStart}.</span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="go-h">
        <h2 id="go-h">Dig in</h2>
        <SectionCards
          items={[
            { href: '/nfif/records', emoji: '📚', title: 'Record book', desc: 'All-time standings, highest and lowest scores, blowouts, closest games' },
            { href: '/nfif/rivalries', emoji: '🥊', title: 'Rivalries', desc: 'Pick any two managers for their full head-to-head story' },
            { href: '/nfif/managers', emoji: '👤', title: 'Managers', desc: 'Career records, best weeks and every opponent' },
            { href: '/nfif/power-rankings', emoji: '⚡', title: 'Power rankings', desc: 'This season, by who is actually playing well' },
            { href: '/nfif/draft', emoji: '🎯', title: 'Past drafts', desc: 'Startup draft, 2025 and 2026, pick by pick' },
            { href: '/hall', emoji: '⭐', title: 'Hall of Kangaroos', desc: 'Champions across every New Era league since 2010' },
          ]}
        />
      </section>
    </>
  );
}
