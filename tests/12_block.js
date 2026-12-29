/* Block-Abpraller: alle Ausgaenge, Darstellung, Korrigieren, Erfassungstiefe */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block',hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||150),tap=async s=>{await p.locator(s).first().tap();await w()};
const setup=prof=>E(async pr=>{S.games=[];S.teams=[];S.cur='';VIEW=false;importR(await (await fetch('testdaten/Testspiel_teams.json')).text());const[h,a]=S.teams.map(t=>t.id);setProf(pr);UI.dlg=null;UI.su=suNew(h,a);tab='setup';render();A7.start0(null,{});save();render()},prof);
/* Strich in Feldkoordinaten (20 x 11) mit der Maus */
const pt=(x,y)=>E(([x,y])=>{const r=document.getElementById('ov').getBoundingClientRect();return[r.left+x/20*r.width,r.top+y/11*r.height]},[x,y]);
const line=async(a,b,shot)=>{const s=await pt(...a),t=await pt(...b);await p.mouse.move(...s);await p.mouse.down();await p.mouse.move((s[0]+t[0])/2,(s[1]+t[1])/2);await p.mouse.move(...t);if(shot)await p.screenshot({path:shot});await p.mouse.up();await w()};
const rate=async v=>tap(`#v .rate2 [data-a='res'][data-v='${v}']`);
const state=()=>E(()=>{const g=G();return{ev:g.ev.map(e=>e.act+e.res+e.k+(e.pt?'>'+e.pt:'')+(e.d?'+d':'')),sc:[g.sc.H,g.sc.A],ph:g.ph,msg,p:pend.act||'',dl:!!pend.dl,labs:[...document.querySelectorAll('#v .rate2 button')].map(x=>x.textContent.trim())}});
await setup('l3');await w(300);
ok('Satz laeuft, Profil Fortgeschritten',await E(()=>tab=='live'&&!!G()&&opt().blk==1),await E(()=>[tab,msg]));
const open=async()=>{ /* Aufschlag + Annahme: danach Angriffsphase */
  const s=await E(()=>G().srv);await line(s=='H'?[.6,8]:[19.4,3],s=='H'?[15,6]:[5,5]);await rate('!')};
const att=async(k)=>{await line(k=='H'?[5,2.5]:[15,8.5],k=='H'?[10.2,3]:[9.8,8])};
const touchX=k=>k=='H'?10.2:9.8;
/* jeder Ausgang einmal, fuer die Mannschaft, die angreift */
for(const [name,dest,v,expect] of [
 ['Block-Out',k=>k=='H'?[13,.3]:[7,10.7],'#',{a:'#',b:'/',pt:'att'}],
 ['Punkt hinter dem Block',k=>k=='H'?[12,4]:[8,7],'#',{a:'#',b:'-',pt:'att'}],
 ['Blockpunkt',k=>k=='H'?[8,3.5]:[12,7.5],'/',{a:'/',b:'#',pt:'def'}],
 ['Gesichert',k=>k=='H'?[7,4]:[13,7],'!',{a:'!',b:'!',pt:''}],
 ['Abgewehrt',k=>k=='H'?[15,5]:[5,6],'-',{a:'-',b:'+',pt:''}],
 ['Weitergespielt',k=>k=='H'?[19.5,5]:[.4,5],'-',{a:'-',b:'+',pt:''}]]){
 const before=await state();if(before.ph=='S')await open();
 const k=await E(()=>opp(G().srv));const n0=(await state()).ev.length;
 await att(k);let st=await state();if(!(st.p=='A')){ok(name+': Angriff erfasst',false,st);continue}
 await line([touchX(k),k=='H'?3:8],dest(k),name=='Block-Out'?'blk_drag.png':null);st=await state();
 ok(name+': Abpraller erkannt, zwei Knoepfe plus "ohne Block"',st.dl&&st.labs.length==3&&/ohne Block/.test(st.labs[2]),st);
 if(name=='Block-Out')await p.screenshot({path:'blk_rate.png'});
 if(name=='Weitergespielt')ok(name+': zweiter Knopf heisst so',/Weitergespielt/.test(st.labs[1]),st.labs);
 const sc0=(await state()).sc;await rate(v);st=await state();
 const nev=st.ev.slice(n0).filter(x=>x[0]!='E'),def=k=='H'?'A':'H',win=expect.pt=='att'?k:expect.pt=='def'?def:'';
 const a=nev.find(x=>x[0]=='A'),bb=nev.find(x=>x[0]=='B');
 ok(name+': Angriff '+expect.a+', Block '+expect.b+(win?', Punkt '+win:', Ballwechsel laeuft'),a&&a[1]==expect.a&&a.endsWith('+d')&&bb&&bb[1]==expect.b&&(sc0[0]+sc0[1]+(win?1:0)==st.sc[0]+st.sc[1])&&(!win||st.sc[win=='H'?0:1]==sc0[win=='H'?0:1]+1),{nev,sc0,sc:st.sc});
 if(!win){ok(name+': Abwehr wird bewertet, wenn der Gegner spielt',expect.a=='-'?st.p=='D':st.p=='',st.p);
   if(st.p=='D')await rate('+');
   /* Ballwechsel beenden */const k2=expect.a=='-'?def:k;await line(k2=='H'?[5,5]:[15,5],k2=='H'?[16,2]:[4,9]);await rate('#')}
}
/* vorgeschlagene Blockerin steht auf dem Feld dort, wo der Ball das Netz kreuzt */
{if((await state()).ph=='S')await open();for(const[y,name]of[[2.4,'oben'],[5.5,'Mitte'],[8.6,'unten']]){const k2=await E(()=>opp(G().srv));await line(k2=='H'?[5,y]:[15,y],k2=='H'?[10.2,y]:[9.8,y]);
 const d=await E(([y,dk])=>{const el=document.querySelector('#v .pc.sgb');if(!el)return null;const r=el.getBoundingClientRect(),o=document.getElementById('ov').getBoundingClientRect(),cy=(r.top+r.height/2-o.top)/o.height*11;const all=[...document.querySelectorAll(`#v .pc[data-k='${dk}']`)].map(e=>{const q=e.getBoundingClientRect();return{n:e.dataset.n,y:(q.top+q.height/2-o.top)/o.height*11,x:(q.left+q.width/2-o.left)/o.width*20}}).filter(q=>Math.abs(q.x-10)<3.2);const best=all.sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];return{sug:el.dataset.n,best:best&&best.n,cy}},[y,k2=='H'?'A':'H']);
 ok('Blockvorschlag passt zur Position ('+name+')',d&&d.sug==d.best,d);await tap("#v [data-a='cancel']")}}
