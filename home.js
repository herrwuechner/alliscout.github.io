/* ================= Startseite, Spieleliste, Teamanalyse, Coach-Info ================= */
const matchList=()=>{const m=new Map();S.games.forEach(g=>{const id=g.m||g.id;if(!m.has(id))m.set(id,[]);m.get(id).push(g)});
 return[...m].map(([id,ss])=>{ss.sort((a,b)=>a.set-b.set);const f=fmtOf(ss[0]),w=k=>ss.filter(x=>x.done&&x.sc[k]>x.sc[opp(k)]).length,
  t=Math.max(...ss.map(x=>x.ev.length?x.ev[x.ev.length-1].t:(x.t0||0)));return{id,ss,h:ss[0].h,a:ss[0].a,wH:w('H'),wA:w('A'),decided:w('H')>=f.w||w('A')>=f.w,ended:ss.some(x=>x.end),done:w('H')>=f.w||w('A')>=f.w||ss.some(x=>x.end),t}}).sort((a,b)=>b.t-a.t)};
const tnm=id=>(T(id)||{name:'(gelöschtes Team)'}).name;
const dstr=t=>t?new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'ohne Datum';
const ownTeam=()=>S.teams.find(t=>t.own)||S.teams[0];

function vHome(){const L=matchList(),open=L.find(m=>!m.done),pr=profOf(),size=Math.round(JSON.stringify(S).length/1024),
 tile=(act,icon,t,d,extra)=>`<button class='tile' data-a='${act}' ${extra||''}>${ic(icon)}<b>${t}</b><span>${d}</span></button>`,
 installed=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone,
 teamsWith=S.teams.filter(t=>S.games.some(g=>(g.h==t.id||g.a==t.id)&&g.ev.length)).sort((a,b)=>(b.own||0)-(a.own||0)),
 unsaved=L.filter(m=>!isSaved(m.ss)).length;
 let resume='';if(open){const last=open.ss[open.ss.length-1],nx=last.done?'Aufstellung für Satz '+(last.set+1):`Satz ${last.set}, Stand ${last.sc.H}:${last.sc.A}`;
  resume=`<button class='resume' data-a='hcont' data-v='${open.id}'>${ic('capture')}<span><small>Weiter scouten</small><b>${esc(tnm(open.h))} – ${esc(tnm(open.a))}</b><i>${nx} · Sätze ${open.wH}:${open.wA}</i></span></button>`}
 return`<div class='pad home'>${msg?`<p class='msg'>${esc(msg)}</p>`:''}${resume}
 <div class='tiles'>${tile('hnew','plus','Neues Spiel','Teams und Startaufstellung wählen')}
  ${tile('tab','teams','Teams und Kader',S.teams.length?S.teams.length+' Team(s) angelegt':'Noch kein Team angelegt','data-v="teams"')}
  <label class='tile filetile'>${ic('stats')}<b>Nur analysieren</b><span>Eine oder mehrere Spieldateien auswerten</span><input type='file' data-imp='an' accept='.json,application/json' multiple hidden></label>
  ${tile('tab','book','Scouting lernen',S.tutDone?'Tutorial wiederholen, Bewertung üben':'Für neue Scouts: hier anfangen','data-v="learn"')}</div>

 <div class='hsec'><h3>Profil</h3><div class='seg'>${Object.keys(PROF).map(k=>`<button data-a='prof' data-v='${k}' class='${pr==k?'on':''}'>${PROF[k].n}</button>`).join('')}</div><button data-a='gp'>${ic('gear')}Mehr Einstellungen</button>
  <p class='fine'>${pr=='own'?'Eigene Auswahl aus den Einstellungen.':PROF[pr].d} Spielformat: ${opt().win} Gewinnsätze bis ${opt().p}.</p></div>

 <div class='hsec'><h3>Meine Spiele</h3>${L.length?L.map(m=>`<div class='mrow'><div class='mi'><b>${esc(tnm(m.h))} – ${esc(tnm(m.a))}</b><span>${dstr(m.t)} · Sätze ${m.wH}:${m.wA} (${m.ss.map(x=>x.sc.H+':'+x.sc.A).join(', ')})${m.done?(m.decided?'':' · beendet'):' · läuft'} ${isSaved(m.ss)?`<em class='bkst ok'>gesichert</em>`:`<em class='bkst no'>nicht gesichert</em>`}</span></div>
   <div class='mb'>${m.done?(m.decided?'':`<button data-a='mreopen' data-v='${m.id}'>Wieder öffnen</button>`):`<button data-a='hcont' data-v='${m.id}' class='on'>Weiter</button><button data-a='mend' data-v='${m.id}'>${ic('flag')}Beenden</button>`}<button data-a='hana' data-v='${m.id}'>${ic('stats')}Analyse</button>${isSaved(m.ss)?'':`<button data-a='hsave' data-v='${m.id}' class='sv'>Sichern</button>`}<button data-a='hexp' data-v='${m.id}'>${ic('export')}Export</button><button data-a='hdel' data-v='${m.id}' class='bad' title='Spiel löschen'>${ic('trash')}</button></div></div>`).join(''):`<p class='fine'>Noch keine Spiele gespeichert.</p>`}</div>

 ${teamsWith.length?`<div class='hsec'><h3>Teamanalyse über mehrere Spiele</h3><p class='fine'>Alle gespeicherten Spiele eines Teams zusammen, mit Spielauswahl und Vergleich der Spielerinnen. Fürs eigene Team oder zur Vorbereitung auf einen Gegner.</p><div class='row'>${teamsWith.map(t=>{const n=new Set(S.games.filter(g=>g.h==t.id||g.a==t.id).map(g=>g.m||g.id)).size;return`<button data-a='hteam' data-v='${t.id}' class='${t.own?'on':''}'>${esc(t.name)} <small>${t.own?'eigenes Team · ':''}${n} Spiel${n>1?'e':''}</small></button>`}).join('')}</div></div>`:''}

 <div class='hsec'><h3>Daten sichern und löschen</h3>${unsaved?`<p class='warnbox'>${unsaved} Spiel(e) noch nicht als Datei gesichert.</p>`:''}<div class='row'><button data-a='hbak'>${ic('export')}Alles als Datei sichern</button><label class='filebtn'>${ic('file')}Sicherung laden<input type='file' data-imp='all' accept='.json,application/json' multiple hidden></label></div>
  <p class='fine'>Die Daten liegen nur auf diesem Gerät (zurzeit ${size} KB). Nach jedem Spieltag eine Sicherung speichern. In Sicherungen stehen Namen: nicht in offene Gruppen stellen.</p>
  ${installed?'':`<p class='fine'><b>Ohne Internet nutzen:</b> Seite einmal online öffnen und zum Home-Bildschirm hinzufügen (iPad/iPhone: Teilen → „Zum Home-Bildschirm“; Android: Menü → „App installieren“).</p>`}
  <div class='row delrow'><button class='bad' data-a='cf' data-v='games' ${S.games.length?'':'disabled'}>${ic('trash')}Alle Spiele löschen</button></div></div>
 <div class='hsec'><h3>Testspiele zum Ausprobieren</h3><div class='tests'>
  <button data-a='htest' data-v='teams'><b>Nur Mannschaften</b><span>selbst ab Spiel-Setup loslegen</span></button>
  <button data-a='htest' data-v='halb'><b>Angefangenes Spiel</b><span>1,5 Sätze, weiter erfassen</span></button>
  <button data-a='htest' data-v='voll'><b>Fertiges Spiel</b><span>5 Sätze, alle Auswertungen</span></button></div></div>
 <p class='fine legal'><a href='recht.html'>Impressum und Datenschutz</a></p></div>`}

/* ---------- Speicherstand: gibt es das Spiel schon als Datei? ---------- */
const isSaved=ss=>ss.every(x=>!x.ev.length||!!(x.bk&&x.bk>=(x.upd||0)));
function markSaved(ids){const t=Date.now();let n=0;S.games.forEach(g=>{if(ids.includes(g.id)){g.bk=Math.max(t,g.upd||0);n++}});if(n){save();render()}}

/* ---------- Teamanalyse: ausgewaehlte Spiele eines Teams als ein virtuelles Spiel ---------- */
const teamMatches=tid=>matchList().filter(m=>(m.h==tid||m.a==tid)&&m.ss.some(x=>x.ev.length)).sort((a,b)=>matchDay(a.ss[0])-matchDay(b.ss[0]));
function teamGame(tid,ids){const gs=S.games.filter(x=>(x.h==tid||x.a==tid)&&x.ev.length&&(!ids||ids.includes(x.m||x.id))).sort((a,b)=>a.ev[0].t-b.ev[0].t),ev=[],pts=[],sc={H:0,A:0};
 gs.forEach(g=>{const s=g.h==tid?'H':'A',map=k=>k==s?'H':'A',mir=p=>s=='H'?p:[20-p[0],11-p[1],20-p[2],11-p[3]].map(r2);
  evQ(g).forEach(e=>{const c=Object.assign({},e,{k:map(e.k),s:map(e.s)});if(e.pt)c.pt=map(e.pt);if(e.p)c.p=mir(e.p);if(e.d)c.d=mir(e.d);ev.push(c)});
  g.pts.forEach(p=>pts.push({w:map(p.w),s:map(p.s),r:{H:p.r[s],A:p.r[opp(s)]}}));sc.H+=g.sc[s];sc.A+=g.sc[opp(s)]});
 return{vir:1,id:'vg',h:tid,a:'_opp',ev,pts,sc,set:1,ns:gs.length,nm:new Set(gs.map(g=>g.m||g.id)).size,st:{},lu:{H:[],A:[]},rot:{H:0,A:0},lib:{},sw:0,sel:ids||null,sets:gs.map(g=>({g,k:g.h==tid?'H':'A'}))}}
function openTeam(tid,ids){const all=teamMatches(tid).map(m=>m.id);let sel=ids?all.filter(x=>ids.includes(x)):null;if(sel&&(!sel.length||sel.length==all.length))sel=null;
 UI.vg=teamGame(tid,sel);UI.stT='H';UI.an=1;tab='stats';lastTab7='stats'}
