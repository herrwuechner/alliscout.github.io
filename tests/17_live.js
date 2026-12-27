const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
 const mk=async()=>{const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);return p};
 const h=await mk(),c=await mk();const ok=(n,v,x)=>console.log((v?'ok  ':'FAIL')+' '+n+(v?'':' '+JSON.stringify(x)));
 await h.click("[data-a='htest'][data-v='halb']");await h.waitForTimeout(600);await c.click("[data-a='htest'][data-v='teams']");await c.waitForTimeout(600);
 const own=await c.evaluate(()=>JSON.stringify([S.teams,S.games]));
 await h.click('#st');await h.click("#pp [data-p='host']");await h.waitForTimeout(2000);
 await c.click('#st');await c.click("#pp [data-p='client']");await c.waitForTimeout(800);
 await h.waitForTimeout(6000);console.log(await h.evaluate(()=>JSON.stringify(SYNC.state)+' '+document.querySelector('#pp').innerText.slice(0,300)));const offer=await h.evaluate(()=>(document.querySelector('#codeTxt')||{}).value);ok('Angebots-Code',/^VB1:/.test(offer||''),offer&&offer.slice(0,10));
 const paste=async(p,v)=>{await p.evaluate(v=>{const t=document.querySelector('#pin');t.closest('details').open=true;t.value=v},v);await p.click("#pp [data-p='paste']")};
 await paste(c,offer);await c.waitForTimeout(2500);
 const ans=await c.evaluate(()=>(document.querySelector('#codeTxt')||{}).value);ok('Antwort-Code',/^VB1:/.test(ans||''),ans&&ans.slice(0,10));
 await h.click("#pp [data-p='toscan']");await h.waitForTimeout(500);await paste(h,ans);await h.waitForTimeout(3000);
 const st=await c.evaluate(()=>({s:SYNC.state,VIEW,games:S.games.length}));ok('verbunden, Lesegerät zeigt Spiel',st.VIEW&&st.games==2,st);
 await h.evaluate(()=>{document.querySelector('#pp').hidden=true;act('tab',{v:'live'});if(UI.se)act('sec',{});act('pt',{v:'H'})});await c.waitForTimeout(1500);
 const a=await h.evaluate(()=>[G().sc.H,G().sc.A]),z=await c.evaluate(()=>[G().sc.H,G().sc.A]);ok('neuer Punkt kommt an',a+''==z+'',[a,z]);
 // Nachtraegliche Korrektur (gleiche Zahl an Ereignissen, anderer Sieger) kommt auch an
 await h.evaluate(()=>{korOpen(G().id);const d=korData();act('ked',{i:d.steps.length-2});const ed=UI.kor.ed;act('kwin',{v:ed.w=='H'?'A':'H'});act('ksave',{});UI.kor=null;render()});await c.waitForTimeout(1500);
 const sn=()=>JSON.stringify([G().sc,G().srv,G().lu,G().ev.map(e=>[e.k,e.pl,e.res,e.pt||''])]);const ka=await h.evaluate(sn),kz=await c.evaluate(sn);ok('Korrektur kommt an',ka===kz,[ka.slice(0,60),kz.slice(0,60)]);
 await c.evaluate(()=>SYNC.leave());await c.waitForTimeout(400);
 const back=await c.evaluate(o=>({same:o==JSON.stringify([S.teams,S.games]),VIEW,tab}),own);ok('Trennen: eigene Daten wieder da',back.same&&!back.VIEW,back);
 /* Diagnose, wenn Live nicht klappt */
 const d=await h.evaluate(()=>({sub:SYNC._.why(['192.168.178.20'],['192.168.2.30']),gleich:SYNC._.why(['192.168.178.20'],['192.168.178.30']),name:SYNC._.why(['abc.local'],['def.local'])}));
 ok('Diagnose: verschiedene Netze',/verschiedenen/.test(d.sub),d.sub);ok('Diagnose: gleiches Netz, Router blockt',/untereinander|Isolation/.test(d.gleich),d.gleich);ok('Diagnose: nur Geraetenamen',d.name.length>20&&d.name!=d.sub&&d.name!=d.gleich,d.name);
 console.log('pageerrors',JSON.stringify(errs));await b.close()})();
