/* App-Huelle nachgestellt: Sichern und Drucken laufen ueber die Plugins */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'});
await c.addInitScript(()=>{window.__log=[];window.print=()=>__log.push(['window.print']);window.Capacitor={isNativePlatform:()=>true,Plugins:{
 Filesystem:{writeFile:async o=>{__log.push(['write',o.path,o.directory,atob(o.data).length]);return{uri:'file:///cache/'+o.path}}},
 Share:{share:async o=>{__log.push(['share',o.files[0]])}},
 Printer:{printWebView:o=>{__log.push(['print',o.name,document.body.classList.contains('printing'),(document.getElementById('printroot')||{}).childElementCount||0,!!document.querySelector('.rep.show')]);return new Promise(r=>{window.__done=r})}}}}});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||300),log=()=>E(()=>__log.splice(0));
ok('Start ohne "zum Home-Bildschirm"-Hinweis',await E(()=>!/Zum Home-Bildschirm/.test(document.getElementById('v').textContent)));
await E(async()=>{importR(await (await fetch('testdaten/Testspiel_voll.json')).text());goMatch(matchList()[0].id,'exp');UI.an=1;render()});await w();
await E(()=>A7.gjson(null,{},G()));await w();let l=await log();ok('Spieldatei sichern: schreiben und teilen',l.length==2&&l[0][0]=='write'&&/\.json$/.test(l[0][1])&&l[0][2]=='CACHE'&&l[0][3]>1000&&l[1][1]=='file:///cache/'+l[0][1],l);
await E(()=>A7.print(null,{},G()));await w(700);l=await log();ok('Statistikbogen ueber das Druck-Plugin, nicht window.print',l.length==1&&l[0][0]=='print'&&/Statistikbogen/.test(l[0][1])&&l[0][4],l);
await E(()=>__done());await w();
await E(()=>{act('tab',{v:'stats'});UI.sv='rep';render()});await w();console.log(await E(()=>[tab,UI.sv,!!repCurrent()]));await E(()=>printReport());await w(600);l=await log();ok('Gegnerblatt ueber das Druck-Plugin mit Inhalt',l.length==1&&l[0][0]=='print'&&/Gegnerblatt/.test(l[0][1])&&l[0][2]&&l[0][3]==1,l);
ok('bleibt stehen, solange der Druckdialog offen ist',await E(()=>document.body.classList.contains('printing')));await E(()=>__done());await w();ok('danach aufgeraeumt',await E(()=>!document.body.classList.contains('printing')&&!document.getElementById('printroot').innerHTML));
await E(()=>A7.rsave(null,{}));await w();l=await log();ok('Bogen als Datei ueber Teilen',l.length==2&&/\.html$/.test(l[0][1]),l);
ok('keine Seitenfehler',!errs.length,errs);console.log('fails',fails);await b.close()})();
