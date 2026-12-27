/* AlliScout · Nach dem Spiel: Satzverlauf, Gegnerblatt, Spielerinnenbogen */

/* Nur fuer beendete Spiele: beim Scouten selbst gibt es diese Seiten nicht */
const finishedIds=()=>new Set(matchList().filter(m=>m.done).map(m=>m.id));
const matchDone=g=>!!g&&finishedIds().has(g.m||g.id);
const reportable=g0=>!!g0&&(g0.vir?g0.sets.some(x=>matchDone(x.g)):matchDone(g0));
const REPV=['verl','video','rep'];

/* Daten fuer einen Bogen: Ereignisse, Mannschaft und die zugrunde liegenden Saetze */
function repData(g0,k){
 let g,sets;
 if(g0.vir){const fin=finishedIds(),ids=[...new Set(g0.sets.map(x=>x.g.m||x.g.id))].filter(id=>fin.has(id));
  g=teamGame(g0.h,ids);k='H';sets=g.sets}
 else{g=aggG(g0);sets=setsOf(g0).filter(x=>x.ev.length).map(x=>({g:x,k}))}
 const M=new Map();sets.forEach(({g:s,k:sk})=>{const id=s.m||s.id;if(!M.has(id))M.set(id,{t:s.ev.length?s.ev[0].t:s.t0,h:s.h,a:s.a,sk,sets:[]});M.get(id).sets.push(s)});
 const matches=[...M.values()].map(m=>{const w=x=>m.sets.filter(s=>s.done&&s.sc[x]>s.sc[opp(x)]).length;
  return{date:dstr(m.t),h:tnm(m.h),a:tnm(m.a),res:w('H')+':'+w('A'),pts:m.sets.map(s=>s.sc.H+':'+s.sc.A).join(', ')}});
 const tid=g0.vir?g0.h:k=='H'?g0.h:g0.a;
 return{g,k,sets,matches,tid,name:tnm(tid),ev:g.ev.filter(e=>e.k==k),part:sets.length}}

/* ---------- kleines Spielfeld als SVG, die betrachtete Mannschaft schlaegt von links ---------- */
const flip=a=>a.map((v,i)=>i%2?11-v:20-v);
function repCourt(list,k,label){const f=v=>Math.round(v*100)/10,arr=[];
 const order={s:0,f:1,k:2};
 list.filter(e=>e.p).sort((a,b)=>order[catOf(a)]-order[catOf(b)]).forEach(e=>{
  const c=catOf(e),col=CAT[c],p=(k=='A'?flip(e.p):e.p).map(f),d=e.d?(k=='A'?flip(e.d):e.d).map(f):null,w=c=='k'?2:1.1;
  const [x0,y0,x1,y1]=p,arc=e.act=='A'&&e.ty=='t';let cx=0,cy=0;if(arc){cx=(x0+x1)/2;cy=(y0+y1)/2-Math.max(7,Math.hypot(x1-x0,y1-y0)*.3)}
  const tx=d?d[2]:x1,ty=d?d[3]:y1,an=d?Math.atan2(ty-y1,tx-x1):arc?Math.atan2(y1-cy,x1-cx):Math.atan2(y1-y0,x1-x0),
   pt=(a,l)=>`${(tx-l*Math.cos(an+a)).toFixed(1)},${(ty-l*Math.sin(an+a)).toFixed(1)}`;
  arr.push(`<g stroke='${col}' fill='${col}' opacity='${c=='s'?.65:1}'><path d='M${x0},${y0}${arc?`Q${cx.toFixed(1)},${cy.toFixed(1)} `:'L'}${x1},${y1}' fill='none' stroke-width='${w}'${e.act=='A'&&e.ty=='s'?" stroke-dasharray='4 3'":''}/><circle cx='${x0}' cy='${y0}' r='1.4'/>${d?`<path d='M${x1},${y1-3}v6' stroke-width='2.4'/><path d='M${x1},${y1}L${tx},${ty}' fill='none' stroke-width='${w}' stroke-dasharray='1 3' stroke-linecap='round'/>`:''}${c=='f'?`<path d='M${tx-2.6},${ty-2.6}l5.2,5.2M${tx+2.6},${ty-2.6}l-5.2,5.2' stroke-width='1.5' fill='none'/>`:c=='k'?`<polygon points='${tx},${ty} ${pt(.45,6.5)} ${pt(-.45,6.5)}' stroke='none'/>`:`<circle cx='${tx}' cy='${ty}' r='1.8' stroke='none'/>`}</g>`)});
 return`<svg class='rcourt' viewBox='0 0 200 110' role='img' aria-label='${esc(label||'Spielfeld')}'><rect x='0' y='0' width='200' height='110' fill='#e8edf3'/><rect x='10' y='10' width='180' height='90' fill='#fffdf7'/><rect x='70' y='10' width='60' height='90' fill='#f4efe2'/><g stroke='#8b97a8' stroke-width='.7' fill='none'><path d='M70,10V100M130,10V100'/><rect x='10' y='10' width='180' height='90' stroke-width='1.2'/></g><path d='M100,6V104' stroke='#003781' stroke-width='2.4'/>${arr.join('')}</svg>`}

