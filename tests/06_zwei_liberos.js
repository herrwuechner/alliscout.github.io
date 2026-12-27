const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
await p.evaluate(async()=>{importR(await (await fetch('testdaten/Testspiel_halb.json')).text());tab='setup';UI.su=null;render();UI.su.sh=UI.su.lh[1];UI.su.sa=UI.su.la[1];A7.start0();save();render()});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const out=[],g=G(),k=g.srv=='H'?'A':'H';libInit(g);if(g.libs[k].length<2){const t=T(k=='H'?g.h:g.a),nx=t.players.find(q=>!g.lu[k].includes(q.n)&&!g.libs[k].includes(q.n));g.libs[k]=g.libs[k].concat(nx.n)}const[x,y]=g.libs[k];const P=()=>[g.lp[k].a,g.lp[k].d,g.lp[k].duo];
 out.push(['Start',k,g.libs[k],P()]);
 /* zwei Aufgaben: Annahme x, Abwehr y */
 UI.lpp={k};lpEdit(q=>{q.a=x;q.d=y});const own=g.srv==k;out.push(['geteilt',P(),own]);
 libTake(g,k,y);out.push(['spontan y in der Annahme',P()]);libTake(g,k,x);out.push(['zurueck x',P()]);
 /* eine Aufgabe fuer beide */
 UI.lpp={k};lpEdit(q=>{q.a=x;q.d=x});libTake(g,k,y);out.push(['ein Libero: Tausch',P()]);return{out,x,y}});
for(const l of r.out)console.log(JSON.stringify(l));const{x,y}=r,v=i=>r.out[i];
ok('Geteilt: Tausch gilt nur fuer die Annahme',String(v(2)[1].slice(0,2))==String([y,y]),v(2));
ok('Geteilt bleibt beim Zuruecktauschen erhalten',String(v(3)[1].slice(0,2))==String([x,y]),v(3));
ok('Ein Libero: Tausch gilt fuer beide',String(v(4)[1].slice(0,2))==String([y,y]),v(4));
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
