/* AlliScout · Einstellungen, Aktionen, Rueckfragen, Rendern */
const TOS=[0,10,15,20,30,45,60];
/* Reihenfolge: Profil mit Schaltern, Annahme, Angriff/Abwehr, Ansicht, Heatmaps, Spielformat */
function modesBody(){const o=opt(),pr=profOf(),row=(k,t,d)=>`<label class='tgl'><input type='checkbox' data-opt='${k}' ${o[k]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`,
  sg=(k,t,d,ch)=>`<div class='tgl2'><b>${t}</b><small>${d}</small><div class='seg'>${ch.map(([v,l])=>`<button data-a='optv' data-o='${k}' data-v='${v}' class='${o[k]==v?'on':''}'>${l}</button>`).join('')}</div></div>`,
  seg=(k,ch)=>`<div class='seg'>${ch.map(([v,l])=>`<button data-a='optv' data-o='${k}' data-v='${v}' class='${o[k]==v?'on':''}'>${l}</button>`).join('')}</div>`;
 return`<div class='tgl2'><b>Profil</b><small>${pr=='own'?'Eigene Auswahl. Ein Profil antippen setzt die Schalter darunter neu.':PROF[pr].d}</small><div class='seg'>${Object.keys(PROF).map(k=>`<button data-a='prof' data-v='${k}' class='${pr==k?'on':''}'>${PROF[k].n}</button>`).join('')}</div></div>`+
 det('sw','Einzelne Schalter',
 sg('rd','Bewertungstiefe','Ausführlich: # + ! - / =. Einfach: + ! - = (perfekt zählt als positiv, Überpass als negativ).',[['full','Ausführlich'],['simple','Einfach']])+row('ty','Aufschlag- und Angriffsart','Auswahl neben der Bewertung. Float und Hart sind vorgewählt und zählen ohne Antippen.')+row('blk','Block','Geblockter Angriff bucht automatisch den Blockpunkt, Blockerin wählbar. Abpraller vom Block mit einer zweiten Linie.')+row('nb','Zahl der Blockspielerinnen','Beim Angriff 0 bis 3 antippen. Auswertung: Angriff gegen Einer-, Doppel- und Dreierblock.')+row('dig','Abwehr','Nach abgewehrtem Angriff wird die Abwehr bewertet.')+row('set','Zuspiel-Tempo','Zusätzliche Tempo-Zeile (1, 2, H, P) für die Zuspielstatistik.')+row('call','Laufweg der Mittelblockerin','Bei der Annahme antippen: Aufsteiger vorn, Schuss, Kopf, Einbeiner. Auswertung: wohin wird dann zugespielt?')+
 row('rsA','Angriffsart zurücksetzen','Nach jedem Angriff wieder auf Hart stellen (sonst bleibt die Auswahl).')+row('rsS','Aufschlagart zurücksetzen','Nach jedem Aufschlag wieder auf Float stellen (sonst bleibt die Auswahl).'))+
 rfSettings()+
 sg('af','Aufstellung bei Angriff und Abwehr','Rollen-Schema: Außen auf 4 und 6, Mitte auf 3, Libero auf 5, Z/Diagonal auf 2 bzw. 1. Reguläre Positionen: jede Spielerin steht auf ihrer Zone.',[['fix','Rollen-Schema'],['pos','Reguläre Positionen']])+
 tribSettings()+`<label class='tgl2 tosel'><b>Heatmaps in der Auszeit</b><small>Nach dem Tippen auf eine Auszeit erscheinen die Heatmaps des Gegners. Anzeigedauer:</small><select data-optn='tos'>${TOS.map(v=>`<option value='${v}' ${+o.tos==v?'selected':''}>${v?v+' Sekunden':'Nicht anzeigen'}</option>`).join('')}</select></label>
 <div class='tgl2'><b>Spielformat</b><small>Gilt für neu begonnene Spiele. Der Entscheidungssatz geht bis 15.</small><div class='row'>${seg('win',[[3,'Best of 5 (3 Gewinnsätze)'],[2,'Best of 3 (2 Gewinnsätze)']])}${seg('p',[[25,'bis 25'],[20,'bis 20']])}</div></div>`}
