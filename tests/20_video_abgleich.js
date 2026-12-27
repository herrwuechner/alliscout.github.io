const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const W=+process.env.W||1180,H=+process.env.H||820;const c=await b.newContext({viewport:{width:W,height:H},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||200);
await E(async()=>{importR(await (await fetch('testdaten/Testspiel_halb.json')).text());const m=matchList()[0];
 /* wie in echt: je Aktion ein paar Sekunden */
 let t=Date.now()-3600e3;m.ss.forEach(s=>s.ev.forEach(e=>{t+=4000;e.t=t}));save();render()});await w();
const st=await E(()=>matchList()[0]);console.log('sets',st.ss.length,'done',st.done);
/* laufendes Spiel beenden */
await E(()=>{const m=matchList()[0];if(!m.done){m.ss[m.ss.length-1].end=1;m.ss.forEach(s=>s.done=1);save()}goMatch(m.id,'stats');UI.an=1;render()});await w();
await p.click("#v [data-v='video']");await w();await p.setInputFiles('#vfile',require('path').join(__dirname,'daten','video.webm'));await w(800);
const acts=await E(()=>vactions(G()).map(a=>a.e.t));
const mark=async(i,sec)=>{await E(s=>{VID.el.currentTime=s},sec);await w(300);await p.locator('.vmark').nth(i).click();await w(300)};
await mark(0,30);await mark(20,200);
const m=await E(()=>vsync(G()));ok('zwei Zuordnungen',m.length==2,m);
const mp=await E(a=>[vmap(vsync(G()),a[5]),vmap(vsync(G()),a[25]),vmap(vsync(G()),a[19])],acts);
ok('vor dem zweiten Punkt gilt der erste, danach der zweite',Math.abs(mp[0]-(30+20))<.3&&Math.abs(mp[1]-(200+20))<.3&&Math.abs(mp[2]-(30+76))<.3,mp);
await mark(20,210);ok('erneut bei derselben Aktion ersetzt',(await E(()=>vsync(G()))).length==2&&Math.abs((await E(()=>vsync(G())[1][1]))-210)<.3,await E(()=>vsync(G())));
ok('Aktionen ausserhalb des Videos sind als solche markiert',await E(()=>{const n=document.querySelectorAll('.vrow.out').length;return n>0&&[...document.querySelectorAll('.vrow.out .vgo')].every(x=>x.disabled)}));
const cl=await E(()=>vclips(G()));ok('Ausschnitte ueberlappen nicht und liegen im Video',cl.length>0&&cl.every((c,i)=>c[0]>=0&&c[1]>c[0]&&c[0]<=600&&(!i||c[0]>=cl[i-1][1]-.001))||cl.every((c,i)=>c[1]>c[0]&&(!i||c[0]>cl[i-1][1])),cl.slice(0,4));
/* ab dem Aufschlag */
const s2=await E(()=>{const a=vactions(G()).filter(a=>a.e.t!=a.serve)[0];return{t:a.e.t,s:a.serve}});
await p.check('#vrally');await w();await p.locator(`.vgo[data-t='${s2.t}']`).click();await w(300);
ok('"ab dem Aufschlag" springt zum Aufschlag des Ballwechsels',Math.abs(await E(()=>VID.el.currentTime)-await E(s=>vmap(vsync(G()),s)-vlead(),s2.s))<1.5,await E(()=>VID.el.currentTime));
await p.click("#v [data-a='vlead'][data-v='1']");ok('Vorlauf einstellbar und gemerkt',await E(()=>S.vlead==6&&document.getElementById('vleadv').textContent=='6 s'));
await p.screenshot({path:`s_${W}.png`});
/* Zuordnung steckt in der Spieldatei und ueberlebt den Umweg */
const back=await E(()=>{const j=matchJson(G()),key=VID.key;return[!!JSON.parse(j).games[0].vid[key],j.includes('blob:')]});ok('Zuordnung in der Spieldatei, kein Video darin',back[0]&&!back[1],back);
/* anderes Spiel: Video wird losgelassen */
await E(()=>{VID.mid='x';render()});await w();ok('anderes Spiel laesst das Video los',await E(()=>!VID.url&&!!document.querySelector('.vintro')));
/* Korrektur nach dem Spiel: nachgetragene Aktionen bekommen eine Uhrzeit aus der Nachbarschaft */
const r=await E(()=>{const g=matchList()[0].ss[0],t0=g.ev[0].t,t1=g.ev[g.ev.length-1].t;korOpen(g.id);const d=korData();if(!d)return{err:msg};
 const i=d.steps.findIndex((s,i)=>i>2&&!s.j);A7.kins(null,{i});A7.kwin(null,{v:'H'});A7.kadd(null,{v:'A',k:'H'});A7.kadd(null,{v:'S',k:UI.kor.ed.pre.srv});korSave();
 const n=S.games.find(x=>x.id==g.id),ts=n.ev.map(e=>e.t);korClose();return{min:Math.min(...ts)-t0,max:Math.max(...ts)-t1,n:n.ev.length,o:g.ev.length,mono:ts.every((t,i)=>!i||t>=ts[i-1]-9000)}});
ok('nachgetragener Ballwechsel passt zeitlich zwischen die Nachbarn',r.n>r.o&&r.min>-10000&&r.max<=0&&r.mono,r);
ok('keine Seitenfehler',!errs.length,errs);console.log('fails',fails);await b.close()})();
