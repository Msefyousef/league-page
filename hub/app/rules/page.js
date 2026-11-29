import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

export const metadata = { title: 'Rulebook' };

const slug = (s) =>
  s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function load() {
  const md = fs.readFileSync(path.join(process.cwd(), 'content', 'rulebook.md'), 'utf8');
  // Drop the doc's own title and directory; the page supplies those.
  const body = md.replace(/^# .*$/m, '');
  let html = marked.parse(body, { gfm: true });
  const toc = [];
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, inner) => {
    const id = slug(inner);
    const label = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\\#/g, '#');
    if (/^\d+\./.test(label)) toc.push({ id, label: label.split(/\s*\(/)[0] });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  html = html.replace(/<h3>(.*?)<\/h3>/g, (_, inner) => `<h3 id="${slug(inner)}">${inner}</h3>`);
  return { html, toc };
}

export default function Rules() {
  const { html, toc } = load();
  return (
    <>
      <section className="section">
        <h1>The Rulebook</h1>
        <p className="lede">
          The official New Era handbook. The AI Commissioner answers from this text and always cites the section.
          Its rulings are advisory; the Game Warden and the commissioners have the final say.
        </p>
        <nav className="toc" aria-label="Rulebook sections">
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`}>{t.label}</a>
          ))}
        </nav>
      </section>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
