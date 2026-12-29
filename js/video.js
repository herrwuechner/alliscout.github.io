/* AlliScout · Video zu einem beendeten Spiel ansehen.
   Die Videodatei bleibt auf dem Geraet: sie wird weder gespeichert noch uebertragen.
   Gemerkt wird nur die Zuordnung "Aktion um Uhrzeit t liegt im Video bei Sekunde v". */

const VID={el:null,url:'',key:'',name:'',mid:'',clips:null,ci:0,end:0,note:''};
const vlead=()=>S.vlead!=null?S.vlead:5;
const vmatch=()=>{const g=SG();return g&&!g.vir?g:null};
/* Die Zuordnung haengt am ersten Satz des Spiels, je Videodatei eine Liste [Zeit, Sekunde] */
const vhost=g=>setsOf(g)[0];
const vsync=g=>((vhost(g)||{}).vid||{})[VID.key]||[];
/* Zeit einer Aktion in Sekunden im Video: es gilt die letzte Zuordnung davor, sonst die erste */
function vmap(pts,t){if(!pts.length)return null;let p=pts[0];for(const q of pts)if(q[0]<=t)p=q;return p[1]+(t-p[0])/1000}
const vclock=s=>s==null?'–':(s<0?'vor Beginn':(s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0'):Math.floor(s/60))+':'+String(Math.floor(s)%60).padStart(2,'0'));

/* Alle Aktionen des Spiels mit Satz, Stand vor dem Ballwechsel und Zeit des Aufschlags */
function vactions(g){const out=[];setsOf(g).forEach(s=>{const sc={H:0,A:0};let serve=null;
 s.ev.forEach(e=>{if(serve==null&&e.act!='P')serve=e.t;
  if(e.act!='P')out.push({e,set:s.set,sc:sc.H+':'+sc.A,serve:serve==null?e.t:serve});
  if(e.pt){sc[e.pt]++;serve=null}})});return out}
function vfiltered(g){const f=UI.vf||{};return vactions(g).filter(({e,set})=>(!f.set||set==f.set)&&(!f.side||e.k==f.side)&&(!f.act||e.act==f.act)&&(!f.res||(f.res=='pt'?e.res=='#'&&'SAB'.includes(e.act):f.res=='err'?e.res=='='||e.act=='A'&&e.res=='/':true))&&(!f.pl||e.pl==f.pl&&(!f.side||e.k==f.side)))}
const VACTN={S:'Aufschlag',R:'Annahme',E:'Zuspiel',A:'Angriff',B:'Block',D:'Abwehr'};
function vlabel(g,e){const opts=e.act=='S'?RL_S:(typeof rlab=='function'&&rlab(e.act))||RL[e.act]||[],r=opts.find(x=>x[0]==e.res);return r?r[1]:''}

/* ---------- Abspielen ---------- */
function vel(){if(VID.el)return VID.el;const v=document.createElement('video');v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='metadata';v.id='vplayer';
 v.addEventListener('timeupdate',vtick);v.addEventListener('loadedmetadata',()=>vrefresh());
 v.addEventListener('error',()=>{if(!VID.url)return;VID.note='Dieses Video kann hier nicht abgespielt werden. Am sichersten ist MP4 (H.264), so wie es iPhone und iPad unter „Einstellungen → Kamera → Formate → Maximale Kompatibilität“ aufnehmen.';vrefresh()});
 return VID.el=v}
function vdrop(){vstop();if(VID.url)URL.revokeObjectURL(VID.url);VID.url=VID.key=VID.name=VID.note='';if(VID.el){VID.el.removeAttribute('src');try{VID.el.load()}catch(e){}}}
function vload(file){const g=vmatch();if(!g||!file)return;vdrop();VID.mid=g.m||g.id;VID.key=file.name+'|'+file.size;VID.name=file.name;VID.url=URL.createObjectURL(file);vel().src=VID.url;render()}
function vstop(){VID.clips=null;VID.ci=0;VID.end=0}
function vplay(at){const v=vel();v.currentTime=Math.max(0,at);const p=v.play();if(p&&p.catch)p.catch(()=>{})}
function vtick(){if(!VID.clips||!VID.el||VID.el.seeking)return;if(VID.el.currentTime>=VID.end){VID.ci++;const c=VID.clips[VID.ci];if(!c){VID.el.pause();vstop();vrefresh();return}VID.end=c[1];vplay(c[0]);vstatus()}}
/* Ausschnitte der gefilterten Aktionen, ueberlappende werden zusammengelegt */
function vclips(g){const pts=vsync(g),dur=VID.el&&VID.el.duration||Infinity,out=[];
 vfiltered(g).forEach(a=>{const at=vmap(pts,UI.vrally?a.serve:a.e.t),ev=vmap(pts,a.e.t);if(at==null||ev<0||at>dur)return;const c=[Math.max(0,at-vlead()),ev+2.5],l=out[out.length-1];
  if(l&&c[0]<=l[1]&&c[1]>=l[0])l[1]=Math.max(l[1],c[1]);else out.push(c)});return out}

/* ---------- Ansicht ---------- */
function videoHtml(g0){const mid=g0.m||g0.id;if(VID.url&&VID.mid!=mid)vdrop();
 const sets=setsOf(g0).filter(s=>s.ev.length),f=UI.vf||{};
 const pick=`<label class='filebtn'>${ic('export')}${VID.url?'Anderes Video':'Video wählen'}<input type='file' id='vfile' data-raw='1' accept='video/*' hidden></label>`;
 if(!VID.url)return`<div class='vintro'><p><b>Anleitung:</b> Video vom Spiel wählen (z. B. vom iPad oder iPhone auf der Tribüne). Dann bei einem Ballwechsel pausieren, den du sicher erkennst, und in der Liste bei dieser Aktion auf <b>Jetzt</b> tippen. Danach springt jede Aktion an die passende Stelle.</p><p class='fine'>Das Video bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht übertragen, nach dem Neustart der App wählst du es wieder aus. Die Zuordnung bleibt am Spiel gemerkt${UI.peek?', hier beim reinen Ansehen allerdings nicht':''}.</p>${pick}</div>`;
 const sg=(key,list)=>`<div class='seg'>${list.map(([v,l])=>`<button data-a='vf' data-k='${key}' data-v='${v}' class='${(f[key]||'')==v?'on':''}'>${l}</button>`).join('')}</div>`;
 return`<div class='vwrap'><div class='vleft'><div id='vidslot'></div>${innerWidth>900?"<div id='vstat'></div>":''}</div>
 <div class='vright'>${innerWidth>900?'':"<div id='vstat'></div>"}<div class='row vfil'>${pick}${sets.length>1?sg('set',[['','Alle Sätze'],...sets.map(s=>[s.set,'S'+s.set])]):''}${sg('side',[['','beide'],['H',sname(g0,'H')],['A',sname(g0,'A')]])}</div>
 <div class='row vfil'>${sg('act',[['','Alle'],['S','Aufschlag'],['R','Annahme'],['E','Zuspiel'],['A','Angriff'],['B','Block'],['D','Abwehr']])}${sg('res',[['','jedes Ergebnis'],['pt','Punkte'],['err','Fehler']])}</div>
 <div class='row vfil'><select id='vpl' data-vf='pl'></select><label class='tgl'><input type='checkbox' id='vrally' data-vf='rally' ${UI.vrally?'checked':''}> ab dem Aufschlag zeigen</label><span class='vlead'>Vorlauf <button data-a='vlead' data-v='-1' aria-label='Vorlauf kürzer'>−</button><b id='vleadv'></b><button data-a='vlead' data-v='1' aria-label='Vorlauf länger'>+</button></span></div>
 <div id='vlist'></div></div></div>`}
function vplOptions(g){const f=UI.vf||{},seen=new Map();vactions(g).forEach(({e})=>{if(e.pl&&(!f.side||e.k==f.side))seen.set(e.k+e.pl,[e.k,e.pl])});
 return`<option value=''>Alle Spielerinnen</option>`+[...seen.values()].sort((a,b)=>a[0]==b[0]?a[1]-b[1]:a[0]<b[0]?1:-1).map(([k,n])=>`<option value='${k}${n}' ${f.pl==n&&f.side==k?'selected':''}>#${n} ${esc(pn(g,k,n))}${f.side?'':' ('+sname(g,k)+')'}</option>`).join('')}
function vrows(g){const pts=vsync(g),dur=VID.el&&VID.el.duration||Infinity,L=vfiltered(g),has=pts.length;
 if(!L.length)return`<p class='fine'>Keine Aktionen für diese Auswahl.</p>`;
 return L.map(a=>{const e=a.e,at=vmap(pts,e.t),out=at!=null&&(at<0||at>dur);
  return`<div class='vrow${out?' out':''}${pts.some(p=>p[0]==e.t)?' sync':''}'><button class='vgo' data-a='vgo' data-t='${e.t}' data-s='${a.serve}' ${has&&!out?'':'disabled'}><span class='vt'>${has?(out?'nicht drin':vclock(at)):''}</span><span class='vsc'>S${a.set} · ${a.sc}</span><span class='vwho ${e.k}'>#${e.pl||'?'} ${esc(pn(g,e.k,e.pl))}</span><span class='vact'>${VACTN[e.act]||e.act} <b style='color:${QC[e.res]||'inherit'}'>${esc(e.res||'')}</b> <small>${esc(vlabel(g,e))}</small></span></button><button class='vmark' data-a='vmark' data-t='${e.t}' title='Diese Aktion ist jetzt im Video zu sehen'>Jetzt</button></div>`}).join('')}
function vstatus(){const g=vmatch(),el=$('#vstat');if(!g||!el)return;const pts=vsync(g),n=pts.length,clips=n?vclips(g):[];
 el.innerHTML=`${VID.note?`<p class='warnbox'>${esc(VID.note)}</p>`:''}<p class='fine'><b>${esc(VID.name)}</b> · ${n?`${n==1?'eine Zuordnung':n+' Zuordnungen'}. Stimmt die Zuordnung später nicht mehr (Pause beim Filmen), dort erneut bei einer Aktion „Jetzt“ tippen.`:'Noch nicht zugeordnet: Video bei einer erkennbaren Aktion anhalten und rechts bei ihr „Jetzt“ tippen.'}</p>
 <div class='row'>${VID.clips?`<button class='on' data-a='vstopb'>Anhalten</button><span class='msg'>Ausschnitt ${VID.ci+1} von ${VID.clips.length}</span>`:`<button data-a='vall' ${clips.length?'':'disabled'}>Gefilterte nacheinander (${clips.length})</button>`}${n?`<button data-a='vreset'>Zuordnung löschen</button>`:''}</div>`}
/* Nur Liste und Status neu aufbauen: das Video laeuft dabei weiter */
function vrefresh(){const g=vmatch(),list=$('#vlist');if(!g||!list||UI.sv!='video')return;
 const y=list.scrollTop;list.innerHTML=vrows(g);list.scrollTop=y;$('#vpl').innerHTML=vplOptions(g);$('#vleadv').textContent=vlead()+' s';
 document.querySelectorAll("#v [data-a='vf']").forEach(b=>b.classList.toggle('on',String((UI.vf||{})[b.dataset.k]||'')==b.dataset.v));vstatus()}
/* Nach jedem Neuzeichnen: das vorhandene Videoelement wieder einhaengen */
function vidMount(){if(VIEW||tab!='stats'||UI.sv!='video'){if(VID.clips)vstop();return}const slot=$('#vidslot');if(!slot||!VID.url)return;slot.appendChild(vel());vrefresh()}

document.addEventListener('change',e=>{const t=e.target;
 if(t.id=='vfile'){const f=t.files&&t.files[0];t.value='';if(f)vload(f);return}
 if(!t.dataset||!t.dataset.vf)return;vstop();
 if(t.dataset.vf=='rally')UI.vrally=t.checked;
 else{const f=UI.vf||(UI.vf={}),m=t.value.match(/^([HA])(\d+)$/);if(m){f.side=m[1];f.pl=+m[2]}else f.pl=0}
 vrefresh()});

Object.assign(A7,{
 vf:(a,d)=>{const f=UI.vf||(UI.vf={}),k=d.k;f[k]=k=='set'?(d.v?+d.v:''):d.v;if(k=='side')f.pl=0;vstop();vrefresh();return 0},
 vgo:(a,d)=>{const g=vmatch();if(!g)return 0;const at=vmap(vsync(g),+(UI.vrally?d.s:d.t));if(at!=null){vstop();vplay(at-vlead());vstatus()}return 0},
 vmark:(a,d)=>{const g=vmatch();if(!g||!VID.url)return 0;const h=vhost(g),t=+d.t,v=Math.round(vel().currentTime*10)/10,all=h.vid||(h.vid={});
  const pts=(all[VID.key]||[]).filter(p=>Math.abs(p[0]-t)>20000&&Math.abs(p[1]-v)>5);pts.push([t,v]);all[VID.key]=pts.sort((x,y)=>x[0]-y[0]);vstop();save();vrefresh();return 0},
 vreset:()=>{const g=vmatch();if(!g)return 0;const h=vhost(g);if(h.vid)delete h.vid[VID.key];vstop();save();vrefresh();return 0},
 vall:()=>{const g=vmatch();if(!g)return 0;const c=vclips(g);if(!c.length)return 0;VID.clips=c;VID.ci=0;VID.end=c[0][1];vplay(c[0][0]);vstatus();return 0},
 vstopb:()=>{vstop();vel().pause();vstatus();return 0},
 vlead:(a,d)=>{S.vlead=Math.max(0,Math.min(20,vlead()+ +d.v));save();vrefresh();return 0},
});
