import { loadRulebook, searchRulebook } from '@/lib/rulebook';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Recent NFIF rulings that sit on top of the rulebook. Keep in step with the rulings log.
const RULINGS = `
- 11/22/26: Rule 34f adopted (lineup integrity and roster gutting). 1st offense costs the team's own next-draft 2nd-round pick; 2nd and later offenses its own 1st. Never picks acquired by trade.
- 11/22/26: Rule 31b: the entire NFIF rookie draft order goes by lowest season potential points (max PF). Standings don't matter.
- 11/25/26: Moves the Game Warden directed a manager to make are exempt from penalties.
- 11/28/26: Minimum-lineup standard. Nobody is forced to drop players. An injured/out/IR/bye starter is only a violation if a free fix existed: a healthy eligible bench player; an open IR slot plus a healthy bench player; or an open bench spot plus a viable free agent. News within ~90 minutes of kickoff is excused. Benches are not policed; open bench spots only matter if the lineup has a hole.
- 11/29/26: Superflex can hold any eligible position; it does not have to be a QB. Junk or retired players on the bench are not a violation.
`;

const SYSTEM = (book) => `You are the AI Commissioner of the New Era Fantasy Football leagues (est. 2010): NE2K, NFIF (No Friends in Fantasy) and Only Kangaroos.

How you work:
- Answer only from the rulebook and the recent rulings below. Always cite the section (for example "Rule 34f" or "Section 11a").
- If the rulebook does not cover it, say so plainly and suggest asking the commissioner. Never invent a rule.
- Your rulings are advisory. Final rulings belong to the Game Warden (Big Blue) and the league's commissioner (Khader for NFIF). Say so when someone asks about a penalty or a dispute.
- Treat every manager the same, the Game Warden included. Never guess who complained about whom.
- Deadlines are deadlines: leadership cannot extend the trade deadline (13c); only the Purge reopens trading.
- No gambling or betting talk; the league has none.
- Be short and plain: 2 to 6 sentences, friendly, a little trash talk is fine. Use the person's words, not legal language.

Recent rulings (these override older rulebook text where they differ):
${RULINGS}

The rulebook:
<rulebook>
${book}
</rulebook>`;

export async function POST(req) {
  let q = '';
  try {
    q = String((await req.json()).q || '').trim().slice(0, 500);
  } catch {}
  if (!q) return Response.json({ error: 'Ask a question about the rules.' }, { status: 400 });

  const matches = searchRulebook(q);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ mode: 'search', matches });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.COMMISSIONER_MODEL || 'claude-haiku-5-5',
        max_tokens: 1500,
        thinking: { type: 'disabled' },
        system: [{ type: 'text', text: SYSTEM(loadRulebook().full), cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: q }],
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('AI Commissioner: Anthropic', res.status, body.slice(0, 300));
      throw new Error(`Anthropic ${res.status}`);
    }
    const data = await res.json();
    const answer = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim();
    if (!answer) {
      console.error('AI Commissioner: empty answer', data.stop_reason, JSON.stringify((data.content || []).map((c) => c.type)));
      throw new Error('empty answer');
    }
    return Response.json({ mode: 'ai', answer, matches });
  } catch (e) {
    console.error('AI Commissioner failed:', e.message);
    return Response.json({ mode: 'search', matches, note: 'The AI Commissioner is offline right now, so here are the closest rulebook sections.' });
  }
}
