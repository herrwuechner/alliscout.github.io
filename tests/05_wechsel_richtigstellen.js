const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let c,p,fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
 const fresh=async(vp)=>{if(c)await c.close();c=await b.newContext({viewport:vp||{width:1180,height:820},serviceWorkers:'block',hasTouch:true});p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
  await p.evaluate(async()=>{importR(await (await fetch('testdaten/Testspiel_halb.json')).text());tab='setup';UI.su=null;render();UI.su.sh=UI.su.lh[1];UI.su.sa=UI.su.la[1];A7.start0();save();render()});await p.waitForTimeout(300)};
 const touch=async()=>{const cdp=await c.newCDPSession(p);return(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type=='touchEnd'?[]:[{x,y}]})};
 const setVal=(sel,v)=>p.evaluate(([sel,v])=>{const el=document.querySelector(sel);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))},[sel,v]);
 const sn=()=>p.evaluate(()=>{const g=G();return JSON.stringify([g.lu,g.subs,g.sc,g.srv,g.lib,g.libs])});
 const redo=()=>p.evaluate(()=>{korOpen(G().id);const d=korData(),g=G();const r={same:JSON.stringify([d.x.lu,d.x.subs,d.x.sc,d.x.srv,d.x.libs])==JSON.stringify([g.lu,g.subs,g.sc,g.srv,g.libs]),warn:d.warn.map(w=>w.msg),x:JSON.stringify([d.x.lu,d.x.libs]),g:JSON.stringify([g.lu,g.libs])};korClose();render();return r});
 // 1: Spielerin im Satz ergaenzen, einwechseln, Nummer spaeter aendern
 await fresh();
 const info=await p.evaluate(()=>({tid:G().a,len:T(G().a).players.length}));
 await p.click("[data-a='tab'][data-v='teams']");await p.evaluate(t=>{UI.ed=t;UI.ed2=G().h;render()},info.tid);
 await p.click(`[data-a='padd'][data-t='${info.tid}']`);
 await p.locator(`input[data-f='pn'][data-t='${info.tid}'][data-i='${info.len}']`).click();await p.locator(`input[data-f='pn'][data-t='${info.tid}'][data-i='${info.len}']`).fill('99');
 await p.locator(`input[data-f='nm'][data-t='${info.tid}'][data-i='${info.len}']`).click();await p.waitForTimeout(150);
 ok('Fokus bleibt im Namensfeld',await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.f=='nm'),await p.evaluate(()=>document.activeElement&&document.activeElement.outerHTML.slice(0,80)));
 await p.keyboard.type('Neu');await p.click("[data-a='tab'][data-v='live']");await p.waitForTimeout(200);
 const spot=await p.evaluate(()=>{const g=G(),k='A',chip=CHIPS.find(q=>q.k==k&&!isLib(g,k,q.n)&&q.n!=g.st[k]&&q.z>=2&&q.z<=4),R=document.getElementById('ov').getBoundingClientRect(),el=document.querySelector(`.bn[data-k='${k}'][data-n='99']`);el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return{out:chip.n,x0:r.left+r.width/2,y0:r.top+r.height/2,x1:R.left+chip.x/20*R.width,y1:R.top+chip.y/11*R.height}});
 let T=await touch();await T('touchStart',spot.x0,spot.y0);for(let i=1;i<=10;i++){await T('touchMove',spot.x0+(spot.x1-spot.x0)*i/10,spot.y0+(spot.y1-spot.y0)*i/10);await p.waitForTimeout(16)}await T('touchEnd');await p.waitForTimeout(300);
 ok('Ziehen der neuen Spielerin fragt nach Wechsel',await p.evaluate(()=>!!(G().q&&G().q.length&&G().q[0].t=='sub')),await p.evaluate(()=>[msg,G().q]));
 await p.click("[data-a='qa'][data-v='1']");await p.waitForTimeout(200);
 ok('Wechsel gezaehlt, #99 auf dem Feld',await p.evaluate(o=>G().lu.A.includes(99)&&!G().lu.A.includes(o)&&G().subs.A==1,spot.out),await sn());
 await p.evaluate(t=>{UI.ed=t;tab='teams';render()},info.tid);await setVal(`input[data-f='pn'][data-t='${info.tid}'][data-i='${info.len}']`,'77');
 await p.evaluate(()=>{tab='live';render()});
 let r=await redo();ok('Nach Nummernaenderung rechnet die Korrektur mit der neuen Nummer',r.same&&!r.warn.length,r);
 // 2: Libero waehrend des Satzes ergaenzt
 await fresh();
 const i2=await p.evaluate(()=>{const g=G(),t=T(g.a);libInit(g);const second=g.libs.A.length;/* nur einen Libero zulassen */t.players=t.players.filter(q=>q.pos!='L'||q.n==g.libs.A[0]);g.libs.A=g.libs.A.slice(0,1);g.ini.libs.A=g.ini.libs.A.slice(0,1);save();UI.ed=t.id;UI.ed2=g.h;tab='teams';render();return{tid:t.id,len:t.players.length,second}});
 await p.click(`[data-a='padd'][data-t='${i2.tid}']`);await setVal(`input[data-f='pn'][data-t='${i2.tid}'][data-i='${i2.len}']`,'88');await p.selectOption(`select[data-f='ps'][data-t='${i2.tid}'][data-i='${i2.len}']`,'L');
 ok('Hinweis: neuer Libero gilt im laufenden Satz',await p.evaluate(()=>/88 ist jetzt auch im laufenden Satz Libero/.test(document.querySelector('#v').innerText)),await p.evaluate(()=>msg));
 await p.click("[data-a='tab'][data-v='live']");
 ok('#88 zaehlt als Libero',await p.evaluate(()=>isLib(G(),'A',88)),await sn());
 r=await redo();ok('Korrektur rechnet den neuen Libero gleich',r.same,r);
 // 3: Antippen mit wackelndem Finger auf der Annahmeseite
 for(const jit of[0,8,16,20]){await fresh();
  const s=await p.evaluate(()=>{const g=G(),k=opp(g.srv),t=teamOf(g,k),inn=t.players.find(q=>!g.lu[k].includes(q.n)&&!isLib(g,k,q.n)&&!(g.lib[k]&&g.lib[k].mb==q.n)).n;const chip=CHIPS.find(q=>q.k==k&&!isLib(g,k,q.n)&&q.n!=g.st[k]),R=document.getElementById('ov').getBoundingClientRect();return{k,inn,n:chip.n,x:R.left+chip.x/20*R.width,y:R.top+chip.y/11*R.height,key:JSON.stringify(teamOf(g,k).rf||null)}});
  await p.click(`.bn[data-a=bpick][data-k='${s.k}'][data-n='${s.inn}']`);T=await touch();await T('touchStart',s.x,s.y);await T('touchMove',s.x+jit,s.y);await T('touchEnd');await p.waitForTimeout(250);
  ok(`Bank antippen + Trikot (Wackeln ${jit} px) = Wechselfrage`,await p.evaluate(s=>!!(G().q&&G().q.length)&&JSON.stringify(teamOf(G(),s.k).rf||null)==s.key,s),await p.evaluate(()=>msg));
  await p.click("[data-a='qa'][data-v='0']");
  await T('touchStart',s.x,s.y);await T('touchMove',s.x+Math.min(jit,16),s.y);await T('touchEnd');await p.waitForTimeout(250);
  ok(`Trikot antippen (Wackeln ${Math.min(jit,16)} px) oeffnet das Wechselfenster`,await p.evaluate(()=>!!document.querySelector('.pnl.pmn')),await p.evaluate(()=>msg))}
 await fresh();{const s=await p.evaluate(()=>{const g=G(),k=opp(g.srv),chip=CHIPS.find(q=>q.k==k&&!isLib(g,k,q.n)),R=document.getElementById('ov').getBoundingClientRect();return{x:R.left+chip.x/20*R.width,y:R.top+chip.y/11*R.height}});
  T=await touch();await T('touchStart',s.x,s.y);for(const d of[15,30,50]){await T('touchMove',s.x,s.y+d)}await T('touchEnd');await p.waitForTimeout(250);ok('Deutliches Ziehen verschiebt weiter die Annahmeposition',await p.evaluate(()=>/Annahmeposition/.test(msg)),await p.evaluate(()=>msg))}
 // 4: spontaner Liberotausch bleibt
 await fresh();
 const r4=await p.evaluate(()=>{const g=G(),k='H';libInit(g);teamOf(g,k).players.push({n:4,name:'Zweite',pos:'L'});libSync(teamOf(g,k),teamOf(g,k).players.at(-1));const log=[],pt=()=>act('pt',{v:G().srv=='H'?'A':'H'}),cur=()=>G().lib&&G().lib.H?G().lib.H.n:0;
  let i=0;while(!cur()&&i++<8)pt();const a=cur(),other=G().libs.H.find(x=>x!=a);libAct(G(),'H','swap',other);const after=cur(),hint=G().hint;for(let j=0;j<12;j++){pt();if(cur())log.push(cur())}return{a,other,after,hint,log,libs:G().libs.H,lp:G().lp.H}});
 ok('Spontaner Tausch bleibt nach dem Seitenwechsel',r4.after==r4.other&&r4.log.length>3&&r4.log.every(n=>n==r4.other),r4);console.log('     Hinweis: '+r4.hint);
 r=await redo();ok('Korrektur erhaelt den spontanen Tausch',r.same,r);
 // Tausch ueber das Trikot und ueber das Libero-Fenster
 await fresh();
 await p.evaluate(()=>{const g=G(),k='H';libInit(g);teamOf(g,k).players.push({n:4,name:'Zweite',pos:'L'});libSync(teamOf(g,k),teamOf(g,k).players.at(-1));let i=0;while(!(G().lib&&G().lib.H)&&i++<8)act('pt',{v:G().srv=='H'?'A':'H'});save();render()});
 await p.click("[data-a='lpo']");await p.evaluate(()=>{if(UI.lpp.k!='H'){UI.lpp.k='H';render()}});
 await p.locator("[data-a='lpgo'][data-op='swap']").first().click();await p.waitForTimeout(200);
 ok('Libero-Fenster: Sofort tauschen',await p.evaluate(()=>G().lib.H&&G().lib.H.n==4&&G().lp.H.a+G().lp.H.d>0),await p.evaluate(()=>[G().lib,G().lp.H,msg,G().q]));
 // 5: Nummer war falsch
 await fresh();
 const s5=await p.evaluate(()=>{const g=G(),k=g.srv,t=teamOf(g,k);t.players.push({n:66,name:'Richtig',pos:'AA'});save();const out=g.lu[k][1];g.ev.push({t:Date.now(),k,pl:out,act:'D',res:'+',z:1,to:0,s:g.srv,r:g.rot[k],set:g.set});save();render();return{k,out}});
 await p.evaluate(s=>{UI.pm={k:s.k,n:s.out};render()},s5);await p.click("[data-a='pmfq']");await p.click("[data-a='pmfix'][data-n='66']");await p.waitForTimeout(200);
 const dt=await p.locator('.dlg').innerText();await p.screenshot({path:'fix_dlg.png'});await p.click('.dlg button.on');await p.waitForTimeout(300);
 ok('Nummer richtiggestellt ohne Wechsel',await p.evaluate(s=>{const g=G();return g.lu[s.k][1]==66&&g.subs[s.k]==0&&!g.ev.some(e=>e.k==s.k&&e.pl==s.out)&&g.ev.some(e=>e.k==s.k&&e.pl==66)},s5),await sn());
 console.log('     Fenster:',dt.replace(/\n+/g,' | '));
 r=await redo();ok('Korrektur danach: gleiche Aufstellung',r.same,r);
 ok('Undo laesst die richtige Nummer stehen',await p.evaluate(s=>{undo();return G().lu[s.k].includes(66)&&!G().lu[s.k].includes(s.out)},s5),await sn());
 console.log('Fehlschlaege:',fails,'Seitenfehler:',errs);await b.close()})();