function rfSettings(){const nr=Object.keys(S.rfd||{}).length+Object.keys(S.rfd62||{}).length,nt=S.teams.filter(hasRf).length;return`<div class='tgl2'><b>Annahme-Aufstellung</b><small>${nr?'Der allgemeine Standard ist angepasst.':'Es gilt die Vorgabe.'} ${nt?nt+' Team(s) mit eigenen Anpassungen.':''}</small><div class='row'><button data-a='wz'>${ic('setup')}Annahme-Standard einrichten</button>${nt?`<button data-a='wzclr'>Team-Anpassungen löschen</button>`:''}</div></div>`}
/* Aufklappbarer Abschnitt, der beim Neuzeichnen offen bleibt */
const det=(id,sum,body,cls)=>`<details class='det${cls?' '+cls:''}' data-d='${id}' ${UI.dopen&&UI.dopen[id]?'open':''}><summary>${sum}</summary><div>${body}</div></details>`;
document.addEventListener('toggle',e=>{const d=e.target.dataset&&e.target.dataset.d;if(d)(UI.dopen||(UI.dopen={}))[d]=e.target.open},true);
function overlays(){let h='';
 if(UI.hp)h+=`<div class='ov'><div class='pnl help'>${helpPanel()}</div></div>`;
 if(UI.gp)h+=`<div class='ov'><div class='pnl modes gp'><h3>Einstellungen</h3><p class='fine'>Gelten für alle Spiele.</p>${modesBody()}
  ${det('sich','Einstellungen sichern oder zurücksetzen',`<p class='fine'>Datei mit Schaltern und Annahme-Standard. Beim Import werden beide übernommen.</p><div class='row'><button data-a='setx'>${ic('export')}Exportieren</button><label class='filebtn'>${ic('file')}Importieren<input type='file' data-imp='set' accept='.json,application/json' hidden></label></div><div class='row'><button class='bad' data-a='cf' data-v='dflt'>Alle Einstellungen zurücksetzen</button></div>`)}${msg?`<p class='msg'>${esc(msg)}</p>`:''}
  <div class='row'><button class='on' data-a='gp'>Fertig</button></div></div></div>`
 if(UI.kor)h+=korHtml();
 if(UI.wz)h+=wzHtml();
 if(UI.lpp)h+=lpPanel();
 if(UI.pm)h+=pmPanel();
 if(UI.brief)h+=briefHtml();
 if(UI.se){const g=S.games.find(x=>x.id==UI.se);if(g)h+=sePanel(g);else UI.se=null}
 if(UI.toh)h+=toHtml();
 if(UI.dlg)h+=dlgHtml();
 return h}