const dshort=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
function tmBar(g0){const ms=teamMatches(g0.h);if(ms.length<2)return'';const sel=g0.sel||ms.map(m=>m.id),
 /* Wie genau erfasst: nur zeigen, wenn sich die Spiele darin unterscheiden */tags=ms.map(m=>covTag(m.ss.filter(x=>x.ev.some(e=>e.act!='P')))),mixed=new Set(tags).size>1,
 isLast=n=>{const l=ms.slice(-n).map(m=>m.id);return!!g0.sel&&sel.length==l.length&&l.every(x=>sel.includes(x))},
 q=(v,l,on)=>`<button data-a='tmf' data-v='${v}' class='${on?'on':''}'>${l}</button>`;
 return`<div class='row mfil'><div class='seg'>${q('all','Alle '+ms.length+' Spiele',!g0.sel)}${ms.length>3?q(3,'Letzte 3',isLast(3)):''}${q(1,'Letztes',isLast(1))}</div>${ms.map((m,i)=>{const home=m.h==g0.h;return`<button data-a='tmm' data-v='${m.id}' class='mchip${sel.includes(m.id)?' on':''}' aria-pressed='${sel.includes(m.id)}'><small>${dshort(matchDay(m.ss[0]))}</small> ${esc(tnm(home?m.a:m.h))} <b>${home?m.wH:m.wA}:${home?m.wA:m.wH}</b>${mixed?` <em class='cov'>${tags[i]}</em>`:''}</button>`}).join('')}</div>`}

/* ---------- Spielerinnen: Vergleich und Verlauf ---------- */
/* list = [{g: Satz, k: Seite des Teams}]. Die Ereignisse werden auf Seite H vereinheitlicht */
function plData(list){const R=new Map(),row=n=>{let r=R.get(n);if(!r)R.set(n,r={n,ev:[],sets:new Set(),ms:new Set()});return r};
 list.forEach(({g,k})=>{const part=new Set(),evs=evQ(g);((startLU(g)||{})[k]||[]).slice(1).forEach(n=>n&&part.add(n));((g.pair&&g.pair[k])||[]).forEach(p=>part.add(p.b));
  evs.forEach(e=>{if(e.k==k&&e.pl&&e.act!='P'){row(e.pl).ev.push(Object.assign({},e,{k:'H',mid:g.m||g.id,sid:g.id}));part.add(e.pl)}});
  if(g.ev.length)part.forEach(n=>{const r=row(n);r.sets.add(g.id);r.ms.add(g.m||g.id)})});
 return[...R.values()].map(r=>(r.s=pstat(r.ev,'H'),r))}
const rate=(a,b)=>b?a/b:null;
/* k Schluessel, g Gruppe, t Kopf, l Langname, v Wert, at Versuche (fuer Quoten), p Prozent, best hervorheben */
const PM=[{k:'m',g:'',t:'Spiele',v:r=>r.ms.size},{k:'st',g:'',t:'Sätze',v:r=>r.sets.size},{k:'pts',g:'',t:'Pkt',l:'Punkte',v:r=>r.s.pts,best:1},{k:'pps',g:'',t:'Pkt/Satz',l:'Punkte je Satz',v:r=>rate(r.s.pts,r.sets.size),best:1,f:1},
 {k:'sn',g:'Aufschlag',t:'Ges',l:'Aufschläge',v:r=>r.s.S_},{k:'ace',g:'Aufschlag',t:'Ass',l:'Asse',v:r=>r.s.ace,best:1},{k:'se',g:'Aufschlag',t:'Fhl',l:'Aufschlagfehler',v:r=>r.s.se},{k:'sdr',g:'Aufschlag',t:'Druck',l:'Aufschlag mit Druck',v:r=>rate(r.s.sp,r.s.S_),at:r=>r.s.S_,p:1,best:1},
 {k:'rn',g:'Annahme',t:'Ges',l:'Annahmen',v:r=>r.s.R_},{k:'rpos',g:'Annahme',t:'Pos',l:'Annahme positiv',v:r=>rate(r.s.rpos,r.s.R_),at:r=>r.s.R_,p:1,best:1},{k:'rperf',g:'Annahme',t:'Perf',l:'Annahme perfekt',v:r=>rate(r.s.rperf,r.s.Rf),at:r=>r.s.Rf,p:1,best:1},{k:'re',g:'Annahme',t:'Fhl',l:'Annahmefehler',v:r=>r.s.re},
 {k:'an',g:'Angriff',t:'Ges',l:'Angriffe',v:r=>r.s.A_},{k:'kill',g:'Angriff',t:'Kill',l:'Angriff Punktquote',v:r=>rate(r.s.ak,r.s.A_),at:r=>r.s.A_,p:1,best:1},{k:'eff',g:'Angriff',t:'Eff',l:'Angriff Effizienz',v:r=>r.s.A_?r.s.eff:null,at:r=>r.s.A_,p:1,best:1},
 {k:'bp',g:'Block',t:'Pkt',l:'Blockpunkte',v:r=>r.s.bp,best:1},{k:'dn',g:'Abwehr',t:'Ges',l:'Abwehraktionen',v:r=>r.s.D_},{k:'dpos',g:'Abwehr',t:'Pos',l:'Abwehr positiv',v:r=>rate(r.s.dpos,r.s.D_),at:r=>r.s.D_,p:1,best:1}];
const MINQ=5,PCC=['#003781','#e8710a','#0a8f5b','#8e44ad'];
const pfmt=(m,v)=>v==null?'–':m.p?Math.round(v*100)+'%':m.f?v.toFixed(1).replace('.',','):v;
const plCols=rows=>PM.filter(m=>!(m.g=='Abwehr'&&!rows.some(r=>r.s.D_))&&!(m.g=='Block'&&!rows.some(r=>r.s.bp||r.s.be)));
function plList(g0,k){return g0.vir?g0.sets:setsOf(g0).map(g=>({g,k}))}
function plSorted(g0,k){const rows=plData(plList(g0,k)),o=UI.ps||{c:'pts',d:-1},m=PM.find(x=>x.k==o.c);
 rows.sort((a,b)=>{if(!m)return(a.n-b.n)*o.d;const x=m.v(a),y=m.v(b);if(x==null||y==null)return(x==null)-(y==null)||a.n-b.n;return(x-y)*o.d||a.n-b.n});return rows}
