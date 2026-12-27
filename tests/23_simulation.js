// Spielt ganze Matches ueber die Bedienfunktionen der App und prueft nach jedem Schritt die Regeln.
const { chromium } = require('playwright');
(async()=>{
 const br=await chromium.launch();const p=await (await br.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 await p.evaluate(async()=>{importR(await (await fetch('testdaten/Testspiel_teams.json')).text())});await p.waitForTimeout(200);
 await p.evaluate(()=>{S.teams[0].players.push({n:4,name:'Kim',pos:'L'});S.teams[1].players.push({n:36,name:'Jo',pos:'L'})});
 const N=+(process.argv[2]||12),seed0=+(process.argv[3]||1);
 const out=await p.evaluate(async({N,seed0})=>{
  const found={},note=(k,info)=>{(found[k]=found[k]||{n:0,ex:info}).n++};
  let seed=seed0;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[0|R()*a.length];
  const W=w=>{let r=R(),a=0;for(const k in w){a+=w[k];if(r<a)return k}return Object.keys(w)[0]};
  const stats={matches:0,sets:0,rallies:0,events:0};
  function check(where){const g=G();if(!g)return;
   for(const k of['H','A']){const lu=g.lu[k].slice(1),nz=lu.filter(n=>n);if(new Set(nz).size!=nz.length)note('doppelte Spielerin auf dem Feld',where+' '+lu);if(nz.length!=6)note('weniger als 6 auf dem Feld',where+' '+lu);
    const t=T(k=='H'?g.h:g.a),libs=nz.filter(n=>(t.players.find(x=>x.n==n)||{}).pos=='L');if(libs.length>1)note('zwei Libero auf dem Feld',where+' '+lu);
    for(const n of libs){const z=g.lu[k].indexOf(n);if(z>=2&&z<=4)note('Libero in der Vorderreihe',where+' z'+z);if(z==1&&g.srv==k&&!g.done)note('Libero schlaegt auf',where)}
    for(const n of libsOf(g,k)){const z=g.lu[k].indexOf(n);if(g.lib[k]&&g.lib[k].n==n&&z<1)note('lib-Eintrag ohne Libero auf dem Feld',where)}if(g.lib[k]&&nz.includes(g.lib[k].mb))note('ersetzte Spielerin doppelt',where);
    const sz=g.lu[k].indexOf(g.st[k]);if(sz>0&&!g.s2?.[k]&&LZ[sz]!==g.rot[k])note('Laeuferzahl passt nicht zur Zuspielerin',where+' k='+k+' z'+sz+' rot'+g.rot[k])}
   const w={H:g.pts.filter(x=>x.w=='H').length,A:g.pts.filter(x=>x.w=='A').length};if(w.H!=g.sc.H||w.A!=g.sc.A)note('Punktestand passt nicht zur Punkteliste',where+' '+JSON.stringify([g.sc,w]));
   const F=fmtOf(g),lim=g.set==2*F.w-1?F.tb:F.p,m=Math.max(g.sc.H,g.sc.A),d=Math.abs(g.sc.H-g.sc.A);if(!g.done&&m>=lim&&d>=2)note('Satz haette enden muessen',where+' '+JSON.stringify(g.sc));if(g.done&&!(m>=lim&&d>=2))note('Satz zu frueh beendet',where+' '+JSON.stringify(g.sc));
  }
  const safe=(name,fn)=>{try{fn();check(name)}catch(e){note('Ausnahme bei '+name+': '+e.message,(e.stack||'').split('\n').slice(0,3).join(' '))}};
  function rally(){let g=G();const s=g.srv,r=opp(s);
   if(!g.lu[s][1]){note('kein Aufschlaeger',JSON.stringify(g.lu[s]));return}
   UI.sty=W({F:.55,J:.3,T:.15});const st=pos(s,9.5,1+R()*7),t=R()<.05?pos(r,2+R()*5,9.8):pos(r,.6+R()*8,.5+R()*8.2);
   safe('Aufschlaglinie',()=>ovEnd(st[0],st[1],t[0],t[1]));
   if(!pend.sv)return;
   if(R()<.05){safe('Eingabe verwerfen',()=>act('cancel',{}));return}
   if(R()<.1&&CHIPS.length){const c=pick(CHIPS.filter(c=>c.k==r&&c.n));c&&safe('Annehmerin antippen',()=>ovEnd(c.x,c.y,c.x,c.y))}
   if(opt().call&&R()<.7)safe('Laufweg',()=>act('call',{v:pick(['V','S','K','E'])}));
   safe('Annahme bewerten',()=>act('res',{v:W({'#':.22,'+':.3,'!':.22,'-':.14,'/':.04,'=':.08})}));
   let guard=0;g=G();if(g.ph!='A')return;const la=[...g.ev].reverse().find(e=>e.act=='R');let k=la.res=='/'?opp(la.k):la.k;
   while(!G().done&&G().ph=='A'&&guard++<8){const cand=CHIPS.filter(c=>c.k==k&&c.n),fr=cand.filter(c=>c.z>=2&&c.z<=4),c=R()<.25?pick(cand):pick(fr.length?fr:cand);if(!c){note('kein Angreifer-Chip',k);break}
    const q=R()<.06?pos(opp(k),3,9.9):pos(opp(k),.5+R()*8.3,.4+R()*8.3);UI.aty=W({h:.6,s:.18,t:.22});
    safe('Angriffslinie',()=>ovEnd(c.x,c.y,q[0],q[1]));
    if(pend.act!='A')break;
    if(R()<.1&&CHIPS.length){const d=pick(CHIPS.filter(x=>x.k!=k&&x.n));d&&safe('Block/Abwehr antippen',()=>ovEnd(d.x,d.y,d.x,d.y))}
    if(opt().nb&&R()<.7)safe('Blockzahl',()=>act('nbl',{v:pick(['0','1','2','3'])}));
    if(R()<.02)safe('Coach-Info',()=>{act('brief',{});act('bsc',{v:'match'});act('bk',{v:'A'});act('bx',{})});
    safe('Angriff bewerten',()=>act('res',{v:W(opt().rd=='simple'?{'#':.35,'-':.4,'/':.12,'=':.13}:{'#':.3,'+':.08,'!':.1,'-':.3,'/':.12,'=':.1})}));
    if(pend.act=='D'){safe('Abwehr bewerten',()=>act('res',{v:W({'#':.15,'+':.3,'!':.25,'-':.2,'/':.04,'=':.06})}))}
    if(G().ph!='A'||G().done)break;k=opp(k);
    if(pend.act)break}
  }
  function chaos(){const g=G();if(!g||g.done)return;const x=R();
   if(x<.03)safe('Rueckgaengig',()=>act('undo',{}));
   else if(x<.045){const k=pick(['H','A']),t=T(k=='H'?g.h:g.a);const b=g.lib&&g.lib[k];
     if(b&&R()<.4)safe('Libero raus',()=>moveIn(g,k,b.mb,b.n));
     else{const ls=libsOf(g,k).filter(n=>!libGone(g,k,n)&&!g.lu[k].includes(n));if(ls.length)safe('Libero rein',()=>moveIn(g,k,pick(ls),g.lu[k][pick([1,5,6,2])]));
      else if(R()<.5){UI.lpp={k};tab='live';safe('Libero-Plan aendern',()=>lpEdit(P=>{if(R()<.5)P.on=R()<.8?1:0;else P.sd=pick([[2,5],[1,4],[]])}));UI.lpp=null}}
     if(G().q&&G().q.length)safe('Libero bestaetigen',()=>act('qa',{v:R()<.8?'1':'0'}))}
   else if(x<.05)safe('Auszeit',()=>act('to',{v:pick(['H','A'])}));
   else if(x<.09){const k=pick(['H','A']),t=T(k=='H'?g.h:g.a),bench=t.players.filter(q=>!g.lu[k].includes(q.n));if(bench.length){const b=pick(bench),z=1+(0|R()*6);safe('Wechsel ziehen '+b.pos,()=>moveIn(g,k,b.n,g.lu[k][z]));if(G().q&&G().q.length)safe('Wechsel bestaetigen',()=>act('qa',{v:R()<.9?'1':'0'}))}}
   else if(x<.10)safe('Korrektur Punkt',()=>act('pt',{v:pick(['H','A'])}));
   else if(x<.11)safe('Korrektur Punkt zurueck',()=>{const g0=G();korOpen(g0.id);if(UI.kor){const d=korData(),n=d.steps.length;if(n){const i=Math.floor(R()*n),st=d.steps[i];if(st.j){act('kjdel',{i});UI.dlg=null}else{act('ked',{i});const r=R();if(r<.4){act('kwin',{v:st.w=='H'?'A':'H'});act('ksave',{})}else if(r<.6){act('kdelr',{});act('dlg',{i:0})}else if(r<.75){act('kins',{i});act('kwin',{v:pick(['H','A'])});act('ksave',{})}else act('ksave',{})}}}if(UI.kor)korClose();UI.kor=null;render()});
   else if(x<.115)safe('Seiten tauschen',()=>{act('sidesw',{});if(G().q&&G().q.length)act('qa',{v:'1'})});
   else if(x<.12)safe('Aufschlagfehler',()=>act('sfault',{}));
   else if(x<.127)safe('Aufschlag zuweisen',()=>act('srvsw',{}));
   else if(x<.132)safe('Rotation korrigieren',()=>act('rot',{k:pick(['H','A']),v:pick(['1','-1'])}));
   else if(x<.14){const k=pick(['H','A']),t=T(k=='H'?g.h:g.a),b=pick(t.players.filter(q=>!g.lu[k].includes(q.n)));if(b)safe('Wechsel-Fenster '+b.pos,()=>{act('sub',{});act('pmo',{k,n:String(g.lu[k][1+(0|R()*6)])});act('pmdo',{n:String(b.n)});if(G().q&&G().q.length)act('qa',{v:'1'})})}
  }
  const H=S.teams[0].id,A=S.teams[1].id;
  for(let m=0;m<N;m++){
   S.games=[];S.cur='';pend={};UI.su=null;UI.se=null;
   S.opt={blk:R()<.5?1:0,dig:R()<.5?1:0,set:R()<.5?1:0,rd:R()<.4?'simple':'full',af:R()<.3?'pos':'fix',nb:R()<.5?1:0,call:R()<.5?1:0,ty:R()<.7?1:0,win:R()<.3?2:3,p:R()<.2?20:25};const NW=S.opt.win;
   const six=m%4==3;
   safe('Setup oeffnen',()=>{tab='setup';render()});
   safe('Satz 1 starten',()=>{const u=UI.su;u.h=H;u.a=A;u.lh=[0,1,5,9,six?2:7,11,12];if(six){u.lh=[0,1,5,9,2,11,7];u.s2={H:2}}u.la=[0,21,24,26,28,30,33];u.srv=pick(['H','A']);u.zm={};u.sh=0;u.sa=0;render();act('start',{});if(UI.dlg)act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)})});
   if(!G()){note('Start fehlgeschlagen',msg);continue}
   let sets=0,finished=false;
   while(sets<2*NW-1){let n=0;while(G()&&!G().done&&n++<600){rally();stats.rallies++;chaos();if(G().q&&G().q.length)safe('Rueckfrage',()=>act('qa',{v:'1'}))}
    const g=G();if(!g.done){note('Satz endet nicht',JSON.stringify(g.sc));break}sets++;stats.sets++;
    if(!UI.se)note('kein Satzende-Fenster',JSON.stringify(g.sc));
    safe('Satzende bestaetigen',()=>act('sec',{}));
    if(tab=='stats'){finished=true;break}
    if(tab!='setup'){note('nach Satzende weder Setup noch Statistik',tab);break}
    safe('naechsten Satz starten',()=>{act('start',{});if(UI.dlg)act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)});if(UI.zq||UI.su&&UI.su.zq){note('Zuspielerin-Frage blockiert Folgesatz','')}});
    if(tab!='live'){note('Folgesatz startet nicht',msg);break}
   }
   if(finished)stats.matches++;else note('Spiel nicht abgeschlossen','m='+m);
   stats.events+=S.games.reduce((a,x)=>a+x.ev.length,0);
   const all=setsOf(G()),w={H:all.filter(x=>x.sc.H>x.sc.A).length,A:all.filter(x=>x.sc.A>x.sc.H).length};
   if(finished&&Math.max(w.H,w.A)!=NW)note('Spielende ohne genug Gewinnsaetze',NW+JSON.stringify(w));
   for(const sv of['heat','bogen','eff','zu','radar'])for(const k of['H','A'])safe('Statistik '+sv,()=>{tab='stats';render();UI.sv=sv;UI.stT=k;render()});
   safe('Export-Ansicht',()=>{tab='exp';render();act('dvw',{});act('csv',{});act('gjson',{})});
   safe('Startseite',()=>{tab='home';render()});safe('Teamanalyse',()=>{for(const tm of[H,A]){act('hteam',{v:tm});for(const sv of['eff','zu','radar','heat']){UI.sv=sv;render()}const vg=UI.vg;if(vg.pts.length!=vg.sc.H+vg.sc.A)note('Teamanalyse Punkte',vg.pts.length)}tab='home';render()});
   // Konsistenz Statistik
   safe('Summen',()=>{const g=aggG(G());for(const k of['H','A']){const c=vblCause(g,k),sum=c.S+c.A+c.B+c.G;if(sum!=g.sc[k])note('Punktursachen ergeben nicht den Spielstand',k+' '+sum+' != '+g.sc[k])}
     const S_=g.ev.filter(e=>e.act=='S').length,R_=g.ev.filter(e=>e.act=='R').length;if(R_>S_)note('mehr Annahmen als Aufschlaege',R_+'>'+S_)});
   // Export -> leere App -> Import
   safe('Export/Import',()=>{const g=G(),j=matchJson(g),bak=JSON.stringify(S),ev=aggG(g).ev.length,ns=setsOf(g).length;S={teams:[],games:[],cur:''};importR(j);if(S.games.length!=ns||S.games.reduce((a,x)=>a+x.ev.length,0)!=ev)note('Import verliert Daten',S.games.length+'/'+ns);if(S.teams.length!=2)note('Import: Teams fehlen',S.teams.length);tab='stats';render();S=JSON.parse(bak)});
   const bytes=JSON.stringify(S).length;stats.maxKB=Math.max(stats.maxKB||0,Math.round(bytes/1024));
   const hist=S.games.reduce((a,x)=>a+x.hist.join('').length,0);stats.histKB=Math.max(stats.histKB||0,Math.round(hist/1024));
  }
  return{stats,found};
 },{N,seed0});
 if(Object.keys(out.found).length||errs.length)process.exitCode=1;console.log(JSON.stringify(out.stats));
 for(const[k,v]of Object.entries(out.found))console.log(v.n,'x',k,'| z.B.',String(v.ex).slice(0,220));
 console.log('pageerrors',errs.length,[...new Set(errs)].slice(0,8));
 await br.close()})();