/* ---------- Eine Rueckfrage fuer alles, was man nicht nebenbei zuruecknehmen kann ---------- */
function dialog(h,html,btn,chk){UI.dlg={h,html,btn,chk:chk||[]};msg=''}
function confirmDlg(h,html,yes,fn,o){o=o||{};dialog(h,html,[...(o.more||[]),{l:yes,cls:o.bad?'bad':'on',go:1,fn},{l:o.no||'Abbrechen',cls:o.bad?'on':''}],o.chk)}
function dlgHtml(){const d=UI.dlg;return`<div class='ov dlgov'><div class='pnl dlg'><h3>${d.h}</h3>${d.html||''}${d.chk.map((c,i)=>`<label class='dchk${c.dis?' dis':''}'><input type='checkbox' data-dc='${i}' ${c.on&&!c.dis?'checked':''} ${c.dis?'disabled':''}><span><b>${c.l}</b>${c.note?`<small>${c.note}</small>`:''}</span></label>`).join('')}<div class='col'>${d.btn.map((b,i)=>`<button class='${b.cls||''}' data-a='dlg' data-i='${i}'>${b.l}</button>`).join('')}</div>${msg?`<p class='msg'>${esc(msg)}</p>`:''}</div></div>`}
document.addEventListener('change',e=>{const i=e.target.dataset&&e.target.dataset.dc;if(i!=null&&UI.dlg)UI.dlg.chk[+i].on=e.target.checked?1:0});
const A7={
 qr:()=>{if(window.SYNC)SYNC.open();return 0},
 qrsnd:()=>{if(window.SYNC)SYNC.show();return 0},qrx:()=>{if(window.SYNC)SYNC.scan();return 0},vleave:()=>{if(window.SYNC)SYNC.leave();return 0},
 tab:(a,d)=>{tab=d.v},
 undo:()=>{const g=G();if(!g)return;
  /* Eine gezogene, noch nicht bewertete Linie verschwindet zuerst allein */
  if(pend.sv||(pend.act=='A'&&pend.x)){msg='Rückgängig: Die gezogene Linie ('+(pend.sv?'Aufschlag':'Angriff')+') ist verworfen.';pend={};return}
  const n=g.hist.length;if(!n){msg='Es gibt keine Aktion, die rückgängig gemacht werden kann.';pend={};return}
  const what=undoName(g);undo();pend={};const L=sw()?'A':'H';msg='Rückgängig: '+what+'. Stand '+g.sc[L]+':'+g.sc[opp(L)]+'.'},
 pt:(a,d,g)=>{if(!g||g.done)return;snap(g);g.ev.push({t:Date.now(),k:d.v,pl:0,act:'P',res:'',z:0,to:0,s:g.srv,r:g.rot[d.v],set:g.set,pt:d.v});award(g,d.v);pend={};chkSet(g)},
 to:(a,d,g)=>{if(!g||g.done)return;if(g.to[d.v]<2){setTimeoutUsed(g,d.v);toOpen(g,d.v)}else msg='Beide Auszeiten dieses Satzes sind bereits genommen.'},toclose:()=>{toClose()},
 sub:()=>{UI.sub=UI.sub?0:1},set:(a,d)=>{UI[d.key]=d.v},
 tnew:()=>{const n={id:uid(),name:'Neues Team',own:0,players:[]};S.teams.push(n);UI.ed=n.id},
 tdel:(a,d)=>{askDelTeam(d.t||UI.ed)},
 padd:(a,d)=>{const t=T(d.t)||T(UI.ed);if(t)t.players.push({n:(Math.max(0,...t.players.map(p=>p.n))||0)+1,name:'',pos:'AA'})},
 /* Schnellanlage: alle Trikotnummern in einem Feld, Namen koennen spaeter folgen */
 qkadd:(a,d)=>{const t=T(d.t);if(!t)return;const nums=f=>[...new Set((($('#qk'+f+'_'+d.k)||{}).value||'').match(/\d+/g)||[])].map(Number).filter(n=>n>0&&n<1000),all=nums('n'),lib=nums('l'),zsp=nums('s');
  for(const n of[...lib,...zsp])if(!all.includes(n))all.push(n);
  if(!all.length){msg='Bitte Trikotnummern eingeben, zum Beispiel 1, 3, 5, 7.';return}
  let neu=0;for(const n of all){let p=t.players.find(x=>x.n==n);const pos=lib.includes(n)?'L':zsp.includes(n)?'S':'';
   if(!p){p={n,name:'',pos:pos||'AA'};t.players.push(p);neu++}else if(pos)p.pos=pos;else continue;if(pos)libSync(t,p)}
  msg=neu+(neu==1?' Spielerin':' Spielerinnen')+' angelegt.'+(all.length>neu?' Schon im Kader: '+(all.length-neu)+'.':'')+(t.players.filter(p=>p.pos=='L').length>2?' Mehr als 2 Libero eingetragen (erlaubt sind 2).':'')},
 pdel:(a,d)=>{const t=T(d.t)||T(UI.ed),p=t&&t.players[+d.v];if(!p)return;if(inGames(t,p.n))msg='#'+p.n+' kommt in gespeicherten Spielen vor und bleibt im Kader.';else t.players.splice(+d.v,1)},
 pick:(a,d)=>{const pk=UI.pk,n=+d.n;if(pk&&pk.key==d.key&&pk.from=='s')place(d.key,n,pk.z);else UI.pk=pk&&pk.key==d.key&&pk.n==n&&pk.from=='b'?null:{key:d.key,n,from:'b'}},
 slot:(a,d)=>{const pk=UI.pk,z=+d.z,n=UI.su[d.key][z];
  if(pk&&pk.key==d.key){if(pk.from=='s'&&pk.z==z){UI.su[d.key][z]=0;UI.pk=null}else place(d.key,pk.n,z)}else if(n)UI.pk={key:d.key,n,from:'s',z}},
 benchdrop:(a,d)=>{const pk=UI.pk;if(!pk||pk.key!=d.key||pk.from=='b')return;if(pk.from=='s')UI.su[d.key][pk.z]=0;else suUnlib(UI.su,d.key=='lh'?'H':'A',pk.ph);UI.pk=null},
 qadd:(a,d)=>{const t=T(d.k=='H'?UI.su.h:UI.su.a),n=Math.floor(+$('#qn_'+d.k).value),nm=$('#qm_'+d.k).value||'N.N.';if(n>0&&t&&!t.players.some(p=>p.n==n))t.players.push({n,name:nm,pos:'AA'});else msg='Nummer fehlt oder ist schon vergeben.'},
 qa:(a,d,g)=>{qAns(g,d.v)},pp:(a,d)=>{if(pend.sv)pend.rl=+d.n;else pend.pl=+d.n},bpick:(a,d)=>{UI.bp=UI.bp&&UI.bp.n==+d.n&&UI.bp.k==d.k?null:{k:d.k,n:+d.n}},
 open:(a,d)=>{S.cur=d.v;tab='live';pend={}},gdel:(a,d)=>{askDelSet(d.v)},
 dlg:(a,d)=>{const x=UI.dlg,b=x&&x.btn[+d.i];if(!b)return;if(b.keep){b.fn(x.chk);return 0}UI.dlg=null;if(b.fn)return b.fn(x.chk)},
 cf:(a,d)=>{UI.gp=0;d.v=='games'?askDelAll():askDefaults()},
 res:(a,d,g)=>{if(!g){return}resolve(g,d.v)},
 dflx:()=>{delete pend.dl;delete pend.d;delete pend.dz},
 cancel:()=>{pend={}},
 sfault:(a,d,g)=>{if(g.done)return;snap(g);core(g,g.srv,g.lu[g.srv][1],'S','=',0,{},{aw:1});pend={};chkSet(g)},
 sidesw:(a,d,g)=>{if(g&&!g.done){g.q=(g.q||[]).concat([{t:'side',k:'H',man:1}])}},
 hl:(a,d)=>{UI.hl=d.v},optv:(a,d)=>{opt()[d.o]=isNaN(+d.v)?d.v:+d.v},prof:(a,d)=>{setProf(d.v)},wz:()=>{const u=tab=='setup'&&UI.su;if(u){const k=S.teams.find(t=>t.own&&t.id==u.a)?'A':'H',id=k=='H'?u.h:u.a,two=u.s2&&u.s2[k];wzOpen(id,two?'62':'51')}else wzOpen()},wzm:(a,d)=>{UI.wz.m=d.v;UI.wz.r=0},wzx:()=>{UI.wz=null},wzn:(a,d)=>{const r=UI.wz.r+ +d.v;if(r>(UI.wz.m=='62'?2:5)||r<0){UI.wz=null}else UI.wz.r=r},
 wzr:()=>{const w=UI.wz,tm=w.t&&T(w.t);if(tm){if(tm[rfKey(w.m)])delete tm[rfKey(w.m)][w.r];if(tm.rfn&&tm.rfn[w.m])delete tm.rfn[w.m][w.r]}else{const key=w.m=='62'?'rfd62':'rfd';if(S[key])delete S[key][w.r]}},wzclr:()=>{S.teams.forEach(t=>{delete t.rf;delete t.rf62;delete t.rfn});msg='Alle Team-Anpassungen gelöscht, der Standard gilt wieder.'},
 wzcp:()=>{const t=T(UI.wz.t);if(!t)return;for(const[f,key]of[['rf','rfd'],['rf62','rfd62']])for(const r in t[f]||{}){S[key]=S[key]||{};S[key][r]=Object.assign({},S[key][r],t[f][r])}msg='Positionen von '+t.name+' als Standard übernommen.'},
 hp:()=>{UI.hp=!UI.hp},
 tempo:(a,d)=>{pend.tp=d.v},nbl:(a,d)=>{pend.nb=pend.nb===+d.v?undefined:+d.v},call:(a,d)=>{pend.call=pend.call==d.v?undefined:d.v},
 pmo:(a,d)=>{UI.sub=0;UI.pm={k:d.k,n:+d.n}},pmx:()=>{UI.pm=null},pmfq:()=>{UI.pm=Object.assign({},UI.pm,{fix:1})},pmback:()=>{UI.pm=Object.assign({},UI.pm,{fix:0})},pmfix:(a,d,g)=>{const o=UI.pm;UI.pm=null;if(o&&g&&!g.done)askFix(g,o.k,o.n,+d.n)},pmdo:(a,d,g)=>{const o=UI.pm;UI.pm=null;if(!o)return;moveIn(g,o.k,+d.n,o.n);const q=g.q&&g.q[0];
  /* Die Spielerin wurde ausdruecklich aus der Liste gewaehlt: nur bei Regelverstoss nachfragen. Rueckgaengig bleibt */
  if(q&&q.t=='sub'&&q.inn==+d.n){const c=subCheck(g,q.k,q.out,q.inn);if(!c.warn&&!c.err){g.hint='';qAns(g,'1');g.hint='Wechsel: #'+q.inn+' für #'+q.out+'.'+(g.hint?' '+g.hint:'')}}},
 lpo:(a,d)=>{UI.lpp={k:d.k};UI.pk=null},lpx0:()=>{UI.lpp=null},
 lpt:(a,d)=>{const i=+d.i,both=d.f=='sb';lpEdit(P=>{const l=P[both?'sa':d.f],j=l.indexOf(i);if(j>=0)l.splice(j,1);else l.push(i);if(both)P.sd=l.slice()})},
 lpgo:(a,d,g)=>{if(!g||g.done)return;libAct(g,UI.lpp.k,d.op,+d.n,+d.z);if(msg||(g.q&&g.q.length))UI.lpp=null},
 lpx:(a,d,g)=>{const k=UI.lpp.k,n=+d.n;if(libsOf(g,k).filter(x=>x!=n&&!libGone(g,k,x)).length){libLose(g,k,n,0);UI.lpp.re=0}else UI.lpp.re=n},
 lpre:(a,d,g)=>{const k=UI.lpp.k;if(UI.lpp.re){libLose(g,k,UI.lpp.re,+d.n);UI.lpp.re=0}},
 sec:(a,d,g)=>{if(g)setEnd(g)},sex:(a,d,g)=>{UI.se=null;undo()},
 rotu:(a,d)=>{const u=UI.su,key=d.k=='H'?'lh':'la',o=u[key].slice(),n=o.slice(),f=+d.v>0;const nx={2:1,1:6,6:5,5:4,4:3,3:2};for(let z=1;z<=6;z++){if(f)n[nx[z]]=o[z];else n[z]=o[nx[z]]}u[key]=n},
 ty:(a,d)=>{if(d.c=='S'){UI.sty=d.v;if(pend.sv&&pend.x)pend.x.ty=d.v}else{UI.aty=d.v;if(pend.act=='A'&&pend.x)pend.x.ty=d.v}},
 cpo:(a,d)=>{UI.cp=UI.cp==d.v?null:d.v},tcol:(a,d)=>{const t=T(d.t);if(t)t[d.w=='l'?'lcol':'col']={c:d.c,s:1};UI.cp=null},
 gp:()=>{UI.gp=!UI.gp;msg=''},hand:(a,d)=>{S.dev=Object.assign({},S.dev,{hand:d.v})},setx:()=>{dl(fstem()+'_Einstellungen.json',JSON.stringify({app:'alliscout',kind:'einstellungen',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{}},null,1));return 0},
 rot:(a,d,g)=>{if(!g||g.done)return;rotBy(g,d.k,+d.v);pend={}},
 srvsu:(a,d)=>{UI.su.srv=d.k},srvsw:(a,d,g)=>{if(!g||g.done)return;setSrv(g,opp(g.srv));pend={}},
 rfres:(a,d,g)=>{const tm=teamOf(g,d.k),q=rcv(g,d.k);if(tm[rfKey(q.m)])delete tm[rfKey(q.m)][q.r];if(tm.rfn&&tm.rfn[q.m])delete tm.rfn[q.m][q.r];msg='Annahme-Aufstellung zurückgesetzt (Läufer '+lno(q.r)+').'},
 rfname:()=>{const u=UI.rfl,tm=u&&T(u.t);if(!tm)return;setNamePos(tm,u.m,u.r,u.key,u.v);setTeamPos(tm,u.m,u.r,u.z,u.old);UI.rfl=null;msg='Gilt jetzt nur für '+u.nm+'. Andere an dieser Stelle behalten die bisherige Position.'},
 swap:()=>{UI.su.sw=UI.su.sw?0:1},
 star:(a,d)=>{const u=UI.su;u.zm=u.zm||{};u.zm[d.sk=='sh'?'H':'A']=+d.n},
 zans:(a,d)=>{const u=UI.su,q=u.zq;if(!q)return;u.zok[d.k]=q.sig;u.zm=u.zm||{};u.zm[d.k]=+d.n;u.zq=null},
 start0:()=>{const u=UI.su;autoZ(u);const m=n=>new Set(n.slice(1)).size<6||n.slice(1).includes(0);
  if(u.h==u.a)msg='Heim und Gast müssen verschieden sein.';else if(m(u.lh)||m(u.la))msg='Aufstellung unvollständig oder doppelt.';else if(!u.sh||!u.sa)msg='Bitte die Zuspielerin markieren (Z).';else if(libInSix(u))msg='Ein Libero steht in der Startsechs. Bitte auf das Feld „L“ setzen.';
  else{const n=mkGame(u.h,u.a,+u.set,u.srv,u.lh.slice(),u.la.slice(),u.sh,u.sa);n.m=u.m||n.id;const pv=u.m&&S.games.find(x=>(x.m||x.id)==u.m);n.fmt=pv?{...fmtOf(pv)}:{w:+opt().win,p:+opt().p,tb:15};n.t0=Date.now();n.sw=u.sw?1:0;n.slu={H:u.lh.slice(),A:u.la.slice()};n.sst={H:u.sh,A:u.sa};n.s2={};['H','A'].forEach(k=>{if(u.s2&&u.s2[k]&&(k=='H'?u.lh:u.la).includes(u.s2[k]))n.s2[k]=u.s2[k]});n.libs={};n.lp={};n.lpick={};for(const k of['H','A']){const P=suPlan(u,k),arr=n.lu[k],lost=(u.lo&&u.lo[k])||[],libs=libNs(P).filter(x=>!lost.includes(x));
   suT(u,k).players.forEach(p=>{if(p.pos=='L'&&libs.length<2&&!libs.includes(p.n)&&!arr.includes(p.n)&&!lost.includes(p.n))libs.push(p.n)});
   n.libs[k]=libs.slice(0,2);n.lp[k]={a:P.a,d:P.d,sa:P.sa.slice(),sd:P.sd.slice(),on:P.on};n.lpick[k]=P.a||P.d||0}
   if(u.lo&&Object.keys(u.lo).length)n.lout=Object.assign({},u.lo);n.opt=Object.assign({},opt());n.jr=[];n.ini=JSON.parse(JSON.stringify({libs:n.libs,lp:n.lp,lpick:n.lpick,sw:n.sw,lout:n.lout||null}));UI.su=null;UI.pk=null;S.games.forEach(x=>{if((x.m||x.id)==n.m)delete x.end});snap(n);libFix(n,true);S.games.push(n);S.cur=n.id;tab='live';pend={}}},
 start:(a,d)=>{const u=UI.su;autoZ(u);const bad=u.h==u.a||[u.lh,u.la].some(l=>new Set(l.slice(1)).size<6||l.slice(1).includes(0))||!u.sh||!u.sa||libInSix(u);
  if(bad){return A7.start0(a,d)}
  const ls=[];['H','A'].forEach(k=>{const s2=u.s2&&u.s2[k];if(!s2)return;const L=k=='H'?u.lh:u.la,t=T(k=='H'?u.h:u.a),z1=L.indexOf(k=='H'?u.sh:u.sa),z2=L.indexOf(s2),nm=n=>'#'+n+' '+((t.players.find(p=>p.n==n)||{}).name||'');
   if(z2<1)ls.push(`${t.name}: ${nm(s2)} steht nicht auf dem Feld. Es wird als 5-1 mit ${nm(k=='H'?u.sh:u.sa)} gespielt, ${nm(s2)} kann später eingewechselt werden.`);
   else if(Math.abs(z1-z2)!=3)ls.push(`${t.name}: ${nm(k=='H'?u.sh:u.sa)} und ${nm(s2)} stehen nicht gegenüber. Ein 6-2 braucht genau drei Positionen Abstand, es wird als 5-1 mit ${nm(k=='H'?u.sh:u.sa)} gespielt.`);
   else ls.push(`${t.name}: 6-2 mit ${nm(k=='H'?u.sh:u.sa)} und ${nm(s2)}. Zugespielt wird jeweils von der Hinterfeld-Zuspielerin, die vordere spielt Diagonal.`)});
  ['H','A'].forEach(k=>{const t=suT(u,k),P=suPlan(u,k);suArr(u,k).slice(1).forEach(n=>{const p=t.players.find(p=>p.n==n);if(p&&p.pos=='L')ls.push(`${t.name}: #${n} ${p.name} ist im Kader als Libero geführt, steht aber in der Startsechs und spielt diesen Satz als Feldspielerin.`)});
   if(P.on&&((P.a&&!P.sa.length)||(P.d&&!P.sd.length)))ls.push(`${t.name}: Für den Libero ist keine Spielerin zum Ersetzen gewählt, er wird dann nicht automatisch eingewechselt.`)});
  const run=u.m&&S.games.find(x=>(x.m||x.id)==u.m&&x.set==+u.set);if(run)ls.push(`Satz ${u.set} dieses Spiels gibt es schon (${run.sc.H}:${run.sc.A}). Er würde ein zweites Mal angelegt. Zum Weitererfassen unten bei „Sätze dieses Spiels“ auf „Öffnen“ tippen.`);
  askStart(u,ls)},
 tsw:()=>{const u=UI.su,sw=(o,a,b)=>{const t=o[a];o[a]=o[b];o[b]=t};sw(u,'h','a');sw(u,'lh','la');sw(u,'sh','sa');u.zm=u.zm||{};sw(u.zm,'H','A');u.s2=u.s2||{};sw(u.s2,'H','A');u.lp=u.lp||{};sw(u.lp,'H','A');u.lo=u.lo||{};sw(u.lo,'H','A');UI.pk=null;u.srv=u.srv=='H'?'A':'H';u.m=0;u.setM=0;u.zq=null;u.zok={}},
 clr:()=>{const u=UI.su;u.lh=[0,0,0,0,0,0,0];u.la=[0,0,0,0,0,0,0];u.sh=0;u.sa=0;u.zm={};u.zok={};u.zq=null;for(const k of['H','A']){const P=suPlan(u,k);P.a=P.d=0}UI.pk=null},
 lslot:(a,d)=>{const u=UI.su,k=d.k,ph=d.ph,pk=UI.pk,P=suPlan(u,k);
  if(pk&&pk.key==suKey(k)){if(pk.from=='l'&&pk.ph==ph)suUnlib(u,k,ph);else suLib(u,k,ph,pk.n);UI.pk=null}
  else if(P[ph])UI.pk={key:suKey(k),n:P[ph],from:'l',ph};else msg='Erst eine Spielerin antippen oder auf das L-Feld ziehen.'},
 texp:(a,d)=>{const t=T(d.t);if(t){dl(kaderName(t),teamJson(t))}return 0},
 zipx:(a,d,g)=>{const base=matchBase(g),ids=setsOf(g).map(x=>x.id);
  dl(base+'.zip',mkZip([{name:base+'.dvw',data:winBytes(dvwG(g))},{name:base+'.json',data:matchJson(g)},{name:base+'.csv',data:csv(aggG(g))},{name:base+'_Statistikbogen.html',data:sheetHtml(g)},...['h','a'].map(k=>T(g[k])).filter(Boolean).map(t=>({name:kaderName(t,g),data:teamJson(t)}))])).then(ok=>ok&&markSaved(ids));return 0},
 bogen:(a,d,g)=>{dl(matchBase(g)+'_Statistikbogen.html',sheetHtml(g));return 0},
 print:(a,d,g)=>{UI.out={kind:'rep'};render();const old=document.title,back=()=>{document.title=old};
  /* Der Seitentitel wird zum Dateinamen beim Sichern als PDF */
  setTimeout(()=>{document.title=matchBase(g)+'_Statistikbogen';if(nativeApp()){nativePrint(document.title).then(back);return}addEventListener('afterprint',back,{once:true});setTimeout(back,60000);window.print()},300);return 0},
 dvw:(a,d,g)=>{dl(matchBase(g)+'.dvw',winBytes(dvwG(g)));return 0},gjson:(a,d,g)=>{const ids=setsOf(g).map(x=>x.id);dl(matchBase(g)+'.json',matchJson(g)).then(ok=>ok&&markSaved(ids));return 0},csv:(a,d,g)=>{dl(matchBase(g)+'.csv',csv(aggG(g)));return 0},
 rsv:()=>{dl(fstem()+'_Kader_alle.json',JSON.stringify({app:'alliscout',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:S.teams},null,1));return 0},
};
/* Jede Schaltflaeche laeuft hier durch. Ein Rueckgabewert 0 heisst: nichts speichern und neu zeichnen */
const KEEPMSG=['cancel','rfres','star','dlg'];
function act(a,d){/* Wer die Übung verlässt, bekommt zuerst seine eigenen Daten zurück */
 if(UI.tut&&(a=='tab'||a=='qr'||a=='tutgo'))tutEnd();
 if(UI.peek&&(a=='tab'&&d.v!='stats'&&d.v!='exp'||a=='qr'||a=='hnew'))peekEnd();
 if(a=='tab'){toClose();UI.pm=UI.lpp=null;UI.pk=null;UI.bp=null;UI.sub=0;UI.kor=null;UI.dlg=null}
 const h=A7[a];if(!h)return;const g=G();
 if(!KEEPMSG.includes(a))msg='';if(a!='rfname')UI.rfl=null;
 if(UI.kor&&g&&g.id==UI.kor.id&&(a=='pt'||a=='rot'||a=='srvsw'))UI.kor.undo.push(JSON.stringify(g));
 const r=h(a,d,g);if(r!==0){save();render()}}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.dev){S.dev=Object.assign({},S.dev,{[t.dataset.dev]:t.checked?1:0});save();render()}else if(t.dataset&&t.dataset.opt){opt()[t.dataset.opt]=t.checked?1:0;save();render()}else if(t.dataset&&t.dataset.optn){opt()[t.dataset.optn]=+t.value;save();render()}else if(t.dataset&&t.dataset.fmt!=null){const[w,p]=t.value.split('-');opt().win=+w;opt().p=+p;save();render()}});
