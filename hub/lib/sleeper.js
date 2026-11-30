const API = 'https://api.sleeper.app/v1';
export const NFIF_ID = '1312083874368458752';

async function get(path, revalidate = 300) {
  const res = await fetch(API + path, { next: { revalidate } });
  if (!res.ok) throw new Error(`Sleeper answered ${res.status} for ${path}`);
  return res.json();
}

const num = (whole, dec) => (whole || 0) + (dec || 0) / 100;

export async function getNfif() {
  const [state, league, users, rosters] = await Promise.all([
    get('/state/nfl', 600),
    get(`/league/${NFIF_ID}`),
    get(`/league/${NFIF_ID}/users`),
    get(`/league/${NFIF_ID}/rosters`),
  ]);

  const week = Math.max(1, Math.min(state.week || 1, 18));
  const matchupsRaw = await get(`/league/${NFIF_ID}/matchups/${week}`, 120).catch(() => []);

  const teams = rosters.map((r) => {
    const u = users.find((x) => x.user_id === r.owner_id) || {};
    const s = r.settings || {};
    return {
      rosterId: r.roster_id,
      userId: r.owner_id,
      owner: u.display_name || 'Open team',
      team: u.metadata?.team_name || u.display_name || `Team ${r.roster_id}`,
      avatar: u.avatar ? `https://sleepercdn.com/avatars/thumbs/${u.avatar}` : null,
      wins: s.wins || 0,
      losses: s.losses || 0,
      ties: s.ties || 0,
      pf: num(s.fpts, s.fpts_decimal),
      pa: num(s.fpts_against, s.fpts_against_decimal),
      maxPf: num(s.ppts, s.ppts_decimal),
      streak: r.metadata?.streak || '',
    };
  });

  const standings = [...teams].sort((a, b) => b.wins - a.wins || b.pf - a.pf);
  // Rule 31b: the whole rookie draft order goes by lowest potential points.
  const tankOrder = [...teams].sort((a, b) => a.maxPf - b.maxPf);

  const byId = Object.fromEntries(teams.map((t) => [t.rosterId, t]));
  const groups = {};
  for (const m of matchupsRaw) {
    if (!m.matchup_id) continue;
    (groups[m.matchup_id] ||= []).push({ team: byId[m.roster_id], points: m.points || 0 });
  }
  const matchups = Object.values(groups).filter((g) => g.length === 2);

  return {
    season: state.season,
    seasonType: state.season_type,
    week,
    leagueName: league.name,
    tradeDeadline: league.settings?.trade_deadline,
    playoffTeams: league.settings?.playoff_teams || 6,
    standings,
    tankOrder,
    matchups,
  };
}

// ---------- players, transactions, rosters, drafts ----------

let playersCache = null;
let playersAt = 0;
export async function getPlayers() {
  if (playersCache && Date.now() - playersAt < 6 * 3600 * 1000) return playersCache;
  // ~5MB: too big for the fetch cache, so keep a trimmed copy in memory per server instance.
  const res = await fetch(API + '/players/nfl', { cache: 'no-store' });
  if (!res.ok) throw new Error(`Sleeper answered ${res.status} for players`);
  const all = await res.json();
  const slim = {};
  for (const [id, p] of Object.entries(all)) {
    slim[id] = {
      name: p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ') || (p.team ? `${p.team} D/ST` : id),
      pos: p.position || (p.fantasy_positions || [])[0] || '',
      team: p.team || 'FA',
      age: p.age || null,
      inj: p.injury_status || null,
    };
  }
  playersCache = slim;
  playersAt = Date.now();
  return slim;
}

export async function getTransactions(weeksBack = 3) {
  const [state, users, rosters] = await Promise.all([
    get('/state/nfl', 600),
    get(`/league/${NFIF_ID}/users`),
    get(`/league/${NFIF_ID}/rosters`),
  ]);
  const week = Math.max(1, Math.min(state.week || 1, 18));
  const weeks = [];
  for (let w = week; w >= Math.max(1, week - weeksBack); w--) weeks.push(w);
  const lists = await Promise.all(weeks.map((w) => get(`/league/${NFIF_ID}/transactions/${w}`, 300).catch(() => [])));
  const owner = {};
  for (const r of rosters) {
    const u = users.find((x) => x.user_id === r.owner_id) || {};
    owner[r.roster_id] = {
      name: u.metadata?.team_name || u.display_name || `Team ${r.roster_id}`,
      user: u.display_name,
      avatar: u.avatar ? `https://sleepercdn.com/avatars/thumbs/${u.avatar}` : null,
    };
  }
  const tx = lists
    .flat()
    .filter((t) => t.status === 'complete')
    .sort((a, b) => (b.status_updated || b.created) - (a.status_updated || a.created));
  return { tx, owner };
}

