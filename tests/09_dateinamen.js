// Dateinamen (Saison_Datum_Begegnung), Speichern/Oeffnen je nach Geraet
const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ok=(n,v,i)=>console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)));const errs=[];
 const open=async(init,opts)=>{const c=await b.newContext(Object.assign({viewport:{width:1180,height:820},serviceWorkers:'block',acceptDownloads:true},opts||{}));const p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});await p.addInitScript(init);await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
  await p.evaluate(async()=>{importR(await (await fetch('testdaten/Testspiel_voll.json')).text())});await p.waitForTimeout(400);return p};
 const stem=/^\d{4}-\d{2}_\d{4}-\d{2}-\d{2}_Testteam-Heim_vs_Testteam-Gast/;
 // 1) Normaler Download (Browser ohne Ordnerwahl)
 let p=await open(()=>{delete window.showSaveFilePicker;delete window.showOpenFilePicker});
 let r=await p.evaluate(()=>({s:[season(new Date(2026,11,23)),season(new Date(2027,0,9)),season(new Date(2027,5,30)),season(new Date(2027,6,1)),season(new Date(2099,8,1))]}));ok('Saison von Juli bis Juni',r.s.join()=='2026-27,2026-27,2026-27,2027-28,2099-00',r);
 const got=async fn=>{const d=p.waitForEvent('download',{timeout:5000});await fn();const x=await d;return{n:x.suggestedFilename(),f:await x.path()}};
 const day=await p.evaluate(()=>isoDay(matchDay(G())));
 let x=await got(()=>p.evaluate(()=>act('zipx',{})));ok('ZIP benannt nach Saison, Spieltag, Begegnung',stem.test(x.n)&&x.n.includes(day)&&x.n.endsWith('.zip'),x.n);
 const zb=fs.readFileSync(x.f),zl=[];for(let i=0;i<zb.length-46;i++)if(zb.readUInt32LE(i)===0x02014b50){const n=zb.readUInt16LE(i+28);zl.push(zb.toString('utf8',i+46,i+46+n));i+=45+n}/* Namen aus dem Inhaltsverzeichnis des ZIP */
 ok('Alle Dateien im ZIP tragen Begegnung und Datum',zl.length==6&&zl.every(n=>stem.test(n))&&zl.filter(n=>/_Kader_Testteam-(Heim|Gast)\.json$/.test(n)).length==2,zl);
 x=await got(()=>p.evaluate(()=>act('bogen',{})));ok('Statistikbogen benannt',stem.test(x.n)&&x.n.endsWith('_Statistikbogen.html'),x.n);
 x=await got(()=>p.evaluate(()=>act('share',{})));ok('Stand teilen benannt',stem.test(x.n)&&x.n.endsWith('.json'),x.n);
 for(const k of['gjson','dvw','csv']){await p.evaluate(()=>{UI.an=0;tab='exp';UI.dopen={exp:true};render()});x=await got(()=>p.click("[data-a='"+k+"']"));ok('Einzeldatei '+k+' benannt',stem.test(x.n),x.n)}
 await p.evaluate(()=>{S.games.forEach(s=>{s.t0=Date.now()-9e8;s.ev.forEach(e=>e.t=s.t0)})});x=await got(()=>p.evaluate(()=>act('texp',{t:S.teams[0].id})));ok('Kader ohne Spiel heute: Saison, Datum, Team',/^\d{4}-\d{2}_\d{4}-\d{2}-\d{2}_Kader_Testteam-Heim\.json$/.test(x.n),x.n);
 await p.evaluate(()=>{const g=S.games[S.games.length-1];S.games.forEach(s=>{s.t0=Date.now()});S.games.forEach(s=>s.ev.forEach(e=>e.t=Date.now()))});
 x=await got(()=>p.evaluate(()=>act('texp',{t:S.teams[0].id})));ok('Kader bei Spiel heute: mit Begegnung',stem.test(x.n)&&x.n.endsWith('_Kader_Testteam-Heim.json'),x.n);
 x=await got(()=>p.evaluate(()=>act('rsv',{})));ok('Alle Kader benannt',/_Kader_alle\.json$/.test(x.n),x.n);
 x=await got(()=>p.evaluate(()=>act('hbak',{})));ok('Sicherung benannt',/^\d{4}-\d{2}_\d{4}-\d{2}-\d{2}_AlliScout-Sicherung\.json$/.test(x.n),x.n);
 await p.reload();await p.waitForTimeout(500);/* Chrome drosselt ab dem elften automatischen Download */
 x=await got(()=>p.evaluate(()=>act('setx',{})));ok('Einstellungen benannt',/_Einstellungen\.json$/.test(x.n),x.n);
 await p.evaluate(()=>{window.print=()=>{window.__t=document.title;dispatchEvent(new Event('afterprint'))};UI.an=0;tab='exp';render();act('print',{})});await p.waitForTimeout(800);
 r=await p.evaluate(()=>({t:window.__t,now:document.title}));ok('PDF-Name beim Drucken, Titel danach zurueck',stem.test(r.t||'')&&r.now.startsWith('AlliScout'),r);
 // normales Dateifeld bleibt nutzbar
 await p.evaluate(()=>{tab='teams';UI.an=0;render()});await p.locator('#imp').setInputFiles({name:'k.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'alliscout',teams:[{id:'n1',name:'Neuteam',players:[{n:4,name:'Ida',pos:'S'}]}]}))});await p.waitForTimeout(400);
 ok('Datei laden ueber normales Dateifeld',await p.evaluate(()=>S.teams.some(t=>t.name=='Neuteam')));
 // 2) Chrome/Edge: Ordnerwahl mit fester Kennung
 p=await open(()=>{window.__log=[];window.showSaveFilePicker=async o=>{__log.push(['save',o.id,o.suggestedName]);return{name:o.suggestedName,createWritable:async()=>({write:async b=>{__log.push(['bytes',b.size])},close:async()=>{}})}};
  window.showOpenFilePicker=async o=>{__log.push(['open',o.id]);if(window.__abort)throw new DOMException('x','AbortError');return[{getFile:async()=>new File([JSON.stringify({app:'alliscout',teams:[{id:'n2',name:'Pickerteam',players:[{n:7,name:'Uma',pos:'AA'}]}]})],'k.json')}]}});
 await p.evaluate(()=>act('texp',{t:S.teams[0].id}));await p.waitForTimeout(300);
 await p.evaluate(()=>{tab='teams';UI.an=0;render()});await p.click('label.filebtn:has(#imp)');await p.waitForTimeout(400);
 r=await p.evaluate(()=>({log:__log,t:S.teams.some(t=>t.name=='Pickerteam')}));ok('Speichern und Oeffnen nutzen denselben gemerkten Ordner',r.log[0][1]=='alliscout'&&r.log[1][1]>0&&r.log[2].join()=='open,alliscout'&&r.t,r);
 let chooser=0;p.on('filechooser',()=>chooser++);await p.evaluate(()=>{window.__abort=1;tab='home';render()});await p.click("label.filebtn:has(input[data-imp='all'])");await p.waitForTimeout(400);ok('Abbrechen oeffnet keinen zweiten Dialog',chooser==0,chooser);
 // 3) iPad: Teilen-Menue mit genau einer Datei
 p=await open(()=>{delete window.showSaveFilePicker;delete window.showOpenFilePicker;window.__sh=[];navigator.canShare=()=>true;navigator.share=async d=>{__sh.push({keys:Object.keys(d),n:d.files.map(f=>f.name)})}},{userAgent:devices['iPad Pro 11'].userAgent,hasTouch:true});
 let dls=0;p.on('download',()=>dls++);await p.evaluate(()=>{act('zipx',{})});await p.waitForTimeout(300);await p.evaluate(()=>{act('texp',{t:S.teams[1].id})});await p.waitForTimeout(300);
 r=await p.evaluate(()=>__sh);ok('iPad: Speichern ueber Teilen-Menue, nur eine Datei',r.length==2&&r.every(s=>s.keys.join()=='files'&&s.n.length==1)&&stem.test(r[0].n[0])&&dls==0,{r,dls});
 console.log('pageerrors',JSON.stringify([...new Set(errs)]));await b.close()})();
