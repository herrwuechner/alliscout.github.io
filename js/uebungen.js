/* AlliScout · Übungen auf dem Spielfeld: Linien treffen, Zuschauen und nachzeichnen, Ballwechsel selbst erfassen */

/* ---------- Gemeinsames Übungsfeld ---------- */
/* Gedreht wie die eigene Erfassung: mit eingeschalteter Tribünen-Ansicht liegt das Netz quer, "du" stehst unten, sonst links */
const drSide=()=>tribSet()?'unten':'links';
function drCourt(){const rot=tribSet();return`<div class='drcourt'><div class='ct${rot?' rot':''}'>${courtSvg(rot?1:0)}<canvas id='dcv'${rot?" data-rot='1'":''}></canvas></div></div>`}
/* Zeichnet immer in Feldkoordinaten (20 x 11), auch auf dem gedrehten Feld */
function drPen(cv){const R=cv.getBoundingClientRect(),dpr=Math.max(1,Math.min(3,window.devicePixelRatio||1)),rot=!!cv.dataset.rot;cv.width=Math.round(R.width*dpr);cv.height=Math.round(R.height*dpr);
 const x=cv.getContext('2d'),W=rot?R.height:R.width,H=rot?R.width:R.height,f=W/20,h=H/11;rot?x.setTransform(0,-dpr,dpr,0,0,R.height*dpr):x.setTransform(dpr,0,0,dpr,0,0);
 return{x,f,h,clear:()=>x.clearRect(0,0,W,H)}}
function drLine(o,l,col,dash){const{x,f,h}=o,[a,b,c,d]=[l[0]*f,l[1]*h,l[2]*f,l[3]*h],w=Math.atan2(d-b,c-a),s=h*.45;x.save();x.lineCap='round';x.strokeStyle=col;x.fillStyle=col;x.lineWidth=Math.max(3,h*.09);
 if(dash)x.setLineDash([h*.28,h*.2]);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(c,d);x.lineTo(c-s*Math.cos(w-.45),d-s*Math.sin(w-.45));x.lineTo(c-s*Math.cos(w+.45),d-s*Math.sin(w+.45));x.fill();x.beginPath();x.arc(a,b,h*.12,0,7);x.fill();x.restore()}
/* Rechteck einer Zone (mit Unterfeld A bis D): Seite 0 = du, 1 = gegenueber */
function zRect(side,z,s){const g=[[4,3,2],[7,8,9],[5,6,1]];let r=0,c=0;g.forEach((row,i)=>row.forEach((v,j)=>{if(v==z){r=i;c=j}}));let d=r*3,l=c*3,n=3;
 if(s){n=1.5;d+=s=='A'||s=='B'?0:1.5;l+=s=='A'||s=='D'?0:1.5}
 return side==0?[10-d-n,1+l,n,n]:[10+d,10-l-n,n,n]}
function drZone(o,r,col){o.x.save();o.x.fillStyle=col;o.x.fillRect(r[0]*o.f,r[1]*o.h,r[2]*o.f,r[3]*o.h);o.x.restore()}
function drBall(o,x,y,lift){const c=o.x,r=o.h*.34*(1+lift*.55);c.save();c.fillStyle='rgba(0,20,45,.28)';c.beginPath();c.arc(x*o.f,y*o.h,o.h*.22,0,7);c.fill();
 c.fillStyle='#fff';c.strokeStyle='#0b1b2e';c.lineWidth=2;c.beginPath();c.arc(x*o.f,y*o.h,r,0,7);c.fill();c.stroke();c.strokeStyle='#d62839';c.lineWidth=r*.28;c.beginPath();c.arc(x*o.f,y*o.h,r*.55,.4,3.4);c.stroke();c.strokeStyle='#137a43';c.beginPath();c.arc(x*o.f,y*o.h,r*.55,3.9,6.3);c.stroke();c.restore()}
