/* Vorauswahl Float/Hart, Art-Knoepfe in Einfach, Umstellung alter Einstellungen, Kennzeichnung */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];let fails=0;const ok=(t,v,x)=>{if(!v)fails++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))};
const c=await b.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms||150);
ok('Kopfzeile zeigt die Version',await E(()=>document.getElementById('ver').textContent==APP_VER));
/* bestehende Installation: Profil Einfach nach altem Stand */
await E(()=>{S.opt={rd:'simple',ty:0,blk:0,dig:0,set:0,nb:0,call:0,af:'fix',rsA:1,rsS:1,win:3,p:25};save()});await p.reload();await w(500);
ok('altes Profil Einfach bekommt die Art-Knoepfe und bleibt "Einfach"',await E(()=>opt().ty==1&&profOf()=='ll'),await E(()=>[opt(),profOf()]));
await E(()=>{opt().ty=0;save()});await p.reload();await w(500);ok('selbst ausgeblendet bleibt ausgeblendet',await E(()=>opt().ty==0),await E(()=>opt()));
await E(async()=>{importR(await (await fetch('testdaten/Testspiel_teams.json')).text());const[h,a]=S.teams.map(t=>t.id);setProf('ll');UI.dlg=null;UI.su=suNew(h,a);tab='setup';render();A7.start0(null,{});save();render()});await w(300);
const pt=(x,y)=>E(([x,y])=>{const r=document.getElementById('ov').getBoundingClientRect();return[r.left+x/20*r.width,r.top+y/11*r.height]},[x,y]);
const line=async(a,b)=>{const s=await pt(...a),t=await pt(...b);await p.mouse.move(...s);await p.mouse.down();await p.mouse.move((s[0]+t[0])/2,(s[1]+t[1])/2);await p.mouse.move(...t);await p.mouse.up();await w()};
const dock=()=>E(()=>[...document.querySelectorAll('.tydock .th:not(.off) button.on')].map(x=>x.textContent));
ok('Einfach: Knoepfe sichtbar, Float vorgewaehlt',(await dock()).includes('Float'),await dock());
await line([.6,8],[15,6]);await p.screenshot({path:'v10_einfach.png'});await p.click("#v .rate2 [data-v='+']");await w();
await line([15,8.5],[4,8]);ok('Angriff: Hart vorgewaehlt',(await dock()).includes('Hart'),await dock());await p.click("#v .rate2 [data-v='#']");await w();
let ev=await E(()=>G().ev.map(e=>e.act+(e.ty||'')));ok('ohne Antippen: Float und Hart gespeichert',ev.includes('SF')&&ev.includes('Ah'),ev);
/* Abweichung antippen */
const srv=await E(()=>(G().srv=='H')!=!!sw()?'H':'A');await line(srv=='H'?[.6,8]:[19.4,3],srv=='H'?[15,6]:[5,5]);await p.locator(".tydock .th:not(.off) button[data-v='J']").first().click();await w();await p.click("#v .rate2 [data-v='+']");await w();
const att=srv=='H'?'A':'H';await line(att=='H'?[5,2.5]:[15,8.5],att=='H'?[16,3]:[4,8]);await p.locator(".tydock .th:not(.off) button[data-v='t']").first().click();await w();await p.click("#v .rate2 [data-v='#']");await w();
ev=await E(()=>G().ev.map(e=>e.act+(e.ty||'')));ok('angetippt: Jump-Float und Tipp gespeichert',ev.includes('SJ')&&ev.includes('At'),ev);
ok('CSV nennt die Art',await E(()=>{const t=csv(aggG(G()));return/"Float"/.test(t)&&/"Hart"/.test(t)&&/"Jump-Float"/.test(t)&&/"Tipp"/.test(t)}));
/* Schalter aus: keine Knoepfe, Float und Hart zaehlen trotzdem */
await E(()=>{opt().ty=0;UI.sty='J';UI.aty='t';save();render()});await w();ok('Schalter aus: keine Art-Knoepfe',await E(()=>!document.querySelector('.tydock')));
{const n0=await E(()=>G().ev.length),sv=await E(()=>(G().srv=='H')!=!!sw()?'H':'A');await line(sv=='H'?[.6,8]:[19.4,3],sv=='H'?[15,6]:[5,5]);await p.click("#v .rate2 [data-v='+']");await w();const at=sv=='H'?'A':'H';await line(at=='H'?[5,2.5]:[15,8.5],at=='H'?[16,3]:[4,8]);await p.click("#v .rate2 [data-v='#']");await w();
 const nw=await E(n=>G().ev.slice(n).filter(e=>e.act=='S'||e.act=='A').map(e=>e.act+e.ty),n0);ok('Schalter aus: Float und Hart gespeichert',nw.join()=='SF,Ah',nw)}
await E(()=>{opt().ty=1;save();render()});
/* Kennzeichnung */
await p.click('#st');await w(300);const pk=await E(()=>[...document.querySelectorAll('.pk h4')].map(x=>x.textContent));ok('Koppeln: nur Live ist als experimentell markiert',pk.length==2&&!/experimentell/.test(pk[0])&&/experimentell/.test(pk[1]),pk);
await p.screenshot({path:'v10_koppeln.png'});await p.reload();await w(500);
await E(()=>{tab='exp';render();document.querySelectorAll('#v details').forEach(d=>d.open=true)});await w(300);ok('Export: DVW als experimentell markiert',await E(()=>/DVW\s*experimentell/.test((document.querySelector("[data-a='dvw']")||{}).textContent||'')),await E(()=>[tab,(document.querySelector('#v')||{}).innerText.slice(0,300)]));
await p.screenshot({path:'v10_export.png'});
await p.setViewportSize({width:390,height:844});await w(300);await p.click('#st');await w(300);await p.screenshot({path:'v10_phone.png'});
console.log('Fehlschlaege',fails,'Seitenfehler',errs);await b.close()})();