/* ---------- Bausteine ---------- */
const rtable=(head,rows,cls)=>rows.length?`<table class='rt ${cls||''}'><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`:`<p class='rnone'>Dazu ist nichts erfasst.</p>`;
const share=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const most=(list,key)=>{const m=new Map();list.forEach(x=>{const k=key(x);if(k!=null&&k!=='')m.set(k,(m.get(k)||0)+1)});const best=[...m].sort((a,b)=>b[1]-a[1])[0];return best?{v:best[0],n:best[1],of:[...m.values()].reduce((a,b)=>a+b,0)}:null};
const who=(d,n)=>`#${n} ${esc(pn({h:d.tid,a:d.tid},'H',n))}`.trim();
/* Zuspielentscheidungen je Satz: der Laeufer gehoert zur jeweiligen Mannschaft */
const repSets=d=>d.sets.flatMap(({g:s,k})=>distrib(s,k));
const ZCOL=[['4','Pos 4'],['3','Pos 3'],['2','Pos 2'],['H','Hinterfeld']];
/* Ballwechsel nach Laeufern: Side-out (bei Aufschlag der anderen) und Break (beim eigenen Aufschlag) */
function byRot(d){const r=[0,1,2,3,4,5].map(()=>({so:0,soN:0,br:0,brN:0}));
 d.g.pts.forEach(p=>{if(!p.r)return;const x=r[p.r[d.k]];if(!x)return;if(p.s!=d.k){x.soN++;if(p.w==d.k)x.so++}else{x.brN++;if(p.w==d.k)x.br++}});return r}
function repHead(title,d){const n=d.matches.length;
 return`<div class='rhead'><h2>${title}</h2><p>${n==1?'Grundlage: ':`Grundlage: ${n} Spiele, ${d.part} Sätze<br>`}${d.matches.map(m=>`${m.date} · ${esc(m.h)} – ${esc(m.a)} <b>${m.res}</b> (${m.pts})`).join('<br>')}</p></div>${repDepth(d)}`}
function repDepth(d){const x=depth(d.sets.map(s=>s.g));return x.short.length?`<p class='rwarn'>Nicht alles wurde gleich genau erfasst: ${x.short.join(', ')}.</p>`:''}
const repFoot=()=>`<p class='rfoot'>AlliScout ${APP_VER} · Enthält Namen und Nummern: nur im Trainerteam weitergeben.</p>`;

