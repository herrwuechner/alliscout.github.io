/* ================= Startseite, Spieleliste, Teamanalyse, Coach-Info ================= */
const matchList=()=>{const m=new Map();S.games.forEach(g=>{const id=g.m||g.id;if(!m.has(id))m.set(id,[]);m.get(id).push(g)});
 return[...m].map(([id,ss])=>{ss.sort((a,b)=>a.set-b.set);const f=fmtOf(ss[0]),w=k=>ss.filter(x=>x.done&&x.sc[k]>x.sc[opp(k)]).length,
  t=Math.max(...ss.map(x=>x.ev.length?x.ev[x.ev.length-1].t:(x.t0||0)));return{id,ss,h:ss[0].h,a:ss[0].a,wH:w('H'),wA:w('A'),done:w('H')>=f.w||w('A')>=f.w,t}}).sort((a,b)=>b.t-a.t)};
const tnm=id=>(T(id)||{name:'(gelöschtes Team)'}).name;
const dstr=t=>t?new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'ohne Datum';
const ownTeam=()=>S.teams.find(t=>t.own)||S.teams[0];

function vHome(){const L=matchList(),open=L.find(m=>!m.done),pr=profOf(),size=Math.round(JSON.stringify(S).length/1024),
 tile=(act,icon,t,d,extra)=>`<button class='tile' data-a='${act}' ${extra||''}>${ic(icon)}<b>${t}</b><span>${d}</span></button>`,
 installed=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone,
 teamsWith=S.teams.filter(t=>S.games.some(g=>(g.h==t.id||g.a==t.id)&&g.ev.length));
 let resume='';if(open){const last=open.ss[open.ss.length-1],nx=last.done?'Aufstellung für Satz '+(last.set+1):`Satz ${last.set}, Stand ${last.sc.H}:${last.sc.A}`;
  resume=`<button class='resume' data-a='hcont' data-v='${open.id}'>${ic('capture')}<span><small>Weiter scouten</small><b>${esc(tnm(open.h))} – ${esc(tnm(open.a))}</b><i>${nx} · Sätze ${open.wH}:${open.wA}</i></span></button>`}
 return`<div class='pad home'>${msg?`<p class='msg'>${esc(msg)}</p>`:''}${resume}
 <div class='tiles'>${tile('hnew','plus','Neues Spiel','Teams und Startaufstellung wählen')}
  ${tile('tab','teams','Teams und Kader',S.teams.length?S.teams.length+' Team(s) angelegt':'Noch kein Team angelegt','data-v="teams"')}
  <label class='tile filetile'>${ic('stats')}<b>Nur analysieren</b><span>Spieldatei laden und direkt auswerten</span><input type='file' data-imp='an' accept='.json,application/json' hidden></label>
  ${tile('tab','book','Scouting lernen',S.tutDone?'Tutorial wiederholen, Bewertung üben':'Für neue Scouts: hier anfangen','data-v="learn"')}</div>

 <div class='hsec'><h3>Profil</h3><div class='seg'>${Object.keys(PROF).map(k=>`<button data-a='prof' data-v='${k}' class='${pr==k?'on':''}'>${PROF[k].n}</button>`).join('')}</div><button data-a='gp'>${ic('gear')}Einstellungen</button> <button data-a='wz'>${ic('setup')}Annahme-Standard</button>
  <p class='fine'>${pr=='own'?'Eigene Auswahl aus den Einstellungen.':PROF[pr].d} Spielformat: ${opt().win} Gewinnsätze bis ${opt().p}.</p></div>

 <div class='hsec'><h3>Meine Spiele</h3>${L.length?L.map(m=>`<div class='mrow'><div class='mi'><b>${esc(tnm(m.h))} – ${esc(tnm(m.a))}</b><span>${dstr(m.t)} · Sätze ${m.wH}:${m.wA} (${m.ss.map(x=>x.sc.H+':'+x.sc.A).join(', ')})${m.done?'':' · läuft'}</span></div>
   <div class='mb'>${m.done?'':`<button data-a='hcont' data-v='${m.id}' class='on'>Weiter</button>`}<button data-a='hana' data-v='${m.id}'>${ic('stats')}Analyse</button><button data-a='hexp' data-v='${m.id}'>${ic('export')}Export</button><button data-a='hdel' data-v='${m.id}' class='bad' title='Spiel löschen'>${UI.hd==m.id?'Wirklich löschen?':ic('trash')}</button></div></div>`).join(''):`<p class='fine'>Noch keine Spiele gespeichert.</p>`}</div>

 ${teamsWith.length?`<div class='hsec'><h3>Teamanalyse über alle Spiele</h3><p class='fine'>Fasst alle gespeicherten Spiele eines Teams zusammen, zum Beispiel zur Vorbereitung auf einen Gegner.</p><div class='row'>${teamsWith.map(t=>{const n=new Set(S.games.filter(g=>g.h==t.id||g.a==t.id).map(g=>g.m||g.id)).size;return`<button data-a='hteam' data-v='${t.id}'>${esc(t.name)} <small>${n} Spiel${n>1?'e':''}</small></button>`}).join('')}</div></div>`:''}

 <div class='hsec'><h3>Daten sichern und löschen</h3><div class='row'><button data-a='hbak'>${ic('export')}Alles als Datei sichern</button><label class='filebtn'>${ic('file')}Sicherung laden<input type='file' data-imp='all' accept='.json,application/json' hidden></label></div>
  <p class='fine'>Die Daten liegen nur auf diesem Gerät (zurzeit ${size} KB). Nach jedem Spieltag eine Sicherung speichern. In Sicherungen stehen Namen: nicht in offene Gruppen stellen.</p>
  ${installed?'':`<p class='fine'><b>Ohne Internet nutzen:</b> Seite einmal online öffnen und zum Home-Bildschirm hinzufügen (iPad/iPhone: Teilen → „Zum Home-Bildschirm“; Android: Menü → „App installieren“).</p>`}
  <div class='row delrow'><button class='bad' data-a='cf' data-v='games' ${S.games.length?'':'disabled'}>${ic('trash')}Alle Spiele löschen</button></div></div>
 <div class='hsec'><h3>Testspiele zum Ausprobieren</h3><div class='tests'>
  <button data-a='htest' data-v='teams'><b>Nur Mannschaften</b><span>selbst ab Spiel-Setup loslegen</span></button>
  <button data-a='htest' data-v='halb'><b>Angefangenes Spiel</b><span>1,5 Sätze, weiter erfassen</span></button>
  <button data-a='htest' data-v='voll'><b>Fertiges Spiel</b><span>5 Sätze, alle Auswertungen</span></button></div></div></div>`}