function vBoard7(g){return`<div class='sb2' style='margin:8px'><div class='side'>${esc(teamName(g,'H'))}</div><div class='sc'>${g.sc.H}</div><div class='mid1'>Satz ${g.set} · Läufer ${lno(g.rot.H)}:${lno(g.rot.A)}</div><div class='sc'>${g.sc.A}</div><div class='side'>${esc(teamName(g,'A'))}</div></div>`}
function vTick7(g){return`<div class='tick' style='flex-wrap:wrap;margin:0 8px'>${g.ev.slice(-6).map(e=>`<span style='border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px'>${new Date(e.t).toTimeString().slice(0,8)} ${esc(lab7(g,e))}</span>`).join('')}</div>`}
let lastTab7=null;
function render(){if(!VIEW&&tab=='stats'&&lastTab7!='stats'){UI.sv='heat';if(!UI.vg)UI.stT='A'}if(tab!='stats')UI.vg=null;if(tab=='home'||tab=='setup'||tab=='live'||tab=='teams')UI.an=0;lastTab7=tab;const g=G(),tabs=[['home','Start','home'],['teams','Teams','teams'],['setup','Spiel-Setup','setup','Setup'],['live','Spiel-Erfassung','capture','Erfassen'],['stats','Statistik','stats'],['exp','Export','export']].filter(([k])=>!UI.an||k=='home'||k=='stats'||(k=='exp'&&!UI.vg));
 $('#tabs').innerHTML=VIEW?'':tabs.map(([k,l,i,s])=>`<button data-a='tab' data-v='${k}' class='${tab==k||(k=='home'&&tab=='learn')?'on':''}' title='${l}'>${ic(i)}<span class='navl'>${l}</span><span class='navs'>${s||l}</span></button>`).join('');
 $('#hb').innerHTML=ic('help');$('#gb').innerHTML=ic('gear');$('#ver').textContent=APP_VER;
 /* Zeichenflaechen sofort freigeben, sonst laeuft der Canvas-Speicher auf iPad/iPhone voll */
 document.querySelectorAll('#v canvas').forEach(c=>{c.width=0;c.height=0});
 const tc=VIEW?'':tutCard();
 const spot=e=>e.className+'|'+(((e.closest('.pnl')||e).querySelector('h3')||{}).firstChild||{}).textContent,sc={};
 document.querySelectorAll('#v .pnl,#v .klist,#v .hbody').forEach(e=>{if(e.scrollTop)sc[spot(e)]=e.scrollTop});
 $('#v').innerHTML=(VIEW?(g?(window.SYNC?SYNC.bar():'')+vBoard7(g)+vTick7(g)+vStats():"<div class='pad'>Warte auf Daten vom Erfassungsgerät …</div>"):(tc+({home:vHome,learn:vLearn,teams:vTeams,setup:vSetupX,live:vLive,stats:vStats,exp:vExp})[tab]()))+overlays();if(UI.peek&&!VIEW)$('#v').insertAdjacentHTML('afterbegin',peekBar());
 document.querySelectorAll('#v .pnl,#v .klist,#v .hbody').forEach(e=>{const y=sc[spot(e)];if(y)e.scrollTop=y});
 if(UI.tut)tutMarks();if(tab=='learn'&&UI.dr)drBind();document.querySelectorAll('.tick').forEach(e=>e.scrollLeft=e.scrollWidth);wake(!VIEW&&tab=='live');
 if(tab=='stats'||VIEW||UI.toh)heat();vidMount();if(tab=='live'&&!VIEW)bindOv();document.querySelectorAll('#v .bench').forEach(b=>b.classList.toggle('scrolls',b.scrollHeight>b.clientHeight+4));if(UI.wz)bindWz();if(tab=='teams')bindSwipe()}