/* Ball nacheinander ueber die Wege fliegen lassen. Wird neu gezeichnet oder ein anderer Flug gestartet, endet dieser still */
let _fly=0;
function flyBall(cv,segs,ms,wait,done){const id=++_fly,o=drPen(cv);let i=0,t0=0;
 const step=now=>{if(id!=_fly||!cv.isConnected)return;if(!t0)t0=now+wait;const s=segs[i],k=(now-t0)/(s[4]?ms*.85:ms);if(k<0){requestAnimationFrame(step);return}
  const u=Math.min(1,k);o.clear();drBall(o,s[0]+(s[2]-s[0])*u,s[1]+(s[3]-s[1])*u,Math.sin(Math.PI*u)*(s[4]?1.4:.6));
  if(k<1){requestAnimationFrame(step);return}
  if(++i<segs.length){t0=now;requestAnimationFrame(step);return}
  setTimeout(()=>{if(id==_fly&&cv.isConnected){o.clear();done&&done()}},300)};
 requestAnimationFrame(step)}

/* ---------- Linien treffen und Zuschauen ---------- */
const DRN=10,SEEMS=[1500,950,600],SEELAB=['ruhig','normal','schnell'],LINELAB=['','Aufschlag','Angriff','Fein (A bis D)'];
const drRnd=a=>a[Math.random()*a.length|0],drR=(a,b)=>a+Math.random()*(b-a);
function lineTask(lv,prev){let t;do{if(lv==1)t={serve:1,to:drRnd([1,2,3,4,5,6,7,8,9])};
 else{t={from:drRnd([4,4,3,2,2,8,9]),to:drRnd([1,2,3,4,5,6,7,8,9])};if(lv==3){t.fs=drRnd(['A','B','C','D']);t.ts=drRnd(['A','B','C','D'])}else if(Math.random()<.12){t.out=1;t.to=0}}
 }while(prev&&t.to==prev.to&&t.from==prev.from);return t}
function seeTask(){const serve=Math.random()<.4?1:0,f=Math.random()<.5?0:1,at=(s,d,l)=>s==0?[10-d,1+l]:[10+d,10-l];let a,b;
 if(serve){a=[f==0?.5:19.5,drR(1.6,9.4)];b=at(1-f,drR(1,8.7),drR(.4,8.6))}
 else{a=at(f,Math.random()<.7?drR(.5,2.6):drR(3.3,5),drR(.6,8.4));b=Math.random()<.1?at(1-f,drR(9.3,9.7),drR(1,8)):at(1-f,drR(.6,8.6),drR(.4,8.6))}
 return{serve,f,a,b}}
const drNew=(k,lv)=>({k,lv,i:0,n:DRN,hit:0,sum:0,res:null,note:'',phase:k=='see'?'start':'draw',task:k=='see'?seeTask():lineTask(lv),t0:Date.now()});
const zName=p=>{const g=geo(p[0],p[1]);return g.out?'Aus':'Zone '+g.z};

function drAnswer(x0,y0,x1,y1){const d=UI.dr,t=d.task,a=geo(x0,y0),b=geo(x1,y1),line=[x0,y0,x1,y1];d.note='';
 if(d.k=='line'){if(x0>=10||x1<=10){d.note=`Ziehe von deiner Seite (${drSide()}) über das Netz ins gegnerische Feld.`;return}
  const okFrom=!!t.serve||(a.z==t.from&&(!t.fs||a.s==t.fs)),okTo=t.out?!!b.out:!b.out&&b.z==t.to&&(!t.ts||b.s==t.ts),ms=Date.now()-d.t0;
  d.res={ok:okFrom&&okTo,line,said:(t.serve?'':'aus '+a.z+(t.fs?szl(a.s):'')+' ')+(b.out?'ins Aus':'nach '+b.z+(t.ts?szl(b.s):'')),ms};if(d.res.ok){d.hit++;d.sum+=ms}}
 else{const same=(p,q)=>(p[0]<10)==(q[0]<10)&&zName(p)==zName(q),e0=Math.hypot(x0-t.a[0],y0-t.a[1]),e1=Math.hypot(x1-t.b[0],y1-t.b[1]);
  const side=(x0<10?0:1)==t.f,okFrom=side&&(!!t.serve||e0<=1.2||same([x0,y0],t.a)),okTo=e1<=1.2||same([x1,y1],t.b);
  d.res={ok:okFrom&&okTo,okFrom,okTo,side,e1,line};if(d.res.ok)d.hit++;d.sum+=Math.min(e1,9)}
 d.phase='done'}
