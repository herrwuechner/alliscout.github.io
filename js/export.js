/* AlliScout · CSV, DVW, ZIP, Dateinamen, Speichern und Oeffnen */
/* ---------- Export ---------- */
function csv(g){const q=v=>'"'+String(v).replace(/"/g,'""')+'"',t0=g.ev.length?g.ev[0].t:0;
 return'\ufeff'+['Satz;Zeit;Sekunden;Team;Nr;Name;Aktion;Bewertung;Startzone;Zielzone;Art;Laeufer;Tempo;Blockspielerinnen;Mitte laeuft;Block-Abpraller'].concat(g.ev.map(e=>[e.set,new Date(e.t).toISOString(),Math.round((e.t-t0)/1000),teamOf(g,e.k).name,e.pl,pn(g,e.k,e.pl),AL7[e.act]||e.act,e.res,e.fz?e.fz+szl(e.fs):e.z,e.to?e.to+szl(e.ts):'',e.act=='S'||e.act=='A'?TYL[e.ty||(e.act=='S'?'F':'h')]:'',lno(e.r),e.tp||'',e.nb==null?'':e.nb,e.call?CALLN[e.call]:'',e.d?(e.d[2]<1||e.d[2]>19||e.d[3]<1||e.d[3]>10?'Aus':(e.d[2]<10)==(e.k=='H')?'eigenes Feld':'gegnerisches Feld'):''].map(q).join(';'))).join('\n')}
/* DVW nach dem Aufbau echter Data-Volley-Dateien. Code je Aktion: Team, Nummer, Grundtechnik, Art, Bewertung,
   Kombination (2) und Zielzuspiel (1) leer, Startzone, Zielzone, Unterfeld, Schlagart, Zahl der Blockspielerinnen */
const DVS={F:'H',J:'M',T:'Q'},DVA={'1':'Q','2':'M',H:'H',P:'M'},DVH={h:'H',s:'P',t:'T'},DVROLE={L:1,AA:2,D:3,MB:4,S:5};
const dvt=s=>String(s??'').replace(/[;\r\n]+/g,' ').trim(),dv2=n=>String(n).padStart(2,'0');
function dvwG(g0){const g=aggG(g0),h=T(g.h),a=T(g.a),sets=setsOf(g0),now=new Date(),L=[];
 const day=t=>{const d=new Date(t);return dv2(d.getMonth()+1)+'/'+dv2(d.getDate())+'/'+d.getFullYear()},hms=t=>{const d=new Date(t);return dv2(d.getHours())+'.'+dv2(d.getMinutes())+'.'+dv2(d.getSeconds())};
 const md=matchDay(g0),y=+season(md).slice(0,4),won=k=>sets.filter(x=>x.done&&x.sc[k]>x.sc[opp(k)]).length;
 L.push('[3DATAVOLLEYSCOUT]','FILEFORMAT: 2.0',`GENERATOR-DAY: ${day(now)} ${hms(now)}`,`GENERATOR-IDP: ${APP_NAME}`,`GENERATOR-PRG: ${APP_NAME}`,`GENERATOR-REL: ${APP_VER}`,
  '[3MATCH]',`${day(md)};;${y}/${y+1};;;;;;1;1;Z;0;`,';;;;;;;;',
  '[3TEAMS]',`${h.id};${dvt(h.name)};${won('H')};;;16777215;`,`${a.id};${dvt(a.name)};${won('A')};;;16777215;`,
  '[3MORE]',';;;;;;',';;;','[3COMMENTS]',`${depthText(covSets(g0))};;;;`,'[3SET]');
 for(let i=0;i<5;i++){const x=sets[i];if(!x||!x.pts.length){L.push('True;;;;;;');continue}
  const sc={H:0,A:0},mid={};x.pts.forEach(q=>{sc[q.w]++;for(const n of[8,16,21])if(!mid[n]&&sc[q.w]==n)mid[n]=sc.H+'-'+sc.A});
  const ts=x.ev.map(e=>e.t).filter(Boolean);L.push(`True;${mid[8]||''};${mid[16]||''};${mid[21]||''};${x.sc.H}-${x.sc.A};${ts.length?Math.round((Math.max(...ts)-Math.min(...ts))/60000):''};`)}
 /* Kader: Trikotnummer, laufende Nummer, Startposition je Satz (* = eingewechselt) */
 let no=0;[['H',h],['A',a]].forEach(([k,t])=>{L.push('[3PLAYERS-'+(k=='H'?'H':'V')+']');t.players.forEach(p=>{const sp=[0,1,2,3,4].map(i=>{const x=sets[i];if(!x)return'';const z=((startLU(x)||{})[k]||[]).indexOf(p.n);return z>0?z:x.ev.some(e=>e.k==k&&e.pl==p.n)?'*':''});
   L.push([k=='H'?0:1,p.n,++no,...sp,`${t.id}-${p.n}`,dvt(p.name)||'#'+p.n,'','',p.pos=='L'?'L':'',DVROLE[p.pos]||'','False','','',''].join(';'))})});
 L.push('[3ATTACKCOMBINATION]','[3SETTERCALL]','[3WINNINGSYMBOLS]','=~~~#~~~=~~~~~~~=/~~#~~~=/~~#~~~=~~~~~~~=~~~~~~~=~~~~~~~','[3RESERVE]','[3SCOUT]');
 sets.forEach((x,si)=>{if(!x.ev.length)return;const nr=x.set||si+1,pos={H:1,A:1},rot={},score={H:0,A:0};
  for(const k of['H','A']){const e=x.ev.find(e=>e.k==k&&e.r!=null);rot[k]=x.pts[0]?x.pts[0].r[k]:e?e.r:0;pos[k]=lno(rot[k])}
  const row=(code,t)=>{const c=Array(27).fill('');c[0]=code;c[7]=hms(t);c[8]=nr;c[9]=pos.H;c[10]=pos.A;L.push(c.join(';'))};
  const t0=x.ev[0].t;for(const[k,m]of[['H','*'],['A','a']]){const st=((x.sst||x.st||{})[k])||0;if(st)row(`${m}P${dv2(st)}>LUp`,t0);row(`${m}z${pos[k]}>LUp`,t0)}
  let ri=0,serve={type:'H',from:''},atk='H',hold=null;
  x.ev.forEach((e,i)=>{
   /* Rotation dieses Ballwechsels: aus der Punktfolge, sonst aus der Aktion selbst */
   for(const[k,m]of[['H','*'],['A','a']]){const r=x.pts[ri]?x.pts[ri].r[k]:e.k==k&&e.r!=null?e.r:rot[k];if(r!=rot[k]){rot[k]=r;pos[k]=lno(r);row(`${m}z${pos[k]}`,e.t)}}
   if(e.act!='P'){const m=e.k=='H'?'*':'a',A=e.act=='A',S=e.act=='S',R=e.act=='R';let type;
    if(S){type=DVS[e.ty||'F'];serve={type,from:e.fz||''}}else if(R)type=serve.type;else if(A){type=DVA[e.tp]||'H';atk=type}else if(e.act=='E')type=DVA[e.tp]||'H';else type=atk;
    const start=(S||A)?e.fz||'~':R?serve.from||'~':'~',end=(S||R||A)?e.to||'~':e.act=='B'&&[2,3,4].includes(e.z)?e.z:'~',sub=(S||R||A)&&end!='~'?szl(e.ts)||'~':'~';
    row(`${m}${dv2(e.pl)}${e.act}${type}${e.res||'#'}~~~${start}${end}${sub}${A?DVH[e.ty||'h']||'~':'~'}${A&&e.nb!=null?e.nb:'~'}`.replace(/~+$/,''),e.t)}
   if(e.pt){score[e.pt]++;ri++;hold={code:`${e.pt=='H'?'*':'a'}p${dv2(score.H)}:${dv2(score.A)}`,t:e.t}}
   /* der Block nach einem Punktangriff gehoert noch zum selben Ballwechsel */
   const n=x.ev[i+1];if(hold&&!(e.act=='A'&&n&&n.act=='B'&&!n.pt)){row(hold.code,hold.t);hold=null}});
  if(x.done){const c=Array(27).fill('');c[0]=`**${nr}set`;c[7]=hms(x.ev[x.ev.length-1].t);c[8]=nr;L.push(c.join(';'))}});
 return L.join('\n')}
/* Data Volley erwartet den Windows-Zeichensatz und Windows-Zeilenenden */
function winBytes(s){const t=s.replace(/\n/g,'\r\n'),out=new Uint8Array(t.length);for(let i=0;i<t.length;i++){let c=t.charCodeAt(i);if(c>255){const b=t[i].normalize('NFD').charCodeAt(0);c=b<256?b:63}out[i]=c}return out}
function matchJson(g){return JSON.stringify({app:'alliscout',version:APP_VER,modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:[T(g.h),T(g.a)],games:setsOf(g).map(x=>({...x,hist:[],q:[]}))})}
function sheetHtml(g){return`<!DOCTYPE html><html lang='de'><head><meta charset='utf-8'><title>AlliScout Spielbericht ${esc(teamName(g,'H'))} - ${esc(teamName(g,'A'))}</title><style>@page{size:A4 landscape;margin:8mm}body{margin:0;font:12px 'Barlow Semi Condensed',Arial,sans-serif;color:#000}.np{display:none}${VBLCSS}</style></head><body>${sheet(g)}</body></html>`}
/* ZIP (ohne Kompression) */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function mkZip(files){const en=new TextEncoder(),d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
 files.forEach(f=>{const nb=en.encode(f.name),db=typeof f.data=='string'?en.encode(f.data):f.data,c=crc32(db);
  const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(tm),...u16(dt),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)]);
  parts.push(lh,nb,db);
  cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(tm),...u16(dt),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=lh.length+nb.length+db.length});
 let cs=0;cen.forEach(p=>cs+=p.length);const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cs),...u32(off),0,0]);
 return new Blob([...parts,...cen,end],{type:'application/zip'})}
