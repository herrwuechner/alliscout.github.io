/* AlliScout · Libero, Wechsel, Zuspielerin, Grundaktionen */
/* ---------- Regeln: Libero (FIVB-Regel 19), Wechsel, Zuspielerin ---------- */
const posOf=(g,k,n)=>((teamOf(g,k).players.find(p=>p.n==n))||{}).pos;
const isBack=z=>z==1||z==5||z==6;
/* Zone der Zuspielerin, auch wenn gerade der Libero fuer sie auf dem Feld steht */
function setterZone(g,k){const st=g.st&&g.st[k];if(!st)return-1;let z=g.lu[k].indexOf(st);if(z<1){const b=g.lib&&g.lib[k];if(b&&b.mb==st)z=g.lu[k].indexOf(b.n)}return z}
/* Plaetze relativ zur Zuspielerin: 0 Z, 1 AA, 2 MB, 3 D, 4 AA, 5 MB. So bleibt der Plan auch nach Wechseln richtig */
const relZone=(sz,i)=>((sz-1+i)%6+6)%6+1;
const SLOTN=['Zuspiel','Außen','Mitte','Diagonal','Außen','Mitte'];
/* Bis zu zwei Libero je Spiel. Aeltere Spielstaende kennen nur lpick oder die Position im Kader */
function libsOf(g,k){if(g.libs&&g.libs[k])return g.libs[k];const start=(startLU(g)||{})[k]||[],out=[],lp=g.lpick&&g.lpick[k];if(lp)out.push(lp);
 teamOf(g,k).players.forEach(p=>{if(p.pos=='L'&&out.length<2&&!out.includes(p.n)&&!start.includes(p.n))out.push(p.n)});return out}
const libGone=(g,k,n)=>!!(g.lout&&g.lout[k]&&g.lout[k].includes(n));
const isLib=(g,k,n)=>!!n&&(libGone(g,k,n)||libsOf(g,k).includes(n));
/* Plan: a = Libero in der Annahme, d = beim eigenen Aufschlag (Abwehr), sa/sd = ersetzte Plaetze, on = Automatik */
function libPlan(g,k){const p=g.lp&&g.lp[k];if(p)return p;const first=g.lpick&&g.lpick[k]!==undefined?g.lpick[k]:(libsOf(g,k)[0]||0);return{a:first,d:first,sa:[2,5],sd:[2,5],on:1}}
function libInit(g){g.libs=g.libs||{};g.lp=g.lp||{};for(const k of['H','A']){if(!g.libs[k])g.libs[k]=libsOf(g,k).slice();if(!g.lp[k])g.lp[k]=libPlan(g,k)}}
/* Wer soll laut Plan jetzt wo stehen? z = 0: niemand */
function libWant(g,k){const P=libPlan(g,k),own=g.srv==k,slots=(own?P.sd:P.sa)||[];let n=own?P.d:P.a;
 if(n&&libGone(g,k,n))n=[P.a,P.d].find(x=>x&&!libGone(g,k,x))||0;
 const sz=setterZone(g,k);if(!n||sz<1)return{n:0,z:0};
 for(const i of slots){const z=relZone(sz,i);if(isBack(z)&&!(z==1&&own)&&g.lu[k][z])return{n,z}}return{n,z:0}}
/* Libero-Wechsel ausfuehren. op: in, out, swap */
const libSt=b=>b?b.n+':'+b.mb:'';
function libSet(g,k,op,n,z,manual){const lb=g.lib||(g.lib={}),b=lb[k],before=libSt(b),old=g.lr&&g.lr[k];
 if(op=='in'){lb[k]={n,mb:g.lu[k][z]};g.lu[k][z]=n}
 else if(op=='out'){g.lu[k][g.lu[k].indexOf(b.n)]=b.mb;delete lb[k]}
 else{g.lu[k][g.lu[k].indexOf(b.n)]=n;lb[k]={n,mb:b.mb}}
 /* Wer von Hand wieder den Stand davor herstellt, hat nur korrigiert: das zaehlt nicht als Wechsel */
 const was=old&&old.m&&old.p==g.pts.length?old.was:before;g.lr=Object.assign({},g.lr,{[k]:manual?{p:g.pts.length,m:1,was}:{p:g.pts.length,m:0}});if(manual&&libSt(lb[k])==was)delete g.lr[k];if(op!='out')g.lpick=Object.assign({},g.lpick,{[k]:n})}
