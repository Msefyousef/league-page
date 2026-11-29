import Link from 'next/link';
import Image from 'next/image';
import { getNfif, getPlayers, getTransactions } from '@/lib/sleeper';
import { getHistory } from '@/lib/history';
import { TxCard } from './nfif/tx';
import { current, leagues } from '@/content/theme';
import { Matchup, Mgr, SleeperDown, TeamCell, fmt } from './components';

export const revalidate = 300;

export default async function Home() {
  let nfif = null;
  let error = null;
  let tx = null;
  let champ = null;
  try {
    nfif = await getNfif();
  } catch (e) {
    error = e.message;
  }
  try {
    const [t, players, h] = await Promise.all([getTransactions(2), getPlayers(), getHistory()]);
    tx = { ...t, players };
    const last = h.seasons.find((s) => s.champion);
    if (last) champ = { season: last.season, m: h.managers[last.champion] };
  } catch {}

  return (
    <>
      <section className="hero">
        <div className="hero-year" aria-hidden="true">Kangaroo</div>
        <Image className="hero-crest" src="/brand/new-era.png" alt="The New Era crest" width={200} height={200} priority />
        <div>
          <h1>The New Era</h1>
          <div className="est">Fantasy football since 2010</div>
          <p className="lede">{current.tagline}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="leagues-h">
        <div className="section-head"><h2 id="leagues-h">The leagues</h2></div>
        <div className="leagues">
          <Link href="/nfif" className="ticket live">
            <Image className="logo" src="/brand/nfif.png" alt="" width={64} height={64} />
            <h3>{leagues.nfif.name}</h3>
            <div className="meta">{leagues.nfif.format} on Sleeper. Commissioner Khader.</div>
            <div className="status">{nfif ? `Live, week ${nfif.week}` : 'Live'}</div>
          </Link>
          <div className="ticket">
            <h3>{leagues.onlyKangaroos.name}</h3>
            <div className="meta">{leagues.onlyKangaroos.format} on Yahoo. Commissioner Big Blue.</div>
            <div className="status muted">Yahoo sync is being set up</div>
          </div>
          <div className="ticket resting">
            <span className="lock">Locked</span>
            <h3>{leagues.ne2k.name}</h3>
            <div className="meta">{leagues.ne2k.format}. The Pen N&apos; Paper Gang is sitting out 2026.</div>
            <div className="status">Coming back soon</div>
          </div>
        </div>
      </section>

      {error && <SleeperDown error={error} />}

      {nfif && (
        <>
          <section className="section" aria-labelledby="week-h">
            <div className="section-head">
              <h2 id="week-h">NFIF, week {nfif.week}</h2>
              <Link href="/nfif">Standings</Link>
            </div>
            {nfif.matchups.length ? (
              <div className="matchups">
                {nfif.matchups.map((pair, i) => <Matchup key={i} pair={pair} />)}
              </div>
            ) : (
              <p className="notice">No matchups this week.</p>
            )}
          </section>

          <section className="section" aria-labelledby="tank-h">
            <div className="section-head">
              <h2 id="tank-h">Tank Watch</h2>
              <Link href="/tank-watch">Full draft order</Link>
            </div>
            <p className="muted" style={{ marginTop: -8 }}>Lowest potential points picks first (rule 31b). Standings don&apos;t matter.</p>
            <div className="tank-top">
              {nfif.tankOrder.slice(0, 4).map((t, i) => (
                <div key={t.rosterId} className={`tank-card${i === 0 ? ' first' : ''}`}>
                  <div className="pick">1.0{i + 1}</div>
                  <div className="maxpf">{fmt(t.maxPf)}</div>
                  <TeamCell team={t} />
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {(champ || tx) && (
        <section className="section home-split" aria-label="Champion and latest moves">
          {champ && (
            <div className="champ-card">
              <div className="muted">Reigning NFIF Kangaroo</div>
              <div className="champ-year">{champ.season}</div>
              <Mgr m={champ.m} />
              <Link href="/nfif/records">Every champion</Link>
            </div>
          )}
          {tx && (
            <div className="latest">
              <div className="section-head"><h2>Latest moves</h2><Link href="/nfif/transactions">All trades & waivers</Link></div>
              {tx.tx.slice(0, 5).map((t) => <TxCard key={t.transaction_id} t={t} owner={tx.owner} players={tx.players} />)}
            </div>
          )}
        </section>
      )}

      <section className="section">
        <div className="purge-band">
          <h2>The Purge</h2>
          <p>The drum spins on its own at the set time. Nobody presses a button, and the result comes from public randomness anyone can check.</p>
          <Link href="/purge">Open the Purge Draw</Link>
        </div>
      </section>
    </>
  );
}