/* ---------- Gegnerblatt ---------- */
function glance(d,players,rots,dist){const out=[];
 const atk=players.filter(p=>p.s.ak>=2).sort((a,b)=>b.s.ak-a.s.ak)[0];
 if(atk){const a=d.ev.filter(e=>e.act=='A'&&e.pl==atk.n),from=most(a,e=>e.fz||e.z?atkZ(e):null),to=most(a.filter(e=>e.res=='#'),e=>e.to);
  out.push(`<b>Gefährlichste Angreiferin:</b> ${who(d,atk.n)} mit ${atk.s.ak} Punkten bei ${atk.s.A_} Angriffen${from?`, meist von Position ${from.v}`:''}${to&&to.n>=3&&to.n/to.of>=.3?`. Ihre Punkte landen am häufigsten in Zone ${to.v} (${to.n} von ${to.of})`:''}.`)}
 const rec=players.filter(p=>p.s.R_>=5).sort((a,b)=>a.s.rpos/a.s.R_-b.s.rpos/b.s.R_)[0];
 if(rec)out.push(`<b>Aufschlagziel:</b> ${who(d,rec.n)} hat mit ${share(rec.s.rpos,rec.s.R_)} die schwächste positive Annahme (${rec.s.R_} Annahmen).`);
 const srv=players.filter(p=>p.s.ace>=2).sort((a,b)=>b.s.ace-a.s.ace)[0];
 if(srv)out.push(`<b>Vorsicht beim Aufschlag:</b> ${who(d,srv.n)} mit ${srv.s.ace} Assen und ${srv.s.se} Fehlern bei ${srv.s.S_} Aufschlägen.`);
 const weak=rots.map((r,i)=>({i,r})).filter(x=>x.r.soN>=6).sort((a,b)=>a.r.so/a.r.soN-b.r.so/b.r.soN)[0];
 if(weak)out.push(`<b>Schwächster Läufer:</b> Läufer ${lno(weak.i)} macht nach eigener Annahme nur in ${share(weak.r.so,weak.r.soN)} der Ballwechsel den Punkt (${weak.r.soN} Ballwechsel). Dort mit Druck aufschlagen.`);
 [['Nach guter Annahme',x=>x.pq&&x.pq.src=='R'&&'#+'.includes(x.pq.q)],['Nach schwacher Annahme',x=>x.pq&&x.pq.src=='R'&&'!-/'.includes(x.pq.q)]].forEach(([t,f])=>{
  const a=dist.filter(f);if(a.length<6)return;const m=most(a,x=>x.col);out.push(m.n/m.of<.45?`<b>${t}:</b> Zuspiel verteilt, höchstens ${share(m.n,m.of)} auf eine Position (${m.of} Zuspiele).`:`<b>${t}:</b> ${share(m.n,m.of)} der Zuspiele gehen ${m.v=='H'?'ins Hinterfeld':'auf Position '+m.v} (${m.n} von ${m.of}).`)});
 return out.length?`<ul class='rglance'>${out.map(t=>`<li>${t}</li>`).join('')}</ul>`:`<p class='rnone'>Noch zu wenige Aktionen für eine Einschätzung.</p>`}