const canReturn=(g,k,b)=>!!(b&&b.mb&&!g.lu[k].includes(b.mb));
const addHint=(g,t)=>{g.hint=g.hint&&/Libero/.test(g.hint)?g.hint+' '+t:t};
/* Automatik: nach jedem Ballwechsel und jeder Korrektur. force = Korrektur, dann gilt die Ballwechsel-Regel nicht */
function autoLib(g,k,force){const lb=g.lib||(g.lib={}),own=g.srv==k,who=k=='H'?'Heim: ':'Gast: ';let b=lb[k];
 if(b){const z=g.lu[k].indexOf(b.n);
  if(z<1){delete lb[k];b=null}
  else if(!isBack(z)||(z==1&&own)){/* darf hier nicht stehen */
   if(!canReturn(g,k,b)){addHint(g,who+'Bitte den Libero #'+b.n+' auswechseln, er darf hier nicht stehen.');return}
   libSet(g,k,'out');addHint(g,who+'Libero ausgewechselt, #'+b.mb+' ist zurück.');b=null;if(!force)return}}
 const P=libPlan(g,k);if(!P.on)return;
 if(g.lhold&&g.lhold[k]!==undefined){if(g.lhold[k]==g.srv)return;delete g.lhold[k]}
 const lr=g.lr&&g.lr[k];if(!force&&lr&&lr.p==g.pts.length)return;
 const w=libWant(g,k);
 if(!b){if(w.z){const mb=g.lu[k][w.z];libSet(g,k,'in',w.n,w.z);addHint(g,who+'Libero #'+w.n+' für #'+mb+'.')}return}
 const z=g.lu[k].indexOf(b.n);
 if(w.z==z){if(w.n!=b.n){const o=b.n;libSet(g,k,'swap',w.n);addHint(g,who+'Libero #'+w.n+' für Libero #'+o+'.')}}
 else if(canReturn(g,k,b)){libSet(g,k,'out');addHint(g,who+'Libero ausgewechselt, #'+b.mb+' ist zurück.')}}
function libFix(g,force){for(const k of['H','A']){autoLib(g,k,force);if(force)autoLib(g,k,force)}}
/* Prueft einen Libero-Wechsel von Hand. err = nicht moeglich, warn = Regelverstoss, trotzdem erfassbar */
function libCheck(g,k,op,n,z){const b=g.lib&&g.lib[k],own=g.srv==k;
 if(op=='out'){if(!b)return{err:'Es steht kein Libero auf dem Feld.'};if(!canReturn(g,k,b))return{err:'Die ersetzte Spielerin ist nicht bekannt.'}}
 else{if(libGone(g,k,n))return{err:'#'+n+' ist als Libero ausgefallen und darf nicht zurück.'};
  if(g.lu[k].includes(n))return{err:'Der Libero steht schon auf dem Feld.'};
  if(op=='in'){if(b)return{err:'Libero #'+b.n+' steht noch auf dem Feld.'};
   if(!isBack(z))return{err:'Der Libero darf nicht in die Vorderreihe.'};
   if(z==1&&own)return{err:'Der Libero schlägt nicht auf.'};
   if(isLib(g,k,g.lu[k][z]))return{err:'Dort steht schon ein Libero.'}}
  if(op=='swap'&&!b)return{err:'Es steht kein Libero auf dem Feld.'}}
 const lr=g.lr&&g.lr[k],after=op=='out'?'':op=='in'?n+':'+g.lu[k][z]:n+':'+b.mb;if(lr&&lr.m&&lr.p==g.pts.length&&after!=lr.was)return{warn:'Zwischen zwei Libero-Wechseln muss ein Ballwechsel liegen.'};
 return{}}
const holdMsg=(g,k)=>libPlan(g,k).on?' Die Automatik macht ab dem nächsten Aufschlagwechsel weiter.':'';
/* Von Hand gewaehlte Libera uebernimmt die Aufgabe, sonst wechselt die Automatik sie gleich wieder zurueck */
function libTake(g,k,n){libInit(g);if(!g.libs[k].includes(n))return'';const P=Object.assign({},g.lp[k]),own=g.srv==k,f=own?'d':'a',o=P[f];if(!o||o==n)return'';
 /* duo: bewusst zwei Aufgaben (Annahme/Abwehr) geplant. Dann uebernimmt sie nur die laufende, sonst beide */
 if(P.duo==null)P.duo=P.a!=P.d?1:0;if(P.duo)P[f]=n;else P.a=P.d=n;g.lp=Object.assign({},g.lp,{[k]:P});return' #'+n+' bleibt'+(P.duo?own?' beim eigenen Aufschlag':' in der Annahme':'')+' im Einsatz.'}
