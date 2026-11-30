'use client';
import { useState } from 'react';

const EXAMPLES = [
  'Can I start an injured player if my bench is full?',
  'How is the rookie draft order decided?',
  'What happens if I leave a lineup spot empty?',
  'How does poaching a taxi squad player work?',
  'Can the trade deadline be extended?',
];

export default function Ask() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [asked, setAsked] = useState('');

  async function ask(question) {
    const text = (question ?? q).trim();
    if (!text) return;
    setBusy(true);
    setAsked(text);
    setRes(null);
    try {
      const r = await fetch('/api/commissioner', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: text }) });
      setRes(await r.json());
    } catch {
      setRes({ error: 'Could not reach the AI Commissioner. Check your connection and try again.' });
    }
    setBusy(false);
  }

  return (
    <div className="ask">
      <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="ask-form">
        <label className="sr" htmlFor="q">Your rules question</label>
        <textarea id="q" rows={3} maxLength={500} placeholder="Ask about any rule. Example: can I trade during the Purge?" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn big" type="submit" disabled={busy || !q.trim()}>{busy ? 'Checking the rulebook…' : 'Ask the Commissioner'}</button>
      </form>

      {!res && !busy && (
        <div className="examples">
          <p className="muted small">Try one of these:</p>
          {EXAMPLES.map((e) => (
            <button key={e} type="button" className="chip-q" onClick={() => { setQ(e); ask(e); }}>{e}</button>
          ))}
        </div>
      )}

      {res && (
        <div className="answer" aria-live="polite">
          <p className="muted small">You asked: {asked}</p>
          {res.error && <p>{res.error}</p>}
          {res.answer && (
            <div className="ai-answer">
              <b>AI Commissioner</b>
              {res.answer.split('\n').filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}
              <p className="muted small">Advisory only. Final rulings come from the Game Warden and the league commissioner.</p>
            </div>
          )}
          {res.note && <p className="muted">{res.note}</p>}
          {res.matches?.length > 0 && (
            <>
              <h3>{res.answer ? 'From the rulebook' : 'Closest rulebook sections'}</h3>
              {res.matches.map((m) => (
                <details key={m.title} className="rule" open={!res.answer}>
                  <summary><b>{m.title}</b></summary>
                  <p className="rule-text">{m.text}</p>
                </details>
              ))}
            </>
          )}
          {res.matches && !res.matches.length && !res.answer && <p>Nothing in the rulebook matches that. Try other words, or ask Commissioner Khader.</p>}
        </div>
      )}
    </div>
  );
}