/* ---------- Dateinamen: Saison_Datum_Begegnung, damit sich alles sortieren laesst ---------- */
const isoDay=t=>{const d=new Date(t||Date.now()),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
/* Saison laeuft von Juli bis Juni */
const season=t=>{const d=new Date(t||Date.now()),y=d.getMonth()>=6?d.getFullYear():d.getFullYear()-1;return y+'-'+String((y+1)%100).padStart(2,'0')};
const fpart=s=>safeN(s).replace(/_+/g,'-'),fstem=t=>season(t)+'_'+isoDay(t);
/* Spieltag = Beginn des ersten Satzes, nicht der Tag des Exports */
const matchDay=g=>{const t=S.games.filter(x=>(x.m||x.id)==(g.m||g.id)).concat(g).map(x=>x.t0||(x.ev&&x.ev.length&&x.ev[0].t)||0).filter(x=>x);return t.length?Math.min(...t):Date.now()};
const matchBase=g=>g.vir?fstem()+'_Teamanalyse_'+fpart(teamName(g,'H')):fstem(matchDay(g))+'_'+fpart(teamName(g,'H'))+'_vs_'+fpart(teamName(g,'A'));
/* Kader: mit Begegnung, wenn das Team heute spielt, sonst Saison, Datum und Team */
function kaderName(t,g){g=g||[...S.games].reverse().find(x=>(x.h==t.id||x.a==t.id)&&isoDay(matchDay(x))==isoDay());
 return(g?matchBase(g):fstem())+'_Kader_'+fpart(t.name)+'.json'}

/* ---------- Speichern und Oeffnen ----------
   Chrome und Edge merken sich ueber die id den zuletzt benutzten Ordner. Safari kann das nicht:
   dort geht das Speichern ueber das Teilen-Menue, den Ordner waehlt iOS. */
const PICK={id:'alliscout'},isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let noPick=0;
const canPick=fn=>!noPick&&window.self===window.top&&typeof window[fn]=='function';
const mimeOf=name=>({csv:'text/csv',json:'application/json',html:'text/html',zip:'application/zip'})[name.split('.').pop()]||'text/plain';
/* Teilen-Menue mit genau einer Datei. Ohne Titel und Text, sonst legt iOS eine zweite Datei an */
async function shareFile(name,blob){if(nativeApp())return false;const f=new File([blob],name,{type:blob.type});if(!(navigator.canShare&&navigator.canShare({files:[f]})))return false;
 try{await navigator.share({files:[f]});msg='Übergeben: '+name;render()}catch(e){return e.name=='AbortError'?'abort':false}return true}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);msg='Download gestartet: '+name+' (Ordner Downloads bzw. Dateien-App).';render()}
