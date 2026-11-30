import { GLOBAL_SECTIONS, NFIF_SECTIONS, SectionCards } from '@/app/components';

export const metadata = { title: 'NFIF: everything' };

export default function More() {
  return (
    <>
      <section className="section page-head">
        <h1>Everything in NFIF</h1>
        <p className="lede">Every page in the league, plus the New Era pages shared by all leagues.</p>
      </section>
      <section className="section" aria-labelledby="l-h">
        <h2 id="l-h">NFIF</h2>
        <SectionCards items={NFIF_SECTIONS} />
      </section>
      <section className="section" aria-labelledby="g-h">
        <h2 id="g-h">All leagues</h2>
        <SectionCards items={GLOBAL_SECTIONS} />
      </section>
    </>
  );
}
