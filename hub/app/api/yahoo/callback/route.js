import { NextResponse } from 'next/server';
import { exchangeCode, loadToken } from '@/lib/yahoo';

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
  // Only the first approval is kept, so nobody else can swap in their own Yahoo account later.
  if (await loadToken()) return back('already=1');
  try {
    await exchangeCode(code);
    return back('ok=1');
  } catch {
    return back('error=token');
  }
}
