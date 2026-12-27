const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(process.env.ALLI_URL);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(800);
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(600);
 await p.click("[data-a='htest'][data-v='halb']");await p.waitForTimeout(600);
 const r=await p.evaluate(async()=>({tab,g:S.games.length,fonts:[...document.fonts].filter(f=>f.status=='loaded').length,caches:await caches.keys(),profil:profOf()}));const ok=(t,v,x)=>console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)));
 ok('ohne Netz: App startet und laedt ein Testspiel',r.tab=='live'&&r.g==2,r);ok('ohne Netz: Schriften da',r.fonts>0,r);
 /* jede Datei der App steht in der Liste fuer den Offline-Speicher */
 const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8'),sw=rd('sw.js'),html=rd('index.html');
 const need=[...html.matchAll(/(?:src|href)="([^"#:?]+\.(?:js|css|html|json|png|svg|woff2))"/g)].map(m=>m[1].replace(/^\.\//,'')).concat(fs.readdirSync(path.join(root,'js')).map(f=>'js/'+f),['recht.html']);
 const miss=[...new Set(need)].filter(f=>!sw.includes("'"+f+"'")&&!sw.includes("'./"+f+"'"));ok('alle Dateien im Offline-Speicher gelistet',!miss.length,miss);
 const ver=/APP_VER='([^']+)'/.exec(rd('js/kern.js'))[1];ok('Versionsnummer passt zu Offline-Speicher, Testdaten und README',sw.includes('v'+ver+'-')&&fs.readdirSync(path.join(root,'testdaten')).every(f=>rd('testdaten/'+f).includes('"version":"'+ver+'"'))&&rd('README.md').includes('**Version '+ver+'**'),ver);
 ok('keine Seitenfehler',!errs.length,errs);await b.close()})();
