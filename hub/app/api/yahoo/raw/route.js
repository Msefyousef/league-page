import { yahoo } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';

// Read-only peek at Yahoo league data while the Only Kangaroos pages are being built.
const ALLOWED = [/^users;use_login=1\/games;game_codes=nfl\/leagues$/, /^league\/[0-9a-z.]+(\/[a-z_;=0-9,]+)*$/i, /^game\/nfl$/];

export async function GET(req) {
  const path = new URL(req.url).searchParams.get('path') || 'users;use_login=1/games;game_codes=nfl/leagues';
  if (!ALLOWED.some((r) => r.test(path))) return Response.json({ error: 'Path not allowed' }, { status: 400 });
  try {
    return Response.json(await yahoo(path, 60));
  } catch (e) {
    return Response.json({ error: e.message }, { status: 502 });
  }
}