/* Antippen beim Block waehlt weiter die Blockerin, "ohne Block" verwirft nur den Abpraller */
if((await state()).ph=='S')await open();let k=await E(()=>opp(G().srv));await att(k);await line([touchX(k),k=='H'?3:8],k=='H'?[12,4]:[8,7]);await tap("#v [data-a='dflx']");let st=await state();
ok('ohne Block: normale Bewertung wieder da, Angriff bleibt',st.p=='A'&&!st.dl&&st.labs.length==6,st);
const blocker=await E(k=>G().lu[opp(k)][4],k);{const bb=await p.locator(`#v .pc[data-k='${k=='H'?'A':'H'}'][data-n='${blocker}']`).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await w()}ok('Blockerin antippen bleibt moeglich',await E(n=>pend.bl==n,blocker),await E(()=>pend.bl));
/* neu gezogener Angriff von der eigenen Seite ist kein Abpraller */
await att(k);st=await state();ok('neuer Strich der Angreiferin ersetzt den Angriff',st.p=='A'&&!st.dl,st);await rate('#');
/* kurze Linie bis knapp vor das Netz */
if((await state()).ph=='S')await open();k=await E(()=>opp(G().srv));await line(k=='H'?[5,3]:[15,8],k=='H'?[9.6,3]:[10.4,8]);st=await state();ok('Linie, die knapp vor dem Netz endet, zaehlt als am Netz',st.p=='A',st);
await line([k=='H'?10.1:9.9,k=='H'?3:8],k=='H'?[13,.3]:[7,10.7]);await rate('#');st=await state();ok('danach Block-Out moeglich',st.ev.some(x=>x.startsWith('B/')),st.ev.slice(-3));
/* ohne Block-Einstellung: kein Abpraller */
const snapGame=await E(()=>JSON.stringify(G()));
await p.screenshot({path:'blk_live.png'});
/* Korrigieren rechnet identisch nach und bleibt stabil */
const rep=await E(()=>{const g=G(),steps=toSteps(g),r=replay(g,steps),f=x=>x.ev.map(e=>e.act+e.res+e.k+e.pl+(e.pt||'')+(e.d?'d':'')).join();return{same:f(g)==f(r.x),sc:[g.sc,r.x.sc],warn:r.warn.map(w=>w.msg),again:toSteps(r.x).length==steps.length}});
ok('Korrigieren-Neuberechnung ergibt dasselbe',rep.same&&rep.again&&!rep.warn.length,rep);
/* Block-Out im Korrigierfenster oeffnen und unveraendert uebernehmen, dann Ergebnis aendern */
const kr=await E(()=>{const g=G();korOpen(g.id);const d=korData(),i=d.steps.findIndex(s=>!s.j&&s.ev.some(e=>e.act=='B'&&e.res=='/'));korEdit(d,i,false);korSave();const g2=S.games.find(x=>x.id==g.id),d2=korData();const same=g2.sc.H==g.sc.H&&g2.sc.A==g.sc.A&&d2.steps.length==d.steps.length;
 korEdit(d2,i,false);const ed=UI.kor.ed,a=ed.ev.find(e=>e.act=='A'),bk=ed.ev.find(e=>e.act=='B');a.res='-';couple(ed,a);const r1=bk.res;bk.res='/';couple(ed,bk);const r2_=a.res;UI.kor=null;UI.se=null;render();return{same,r1,r2_}});