async function dl(name,data,type){try{const blob=data instanceof Blob?data:new Blob([data],{type:type||mimeOf(name)});
  if(nativeApp())return nativeSave(name,blob);
  if(canPick('showSaveFilePicker')){try{const h=await window.showSaveFilePicker({...PICK,suggestedName:name}),w=await h.createWritable();await w.write(blob);await w.close();msg='Gespeichert: '+h.name;render();return true}
   catch(e){if(e.name=='AbortError')return false;noPick=1}}
  if(isIOS()){const r=await shareFile(name,blob);if(r)return r===true}
  download(name,blob);return true}
 catch(e){msg='Speichern nicht möglich.';render();return false}}
async function shareMatch(g){const name=matchBase(g)+'.json',ids=setsOf(g).map(x=>x.id),blob=new Blob([matchJson(g)],{type:'application/json'});let ok=await shareFile(name,blob);if(!ok)ok=await dl(name,blob);if(ok===true)markSaved(ids);return ok===true}
document.addEventListener('click',e=>{const t=e.target;if(!(t&&t.tagName=='INPUT'&&t.type=='file')||t.dataset.raw||!canPick('showOpenFilePicker'))return;e.preventDefault();
 window.showOpenFilePicker({...PICK,multiple:!!t.multiple,types:[{description:'AlliScout (JSON)',accept:{'application/json':['.json']}}]}).then(h=>Promise.all(h.map(x=>x.getFile()))).then(fs=>readPicks(t.id,t.dataset.imp,fs))
  .catch(err=>{if(err.name!='AbortError'){noPick=1;t.click()}})},true);
