import { loadToken } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Yahoo setup', robots: { index: false, follow: false } };

export default async function YahooSetup({ searchParams }) {
  const sp = (await searchParams) || {};
  const token = await loadToken();
  const connected = !!token;
  return (
    <section className="section page-head" style={{ maxWidth: 640 }}>
      <h1>Connect Yahoo</h1>
      {sp.ok && <p className="notice" style={{ borderColor: 'var(--good)', color: 'var(--text)' }}>Connected. Yahoo leagues will start showing up on the site. You can close this page.</p>}
      {sp.error && <p className="notice" style={{ color: 'var(--text)' }}>That didn&apos;t go through ({sp.error === 'state' ? 'the approval took too long or came from another tab' : 'Yahoo rejected the sign-in'}). Tap the button and try again.</p>}
      {connected ? (
        <p className="lede">Yahoo is connected{token.connected_at ? ` since ${new Date(token.connected_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}. Nothing else to do here.</p>
      ) : (
        <>
          <p className="lede">One-time step for the Game Warden. Sign in with the Yahoo account that&apos;s in Only Kangaroos and NE2K, tap Allow, and you&apos;ll land back here. League members never see this page.</p>
          <a className="btn big" href="/api/yahoo/login">Connect Yahoo</a>
        </>
      )}
    </section>
  );
}