/* Tippen neben ein Fenster schliesst es. Eine angefangene Korrektur bleibt offen */
document.addEventListener('click',e=>{const c=e.target.classList;if(!c||!c.contains('ov'))return;
 if(c.contains('dlgov')){UI.dlg=null;UI.dest='';render()}
 else if(c.contains('tohov'))toClose(1);
 else if(c.contains('korov')){const o=UI.kor;if(o&&!o.ed&&!o.sub&&!o.start){korClose();save();render()}}
 else if(UI.hp||UI.gp||UI.brief||UI.pm||UI.lpp||UI.sub){UI.hp=UI.gp=UI.sub=0;UI.pm=UI.lpp=null;UI.brief=null;render()}});
/* Bildschirm während der Erfassung anlassen (wo der Browser es kann) */
let _wl=null,_wlw=false;function wake(on){_wlw=on;try{if(on&&!_wl&&navigator.wakeLock&&!document.hidden){_wl=1;navigator.wakeLock.request('screen').then(l=>{_wl=l;l.addEventListener('release',()=>{_wl=null});if(!_wlw)l.release()}).catch(()=>{_wl=null})}else if(!on&&_wl&&_wl.release){_wl.release();_wl=null}}catch(e){_wl=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake(_wlw)});

/* Was nimmt Rueckgaengig gleich zurueck? Aus dem letzten Sicherungsstand abgelesen */
function undoName(g){const s=JSON.parse(g.hist[g.hist.length-1]),ev=g.ev.slice(s.ne),jr=s.nj!=null?(g.jr||[]).slice(s.nj):[],
  e=ev.find(x=>x.act=='R')||ev.find(x=>x.act=='A')||ev.find(x=>x.act!='E')||ev[0];
 if(e)return e.act=='P'?'Punkt für '+esc(teamOf(g,e.k).name)+' entfernt':`${AL7[e.act]||e.act} „${e.res}“ von #${e.pl} ${esc(pn(g,e.k,e.pl))} entfernt`;
 return jr.length?jText(g,jr[jr.length-1])+' zurückgenommen':'Letzte Änderung zurückgenommen'}