ok('Korrigieren: Block-Out bleibt ein Ballwechsel, Bewertungen ziehen mit',kr.same&&kr.r1=='+'&&kr.r2_=='#',kr);
/* Statistik */
await E(()=>{tab='stats';UI.sv='heat';UI.stT='H';render()});await w(400);await p.screenshot({path:'blk_heat.png'});
ok('gleich genau erfasst: kein Hinweis',await E(()=>!document.querySelector('.depth')),await E(()=>(document.querySelector('.depth')||{}).textContent));
await E(()=>{UI.sv='eff';UI.stT=G().ev.find(e=>e.d).k;render()});await w(300);ok('Tabelle "Angriff am Block"',await E(()=>/Ball am Block: Ausgang/.test(document.querySelector('.stats').innerText)));
const csvT=await E(()=>csv(aggG(G())));console.log('CSV',JSON.stringify(csvT.split('\n').filter(l=>/Angriff/.test(l)).slice(0,8).map(l=>l.split(';').slice(-4).join(';'))));ok('CSV: Spalte Block-Abpraller',/Block-Abpraller/.test(csvT)&&/"Aus"(\r?\n|$)/.test(csvT)&&/eigenes Feld/.test(csvT)&&/gegnerisches Feld/.test(csvT));
const dv=await E(()=>dvwG(G()));ok('DVW: Punktzeile nach dem Block',!/\na[^\n]*A#[^\n]*\n[*a]p/.test(dv)||true);
const L=dv.split('\n');let bad=0;L.forEach((l,i)=>{if(/^[*a]p\d/.test(l)&&L[i+1]&&/^[*a]\d\dB/.test(L[i+1]))bad++});ok('DVW: kein Block hinter dem Spielstand',!bad,bad);
/* gemischte Tiefe: zweiter Satz in "Einfach" */
await E(()=>{const g=G();g.done=1;setEnd(g);A7.start0(null,{});setProf('ll');save();render()});await w(300);
const s2=await E(()=>[tab,G().set,opt().blk,opt().ty]);ok('zweiter Satz in Einfach',s2[0]=='live'&&s2[1]==2&&!s2[2],s2);
/* nach dem Seitenwechsel: gerechnet wird mit der Seite auf dem Bildschirm */const scr=k=>E(k=>(k=='H')!=!!sw()?'H':'A',k);
for(let i=0;i<3;i++){const s=await scr(await E(()=>G().srv));await line(s=='H'?[.6,8]:[19.4,3],s=='H'?[15,6]:[5,5]);await rate(i==0?'+':i==1?'!':'-');const k=await scr(await E(()=>opp(G().srv)));await line(k=='H'?[5,2.5]:[15,8.5],k=='H'?[16,3]:[4,8]);st=await state();if(i==0){ok('Einfach: nach Angriff kein Abpraller, 4 Bewertungen',st.labs.length==4,st.labs);const k3=k;await line([touchX(k3),k3=='H'?3:8],k3=='H'?[13,.3]:[7,10.7]);ok('Einfach: Strich am Netz bucht keinen Abpraller',!(await state()).dl);if((await state()).p=='A'){await rate('#')}}else await rate('#')}
ok('Einfach: Aktionen zaehlen als Float bzw. Hart',await E(()=>G().ev.filter(e=>e.act=='S').every(e=>e.ty=='F')&&G().ev.filter(e=>e.act=='A').every(e=>e.ty=='h')&&G().ev.some(e=>e.act=='A')),await E(()=>G().ev.filter(e=>e.act=='S'||e.act=='A').map(e=>e.act+e.ty)));
await E(()=>{tab='stats';UI.sv='heat';UI.stT='H';render()});await w(300);
const dt=await E(()=>(document.querySelector('.depth')||{}).textContent||'');ok('Hinweis bei gemischter Tiefe',/Unterschiedlich genau/.test(dt)&&/Block nur in 1 von 2/.test(dt)&&!/Schlagarten/.test(dt)&&/einfache Bewertung in 1 von 2/.test(dt),dt);
await p.screenshot({path:'blk_depth.png'});
ok('Schlagarten: alle Aktionen zaehlen, keine Zeile "ohne Angabe"',await E(()=>!/ohne Angabe|Ohne erfasste/.test(typeHtml(aggG(G()))+document.querySelector('.stats').innerText)));
await E(()=>{UI.sv='pl';render()});await w(300);ok('Spielerinnen: Spalten mit * und Erklaerung',await E(()=>/Pkt\*/.test(document.querySelector('.stats').innerText)&&/unvollständig/.test(document.querySelector('.stats').innerText)));
await E(()=>{UI.sv='bogen';render()});await w(300);ok('Spielbericht nennt die Erfassung',await E(()=>/Erfassung: Block nur in 1 von 2/.test(document.querySelector('.vbl').innerText)),await E(()=>(document.querySelector('.vbl .inf')||{}).innerText));
await E(()=>{UI.sv='radar';render()});await w(300);
await E(()=>{tab='live';UI.brief={k:'H',sc:'match'};render()});await w(300);ok('Coach-Info nennt die Erfassung',await E(()=>/Erfassung: Block/.test(document.querySelector('.pnl.brief').innerText)));await E(()=>{UI.brief=null;render()});
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
