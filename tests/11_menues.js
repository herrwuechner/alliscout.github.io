const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let c,p,fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
for(const[nm,vp]of[['iPad',{width:1180,height:820}],['iPhone',{width:390,height:844}]]){
 if(c)await c.close();c=await b.newContext({viewport:vp,serviceWorkers:'block',hasTouch:true});p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 const E=(f,a)=>p.evaluate(f,a),w=()=>p.waitForTimeout(150),tap=async s=>{await p.locator(s).first().tap();await w()},txt=()=>E(()=>document.querySelector('#v').innerText);
 const setup=()=>E(async()=>{S.games=[];S.teams=[];S.cur='';importR(await (await fetch('testdaten/Testspiel_halb.json')).text());UI.dlg=null;msg='';tab='setup';UI.su=null;render()});
 await setup();await w();const T_=nm+': ';
 /* Setup: Spielformat direkt */
 await p.selectOption('select[data-fmt]','2-20');await w();ok(T_+'Spielformat im Setup waehlbar',await E(()=>opt().win==2&&opt().p==20&&!UI.gp));
 await E(()=>{UI.su.sh=UI.su.lh[1];UI.su.sa=UI.su.la[1]});
 /* Setup: Libero-Fenster, ein Plan fuer beides */
 await tap(".lpb[data-k='H']");ok(T_+'Libero-Fenster: ein Plan',await E(()=>document.querySelectorAll('.pnl.lpn select').length==1&&document.querySelectorAll('.pnl.lpn .lpl').length==1));
 await tap(".lpc [data-f='sb'][data-i='2']");ok(T_+'Ein Plan: gilt fuer Annahme und Abwehr',await E(()=>{const P=suPlan(UI.su,'H');return String(P.sa)==String(P.sd)}),await E(()=>suPlan(UI.su,'H')));
 await tap(".lpc [data-f='sb'][data-i='2']");
 await tap("[data-lp='sep']");ok(T_+'Getrennt: zwei Auswahlen',await E(()=>document.querySelectorAll('.pnl.lpn select').length==2&&document.querySelectorAll('.pnl.lpn .lpl').length==2));
 await tap(".lpc [data-f='sd'][data-i='0']");ok(T_+'Getrennt: Abwehr einzeln',await E(()=>{const P=suPlan(UI.su,'H');return P.sd.includes(0)!=P.sa.includes(0)}),await E(()=>suPlan(UI.su,'H')));
 await tap("[data-lp='sep']");ok(T_+'Wieder zusammen: Abwehr = Annahme',await E(()=>{const P=suPlan(UI.su,'H');return P.a==P.d&&String(P.sa)==String(P.sd)&&document.querySelectorAll('.pnl.lpn .lpl').length==1}),await E(()=>suPlan(UI.su,'H')));
 await tap("[data-a='lpx0']");
 await E(()=>{A7.start0();msg='';save();render()});await w();
 /* Kopfzeile */
 ok(T_+'Kein zweiter Umschalter in der Kopfzeile',await E(()=>!document.getElementById('tg')&&!document.querySelector("[data-a='toggle']")));
 ok(T_+'Kein zweiter Einstellungsknopf beim Spielstand',await E(()=>!document.querySelector(".mini [data-a='mp']")&&document.querySelectorAll('.mini button').length==2));
 ok(T_+'Reiter haben sichtbaren Namen',await E(()=>[...document.querySelectorAll('nav button')].every(b=>[...b.querySelectorAll('span')].some(s=>s.offsetWidth>0&&s.textContent))));
 ok(T_+'Nichts laeuft seitlich raus',await E(()=>document.documentElement.scrollWidth<=innerWidth));
 /* Einstellungen: ein Fenster, Abschnitte bleiben offen, Position bleibt */
 await tap('#gb');ok(T_+'Einstellungen: Schalter erst eingeklappt',!(await p.locator(".pnl.gp [data-opt='blk']").isVisible()));
 const ord=await E(()=>[...document.querySelectorAll('.pnl.gp>.tgl2>b,.pnl.gp>details>summary,.pnl.gp>.row .on')].map(x=>x.firstChild.textContent.trim()).join('|'));
 ok(T_+'Reihenfolge der Einstellungen',ord=='Profil|Einzelne Schalter|Annahme-Aufstellung|Aufstellung bei Angriff und Abwehr|Ansicht beim Erfassen|Heatmaps in der Auszeit|Spielformat|Einstellungen sichern oder zurücksetzen|Fertig',ord);
 await tap(".pnl.gp details[data-d='sw']>summary");await p.locator(".pnl.gp [data-opt='call']").scrollIntoViewIfNeeded();const y0=await E(()=>{const g=document.querySelector('.pnl.gp');g.scrollTop=90;return g.scrollTop});
 await tap(".pnl.gp [data-opt='call']");const st=await E(()=>({call:opt().call,open:document.querySelector(".pnl.gp details[data-d='sw']").open,y:document.querySelector('.pnl.gp').scrollTop}));
 ok(T_+'Schalter umlegen: Abschnitt offen, Fenster springt nicht',st.call==1&&st.open&&y0>0&&Math.abs(st.y-y0)<3,{st,y0});
 await tap(".pnl.gp [data-opt='call']");await tap(".pnl.gp button[data-a='gp']");
 /* Wechsel ueber das Trikotfenster: regelgerecht ohne Rueckfrage */
 const who=await E(()=>{const g=G(),k='A',out=g.lu[k][4],inn=T(g.a).players.find(p=>!g.lu[k].includes(p.n)&&!isLib(g,k,p.n)&&!(g.lib[k]&&g.lib[k].mb==p.n)).n;UI.pm={k,n:out};render();return{out,inn}});
 await tap(`[data-a='pmdo'][data-n='${who.inn}']`);let r=await E(()=>({lu:G().lu.A,q:(G().q||[]).length,subs:G().subs.A,hint:G().hint}));
 ok(T_+'Wechsel aus dem Trikotfenster sofort erfasst',r.lu.includes(who.inn)&&!r.q&&r.subs==1&&/Wechsel:/.test(r.hint),r);
 await tap("[data-a='undo']");ok(T_+'Rueckgaengig nimmt ihn zurueck',await E(o=>G().lu.A.includes(o)&&G().subs.A==0,who.out));
 /* Regelverstoss fragt weiterhin */
 await E(()=>{G().subs.A=0;const g=G();g.pair={A:[{a:g.lu.A[4],b:999,back:1}]};UI.pm={k:'A',n:g.lu.A[4]};render()});
 await tap(`[data-a='pmdo'][data-n='${who.inn}']`);ok(T_+'Bei Regelverstoss bleibt die Rueckfrage',await E(()=>G().q&&G().q.length==1&&G().subs.A==0),await E(()=>[G().q,msg]));
 await E(()=>{G().q=[];G().pair={};msg='';render()});
 /* Libero im laufenden Spiel */
 await tap(".tools2 [data-a='lpo']");ok(T_+'Libero im Spiel: Sofort-Knoepfe oben, Ausfall eingeklappt',await E(()=>/Sofort wechseln/.test(document.querySelector('.pnl.lpn').innerText)&&!document.querySelector(".pnl.lpn details[data-d='lost']").open));
 await tap("[data-a='lpx0']");
 /* Korrigieren */
 await E(()=>{act('pt',{v:'H'});act('pt',{v:'A'})});await tap(".tools2 [data-a='kor']");
 ok(T_+'Korrigieren: Ballwechsel zuerst, Stand jetzt eingeklappt',await E(()=>{const k=document.querySelector('.pnl.kor');return k.querySelector('.klist').offsetTop<k.querySelector("details[data-d='stand']").offsetTop&&!k.querySelector("details[data-d='stand']").open}));
 await tap(".pnl.kor details[data-d='stand']>summary");const s0=await E(()=>G().sc.H);await tap(".pnl.kor [data-a='pt'][data-v='H']");
 ok(T_+'Stand jetzt: Punkt geht, Abschnitt bleibt offen',await E(s=>G().sc.H==s+1&&document.querySelector(".pnl.kor details[data-d='stand']").open,s0));
 await tap("[data-a='kx']");
 /* Hilfe */
 await tap('#hb');ok(T_+'Kurzhilfe nach Themen',await E(()=>document.querySelectorAll('.pnl.help details').length>=7));
 await tap(".pnl.help [data-a='hp']");
 /* Koppeln */
 await tap('#st');ok(T_+'Koppeln ohne Zeichensalat, Anleitung eingeklappt',await E(()=>{const t=document.querySelector('#pp');return !/U0001/.test(t.innerText)&&!t.querySelector('.pk details').open&&/selben WLAN/.test(t.innerText)}),await E(()=>document.querySelector('#pp').innerText.slice(0,300)));
 await E(()=>{const x=[...document.querySelectorAll('#pp button')].find(b=>/Schlie/.test(b.textContent));x&&x.click()});await w();
 /* Export */
 await tap("nav [data-v='exp']");ok(T_+'Export: drei Hauptwege, Rest eingeklappt',(await p.locator("[data-a='zipx']").isVisible())&&!(await p.locator("[data-a='dvw']").isVisible()));
 await tap("details[data-d='exp']>summary");ok(T_+'Export: Einzeldateien aufklappbar',await p.locator("[data-a='dvw']").isVisible());
 /* Startseite */
 await tap("nav [data-v='home']");ok(T_+'Start: ein Knopf zu den Einstellungen',await E(()=>document.querySelectorAll('.hsec [data-a="gp"]').length==1&&!document.querySelector('.hsec [data-a="wz"]')));
}
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
