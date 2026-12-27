// Unveraendertes Neu-Durchrechnen muss exakt denselben Spielstand ergeben. Zufaellige Saetze mit Wechseln, Libero, Auszeiten, Handkorrekturen und Undo.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.env.ALLI_URL);await p.waitForTimeout(500);
await p.evaluate(async()=>{const j=await (await fetch('testdaten/Testspiel_teams.json')).text();window.TEAMS=j;
 window.rnd=(s=>()=>(s=(s*1103515245+12345)%2147483648)/2147483648);
 window.strip=g=>{const o={};for(const f of['lu','rot','srv','sc','subs','to','ev','pts','lib','lout','pair','st','done','ph','sw','lr','lhold','libs','lp','lpick'])o[f]=g[f]===undefined?null:g[f];
  o.ev=g.ev.map(e=>{const c=Object.assign({},e);delete c.t;return c});for(const f of['lib','pair','lout','lhold','lr'])if(o[f]&&!Object.keys(o[f]).length)o[f]=null;return o};
 window.sort=o=>Array.isArray(o)?o.map(sort):o&&typeof o=='object'?Object.keys(o).sort().reduce((a,k)=>(a[k]=sort(o[k]),a),{}):o;
 window.play=(seed,two)=>{const R=rnd(seed),pick=a=>a[Math.floor(R()*a.length)];S={teams:[],games:[],cur:''};importR(TEAMS);S.games=[];
  if(R()<.5){Object.assign(opt(),{blk:1,dig:1,set:1})}else Object.assign(opt(),{blk:0,dig:0,set:0});
  const[h,a]=S.teams.map(t=>t.id);UI.su=suNew(h,a);UI.su.srv=pick(['H','A']);
  if(two){const t=T(h),s2=UI.su.lh.slice(1).find(n=>n!=UI.su.zm.H);UI.su.s2.H=s2}
  act('start',{});for(let i=0;i<3&&UI.dlg;i++)act('dlg',{i:UI.dlg.btn.findIndex(x=>x.go)});if(UI.s62)act('s62y',{});
  const g=()=>G();let n=0;
  while(n++<260&&!g().done){const x=R(),G0=g(),k=pick(['H','A']),L=G0.lu[k],bank=T(k=='H'?G0.h:G0.a).players.map(p=>p.n).filter(q=>!L.includes(q));
   if(G0.q&&G0.q.length){act('qa',{v:R()<.8?'1':'0'});continue}
   if(x<.04){const out=pick(L.slice(1));const inn=pick(bank.filter(q=>!isLib(G0,k,q)));if(inn)subApply(G0,k,out,inn)}
   else if(x<.06)act('to',{v:k});
   else if(x<.09){moveIn(G0,k,pick(bank),pick(L.slice(1)))}
   else if(x<.10){if(R()<.3)rotBy(G0,k,pick([1,-1]));else setSrv(G0,k)}
   else if(x<.115){const ls=libsOf(G0,k).filter(q=>!libGone(G0,k,q));if(ls.length&&R()<.3)libLose(G0,k,pick(ls),0)}
   else if(x<.14){undo();pend={}}
   else if(x<.17)act('pt',{v:k});
   else{const sv=G0.srv,op=opp(sv);
    if(G0.ph!='A'){if(R()<.07)act('sfault',{});else{pend={act:'S',sv:1,k:sv,pl:G0.lu[sv][1],rl:pick(G0.lu[op].slice(1)),x:{to:pick([1,5,6]),ts:'A',ty:'F'}};resolve(G0,pick(['#','+','+','!','-','-','/','=']));chkSet(G0)}}
    else{const ak=pick(['H','A']),pl=pick(G0.lu[ak].slice(1));pend={act:'A',k:ak,pl,x:{to:pick([1,2,3,4,5,6]),ts:'B',ty:'h'},tp:''};resolve(G0,pick(['#','#','+','!','-','-','/','=']));
     if(pend.act=='D')resolve(G(),pick(['+','!','=']))}}
   UI.se=null;UI.dlg=null}
  msg='';return G()};
});
let fail=0,N=+(process.argv[2]||60);
for(let s=1;s<=N;s++){const r=await p.evaluate(([s])=>{const g=play(s,s%5==0),a=strip(g),jr=g.jr.length,{x,warn}=replay(g,toSteps(g)),bb=strip(x);const diff=[];for(const f in a)if(JSON.stringify(sort(a[f]))!=JSON.stringify(sort(bb[f]))){let d={f};if(f=='ev'){const i=a.ev.findIndex((e,i)=>JSON.stringify(sort(e))!=JSON.stringify(sort(bb.ev[i])));d={f,i,len:[a.ev.length,bb.ev.length],a:a.ev[i],b:bb.ev[i]}}else d={f,a:a[f],b:bb[f]};diff.push(d)}
  // Rueckgaengig nach dem Durchrechnen wie vorher
  const u=()=>{undo();return JSON.stringify(sort({sc:G().sc,rot:G().rot,srv:G().srv,n:G().ev.length,lu:G().lu,ph:G().ph}))};const A=JSON.stringify(g);let ua=[],ub=[];for(let i=0;i<6&&G().hist.length>1;i++)ua.push(u());S.games[S.games.length-1]=x;S.cur=x.id;for(let i=0;i<ua.length;i++)ub.push(u());
  return{diff,warn,ev:a.ev.length,sc:a.sc,jr,undo:ua.map((v,i)=>v==ub[i]?0:i+1).filter(q=>q),ua:ua[0],ub:ub[0]}},[s]);
 if(r.diff.length||r.warn.length){fail++;if(fail<4)console.log('seed',s,JSON.stringify(r).slice(0,900))}
 if(r.undo.length&&process.argv[3]&&s<40)console.log('undo abweichend seed',s,r.undo,r.ua,r.ub);
 if(s%20==0)console.log('...',s,'Abweichungen',fail,'letzter Satz',r.ev,'Ereignisse',r.sc.H+':'+r.sc.A,'Protokoll',r.jr)}
if(fail||errs.length)process.exitCode=1;console.log('Ergebnis:',N,'Saetze,',fail,'mit Abweichung; pageerrors',errs.slice(0,3));await b.close()})();
