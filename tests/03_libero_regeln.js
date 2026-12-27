// Libero-Kombinationen direkt an der Logik (ohne Zeigergeraet)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'});const p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});let fails=0;
 const ok=(n,v,i)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)))};
 await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 await p.click("[data-a='htest'][data-v='teams']");await p.waitForTimeout(600);
 await p.evaluate(()=>{const t=S.teams.find(t=>t.name=='Testteam Heim');t.players.push({n:4,name:'Liv',pos:'L'});
  // Zuspielerin 1, Aussen 5, Mitte 9, Diagonal 12, Aussen 7, Mitte 11
  window.mk=(srv,edit)=>{S.games=[];S.cur='';delete t.lp;UI.su=suNew(t.id,S.teams.find(x=>x.name=='Testteam Gast').id);const u=UI.su;u.lh=[0,1,5,9,12,7,11];u.la=[0,21,24,26,33,28,30];u.zm={H:1,A:21};u.srv=srv;suPlan(u,'H');if(edit){edit(u.lp.H);lpSave(t,u.lp.H)}act('start',{});if(UI.dlg)act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)});return G()};
  window.st=()=>{const g=G(),lu=g.lu.H.slice(1),b=g.lib.H;return{srv:g.srv,lu,l:b?b.n:0,mb:b?b.mb:0,z:b?g.lu.H.indexOf(b.n):0,hint:g.hint,msg,sc:g.sc.H+':'+g.sc.A,subs:g.subs.H}};
  window.inv=()=>{const g=G();for(const k of['H','A']){const L=g.lu[k].slice(1);if(new Set(L).size!=6||L.some(n=>!n))return k+' Aufstellung '+L;const libs=L.filter(n=>isLib(g,k,n));if(libs.length>1)return k+' zwei Libero';if(libs.length){const z=g.lu[k].indexOf(libs[0]);if(!isBack(z))return k+' Libero vorn z'+z;if(z==1&&g.srv==k&&!g.done)return k+' Libero schlaegt auf';const b=g.lib[k];if(!b||b.n!=libs[0])return k+' lib-Eintrag fehlt';if(L.includes(b.mb))return k+' ersetzte Spielerin doppelt'}else if(g.lib[k])return k+' Eintrag ohne Libero: '+JSON.stringify(g.lib[k])+' libs '+libsOf(g,k)+' lout '+JSON.stringify(g.lout)}return''};
  window.pt=w=>{act('pt',{v:w});return st()};
 });
 // 1) ein Libero, Standardplan: ganzer Umlauf
 let r=await p.evaluate(()=>{mk('A',P=>{P.a=P.d=3});const out=[st()],bad=[];for(let i=0;i<40;i++){const w=i%3==2?'A':(i%2?'A':'H');out.push(pt(w));const e=inv();if(e)bad.push([i,e])}return{first:out[0],bad,libOn:out.filter(s=>s.l).length,n:out.length}});
 ok('Ein Libero: nie vorn, nie beim Aufschlag, meistens auf dem Feld',!r.bad.length&&r.first.l==3&&r.libOn>r.n*.6,r);
 // 2) Annahme- und Abwehr-Libero
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=4});const seq=[st()];const bad=[];const chk=s=>{const want=s.srv=='H'?4:3;if(s.l&&s.l!=want)bad.push(['falscher Libero',s]);const e=inv();if(e)bad.push(e)};chk(seq[0]);
   for(const w of['H','H','A','H','A','A','H','H','A','H','A','A','A','H','H','A']){const s=pt(w);seq.push(s);chk(s)}return{bad,used:[...new Set(seq.map(s=>s.l))].sort()}});
 ok('Zwei Libero: Annahme = 3, eigener Aufschlag = 4',!r.bad.length&&r.used.includes(3)&&r.used.includes(4),r);
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=3;P.d=4});const a=st();pt('H');pt('H');pt('A');return{a,b:st()}});
 ok('Gleicher Platz: direkter Tausch Libero gegen Libero nach dem Ballwechsel',r.a.l==3,r);
 // 3) Abwehr-Libero ersetzt eine Aussenangreiferin (anderer Platz): erst raus, nach dem naechsten Ballwechsel rein
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=4;P.sd=[1,4]});const a=st(),b=pt('H'),c=pt('H'),out=[a,b,c],bad=[];for(const w of['A','H','H','H','A','A','H']){out.push(pt(w));const e=inv();if(e)bad.push(e)}return{a,b,c,bad,out:out.map(s=>[s.srv,s.l,s.mb,s.z])}});
 ok('Anderer Platz: nach Side-out erst nur raus',r.a.l==3&&!r.b.l,r);
 ok('Anderer Platz: solange eine Aussen aufschlaegt und die andere vorn steht, bleibt der Abwehr-Libero draussen',r.c.l==0&&!r.bad.length,r);
 ok('Anderer Platz: danach kommt er fuer die Aussen',r.out.some(x=>x[1]==4&&[5,7].includes(x[2])),r);
 // 4) Libero nur in der Annahme
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=0;P.sd=[]});const bad=[];let onServe=0,onRec=0;for(let i=0;i<30;i++){const s=pt(i%4<2?'H':'A');const e=inv();if(e)bad.push(e);if(s.l)s.srv=='H'?onServe++:onRec++}return{bad,onServe,onRec}});
 ok('Libero nur in der Annahme: beim eigenen Aufschlag draussen (ab dem zweiten Ballwechsel)',!r.bad.length&&r.onRec>0&&r.onServe==0,r);
 // 5) Automatik aus
 r=await p.evaluate(()=>{mk('A',P=>{P.a=P.d=3;P.on=0});const a=st();pt('H');pt('A');return{a,b:st()}});
 ok('Automatik aus: niemand wird gewechselt',!r.a.l&&!r.b.l,r);
 // 6) Handwechsel haelt bis zum naechsten Aufschlagwechsel
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});moveIn(g,'H',st().mb,3);const a=st();pt('A');const b=st();pt('H');pt('H');pt('A');return{a,b,c:st(),e:inv()}});
 ok('Von Hand raus: bleibt draussen, solange der Aufschlag nicht wechselt',!r.a.l&&!r.b.l,r);
 ok('Danach arbeitet die Automatik wieder',r.c.l==3&&!r.e,r);
 // 7) Rueckgaengig
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=4});const a=JSON.stringify(st().lu);pt('H');pt('H');act('undo',{});act('undo',{});return{a,b:JSON.stringify(st().lu),s:st()}});
 ok('Rueckgaengig stellt Aufstellung und Libero wieder her',r.a==r.b&&r.s.l==3,r);
 // 8) Punkt zuruecknehmen
 r=await p.evaluate(()=>{mk('A',P=>{P.a=P.d=3});const a=st(),rot=G().rot.H;pt('H');korOpen(G().id);const d=korData();act('ked',{i:d.steps.length-1});act('kdelr',{});act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)});const b=st(),rot2=G().rot.H;act('kund',{});UI.kor=null;return{a,b,rot,rot2,c:st(),e:inv()}});
 ok('-1 nach Side-out: Rotation und Aufschlag wie vorher',r.b.srv=='A'&&r.rot==r.rot2&&''+r.a.lu==''+r.b.lu&&r.b.sc=='0:0',r);
 ok('und das laesst sich wieder rueckgaengig machen',r.c.srv=='H'&&r.c.sc=='1:0',r);
 // 9) Korrektur Rotation / Aufschlag
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=4});const bad=[];for(let i=0;i<8;i++){act('rot',{k:'H',v:i<6?'1':'-1'});const e=inv();if(e)bad.push([i,e,st()]);const s=st();if(s.l&&s.l!=3)bad.push(['Libero',s])}act('srvsw',{});const s=st(),e=inv();return{bad,s,e}});
 ok('Korrekturen (Rotation, Aufschlag) halten die Regeln ein',!r.bad.length&&!r.e&&(!r.s.l||r.s.l==4),r);
 // 10) Libero faellt aus
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});libLose(g,'H',3,0);const a=st(),libs=libsOf(g,'H').slice(),e=inv();pt('A');const c=libCheck(g,'H','in',3,5);return{a,libs,e,c}});
 ok('Zweiter Libero uebernimmt, der ausgefallene darf nicht zurueck',r.a.l==4&&''+r.libs=='4'&&!r.e&&/ausgefallen/.test(r.c.err||''),r);
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});const t=T(g.h);libLose(g,'H',3,0);libLose(g,'H',4,14);return{a:st(),libs:libsOf(g,'H'),e:inv()}});
 ok('Kein Libero mehr: neu benannte Spielerin uebernimmt',r.a.l==14&&''+r.libs=='14'&&!r.e,r);
 // 11) Wechsel rund um den Libero
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});const mb=st().mb,z=st().z;const direct=subCheck(g,'H',g.lu.H[2],mb).err;moveIn(g,'H',14,3);const q=g.q.map(q=>q.t);qAns(g,'1');return{mb,z,direct,q,s:st(),at:g.lu.H[z],e:inv()}});
 ok('Ersetzte Spielerin darf nur fuer den Libero zurueck',/nur für ihn/.test(r.direct),r);
 ok('Neue Spielerin auf den Libero: Libero raus und Wechsel in einem Schritt, zaehlt 1 Wechsel',r.q.join()=='lsub'&&!r.s.l&&r.at==14&&r.s.subs==1&&!r.e,r);
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});const mb=st().mb;moveIn(g,'H',mb,3);const s=st();return{mb,s,q:(g.q||[]).length}});
 ok('Ersetzte Spielerin auf den Libero: Libero raus ohne Wechselzaehlung',!r.s.l&&r.s.lu.includes(r.mb)&&r.s.subs==0&&!r.q,r);
 // 12) Plan waehrend des Spiels aendern
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});pt('A');UI.lpp={k:'H'};tab='live';lpEdit(P=>{P.a=4});const a=st();lpEdit(P=>{P.sa=[1,4];P.sd=[1,4]});const b2=st();UI.lpp=null;return{a,b2,team:T(g.h).lp,e:inv()}});
 ok('Plan aendern wirkt sofort und wird am Team gemerkt',r.a.l==4&&[5,7].includes(r.b2.mb)&&r.team.a==4&&''+r.team.sa=='1,4'&&!r.e,r);
 // 13) Naechster Satz uebernimmt den Plan, Aufstellung ohne Libero
 r=await p.evaluate(()=>{mk('A',P=>{P.a=3;P.d=4});let n=0;while(!G().done&&n++<60)pt('H');act('sec',{});const u=UI.su;const lh=u.lh.slice(1),P=suPlan(u,'H');act('start',{});if(UI.dlg)act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)});const g=G();return{lh,P,set:g.set,libs:g.libs.H,lp:g.lp.H,e:inv()}});
 ok('Satz 2: Startaufstellung ohne Libero, Plan uebernommen',r.set==2&&!r.lh.includes(3)&&!r.lh.includes(4)&&r.P.a==3&&r.P.d==4&&''+r.libs=='3,4'&&!r.e,r);
 // 14) neues Spiel: Aufstellung und Plan aus dem letzten Spiel
 r=await p.evaluate(()=>{tab='home';act('hnew',{});const u=UI.su;return{lh:u.lh,zm:u.zm,P:suPlan(u,'H'),msg}});
 ok('Neues Spiel: Aufstellung, Zuspielerin und Libero-Plan vorbelegt',''+r.lh=='0,1,5,9,12,7,11'&&r.zm.H==1&&r.P.a==3&&r.P.d==4&&/letzten Spiel/.test(r.msg),r);
 // 15) Trikotnummern
 r=await p.evaluate(()=>{const g=mk('A',P=>{P.a=P.d=3});pt('A');pt('H');const t=T(g.h);UI.ed=t.id;tab='teams';render();const inp=(n)=>{const i=t.players.findIndex(p=>p.n==n);return document.querySelector(`input[data-f='pn'][data-t='${t.id}'][data-i='${i}']`)};
   let el=inp(9);el.value=5;el.dispatchEvent(new Event('change',{bubbles:true}));const dup=msg;el=inp(3);el.value=33;el.dispatchEvent(new Event('change',{bubbles:true}));const g2=G();return{dup,msg,lib:g2.lib.H,libs:g2.libs.H,lp:g2.lp.H,ev3:g2.ev.filter(e=>e.k=='H'&&e.pl==3).length,has:t.players.some(p=>p.n==33),lu:g2.lu.H,e:inv()}});
 ok('Doppelte Trikotnummer wird abgelehnt',/schon vergeben/.test(r.dup),r);
 ok('Neue Nummer zieht in gespeicherten Spielen mit',r.has&&r.libs.includes(33)&&!r.libs.includes(3)&&r.lp.a==33&&r.ev3==0&&!r.lu.includes(3)&&!r.e,r);
 // 16) alte Spielstaende ohne Libero-Plan
 r=await p.evaluate(async()=>{const j=await (await fetch('testdaten/Testspiel_halb.json')).text();S.games=[];S.cur='';importR(j);const g=S.games.find(x=>!x.done);S.cur=g.id;const bad=[];let e=inv();if(e)bad.push(e);for(let i=0;i<30&&!g.done;i++){pt(i%3?'H':'A');e=inv();if(e)bad.push([i,e])}return{bad,libs:[libsOf(g,'H'),libsOf(g,'A')],tab}});
 ok('Aelteres Spiel ohne Plan laeuft mit Libero-Automatik weiter',!r.bad.length&&''+r.libs=='3,35',r);
 // 17) Zufall: Punkte, Handwechsel, Wechsel, Korrekturen, Planaenderungen
 r=await p.evaluate(()=>{let seed=7;const rnd=n=>{seed=(seed*16807)%2147483647;return seed%n};const bad=[];let acts=0,log=[];
  for(let m=0;m<60;m++){log=[];let g=mk(rnd(2)?'A':'H',P=>{P.a=[3,4,3,0][rnd(4)];P.d=[3,4,4,0][rnd(4)];P.sa=[[2,5],[2,5],[1,4],[3],[]][rnd(5)];P.sd=[[2,5],[1,4],[2,5],[0],[]][rnd(5)]});
   for(let i=0;i<70&&!G().done;i++){g=G();const x=rnd(100),k=rnd(5)?'H':'A';let what;
    if(x<50){what='Punkt';act('pt',{v:rnd(2)?'H':'A'})}
    else if(x<65){what='Bank auf Feld';const t=T(k=='H'?g.h:g.a),bank=t.players.filter(q=>!g.lu[k].includes(q.n));if(bank.length)moveIn(g,k,bank[rnd(bank.length)].n,g.lu[k][1+rnd(6)])}
    else if(x<72){what='Libero raus';if(g.lib[k])moveIn(g,k,g.lib[k].mb,g.lib[k].n)}
    else if(x<78){what='Antwort';if(g.q&&g.q.length)qAns(g,rnd(4)?'1':'0')}
    else if(x<82){what='undo';act('undo',{})}
    else if(x<85){what='rot';act('rot',{k,v:rnd(2)?'1':'-1'})}
    else if(x<88){what='srv';act('srvsw',{})}
    else if(x<91){what='undo';{undo();pend={}}}
    else if(x<96){what='Plan';UI.lpp={k};tab='live';lpEdit(P=>{if(rnd(2))P.a=[3,4,0][rnd(3)];else P.sd=[[2,5],[1,4],[]][rnd(3)]});UI.lpp=null}
    else{what='Ausfall';const ls=libsOf(g,k).filter(n=>!libGone(g,k,n));if(ls.length&&k=='H')libLose(g,k,ls[0],ls.length>1?0:(rnd(2)?14:2))}
    if(G().q&&G().q.length&&rnd(2))qAns(G(),'1');
    acts++;const gg=G();log.push([what,k,gg.lu.H.slice(1).join(','),gg.lib.H?gg.lib.H.n+'>'+gg.lib.H.mb:'-','libs '+libsOf(gg,'H'),'out '+((gg.lout||{}).H||''),'P '+gg.lp.H.a+'/'+gg.lp.H.d,'q '+(gg.q||[]).map(q=>q.t+':'+(q.n||'')+':'+(q.inn||'')),gg.hint].join(' | '));const e=inv();if(e){bad.push([m,i,what,e,log.slice(-14)]);break}}
   if(bad.length>5)break}
  return{acts,bad:bad.slice(0,6)}});
 ok('Zufallstest '+r.acts+' Aktionen: Aufstellung immer regelgerecht',!r.bad.length);if(r.bad.length)console.log(r.bad[0].slice(0,4),'\n'+r.bad[0][4].join('\n'));
 console.log('pageerrors',JSON.stringify([...new Set(errs)]),'fails',fails);await b.close()})();