function scoutSheet(d){
 const nums=[...new Set(d.ev.filter(e=>e.pl&&e.act!='P').map(e=>e.pl))].sort((a,b)=>a-b),players=nums.map(n=>({n,s:pstat(d.g.ev,d.k,n)})),rots=byRot(d),dist=repSets(d);
 const attackers=players.filter(p=>p.s.A_>=1).sort((a,b)=>b.s.A_-a.s.A_);
 const card=p=>{const a=d.ev.filter(e=>e.act=='A'&&e.pl==p.n),ty=['h','s','t'].map(c=>{const n=a.filter(e=>(e.ty||'h')==c).length;return n?`${TYL[c]} ${n}`:''}).filter(Boolean).join(' · ');
  return`<div class='rcard'><div class='rch'><b>${who(d,p.n)}</b><span>${p.s.A_} Angriffe · Kill ${share(p.s.ak,p.s.A_)} · Eff ${Math.round(p.s.eff*100)}%</span></div>${repCourt(a,d.k,'Angriffe '+who(d,p.n))}<small>${ty}</small></div>`};
 const serves=players.filter(p=>p.s.S_).sort((a,b)=>b.s.ace-a.s.ace||b.s.S_-a.s.S_).map(p=>{const a=d.ev.filter(e=>e.act=='S'&&e.pl==p.n),ty=most(a,e=>e.ty||'F'),to=most(a,e=>e.to);
  return[who(d,p.n),p.s.S_,p.s.ace,p.s.se,ty?TYL[ty.v]:'–',to?`Zone ${to.v} (${to.n} von ${to.of})`:'–']});
 const recs=players.filter(p=>p.s.R_).sort((a,b)=>a.s.rpos/a.s.R_-b.s.rpos/b.s.R_||b.s.R_-a.s.R_).map(p=>[who(d,p.n),p.s.R_,share(p.s.rpos,p.s.R_),p.s.Rf?share(p.s.rperf,p.s.Rf):'–',p.s.re]);
 const set=ri=>{const a=dist.filter(x=>x.r==ri);return[`Läufer ${lno(ri)}`,a.length,...ZCOL.map(([c])=>share(a.filter(x=>x.col==c).length,a.length))]};
 const LOrder=[0,1,2,3,4,5].sort((a,b)=>lno(a)-lno(b));
 return`<section class='rpage'>${repHead('Gegnerblatt: '+esc(d.name),d)}<h3>Auf einen Blick</h3>${glance(d,players,rots,dist)}
  <div class='rcols'><div><h3>Annahme, schwächste zuerst</h3>${rtable(['Spielerin','Ann.','positiv','perfekt','Fehler'],recs)}</div>
  <div><h3>Zuspiel je Läufer</h3>${rtable(['','Zusp.',...ZCOL.map(x=>x[1])],dist.length?LOrder.map(set):[])}
  <h3>Ballwechsel je Läufer</h3>${rtable(['','Side-out','Break'],d.g.pts.length?LOrder.map(i=>[`Läufer ${lno(i)}`,`${share(rots[i].so,rots[i].soN)} <small>${rots[i].so}/${rots[i].soN}</small>`,`${share(rots[i].br,rots[i].brN)} <small>${rots[i].br}/${rots[i].brN}</small>`]):[])}</div></div>${repFoot()}</section>
  <section class='rpage'><h3>Angriffsrichtungen: ${esc(d.name)} greift von links an</h3><p class='rleg'><i class='mk'></i>Punkt <i class='ms'></i>weiter im Spiel <i class='mf'></i>Fehler oder geblockt · gestrichelt Shot, Bogen Tipp</p><div class='rgrid'>${attackers.map(card).join('')||"<p class='rnone'>Keine Angriffe erfasst.</p>"}</div>
  <h3>Aufschlag</h3>${rtable(['Spielerin','Aufschl.','Asse','Fehler','meist','häufigstes Ziel'],serves)}${repFoot()}</section>`}

