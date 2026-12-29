/* AlliScout · Startseite, Spieleliste, Teamanalyse, Coach-Info */
/* ================= Startseite, Spieleliste, Teamanalyse, Coach-Info ================= */
const matchList=()=>{const m=new Map();S.games.forEach(g=>{const id=g.m||g.id;if(!m.has(id))m.set(id,[]);m.get(id).push(g)});
 return[...m].map(([id,ss])=>{ss.sort((a,b)=>a.set-b.set);const f=fmtOf(ss[0]),w=k=>ss.filter(x=>x.done&&x.sc[k]>x.sc[opp(k)]).length,
  t=Math.max(...ss.map(x=>x.ev.length?x.ev[x.ev.length-1].t:(x.t0||0)));return{id,ss,h:ss[0].h,a:ss[0].a,wH:w('H'),wA:w('A'),decided:w('H')>=f.w||w('A')>=f.w,ended:ss.some(x=>x.end),done:w('H')>=f.w||w('A')>=f.w||ss.some(x=>x.end),t}}).sort((a,b)=>b.t-a.t)};
const tnm=id=>(T(id)||{name:'(gelöschtes Team)'}).name;
const dstr=t=>t?new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'ohne Datum';
const ownTeam=()=>S.teams.find(t=>t.own)||S.teams[0];