function libDo(g,k,op,n,z,tk){snap(g);jlog(g,{t:'lib',k,op,n,z,tk:tk?1:0});const b=g.lib&&g.lib[k],o=b?b.n:0,mb=op=='in'?g.lu[k][z]:(b?b.mb:0);libSet(g,k,op,n,z,1);const keeps=tk&&op!='out'?libTake(g,k,n):'';
 g.lhold=Object.assign({},g.lhold,{[k]:g.srv});
 g.hint=(op=='in'?'Libero #'+n+' für #'+mb+'.':op=='out'?'Libero ausgewechselt, #'+mb+' ist zurück.':'Libero #'+n+' für Libero #'+o+'.')+(keeps||holdMsg(g,k))}
function libAct(g,k,op,n,z){const c=libCheck(g,k,op,n,z);if(c.err){msg=c.err;return false}if(c.warn){g.q=(g.q||[]).concat([{t:'lib',k,op,n,z}]);return true}libDo(g,k,op,n,z,1);return true}
/* Libero faellt aus (Regel 19.4): darf nicht zurueck. Neu benannt werden darf nur, wenn kein zweiter Libero mehr da ist */
function libLose(g,k,n,repl){snap(g);libInit(g);jlog(g,{t:'lose',k,n,repl});const b=g.lib&&g.lib[k];if(b&&b.n==n&&canReturn(g,k,b))libSet(g,k,'out');
 g.lout=Object.assign({},g.lout,{[k]:((g.lout&&g.lout[k])||[]).concat([n])});
 const libs=g.libs[k].filter(x=>x!=n);/* neu benannt werden darf nur, wer gerade nicht auf dem Feld steht */
  if(repl&&(g.lu[k].includes(repl)||libs.includes(repl)))repl=0;if(repl)libs.push(repl);g.libs=Object.assign({},g.libs,{[k]:libs.slice(0,2)});
 const other=repl||libs[0]||0,P=Object.assign({},g.lp[k]);if(P.a==n)P.a=other;if(P.d==n)P.d=other;g.lp=Object.assign({},g.lp,{[k]:P});
 if(g.lr)delete g.lr[k];if(g.lhold)delete g.lhold[k];if(g.q)g.q=g.q.filter(q=>!(q.k==k&&(q.t=='lib'||q.t=='lmove')));g.hint='Libero #'+n+' ist ausgefallen'+(repl?', #'+repl+' ist neu benannt.':other?', #'+other+' übernimmt.':'.');autoLib(g,k,true)}
/* Wer spielt nach einem Wechsel zu? Daraus folgt der Laeufer. */
function setterFix(g,k,out,inn){if(!g.st)return;let cur=g.st[k];
 if(out!=cur&&!(posOf(g,k,inn)=='S'&&posOf(g,k,cur)!='S'))return;
 const lu=g.lu[k],on=lu.slice(1).filter(n=>n&&(posOf(g,k,n)=='S'||(g.s2&&g.s2[k]==n)));
 cur=on.length?(on.find(n=>isBack(lu.indexOf(n)))||on[0]):lu[[1,6,5,4,3,2][g.rot[k]]];
 if(cur){g.st[k]=cur;g.rot[k]=LZ[lu.indexOf(cur)]}}
/* Regeln fuer den normalen Wechsel: sechs je Satz, zurueck nur in die eigene Position */
/* Nach 6 Wechseln bleibt nur die aussergewoehnliche Auswechslung (Regel 15.7). Sie zaehlt nicht mit */
function normCheck(g,k,out,inn){if(g.subs[k]>=6)return{exc:1,warn:'Alle 6 Wechsel dieses Satzes sind verbraucht. Erlaubt ist nur noch die außergewöhnliche Auswechslung bei Verletzung, Krankheit oder Hinausstellung. Sie zählt nicht als Wechsel.'};
 const P=(g.pair&&g.pair[k])||[];
 if(P.some(p=>p.a==inn&&p.b==out&&!p.back))return{back:1};
 const po=P.find(p=>p.a==out||p.b==out),pi=P.find(p=>p.a==inn||p.b==inn);
 if(po&&po.b==out&&!po.back)return{warn:'Für #'+out+' darf regelgerecht nur #'+po.a+' zurückkommen.'};
 if(po)return{warn:'#'+out+' war in diesem Satz schon an einem Wechsel beteiligt.'};
 if(pi)return{warn:'#'+inn+' war in diesem Satz schon an einem Wechsel beteiligt.'};
 return{}}