/* ---------- Spielerinnenbogen: eine Seite je Spielerin, nur eigene Zahlen und der Mannschaftsschnitt ---------- */
const repPlayers=d=>[...new Set(d.ev.filter(e=>e.pl&&e.act!='P'&&e.act!='E').map(e=>e.pl))].sort((a,b)=>a-b);
function playerSheet(d,n){const s=pstat(d.g.ev,d.k,n),t=pstat(d.g.ev,d.k),a=d.ev.filter(e=>e.pl==n);
 const tile=(l,v,sub)=>`<div class='rtile'><span>${l}</span><b>${v}</b><small>${sub}</small></div>`;
 const perSet=d.sets.map(({g:x,k})=>{const e=evQ(x),p=pstat(e,k,n);return{x,k,p,any:e.some(v=>v.k==k&&v.pl==n&&v.act!='P')}}).filter(r=>r.any);
 const multi=d.matches.length>1,setRows=perSet.map(r=>[`${multi?dstr(r.x.ev[0].t)+' · ':''}Satz ${r.x.set}`,r.p.pts,r.p.S_?`${r.p.ace} / ${r.p.se} <small>(${r.p.S_})</small>`:'–',r.p.R_?`${share(r.p.rpos,r.p.R_)} <small>(${r.p.R_})</small>`:'–',r.p.A_?`${share(r.p.ak,r.p.A_)} <small>(${r.p.A_})</small>`:'–']);
 const atk=a.filter(e=>e.act=='A'),srv=a.filter(e=>e.act=='S');
 return`<section class='rpage'>${repHead(who(d,n)+' <span class=\'rteam\'>'+esc(d.name)+'</span>',d)}
  <div class='rtiles'>${tile('Punkte',s.pts,`${s.ak} Angriff · ${s.ace} Ass · ${s.bp} Block`)}
  ${tile('Angriff Kill',share(s.ak,s.A_),`Team ${share(t.ak,t.A_)} · ${s.A_} Angriffe`)}
  ${tile('Effizienz Angriff',s.A_?Math.round(s.eff*100)+'%':'–',`Team ${t.A_?Math.round(t.eff*100)+'%':'–'}`)}
  ${tile('Annahme positiv',share(s.rpos,s.R_),`Team ${share(t.rpos,t.R_)} · ${s.R_} Annahmen`)}
  ${tile('Aufschlag',s.S_?`${s.ace} : ${s.se}`:'–',`Asse : Fehler · ${s.S_} Aufschläge`)}
  ${tile('Abwehr',s.D_?share(s.dpos,s.D_):'–',s.D_?`positiv · ${s.D_} Aktionen`:'nichts erfasst')}</div>
  <div class='rcols'><div><h3>Angriffe</h3>${atk.length?repCourt(atk,d.k,'Angriffe'):"<p class='rnone'>Keine Angriffe.</p>"}</div><div><h3>Aufschläge</h3>${srv.length?repCourt(srv,d.k,'Aufschläge'):"<p class='rnone'>Keine Aufschläge.</p>"}</div></div>
  <p class='rleg'><i class='mk'></i>Punkt <i class='ms'></i>weiter im Spiel <i class='mf'></i>Fehler oder geblockt</p>
  <div class='rcols'><div><h3>Satz für Satz</h3>${rtable(['','Pkt','Asse / Fehler','Annahme pos.','Kill'],setRows)}</div>
  <div class='rnotes'><h3>Das lief gut</h3><i></i><i></i><i></i><h3>Daran arbeiten wir</h3><i></i><i></i><i></i></div></div>${repFoot()}</section>`}

/* ---------- Satzverlauf ---------- */
/* Ballwechsel eines Satzes mit Stand, Aufschlaegerin und den Eingriffen dazwischen */
function setFlow(s){const sc={H:0,A:0},r=[],marks=[];
 const mark=j=>{if(j.t=='to'||j.t=='sub'||j.t=='lsub')marks.push({at:r.length,t:j.t,k:j.k,out:j.out,inn:j.inn})};
 toSteps(s).forEach(st=>{if(st.j){mark(st.j);return}st.ev.forEach(e=>e.j&&mark(e.j));if(!st.w)return;
  const sv=st.ev.find(e=>!e.j&&e.act=='S'),p=s.pts[r.length];sc[st.w]++;r.push({w:st.w,s:p?p.s:sv?sv.k:'',srv:sv?sv.pl:0,H:sc.H,A:sc.A})});
 return{r,marks}}
/* Serien: mindestens drei Punkte in Folge */
function runsOf(r,min){const out=[];for(let i=0;i<r.length;){let j=i;while(j+1<r.length&&r[j+1].w==r[i].w)j++;
  if(j-i+1>=(min||3)){const b=i?r[i-1]:{H:0,A:0};out.push({k:r[i].w,i,j,n:j-i+1,from:b.H+':'+b.A,to:r[j].H+':'+r[j].A,srv:r.slice(i,j+1).find(x=>x.s==r[i].w&&x.srv)})}i=j+1}return out}