/* ---------- Teamanalyse: alle Spiele eines Teams als ein virtuelles Spiel ---------- */
function teamGame(tid){const gs=S.games.filter(x=>(x.h==tid||x.a==tid)&&x.ev.length).sort((a,b)=>a.ev[0].t-b.ev[0].t),ev=[],pts=[],sc={H:0,A:0};
 gs.forEach(g=>{const s=g.h==tid?'H':'A',map=k=>k==s?'H':'A',mir=p=>s=='H'?p:[20-p[0],11-p[1],20-p[2],11-p[3]].map(r2);
  g.ev.forEach(e=>{const c=Object.assign({},e,{k:map(e.k),s:map(e.s)});if(e.pt)c.pt=map(e.pt);if(e.p)c.p=mir(e.p);ev.push(c)});
  g.pts.forEach(p=>pts.push({w:map(p.w),s:map(p.s),r:{H:p.r[s],A:p.r[opp(s)]}}));sc.H+=g.sc[s];sc.A+=g.sc[opp(s)]});
 return{vir:1,id:'vg',h:tid,a:'_opp',ev,pts,sc,set:1,ns:gs.length,nm:new Set(gs.map(g=>g.m||g.id)).size,st:{},lu:{H:[],A:[]},rot:{H:0,A:0},lib:{},sw:0}}

