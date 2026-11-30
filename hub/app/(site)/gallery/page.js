import Image from 'next/image';

export const metadata = { title: 'Gallery' };

// Big Blue gives every season its own theme; only the kangaroos stay the same.
// Add new pictures to public/gallery and list them here.
const sections = [
  {
    title: 'The trophy',
    note: 'Three forms so far: the rainbow-based original, the plates of the New Era, and the black and purple NE2K Kangaroo after the Megatron takeover.',
    items: [
      ['trophy-original', 'The original: silver football, rainbow base, the Philly LOVE sign'],
      ['trophy-woods', 'The trophy out in the wild'],
      ['plaque-rainbow', 'The original NE2K plaque'],
      ['trophy-stadium', 'The Kangaroo and the hardware'],
      ['trophy-kangaroo', 'The NE2K Kangaroo, after the Megatron takeover'],
      ['plaque-purple', 'The graffiti plaque'],
      ['trophy-sketch', 'New Era, est. 2010'],
    ],
  },
  {
    title: 'Logos through the years',
    note: 'Every season brings a new look.',
    items: [
      ['new-era-est-2010', 'New Era, est. 2010'],
      ['ne2k-blue', 'NE2K, the early hop'],
      ['ne2k-graffiti', 'NE2K on the wall'],
      ['ne2k-sports', 'NE2K Sports'],
      ['ne2k-initiatives', 'NE2K Sport Initiatives'],
      ['ne2k-music', 'NE2K Music'],
      ['field', 'New Era, NE2K and NFIF on the field'],
    ],
  },
  {
    title: 'Deadline season',
    note: 'The countdown posts and breaking-news art from the group chat.',
    items: [
      ['deadline-5d', 'Five days out'],
      ['deadline-5d-court', 'Five days out, courtside'],
      ['deadline-24h', 'Twenty-four hours. Spooky season.'],
      ['breaking-news', 'Breaking news and transactions'],
      ['breaking-news-sign', 'Breaking news, the friendly version'],
    ],
  },
  {
    title: 'No friends in fantasy',
    note: 'Some rivalries get settled off the field.',
    items: [
      ['fight-color', 'Settling it'],
      ['fight-navy', 'Settling it, the poster'],
    ],
  },
];

export default function Gallery() {
  return (
    <>
      <section className="section page-head">
        <h1>Gallery</h1>
        <p className="lede">Sixteen-plus years of New Era art. Every season gets its own theme; only the kangaroos stay the same. Tap any picture to see it full size.</p>
      </section>
      {sections.map((s) => (
        <section key={s.title} className="section" aria-label={s.title}>
          <h2>{s.title}</h2>
          <p className="muted">{s.note}</p>
          <div className="gallery">
            {s.items.map(([file, caption]) => (
              <a key={file} href={`/gallery/${file}.webp`} target="_blank" rel="noreferrer" className="g-item">
                <Image src={`/gallery/${file}.webp`} alt={caption} width={600} height={600} sizes="(max-width: 700px) 50vw, 300px" />
                <span>{caption}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
