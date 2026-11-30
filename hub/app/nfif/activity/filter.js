'use client';
import { useEffect, useState } from 'react';

// Filters the server-rendered move cards in place: by type, by text, 25 at a time.
export default function ActivityFilter({ total }) {
  const [kind, setKind] = useState('all');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(25);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const term = q.trim().toLowerCase();
    let matched = 0;
    document.querySelectorAll('[data-tx]').forEach((el) => {
      const okKind = kind === 'all' || el.dataset.kind === kind;
      const okText = !term || el.dataset.text.includes(term);
      const ok = okKind && okText;
      if (ok) matched++;
      el.hidden = !ok || matched > limit;
    });
    setShown(matched);
  }, [kind, q, limit]);

  const tabs = [['all', 'Everything'], ['trade', 'Trades'], ['waiver', 'Waivers & adds']];
  return (
    <div className="filter-bar">
      <div className="seg" role="group" aria-label="Show">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => { setKind(k); setLimit(25); }}>
            {label}
          </button>
        ))}
      </div>
      <label className="search">
        <span className="sr">Search players or teams</span>
        <input type="search" placeholder="Search a player or team" value={q} onChange={(e) => { setQ(e.target.value); setLimit(25); }} />
      </label>
      <p className="muted small">{Math.min(shown, limit)} of {shown} moves shown{shown !== total ? ` (${total} total)` : ''}</p>
      {shown > limit && (
        <button type="button" className="btn more-btn" onClick={() => setLimit((l) => l + 25)} style={{ order: 9 }}>
          Show 25 more
        </button>
      )}
    </div>
  );
}
