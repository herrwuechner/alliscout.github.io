/* AlliScout · Spiele starten, beenden, loeschen, laden */
/* ================= Spiele starten, beenden, loeschen ================= */
const setLine=m=>`Sätze ${m.wH}:${m.wA}${m.ss.length?' ('+m.ss.map(x=>x.sc.H+':'+x.sc.A).join(', ')+')':''}`;
const matchName=m=>esc(tnm(m.h))+' – '+esc(tnm(m.a));
const matchOf=id=>matchList().find(x=>x.id==id);
const saveBtn=fn=>({l:ic('export')+'Vorher als Datei sichern',keep:1,fn});

function askStart(u,ls){const pv=u.m&&S.games.find(x=>(x.m||x.id)==u.m),f=pv?fmtOf(pv):{w:+opt().win,p:+opt().p,tb:15},lim=+u.set==maxSets(f)?f.tb:f.p;
 const side=k=>{const t=suT(u,k),arr=suArr(u,k),st=k=='H'?u.sh:u.sa,libs=libNs(suPlan(u,k)),nm=n=>pName(t,n);
  return`<div class='slu'><b>${esc(t.name)}${u.srv==k?' · schlägt auf':''}</b><div>${[4,3,2,5,6,1].map(z=>`<span>${nm(arr[z])}${arr[z]==st?' <em>Z</em>':''}</span>`).join('')}</div><small>Libero: ${libs.length?libs.map(nm).join(', '):'keiner'}</small></div>`};
 const other=matchList().filter(m=>!m.done&&m.id!=u.m);
 confirmDlg(u.m?`Satz ${u.set} starten?`:'Spiel starten?',`<p><b>${esc(suT(u,'H').name)} – ${esc(suT(u,'A').name)}</b><br><span class='fine'>${dstr(Date.now())} · Satz ${u.set} bis ${lim} · Best of ${2*f.w-1}</span></p>${side('H')}${side('A')}${ls.map(s=>`<p class='warnbox'>${esc(s)}</p>`).join('')}`,
  u.m?`Satz ${u.set} starten`:'Spiel starten',c=>{if(c[0]&&c[0].on)other.forEach(m=>endMatch(m.id));A7.start0()},
  {no:'Zurück zum Setup',chk:other.length?[{l:other.length>1?`${other.length} noch laufende Spiele dabei beenden`:`Laufendes Spiel ${matchName(other[0])} dabei beenden`,on:1,note:other.map(m=>dstr(m.t)+' · '+setLine(m)).join(' | ')}]:[]})}

function endMatch(id){const m=matchOf(id);if(!m)return;const t=Date.now();m.ss.forEach(x=>{const saved=isSaved([x]);x.end=t;x.q=[];if(!(m.decided&&saved))x.upd=t})}
function askEnd(id){const m=matchOf(id);if(!m)return;const saved=isSaved(m.ss);
 confirmDlg('Spiel beenden?',`<p><b>${matchName(m)}</b><br>${setLine(m)}</p><p class='fine'>${m.decided?'':`Noch hat keine Mannschaft ${fmtOf(m.ss[0]).w} Gewinnsätze. `}Danach ist keine Erfassung mehr möglich. Über „Wieder öffnen“ geht es bei Bedarf weiter.</p>`,'Ja, Spiel beenden',()=>{
  endMatch(id);pend={};UI.se=null;UI.su=null;UI.kor=null;if(tab!='home'){tab='stats';UI.vg=null}msg='Spiel beendet: '+matchName(m).replace(/&amp;/g,'&')+', '+setLine(m)+'.'+(isSaved(matchOf(id).ss)?'':' Noch nicht gesichert.')},
  {more:saved?[]:[saveBtn(()=>{shareMatch(m.ss[m.ss.length-1])})]})}
function askReopen(id){const m=matchOf(id);if(!m)return;
 confirmDlg('Spiel wieder öffnen?',`<p><b>${matchName(m)}</b><br>${setLine(m)}</p><p class='fine'>Danach kannst du weiter erfassen.</p>`,'Ja, wieder öffnen',()=>{
  m.ss.forEach(x=>{delete x.end;x.upd=Date.now()});pend={};UI.su=null;UI.an=0;const o=m.ss.find(x=>!x.done),l=m.ss[m.ss.length-1];S.cur=(o||l).id;if(o)tab='live';else if(!m.decided)setEnd(l);else tab='stats'})}

