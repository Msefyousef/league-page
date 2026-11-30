import TankWatch from './tank';
import PastDrafts from './past';
import PickBoard from './picks';

export const revalidate = 600;
export const metadata = { title: 'NFIF draft' };

export default async function Draft({ searchParams }) {
  return (
    <>
      <section className="section page-head">
        <h1>Draft</h1>
        <p className="lede">Where the 2027 rookie picks are headed right now, and every NFIF draft so far.</p>
      </section>
      <TankWatch />
      <PickBoard />
      <PastDrafts searchParams={searchParams} />
    </>
  );
}
