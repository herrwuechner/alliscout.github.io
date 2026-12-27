// Libero-Regeln und Ziehen (Maus und Finger) in Setup und Erfassung
const {chromium}=require('playwright');
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];let fails=0;
 const ok=(n,v,i)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)))};
 for(const touch of[false,true]){
 const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block',hasTouch:touch});const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 const cdp=touch?await c.newCDPSession(p):null,T_=touch?'Finger: ':'Maus: ';
 const center=async sel=>{const r=await p.locator(sel).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
 const drag=async(a,b2)=>{const[x0,y0]=Array.isArray(a)?a:await center(a),[x1,y1]=Array.isArray(b2)?b2:await center(b2);
  if(touch){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/8,y:y0+(y1-y0)*i/8}]});/* kurz stillhalten, sonst wertet Chromium die Geste als Wischen */await p.waitForTimeout(120);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1,y:y1}]});await p.waitForTimeout(80);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  else{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x1,y1,{steps:8});await p.mouse.up()}await p.waitForTimeout(150)};
 const tap=async sel=>{if(touch)await p.locator(sel).first().tap();else await p.locator(sel).first().click();await p.waitForTimeout(120)};
 await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 await p.click("[data-a='htest'][data-v='teams']");await p.waitForTimeout(600);
 await p.evaluate(()=>{const t=T(UI.su.h);t.players.push({n:4,name:'Liv',pos:'L'});UI.su=suNew(UI.su.h,UI.su.a);save();render()});
 const su=()=>p.evaluate(()=>{const u=UI.su;return{lh:u.lh.slice(1),la:u.la.slice(1),p:suPlan(u,'H'),pa:suPlan(u,'A'),pk:UI.pk,msg}});
 let r=await su();ok(T_+'Setup: Libero vorbelegt (Annahme = Abwehr = Lisa), Mitte als Ersatz',r.p.a==3&&r.p.d==3&&''+r.p.sa=='2,5',r);
 // Bank -> Zone
 await drag(".bench .bn[data-key='lh'][data-n='14']",".pc.slot[data-key='lh'][data-z='2']");r=await su();ok(T_+'Setup: Bank auf Zone ziehen',r.lh[1]==14&&!r.lh.includes(5),r);
 await drag(".pc.slot[data-key='lh'][data-z='2']",".pc.slot[data-key='lh'][data-z='4']");r=await su();ok(T_+'Setup: Zonen tauschen durch Ziehen',r.lh[3]==14&&r.lh[1]==7,r);
 await drag(".pc.slot[data-key='lh'][data-z='4']",".bench[data-key='lh'] .bt");r=await su();ok(T_+'Setup: Trikot auf die Bank ziehen',r.lh[3]==0,r);
 await drag(".bench .bn[data-key='lh'][data-n='5']",".pc.slot[data-key='lh'][data-z='4']");r=await su();ok(T_+'Setup: freie Zone wieder besetzen',r.lh[3]==5,r);
 await drag(".bench .bn[data-key='lh'][data-n='4']",".lslot[data-k='H'][data-ph='d']");r=await su();ok(T_+'Setup: zweiten Libero auf "L Abw" ziehen',r.p.a==3&&r.p.d==4,r);
 await drag(".bench .bn[data-key='lh'][data-n='14']",".pc.slot[data-key='la'][data-z='2']");r=await su();ok(T_+'Setup: auf die andere Mannschaft geht nicht',!r.la.includes(14)&&/andere Mannschaft/.test(r.msg),r);
 // Antippen
 await tap(".pc.slot[data-key='lh'][data-z='1']");r=await su();ok(T_+'Setup: Antippen waehlt nur aus, entfernt nicht',r.lh[0]==1&&r.pk&&r.pk.from=='s',r);
 await tap(".pc.slot[data-key='lh'][data-z='2']");r=await su();ok(T_+'Setup: zweite Zone tippen tauscht',r.lh[0]==7&&r.lh[1]==1&&!r.pk,r);
 await tap(".pc.slot[data-key='lh'][data-z='2']");await tap(".pc.slot[data-key='lh'][data-z='1']");r=await su();ok(T_+'Setup: zurueck getauscht',r.lh[0]==1&&r.lh[1]==7,r);
 await tap(".lslot[data-k='H'][data-ph='d']");await tap(".lslot[data-k='H'][data-ph='d']");r=await su();ok(T_+'Setup: L-Feld zweimal tippen leert nur dieses',r.p.d==0&&r.p.a==3,r);
 await tap(".bench .bn[data-key='lh'][data-n='4']");await tap(".lslot[data-k='H'][data-ph='d']");r=await su();ok(T_+'Setup: antippen, dann L-Feld',r.p.d==4,r);
 if(OUT)await p.screenshot({path:OUT+'/setup_'+(touch?'touch':'maus')+'.png'});
 await tap("[data-a='lpo'][data-k='H']");ok(T_+'Setup: Libero-Fenster offen',await p.locator('.pnl.lpn').count()==1);
 if(OUT)await p.screenshot({path:OUT+'/lib_setup.png'});
 await tap("[data-a='lpx0']");
 // Start: Gast schlaegt auf -> Heim in der Annahme mit Lisa
 await p.evaluate(()=>{UI.su.srv='A';render()});await tap("[data-a='start']");if(await p.locator(".dlg [data-a='dlg']").count())await p.evaluate(()=>{act('dlg',{i:UI.dlg.btn.findIndex(b=>b.go)})});
 const st=()=>p.evaluate(()=>{const g=G();return{srv:g.srv,lu:g.lu.H.slice(1),lib:g.lib.H||null,libs:g.libs.H,q:(g.q||[]).map(q=>q.t),hint:g.hint,msg,subs:g.subs.H,sc:g.sc,pm:!!UI.pm,tab,rot:g.rot.H}});
 r=await st();const rel=await p.evaluate(()=>{const g=G();return((g.lu.H.indexOf(3)-setterZone(g,'H'))%6+6)%6});ok(T_+'Start in der Annahme: Libero 3 steht hinten auf dem Mittelblock-Platz',r.lib&&r.lib.n==3&&[2,5].includes(rel),{r,rel});
 // Ziehen ins Spielfeld: genau der Fehler von vorher. Libero raus, dann auf das SICHTBARE Trikot ziehen
 const mb=r.lib.mb;
 await drag(".pc.H[data-n='3']",".bench[data-k='H'] .bt");r=await st();ok(T_+'Libero vom Feld auf die Bank ziehen',!r.lib&&r.lu.includes(mb)&&!r.lu.includes(3),r);
 await p.evaluate(()=>{delete G().lr;render()});
 await drag(".bench .bn[data-k='H'][data-n='3']",`.pc.H[data-n='${mb}']`);r=await st();ok(T_+'Libero von der Bank auf die Mittelblockerin ziehen',r.lib&&r.lib.n==3&&r.lib.mb==mb&&!r.q.length,r);
 await drag(".pc.H[data-n='3']",".bench[data-k='H'] .bt");r=await st();ok(T_+'Gerade eingewechselten Libero wieder rausnehmen = Korrektur ohne Rueckfrage',!r.lib&&!r.q.length,r);
 await drag(".bench .bn[data-k='H'][data-n='3']",`.pc.H[data-n='${mb}']`);r=await st();ok(T_+'und wieder hinein ebenfalls',r.lib&&r.lib.n==3&&!r.q.length,r);
 /* echter zweiter Wechsel im selben Ballwechsel: Stand davor war "nicht auf dem Feld" */
 await p.evaluate(()=>{const g=G();g.lr={H:{p:g.pts.length,m:1,was:''}}});
 await drag(".bench .bn[data-k='H'][data-n='4']",".pc.H[data-n='3']");r=await st();ok(T_+'Zweiter Libero-Wechsel ohne Ballwechsel fragt nach',r.q.join()=='lib'&&r.lib.n==3,r);
 await tap("[data-a='qa'][data-v='1']");r=await st();ok(T_+'"Trotzdem erfassen" tauscht',r.lib&&r.lib.n==4,r);
 await drag(".bench .bn[data-k='H'][data-n='3']",".pc.H[data-n='4']");r=await st();ok(T_+'Zurueck auf Libero 3',r.lib&&r.lib.n==3||r.q.length,r);if(r.q.length)await tap("[data-a='qa'][data-v='1']");
 await p.evaluate(()=>{delete G().lr});
 // Punkt Heim: Side-out, Aufschlag Heim -> Abwehr-Libero 4
 await p.evaluate(()=>{act('pt',{v:'H'})});r=await st();ok(T_+'Nach Side-out: Libero nie vorn oder beim Aufschlag',r.lu.every((n,i)=>!(r.lib&&n==r.lib.n&&(i>=1&&i<=3||(i==0&&r.srv=='H')))),r);
 ok(T_+'Eigener Aufschlag: Abwehr-Libero 4 (falls ein MB hinten ausser Zone 1)',r.lib?r.lib.n==4:true,r);
 // Antippen oeffnet das Menue
 const back=await p.evaluate(()=>{const g=G();for(const z of[5,6]){const n=g.lu.H[z];if(!(g.lib.H&&g.lib.H.n==n))return n}});
 await tap("[data-a='undo']");await p.evaluate(()=>{act('pt',{v:'H'})});
 const pos=await center(`.pc.H[data-n='${back}']`);
 if(touch){await p.touchscreen.tap(pos[0],pos[1])}else await p.mouse.click(pos[0],pos[1]);await p.waitForTimeout(150);
 ok(T_+'Trikot antippen oeffnet Wechsel/Libero-Menue',await p.locator('.pnl.pmn').count()==1,{s:await st(),pos,back,d:await p.evaluate(([x,y])=>({el:document.elementFromPoint(x,y).id+'/'+document.elementFromPoint(x,y).className,pend:pend.act,tut:!!UI.tut,chips:CHIPS.filter(c=>c.k=='H'),bp:UI.bp}),pos)});
 if(OUT&&!touch)await p.screenshot({path:OUT+'/menu.png'});
 await tap("[data-a='pmx']");
 // Verschobene Trikots (Annahmeaufstellung): Ziel ist die sichtbare Spielerin, nicht die Zone darunter
 await p.evaluate(()=>{const g=G();g.srv='A';g.ph='S';pend={};render()});
 const moved=await p.evaluate(()=>{const g=G();for(const c of CHIPS)if(c.k=='H'&&!(g.lib.H&&g.lib.H.n==c.n)){const a=geo(c.x,c.y);if(RZ[a.z]!=c.z)return{n:c.n,z:c.z,shown:RZ[a.z],dort:g.lu.H[RZ[a.z]]}}return null});
 if(moved){await drag(".bench .bn[data-k='H'][data-n='14']",`.pc.H[data-n='${moved.n}']`);const q=await p.evaluate(()=>(G().q||[]).map(q=>q.out));ok(T_+'Wechsel auf verschobenes Trikot nimmt genau diese Spielerin',q.join()==''+moved.n,{moved,q});await tap("[data-a='qa'][data-v='0']")}else ok(T_+'verschobenes Trikot gefunden',false);
 await p.evaluate(()=>{const g=G();g.srv='H';libFix(g,true);render()});
 // Normaler Wechsel: Bank auf Trikot ziehen -> Rueckfrage
 const front=await p.evaluate(()=>G().lu.H[3]);
 await drag(".bench .bn[data-k='H'][data-n='14']",`.pc.H[data-n='${front}']`);r=await st();ok(T_+'Wechsel per Ziehen: Rueckfrage',r.q.join()=='sub',r);
 await tap("[data-a='qa'][data-v='1']");r=await st();ok(T_+'Wechsel ausgefuehrt und gezaehlt',r.lu[2]==14&&r.subs==1,r);
 await drag(".bench .bn[data-k='H'][data-n='3']",".pc.H[data-n='14']");r=await st();ok(T_+'Libero in die Vorderreihe wird abgelehnt',/Vorderreihe/.test(r.msg),r);
 // Trikot auf eine Bankkarte = Wechsel
 await drag(`.pc.H[data-n='14']`,`.bench .bn[data-k='H'][data-n='${front}']`);r=await st();ok(T_+'Trikot auf Bankkarte ziehen = Rueckwechsel',r.q.join()=='sub',r);
 await tap("[data-a='qa'][data-v='1']");r=await st();ok(T_+'Rueckwechsel ausgefuehrt',r.lu[2]==front&&r.subs==2,r);
 // Angriffslinie vom Trikot bleibt Angriffslinie
 await p.evaluate(()=>{pend={};const g=G();g.ph='A';render()});
 const s0=await center(`.pc.H[data-n='${front}']`),cv=await p.locator('#ov').boundingBox();
 await drag(s0,[cv.x+cv.width*.8,cv.y+cv.height*.5]);r=await p.evaluate(()=>pend.act);ok(T_+'Linie vom Trikot ins Feld bleibt ein Angriff',r=='A',r);
 await p.evaluate(()=>{pend={};G().ph='S';render()});
 if(OUT)await p.screenshot({path:OUT+'/live_'+(touch?'touch':'maus')+'.png'});
 await c.close()}
 console.log('pageerrors',JSON.stringify([...new Set(errs)]),'fails',fails);await b.close()})();
