const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block',acceptDownloads:true});
await ctx.addInitScript(()=>{delete window.showSaveFilePicker;delete window.showOpenFilePicker});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a),w=(t=350)=>p.waitForTimeout(t),tap=async s=>{await p.locator(s).first().click();await w()},shot=n=>p.screenshot({path:`${n}.png`});
const ok=(t,v,x)=>console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)));
const anz=()=>E(()=>{const j=JSON.parse(localStorage.getItem('vbscout1')||'{}');return[(j.games||[]).length,(j.teams||[]).length]}),ist=async(t,a)=>{const r=await anz();ok(t,r.join()==a.join(),r)};
const info=()=>E(()=>`Spiele ${matchList().length} Saetze ${S.games.length} Teams [${S.teams.map(t=>t.name+':'+t.players.length+(t.test?'*':'')).join(', ')}] tab ${tab} peek ${!!UI.peek} dlg ${UI.dlg?UI.dlg.h:'-'}`);
const stored=()=>E(()=>{const j=JSON.parse(localStorage.getItem('vbscout1')||'{}');return `gespeichert: Spiele ${(j.games||[]).length} Teams ${(j.teams||[]).length}`});
const pick=async(sel,files)=>{await p.locator(sel).setInputFiles(files);await w(600)};
const T=require('path').join(__dirname,'..','testdaten')+'/';
// Testspiel ohne Testkennzeichen, wie eine echte Datei
const j=JSON.parse(fs.readFileSync(T+'Testspiel_halb.json'));delete j.test;fs.writeFileSync('echt.json',JSON.stringify(j));
const kader={app:'alliscout',teams:[{name:'Testteam Heim',players:[{n:1,name:'Anna',pos:'S'},{n:99,name:'Neu',pos:'AA'}]}]};fs.writeFileSync('kader.json',JSON.stringify(kader));
await p.goto(process.env.ALLI_URL);await w(700);
console.log('start:',await info());
await pick("input[data-imp='an']",'echt.json');console.log('nur analysieren:',await info(),'|',await stored());await shot('30_peek');await ist('Nur analysieren speichert nichts',[0,0]);ok('Nur analysieren: keine Korrektur moeglich',await p.locator(".stats [data-a='kor']").count()==0);
console.log('Banner:',await p.locator('.peek').count(),'Korrigieren-Knopf:',await p.locator(".stats [data-a='kor']").count());
await tap("[data-a='pclose']");ok('Schliessen entfernt das Spiel wieder',await E(()=>!S.games.length));console.log('geschlossen:',await info(),'|',await stored());
await pick("input[data-imp='an']",'echt.json');await tap("nav [data-v='home']");console.log('ueber Start verlassen:',await info(),'|',await stored());
await pick("input[data-imp='an']",'echt.json');await tap("[data-a='pkeep']");await ist('Uebernehmen speichert Spiel und Kader',[2,2]);console.log('uebernommen:',await info(),'|',await stored());
await tap("nav [data-v='home']");
// Spiel laden, wenn schon eins da ist
await pick("input[data-imp='all']",'echt.json');console.log('Sicherung laden:',await info());await shot('31_backup');await tap('.dlg [data-a=dlg] >> nth=0');console.log('  -> ja:',await info());
await E(()=>importR(JSON.stringify((j=>(j.games.forEach(g=>{g.id+='x';g.m=(g.m||g.id)+'x'}),j))(JSON.parse(JSON.stringify({teams:S.teams,games:S.games}))))));await w();console.log('zweite Datei:',await info());await shot('32_import');
await tap('.dlg [data-a=dlg] >> nth=2');console.log('  -> abbrechen:',await info());
// Kader mit gleichem Namen
await tap("nav [data-v='teams']");await pick('#imp','kader.json');console.log('Kader gleicher Name:',await info());await shot('33_kader');await tap('.dlg [data-a=dlg] >> nth=0');console.log('  -> ersetzen:',await info());
// Kader loeschen, der in Spielen steckt
await tap("[data-a='tdel']");console.log('Kader loeschen mit Spiel:',await info());await shot('34_tdel');await tap('.dlg [data-a=dlg] >> nth=0');
// Spieler mit Aktionen
await E(()=>{const t=S.teams[0];const i=t.players.findIndex(p=>p.n==5);act('pdel',{t:t.id,v:i})});console.log('Spielerin mit Aktionen:',await E(()=>msg));
// Alle Spiele loeschen
await tap("nav [data-v='home']");await tap(".delrow [data-a='cf']");await shot('35_delall');console.log('Frage:',await info(),await E(()=>UI.dlg.chk.map(c=>c.l+'='+c.on)));
await tap('.dlg .bad');await ist('Alle Spiele loeschen behaelt das eigene Team',[0,1]);console.log('  -> geloescht:',await info(),'|',await stored(),'| msg',await E(()=>msg));
// Neuer Kader, loeschen
await tap("nav [data-v='teams']");await tap("[data-a='tnew']");await tap("[data-a='tdel']");console.log('leeren Kader loeschen:',await info());await tap('.dlg .bad');console.log('  -> weg:',await info());
// Standard
await E(()=>{opt().blk=1;UI.dopen={sich:true};render()});await tap("#gb");await tap("[data-a='cf'][data-v='dflt']");await shot('36_dflt');await tap('.dlg .bad');console.log('Standard: blk =',await E(()=>S.opt.blk),'dlg',await E(()=>!!UI.dlg));
// Neu laden: bleibt geloescht
await p.reload();await w(900);await ist('bleibt nach dem Neuladen geloescht',[0,1]);
// Export-Ansicht: Einzeldateien
await E(async()=>{importR(await (await fetch('testdaten/Testspiel_voll.json')).text());tab='exp';UI.dlg=null;render()});await w(); 
await p.evaluate(()=>{UI.dopen={exp:true};render()});
for(const a of['dvw','gjson','csv']){const [d]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),p.locator(`[data-a='${a}']`).click()]);ok('Export '+a,!!d&&d.suggestedFilename().endsWith(a=='gjson'?'.json':'.'+a),d&&d.suggestedFilename())}await shot('37_export');
ok('keine Fehlermeldungen',!errs.length,errs);await b.close()})();
