const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||200);
await E(async()=>{const j=await (await fetch('testdaten/Testspiel_voll.json')).json();importR(JSON.stringify(j));
 /* zweites und drittes Spiel derselben Mannschaften: eines beendet, eines offen */
 const mk=(mid,done)=>{const gs=S.games.filter(x=>(x.m||x.id)==(j.games[0].m||j.games[0].id));gs.slice(0,done?3:1).forEach((g,i)=>{const n=JSON.parse(JSON.stringify(g));n.id=mid+i;n.m=mid;n.ev.forEach(e=>e.t+=done?864e5:1728e5);if(done)n.end=1;if(!done){n.done=0;delete n.end;n.pts=n.pts.slice(0,5)}S.games.push(n)})};mk('m2',1);mk('m3',0);save()});await w();
const info=await E(()=>matchList().map(m=>[m.id,m.done,m.wH,m.wA]));console.log(JSON.stringify(info));
await E(()=>{openTeam(S.teams[1].id);render()});await w(300);
const tabs=await E(()=>[...document.querySelectorAll("#v [data-key='sv']")].map(x=>x.textContent));ok('Teamanalyse: Boegen ja, Satzverlauf und Video nein',tabs.includes('Bögen')&&!tabs.includes('Video')&&!tabs.includes('Satzverlauf'),tabs);
await p.click("#v [data-v='rep']");await w(400);
const head=await E(()=>document.querySelector('.rhead').textContent);ok('nur die beendeten Spiele fliessen ein',/2 Spiele/.test(head),head);
ok('Aktionen nur aus beendeten Spielen',await E(()=>{const d=repData(SG(),'H');return d.matches.length==2&&!d.sets.some(x=>x.g.m=='m3')}));
await p.screenshot({path:'team.png'});
await p.click("#v [data-v='sp']");await w(300);ok('Spielerinnenbogen auch ueber mehrere Spiele',await E(()=>document.querySelectorAll('.rpage').length>0&&/2 Spiele/.test(document.querySelector('.rhead').textContent)));
ok('Dateiname ohne Sonderzeichen',await E(()=>/^[A-Za-z0-9ÄÖÜäöüß_.-]+$/.test(repCurrent().title)),await E(()=>repCurrent().title));
ok('keine Seitenfehler',!errs.length,errs);console.log('fails',fails);await b.close()})();