function subCheck(g,k,out,inn){const L=g.lu[k],i=L.indexOf(out),b=(g.lib||{})[k];
 if(i<1)return{err:'Diese Spielerin steht nicht auf dem Feld.'};
 if(L.includes(inn))return{err:'Spielerin steht schon auf dem Feld.'};
 if(isLib(g,k,out)||isLib(g,k,inn))return{err:'Libero-Wechsel zählen nicht als Wechsel und laufen über den Libero.'};
 if(b&&inn==b.mb)return{err:'#'+inn+' ist für den Libero draußen und kann nur für ihn zurückkommen.'};
 return normCheck(g,k,out,inn)}
function subCount(g,k,out,inn,c){const L=g.lu[k];L[L.indexOf(out)]=inn;if(c.exc){setterFix(g,k,out,inn);return}g.subs[k]++;const P=(g.pair||(g.pair={}))[k]||(g.pair[k]=[]);if(c.back)P.find(p=>p.a==inn&&p.b==out).back=1;else P.push({a:out,b:inn});setterFix(g,k,out,inn)}
function subApply(g,k,out,inn){const c=subCheck(g,k,out,inn);if(c.err){msg=c.err;return false}snap(g);jlog(g,{t:'sub',k,out,inn});subCount(g,k,out,inn,c);libFix(g);return true}
/* Libero raus und fuer die zurueckgekehrte Spielerin gleich wechseln */
function libSubCheck(g,k,inn){const b=g.lib&&g.lib[k];if(!b||!canReturn(g,k,b))return{err:'Es steht kein Libero auf dem Feld.'};if(g.lu[k].includes(inn))return{err:'Spielerin steht schon auf dem Feld.'};return normCheck(g,k,b.mb,inn)}
function libSubApply(g,k,inn){const c=libSubCheck(g,k,inn);if(c.err){msg=c.err;return}snap(g);jlog(g,{t:'lsub',k,inn});const mb=g.lib[k].mb;libSet(g,k,'out',0,0,1);subCount(g,k,mb,inn,c);g.hint='Libero ausgewechselt, Wechsel #'+inn+' für #'+mb+'.';libFix(g)}
/* Bankspielerin n auf die Feldspielerin t: was passiert dann? */
function moveInfo(g,k,n,t){const z=g.lu[k].indexOf(t),b=g.lib&&g.lib[k];if(z<1)return{bad:'Diese Spielerin steht nicht auf dem Feld.'};
 const wrap=(c,ok)=>c.err?{bad:c.err}:{ok,warn:c.warn||''};
 if(isLib(g,k,n)){
  if(b&&t==b.n)return wrap(libCheck(g,k,'swap',n,z),'Libero tauschen: #'+n+' für #'+t);
  if(!isBack(z))return{bad:'Der Libero darf nicht in die Vorderreihe.'};
  if(z==1&&g.srv==k)return{bad:'Der Libero schlägt nicht auf.'};
  if(libGone(g,k,n))return{bad:'#'+n+' ist als Libero ausgefallen.'};
  if(b)return{ok:'#'+b.mb+' zurück, Libero für #'+t,warn:'Zwei Libero-Wechsel ohne Ballwechsel dazwischen.'};
  return wrap(libCheck(g,k,'in',n,z),'Libero #'+n+' für #'+t)}
 if(b&&t==b.n){if(n==b.mb)return wrap(libCheck(g,k,'out'),'Libero auswechseln, #'+n+' zurück');return wrap(libSubCheck(g,k,n),'Libero auswechseln, dann #'+n+' für #'+b.mb)}
 return wrap(subCheck(g,k,t,n),'Wechsel: #'+n+' für #'+t)}
function moveIn(g,k,n,t){if(!g||g.done)return;const z=g.lu[k].indexOf(t),b=g.lib&&g.lib[k],i=moveInfo(g,k,n,t);if(i.bad){msg=i.bad;return}
 if(isLib(g,k,n)){if(b&&t==b.n)libAct(g,k,'swap',n,z);else if(b)g.q=(g.q||[]).concat([{t:'lmove',k,n,z}]);else libAct(g,k,'in',n,z);return}
 if(b&&t==b.n){if(n==b.mb)libAct(g,k,'out');else g.q=(g.q||[]).concat([{t:'lsub',k,inn:n}]);return}
 g.q=(g.q||[]).concat([{t:'sub',k,out:t,inn:n}])}
