/* AlliScout · Assistent fuer den Annahme-Standard */
/* ---------- Assistent: Annahme-Standard je Läufer (allgemein oder je Team, 5-1 und 6-2) ---------- */
const hasRf=t=>['rf','rf62'].some(f=>t[f]&&Object.values(t[f]).some(o=>Object.keys(o).length))||Object.values(t.rfn||{}).some(m=>Object.values(m).some(o=>Object.keys(o).length));
/* Grundaufstellung eines Teams: aus dem Setup, sonst aus dem letzten Spiel, sonst aus dem Kader */
function wzBase(tid){const u=UI.su;if(u&&tab=='setup')for(const k of['H','A']){if((k=='H'?u.h:u.a)==tid){const lu=k=='H'?u.lh:u.la,st=k=='H'?u.sh:u.sa;if(st&&lu.slice(1).every(n=>n))return{lu:lu.slice(),st,s2:u.s2&&u.s2[k]}}}
 const g=[...S.games].reverse().find(g=>g.h==tid||g.a==tid);if(g){const k=g.h==tid?'H':'A',lu=(startLU(g)[k]||[]).slice(),st=(g.sst||g.st)[k];const t=T(tid),isL=n=>t.players.some(p=>p.n==n&&p.pos=='L');lu.forEach((n,i)=>{if(i&&isL(n)){const mb=t.players.find(p=>p.pos=='MB'&&!lu.includes(p.n));lu[i]=mb?mb.n:0}});if(lu.includes(st))return{lu,st,s2:g.s2&&g.s2[k]}}
 const lu=defLU(tid),t=T(tid),s=t&&t.players.filter(p=>p.pos=='S').map(p=>p.n).find(n=>lu.includes(n));return{lu,st:s||lu[1],s2:0}}
function wzG(){const w=UI.wz,sz=[1,6,5,4,3,2][w.r];let lu=[0,1,2,3,4,5,6],st=sz,s2=w.m=='62'?lu[[1,6,5,4,3,2][(w.r+3)%6]]:0;
 if(w.t){const b=wzBase(w.t);lu=b.lu;st=b.st;for(let i=0;i<6&&lu.indexOf(st)!=sz;i++)lu=rotate(lu);
  const opp3=lu[[1,6,5,4,3,2][(w.r+3)%6]];s2=w.m=='62'?opp3:0}
 return{h:w.t||'_wz',a:'_wz',lu:{H:lu,A:[0,0,0,0,0,0,0]},st:{H:w.t?st:lu[sz]},s2:s2?{H:s2}:{},rot:{H:w.r,A:0},srv:'A',ph:'S',lib:{}}}
/* Libero in der Annahme: aus dem Setup, sonst vom Team gemerkt, sonst aus dem letzten Spiel oder Kader */
function wzPlan(tm){const u=UI.su;if(u&&tab=='setup')for(const k of['H','A'])if((k=='H'?u.h:u.a)==tm.id){const P=suPlan(u,k);return{n:P.a,sa:P.sa}}
 if(tm.lp&&(tm.lp.a||tm.lp.d))return{n:tm.lp.a,sa:tm.lp.sa||[2,5]};
 const g=[...S.games].reverse().find(g=>g.h==tm.id||g.a==tm.id);if(g){const P=libPlan(g,g.h==tm.id?'H':'A');if(tm.players.some(p=>p.n==P.a))return{n:P.a,sa:P.sa}}
 const p=tm.players.find(p=>p.pos=='L');return{n:p?p.n:0,sa:[2,5]}}
/* Bei der Annahme ersetzt der Libero den gewaehlten Platz im Hinterfeld (Zone 1, 5, 6), sonst den Mittelblock */
function wzChips(){const w=UI.wz,g=wzG(),tm=w.t&&T(w.t),pl=tm?wzPlan(tm):{n:0,sa:[2,5]},sz=g.lu.H.indexOf(g.st.H),lz=(!tm||pl.n)&&pl.sa.map(i=>relZone(sz,i)).find(isBack)||0;
 return[1,2,3,4,5,6].map(z=>{const role=roleAt(g,'H',z)||'AA',lib=z==lz,n=lib?(tm?pl.n:0):g.lu.H[z],p=tm&&tm.players.find(p=>p.n==n),
  m=rcvPos(tm,nkey(p),w.m,w.r,z)||(RDEF[role]&&RDEF[role][z])||RF[z],q=posC('H',m[0],m[1]);
  return{z,d:m[0],l:m[1],x:q[0],y:q[1],role:lib?'L':zd(role),lib,n,name:p?p.name:'',fix:!!(tm&&hasNamePos(tm,w.m,w.r,nkey(p)))}})}