function drNext(){const d=UI.dr;d.i++;d.res=null;d.note='';d.t0=Date.now();
 if(d.i>=d.n){const key=d.k+d.lv,old=(S.best||{})[key],v=d.k=='line'?{h:d.hit,t:d.hit?d.sum/d.hit/1000:0}:{h:d.hit,e:d.sum/d.n};d.old=old;
  if(!old||v.h>old.h||(v.h==old.h&&(d.k=='line'?v.t<old.t:v.e<old.e)))S.best=Object.assign({},S.best,{[key]:v});return}
 if(d.k=='see'){d.task=seeTask();d.phase='play'}else{d.task=lineTask(d.lv,d.task);d.phase='draw'}}
const num=v=>v.toFixed(1).replace('.',',');
const bestText=(k,lv)=>{const b=(S.best||{})[k+lv];return b?`${b.h}/${DRN}`:''};

function drTaskText(d){const t=d.task;
 if(d.k=='see')return d.phase=='start'?'Beobachte den Ball und merke dir Start und Ziel.<small>Danach zeichnest du seinen Weg auf das Feld.</small>':d.phase=='play'?'Achtung, der Ball kommt …':d.phase=='draw'?'Zeichne den Weg des Balls.<small>Vom Startpunkt zum Ziel ziehen.</small>':'Gestrichelt: so ist er geflogen.';
 if(t.serve)return`Aufschlag nach <b>Zone ${t.to}</b><small>Von deiner Seite (${drSide()}) ins gegnerische Feld ziehen.</small>`;
 if(t.out)return`Angriff aus <b>Zone ${t.from}</b>, der Ball geht <b>ins Aus</b><small>Ziehe bis hinter eine gegnerische Linie.</small>`;
 return`Angriff aus <b>${t.fs?t.from+szl(t.fs):'Zone '+t.from}</b> nach <b>${t.ts?t.to+szl(t.ts):'Zone '+t.to}</b>${t.fs?'<small>Am Netz liegen C (links) und B (rechts), dahinter D (links) und A (rechts), aus Sicht der Mannschaft.</small>':''}`}
function drFeedback(d){const r=d.res;if(!r)return d.note?`<p class='dfb no'>${d.note}</p>`:'';
 if(d.k=='line')return`<p class='dfb ${r.ok?'ok':'no'}'>${r.ok?'Getroffen: '+r.said+' · '+num(r.ms/1000)+' s':'Nicht getroffen: Du hast '+r.said+' gezeichnet.'}</p>`;
 const t=d.task,why=!r.side?'Die Richtung war andersherum.':!r.okTo?`Ziel war ${zName(t.b)}, du hast ${zName([r.line[2],r.line[3]])}.`:`Der Start war ${zName(t.a)}.`;
 return`<p class='dfb ${r.ok?'ok':'no'}'>${r.ok?(r.e1<=1?'Sehr genau':'Getroffen')+': ':'Nicht getroffen. '+why+' '}Abweichung am Ziel ${num(r.e1)} m</p>`}
function vDrill(){const d=UI.dr,title=d.k=='line'?'Linien treffen · '+LINELAB[d.lv]:'Zuschauen und nachzeichnen · '+SEELAB[d.lv];
 if(d.i>=d.n){const b=(S.best||{})[d.k+d.lv];return`<div class='pad learn'><div class='lesson'><h2>${title}</h2><p class='big'><b>${d.hit} von ${d.n}</b> getroffen</p><p>${d.k=='line'?(d.hit?'Im Schnitt '+num(d.sum/d.hit/1000)+' s je Treffer.':''):'Abweichung am Ziel im Schnitt '+num(d.sum/d.n)+' m.'}${d.old?' Bisher bestes Ergebnis: '+d.old.h+' von '+d.n+'.':''}${b&&d.old&&b.h==d.hit&&d.hit>=d.old.h?' Neues bestes Ergebnis.':''}</p>
  <p>${d.hit>=9?'Sehr gut. Du kannst die nächste Stufe wählen.':d.hit>=6?'Gute Grundlage. Eine weitere Runde festigt sie.':'Zuerst auf Genauigkeit achten, dann auf Tempo.'}</p><div class='row'><button class='on' data-a='drgo' data-k='${d.k}' data-v='${d.lv}'>Noch einmal</button><button data-a='drx'>Zur Übersicht</button></div></div></div>`}
 const btn=d.k=='see'&&d.phase=='start'?`<button class='on' data-a='drplay'>Los</button>`:d.phase=='done'?`<button class='on' data-a='drnext'>${d.i<d.n-1?'Weiter':'Ergebnis'}</button>`:d.k=='see'&&d.phase=='draw'?`<button data-a='drplay'>Noch einmal ansehen</button>`:'';
 return`<div class='pad learn drill'><div class='row dhead'><button data-a='drx'>Übersicht</button><b>${title}</b><span class='msg'>Aufgabe ${d.i+1} von ${d.n} · ${d.hit} getroffen</span></div>
 <div class='dinfo'><p class='dtask'>${drTaskText(d)}</p>${btn}${drFeedback(d)}</div>${drCourt()}</div>`}
