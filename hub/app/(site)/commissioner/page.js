import Link from 'next/link';
import Ask from './ask';

export const metadata = { title: 'AI Commissioner' };

export default function Commissioner() {
  return (
    <>
      <section className="section page-head">
        <h1>AI Commissioner</h1>
        <p className="lede">Ask anything about the rules. The AI Commissioner answers from the New Era rulebook and the latest rulings, and always tells you which section it&apos;s using. It treats every manager the same, the Game Warden included.</p>
        <p className="muted">Its answers are advice. Final rulings belong to the Game Warden and the league commissioner.</p>
      </section>
      <Ask />
      <section className="section">
        <Link className="btn ghost" href="/rules">Read the full Rulebook</Link>
      </section>
    </>
  );
}