export async function getRosters() {
  const [users, rosters, league] = await Promise.all([
    get(`/league/${NFIF_ID}/users`),
    get(`/league/${NFIF_ID}/rosters`),
    get(`/league/${NFIF_ID}`),
  ]);
  return rosters.map((r) => {
    const u = users.find((x) => x.user_id === r.owner_id) || {};
    return {
      rosterId: r.roster_id,
      userId: r.owner_id,
      team: u.metadata?.team_name || u.display_name || `Team ${r.roster_id}`,
      owner: u.display_name,
      avatar: u.avatar ? `https://sleepercdn.com/avatars/thumbs/${u.avatar}` : null,
      players: r.players || [],
      starters: r.starters || [],
      ir: r.reserve || [],
      taxi: r.taxi || [],
      record: `${r.settings?.wins || 0}-${r.settings?.losses || 0}`,
      slots: league.roster_positions,
    };
  });
}

export async function getDrafts() {
  // Every draft across the league chain, newest first.
  const drafts = [];
  let id = NFIF_ID;
  while (id && id !== '0') {
    const league = await get(`/league/${id}`, 86400);
    const list = await get(`/league/${id}/drafts`, 86400).catch(() => []);
    const users = await get(`/league/${id}/users`, 86400).catch(() => []);
    for (const d of list) drafts.push({ ...d, users });
    id = league.previous_league_id;
  }
  const withPicks = await Promise.all(
    drafts
      .filter((d) => d.status === 'complete')
      .map(async (d) => ({ ...d, picks: await get(`/draft/${d.draft_id}/picks`, 86400).catch(() => []) }))
  );
  return withPicks.sort((a, b) => Number(b.season) - Number(a.season) || (b.start_time || 0) - (a.start_time || 0));
}

export async function getWeek(weekIn) {
  const [state, league, users, rosters] = await Promise.all([
    get('/state/nfl', 600),
    get(`/league/${NFIF_ID}`),
    get(`/league/${NFIF_ID}/users`),
    get(`/league/${NFIF_ID}/rosters`),
  ]);
  const current = Math.max(1, Math.min(state.week || 1, 18));
  const week = Math.max(1, Math.min(Number(weekIn) || current, 18));
  const rows = await get(`/league/${NFIF_ID}/matchups/${week}`, week >= current ? 120 : 86400).catch(() => []);
  const team = {};
  for (const r of rosters) {
    const u = users.find((x) => x.user_id === r.owner_id) || {};
    team[r.roster_id] = {
      rosterId: r.roster_id,
      userId: r.owner_id,
      team: u.metadata?.team_name || u.display_name || `Team ${r.roster_id}`,
      owner: u.display_name,
      avatar: u.avatar ? `https://sleepercdn.com/avatars/thumbs/${u.avatar}` : null,
    };
  }
  const groups = {};
  for (const m of rows) {
    if (!m.matchup_id) continue;
    (groups[m.matchup_id] ||= []).push({
      team: team[m.roster_id],
      points: m.points || 0,
      starters: (m.starters || []).map((id, i) => ({ id, pts: (m.starters_points || [])[i] || 0 })),
      bench: (m.players || []).filter((p) => !(m.starters || []).includes(p)).map((id) => ({ id, pts: m.players_points?.[id] || 0 })),
    });
  }
  let bracket = [];
  const pStart = league.settings?.playoff_week_start || 15;
  if (week >= pStart) bracket = await get(`/league/${NFIF_ID}/winners_bracket`, 300).catch(() => []);
  return {
    week,
    current,
    lastScored: league.settings?.last_scored_leg || 0,
    pStart,
    slots: league.roster_positions.filter((s) => s !== 'BN'),
    matchups: Object.values(groups).filter((g) => g.length === 2),
    bracket,
    team,
  };
}