function flowSvg(s,f,W){const r=f.r,H=W<700?250:210,pad=34,n=Math.max(r.length,2),x=i=>pad+(W-pad-8)*i/n,max=Math.max(3,...r.map(p=>Math.abs(p.H-p.A))),mid=H/2,y=v=>mid-v*(mid-20)/max;
 const col={H:tcol(T(s.h)).hx,A:tcol(T(s.a)).hx},runs=runsOf(r);
 let pts=[[x(0),y(0)]];r.forEach((p,i)=>pts.push([x(i+1),y(p.H-p.A)]));
 const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
 const grid=[];for(let v=-max;v<=max;v++)if(v%(max>8?4:2)==0)grid.push(`<path d='M${pad},${y(v)}H${W-8}' stroke='${v?'#e1e7ef':'#8b97a8'}'/><text x='${pad-6}' y='${y(v)+4}' text-anchor='end'>${v>0?'+':''}${v}</text>`);
 return`<svg class='rflow' viewBox='0 0 ${W} ${H}' role='img' aria-label='Punktverlauf Satz ${s.set}'>${runs.map(q=>`<rect x='${x(q.i)}' y='8' width='${x(q.j+1)-x(q.i)}' height='${H-16}' fill='${col[q.k]}' opacity='.13'/><text x='${(x(q.i)+x(q.j+1))/2}' y='${q.k=='H'?18:H-10}' text-anchor='middle' class='run'>${q.n}</text>`).join('')}${grid.join('')}
  ${f.marks.filter(m=>m.t=='to').map(m=>`<path d='M${x(m.at)},8V${H-8}' stroke='${col[m.k]}' stroke-width='1.6' stroke-dasharray='5 4'/><text x='${x(m.at)+3}' y='${m.k=='H'?34:H-26}' class='to'>AZ</text>`).join('')}
  ${f.marks.filter(m=>m.t!='to').map(m=>`<path d='M${x(m.at)},${m.k=='H'?8:H-8}l-5,${m.k=='H'?-7:7}h10z' fill='${col[m.k]}'/>`).join('')}
  <path d='${line}' fill='none' stroke='#10253d' stroke-width='2.2' stroke-linejoin='round'/>${r.map((p,i)=>`<circle cx='${x(i+1)}' cy='${y(p.H-p.A)}' r='3.4' fill='${col[p.w]}'><title>${p.H}:${p.A}</title></circle>`).join('')}</svg>`}
