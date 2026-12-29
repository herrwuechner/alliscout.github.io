// Tribuenen-Ansicht (experimentell): nur in den Einstellungen, Netz quer, gleiche Daten wie in der normalen Ansicht
const {chromium}=require('playwright');
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
 const ok=(n,v,i)=>console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)));
 const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 const w=(ms=150)=>p.waitForTimeout(ms),click=async s=>{await p.locator(s).first().click({timeout:4000});await w()};
 const shot=async n=>{if(OUT)await p.screenshot({path:`${OUT}/25_${n}.png`})};
 await p.goto(process.env.ALLI_URL);await w(400);
 await click("[data-a='htest'][data-v='halb']");await w(500);if(await p.locator('.dlg button.on').count())await click('.dlg button.on');
 await p.evaluate(()=>{setProf('l3');tab='live';msg='';save();render()});await w();
 if(await p.locator("[data-a='sec']").count()){await click("[data-a='sec']");await click("[data-a='start']")}

 /* ---------- Schalter: nur im Einstellungsfenster ---------- */
 let n=0;for(const v of['home','learn','teams','setup','live','stats','exp']){await p.evaluate(v=>{tab=v;render()},v);await w(60);n+=await p.locator('[data-dev],[data-a="hand"]').count()}
 ok('Kein Schalter ausserhalb der Einstellungen',n==0,n);
 await p.evaluate(()=>{tab='live';render()});await w();
 ok('Ab Werk ist die Ansicht aus',await p.locator('.live.trib').count()==0&&await p.locator('.live').count()==1,0);
 await click('#gb');const sec=p.locator(".tgl2:has([data-dev='trib'])");
 ok('Einstellungen: Tribünen-Ansicht ist als experimentell markiert',await sec.count()==1&&/experimentell/.test(await sec.innerText()),await sec.count());
 ok('Seite des Bedienfelds erst nach dem Einschalten waehlbar',await p.locator('[data-a="hand"]').count()==0,0);
 await click("[data-dev='trib']");ok('Seite des Bedienfelds waehlbar',await p.locator('[data-a="hand"]').count()==2,0);await shot('einstellungen');
 await click(".pnl.gp button[data-a='gp']:has-text('Fertig')");
 ok('Eingeschaltet: gedrehte Erfassung',await p.locator('.live.trib .ct.rot #ov').count()==1,0);

 /* ---------- Aufbau ---------- */
 const geom=()=>p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),ct=R($('.ct.rot')),L=sw()?'A':'H',chips=[...document.querySelectorAll('.ct.rot .pc')].map(e=>{const r=R(e);return{k:e.dataset.k,x:(r.left+r.width/2-ct.left)/ct.width,y:(r.top+r.height/2-ct.top)/ct.height}});
  const out=[...document.querySelectorAll('.live.trib button')].filter(e=>{const r=R(e);return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<0)}).map(e=>e.dataset.a);
  const cv=$('#ov'),dpr=Math.max(1,Math.min(3,devicePixelRatio||1));
  return{w:ct.width,h:ct.height,L,chips,out,sx:document.documentElement.scrollWidth-innerWidth,cv:[cv.width,cv.height,Math.round(R(cv).width*dpr),Math.round(R(cv).height*dpr)],bench:[...document.querySelectorAll('.live.trib .bench')].map(e=>e.dataset.k),pan:R($('.tpan')).left,court:ct.left,rate:R($('.live.trib .rate2')).top}});
 let g=await geom();
 ok('Feld steht hochkant (11:20)',Math.abs(g.w/g.h-11/20)<.01,[g.w,g.h]);
 ok('Alle 12 Trikots liegen im Feld',g.chips.length==12&&g.chips.every(q=>q.x>0&&q.x<1&&q.y>0&&q.y<1),g.chips);
 ok('Nahe Mannschaft unten, ferne oben',g.chips.every(q=>q.k==g.L?q.y>.5:q.y<.5),g);
 ok('Baenke: fern oben, nah unten',g.bench.length==2&&g.bench[1]==g.L&&g.bench[0]!=g.L,g.bench);
 ok('Alle Knoepfe ohne Scrollen erreichbar',!g.out.length&&g.sx<=0,[g.out,g.sx]);
 ok('Bedienfeld rechts vom Feld (Voreinstellung)',g.pan>g.court,[g.pan,g.court]);
 await shot('quer_aufschlag');

 /* ---------- Gleiche Gesten, gleiche Daten ---------- */
 const at=async(x,y)=>p.evaluate(([x,y])=>{const c=$('#ov'),r=c.getBoundingClientRect();return c.dataset.rot?[r.left+y/11*r.width,r.top+(20-x)/20*r.height]:[r.left+x/20*r.width,r.top+y/11*r.height]},[x,y]);
 const line=async(x0,y0,x1,y1)=>{const a=await at(x0,y0),m=await at((x0+x1)/2,(y0+y1)/2),z=await at(x1,y1);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...m);await p.mouse.move(...z);await p.mouse.up();await w()};
 const snap=await p.evaluate(()=>JSON.stringify(S));
 const restore=async trib=>{await p.evaluate(([s,t])=>{S=JSON.parse(s);S.dev={trib:t};pend={};msg='';UI.bp=null;UI.pm=null;UI.sty='F';UI.aty='h';UI.rfl=null;tab='live';save();render()},[snap,trib?1:0]);await w()};
 const rally=async()=>{const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw,n:G().ev.length}));const near=(s.srv=='H')!=s.sw,X=v=>near?v:20-v,Y=v=>near?v:11-v;
  await line(X(.5),Y(8.5),X(15.5),Y(5.5));
  /* andere Annahmespielerin auf dem Feld antippen */
  const other={k:await p.evaluate(()=>opp(pend.k))};
  const tap=await p.evaluate(k=>{const q=CHIPS.filter(c=>c.k==k&&c.n!=pend.rl)[1];return{x:q.x,y:q.y,n:q.n}},other.k);await p.mouse.click(...await at(tap.x,tap.y));await w();
  const rl=await p.evaluate(()=>pend.rl);
  await click("[data-a='res'][data-v='+']");
  /* Angriff der annehmenden Mannschaft mit anderer Art, dann Abpraller vom Block */
  await line(X(11.6),Y(2.4),X(5),Y(7.5));
  const typ=p.locator("[data-a='ty'][data-v='s']:visible:not([disabled])");await typ.first().click();await w();
  await click("[data-a='tempo'][data-v='1']");await click("[data-a='nbl'][data-v='2']");
  await line(X(9.9),Y(3.8),X(12.5),Y(9.5));
  const dfl=await p.evaluate(()=>!!pend.dl);
  await p.locator(".rate2 [data-a='res']:not([disabled])").first().click();await w();
  const ev=await p.evaluate(n=>G().ev.slice(n).map(e=>({k:e.k,pl:e.pl,act:e.act,res:e.res,ty:e.ty||'',tp:e.tp||'',nb:e.nb??'',p:e.p||null,z:[e.fz,e.fs,e.to,e.ts].join(''),df:e.d||e.dp||null})),s.n);return{rl,tap:tap.n,dfl,ev}};
 await restore(false);const flat=await rally();
 await restore(true);const rot=await rally();
 const near=(a,b2)=>a===b2||(Array.isArray(a)&&Array.isArray(b2)&&a.length==b2.length&&a.every((v,i)=>Math.abs(v-b2[i])<.15))||(typeof a!='object'&&typeof b2!='object'&&a==b2);
 ok('Antippen waehlt die Annahmespielerin (beide Ansichten)',flat.rl==flat.tap&&rot.rl==rot.tap&&flat.rl==rot.rl,[flat.rl,flat.tap,rot.rl,rot.tap]);
 ok('Abpraller am Block in beiden Ansichten erkannt',flat.dfl&&rot.dfl,[flat.dfl,rot.dfl]);
 ok('Ballwechsel erzeugt Aktionen',flat.ev.length>=3&&flat.ev.length==rot.ev.length,[flat.ev,rot.ev]);
 const diff=flat.ev.map((e,i)=>Object.keys(e).filter(k=>!(k=='p'||k=='df'?near(e[k],(rot.ev[i]||{})[k])||JSON.stringify(e[k])==JSON.stringify((rot.ev[i]||{})[k]):e[k]===(rot.ev[i]||{})[k])).map(k=>[i,k,e[k],(rot.ev[i]||{})[k]])).flat();
 ok('Gedreht gespeichert = normal gespeichert (Spielerinnen, Wertung, Art, Zonen, Linien)',!diff.length,diff);
 ok('Andere Art wurde uebernommen (Shot)',rot.ev.some(e=>e.act=='A'&&e.ty=='s'),rot.ev);

 /* Auswahl im Bedienfeld: so angeordnet, wie die Mannschaft von der Tribuene aus steht */
 await restore(true);{const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw;await line(nr?.5:19.5,8.5,nr?15.5:4.5,5.5);
  const q=await p.evaluate(()=>{const g=G(),k=opp(pend.k);return{k,far:k!=(sw()?'A':'H'),lu:g.lu[k].slice(1),ui:[...document.querySelectorAll('.tpick button')].map(b=>+b.dataset.n),cls:$('.tpick').className,rl:pend.rl}});
  const want=(q.far?[1,6,5,2,3,4]:[4,3,2,5,6,1]).map(z=>q.lu[z-1]);
  ok('Spielerinnenwahl: '+(q.far?'ferne':'nahe')+' Mannschaft wie von der Tribuene gesehen',''+q.ui==''+want&&q.cls.includes(q.far?'far':'near'),[q,want]);
  const nw=q.ui.find(n=>n!=q.rl);await click(`.tpick button[data-n='${nw}']`);ok('Spielerin im Bedienfeld waehlen',await p.evaluate(()=>pend.rl)==nw,nw);
  await click("[data-a='ty'][data-v='J']");ok('Aufschlagart im Bedienfeld waehlen',await p.evaluate(()=>pend.x.ty)=='J',0);await shot('quer_annahme')}

 /* Annahmeposition durch Ziehen eines Trikots */
 const move=async()=>{const q=await p.evaluate(()=>{const k=opp(G().srv),c=CHIPS.filter(c=>c.k==k).sort((a,b)=>Math.abs(b.x-10)-Math.abs(a.x-10))[0];return{k,x:c.x,y:c.y,n:c.n}});
  await line(q.x,q.y,q.x+(q.x<10?1.6:-1.6),q.y+(q.y<5.5?1.4:-1.4));return p.evaluate(()=>{const g=G(),t=teamOf(g,opp(g.srv));return{msg,rf:JSON.stringify([t.rf,t.rf62,t.rfn])}})};
 await restore(false);const m0=await move();await restore(true);const m1=await move();
 ok('Trikot verschieben speichert dieselbe Annahmeposition',/gespeichert/.test(m1.msg)&&m0.rf==m1.rf,[m0,m1]);

 /* ---------- Bank ---------- */
 const center=async s=>{const r=await p.locator(s).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
 const drag=async(a,z)=>{const[x0,y0]=await center(a),[x1,y1]=await center(z);await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x1,y1,{steps:8});await p.mouse.up();await w(250)};
 const confirmQ=async()=>{if(await p.locator("[data-a='qa'][data-v='1']").count())await click("[data-a='qa'][data-v='1']")};
 for(const which of[0,1]){const res=[];
  for(const trib of[false,true]){await restore(trib);
   const q=await p.evaluate(i=>{const L=sw()?'A':'H',k=i?L:(L=='H'?'A':'H'),g=G(),t=teamOf(g,k),inn=t.players.find(x=>!g.lu[k].includes(x.n)&&!isLib(g,k,x.n)&&!(g.lib[k]&&g.lib[k].mb==x.n)),out=g.lu[k].slice(1).find(x=>!(g.lib[k]&&g.lib[k].n==x));return{k,inn:inn.n,out,subs:g.subs[k]}},which);
   await drag(`#v .bench[data-k='${q.k}'] .bn[data-n='${q.inn}']`,`#v .pc[data-k='${q.k}'][data-n='${q.out}']`);
   const asked=await p.evaluate(()=>(G().q||[]).map(x=>x.t).join());await confirmQ();
   res.push(await p.evaluate(([q,asked])=>{const g=G();return{q,asked,in:g.lu[q.k].includes(q.inn),out:g.lu[q.k].includes(q.out),subs:g.subs[q.k]-q.subs,lu:g.lu[q.k].join(),msg}},[q,asked]))}
  const[f,r]=res;ok((which?'Nahe':'Ferne')+' Bank: Spielerin auf ein Trikot ziehen = Wechsel wie in der normalen Ansicht',r.in&&!r.out&&r.subs==1&&r.lu==f.lu&&r.asked==f.asked,res)}
 await restore(true);
 const lib=await p.evaluate(()=>{const g=G();for(const k of['H','A'])if(g.lib[k])return{k,n:g.lib[k].n,mb:g.lib[k].mb}});
 if(lib){await drag(`.ct.rot .pc[data-k='${lib.k}'][data-n='${lib.n}']`,`.live.trib .bench[data-k='${lib.k}'] .bt`);
  const r=await p.evaluate(k=>({lu:G().lu[k],lib:G().lib[k]||null,msg}),lib.k);ok('Libero vom Feld auf die Bank ziehen',!r.lib&&r.lu.includes(lib.mb),[lib,r])}
 else ok('Libero auf dem Feld vorhanden',false,lib);
 await restore(true);await click("[data-a='sub']");ok('Wechsel-Fenster oeffnet',await p.locator('.pnl.subp').count()==1,0);
 await restore(true);await p.evaluate(()=>{UI.sub=0;render()});const before=await p.evaluate(()=>G().sw);await click(".tools2 [data-a='sidesw']");if(await p.locator("[data-a='qa']").count())await click("[data-a='qa'][data-v='1']");
 g=await geom();ok('Seiten tauschen bringt die andere Mannschaft nach unten',await p.evaluate(()=>G().sw)!=before&&g.chips.every(q=>q.k==g.L?q.y>.5:q.y<.5),g.chips);

 /* ---------- Hand, Format, Groesse ---------- */
 await restore(true);await click('#gb');await click("[data-a='hand'][data-v='l']");await click(".pnl.gp button[data-a='gp']:has-text('Fertig')");g=await geom();
 ok('Bedienfeld links waehlbar',g.pan<g.court&&!g.out.length,[g.pan,g.court,g.out]);await shot('quer_links');
 await p.evaluate(()=>{S.dev.hand='r';save();render()});
 for(const[W,H]of[[1024,700],[1133,690],[820,1100],[744,1050]]){await p.setViewportSize({width:W,height:H});await w(500);
  const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw;await line(nr?.5:19.5,nr?8.5:2.5,nr?15.5:4.5,nr?5.5:5.5);g=await geom();
  ok(`${W}x${H}: Feld, Knoepfe und Zeichenflaeche passen`,Math.abs(g.w/g.h-11/20)<.01&&!g.out.length&&g.sx<=0&&Math.abs(g.cv[0]-g.cv[2])<=2&&Math.abs(g.cv[1]-g.cv[3])<=2&&await p.evaluate(()=>pend.act=='S'),[g.out,g.sx,g.cv,g.w,g.h]);
  await shot(`${W}x${H}`);await click("[data-a='cancel']")}
 /* ---------- Hochformat: Stand schmal oben, Feld in der Mitte, Wertungen links auf Netzhoehe, Baenke rechts am Netz ---------- */
 const hoch=()=>p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),live=$('.live.trib'),ct=R($('.ct.rot')),net=ct.top+ct.height/2,rate=R($('.live.trib .rate2')),v=R($('#v')),keys=[...document.querySelectorAll('.live.trib .rate2 button[data-a="res"]')],K=keys.map(R),bn=[...document.querySelectorAll('.live.trib .bench')].map(R),gu=R($('.live.trib .guide')),ty=[...document.querySelectorAll('.live.trib .ttype')].map(R);
  const clip=[...document.querySelectorAll('.fl,.fa,.fh,.fr,.fscore,.live.trib .guide')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.className);
  return{tport:live.classList.contains('tport'),ch:ct.height,vh:innerHeight,sh:$('#v').scrollHeight-$('#v').clientHeight,clip,links:rate.right<=ct.left+1,netz:Math.round((rate.top+rate.bottom)/2-net),
   abstand:Math.min(...ty.map(r=>r.top>net?r.top-rate.bottom:rate.top-r.bottom)),arten:ty.length,artTop:ty.map(r=>Math.round(r.top)).join(),stand:R($('.fscore')).bottom<=ct.top,
   baenke:bn[0].bottom<=net&&bn[1].top>=net&&bn.every(r=>r.left>=ct.right-1),hinweis:gu.top>=bn[1].bottom-1&&gu.left>=ct.right-1&&gu.bottom<=R($('.live.trib .fh.u .fbt')).top+1,oben:Math.round(rate.top),n:K.length,kh:Math.min(...K.map(r=>r.height)),kw:Math.min(...K.map(r=>r.width))}});
 const gut=(q,g)=>q.tport&&q.ch>.8*q.vh&&!g.out.length&&g.sx<=0&&q.sh<=0&&!q.clip.length&&q.links&&Math.abs(q.netz)<=2&&q.abstand>=30&&q.stand&&q.baenke&&q.hinweis&&Math.abs(g.cv[1]-g.cv[3])<=2;
 for(const[W,H,prof]of[[1024,1366,'l3'],[1032,1376,'std'],[1024,1290,'l3'],[820,1180,'l3'],[744,1050,'l3'],[744,1050,'ll']]){await p.setViewportSize({width:W,height:H});await restore(true);await p.evaluate(v=>{setProf(v);save();render()},prof);await w(500);
  const tops=[],arts=[];
  const state=async name=>{g=await geom();const q=await hoch();tops.push(q.oben);if(q.arten)arts.push(q.artTop);ok(`${W}x${H} ${prof}, ${name}: Feld gross, Wertungen links auf Netzhoehe, Arten mit Abstand, Baenke am Netz, Hinweis darunter`,gut(q,g)&&q.kh>=70&&q.kw>=100,[q,g.out,g.cv])};
  await state('Aufschlag');const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw,X=v=>nr?v:20-v,Y=v=>nr?v:11-v;
  await line(X(.5),Y(8.5),X(15.5),Y(5.5));await state('Annahme');await shot(`hoch_${W}x${H}_${prof}`);
  ok(`${W}x${H} ${prof}: Hinweis sagt, wen man bewertet`,/Du bewertest/.test(await p.locator('.live.trib .guide').innerText()),0);
  await click("[data-a='res'][data-v='+']");await state('Angriff');
  await line(X(11.6),Y(2.4),X(5),Y(7.5));await state('Angriff bewerten');if(prof=='l3'){await line(X(9.9),Y(3.8),X(12.5),Y(9.5));await state('Blockabpraller')}
  ok(`${W}x${H} ${prof}: Wertungen und Arten bleiben an derselben Stelle`,new Set(tops).size==1&&new Set(arts).size==1,[tops,arts])}
 /* volle Bank: 14 Spielerinnen je Mannschaft */
 for(const[W,H]of[[1024,1290],[744,1050]]){await p.setViewportSize({width:W,height:H});await restore(true);await p.evaluate(()=>{S.teams.forEach(t=>{let n=60;while(t.players.length<14)t.players.push({n:n++,name:'Reserve',pos:'AA'})});render()});await w(400);g=await geom();const q=await hoch();
  ok(`${W}x${H}: volle Bank schiebt nichts aus dem Bild`,gut(q,g),[q,g.out]);await shot(`hoch_volle_bank_${W}`)}
 await restore(true);
 await p.setViewportSize({width:1024,height:1366});await w(500);ok('Drehen/Vergroessern wechselt die Aufteilung von selbst',await p.locator('.live.trib.tport').count()==1,0);
 await p.setViewportSize({width:1366,height:1024});await w(500);ok('Quer wieder die Aufteilung fuer Querformat',await p.locator('.live.trib.tport').count()==0&&await p.locator('.live.trib').count()==1,0);
 await restore(true);

 /* ---------- Normale Ansicht hochkant: Feld in voller Breite, Bewertung rechts darunter ---------- */
 for(const[W,H]of[[1024,1366],[834,1120],[744,1050]]){await p.setViewportSize({width:W,height:H});await restore(false);await w(500);
  const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw,X=v=>nr?v:20-v,Y=v=>nr?v:11-v;
  const state=async name=>{const q=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),ct=R($('.live .ct')),rate=R($('.live .rate2')),bn=[...document.querySelectorAll('.live .bench')].map(R);
    const out=[...document.querySelectorAll('.live button')].filter(e=>{const r=R(e);return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1||r.top<0)}).map(e=>e.textContent.trim().slice(0,14));
    return{cw:ct.width,iw:innerWidth,unter:rate.top>=ct.bottom-1,rechts:rate.left>=innerWidth/2-2,bank:Math.max(...bn.map(r=>r.height)),bankOben:bn.every(r=>r.bottom<=ct.top+1),sh:$('#v').scrollHeight-$('#v').clientHeight,out,oben:Math.round(rate.top)}});
   ok(`${W}x${H} normale Ansicht, ${name}: Feld volle Breite, Bank klein darueber, Bewertung rechts darunter`,q.cw>q.iw*.95&&q.unter&&q.rechts&&q.bank<=114&&q.bankOben&&q.sh<=0&&!q.out.length,q);await shot(`normal_${W}x${H}_${name}`)};
  await state('Aufschlag');await line(X(.5),Y(8.5),X(15.5),Y(5.5));await state('Annahme');await click("[data-a='res'][data-v='+']");await state('Angriff')}
 await restore(true);

 /* ---------- Stift geht vor Handballen ---------- */
 {const c3=await b.newContext({viewport:{width:1024,height:1290},serviceWorkers:'block',hasTouch:true});const t=await c3.newPage();t.on('pageerror',e=>errs.push(e.message));
  const cdp=await c3.newCDPSession(t),zz=ms=>t.waitForTimeout(ms);
  await t.goto(process.env.ALLI_URL);await zz(400);await t.locator("[data-a='htest'][data-v='halb']").tap();await zz(500);if(await t.locator('.dlg button.on').count())await t.locator('.dlg button.on').first().tap();
  await t.evaluate(()=>{setProf('l3');S.dev={trib:1};tab='live';msg='';save();render()});await zz(300);
  if(await t.locator("[data-a='sec']").count()){await t.locator("[data-a='sec']").first().tap();await t.locator("[data-a='start']").first().tap();await zz(300)}
  const at=(x,y)=>t.evaluate(([x,y])=>{const r=$('#ov').getBoundingClientRect();return[r.left+y/11*r.width,r.top+(20-x)/20*r.height]},[x,y]);
  const s=await t.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw,X=v=>nr?v:20-v,Y=v=>nr?v:11-v;
  const pen=(type,q,buttons=1)=>cdp.send('Input.dispatchMouseEvent',{type,x:q[0],y:q[1],button:'left',buttons,clickCount:1,pointerType:'pen'});
  const palm=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q[0],y:q[1]}]:[]});
  const hand=await at(X(13),Y(10.3)),hand2=await at(X(13.6),Y(10.6)),a=await at(X(.5),Y(8.5)),z=await at(X(15.5),Y(5.5));
  const stroke=async(mitte)=>{await pen('mousePressed',a);for(let i=1;i<=6;i++){await pen('mouseMoved',[a[0]+(z[0]-a[0])*i/6,a[1]+(z[1]-a[1])*i/6]);if(i==3&&mitte)await mitte()}await pen('mouseReleased',z,0);await zz(250)};
  const got=()=>t.evaluate(()=>({act:pend.act||'',ln:pend.ln?pend.ln.map(v=>Math.round(v*10)/10):null,typ:window.__typ.join()}));
  await t.evaluate(()=>{window.__typ=[];document.addEventListener('pointerdown',e=>window.__typ.push(e.pointerType),true)});
  const richtig=r=>r.act=='S'&&r.ln&&Math.abs(r.ln[2]-X(15.5))<.3&&Math.abs(r.ln[3]-Y(5.5))<.3&&Math.abs(r.ln[0]-X(.5))<.3;
  const clear=async()=>{await t.evaluate(()=>{pend={};msg='';render()});await zz(1400)};
  await palm('touchStart',hand);await zz(100);await stroke();await palm('touchMove',hand2);await palm('touchEnd');await zz(300);
  let r=await got();ok('Handballen liegt schon auf, der Stift zeichnet trotzdem richtig',richtig(r)&&/touch/.test(r.typ)&&/pen/.test(r.typ),r);
  await clear();await stroke(async()=>{await palm('touchStart',hand);await palm('touchMove',hand2);await palm('touchEnd')});
  r=await got();ok('Handballen setzt waehrend des Strichs auf: die Linie bleibt die des Stifts',richtig(r),r);
  await clear();await stroke();const andere=await t.evaluate(()=>{const q=CHIPS.filter(c=>c.k==opp(G().srv)&&c.n!=pend.rl)[1];return{x:q.x,y:q.y,rl:pend.rl}});
  await palm('touchStart',await at(andere.x,andere.y));await palm('touchEnd');await zz(300);
  const rl=await t.evaluate(()=>pend.rl);ok('Handballen kurz nach dem Stift waehlt keine andere Spielerin',rl==andere.rl,[andere.rl,rl]);
  await zz(1400);await palm('touchStart',await at(andere.x,andere.y));await palm('touchEnd');await zz(300);
  ok('Spaeter waehlt Antippen mit dem Finger wieder die Spielerin',await t.evaluate(()=>pend.rl)!=andere.rl,andere);
  await clear();await palm('touchStart',a);for(let i=1;i<=6;i++)await palm('touchMove',[a[0]+(z[0]-a[0])*i/6,a[1]+(z[1]-a[1])*i/6]);await palm('touchEnd');await zz(300);
  r=await got();ok('Ohne Stift zeichnet der Finger wie bisher',richtig(r),r);await c3.close()}

 /* Drehen des Geraets ohne Neuzeichnen: die Zeichenflaeche passt sich an */
 await p.setViewportSize({width:1180,height:820});await w(600);g=await geom();
 ok('Nach Groessenaenderung stimmt die Zeichenflaeche',Math.abs(g.cv[0]-g.cv[2])<=2&&Math.abs(g.cv[1]-g.cv[3])<=2,g.cv);

 /* ---------- Gescrollte Seite (auch normale Ansicht) ---------- */
 await restore(false);await p.setViewportSize({width:390,height:640});await w(500);
 const sc=await p.evaluate(()=>{const v=$('#v');v.scrollTop=0;const r0=$('#ov').getBoundingClientRect().top;v.scrollTop=60;window.scrollTo(0,60);return r0-$('#ov').getBoundingClientRect().top});
 {const s=await p.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw;await line(nr?.5:19.5,8.5,nr?15.5:4.5,5.5);
  const r=await p.evaluate(()=>pend.ln);ok('Nach dem Scrollen trifft die Linie genau',sc>0&&r&&Math.abs(r[2]-(nr?15.5:4.5))<.2&&Math.abs(r[3]-5.5)<.2,[sc,r])}
 await p.setViewportSize({width:1180,height:820});await w(500);

 /* ---------- Lernbereich, Neustart, Zuruecksetzen ---------- */
 await restore(true);await p.reload();await w(500);await p.evaluate(()=>{tab='live';render()});await w();
 ok('Nach Neustart noch eingeschaltet',await p.locator('.live.trib').count()==1,0);
 await p.evaluate(()=>{tab='setup';UI.su=null;render()});await w();
 ok('Spiel-Setup weist darauf hin, wer unten steht',await p.locator('.tribhint').count()==1,0);
 await p.evaluate(()=>{tab='learn';render()});await w();await click("[data-a='tutgo']");await click("[data-a='tutnx']");
 ok('Lernbereich bleibt in der normalen Ansicht',await p.locator('.live.trib').count()==0&&await p.locator('#ov').count()==1&&!(await p.locator('#ov').getAttribute('data-rot')),0);
 await p.reload();await w(500);
 await click('#gb');await p.locator('details:has([data-v="dflt"])').evaluate(d=>d.open=true);await click("[data-a='cf'][data-v='dflt']");await click('.dlg button:has-text("Ja, zurücksetzen")');
 ok('Auf Standard zurueckgesetzt: Ansicht ist wieder aus',await p.evaluate(()=>!tribSet()),0);

 /* ---------- Mit dem Finger ---------- */
 {const c2=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block',hasTouch:true});const t=await c2.newPage();t.on('pageerror',e=>errs.push(e.message));
  const cdp=await c2.newCDPSession(t),touch=async(a,z)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0]+(z[0]-a[0])*i/8,y:a[1]+(z[1]-a[1])*i/8}]});await t.waitForTimeout(150);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await t.waitForTimeout(300)};
  await t.goto(process.env.ALLI_URL);await t.waitForTimeout(400);await t.locator("[data-a='htest'][data-v='halb']").tap();await t.waitForTimeout(500);if(await t.locator('.dlg button.on').count())await t.locator('.dlg button.on').first().tap();
  await t.evaluate(()=>{setProf('l3');S.dev={trib:1};tab='live';msg='';save();render()});await t.waitForTimeout(300);
  const at=(x,y)=>t.evaluate(([x,y])=>{const r=$('#ov').getBoundingClientRect();return[r.left+y/11*r.width,r.top+(20-x)/20*r.height]},[x,y]);
  const s=await t.evaluate(()=>({srv:G().srv,sw:!!G().sw}));const nr=(s.srv=='H')!=s.sw;await touch(await at(nr?.5:19.5,8.5),await at(nr?15.5:4.5,5.5));
  const ln=await t.evaluate(()=>pend.ln);ok('Finger: Aufschlaglinie in der gedrehten Ansicht',ln&&Math.abs(ln[2]-(nr?15.5:4.5))<.3&&Math.abs(ln[3]-5.5)<.3,ln);
  await t.locator("[data-a='res'][data-v='+']").tap();await t.waitForTimeout(300);
  const q=await t.evaluate(()=>{const k=document.querySelector('.live.trib .bench').dataset.k,g=G(),tm=teamOf(g,k),inn=tm.players.find(x=>!g.lu[k].includes(x.n)&&!isLib(g,k,x.n)&&!(g.lib[k]&&g.lib[k].mb==x.n)),out=g.lu[k].slice(1).find(x=>!(g.lib[k]&&g.lib[k].n==x));return{k,inn:inn.n,out}});
  const mid=async sel=>{const r=await t.locator(sel).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
  await touch(await mid(`.live.trib .bench[data-k='${q.k}'] .bn[data-n='${q.inn}']`),await mid(`.ct.rot .pc[data-k='${q.k}'][data-n='${q.out}']`));
  if(await t.locator("[data-a='qa'][data-v='1']").count()){await t.locator("[data-a='qa'][data-v='1']").tap();await t.waitForTimeout(300)}
  const lu=await t.evaluate(k=>G().lu[k],q.k);ok('Finger: von der Bank auf ein Trikot ziehen',lu.includes(q.inn)&&!lu.includes(q.out),[q,lu]);await c2.close()}

 ok('Keine Fehler in der Konsole',!errs.length,errs.slice(0,5));
 await b.close()})();