/* Spiel loeschen: auf Wunsch gehen die Kader (mit den Namen) mit */
function askDelMatch(id){const m=matchOf(id);if(!m)return;const ids=[...new Set([m.h,m.a])].filter(T),saved=isSaved(m.ss);
 const chk=ids.map(t=>{const tm=T(t),used=S.games.some(g=>(g.m||g.id)!=id&&(g.h==t||g.a==t)),mine=tm.own&&!tm.test;
  return{id:t,l:`Auch den Kader „${esc(tm.name)}“ löschen (${tm.players.length} Spielerinnen)`,on:!used&&!mine?1:0,dis:used?1:0,note:used?'wird noch in anderen Spielen gebraucht und bleibt':mine?'das eigene Team':''}});
 confirmDlg('Spiel löschen?',`<p><b>${matchName(m)}</b><br>${dstr(m.t)} · ${setLine(m)}</p><p class='${saved?'fine':'warnbox'}'>${saved?'Das Spiel ist als Datei gesichert.':'Das Spiel ist <b>noch nicht gesichert</b>.'} Das Löschen lässt sich nicht rückgängig machen.</p><p class='fine'>Bereits gespeicherte Dateien bleiben erhalten (Dateien-App, Downloads).</p>`,'Ja, Spiel löschen',c=>{
  const drop=c.filter(x=>x.on&&!x.dis).map(x=>x.id),names=drop.map(t=>T(t).name);S.games=S.games.filter(x=>(x.m||x.id)!=id);dropTeams(drop);afterDelete();
  msg='Spiel gelöscht.'+(names.length?' Kader ebenfalls gelöscht: '+names.join(', ')+'.':' Die Kader stehen weiter unter „Teams“.')},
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
  const drop=[].concat(...c.filter(x=>x.on).map(x=>x.ids));S.games=[];dropTeams(drop);afterDelete();UI.an=0;tab='home';msg='Alle Spiele gelöscht.'+(drop.length?' '+drop.length+' Kader ebenfalls gelöscht.':' Die Kader bleiben erhalten.')},
  {bad:1,chk,more:[saveBtn(()=>{A7.hbak()})]})}
function askDefaults(){confirmDlg('Alle Einstellungen zurücksetzen?',`<p>Zurückgesetzt werden: Profil, alle Erfassungs-Schalter, die Tribünen-Ansicht, Spielformat, Dauer der Heatmaps in der Auszeit, der Annahme-Standard (auch je Team und Spielerin) und die gemerkten Libero-Pläne.</p><p class='fine'>Teams, Kader, Trikotfarben und Spiele bleiben erhalten.</p>`,'Ja, zurücksetzen',()=>{
  delete S.opt;delete S.dev;delete S.rfd;delete S.rfd62;S.teams.forEach(t=>{delete t.rf;delete t.rf62;delete t.rfn;delete t.lp});opt();UI.sty='F';UI.aty='h';UI.rfl=null;msg='Alle Einstellungen sind auf den Standard zurückgesetzt.'},{bad:1,more:[saveBtn(()=>{A7.hbak()})]})}
function askDelTeam(id){const t=T(id);if(!t)return;const used=matchList().filter(m=>m.h==id||m.a==id);
 if(used.length){dialog('Kader wird noch gebraucht',`<p><b>${esc(t.name)}</b> kommt in diesen Spielen vor:</p><ul>${used.map(m=>`<li>${dstr(m.t)} · ${matchName(m)}</li>`).join('')}</ul><p class='fine'>Beim Löschen eines Spiels kannst du auch den Kader löschen.</p>`,[{l:'Verstanden',cls:'on'}]);return}
 confirmDlg('Kader löschen?',`<p><b>${esc(t.name)}</b> mit ${t.players.length} Spielerinnen (Namen, Nummern, Positionen) wird von diesem Gerät gelöscht.</p>`,'Ja, Kader löschen',()=>{dropTeams([id]);UI.su=null},{bad:1,more:[{l:ic('export')+'Vorher Kader als Datei sichern',keep:1,fn:()=>{A7.texp(null,{t:id})}}]})}

/* ---------- Dateien laden: erst zeigen, was passiert ---------- */
function askImport(txt){const n=matchList().length;
 dialog('Spiel laden',`<p>In der App ${n>1?'sind':'ist'} schon ${n} Spiel(e) gespeichert. Was soll damit passieren?</p>`,
  [{l:'Behalten und die Datei hinzufügen',cls:'on',go:1,fn:()=>{importR(txt,'keep');return 0}},{l:'Alte Spiele löschen, nur die neue Datei verwenden',cls:'bad',fn:c=>{importR(txt,'del',c[0].on);return 0}},{l:'Abbrechen',fn:()=>{UI.dest='';msg='Import abgebrochen.'}}],
  [{l:'Beim Löschen auch die alten Gegner-Kader entfernen',on:1}])}
function askRoster(txt,hit){dialog('Kader ersetzen?',`<p>Schon vorhanden: <b>${hit.map(t=>esc(t.name)).join(', ')}</b></p><p class='fine'>„Ersetzen“ übernimmt den Kader aus der Datei. Wer schon Aktionen in gespeicherten Spielen hat, bleibt in jedem Fall erhalten.</p>`,
  [{l:'Kader ersetzen',cls:'on',go:1,fn:()=>{importR(txt,'repl');return 0}},{l:'Nur neue Spielerinnen ergänzen',fn:()=>{importR(txt,'merge');return 0}},{l:'Abbrechen',fn:()=>{UI.dest='';msg='Import abgebrochen.'}}])}
function askBackup(txt,note){let j;try{j=JSON.parse(txt)}catch(e){msg='Import nicht möglich: Die Datei ist beschädigt oder keine AlliScout-Datei.';render();return}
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
