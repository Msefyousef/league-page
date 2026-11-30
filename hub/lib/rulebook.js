import fs from 'node:fs';
import path from 'node:path';

let cache = null;

// The rulebook split into sections by heading, for search and for the AI Commissioner.
export function loadRulebook() {
  if (cache) return cache;
  const md = fs.readFileSync(path.join(process.cwd(), 'content', 'rulebook.md'), 'utf8');
  const sections = [];
  let cur = null;
  for (const line of md.split('\n')) {
    const m = line.match(/^(#{2,3})\s+(.*)$/);
    if (m) {
      if (cur) sections.push(cur);
      cur = { title: m[2].replace(/\\#/g, '#').trim(), lines: [] };
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  if (cur) sections.push(cur);
  cache = {
    full: md,
    sections: sections.map((s) => ({ title: s.title, text: s.lines.join('\n').trim() })).filter((s) => s.text),
  };
  return cache;
}

const STOP = new Set('a an the is are was be to of in on for and or if can i my me we do does what when how who it that this with at by from as not no yes you your our their they get got have has'.split(' '));

export function searchRulebook(q, n = 3) {
  const terms = q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t));
  if (!terms.length) return [];
  const { sections } = loadRulebook();
  return sections
    .map((s) => {
      const hay = `${s.title} ${s.text}`.toLowerCase();
      const title = s.title.toLowerCase();
      let score = 0;
      for (const t of terms) {
        const hits = hay.split(t).length - 1;
        score += Math.min(hits, 5) + (title.includes(t) ? 4 : 0);
      }
      return { ...s, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map(({ title, text }) => ({ title, text: text.length > 900 ? text.slice(0, 900) + '…' : text }));
}
