import { NextResponse } from 'next/server';
import { exchangeCode, loadToken, yahooLeagues } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';

function back(q) {
  const res = NextResponse.redirect(`https://nofriendsinfantasy.com/yahoo-setup?${q}`);
  res.cookies.delete('yahoo_state');
  return res;
}

export async function GET(req) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const expected = req.cookies.get('yahoo_state')?.value;
  if (!code || !state || state !== expected) return back('error=state');
  // A working connection is never replaced, so nobody else can swap in their own Yahoo account.
  // A broken one (Yahoo refusing fantasy data) can be redone.
  if (await loadToken()) {
    const works = await yahooLeagues().then(() => true).catch(() => false);
    if (works) return back('already=1');
  }
  try {
    await exchangeCode(code);
    return back('ok=1');
  } catch {
    return back('error=token');
  }
}
