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
    standings,
    tankOrder,
    matchups,
  };
}
