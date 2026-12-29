/* AlliScout · Feld-Darstellung und Spiel-Setup */
/* ---------- Feld-Darstellung ---------- */
function chips(g,rot){let h='';CHIPS=[];const o=opt(),A=pend.act=='A'&&pend.x,sgb=A&&o.blk?(pend.bl||pickBlocker(g,pend.k,pend.x)):0,sgd=A&&o.dig?(pend.df||pickDigger(g,pend.k,pend.x)):0;
 for(const k of['H','A'])for(let z=1;z<=6;z++){const n=g.lu[k][z],m=fm(g,k,z),p=pos(k,m[0],m[1]),lib=g.lib&&g.lib[k]&&g.lib[k].n==n,r=lib?'L':zd(roleAt(g,k,z)),
  sel=(pend.k==k&&pend.pl==n&&n)||(pend.sv&&k!=pend.k&&pend.rl==n&&n),cls=(sel?' sel':'')+(A&&k!=pend.k&&n&&n==sgb?' sgb':'')+(A&&k!=pend.k&&n&&n==sgd&&n!=sgb?' sgd':'');
  CHIPS.push({k,n,z,x:p[0],y:p[1]});
  h+=`<div class='pc ${k}${cls}' data-k='${k}' data-n='${n}' style='${courtAt(p[0],p[1],rot)};${lib?jstL(g,k):jst(g,k)}'><b>${n||'–'}</b><i>${r} ${esc(pn(g,k,n))}</i></div>`}return h}
function bench(g,k){const t=T(k=='H'?g.h:g.a),sel=UI.bp&&UI.bp.k==k?UI.bp.n:0,P=libPlan(g,k),b=g.lib&&g.lib[k],two=P.a&&P.d&&P.a!=P.d,rank=p=>isLib(g,k,p.n)?0:1;
 return`<div class='bench' data-k='${k}'><div class='bt'>Bank · ${esc(t.name)}</div>`+t.players.filter(p=>!g.lu[k].includes(p.n)).sort((x,y)=>rank(x)-rank(y)).map(p=>{const L=isLib(g,k,p.n),gone=libGone(g,k,p.n),gr=b&&b.mb==p.n,tag=L?(gone?'aus':two&&P.a==p.n?'Ann':two&&P.d==p.n?'Abw':'L'):zd(p.pos);
  return`<div class='bn${L?' lb':''}${sel==p.n?' sel':''}${gr||gone?' gr':''}' data-a='bpick' data-k='${k}' data-n='${p.n}'${gr?` title='Für den Libero draußen, kann nur für ihn zurück'`:''}><b>${p.n}</b><span>${esc(p.name)}${gr?`<sup class='lx'>L</sup>`:''}</span><i>${tag}</i></div>`}).join('')+`<div class='bs'>${g.subs[k]}/6 Wechsel</div></div>`}