/* ---------- Coach-Info: was jetzt ansagen? ---------- */
function briefData(g,k){const o=opp(k),ev=g.ev,st=pstat(ev,k),so=pstat(ev,o),name=(s,n)=>'#'+n+' '+pn(g,s,n),
 per=s=>plist(g,s).map(n=>({n,s:pstat(ev,s,n)})),mine=per(k),theirs=per(o),
 weakR=a=>a.filter(x=>x.s.R_>=3).sort((x,y)=>pcn(x.s.rpos,x.s.R_)-pcn(y.s.rpos,y.s.R_)||y.s.R_-x.s.R_)[0],
 topA=a=>a.filter(x=>x.s.ak>0).sort((x,y)=>y.s.ak-x.s.ak||y.s.eff-x.s.eff)[0],
 rot=[0,1,2,3,4,5].map(r=>{const p=g.pts.filter(p=>p.s!=k&&p.r&&p.r[k]==r);return{r,n:p.length,q:pcn(p.filter(q=>q.w==k).length,p.length)}}).filter(x=>x.n>=4).sort((a,b)=>a.q-b.q)[0],
 wr=weakR(mine),owr=weakR(theirs),ta=topA(mine),ota=topA(theirs),ace=theirs.filter(x=>x.s.ace>=2).sort((a,b)=>b.s.ace-a.s.ace)[0];
 let zone=null;if(ota){const z={};ev.filter(e=>e.k==o&&e.act=='A'&&e.pl==ota.n&&e.to).forEach(e=>z[e.to]=(z[e.to]||0)+1);const b=Object.entries(z).sort((a,b)=>b[1]-a[1])[0];if(b&&b[1]>=2)zone={z:b[0],n:b[1],of:Object.values(z).reduce((a,b)=>a+b,0)}}
 const h=[];
 if(st.S_>=6&&st.se/st.S_>.18)h.push([9,`Aufschlag: ${st.se} Fehler bei ${st.S_} Aufschlägen. Etwas Risiko rausnehmen, Ball ins Feld.`]);
 if(wr&&pcn(wr.s.rpos,wr.s.R_)<.4)h.push([8,`Annahme: ${name(k,wr.n)} steht unter Druck (${pc(wr.s.rpos,wr.s.R_)} positiv, ${wr.s.R_}×). Riegel anpassen, Nachbarinnen helfen.`]);
 if(st.A_>=8&&(st.ae+st.ab)/st.A_>.25)h.push([7,`Angriff: ${st.ae+st.ab} Fehler oder Blocks bei ${st.A_} Angriffen. Bei schlechtem Zuspiel sicher und lang spielen.`]);
 if(ota&&zone)h.push([8,`Gegnerin ${name(o,ota.n)} punktet am meisten (${ota.s.ak}), oft nach Zone ${zone.z} (${zone.n} von ${zone.of}). Abwehr dorthin.`]);
 else if(ota&&ota.s.ak>=3)h.push([6,`Gegnerin ${name(o,ota.n)} punktet am meisten (${ota.s.ak}). Block auf sie einstellen.`]);
 if(owr&&pcn(owr.s.rpos,owr.s.R_)<.5)h.push([7,`Aufschlag auf ${name(o,owr.n)}: nur ${pc(owr.s.rpos,owr.s.R_)} positive Annahme.`]);
 if(rot&&rot.q<.45)h.push([6,`Läufer ${[1,6,5,4,3,2][rot.r]}: nur ${Math.round(rot.q*100)}% Side-out (${rot.n} Ballwechsel). Dort früh Auszeit nehmen.`]);
 if(ta&&ta.s.ak>=3)h.push([3,`${name(k,ta.n)} läuft gut (${ta.s.ak} Punkte, ${pc(ta.s.ak,ta.s.A_)}). Im Zuspiel nutzen.`]);
 if(ace)h.push([5,`Vorsicht beim Aufschlag von ${name(o,ace.n)} (${ace.s.ace} Asse). Annahme früh stellen.`]);
 h.sort((a,b)=>b[0]-a[0]);return{h:h.slice(0,4).map(x=>x[1]),st,so,wr,owr,ta,ota,rot,name,o}}
