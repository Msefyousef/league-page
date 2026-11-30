import { NextResponse } from 'next/server';
import { authUrl, clientId, loadToken, yahooLeagues } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!clientId()) return new Response('Yahoo keys are missing in Vercel.', { status: 500 });
  if ((await loadToken()) && (await yahooLeagues().then(() => true).catch(() => false))) return NextResponse.redirect('https://nofriendsinfantasy.com/yahoo-setup?already=1');
  const state = crypto.randomUUID();
  const res = NextResponse.redirect(authUrl(state));
  res.cookies.set('yahoo_state', state, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 600, path: '/' });
  return res;
}