function wzOpen(t,m,r){UI.wz={t:t||'',m:m||'51',r:r||0,by:0};UI.gp=0}
function wzHtml(){const w=UI.wz,max=w.m=='62'?3:6;if(w.r>=max)w.r=0;const sz=[1,6,5,4,3,2][w.r],ch=wzChips(),tm=w.t&&T(w.t),f=rfKey(w.m),
  changed=tm?!!((tm[f]&&tm[f][w.r]&&Object.keys(tm[f][w.r]).length)||ch.some(c=>c.fix)):!!((w.m=='62'?S.rfd62:S.rfd)||{})[w.r];
 return`<div class='ov'><div class='pnl wz'><h3>Annahme-Standard: Läufer ${lno(w.r)} <small class='msg'>(${w.r+1} von ${max} · ${changed?'angepasst':tm?'wie Standard':'Vorgabe'})</small></h3>
 <div class='row'><select data-wz='t' aria-label='Gilt für'><option value=''>Allgemeiner Standard (alle Teams)</option>${S.teams.map(t=>`<option value='${t.id}' ${t.id==w.t?'selected':''}>Nur ${esc(t.name)}</option>`).join('')}</select>
  <div class='seg'>${[['51','1 Zuspielerin'],['62','2 Zuspielerinnen (6-2)']].map(([v,l])=>`<button data-a='wzm' data-v='${v}' class='${w.m==v?'on':''}'>${l}</button>`).join('')}</div></div>
 ${tm?`<label class='own'><input type='checkbox' data-wz='by' ${w.by?'checked':''}> Beim Ziehen an den Namen der Spielerin binden (gilt dann nur für sie)</label>`:''}
 <p class='fine'>${w.m=='62'?'Zugespielt wird aus Zone '+sz+' (Hinterfeld), die zweite Zuspielerin steht gegenüber und greift an.':'Die Zuspielerin (Z) steht in Zone '+sz+'.'} Aufschlag von rechts. L = Libero für den Mittelblocker im Hinterfeld. Trikots ziehen, sie rasten im Raster ein.${ch.some(c=>c.fix)?' Mit Stern: an den Namen gebunden.':''}</p>
 <div class='ct' id='wzct'>${courtSvg0()}${ch.map(q=>`<div class='pc H wzp${q.role=='Z'?' zz':''}' style='left:${q.x*5}%;top:${q.y/11*100}%;${q.lib?jstLt(tm):'background:#2f80ed;color:#fff'}'><b>${q.role}${q.fix?' ★':''}</b><i>${q.name?esc(q.name):'Zone '+q.z}</i></div>`).join('')}<div id='wzgh' class='wzgh' hidden></div></div>
 <div class='row'><button data-a='wzn' data-v='-1' ${w.r==0?'disabled':''}>Zurück</button><button class='on' data-a='wzn' data-v='1'>${w.r==max-1?'Fertig':'Weiter: Läufer '+lno(w.r+1)}</button><button data-a='wzr'>Diesen Läufer zurücksetzen</button><button data-a='wzx'>Schließen</button></div>
 ${tm&&hasRf(tm)?`<div class='row'><button data-a='wzcp'>Anpassungen dieses Teams als allgemeinen Standard übernehmen</button></div>`:''}
 <p class='fine'>Team-Anpassungen stehen in der Kader-Datei und in den Spieldateien.</p></div></div>`}
const courtSvg0=()=>COURTSVG+'</svg>';
function bindWz(){const el=document.getElementById('wzct');if(!el)return;const gh=document.getElementById('wzgh');let s=null,c=null;
 const M=e=>{const b=el.getBoundingClientRect();return[(e.clientX-b.left)/b.width*20,(e.clientY-b.top)/b.height*11]},
 tg=(m)=>snapDL(c.d+(s[0]-m[0]),c.l+(m[1]-s[1]));
 el.onpointerdown=e=>{const m=M(e);let bd=1.9;c=null;wzChips().forEach(q=>{const d=Math.hypot(q.x-m[0],q.y-m[1]);if(d<bd){bd=d;c=q}});if(c){el.setPointerCapture(e.pointerId);s=m}};
 el.onpointermove=e=>{if(!s||!c)return;const sp=tg(M(e)),p=posC('H',sp.d,sp.l);gh.hidden=false;gh.style.left=p[0]*5+'%';gh.style.top=p[1]/11*100+'%';gh.textContent=sp.lab};
 el.onpointerup=e=>{if(!s||!c)return;const sp=tg(M(e)),w=UI.wz,v=[sp.d,sp.l],tm=w.t&&T(w.t);
  if(!tm){const key=w.m=='62'?'rfd62':'rfd';S[key]=S[key]||{};S[key][w.r]=Object.assign({},S[key][w.r],{[c.z]:v})}
  else{const p=tm.players.find(p=>p.n==c.n),k=nkey(p);if(p&&(w.by||c.fix))setNamePos(tm,w.m,w.r,k,v);else setTeamPos(tm,w.m,w.r,c.z,v)}
  s=null;c=null;save();render()};
 el.onpointercancel=()=>{s=null;c=null}}
document.addEventListener('change',e=>{const d=e.target.dataset;if(!d||!d.wz||!UI.wz)return;if(d.wz=='t')UI.wz.t=e.target.value;else UI.wz.by=e.target.checked?1:0;render()});

const libInSix=u=>['H','A'].some(k=>{if(!suT(u,k))return false;const P=suPlan(u,k);return suArr(u,k).slice(1).some(n=>n&&(n==P.a||n==P.d))});