/* Nach dem Neuzeichnen: Loesung zeigen, Ball abspielen, Eingabe annehmen */
function drBind(){const cv=document.getElementById('dcv'),d=UI.dr;if(!cv||!d||d.i>=d.n)return;const t=d.task;
 const paint=o=>{o.clear();const r=d.res;if(!r)return;if(d.k=='line'){if(!t.serve)drZone(o,zRect(0,t.from,t.fs),'rgba(255,196,0,.45)');if(!t.out)drZone(o,zRect(1,t.to,t.ts),'rgba(255,196,0,.55)')}
  else drLine(o,[...t.a,...t.b],'#fff',1);drLine(o,r.line,r.ok?'#0b6b33':'#b3122a')};
 if(d.k=='see'&&d.phase=='play'){cv.onpointerdown=null;flyBall(cv,[[...t.a,...t.b]],SEEMS[d.lv],500+Math.random()*600,()=>{d.phase='draw';render()});return}
 let o=drPen(cv),s=null;paint(o);
 let cur=null;
 cv.onpointerdown=e=>{if(!penOk(e,cur))return;if(d.phase!='draw'){if(d.phase=='done'){drNext();save();render()}return}cur={id:e.pointerId,type:e.pointerType,t:Date.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}if(o)o.clear();o=drPen(cv);s=ovXY(cv,e.clientX,e.clientY)};
 cv.onpointermove=e=>{if(!sameP(e,cur)||!s)return;const p=ovXY(cv,e.clientX,e.clientY);o.clear();drLine(o,[...s,...p],'#111')};
 cv.onpointerup=e=>{if(!sameP(e,cur)||!s)return;cur=null;const p=ovXY(cv,e.clientX,e.clientY),q=s;s=null;if(Math.hypot(p[0]-q[0],p[1]-q[1])<1){o.clear();return}drAnswer(q[0],q[1],p[0],p[1]);render()};
 cv.onpointercancel=e=>{if(!sameP(e,cur))return;cur=null;s=null;o.clear()}}
let _drRz=0;window.addEventListener('resize',()=>{clearTimeout(_drRz);_drRz=setTimeout(()=>{if(tab=='learn'&&UI.dr)drBind()},200)});

