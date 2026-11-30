import Image from 'next/image';
import { getHistory } from '@/lib/history';
import { Mgr } from '@/app/components';

export const revalidate = 3600;

export const metadata = { title: 'Hall of Kangaroos' };

// Two eras, matching the trophy: the New Era legacy tags, then the NE2K Kangaroo plates.
const legacy = [
  { year: 2010, champ: 'Big Blue vs Dark Horse' },
  { year: 2011, champ: 'Big Blue' },
  { year: 2012, champ: 'Gucci' },
  { year: 2013, champ: 'Khader' },
  { year: 2014, champ: 'Pepi' },
  { year: 2015, champ: 'Khader' },
  { year: 2016, champ: 'Ablava' },
  { year: 2017, champ: 'Mike' },
  { year: 2018, champ: 'Damen' },
];

const onlyKangaroos = [
  { year: 2025, champ: 'Robbie' },
];

const kangaroo = [
  { year: 2019, champ: 'Big Blue' },
  { year: 2020, champ: 'Khader Mustafa', team: 'Diggs!!!' },
  { year: 2021, champ: 'Tarik Kanan (TK)', team: 'Don Corleone' },
  { year: 2022, champ: 'Damen Mustafa', team: 'Dame Time' },
  { year: 2024, champ: 'Ehmed' },
  { year: 2025, champ: null, note: 'Scandal. The league broke up; no Kangaroo crowned.' },
];

function Era({ title, note, rows, art }) {
  return (
    <section aria-label={title} className="era">
      {art && <Image className="era-art" src={art} alt="" width={300} height={450} />}
      <h2>{title}</h2>
      <p className="muted">{note}</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th scope="col">Season</th><th scope="col">Kangaroo</th><th scope="col">Team</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} className="champ-row">
                <td>{r.year}</td>
                <td className={r.champ ? '' : 'missing'}>{r.champ || r.note || 'Plate not entered yet'}</td>
                <td className="muted">{r.team || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function Hall() {
  let nfif = [];
  let h = null;
  try {
    h = await getHistory();
    nfif = h.seasons.filter((s) => s.champion);
  } catch {}
  return (
    <>
      <section className="hero" style={{ gridTemplateColumns: 'auto 1fr' }}>
        <Image className="hero-crest" src="/brand/new-era.png" alt="" width={160} height={160} />
        <div>
          <h1>Hall of Kangaroos</h1>
          <p className="lede">Every champion takes the title of Kangaroo. The trophy has worn three forms; the plates from the first era now ride along as New Era legacy tags.</p>
        </div>
      </section>
      <a className="btn ghost" href="/gallery" style={{ marginBottom: 24 }}>See the trophy and art gallery</a>
      <div className="hall">
        <Era title="New Era legacy tags" note="The original trophy: silver football, rainbow base, engraved plates." rows={legacy} art="/art/trophy-original.webp" />
        <Era title="The NE2K Kangaroo" note="After the Megatron takeover: black and purple graffiti, hand-lettered plates." rows={kangaroo} art="/art/trophy-kangaroo.webp" />
        <Era title="Only Kangaroos" note="The guillotine league on Yahoo: last team standing takes it." rows={onlyKangaroos} />
      </div>
      {nfif.length > 0 && (
        <section className="section" aria-labelledby="nfif-h">
          <h2 id="nfif-h">NFIF Kangaroos</h2>
          <p className="muted">Pulled straight from Sleeper's playoff brackets.</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Season</th><th scope="col">Kangaroo</th><th scope="col">Runner-up</th></tr></thead>
              <tbody>
                {nfif.map((s) => (
                  <tr key={s.season} className="champ-row"><td>{s.season}</td><td><Mgr m={h.managers[s.champion]} /></td><td>{s.runnerUp ? <Mgr m={h.managers[s.runnerUp]} /> : ''}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