function vExp(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv.</div>`;const o=UI.out;
 return`<div class='pad'><div class='np'>${msg?`<p class='msg'>${esc(msg)}</p>`:''}<h3>Spiel</h3><p class='bkline'>${isSaved(setsOf(g))?`<em class='bkst ok'>als Datei gesichert</em>`:`<em class='bkst no'>noch nicht gesichert</em> Am besten gleich „Spiel sichern“ antippen.`}</p><div class='row'><button class='on' data-a='zipx'>${ic('export')}Spiel sichern (alles als ZIP)</button><button data-a='print'>${ic('print')}Statistikbogen als PDF</button><button data-a='share'>${ic('sync')}Teilen (AirDrop)</button></div>
 ${det('exp','Einzelne Dateien',`<div class='row'><button data-a='gjson'>Spieldatei (JSON)</button><button data-a='dvw'>DVW <em class='xp'>experimentell</em></button><button data-a='csv'>CSV-Rohdaten</button><button data-a='bogen'>Statistikbogen (HTML)</button></div><p class='fine'>Die ZIP-Datei enthält alle diese Dateien und die Kader.</p>`)}
</div>
 <div class='rep ${o&&o.kind=='rep'?'show':''}'>${o&&o.kind=='rep'?sheet(g):''}</div></div>`}

const readText=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=no;r.readAsText(f)});
function readPick(elId,imp,f){readText(f).then(x=>{if(elId=='imp'||imp=='set')importR(x);else if(imp=='all')askBackup(x);else anImport(x)})}
/* Mehrere Spieldateien auf einmal (Nur analysieren, Sicherung laden): zu einem Import zusammenfassen */
function readPicks(elId,imp,fs){if(fs.length==1||(imp!='an'&&imp!='all'))return readPick(elId,imp,fs[0]);
 Promise.all(fs.map(f=>readText(f).then(x=>{try{const j=JSON.parse(x);return j&&(Array.isArray(j)||j.games||j.teams||j.players)?j:null}catch(e){return null}},()=>null))).then(list=>{
  const ok=list.filter(Boolean),bad=list.length-ok.length;if(!ok.length){msg='Keine der Dateien ist eine AlliScout-Datei.';render();return}
  const all={app:'alliscout',teams:[].concat(...ok.map(j=>Array.isArray(j)?j:j.teams||[j])),games:[].concat(...ok.map(j=>j.games||[]))};
  ok.forEach(j=>['modes','rfd','rfd62'].forEach(f=>{if(j[f])all[f]=j[f]}));
  const note=()=>{msg=ok.length+' Dateien gelesen. '+msg+(bad?' '+bad+' Datei(en) waren unlesbar.':'');render()};
  if(imp=='an'){anImport(JSON.stringify(all));note()}else askBackup(JSON.stringify(all),ok.length+' Dateien gelesen.'+(bad?' '+bad+' Datei(en) waren unlesbar.':''))})}
function typeHtml(g){const kk=k=>{const ev=g.ev.filter(e=>e.k==k),sv=['F','J','T'].map(v=>{const s=ev.filter(e=>e.act=='S'&&(e.ty||'F')==v);return[TYL[v],s.length,s.filter(e=>e.res=='#').length,s.filter(e=>e.res=='=').length]}),at=['h','s','t'].map(v=>{const s=ev.filter(e=>e.act=='A'&&(e.ty||'h')==v);return[TYL[v],s.length,s.filter(e=>e.res=='#').length,s.filter(e=>e.res=='=').length,s.filter(e=>e.res=='/').length]});
 const r=(a,x)=>a.map(q=>`<tr><td>${q[0]}</td><td>${q[1]}</td>${x?`<td>${q[2]}</td><td>${q[3]}</td><td>${x>1?q[4]:''}</td>`:''}</tr>`).join('');
 return`<div><h4>${esc(teamName(g,k))}</h4><table class='bt'><tr><th>Aufschlagart</th><th>Tot</th><th>Ass</th><th>Fehler</th><th></th></tr>${r(sv,1)}<tr><th>Angriffsart</th><th>Tot</th><th>Kill</th><th>Fehler</th><th>Geblockt</th></tr>${r(at,2)}</table></div>`};
 return`<h3>Aufschlag- und Angriffsarten</h3><div class='g2' style='grid-template-columns:1fr 1fr'>${kk(UI.stT)}${kk(opp(UI.stT))}</div>`}
