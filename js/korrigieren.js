/* AlliScout · Ballwechsel nachtraeglich korrigieren */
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
  let at=-1;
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
 return j.t=='sub'?`Wechsel ${tn}: ${n(j.inn)} für ${n(j.out)}`:j.t=='lsub'?`Wechsel ${tn}: Libero ausgewechselt, ${n(j.inn)} eingewechselt`:j.t=='to'?`Auszeit ${tn}`
 :j.t=='rot'?`Rotation ${tn} ${j.v>0?'vor':'zurück'} (von Hand)`:j.t=='srv'?`Aufschlag an ${esc(teamName(g,j.v))} (von Hand)`:j.t=='lib'?`Libero ${tn}: ${j.op=='out'?'ausgewechselt':n(j.n)+(j.op=='swap'?' getauscht':' eingewechselt')}`
 :j.t=='lmove'?`Libero ${tn}: ${n(j.n)} umgesetzt`:j.t=='lose'?`Libero ${tn}: ${n(j.n)} ausgefallen`:j.t=='plan'?`Libero-Einsatz ${tn} geändert`:j.t=='side'?'Seitenwechsel':j.t};

/* ---------- Oberflaeche zum Korrigieren ---------- */
const canFix=g=>!!(g&&(g.slu||(g.hist&&g.hist[0])||!g.ev.length));
const winE=e=>winOf(e)||(e.act=='B'&&e.res=='/'?opp(e.k):'');
const S2R={'#':'=','+':'-','!':'!','/':'/','-':'+'};
/* Der Aufschlag wird beim Erfassen aus der Annahme abgeleitet und hat darum keine eigene Tastenreihe */
const RL_S=[['#','Ass'],['+','Positiv'],['!','Eingeschränkt'],['-','Negativ'],['/','Überpass'],['=','Fehler']];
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
 /* Uhrzeit fuer nachgetragene Aktionen: aus den Nachbarn, nicht der Zeitpunkt der Korrektur */
 const times=s=>(s&&!s.j&&s.ev||[]).filter(q=>!q.j&&q.t).map(q=>q.t);
 let tref=0;for(let j=i-1;j>=0&&!tref;j--){const t=times(d.steps[j]);if(t.length)tref=Math.max(...t)+8000}
 for(let j=i;j<d.steps.length&&!tref;j++){const t=times(d.steps[j]);if(t.length)tref=Math.min(...t)-8000}
 const ed=UI.kor.ed={i,ins,tref:tref||d.g.t0||Date.now(),ev:ins?[]:copy(st.ev),w:ins?'':st.w,open:!ins&&!st.w,pre:{srv:pre.srv,lu:copy(pre.lu),sc:copy(pre.sc),rot:copy(pre.rot)},hint:''};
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
 if(!a.length){if(!ed.w){UI.kor.ed=null;return}ev.push({t:ed.tref,k:ed.w,pl:0,act:'P',res:'',to:0,pt:ed.w})}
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
 <span>Ausgewechselt</span>${sel('out',on,u.out)}<span>Eingewechselt</span>${sel('inn',u.out?bank.filter(n=>!subCheck(pre,u.k,u.out,n).err):bank,u.inn)}</div>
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
  const ts=ed.ev.filter(q=>!q.j&&q.t).map(q=>q.t),e={t:ts.length?(c=='S'?Math.min(...ts)-1000:Math.max(...ts)+1):ed.tref,k,pl:ed.pre.lu[k][{S:1,A:4,B:3,D:6}[c]],act:c,res:c=='S'?(mine?'#':'-'):c=='A'?(mine?'#':'-'):c=='B'?(mine?'#':'!'):'+',to:0};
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