function lmove(g,k,n,z,tk){const b=g.lib&&g.lib[k];if(!b||!canReturn(g,k,b)||libGone(g,k,n)||g.lu[k].includes(n)||!isBack(z)||(z==1&&g.srv==k))return false;snap(g);jlog(g,{t:'lmove',k,n,z,tk:tk?1:0});libSet(g,k,'out',0,0,1);const mb=g.lu[k][z];libSet(g,k,'in',n,z,1);const keeps=tk?libTake(g,k,n):'';g.lhold=Object.assign({},g.lhold,{[k]:g.srv});g.hint='Libero #'+n+' für #'+mb+'.'+(keeps||holdMsg(g,k));return true}
function rotBy(g,k,v){snap(g);jlog(g,{t:'rot',k,v});const o=g.lu[k];g.lu[k]=v>0?rotate(o):[o[0],o[6],o[1],o[2],o[3],o[4],o[5]];g.rot[k]=(g.rot[k]+(v>0?1:5))%6;libFix(g,true)}
function setSrv(g,v){if(g.srv==v)return;snap(g);jlog(g,{t:'srv',v});g.srv=v;g.ph='S';libFix(g,true)}
function setTimeoutUsed(g,k){snap(g);jlog(g,{t:'to',k});g.to[k]++}
function swapSides(g){snap(g);jlog(g,{t:'side'});g.sw=g.sw?0:1}
function applyPlan(g,k,P,libs){g.libs=Object.assign({},g.libs,{[k]:libs});g.lp=Object.assign({},g.lp,{[k]:P});lpApply(g,k)}
/* ---------- Actions ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled)act(b.dataset.a,b.dataset)});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset,te=T(d.t)||T(UI.ed);
 if(d.lp&&UI.lpp){const v=+t.value;if(d.lp=='sep'){UI.lpp.sep=t.checked;if(!t.checked)lpEdit(P=>{P.a=P.d=P.a||P.d;P.sd=P.sa.slice()})}
  else lpEdit(P=>{if(d.lp=='on')P.on=t.checked?1:0;else if(d.lp=='b')P.a=P.d=v;else{const both=!P.a&&!P.d;P[d.lp]=v;if(both)P.a=P.d=v}});save();render();return}
 if(d.imp||t.id=='imp'){const fs=[...t.files];if(fs.length)readPicks(t.id,t.dataset.imp,fs);t.value='';return}
 if(d.sel){UI[d.sel]=t.value;if(d.sel=="stT")UI.stP="";render();return}
 if(d.s2){const u=UI.su;u.s2=u.s2||{};u.s2[d.s2]=+t.value;render();return}if(d.su){const[a,b]=d.su.split("."),u=UI.su;if(b)u[a][+b]=+t.value;else u[a]=t.value;if(a=="set")u.setM=1;if(a=="h"||a=="a"){const k=a=="h"?'H':'A',L=lastLU(u[a]);u[suKey(k)]=L.lu;u.m=0;u.setM=0;u.zm=Object.assign({},u.zm,{[k]:L.st});u.s2=Object.assign({},u.s2,{[k]:L.s2});if(u.lp)delete u.lp[k];if(u.lo)delete u.lo[k];u[k=='H'?'sh':'sa']=0;UI.pk=null}render();return}
 if(d.f&&te){const p=te.players[+d.i];if(d.f=="tn")te.name=t.value;else if(d.f=="to"){if(t.checked)S.teams.forEach(x=>x.own=0);te.own=t.checked?1:0}else if(d.f=="pn"){msg='';const v=Math.floor(+t.value),o=p.n,used=o>0&&!te.players.some(q=>q!==p&&q.n==o)&&inGames(te,o);
  if(v<0)msg="Trikotnummern müssen positiv sein.";else if(v>0&&te.players.some(q=>q!==p&&q.n==v))msg='Die Nummer '+v+' ist schon vergeben.';else if(!v&&used)msg='Nummer '+o+' kommt in gespeicherten Spielen vor, bitte eine neue Nummer eintragen.';
  else{p.n=v||0;if(used&&v!=o){renumber(te,o,v);msg='Nummer '+o+' ist jetzt '+v+', auch in den gespeicherten Spielen.'}}
  /* Ohne Meldung nicht neu zeichnen: sonst verliert das naechste Feld beim Antippen den Fokus */
  if(!msg){save();return}}else if(d.f=="nm"){p.name=t.value;save();return}else if(d.f=="ps"){p.pos=t.value;libSync(te,p)}save();render()}});