function briefHtml(){const g0=G();if(!g0){UI.brief=null;return''}const b=UI.brief,k=b.k,g=b.sc=='match'?aggG(g0):g0,d=briefData(g,k),
 own=g.ev.filter(e=>e.k==k&&e.act!='P'),ops=own.filter(e=>e.pt==d.o).length,
 row=(l,a,c)=>`<tr><td>${l}</td><td>${a}</td><td>${c}</td></tr>`,s=d.st,t=d.so;
 return`<div class='ov'><div class='pnl brief'><h3>Coach-Info</h3><div class='row'><div class='seg'>${['H','A'].map(x=>`<button data-a='bk' data-v='${x}' class='${k==x?'on':''}'>für ${esc(teamName(g0,x))}</button>`).join('')}</div><div class='seg'>${[['set','Satz '+g0.set],['match','ganzes Spiel']].map(([v,l])=>`<button data-a='bsc' data-v='${v}' class='${b.sc==v?'on':''}'>${l}</button>`).join('')}</div></div>
 ${d.h.length?`<ol class='tips'>${d.h.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:`<p class='fine'>Noch keine auffälligen Muster. Die Hinweise erscheinen, sobald genug Aktionen erfasst sind.</p>`}
 <table class='bf'><tr><th></th><th>${esc(teamName(g,k))}</th><th>${esc(teamName(g,d.o))}</th></tr>
 ${row('Punkte',g.sc[k],g.sc[d.o])}${row('Aufschlag Ass / Fehler',s.ace+' / '+s.se,t.ace+' / '+t.se)}${row('Annahme positiv',pc(s.rpos,s.R_),pc(t.rpos,t.R_))}${row('Angriff Punktquote',pc(s.ak,s.A_),pc(t.ak,t.A_))}${row('Angriff Fehler + geblockt',s.ae+s.ab,t.ae+t.ab)}${row('Blockpunkte',s.bp,t.bp)}</table>
 <p class='fine'>Punkte durch eigene Fehler verschenkt: ${ops}. Die Hinweise sind Faustregeln aus den erfassten Zahlen, kein Ersatz für den Blick aufs Feld.</p>
 <div class='row'><button class='on' data-a='bx'>Schließen</button></div></div></div>`}

/* ---------- Aktionen ---------- */
function anImport(txt){let j;try{j=JSON.parse(txt)}catch(e){msg='Import fehlgeschlagen: kein gültiges JSON.';render();return}
 if(!j||!(j.games||[]).length){msg='Diese Datei enthält kein Spiel, nur Kader oder Einstellungen. Über „Teams und Kader“ laden.';render();return}
 delete j.modes;delete j.rfd;delete j.rfd62;UI.an=1;UI.dest='stats';importR(JSON.stringify(j),'keep')}
const goMatch=(id,where)=>{const m=matchList().find(x=>x.id==id);if(!m)return null;pend={};UI.su=null;UI.vg=null;S.cur=m.ss[m.ss.length-1].id;if(where)tab=where;return m};
Object.assign(A7,{
 share:()=>{const g=G();if(g)shareMatch(g);return 0},
 hnew:()=>{if(S.teams.length<2){tab='teams';msg='Für ein Spiel braucht es zwei Teams: anlegen, importieren oder auf der Startseite die Test-Mannschaften laden.';return}
  const h=ownTeam().id,a=S.teams.find(t=>t.id!=h).id;UI.an=0;UI.pk=null;UI.su={h,a,set:1,srv:'H',lh:defLU(h),la:defLU(a),sh:0,sa:0,sw:0,m:0,setM:1};tab='setup'},
 hcont:(a,d)=>{const m=matchList().find(x=>x.id==d.v);if(!m)return;UI.an=0;pend={};const o=m.ss.find(x=>!x.done);if(o){S.cur=o.id;tab='live'}else{const l=m.ss[m.ss.length-1];S.cur=l.id;setEnd(l)}},
 hana:(a,d)=>{UI.an=1;goMatch(d.v,'stats')},
 hexp:(a,d)=>{UI.an=1;UI.out=null;goMatch(d.v,'exp')},
 hdel:(a,d)=>{if(UI.hd!=d.v){UI.hd=d.v;return}UI.hd=null;S.games=S.games.filter(x=>(x.m||x.id)!=d.v);if(!G())S.cur=(S.games[S.games.length-1]||{}).id||'';UI.su=null;msg='Spiel gelöscht.'},
 hteam:(a,d)=>{UI.vg=teamGame(d.v);UI.stT='H';UI.sv='heat';UI.an=1;tab='stats';lastTab7='stats'},
 htest:(a,d)=>{const v=d.v;UI.dest={teams:'setup',halb:'live',voll:'stats'}[v];UI.an=v=='voll'?1:0;
  fetch('testdaten/Testspiel_'+v+'.json').then(r=>{if(!r.ok)throw 0;return r.text()}).then(txt=>{const j=JSON.parse(txt);importR(txt);
   if(v=='teams'){const id=n=>(S.teams.find(t=>t.name==n)||{}).id,[h,x]=j.teams.map(t=>id(t.name));UI.su={h,a:x,set:1,srv:'H',lh:defLU(h),la:defLU(x),sh:0,sa:0,sw:0,m:0,setM:1};tab='setup';msg='Test-Mannschaften geladen. Aufstellung prüfen und Satz starten.';save();render()}})
  .catch(()=>{UI.dest='';msg='Testdatei nicht erreichbar. Beim ersten Start ist Internet nötig.';render()});return 0},
 hbak:()=>{dl(fstem()+'_AlliScout-Sicherung.json',JSON.stringify({app:'alliscout',version:APP_VER,modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:S.teams,games:S.games.map(x=>Object.assign({},x,{hist:[],q:[]}))}))},
 hqr:()=>{const b=document.getElementById('qb');if(b)b.click();return 0},
 brief:()=>{const g=G();if(!g)return;const o=S.teams.find(t=>t.own);UI.brief={k:o&&g.a==o.id?'A':'H',sc:'set'};if(UI.tut)UI.tut.brief=1},
 bk:(a,d)=>{UI.brief.k=d.v},bsc:(a,d)=>{UI.brief.sc=d.v},bx:()=>{UI.brief=null}
});
