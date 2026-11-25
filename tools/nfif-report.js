// NFIF AI Commissioner report. Run: MODE=teams node tools/nfif-report.js | MODE=moves LO=<week> HI=<week> node tools/nfif-report.js
// Needs network access to api.sleeper.app only.
const L='1312083874368458752', B='https://api.sleeper.app/v1';
const g=async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error(u+' '+r.status);return r.json()};
(async()=>{
const st=await g(B+'/state/nfl'); const lg=await g(B+'/league/'+L);
const users=await g(B+'/league/'+L+'/users'); const rosters=await g(B+'/league/'+L+'/rosters');
const P=await g(B+'/players/nfl');
const nm=id=>{if(!id||id==='0')return 'EMPTY';const p=P[id];return p?`${p.first_name} ${p.last_name} (${p.position} ${p.team||'FA'})`:id};
const un={};users.forEach(u=>un[u.user_id]=u.display_name);
const own={};rosters.forEach(r=>own[r.roster_id]=un[r.owner_id]||r.owner_id);
const slots=lg.roster_positions.filter(s=>!['BN','IR','TAXI'].includes(s));
const elig={FLEX:['RB','WR','TE'],SUPER_FLEX:['QB','RB','WR','TE'],REC_FLEX:['WR','TE'],WRRB_FLEX:['RB','WR'],IDP_FLEX:['DL','LB','DB']};
const ok=(pid,s)=>{const p=P[pid];const fp=p?(p.fantasy_positions||[p.position]):(isNaN(pid)?['DEF']:[]);return (elig[s]||[s]).some(x=>fp.includes(x))};
const order=[...slots].sort((a,b)=>(elig[a]||[a]).length-(elig[b]||[b]).length);
const optimal=(pts)=>{const used=new Set();let tot=0;for(const s of order){let best=null,bp=-1;for(const[pid,v]of Object.entries(pts)){if(used.has(pid)||!ok(pid,s))continue;if(v>bp){bp=v;best=pid}}if(best){used.add(best);tot+=bp}}return tot};
const last=st.week-1; const ppts={},fpts={},rec={},bench={};
const pointsByPlayer={};
for(let w=1;w<=last;w++){const ms=await g(B+`/league/${L}/matchups/${w}`);
 const byM={};ms.forEach(m=>{(byM[m.matchup_id]=byM[m.matchup_id]||[]).push(m)});
 for(const m of ms){const r=m.roster_id;const opt=optimal(m.players_points||{});ppts[r]=(ppts[r]||0)+opt;fpts[r]=(fpts[r]||0)+m.points;
  for(const[pid,v]of Object.entries(m.players_points||{}))(pointsByPlayer[pid]=pointsByPlayer[pid]||[]).push([w,v]);
  if(w>=last-1){(bench[r]=bench[r]||[]).push({w,pts:+m.points.toFixed(1),opt:+opt.toFixed(1),left:+(opt-m.points).toFixed(1),empty:m.starters.filter(s=>s==='0').length,
   zeroStarters:m.starters.filter((s,i)=>s!=='0'&&(m.starters_points||[])[i]===0).map(nm)})}}
 for(const[k,arr]of Object.entries(byM)){if(arr.length===2){const[a,b]=arr;const wa=a.points>b.points;rec[a.roster_id]=rec[a.roster_id]||[0,0];rec[b.roster_id]=rec[b.roster_id]||[0,0];rec[a.roster_id][wa?0:1]++;rec[b.roster_id][wa?1:0]++}}}
const avg=pid=>{const a=(pointsByPlayer[pid]||[]).filter(x=>x[1]>0);return a.length?+(a.reduce((s,x)=>s+x[1],0)/a.length).toFixed(1):0};
const moves=[];for(let w=Math.max(1,last-2);w<=st.week;w++){const tx=await g(B+`/league/${L}/transactions/${w}`);
 for(const t of tx){if(t.status!=='complete')continue;const d=new Date(t.status_updated||t.created).toISOString().slice(0,16);
  moves.push({w,when:d,type:t.type,teams:t.roster_ids.map(r=>own[r]),
   adds:Object.entries(t.adds||{}).map(([p,r])=>`${own[r]} + ${nm(p)} [avg ${avg(p)}]`),
   drops:Object.entries(t.drops||{}).map(([p,r])=>`${own[r]} - ${nm(p)} [avg ${avg(p)}]`),
   picks:(t.draft_picks||[]).map(x=>`${x.season} R${x.round} (orig ${own[x.roster_id]}) -> ${own[x.owner_id]}`)})}}
const teams=rosters.map(r=>({team:own[r.roster_id],rid:r.roster_id,rec:(rec[r.roster_id]||[0,0]).join('-'),pf:+(fpts[r.roster_id]||0).toFixed(1),
 maxpf_calc:+(ppts[r.roster_id]||0).toFixed(1),maxpf_sleeper:(r.settings.ppts||0)+(r.settings.ppts_decimal||0)/100,players:(r.players||[]).length,
 ir:(r.reserve||[]).map(nm),recent:bench[r.roster_id]})).sort((a,b)=>a.maxpf_sleeper-b.maxpf_sleeper);
const MODE=process.env.MODE;
if(MODE==='teams'){teams.forEach(t=>console.log([t.team,t.rec,'PF'+t.pf,'MAX'+t.maxpf_sleeper,'n'+t.players].join('|')+' || '+(t.recent||[]).map(x=>`W${x.w}:${x.pts}/${x.opt} left${x.left} empty${x.empty} zero[${x.zeroStarters.map(z=>z.split(' (')[0]).join(',')}]`).join(' ; ')))}
else{const lo=+process.env.LO,hi=+process.env.HI;moves.filter(m=>m.w>=lo&&m.w<=hi).forEach(m=>console.log(`W${m.w} ${m.when} ${m.type} ${m.adds.join('; ')} ${m.drops.join('; ')} ${m.picks.join('; ')}`.replace(/ \((\w+) (\w+)\)/g,'($1)')))}
})().catch(e=>console.log('ERR',e.message));
