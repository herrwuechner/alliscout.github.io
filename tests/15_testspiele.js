const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
for(const f of['voll','halb']){
 const r=await p.evaluate(async f=>{S.games=[];S.teams=[];S.cur='';VIEW=false;importR(await (await fetch('testdaten/Testspiel_'+f+'.json')).text());
  return S.games.map(g=>{const st=toSteps(g),x=replay(g,st),s=y=>y.ev.map(e=>e.act+e.res+e.k+e.pl+(e.pt||'')+(e.d?'d':'')).join();
   const onc=g.ev.filter(e=>e.act=='B'&&e.res=='/'&&!e.pl).length;return{set:g.set,same:s(g)==s(x.x),sc:g.sc.H+':'+g.sc.A,sc2:x.x.sc.H+':'+x.x.sc.A,warn:x.warn.length,w1:x.warn.slice(0,3).map(w=>w.msg),d:g.ev.filter(e=>e.d).length,onc}})},f);
 console.log((r.every(x=>x.same&&!x.warn&&x.sc==x.sc2)?'ok   ':'FAIL ')+'Testspiel '+f+' rechnet sich ohne Abweichung neu durch',JSON.stringify(r));
 await p.evaluate(()=>{S.cur=S.games[0].id;tab='stats';UI.sv='heat';UI.stT='H';render()});await p.waitForTimeout(500);await p.screenshot({path:`td_${f}_heat.png`,fullPage:true});
 for(const v of['eff','pl','bogen','zu','radar','heat']){await p.evaluate(v=>{UI.sv=v;UI.stT='A';render()},v);await p.waitForTimeout(250);if(f=='voll'&&v=='eff')await p.screenshot({path:'td_eff.png',fullPage:true})}
}
console.log((errs.length?'FAIL ':'ok   ')+'keine Fehler',JSON.stringify(errs));await b.close()})();