function vHome(){const L=matchList(),open=L.find(m=>!m.done),pr=profOf(),size=Math.round(JSON.stringify(S).length/1024),
 tile=(act,icon,t,d,extra)=>`<button class='tile' data-a='${act}' ${extra||''}>${ic(icon)}<b>${t}</b><span>${d}</span></button>`,
 installed=nativeApp()||window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone,
 teamsWith=S.teams.filter(t=>S.games.some(g=>(g.h==t.id||g.a==t.id)&&g.ev.length)).sort((a,b)=>(b.own||0)-(a.own||0)),
 unsaved=L.filter(m=>!isSaved(m.ss)).length;
 let resume='';if(open){const last=open.ss[open.ss.length-1],nx=last.done?'Aufstellung für Satz '+(last.set+1):`Satz ${last.set}, Stand ${last.sc.H}:${last.sc.A}`;
  resume=`<button class='resume' data-a='hcont' data-v='${open.id}'>${ic('capture')}<span><small>Weiter erfassen</small><b>${esc(tnm(open.h))} – ${esc(tnm(open.a))}</b><i>${nx} · Sätze ${open.wH}:${open.wA}</i></span></button>`}
 return`<div class='pad home'>${msg?`<p class='msg'>${esc(msg)}</p>`:''}${resume}
 <div class='tiles'>${tile('hnew','plus','Neues Spiel','Teams und Startaufstellung wählen')}
  ${tile('tab','teams','Teams und Kader',S.teams.length?S.teams.length+' Team(s) angelegt':'Noch kein Team angelegt','data-v="teams"')}
  <label class='tile filetile'>${ic('stats')}<b>Nur analysieren</b><span>Eine oder mehrere Spieldateien auswerten</span><input type='file' data-imp='an' accept='.json,application/json' multiple hidden></label>
  ${tile('tab','book','Scouting lernen',S.tutDone?'Tutorial wiederholen, Bewertung üben':'Einstieg für neue Scouts','data-v="learn"')}</div>

 <div class='hsec'><h3>Profil</h3><div class='seg'>${Object.keys(PROF).map(k=>`<button data-a='prof' data-v='${k}' class='${pr==k?'on':''}'>${PROF[k].n}</button>`).join('')}</div><button data-a='gp'>${ic('gear')}Mehr Einstellungen</button>
  <p class='fine'>${pr=='own'?'Eigene Auswahl aus den Einstellungen.':PROF[pr].d} Spielformat: Best of ${2*opt().win-1} (${opt().win} Gewinnsätze), Sätze bis ${opt().p}.</p></div>

 <div class='hsec'><h3>Meine Spiele</h3>${L.length?L.map(m=>`<div class='mrow'><div class='mi'><b>${esc(tnm(m.h))} – ${esc(tnm(m.a))}</b><span>${dstr(m.t)} · Sätze ${m.wH}:${m.wA} (${m.ss.map(x=>x.sc.H+':'+x.sc.A).join(', ')})${m.done?(m.decided?'':' · beendet'):' · läuft'} ${isSaved(m.ss)?`<em class='bkst ok'>gesichert</em>`:`<em class='bkst no'>nicht gesichert</em>`}</span></div>
   <div class='mb'>${m.done?(m.decided?'':`<button data-a='mreopen' data-v='${m.id}'>Wieder öffnen</button>`):`<button data-a='hcont' data-v='${m.id}' class='on'>Weiter</button><button data-a='mend' data-v='${m.id}'>${ic('flag')}Beenden</button>`}<button data-a='hana' data-v='${m.id}'>${ic('stats')}Analyse</button>${isSaved(m.ss)?'':`<button data-a='hsave' data-v='${m.id}' class='sv'>Sichern</button>`}<button data-a='hexp' data-v='${m.id}'>${ic('export')}Export</button><button data-a='hdel' data-v='${m.id}' class='bad' title='Spiel löschen'>${ic('trash')}</button></div></div>`).join(''):`<p class='fine'>Noch keine Spiele gespeichert.</p>`}</div>

 ${teamsWith.length?`<div class='hsec'><h3>Teamanalyse über mehrere Spiele</h3><p class='fine'>Alle gespeicherten Spiele eines Teams zusammen, mit Spielauswahl und Vergleich der Spielerinnen. Für das eigene Team oder zur Vorbereitung auf einen Gegner.</p><div class='row'>${teamsWith.map(t=>{const n=new Set(S.games.filter(g=>g.h==t.id||g.a==t.id).map(g=>g.m||g.id)).size;return`<button data-a='hteam' data-v='${t.id}' class='${t.own?'on':''}'>${esc(t.name)} <small>${t.own?'eigenes Team · ':''}${n} Spiel${n>1?'e':''}</small></button>`}).join('')}</div></div>`:''}

 <div class='hsec'><h3>Daten sichern und löschen</h3>${unsaved?`<p class='warnbox'>${unsaved} Spiel(e) noch nicht als Datei gesichert.</p>`:''}<div class='row'><button data-a='hbak'>${ic('export')}Alles als Datei sichern</button><label class='filebtn'>${ic('file')}Sicherung laden<input type='file' data-imp='all' accept='.json,application/json' multiple hidden></label></div>
  <p class='fine'>Die Daten liegen nur auf diesem Gerät (zurzeit ${size} KB). Nach jedem Spieltag eine Sicherung speichern. In Sicherungen stehen Namen: nicht in offene Gruppen stellen.</p>
  ${installed?'':`<p class='fine'><b>Ohne Internet nutzen:</b> Seite einmal online öffnen und zum Home-Bildschirm hinzufügen (iPad/iPhone: Teilen → „Zum Home-Bildschirm“; Android: Menü → „App installieren“).</p>`}
  <div class='row delrow'><button class='bad' data-a='cf' data-v='games' ${S.games.length?'':'disabled'}>${ic('trash')}Alle Spiele löschen</button></div></div>
 <div class='hsec'><h3>Testspiele zum Ausprobieren</h3><div class='tests'>
  <button data-a='htest' data-v='teams'><b>Nur Mannschaften</b><span>ab dem Spiel-Setup selbst beginnen</span></button>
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
 if(st.S_>=6&&st.se/st.S_>.18)h.push([9,`Aufschlag: ${st.se} Fehler bei ${st.S_} Aufschlägen. Aufschlag mit weniger Risiko spielen.`]);
 if(wr&&pcn(wr.s.rpos,wr.s.R_)<.4)h.push([8,`Annahme: ${name(k,wr.n)} steht unter Druck (${pc(wr.s.rpos,wr.s.R_)} positiv, ${wr.s.R_}×). Annahmeriegel anpassen, benachbarte Spielerinnen unterstützen.`]);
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
 <p class='fine'>Punkte durch eigene Fehler abgegeben: ${ops}. Die Hinweise sind Faustregeln aus den erfassten Zahlen, kein Ersatz für den Blick aufs Feld.</p>
 <div class='row'>${VIEW?'':"<button data-a='qrsnd'>Per QR-Code übertragen</button>"}<button class='on' data-a='bx'>Schließen</button></div></div></div>`}

/* ---------- Aktionen ---------- */
function anImport(txt){let j;try{j=JSON.parse(txt)}catch(e){msg='Import nicht möglich: Die Datei ist beschädigt oder keine AlliScout-Datei.';render();return}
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
 hnew:()=>{if(S.teams.length<2){tab='teams';msg='Für ein Spiel werden zwei Teams benötigt: anlegen, importieren oder auf der Startseite die Test-Mannschaften laden.';return}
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