function strip(g,k,sel,lab){return`<div class='strip'><span>${lab}</span>`+[1,2,3,4,5,6].map(z=>{const n=g.lu[k][z],r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':zd(roleAt(g,k,z));return`<button data-a='pp' data-n='${n}' class='${n==sel?'on':''}'><b>${n}</b>${esc(pn(g,k,n))} <i>${r}</i></button>`}).join('')+'</div>'}
const pName=(t,n)=>{const p=t.players.find(p=>p.n==n);return'#'+n+(p&&p.name?' '+esc(p.name):'')};
function subPanel(g){return`<div class='ov'><div class='pnl subp'><h3>Wechsel und Libero: Wer wird ausgewechselt?</h3><div class='g2' style='grid-template-columns:1fr 1fr'>${['H','A'].map(k=>`<div><h4>${esc(teamName(g,k))} · ${g.subs[k]}/6</h4><div class='pgrid'>${[4,3,2,5,6,1].map(z=>{const n=g.lu[k][z],isL=g.lib&&g.lib[k]&&g.lib[k].n==n;return`<button data-a='pmo' data-k='${k}' data-n='${n}'><b>${n}</b><span>${esc(pn(g,k,n))}</span><i>${isL?'L':zd(roleAt(g,k,z))} · ${z}</i></button>`}).join('')}</div></div>`).join('')}</div><p class='fine'>Schneller geht es auf dem Feld: Spielerin von der Bank auf ein Trikot ziehen, oder ein Trikot antippen.</p><div class='row'><button class='on' data-a='sub'>Schließen</button></div></div></div>`}
function pmPanel(){const o=UI.pm,g=G();if(!o||!g||g.done||tab!='live')return'';const{k,n}=o,L=g.lu[k],z=L.indexOf(n);if(z<1){UI.pm=null;return''}
 const t=teamOf(g,k),b=g.lib&&g.lib[k],isL=b&&b.n==n,libs=libsOf(g,k).filter(x=>!libGone(g,k,x)&&!L.includes(x)),
 btn=(x,label)=>{const i=moveInfo(g,k,x,n);return`<button class='pmlib' data-a='pmdo' data-n='${x}' ${i.bad?'disabled':''}>${label}${i.bad?`<small>${esc(i.bad)}</small>`:''}</button>`};
 let lib='';
 if(isL){if(b.mb)lib+=btn(b.mb,`Libero auswechseln, ${pName(t,b.mb)} kommt zurück`);libs.forEach(x=>lib+=btn(x,`Libero tauschen: ${pName(t,x)} einwechseln`))}
 else if(isBack(z)&&!(z==1&&g.srv==k))libs.forEach(x=>lib+=btn(x,`Libero ${pName(t,x)} für ${pName(t,n)}`));
 const bank=t.players.filter(p=>!L.includes(p.n)&&!isLib(g,k,p.n));
 const subs=bank.map(p=>{const i=moveInfo(g,k,p.n,n);return`<button data-a='pmdo' data-n='${p.n}' class='pms${i.warn?' w':''}' ${i.bad?'disabled':''}><b>${p.n}</b><span>${esc(p.name)}</span><i>${b&&b.mb==p.n?'für L draußen':zd(p.pos)}</i></button>`}).join('');
 const head=`<h3>${pName(t,n)} <small class='msg'>${esc(t.name)} · Zone ${z}${isL?' · Libero':''}</small></h3>`;
 if(o.fix){const cand=t.players.filter(p=>p.n&&!L.includes(p.n)&&!playedN(g,k,p.n));
  return`<div class='ov'><div class='pnl pmn'>${head}<h4>Wer stand wirklich auf dem Feld?</h4><p class='fine'>Für falsch erfasste Nummern. Das zählt nicht als Wechsel. Fehlt die Spielerin, zuerst im Tab „Teams“ ergänzen.</p><div class='pgrid'>${cand.map(p=>`<button data-a='pmfix' data-n='${p.n}' class='pms'><b>${p.n}</b><span>${esc(p.name)}</span><i>${zd(p.pos)}</i></button>`).join('')||"<span class='fine'>Niemand auf der Bank, die in diesem Satz noch nicht gespielt hat.</span>"}</div><div class='row'><button data-a='pmback'>Zurück</button><button class='on' data-a='pmx'>Abbrechen</button></div></div></div>`}
 return`<div class='ov'><div class='pnl pmn'>${head}${lib?`<div class='col'>${lib}</div>`:''}<h4>${isL?`Wechsel für ${pName(t,b.mb)} (der Libero wird dabei ausgewechselt)`:'Wechsel: Wer wird eingewechselt?'} <small>${g.subs[k]}/6</small></h4><div class='pgrid'>${subs||"<span class='fine'>Niemand auf der Bank.</span>"}</div><div class='row'><button data-a='pmfq'>Nummer war falsch erfasst</button><button class='on' data-a='pmx'>Abbrechen</button></div></div></div>`}
function lpPanel(){const o=UI.lpp;if(!o)return'';const live=tab=='live',g=live?G():null,u=UI.su;if(live?!g:(tab!='setup'||!u))return'';const k=o.k,t=live?teamOf(g,k):suT(u,k);if(!t)return'';
 const P=live?libPlan(g,k):suPlan(u,k),b=live&&g.lib&&g.lib[k];let sz,occ;
 if(live){sz=setterZone(g,k);occ=z=>b&&g.lu[k][z]==b.n?b.mb:g.lu[k][z]}else{const arr=suArr(u,k);sz=arr.indexOf(u[k=='H'?'sh':'sa']);occ=z=>arr[z]}
 const cand=live?libsOf(g,k).filter(x=>!libGone(g,k,x)):t.players.filter(p=>!suArr(u,k).includes(p.n)).sort((a,c)=>(c.pos=='L')-(a.pos=='L')).map(p=>p.n),
 sel=(ph,l,d)=>`<label class='lpsel'><b>${l}</b><small>${d}</small><select data-lp='${ph}'><option value='0'>kein Libero</option>${cand.map(x=>`<option value='${x}' ${P[ph=='b'?'a':ph]==x?'selected':''}>${pName(t,x)}</option>`).join('')}</select></label>`,
 who=(f,l)=>`<div class='lpl'><b>${l}</b><div class='lpc'>${sz>0?[2,5,1,4,0,3].map(i=>{const n=occ(relZone(sz,i)),on=(P[f=='sb'?'sa':f]||[]).includes(i);return`<button data-a='lpt' data-f='${f}' data-i='${i}' class='${on?'on':''}' aria-pressed='${on}'><b>${n?pName(t,n):'frei'}</b><i>${SLOTN[i]}</i></button>`}).join(''):`<span class='fine'>Erst die Zuspielerin (Z) markieren.</span>`}</div></div>`;
 /* Ein Plan fuer beides ist der Normalfall. Getrennt nur, wenn gewuenscht oder schon so eingestellt */
 const key=l=>(l||[]).slice().sort().join(),split=o.sep!=null?o.sep:!(P.a==P.d&&key(P.sa)==key(P.sd));
 let acts='',quick='';
 if(live){const L=g.lu[k],own=g.srv==k,av=libsOf(g,k).filter(x=>!libGone(g,k,x)),go=(op,n,z,l)=>`<button data-a='lpgo' data-op='${op}' data-n='${n}' data-z='${z}'>${l}</button>`;
  if(b){if(b.mb)acts+=go('out',b.n,0,`Jetzt auswechseln, ${pName(t,b.mb)} zurück`);av.filter(x=>x!=b.n).forEach(x=>acts+=go('swap',x,0,`Jetzt tauschen: ${pName(t,x)} einwechseln`))}
  else{const want=(own?P.d:P.a)||av[0];av.slice().sort((a,b)=>(b==want)-(a==want)).forEach(x=>[5,6,1].filter(z=>!(z==1&&own)).forEach(z=>acts+=go('in',x,z,`${pName(t,x)} jetzt für ${pName(t,L[z])}`)))}
  const lost=(g.lout&&g.lout[k])||[],repl=o.re?t.players.filter(p=>!L.includes(p.n)&&!(b&&b.mb==p.n)&&!isLib(g,k,p.n)):[];
  quick=`<h4>Sofort wechseln</h4><div class='row'>${acts||"<span class='fine'>Gerade nicht möglich.</span>"}</div>${av.length+lost.length<2?`<p class='fine'>Der zweite Libero fehlt in der Auswahl? Im Tab „Teams“ die Position auf L stellen, dann ist er hier sofort wählbar.</p>`:''}`;acts=det('lost','Libero ausgefallen (Verletzung, Krankheit, Sanktion)',`<div class='row'>${av.map(x=>`<button class='bad' data-a='lpx' data-n='${x}'>${pName(t,x)} fällt aus</button>`).join('')}${lost.map(x=>`<span class='fine'>${pName(t,x)} ist ausgefallen.</span>`).join('')}</div>${o.re?`<p class='warnbox'>Es ist kein zweiter Libero verfügbar. Neu benennen darf man eine Spielerin, die gerade nicht auf dem Feld steht (nicht die ersetzte). Die ausgefallene darf nicht zurück.</p><div class='row'>${repl.map(p=>`<button data-a='lpre' data-n='${p.n}'>${pName(t,p.n)}</button>`).join('')}<button data-a='lpre' data-n='0'>Ohne Libero fortsetzen</button></div>`:''}`);if(o.re)acts=acts.replace("<details class='det' data-d='lost' ","<details class='det' data-d='lost' open ")}
 return`<div class='ov'><div class='pnl lpn'><h3>Libero-Einsatz festlegen</h3><div class='seg'>${['H','A'].map(x=>`<button data-a='lpo' data-k='${x}' class='${x==k?'on':''}'>${esc((live?teamOf(g,x):suT(u,x)||{}).name)}</button>`).join('')}</div>
 ${quick}${live?`<h4>Automatik</h4>`:''}
 ${split?`<div class='g2' style='grid-template-columns:1fr 1fr'>${sel('a','Annahme-Libero','Die Gegnerin schlägt auf')}${sel('d','Abwehr-Libero','Wir schlagen auf')}</div>${who('sa','In der Annahme ersetzt er')}${who('sd','Beim eigenen Aufschlag ersetzt er')}`:`${sel('b','Libero','Für Annahme und Abwehr')}${who('sb','Er ersetzt')}`}
 <label class='own'><input type='checkbox' data-lp='sep' ${split?'checked':''}> Annahme und Abwehr getrennt festlegen</label>
 <label class='own'><input type='checkbox' data-lp='on' ${P.on?'checked':''}> Automatisch ein- und auswechseln</label>
 ${acts}<div class='row'><button class='on' data-a='lpx0'>Fertig</button></div></div></div>`}
/* Nach einer Aenderung am Plan sofort anwenden, ausser gerade wurde von Hand gewechselt */
function lpApply(g,k){const lr=g.lr&&g.lr[k],f=!(lr&&lr.m&&lr.p==g.pts.length);if(g.lhold)delete g.lhold[k];autoLib(g,k,f);if(f)autoLib(g,k,true)}
function lpEdit(fn){const o=UI.lpp,k=o.k;if(tab=='live'){const g=G();if(!g||g.done)return;snap(g);libInit(g);const P=Object.assign({},g.lp[k]);delete P.duo;P.sa=P.sa.slice();P.sd=P.sd.slice();fn(P);
   const libs=libNs(P);g.libs[k].forEach(x=>{if(libs.length<2&&!libs.includes(x))libs.push(x)});jlog(g,{t:'plan',k,lp:P,libs});lpSave(T(k=='H'?g.h:g.a),P);applyPlan(g,k,P,libs)}
 else{const u=UI.su,P=suPlan(u,k);fn(P);const arr=suArr(u,k);for(const n of libNs(P)){arr.forEach((v,i)=>{if(i&&v==n)arr[i]=0});if(u.s2&&u.s2[k]==n)u.s2[k]=0}lpSave(suT(u,k),P)}}
function qAns(g,v){const q=(g.q||[]).shift();if(!q||v!='1')return;const k=q.k;
 if(q.t=='sub')subApply(g,k,q.out,q.inn);
 else if(q.t=='lib'){const c=libCheck(g,k,q.op,q.n,q.z);if(c.err){msg=c.err;return}libDo(g,k,q.op,q.n,q.z,1)}
 else if(q.t=='lsub')libSubApply(g,k,q.inn);
 else if(q.t=='lmove')lmove(g,k,q.n,q.z,1);
 else if(q.t=='side'){swapSides(g);pend={}}}
function qPanel(g){const q=g.q[0],k=q.k||'H',t=teamOf(g,k),tn=esc(t.name),nm=n=>pName(t,n),b=g.lib&&g.lib[k];let h='Seitenwechsel',tx,c={};
 if(q.t=='sub'){h='Wechsel bestätigen';tx=`${tn}: ${nm(q.inn)} für ${nm(q.out)} einwechseln?`;c=subCheck(g,k,q.out,q.inn)}
 else if(q.t=='lib'){h='Libero-Wechsel bestätigen';tx=`${tn}: `+(q.op=='out'?`Libero auswechseln, ${b?nm(b.mb):''} kommt zurück?`:q.op=='swap'?`Libero ${nm(q.n)} für ${b?nm(b.n):''}?`:`Libero ${nm(q.n)} für ${nm(g.lu[k][q.z])}?`);c=libCheck(g,k,q.op,q.n,q.z)}
 else if(q.t=='lmove'){h='Zwei Libero-Wechsel';tx=`${tn}: ${b?nm(b.mb):''} zurück und Libero ${nm(q.n)} für ${nm(g.lu[k][q.z])}?`;c={warn:'Zwischen zwei Libero-Wechseln muss ein Ballwechsel liegen.'}}
 else if(q.t=='lsub'){h='Libero auswechseln und Wechsel';tx=`${tn}: Libero auswechseln, ${b?nm(b.mb):''} kommt zurück, und direkt ${nm(q.inn)} für ${b?nm(b.mb):''} einwechseln?`;c=libSubCheck(g,k,q.inn)}
 else tx=q.man?'Seiten jetzt tauschen? Die Mannschaften wechseln die Feldseite, Rotation und Aufschlag bleiben.':'Entscheidungssatz: Eine Mannschaft hat 8 Punkte. Seiten jetzt wechseln?';
 return`<div class='ov'><div class='pnl' style='max-width:420px'><h3>${h}</h3><div>${tx}</div>${c.err?`<p class='warnbox'>${esc(c.err)}</p>`:c.exc?`<p class='warnbox'>${esc(c.warn)}</p>`:c.warn?`<p class='warnbox'><b>Regelverstoß:</b> ${esc(c.warn)} Nur erfassen, wenn das Schiedsgericht so gewechselt hat.</p>`:''}<div class='row'>${c.err?`<button class='on' data-a='qa' data-v='0'>Verstanden</button>`:`<button class='on' data-a='qa' data-v='1'>${c.exc?'Ja, außergewöhnlich auswechseln':c.warn?'Dennoch erfassen':'Ja'}</button><button data-a='qa' data-v='0'>Nein</button>`}</div></div></div>`}

/* Bausteine, die alle Erfassungsansichten benutzen */
/* Trennstellen fuer schmale Tasten */
const shy=l=>l.replace('kontrolle','&shy;kontrolle').replace('schränkt','&shy;schränkt'),
 rateHtml=(labs,on,dfl)=>`<div class='rate2${on?'':' off'}${dfl?' dfl':''}'>${labs.map(([r,l])=>`<button data-a='res' data-v='${r}' ${on?'':'disabled'}><b>${r}</b>${shy(l)}</button>`).join('')}${dfl?`<button class='dflx' data-a='dflx'>${ic('undo')}ohne Block</button>`:''}</div>`,
 /* zweite Reihe der Arten, auf der anderen Seite der Bewertung */
 typ2=type=>type.replace("class='ttype'","class='ttype t2'"),
 tickHtml=(g,n,time)=>`<div class='tick' data-a='kor' title='Antippen zum Korrigieren'>${g.ev.slice(-n).map(e=>`<span style='border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px'>${time?new Date(e.t).toTimeString().slice(0,8)+' ':''}${esc(lab7(g,e))}</span>`).join('')}</div>`,
 toolBtns=(g,st,own)=>({und:`<button class='und' data-a='undo'>${ic('undo')}Rückgängig</button>`,sf:`<button class='bad tsf' data-a='sfault' ${st==0?'':'disabled'}>Aufschlagfehler</button>`,
  sub:`<button data-a='sub'>${ic('sub')}Wechsel</button>`,lib:`<button data-a='lpo' data-k='${own}' ${g.done?'disabled':''}><b class='lbadge'>L</b>Libero</button>`,kor:`<button data-a='kor'>${ic('fix')}Korrigieren</button>`,
  brief:`<button data-a='brief'>${ic('bulb')}Coach-Info</button>`,side:`<button data-a='sidesw' title='Seiten tauschen'>${ic('swap')}Seiten</button>`,end:`<button data-a='mend' title='Spiel beenden'>${ic('flag')}Beenden</button>`});

function vLive(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv. Lege im Tab „Spiel-Setup“ einen Satz an.</div>`;
 if(g.end)return vEnded(g);
 const o=opt(),st=stepOf(g),x=pend.x,sv=g.srv,L=sw()?'A':'H',Rr=sw()?'H':'A',nm=(k,n)=>`<b>#${n} ${esc(pn(g,k,n))}</b>`,
 ctx=st==1?'R':st==3?'A':st==5?pend.act:'',on=!!(st==1||((st==3||st==5)&&pend.pl)),dfl=st==3&&pend.dl,labs=dfl?dRates():ctx?rlab(ctx):RL.A.map(a=>[a[0],'']),
 who=(k,n,act)=>`<b>${act} #${n} ${esc(pn(g,k,n))}</b> (${esc(teamOf(g,k).name)})`,nx=nextSide(g),nxn=nx?` ${esc(teamOf(g,nx).name)}`:'',
 tx=st==0?`Aufschlag${nxn}: Linie von ${nm(sv,g.lu[sv][1])} ins gegnerische Feld ziehen.`
  :st==1?`${who(opp(pend.k),pend.rl,'Annahme')} bewerten. Aufschlag${o.ty?' ('+TYL[x.ty||'F']+')':''} auf ${x.to}${szl(x.ts)}, andere Spielerin: antippen.`
  :st==2?`Angriff${nxn}: Linie von der Angreiferin zum Ziel ziehen.`
  :st==3&&dfl?`${who(pend.k,pend.pl,'Angriff')}: vom Block ${dWhere(pend.dz)}. Was ist passiert?`
  :st==3?`${who(pend.k,pend.pl,'Angriff')} bewerten: ${o.ty?TYL[x.ty||'h']+', ':''}${zd(pend.role)||'?'}, aus ${x.fz}${szl(x.fs)} nach ${x.to}${szl(x.ts)}.${o.blk?' <b>Am Block?</b> Zweite Linie ziehen.':''}`
  :st==5?`${who(pend.k,pend.pl,AL7[pend.act])} bewerten, andere Spielerin: antippen.`:'Satz beendet.',
 pi=st==0?0:st==1?1:st==2?2:st>=3&&st!=4?3:-1,
 toB=k=>`<button class='to' data-a='to' data-v='${k}' ${g.to[k]>=2?'disabled':''} title='Auszeit'>${ic('timer')}${g.to[k]}/2</button>`,
 pills=['Aufschlag','Annahme','Angriff',st==5&&pend.act=='D'?'Abwehr':'Bewertung'].map((t,i)=>`<u class='${i==pi?'on':''}'>${t}</u>`).join(''),
 tempo=o.set&&st==3?`<div class='strip tempo'><span>Tempo</span>${[['1','Schnell'],['2','Halb'],['H','Hoch'],['P','Pipe']].map(([v,l])=>`<button data-a='tempo' data-v='${v}' class='${pend.tp==v?'on':''}'><b>${v}</b>${l}</button>`).join('')}</div>`:'',
 nbs=o.nb&&st==3?`<div class='strip nbs'><span>Block</span>${[0,1,2,3].map(v=>`<button data-a='nbl' data-v='${v}' class='${pend.nb===v?'on':''}'><b>${v}</b></button>`).join('')}</div>`:'',
 calls=o.call&&st==1?`<div class='strip calls'><span>Mitte läuft</span>${CALLS.map(([v,l])=>`<button data-a='call' data-v='${v}' class='${pend.call==v?'on':''}' title='${CALLN[v]}'>${l}</button>`).join('')}</div>`:'',
 own=S.teams.find(t=>t.own&&t.id==g.a)?'A':'H',ss=g.done?setsOf(g):[],fin=g.done&&(ss.filter(x=>x.done&&x.sc.H>x.sc.A).length>=fmtOf(g).w||ss.filter(x=>x.done&&x.sc.A>x.sc.H).length>=fmtOf(g).w||g.set>=maxSets(fmtOf(g))),
 type=!o.ty?'':(st==0||(st==1&&pend.sv))?tribType('S'):(st==2||st==3)?tribType('A'):'',
 mine=st==1?opp(pend.k):(st==3||st==5)?pend.k:nx,
 rw=st==1?who(opp(pend.k),pend.rl,'Annahme'):st==3&&pend.pl?who(pend.k,pend.pl,'Angriff'):st==5?who(pend.k,pend.pl,AL7[pend.act]):'',
 det=st==1?`${o.ty?TYL[x.ty||'F']+' ':''}auf ${x.to}${szl(x.ts)}`:st==3&&dfl?`Vom Block ${dWhere(pend.dz)}. Was ist passiert?`:st==3?`${o.ty?TYL[x.ty||'h']+', ':''}${zd(pend.role)||'?'}, ${x.fz}${szl(x.fs)} nach ${x.to}${szl(x.ts)}${o.blk?'<br><b>Am Block?</b> Zweite Linie ziehen.':''}`:'',
 sp=st==1?strip(g,opp(pend.k),pend.rl,'Annahme von'):st==3?strip(g,pend.k,pend.pl,'Angriff von'):st==5?strip(g,pend.k,pend.pl,AL7[pend.act]+' von'):'';
 const K=toolBtns(g,st,own);
 if(tribOn())return vTrib(g,{st,sv,L,Rr,on,dfl,labs,tx,pills,fin,toB,tempo,nbs,calls,mine,rw,det,type,K})+(UI.sub?subPanel(g):'')+(g.q&&g.q.length?qPanel(g):'');
 return`<div class='live'><div class='sb2'><div class='sbt'><div class='side'>${esc(teamOf(g,L).name)}</div>${toB(L)}</div><div class='sc'>${g.sc[L]}</div>
 <div class='mid1'><span class='mt'>Satz ${g.set} · Läufer ${lno(g.rot[L])}:${lno(g.rot[Rr])}<span class='ma'><br>${BALL} Aufschlag <b>${esc(teamOf(g,sv).name)}</b> #${g.lu[sv][1]}</span></span><span class='mini'><button data-a='sidesw' title='Seiten tauschen (5. Satz)'>${ic('swap')}<small>Seiten</small></button><button data-a='mend' title='Spiel beenden'>${ic('flag')}<small>Beenden</small></button></span></div>
 <div class='sc'>${g.sc[Rr]}</div><div class='sbt'><div class='side'>${esc(teamOf(g,Rr).name)}</div>${toB(Rr)}</div></div>
 <div class='stage'>${bench(g,L)}<div class='ct'>${courtSvg()}${nextMark(g,L)}${chips(g)}${balls(g.srv,'',L)}<div class='tl l'>${esc(teamOf(g,L).name)} · L${lno(g.rot[L])}</div><div class='tl r'>${esc(teamOf(g,Rr).name)} · L${lno(g.rot[Rr])}</div><canvas id='ov'></canvas></div>${bench(g,Rr)}</div>
 <div class='spslot'>${sp}</div>${tempo||nbs||calls?`<div class='optrow'>${tempo}${nbs}${calls}</div>`:''}
 <div class='rhead${type?' typed':''}'>${guideBar(g,{st,tx,pills,fin,mine})}${type}${typ2(type)}</div>
 ${rateHtml(labs,on,dfl)}
 <div class='tools2'>${K.und}${K.sub}${K.kor}${K.brief}${K.lib}${st==0?K.sf:''}</div>
 ${tickHtml(g,6,1)}</div>${UI.sub?subPanel(g):''}${g.q&&g.q.length?qPanel(g):''}`}
function guideBar(g,{st,tx,pills,fin,mine}){return`<div class='guide s${st}${msg?' gm':''}'${mine&&!msg?` style='--team:${tcol(T(mine=='H'?g.h:g.a)).hx}'`:''}><span class='gp'>${pills}</span><span class='gt'>${g.hint&&!msg?`<em>${esc(g.hint)}</em> `:''}${msg?esc(msg):tx}</span>${g.done?`<button class='rfl' data-a='sec'>${fin?'Zur Statistik':'Weiter: Aufstellung Satz '+(g.set+1)}</button>`:''}${msg&&UI.rfl&&UI.rfl.txt==msg?`<button class='rfl' data-a='rfname'>Nur für ${esc(UI.rfl.nm)} merken</button>`:''}${pend.act?`<button class='gx' data-a='cancel' title='Eingabe verwerfen'>${ic('close')}</button>`:''}</div>`}
function vEnded(g){const m=matchOf(g.m||g.id);return`<div class='pad'><div class='endbox'>${msg?`<p class='msg'>${esc(msg)}</p>`:''}<h3>Dieses Spiel ist beendet</h3><p class='big'>${esc(teamName(g,'H'))} <b>${m.wH}:${m.wA}</b> ${esc(teamName(g,'A'))}</p><p class='fine'>${dstr(m.t)} · ${setLine(m)}</p><div class='row'><button class='on' data-a='tab' data-v='stats'>${ic('stats')}Statistik</button>${m.decided?'':`<button data-a='mreopen'>Wieder öffnen</button>`}<button data-a='kor'>${ic('fix')}Korrigieren</button><button data-a='hnew'>${ic('plus')}Neues Spiel</button></div></div></div>`}
const PLAINCT=`<svg viewBox='0 0 20 11' preserveAspectRatio='none'><rect width='20' height='11' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-width='.1' fill='none'><path d='M7 1V10M13 1V10' stroke-dasharray='.3 .2'/><path d='M1 1H19V10H1Z'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.22'/></svg>`;
/* Ball am Spielfeldrand: im Setup zum Antippen (erster Aufschlag), bei der Erfassung nur Anzeige */
function balls(srv,act,L){return['H','A'].map(k=>{const s=k==L?'l':'r',on=srv==k;return act?`<button class='sbl ${s}${on?' on':''}' data-a='${act}' data-k='${k}' title='${on?'Hat Aufschlag':'Aufschlag zuweisen'}'>${BALL}</button>`:on?`<span class='sbl ${s} on' title='Hat Aufschlag'>${BALL}</span>`:''}).join('')}
const TYL={F:'Float',J:'Jump-Float',T:'Topspin',h:'Hart',s:'Shot',t:'Tipp'};
const TYC={F:'#5ac8fa',J:'#2f80ed',T:'#6a3fc4',h:'#e63946',s:'#f28c28',t:'#2eaa5a'};
/* Welche Mannschaft zieht voraussichtlich die naechste Linie? Nur ein Hinweis, gezogen werden darf von beiden Seiten */
function nextSide(g){
 if(g.done||pend.sv||pend.act)return'';
 if(g.ph!='A')return g.srv;
 for(let i=g.ev.length-1;i>=0;i--){const e=g.ev[i];if(e.act=='B'||e.act=='E')continue;
  if(e.act=='R'||e.act=='D')return e.res=='/'?opp(e.k):e.k;
  if(e.act=='A')return e.res=='-'?opp(e.k):e.k;
  break}
 return''}
/* Rahmen um die Haelfte, von der die naechste Linie erwartet wird */
function nextMark(g,L,rot){const k=nextSide(g);return k?`<div class='nxt ${rot?(k==L?'b':'t'):(k==L?'l':'r')}' data-k='${k}' style='--c:${tcol(teamOf(g,k)).hx}' aria-hidden='true'></div>`:''}
function DR(x,p,f,h,ty,nh){const X0=p[0]*f,Y0=p[1]*h,X1=p[2]*f,Y1=p[3]*h;let cx=null,cy=null;
 const path=()=>{x.beginPath();x.moveTo(X0,Y0);if(ty=='t'){const mx=(p[0]+p[2])/2,my=(p[1]+p[3])/2-Math.max(1.5,Math.hypot(p[2]-p[0],p[3]-p[1])*.35);cx=mx*f;cy=Math.max(.2,my)*h;x.quadraticCurveTo(cx,cy,X1,Y1)}else x.lineTo(X1,Y1)};
 const ang=()=>{const ax=cx==null?X0:cx,ay=cx==null?Y0:cy;return Math.atan2(Y1-ay,X1-ax)};
 const head=(r)=>{const a=ang();x.beginPath();x.moveTo(X1+Math.cos(a)*r*.6,Y1+Math.sin(a)*r*.6);x.lineTo(X1+Math.cos(a+2.55)*r*1.5,Y1+Math.sin(a+2.55)*r*1.5);x.lineTo(X1+Math.cos(a-2.55)*r*1.5,Y1+Math.sin(a-2.55)*r*1.5);x.closePath()};
 x.save();x.lineCap='round';x.lineJoin='round';
 // weisser Saum, dann schwarz
 for(const [col,w,ex] of [['#fff',4.5,2],['#000',2,0]]){x.strokeStyle=x.fillStyle=col;x.lineWidth=w;path();x.setLineDash(ty=='s'?[12,8]:[]);x.stroke();x.setLineDash([]);if(!nh){head(5.5+ex);x.fill();if(ex){x.lineWidth=2;x.stroke()}}x.beginPath();x.arc(X0,Y0,2.6+ex*.8,0,7);x.fill()}
 x.restore()}
/* Abpraller: Balken am Netz, gepunktete Linie zum Auftreffpunkt */
function DFL(x,d,f,h){const X0=d[0]*f,Y0=d[1]*h,X1=d[2]*f,Y1=d[3]*h,a=Math.atan2(Y1-Y0,X1-X0);x.save();x.lineCap='round';x.lineJoin='round';
 for(const [col,w,ex] of [['#fff',4.5,2],['#000',2,0]]){x.strokeStyle=x.fillStyle=col;x.lineWidth=w+1.5;x.beginPath();x.moveTo(X0,Y0-h*.45);x.lineTo(X0,Y0+h*.45);x.stroke();
  x.lineWidth=w;x.setLineDash([3,7]);x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke();x.setLineDash([]);
  const r=5.5+ex;x.beginPath();x.moveTo(X1+Math.cos(a)*r*.6,Y1+Math.sin(a)*r*.6);x.lineTo(X1+Math.cos(a+2.55)*r*1.5,Y1+Math.sin(a+2.55)*r*1.5);x.lineTo(X1+Math.cos(a-2.55)*r*1.5,Y1+Math.sin(a-2.55)*r*1.5);x.closePath();x.fill();if(ex){x.lineWidth=2;x.stroke()}}
 x.restore()}
Object.assign(PAL,{allianz:['#5f87c2','#003781','#001f4d'],hellblau:['#b7e0fa','#5ac8fa','#2a7ca8'],rosa:['#ffc6dc','#ff6fa5','#b83a6e'],orange:['#ffc18a','#f28c28','#a85a0b'],weiss:['#ffffff','#ffffff','#e5e9ee'],schwarz:['#555','#1c1c1e','#000']});
const KITS=['allianz','blau','hellblau','rot','rosa','orange','gelb','gruen','violett','grau','weiss','schwarz'];
const lcolOf=t=>t&&t.lcol?t.lcol:{c:(t&&t.col&&t.col.c=='gelb')?'rot':'gelb',s:1};
const jstLt=t=>{const c=tcol({col:lcolOf(t)});return`background:${c.hx};color:${c.tx}`};
const jstL=(g,k)=>{const t=T(k=='H'?g.h:g.a),c=tcol({col:lcolOf(t)});return`background:${c.hx};color:${c.tx}`};
const lab7=(g,e)=>e.act=='P'?'Punkt '+(e.k=='H'?'Heim':'Gast'):`${e.k=='H'?'H':'G'} #${e.pl} ${pn(g,e.k,e.pl)} ${AL7[e.act]||e.act} ${e.res}`;

/* ---------- Spiel-Setup mit Feld ---------- */
function autoZ(u){u.zok=u.zok||{};u.zm=u.zm||{};u.zq=null;u.s2=u.s2||{};
 for(const k of['H','A']){const id=k=='H'?u.h:u.a,key=k=='H'?'lh':'la',sk=k=='H'?'sh':'sa',t=T(id),arr=u[key];if(!t)continue;
  if(u.zm[k]&&arr.slice(1).includes(u.zm[k])){u[sk]=u.zm[k];continue}
  const c=[];for(let z=1;z<=6;z++){const n=arr[z];if(n&&t.players.some(p=>p.n==n&&p.pos=='S'))c.push({n,z})}
  const sig=c.map(q=>q.n).join(',');
  if(c.length==1)u[sk]=c[0].n;
  else if(c.length>1){const b=c.find(q=>q.z==1||q.z==5||q.z==6)||c[0];u[sk]=b.n;if(u.zok[k]!=sig&&!u.zq&&!(u.s2&&u.s2[k]))u.zq={k,sig,c,b:b.n}}
  else u[sk]=0}}
function vSetupX(){if(S.teams.length<2)return`<div class='pad'>Lege zuerst zwei Teams an (Tab Teams) oder wähle auf der Startseite ein Testspiel.</div>`;
 const u=UI.su||(UI.su=(()=>{const cg=S.games.find(x=>x.id==S.cur),two=cg&&cg.h!=cg.a&&T(cg.h)&&T(cg.a),h0=two?cg.h:S.teams[0].id,a0=two?cg.a:S.teams[1].id,o=Object.assign(suNew(h0,a0),{setM:0}),lg=S.games[S.games.length-1];
  if(lg&&T(lg.h)&&T(lg.a)){const gm=S.games.filter(x=>(x.m||x.id)==(lg.m||lg.id)),w=k=>gm.filter(x=>x.sc[k]>x.sc[k=='H'?'A':'H']&&x.done).length;const f=fmtOf(lg);const top=Math.max(...gm.map(x=>x.set));if(lg.done&&!gm.some(x=>x.end)&&w('H')<f.w&&w('A')<f.w&&top<maxSets(f)){Object.assign(o,suNew(lg.h,lg.a),{setM:0,m:lg.m||lg.id,set:top+1,sw:lg.sw?0:1,srv:lg.f=='H'?'A':'H'})}}
  return o})());const prev=u.m&&S.games.find(x=>(x.m||x.id)==u.m),sf=prev?fmtOf(prev):{w:opt().win,p:opt().p,tb:15};
 if(u.m&&!u.setM){const mx=Math.max(0,...S.games.filter(x=>(x.m||x.id)==u.m).map(x=>x.set));u.set=Math.max(u.set,mx+1)}u.set=Math.min(maxSets(sf),u.set);autoZ(u);
 const Lk=u.sw?'A':'H',Rk=u.sw?'H':'A',tid=k=>k=='H'?u.h:u.a,key=k=>k=='H'?'lh':'la',sk=k=>k=='H'?'sh':'sa',
 lslot=(k,side,ph)=>{const t=T(tid(k))||{players:[]},P=suPlan(u,k),n=P[ph],c=tcol({col:lcolOf(t)}),sel=UI.pk&&UI.pk.from=='l'&&UI.pk.ph==ph&&UI.pk.key==key(k);return`<div class='lslot ${side} ${ph}${n?'':' empty'}${sel?' sel':''}' data-a='lslot' data-k='${k}' data-ph='${ph}' data-n='${n}' title='${ph=='a'?'Libero in der Annahme (Gegnerin schlägt auf)':'Libero beim eigenen Aufschlag (Abwehr)'}' style='${n?`background:${c.hx};color:${c.tx}`:''}'>${n?`<b>${n}</b>`:`<b class='pl'>L</b>`}<i>${ph=='a'?'Ann':'Abw'}</i></div>`},
 tO=v=>S.teams.map(t=>`<option value="${t.id}" ${t.id==v?"selected":""}>${esc(t.name)}</option>`).join(""),
 slots=k=>{const t=T(tid(k))||{players:[]},arr=u[key(k)],col=tcol(T(tid(k))),sz=arr.indexOf(u[sk(k)]);
  return[1,2,3,4,5,6].map(z=>{const n=arr[z],p=t.players.find(p=>p.n==n),m=CM[z],q=pos(k,m[0],m[1]);
   const sel=UI.pk&&UI.pk.from=='s'&&UI.pk.key==key(k)&&UI.pk.z==z;return`<div class='pc slot ${k}${n?'':' empty'}${sel?' sel':''}' data-a='slot' data-key='${key(k)}' data-z='${z}' data-n='${n}' style='left:${q[0]*5}%;top:${q[1]/11*100}%;${n?`background:${col.hx};color:${col.tx}`:''}'>${n?`<b>${n}</b><i>${zd(roleFor(arr,sz,z))} ${esc(p?p.name:'')}</i>${(u[sk(k)]==n||(p&&p.pos=='S')||!u[sk(k)])?`<u data-a='star' data-sk='${sk(k)}' data-n='${n}' class='zb${u[sk(k)]==n?' on':''}'>Z</u>`:''}`:`<b class='pl'>+</b>`}</div>`}).join('')},
 libTxt=k=>{const P=suPlan(u,k);if(!P.a&&!P.d)return'kein Libero';if(!P.on)return'ohne Automatik';const arr=u[key(k)],sz=arr.indexOf(u[sk(k)]),who=l=>sz<1?'Mitte':l.map(i=>arr[relZone(sz,i)]).filter(x=>x).map(x=>'#'+x).join(' ')||'niemand';
  const A=who(P.sa),D=who(P.sd);return P.a==P.d&&A==D?'für '+A:'Ann '+(P.a?'#'+P.a+' für '+A:'keiner')+' · Abw '+(P.d?'#'+P.d+' für '+D:'keiner')},
 bn=k=>{const t=T(tid(k))||{players:[]},arr=u[key(k)],Ls=libNs(suPlan(u,k));return`<div class='bench' data-a='benchdrop' data-key='${key(k)}'><div class='bt'>Bank · ${esc(t.name||'')}</div><label class='s2l'>2. Zuspielerin (nur 6-2)<select data-s2='${k}'><option value='0'>keine</option>${t.players.filter(p=>p.n!=u[sk(k)]&&!Ls.includes(p.n)).map(p=>`<option value='${p.n}' ${u.s2[k]==p.n?'selected':''}>#${p.n} ${esc(p.name)}</option>`).join('')}</select></label><button class='lpb' data-a='lpo' data-k='${k}'><b>Libero-Einsatz festlegen</b><small>${libTxt(k)}</small></button>`+t.players.filter(p=>!arr.includes(p.n)&&!Ls.includes(p.n)).map(p=>`<div class='bn${p.pos=='L'?' lb':''}${UI.pk&&UI.pk.from=='b'&&UI.pk.key==key(k)&&UI.pk.n==p.n?' sel':''}' data-a='pick' data-key='${key(k)}' data-n='${p.n}'><b>${p.n}</b><span>${esc(p.name)}</span><i>${zd(p.pos)}</i></div>`).join('')+`<div class='row qa'><input id='qn_${k}' type='number' min='1' step='1' placeholder='Nr'><input id='qm_${k}' placeholder='Name'><button data-a='qadd' data-k='${k}' title='Spielerin hinzufügen'>${ic('plus')}</button></div></div>`},
 zq=u.zq?`<div class='ov'><div class='pnl' style='max-width:440px'><h3>Welche Zuspielerin spielt Z?</h3><p>Zwei Zuspielerinnen stehen auf dem Feld (${esc(suT(u,u.zq.k).name)}). Üblicherweise spielt die Hinterfeld-Spielerin zu, die vordere agiert als Diagonalangreiferin.</p>${u.zq.c.map(q=>`<button data-a='zans' data-k='${u.zq.k}' data-n='${q.n}' class='${q.n==u.zq.b?'on':''}'>${pName(suT(u,u.zq.k),q.n)} (Zone ${q.z}, ${[1,5,6].includes(q.z)?'Hinterfeld':'Vorderfeld'})${q.n==u.zq.b?' · empfohlen':''}</button>`).join('')}</div></div>`:'';
 const miss=['H','A'].filter(k=>!u[sk(k)]).map(k=>esc((T(tid(k))||{}).name)).join(', '),pk=UI.pk,
 pkTxt=!pk?'':pk.from=='b'?`#${pk.n} ausgewählt: Zone oder L antippen.`:pk.from=='s'?`#${pk.n} ausgewählt: andere Zone antippen zum Tauschen, Bank oder noch einmal antippen zum Entfernen.`:`Libero #${pk.n} ausgewählt: noch einmal oder die Bank antippen zum Entfernen.`,
 cg=G(),mid=u.m||(cg&&cg.h==u.h&&cg.a==u.a&&!cg.done&&!cg.end?cg.m||cg.id:0),mine=mid?S.games.filter(g=>(g.m||g.id)==mid).sort((a,b)=>a.set-b.set):[];
 return`<div class='pad setup'><div class='row'>Heim <select data-su="h">${tO(u.h)}</select><button data-a='tsw' class='ib' title='Heim und Gast tauschen'>${ic('swap')}</button>Gast <select data-su="a">${tO(u.a)}</select> Satz <select data-su="set">${Array.from({length:maxSets(sf)},(_,i)=>i+1).map(n=>`<option ${n==u.set?"selected":""}>${n}</option>`).join("")}</select> ${prev?`<span class='fine'>${sf.w} Gewinnsätze bis ${sf.p}</span>`:`<select data-fmt class='fmtb' title='Spielformat'>${[[3,25],[2,25],[3,20],[2,20]].map(([w,p])=>`<option value='${w}-${p}' ${sf.w==w&&sf.p==p?'selected':''}>${w} Gewinnsätze bis ${p}</option>`).join('')}</select>`}
 <button data-a='clr' title='Alle Spielerinnen auf die Bank setzen'>Alle auf die Bank</button><button data-a='wz'>${ic('setup')}Annahme-Standard</button><button data-a='start' class='on go'>Satz ${u.set} starten</button></div>
 ${tribSet()?`<p class='fine tribhint'>Tribünen-Ansicht ist an: <b>${esc((T(tid(Lk))||{}).name)}</b> (hier links) steht beim Erfassen unten, bei dir. Sonst mit ${ic('swap')} die Seiten tauschen.</p>`:''}
 <p class='msg'>${esc(msg)||pkTxt||(miss?`Keine Zuspielerin erkannt (${miss}): auf das Z einer Spielerin tippen.`:'Trikots ziehen oder antippen.')}</p>
 <div class='stage setupstage'>${bn(Lk)}<div class='ct'>${PLAINCT}${slots('H')}${slots('A')}${lslot(Lk,'l','a')}${lslot(Lk,'l','d')}${lslot(Rk,'r','a')}${lslot(Rk,'r','d')}${balls(u.srv,'srvsu',Lk)}<div class='swb'><button data-a='swap' class='${u.sw?'on':''}' title='Seiten tauschen'>${ic('swap')}</button></div>${[[Lk,'l'],[Rk,'r']].map(([k,s])=>`<div class='rotb ${s}'><button data-a='rotu' data-k='${k}' data-v='1' title='Aufstellung eine Position weiterdrehen'>${ic('rotr')}</button><button data-a='rotu' data-k='${k}' data-v='-1' title='Eine Position zurückdrehen'>${ic('rotl')}</button></div>`).join('')}<div class='tl l'>${esc((T(tid(Lk))||{}).name)}</div><div class='tl r'>${esc((T(tid(Rk))||{}).name)}</div></div>${bn(Rk)}</div>
 ${mine.length?`<h3>Sätze dieses Spiels ${mine.some(x=>x.end)?`<em class='bkst ok'>beendet</em> <button data-a='mreopen' data-v='${mid}'>Wieder öffnen</button>`:`<button data-a='mend' data-v='${mid}'>${ic('flag')}Spiel beenden</button>`}</h3>`:''}`+mine.map(g=>`<div class='row'>Satz ${g.set}: ${esc(T(g.h).name)} ${g.sc.H}:${g.sc.A} ${esc(T(g.a).name)} <button data-a='open' data-v='${g.id}' class='${g.id==S.cur?'on':''}'>Öffnen</button>${g.set==mine[mine.length-1].set?`<button data-a='gdel' data-v='${g.id}' class='bad'>${ic('trash')}Satz löschen</button>`:''}</div>`).join('')+`</div>${zq}`}