function playersHtml(g0,k){const rows=plSorted(g0,k),side=g0.vir?'H':k;if(!rows.length)return`<p class='fine'>Noch keine Aktionen erfasst.</p>`;
 const cols=plCols(rows),o=UI.ps||{c:'pts',d:-1},pick=(UI.pc||[]).filter(n=>rows.some(r=>r.n==n)),nm=n=>esc(pn(g0,side,n))||'';
 /* Block oder Abwehr nicht ueberall erfasst: Spalten markieren, bei gemischter Erfassung keinen Bestwert hervorheben */
 const part=depth(covSets(g0)).part,inc=m=>part.blk&&['pts','pps','bp'].includes(m.k)?part.blk:part.dig&&['dn','dpos'].includes(m.k)?part.dig:0;
 const best={};cols.forEach(m=>{if(!m.best||inc(m)==2&&m.k!='dpos')return;const vs=rows.filter(r=>!m.at||m.at(r)>=MINQ).map(m.v).filter(v=>v!=null&&v>0);if(vs.length>1)best[m.k]=Math.max(...vs)});
 const groups=cols.reduce((a,m)=>{const l=a[a.length-1];if(l&&l.g==m.g)l.n++;else a.push({g:m.g,n:1});return a},[]),
 th=(key,label,cls)=>`<th data-a='pss' data-v='${key}' class='srt ${cls||''}${o.c==key?' cur':''}'>${label}${o.c==key?(o.d<0?' ▼':' ▲'):''}</th>`,
 td=(m,r)=>{const v=m.v(r),few=m.at&&m.at(r)>0&&m.at(r)<MINQ;return`<td class='${best[m.k]!==undefined&&v==best[m.k]&&!few?'top':''}${few?' few':''}'>${pfmt(m,v)}</td>`},
 all={n:0,sets:new Set(plList(g0,k).filter(x=>x.g.ev.length).map(x=>x.g.id)),ms:new Set(plList(g0,k).filter(x=>x.g.ev.length).map(x=>x.g.m||x.g.id)),s:pstat([].concat(...rows.map(r=>r.ev)),'H')};
 let h=`<p class='fine'>Spalte antippen zum Sortieren. Zwei bis vier Spielerinnen antippen für den direkten Vergleich. Fett unterlegt = Bestwert (Quoten ab ${MINQ} Versuchen, darunter blass).</p>
 <div class='sx'><table class='pt'><tr><th></th>${groups.map(x=>`<th colspan='${x.n}' class='grp'>${x.g}</th>`).join('')}</tr><tr>${th('n','Spielerin','l')}${cols.map(m=>th(m.k,m.t+(inc(m)&&m.k!='dpos'?'*':''))).join('')}</tr>
 ${rows.map(r=>{const i=pick.indexOf(r.n);return`<tr data-a='pcmp' data-n='${r.n}' class='${i>=0?'sel':''}'><td class='l'>${i>=0?`<i class='dot' style='background:${PCC[i]}'></i>`:''}<b>#${r.n}</b> ${nm(r.n)} <small>${posOf(g0,side,r.n)||''}</small></td>${cols.map(m=>td(m,r)).join('')}</tr>`}).join('')}
 <tr class='tot'><td class='l'><b>Team</b></td>${cols.map(m=>`<td>${pfmt(m,m.v(all))}</td>`).join('')}</tr></table></div>
 ${cols.some(m=>inc(m)&&m.k!='dpos')?`<p class='fine'>* unvollständig: ${part.blk?'Block':''}${part.blk&&part.dig?' und ':''}${part.dig?'Abwehr':''} nicht in allen Sätzen erfasst.</p>`:''}
 <div class='row'><button data-a='pcsv'>${ic('export')}Tabelle als CSV</button>${pick.length?`<button data-a='pcx'>Auswahl aufheben</button>`:''}</div>`;
 /* Direktvergleich */
 if(pick.length>1){const sel=pick.map(n=>rows.find(r=>r.n==n));
  h+=`<h3>Direktvergleich</h3><p class='leg3'>${sel.map((r,i)=>`<i><span class='dot' style='background:${PCC[i]}'></span>#${r.n} ${nm(r.n)}</i>`).join('')}</p><div class='cmpg'>${cols.filter(m=>['pps','ace','sdr','rpos','rperf','kill','eff','bp','dpos'].includes(m.k)).map(m=>{const vs=sel.map(m.v),max=m.p?1:Math.max(1e-9,...vs.map(v=>v||0));
   return`<div class='hc'><div class='hh'><b>${m.l||m.t}</b></div>${sel.map((r,i)=>{const v=vs[i];return`<div class='cb'><span class='cn'>#${r.n}</span><span class='ct2'><span style='width:${v==null?0:Math.max(0,Math.min(100,v/max*100))}%;background:${PCC[i]}'></span></span><b>${pfmt(m,v)}</b><small>${m.at?m.at(r)+'×':''}</small></div>`}).join('')}</div>`}).join('')}</div>`}
 /* Verlauf je Spiel, bei einem einzelnen Spiel je Satz */
 const list=plList(g0,k).filter(x=>x.g.ev.length),multi=new Set(list.map(x=>x.g.m||x.g.id)).size>1;
 const tc=multi?[...new Map(list.map(x=>[x.g.m||x.g.id,x])).values()].map(x=>({id:x.g.m||x.g.id,key:'mid',l:dshort(matchDay(x.g)),s:tnm(x.k=='H'?x.g.a:x.g.h)})):list.map(x=>({id:x.g.id,key:'sid',l:'Satz '+x.g.set,s:x.g.sc[x.k]+':'+x.g.sc[opp(x.k)]}));
 if(tc.length>1){const TM=['pts','eff','kill','rpos','sdr','bp'].map(x=>PM.find(m=>m.k==x)).filter(m=>cols.includes(m)),m=TM.find(x=>x.k==UI.plm)||TM[0],
   val=(ev,c)=>{const e=ev.filter(x=>x[c.key]==c.id);if(!e.length)return null;const r={n:0,ev:e,sets:new Set(e.map(x=>x.sid)),ms:new Set(e.map(x=>x.mid)),s:pstat(e,'H')};return{v:m.v(r),at:m.at?m.at(r):0}},
   grid=rows.filter(r=>r.ev.length).map(r=>({r,c:tc.map(c=>val(r.ev,c))})),team=tc.map(c=>val([].concat(...rows.map(r=>r.ev)),c)),max=Math.max(1,...grid.flatMap(x=>x.c.map(c=>c&&!m.p?c.v:0))),
   cell=(c,shade)=>{if(!c||c.v==null)return`<td class='none'>·</td>`;const a=shade?Math.min(.6,Math.abs(m.p?c.v:c.v/max)*.6):0;return`<td style='${a?`background:rgba(${c.v<0?'214,48,49':'0,86,196'},${a.toFixed(2)})${a>.4?';color:#fff':''}`:''}'>${pfmt(m,c.v)}${m.at?`<small>${c.at}×</small>`:''}</td>`};
  h+=`<h3>Verlauf je ${multi?'Spiel':'Satz'}</h3><div class='seg'>${TM.map(x=>`<button data-a='plm' data-v='${x.k}' class='${x.k==m.k?'on':''}'>${x.l||x.t}</button>`).join('')}</div>
  <div class='sx'><table class='pt trm'><tr><th class='l'>Spielerin</th>${tc.map(c=>`<th>${c.l}<small>${esc(c.s)}</small></th>`).join('')}</tr>${grid.map(x=>`<tr><td class='l'><b>#${x.r.n}</b> ${nm(x.r.n)}</td>${x.c.map(c=>cell(c,1)).join('')}</tr>`).join('')}<tr class='tot'><td class='l'><b>Team</b></td>${team.map(c=>cell(c,0)).join('')}</tr></table></div>`}
 return h}
function plCsv(g0,k){const rows=plSorted(g0,k),side=g0.vir?'H':k,cols=plCols(rows),q=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const part=depth(covSets(g0)).part,inc=m=>part.blk&&['pts','pps','bp'].includes(m.k)||part.dig&&m.k=='dn';
 return'\ufeff'+[['Nr','Name','Position',...cols.map(m=>(m.l||m.t)+(m.p?' %':'')+(inc(m)?' (unvollstaendig)':''))]].concat(rows.map(r=>[r.n,pn(g0,side,r.n),posOf(g0,side,r.n)||'',...cols.map(m=>{const v=m.v(r);return v==null?'':m.p?Math.round(v*100):m.f?v.toFixed(2).replace('.',','):v})])).map(l=>l.map(q).join(';')).join('\n')}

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
 ${row('Punkte',g.sc[k],g.sc[d.o])}${row('Aufschlag Ass / Fehler',s.ace+' / '+s.se,t.ace+' / '+t.se)}${row('Annahme positiv',pc(s.rpos,s.R_),pc(t.rpos,t.R_))}${row('Angriff Punktquote',pc(s.ak,s.A_),pc(t.ak,t.A_))}${row('Angriff Fehler + geblockt',s.ae+s.ab,t.ae+t.ab)}${row('Blockpunkte',t.ab,s.ab)}</table>
 ${(dp=>dp.short.length?`<p class='fine'>Erfassung: ${dp.short.join(', ')}.</p>`:'')(depth(b.sc=='match'?covSets(g0):[g0].filter(x=>x.ev.length)))}
 <p class='fine'>Punkte durch eigene Fehler verschenkt: ${ops}. Die Hinweise sind Faustregeln aus den erfassten Zahlen, kein Ersatz für den Blick aufs Feld.</p>
 <div class='row'>${VIEW?'':"<button data-a='qrsnd'>Ans Handy (QR-Code) <em class='xp'>experimentell</em></button>"}<button class='on' data-a='bx'>Schließen</button></div></div></div>`}

/* ---------- Aktionen ---------- */
function anImport(txt){let j;try{j=JSON.parse(txt)}catch(e){msg='Import fehlgeschlagen: kein gültiges JSON.';render();return}
 if(!j||!(j.games||[]).length){msg='Diese Datei enthält kein Spiel, nur Kader oder Einstellungen. Über „Teams und Kader“ laden.';render();return}
 delete j.modes;delete j.rfd;delete j.rfd62;const ids=j.games.map(g=>g&&g.id);peekStart();UI.peek.txt.push(JSON.stringify(j));UI.an=1;UI.dest='stats';importR(JSON.stringify(j),'keep');
 /* Mehrere Spiele geladen: gleich die Teamanalyse des Teams zeigen, das in den meisten davon vorkommt */
 const gs=S.games.filter(g=>ids.includes(g.id)),ms=new Set(gs.map(g=>g.m||g.id));if(ms.size<2)return;
 const cnt={};gs.forEach(g=>[g.h,g.a].forEach(t=>{(cnt[t]||(cnt[t]=new Set())).add(g.m||g.id)}));
 const best=Object.keys(cnt).filter(T).sort((a,b)=>cnt[b].size-cnt[a].size||(T(b).own||0)-(T(a).own||0))[0];
 if(best&&cnt[best].size>1){openTeam(best,[...cnt[best]]);UI.sv='pl';render()}}
const goMatch=(id,where)=>{const m=matchList().find(x=>x.id==id);if(!m)return null;pend={};UI.su=null;UI.vg=null;S.cur=m.ss[m.ss.length-1].id;if(where)tab=where;return m};
Object.assign(A7,{
 share:()=>{const g=G();if(g)shareMatch(g);return 0},
 hnew:()=>{if(S.teams.length<2){tab='teams';msg='Für ein Spiel braucht es zwei Teams: anlegen, importieren oder auf der Startseite die Test-Mannschaften laden.';return}
  const h=ownTeam().id,a=S.teams.find(t=>t.id!=h).id;UI.an=0;UI.pk=null;UI.su=suNew(h,a);tab='setup';if(UI.su.last)msg='Aufstellung aus dem letzten Spiel vorbelegt. Bitte prüfen.'},
 hcont:(a,d)=>{const m=matchList().find(x=>x.id==d.v);if(!m)return;UI.an=0;pend={};const o=m.ss.find(x=>!x.done);if(o){S.cur=o.id;tab='live'}else{const l=m.ss[m.ss.length-1];S.cur=l.id;setEnd(l)}},
 hana:(a,d)=>{UI.an=1;goMatch(d.v,'stats')},
 hexp:(a,d)=>{UI.an=1;UI.out=null;goMatch(d.v,'exp')},
 hdel:(a,d)=>{askDelMatch(d.v)},
 hteam:(a,d)=>{openTeam(d.v);UI.sv='heat';UI.pc=[]},
 tmf:(a,d)=>{if(!UI.vg)return;const tid=UI.vg.h,all=teamMatches(tid).map(m=>m.id);openTeam(tid,d.v=='all'?null:all.slice(-+d.v))},
 tmm:(a,d)=>{if(!UI.vg)return;const tid=UI.vg.h,all=teamMatches(tid).map(m=>m.id),cur=UI.vg.sel||all,sel=cur.includes(d.v)?cur.filter(x=>x!=d.v):cur.concat(d.v);if(sel.length)openTeam(tid,sel)},
 hsave:(a,d)=>{const m=matchList().find(x=>x.id==d.v);if(m)shareMatch(m.ss[m.ss.length-1]);return 0},
 pss:(a,d)=>{const o=UI.ps||{c:'pts',d:-1};UI.ps=o.c==d.v?{c:d.v,d:-o.d}:{c:d.v,d:d.v=='n'?1:-1}},
 pcmp:(a,d)=>{const n=+d.n,l=(UI.pc||[]).slice(),i=l.indexOf(n);if(i>=0)l.splice(i,1);else{l.push(n);if(l.length>4)l.shift()}UI.pc=l},
 pcx:()=>{UI.pc=[]},plm:(a,d)=>{UI.plm=d.v},
 pcsv:()=>{const g0=SG();if(!g0)return 0;const k=g0.vir?'H':UI.stT;dl(matchBase(g0)+'_Spielerinnen'+(g0.vir?'':'_'+fpart(teamName(g0,k)))+'.csv',plCsv(g0,k));return 0},
 htest:(a,d)=>{const v=d.v;UI.dest={teams:'setup',halb:'live',voll:'stats'}[v];UI.an=v=='voll'?1:0;
  fetch('testdaten/Testspiel_'+v+'.json').then(r=>{if(!r.ok)throw 0;return r.text()}).then(txt=>{const j=JSON.parse(txt);importR(txt);
   if(v=='teams'){const id=n=>(S.teams.find(t=>t.name==n)||{}).id,[h,x]=j.teams.map(t=>id(t.name));UI.su=suNew(h,x);tab='setup';msg='Test-Mannschaften geladen. Aufstellung prüfen und Satz starten.';save();render()}})
  .catch(()=>{UI.dest='';msg='Testdatei nicht erreichbar. Beim ersten Start ist Internet nötig.';render()});return 0},
 hbak:()=>{const ids=S.games.map(x=>x.id);dl(fstem()+'_AlliScout-Sicherung.json',JSON.stringify({app:'alliscout',version:APP_VER,modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:S.teams,games:S.games.map(x=>Object.assign({},x,{hist:[],q:[]}))})).then(ok=>ok&&markSaved(ids));return 0},
 brief:()=>{const g=G();if(!g)return;const o=S.teams.find(t=>t.own);UI.brief={k:o&&g.a==o.id?'A':'H',sc:'set'};if(UI.tut)UI.tut.brief=1},
 bk:(a,d)=>{UI.brief.k=d.v},bsc:(a,d)=>{UI.brief.sc=d.v},bx:()=>{UI.brief=null}
});

/* ================= Ballwechsel korrigieren: den Satz neu durchrechnen =================
   Ein Satz ist: Startaufstellung + Ballwechsel (Ereignisse) + Protokoll der Eingriffe (g.jr).
   Nach jeder Korrektur wird alles von vorne gerechnet: Stand, Aufschlag, Rotation, Laeufer, Libero. */
const copy=o=>o==null?o:JSON.parse(JSON.stringify(o));
/* Wer gewinnt durch diese Aktion den Ballwechsel? '' = noch offen */
const winOf=e=>e.act=='P'?e.k:e.res=='='&&'SABD'.includes(e.act)?opp(e.k):e.res=='/'&&e.act=='A'?opp(e.k):e.res=='#'&&'SAB'.includes(e.act)?e.k:'';

/* Satz in Schritte zerlegen: {j} = Eingriff aus dem Protokoll, {ev,w} = Ballwechsel (w leer: laeuft noch) */
function toSteps(g,jr){jr=jr||g.jr||[];const out=[];let cur=null,ji=0;
 const flush=i=>{while(ji<jr.length&&jr[ji].at<=i){const j=Object.assign({},jr[ji++]);delete j.at;(cur?cur.ev:out).push({j})}};
 for(let i=0;i<g.ev.length;i++){const e=g.ev[i];flush(i);if(!cur){cur={ev:[],w:''}}cur.ev.push(copy(e));
  if(e.pt){/* Ass: die Annahme steht hinter dem Punkt und gehoert noch dazu. Ebenso der Block hinter einem Punktangriff (Block-Aus) */
   const nx=g.ev[i+1];if(nx&&!nx.pt&&nx.k!=e.k&&(e.act=='S'&&nx.act=='R'||e.act=='A'&&nx.act=='B')){cur.ev.push(copy(nx));i++}
   cur.w=e.pt;out.push(cur);cur=null}}
 if(cur)out.push(cur);cur=null;flush(1e9);return out}

/* Aeltere Saetze ohne Protokoll: Wechsel und Auszeiten so gut wie moeglich einordnen */
function legacyJr(g){const out=[],first=(k,n,from)=>g.ev.findIndex((e,i)=>i>=from&&e.k==k&&e.pl==n&&e.act!='P');
 for(const k of['H','A']){let from=0;((g.pair&&g.pair[k])||[]).forEach(p=>{
   const put=(o,i0)=>{let i=first(k,o.inn,i0);if(i<0){i=g.ev.length}while(i>0&&!g.ev[i-1].pt)i--;out.push({at:i,t:'sub',k,out:o.out,inn:o.inn});return i};
   from=put({out:p.a,inn:p.b},from);if(p.back)put({out:p.b,inn:p.a},from+1)});
  for(let i=0;i<((g.to&&g.to[k])||0);i++)out.push({at:g.ev.length,t:'to',k})}
 return out.sort((a,b)=>a.at-b.at)}

/* Schritte neu durchspielen. rec = aufgezeichnete Punkte aelterer Saetze (um Handkorrekturen zu erhalten) */
function replay(g,steps,rec){const ini=g.ini||{},lu0=startLU(g),st0=copy(g.sst||(g.hist&&g.hist[0]&&JSON.parse(g.hist[0]).st)||g.st),lout=g.ini?ini.lout:g.lout,warn=[],keep=msg;
 const x=copy(Object.assign({},g,{hist:[],q:[]}));
 for(const f of['lib','lhold','lr','lout','pair','libs','lp','lpick','jr'])delete x[f];
 Object.assign(x,{slu:{H:lu0.H.slice(),A:lu0.A.slice()},sst:copy(st0),st:copy(st0),lu:{H:lu0.H.slice(),A:lu0.A.slice()},srv:g.f,ph:'S',sc:{H:0,A:0},subs:{H:0,A:0},to:{H:0,A:0},ev:[],pts:[],jr:[],done:0,sd:0,sw:ini.sw!=null?ini.sw:g.sw||0,hint:''});
 x.rot={H:LZ[x.lu.H.indexOf(x.st.H)]||0,A:LZ[x.lu.A.indexOf(x.st.A)]||0};
 for(const f of['libs','lp','lpick']){const v=ini[f]||g[f];if(v)x[f]=copy(v)}
 if(lout)x.lout=copy(lout);
 let ri=0,over=0;const f=fmtOf(x),lim=x.set==maxSets(f)?f.tb:f.p,tn=k=>teamName(x,k),say=m=>warn.push({ri,msg:m});
 const finished=()=>Math.max(x.sc.H,x.sc.A)>=lim&&Math.abs(x.sc.H-x.sc.A)>=2;
 const doJ=j=>{const k=j.k;msg='';
  if(j.t=='sub')subApply(x,k,j.out,j.inn);
  else if(j.t=='lsub')libSubApply(x,k,j.inn);
  else if(j.t=='lib'){const c=libCheck(x,k,j.op,j.n,j.z);if(c.err)msg=c.err;else libDo(x,k,j.op,j.n,j.z,j.tk)}
  else if(j.t=='lmove'){if(!lmove(x,k,j.n,j.z,j.tk))msg='Libero-Wechsel passt nicht mehr.'}
  else if(j.t=='lose')libLose(x,k,j.n,j.repl);
  else if(j.t=='plan'){snap(x);libInit(x);jlog(x,copy(j));applyPlan(x,k,copy(j.lp),j.libs.slice())}
  else if(j.t=='to')setTimeoutUsed(x,k);
  else if(j.t=='rot')rotBy(x,k,j.v);
  else if(j.t=='srv')setSrv(x,j.v);
  else if(j.t=='side')swapSides(x);
  if(msg){say(jText(x,j)+' entfällt: '+msg);msg=''}};
 snap(x);libFix(x,true);
 for(const st of steps){
  if(st.j){doJ(st.j);continue}
  if(over==1){say('Der Satz wäre schon bei '+x.sc.H+':'+x.sc.A+' beendet gewesen.');over=2}
  if(rec){const p=rec[ri];if(p&&p.r){setSrv(x,p.s);for(const k of['H','A'])for(let i=0;i<6&&x.rot[k]!=p.r[k];i++)rotBy(x,k,1)}}
  let prev='',at=-1,later=null;
  const evs=st.ev.filter(it=>it.j||it.act!='E');
  const push=e=>{const z=x.lu[e.k].indexOf(e.pl);Object.assign(e,{s:x.srv,r:x.rot[e.k],set:x.set,z:z>0?z:0});x.ev.push(e)};
  const scored=()=>{const w=st.w;if(!w||at<0)return;x.ev[at].pt=w;award(x,w);x.q=[];if(!over&&finished())over=1};
  let done=false;
  evs.forEach((it,i)=>{if(it.j){doJ(it.j);return}
   const c=copy(it);delete c.pt;
   if(c.act=='S'){if(c.k==x.srv)c.pl=x.lu[c.k][1];else say('Aufschlag passt nicht mehr: Jetzt schlägt '+tn(x.srv)+' auf.')}
   else if(c.act!='P'&&c.pl&&!x.lu[c.k].includes(c.pl))say('#'+c.pl+' ('+tn(c.k)+') steht laut Aufstellung nicht auf dem Feld.');
   if(c.act=='S'||c.act=='D'||c.act=='P'||c.act=='A')snap(x);
   if(c.act=='A'){const sn=x.st&&x.st[c.k]?setterNow(x,c.k):0;if(sn&&sn!=c.pl&&x.lu[c.k].includes(sn))push({t:c.t,k:c.k,pl:sn,act:'E',res:'',to:0,tp:c.tp||''})}
   push(c);if(c.act=='S'&&c.res!='#')x.ph='A';
   if(it.pt){at=x.ev.length-1;
    /* Beim Ass zaehlt der Punkt, bevor die Annahme notiert wird: so wie beim Erfassen */
    scored();done=true}});
  if(!done&&st.w){/* Punktmarke neu setzen: auf die Aktion, die zum Sieger passt */
   const own=x.ev.length-evs.filter(q=>!q.j).length;for(let i=x.ev.length-1;i>=0&&i>=own;i--)if(x.ev[i].act!='E'&&winOf(x.ev[i])==st.w){at=i;break}
   if(at<0)at=x.ev.length-1;scored()}
  ri++}
 x.done=finished()?1:0;x.q=[];x.hint='';x.upd=Date.now();msg=keep;return{x,warn}}

/* Aeltere Saetze einmal durchrechnen, damit sie ein Protokoll bekommen */
const withJr=g=>g.jr?g:replay(g,toSteps(g,legacyJr(g)),g.pts).x;
const jText=(g,j)=>{const t=teamOf(g,j.k||'H'),n=x=>pName(t,x),tn=esc(t.name);
 return j.t=='sub'?`Wechsel ${tn}: ${n(j.inn)} für ${n(j.out)}`:j.t=='lsub'?`Wechsel ${tn}: Libero raus, ${n(j.inn)} rein`:j.t=='to'?`Auszeit ${tn}`
 :j.t=='rot'?`Rotation ${tn} ${j.v>0?'vor':'zurück'} (von Hand)`:j.t=='srv'?`Aufschlag an ${esc(teamName(g,j.v))} (von Hand)`:j.t=='lib'?`Libero ${tn}: ${j.op=='out'?'raus':n(j.n)+(j.op=='swap'?' tauscht':' rein')}`
 :j.t=='lmove'?`Libero ${tn}: ${n(j.n)} umgesetzt`:j.t=='lose'?`Libero ${tn}: ${n(j.n)} ausgefallen`:j.t=='plan'?`Libero-Einsatz ${tn} geändert`:j.t=='side'?'Seitenwechsel':j.t};

/* ---------- Oberflaeche zum Korrigieren ---------- */
const canFix=g=>!!(g&&(g.slu||(g.hist&&g.hist[0])||!g.ev.length));
const winE=e=>winOf(e)||(e.act=='B'&&e.res=='/'?opp(e.k):'');
const S2R={'#':'=','+':'-','!':'!','/':'/','-':'+'};
/* Der Aufschlag wird beim Erfassen aus der Annahme abgeleitet und hat darum keine eigene Tastenreihe */
const RL_S=[['#','Ass'],['+','Druck'],['!','Ok'],['-','Leicht'],['/','Überpass'],['=','Fehler']];
const sname=(g,k)=>esc(teamName(g,k)),kl=k=>k=='H'?'H':'G';
function korOpen(id){const g=S.games.find(x=>x.id==id);if(!g)return;if(UI.peek){msg='Zum Korrigieren zuerst „In meine Spiele übernehmen“.';return}if(!canFix(g)){msg='Dieser Satz hat keine Startaufstellung und kann nicht nachträglich korrigiert werden.';return}
 UI.kor={id,undo:[],ed:null,sub:null,start:null,wasDone:!!g.done,fromSe:!!UI.se};UI.se=null;UI.brief=null;UI.sub=0;UI.pm=UI.lpp=null;pend={}}
function korData(){const g0=S.games.find(x=>x.id==UI.kor.id);if(!g0)return null;const g=withJr(g0),steps=toSteps(g),r=replay(g,steps);return{g0,g,steps,x:r.x,warn:r.warn}}
/* Korrigierten Satz uebernehmen. mut aendert bei Bedarf den Satzbeginn */
function korApply(d,steps,mut){const base=copy(d.g);if(mut)mut(base);const{x,warn}=replay(base,steps),i=S.games.indexOf(d.g0);if(i<0)return;
 UI.kor.undo.push(JSON.stringify(d.g0));if(UI.kor.undo.length>20)UI.kor.undo.shift();x.rev=(d.g0.rev||0)+1;S.games[i]=x;pend={};UI.se=null;
 msg='Korrigiert: '+teamName(x,'H')+' '+x.sc.H+':'+x.sc.A+' '+teamName(x,'A')+'.'+(warn.length?' Bitte die markierten Ballwechsel prüfen.':'')+(d.g0.done&&!x.done?' Der Satz ist damit wieder offen.':'')}
function korClose(){const o=UI.kor;if(!o)return;UI.kor=null;const g=S.games.find(x=>x.id==o.id);if(g&&g.done&&(o.fromSe||!o.wasDone)&&g.id==S.cur&&!g.end)UI.se=g.id}
const evHtml=e=>e.act=='P'?`<i class='kev ${e.k}'>Punkt ohne Aktion</i>`:`<i class='kev ${e.k}'>${kl(e.k)} #${e.pl} ${AL7[e.act]||e.act} <b style='color:${QC[e.res]||'inherit'}'>${e.res}</b>${e.d?' (Block)':''}</i>`;
const rallyHtml=st=>st.ev.filter(q=>!q.j&&q.act!='E').map(evHtml).join('')+st.ev.filter(q=>q.j).map(q=>`<i class='kev'>${jText(korG,q.j)}</i>`).join('');
let korG=null;
/* Stand vor jedem Schritt */
const korScores=steps=>{const sc={H:0,A:0};return steps.map(st=>{const before={H:sc.H,A:sc.A};if(!st.j&&st.w)sc[st.w]++;return{before,after:{H:sc.H,A:sc.A}}})};
function korEdit(d,i,ins){const pre=replay(d.g,d.steps.slice(0,i)).x,st=ins?null:d.steps[i];
 const ed=UI.kor.ed={i,ins,ev:ins?[]:copy(st.ev),w:ins?'':st.w,open:!ins&&!st.w,pre:{srv:pre.srv,lu:copy(pre.lu),sc:copy(pre.sc),rot:copy(pre.rot)},hint:''};
 /* Aufschlag beim falschen Team notiert (weil davor ein Punkt falsch war): richtig zuordnen */
 const s=ed.ev.find(q=>q.act=='S');if(s&&s.k!=ed.pre.srv){const k=ed.pre.srv;ed.ev.forEach(q=>{if(q.act=='R'&&q.k==k){q.k=opp(k);q.pl=ed.pre.lu[opp(k)][q.z||6]}});s.k=k;s.pl=ed.pre.lu[k][1];ed.hint='Aufschlag und Annahme wurden der jetzt aufschlagenden Mannschaft zugeordnet. Bitte Spielerin und Bewertung prüfen.'}
 if(!ed.ev.some(q=>!q.j))ed.hint=ins?'Punkt wählen. Aktionen sind freiwillig.':ed.hint}
const acts=ed=>ed.ev.filter(q=>!q.j&&q.act!='E'&&q.act!='P');
/* Der Aktion, die den Ballwechsel entschieden hat (beim Ass der Aufschlag, nicht die Annahme) */
function endEv(ed){const a=acts(ed);for(let i=a.length-1;i>=0;i--){const e=a[i];if(!winE(e))continue;if(e.act=='R'&&a.some(q=>q.act=='S'&&q.res=='#'))continue;return e}return null}
/* Zusammengehoerige Bewertungen nachziehen: Aufschlag und Annahme, Angriff und Block */
function couple(ed,e){const list=ed.ev,i=list.indexOf(e),drop=q=>{const j=list.indexOf(q);if(j>=0)list.splice(j,1)};
 if(e.act=='R'){const s=acts(ed).find(q=>q.act=='S');if(s)s.res=R2S[e.res]}
 if(e.act=='S'){let r=acts(ed).find(q=>q.act=='R');if(e.res=='='){if(r)drop(r)}else{if(!r){r={t:e.t,k:opp(e.k),pl:ed.pre.lu[opp(e.k)][6],act:'R',res:'',to:e.to||0};list.splice(i+1,0,r)}if(!(e.res=='-'&&'#+'.includes(r.res||'?')))r.res=S2R[e.res]}}
 if(e.act=='A'){const b=list[i+1];if(b&&b.act=='B'){if(e.res=='/')b.res='#';else if(b.res=='#')drop(b);else if(e.res=='#'){if(b.res!='/')b.res='-'}else if(b.res=='/')b.res=e.res=='!'?'!':'+'}}
 if(e.act=='B'){const a=list.slice(0,i).reverse().find(q=>q.act=='A');if(a){if(e.res=='#')a.res='/';else if(e.res=='/')a.res='#';else if(a.res=='/')a.res='-'}}}
function setWin(ed,w){ed.w=w;const e=endEv(ed);if(!e||winE(e)==w)return;
 if(e.k==w)e.res='SAB'.includes(e.act)?'#':'!';else e.res='=';couple(ed,e)}
/* Bearbeiteten Ballwechsel in die Schrittliste uebernehmen */
function korSave(){const d=korData(),ed=UI.kor.ed;if(!d||!ed)return;if(!ed.w&&!ed.open){msg='Bitte wählen, wer den Punkt bekommt.';return}
 const ev=copy(ed.ev).filter(q=>q.j||q.act!='P');ev.forEach(q=>delete q.pt);
 const a=ev.filter(q=>!q.j&&q.act!='E');
 if(!a.length){if(!ed.w){UI.kor.ed=null;return}ev.push({t:Date.now(),k:ed.w,pl:0,act:'P',res:'',to:0,pt:ed.w})}
 else if(ed.w){const x={ev,pre:ed.pre};let e=endEv(x);if(!e||winE(e)!=ed.w)e=a[a.length-1];e.pt=ed.w}
 const step={ev,w:ed.w},steps=d.steps.slice();if(ed.ins)steps.splice(ed.i,0,step);else steps[ed.i]=step;
 korApply(d,steps);UI.kor.ed=null}
/* Ab Schritt i die Aktionen einer Spielerin einer anderen zuschreiben, bis sie selbst wieder eingewechselt wird */
function reassign(steps,i,k,from,to){for(;i<steps.length;i++){const st=steps[i],list=st.j?[st]:st.ev;for(const q of list){if(q.j){if(q.j.t=='sub'&&q.j.k==k&&q.j.inn==from)return}else if(q.k==k&&q.pl==from)q.pl=to}}}

const plOpts=(g,k,cur,lu)=>{const t=teamOf(g,k),on=(lu||[]).slice(1),rest=t.players.map(p=>p.n).filter(n=>!on.includes(n)),
 o=n=>`<option value='${n}' ${n==cur?'selected':''}>${pName(t,n)}</option>`;
 return`<optgroup label='Auf dem Feld'>${on.map(o).join('')}</optgroup>${rest.length?`<optgroup label='Kader'>${rest.map(o).join('')}</optgroup>`:''}`};
const seg=(a,list,cur,extra)=>`<div class='seg'>${list.map(([v,l])=>`<button data-a='${a}' data-v='${v}' ${extra||''} class='${cur==v?'on':''}'>${l}</button>`).join('')}</div>`;
function korEditHtml(d){const g=d.g,ed=UI.kor.ed,p=ed.pre,a=acts(ed),end=ed.w&&endEv(ed),bad=end&&winE(end)!=ed.w;
 const row=e=>{const i=ed.ev.indexOf(e),fixed=e.act=='S';return`<div class='kact'><span class='kwho ${e.k}'><b>${AL7[e.act]}</b><small>${sname(g,e.k)}</small></span>
  ${fixed?`<span class='kpl'>${pName(teamOf(g,e.k),p.lu[e.k][1])}</span>`:`<select class='kpl' data-kf='pl' data-i='${i}'>${plOpts(g,e.k,e.pl,p.lu[e.k])}</select>`}
  <span class='kres'>${(e.act=='S'?RL_S:rlab(e.act)||RL[e.act]||[]).map(([r,l])=>`<button data-a='kres' data-i='${i}' data-v='${r}' class='${e.res==r?'on':''}' title='${l}' style='--c:${QC[r]||'#587089'}'><b>${r}</b><small>${l}</small></button>`).join('')}</span>
  <button class='kx' data-a='kdel' data-i='${i}' title='Aktion entfernen'>${ic('close')}</button></div>`};
 return`<h3>${ed.ins?'Ballwechsel nachtragen':'Ballwechsel ändern'} <small>Satz ${g.set}, vor diesem Ballwechsel ${p.sc.H}:${p.sc.A}</small></h3>
 <p class='fine'>Aufschlag: ${sname(g,p.srv)} #${p.lu[p.srv][1]}.</p>${ed.hint?`<p class='warnbox'>${ed.hint}</p>`:''}
 <div class='row'><b>Punkt für</b>${seg('kwin',[['H',sname(g,'H')],['A',sname(g,'A')]].concat(ed.open?[['','noch offen']]:[]),ed.w)}</div>
 ${bad?`<p class='warnbox'>Die Bewertung passt nicht dazu. Gezählt wird der Punkt für ${sname(g,ed.w)}.</p>`:''}
 <div class='kacts'>${a.length?a.map(row).join(''):`<p class='fine'>Keine Aktionen, nur der Punkt.</p>`}</div>
 <div class='row kaddr'><span>Ergänzen:</span>${!a.some(q=>q.act=='S')?`<button data-a='kadd' data-v='S' data-k='${p.srv}'>Aufschlag</button>`:''}${['H','A'].map(k=>`<span class='kaddg ${k}'><i>${sname(g,k)}</i>${['A','B','D'].map(c=>`<button data-a='kadd' data-v='${c}' data-k='${k}'>${AL7[c]}</button>`).join('')}</span>`).join('')}${a.length?`<button data-a='kclr'>Alle Aktionen entfernen</button>`:''}</div>
 <div class='row kfoot'><button class='on' data-a='ksave'>Übernehmen</button><button data-a='kcan'>Abbrechen</button>${ed.ins?'':`<button data-a='kins' data-i='${ed.i}'>Ballwechsel davor nachtragen</button><button class='bad' data-a='kdelr'>${ic('trash')}Ballwechsel löschen</button>`}</div>`}
function korSubHtml(d){const g=d.g,u=UI.kor.sub,sc=korScores(d.steps),pre=replay(d.g,d.steps.slice(0,u.at)).x,t=teamOf(g,u.k),on=pre.lu[u.k].slice(1),bank=t.players.map(p=>p.n).filter(n=>!on.includes(n)),
 nm=n=>pName(t,n),sel=(f,list,cur)=>`<select data-kf='${f}'><option value='0'>wählen …</option>${list.map(n=>`<option value='${n}' ${n==cur?'selected':''}>${nm(n)}</option>`).join('')}</select>`;
 return`<h3>Wechsel nachtragen <small>Satz ${g.set}</small></h3><div class='row'>${seg('ksubk',[['H',sname(g,'H')],['A',sname(g,'A')]],u.k)}</div>
 <div class='kform'><span>Ab wann?</span><select data-kf='at'>${d.steps.map((s,i)=>s.j?'':`<option value='${i}' ${i==u.at?'selected':''}>ab dem Ballwechsel bei ${sc[i].before.H}:${sc[i].before.A}</option>`).join('')}<option value='${d.steps.length}' ${u.at==d.steps.length?'selected':''}>ab jetzt (${pre.sc.H==d.x.sc.H&&pre.sc.A==d.x.sc.A?d.x.sc.H+':'+d.x.sc.A:'Ende'})</option></select>
 <span>Raus</span>${sel('out',on,u.out)}<span>Rein</span>${sel('inn',u.out?bank.filter(n=>!subCheck(pre,u.k,u.out,n).err):bank,u.inn)}</div>
 <label class='tgl'><input type='checkbox' data-kf='re' ${u.re?'checked':''}> Aktionen der ausgewechselten Spielerin ab dann der eingewechselten zuschreiben</label>
 <div class='row kfoot'><button class='on' data-a='ksubgo'>Übernehmen</button><button data-a='kcan'>Abbrechen</button></div>`}
function korStartHtml(d){const g=d.g,u=UI.kor.start,k=u.k,lu=startLU(g)[k],t=teamOf(g,k),st=(g.sst||g.st)[k],nm=n=>pName(t,n),bank=t.players.map(p=>p.n).filter(n=>!lu.includes(n)),
 sel=(f,list,cur,ph)=>`<select data-kf='${f}'>${ph?`<option value='0'>wählen …</option>`:''}${list.map(n=>`<option value='${n}' ${n==cur?'selected':''}>${nm(n)}</option>`).join('')}</select>`;
 return`<h3>Satzbeginn korrigieren <small>Satz ${g.set}</small></h3><p class='fine'>Falls beim Aufstellen etwas falsch eingegeben wurde. Alle Ballwechsel werden danach neu durchgerechnet.</p>
 <div class='row'><b>Erster Aufschlag</b>${seg('kfirst',[['H',sname(g,'H')],['A',sname(g,'A')]],g.f)}</div>
 <div class='row'>${seg('kstk',[['H',sname(g,'H')],['A',sname(g,'A')]],k)}</div>
 <div class='klu'>${[4,3,2,5,6,1].map(z=>`<span><small>Zone ${z}${lu[z]==st?' · Z':''}</small>${nm(lu[z])}</span>`).join('')}</div>
 <div class='row'><button data-a='krot' data-v='1'>Eine Position weiter drehen</button><button data-a='krot' data-v='-1'>Eine Position zurück drehen</button></div>
 <div class='kform'><span>Zuspielerin</span>${sel('sst',lu.slice(1),st)}<span>Statt</span>${sel('pout',lu.slice(1),u.out,1)}<span>stand</span>${sel('pin',bank,u.inn,1)}</div>
 <div class='row kfoot'><button class='on' data-a='kplgo' ${u.out&&u.inn?'':'disabled'}>Spielerin tauschen</button><button data-a='kcan'>Zurück</button></div>`}
function korListHtml(d){const g=d.g,x=d.x,sc=korScores(d.steps),flags={},live=g.id==S.cur&&!x.done;korG=g;d.warn.forEach(w=>{(flags[w.ri]||(flags[w.ri]=[])).push(w.msg)});
 let ri=0;const rows=d.steps.map((st,i)=>{if(st.j)return`<div class='kj'><span>${jText(g,st.j)}</span><button class='kx' data-a='kjdel' data-i='${i}' title='Entfernen'>${ic('close')}</button></div>`;
  const n=ri++,f=flags[n];return`<button class='kr${f?' flag':''}' data-a='ked' data-i='${i}'><b class='ksc'>${st.w?sc[i].after.H+':'+sc[i].after.A:'läuft'}</b><span class='kw ${st.w}'>${st.w?kl(st.w):'…'}</span><span class='kevs'>${rallyHtml(st)}${f?`<em>⚠ ${f.map(esc).join(' ')}</em>`:''}</span></button>`}).reverse().join('');
 const sets=setsOf(g);
 return`<h3>Korrigieren <small>${sname(g,'H')} ${x.sc.H}:${x.sc.A} ${sname(g,'A')}</small></h3>
 ${sets.length>1?`<div class='seg'>${sets.map(s=>`<button data-a='kset' data-v='${s.id}' class='${s.id==g.id?'on':''}'>Satz ${s.set}</button>`).join('')}</div>`:''}
 ${msg?`<p class='msg'>${esc(msg)}</p>`:''}
 <p class='fine'>Ballwechsel antippen, um Punkt, Spielerin oder Bewertung zu ändern. Stand, Rotation und Libero werden danach neu berechnet.</p>
 <div class='klist'>${rows||`<p class='fine'>Noch keine Ballwechsel.</p>`}</div>
 <div class='row'><button data-a='kins' data-i='-1'>${ic('plus')}Ballwechsel nachtragen</button><button data-a='ksubnew'>${ic('sub')}Wechsel nachtragen</button><button data-a='kstart'>${ic('setup')}Satzbeginn</button></div>
 ${live?det('stand','Stand jetzt anpassen (Punkt, Aufschlag, Rotation)',`<div class='kquick'><span><button data-a='pt' data-v='H'>Punkt Heim</button><button data-a='pt' data-v='A'>Punkt Gast</button><button data-a='srvsw'>Aufschlag tauschen</button></span>
  ${['H','A'].map(k=>{const tm=teamOf(G(),k),q=rcv(G(),k),own=(tm[rfKey(q.m)]&&tm[rfKey(q.m)][q.r])||(tm.rfn&&tm.rfn[q.m]&&tm.rfn[q.m][q.r]);return`<span><small>${k=='H'?'Heim':'Gast'} · Läufer ${lno(x.rot[k])}</small><button data-a='rot' data-k='${k}' data-v='1'>drehen vor</button><button data-a='rot' data-k='${k}' data-v='-1'>zurück</button>${own?`<button data-a='rfres' data-k='${k}'>Annahme-Aufstellung zurücksetzen</button>`:''}</span>`}).join('')}</div>`):''}
 <div class='row kfoot'><button class='on' data-a='kx'>Fertig</button><button data-a='kund' ${UI.kor.undo.length?'':'disabled'}>${ic('undo')}Letzte Korrektur zurücknehmen</button></div>`}
function korHtml(){const d=korData();if(!d){UI.kor=null;return''}const o=UI.kor;korG=d.g;
 return`<div class='ov korov'><div class='pnl kor'>${o.ed?korEditHtml(d):o.sub?korSubHtml(d):o.start?korStartHtml(d):korListHtml(d)}${msg&&(o.ed||o.sub||o.start)?`<p class='msg'>${esc(msg)}</p>`:''}</div></div>`}

Object.assign(A7,{
 kor:(a,d,g)=>{if(VIEW||UI.tut&&!g)return;korOpen(d.v||(g&&g.id))},kx:()=>{korClose()},kset:(a,d)=>{UI.kor.id=d.v;UI.kor.undo=[];UI.kor.wasDone=!!(S.games.find(x=>x.id==d.v)||{}).done},
 ked:(a,d)=>{const k=korData();if(k)korEdit(k,+d.i,false)},
 kins:(a,d)=>{const k=korData();if(!k)return;let i=+d.i;if(i<0){const l=k.steps[k.steps.length-1];i=l&&!l.j&&!l.w?k.steps.length-1:k.steps.length}korEdit(k,i,true)},
 kcan:()=>{UI.kor.ed=UI.kor.sub=UI.kor.start=null},
 kwin:(a,d)=>setWin(UI.kor.ed,d.v),
 kres:(a,d)=>{const ed=UI.kor.ed,e=ed.ev[+d.i];e.res=d.v;couple(ed,e);const q=endEv(ed);if(q)ed.w=winE(q)},
 kdel:(a,d)=>{const ed=UI.kor.ed,e=ed.ev[+d.i];ed.ev.splice(+d.i,1);if(e.act=='S')ed.ev=ed.ev.filter(q=>q.act!='R');const q=endEv(ed);if(q)ed.w=winE(q)},
 kclr:()=>{const ed=UI.kor.ed;ed.ev=ed.ev.filter(q=>q.j)},
 kadd:(a,d)=>{const ed=UI.kor.ed,k=d.k,c=d.v,mine=ed.w==k;ed.ev=ed.ev.filter(q=>q.act!='P');
  const e={t:Date.now(),k,pl:ed.pre.lu[k][{S:1,A:4,B:3,D:6}[c]],act:c,res:c=='S'?(mine?'#':'-'):c=='A'?(mine?'#':'-'):c=='B'?(mine?'#':'!'):'+',to:0};
  if(c=='S'){ed.ev.unshift(e);couple(ed,e)}else{ed.ev.push(e);couple(ed,e)}},
 ksave:()=>{korSave()},
 kdelr:()=>{const i=UI.kor.ed.i;confirmDlg('Ballwechsel löschen?',`<p>Der Punkt und alle Aktionen dieses Ballwechsels werden entfernt. Die folgenden Ballwechsel werden neu durchgerechnet.</p>`,'Ja, löschen',()=>{const d=korData(),steps=d.steps.slice();steps.splice(i,1,...steps[i].ev.filter(q=>q.j));korApply(d,steps);UI.kor.ed=null},{bad:1})},
 kjdel:(a,d)=>{const i=+d.i,k=korData(),j=k.steps[i].j;confirmDlg('Eintrag entfernen?',`<p>${jText(k.g,j)}</p>${j.t=='sub'?`<p class='fine'>Aktionen der eingewechselten Spielerin werden danach wieder der ausgewechselten zugeschrieben.</p>`:''}`,'Ja, entfernen',()=>{const d2=korData(),steps=copy(d2.steps);steps.splice(i,1);if(j.t=='sub')reassign(steps,i,j.k,j.inn,j.out);korApply(d2,steps)},{bad:1})},
 kund:()=>{const s=UI.kor.undo.pop();if(!s)return;const old=JSON.parse(s),i=S.games.findIndex(x=>x.id==old.id);if(i>=0){old.upd=Date.now();old.rev=(S.games[i].rev||0)+1;S.games[i]=old;pend={};UI.se=null;msg='Letzte Korrektur zurückgenommen: '+old.sc.H+':'+old.sc.A+'.'}},
 ksubnew:()=>{const d=korData();UI.kor.sub={k:'H',out:0,inn:0,at:d.steps.length,re:1}},ksubk:(a,d)=>{Object.assign(UI.kor.sub,{k:d.v,out:0,inn:0})},
 ksubgo:()=>{const d=korData(),u=UI.kor.sub;if(!u.out||!u.inn){msg='Bitte beide Spielerinnen wählen.';return}const pre=replay(d.g,d.steps.slice(0,u.at)).x,c=subCheck(pre,u.k,u.out,u.inn);if(c.err){msg=c.err;return}
  const steps=copy(d.steps);steps.splice(u.at,0,{j:{t:'sub',k:u.k,out:u.out,inn:u.inn}});if(u.re)reassign(steps,u.at+1,u.k,u.out,u.inn);korApply(d,steps);UI.kor.sub=null},
 kstart:()=>{UI.kor.start={k:'H',out:0,inn:0}},kstk:(a,d)=>{UI.kor.start={k:d.v,out:0,inn:0}},
 kfirst:(a,d)=>{const k=korData();if(k.g.f!=d.v)korApply(k,k.steps,g=>{g.f=d.v})},
 krot:(a,d)=>{const k=korData(),t=UI.kor.start.k;korApply(k,k.steps,g=>{const lu=startLU(g),o=lu[t];g.slu={H:lu.H,A:lu.A};g.slu[t]=+d.v>0?rotate(o):[o[0],o[6],o[1],o[2],o[3],o[4],o[5]]})},
 kplgo:()=>{const d=korData(),u=UI.kor.start,steps=copy(d.steps);reassign(steps,0,u.k,u.out,u.inn);korApply(d,steps,g=>{const lu=startLU(g);g.slu={H:lu.H.slice(),A:lu.A.slice()};g.slu[u.k]=g.slu[u.k].map((n,i)=>i&&n==u.out?u.inn:n);const st=copy(g.sst||g.st);if(st[u.k]==u.out)st[u.k]=u.inn;g.sst=st});UI.kor.start={k:u.k,out:0,inn:0}}
});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!d||!d.kf||!UI.kor)return;const f=d.kf,v=+t.value,o=UI.kor;
 if(f=='pl'&&o.ed)o.ed.ev[+d.i].pl=v;
 else if(o.sub){if(f=='re')o.sub.re=t.checked?1:0;else{o.sub[f]=v;if(f=='at')o.sub.out=o.sub.inn=0}}
 else if(o.start){if(f=='pout')o.start.out=v;else if(f=='pin')o.start.inn=v;else if(f=='sst'){const k=korData(),s=o.start.k;korApply(k,k.steps,g=>{const st=copy(g.sst||g.st);st[s]=v;g.sst=st});save()}}
 render()});

/* ================= Spiele starten, beenden, loeschen ================= */
const setLine=m=>`Sätze ${m.wH}:${m.wA}${m.ss.length?' ('+m.ss.map(x=>x.sc.H+':'+x.sc.A).join(', ')+')':''}`;
const matchName=m=>esc(tnm(m.h))+' – '+esc(tnm(m.a));
const matchOf=id=>matchList().find(x=>x.id==id);
const saveBtn=fn=>({l:ic('export')+'Vorher als Datei sichern',keep:1,fn});

function askStart(u,ls){const pv=u.m&&S.games.find(x=>(x.m||x.id)==u.m),f=pv?fmtOf(pv):{w:+opt().win,p:+opt().p,tb:15},lim=+u.set==maxSets(f)?f.tb:f.p;
 const side=k=>{const t=suT(u,k),arr=suArr(u,k),st=k=='H'?u.sh:u.sa,libs=libNs(suPlan(u,k)),nm=n=>pName(t,n);
  return`<div class='slu'><b>${esc(t.name)}${u.srv==k?' · schlägt auf':''}</b><div>${[4,3,2,5,6,1].map(z=>`<span>${nm(arr[z])}${arr[z]==st?' <em>Z</em>':''}</span>`).join('')}</div><small>Libero: ${libs.length?libs.map(nm).join(', '):'keiner'}</small></div>`};
 const other=matchList().filter(m=>!m.done&&m.id!=u.m);
 confirmDlg(u.m?`Satz ${u.set} starten?`:'Spiel starten?',`<p><b>${esc(suT(u,'H').name)} – ${esc(suT(u,'A').name)}</b><br><span class='fine'>${dstr(Date.now())} · Satz ${u.set} bis ${lim} · ${f.w} Gewinnsätze</span></p>${side('H')}${side('A')}${ls.map(s=>`<p class='warnbox'>${esc(s)}</p>`).join('')}`,
  u.m?`Satz ${u.set} starten`:'Spiel starten',c=>{if(c[0]&&c[0].on)other.forEach(m=>endMatch(m.id));A7.start0()},
  {no:'Zurück zum Setup',chk:other.length?[{l:other.length>1?`${other.length} noch laufende Spiele dabei beenden`:`Laufendes Spiel ${matchName(other[0])} dabei beenden`,on:1,note:other.map(m=>dstr(m.t)+' · '+setLine(m)).join(' | ')}]:[]})}

function endMatch(id){const m=matchOf(id);if(!m)return;const t=Date.now();m.ss.forEach(x=>{const saved=isSaved([x]);x.end=t;x.q=[];if(!(m.decided&&saved))x.upd=t})}
function askEnd(id){const m=matchOf(id);if(!m)return;const saved=isSaved(m.ss);
 confirmDlg('Spiel beenden?',`<p><b>${matchName(m)}</b><br>${setLine(m)}</p><p class='fine'>${m.decided?'':`Noch hat keine Mannschaft ${fmtOf(m.ss[0]).w} Gewinnsätze. `}Danach wird nichts mehr erfasst. Über „Wieder öffnen“ geht es bei Bedarf weiter.</p>`,'Ja, Spiel beenden',()=>{
  endMatch(id);pend={};UI.se=null;UI.su=null;UI.kor=null;if(tab!='home'){tab='stats';UI.vg=null}msg='Spiel beendet: '+matchName(m).replace(/&amp;/g,'&')+', '+setLine(m)+'.'+(isSaved(matchOf(id).ss)?'':' Noch nicht gesichert.')},
  {more:saved?[]:[saveBtn(()=>{shareMatch(m.ss[m.ss.length-1])})]})}
function askReopen(id){const m=matchOf(id);if(!m)return;
 confirmDlg('Spiel wieder öffnen?',`<p><b>${matchName(m)}</b><br>${setLine(m)}</p><p class='fine'>Danach kannst du weiter erfassen.</p>`,'Ja, wieder öffnen',()=>{
  m.ss.forEach(x=>{delete x.end;x.upd=Date.now()});pend={};UI.su=null;UI.an=0;const o=m.ss.find(x=>!x.done),l=m.ss[m.ss.length-1];S.cur=(o||l).id;if(o)tab='live';else if(!m.decided)setEnd(l);else tab='stats'})}

/* Spiel loeschen: auf Wunsch gehen die Kader (mit den Namen) mit */
function askDelMatch(id){const m=matchOf(id);if(!m)return;const ids=[...new Set([m.h,m.a])].filter(T),saved=isSaved(m.ss);
 const chk=ids.map(t=>{const tm=T(t),used=S.games.some(g=>(g.m||g.id)!=id&&(g.h==t||g.a==t)),mine=tm.own&&!tm.test;
  return{id:t,l:`Auch den Kader „${esc(tm.name)}“ löschen (${tm.players.length} Spielerinnen)`,on:!used&&!mine?1:0,dis:used?1:0,note:used?'wird noch in anderen Spielen gebraucht und bleibt':mine?'euer eigenes Team':''}});
 confirmDlg('Spiel löschen?',`<p><b>${matchName(m)}</b><br>${dstr(m.t)} · ${setLine(m)}</p><p class='${saved?'fine':'warnbox'}'>${saved?'Das Spiel ist als Datei gesichert.':'Das Spiel ist <b>noch nicht gesichert</b>.'} Das Löschen lässt sich nicht rückgängig machen.</p><p class='fine'>Bereits gespeicherte Dateien bleiben, wo sie sind (Dateien-App, Downloads).</p>`,'Ja, Spiel löschen',c=>{
  const drop=c.filter(x=>x.on&&!x.dis).map(x=>x.id),names=drop.map(t=>T(t).name);S.games=S.games.filter(x=>(x.m||x.id)!=id);dropTeams(drop);afterDelete();
  msg='Spiel gelöscht.'+(names.length?' Kader mit gelöscht: '+names.join(', ')+'.':' Die Kader stehen weiter unter „Teams“.')},
  {bad:1,chk,more:saved?[]:[saveBtn(()=>{shareMatch(m.ss[m.ss.length-1])})]})}
const dropTeams=ids=>{if(!ids.length)return;S.teams=S.teams.filter(t=>!ids.includes(t.id));UI.ed=UI.ed2='';UI.pc=[]};
function afterDelete(){if(!G())S.cur=(S.games[S.games.length-1]||{}).id||'';pend={};UI.su=null;UI.se=null;UI.kor=null;UI.vg=null;UI.brief=null}
function askDelSet(id){const g=S.games.find(x=>x.id==id);if(!g)return;if(setsOf(g).length<2)return askDelMatch(g.m||g.id);
 confirmDlg(`Satz ${g.set} löschen?`,`<p>${esc(teamName(g,'H'))} <b>${g.sc.H}:${g.sc.A}</b> ${esc(teamName(g,'A'))}, ${g.ev.length} Aktionen.</p><p class='fine'>Das lässt sich nicht rückgängig machen. Die anderen Sätze bleiben.</p>`,'Ja, Satz löschen',()=>{
  const mid=g.m||g.id,was=S.cur==id;S.games=S.games.filter(x=>x.id!=id);if(was){const l=S.games.filter(x=>(x.m||x.id)==mid).sort((a,b)=>a.set-b.set).pop();S.cur=l?l.id:''}afterDelete();msg=`Satz ${g.set} gelöscht.`},{bad:1})}
function askDelAll(){const L=matchList(),used=new Set(S.games.flatMap(g=>[g.h,g.a])),foe=S.teams.filter(t=>used.has(t.id)&&(!t.own||t.test)),own=S.teams.filter(t=>t.own&&!t.test),open=L.filter(m=>!isSaved(m.ss)).length;
 const names=l=>l.map(t=>esc(t.name)).join(', '),chk=[];
 if(foe.length)chk.push({ids:foe.map(t=>t.id),l:'Auch die Kader der Gegner und Testteams löschen',on:1,note:names(foe)});
 if(own.length)chk.push({ids:own.map(t=>t.id),l:'Auch das eigene Team löschen',on:0,note:names(own)});
 confirmDlg('Alle Spiele löschen?',`<p><b>${L.length} Spiel(e)</b> mit ${S.games.length} Satz/Sätzen werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.</p>${open?`<p class='warnbox'>${open} davon ${open>1?'sind':'ist'} noch nicht als Datei gesichert.</p>`:''}<p class='fine'>Einstellungen bleiben erhalten. Bereits gespeicherte Dateien löschst du bei Bedarf in der Dateien-App.</p>`,'Ja, alle Spiele löschen',c=>{
  const drop=[].concat(...c.filter(x=>x.on).map(x=>x.ids));S.games=[];dropTeams(drop);afterDelete();UI.an=0;tab='home';msg='Alle Spiele gelöscht.'+(drop.length?' '+drop.length+' Kader mit gelöscht.':' Die Kader sind noch da.')},
  {bad:1,chk,more:[saveBtn(()=>{A7.hbak()})]})}
function askDefaults(){confirmDlg('Alle Einstellungen auf Standard?',`<p>Zurückgesetzt werden: Profil, alle Erfassungs-Schalter, Spielformat, der Annahme-Standard (auch je Team und Spielerin) und die gemerkten Libero-Pläne.</p><p class='fine'>Teams, Kader, Trikotfarben und Spiele bleiben erhalten.</p>`,'Ja, auf Standard zurücksetzen',()=>{
  delete S.opt;delete S.rfd;delete S.rfd62;S.teams.forEach(t=>{delete t.rf;delete t.rf62;delete t.rfn;delete t.lp});opt();UI.sty='F';UI.aty='h';UI.rfl=null;msg='Alle Einstellungen stehen wieder auf Standard.'},{bad:1,more:[saveBtn(()=>{A7.hbak()})]})}
function askDelTeam(id){const t=T(id);if(!t)return;const used=matchList().filter(m=>m.h==id||m.a==id);
 if(used.length){dialog('Kader wird noch gebraucht',`<p><b>${esc(t.name)}</b> kommt in diesen Spielen vor:</p><ul>${used.map(m=>`<li>${dstr(m.t)} · ${matchName(m)}</li>`).join('')}</ul><p class='fine'>Beim Löschen eines Spiels kannst du den Kader gleich mit löschen.</p>`,[{l:'Verstanden',cls:'on'}]);return}
 confirmDlg('Kader löschen?',`<p><b>${esc(t.name)}</b> mit ${t.players.length} Spielerinnen (Namen, Nummern, Positionen) wird von diesem Gerät gelöscht.</p>`,'Ja, Kader löschen',()=>{dropTeams([id]);UI.su=null},{bad:1,more:[{l:ic('export')+'Vorher Kader als Datei sichern',keep:1,fn:()=>{A7.texp(null,{t:id})}}]})}

/* ---------- Dateien laden: erst zeigen, was passiert ---------- */
function askImport(txt){const n=matchList().length;
 dialog('Spiel laden',`<p>In der App ${n>1?'sind':'ist'} schon ${n} Spiel(e) gespeichert. Was soll damit passieren?</p>`,
  [{l:'Behalten und die Datei hinzufügen',cls:'on',go:1,fn:()=>{importR(txt,'keep');return 0}},{l:'Alte Spiele löschen, nur die neue Datei verwenden',cls:'bad',fn:c=>{importR(txt,'del',c[0].on);return 0}},{l:'Abbrechen',fn:()=>{UI.dest='';msg='Import abgebrochen.'}}],
  [{l:'Beim Löschen auch die alten Gegner-Kader entfernen',on:1}])}
function askRoster(txt,hit){dialog('Kader ersetzen?',`<p>Schon vorhanden: <b>${hit.map(t=>esc(t.name)).join(', ')}</b></p><p class='fine'>„Ersetzen“ übernimmt den Kader aus der Datei. Wer schon Aktionen in gespeicherten Spielen hat, bleibt trotzdem erhalten.</p>`,
  [{l:'Kader ersetzen',cls:'on',go:1,fn:()=>{importR(txt,'repl');return 0}},{l:'Nur neue Spielerinnen ergänzen',fn:()=>{importR(txt,'merge');return 0}},{l:'Abbrechen',fn:()=>{UI.dest='';msg='Import abgebrochen.'}}])}
function askBackup(txt,note){let j;try{j=JSON.parse(txt)}catch(e){msg='Import fehlgeschlagen: kein gültiges JSON.';render();return}
 const gs=(j.games||[]).filter(g=>g&&g.id),ms=new Set(gs.map(g=>g.m||g.id)),ts=(j.teams||[]).filter(t=>t&&t.name),newer=gs.filter(g=>!S.games.some(x=>x.id==g.id)).length;
 if(!gs.length&&!ts.length){importR(txt);return}
 confirmDlg('Sicherung laden?',`${note?`<p class='fine'>${esc(note)}</p>`:''}<p>Die Auswahl enthält <b>${ms.size} Spiel(e)</b> (${gs.length} Sätze) und <b>${ts.length} Kader</b>.</p><p class='fine'>Vorhandene Spiele bleiben. ${newer} Satz/Sätze kommen neu dazu, gleiche Sätze werden nur ersetzt, wenn die Datei einen neueren Stand hat. Einstellungen aus der Datei werden übernommen.</p>`,'Ja, laden',()=>{UI.dest='home';importR(txt,'keep');if(note){msg=note+' '+msg;render()}return 0});render()}

/* ---------- Nur analysieren: ansehen, ohne etwas auf dem Geraet zu speichern ---------- */
function peekStart(){if(UI.peek)return;UI.peek={bak:JSON.stringify(S),txt:[]};const o=S;S={teams:[],games:[],cur:'',opt:copy(o.opt),rfd:copy(o.rfd),rfd62:copy(o.rfd62),tutDone:o.tutDone}}
function peekEnd(){if(!UI.peek)return;S=JSON.parse(UI.peek.bak);UI.peek=null;UI.vg=null;UI.an=0;UI.pc=[];UI.brief=null;UI.kor=null;UI.dlg=null;pend={}}
const peekBar=()=>UI.peek?`<div class='peek'><span><b>Nur Ansicht.</b> Diese Dateien sind nicht auf dem Gerät gespeichert.</span><button data-a='pkeep'>In meine Spiele übernehmen</button><button data-a='pclose' class='on'>Schließen</button></div>`:'';

Object.assign(A7,{
 mend:(a,d,g)=>{askEnd(d.v||(g&&(g.m||g.id)))},mreopen:(a,d,g)=>{askReopen(d.v||(g&&(g.m||g.id)))},
 pclose:()=>{peekEnd();tab='home'},
 pkeep:()=>{const files=UI.peek.txt;peekEnd();files.forEach(t=>{UI.dest='home';importR(t,'keep')});msg='In „Meine Spiele“ übernommen.';render();return 0}
});
