// Yahoo Fantasy connection: one-time approval by the Game Warden, then the site refreshes access on its own.
import { get, put } from '@vercel/blob';

export const REDIRECT_URI = 'https://nofriendsinfantasy.com/api/yahoo/callback';
// v2: tokens issued with the fantasy read scope. The first token (no scope) is ignored.
const TOKEN_PATH = 'yahoo/token-v2.json';

export const clientId = () => process.env.YAHOO_CLIENT_ID || process.env.Yahoo_Client_ID || '';
const clientSecret = () => process.env.YAHOO_CLIENT_SECRET || process.env.Yahoo_Client_Secret || '';

export function authUrl(state) {
  const p = new URLSearchParams({ client_id: clientId(), redirect_uri: REDIRECT_URI, response_type: 'code', scope: 'fspt-r', state, language: 'en-us' });
  return `https://api.login.yahoo.com/oauth2/request_auth?${p}`;
}

async function tokenRequest(params) {
  const basic = Buffer.from(`${clientId()}:${clientSecret()}`).toString('base64');
  const res = await fetch('https://api.login.yahoo.com/oauth2/get_token', {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ redirect_uri: REDIRECT_URI, ...params }),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`Yahoo token request failed (${res.status}${data.error ? `: ${data.error}` : ''})`);
  return data;
}

export async function loadToken() {
  try {
    const r = await get(TOKEN_PATH, { access: 'private', useCache: false });
    if (r?.statusCode !== 200) return null;
    return JSON.parse(await new Response(r.stream).text());
  } catch {
    return null;
  }
}

async function saveToken(t) {
  await put(TOKEN_PATH, JSON.stringify(t), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
}

export async function exchangeCode(code) {
  const d = await tokenRequest({ grant_type: 'authorization_code', code });
  const t = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in - 120) * 1000, guid: d.xoauth_yahoo_guid || null, connected_at: Date.now() };
  await saveToken(t);
  return t;
}

async function accessToken() {
  let t = await loadToken();
  if (!t) throw new Error('Yahoo is not connected yet');
  if (Date.now() < t.expires_at) return t.access_token;
  const d = await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh_token });
  t = { ...t, access_token: d.access_token, refresh_token: d.refresh_token || t.refresh_token, expires_at: Date.now() + (d.expires_in - 120) * 1000 };
  await saveToken(t);
  return t.access_token;
}

// Raw Yahoo Fantasy API call, JSON format. `path` is everything after /fantasy/v2/.
export async function yahoo(path, revalidate = 600) {
  const token = await accessToken();
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`https://fantasysports.yahooapis.com/fantasy/v2/${path}${sep}format=json`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
  });
  if (!res.ok) {
    const body = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240);
    throw new Error(`Yahoo answered ${res.status}: ${body}`);
  }
  return res.json();
}

// Yahoo wraps objects as arrays of single-key objects; merge them into one plain object.
export function flat(x) {
  if (!Array.isArray(x)) return x;
  const out = {};
  for (const part of x.flat()) if (part && typeof part === 'object' && !Array.isArray(part)) Object.assign(out, part);
  return out;
}

// Yahoo "collections" are objects keyed "0","1",... plus "count".
export function list(coll, key) {
  if (!coll) return [];
  return Object.keys(coll).filter((k) => k !== 'count').map((k) => coll[k][key]);
}

// Every NFL league on the connected Yahoo account, newest season first.
export async function yahooLeagues() {
  const j = await yahoo('users;use_login=1/games;game_codes=nfl/leagues', 3600);
  const games = j.fantasy_content.users['0'].user[1].games;
  const out = [];
  for (const k of Object.keys(games).filter((x) => x !== 'count')) {
    const g = games[k].game;
    const info = Array.isArray(g) ? g[0] : g;
    const ls = Array.isArray(g) && g[1] ? g[1].leagues : null;
    if (!ls) continue;
    for (const lk of Object.keys(ls).filter((x) => x !== 'count')) {
      const l = ls[lk].league[0];
      out.push({ season: info.season, key: l.league_key, name: l.name, teams: l.num_teams, scoring: l.scoring_type, finished: !!l.is_finished, week: l.current_week, url: l.url, renew: l.renew || null });
    }
  }
  return out.sort((a, b) => Number(b.season) - Number(a.season));
}
