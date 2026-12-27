const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||250);
const tid=await E(async()=>{importR(await (await fetch('testdaten/Testspiel_voll.json')).text());const h=await (await fetch('testdaten/Testspiel_halb.json')).json();
 const map={o9ncf85:S.games[0].h,le7iw40:S.games[0].a};h.games.forEach(g=>{g.h=map[g.h]||g.h;g.a=map[g.a]||g.a;g.id+='x';g.m=(g.m||g.id)+'x';g.opt=Object.assign({},g.opt,{blk:0,dig:0,set:0,ty:0,nb:0,call:0,rd:'simple'});g.ev=g.ev.filter(e=>!'BDE'.includes(e.act));g.ev.forEach(e=>{delete e.d;delete e.nb;e.t+=864e5;if(e.act=='A'||e.act=='S')e.ty='';if(e.act=='R'&&e.res=='/')e.res='-';if(e.act=='A'&&'+!'.includes(e.res))e.res='-'});g.pts&&g.pts.forEach(q=>q.t&&(q.t+=864e5));S.games.push(g)});save();return S.games[0].h});
await E(t=>{openTeam(t);render();UI.sv='pl';render()},tid);await w(400);
const t=await E(()=>({d:(document.querySelector('.depth')||{}).textContent||'',c:[...document.querySelectorAll('.mchip')].map(e=>e.textContent),f:/unvollständig/.test(document.querySelector('.stats').innerText),h:[...document.querySelectorAll('.stats th')].map(e=>e.textContent).filter(x=>/\*/.test(x))}));
ok('Mehrere Spiele: Hinweis nennt Anteil der Saetze',/von 7 Sätzen/.test(t.d),t.d);ok('Spielauswahl zeigt je Spiel die Erfassung',t.c.length==2&&/voll/.test(t.c[0])&&/Einfach/.test(t.c[1]),t.c);ok('Spalten mit * markiert',t.f&&t.h.length>=3,t.h);
await E(()=>{document.querySelector('.depth').open=true});await w();await p.screenshot({path:'tm_pl.png'});
/* nur das voll erfasste Spiel: kein Hinweis */
await E(t=>{openTeam(t,[S.games[0].m||S.games[0].id]);render()},tid);await w();ok('Nur voll erfasstes Spiel: kein Hinweis',await E(()=>!document.querySelector('.depth')),await E(()=>(document.querySelector('.depth')||{}).textContent));
await p.setViewportSize({width:390,height:844});await E(t=>{VIEW=true;openTeam(t);render();UI.sv='heat';render()},tid);await w(400);await p.screenshot({path:'tm_phone.png'});
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
