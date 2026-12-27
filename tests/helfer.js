/* Wird vor jedem Test geladen: zaehlt FAIL-Zeilen und Fehler in der App und setzt den Rueckgabewert. */
const {chromium}=require('playwright');
const seen=new Set();let fails=0;
const log=console.log.bind(console);
console.log=(...a)=>{if(/^FAIL/.test(String(a[0])))fails++;log(...a)};
const launch=chromium.launch.bind(chromium);
chromium.launch=async o=>{const b=await launch(o),nc=b.newContext.bind(b);
 b.newContext=async x=>{const c=await nc(x);c.on('page',p=>p.on('pageerror',e=>seen.add(e.message)));return c};return b};
process.on('exit',()=>{if(seen.size){log('FAIL Fehler in der App:',[...seen].slice(0,5).join(' | '));process.exitCode=1}if(fails)process.exitCode=1});
