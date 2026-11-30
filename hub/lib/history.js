// NFIF history engine: walks every season through Sleeper's previous_league_id chain
// and turns matchups, brackets and rosters into games, champions, records and rivalries.
import { NFIF_ID } from './sleeper';

const API = 'https://api.sleeper.app/v1';

async function get(path, revalidate = 3600) {
  const res = await fetch(API + path, { next: { revalidate } });
  if (!res.ok) throw new Error(`Sleeper answered ${res.status} for ${path}`);
  return res.json();
}

const pts = (whole, dec) => (whole || 0) + (dec || 0) / 100;
const round1 = (n) => Math.round(n * 10) / 10;

export async function getSeasons() {
  const seasons = [];
  let id = NFIF_ID;
  while (id && id !== '0') {
    const league = await get(`/league/${id}`, id === NFIF_ID ? 300 : 86400);
    seasons.push(league);
    id = league.previous_league_id;
  }
  return seasons; // newest first
}

export async function getHistory() {
  const leagues = await getSeasons();
  const managers = {}; // user_id -> { id, name, avatar, team }
  const seasons = [];
  const games = [];

  for (const league of leagues) {
    const live = league.league_id === NFIF_ID;
    const ttl = live ? 300 : 86400;
    const [users, rosters, wb] = await Promise.all([
      get(`/league/${league.league_id}/users`, ttl),
      get(`/league/${league.league_id}/rosters`, ttl),
      get(`/league/${league.league_id}/winners_bracket`, ttl).catch(() => []),
    ]);

    // NFIF's first real season was 2025. Sleeper keeps a 2024 league only because the
    // startup draft happened in December 2024, so skip any finished season with no playoff bracket.
    const seeded = Array.isArray(wb) && wb.some((m) => m.t1 && m.t2);
    if (league.status === 'complete' && !seeded) continue;

    for (const u of users) {
      if (!managers[u.user_id]) {
        managers[u.user_id] = {
          id: u.user_id,
          name: u.display_name,
          team: u.metadata?.team_name || u.display_name,
          avatar: u.avatar ? `https://sleepercdn.com/avatars/thumbs/${u.avatar}` : null,
        };
      }
    }

    const rosterOwner = Object.fromEntries(rosters.map((r) => [r.roster_id, r.owner_id]));
    const pStart = league.settings?.playoff_week_start || 15;
    const lastWeek = league.status === 'complete' ? Math.min(league.settings?.last_scored_leg || 17, 18) : league.settings?.last_scored_leg || 0;
    const season = league.season;

    // Winners bracket: round r is played in week pStart + r - 1.
    const bracketPairs = new Set();
    const bracketSeeded = Array.isArray(wb) && wb.some((m) => m.t1 && m.t2);
    for (const m of Array.isArray(wb) ? wb : []) {
      if (m.t1 && m.t2) bracketPairs.add(`${pStart + m.r - 1}:${Math.min(m.t1, m.t2)}-${Math.max(m.t1, m.t2)}`);
    }
    const final = Array.isArray(wb) ? wb.find((m) => m.p === 1 && m.w) : null;
    const third = Array.isArray(wb) ? wb.find((m) => m.p === 3 && m.w) : null;

    const standings = rosters
      .map((r) => ({
        userId: r.owner_id,
        rosterId: r.roster_id,
        wins: r.settings?.wins || 0,
        losses: r.settings?.losses || 0,
        ties: r.settings?.ties || 0,
        pf: pts(r.settings?.fpts, r.settings?.fpts_decimal),
        maxPf: pts(r.settings?.ppts, r.settings?.ppts_decimal),
      }))
      .sort((a, b) => b.wins - a.wins || b.pf - a.pf);

    seasons.push({
      season,
      leagueId: league.league_id,
      status: league.status,
      champion: final ? rosterOwner[final.w] : null,
      runnerUp: final ? rosterOwner[final.l] : null,
      third: third ? rosterOwner[third.w] : null,
      standings,
      lastWeek,
      playoffStart: pStart,
    });

    const weeks = Array.from({ length: lastWeek }, (_, i) => i + 1);
    const weekly = await Promise.all(
      weeks.map((w) => get(`/league/${league.league_id}/matchups/${w}`, live && w >= lastWeek - 1 ? 300 : 86400).catch(() => []))
    );
    weekly.forEach((rows, i) => {
      const week = i + 1;
      const groups = {};
      for (const m of rows) if (m.matchup_id) (groups[m.matchup_id] ||= []).push(m);
      for (const pair of Object.values(groups)) {
        if (pair.length !== 2) continue;
        const [a, b] = pair;
        if (!a.points && !b.points) continue; // unplayed
        const key = `${week}:${Math.min(a.roster_id, b.roster_id)}-${Math.max(a.roster_id, b.roster_id)}`;
        // A season whose bracket never got teams (the 2024 startup year) only played exhibition weeks.
        const kind = week < pStart ? 'regular' : !bracketSeeded ? 'exhibition' : bracketPairs.has(key) ? 'playoff' : 'consolation';
        games.push({
          season,
          week,
          kind,
          a: { id: rosterOwner[a.roster_id], pts: round1(a.points || 0) },
          b: { id: rosterOwner[b.roster_id], pts: round1(b.points || 0) },
        });
      }
    });
  }

  return { managers, seasons, games };
}

