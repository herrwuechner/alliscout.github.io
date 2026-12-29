// Uebungen auf dem Spielfeld: Linien treffen, Zuschauen und nachzeichnen, Ballwechsel selbst erfassen
const {chromium}=require('playwright');
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
 const ok=(n,v,i)=>console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)));
 for(const trib of[0,1]){const T_=trib?'Tribüne: ':'Normal: ';
 const c=await b.newContext({viewport:trib?{width:1024,height:1366}:{width:1180,height:820},serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 const w=(ms=80)=>p.waitForTimeout(ms),click=async s=>{await p.locator(s).first().click({timeout:4000});await w()};
 const shot=async n=>{if(OUT)await p.screenshot({path:`${OUT}/26_${trib}_${n}.png`})};
 await p.goto(process.env.ALLI_URL);await w(400);
 await p.evaluate(t=>{if(t)S.dev={trib:1};tab='learn';save();render()},trib);await w();
 const cards=await p.evaluate(()=>[...document.querySelectorAll('.lcard h3')].map(e=>e.textContent));
 ok(T_+'Lernbereich zeigt sieben Karten mit den neuen Uebungen',cards.length==7&&['Linien treffen','Zuschauen und nachzeichnen','Ballwechsel selbst erfassen'].every(x=>cards.includes(x)),cards);
 await shot('uebersicht');
 const before=await p.evaluate(()=>JSON.stringify([S.teams,S.games,S.cur,S.opt||null]));
 /* Zeichnen in Feldkoordinaten auf einer Zeichenflaeche */
 const line=async(sel,l)=>{const q=await p.evaluate(([sel,l])=>{const cv=document.querySelector(sel),r=cv.getBoundingClientRect(),at=(x,y)=>cv.dataset.rot?[r.left+y/11*r.width,r.top+(20-x)/20*r.height]:[r.left+x/20*r.width,r.top+y/11*r.height];return[at(l[0],l[1]),at((l[0]+l[2])/2,(l[1]+l[3])/2),at(l[2],l[3])]},[sel,l]);
  await p.mouse.move(...q[0]);await p.mouse.down();await p.mouse.move(...q[1]);await p.mouse.move(...q[2]);await p.mouse.up();await w()};
 const solve=()=>p.evaluate(()=>{const t=UI.dr.task,mid=r=>[r[0]+r[2]/2,r[1]+r[3]/2],a=t.serve?[.5,8]:mid(zRect(0,t.from,t.fs)),z=t.out?[19.6,5.5]:mid(zRect(1,t.to,t.ts));return[...a,...z]});

 /* ---------- Linien treffen ---------- */
 for(const lv of[1,2,3]){await click(`[data-a='drgo'][data-k='line'][data-v='${lv}']`);
  ok(T_+`Stufe ${lv}: Uebungsfeld ${trib?'gedreht':'quer'}`,await p.evaluate(t=>{const r=document.getElementById('dcv').getBoundingClientRect();return t?r.height>r.width*1.5&&r.bottom<=innerHeight+1:r.width>r.height*1.5&&r.bottom<=innerHeight+1},trib),0);
  if(lv==1){const t=await p.evaluate(()=>UI.dr.task.to);await line('#dcv',[9,5,3,5]);
   ok(T_+'Linie in die falsche Richtung zaehlt nicht',await p.evaluate(()=>UI.dr.i==0&&!UI.dr.res&&!!UI.dr.note),0);
   const wrong=await p.evaluate(t=>{const r=zRect(1,t==1?5:1);return[.5,8,r[0]+1.5,r[1]+1.5]},t);await line('#dcv',wrong);
   ok(T_+'Falsche Zone wird als daneben gemeldet',await p.evaluate(()=>UI.dr.res&&!UI.dr.res.ok)&&/Nicht getroffen/.test(await p.locator('.dfb').innerText()),0);
   await click("[data-a='drnext']")}
  let good=0;for(let i=lv==1?1:0;i<10;i++){await line('#dcv',await solve());good+=await p.evaluate(()=>UI.dr.res&&UI.dr.res.ok?1:0);if(i==2)await shot('linie'+lv);await click("[data-a='drnext']")}
  const res=await p.evaluate(lv=>({txt:document.querySelector('#v .lesson p').textContent,best:S.best['line'+lv]}),lv);
  ok(T_+`Stufe ${lv}: richtige Linien zaehlen (Zonen${lv==3?' und Unterfelder':''})`,good==(lv==1?9:10)&&res.best.h==good&&res.txt.includes(good+' von 10'),[good,res]);await click("[data-a='drx']")}

 /* ---------- Zuschauen und nachzeichnen ---------- */
 await click("[data-a='drgo'][data-k='see'][data-v='2']");await click("[data-a='drplay']");
 ok(T_+'Waehrend der Ball fliegt, wird nichts angenommen',await p.evaluate(()=>UI.dr.phase=='play'&&!document.getElementById('dcv').onpointerdown),0);
 let good=0;for(let i=0;i<10;i++){await p.waitForFunction(()=>UI.dr.phase=='draw',null,{timeout:8000});await w(60);
  if(i==1){await click("[data-a='drplay']");await p.waitForFunction(()=>UI.dr.phase=='draw',null,{timeout:8000});await w(60)}
  await line('#dcv',await p.evaluate(()=>[...UI.dr.task.a,...UI.dr.task.b]));good+=await p.evaluate(()=>UI.dr.res&&UI.dr.res.ok?1:0);if(i==2)await shot('zuschauen');await click("[data-a='drnext']")}
 ok(T_+'Nachgezeichnete Wege werden als Treffer gewertet',good==10&&await p.evaluate(()=>S.best.see2.h==10&&S.best.see2.e<.3),good);await click("[data-a='drx']");

 /* ---------- Ballwechsel selbst erfassen ---------- */
 await click("[data-a='rygo']");
 ok(T_+'Ballwechsel: echtes Erfassungsfeld'+(trib?' in der Tribünen-Ansicht':''),await p.locator('.rcard').count()==1&&await p.locator('.live.trib').count()==trib&&await p.locator('#ov').count()==1,await p.locator('.live.trib').count());
 await click("[data-a='ryview']");ok(T_+'Ansehen spielt den Ball auf dem Feld ab',await p.locator('.ct .rfly').count()==1,0);await w(1200);await shot('ballwechsel');
 const capture=async(i,change)=>{const R=await p.evaluate(i=>RALLY[i],i);const needTap=[];
  for(let j=0;j<R.st.length;j++){const s=Object.assign({},R.st[j],change&&change[j]);
   if(s.a=='S'&&s.to==null){await click("[data-a='sfault']");continue}
   if(s.a=='R')continue;
   const l=await p.evaluate(s=>{const m=(k,z)=>cn(...zctr(k,z,'',1));if(s.a=='S'){const a=cn(...(s.k=='H'?[.5,8.5]:[19.5,2.5]));return[...a,...m(opp(s.k),s.to)]}const a=m(s.k,s.fz);return[...a,...(s.to?m(opp(s.k),s.to):cn(s.k=='H'?19.6:.4,5.5))]},s);
   await line('#ov',l);
   if(s.ty&&s.ty!='F'&&s.ty!='h')await click(`[data-a='ty'][data-v='${s.ty}']:enabled:visible`);
   if(s.a=='S'){const r=Object.assign({},R.st[j+1],change&&change[j+1]);
    if(r.pl&&await p.evaluate(()=>pend.rl)!=r.pl){needTap.push(r.pl);const q=await p.evaluate(n=>{const c=CHIPS.find(c=>c.n==n&&c.k==opp(pend.k));return[c.x,c.y]},r.pl);const at=await p.evaluate(q=>{const cv=$('#ov'),r=cv.getBoundingClientRect();return cv.dataset.rot?[r.left+q[1]/11*r.width,r.top+(20-q[0])/20*r.height]:[r.left+q[0]/20*r.width,r.top+q[1]/11*r.height]},q);await p.mouse.click(...at);await w()}
    await click(`[data-a='res'][data-v='${r.res}']`)}
   else if(s.to!==0)await click(`[data-a='res'][data-v='${s.res}']`);
   else ok(T_+'Linie ins Aus zaehlt die App selbst als Fehler',await p.evaluate(()=>G().ev[G().ev.length-1].res=='='),0)}
  return needTap};
 const n=await p.evaluate(()=>RALLY.length);
 /* erster Versuch mit Fehler: falsche Zielzone und Wertung */
 await capture(0,[{to:1},{res:'-'}]);
 ok(T_+'Vor dem Punkt bleibt die Aufgabe stehen',/bekommt den Ball/.test(await p.locator('.rcard').innerText()),0);
 await p.evaluate(()=>{act('pt',{v:'A'})});let card=await p.locator('.rcard').innerText();
 ok(T_+'Abweichungen werden benannt (Ziel und Wertung)',/Ziel Zone 1 statt Zone 5/.test(card)&&/Bewertung - statt =/.test(card),card);
 await click("[data-a='ryagain']");ok(T_+'Noch einmal setzt den Ballwechsel zurueck',await p.evaluate(()=>G().ev.length==0&&G().sc.H+G().sc.A==0),0);
 const taps=[];for(let i=0;i<n;i++){taps.push(await capture(i));card=await p.locator('.rcard').innerText();
  ok(T_+`Ballwechsel ${i+1} richtig erfassbar`,/Alles richtig/.test(card),[card,await p.evaluate(()=>G().ev.map(e=>[e.act,e.k,e.pl,e.res,e.fz,e.to,e.ty]))]);
  if(i==1)await shot('ergebnis');if(i<n-1)await click("[data-a='rynext']")}
 ok(T_+'Am Ende die Summe',/Insgesamt (\d+) von \1\./.test(card),card);
 await click("[data-a='rydone']");
 const after=await p.evaluate(()=>({s:JSON.stringify([S.teams,S.games,S.cur,S.opt||null]),tut:!!UI.tut,tab,best:(S.best||{}).rally,dev:S.dev||null}));
 ok(T_+'Danach wieder die eigenen Daten, Bestwert gemerkt',after.s==before&&!after.tut&&after.tab=='learn'&&after.best&&after.best.h==after.best.n&&(!trib||after.dev.trib==1),[after.best,after.tut,after.tab,after.s==before]);
 await p.reload();await w(500);ok(T_+'Bestwerte ueberleben den Neustart',await p.evaluate(()=>S.best&&S.best.line1&&S.best.see2&&S.best.rally&&!UI.tut),0);
 /* Verlassen ueber die Reiter beendet die Uebung */
 await p.evaluate(()=>{tab='learn';render()});await click("[data-a='rygo']");await click("#tabs [data-v='home']");
 ok(T_+'Reiter wechseln beendet die Uebung',await p.evaluate(()=>!UI.tut&&tab=='home'&&JSON.stringify([S.teams,S.games,S.cur,S.opt||null]))==before,0);
 await c.close()}
 ok('Keine Fehler in der Konsole',!errs.length,errs.slice(0,5));
 await b.close()})();
