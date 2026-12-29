/* AlliScout · Grundlagen: Zustand, Speichern, Symbole, Feldzeichnung */
const APP_NAME='AlliScout',APP_VER='1.3.1';

const $=s=>document.querySelector(s),KEY="vbscout1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),opp=k=>k=="H"?"A":"H";
let S,tab="live",pend={},msg="",UI={stT:"H",stP:"",stK:"SA",ed:"",sub:0,cf:"",out:null,su:null};
let VIEW=false;let _idbT=0;
const IDB={open(){return new Promise((r,j)=>{const q=indexedDB.open('vbscout',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
 async set(v){try{const d=await this.open();d.transaction('kv','readwrite').objectStore('kv').put(v,'state')}catch(e){}},
 async get(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}};
const save=()=>{if(VIEW||UI.tut||UI.peek)return;let j='';
 /* Undo-Stapel nur für offene Sätze und den aktuellen Satz behalten, sonst läuft der Speicher voll */
 for(const x of S.games||[]){if(x.done&&x.id!==S.cur)x.hist=[];else if(x.hist&&x.hist.length>150)x.hist.splice(0,x.hist.length-150)}
 S.ts=Date.now();try{j=JSON.stringify(S)}catch(e){return}
 try{localStorage.setItem(KEY,j)}catch(e){try{localStorage.removeItem(KEY)}catch(_){}msg='Der Browserspeicher ist voll. Gesichert wird nur noch in der Datenbank der App. Bitte auf der Startseite eine Sicherung speichern und alte Spiele löschen.'}
 clearTimeout(_idbT);_idbT=setTimeout(()=>IDB.set(j),250);
 if(window.SYNC)SYNC.push()};
const G=()=>S.games.find(g=>g.id===S.cur),T=id=>S.teams.find(t=>t.id===id);
const pn=(g,k,n)=>{const t=T(k=="H"?g.h:g.a),p=t&&t.players.find(p=>p.n==n);return p?p.name:""};
const pad=n=>String(n).padStart(2,"0");
const LZ={1:0,6:1,5:2,4:3,3:4,2:5},autoSt=(id,arr)=>{const t=T(id),p=arr.slice(1).find(n=>t&&t.players.some(x=>x.n==n&&x.pos=="S"));return p||arr[1]};
function mkGame(h,a,set,srv,lh,la,sh,sa){const st={H:lh.includes(sh)?sh:autoSt(h,lh),A:la.includes(sa)?sa:autoSt(a,la)};return{id:uid(),h,a,set,f:srv,ph:"S",st,lu:{H:lh,A:la},rot:{H:LZ[lh.indexOf(st.H)]||0,A:LZ[la.indexOf(st.A)]||0},sc:{H:0,A:0},srv,subs:{H:0,A:0},to:{H:0,A:0},ev:[],pts:[],hist:[]}}
function defLU(id){const ps=((T(id)||{}).players||[]).filter(p=>p.pos!="L").slice(0,6).map(p=>p.n);while(ps.length<6)ps.push(0);return[0,...ps]}
const rotate=a=>{const o=a.slice();o[1]=a[2];o[6]=a[1];o[5]=a[6];o[4]=a[5];o[3]=a[4];o[2]=a[3];return o};

/* ---------- Views ---------- */
/* ---------- Setup: Aufstellung und Libero ---------- */
const suT=(u,k)=>T(k=='H'?u.h:u.a),suArr=(u,k)=>u[k=='H'?'lh':'la'],suKey=k=>k=='H'?'lh':'la';
const libNs=P=>[...new Set([P.a,P.d].filter(x=>x))];
/* Libero-Plan im Setup: zuletzt gemerkter Plan des Teams, sonst der erste Libero im Kader */
function suPlan(u,k){u.lp=u.lp||{};const t=suT(u,k);if(!t)return{a:0,d:0,sa:[2,5],sd:[2,5],on:1};let p=u.lp[k];
 if(!p||p.t!=t.id){const m=t.lp||{},arr=suArr(u,k)||[],ok=n=>!!n&&t.players.some(x=>x.n==n)&&!arr.includes(n),first=(t.players.find(x=>x.pos=='L'&&!arr.includes(x.n))||{}).n||0,
   keep=!!(m.a||m.d),a=keep&&m.a===0?0:ok(m.a)?m.a:first;
  p=u.lp[k]={t:t.id,a,d:keep&&m.d===0?0:ok(m.d)?m.d:a,sa:(m.sa||[2,5]).slice(),sd:(m.sd||[2,5]).slice(),on:m.on===0?0:1}}
 for(const f of['a','d'])if(p[f]&&!t.players.some(x=>x.n==p[f]))p[f]=0;
 return p}
/* Plan am Team merken: steht dann in der Kader-Datei und ist beim naechsten Spiel wieder da */
const lpSave=(t,P)=>{if(t)t.lp={a:P.a,d:P.d,sa:P.sa.slice(),sd:P.sd.slice(),on:P.on}};
function suLib(u,k,ph,n){const P=suPlan(u,k),o=ph=='a'?'d':'a';P[ph]=n;if(n&&!P[o])P[o]=n;
 if(n){const arr=suArr(u,k);arr.forEach((v,i)=>{if(i&&v==n)arr[i]=0});if(u.s2&&u.s2[k]==n)u.s2[k]=0}
 lpSave(suT(u,k),P)}
function suUnlib(u,k,ph){const P=suPlan(u,k);if(P.a==P.d)P.a=P.d=0;else P[ph]=0;lpSave(suT(u,k),P)}
/* Spielerin n auf Zone z: von der Bank verdraengt sie die bisherige, vom Feld aus wird getauscht */
function place(key,n,z){const u=UI.su,k=key=='lh'?'H':'A',P=suPlan(u,k),arr=u[key],from=arr.indexOf(n),old=arr[z];
 if(P.a==n||P.d==n){const rest=P.a==n?(P.d==n?0:P.d):P.a;if(P.a==n)P.a=rest;if(P.d==n)P.d=rest}
 arr.forEach((v,i)=>{if(i&&v==n)arr[i]=0});arr[z]=n;if(from>0&&old&&old!=n)arr[from]=old;UI.pk=null}
/* Aufstellung aus dem letzten Spiel dieses Teams, sonst die ersten sechs aus dem Kader */
function lastLU(id){const t=T(id),when=g=>g.t0||(g.ev[0]&&g.ev[0].t)||0,g=S.games.filter(g=>g.h==id||g.a==id).sort((a,b)=>when(b)-when(a)||b.set-a.set)[0];
 if(g&&t){const k=g.h==id?'H':'A',lu=(startLU(g)[k]||[]).slice();
  if(lu.length==7&&lu.slice(1).every(n=>t.players.some(p=>p.n==n))&&new Set(lu.slice(1)).size==6)return{lu,st:(g.sst||g.st||{})[k]||0,s2:(g.s2||{})[k]||0,last:1}}
 return{lu:defLU(id),st:0,s2:0,last:0}}
function suNew(h,a){const H=lastLU(h),A=lastLU(a);return{h,a,set:1,srv:'H',lh:H.lu,la:A.lu,sh:0,sa:0,sw:0,m:0,setM:1,zm:{H:H.st,A:A.st},s2:{H:H.s2,A:A.s2},last:H.last||A.last}}
/* ---------- v3: Zonen 1-9 mit A-D, Linien-Eingabe ---------- */
const RZ={1:1,2:2,3:3,4:4,5:5,6:6,7:5,8:6,9:1},CM={4:[1.5,1.5],3:[1.5,4.5],2:[1.5,7.5],5:[7.5,1.5],6:[7.5,4.5],1:[7.5,7.5]},ZM={4:[0,0],3:[0,1],2:[0,2],7:[1,0],8:[1,1],9:[1,2],5:[2,0],6:[2,1],1:[2,2]},SO={A:[-.7,-.7],B:[-.7,.7],C:[.7,.7],D:[.7,-.7]},QC={'#':'#1b8ad6','+':'#6cb7ea','!':'#e0a800','-':'#f07d1a','/':'#7b4bb7','=':'#d62839'};
const sw=()=>{try{if(tab=='setup'&&UI.su)return UI.su.sw?1:0;const g=G();return g&&g.sw?1:0}catch(e){return 0}},FL=()=>0,r2=v=>+v.toFixed(2),cn=(...v)=>(sw()!=FL()?v.map((c,i)=>(i%2?11:20)-c):v).map(r2);
const posC=(k,d,l)=>k=='H'?[10-d,1+l]:[10+d,10-l];
const pos=(k,d,l)=>{const q=posC((k=='H')!=!!sw()?'H':'A',d,l);return FL()?[20-q[0],11-q[1]]:q};
/* Unterfelder: gespeichert wird seit der ersten Version mit eigenen Kennungen (A vorn links, C hinten rechts).
   Angezeigt und exportiert wird die uebliche Benennung: A hinten rechts, B vorn rechts, C vorn links, D hinten links */
const SZL={A:'C',C:'A'},szl=s=>SZL[s]||s||'';
/* Aufschlag-Startzone: die Grundlinie in fuenf Abschnitten, von links aus Sicht der Mannschaft 5, 7, 6, 9, 1 */
const srvZone=(x,y)=>[5,7,6,9,1][Math.max(0,Math.min(4,(x<10?y-1:10-y)/1.8|0))];
/* Stift geht vor: der aufliegende Handballen darf keinen Strich beginnen, uebernehmen oder beenden.
   cur = laufender Strich {id,type,t} oder null; ein Strich ohne Lebenszeichen gilt nach 8 Sekunden als beendet */
const PEN={t:0};
const penOk=(e,cur)=>{const now=Date.now(),busy=cur&&now-cur.t<8000;if(e.pointerType=='pen'){PEN.t=now;return!busy||cur.type!='pen'}return!busy&&!(e.pointerType=='touch'&&now-PEN.t<1200)};
const sameP=(e,cur)=>{if(e.pointerType=='pen')PEN.t=Date.now();if(!cur||e.pointerId!=cur.id)return false;cur.t=Date.now();return true};
const zctr=(k,z,s,c)=>{const m=ZM[z]||[1,1],o=SO[s]||[0,0];return(c?posC:pos)(k,m[0]*3+1.5+o[0],m[1]*3+1.5+o[1])};
const geo=(x,y)=>{if(FL()){x=20-x;y=11-y}const cx=x-1,cy=y-1,lf=cx<9,k=(lf!=!!sw())?'H':'A',d=lf?9-cx:cx-9,l=lf?cy:9-cy,cl=v=>Math.min(8.99,Math.max(0,v)),dd=cl(d),ll=cl(l);return{k,out:d<0||d>9||l<0||l>9,z:[[4,3,2],[7,8,9],[5,6,1]][dd/3|0][ll/3|0],s:[['A','B'],['D','C']][dd%3>=1.5?1:0][ll%3>=1.5?1:0]}};
const mkx=(o,q)=>{const a=geo(o[0],o[1]),b=geo(q[0],q[1]);return{p:cn(o[0],o[1],q[0],q[1]),to:b.out?0:b.z,ts:b.out?'':b.s,ot:b.out?1:0,fz:a.z,fs:a.s}};
const COURTSVG=(()=>{let s=`<svg viewBox='0 0 20 11' preserveAspectRatio='none'><rect width='20' height='11' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-opacity='.12' stroke-width='.04'>`;
 for(let i=1;i<12;i++)s+=`<path d='M${1+i*1.5} 1V10'/>`;for(let j=1;j<6;j++)s+=`<path d='M1 ${1+j*1.5}H19'/>`;
 s+=`</g><g stroke='#fff' stroke-opacity='.4' stroke-width='.06'><path d='M4 1V10M16 1V10M1 4H19M1 7H19'/></g><g stroke='#fff' stroke-width='.1'><path d='M7 1V10M13 1V10' stroke-opacity='.9' stroke-dasharray='.3 .2'/><path d='M1 1H19V10H1Z' fill='none'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.22'/>`;
 return s})();
function stepOf(g){if(g.done)return 4;if(pend.sv)return 1;if(pend.act=='A'&&pend.x)return 3;if(pend.act=='B'||pend.act=='D')return 5;return g.ph=='A'?2:0}
/* ---------- v4: Regeln, Libero, Seitenwechsel, Gesamtstatistik ---------- */
const roleAt=(g,k,z)=>{const sz=setterZone(g,k);if(sz<1)return'';const s2=g.s2&&g.s2[k],z2=s2?g.lu[k].indexOf(s2):-1;if(z2>0&&Math.abs(z2-sz)==3&&(z==sz||z==z2)&&g.lu[k].indexOf(g.st[k])>0)return g.lu[k][z]==setterNow(g,k)?'S':'D';return RROLE[((z-sz)%6+6)%6]};
/* Wer greift aus dieser Zone (1 bis 9) an? Vorne nach Rolle am Netz, ab der Drei-Meter-Linie aus dem Hinterfeld */
function attacker(g,k,z){const lib=g.lib&&g.lib[k]&&g.lib[k].n,at=(r,fr)=>{for(let q=1;q<=6;q++){const n=g.lu[k][q];if(n&&n!=lib&&roleAt(g,k,q)==r&&(q>=2&&q<=4)==fr)return n}return 0},
 F={4:['AA'],3:['MB'],2:['D','S','AA']}[z],B={7:['AA','D'],8:['AA','D'],9:['D','AA'],5:['AA','D'],6:['AA','D'],1:['D','AA']}[z];
 for(const r of F||B||[]){const n=at(r,!!F);if(n)return n}return g.lu[k][RZ[z]]||g.lu[k][3]||0}
const startLU=g=>g.slu?g.slu:(g.hist&&g.hist[0]?JSON.parse(g.hist[0]).lu:g.lu);
function award(g,w){g.hint='';g.pts.push({w,s:g.srv,r:{...g.rot}});g.sc[w]++;let q=[];if(w!=g.srv){g.lu[w]=rotate(g.lu[w]);g.rot[w]=(g.rot[w]+1)%6;g.srv=w}libFix(g);
 if(g.set==maxSets(fmtOf(g))&&!g.sd&&g.sc[w]>=8){g.sd=1;q.push({t:'side',k:'H'})}if(q.length)g.q=(g.q||[]).concat(q);g.ph='S'}
/* Protokoll aller Eingriffe neben den Ballwechseln: daraus laesst sich der Satz neu durchrechnen */
const jlog=(g,e)=>{if(g.jr)g.jr.push(Object.assign({},e,{at:g.ev.length}))};
function snap(g){g.upd=Date.now();g.hist.push(JSON.stringify({nj:(g.jr||[]).length,lu:g.lu,rot:g.rot,sc:g.sc,srv:g.srv,subs:g.subs,to:g.to,ph:g.ph,lib:g.lib||{},sw:g.sw||0,st:g.st,libs:g.libs||null,lp:g.lp||null,lhold:g.lhold||null,lr:g.lr||null,lout:g.lout||null,pair:g.pair||{},lpick:g.lpick||null,sd:g.sd||0,ne:g.ev.length,np:g.pts.length}));if(g.hist.length>400)g.hist.shift()}
function undo(){const g=G();if(!g||!g.hist.length)return;g.upd=Date.now();const s=JSON.parse(g.hist.pop());
 Object.assign(g,{lu:s.lu,rot:s.rot,sc:s.sc,srv:s.srv,subs:s.subs,to:s.to,ph:s.ph,lib:s.lib,sw:s.sw,st:s.st||g.st,libs:s.libs||undefined,lp:s.lp||undefined,lhold:s.lhold||undefined,lr:s.lr||undefined,lout:s.lout||undefined,pair:s.pair||{},lpick:s.lpick||undefined,sd:s.sd||0,done:0,q:[],hint:''});
 g.ev.length=Math.min(g.ev.length,s.ne);g.pts.length=Math.min(g.pts.length,s.np);if(g.jr&&s.nj!=null)g.jr.length=Math.min(g.jr.length,s.nj)}
function courtSvg(rot){let s=COURTSVG+`<g fill='#fff' fill-opacity='.18' font-size='1.5' text-anchor='middle' dominant-baseline='central'>`;for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');s+=`<text x='${p[0]}' y='${p[1]}'${rot?` transform='rotate(90 ${p[0]} ${p[1]})'`:''}>${z}</text>`}
 s+='</g>';return rot?s.replace("viewBox='0 0 20 11' preserveAspectRatio='none'>","viewBox='0 0 11 20' preserveAspectRatio='none'><g transform='translate(0 20) rotate(-90)'>")+'</g></svg>':s+'</svg>'}
function aggG(g){if(g.vir)return g;const gs=S.games.filter(x=>(x.m||x.id)==(g.m||g.id));return{...g,ev:gs.flatMap(evQ),pts:gs.flatMap(x=>x.pts),sc:{H:gs.reduce((a,x)=>a+x.sc.H,0),A:gs.reduce((a,x)=>a+x.sc.A,0)},ns:gs.length}}
/* ---------- v5: Bank, Wechsel per Drag and drop, Spielerauswahl ---------- */
const BALL=`<svg class='ball' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'><defs><clipPath id='blc'><circle cx='50' cy='50' r='47'/></clipPath><radialGradient id='blg' cx='36%' cy='30%' r='78%'><stop offset='0' stop-color='#fff' stop-opacity='.5'/><stop offset='.4' stop-color='#fff' stop-opacity='0'/><stop offset='.8' stop-color='#000' stop-opacity='.06'/><stop offset='1' stop-color='#000' stop-opacity='.32'/></radialGradient></defs><g clip-path='url(#blc)'><rect width='100' height='100' fill='#f6f6f3'/><g transform='rotate(0 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g transform='rotate(120 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g transform='rotate(240 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g fill='none' stroke='#6d7b73' stroke-width='.7' stroke-opacity='.7'><path transform='rotate(0 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/><path transform='rotate(120 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/><path transform='rotate(240 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/></g><rect width='100' height='100' fill='url(#blg)'/></g><circle cx='50' cy='50' r='47' fill='none' stroke='#5b6b63' stroke-width='1.6'/></svg>`;
/* ---------- v6: hell, Trikotfarben, Annahmeriegel, Libero-Automatik ---------- */
const PAL={blau:['#8fbcff','#2f80ed','#0d3b8e'],rot:['#ff9a9a','#e63946','#8f1d27'],gruen:['#8fe0a0','#2eaa5a','#14602f'],gelb:['#ffe680','#ffc400','#b88a00'],violett:['#cfaaff','#8e44ad','#4f2272'],grau:['#dde4ec','#7d8a99','#2c3642']},RF={4:[3.5,1.5],3:[2,4.5],2:[3.5,7.5],5:[6.5,2.2],6:[7.2,4.5],1:[6.5,6.8]};
const tcol=t=>{const c=(t&&t.col)||{c:t&&t.own?'blau':'rot',s:1},hx=(PAL[c.c]||PAL.blau)[c.s]||'#2f80ed',l=parseInt(hx.slice(1,3),16)*.3+parseInt(hx.slice(3,5),16)*.59+parseInt(hx.slice(5,7),16)*.11;return{hx,tx:l>150?'#10253d':'#fff'}},
 jst=(g,k)=>{const c=tcol(T(k=='H'?g.h:g.a));return`background:${c.hx};color:${c.tx}`},
 tc=(x,y)=>{if(FL()){x=20-x;y=11-y}const lf=x-1<9;return{d:lf?10-x:x-10,l:lf?y-1:10-y}};
let CHIPS=[];
const chipAt=(x,y)=>{let b=null,bd=1.6;for(const c of CHIPS){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;b=c}}return b};
function HNT(x,c){const g=G();if(!g||g.done||g.ph=='A'||pend.sv)return;const gm=aggG(g),pl=g.lu[g.srv][1],f=c.width/20,h=c.height/11,fl=sw()!=FL();x.save();x.globalAlpha=.3;x.lineWidth=3;
 gm.ev.filter(e=>e.act=='S'&&e.k==g.srv&&e.pl==pl&&e.p).forEach(e=>{let q=e.p;if(fl)q=[20-q[0],11-q[1],20-q[2],11-q[3]];x.strokeStyle=x.fillStyle=QC[e.res]||'#555';x.beginPath();x.moveTo(q[0]*f,q[1]*h);x.lineTo(q[2]*f,q[3]*h);x.stroke();x.beginPath();x.arc(q[2]*f,q[3]*h,6,0,7);x.fill()});x.restore()}
