import { loadToken, yahooLeagues } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Yahoo setup', robots: { index: false, follow: false } };

export default async function YahooSetup({ searchParams }) {
  const sp = (await searchParams) || {};
  const token = await loadToken();
  const connected = !!token;
  let leagues = [], err = null;
  if (connected) {
    try { leagues = await yahooLeagues(); } catch (e) { err = e.message; }
  }
  return (
    <section className="section page-head" style={{ maxWidth: 640 }}>
      <h1>Connect Yahoo</h1>
      {sp.ok && !err && <p className="notice" style={{ borderColor: 'var(--good)', color: 'var(--text)' }}>Connected. Yahoo leagues will start showing up on the site. You can close this page.</p>}
      {sp.error && <p className="notice" style={{ color: 'var(--text)' }}>That didn&apos;t go through ({sp.error === 'state' ? 'the approval took too long or came from another tab' : 'Yahoo rejected the sign-in'}). Tap the button and try again.</p>}
      {connected && err ? (
        <>
          <p className="notice" style={{ color: 'var(--text)' }}>You&apos;re signed in, but Yahoo won&apos;t share fantasy data with this app yet. Yahoo says: {err.replace(/^.*"description": "([^"]+)".*$/, '$1')}</p>
          <p className="lede">Once the Yahoo app has Fantasy Sports access, tap this again.</p>
          <a className="btn big" href="/api/yahoo/login">Connect Yahoo again</a>
        </>
      ) : connected ? (
        <>
          <p className="lede">Yahoo is connected{token.connected_at ? ` since ${new Date(token.connected_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}. Nothing else to do here.</p>
          {leagues.length > 0 && (
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table>
                <thead><tr><th>Season</th><th>League</th><th className="num">Teams</th><th>Type</th><th>Key</th></tr></thead>
                <tbody>{leagues.map((l) => <tr key={l.key}><td>{l.season}</td><td>{l.name}</td><td className="num">{l.teams}</td><td>{l.scoring}{l.finished ? ', finished' : ''}</td><td className="muted">{l.key}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="lede">One-time step for the Game Warden. Sign in with the Yahoo account that&apos;s in Only Kangaroos and NE2K, tap Allow, and you&apos;ll land back here. League members never see this page.</p>
          <a className="btn big" href="/api/yahoo/login">Connect Yahoo</a>
        </>
      )}
    </section>
  );
}
