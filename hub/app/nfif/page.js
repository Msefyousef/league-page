import Image from 'next/image';
import Link from 'next/link';
import { getNfif, getPlayers, getTransactions } from '@/lib/sleeper';
import { getHistory } from '@/lib/history';
import { Matchup, Mgr, NFIF_SECTIONS, SectionCards, SleeperDown, TeamCell, fmt } from '@/app/components';
import { TxCard } from '@/app/nfif/tx';

export const revalidate = 300;
export const metadata = { title: 'No Friends in Fantasy' };

export default async function NfifHome() {
  let d = null, error = null, tx = null, champ = null;
  try {
    d = await getNfif();
  } catch (e) {
    error = e.message;
  }
  try {
    const [t, players, h] = await Promise.all([getTransactions(1), getPlayers(), getHistory()]);
    tx = { ...t, players };
    const last = h.seasons.find((s) => s.champion);
    if (last) champ = { season: last.season, m: h.managers[last.champion] };
  } catch {}

  return (
    <>
      <section className="league-hero">
        <Image src="/brand/nfif.png" alt="NFIF crest" width={96} height={96} priority />
        <div>
          <h1>No Friends in Fantasy</h1>
          <p className="muted">{d ? `${d.season} season, week ${d.week}` : 'Dynasty with IDP, 10 teams'}. No friends in fantasy, not even cousins.</p>
        </div>
        <a className="btn" href="https://sleeper.com/leagues/1312083874368458752" target="_blank" rel="noreferrer">Open in Sleeper</a>
      </section>

      {error && <SleeperDown error={error} />}

      {d && (
        <section className="section" aria-labelledby="wk-h">
          <div className="section-head">
            <h2 id="wk-h">Week {d.week} matchups</h2>
            <Link className="btn ghost" href="/nfif/matchups">Full lineups</Link>
          </div>
          <div className="matchups">
            {d.matchups.map((pair, i) => <Matchup key={i} pair={pair} />)}
          </div>
        </section>
      )}

      <section className="section home-split" aria-label="Champion, Tank Watch and latest moves">
        <div className="stack">
          {champ && (
            <Link href="/nfif/history" className="champ-card">
              <span className="muted">Reigning Kangaroo</span>
              <span className="champ-year">{champ.season}</span>
              <Mgr m={champ.m} link={false} />
              <span className="card-more">All champions</span>
            </Link>
          )}
          {d && (
            <Link href="/nfif/draft" className="mini-tank">
              <span className="muted">Tank Watch: 1.01 race</span>
              {d.tankOrder.slice(0, 3).map((t, i) => (
                <span key={t.rosterId} className="mini-row">
                  <span className="pick">1.0{i + 1}</span>
                  <TeamCell team={t} />
                  <span className="muted">{fmt(t.maxPf)}</span>
                </span>
              ))}
              <span className="card-more">Full draft order</span>
            </Link>
          )}
        </div>
        {tx && (
          <div className="latest">
            <div className="section-head">
              <h2>Latest moves</h2>
              <Link className="btn ghost" href="/nfif/activity">All trades & moves</Link>
            </div>
            {tx.tx.slice(0, 5).map((t) => <TxCard key={t.transaction_id} t={t} owner={tx.owner} players={tx.players} />)}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="ex-h">
        <h2 id="ex-h">Explore NFIF</h2>
        <SectionCards items={NFIF_SECTIONS} />
      </section>

      <section className="section about" aria-labelledby="ab-h">
        <details>
          <summary><h2 id="ab-h">About NFIF</h2></summary>
          <div className="prose">
            <p>The No Friends in Fantasy Football League (NFIF) officially launched with its startup draft in December 2024 and played its first season in 2025, but its roots run deep. It comes out of the New Era, founded in 2010, and carries that legacy with it.</p>
            <p>NFIF is commissioned by Khader Mustafa, one of the original commissioners of the New Era and a longtime member, with Big Blue as co-commissioner. It stands as its own league while staying tied to the New Era family.</p>
            <p>&ldquo;No Friends in Fantasy&rdquo; started as a New Era saying. Whenever someone schemed or things got ruthless, we&apos;d call it out: NFIF. Over the years it became the subtitle of the New Era est. 2010 logo, and most seasons it got extended to &ldquo;No Friends in Fantasy... Not Even Cousins.&rdquo;</p>
            <p>Now NFIF has an identity and a legacy of its own. Who will be the true Kangaroo of NFIF?</p>
          </div>
        </details>
      </section>
    </>
  );
}