// ---------- derived views ----------

export function careerTable({ managers, seasons, games }) {
  const t = {};
  const row = (id) => (t[id] ||= { id, w: 0, l: 0, tie: 0, pf: 0, pw: 0, pl: 0, titles: 0, finals: 0, seasons: 0, best: 0 });
  for (const g of games) {
    for (const [me, op] of [[g.a, g.b], [g.b, g.a]]) {
      if (!me.id) continue;
      const r = row(me.id);
      if (g.kind === 'regular') {
        r.pf += me.pts;
        if (me.pts > op.pts) r.w++;
        else if (me.pts < op.pts) r.l++;
        else r.tie++;
      } else if (g.kind === 'playoff') {
        if (me.pts > op.pts) r.pw++;
        else if (me.pts < op.pts) r.pl++;
      }
      r.best = Math.max(r.best, me.pts);
    }
  }
  for (const s of seasons) {
    for (const st of s.standings) if (st.userId) row(st.userId).seasons++;
    if (s.champion) row(s.champion).titles++;
    if (s.runnerUp) row(s.runnerUp).finals++;
    if (s.champion) row(s.champion).finals++;
  }
  return Object.values(t)
    .filter((r) => managers[r.id])
    .sort((a, b) => b.titles - a.titles || b.w - a.w || b.pf - a.pf);
}

export function records({ games: all }) {
  const games = all.filter((g) => g.kind !== 'exhibition');
  const sides = games.flatMap((g) => [
    { ...g, me: g.a, op: g.b },
    { ...g, me: g.b, op: g.a },
  ]);
  const top = (arr, fn, n = 5) => [...arr].sort(fn).slice(0, n);
  return {
    highest: top(sides, (x, y) => y.me.pts - x.me.pts),
    lowest: top(sides.filter((s) => s.me.pts > 0), (x, y) => x.me.pts - y.me.pts),
    blowouts: top(games, (x, y) => Math.abs(y.a.pts - y.b.pts) - Math.abs(x.a.pts - x.b.pts)),
    closest: top(games.filter((g) => g.a.pts !== g.b.pts), (x, y) => Math.abs(x.a.pts - x.b.pts) - Math.abs(y.a.pts - y.b.pts)),
    shootouts: top(games, (x, y) => y.a.pts + y.b.pts - (x.a.pts + x.b.pts)),
  };
}

export function rivalry({ games }, idA, idB) {
  const list = games
    .filter((g) => (g.a.id === idA && g.b.id === idB) || (g.a.id === idB && g.b.id === idA))
    .map((g) => {
      const a = g.a.id === idA ? g.a : g.b;
      const b = g.a.id === idA ? g.b : g.a;
      return { season: g.season, week: g.week, kind: g.kind, aPts: a.pts, bPts: b.pts, margin: round1(a.pts - b.pts) };
    })
    .sort((x, y) => Number(x.season) - Number(y.season) || x.week - y.week);

  const aw = list.filter((g) => g.margin > 0).length;
  const bw = list.filter((g) => g.margin < 0).length;
  const ties = list.length - aw - bw;
  const aPts = round1(list.reduce((s, g) => s + g.aPts, 0));
  const bPts = round1(list.reduce((s, g) => s + g.bPts, 0));

  let streak = { who: null, n: 0 };
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i].margin > 0 ? 'a' : list[i].margin < 0 ? 'b' : 't';
    if (streak.n === 0) streak = { who: w, n: 1 };
    else if (w === streak.who) streak.n++;
    else break;
  }

  const byMargin = [...list].sort((x, y) => Math.abs(y.margin) - Math.abs(x.margin));
  const closest = [...list].filter((g) => g.margin !== 0).sort((x, y) => Math.abs(x.margin) - Math.abs(y.margin))[0];
  const highestCombined = [...list].sort((x, y) => y.aPts + y.bPts - (x.aPts + x.bPts))[0];
  const playoffs = list.filter((g) => g.kind === 'playoff');

  return { list, aw, bw, ties, aPts, bPts, streak, biggest: byMargin[0], closest, highestCombined, playoffs };
}