/* ---------- Ballwechsel selbst erfassen: echtes Erfassungsfeld, ohne Anleitung ---------- */
const RALLY=[
 {t:'Ass',sv:'A',x:'Der Gegner schlägt mit Float auf deine <b>Zone 5</b>. Deine <b>#7 Lea</b> bekommt den Ball nicht unter Kontrolle: <b>Fehler</b>.',
  st:[{a:'S',k:'A',to:5,ty:'F'},{a:'R',k:'H',pl:7,res:'='}]},
 {t:'Side-out über außen',sv:'A',x:'Float auf deine <b>Zone 6</b>. Die Libera <b>#3 Lisa</b> nimmt <b>perfekt</b> an, alle Angreiferinnen sind anspielbar. Angriff aus <b>Zone 4</b> diagonal in die gegnerische <b>Zone 5</b>: <b>Punkt</b>.',
  st:[{a:'S',k:'A',to:6,ty:'F'},{a:'R',k:'H',pl:3,res:'#'},{a:'A',k:'H',fz:4,to:5,res:'#'}]},
 {t:'Dein Aufschlag',sv:'H',x:'Du schlägst mit Float auf die gegnerische <b>Zone 5</b>. Die Annahme ist <b>negativ</b>, es bleibt nur ein Notzuspiel. Der Gegner greift aus seiner <b>Zone 4</b> an, der Ball geht <b>ins Aus</b>.',
  st:[{a:'S',k:'H',to:5,ty:'F'},{a:'R',k:'A',res:'-'},{a:'A',k:'A',fz:4,to:0,res:'='}]},
 {t:'Aufschlagfehler',sv:'A',x:'Der Gegner schlägt <b>ins Netz</b>.',
  st:[{a:'S',k:'A',res:'='}]},
 {t:'Tipp über die Mitte',sv:'H',x:'Du schlägst mit <b>Jump</b> auf <b>Zone 1</b>. Die Annahme ist <b>eingeschränkt</b>, ein erstes Tempo ist nicht mehr möglich. Der Gegner legt aus seiner <b>Zone 3</b> einen <b>Tipp</b> in deine <b>Zone 2</b>: <b>Punkt</b>.',
  st:[{a:'S',k:'H',to:1,ty:'J'},{a:'R',k:'A',res:'!'},{a:'A',k:'A',fz:3,to:2,ty:'t',res:'#'}]},
 {t:'Langer Ballwechsel',sv:'A',x:'<b>Jump</b> auf deine <b>Zone 1</b>, Annahme <b>positiv</b>. Angriff aus <b>Zone 2</b> in <b>Zone 5</b>: <b>abgewehrt</b>, der Gegner baut selbst auf. Er greift aus <b>Zone 4</b> in deine <b>Zone 5</b> an, auch <b>abgewehrt</b>. Dann die Pipe aus <b>Zone 8</b> in <b>Zone 1</b>: <b>Punkt</b>.',
  st:[{a:'S',k:'A',to:1,ty:'J'},{a:'R',k:'H',res:'+'},{a:'A',k:'H',fz:2,to:5,res:'-'},{a:'A',k:'A',fz:4,to:5,res:'-'},{a:'A',k:'H',fz:8,to:1,res:'#'}]}];
const TYNAME={F:'Float',J:'Jump',T:'Topspin',h:'Hart',s:'Shot',t:'Tipp'};
/* Vergleicht das Erfasste mit der Vorgabe: je Aktion was abweicht, dazu wie viele Angaben stimmen */
function rallyCheck(r,g){const ev=g.ev.filter(e=>'SRA'.includes(e.act));let ok=0,n=0;const zn=v=>v?'Zone '+v:'Aus';
 const items=r.st.map((s,i)=>{const e=ev[i],keys=['to','fz','pl','res','ty'].filter(k=>s[k]!=null),lab=AL7[s.a]+(s.a=='A'?(s.k=='H'?' (du)':' (Gegner)'):'');n+=keys.length;
  if(!e||e.act!=s.a||e.k!=s.k)return{lab,ok:0,txt:'fehlt'};const miss=[];
  for(const k of keys){const got=k=='to'?e.to||0:e[k];if(got==s[k]){ok++;continue}
   miss.push(k=='to'?`Ziel ${zn(got)} statt ${zn(s[k])}`:k=='fz'?`Start ${zn(got)} statt ${zn(s[k])}`:k=='pl'?`#${got} statt #${s[k]}`:k=='res'?`Bewertung ${got} statt ${s[k]}`:`${TYNAME[got]||'ohne Art'} statt ${TYNAME[s[k]]}`)}
  return{lab,ok:!miss.length,txt:miss.join(', ')}});
 const extra=ev.length-r.st.length;return{items,ok,n,extra:extra>0?extra:0}}
/* Wege des Balls fuer die Vorschau: Aufschlag, Zuspiel (hoch und weich), Angriff */
function rallyPath(r){const segs=[],mid=(k,z)=>zctr(k,z,'',1);
 for(const s of r.st){let a,b;if(s.a=='S'){a=s.k=='H'?[.5,8.5]:[19.5,2.5];b=s.to?mid(opp(s.k),s.to):[10,a[1]]}
  else if(s.a=='A'){a=mid(s.k,s.fz);b=s.to?mid(opp(s.k),s.to):[s.k=='H'?19.6:.4,a[1]]}else continue;
  const last=segs[segs.length-1];if(last&&s.a=='A')segs.push([last[2],last[3],a[0],a[1],1]);segs.push([a[0],a[1],b[0],b[1]])}
 return segs.map(q=>[...cn(q[0],q[1]),...cn(q[2],q[3]),q[4]||0])}
