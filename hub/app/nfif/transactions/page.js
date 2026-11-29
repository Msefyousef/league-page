import { getPlayers, getTransactions } from '@/lib/sleeper';
import { SleeperDown } from '../../components';
import { TxCard } from '../tx';

export const revalidate = 300;
export const metadata = { title: 'NFIF trades and waivers' };

export default async function Transactions() {
  let data;
  try {
    const [t, players] = await Promise.all([getTransactions(4), getPlayers()]);
    data = { ...t, players };
  } catch (e) {
    return <SleeperDown error={e.message} />;
  }
  const trades = data.tx.filter((t) => t.type === 'trade');
  const moves = data.tx.filter((t) => t.type !== 'trade');
  return (
    <>
      <section className="section">
        <h1>Trades & waivers</h1>
        <p className="lede">Every completed move from the last five weeks, newest first.</p>
      </section>
      <div className="tx-cols">
        <section aria-labelledby="tr-h">
          <h2 id="tr-h">Trades</h2>
          {trades.length ? trades.map((t) => <TxCard key={t.transaction_id} t={t} owner={data.owner} players={data.players} />) : <p className="notice">No trades in this stretch.</p>}
        </section>
        <section aria-labelledby="wv-h">
          <h2 id="wv-h">Waivers & free agents</h2>
          {moves.slice(0, 40).map((t) => <TxCard key={t.transaction_id} t={t} owner={data.owner} players={data.players} />)}
        </section>
      </div>
    </>
  );
}
