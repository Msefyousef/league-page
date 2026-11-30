import Image from 'next/image';
import { getPlayers, getTransactions } from '@/lib/sleeper';
import { SleeperDown } from '@/app/components';
import { TxCard } from '@/app/nfif/tx';
import ActivityFilter from './filter';

export const revalidate = 300;
export const metadata = { title: 'NFIF trades and moves' };

export default async function Activity() {
  let data;
  try {
    const [t, players] = await Promise.all([getTransactions(18), getPlayers()]);
    data = { ...t, players };
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  // Searchable text per move: team names plus every player involved.
  const text = (t) => {
    const ids = [...Object.keys(t.adds || {}), ...Object.keys(t.drops || {})];
    const names = ids.map((id) => data.players[id]?.name || '');
    const teams = (t.roster_ids || []).map((r) => `${data.owner[r]?.name} ${data.owner[r]?.user}`);
    return [...names, ...teams].join(' ').toLowerCase();
  };
  return (
    <>
      <section className="section page-head art-head">
        <Image className="head-art" src="/art/breaking-news.webp" alt="" width={140} height={140} />
        <h1>Trades &amp; moves</h1>
        <p className="lede">Every completed move this season, newest first.</p>
        <ActivityFilter total={data.tx.length} />
      </section>
      <div className="activity-list">
        {data.tx.map((t, i) => (
          <div key={t.transaction_id} data-tx="" data-kind={t.type === 'trade' ? 'trade' : 'waiver'} data-text={text(t)} hidden={i >= 25}>
            <TxCard t={t} owner={data.owner} players={data.players} />
          </div>
        ))}
      </div>
    </>
  );
}
