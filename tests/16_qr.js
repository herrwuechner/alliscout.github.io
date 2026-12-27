/* Sender: Stand zeigen, alle Bilder einsammeln, Ansicht pruefen. Danach Rundlauf ohne Kamera */
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block',hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||200),tap=async s=>{await p.locator(s).first().tap();await w()};
await E(async()=>{importR(await (await fetch('testdaten/Testspiel_voll.json')).text());UI.dlg=null;const g=S.games[S.games.length-1];S.cur=g.id;tab='live';msg='';save();render()});
await tap('#st');await p.screenshot({path:'menu.png'});
ok('Menue: QR zuerst, dann Live',await E(()=>{const h=[...document.querySelectorAll('#pp h4')].map(x=>x.textContent);return /QR/.test(h[0])&&/Live/.test(h[1])}));
await tap("#pp [data-p='qrshow']");await w(900);await p.screenshot({path:'send.png'});
let st=await E(()=>SYNC.state);ok('Bilder erzeugt',st.frames>3&&st.frames<60,st);console.log('     ganzes Spiel:',st.frames,'Bilder,',st.bytes,'Byte');
const grab=async()=>{const n=(await E(()=>SYNC.state)).frames,m=new Map();for(let t=0;t<400&&m.size<n;t++){const x=await E(()=>{const c=document.getElementById('qrc'),l=document.getElementById('qrn').textContent;return{l,u:c.toDataURL()}});m.set(x.l,x.u);await w(80)}return[...m.entries()].sort((a,b)=>parseInt(a[0].split(' ')[1])-parseInt(b[0].split(' ')[1])).map(x=>x[1])};
const all=await grab();ok('alle Bilder wurden nacheinander gezeigt',all.length==st.frames,[all.length,st.frames]);
fs.writeFileSync('all.json',JSON.stringify(all));
await tap("#pp [data-p='qrset']");await w(900);st=await E(()=>SYNC.state);ok('nur aktueller Satz ist kleiner',st.frames>=1&&st.frames<=8,st);console.log('     ein Satz:',st.frames,'Bilder,',st.bytes,'Byte');
fs.writeFileSync('set.json',JSON.stringify(await grab()));
await tap("#pp [data-p='close']");ok('Schliessen: Erfassung laeuft weiter',await E(()=>document.getElementById('pp').hidden&&tab=='live'&&SYNC.state.frames==0));
/* Inhalt: entpackt identisch */
const rt=await E(async()=>{const d=SYNC._.snapshot(true),z=await SYNC._.squeeze(JSON.stringify(d)),j=JSON.parse(await SYNC._.unsqueeze(z.c,z.b));
 const strip=g=>{const o=Object.assign({},g);for(const k of['hist','jr','ini','bk'])delete o[k];return o};
 const norm=o=>JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
 const diff=[];j.games.forEach(x=>{const u=SYNC._.unpackGame(x),g=strip(S.games.find(y=>y.id==u.id));delete u.hist;if(norm(u)!==norm(g))diff.push([u.set,Object.keys(g).filter(k=>norm(g[k])!==norm(u[k]))])});return{n:j.games.length,diff}});
ok('Entpacken ergibt dieselben Saetze',rt.n==5&&!rt.diff.length,rt);
/* Zwischenstand am Satzende und in der Coach-Info */
await E(()=>{const g=G();g.done=0;delete g.end;UI.brief={k:'H',sc:'set'};render()});await tap("#v [data-a='qrsnd']");await w(700);ok('Coach-Info: Knopf oeffnet den Code',await E(()=>!document.getElementById('pp').hidden&&!!document.getElementById('qrc')));
await tap("#pp [data-p='close']");
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
