// Zufaellige Klicks und Linien ueber die ganze Oberflaeche, dazu Ueberbreiten-Pruefung je Ansicht
const {chromium}=require('playwright');
(async()=>{const seed0=+process.argv[2]||1,W=+process.argv[3]||1180,H=+process.argv[4]||820,steps=+process.argv[5]||1500;
 const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},serviceWorkers:'block',acceptDownloads:false});const p=await c.newPage();
 const errs=[];const trail=[];p.on('pageerror',e=>errs.push(e.message+' @ '+trail.slice(-4).join(' > ')));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});p.on('dialog',d=>d.dismiss());
 await p.addInitScript(()=>{window.print=()=>{};navigator.share=()=>Promise.resolve();delete window.showSaveFilePicker;delete window.showOpenFilePicker;HTMLAnchorElement.prototype.click=function(){};const f=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type!='file')f.call(this)}});
 await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 await p.evaluate(async()=>{importR(await (await fetch('testdaten/Testspiel_halb.json')).text())});await p.waitForTimeout(300);
 let seed=seed0;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const wide={};
 for(let i=0;i<steps;i++){
  const what=await p.evaluate(([r1,r2,r3,r4,r5])=>{
   const vis=e=>{const q=e.getBoundingClientRect();return q.width>2&&q.height>2&&!e.disabled&&getComputedStyle(e).visibility!='hidden'};
   const pp=document.getElementById('pp');if(pp&&!pp.hidden){const x=pp.querySelector("[data-p='close']");x&&x.click();return'pp-close'}
   const ovs=[...document.querySelectorAll('.ov')].filter(vis);const root=ovs.length?ovs[ovs.length-1]:document;
   let els=[...root.querySelectorAll("button,[data-a],select,input[type=checkbox],input[type=text],input[type=number],summary")].filter(vis).filter(e=>!['htest','qr','print','tload'].includes(e.dataset.a));
   const w=document.documentElement.scrollWidth-innerWidth;const view=(window.tab||'')+'/'+(UI.sv||'')+'/'+(ovs.length?ovs[0].firstElementChild.className:'');
   if(!els.length)return'nichts';
   // Loeschen seltener, sonst bleibt nichts zum Testen
   els=els.filter(e=>!/^(cf|gdel|hdel|tdel|pdel|mend|pclose)$/.test(e.dataset.a||'')||r5<.05);
   const e=els[0|r1*els.length]||els[0];if(!e)return'nichts';
   if(e.tagName=='SELECT'){if(e.options.length){e.selectedIndex=0|r2*e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}))}}
   else if(e.tagName=='INPUT'&&e.type!='checkbox'){e.value=e.type=='number'?String(0|r2*40):['Ann','Bo','','Zoe'][0|r2*4];e.dispatchEvent(new Event('change',{bubbles:true}))}
   else if(e.click)e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true}));
   return{a:(e.dataset.a||e.dataset.sel||e.tagName)+':'+(e.dataset.v||''),w,view};
  },[R(),R(),R(),R(),R()]);
  if(what&&what.a){trail.push(what.a);if(what.w>4)wide[what.view]=what.w}else trail.push(String(what));
  // Linien auf dem Feld
  const ov=p.locator('#ov');if(R()<.35&&await ov.count()&&!await p.locator('.ov:visible').count()){const q=await ov.boundingBox().catch(()=>null);if(q&&q.width>50){const P=()=>[q.x+R()*q.width,q.y+R()*q.height],a=P(),z=R()<.15?a:P();await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z);await p.mouse.up();trail.push('linie')}}
  if(i%400==399){await p.reload();await p.waitForTimeout(500);trail.push('reload');await p.evaluate(async()=>{if(!S.games.length)importR(await (await fetch('testdaten/Testspiel_halb.json')).text())});await p.waitForTimeout(200)}
 }
 const st=await p.evaluate(()=>({games:S.games.length,teams:S.teams.length,kb:Math.round(JSON.stringify(S).length/1024)}));
 if(errs.length||Object.keys(wide).length)process.exitCode=1;console.log(W+'x'+H,'seed',seed0,JSON.stringify(st),'ueberbreit',JSON.stringify(wide),'errors',errs.length,JSON.stringify([...new Set(errs)].slice(0,6)));await b.close()})();