function rallyStart(i){const t=UI.tut||(UI.tut={rally:0,bak:JSON.stringify(S),bakPend:pend,sum:[],n:0,brief:0,i:0});t.rally=i;
 practiceGame(RALLY[i].sv,JSON.parse(t.bak).dev)}
function rallyCard(){const t=UI.tut,r=RALLY[t.rally],g=G(),v=document.getElementById('v');v.classList.add('tutm','rly');
 const head=`<div class='th1'><b>Ballwechsel ${t.rally+1}/${RALLY.length}: ${r.t}</b><span class='tp'><i style='width:${Math.round((t.rally+1)/RALLY.length*100)}%'></i></span></div>`;
 if(g.sc.H+g.sc.A==0)return`<div class='tutcard rcard'>${head}<p>${r.x}<small>Erfasse den Ballwechsel wie im Spiel. „Rückgängig“ nimmt den letzten Schritt zurück.</small></p><div class='tb'><button data-a='ryview'>Ansehen</button><button data-a='tutx'>Beenden</button></div></div>`;
 const c=rallyCheck(r,g);t.sum[t.rally]={ok:c.ok,n:c.n};const all=c.ok==c.n&&!c.extra,last=t.rally==RALLY.length-1,tot=t.sum.reduce((a,q)=>q?{ok:a.ok+q.ok,n:a.n+q.n}:a,{ok:0,n:0});
 return`<div class='tutcard rcard${all?' good':' warn'}'>${head}<div><p>${all?'<b>Alles richtig.</b>':`<b>${c.ok} von ${c.n}</b> Angaben richtig.`}${last?` Insgesamt ${tot.ok} von ${tot.n}.`:''}</p>
  <p class='rdesc'>${r.x}</p><ul>${c.items.map(q=>`<li class='${q.ok?'ok':'no'}'>${q.ok?'✓':'✗'} ${q.lab}${q.txt?': '+q.txt:''}</li>`).join('')}${c.extra?`<li class='no'>✗ ${c.extra} Aktion${c.extra>1?'en':''} zusätzlich erfasst</li>`:''}</ul></div>
  <div class='tb'><button data-a='ryagain'>Noch einmal</button>${last?`<button class='on' data-a='rydone'>Fertig</button>`:`<button class='on' data-a='rynext'>Nächster</button>`}<button data-a='tutx'>Beenden</button></div></div>`}
function rallyView(){const ct=document.querySelector('#v .ct');if(!ct)return;let cv=ct.querySelector('.rfly');if(cv)return;cv=document.createElement('canvas');cv.className='rfly';if(ct.classList.contains('rot'))cv.dataset.rot='1';ct.appendChild(cv);
 flyBall(cv,rallyPath(RALLY[UI.tut.rally]),900,300,()=>cv.remove())}

Object.assign(A7,{
 drgo:(a,d)=>{UI.dr=drNew(d.k,+d.v);window.scrollTo(0,0);const m=document.getElementById('v');if(m)m.scrollTop=0},
 drx:()=>{_fly++;UI.dr=null},drplay:()=>{const d=UI.dr;d.phase='play';d.res=null},drnext:()=>{drNext()},
 rygo:()=>{rallyStart(0)},ryview:()=>{rallyView();return 0},ryagain:()=>{_fly++;rallyStart(UI.tut.rally)},rynext:()=>{_fly++;rallyStart(UI.tut.rally+1)},
 rydone:()=>{const s=UI.tut.sum.reduce((a,q)=>q?{h:a.h+q.ok,n:a.n+q.n}:a,{h:0,n:0}),old=(JSON.parse(UI.tut.bak).best||{}).rally;_fly++;tutEnd();if(!old||s.h>old.h)S.best=Object.assign({},S.best,{rally:s})}
});
