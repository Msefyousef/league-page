// Trades across every NFIF season, draft-pick ownership, and live scoring settings.
import { NFIF_ID } from './sleeper';
import { getSeasons } from './history';

const API = 'https://api.sleeper.app/v1';
async function get(path, revalidate = 3600) {
  const res = await fetch(API + path, { next: { revalidate } });
  if (!res.ok) throw new Error(`Sleeper answered ${res.status} for ${path}`);
  return res.json();
}

// Every completed trade in league history, newest first, with each side keyed by Sleeper user id.
export async function getAllTrades() {
  const leagues = await getSeasons();
  const trades = [];
  for (const league of leagues) {
    const live = league.league_id === NFIF_ID;
    const rosters = await get(`/league/${league.league_id}/rosters`, live ? 600 : 86400);
    const owner = Object.fromEntries(rosters.map((r) => [r.roster_id, r.owner_id]));
    const weeks = Array.from({ length: 18 }, (_, i) => i + 1);
    const lists = await Promise.all(
      weeks.map((w) => get(`/league/${league.league_id}/transactions/${w}`, live ? 600 : 86400).catch(() => []))
    );
    lists.forEach((list, i) => {
      for (const t of list) {
        if (t.type !== 'trade' || t.status !== 'complete') continue;
        const sides = (t.roster_ids || []).map((rid) => ({
          userId: owner[rid],
          players: Object.entries(t.adds || {}).filter(([, r]) => r === rid).map(([p]) => p),
          picks: (t.draft_picks || [])
            .filter((d) => d.owner_id === rid)
            .map((d) => ({ season: d.season, round: d.round, from: owner[d.roster_id] })),
          faab: (t.waiver_budget || []).filter((b) => b.receiver === rid).reduce((s, b) => s + b.amount, 0),
        }));
        trades.push({ id: t.transaction_id, season: league.season, week: i + 1, time: t.status_updated || t.created, sides });
      }
    });
  }
  const seen = new Set();
  return trades
    .filter((t) => (seen.has(t.id) ? false : seen.add(t.id)))
    .sort((a, b) => b.time - a.time);
}

// Who owns each upcoming rookie pick after trades.
export async function getPickBoard() {
  const [league, rosters, users, traded] = await Promise.all([
    get(`/league/${NFIF_ID}`, 600),
    get(`/league/${NFIF_ID}/rosters`, 600),
    get(`/league/${NFIF_ID}/users`, 600),
    get(`/league/${NFIF_ID}/traded_picks`, 600).catch(() => []),
  ]);
  const rounds = league.settings?.draft_rounds || 3;
  const first = Number(league.season) + (league.status === 'pre_draft' ? 0 : 1);
  const seasons = [String(first), String(first + 1)];
  const team = {};
  for (const r of rosters) {
    const u = users.find((x) => x.user_id === r.owner_id) || {};
    team[r.roster_id] = {
      rosterId: r.roster_id,
      userId: r.owner_id,
      name: u.metadata?.team_name || u.display_name || `Team ${r.roster_id}`,
      owner: u.display_name,
      maxPf: (r.settings?.ppts || 0) + (r.settings?.ppts_decimal || 0) / 100,
    };
  }
  const board = {};
  for (const s of seasons) {
    board[s] = {};
    for (const r of rosters) {
      board[s][r.roster_id] = {};
      for (let rd = 1; rd <= rounds; rd++) board[s][r.roster_id][rd] = r.roster_id;
    }
  }
  for (const p of traded) {
    if (board[p.season]?.[p.roster_id]) board[p.season][p.roster_id][p.round] = p.owner_id;
  }
  return { seasons, rounds, team, board };
}

// Live scoring settings, grouped and labeled.
const LABELS = {
  pass_yd: 'Passing yard', pass_td: 'Passing TD', pass_int: 'Interception thrown', pass_2pt: 'Passing 2-pt',
  rush_yd: 'Rushing yard', rush_td: 'Rushing TD', rush_2pt: 'Rushing 2-pt',
  rec: 'Reception', rec_yd: 'Receiving yard', rec_td: 'Receiving TD', rec_2pt: 'Receiving 2-pt',
  bonus_rec_te: 'TE reception bonus', fum_lost: 'Fumble lost', fum_rec_td: 'Fumble recovery TD',
  idp_tkl_solo: 'Solo tackle', idp_tkl_ast: 'Assisted tackle', idp_tkl_loss: 'Tackle for loss', idp_sack: 'Sack',
  idp_qb_hit: 'QB hit', idp_int: 'Interception', idp_ff: 'Forced fumble', idp_fum_rec: 'Fumble recovery',
  idp_pass_def: 'Pass defended', idp_def_td: 'Defensive TD', idp_safe: 'Safety', idp_blk_kick: 'Blocked kick',
  def_td: 'Defensive TD', def_st_td: 'Special teams TD', sack: 'Sack', int: 'Interception', ff: 'Forced fumble',
  fum_rec: 'Fumble recovery', safe: 'Safety', blk_kick: 'Blocked kick',
  pts_allow_0: '0 points allowed', pts_allow_1_6: '1-6 points allowed', pts_allow_7_13: '7-13 points allowed',
  pts_allow_14_20: '14-20 points allowed', pts_allow_21_27: '21-27 points allowed', pts_allow_28_34: '28-34 points allowed',
  pts_allow_35p: '35+ points allowed', fgm: 'Field goal made', fgmiss: 'Field goal missed', xpm: 'Extra point made', xpmiss: 'Extra point missed',
};
const pretty = (k) => LABELS[k] || k.replace(/_/g, ' ').replace(/\b(idp|def|st)\b/g, (m) => m.toUpperCase()).replace(/^./, (c) => c.toUpperCase());

export async function getScoring() {
  const league = await get(`/league/${NFIF_ID}`, 3600);
  const s = league.scoring_settings || {};
  const groups = { Passing: [], Rushing: [], Receiving: [], 'Defensive players (IDP)': [], 'Team defense': [], Kicking: [], Other: [] };
  for (const [k, v] of Object.entries(s)) {
    if (!v) continue;
    const row = { key: k, label: pretty(k), pts: v };
    if (k.startsWith('pass')) groups.Passing.push(row);
    else if (k.startsWith('rush')) groups.Rushing.push(row);
    else if (k.startsWith('rec') || k.startsWith('bonus_rec')) groups.Receiving.push(row);
    else if (k.startsWith('idp')) groups['Defensive players (IDP)'].push(row);
    else if (/^(def|pts_allow|yds_allow|sack|int|ff|fum_rec|safe|blk_kick)/.test(k)) groups['Team defense'].push(row);
    else if (/^(fg|xp)/.test(k)) groups.Kicking.push(row);
    else groups.Other.push(row);
  }
  return { season: league.season, groups: Object.entries(groups).filter(([, rows]) => rows.length) };
}