function flowHtml(g0,W){W=W||1000;const sets=setsOf(g0).filter(s=>s.pts.length),h=tnm(g0.h),a=tnm(g0.a),nm=k=>k=='H'?h:a;
 const dot=k=>`<i class='rdot' style='background:${tcol(T(k=='H'?g0.h:g0.a)).hx}'></i>`;
 return`<p class='rleg'>Kurve: Vorsprung von ${dot('H')}<b>${esc(h)}</b> (oben) gegenüber ${dot('A')}<b>${esc(a)}</b> (unten). Farbig hinterlegt: 3 Punkte und mehr in Folge. AZ = Auszeit, Dreieck = Wechsel.</p>`+
 sets.map(s=>{const f=setFlow(s),runs=runsOf(f.r),lead=k=>Math.max(0,...f.r.map(p=>k=='H'?p.H-p.A:p.A-p.H));
  return`<section class='rset'><h3>Satz ${s.set} · ${s.sc.H}:${s.sc.A}</h3><p class='rsub'>Größter Vorsprung: ${esc(h)} ${lead('H')}, ${esc(a)} ${lead('A')}${f.marks.some(m=>m.t=='to')?' · Auszeiten beim Stand '+f.marks.filter(m=>m.t=='to').map(m=>{const p=f.r[m.at-1];return(p?p.H+':'+p.A:'0:0')+' ('+esc(nm(m.k))+')'}).join(', '):''}</p>${flowSvg(s,f,W)}
  ${runs.length?`<ul class='rruns'>${runs.map(q=>`<li>${dot(q.k)}<b>${q.from} → ${q.to}</b> ${q.n} Punkte ${esc(nm(q.k))}${q.srv?`, Aufschlag #${q.srv.srv} ${esc(pn(g0,q.k,q.srv.srv))}`:''}</li>`).join('')}</ul>`:"<p class='rsub'>Keine Serie ab drei Punkten.</p>"}</section>`}).join('')}

/* ---------- Ansicht, Drucken, Sichern ---------- */
/* Das Gegnerblatt zeigt zuerst die andere, der Spielerinnenbogen die eigene Mannschaft */
function repSide(g0){if(!g0||g0.vir||UI.sv!='rep'){UI.repk='';return}const key=(g0.m||g0.id)+(UI.bx||'geg');if(UI.repk==key)return;UI.repk=key;
 const own=['H','A'].filter(k=>{const t=T(k=='H'?g0.h:g0.a);return t&&t.own});if(own.length==1)UI.stT=UI.bx=='sp'?own[0]:opp(own[0])}
const REPCSS=`.rp{font:13px/1.35 'Barlow Semi Condensed',Arial,sans-serif;color:#10253d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rp h2{font-size:22px;margin:0 0 2px;color:#003781}.rp h3{font-size:15px;margin:10px 0 4px;color:#003781}.rp p{margin:2px 0}
.rpage{background:#fff;border:1px solid #cdd9e6;border-radius:10px;padding:14px;margin:0 0 12px;break-after:page}.rpage:last-child{break-after:auto}
.rhead p,.rsub,.rfoot{color:#52677f}.rfoot{font-size:11px;margin-top:10px!important}.rwarn{background:#fff3d6;padding:4px 8px;border-radius:6px}.rteam{font-size:14px;font-weight:600;color:#52677f}
.rglance{margin:0;padding-left:18px}.rglance li{margin:2px 0}
.rcols{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}.rcols>div{min-width:0}
.rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rcard{border:1px solid #cdd9e6;border-radius:8px;padding:5px;break-inside:avoid}.rch{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap}
.rcourt{width:100%;display:block}
table.rt{width:100%;border-collapse:collapse;font-size:12px;break-inside:avoid}table.rt th,table.rt td{border-bottom:1px solid #dbe3ee;padding:2px 5px;text-align:right}table.rt th:first-child,table.rt td:first-child{text-align:left}
.rtiles{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0}.rtile{border:1px solid #cdd9e6;border-radius:8px;padding:5px 7px}.rtile span,.rtile small{display:block;color:#52677f;font-size:11px}.rtile b{font-size:22px;color:#003781}
.rnotes i{display:block;border-bottom:1px solid #9aa9bd;height:22px}
.rleg i.mk,.rleg i.ms,.rleg i.mf,.rdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 4px 0 8px}.rleg i.mk{background:#00913a}.rleg i.ms{background:#7d8ea6}.rleg i.mf{background:#e3001b}
.rset{background:#fff;border:1px solid #cdd9e6;border-radius:10px;padding:10px 14px;margin:0 0 10px;break-inside:avoid}.rflow{width:100%;display:block}.rflow text{font:12px 'Barlow Semi Condensed',Arial,sans-serif;fill:#52677f}.rflow text.run{font-weight:700;fill:#10253d}.rflow text.to{font-weight:700}
.rruns{margin:4px 0 0;padding:0;list-style:none;columns:2}.rruns li{break-inside:avoid}.rnone{color:#52677f}
@media(max-width:800px){.rcols{grid-template-columns:1fr}.rgrid{grid-template-columns:1fr 1fr}.rtiles{grid-template-columns:repeat(3,1fr)}.rruns{columns:1}}
@media(max-width:520px){.rgrid{grid-template-columns:1fr}.rpage,.rset{padding:8px}.rp table.rt{font-size:11px}}`;
(()=>{try{const s=document.createElement('style');s.textContent=REPCSS+`#printroot{display:none}
@media print{body.printing>*{display:none!important}body.printing>#printroot{display:block!important}#printroot .rpage{border:0;border-radius:0;padding:0;margin:0}
#printroot .rcols{grid-template-columns:1fr 1fr}#printroot .rgrid{grid-template-columns:repeat(4,1fr)}#printroot .rcard{font-size:11px}#printroot .rtiles{grid-template-columns:repeat(6,1fr)}#printroot .rruns{columns:2}}`;document.head.appendChild(s)}catch(e){}})();

/* Was wird gerade gezeigt? Liefert Titel und Inhalt, fuer Bildschirm, Drucker und Datei gleich */
function repCurrent(){const g0=SG();if(!g0||!reportable(g0))return null;const kind=g0.vir?'geg':UI.stT;
 if(UI.sv=='verl'&&!g0.vir)return{title:matchBase(G()||g0)+'_Satzverlauf',body:flowHtml(g0)};
 if(UI.sv!='rep')return null;
 const d=repData(g0,g0.vir?'H':UI.stT),base=safeN((g0.vir?fstem():matchBase(G()||g0))+'_'+(UI.bx=='sp'?'Spielerinnenbogen':'Gegnerblatt')+'_'+d.name);
 if(UI.bx!='sp')return{title:base,body:scoutSheet(d)};
 const all=repPlayers(d),sel=all.includes(UI.bp)?[UI.bp]:all;
 return{title:base+(sel.length==1?'_'+sel[0]:''),body:sel.map(n=>playerSheet(d,n)).join('')||"<p class='rnone'>Keine Aktionen erfasst.</p>",d,all}}
function repHtml(g0){const c=repCurrent();if(!c)return'';
 const bar=(extra)=>`<div class='row rbar'>${extra}<span class='grow'></span><button data-a='rprint' class='on'>${ic('print')}Drucken / PDF</button><button data-a='rsave'>${ic('export')}Als Datei sichern</button></div>`;
 /* am Handy eine schmalere Zeichnung, damit die Kurve lesbar bleibt */
 if(UI.sv=='verl')return bar('')+`<div class='rp'>${innerWidth<700?flowHtml(g0,520):c.body}</div>`;
 const seg=`<div class='seg'><button data-a='rkind' data-v='geg' class='${UI.bx!='sp'?'on':''}'>Gegnerblatt</button><button data-a='rkind' data-v='sp' class='${UI.bx=='sp'?'on':''}'>Spielerinnenbogen</button></div>`;
 const pick=UI.bx=='sp'&&c.all?`<div class='row rpick'><button data-a='rpl' data-v='0' class='${c.all.includes(UI.bp)?'':'on'}'>Alle (${c.all.length})</button>${c.all.map(n=>`<button data-a='rpl' data-v='${n}' class='${UI.bp==n?'on':''}'>${who(c.d,n)}</button>`).join('')}</div>`:'';
 const note=UI.bx=='sp'?'':`<p class='fine'>Über ${esc(g0.vir?tnm(g0.h):tnm(UI.stT=='H'?g0.h:g0.a))}. ${g0.vir?'Grundlage sind die oben gewählten, beendeten Spiele.':'Die andere Mannschaft wählst du oben bei Heim / Gast.'}</p>`;
 return bar(seg)+note+pick+`<div class='rp'>${c.body}</div>`}
const repDoc=(title,body)=>`<!DOCTYPE html><html lang='de'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'><title>${esc(title)}</title><style>@page{size:A4 landscape;margin:10mm}body{margin:12px;background:#fff}${REPCSS}@media print{body{margin:0}.rpage{border:0;padding:0}.rcols{grid-template-columns:1fr 1fr}.rgrid{grid-template-columns:repeat(4,1fr)}.rcard{font-size:11px}.rtiles{grid-template-columns:repeat(6,1fr)}}</style></head><body><div class='rp'>${body}</div></body></html>`;
function printReport(){const c=repCurrent();if(!c)return;
 let p=document.getElementById('printroot');if(!p){p=document.createElement('div');p.id='printroot';document.body.appendChild(p)}
 p.innerHTML=`<div class='rp'>${c.body}</div>`;document.body.classList.add('printing');const old=document.title;document.title=c.title;
 let done=false;const back=()=>{if(done)return;done=true;document.body.classList.remove('printing');p.innerHTML='';document.title=old;removeEventListener('afterprint',back)};
 if(nativeApp()){setTimeout(()=>nativePrint(c.title).then(back),150);return}
 addEventListener('afterprint',back);setTimeout(back,60000);setTimeout(()=>window.print(),150)}
Object.assign(A7,{
 rkind:(a,d)=>{UI.bx=d.v},
 rpl:(a,d)=>{UI.bp=+d.v},
 rprint:()=>{printReport();return 0},
 rsave:()=>{const c=repCurrent();if(c)dl(c.title+'.html',repDoc(c.title,c.body));return 0},
});
