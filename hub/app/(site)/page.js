import Image from 'next/image';
import Link from 'next/link';
import { getNfif } from '@/lib/sleeper';
import { getHistory } from '@/lib/history';
import { GLOBAL_SECTIONS, SectionCards } from '@/app/components';
import { current } from '@/content/theme';

export const revalidate = 300;

export default async function Home() {
  let nfif = null, champ = null;
  try {
    nfif = await getNfif();
  } catch {}
  try {
    const h = await getHistory();
    const last = h.seasons.find((s) => s.champion);
    if (last) champ = { season: last.season, name: h.managers[last.champion]?.team };
  } catch {}
  const leader = nfif?.standings[0];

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

      <section className="section" id="leagues" aria-labelledby="pick-h">
        <h2 id="pick-h">Pick your league</h2>
        <Link href="/nfif" className="league-main">
          <Image src="/brand/nfif.png" alt="" width={120} height={120} />
          <span className="lm-text">
            <span className="live-dot">Live on Sleeper</span>
            <b>No Friends in Fantasy</b>
            <span className="muted">
              Dynasty with IDP, 10 teams.
              {nfif ? ` Week ${nfif.week} of ${nfif.season}.` : ''}
              {leader ? ` ${leader.team} leads at ${leader.wins}-${leader.losses}.` : ''}
              {champ ? ` Reigning Kangaroo: ${champ.name}.` : ''}
            </span>
          </span>
          <span className="btn big">Enter NFIF</span>
        </Link>
        <div className="league-small">
          <div className="league-off flagship">
            <span className="status-tag">The flagship</span>
            <b>NE2K</b>
            <span className="muted">Where it all started: the original redraft league, the Pen N&apos; Paper Gang. Sitting out 2026 and coming back.</span>
          </div>
          <div className="league-off">
            <b>Only Kangaroos</b>
            <span className="muted">Guillotine, 18 teams on Yahoo</span>
            <span className="status-tag">Coming soon</span>
          </div>

        </div>
      </section>

      <section className="section era-story" aria-labelledby="story-h">
        <h2 id="story-h">The New Era</h2>
        <div className="story-cols">
          <div className="prose">
            <p>It started in 2010 as one league and a lot of trash talk. NE2K was the original, the Pen N&apos; Paper Gang, and the New Era grew into the name for the whole family of leagues.</p>
            <p>The champion is called the Kangaroo. The trophy has worn three forms, from the rainbow-based silver football with the original engraved plates to the black and purple graffiti NE2K Kangaroo after the Megatron takeover.</p>
            <p>Along the way the league picked up its own language: Malukee (praising a team so hard you hex it), Good Wins, 2 for 20, the CMC Scandal, and the Purge, the live draw that can reopen trading late in the season.</p>
          </div>
          <a className="insta-card" href="https://www.instagram.com/ne2kffl/" target="_blank" rel="noreferrer">
            <span className="insta-handle">@ne2kffl</span>
            <span className="muted">Recaps, matchups of the week, trade alerts, report cards and Friday giving posts.</span>
            <span className="btn ghost">Open Instagram</span>
          </a>
        </div>
      </section>

      <section className="section" aria-labelledby="all-h">
        <h2 id="all-h">For every league</h2>
        <SectionCards items={GLOBAL_SECTIONS.filter((g) => g.href !== '/')} />
      </section>
    </>
  );
}
