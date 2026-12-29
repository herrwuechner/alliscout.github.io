// Heatmaps (Reihenfolge, Laeufer, Position, Trennlinie), Auszeit-Fenster, Rahmen in Trikotfarbe, Aufteilung im Querformat
const {chromium}=require('playwright');
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
 const ok=(n,v,i)=>console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)));
 const p=await b.newPage({viewport:{width:1180,height:820},serviceWorkers:'block'});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 const E=(f,a)=>p.evaluate(f,a),w=(ms=150)=>p.waitForTimeout(ms),click=async s=>{await p.locator(s).first().click({timeout:4000});await w()};
 const shot=async n=>{if(OUT)await p.screenshot({path:`${OUT}/28_${n}.png`})};
 await p.goto(process.env.ALLI_URL);await w(400);await click("[data-a='htest'][data-v='halb']");await w(500);if(await p.locator('.dlg button.on').count())await click('.dlg button.on');
 await E(()=>{setProf('std');tab='live';msg='';save();render()});await w();if(await p.locator("[data-a='sec']").count()){await click("[data-a='sec']");await click("[data-a='start']")}

 /* ---------- Vorhersage gegen echten Verlauf ---------- */
 for(const k of['A','H'])for(const ab of['A','H']){const r=await E(([k,ab])=>{const g=JSON.parse(JSON.stringify(G()));while(g.srv!=ab)award(g,opp(g.srv));const pred=srvOrder(g,k),real=[];
   for(let i=0;i<60&&real.length<6;i++){if(g.srv==k){const lb=g.lib&&g.lib[k];let n=g.lu[k][1];if(lb&&lb.n==n)n=lb.mb;real.push({n,r:g.rot[opp(k)]})}award(g,opp(g.srv))}
   return{pred,real}},[k,ab]);
  ok(`Aufschlagfolge ${k}, Aufschlag bei ${ab}: Spielerin und Läufer treffen wirklich so ein`,JSON.stringify(r.pred)==JSON.stringify(r.real),r)}

 /* ---------- Statistik im laufenden Satz ---------- */
 await E(()=>{tab='stats';render()});await w(300);await shot('statistik');
 const col=async i=>E(i=>{const s=document.querySelectorAll('.hsplit>section')[i];return{h:s.querySelector('h4').textContent,n:[...s.querySelectorAll('.hc')].map(e=>+e.dataset.n),L:[...s.querySelectorAll('.hc')].map(e=>(e.querySelector('.lv')||{}).textContent||''),p:[...s.querySelectorAll('.hp')].map(e=>e.textContent),bl:parseFloat(getComputedStyle(s).borderLeftWidth)}},i);
 let A=await col(0),Z=await col(1);const ord=await E(()=>srvOrder(G(),'A').map(x=>[x.n,'gegen L'+lno(x.r)]));
 ok('Im Satz: Aufschlag nach den nächsten Aufschlägerinnen, mit Läufer',JSON.stringify(Z.n.slice(0,6))==JSON.stringify(ord.map(x=>x[0]))&&JSON.stringify(Z.L.slice(0,6))==JSON.stringify(ord.map(x=>x[1])),[Z,ord]);
 const q=await E(()=>{const g=aggG(G());return n=>0,[...document.querySelectorAll('.hsplit>section')[0].querySelectorAll('.hc')].map(e=>{const a=g.ev.filter(x=>x.k=='A'&&x.act=='A'&&x.pl==+e.dataset.n);return a.filter(x=>x.res=='#').length/a.length})});
 ok('Im Satz: Angriff nach bester Quote, ohne Läufer',q.length>2&&q.every((v,i)=>!i||v<=q[i-1]+1e-9)&&A.L.every(x=>!x),q);
 ok('Position steht bei jeder Spielerin',A.p.length==A.n.length&&Z.p.length==Z.n.length&&[...A.p,...Z.p].every(x=>['Z','AA','MB','D','L'].includes(x)),[A.p,Z.p]);
 ok('Trennlinie zwischen Angriff und Aufschlag',A.bl==0&&Z.bl>=2,[A.bl,Z.bl]);
 const cv=await E(()=>{const c=document.querySelector('canvas[data-s]'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let warm=0;for(let i=0;i<d.length;i+=4)if(d[i]>240&&d[i+2]<170&&d[i+1]>120)warm++;return{w:c.width,cw:c.clientWidth,warm}});
 ok('Zeichenfläche bildschirmgenau, Farbfläche vorhanden',cv.w>=cv.cw*2-2&&cv.warm>50,cv);
 await p.setViewportSize({width:390,height:844});await w(400);ok('Handy: Angriff und Aufschlag untereinander',await E(()=>{const[a,b]=[...document.querySelectorAll('.hsplit>section')].map(e=>e.getBoundingClientRect());return b.top>=a.bottom-1&&document.documentElement.scrollWidth<=innerWidth}),0);await p.setViewportSize({width:1180,height:820});await w(300);

 /* ---------- Auszeit ---------- */
 await E(()=>{tab='live';render()});await w();const n0=await E(()=>G().to.H+G().to.A);await click("[data-a='to'][data-v='H']");await w(300);
 ok('Auszeit: Fenster mit den Heatmaps des Gegners',await p.locator('.toh').count()==1&&await E(()=>[...document.querySelectorAll('.toh canvas')].length>4&&[...document.querySelectorAll('.toh canvas')].every(c=>c.dataset.k=='A'&&c.width>100))&&await E(()=>G().to.H+G().to.A)==n0+1,0);
 ok('Fenster passt ohne Scrollen aufs iPad',await E(()=>{const e=document.querySelector('.toh');return e.scrollHeight<=e.clientHeight+2}),await E(()=>{const e=document.querySelector('.toh');return[e.scrollHeight,e.clientHeight]}));await shot('auszeit');
 await click("[data-a='toclose']");ok('Schließen-Knopf beendet die Anzeige',await p.locator('.toh').count()==0,0);
 await click("[data-a='to'][data-v='A']");ok('Auszeit des Gegners zeigt ebenfalls den Gegner',await E(()=>UI.toh&&UI.toh.k)=='A',0);
 const rest=await E(()=>UI.toh.end-Date.now());ok('Anzeige läuft 20 Sekunden',rest>18000&&rest<=20000,rest);await w(1300);ok('Restzeit zählt herunter',+(await p.locator('#tosec').innerText())<=19,0);
 await E(()=>{UI.toh.end=Date.now()+300});await w(900);ok('Fenster schließt von selbst, Erfassung geht weiter',await p.locator('.toh').count()==0&&await p.locator('#ov').count()==1,0);

 /* Dauer in den Einstellungen waehlen, abschalten, zuruecksetzen */
 const dauer=async v=>{await click('#gb');await p.selectOption("[data-optn='tos']",v);await w();await click(".gp .on[data-a='gp']");await E(()=>{G().to={H:0,A:0};render()});await click("[data-a='to'][data-v='H']");await w();return E(()=>UI.toh?UI.toh.end-Date.now():0)};
 let dv=await dauer('45');ok('Einstellung 45 Sekunden wirkt',dv>43000&&dv<=45000,dv);await click("[data-a='toclose']");
 dv=await dauer('0');ok('„Nicht anzeigen“ schaltet das Fenster ab, die Auszeit zählt trotzdem',dv==0&&await p.locator('.toh').count()==0&&await E(()=>G().to.H)==1,dv);
 ok('Dauer steht in der Einstellungsdatei und wird mit zurückgesetzt',await E(()=>{const a=JSON.parse(teamJson(S.teams[0])).modes.tos;delete S.opt;return a===0&&+opt().tos==20}),0);

 /* ---------- Satzende und Spielende ---------- */
 await E(()=>{const g=G();while(!g.done){award(g,'H');chkSet(g)}g.q=[];tab='stats';save();render()});await w(300);Z=await col(1);
 const se=await E(()=>{const g=G(),lu=startLU(g).A,f=g.pts[0].s=='A'?0:1;return{end:matchDone(g),n:[0,1,2,3,4,5].map(i=>lu[(i+f)%6+1]),r0:g.pts[0].r.H}});
 ok('Satzende: Reihenfolge der Startaufstellung mit Läufer',!se.end&&JSON.stringify(Z.n.slice(0,6))==JSON.stringify(se.n)&&/Startaufstellung/.test(Z.h)&&Z.L[0]=='gegen L'+await E(r=>lno(r),se.r0),[Z,se]);
 await E(()=>{const x=setsOf(G());x.forEach(s=>s.end=1);save();render()});await w(300);Z=await col(1);
 const as=await E(()=>{const g=aggG(G());return[...document.querySelectorAll('.hsplit>section')[1].querySelectorAll('.hc')].map(e=>{const a=g.ev.filter(x=>x.k=='A'&&x.act=='S'&&x.pl==+e.dataset.n);return a.filter(x=>x.res=='#').length/a.length})});
 ok('Spielende: Aufschlag nach bester Quote, ohne Läufer',/beste Quote/.test(Z.h)&&Z.L.every(x=>!x)&&as.every((v,i)=>!i||v<=as[i-1]+1e-9),[Z,as]);

 /* ---------- Rahmen und Querformat ---------- */
 await p.reload();await w(400);await E(()=>{tab='home';render()});await w();await click("[data-a='htest'][data-v='halb']");await w(400);if(await p.locator('.dlg button.on').count())await click('.dlg button.on');
 for(const[W,H,prof]of[[1366,1024,'l3'],[1366,950,'std'],[1133,744,'l3'],[1024,700,'ll'],[1180,820,'std']]){await p.setViewportSize({width:W,height:H});await E(v=>{setProf(v);tab='live';pend={};msg='';save();render()},prof);await w(300);
  if(await p.locator("[data-a='sec']").count()){await click("[data-a='sec']");await click("[data-a='start']")}
  const m=await E(()=>{const R=e=>e.getBoundingClientRect(),q=s=>document.querySelector('.live '+s),ct=R(q('.ct')),ra=R(q('.rate2')),gu=R(q('.guide')),ty=[...document.querySelectorAll('.live .ttype')].map(R),nx=q('.nxt');
   return{mitte:Math.round((ra.left+ra.right)/2-(ct.left+ct.width/2)),unter:ra.top>=ct.bottom-1,abst:Math.min(ra.left-ty[0].right,ty[1].left-ra.right),hin:gu.top>=R(q('.sb2')).bottom-1&&gu.bottom<=ct.top+1&&gu.height<=36,cw:ct.width/innerWidth,bank:Math.max(...[...document.querySelectorAll('.live .bench')].map(e=>R(e).width)),
    sh:$('#v').scrollHeight-$('#v').clientHeight,out:[...document.querySelectorAll('.live button')].filter(e=>{const r=R(e);return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1)}).length,team:nx.style.getPropertyValue('--c'),soll:tcol(teamOf(G(),nx.dataset.k)).hx}});
  ok(`${W}x${H} ${prof}: Hinweis einzeilig oben, Wertungen mittig unter dem Feld, Arten mit Abstand, Bank schmal`,Math.abs(m.mitte)<=2&&m.unter&&m.abst>=30&&m.hin&&m.bank<=80&&m.sh<=0&&!m.out&&m.cw>.6,m);
  ok(`${W}x${H}: Rahmen in Trikotfarbe`,m.team==m.soll,m);await shot(`quer_${W}x${H}`)}
 /* ---------- Kurzhilfe bleibt lesbar (Klassennamen duerfen sich nicht ueberschneiden) ---------- */
 for(const[W,H]of[[1180,820],[390,844]]){await p.setViewportSize({width:W,height:H});for(const g of['','g']){const r=await E(g=>{UI.hp=1;UI.hl=g;render();document.querySelectorAll('.help details').forEach(d=>d.open=true);const box=document.querySelector('.help');
   return[...box.querySelectorAll('li,p,td,dd,dt')].filter(e=>{const c=getComputedStyle(e),l=c.color.match(/[\d.]+/g).slice(0,3).reduce((a,v)=>a+ +v,0),b=e.getBoundingClientRect();return l>450||c.whiteSpace=='nowrap'||b.right>box.getBoundingClientRect().right+1}).map(e=>e.textContent.slice(0,40))},g);
  ok(`Kurzhilfe ${g?'Grundlagen':'Bedienung'} bei ${W}: dunkle Schrift, nichts abgeschnitten`,!r.length,r.slice(0,4))}}
 await E(()=>{UI.hp=0;UI.hl='';render()});
 ok('Keine Fehler in der Konsole',!errs.length,errs.slice(0,5));await b.close()})();
