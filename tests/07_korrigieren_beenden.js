const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const p=await (await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'})).newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
const ok=(t,v,x)=>console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x))),S_=f=>p.evaluate(f),shot=n=>p.screenshot({path:`${n}.png`}),w=(t=250)=>p.waitForTimeout(t);
const tap=async sel=>{await p.locator(sel).first().click();await w()};
const st=()=>S_(()=>{const g=G();return g?`Satz ${g.set} ${g.sc.H}:${g.sc.A} srv ${g.srv} rot ${g.rot.H}/${g.rot.A} ev ${g.ev.length} done ${g.done} msg=${msg}`:'kein Satz; msg='+msg});
await p.goto(process.env.ALLI_URL);await w(600);
await tap("[data-a='htest'][data-v='halb']");await w(600);console.log('geladen:',await st());await shot('01_live');
await tap(".tools2 [data-a='kor']");await shot('02_kor_liste');console.log('Ballwechsel in Liste:',await p.locator('.klist .kr').count(),'markiert:',await p.locator('.klist .kr.flag').count(),'Eintraege:',await p.locator('.klist .kj').count());
const before=await S_(()=>JSON.stringify(G()));ok('Liste zeigt die Ballwechsel',await p.locator('.klist .kr').count()>5);
// vorletzten Ballwechsel oeffnen und Sieger tauschen
await p.locator('.klist .kr').nth(2).click();await w();await shot('03_kor_edit');
const cur=await p.locator("[data-a='kwin'].on").getAttribute('data-v');
await tap(`[data-a='kwin'][data-v='${cur=='H'?'A':'H'}']`);await shot('04_kor_edit_tausch');await tap("[data-a='ksave']");await shot('05_kor_danach');
console.log('nach Siegertausch:',await st(),'markiert:',await p.locator('.klist .kr.flag').count());
const fl=p.locator('.klist .kr.flag');if(await fl.count()){await fl.last().click();await w();await shot('06_markiert');await tap("[data-a='ksave']");console.log('markierten uebernommen:',await st(),'markiert:',await p.locator('.klist .kr.flag').count())}
while(await p.locator("[data-a='kund']:not([disabled])").count())await tap("[data-a='kund']");
ok('Alle Korrekturen zurueckgenommen ergibt den alten Stand',await S_(()=>JSON.stringify([G().sc,G().lu,G().rot,G().srv,G().ev.length]))==JSON.stringify((j=>[j.sc,j.lu,j.rot,j.srv,j.ev.length])(JSON.parse(before))));
// Ballwechsel loeschen
await p.locator('.klist .kr').nth(1).click();await w();await tap("[data-a='kdelr']");await shot('07_loeschfrage');await tap('.dlg .bad');console.log('geloescht:',await st());
// nachtragen
await tap("[data-a='kins'][data-i='-1']");await tap("[data-a='kwin'][data-v='H']");await tap("[data-a='kadd'][data-v='A'][data-k='H']");await shot('08_nachtragen');await tap("[data-a='ksave']");console.log('nachgetragen:',await st());
// Wechsel nachtragen
await tap("[data-a='ksubnew']");
const at=await p.locator("select[data-kf='at'] option").evaluateAll(o=>o.map(x=>x.value));await p.selectOption("select[data-kf='at']",at[Math.max(0,at.length-6)]);await w();
const opts=async f=>p.locator(`select[data-kf='${f}'] option`).evaluateAll(o=>o.map(x=>x.value).filter(v=>v!='0'));
const out=(await opts('out'))[2];await p.selectOption("select[data-kf='out']",out);await w();const inn=(await opts('inn'))[0];await p.selectOption("select[data-kf='inn']",inn);await w();await shot('09_wechsel');
await tap("[data-a='ksubgo']");console.log('Wechsel nachgetragen:',out,'->',inn,await st(),'Eintraege:',await p.locator('.klist .kj').count(),'markiert:',await p.locator('.klist .kr.flag').count());await shot('10_nach_wechsel');
await tap("[data-a='kjdel']");await tap('.dlg .bad');console.log('Wechsel entfernt:',await st(),'Eintraege:',await p.locator('.klist .kj').count(),'markiert:',await p.locator('.klist .kr.flag').count());
await tap("[data-a='kstart']");await shot('11_satzbeginn');await tap("[data-a='krot'][data-v='1']");console.log('Start gedreht:',await st());await tap("[data-a='krot'][data-v='-1']");console.log('zurueck gedreht:',await st());await tap("[data-a='kcan']");
await tap("[data-a='kx']");console.log('zu:',await st(),await p.locator('.korov').count());
await tap("[data-a='undo']");console.log('Rueckgaengig im Feld:',await st());
// Lebenszyklus
await tap(".sb2 [data-a='mend']");await shot('12_beenden');await tap('.dlg [data-a=dlg].on, .dlg .on[data-a=dlg]');await w();console.log('beendet:',await st(),await S_(()=>tab));await shot('13_beendet_stats');
await tap("nav [data-v='live']");await shot('14_beendet_live');ok('Beendetes Spiel hat kein Erfassungsfeld',await p.locator('#ov').count()==0);
await tap("nav [data-v='home']");await shot('15_home');
await tap("[data-a='mreopen']");await tap('.dlg [data-a=dlg] >> nth=0');console.log('wieder offen:',await st(),await S_(()=>tab));
await tap("nav [data-v='home']");await tap("[data-a='hdel']");await shot('16_loeschen');await tap('.dlg .bad');ok('Spiel loeschen raeumt Saetze und Kader weg',await S_(()=>!S.games.length&&!S.teams.length),await S_(()=>[S.games.length,S.teams.length,msg]));await shot('17_nach_loeschen');
// Setup -> Start
await tap("[data-a='htest'][data-v='teams']");await w(700);await shot('18_setup');
await S_(()=>{UI.su.sh=UI.su.sh||UI.su.lh[1];UI.su.sa=UI.su.sa||UI.su.la[1]});await tap("[data-a='start']");await shot('19_startfrage');await tap('.dlg [data-a=dlg] >> nth=0');console.log('gestartet:',await st());
// zweites Spiel, waehrend eines laeuft
await tap("nav [data-v='home']");await tap("[data-a='hnew']");await S_(()=>{UI.su.sh=UI.su.sh||UI.su.lh[1];UI.su.sa=UI.su.sa||UI.su.la[1]});await tap("[data-a='start']");await shot('20_start_zweites');await tap('.dlg [data-a=dlg] >> nth=0');
ok('Zweites Spiel: das erste wird beendet',await S_(()=>matchList().map(m=>m.done?1:0).sort().join())=='0,1',await S_(()=>matchList().map(m=>m.done)));
// iPhone
await p.setViewportSize({width:390,height:844});await w();await tap(".tick, [data-a='kor']").catch(()=>{});
await S_(()=>{const g=G();for(let i=0;i<5;i++)act('pt',{v:i%2?'H':'A'});korOpen(g.id);render()});await w();await shot('21_iphone_liste');await p.locator('.klist .kr').nth(1).click();await w();await shot('22_iphone_edit');
ok('keine Fehlermeldungen',!errs.length,errs);await b.close()})();
