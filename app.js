
const $=s=>document.querySelector(s),KEY="vbscout1",AL={S:"Aufschlag",R:"Annahme",E:"Zuspiel",A:"Angriff",B:"Block",D:"Abwehr"};
const TABS=[["teams","1 Teams"],["setup","2 Spiel-Setup"],["live","3 Live"],["stats","4 Statistik"],["exp","5 Export"]];
const GRID={H:[5,4,6,3,1,2],A:[2,1,3,6,4,5]};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),opp=k=>k=="H"?"A":"H";
let S,tab="live",pend={},msg="",UI={stT:"H",stP:"",stK:"SA",ed:"",sub:0,cf:"",out:null,su:null};
let VIEW=false;let _idbT=0;
const IDB={open(){return new Promise((r,j)=>{const q=indexedDB.open('vbscout',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
 async set(v){try{const d=await this.open();d.transaction('kv','readwrite').objectStore('kv').put(v,'state')}catch(e){}},
 async get(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}};
const save=()=>{if(VIEW||UI.tut)return;let j='';
 /* Undo-Stapel nur für offene Sätze und den aktuellen Satz behalten, sonst läuft der Speicher voll */
 for(const x of S.games||[]){if(x.done&&x.id!==S.cur)x.hist=[];else if(x.hist&&x.hist.length>150)x.hist.splice(0,x.hist.length-150)}
 S.ts=Date.now();try{j=JSON.stringify(S)}catch(e){return}
 try{localStorage.setItem(KEY,j)}catch(e){try{localStorage.removeItem(KEY)}catch(_){}msg='Kleiner Speicher voll: Es wird nur noch in der Datenbank gesichert. Bitte auf der Startseite eine Sicherung speichern und alte Spiele löschen.'}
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
function place(key,n,z){const arr=UI.su[key];arr.forEach((v,i)=>{if(i&&v==n)arr[i]=0});arr[z]=n;UI.pk=null}
document.addEventListener("dragstart",e=>{const b=e.target.closest&&e.target.closest("[data-a=pick]");if(b)e.dataTransfer.setData("text",b.dataset.key+"|"+b.dataset.n)});
document.addEventListener("dragover",e=>{if(e.target.closest&&e.target.closest(".slot"))e.preventDefault()});
document.addEventListener("drop",e=>{const s=e.target.closest&&e.target.closest(".slot");if(!s)return;e.preventDefault();const[key,n]=e.dataTransfer.getData("text").split("|");if(key==s.dataset.key){place(key,+n,+s.dataset.z);save();render()}});
/* ---------- v3: Zonen 1-9 mit A-D, Linien-Eingabe ---------- */
const RZ={1:1,2:2,3:3,4:4,5:5,6:6,7:5,8:6,9:1},CM={4:[1.5,1.5],3:[1.5,4.5],2:[1.5,7.5],5:[7.5,1.5],6:[7.5,4.5],1:[7.5,7.5]},ZM={4:[0,0],3:[0,1],2:[0,2],7:[1,0],8:[1,1],9:[1,2],5:[2,0],6:[2,1],1:[2,2]},SO={A:[-.7,-.7],B:[-.7,.7],C:[.7,.7],D:[.7,-.7]},QC={'#':'#1b8ad6','+':'#6cb7ea','!':'#e0a800','-':'#f07d1a','=':'#d62839'};
const sw=()=>{try{if(tab=='setup'&&UI.su)return UI.su.sw?1:0;const g=G();return g&&g.sw?1:0}catch(e){return 0}},FL=()=>0,r2=v=>+v.toFixed(2),cn=(...v)=>(sw()!=FL()?v.map((c,i)=>(i%2?11:20)-c):v).map(r2);
const posC=(k,d,l)=>k=='H'?[10-d,1+l]:[10+d,10-l];
const pos=(k,d,l)=>{const q=posC((k=='H')!=!!sw()?'H':'A',d,l);return FL()?[20-q[0],11-q[1]]:q};
const zctr=(k,z,s,c)=>{const m=ZM[z]||[1,1],o=SO[s]||[0,0];return(c?posC:pos)(k,m[0]*3+1.5+o[0],m[1]*3+1.5+o[1])};
const geo=(x,y)=>{if(FL()){x=20-x;y=11-y}const cx=x-1,cy=y-1,lf=cx<9,k=(lf!=!!sw())?'H':'A',d=lf?9-cx:cx-9,l=lf?cy:9-cy,cl=v=>Math.min(8.99,Math.max(0,v)),dd=cl(d),ll=cl(l);return{k,out:d<0||d>9||l<0||l>9,z:[[4,3,2],[7,8,9],[5,6,1]][dd/3|0][ll/3|0],s:[['A','B'],['D','C']][dd%3>=1.5?1:0][ll%3>=1.5?1:0]}};
const mkx=(o,q)=>{const a=geo(o[0],o[1]),b=geo(q[0],q[1]);return{p:cn(o[0],o[1],q[0],q[1]),to:b.out?0:b.z,ts:b.out?'':b.s,ot:b.out?1:0,fz:a.z,fs:a.s}};
const COURTSVG=(()=>{let s=`<svg viewBox='0 0 20 11' preserveAspectRatio='none'><rect width='20' height='11' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-opacity='.12' stroke-width='.04'>`;
 for(let i=1;i<12;i++)s+=`<path d='M${1+i*1.5} 1V10'/>`;for(let j=1;j<6;j++)s+=`<path d='M1 ${1+j*1.5}H19'/>`;
 s+=`</g><g stroke='#fff' stroke-opacity='.4' stroke-width='.06'><path d='M4 1V10M16 1V10M1 4H19M1 7H19'/></g><g stroke='#fff' stroke-width='.1'><path d='M7 1V10M13 1V10' stroke-opacity='.9' stroke-dasharray='.3 .2'/><path d='M1 1H19V10H1Z' fill='none'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.22'/><g fill='#fff' fill-opacity='.18' font-size='1.5' text-anchor='middle' dominant-baseline='central'>`;
 for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');s+=`<text x='${p[0]}' y='${p[1]}'>${z}</text>`}
 return s+'</g></svg>'})();
function stepOf(g){if(g.done)return 4;if(pend.sv)return 1;if(pend.act=='A'&&pend.x)return 3;if(pend.act=='B'||pend.act=='D')return 5;return g.ph=='A'?2:0}
/* ---------- v4: Regeln, Libero, Seitenwechsel, Gesamtstatistik ---------- */
const roleAt=(g,k,z)=>{const sz=g.lu[k].indexOf(g.st&&g.st[k]);if(sz<1)return'';const s2=g.s2&&g.s2[k],z2=s2?g.lu[k].indexOf(s2):-1;if(z2>0&&Math.abs(z2-sz)==3&&(z==sz||z==z2))return g.lu[k][z]==setterNow(g,k)?'S':'D';return['S','AA','MB','D','AA','MB'][((z-sz)%6+6)%6]};
/* Wer greift aus dieser Zone (1 bis 9) an? Vorne nach Rolle am Netz, ab der Drei-Meter-Linie aus dem Hinterfeld */
function attacker(g,k,z){const lib=g.lib&&g.lib[k]&&g.lib[k].n,at=(r,fr)=>{for(let q=1;q<=6;q++){const n=g.lu[k][q];if(n&&n!=lib&&roleAt(g,k,q)==r&&(q>=2&&q<=4)==fr)return n}return 0},
 F={4:['AA'],3:['MB'],2:['D','S','AA']}[z],B={7:['AA','D'],8:['AA','D'],9:['D','AA'],5:['AA','D'],6:['AA','D'],1:['D','AA']}[z];
 for(const r of F||B||[]){const n=at(r,!!F);if(n)return n}return g.lu[k][RZ[z]]||g.lu[k][3]||0}
const startLU=g=>g.slu?g.slu:(g.hist&&g.hist[0]?JSON.parse(g.hist[0]).lu:g.lu);
const libOf=(g,k)=>{if(g.lpick&&g.lpick[k]!==undefined){const n=g.lpick[k];return n&&!g.lu[k].includes(n)?n:0}const p=T(k=='H'?g.h:g.a).players.find(p=>p.pos=='L'&&!g.lu[k].includes(p.n));return p?p.n:0};
function award(g,w){g.hint='';g.pts.push({w,s:g.srv,r:{...g.rot}});g.sc[w]++;let q=[];if(w!=g.srv){g.lu[w]=rotate(g.lu[w]);g.rot[w]=(g.rot[w]+1)%6;g.srv=w;libFix(g)}
 if(g.set==maxSets(fmtOf(g))&&!g.sd&&g.sc[w]>=8){g.sd=1;q.push({t:'side',k:'H'})}if(q.length)g.q=(g.q||[]).concat(q);g.ph='S'}
function snap(g){g.upd=Date.now();g.hist.push(JSON.stringify({lu:g.lu,rot:g.rot,sc:g.sc,srv:g.srv,subs:g.subs,to:g.to,ph:g.ph,lib:g.lib||{},sw:g.sw||0,st:g.st,nl:g.nl||{},pair:g.pair||{},lpick:g.lpick||null,sd:g.sd||0,rc:g.rc||'',ne:g.ev.length,np:g.pts.length}));if(g.hist.length>400)g.hist.shift()}
function undo(){const g=G();if(!g||!g.hist.length)return;g.upd=Date.now();const s=JSON.parse(g.hist.pop());
 if(s.fix){g.pts.splice(s.fix.pi,0,s.fix.p);if(g.ev[s.fix.ei])g.ev[s.fix.ei].pt=s.fix.p.w}
 Object.assign(g,{lu:s.lu,rot:s.rot,sc:s.sc,srv:s.srv,subs:s.subs,to:s.to,ph:s.ph,lib:s.lib,sw:s.sw,st:s.st||g.st,nl:s.nl||{},pair:s.pair||{},lpick:s.lpick||undefined,sd:s.sd||0,rc:s.rc,done:0,q:[],hint:''});
 g.ev.length=Math.min(g.ev.length,s.ne);if(!s.fix)g.pts.length=Math.min(g.pts.length,s.np)}
/* Punkt zuruecknehmen: Punkt und Punktmarke am Ereignis entfernen, umkehrbar */
function pointBack(g,w){if(!g.sc[w])return;snap(g);const h=JSON.parse(g.hist.pop()),pi=g.pts.map(p=>p.w).lastIndexOf(w);let ei=-1;for(let i=g.ev.length-1;i>=0;i--)if(g.ev[i].pt==w){ei=i;break}
 if(pi>=0){h.fix={pi,p:g.pts[pi],ei};g.pts.splice(pi,1);if(ei>=0)delete g.ev[ei].pt}g.hist.push(JSON.stringify(h));g.sc[w]--;g.done=0;UI.se=null}
function courtSvg(){let s=COURTSVG.slice(0,COURTSVG.indexOf(`<g fill='#fff' fill-opacity='.18'`))+`<g fill='#fff' fill-opacity='.18' font-size='1.5' text-anchor='middle' dominant-baseline='central'>`;for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');s+=`<text x='${p[0]}' y='${p[1]}'>${z}</text>`}return s+'</g></svg>'}
function aggG(g){if(g.vir)return g;const gs=S.games.filter(x=>(x.m||x.id)==(g.m||g.id));return{...g,ev:gs.flatMap(x=>x.ev),pts:gs.flatMap(x=>x.pts),sc:{H:gs.reduce((a,x)=>a+x.sc.H,0),A:gs.reduce((a,x)=>a+x.sc.A,0)},ns:gs.length}}
/* ---------- v5: Bank, Wechsel per Drag and drop, Spielerauswahl ---------- */
const BALL=`<svg class='ball' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'><defs><clipPath id='blc'><circle cx='50' cy='50' r='47'/></clipPath><radialGradient id='blg' cx='36%' cy='30%' r='78%'><stop offset='0' stop-color='#fff' stop-opacity='.5'/><stop offset='.4' stop-color='#fff' stop-opacity='0'/><stop offset='.8' stop-color='#000' stop-opacity='.06'/><stop offset='1' stop-color='#000' stop-opacity='.32'/></radialGradient></defs><g clip-path='url(#blc)'><rect width='100' height='100' fill='#f6f6f3'/><g transform='rotate(0 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g transform='rotate(120 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g transform='rotate(240 50 50)'><path d='M50 50C52 28 70 8 104 4L104 30C84 30 64 38 50 50Z' fill='#e2262f'/><path d='M50 50C64 38 84 30 104 30L104 56C84 54 64 56 50 50Z' fill='#12975b'/></g><g fill='none' stroke='#6d7b73' stroke-width='.7' stroke-opacity='.7'><path transform='rotate(0 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/><path transform='rotate(120 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/><path transform='rotate(240 50 50)' d='M50 50C52 28 70 8 104 4M50 50C64 38 84 30 104 30M50 50C84 54 64 56 104 56'/></g><rect width='100' height='100' fill='url(#blg)'/></g><circle cx='50' cy='50' r='47' fill='none' stroke='#5b6b63' stroke-width='1.6'/></svg>`;
function subDrop(k,n,a){const g=G();if(!g||g.done)return;if(a.k!=k){msg='Bitte auf eine Spielerin der eigenen Mannschaft ziehen.';render();return}const z=RZ[a.z],out=g.lu[k][z];if(!out){msg='In dieser Zone steht niemand.';render();return}g.q=(g.q||[]).concat([{t:'sub',k,out,inn:n}]);render()}
document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('.bn[data-a=bpick]');if(b)e.dataTransfer.setData('text','bench|'+b.dataset.k+'|'+b.dataset.n)});
/* ---------- v6: hell, Trikotfarben, Annahmeriegel, Libero-Automatik ---------- */
const PAL={blau:['#8fbcff','#2f80ed','#0d3b8e'],rot:['#ff9a9a','#e63946','#8f1d27'],gruen:['#8fe0a0','#2eaa5a','#14602f'],gelb:['#ffe680','#ffc400','#b88a00'],violett:['#cfaaff','#8e44ad','#4f2272'],grau:['#dde4ec','#7d8a99','#2c3642']},RF={4:[3.5,1.5],3:[2,4.5],2:[3.5,7.5],5:[6.5,2.2],6:[7.2,4.5],1:[6.5,6.8]};
const tcol=t=>{const c=(t&&t.col)||{c:t&&t.own?'blau':'rot',s:1},hx=(PAL[c.c]||PAL.blau)[c.s]||'#2f80ed',l=parseInt(hx.slice(1,3),16)*.3+parseInt(hx.slice(3,5),16)*.59+parseInt(hx.slice(5,7),16)*.11;return{hx,tx:l>150?'#10253d':'#fff'}},
 jst=(g,k)=>{const c=tcol(T(k=='H'?g.h:g.a));return`background:${c.hx};color:${c.tx}`},
 tc=(x,y)=>{if(FL()){x=20-x;y=11-y}const lf=x-1<9;return{d:lf?10-x:x-10,l:lf?y-1:10-y}};
let CHIPS=[];
const chipAt=(x,y)=>{let b=null,bd=1.6;for(const c of CHIPS){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;b=c}}return b};
function autoLib(g,k){const lb=g.lib||(g.lib={});if(lb[k]||(g.nl&&g.nl[k]))return;const l=libOf(g,k);if(!l)return;for(const z of[6,5,1]){if(z==1&&g.srv==k)continue;if(roleAt(g,k,z)=='MB'&&g.lu[k][z]){lb[k]={n:l,mb:g.lu[k][z]};g.lu[k][z]=l;g.hint='Libero #'+l+' für Mittelblockerin #'+lb[k].mb+' eingewechselt.';return}}}
function HNT(x,c){const g=G();if(!g||g.done||g.ph=='A'||pend.sv)return;const gm=aggG(g),pl=g.lu[g.srv][1],f=c.width/20,h=c.height/11,fl=sw()!=FL();x.save();x.globalAlpha=.3;x.lineWidth=3;
 gm.ev.filter(e=>e.act=='S'&&e.k==g.srv&&e.pl==pl&&e.p).forEach(e=>{let q=e.p;if(fl)q=[20-q[0],11-q[1],20-q[2],11-q[3]];x.strokeStyle=x.fillStyle=QC[e.res]||'#555';x.beginPath();x.moveTo(q[0]*f,q[1]*h);x.lineTo(q[2]*f,q[3]*h);x.stroke();x.beginPath();x.arc(q[2]*f,q[3]*h,6,0,7);x.fill()});x.restore()}
/* ---------- Regeln: Libero, Wechsel, Zuspielerin ---------- */
const posOf=(g,k,n)=>((teamOf(g,k).players.find(p=>p.n==n))||{}).pos;
const isBack=z=>z==1||z==5||z==6;
/* Nach jeder Aenderung an Aufstellung oder Aufschlagrecht: Libero darf nicht vorne stehen und nicht aufschlagen */
function libFix(g){const lb=g.lib||(g.lib={});
 for(const k of['H','A']){const b=lb[k];if(!b)continue;const z=g.lu[k].indexOf(b.n);
  if(z<1){delete lb[k];continue}
  if(!isBack(z)||(z==1&&g.srv==k)){if(b.mb&&!g.lu[k].includes(b.mb)){g.lu[k][z]=b.mb;g.hint='Libero automatisch ausgewechselt: #'+b.mb+' ist wieder im Spiel.';delete lb[k]}
   else{g.hint='Bitte den Libero #'+b.n+' auswechseln, er darf hier nicht stehen.'}}}
 autoLib(g,'H');autoLib(g,'A')}
/* Wer spielt nach einem Wechsel zu? Daraus folgt der Laeufer. */
function setterFix(g,k,out,inn){if(!g.st)return;let cur=g.st[k];
 if(out!=cur&&!(posOf(g,k,inn)=='S'&&posOf(g,k,cur)!='S'))return;
 const lu=g.lu[k],on=lu.slice(1).filter(n=>n&&(posOf(g,k,n)=='S'||(g.s2&&g.s2[k]==n)));
 cur=on.length?(on.find(n=>isBack(lu.indexOf(n)))||on[0]):lu[[1,6,5,4,3,2][g.rot[k]]];
 if(cur){g.st[k]=cur;g.rot[k]=LZ[lu.indexOf(cur)]}}
/* Prueft einen Wechsel. err = nicht moeglich, warn = Regelverstoss, der trotzdem erfasst werden kann */
function subCheck(g,k,out,inn){const L=g.lu[k],i=L.indexOf(out),b=(g.lib||{})[k],li=posOf(g,k,inn)=='L',lo=posOf(g,k,out)=='L';
 if(i<1)return{err:'Diese Spielerin steht nicht auf dem Feld.'};
 if(L.includes(inn))return{err:'Spielerin steht schon auf dem Feld.'};
 if(li){if(!isBack(i))return{err:'Der Libero darf nicht in die Vorderreihe.'};
  if(i==1&&g.srv==k)return{err:'Der Libero schlägt nicht auf.'};
  if(!lo&&b)return{err:'Es steht schon ein Libero auf dem Feld. Erst diesen auswechseln.'};return{}}
 if(lo){if(b&&b.mb&&inn!=b.mb)return{err:'Für den Libero darf nur die ersetzte Spielerin (#'+b.mb+') oder der zweite Libero kommen.'};return{}}
 if(b&&inn==b.mb)return{err:'Die ersetzte Spielerin kann nur für den Libero zurückkommen.'};
 if(g.subs[k]>=6)return{err:'Alle 6 Wechsel dieses Satzes sind verbraucht.'};
 const P=(g.pair&&g.pair[k])||[];
 if(P.some(p=>p.a==inn&&p.b==out&&!p.back))return{back:1};
 const po=P.find(p=>p.a==out||p.b==out),pi=P.find(p=>p.a==inn||p.b==inn);
 if(po&&po.b==out&&!po.back)return{warn:'Für #'+out+' darf regelgerecht nur #'+po.a+' zurückkommen.'};
 if(po)return{warn:'#'+out+' war in diesem Satz schon an einem Wechsel beteiligt.'};
 if(pi)return{warn:'#'+inn+' war in diesem Satz schon an einem Wechsel beteiligt.'};
 return{}}
function subApply(g,k,out,inn){const L=g.lu[k],i=L.indexOf(out),lb=g.lib||(g.lib={}),b=lb[k],li=posOf(g,k,inn)=='L',lo=posOf(g,k,out)=='L',c=subCheck(g,k,out,inn);
 if(c.err){msg=c.err;return false}
 snap(g);L[i]=inn;if(li)g.lpick=Object.assign({},g.lpick,{[k]:inn});
 if(li&&lo)lb[k]={n:inn,mb:b?b.mb:0};
 else if(li){lb[k]={n:inn,mb:out};if(g.nl)delete g.nl[k]}
 else if(lo){delete lb[k];(g.nl||(g.nl={}))[k]=1}
 else{g.subs[k]++;const P=(g.pair||(g.pair={}))[k]||(g.pair[k]=[]);if(c.back)P.find(p=>p.a==inn&&p.b==out).back=1;else P.push({a:out,b:inn});setterFix(g,k,out,inn)}
 libFix(g);return true}
/* ---------- Actions ---------- */
function act0(a,d){const g=G(),cf=UI.cf;UI.cf="";msg="";const ask=key=>{if(cf==key)return true;UI.cf=key;msg="Zum Bestätigen nochmal tippen.";return false};
 const t=T(d.t)||T(UI.ed);
 if(a=="qr"){if(window.SYNC)SYNC.open();return}
 else if(a=="tab")tab=d.v;else if(a=="toggle")tab=tab=="live"?"stats":"live";
 else if(a=="undo"){undo();pend={}}
 else if(a=="pt"){if(!g||g.done)return;snap(g);g.ev.push({t:Date.now(),k:d.v,pl:0,act:"P",res:"",z:0,to:0,s:g.srv,r:g.rot[d.v],set:g.set,pt:d.v});award(g,d.v);pend={};chkSet(g)}
 else if(a=="to"){if(g.to[d.v]<2){snap(g);g.to[d.v]++}else msg="Max. 2 Auszeiten."}
 else if(a=="sub")UI.sub=UI.sub?0:1;
 else if(a=="subok"){const sp=$("#sp");if(!sp||!sp.value)return;const[k,n]=sp.value.split(":"),out=g.lu[k][+$("#sz").value];UI.sub=0;g.q=(g.q||[]).concat([{t:'sub',k,out,inn:+n}])}
 else if(a=="set")UI[d.key]=d.v;
 else if(a=="tnew"){const n={id:uid(),name:"Neues Team",own:0,players:[]};S.teams.push(n);UI.ed=n.id}
 else if(a=="tdel"){const id=d.t||UI.ed;if(S.games.some(x=>x.h==id||x.a==id)){msg="Dieses Team hat gespeicherte Spiele. Erst die Spiele löschen."}else if(ask("tdel")){S.teams=S.teams.filter(x=>x.id!=id);UI.ed="";UI.ed2="";UI.su=null}}
 else if(a=="padd"&&t)t.players.push({n:(Math.max(0,...t.players.map(p=>p.n))||0)+1,name:"",pos:"AA"});
 else if(a=="pdel"&&t){const p=t.players[+d.v];if(p&&S.games.some(x=>(x.h==t.id&&x.ev.some(e=>e.k=='H'&&e.pl==p.n))||(x.a==t.id&&x.ev.some(e=>e.k=='A'&&e.pl==p.n)))){msg='#'+p.n+' hat schon Aktionen in gespeicherten Spielen und bleibt im Kader.'}else t.players.splice(+d.v,1)}
 else if(a=="rexp"){UI.rj=JSON.stringify({teams:S.teams},null,1)}
 else if(a=="rimp"){importR($("#jt").value);return}
 else if(a=="pick")UI.pk={key:d.key,n:+d.n};
 else if(a=="slot"){if(UI.pk&&UI.pk.key==d.key)place(d.key,UI.pk.n,+d.z);else UI.su[d.key][+d.z]=0}
 else if(a=="qadd"){const tt=T(d.k=="H"?UI.su.h:UI.su.a),n=Math.floor(+$("#qn_"+d.k).value),nm=$("#qm_"+d.k).value||"N.N.";if(n>0&&tt&&!tt.players.some(p=>p.n==n))tt.players.push({n,name:nm,pos:"AA"});else msg="Nummer fehlt oder ist schon vergeben."}
 else if(a=="qa")qAns(g,d.v);else if(a=="pp"){if(pend.sv)pend.rl=+d.n;else pend.pl=+d.n}else if(a=="bpick")UI.bp=UI.bp&&UI.bp.n==+d.n&&UI.bp.k==d.k?null:{k:d.k,n:+d.n};
 else if(a=="open"){S.cur=d.v;tab="live";pend={}}
 else if(a=="gdel"){if(ask("gdel"+d.v)){S.games=S.games.filter(x=>x.id!=d.v);if(S.cur==d.v)S.cur=(S.games[S.games.length-1]||{}).id||""}}
 else if(a=="cp"){const ta=$("#ot");ta.select();try{navigator.clipboard.writeText(ta.value).catch(()=>document.execCommand("copy"))}catch(e){document.execCommand("copy")}msg="Kopiert."}
 save();render()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled)act(b.dataset.a,b.dataset)});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset,te=T(d.t)||T(UI.ed);
 if((t.dataset&&t.dataset.imp)||t.id=='imp'){const f=t.files[0];if(f)readPick(t.id,t.dataset.imp,f);t.value='';return}
 if(d.sel){UI[d.sel]=t.value;if(d.sel=="stT")UI.stP="";render();return}
 if(d.s2){const u=UI.su;u.s2=u.s2||{};u.s2[d.s2]=+t.value;render();return}if(d.su){const[a,b]=d.su.split("."),u=UI.su;if(b)u[a][+b]=+t.value;else u[a]=t.value;if(a=="set")u.setM=1;if(a=="h"){u.lh=defLU(u.h);u.m=0;u.setM=0;u.s2={};u.ll={};u.zm={};u.sh=0}if(a=="a"){u.la=defLU(u.a);u.m=0;u.setM=0;u.s2={};u.ll={};u.zm={};u.sa=0}render();return}
 if(d.f&&te){const p=te.players[+d.i];if(d.f=="tn")te.name=t.value;else if(d.f=="to"){if(t.checked)S.teams.forEach(x=>x.own=0);te.own=t.checked?1:0}else if(d.f=="pn"){const v=Math.floor(+t.value);p.n=v>0?v:0;if(v<0)msg="Trikotnummern müssen positiv sein."}else if(d.f=="nm")p.name=t.value;else if(d.f=="ps")p.pos=t.value;save();render()}});
/* ================= AlliScout: Kern, Erfassung, Setup ================= */
const APP_NAME='AlliScout',APP_VER='0.9';
const IC={
 home:'<path d="M3.5 11.5L12 4l8.5 7.5M6 10v10h12V10M10 20v-5h4v5"/>',
 book:'<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5.9 1.1.9 1.9h5.2c0-.8.3-1.4.9-1.9A6 6 0 0012 3z"/>',
 teams:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17.2" cy="9" r="2.4"/><path d="M17.2 14.2c2.5 0 4.3 1.9 4.3 4.8"/>',
 setup:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M12 5v14M3 9.7h18M3 14.3h18"/>',
 capture:'<path d="M4.5 19.5L17 7"/><circle cx="18.5" cy="5.5" r="2.4"/><circle cx="4.5" cy="19.5" r="1.4"/>',
 stats:'<path d="M5 20v-8M12 20V4M19 20v-5"/>',
 export:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
 link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
 eye:'<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
 swap:'<path d="M4 8h14M14.5 4.5L18 8l-3.5 3.5M20 16H6M9.5 12.5L6 16l3.5 3.5"/>',
 rotr:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',rotl:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>',
 undo:'<path d="M9 6L4 11l5 5M4 11h10a5.5 5.5 0 010 11h-3"/>',
 sub:'<path d="M8 4v14M4.5 14.5L8 18l3.5-3.5M16 20V6M12.5 9.5L16 6l3.5 3.5"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.6 2.6 0 115 .9c0 1.6-2.5 2-2.5 3.6M12 17.4v.2"/>',
 gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 fix:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 print:'<path d="M7 9V4h10v5M7 17H5a1 1 0 01-1-1v-5a1 1 0 011-1h14a1 1 0 011 1v5a1 1 0 01-1 1h-2M7 14h10v6H7z"/>',
 timer:'<circle cx="12" cy="13.5" r="6.5"/><path d="M12 10v3.8l2.2 1.4M9.5 3.5h5"/>',
 sync:'<path d="M20 11a8 8 0 00-14-4M4 4v4h4M4 13a8 8 0 0014 4M20 20v-4h-4"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
};
const ic=(n,c)=>`<svg class="ic${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
Object.assign(QC,{'#':'#1b8ad6','+':'#6cb7ea','!':'#e0a800','-':'#f07d1a','/':'#7b4bb7','=':'#d62839'});
const zd=r=>r==='S'?'Z':(r||''),opt=()=>{const o=S.opt||(S.opt={});if(o.blk==null)o.blk=0;if(o.dig==null)o.dig=0;if(o.set==null)o.set=0;if(!o.rd)o.rd='full';if(!o.af)o.af='fix';if(o.rsA==null)o.rsA=1;if(o.rsS==null)o.rsS=1;if(o.ty==null)o.ty=1;if(o.nb==null)o.nb=0;if(o.call==null)o.call=0;if(!o.win)o.win=3;if(!o.p)o.p=25;return o};
const PROF={ll:{n:'Einfach',d:'Das Wesentliche: Aufschlag, Annahme in vier Stufen, Angriff. Ohne Arten, Block, Abwehr und Tempo. Gut allein zu bewältigen.',o:{rd:'simple',ty:0,blk:0,dig:0,set:0,nb:0,call:0}},
 std:{n:'Standard',d:'Sechs Bewertungsstufen, Aufschlag- und Angriffsart.',o:{rd:'full',ty:1,blk:0,dig:0,set:0,nb:0,call:0}},
 l3:{n:'Fortgeschritten',d:'Zusätzlich Block, Abwehr, Zuspiel-Tempo, Zahl der Blockspielerinnen und Laufweg der Mittelblockerin. Am besten zu zweit oder mit Übung.',o:{rd:'full',ty:1,blk:1,dig:1,set:1,nb:1,call:1}}};
const profOf=()=>{const o=opt();return Object.keys(PROF).find(k=>Object.entries(PROF[k].o).every(([a,v])=>o[a]==v))||'own'};
const setProf=k=>{if(PROF[k])Object.assign(opt(),PROF[k].o)};
const fmtOf=g=>(g&&g.fmt)||{w:3,p:25,tb:15},maxSets=f=>2*f.w-1;
const CALLS=[['V','Vorn'],['S','Schuss'],['K','Kopf'],['E','Einbeiner']],CALLN={V:'Aufsteiger vorn',S:'Schuss',K:'Aufsteiger hinten (Kopf)',E:'Einbeiner'};
const POSL=[['S','Zuspiel (Z)'],['AA','Außen (AA)'],['MB','Mitte (MB)'],['D','Diagonal (D)'],['L','Libero (L)']];
const RROLE=['S','AA','MB','D','AA','MB'],roleFor=(lu,sz,z)=>sz<1?'':RROLE[((z-sz)%6+6)%6];
/* Bewertungsskalen: ausführlich (6 Stufen) und einfach (4 Stufen) */
const RL={
 R:[['#','Perfekt'],['+','Positiv'],['!','Ok'],['-','Negativ'],['/','Überpass'],['=','Fehler / Ass']],
 A:[['#','Punkt'],['+','Positiv'],['!','Blockkontrolle'],['-','Abgewehrt'],['/','Geblockt'],['=','Fehler']],
 B:[['#','Blockpunkt'],['+','Abgeschwächt'],['!','Ball zurück'],['-','Berührung'],['/','Block-Out'],['=','Fehler']],
 D:[['#','Perfekt'],['+','Positiv'],['!','Ok'],['-','Negativ'],['/','Überpass'],['=','Fehler']]
};
/* Annahmebewertung -> Aufschlagbewertung (die Wirkung ist gegenläufig) */
const RLS={R:[['+','Gut'],['!','Ok'],['-','Schlecht'],['=','Fehler / Ass']],D:[['+','Gut'],['!','Ok'],['-','Schlecht'],['=','Fehler']],A:[['#','Punkt'],['-','Abgewehrt'],['/','Geblockt'],['=','Fehler']]};
const rlab=c=>(opt().rd=='simple'&&RLS[c])||RL[c];
const R2S={'#':'-','+':'-','!':'!','-':'+','/':'/','=':'#'};
const AL7={S:'Aufschlag',R:'Annahme',E:'Zuspiel',A:'Angriff',B:'Block',D:'Abwehr',P:'Punkt'};

/* ---------- 6-2: zweite Zuspielerin ---------- */
function setterNow(g,k){const p=g.st&&g.st[k],s2=g.s2&&g.s2[k];if(!p)return 0;if(s2&&g.lu[k].includes(s2)&&g.lu[k].includes(p)){const zp=g.lu[k].indexOf(p),z2=g.lu[k].indexOf(s2);if(Math.abs(zp-z2)==3||Math.abs(zp-z2)==3)return[1,5,6].includes(zp)?p:s2}return p}
/* ---------- Ereignis-Kern ---------- */
function core(g,k,pl,act,res,to,x,o){o=o||{};if(act=='A'&&opt().rsA)UI.aty='h';if(act=='S'&&opt().rsS)UI.sty='F';const z=g.lu[k].indexOf(pl);
 const e={t:Date.now(),k,pl,act,res,z:z>0?z:0,to:to||0,s:g.srv,r:g.rot[k],set:g.set};if(x)Object.assign(e,x);
 const sN=g.st&&g.st[k]?setterNow(g,k):0;if(o.e&&act=='A'&&sN&&sN!=pl&&g.lu[k].includes(sN))g.ev.push({t:e.t,k,pl:sN,act:'E',res:'',z:g.lu[k].indexOf(sN),to:0,s:g.srv,r:g.rot[k],set:g.set,tp:(x&&x.tp)||''});
 let w=null;if(o.aw){if(res=='='&&act!='R')w=opp(k);else if(res=='/'&&act=='A')w=opp(k);else if(res=='#'&&'SAB'.includes(act))w=k}
 if(w)e.pt=w;g.ev.push(e);if(w)award(g,w);return e}
function rec(g,k,pl,act,res,to,ns,x){if(!ns)snap(g);return core(g,k,pl,act,res,to,x,{aw:!ns,e:!ns})}
function srvRec(g,rr){const s=pend.k,r=opp(s),x=pend.x,sr=R2S[rr];
 core(g,s,pend.pl,'S',sr,x.to,x,{aw:1});
 core(g,r,pend.rl||g.lu[r][RZ[x.to]]||0,'R',rr,0,Object.assign({to:x.to,ts:x.ts},pend.call?{call:pend.call}:{}),{});
 if(sr!='#'){g.ph='A';g.rc=rr=='/'?s:r}}

/* ---------- Geometrie / Raster ---------- */
function snapLab(d,l){const zi=Math.min(2,d/3|0),zj=Math.min(2,l/3|0),zone=[[4,3,2],[7,8,9],[5,6,1]][zi][zj],i=Math.round(d/.75),j=Math.round(l/.75);
 if(i%2&&j%2)return zone+[['A','B'],['D','C']][(d%3)>=1.5?1:0][(l%3)>=1.5?1:0];
 if(i%4==2&&j%4==2)return String(zone);return'Kreuz bei '+zone}
function snapDL(d,l){const u=.75;d=Math.min(9,Math.max(u,d));l=Math.min(9,Math.max(0,l));let i=Math.round(d/u),j=Math.round(l/u);
 if((i+j)%2){const c=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(q=>q[0]>=1&&q[0]<=12&&q[1]>=0&&q[1]<=12).map(q=>({q,e:Math.hypot(q[0]*u-d,q[1]*u-l)})).sort((a,b)=>a.e-b.e)[0];i=c.q[0];j=c.q[1]}
 const dd=r2(i*u),ll=r2(j*u);return{d:dd,l:ll,lab:snapLab(dd,ll)}}
const nearChip=(k,x,y,max)=>{let b=null,bd=max||99;for(const c of CHIPS)if(c.k==k){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;b=c}}return b};

/* ---------- Formationen nach Läufersystem ---------- */
/* d = Abstand vom Netz (m), l = Abstand von der linken Seitenlinie (aus Sicht der Mannschaft). Rolle relativ zur Zuspielerin */
const RDEF={
 S:{4:[1.0,1.2],3:[1.0,4.8],2:[1.0,8.0],5:[7.2,1.2],6:[7.6,4.6],1:[7.6,8.0]},
 MB:{4:[1.0,2.6],3:[1.0,4.6],2:[1.0,7.6],5:[6.2,2.0],6:[6.8,4.5],1:[6.2,7.4]},
 AA:{4:[3.8,0.8],3:[3.6,4.0],2:[3.6,7.8],5:[5.8,1.8],6:[6.0,4.6],1:[5.8,7.6]},
 D:{4:[1.0,1.2],3:[1.0,4.5],2:[1.0,7.8],5:[7.5,1.4],6:[7.6,4.5],1:[7.6,7.8]}};
const AFRONT={4:[1.6,1.4],3:[1.6,4.2],2:[1.6,8.0]},ABACK={AA:[4.6,4.5],D:[4.6,8.0],MB:[7.0,3.2]};
const teamOf=(g,k)=>T(k=='H'?g.h:g.a)||{id:'',name:'Alle Gegnerinnen',players:[]};
/* Interner Index r = 0..5 in Spielreihenfolge. Name des Laeufers = Zone der Zuspielerin: 1, 6, 5, 4, 3, 2 */
const lno=r=>[1,6,5,4,3,2][r];
/* Vorgabe für die Annahmeaufstellung je Index r: {Zone:[m vom Netz, m von links]} */
const RFD_STD={0:{2:[6,7.5],5:[6,1.5],6:[6,4.5]},1:{1:[6.75,6.75],2:[3.75,8.25],4:[6,1.5],5:[6.75,3.75],6:[2.25,5.25]},2:{1:[6.75,6.75],2:[3.75,8.25],3:[6,1.5],4:[0.75,0.75],5:[2.25,3.75],6:[7.5,4.5]},3:{1:[8.25,6.75],2:[6,7.5],3:[1.5,1.5],4:[0.75,0.75],6:[6,4.5]},4:{1:[6,7.5],2:[3,7.5],4:[6,1.5],5:[6,4.5],6:[8.25,5.25]},5:{2:[0.75,6.75],3:[4.5,1.5],4:[0.75,0.75],5:[8.25,2.25]}};
const is62=(g,k)=>{const s=g.lu[k].indexOf(g.st&&g.st[k]),z=g.s2&&g.s2[k]?g.lu[k].indexOf(g.s2[k]):-1;return s>0&&z>0&&Math.abs(z-s)==3};
/* 5-1: Läufer der Zuspielerin. 6-2: Läufer der Zuspielerin im Hinterfeld (Läufer 1, 6, 5) */
const rcv=(g,k)=>is62(g,k)?{m:'62',r:LZ[g.lu[k].indexOf(setterNow(g,k))]}:{m:'51',r:g.rot[k]};
const nkey=p=>p?(p.name&&p.name.trim()&&p.name!='N.N.'?p.name.trim().toLowerCase():'#'+p.n):'';
/* Reihenfolge: Position für diese Spielerin, Team, allgemeiner Standard, Vorgabe. 6-2 ohne eigene Werte nutzt die von 5-1 */
function rcvPos(tm,key,m,r,z,own){const ms=m=='62'?['62','51']:['51'],at=(o)=>o&&o[r]&&o[r][z];
 if(tm){for(const q of ms){const u=tm.rfn&&tm.rfn[q]&&tm.rfn[q][r]&&tm.rfn[q][r][key];if(u)return u;const v=at(q=='62'?tm.rf62:tm.rf);if(v)return v}}
 if(own!==false)for(const q of ms){const v=at(q=='62'?S.rfd62:S.rfd);if(v)return v}
 return at(RFD_STD)}
function recDef(g,k,z){const tm=teamOf(g,k),role=roleAt(g,k,z)||'AA',c=rcv(g,k),p=tm.players.find(p=>p.n==g.lu[k][z]);
 return rcvPos(tm,nkey(p),c.m,c.r,z)||(RDEF[role]&&RDEF[role][z])||RF[z]}
const rfKey=m=>m=='62'?'rf62':'rf';
function setTeamPos(tm,m,r,z,v){const f=rfKey(m);tm[f]=tm[f]||{};tm[f][r]=Object.assign({},tm[f][r]);if(v)tm[f][r][z]=v;else delete tm[f][r][z]}
function setNamePos(tm,m,r,key,v){tm.rfn=tm.rfn||{};tm.rfn[m]=tm.rfn[m]||{};tm.rfn[m][r]=Object.assign({},tm.rfn[m][r]);if(v)tm.rfn[m][r][key]=v;else delete tm.rfn[m][r][key]}
const hasNamePos=(tm,m,r,key)=>!!(tm.rfn&&tm.rfn[m]&&tm.rfn[m][r]&&tm.rfn[m][r][key]);
const AFIX={front:{AA:4,MB:3,S:2,D:2},back:{AA:6,MB:5,S:1,D:1}};
function fm(g,k,z){const r=roleAt(g,k,z)||'AA',front=z>=2&&z<=4;
 if(g.ph=='A'){if(opt().af=='pos')return CM[z];return CM[AFIX[front?'front':'back'][r]||z]}
 if(g.srv!=k)return recDef(g,k,z);
 return z==1?[9.1,7.5]:CM[z]}
function pickBlocker(g,k,x){const op=opp(k),p=x&&x.p;if(!p)return 0;const dx=p[2]-p[0];let yn=dx?p[1]+(p[3]-p[1])*(10-p[0])/dx:p[1];yn=Math.min(10,Math.max(1,yn));
 const l=op=='A'?10-yn:yn-1,z=l<3?4:l<6?3:2;return g.lu[op][z]||0}
function pickDigger(g,k,x){const op=opp(k),p=x&&x.p;if(!p)return g.lu[op][6]||0;let b=0,bd=99;for(let z=1;z<=6;z++){const m=fm(g,op,z),c=posC(op,m[0],m[1]),d=Math.hypot(c[0]-p[2],c[1]-p[3]);if(d<bd){bd=d;b=g.lu[op][z]}}return b}

/* ---------- Auswertung einer Bewertung ---------- */
function resolve(g,v){
 if(g.done){msg='Satz beendet.';return}
 if(!pend.act||!pend.pl){msg='Erst eine Linie ziehen oder eine Spielerin antippen.';return}
 const o=opt();snap(g);
 if(pend.sv){srvRec(g,v);pend={};chkSet(g);return}
 const k=pend.k,op=opp(k);
 if(pend.act=='A'){
  const x=Object.assign({},pend.x,pend.tp?{tp:pend.tp}:{},pend.nb!=null?{nb:pend.nb}:{});let bl=0,br='';
  if(o.blk){if(v=='/'){bl=pend.bl||pickBlocker(g,k,pend.x);br='#'}
   else if(v=='!'){bl=pend.bl||pickBlocker(g,k,pend.x);br='!'}
   else if(pend.bl&&(v=='-'||v=='+')){bl=pend.bl;br=v=='-'?'+':'-'}}
  if(bl&&br=='#'){core(g,k,pend.pl,'A','/',0,x,{e:1});core(g,op,bl,'B','#',0,{},{aw:1})}
  else{core(g,k,pend.pl,'A',v,0,x,{e:1,aw:1});if(bl)core(g,op,bl,'B',br,0,{},{})}
  const won=g.ev[g.ev.length-1].pt;
  if(!won&&o.dig&&(v=='-'||v=='+')){pend={act:'D',k:op,pl:pend.df||pickDigger(g,k,pend.x),x:{}};chkSet(g);return}
  pend={};chkSet(g);return}
 core(g,pend.k,pend.pl,pend.act,v,0,pend.x||{},{aw:1});pend={};chkSet(g)}

/* ---------- Satzende / Spielende ---------- */
const setsOf=g=>g.vir?[g]:S.games.filter(x=>(x.m||x.id)==(g.m||g.id)).sort((a,b)=>a.set-b.set);
function chkSet(g){const f=fmtOf(g),m=Math.max(g.sc.H,g.sc.A),lim=g.set==maxSets(f)?f.tb:f.p;
 if(m>=lim&&Math.abs(g.sc.H-g.sc.A)>=2){g.done=1;g.q=[];pend={};UI.se=g.id}}
function setEnd(g){UI.se=null;
  const ss=setsOf(g),wH=ss.filter(x=>x.done&&x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.done&&x.sc.A>x.sc.H).length;
  const f=fmtOf(g);if(wH>=f.w||wA>=f.w||g.set>=maxSets(f)){UI.su=null;tab='stats';msg='Spiel beendet: '+wH+':'+wA+' Sätze.';return}
  const s=startLU(g);UI.su={h:g.h,a:g.a,set:g.set+1,srv:g.f=='H'?'A':'H',lh:s.H.slice(),la:s.A.slice(),sh:g.st.H,sa:g.st.A,sw:g.sw?0:1,m:g.m||g.id,zm:{H:g.st.H,A:g.st.A},s2:Object.assign({},g.s2||{}),ll:Object.assign({},g.lpick||{})};
  tab='setup';msg='Satz '+g.set+' beendet ('+g.sc.H+':'+g.sc.A+'). Startaufstellung des letzten Satzes ist vorbelegt, Seiten sind getauscht. Bitte Aufstellung für Satz '+UI.su.set+' prüfen und starten.'}
function sePanel(g){const ss=setsOf(g),wH=ss.filter(x=>x.done&&x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.done&&x.sc.A>x.sc.H).length,fin=wH>=fmtOf(g).w||wA>=fmtOf(g).w||g.set>=maxSets(fmtOf(g)),w=g.sc.H>g.sc.A?'H':'A';
 return`<div class='ov'><div class='pnl se'><h3>${fin?'Spielende':'Satz '+g.set+' beendet'}</h3><p class='big'>${esc(teamName(g,'H'))} <b>${g.sc.H}:${g.sc.A}</b> ${esc(teamName(g,'A'))}</p><p>${fin?`Spiel beendet nach Sätzen ${wH}:${wA}. Weiter zu den Statistiken.`:`${esc(teamName(g,w))} gewinnt Satz ${g.set} (Sätze ${wH}:${wA}). Weiter zur Startaufstellung für Satz ${g.set+1}.`}</p><div class='col'><button data-a='share'>${ic('sync')}Stand teilen (AirDrop)</button><button data-a='brief'>${ic('bulb')}Coach-Info zur Pause</button><button class='on' data-a='sec'>${fin?'Spielende bestätigen, zu den Statistiken':'Satzende bestätigen, Aufstellung Satz '+(g.set+1)}</button><button data-a='sex'>Letzten Ballwechsel zurücknehmen</button></div></div></div>`}

/* ---------- Eingabe auf dem Feld ---------- */
function ovEnd(x0,y0,x1,y1){const g=G();if(!g||g.done)return;msg='';UI.rfl=null;if(Math.hypot(x1-x0,y1-y0)>1.2)g.hint='';const a=geo(x0,y0),b=geo(x1,y1),c0=chipAt(x0,y0),rch=!!(c0&&g.ph!='A'&&!pend.sv&&c0.k!=g.srv),far=Math.hypot(x1-x0,y1-y0)>(rch?.3:1.2),o=opt();
 if(!far){if(UI.bp){const q=UI.bp;UI.bp=null;subDrop(q.k,q.n,a);return}
  const c=chipAt(x0,y0);
  if(c){if(pend.sv&&c.k!=pend.k)pend.rl=c.n;
   else if(pend.act=='A'&&pend.x&&c.k==pend.k)pend.pl=c.n;
   else if(pend.act=='A'&&pend.x){const front=c.z>=2&&c.z<=4;if(o.blk&&(front||!o.dig))pend.bl=pend.bl==c.n?0:c.n;else if(o.dig)pend.df=pend.df==c.n?0:c.n;else msg='Block/Abwehr bitte in den Einstellungen einschalten.'}
   else if(pend.act=='D'||pend.act=='B'){pend.k=c.k;pend.pl=c.n}
   else msg='Bitte eine Linie ziehen, nicht nur tippen.'}
  else msg='Bitte eine Linie ziehen, nicht nur tippen.';
  render();return}
 if(rch){const c=c0;if(b.k!=c.k){msg='Trikot im eigenen Feld loslassen.';render();return}const cur=fm(g,c.k,c.z),t0=tc(x0,y0),t1=tc(x1,y1),sp=snapDL(cur[0]+t1.d-t0.d,cur[1]+t1.l-t0.l),tm=teamOf(g,c.k),q=rcv(g,c.k),pl=tm.players.find(p=>p.n==c.n),key=nkey(pl),v=[sp.d,sp.l];UI.rfl=null;
  if(hasNamePos(tm,q.m,q.r,key)){setNamePos(tm,q.m,q.r,key,v);msg='Position für '+(pl.name||'#'+pl.n)+' gespeichert, Läufer '+lno(q.r)+' ('+sp.lab+').'}
  else{const old=tm[rfKey(q.m)]&&tm[rfKey(q.m)][q.r]&&tm[rfKey(q.m)][q.r][c.z];setTeamPos(tm,q.m,q.r,c.z,v);
   if(pl)UI.rfl={t:tm.id,m:q.m,r:q.r,z:c.z,key,v,old,nm:pl.name||'#'+c.n};msg='Annahmeposition für '+tm.name+', Läufer '+lno(q.r)+(q.m=='62'?' (6-2)':'')+' gespeichert ('+sp.lab+').';if(UI.rfl)UI.rfl.txt=msg}
  save();render();return}
 if(g.ph!='A'){const s=g.srv;if(b.k==s){msg='Aufschlag: Linie ins gegnerische Feld ziehen.';render();return}
  const so=[(((s=='H')!=!!sw())!=!!FL())?.5:19.5,Math.min(10,Math.max(1,y0))],x=Object.assign(mkx(so,[x1,y1]),{ty:(o.ty&&UI.sty)||'F'});
  if(b.out){snap(g);core(g,s,g.lu[s][1],'S','=',0,x,{aw:1});pend={};chkSet(g);msg='Aufschlag aus = Fehler';save();render();return}
  const rc=nearChip(opp(s),x1,y1,4);
  pend={act:'S',sv:1,k:s,pl:g.lu[s][1],rl:rc?rc.n:(g.lu[opp(s)][RZ[x.to]]||0),x,ln:[so[0],so[1],x1,y1]};render();return}
 if(a.k==b.k){msg='Angriff: Linie von der eigenen Seite ins gegnerische Feld ziehen.';render();return}
 /* direkt auf einer Spielerin begonnen: diese, sonst nach Startzone */const nc=nearChip(a.k,x0,y0,.7),lib=g.lib&&g.lib[a.k]&&g.lib[a.k].n,pl=nc&&nc.n!=lib?nc.n:attacker(g,a.k,a.z),x=Object.assign(mkx([x0,y0],[x1,y1]),{ty:(o.ty&&UI.aty)||'h'});
 if(b.out){snap(g);core(g,a.k,pl,'A','=',0,x,{e:1,aw:1});pend={};chkSet(g);msg='Angriff aus = Fehler';save();render();return}
 const zi=g.lu[a.k].indexOf(pl),role=g.lib&&g.lib[a.k]&&g.lib[a.k].n==pl?'L':roleAt(g,a.k,zi);
 const tp=o.set?(zi==1||zi>=5?'2':(role=='MB'?'1':'H')):'';
 pend={act:'A',k:a.k,pl,x,ln:[x0,y0,x1,y1],to:x.to,role,tp};render()}
function bindOv(){const c=$('#ov');if(!c)return;const R=c.getBoundingClientRect();const dpr=Math.max(1,Math.min(3,window.devicePixelRatio||1));c.width=Math.round(R.width*dpr);c.height=Math.round(R.height*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const cw={width:R.width,height:R.height},f=R.width/20,h=R.height/11,M=e=>[(e.clientX-R.left)/R.width*20,(e.clientY-R.top)/R.height*11];
 const L=(p,col,gh,ty)=>{x.clearRect(0,0,R.width,R.height);HNT(x,cw);
  if(gh){const q=pos(gh.k,gh.d,gh.l),rr=Math.min(f,h)*.75;x.save();x.strokeStyle='#003781';x.lineWidth=3;x.setLineDash([6,4]);x.beginPath();x.arc(q[0]*f,q[1]*h,rr,0,7);x.stroke();x.setLineDash([]);x.fillStyle='#003781';x.beginPath();x.arc(q[0]*f,q[1]*h,5,0,7);x.fill();
   x.font='700 '+Math.round(h*.6)+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';const tw=x.measureText(gh.lab).width+14;x.fillStyle='#003781';x.fillRect(q[0]*f-tw/2,q[1]*h-rr-h*.85,tw,h*.7);x.fillStyle='#fff';x.fillText(gh.lab,q[0]*f,q[1]*h-rr-h*.3);x.restore();return}
  if(!p)return;DR(x,p,f,h,ty);
  const gg=G();if(gg&&gg.ph=='A'&&!pend.sv&&Math.hypot(p[2]-p[0],p[3]-p[1])>.6){const a=geo(p[0],p[1]),b=geo(p[2],p[3]),nc=nearChip(a.k,p[0],p[1],.7),n=pend.act=='A'?pend.pl:nc&&!(gg.lib&&gg.lib[a.k]&&gg.lib[a.k].n==nc.n)?nc.n:attacker(gg,a.k,a.z),
   tag=(t,px,py)=>{x.save();x.font='700 '+Math.max(13,Math.round(h*.52))+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';const w=x.measureText(t).width+12,bh=Math.max(18,h*.68),X=Math.min(cw.width-w/2-2,Math.max(w/2+2,px*f)),Y=Math.max(bh/2+2,py*h-h*.9);x.fillStyle='#0b1b2e';x.fillRect(X-w/2,Y-bh/2,w,bh);x.fillStyle='#fff';x.fillText(t,X,Y+1);x.restore()};
   if(a.k!=b.k){tag('aus '+a.z+a.s+(n?' · #'+n:''),p[0],p[1]);if(!b.out)tag(b.z+b.s,p[2],p[3])}}};
 let s=null,dc=null;L(pend.ln,(pend.x&&TYC[pend.x.ty])||'#fff',null,pend.act=='A'&&pend.x?pend.x.ty:'');
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);s=M(e);const g=G();dc=(g&&g.ph!='A'&&!pend.sv&&!UI.bp)?chipAt(s[0],s[1]):null;if(dc&&dc.k==g.srv)dc=null};
 c.onpointermove=e=>{if(!s)return;const m=M(e);if(dc){if(geo(m[0],m[1]).k==dc.k){const gg=G(),cur=fm(gg,dc.k,dc.z),t0=tc(s[0],s[1]),t=tc(m[0],m[1]),sp=snapDL(cur[0]+t.d-t0.d,cur[1]+t.l-t0.l);L(null,'',{k:dc.k,d:sp.d,l:sp.l,lab:sp.lab})}else L(null,'')}else{const gg=G(),ty=gg&&gg.ph=='A'?(UI.aty||'h'):(UI.sty||'F');L([s[0],s[1],m[0],m[1]],TYC[ty],null,gg&&gg.ph=='A'?ty:'')}};
 c.onpointerup=e=>{if(!s)return;const m=M(e),o=s;s=null;dc=null;ovEnd(o[0],o[1],m[0],m[1])};c.onpointercancel=()=>{s=null;dc=null};
 c.ondragover=e=>e.preventDefault();c.ondrop=e=>{e.preventDefault();const t=e.dataTransfer.getData('text').split('|');if(t[0]=='bench')subDrop(t[1],+t[2],geo((e.clientX-R.left)/R.width*20,(e.clientY-R.top)/R.height*11))}}

/* ---------- Feld-Darstellung ---------- */
function chips(g){let h='';CHIPS=[];const o=opt(),A=pend.act=='A'&&pend.x,sgb=A&&o.blk?(pend.bl||pickBlocker(g,pend.k,pend.x)):0,sgd=A&&o.dig?(pend.df||pickDigger(g,pend.k,pend.x)):0;
 for(const k of['H','A'])for(let z=1;z<=6;z++){const n=g.lu[k][z],m=fm(g,k,z),p=pos(k,m[0],m[1]),lib=g.lib&&g.lib[k]&&g.lib[k].n==n,r=lib?'L':zd(roleAt(g,k,z)),
  sel=(pend.k==k&&pend.pl==n&&n)||(pend.sv&&k!=pend.k&&pend.rl==n&&n),cls=(sel?' sel':'')+(A&&k!=pend.k&&n&&n==sgb?' sgb':'')+(A&&k!=pend.k&&n&&n==sgd&&n!=sgb?' sgd':'');
  CHIPS.push({k,n,z,x:p[0],y:p[1]});
  h+=`<div class='pc ${k}${cls}' style='left:${p[0]*5}%;top:${p[1]/11*100}%;${lib?jstL(g,k):jst(g,k)}'><b>${n||'–'}</b><i>${r} ${esc(pn(g,k,n))}</i></div>`}return h}
function bench(g,k){const t=T(k=='H'?g.h:g.a),sel=UI.bp&&UI.bp.k==k?UI.bp.n:0;
 return`<div class='bench'><div class='bt'>Bank · ${esc(t.name)}</div>`+t.players.filter(p=>!g.lu[k].includes(p.n)).map(p=>{const gr=g.lib&&g.lib[k]&&g.lib[k].mb==p.n;return`<div class='bn${p.pos=='L'?' lb':''}${sel==p.n?' sel':''}${gr?' gr':''}' draggable='true' data-a='bpick' data-k='${k}' data-n='${p.n}' ${gr?`title='Für den Libero draußen, kann wieder für ihn kommen'`:''}><b>${p.n}</b><span>${esc(p.name)}${gr?`<sup class='lx'>L</sup>`:''}</span><i>${zd(p.pos)}</i></div>`}).join('')+`<div class='bs'>${g.subs[k]}/6 Wechsel</div></div>`}
function strip(g,k,sel,lab){return`<div class='strip'><span>${lab}</span>`+[1,2,3,4,5,6].map(z=>{const n=g.lu[k][z],r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':zd(roleAt(g,k,z));return`<button data-a='pp' data-n='${n}' class='${n==sel?'on':''}'><b>${n}</b>${esc(pn(g,k,n))} <i>${r}</i></button>`}).join('')+'</div>'}
function subPanel(g){const o=k=>teamOf(g,k).players.filter(p=>!g.lu[k].includes(p.n)).map(p=>`<option value="${k}:${p.n}">${esc(teamName(g,k))}: #${p.n} ${esc(p.name)} (${zd(p.pos)})</option>`).join("");
 return`<div class="ov"><div class="pnl"><h3>Wechsel / Libero</h3><label>Spielerin rein<br><select id="sp">${o("H")}${o("A")}</select></label><label>Auf Zone<br><select id="sz">${[1,2,3,4,5,6].map(z=>`<option>${z}</option>`).join("")}</select></label><p class="fine">Libero-Wechsel werden erkannt und zählen nicht.</p><div class="row"><button data-a="subok" class="on">Weiter</button><button data-a="sub">Abbrechen</button></div></div></div>`}
function qAns(g,v){const q=(g.q||[]).shift();if(!q||v!='1')return;
 if(q.t=='sub'){subApply(g,q.k,q.out,q.inn);return}
 if(q.t=='side'){snap(g);g.sw=g.sw?0:1;pend={}}}
function qPanel(g){const q=g.q[0],k=q.k||'H',tn=esc(teamOf(g,k).name),nm=n=>'#'+n+' '+esc(pn(g,k,n)),pl=n=>((teamOf(g,k).players.find(p=>p.n==n))||{}).pos,
 tx=q.t=='sub'?`${tn}: ${nm(q.inn)}${pl(q.inn)=='L'?' (Libero)':''} für ${nm(q.out)} einwechseln?`:q.man?'Seiten jetzt tauschen? Die Mannschaften wechseln die Feldseite, Rotation und Aufschlag bleiben.':'Entscheidungssatz: Eine Mannschaft hat 8 Punkte. Seiten jetzt wechseln?';
 const c=q.t=='sub'?subCheck(g,k,q.out,q.inn):{};
 return`<div class='ov'><div class='pnl' style='max-width:420px'><h3>${q.t=='sub'?'Wechsel bestätigen':'Seitenwechsel'}</h3><div>${tx}</div>${c.err?`<p class='warnbox'>${esc(c.err)}</p>`:c.warn?`<p class='warnbox'><b>Regelverstoß:</b> ${esc(c.warn)} Nur erfassen, wenn das Schiedsgericht so gewechselt hat.</p>`:''}<div class='row'>${c.err?`<button class='on' data-a='qa' data-v='0'>Verstanden</button>`:`<button class='on' data-a='qa' data-v='1'>${c.warn?'Trotzdem erfassen':'Ja'}</button><button data-a='qa' data-v='0'>Nein</button>`}</div></div></div>`}

function vLive(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv. Lege im Tab „Spiel-Setup“ einen Satz an.</div>`;
 const o=opt(),st=stepOf(g),x=pend.x,sv=g.srv,L=sw()?'A':'H',Rr=sw()?'H':'A',nm=(k,n)=>`<b>#${n} ${esc(pn(g,k,n))}</b>`,
 ctx=st==1?'R':st==3?'A':st==5?pend.act:'',on=!!(st==1||((st==3||st==5)&&pend.pl)),labs=ctx?rlab(ctx):RL.A.map(a=>[a[0],'']),
 tx=st==0?`Linie vom Aufschläger ${nm(sv,g.lu[sv][1])} ins gegnerische Feld ziehen. Annahmespielerin verschieben: Trikot ziehen (rastet im Raster ein).`
  :st==1?`Aufschlag${o.ty?' ('+TYL[x.ty||'F']+')':''} auf ${x.to}${x.ts}. Annahme von ${nm(opp(pend.k),pend.rl)} bewerten, andere Spielerin: antippen.`
  :st==2?'Angriff: Linie von der Angreiferin zum Ziel ziehen. Start im Feld, die Spielerin wird erkannt.'
  :st==3?`Angriff${o.ty?' ('+TYL[x.ty||'h']+')':''} ${nm(pend.k,pend.pl)} (${zd(pend.role)||'?'}) aus ${x.fz}${x.fs} nach ${x.to}${x.ts}.${o.blk||o.dig?' Optional antippen:'+(o.blk?' Blocker':'')+(o.dig?' Abwehr':'')+'.':''}`
  :st==5?`${AL7[pend.act]}: ${nm(pend.k,pend.pl)} bewerten, andere Spielerin: antippen.`:'Satz beendet.',
 pi=st==0?0:st==1?1:st==2?2:st>=3&&st!=4?3:-1,
 toB=k=>`<button class='to' data-a='to' data-v='${k}' ${g.to[k]>=2?'disabled':''} title='Auszeit'>${ic('timer')}${g.to[k]}/2</button>`,
 pills=['Aufschlag','Annahme','Angriff',st==5&&pend.act=='D'?'Abwehr':'Wirkung'].map((t,i)=>`<u class='${i==pi?'on':''}'>${t}</u>`).join(''),
 tempo=o.set&&st==3?`<div class='strip tempo'><span>Tempo</span>${[['1','Schnell'],['2','Halb'],['H','Hoch'],['P','Pipe']].map(([v,l])=>`<button data-a='tempo' data-v='${v}' class='${pend.tp==v?'on':''}'><b>${v}</b>${l}</button>`).join('')}</div>`:'',
 nbs=o.nb&&st==3?`<div class='strip nbs'><span>Block</span>${[0,1,2,3].map(v=>`<button data-a='nbl' data-v='${v}' class='${pend.nb===v?'on':''}'><b>${v}</b></button>`).join('')}</div>`:'',
 calls=o.call&&st==1?`<div class='strip calls'><span>Mitte läuft</span>${CALLS.map(([v,l])=>`<button data-a='call' data-v='${v}' class='${pend.call==v?'on':''}' title='${CALLN[v]}'>${l}</button>`).join('')}</div>`:'',
 lsw=['H','A'].map(k=>{const b=g.lib&&g.lib[k];if(!b)return'';const l2=teamOf(g,k).players.find(p=>p.pos=='L'&&p.n!=b.n&&!g.lu[k].includes(p.n));return l2?`<button data-a='lswap' data-k='${k}' title='Zweiten Libero einwechseln'>${ic('swap')}L ${k=='H'?'Heim':'Gast'}: #${l2.n}</button>`:''}).join(''),
 tdk=w=>!o.ty?'':(st==0||(st==1&&pend.sv))?typeDock('S',sv==L?'l':'r',w):(st==2||st==3)?typeDock('A',pend.ln?(pend.ln[0]<10?'l':'r'):'',w):'',
 sp=st==1?strip(g,opp(pend.k),pend.rl,'Annahme von'):st==3?strip(g,pend.k,pend.pl,'Angriff von'):st==5?strip(g,pend.k,pend.pl,AL7[pend.act]+' von'):'';
 return`<div class='live'><div class='sb2'><div class='sbt'><div class='side'>${esc(teamOf(g,L).name)}</div>${toB(L)}</div><div class='sc'>${g.sc[L]}</div>
 <div class='mid1'>Satz ${g.set} · Läufer ${lno(g.rot[L])}:${lno(g.rot[Rr])}<br>${BALL} Aufschlag <b>${esc(teamOf(g,sv).name)}</b> #${g.lu[sv][1]}<span class='mini'><button data-a='sidesw' title='Seiten tauschen (5. Satz)'>${ic('swap')}</button><button data-a='mp' title='Erfassungs-Modi: Block, Abwehr, Zuspiel'>${ic('gear')}</button></span></div>
 <div class='sc'>${g.sc[Rr]}</div><div class='sbt'><div class='side'>${esc(teamOf(g,Rr).name)}</div>${toB(Rr)}</div></div>
 <div class='guide s${st}'><span class='gp'>${pills}</span><span class='gt'>${g.hint&&!msg?`<em>${esc(g.hint)}</em> `:''}${msg?esc(msg):tx}</span>${msg&&UI.rfl&&UI.rfl.txt==msg?`<button class='rfl' data-a='rfname'>Nur für ${esc(UI.rfl.nm)} merken</button>`:''}${pend.act?`<button class='gx' data-a='cancel' title='Eingabe verwerfen'>${ic('close')}</button>`:''}</div>
 <div class='stage'>${bench(g,L)}<div class='ct'>${courtSvg()}${chips(g)}${balls(g.srv,'srvq',L)}${tdk('in')}<div class='tl l'>${esc(teamOf(g,L).name)} · L${lno(g.rot[L])}</div><div class='tl r'>${esc(teamOf(g,Rr).name)} · L${lno(g.rot[Rr])}</div><canvas id='ov'></canvas></div>${tdk('out')}${bench(g,Rr)}</div>
 <div class='spslot'>${sp}</div>${tempo||nbs||calls?`<div class='optrow'>${tempo}${nbs}${calls}</div>`:''}
 <div class='rate2${on?'':' off'}'>${labs.map(([r,l])=>`<button data-a='res' data-v='${r}' ${on?'':'disabled'}><b>${r}</b>${l}</button>`).join('')}</div>
 <div class='tools2'><button class='und' data-a='undo'>${ic('undo')}Rückgängig</button><button data-a='sub'>${ic('sub')}Wechsel ${g.subs.H}/${g.subs.A}</button><button data-a='kp'>${ic('fix')}Korrektur</button><button data-a='brief'>${ic('bulb')}Coach-Info</button>${lsw}${st==0?`<button data-a='sfault' class='bad'>Aufschlagfehler</button>`:''}</div>
 <div class='tick'>${g.ev.slice(-6).map(e=>`<span style='border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px'>${new Date(e.t).toTimeString().slice(0,8)} ${esc(lab7(g,e))}</span>`).join('')}</div></div>${UI.sub?subPanel(g):''}${g.q&&g.q.length?qPanel(g):''}`}
const PLAINCT=`<svg viewBox='0 0 20 11' preserveAspectRatio='none'><rect width='20' height='11' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-width='.1' fill='none'><path d='M7 1V10M13 1V10' stroke-dasharray='.3 .2'/><path d='M1 1H19V10H1Z'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.22'/></svg>`;
function balls(srv,act,L){return['H','A'].map(k=>{const left=k==L,on=srv==k;return`<button class='sbl ${left?'l':'r'}${on?' on':''}' data-a='${act}' data-k='${k}' title='${on?'Hat Aufschlag':'Aufschlag zuweisen'}'>${BALL}</button>`}).join('')}
const TYL={F:'Float',J:'Jump-Float',T:'Topspin',h:'Hart',s:'Shot',t:'Tipp'};
const TYC={F:'#5ac8fa',J:'#2f80ed',T:'#6a3fc4',h:'#e63946',s:'#f28c28',t:'#2eaa5a'};
function typeDock(c,startSide,where){const S1=[['F','Float'],['J','Jump'],['T','Topspin']],A1=[['h','Hart'],['s','Shot'],['t','Tipp']],cur=c=='S'?(pend.sv&&pend.x?pend.x.ty:UI.sty)||'F':(pend.act=='A'&&pend.x?pend.x.ty:UI.aty)||'h',
 half=s=>`<div class='th ${s}${startSide==s?' off':''}'>${(c=='S'?S1:A1).map(([v,l])=>`<button data-a='ty' data-c='${c}' data-v='${v}' ${startSide==s?'disabled':''} class='${cur==v?'on':''}' style='--c:${TYC[v]}'>${l}</button>`).join('')}</div>`;
 return`<div class='tydock ${where}'>${half('l')}${half('r')}</div>`}
function DR(x,p,f,h,ty){const X0=p[0]*f,Y0=p[1]*h,X1=p[2]*f,Y1=p[3]*h;let cx=null,cy=null;
 const path=()=>{x.beginPath();x.moveTo(X0,Y0);if(ty=='t'){const mx=(p[0]+p[2])/2,my=(p[1]+p[3])/2-Math.max(1.5,Math.hypot(p[2]-p[0],p[3]-p[1])*.35);cx=mx*f;cy=Math.max(.2,my)*h;x.quadraticCurveTo(cx,cy,X1,Y1)}else x.lineTo(X1,Y1)};
 const ang=()=>{const ax=cx==null?X0:cx,ay=cx==null?Y0:cy;return Math.atan2(Y1-ay,X1-ax)};
 const head=(r)=>{const a=ang();x.beginPath();x.moveTo(X1+Math.cos(a)*r*.6,Y1+Math.sin(a)*r*.6);x.lineTo(X1+Math.cos(a+2.55)*r*1.5,Y1+Math.sin(a+2.55)*r*1.5);x.lineTo(X1+Math.cos(a-2.55)*r*1.5,Y1+Math.sin(a-2.55)*r*1.5);x.closePath()};
 x.save();x.lineCap='round';x.lineJoin='round';
 // weisser Saum, dann schwarz
 for(const [col,w,ex] of [['#fff',4.5,2],['#000',2,0]]){x.strokeStyle=x.fillStyle=col;x.lineWidth=w;path();x.setLineDash(ty=='s'?[12,8]:[]);x.stroke();x.setLineDash([]);head(5.5+ex);x.fill();if(ex){x.lineWidth=2;x.stroke()}x.beginPath();x.arc(X0,Y0,2.6+ex*.8,0,7);x.fill()}
 x.restore()}
Object.assign(PAL,{allianz:['#5f87c2','#003781','#001f4d'],hellblau:['#b7e0fa','#5ac8fa','#2a7ca8'],rosa:['#ffc6dc','#ff6fa5','#b83a6e'],orange:['#ffc18a','#f28c28','#a85a0b'],weiss:['#ffffff','#ffffff','#e5e9ee'],schwarz:['#555','#1c1c1e','#000']});
const KITS=['allianz','blau','hellblau','rot','rosa','orange','gelb','gruen','violett','grau','weiss','schwarz'];
const lcolOf=t=>t&&t.lcol?t.lcol:{c:(t&&t.col&&t.col.c=='gelb')?'rot':'gelb',s:1};
const jstLt=t=>{const c=tcol({col:lcolOf(t)});return`background:${c.hx};color:${c.tx}`};
const jstL=(g,k)=>{const t=T(k=='H'?g.h:g.a),c=tcol({col:lcolOf(t)});return`background:${c.hx};color:${c.tx}`};
const lab7=(g,e)=>e.act=='P'?'Punkt '+(e.k=='H'?'Heim':'Gast'):`${e.k=='H'?'H':'G'} #${e.pl} ${pn(g,e.k,e.pl)} ${AL7[e.act]||e.act} ${e.res}`;
const lab=lab7;

/* ---------- Spiel-Setup mit Feld ---------- */
function autoZ(u){u.zok=u.zok||{};u.zm=u.zm||{};u.zq=null;u.s2=u.s2||{};u.ll=u.ll||{};
 for(const k of['H','A']){const id=k=='H'?u.h:u.a,key=k=='H'?'lh':'la',sk=k=='H'?'sh':'sa',t=T(id),arr=u[key];if(!t)continue;
  if(u.zm[k]&&arr.slice(1).includes(u.zm[k])){u[sk]=u.zm[k];continue}
  const c=[];for(let z=1;z<=6;z++){const n=arr[z];if(n&&t.players.some(p=>p.n==n&&p.pos=='S'))c.push({n,z})}
  const sig=c.map(q=>q.n).join(',');
  if(c.length==1)u[sk]=c[0].n;
  else if(c.length>1){const b=c.find(q=>q.z==1||q.z==5||q.z==6)||c[0];u[sk]=b.n;if(u.zok[k]!=sig&&!u.zq&&!(u.s2&&u.s2[k]))u.zq={k,sig,c,b:b.n}}
  else u[sk]=0}}
function vSetupX(){if(S.teams.length<2)return`<div class='pad'>Lege zuerst zwei Teams an (Tab Teams) oder wähle auf der Startseite ein Testspiel.</div>`;
 const u=UI.su||(UI.su=(()=>{const cg=S.games.find(x=>x.id==S.cur),two=cg&&cg.h!=cg.a&&T(cg.h)&&T(cg.a),h0=two?cg.h:S.teams[0].id,a0=two?cg.a:S.teams[1].id,o={h:h0,a:a0,set:1,srv:'H',lh:defLU(h0),la:defLU(a0),sh:0,sa:0,sw:0},lg=S.games[S.games.length-1];
  if(lg&&T(lg.h)&&T(lg.a)){const gm=S.games.filter(x=>(x.m||x.id)==(lg.m||lg.id)),w=k=>gm.filter(x=>x.sc[k]>x.sc[k=='H'?'A':'H']&&x.done).length;const f=fmtOf(lg);if(lg.done&&w('H')<f.w&&w('A')<f.w&&gm.length<maxSets(f)){Object.assign(o,{h:lg.h,a:lg.a,m:lg.m||lg.id,set:gm.length+1,lh:defLU(lg.h),la:defLU(lg.a),sw:lg.sw?0:1,srv:lg.f=='H'?'A':'H'})}}
  return o})());const prev=u.m&&S.games.find(x=>(x.m||x.id)==u.m),sf=prev?fmtOf(prev):{w:opt().win,p:opt().p,tb:15};
 if(u.m&&!u.setM){const mx=S.games.filter(x=>(x.m||x.id)==u.m).length;u.set=Math.max(u.set,mx+1)}u.set=Math.min(maxSets(sf),u.set);autoZ(u);
 const Lk=u.sw?'A':'H',Rk=u.sw?'H':'A',tid=k=>k=='H'?u.h:u.a,key=k=>k=='H'?'lh':'la',sk=k=>k=='H'?'sh':'sa',
 libS=k=>{const t=T(tid(k));if(!t)return 0;const v=u.ll[k];if(v!==undefined)return t.players.some(p=>p.n==v)?v:0;const p=t.players.find(p=>p.pos=='L');return p?p.n:0},
 lslot=(k,s)=>{const t=T(tid(k))||{players:[]},n=libS(k),p=t.players.find(p=>p.n==n),c=tcol({col:lcolOf(t)});return`<div class='pc lslot ${s}${n?'':' empty'}' data-a='lslot' data-k='${k}' style='${n?`background:${c.hx};color:${c.tx}`:''}'>${n?`<b>${n}</b><i>L ${esc(p?p.name:'')}</i>`:`<b class='pl'>L</b>`}</div>`},
 tO=v=>S.teams.map(t=>`<option value="${t.id}" ${t.id==v?"selected":""}>${esc(t.name)}</option>`).join(""),
 slots=k=>{const t=T(tid(k))||{players:[]},arr=u[key(k)],col=tcol(T(tid(k))),sz=arr.indexOf(u[sk(k)]);
  return[1,2,3,4,5,6].map(z=>{const n=arr[z],p=t.players.find(p=>p.n==n),m=CM[z],q=pos(k,m[0],m[1]);
   return`<div class='pc slot ${k}${n?'':' empty'}' data-a='slot' data-key='${key(k)}' data-z='${z}' style='left:${q[0]*5}%;top:${q[1]/11*100}%;${n?`background:${col.hx};color:${col.tx}`:''}'>${n?`<b>${n}</b><i>${zd(roleFor(arr,sz,z))} ${esc(p?p.name:'')}</i>${(u[sk(k)]==n||(p&&p.pos=='S')||!u[sk(k)])?`<u data-a='star' data-sk='${sk(k)}' data-n='${n}' class='zb${u[sk(k)]==n?' on':''}'>Z</u>`:''}`:`<b class='pl'>+</b>`}</div>`}).join('')},
 bn=k=>{const t=T(tid(k))||{players:[]},arr=u[key(k)];return`<div class='bench'><div class='bt'>Bank · ${esc(t.name||'')}</div><label class='s2l'>2. Zuspielerin<select data-s2='${k}'><option value='0'>keine (5-1)</option>${t.players.filter(p=>p.n!=u[sk(k)]&&p.n!=libS(k)).map(p=>`<option value='${p.n}' ${u.s2[k]==p.n?'selected':''}>#${p.n} ${esc(p.name)}</option>`).join('')}</select></label>`+t.players.filter(p=>!arr.includes(p.n)&&p.n!=libS(k)).map(p=>`<div class='bn${p.pos=='L'?' lb':''}${UI.pk&&UI.pk.key==key(k)&&UI.pk.n==p.n?' sel':''}' draggable='true' data-a='pick' data-key='${key(k)}' data-n='${p.n}'><b>${p.n}</b><span>${esc(p.name)}</span><i>${zd(p.pos)}</i></div>`).join('')+`<div class='row qa'><input id='qn_${k}' type='number' min='1' step='1' placeholder='Nr'><input id='qm_${k}' placeholder='Name'><button data-a='qadd' data-k='${k}' title='Spielerin hinzufügen'>${ic('plus')}</button></div></div>`},
 zq=u.zq?`<div class='ov'><div class='pnl' style='max-width:440px'><h3>Welche Zuspielerin spielt Z?</h3><p>Zwei Zuspielerinnen stehen auf dem Feld (${esc(teamOf2(u,u.zq.k).name)}). Üblicherweise spielt die Hinterfeld-Spielerin zu, die vordere agiert als Diagonalangreiferin.</p>${u.zq.c.map(q=>`<button data-a='zans' data-k='${u.zq.k}' data-n='${q.n}' class='${q.n==u.zq.b?'on':''}'>#${q.n} ${esc(pn2(u,u.zq.k,q.n))} (Zone ${q.z}, ${[1,5,6].includes(q.z)?'Hinterfeld':'Vorderfeld'})${q.n==u.zq.b?' · empfohlen':''}</button>`).join('')}</div></div>`:'';
 const miss=['H','A'].filter(k=>!u[sk(k)]).map(k=>esc((T(tid(k))||{}).name)).join(', ');
 return`<div class='pad setup'><div class='row'>Heim <select data-su="h">${tO(u.h)}</select><button data-a='tsw' class='ib' title='Heim und Gast tauschen'>${ic('swap')}</button>Gast <select data-su="a">${tO(u.a)}</select> Satz <select data-su="set">${Array.from({length:maxSets(sf)},(_,i)=>i+1).map(n=>`<option ${n==u.set?"selected":""}>${n}</option>`).join("")}</select> <button data-a='gp' class='fmtb' title='Spielformat in den Einstellungen ändern'>${sf.w} Gewinnsätze bis ${sf.p}</button>
 <button data-a='clr' title='Alle Spielerinnen auf die Bank setzen'>Alle auf die Bank</button><button data-a='wz'>${ic('setup')}Annahme-Standard</button><button data-a='start' class='on go'>Satz ${u.set} starten</button></div>
 <p class='msg'>${esc(msg)||(miss?`Keine Zuspielerin erkannt (${miss}): auf das Z einer Spielerin tippen.`:'Spielerin von der Bank ziehen oder antippen und danach die Zone wählen. Die Zuspielerin (Z) wird automatisch erkannt, aus ihr folgen Läufer und Rollen.')}</p>
 <div class='stage setupstage'>${bn(Lk)}<div class='ct'>${PLAINCT}${slots('H')}${slots('A')}${lslot(Lk,'l')}${lslot(Rk,'r')}${balls(u.srv,'srvsu',Lk)}<div class='swb'><button data-a='swap' class='${u.sw?'on':''}' title='Seiten tauschen'>${ic('swap')}</button></div>${[[Lk,'l'],[Rk,'r']].map(([k,s])=>`<div class='rotb ${s}'><button data-a='rotu' data-k='${k}' data-v='1' title='Aufstellung eine Position weiterdrehen'>${ic('rotr')}</button><button data-a='rotu' data-k='${k}' data-v='-1' title='Eine Position zurückdrehen'>${ic('rotl')}</button></div>`).join('')}<div class='tl l'>${esc((T(tid(Lk))||{}).name)}</div><div class='tl r'>${esc((T(tid(Rk))||{}).name)}</div></div>${bn(Rk)}</div>
 <h3>Sätze dieses Spiels</h3>`+S.games.map(g=>`<div class='row'>Satz ${g.set}: ${esc(T(g.h).name)} ${g.sc.H}:${g.sc.A} ${esc(T(g.a).name)} <button data-a='open' data-v='${g.id}' class='${g.id==S.cur?'on':''}'>Öffnen</button><button data-a='gdel' data-v='${g.id}' class='bad'>${UI.cf=='gdel'+g.id?'Sicher?':'Löschen'}</button></div>`).join('')+`</div>${zq}`}
const teamOf2=(u,k)=>T(k=='H'?u.h:u.a)||{name:''},pn2=(u,k,n)=>{const p=(teamOf2(u,k).players||[]).find(p=>p.n==n);return p?p.name:''};

/* ================= v7b: Teams, Statistik, Export ================= */
const safeN=s=>String(s||'x').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]/g,'').trim().replace(/ +/g,'_')||'x';
const teamJson=t=>JSON.stringify({app:'alliscout',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:[t]},null,1);
const modeTxt=o=>(PROF[profOf()]?'Profil '+PROF[profOf()].n+' · ':'')+'Bewertung '+(o.rd=='simple'?'einfach (+ ! - =)':'ausführlich (# + ! - / =)')+' · Angriff/Abwehr: '+(o.af=='pos'?'reguläre Positionen':'Rollen-Schema')+' · Block '+(o.blk?'an':'aus')+' · Abwehr '+(o.dig?'an':'aus')+' · Zuspiel-Tempo '+(o.set?'an':'aus');
function vTeams(){const L=S.teams,t1=T(UI.ed)||L[0],t2=T(UI.ed2)||L.find(x=>x!==t1);UI.ed=t1?t1.id:'';UI.ed2=t2?t2.id:'';
 const po=p=>POSL.map(([v,l])=>`<option value='${v}' ${p==v?'selected':''}>${l}</option>`).join(''),
 kit=(t,w)=>{const c=w=='l'?lcolOf(t):(t.col||{c:t.own?'blau':'rot',s:1}),hx=(PAL[c.c]||PAL.blau)[c.s==null?1:c.s],id=t.id+w,op=UI.cp==id;return`<div class='kit'><button data-a='cpo' data-v='${id}' class='kb${op?' on':''}'><i class='sw' style='background:${hx}'></i>${w=='l'?'Libero-Trikot':'Trikot'}</button>${op?`<div class='cpop'>${KITS.map(k=>`<button data-a='tcol' data-t='${t.id}' data-c='${k}' data-w='${w}' class='sw2${c.c==k?' sel':''}' title='${k}' style='background:${PAL[k][1]}'></button>`).join('')}</div>`:''}</div>`},
 col=(t,key)=>!t?`<div class='tc'><p>Noch kein Team. Mit „Neues Team“ anlegen, aus Datei laden oder auf der Startseite ein Testspiel wählen.</p></div>`:`<div class='tc'><div class='row'><select data-sel='${key}'>${L.map(x=>`<option value='${x.id}' ${x.id==t.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button data-a='texp' data-t='${t.id}' title='Nur diesen Kader als Datei speichern'>${ic('export')}Kader exportieren</button><button data-a='tdel' data-t='${t.id}' class='bad'>${UI.cf=='tdel'?'Sicher?':ic('trash')+'Löschen'}</button></div><input data-f='tn' data-t='${t.id}' value='${esc(t.name)}' style='width:100%'><label class='own'><input type='checkbox' data-f='to' data-t='${t.id}' ${t.own?'checked':''}> Unsere Mannschaft</label>${t.players.filter(p=>p.pos=='L').length>2?`<p class='msg'>Mehr als 2 Libero eingetragen (erlaubt sind 2).</p>`:''}<div class='row kits'>${kit(t,'j')}${kit(t,'l')}</div><table><tr><th>Nr.</th><th>Name</th><th>Position</th></tr>${t.players.map((p,i)=>`<tr data-sw='1' data-t='${t.id}' data-i='${i}'><td><input type='number' min='0' step='1' style='width:64px' data-f='pn' data-t='${t.id}' data-i='${i}' value='${esc(p.n)}'></td><td><input data-f='nm' data-t='${t.id}' data-i='${i}' value='${esc(p.name)}'></td><td><select data-f='ps' data-t='${t.id}' data-i='${i}'>${po(p.pos)}</select></td></tr>`).join('')}</table><button data-a='padd' data-t='${t.id}'>${ic('plus')}Spielerin</button><p class='fine'>Spielerin entfernen: Zeile nach links wischen.${hasRf(t)?' Dieses Team hat eigene Annahmepositionen.':''}</p></div>`;
 return`<div class='pad'><div class='row'><button data-a='tnew'>${ic('plus')}Neues Team</button><label class='filebtn' title='Kader aus Datei laden. Ein Team mit gleichem Namen wird aktualisiert.'>${ic('file')}Kader aus Datei laden<input type='file' id='imp' accept='.json,application/json' hidden></label><span class='msg'>${esc(msg)}</span></div><p class='fine'>Datenschutz: Bei Jugendlichen nur Vornamen und Trikotnummern eintragen und Exporte nicht in offene Gruppen stellen.</p>
 <div class='g2' style='grid-template-columns:1fr 1fr'>${col(t1,'ed')}${col(t2,'ed2')}</div>
</div>`}
function testSetup(g,ids){const h=g?g.h:ids[0],a=g?g.a:ids[1];if(!T(h)||!T(a))return;const s=g&&startLU(g),st=g?g.sst||g.st:{};
 UI.su={h,a,set:1,srv:'H',lh:s?s.H.slice():defLU(h),la:s?s.A.slice():defLU(a),sh:0,sa:0,sw:0,zm:g?{H:st.H,A:st.A}:{}}}
function importR(txt,mode){try{const j=JSON.parse(txt),arr=Array.isArray(j)?j:j.teams||[j],map={};let n=0;
 arr.forEach(t=>{if(!t||!t.name||!Array.isArray(t.players))return;const pl=t.players.map(p=>{const ps=p.pos=='Z'?'S':p.pos;return{n:Math.max(0,Math.floor(+p.n)||0),name:String(p.name||''),pos:['S','AA','MB','D','L'].includes(ps)?ps:'AA'}}),ex=S.teams.find(x=>x.name==t.name);
  if(ex){if(j.test){ex.players=pl;ex.own=t.own?1:0;ex.col=t.col;ex.lcol=t.lcol;delete ex.rf;delete ex.rf62;delete ex.rfn}else if((j.games||[]).length){pl.forEach(p=>{if(!ex.players.some(q=>q.n==p.n))ex.players.push(p)})}else ex.players=pl;if(t.col)ex.col=t.col;if(t.lcol)ex.lcol=t.lcol;for(const f of['rf','rf62','rfn'])if(t[f])ex[f]=t[f];map[t.id]=ex.id}else{const id=uid();S.teams.push({id,name:String(t.name),own:t.own?1:0,col:t.col,lcol:t.lcol,rf:t.rf,rf62:t.rf62,rfn:t.rfn,players:pl});map[t.id]=id}n++});
 if(j.modes){Object.assign(opt(),j.modes)}if(j.rfd&&Object.keys(j.rfd).length)S.rfd=j.rfd;if(j.rfd62&&Object.keys(j.rfd62).length)S.rfd62=j.rfd62;
 if(!mode&&(j.games||[]).length&&S.games.length){UI.imq=txt;render();return}
 if(mode=='del'){S.games=[];S.cur=null;pend={}}
 let ng=0;const gs=(j.games||[]).filter(g=>g&&g.id&&Array.isArray(g.ev));gs.forEach(g=>{g.h=map[g.h]||g.h;g.a=map[g.a]||g.a;const i=S.games.findIndex(x=>x.id==g.id),ver=x=>x.upd||(x.ev.length?x.ev[x.ev.length-1].t:0);if(i<0){g.hist=[];g.q=[];S.games.push(g);ng++}else if(j.test||ver(g)>ver(S.games[i])){g.hist=[];g.q=[];S.games[i]=g;ng++}});
 if(gs.length){S.cur=gs[gs.length-1].id;pend={};UI.vg=null;UI.su=null;tab=UI.dest||'live'}else if(UI.dest=='setup'&&n){UI.su=null;tab='setup'}UI.dest='';
 if(j.test)testSetup(gs[0],arr.map(t=>map[t.id]));
 save();UI.imq=null;msg=(n||ng||!(j.modes||j.rfd))?n+' Team(s), '+ng+' Satz/Sätze importiert'+(mode=='del'?' (alte Sätze gelöscht)':mode=='keep'?' (alte Sätze behalten)':'')+'.':'Einstellungen importiert.'}catch(e){msg='Import fehlgeschlagen: kein gültiges JSON.'}render()}

/* ---------- Statistik-Berechnung ---------- */
const pc=(a,b)=>b?Math.round(a/b*100)+'%':'–',pcn=(a,b)=>b?a/b:0;
function pstat(ev,k,pl){const e=ev.filter(x=>x.k==k&&(pl==null||x.pl==pl)),c=(a,r)=>e.filter(x=>x.act==a&&(r==null||x.res==r)).length;
 const r={S_:c('S'),ace:c('S','#'),se:c('S','='),sp:e.filter(x=>x.act=='S'&&'#+/'.includes(x.res)).length,R_:c('R'),re:c('R','='),rpos:c('R','#')+c('R','+'),rperf:c('R','#'),A_:c('A'),ak:c('A','#'),ae:c('A','='),ab:c('A','/'),bp:c('B','#'),be:c('B','='),D_:c('D'),dpos:c('D','#')+c('D','+'),de:c('D','=')};
 r.pts=r.ace+r.ak+r.bp;r.bpp=e.filter(x=>x.pt==k&&x.s==k&&x.pl).length;r.errs=r.se+r.re+r.ae+r.ab+r.be+r.de;r.wl=r.pts-r.errs;r.eff=r.A_?(r.ak-r.ae-r.ab)/r.A_:0;return r}
const plist=(g,k)=>[...new Set(g.ev.filter(e=>e.k==k&&e.pl).map(e=>e.pl))].sort((a,b)=>a-b);
const teamName=(g,k)=>teamOf(g,k).name;
const VBLCSS=`.vbl{font:12px 'Barlow Semi Condensed',Arial,sans-serif;color:#10253d;max-width:1100px}.vbl h4{margin:10px 0 2px;font-size:13px}.vbl table{border-collapse:collapse;width:100%;margin:6px 0}.vbl th{background:#003781;color:#fff;font-weight:700;padding:3px 5px;text-align:center;border:0}.vbl td{padding:2px 5px;text-align:center;border:0;border-bottom:1px solid #e1e8f0}.vbl td.l,.vbl th.l{text-align:left}.vbl tr:nth-child(even) td{background:#f1f5fa}.vbl .hd{display:grid;grid-template-columns:auto 1.3fr 1.5fr 1.5fr;gap:10px;align-items:start;margin-bottom:8px}.vbl .lg{background:#003781;color:#fff;font-weight:800;font-size:16px;padding:14px 12px;letter-spacing:.03em}.vbl .box{border:2px solid #003781}.vbl .box>b{display:block;background:#003781;color:#fff;padding:2px 6px}.vbl .res div{display:flex;justify-content:space-between;padding:3px 6px;font-weight:700;font-size:14px;gap:8px}.vbl .inf{font-size:11px;padding:4px 6px;background:#eef2f7;line-height:1.5}.vbl .sat table{margin:0}.vbl .sat td{background:none!important;border:0}.vbl .bd{display:inline-flex;width:18px;height:18px;border-radius:50%;background:#10253d;color:#fff;font-size:11px;font-weight:700;align-items:center;justify-content:center;margin:0 1px}.vbl .bd.z{background:#fff;color:#10253d;border:2px solid #10253d}.vbl .bd.g{background:#9aa7b6}.vbl tr.tot td{font-weight:700;background:#d5dfec!important}.vbl .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.vbl .sx{overflow-x:auto}.vbl .leg{font-size:10px;color:#444}.vbl .leg td{padding:1px 6px;text-align:left}.vbl svg.dg{width:100%;height:auto;margin:4px 0}.vbl .tn{background:#003781;color:#fff;font-weight:700;padding:4px 8px;margin-top:10px}@media(max-width:700px){.vbl .hd{grid-template-columns:1fr 1fr}.vbl .two{grid-template-columns:1fr}.vbl{font-size:11px}}`;
(()=>{try{const s=document.createElement('style');s.textContent=VBLCSS;document.head.appendChild(s)}catch(e){}})();
function vblStat(ev,k,pl){const e=ev.filter(x=>x.k==k&&(pl==null||x.pl==pl)),c=(a,r)=>e.filter(x=>x.act==a&&x.res==r).length,n=a=>e.filter(x=>x.act==a).length;
 const S_=n('S'),ace=c('S','#'),se=c('S','='),spos=c('S','+')+c('S','/'),sneg=c('S','-'),R_=n('R'),re=c('R','='),rpos=c('R','#')+c('R','+'),rop=c('R','/'),A_=n('A'),ae=c('A','='),ab=c('A','/'),ak=c('A','#'),bp=c('B','#');
 return{pts:ace+ak+bp,S_,se,ace,sEff:S_?(ace+spos-se-sneg)/S_:null,R_,re,rpos,rEff:R_?(rpos-re-rop)/R_:null,A_,ae,ab,ak,aEff:A_?(ak-ae-ab)/A_:null,bp}}
const P0=v=>v==null?'':Math.round(v*100)+'%',N0=v=>v?v:'';
function vblCause(x,k){const o={S:0,A:0,B:0,G:0};x.ev.filter(e=>e.pt==k).forEach(e=>{if(e.act=='P')o.G++;else if(e.k==k)o[e.act=='S'?'S':e.act=='B'?'B':'A']++;else if(e.act=='A'&&e.res=='/')o.B++;else o.G++});return o}
function vblRB(pts,ev,k){const s=pts.filter(p=>p.s==k),r=pts.filter(p=>p.s!=k),sw=s.filter(p=>p.w==k).length,rw=r.filter(p=>p.w==k).length,se=ev.filter(e=>e.k==opp(k)&&e.act=='S'&&e.res=='='&&e.pt==k).length;
 return{bp:s.length?sw/s.length:null,so:r.length?rw/r.length:null,mod:(r.length-se)>0?(rw-se)/(r.length-se):null}}
function vblBadge(x,k,n){const lu=startLU(x)[k]||[],st=(x.sst||x.st||{})[k],z=lu.indexOf(n);
 if(z>0)return`<span class='bd${n==st?' z':''}'>${z}</span>`;
 const e=x.ev.find(e=>e.k==k&&e.pl==n&&e.act!='E');if(!e&&!x.ev.some(e=>e.k==k&&e.pl==n))return'';const p=(teamOf(x,k).players.find(p=>p.n==n)||{});
 return`<span class='bd g'>${p.pos=='L'?'L':(e&&e.z)||'•'}</span>`}
function vblTeam(g0,k){const ss=setsOf(g0),all=aggG(g0),t=teamOf(g0,k),set=new Set(all.ev.filter(e=>e.k==k&&e.pl).map(e=>e.pl));ss.forEach(x=>(startLU(x)[k]||[]).slice(1).forEach(n=>n&&set.add(n)));(t.players||[]).forEach(p=>set.add(p.n));
 const pl=[...set].sort((a,b)=>a-b);
 return`<div class='tn' style='border-left-color:${tcol(t).hx}'>${esc(t.name)}</div><div class='sx'><table><tr><th class='l' rowspan='2'>Nr.</th><th class='l' rowspan='2'>Name</th><th colspan='${ss.length}'>Satz</th><th>Pkte</th><th colspan='4'>Aufschlag</th><th colspan='4'>Annahme</th><th colspan='6'>Angriff</th><th>Blk</th></tr><tr>${ss.map(x=>`<th>${x.set}</th>`).join('')}<th>Gew</th><th>S</th><th>Fhl</th><th>Ass</th><th>Eff%</th><th>S</th><th>Fhl</th><th>Pos%</th><th>Eff%</th><th>S</th><th>Fhl</th><th>Blk</th><th>Pkt</th><th>K%</th><th>Eff%</th><th>Pkt</th></tr>`+
 pl.map(n=>{const s=vblStat(all.ev,k,n);return`<tr><td class='l'>${n}</td><td class='l'>${esc(pn(g0,k,n))}</td>${ss.map(x=>`<td>${vblBadge(x,k,n)}</td>`).join('')}<td><b>${N0(s.pts)}</b></td><td>${N0(s.S_)}</td><td>${N0(s.se)}</td><td>${N0(s.ace)}</td><td>${s.S_?P0(s.sEff):''}</td><td>${N0(s.R_)}</td><td>${N0(s.re)}</td><td>${s.R_?pc(s.rpos,s.R_):''}</td><td>${s.R_?P0(s.rEff):''}</td><td>${N0(s.A_)}</td><td>${N0(s.ae)}</td><td>${N0(s.ab)}</td><td>${N0(s.ak)}</td><td>${s.A_?pc(s.ak,s.A_):''}</td><td>${s.A_?P0(s.aEff):''}</td><td>${N0(s.bp)}</td></tr>`}).join('')+`</table></div>`}
function vblSum(g0,k){const ss=setsOf(g0),all=aggG(g0),row=(l,ev,pts,sc,cs,cls)=>{const s=vblStat(ev,k),rb=vblRB(pts,ev,k);return`<tr class='${cls||''}'><td class='l'>${l}</td><td>${sc}</td><td>${N0(cs.S)}</td><td>${N0(cs.A)}</td><td>${N0(cs.B)}</td><td>${N0(cs.G)}</td><td>${N0(s.S_)}</td><td>${N0(s.se)}</td><td>${N0(s.ace)}</td><td>${P0(s.sEff)}</td><td>${P0(rb.bp)}</td><td>${N0(s.R_)}</td><td>${N0(s.re)}</td><td>${s.R_?pc(s.rpos,s.R_):''}</td><td>${P0(s.rEff)}</td><td>${P0(rb.mod)}</td><td>${P0(rb.so)}</td><td>${N0(s.A_)}</td><td>${N0(s.ae)}</td><td>${N0(s.ab)}</td><td>${N0(s.ak)}</td><td>${s.A_?pc(s.ak,s.A_):''}</td><td>${P0(s.aEff)}</td><td>${N0(s.bp)}</td></tr>`};
 const tot=ss.reduce((a,x)=>{const c=vblCause(x,k);for(const q in c)a[q]+=c[q];return a},{S:0,A:0,B:0,G:0});
 return`<div class='sx'><table><tr><th class='l'>Satz</th><th colspan='5'>Pkte</th><th colspan='5'>Aufschlag</th><th colspan='6'>Annahme</th><th colspan='6'>Angriff</th><th>Blk</th></tr><tr><th></th><th>Gew</th><th>Auf</th><th>Ang</th><th>Blk</th><th>Geg.Fhl</th><th>S</th><th>Fhl</th><th>Ass</th><th>Eff%</th><th>BP%</th><th>S</th><th>Fhl</th><th>Pos%</th><th>Eff%</th><th>modSO%</th><th>SO%</th><th>S</th><th>Fhl</th><th>Blk</th><th>Pkt</th><th>K%</th><th>Eff%</th><th>Pkt</th></tr>`+ss.map(x=>row('Satz '+x.set,x.ev,x.pts,x.sc[k],vblCause(x,k))).join('')+row('Gesamt',all.ev,all.pts,all.sc[k],tot,'tot')+`</table></div>`}
function vblDiag(g0){const ss=setsOf(g0).filter(x=>x.pts.length);const tot=ss.reduce((a,x)=>a+x.pts.length,0);if(!tot)return'';const W=1000,GAP=24,mid=100,bw=(W-ss.length*GAP)/tot,cH=tcol(teamOf(g0,'H')).hx,cA=tcol(teamOf(g0,'A')).hx;
 let mx=4;ss.forEach(x=>{let d=0;x.pts.forEach(p=>{d+=p.w=='H'?1:-1;mx=Math.max(mx,Math.abs(d))})});let x0=0,s='';
 ss.forEach(x=>{let d=0;x.pts.forEach((p,i)=>{d+=p.w=='H'?1:-1;const h=Math.abs(d)/mx*88;s+=`<rect x='${(x0+i*bw).toFixed(1)}' y='${(d>=0?mid-h:mid).toFixed(1)}' width='${(bw*.8).toFixed(1)}' height='${h.toFixed(1)}' fill='${d>=0?cH:cA}'/>`});s+=`<text x='${(x0+x.pts.length*bw/2).toFixed(1)}' y='208' font-size='13' text-anchor='middle' fill='#10253d'>Satz ${x.set}</text>`;if(x!==ss[ss.length-1])s+=`<path d='M${(x0+x.pts.length*bw+GAP/2).toFixed(1)} 8V196' stroke='#9aa7b6' stroke-dasharray='4 4'/>`;x0+=x.pts.length*bw+GAP});
 return`<svg class='dg' viewBox='0 0 ${W} 214'><path d='M0 ${mid}H${W}' stroke='#10253d'/><text x='4' y='14' font-size='13' fill='#10253d'>${esc(teamName(g0,'H'))} führt</text><text x='4' y='${mid+96}' font-size='13' fill='#10253d'>${esc(teamName(g0,'A'))} führt</text>${s}</svg>`}
function vblPos(g0,k){const all=aggG(g0),L=[0,1,2,3,4,5],ZZ=[1,6,5,4,3,2],c=r=>{const pts=all.pts.filter(p=>p.r&&p.r[k]==r),ev=all.ev.filter(e=>e.k==k&&e.r==r),s=vblStat(ev,k),rb=vblRB(pts,all.ev.filter(e=>e.r!=null),k),sp=pts.filter(p=>p.s==k),rp=pts.filter(p=>p.s!=k),se=all.ev.filter(e=>e.k==opp(k)&&e.act=='S'&&e.res=='='&&e.pt==k&&e.r!=null&&all.pts.length&&false).length;
  const diff=pts.filter(p=>p.w==k).length-pts.filter(p=>p.w!=k).length,bp=sp.length?sp.filter(p=>p.w==k).length/sp.length:null,so=rp.length?rp.filter(p=>p.w==k).length/rp.length:null;return{diff,S:s.S_,bp,sEff:s.sEff,R:s.R_,so,rEff:s.rEff}};
 const d=L.map(c);const row=(l,f)=>`<tr><td class='l'>${l}</td>${d.map(f).map(v=>`<td>${v}</td>`).join('')}</tr>`;
 return`<table><tr><th class='l'>${esc(teamName(g0,k))}</th>${ZZ.map(z=>`<th>P${z}</th>`).join('')}</tr>${row('Pkte Diff',x=>(x.diff>0?'+':'')+x.diff)}${row('N Auf',x=>N0(x.S))}${row('BP%',x=>P0(x.bp))}${row('Auf Eff%',x=>P0(x.sEff))}${row('N Ann',x=>N0(x.R))}${row('SO%',x=>P0(x.so))}${row('Ann Eff%',x=>P0(x.rEff))}</table>`}
function vblSit(g){const f=k=>{const c={good:[0,0,0,0,0],bad:[0,0,0,0,0],cnt:[0,0,0,0,0]};g.ev.forEach((e,i)=>{if(e.k!=k||e.act!='A')return;let q=null;for(let j=i-1;j>=0&&j>i-6;j--){const o=g.ev[j];if(o.k!=k)continue;if(o.act=='R'||o.act=='D'){q=o;break}if(o.act=='A')break}if(!q)return;const cl=q.act=='D'?c.cnt:'#+'.includes(q.res)?c.good:c.bad;cl[4]++;if(e.res=='=')cl[0]++;if(e.res=='/')cl[1]++;if(e.res=='#')cl[3]++});[c.good,c.bad,c.cnt].forEach(a=>a[2]=a[4]?Math.round(a[3]/a[4]*100)+'%':'');return c};
 const H=f('H'),A=f('A'),r=(l,a,b)=>`<tr><th colspan='8' class='l' style='background:#e1e8f2;color:#10253d'>${l}</th></tr><tr><td>${N0(a[0])}</td><td>${N0(a[1])}</td><td>${a[2]}</td><td>${N0(a[4])}</td><td>${N0(b[4])}</td><td>${b[2]}</td><td>${N0(b[1])}</td><td>${N0(b[0])}</td></tr>`;
 return`<table><tr><th colspan='4'>${esc(teamName(g,'H'))}</th><th colspan='4'>${esc(teamName(g,'A'))}</th></tr><tr><th>Fhl</th><th>Blk</th><th>K%</th><th>S</th><th>S</th><th>K%</th><th>Blk</th><th>Fhl</th></tr>${r('Ang nach pos. Annahme (R+#)',H.good,A.good)}${r('Ang nach neg. Annahme (R-!)',H.bad,A.bad)}${r('Gegenangriff (nach Abwehr)',H.cnt,A.cnt)}</table>`}
function sheet(g0){const g=aggG(g0),ss=setsOf(g0),wH=ss.filter(x=>x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.sc.A>x.sc.H).length,t0=g.ev.length?new Date(g.ev[0].t):null,
 dur=x=>{if(x.ev.length<2)return'';const m=Math.round((x.ev[x.ev.length-1].t-x.ev[0].t)/60000);return m>=1?m+' min':''};
 return`<div class='vbl'><div class='hd'><div class='lg'>${esc(APP_NAME)}<br><small style='font-weight:400;font-size:11px'>Spielbericht</small></div><div class='box res'><b>Spielergebnis</b><div><span>${esc(teamName(g,'H'))}</span><span>${wH}</span></div><div><span>${esc(teamName(g,'A'))}</span><span>${wA}</span></div></div><div class='inf'>${t0?`Datum: ${t0.toLocaleDateString('de-DE')}<br>Uhrzeit: ${t0.toTimeString().slice(0,5)}<br>`:''}Punkte: ${g.sc.H}:${g.sc.A}<br>Erfassung: ${esc(modeTxt(opt()))}</div><div class='box sat'><table><tr><th>Satz</th>${ss.map(x=>`<th>${x.set}</th>`).join('')}</tr><tr><td><b>Stand</b></td>${ss.map(x=>`<td><b>${x.sc.H}-${x.sc.A}</b></td>`).join('')}</tr><tr><td>Dauer</td>${ss.map(x=>`<td>${dur(x)}</td>`).join('')}</tr></table></div></div>
 ${vblTeam(g0,'H')}${vblSum(g0,'H')}${vblDiag(g0)}${vblTeam(g0,'A')}${vblSum(g0,'A')}
 <div class='two'><div class='sx'>${vblPos(g0,'H')}${vblPos(g0,'A')}</div><div class='sx'>${vblSit(g)}</div></div>
 <table class='leg'><tr><td>BP</td><td>Breakpoint (Punkt im eigenen Aufschlag)</td><td>Pos%</td><td>positive Annahme (# und +)</td></tr><tr><td>Fhl</td><td>Fehler</td><td>K%</td><td>Angriffspunkte in % der Angriffe</td></tr><tr><td>Blk</td><td>Block bzw. geblockt</td><td>Auf Eff%</td><td>(Ass + pos − Fhl − neg) / S</td></tr><tr><td>Ann Eff%</td><td>(perf + pos − Fhl − Überpass) / S</td><td>Ang Eff%</td><td>(Pkt − Fhl − geblockt) / S</td></tr><tr><td>SO%</td><td>Side-out-Quote</td><td>modSO%</td><td>SO% ohne Aufschlagfehler</td></tr><tr><td><span class='bd'>1</span></td><td>Startposition</td><td><span class='bd z'>1</span></td><td>Start-Zuspielerin</td></tr><tr><td><span class='bd g'>2</span></td><td>eingewechselt auf Position</td><td><span class='bd g'>L</span></td><td>Libero</td></tr></table>
 <details class='np'><summary>Aufschlag- und Angriffsarten</summary>${typeHtml(g)}</details></div>`}

/* ---------- Angriffssituationen ---------- */
/* Angriff nach Annahme (K1) oder im Gegenangriff (K2) */
function phaseOf(ev,i){const k=ev[i].k;for(let j=i-1;j>=0;j--){const o=ev[j];if(o.pt)return'K2';if(o.k==k&&o.act=='R')return'K1';if(o.k==k&&(o.act=='D'||o.act=='A'))return o.act=='A'?phaseOf(ev,j):'K2';if(o.k!=k&&(o.act=='A'||o.act=='B'))return'K2'}return'K2'}
const atkLine=a=>{const n=a.length,kl=a.filter(e=>e.res=='#').length,f=a.filter(e=>e.res=='='||e.res=='/').length;return{n,kl,f,q:pcn(kl,n),e:pcn(kl-f,n)}};
function sitHtml(g,k){const at=[],ph={K1:[],K2:[]};g.ev.forEach((e,i)=>{if(e.k==k&&e.act=='A'){at.push(e);ph[phaseOf(g.ev,i)].push(e)}});if(!at.length)return'';
 const bars=(title,rows,note)=>barsHtml(title,rows.filter(([,a])=>a.length).map(([l,a])=>{const s=atkLine(a);return{l,v:s.e,t:Math.round(s.e*100)+'% · Kill '+Math.round(s.q*100)+'% ('+s.n+')'}}),note);
 const nb=at.filter(e=>e.nb!=null);
 return bars('Angriff nach Situation',[['nach Annahme (K1)',ph.K1],['Gegenangriff (K2)',ph.K2]],'Balken = Effizienz, in Klammern die Zahl der Angriffe.')+(nb.length?bars('Angriff gegen den Block',[0,1,2,3].map(n=>[['ohne Block','Einerblock','Doppelblock','Dreierblock'][n],nb.filter(e=>e.nb==n)]),'Nur Angriffe, bei denen die Blockzahl erfasst wurde.'):'')}
/* Wohin wird gespielt, wenn die Mitte einen bestimmten Laufweg anbietet? */
function callHtml(g,k){const rows={};g.ev.forEach((e,i)=>{if(e.k!=k||e.act!='R'||!e.call)return;for(let j=i+1;j<g.ev.length;j++){const a=g.ev[j];if(a.k==k&&a.act=='A'){(rows[e.call]=rows[e.call]||[]).push(a);return}if(a.pt||a.k!=k)return}});
 if(!Object.keys(rows).length)return'';const cols=[['4','Pos 4'],['3','Pos 3'],['2','Pos 2'],['H','Hinterfeld']],col=a=>({4:'4',3:'3',2:'2'})[atkZ(a)]||'H';
 return`<h4>Zuspiel je Laufweg der Mittelblockerin</h4><div class='sx'><table><tr><th>Mitte läuft</th>${cols.map(c=>`<th>${c[1]}</th>`).join('')}<th>Σ</th><th>Kill%</th></tr>${CALLS.filter(([v])=>rows[v]).map(([v])=>{const a=rows[v];return`<tr><td>${CALLN[v]}</td>${cols.map(([c])=>{const n=a.filter(x=>col(x)==c).length;return`<td>${n?n+' <small>'+Math.round(n/a.length*100)+'%</small>':'–'}</td>`}).join('')}<td><b>${a.length}</b></td><td>${pc(a.filter(x=>x.res=='#').length,a.length)}</td></tr>`}).join('')}</table></div>`}

/* ---------- Kill, Standard, Fehler ---------- */
const CAT={k:'#00913a',s:'#7d8ea6',f:'#e3001b'},catOf=e=>e.res=='#'&&(e.act=='A'||e.act=='S')?'k':e.res=='='||(e.act=='A'&&e.res=='/')?'f':'s';
function mixHtml(title,act,g,k,kill){const rows=plist(g,k).map(n=>({n,a:g.ev.filter(e=>e.k==k&&e.pl==n&&e.act==act)})).filter(x=>x.a.length).map(x=>Object.assign(x,{c:x.a.reduce((o,e)=>(o[catOf(e)]++,o),{k:0,s:0,f:0})}));if(!rows.length)return'';
 rows.sort((a,b)=>b.c.k/b.a.length-a.c.k/a.a.length||b.a.length-a.a.length);
 const tm={a:rows.flatMap(x=>x.a),c:rows.reduce((o,x)=>({k:o.k+x.c.k,s:o.s+x.c.s,f:o.f+x.c.f}),{k:0,s:0,f:0})};
 const bar=(l,x)=>`<div class='ebr mx'><span class='en'>${l}</span><span class='mix'>${['k','s','f'].map(q=>x.c[q]?`<i class='m${q}' style='width:${x.c[q]/x.a.length*100}%'>${x.c[q]/x.a.length>.1?x.c[q]:''}</i>`:'').join('')}</span><span class='ev'><b class='tk'>${Math.round(x.c.k/x.a.length*100)}%</b> · <b class='tf'>${Math.round(x.c.f/x.a.length*100)}%</b> (${x.a.length})</span></div>`;
 return`<div class='eb'><h4>${title}</h4><p class='leg3'><i><span class='mk'></span>${kill}</i><i><span class='ms'></span>Standard</i><i><span class='mf'></span>Fehler${act=='A'?' und geblockt':''}</i></p>${rows.map(x=>bar(`#${x.n} ${esc(pn(g,k,x.n))}`,x)).join('')}${bar('<b>Team</b>',tm)}</div>`}
/* ---------- Effizienz ---------- */
function barsHtml(title,items,note){items=items.filter(i=>i);if(!items.length)return'';const div=items.some(i=>i.v<0);
 return`<div class='eb'><h4>${title}</h4>${items.map(i=>`<div class='ebr'><span class='en'>${i.l}</span><span class='etr${div?' dv':''}'><i class='ef' style='${div?`left:${i.v<0?50+i.v*50:50}%;width:${Math.abs(i.v)*50}%`:`left:0;width:${Math.max(0,i.v)*100}%`};background:${i.v<0?'#d62839':'#2f80ed'}'></i></span><span class='ev'>${i.t}</span></div>`).join('')}${note?`<p class='fine'>${note}</p>`:''}</div>`}
function effHtml(g,k){const pl=plist(g,k),st=pl.map(n=>({n,s:pstat(g.ev,k,n)})),nm=n=>`#${n} ${esc(pn(g,k,n))}`,tm=pstat(g.ev,k),col=tcol(teamOf(g,k)).hx;
 return`<div style='--tc:${col}'><div class='eg'>`+
 barsHtml('Angriffseffizienz',[...st.filter(x=>x.s.A_).sort((a,b)=>b.s.eff-a.s.eff).map(x=>({l:nm(x.n),v:x.s.eff,t:Math.round(x.s.eff*100)+'% ('+x.s.A_+')'})),{l:'<b>Team</b>',v:tm.eff,t:Math.round(tm.eff*100)+'%'}],'(Kill − Fehler − geblockt) / Angriffe')+
 mixHtml('Angriff: Kill, Standard, Fehler','A',g,k,'Kill')+mixHtml('Aufschlag: Ass, Standard, Fehler','S',g,k,'Ass')+
 barsHtml('Annahme positiv (# und +)',[...st.filter(x=>x.s.R_).sort((a,b)=>pcn(b.s.rpos,b.s.R_)-pcn(a.s.rpos,a.s.R_)).map(x=>({l:nm(x.n),v:pcn(x.s.rpos,x.s.R_),t:pc(x.s.rpos,x.s.R_)+' ('+x.s.R_+')'})),{l:'<b>Team</b>',v:pcn(tm.rpos,tm.R_),t:pc(tm.rpos,tm.R_)}])+
 barsHtml('Aufschlagdruck (Ass, + und /)',[...st.filter(x=>x.s.S_).sort((a,b)=>pcn(b.s.sp,b.s.S_)-pcn(a.s.sp,a.s.S_)).map(x=>({l:nm(x.n),v:pcn(x.s.sp,x.s.S_),t:pc(x.s.sp,x.s.S_)+' · Fehler '+x.s.se+'/'+x.s.S_})),{l:'<b>Team</b>',v:pcn(tm.sp,tm.S_),t:pc(tm.sp,tm.S_)}])+
 (tm.D_?barsHtml('Abwehr positiv (# und +)',[...st.filter(x=>x.s.D_).map(x=>({l:nm(x.n),v:pcn(x.s.dpos,x.s.D_),t:pc(x.s.dpos,x.s.D_)+' ('+x.s.D_+')'}))]):'')+sitHtml(g,k)+`</div></div>`}

/* ---------- Radar ---------- */
const RAX=['Kill-Quote','Angriffseffizienz','Annahme positiv','Annahme perfekt','Aufschlagdruck','Fehlerfrei'];
function radarVals(s){const acts=s.S_+s.R_+s.A_+s.D_+s.bp;const cl=v=>Math.max(0,Math.min(1,v));
 return[cl(pcn(s.ak,s.A_)/.6),cl((s.eff+.2)/.8),cl(pcn(s.rpos,s.R_)),cl(pcn(s.rperf,s.R_)/.7),cl(pcn(s.sp,s.S_)/.5),acts?cl(1-pcn(s.errs,acts)*5):0]}
function radarDraw(c,series){const x=c.getContext('2d'),W=c.width,H=c.height,cx=W/2,cy=H/2+4,R=Math.min(W,H)*.34,n=6,ang=i=>-Math.PI/2+i*2*Math.PI/n;
 x.clearRect(0,0,W,H);x.lineWidth=1;x.strokeStyle='#b9c9db';
 for(let r=1;r<=4;r++){x.beginPath();for(let i=0;i<n;i++){const a=ang(i);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*R*r/4,cy+Math.sin(a)*R*r/4)}x.closePath();x.stroke()}
 x.fillStyle='#10253d';x.font='600 '+Math.round(Math.min(W,H)/21)+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';
 for(let i=0;i<n;i++){const a=ang(i);x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.stroke();x.fillText(RAX[i],cx+Math.cos(a)*(R+Math.min(W,H)*.1),cy+Math.sin(a)*(R+Math.min(W,H)*.075))}
 series.forEach(s=>{x.beginPath();s.v.forEach((v,i)=>{const a=ang(i);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*R*v,cy+Math.sin(a)*R*v)});x.closePath();x.globalAlpha=s.fa==null?.25:s.fa;x.fillStyle=s.col;x.fill();x.globalAlpha=1;x.strokeStyle=s.col;x.lineWidth=2.5;x.stroke()})}
function radarHtml(g,k){const pl=plist(g,k);return`<div class='rg'><div class='hc'><div class='hh'><b>Team ${esc(teamName(g,k))}</b><span>gegen ${esc(teamName(g,opp(k)))} (grau)</span></div><canvas data-rd='T' width='520' height='420'></canvas></div>`+pl.map(n=>`<div class='hc'><div class='hh'><b>#${n} ${esc(pn(g,k,n))}</b></div><canvas data-rd='${n}' width='300' height='250'></canvas></div>`).join('')+`</div><p class='fine'>Alle Achsen von innen 0 % nach außen 100 % einer festen Skala: Kill-Quote bis 60 %, Effizienz −20 % bis +60 %, Annahme perfekt bis 70 %, Aufschlagdruck bis 50 %, Fehlerfrei = 1 − 5 × Fehleranteil.</p>`}
function radars(){const g0=SG();if(!g0)return;const g=aggG(g0),k=g0.vir?'H':UI.stT,col=tcol(teamOf(g,k)).hx;document.querySelectorAll('canvas[data-rd]').forEach(c=>{const id=c.dataset.rd;
 if(id=='T')radarDraw(c,[{v:radarVals(pstat(g.ev,opp(k))),col:'#8a98a8',fa:.12},{v:radarVals(pstat(g.ev,k)),col}]);else radarDraw(c,[{v:radarVals(pstat(g.ev,k,+id)),col}])})}

/* Position des Angriffs: Seite aus der Startzone der Linie, vorne/hinten aus der Rotation der Angreiferin */
const LAT={4:0,7:0,5:0,3:1,8:1,6:1,2:2,9:2,1:2};
const atkZ=a=>{if(!a.fz)return a.z;const back=a.z?isBack(a.z):![4,3,2].includes(a.fz);return(back?[5,6,1]:[4,3,2])[LAT[a.fz]]};
/* ---------- Zuspielerentscheidungen ---------- */
function distrib(g,k){const out=[],last={H:null,A:null};
 g.ev.forEach((e,i)=>{if(e.act=='R'||e.act=='D')last[e.k]={src:e.act,q:e.res};
  if(e.act=='E'&&e.k==k){const a=g.ev[i+1];if(a&&a.act=='A'&&a.k==k){const z=atkZ(a),col=z==4?'4':z==3?'3':z==2?'2':'H';out.push({r:e.r,pq:last[k],col,res:a.res,tp:e.tp||'',z,pl:a.pl,sp:e.pl,set:e.set})}}
  if(e.pt)last.H=last.A=null});return out}
function distHtml(g,k){const d=distrib(g,k);if(!d.length)return'<p class="fine">Noch keine Zuspiele erfasst. Die Zuspielentscheidung wird aus Annahme-/Abwehrqualität, Läufer und Startposition des folgenden Angriffs abgeleitet.</p>';
 const cols=[['4','Pos 4'],['3','Pos 3 (Mitte)'],['2','Pos 2'],['H','Hinterfeld']],f=UI.zf||'all',sel=(UI.zl==null?-1:UI.zl);
 const cell=(a)=>{const n=a.length,kl=a.filter(x=>x.res=='#').length;return`<td>${n?`${n} (${Math.round(n/Math.max(1,tot(a))*100)}%)`:'–'}</td>`};let tot=a=>a.length;
 const row=(l,a)=>{const T0=a.length;return`<tr><td>${l}</td>${cols.map(([c])=>{const s=a.filter(x=>x.col==c),kl=s.filter(x=>x.res=='#').length;return`<td>${s.length?`${s.length} <small>${Math.round(s.length/T0*100)}%</small>${kl?` <small class='kl'>K${kl}</small>`:''}`:'–'}</td>`}).join('')}<td><b>${T0}</b></td><td>${pc(a.filter(x=>x.res=='#').length,T0)}</td></tr>`};
 const dd=d.filter(x=>(f=='all'||(x.pq&&x.pq.src==f)||(f=='N'&&!x.pq))&&(sel<0||x.r==sel)),Q=['#','+','!','-','/'],QN={'#':'perfekt','+':'positiv','!':'ok','-':'negativ','/':'Überpass'};
 let h=`<div class='row'>${[['all','Alle'],['R','nach Annahme'],['D','nach Abwehr']].map(([v,l])=>`<button data-a='set' data-key='zf' data-v='${v}' class='${f==v?'on':''}'>${l}</button>`).join('')}<select data-sel='zl'><option value='-1' ${sel<0?'selected':''}>Alle Läufer</option>${[0,1,2,3,4,5].map(r=>`<option value='${r}' ${sel==r?'selected':''}>Läufer ${lno(r)}</option>`).join('')}</select></div>`;
 h+=`<div class='sx'><table><tr><th>Qualität davor</th>${cols.map(c=>`<th>${c[1]}</th>`).join('')}<th>Σ</th><th>Kill%</th></tr>`+Q.map(q=>row((f=='D'?'Abwehr ':f=='R'?'Annahme ':'Ann./Abw. ')+q+' '+QN[q],dd.filter(x=>x.pq&&x.pq.q==q))).join('')+row('ohne Annahme/Abwehr erfasst',dd.filter(x=>!x.pq))+row('<b>Gesamt</b>',dd)+`</table></div>`;
 h+=`<h4>Je Läufer (Quelle: ${f=='all'?'alle':f=='R'?'Annahme':'Abwehr'})</h4><div class='sx'><table><tr><th>Läufer</th>${cols.map(c=>`<th>${c[1]}</th>`).join('')}<th>Σ</th><th>Kill%</th></tr>`+[0,1,2,3,4,5].map(r=>row('Läufer '+lno(r),d.filter(x=>x.r==r&&(f=='all'||(x.pq&&x.pq.src==f))))).join('')+`</table></div>`;
 const tp=['1','2','H','P'].filter(v=>d.some(x=>x.tp==v));if(tp.length)h+=`<h4>Tempo (Zuspiel-Modus)</h4><div class='sx'><table><tr><th>Tempo</th><th>Σ</th><th>Kill%</th></tr>${tp.map(v=>{const a=d.filter(x=>x.tp==v);return`<tr><td>${v}</td><td>${a.length}</td><td>${pc(a.filter(x=>x.res=='#').length,a.length)}</td></tr>`}).join('')}</table></div>`;
 return h+`<p class='fine'>Spalten = Position des folgenden Angriffs (aus der Startposition der Angreiferin). K = Kills. Qualität davor = letzte Annahme bzw. Abwehr derselben Mannschaft im Ballwechsel.</p>`}

function zuHtml(g,k){const d=distrib(g,k),f=UI.zf||'all',sp=UI.zs||'',setters=[...new Set(d.map(x=>x.sp))].filter(Boolean).sort((a,b)=>a-b);
 if(!d.length)return distHtml(g,k);
 const dd=d.filter(x=>(f=='all'||(x.pq&&x.pq.src==f))&&(!sp||x.sp==+sp));
 const ZC=[[4,3,2],[5,6,1]],court=r=>{const a=dd.filter(x=>x.r==r),n=a.length;return`<div class='zc'><div class='zh'><b>Läufer ${lno(r)}</b><span>${n} Zuspiele</span></div><div class='zg'>${ZC.map(row=>row.map(z=>{const s=a.filter(x=>x.z==z),kl=s.filter(x=>x.res=='#').length,sh=n?s.length/n:0;return`<div class='zk' style='background:rgba(0,55,129,${(sh*.75).toFixed(2)});color:${sh>.35?'#fff':'#10253d'}'><small>Zone ${z}</small><b>${s.length?s.length:'–'}</b><span>${s.length?Math.round(sh*100)+'%':''}</span><em>${s.length?'K '+Math.round(kl/s.length*100)+'%':''}</em></div>`}).join('')).join('')}</div></div>`};
 return`<div class='row'>${[['all','Alle'],['R','nach Annahme'],['D','nach Abwehr (Gegenangriff)']].map(([v,l])=>`<button data-a='set' data-key='zf' data-v='${v}' class='${f==v?'on':''}'>${l}</button>`).join('')}<select data-sel='zs'><option value=''>Alle Zuspielerinnen</option>${setters.map(n=>`<option value='${n}' ${sp==n?'selected':''}>#${n} ${esc(pn(g,k,n))}</option>`).join('')}</select></div>
 <h4>Verteilung je Läufer: ${esc(teamName(g,k))}</h4><div class='zgrid'>${[0,1,2,3,4,5].map(court).join('')}</div><p class='fine'>Pro Läufer: wohin die Zuspielerin den Ball gespielt hat, gemessen an der Position der angreifenden Spielerin (Zuspielziel). Oben die Vorderreihe am Netz (4, 3, 2), unten die Hinterreihe (5, 6, 1). Zahl = Anzahl, Prozent = Anteil an den Zuspielen des Läufers, K = Kill-Quote des Angriffs. Dunkler = häufiger.</p>
 ${callHtml(g,k)}<h4>Verteilung nach Annahme- und Abwehrqualität</h4>${distHtml(g,k)}`}

/* ---------- Heatmaps ---------- */
const SG=()=>UI.vg||G();
function vStats(){const g0=SG();if(!g0)return`<div class='pad'>Kein Spiel aktiv.</div>`;const g=aggG(g0),vir=g0.vir,k=vir?'H':UI.stT,sv=vir&&UI.sv=='bogen'?'heat':UI.sv||'heat';
 const b=(key,v,l)=>`<button data-a='set' data-key='${key}' data-v='${v}' class='${(UI[key]||(key=='sv'?'bogen':''))==v?'on':''}'>${l}</button>`,
 rows=act=>[...new Set(g.ev.filter(e=>e.k==k&&e.act==act&&e.pl).map(e=>e.pl))].map(n=>{const a=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n),h=a.filter(e=>e.res=='#').length,f=a.filter(e=>e.res=='=').length,bl=act=='A'?a.filter(e=>e.res=='/').length:0;return{n,t:a.length,q:h/a.length,ef:(h-f-bl)/a.length}}).sort((x,y)=>y.q-x.q||y.t-x.t),
 tyq=(act,n)=>{const a=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n),ks=act=='S'?['F','J','T']:['h','s','t'],d=act=='S'?'F':'h',o=ks.map(c=>{const x=a.filter(e=>(e.ty||d)==c);if(!x.length)return'';const h=x.filter(e=>catOf(e)=='k').length,f=x.filter(e=>catOf(e)=='f').length;return`<span class='tq'><b>${act=='A'?{h:'━ ',s:'┅ ',t:'⌒ '}[c]:''}${TYL[c]}</b> ${x.length}× · <span class='tk'>${act=='A'?'Kill':'Ass'} ${Math.round(h/x.length*100)}%</span> · <span class='tf'>Fhl ${Math.round(f/x.length*100)}%</span></span>`}).join('');return o?`<div class='tqs'>${o}</div>`:''},
 card=(act,r)=>`<div class='hc'><div class='hh'><b>#${r.n} ${esc(pn(g,k,r.n))}</b><span>${r.t}× · <b class='tk'>${act=='A'?'Kill':'Ass'} ${Math.round(r.q*100)}%</b> · Eff ${Math.round(r.ef*100)}%</span></div>${tyq(act,r.n)}<canvas data-p='${r.n}' data-s='${act}' width='1120' height='616'></canvas></div>`;
 let body='';
 if(sv=='bogen')body=sheet(g0);
 else if(sv=='eff')body=effHtml(g,k);
 else if(sv=='radar')body=radarHtml(g,k);
 else if(sv=='zu')body=zuHtml(g,k);
 else body=`<p class='leg3'><i><span class='mk'></span>Kill / Ass (große Pfeilspitze)</i><i><span class='ms'></span>Standard</i><i><span class='mf'></span>Fehler, geblockt (Kreuz am Ende)</i></p><div class='g2' style='grid-template-columns:1fr 1fr'><div><h4>Angriff, beste Quote zuerst</h4><div class='hg'>${rows('A').map(r=>card('A',r)).join('')}</div></div><div><h4>Aufschlag, beste Quote zuerst</h4><div class='hg'>${rows('S').map(r=>card('S',r)).join('')}</div></div></div><p class='fine'>Quote = Ass bzw. Kill in %, Eff = (Punkte − Fehler − geblockt) / Gesamt. Raster = 1,5-m-Felder. Angriffsart: <b>Hart</b> = durchgezogen, <b>Shot</b> = gestrichelt, <b>Tipp</b> = Bogen.</p>`;
 return`<div class='pad stats'><div class='row'>${vir?`<b class='vh'>Teamanalyse ${esc(teamName(g,'H'))}</b>`:`<div class='seg'>${b('stT','H','Heim: '+esc(teamName(g,'H')))}${b('stT','A','Gast: '+esc(teamName(g,'A')))}</div>`}<div class='seg'>${b('sv','heat','Heatmaps')}${vir?'':b('sv','bogen','Statistikbogen')}${b('sv','eff','Effizienz')}${b('sv','zu','Zuspiel')}${b('sv','radar','Radar')}</div><span class='msg'>${vir?g.nm+' Spiel(e) · ':''}${g.ns} Satz/Sätze · ${g.sc.H}:${g.sc.A} Punkte</span></div>${body}
</div>`}
function heat(){const g0=SG();if(!g0)return;const g=aggG(g0),k=g0.vir?'H':UI.stT;document.querySelectorAll('canvas[data-s]').forEach(c=>{const act=c.dataset.s,n=+c.dataset.p,x=c.getContext('2d'),W=560,H=308,f=W/20,h=H/11;x.setTransform(2,0,0,2,0,0);
 x.fillStyle='#dbe2ea';x.fillRect(0,0,W,H);x.fillStyle='#fffdf7';x.fillRect(f,h,18*f,9*h);x.fillStyle='#f4efe2';x.fillRect(7*f,h,6*f,9*h);
 x.strokeStyle='#c9d1dc';x.lineWidth=1;x.beginPath();for(let i=1;i<12;i++){x.moveTo((1+i*1.5)*f,h);x.lineTo((1+i*1.5)*f,10*h)}for(let j=1;j<6;j++){x.moveTo(f,(1+j*1.5)*h);x.lineTo(19*f,(1+j*1.5)*h)}x.stroke();
 x.strokeStyle='#8b97a8';x.beginPath();[4,7,13,16].forEach(v=>{x.moveTo(v*f,h);x.lineTo(v*f,10*h)});[4,7].forEach(v=>{x.moveTo(f,v*h);x.lineTo(19*f,v*h)});x.stroke();
 x.lineWidth=2;x.strokeRect(f,h,18*f,9*h);x.strokeStyle='#003781';x.lineWidth=4;x.beginPath();x.moveTo(10*f,h*.6);x.lineTo(10*f,10.4*h);x.stroke();
 const evs=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n).map(e=>{const tz=e.to?zctr(opp(k),e.to,e.ts,1):[null,null],q=e.p||[...(e.act=='S'?posC(k,9.8,7.5):zctr(k,e.z||1,'',1)),...tz];return{e,q,c:catOf(e),key:q.map(v=>v==null?'x':Math.round(v*5)).join(',')}}),grp={};evs.forEach(o=>{(grp[o.key]=grp[o.key]||[]).push(o)});
 /* Kills zuletzt, damit sie oben liegen */
 evs.map(o=>o).sort((a,b)=>'sfk'.indexOf(a.c)-'sfk'.indexOf(b.c)).forEach(o=>{const e=o.e,q=o.q,G0=grp[o.key],idx=G0.indexOf(o),cnt=G0.length,col=CAT[o.c],kill=o.c=='k',fail=o.c=='f';
  if(q[2]==null){x.fillStyle=col;x.beginPath();x.arc(q[0]*f,q[1]*h,4,0,7);x.fill();return}
  const an=Math.atan2((q[3]-q[1])*h,(q[2]-q[0])*f),off=(idx-(cnt-1)/2)*6,ox=-Math.sin(an)*off,oy=Math.cos(an)*off,sx=q[0]*f+ox,sy=q[1]*h+oy,ex=q[2]*f+ox,ey=q[3]*h+oy;
  let a2=an,cx=0,cy=0;const arc=act=='A'&&e.ty=='t';if(arc){const len=Math.hypot(ex-sx,ey-sy);cx=(sx+ex)/2;cy=(sy+ey)/2-Math.max(14,len*.35);a2=Math.atan2(ey-cy,ex-cx)}
  const line=()=>{x.beginPath();x.moveTo(sx,sy);if(arc)x.quadraticCurveTo(cx,cy,ex,ey);else x.lineTo(ex,ey);x.stroke()};
  x.lineCap='round';x.globalAlpha=o.c=='s'?.7:1;x.setLineDash(act=='A'&&e.ty=='s'?[9,6]:[]);
  if(kill){x.strokeStyle='#fff';x.lineWidth=6.5;line()}
  x.strokeStyle=x.fillStyle=col;x.lineWidth=kill?3.6:fail?2.4:1.7;line();x.setLineDash([]);
  x.beginPath();x.arc(sx,sy,kill?3.6:2.8,0,7);x.fill();
  if(fail){x.lineWidth=2.8;x.beginPath();x.moveTo(ex-4.5,ey-4.5);x.lineTo(ex+4.5,ey+4.5);x.moveTo(ex+4.5,ey-4.5);x.lineTo(ex-4.5,ey+4.5);x.stroke()}
  else if(kill){x.beginPath();x.moveTo(ex+2*Math.cos(a2),ey+2*Math.sin(a2));x.lineTo(ex-13*Math.cos(a2-.45),ey-13*Math.sin(a2-.45));x.lineTo(ex-13*Math.cos(a2+.45),ey-13*Math.sin(a2+.45));x.closePath();x.lineJoin='round';x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke();x.fill()}
  else{x.beginPath();x.moveTo(ex,ey);x.lineTo(ex-8*Math.cos(a2-.4),ey-8*Math.sin(a2-.4));x.lineTo(ex-8*Math.cos(a2+.4),ey-8*Math.sin(a2+.4));x.fill()}
  x.globalAlpha=1})});radars()}

/* ---------- Export ---------- */
function csv(g){const q=v=>'"'+String(v).replace(/"/g,'""')+'"',t0=g.ev.length?g.ev[0].t:0;
 return'\ufeff'+['Satz;Zeit;Sekunden;Team;Nr;Name;Aktion;Bewertung;Startzone;Zielzone;Art;Laeufer;Tempo;Blockspielerinnen;Mitte laeuft'].concat(g.ev.map(e=>[e.set,new Date(e.t).toISOString(),Math.round((e.t-t0)/1000),teamOf(g,e.k).name,e.pl,pn(g,e.k,e.pl),AL7[e.act]||e.act,e.res,e.fz?e.fz+(e.fs||''):e.z,e.to?e.to+(e.ts||''):'',e.ty?TYL[e.ty]:'',lno(e.r),e.tp||'',e.nb==null?'':e.nb,e.call?CALLN[e.call]:''].map(q).join(';'))).join('\n')}
function dvwG(g0){const g=aggG(g0),h=T(g.h),a=T(g.a),L=['[3DATAVOLLEYSCOUT]','FILEFORMAT: 2.0','GENERATOR-DAY: '+new Date().toISOString(),'GENERATOR-IDP: '+APP_NAME,'MODES: '+modeTxt(opt()),'[3MATCH]',new Date().toLocaleDateString('de')+';;;;','[3TEAMS]',`${h.id};${h.name};${g.sc.H};;`,`${a.id};${a.name};${g.sc.A};;`];
 [['H',h],['A',a]].forEach(([k,t])=>{L.push('[3PLAYERS-'+k+']');t.players.forEach((p,i)=>L.push(`${k=='H'?0:1};${i+1};${p.n};;;;${p.name};;;${p.pos=='S'?'Z':p.pos};;`))});
 L.push('[3SCOUT]');let cur=0;const sc={H:0,A:0};
 g.ev.forEach(e=>{if(e.set!=cur){cur=e.set;sc.H=sc.A=0;L.push('**'+cur+'set')}
  if(e.act!='P')L.push(`${e.k=='H'?'*':'a'}${pad(e.pl)}${e.act}${e.res}~~~${e.fz||e.z||''}${e.fs||''}${e.to||''}${e.ts||''}`);if(e.pt){sc[e.pt]++;L.push(`${e.pt=='H'?'*':'a'}p${pad(sc.H)}:${pad(sc.A)}`)}});return L.join('\n')}
function matchJson(g){return JSON.stringify({app:'alliscout',version:APP_VER,modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:[T(g.h),T(g.a)],games:setsOf(g).map(x=>({...x,hist:[],q:[]}))})}
function sheetHtml(g){return`<!DOCTYPE html><html lang='de'><head><meta charset='utf-8'><title>AlliScout Spielbericht ${esc(teamName(g,'H'))} - ${esc(teamName(g,'A'))}</title><style>@page{size:A4 landscape;margin:8mm}body{margin:0;font:12px 'Barlow Semi Condensed',Arial,sans-serif;color:#000}.np{display:none}${VBLCSS}</style></head><body>${sheet(g)}</body></html>`}
/* ZIP (ohne Kompression) */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function mkZip(files){const en=new TextEncoder(),d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
 files.forEach(f=>{const nb=en.encode(f.name),db=typeof f.data=='string'?en.encode(f.data):f.data,c=crc32(db);
  const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(tm),...u16(dt),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)]);
  parts.push(lh,nb,db);
  cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(tm),...u16(dt),...u32(c),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=lh.length+nb.length+db.length});
 let cs=0;cen.forEach(p=>cs+=p.length);const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cs),...u32(off),0,0]);
 return new Blob([...parts,...cen,end],{type:'application/zip'})}
/* ---------- Dateinamen: Saison_Datum_Begegnung, damit sich alles sortieren laesst ---------- */
const isoDay=t=>{const d=new Date(t||Date.now()),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
/* Saison laeuft von Juli bis Juni */
const season=t=>{const d=new Date(t||Date.now()),y=d.getMonth()>=6?d.getFullYear():d.getFullYear()-1;return y+'-'+String((y+1)%100).padStart(2,'0')};
const fpart=s=>safeN(s).replace(/_+/g,'-'),fstem=t=>season(t)+'_'+isoDay(t);
/* Spieltag = Beginn des ersten Satzes, nicht der Tag des Exports */
const matchDay=g=>{const t=S.games.filter(x=>(x.m||x.id)==(g.m||g.id)).concat(g).map(x=>x.t0||(x.ev&&x.ev.length&&x.ev[0].t)||0).filter(x=>x);return t.length?Math.min(...t):Date.now()};
const matchBase=g=>g.vir?fstem()+'_Teamanalyse_'+fpart(teamName(g,'H')):fstem(matchDay(g))+'_'+fpart(teamName(g,'H'))+'_vs_'+fpart(teamName(g,'A'));
/* Kader: mit Begegnung, wenn das Team heute spielt, sonst Saison, Datum und Team */
function kaderName(t,g){g=g||[...S.games].reverse().find(x=>(x.h==t.id||x.a==t.id)&&isoDay(matchDay(x))==isoDay());
 return(g?matchBase(g):fstem())+'_Kader_'+fpart(t.name)+'.json'}

/* ---------- Speichern und Oeffnen ----------
   Chrome und Edge merken sich ueber die id den zuletzt benutzten Ordner. Safari kann das nicht:
   dort geht das Speichern ueber das Teilen-Menue, den Ordner waehlt iOS. */
const PICK={id:'alliscout'},isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let noPick=0;
const canPick=fn=>!noPick&&window.self===window.top&&typeof window[fn]=='function';
const mimeOf=name=>({csv:'text/csv',json:'application/json',html:'text/html',zip:'application/zip'})[name.split('.').pop()]||'text/plain';
/* Teilen-Menue mit genau einer Datei. Ohne Titel und Text, sonst legt iOS eine zweite Datei an */
async function shareFile(name,blob){const f=new File([blob],name,{type:blob.type});if(!(navigator.canShare&&navigator.canShare({files:[f]})))return false;
 try{await navigator.share({files:[f]});msg='Übergeben: '+name;render()}catch(e){if(e.name!='AbortError')return false}return true}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);msg='Download gestartet: '+name+' (Ordner Downloads bzw. Dateien-App).';render()}
async function dl(name,data,type){try{const blob=data instanceof Blob?data:new Blob([data],{type:type||mimeOf(name)});
  if(canPick('showSaveFilePicker')){try{const h=await window.showSaveFilePicker({...PICK,suggestedName:name}),w=await h.createWritable();await w.write(blob);await w.close();msg='Gespeichert: '+h.name;render();return}
   catch(e){if(e.name=='AbortError')return;noPick=1}}
  if(isIOS()&&await shareFile(name,blob))return;
  download(name,blob)}
 catch(e){msg='Speichern nicht möglich.';render()}}
async function shareMatch(g){const name=matchBase(g)+'.json',blob=new Blob([matchJson(g)],{type:'application/json'});if(!await shareFile(name,blob))await dl(name,blob)}
document.addEventListener('click',e=>{const t=e.target;if(!(t&&t.tagName=='INPUT'&&t.type=='file')||!canPick('showOpenFilePicker'))return;e.preventDefault();
 window.showOpenFilePicker({...PICK,types:[{description:'AlliScout (JSON)',accept:{'application/json':['.json']}}]}).then(h=>h[0].getFile()).then(f=>readPick(t.id,t.dataset.imp,f))
  .catch(err=>{if(err.name!='AbortError'){noPick=1;t.click()}})},true);
function vExp(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv.</div>`;const o=UI.out;
 return`<div class='pad'><div class='np'><h3>Spiel</h3><div class='row'><button data-a='share'>${ic('sync')}Stand teilen (AirDrop)</button><button class='on' data-a='zipx'>${ic('export')}DVW + JSON (+ CSV, Statistikbogen) als ZIP</button><button data-a='print'>${ic('print')}Statistikbogen drucken / als PDF</button><button data-a='bogen'>${ic('file')}Statistikbogen als HTML-Datei</button></div>
 <details><summary>Einzeldateien</summary><div class='row'><button data-a='dvw'>DVW</button><button data-a='gjson'>Spiel komplett (JSON)</button><button data-a='csv'>CSV-Rohdaten</button></div></details>
 <h3>Kader einzeln</h3><div class='row'>${S.teams.map(t=>`<button data-a='texp' data-t='${t.id}'>${ic('export')}${esc(t.name)}</button>`).join('')}<button data-a='rsv'>Alle Kader</button></div>
 ${o&&o.name?`<div class='row'><b>${esc(o.name)}</b><button data-a='sv' class='on'>Datei speichern</button><button data-a='cp'>Kopieren</button></div><textarea id='ot' readonly>${esc(o.txt)}</textarea>`:''}
 <p class='fine'>Dateinamen: Saison_Datum_Heim_vs_Gast. Auf iPad und iPhone öffnet sich beim Speichern das Teilen-Menü: „In Dateien sichern“ wählen. „Statistikbogen drucken“ öffnet den Druckdialog, dort als PDF sichern. ${APP_NAME} ${APP_VER}</p></div>
 <div class='rep ${o&&o.kind=='rep'?'show':''}'>${o&&o.kind=='rep'?sheet(g):''}</div></div>`}

function readPick(elId,imp,f){const r=new FileReader();r.onload=()=>{const x=String(r.result);if(elId=='imp'||imp=='set')importR(x);else if(imp=='all')importR(x,'keep');else if(imp=='an')anImport(x);else importTeam(x,imp)};r.readAsText(f)}
function importTeam(txt,tid){try{const j=JSON.parse(txt),a=Array.isArray(j)?j:j.teams||[j],s=a.find(x=>x&&Array.isArray(x.players)),t=T(tid);if(!s||!t)throw 0;
 t.players=s.players.map(p=>{const ps=p.pos=='Z'?'S':p.pos;return{n:Math.max(0,Math.floor(+p.n)||0),name:String(p.name||''),pos:['S','AA','MB','D','L'].includes(ps)?ps:'AA'}});if(s.name)t.name=String(s.name);if(s.col)t.col=s.col;if(s.lcol)t.lcol=s.lcol;for(const f of['rf','rf62','rfn'])if(s[f])t[f]=s[f];
 save();msg='Kader '+t.name+' importiert ('+t.players.length+' Spielerinnen, Trikotfarben'+(s.col?'':' nicht in Datei')+').'}catch(e){msg='Kader-Import fehlgeschlagen: keine gültige Kader-Datei.'}render()}
function typeHtml(g){const kk=k=>{const ev=g.ev.filter(e=>e.k==k),sv=['F','J','T'].map(v=>{const s=ev.filter(e=>e.act=='S'&&(e.ty||'F')==v);return[TYL[v],s.length,s.filter(e=>e.res=='#').length,s.filter(e=>e.res=='=').length]}),at=['h','s','t'].map(v=>{const s=ev.filter(e=>e.act=='A'&&(e.ty||'h')==v);return[TYL[v],s.length,s.filter(e=>e.res=='#').length,s.filter(e=>e.res=='=').length,s.filter(e=>e.res=='/').length]});
 const r=(a,x)=>a.map(q=>`<tr><td>${q[0]}</td><td>${q[1]}</td>${x?`<td>${q[2]}</td><td>${q[3]}</td><td>${x>1?q[4]:''}</td>`:''}</tr>`).join('');
 return`<div><h4>${esc(teamName(g,k))}</h4><table class='bt'><tr><th>Aufschlagart</th><th>Tot</th><th>Ass</th><th>Fehler</th><th></th></tr>${r(sv,1)}<tr><th>Angriffsart</th><th>Tot</th><th>Kill</th><th>Fehler</th><th>Geblockt</th></tr>${r(at,2)}</table></div>`};
 return`<h3>Aufschlag- und Angriffsarten</h3><div class='g2' style='grid-template-columns:1fr 1fr'>${kk(UI.stT)}${kk(opp(UI.stT))}</div>`}

/* ================= v7c: Aktionen, Hilfe, Render ================= */
const HELPK=`<h3>Kurzhilfe</h3><details open><summary>Ablauf je Ballwechsel (von oben nach unten)</summary><ol><li>Linie auf dem Feld ziehen (Aufschlag oder Angriff).</li><li>Darunter die Art wählen: Aufschlag Float, Jump-Float, Topspin; Angriff Hart (durchgezogen), Shot (gestrichelt), Tipp (Bogen). Es zählt die Seite, auf die der Ball geht, die Startseite ist ausgegraut. Spielerin bei Bedarf antippen, Reihenfolge egal.</li><li>Bewertung antippen.</li></ol><p>Satzende: Ein Fenster bestätigt den Satz und führt direkt zur Startaufstellung des nächsten Satzes (im Spielsetup mit den Buttons drehen +1 / −1 die Rotation einstellen). Nach dem letzten Satz geht es automatisch zur Statistik. Eine ausgewechselte Mittelblockerin steht ausgegraut mit hochgestelltem L auf der Bank.</p></details>
<ul class='hl'>
<li><b>Start:</b> neues Spiel, weiter scouten, Spieldatei nur analysieren, Testspiele, gespeicherte Spiele, Sicherung.</li>
<li><b>Coach-Info:</b> fasst in Auszeit und Satzpause zusammen, was auffällt.</li>
<li><b>Setup:</b> Spielerinnen von der Bank auf das Feld ziehen (oder antippen, dann Zone antippen). Das Z-Zeichen markiert die Zuspielerin. „Satz starten“.</li>
<li><b>Aufschlag:</b> Linie vom Aufschläger ins gegnerische Feld ziehen. Dann die <b>Annahme</b> bewerten. Der Aufschlag wird daraus berechnet.</li>
<li><b>Angriff:</b> Linie von der Angreiferin zum Ziel ziehen, dann die Wirkung bewerten. Andere Spielerin: Trikot oder Namensleiste antippen.</li>
<li><b>Annahmeposition ändern:</b> vor dem Aufschlag das Trikot der Annahmespielerin ziehen. Es rastet im Raster ein und die Position wird für dieses Team und diesen Läufer gespeichert. „Nur für … merken“ bindet die Position an den Namen der Spielerin.</li>
<li><b>Annahme-Standard</b> (Start und Setup): Positionen je Läufer für alle Teams oder ein einzelnes Team, für eine oder zwei Zuspielerinnen. Anpassungen eines Teams stehen in seiner Kader-Datei und in den Spieldateien.</li>
<li><b>Stand teilen</b> (Export): übergibt das Spiel per AirDrop an ein zweites Gerät, auch ohne gemeinsames Netz.</li>
<li><b>Rückgängig</b> nimmt die letzte komplette Aktion zurück, das <b>Kreuz</b> in der Hinweiszeile verwirft nur die laufende Eingabe.</li>
<li><b>Regler-Symbol</b> neben dem Spielstand: Profil (Einfach, Standard, Fortgeschritten), einzelne Schalter und Spielformat.</li>
<li><b>Startzone:</b> Wo die Angriffslinie beginnt, wird als Zone 1–9 mit Unterfeld A–D gespeichert; die passende Angreiferin wird vorgewählt. Direkt auf einer Spielerin begonnen zählt diese.</li>
<li><b>Pfeil-Symbol:</b> Seiten tauschen. <b>Korrektur:</b> Punkte, Rotation, Aufschlagrecht berichtigen.</li>
<li><b>Libero:</b> geht automatisch für die Mittelblockerin ins Hinterfeld und vor der Vorderreihe wieder hinaus. Die ersetzte Mittelblockerin steht grau auf der Bank und kann nur für den Libero zurück.</li>
</ul>
<table class='hlt'><tr><th>Zeichen</th><th>Ausführlich</th><th>Einfach</th></tr>
<tr><td><b>#</b></td><td>Annahme/Abwehr: perfekt. Angriff: Punkt</td><td>Angriff: Punkt</td></tr>
<tr><td><b>+</b></td><td>gut (mehrere Angriffsoptionen)</td><td>Annahme/Abwehr: gut (inkl. perfekt)</td></tr>
<tr><td><b>!</b></td><td>ok, eingeschränkt. Angriff: Blockkontrolle</td><td>ok</td></tr>
<tr><td><b>-</b></td><td>schlecht. Angriff: abgewehrt</td><td>schlecht (inkl. Überpass). Angriff: abgewehrt</td></tr>
<tr><td><b>/</b></td><td>Überpass. Angriff: geblockt</td><td>Angriff: geblockt</td></tr>
<tr><td><b>=</b></td><td>Fehler (beim Aufschlag: Ass)</td><td>Fehler</td></tr></table>`;
const HELPG=`<h3>Grundlagen des Volleyball-Scoutings</h3>
<details open><summary>Wozu scouten?</summary><p>Scouting hält fest, <b>wer was wohin mit welcher Qualität</b> gespielt hat. Daraus entstehen Zahlen für die Nachbesprechung (wo verlieren wir Punkte?) und Muster für die Gegnervorbereitung (wohin schlägt die Aufschlägerin auf, wohin greift die Diagonale an, wen sucht die Zuspielerin nach schlechter Annahme?).</p></details>
<details><summary>Spielablauf und Aktionen</summary><p>Ein Ballwechsel besteht aus einer Kette: <b>Aufschlag, Annahme, Zuspiel, Angriff</b>, dann beim Gegner <b>Block und Abwehr</b>, wieder Zuspiel und Angriff. Wer den Ballwechsel gewinnt, bekommt den Punkt. Wer den Ballwechsel gewinnt und zuvor nicht aufgeschlagen hat, erkämpft sich das Aufschlagrecht und rotiert eine Position weiter.</p>
<p>AlliScout erfasst Aufschlag, Annahme, Angriff immer, Block und Abwehr auf Wunsch. Das Zuspiel wird automatisch dazu gesetzt: Greift eine andere Spielerin als die Zuspielerin an, spielt die Zuspielerin den zweiten Ball.</p></details>
<details><summary>Rotation und Läufersystem</summary><p>Die sechs Spielerinnen stehen auf den Zonen 1 (rechts hinten, Aufschlag), 2 (rechts vorne), 3 (Mitte vorne), 4 (links vorne), 5 (links hinten), 6 (Mitte hinten). Nach jedem gewonnenen Aufschlagrecht dreht die Mannschaft eine Position im Uhrzeigersinn weiter: 1 → 6 → 5 → 4 → 3 → 2 → 1.</p>
<p>Im Läufersystem mit einer Zuspielerin (5-1) wird nach der Stellung der Zuspielerin gezählt: Der Läufer heißt nach der Zone, auf der die Zuspielerin steht: <b>Läufer 1</b> = Zuspielerin auf Zone 1, <b>Läufer 6</b> = Zone 6 und so weiter. Im Spiel folgen sie in der Reihenfolge 1 → 6 → 5 → 4 → 3 → 2. Von ihr aus gesehen stehen im Ring: Zuspielerin, Außenangreiferin, Mittelblockerin, Diagonal, Außenangreiferin, Mittelblockerin. Diagonal steht der Zuspielerin gegenüber, die Außenangreiferinnen und die Mittelblockerinnen jeweils einander gegenüber.</p></details>
<details><summary>Aufstellung bei Annahme, Angriff und Abwehr</summary><p>Beim gegnerischen Aufschlag stellen sich alle in der <b>Annahmeaufstellung</b> auf. Sie ist durch die Überlappungsregeln begrenzt: Von vorne nach hinten und von links nach rechts darf die Reihenfolge der Spielerinnen gegenüber ihren Nachbarn nicht vertauscht sein. Je Läufer sehen die Aufstellungen anders aus, deshalb speichert AlliScout sie pro Läufer.</p>
<p>Nach der Annahme dürfen alle frei laufen. Bei Angriff und Abwehr gibt es zwei Darstellungen: das <b>Rollen-Schema</b> (Außenangreiferinnen auf 4 und 6, Mittelblockerin auf 3, Libero auf 5, Zuspielerin bzw. Diagonal auf 2 oder 1, je nachdem wer vorne oder hinten steht) oder die <b>regulären Positionen</b>. In beiden Fällen wird die Angreiferin aus dem Startpunkt der Linie erkannt.</p></details>
<details><summary>Libero und Wechsel</summary><p>Pro Mannschaft sind zwei Libero erlaubt, aber nur einer steht gleichzeitig auf dem Feld. Der Libero ersetzt Hinterfeldspielerinnen (meist die Mittelblockerin), darf nicht in der Vorderreihe stehen, nicht aufschlagen und wird nicht als Wechsel gezählt. Für den Libero darf nur die ersetzte Spielerin oder der zweite Libero kommen. Normale Wechsel sind pro Satz sechs.</p></details>
<details><summary>Bewertung erklärt</summary><p>Bewertet wird immer das <b>Ergebnis für die eigene Mannschaft</b>.</p>
<p><b>Annahme und Abwehr:</b> <b>#</b> perfekt: die Zuspielerin kann alle Angreiferinnen einsetzen. <b>+</b> gut: mehrere Optionen, meist ein schneller Angriff möglich. <b>!</b> ok: Ball verwertbar, aber Optionen eingeschränkt. <b>-</b> schlecht: Notlösung, der Gegner kann den Angriff lesen. <b>/</b> Überpass: Ball geht direkt zurück, der Gegner hat einen Freeball. <b>=</b> Fehler: Ball ist verloren (beim Aufschlag: Ass).</p>
<p><b>Angriff:</b> <b>#</b> Punkt. <b>+</b> gut, der Ball kommt als leichter Ball zurück. <b>!</b> Blockkontrolle: der Block berührt, die Angreiferin behält den Ball. <b>-</b> abgewehrt: der Gegner spielt weiter. <b>/</b> geblockt: Punkt für den Gegner. <b>=</b> Fehler (aus, Netz).</p>
<p><b>Aufschlag:</b> bekommt keine eigene Eingabe. Er ist das Gegenstück zur Annahme: ein Ass entsteht bei Annahme „=“, ein starker Aufschlag bei schlechter Annahme, ein schwacher Aufschlag bei perfekter oder guter Annahme. Ein Aufschlag ins Aus ist ein Aufschlagfehler.</p>
<p><b>Block:</b> <b>#</b> Blockpunkt. <b>!</b> Berührung, Ball geht zur Angreiferin zurück. <b>+</b> Berührung, Angriff abgeschwächt. <b>=</b> Blockfehler.</p></details>
<details><summary>Block, Abwehr und Zuspiel einschalten</summary><p><b>Block:</b> Wird ein Angriff als „geblockt“ bewertet, bucht die App den Blockpunkt für die Spielerin an der Stelle, an der die Angriffslinie das Netz kreuzt (blauer gestrichelter Ring). Andere Blockerin: vor der Bewertung antippen.</p>
<p><b>Abwehr:</b> Nach einem abgewehrten Angriff bewertest du die Abwehr. Vorgewählt ist die Spielerin am Ende der Angriffslinie (grüner gestrichelter Ring).</p>
<p><b>Zuspiel-Tempo:</b> schnell (1), halbschnell (2), hoch (H) oder Pipe (P). Vorbelegt: Außen und Diagonal hoch (H), Mittelblock schnell (1), Hinterfeld halbschnell (2); bei Bedarf einfach umtippen. Die Zuspielverteilung selbst wird immer aus dem Spielverlauf berechnet.</p></details>
<details><summary>Zusatzdaten im Profil Fortgeschritten</summary><p><b>Blockzahl:</b> wie viele Spielerinnen beim Angriff im Block waren (0 bis 3). <b>Mitte läuft:</b> bei der Annahme antippen, welchen Weg die Mittelblockerin anbietet: Aufsteiger vorn (direkt vor der Zuspielerin), Schuss (schneller, flacher Pass etwas weiter weg), Kopf (Aufsteiger hinter der Zuspielerin), Einbeiner (Anlauf hinter die Zuspielerin, Absprung auf einem Bein). Beides ist freiwillig: was du nicht antippst, wird nicht gezählt.</p></details>
<details><summary>Kennzahlen im Statistikbogen</summary><ul><li><b>Tot, BP, W-L:</b> Punkte aus eigenen Aktionen, davon im eigenen Aufschlag, und Saldo aus Punkten und eigenen Fehlern.</li><li><b>Pos% / Perf%:</b> Anteil guter bzw. perfekter Annahmen.</li><li><b>Kill%:</b> Anteil der Angriffe, die direkt Punkt sind. <b>Eff%</b> = (Kill − Fehler − geblockt) / Angriffe. Ab etwa 25–30 % gilt ein Angriff als gut, bei Jugendteams liegen die Werte niedriger.</li><li><b>Sideout:</b> Punkt im Ballwechsel nach gegnerischem Aufschlag. <b>Breakpoint:</b> Punkt im eigenen Aufschlag. Beides je Läufer zeigt, in welcher Rotation die Mannschaft stark oder schwach ist.</li><li><b>Zuspielerentscheidungen:</b> Wohin spielt die Zuspielerin nach welcher Annahme- oder Abwehrqualität und in welchem Läufer? Ist die Verteilung bei guter Annahme ausgewogen und bei schlechter Annahme einseitig, kann der Gegner den Block darauf einstellen.</li></ul></details>
<details><summary>Typische Fehlerquellen beim Erfassen</summary><ul><li>Linie zu kurz gezogen: sie zählt dann als Antippen.</li><li>Falsche Angreiferin: vor der Bewertung die richtige antippen.</li><li>Ballwechsel verpasst: Korrektur, Punkt vergeben; Rotation und Aufschlag laufen mit.</li><li>Falsche Rotation: Korrektur, Rotation vor oder zurück.</li><li>Bewertungen immer nach dem Ergebnis des Balles geben, nicht nach der Technik.</li></ul></details>`;
const helpPanel=()=>{const g=UI.hl=='g';return`<div class='seg hs'><button data-a='hl' data-v='k' class='${g?'':'on'}'>Kurzhilfe</button><button data-a='hl' data-v='g' class='${g?'on':''}'>Grundlagen und Erklärungen</button></div><div class='hbody'>${g?HELPG:HELPK}</div><p class='row'><button data-a='hp' class='on'>Schließen</button></p>`};
function modesBody(){const o=opt(),pr=profOf(),row=(k,t,d)=>`<label class='tgl'><input type='checkbox' data-opt='${k}' ${o[k]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`,
  sg=(k,t,d,ch)=>`<div class='tgl2'><b>${t}</b><small>${d}</small><div class='seg'>${ch.map(([v,l])=>`<button data-a='optv' data-o='${k}' data-v='${v}' class='${o[k]==v?'on':''}'>${l}</button>`).join('')}</div></div>`;
 return`<div class='tgl2'><b>Profil</b><small>${pr=='own'?'Eigene Auswahl. Ein Profil antippen setzt die Schalter darunter neu.':PROF[pr].d}</small><div class='seg'>${Object.keys(PROF).map(k=>`<button data-a='prof' data-v='${k}' class='${pr==k?'on':''}'>${PROF[k].n}</button>`).join('')}</div></div>`+
 sg('rd','Bewertungstiefe','Ausführlich: # + ! - / =. Einfach: + ! - = (perfekt zählt als gut, Überpass als schlecht).',[['full','Ausführlich'],['simple','Einfach']])+row('ty','Aufschlag- und Angriffsart','Float, Jump, Topspin bzw. Hart, Shot, Tipp am Spielfeldrand.')+row('blk','Block','Geblockter Angriff bucht automatisch den Blockpunkt, Blockerin wählbar.')+row('nb','Zahl der Blockspielerinnen','Beim Angriff 0 bis 3 antippen. Auswertung: Angriff gegen Einer-, Doppel- und Dreierblock.')+row('dig','Abwehr','Nach abgewehrtem Angriff wird die Abwehr bewertet.')+row('set','Zuspiel-Tempo','Zusätzliche Tempo-Zeile (1, 2, H, P) für die Zuspielstatistik.')+row('call','Laufweg der Mittelblockerin','Bei der Annahme antippen: Aufsteiger vorn, Schuss, Kopf, Einbeiner. Auswertung: wohin wird dann zugespielt?')+
 sg('af','Aufstellung bei Angriff und Abwehr','Rollen-Schema: Außen auf 4 und 6, Mitte auf 3, Libero auf 5, Z/Diagonal auf 2 bzw. 1. Reguläre Positionen: jede Spielerin steht auf ihrer Zone.',[['fix','Rollen-Schema'],['pos','Reguläre Positionen']])+row('rsA','Angriffsart zurücksetzen','Nach jedem Angriff wieder auf Hart stellen (sonst bleibt die Auswahl).')+row('rsS','Aufschlagart zurücksetzen','Nach jedem Aufschlag wieder auf Float stellen (sonst bleibt die Auswahl).')+
 sg('win','Spielformat','Gilt für neu begonnene Spiele. Der Entscheidungssatz geht bis 15.',[[3,'3 Gewinnsätze'],[2,'2 Gewinnsätze']])+sg('p','Punkte je Satz','Üblich sind 25.',[[25,'bis 25'],[20,'bis 20']])}
function overlays(){let h='';
 if(UI.hp)h+=`<div class='ov'><div class='pnl help'>${helpPanel()}</div></div>`;
 if(UI.mp)h+=`<div class='ov'><div class='pnl modes'><h3>Erfassungs-Modi</h3>${modesBody()}<div class='row'><button data-a='hp'>Hilfe</button><button class='on' data-a='mp'>Fertig</button></div></div></div>`;
 if(UI.gp){const nr=Object.keys(S.rfd||{}).length+Object.keys(S.rfd62||{}).length,nt=S.teams.filter(hasRf).length;h+=`<div class='ov'><div class='pnl modes gp'><h3>Einstellungen</h3><h4>Erfassung (gilt für alle Spiele)</h4>${modesBody()}
  <h4>Annahmeriegel</h4><p class='fine'>${nr?'Der allgemeine Standard ist angepasst.':'Es gilt die Vorgabe.'} ${nt?nt+' Team(s) mit eigenen Anpassungen.':''}</p><div class='row'><button data-a='wz' class='on'>${ic('setup')}Annahme-Standard einrichten</button><button data-a='wzclr'>Team-Anpassungen löschen</button></div>
  <h4>Einstellungen sichern</h4><p class='fine'>Datei mit Modi und Annahmeriegel. Beim Import werden beide übernommen.</p><div class='row'><button data-a='setx'>${ic('export')}Exportieren</button><label class='filebtn'>${ic('file')}Importieren<input type='file' data-imp='set' accept='.json,application/json' hidden></label></div>
  <h4>Zurücksetzen</h4><div class='row'><button class='bad' data-a='cf' data-v='dflt'>Alle Einstellungen auf Standard</button></div>${msg?`<p class='msg'>${esc(msg)}</p>`:''}
  <div class='row'><button class='on' data-a='gp'>Fertig</button></div></div></div>`}
 if(UI.cf)h+=cfHtml();
 if(UI.s62)h+=`<div class='ov'><div class='pnl' style='max-width:460px'><h3>Satz starten?</h3>${UI.s62.map(s=>`<p>${esc(s)}</p>`).join('')}<div class='row'><button class='on' data-a='s62y'>Ja, Satz starten</button><button data-a='s62n'>Zurück zum Setup</button></div></div></div>`;
 if(UI.imq)h+=`<div class='ov'><div class='pnl imq'><h3>Spiel laden</h3><p>In der App sind schon ${S.games.length} Satz/Sätze gespeichert. Was soll mit den alten Sätzen passieren?</p><div class='col'><button class='on' data-a='impk'>Alte Sätze behalten und neue hinzufügen</button><button class='bad' data-a='impd'>Alte Sätze löschen und nur die neue Datei verwenden</button><button data-a='impc'>Abbrechen</button></div></div></div>`;
 if(UI.kp){const g=G();h+=`<div class='ov'><div class='pnl kor'><h3>Korrektur</h3>${g?`<div class='kg'><span>Punkt</span><button data-a='pt' data-v='H'>+1 Heim</button><button data-a='pt' data-v='A'>+1 Gast</button><button data-a='ptm' data-v='H'>−1 Heim</button><button data-a='ptm' data-v='A'>−1 Gast</button>
  <span>Rotation</span><button data-a='rot' data-k='H' data-v='1'>Heim vor</button><button data-a='rot' data-k='H' data-v='-1'>Heim zurück</button><button data-a='rot' data-k='A' data-v='1'>Gast vor</button><button data-a='rot' data-k='A' data-v='-1'>Gast zurück</button>
  <span>Sonstiges</span><button data-a='srvsw'>Aufschlag tauschen</button><button data-a='rfres' data-k='H'>Annahme-Aufstellung Heim zurücksetzen</button><button data-a='rfres' data-k='A'>Annahme-Aufstellung Gast zurücksetzen</button><button data-a='cancel'>Eingabe verwerfen</button></div>`:''}<div class='row'><button class='on' data-a='kp'>Fertig</button></div></div></div>`}
 if(UI.wz)h+=wzHtml();
 if(UI.brief)h+=briefHtml();
 if(UI.se){const g=S.games.find(x=>x.id==UI.se);if(g)h+=sePanel(g);else UI.se=null}
 return h}
/* Rueckfrage vor dem Loeschen oder Zuruecksetzen */
function cfHtml(){const del=UI.cf=='games',n=new Set(S.games.map(g=>g.m||g.id)).size;
 return`<div class='ov'><div class='pnl cfd'><h3>${del?'Alle Spiele löschen?':'Alle Einstellungen auf Standard?'}</h3>
 ${del?`<p><b>${n} Spiel(e)</b> mit ${S.games.length} Satz/Sätzen werden aus dem Speicher dieses Geräts gelöscht. Das lässt sich nicht rückgängig machen.</p><p class='fine'>Teams, Kader und Einstellungen bleiben erhalten.</p>`
  :`<p>Zurückgesetzt werden: Profil, alle Erfassungs-Schalter, Spielformat und der Annahme-Standard, auch die Anpassungen je Team und je Spielerin.</p><p class='fine'>Teams, Kader, Trikotfarben und Spiele bleiben erhalten.</p>`}
 <div class='col'><button data-a='hbak'>${ic('export')}Vorher alles als Datei sichern</button><button class='bad' data-a='${del?'delall':'dflt'}'>${del?'Ja, alle Spiele löschen':'Ja, auf Standard zurücksetzen'}</button><button class='on' data-a='cfx'>Abbrechen</button></div>${msg?`<p class='msg'>${esc(msg)}</p>`:''}</div></div>`}
const A7={
 cf:(a,d)=>{UI.cf=d.v;UI.gp=0;msg=''},cfx:()=>{UI.cf=null;msg=''},
 delall:()=>{S.games=[];S.cur='';pend={};UI.su=null;UI.vg=null;UI.se=null;UI.kp=0;UI.brief=null;UI.hd=null;UI.imq=null;UI.an=0;UI.cf=null;tab='home';msg='Alle Spiele gelöscht. Teams, Kader und Einstellungen sind noch da.'},
 dflt:()=>{delete S.opt;delete S.rfd;delete S.rfd62;S.teams.forEach(t=>{delete t.rf;delete t.rf62;delete t.rfn});opt();UI.sty='F';UI.aty='h';UI.rfl=null;UI.cf=null;msg='Alle Einstellungen stehen wieder auf Standard.'},
 res:(a,d,g)=>{if(!g){return}resolve(g,d.v)},
 cancel:()=>{pend={};UI.kp=0},
 sfault:(a,d,g)=>{if(g.done)return;snap(g);core(g,g.srv,g.lu[g.srv][1],'S','=',0,{},{aw:1});pend={};chkSet(g)},
 sidesw:(a,d,g)=>{if(g&&!g.done){g.q=(g.q||[]).concat([{t:'side',k:'H',man:1}])}},
 hl:(a,d)=>{UI.hl=d.v},optv:(a,d)=>{opt()[d.o]=isNaN(+d.v)?d.v:+d.v},prof:(a,d)=>{setProf(d.v)},wz:()=>{const u=tab=='setup'&&UI.su;if(u){const k=S.teams.find(t=>t.own&&t.id==u.a)?'A':'H',id=k=='H'?u.h:u.a,two=u.s2&&u.s2[k];wzOpen(id,two?'62':'51')}else wzOpen()},wzm:(a,d)=>{UI.wz.m=d.v;UI.wz.r=0},wzx:()=>{UI.wz=null},wzn:(a,d)=>{const r=UI.wz.r+ +d.v;if(r>(UI.wz.m=='62'?2:5)||r<0){UI.wz=null}else UI.wz.r=r},
 wzr:()=>{const w=UI.wz,tm=w.t&&T(w.t);if(tm){if(tm[rfKey(w.m)])delete tm[rfKey(w.m)][w.r];if(tm.rfn&&tm.rfn[w.m])delete tm.rfn[w.m][w.r]}else{const key=w.m=='62'?'rfd62':'rfd';if(S[key])delete S[key][w.r]}},wzclr:()=>{S.teams.forEach(t=>{delete t.rf;delete t.rf62;delete t.rfn});msg='Alle Team-Anpassungen gelöscht, der Standard gilt wieder.'},
 wzcp:()=>{const t=T(UI.wz.t);if(!t)return;for(const[f,key]of[['rf','rfd'],['rf62','rfd62']])for(const r in t[f]||{}){S[key]=S[key]||{};S[key][r]=Object.assign({},S[key][r],t[f][r])}msg='Positionen von '+t.name+' als Standard übernommen.'},
 mp:()=>{UI.mp=!UI.mp},kp:()=>{UI.kp=!UI.kp},hp:()=>{UI.hp=!UI.hp;UI.mp=0},zo:()=>{UI.zo=!UI.zo},
 tempo:(a,d)=>{pend.tp=d.v},nbl:(a,d)=>{pend.nb=pend.nb===+d.v?undefined:+d.v},call:(a,d)=>{pend.call=pend.call==d.v?undefined:d.v},
 lswap:(a,d,g)=>{if(!g||g.done)return;const b=g.lib&&g.lib[d.k],l2=b&&teamOf(g,d.k).players.find(p=>p.pos=='L'&&p.n!=b.n&&!g.lu[d.k].includes(p.n));if(l2){subApply(g,d.k,b.n,l2.n);g.hint='Libero getauscht: #'+l2.n+' für #'+b.n+'.'}},
 sec:(a,d,g)=>{if(g)setEnd(g)},sex:(a,d,g)=>{UI.se=null;undo()},
 rotu:(a,d)=>{const u=UI.su,key=d.k=='H'?'lh':'la',o=u[key].slice(),n=o.slice(),f=+d.v>0;const nx={2:1,1:6,6:5,5:4,4:3,3:2};for(let z=1;z<=6;z++){if(f)n[nx[z]]=o[z];else n[z]=o[nx[z]]}u[key]=n},
 ty:(a,d)=>{if(d.c=='S'){UI.sty=d.v;if(pend.sv&&pend.x)pend.x.ty=d.v}else{UI.aty=d.v;if(pend.act=='A'&&pend.x)pend.x.ty=d.v}},
 cpo:(a,d)=>{UI.cp=UI.cp==d.v?null:d.v},tcol:(a,d)=>{const t=T(d.t);if(t)t[d.w=='l'?'lcol':'col']={c:d.c,s:1};UI.cp=null},
 gp:()=>{UI.gp=!UI.gp;msg=''},setx:()=>{dl(fstem()+'_Einstellungen.json',JSON.stringify({app:'alliscout',kind:'einstellungen',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{}},null,1));return 0},
 impk:()=>{const q=UI.imq;UI.imq=null;importR(q,'keep');return 0},impd:()=>{const q=UI.imq;UI.imq=null;importR(q,'del');return 0},impc:()=>{UI.imq=null;UI.dest='';msg='Import abgebrochen.'},
 ptm:(a,d,g)=>{pointBack(g,d.v)},
 rot:(a,d,g)=>{const k=d.k;snap(g);if(+d.v>0){g.lu[k]=rotate(g.lu[k]);g.rot[k]=(g.rot[k]+1)%6}else{const o=g.lu[k];g.lu[k]=[o[0],o[6],o[1],o[2],o[3],o[4],o[5]];g.rot[k]=(g.rot[k]+5)%6}pend={};libFix(g)},
 srvq:(a,d,g)=>{if(g&&!g.done&&g.srv!=d.k){snap(g);g.srv=d.k;g.ph='S';pend={};libFix(g)}},srvsu:(a,d)=>{UI.su.srv=d.k},
 srvsw:(a,d,g)=>{snap(g);g.srv=opp(g.srv);g.ph='S';pend={};libFix(g)},
 rfres:(a,d,g)=>{const tm=teamOf(g,d.k),q=rcv(g,d.k);if(tm[rfKey(q.m)])delete tm[rfKey(q.m)][q.r];if(tm.rfn&&tm.rfn[q.m])delete tm.rfn[q.m][q.r];msg='Annahme-Aufstellung zurückgesetzt (Läufer '+lno(q.r)+').'},
 rfname:()=>{const u=UI.rfl,tm=u&&T(u.t);if(!tm)return;setNamePos(tm,u.m,u.r,u.key,u.v);setTeamPos(tm,u.m,u.r,u.z,u.old);UI.rfl=null;msg='Gilt jetzt nur für '+u.nm+'. Andere an dieser Stelle behalten die bisherige Position.'},
 swap:()=>{UI.su.sw=UI.su.sw?0:1},
 star:(a,d)=>{const u=UI.su;u.zm=u.zm||{};u.zm[d.sk=='sh'?'H':'A']=+d.n},
 zans:(a,d)=>{const u=UI.su,q=u.zq;if(!q)return;u.zok[d.k]=q.sig;u.zm=u.zm||{};u.zm[d.k]=+d.n;u.zq=null},
 start0:()=>{const u=UI.su;autoZ(u);const m=n=>new Set(n.slice(1)).size<6||n.slice(1).includes(0);
  if(u.h==u.a)msg='Heim und Gast müssen verschieden sein.';else if(m(u.lh)||m(u.la))msg='Aufstellung unvollständig oder doppelt.';else if(!u.sh||!u.sa)msg='Bitte die Zuspielerin markieren (Z).';else if(libInSix(u))msg='Ein Libero steht in der Startsechs. Bitte ins Feld „L“ setzen.';
  else{const n=mkGame(u.h,u.a,+u.set,u.srv,u.lh.slice(),u.la.slice(),u.sh,u.sa);n.m=u.m||n.id;const pv=u.m&&S.games.find(x=>(x.m||x.id)==u.m);n.fmt=pv?{...fmtOf(pv)}:{w:+opt().win,p:+opt().p,tb:15};n.t0=Date.now();n.sw=u.sw?1:0;n.slu={H:u.lh.slice(),A:u.la.slice()};n.sst={H:u.sh,A:u.sa};n.s2={};['H','A'].forEach(k=>{if(u.s2&&u.s2[k]&&(k=='H'?u.lh:u.la).includes(u.s2[k]))n.s2[k]=u.s2[k]});n.lpick={H:libDef(u,'H'),A:libDef(u,'A')};n.opt=Object.assign({},opt());UI.su=null;snap(n);autoLib(n,'H');autoLib(n,'A');S.games.push(n);S.cur=n.id;tab='live';pend={}}},
 start:(a,d)=>{const u=UI.su;autoZ(u);const bad=u.h==u.a||[u.lh,u.la].some(l=>new Set(l.slice(1)).size<6||l.slice(1).includes(0))||!u.sh||!u.sa||libInSix(u);
  if(bad){return A7.start0(a,d)}
  const ls=[];['H','A'].forEach(k=>{const s2=u.s2&&u.s2[k];if(!s2)return;const L=k=='H'?u.lh:u.la,t=T(k=='H'?u.h:u.a),z1=L.indexOf(k=='H'?u.sh:u.sa),z2=L.indexOf(s2),nm=n=>'#'+n+' '+((t.players.find(p=>p.n==n)||{}).name||'');
   if(z2<1)ls.push(`${t.name}: ${nm(s2)} steht nicht auf dem Feld. Es wird als 5-1 mit ${nm(k=='H'?u.sh:u.sa)} gespielt, ${nm(s2)} kann später eingewechselt werden.`);
   else if(Math.abs(z1-z2)!=3)ls.push(`${t.name}: ${nm(k=='H'?u.sh:u.sa)} und ${nm(s2)} stehen nicht gegenüber. Ein 6-2 braucht genau drei Positionen Abstand, es wird als 5-1 mit ${nm(k=='H'?u.sh:u.sa)} gespielt.`);
   else ls.push(`${t.name}: 6-2 mit ${nm(k=='H'?u.sh:u.sa)} und ${nm(s2)}. Zugespielt wird jeweils von der Hinterfeld-Zuspielerin, die vordere spielt Diagonal.`)});
  const run=u.m&&S.games.find(x=>(x.m||x.id)==u.m&&x.set==+u.set);if(run)ls.push(`Satz ${u.set} dieses Spiels gibt es schon (${run.sc.H}:${run.sc.A}). Er würde ein zweites Mal angelegt. Zum Weiterscouten unten bei „Sätze dieses Spiels“ auf „Öffnen“ tippen.`);
  if(ls.length&&!UI.s62ok){UI.s62=ls;return}
  UI.s62ok=0;UI.s62=null;return A7.start0(a,d)},
 s62y:(a,d)=>{UI.s62ok=1;UI.s62=null;return A7.start(a,d)},s62n:()=>{UI.s62=null;UI.s62ok=0},
 tsw:()=>{const u=UI.su,sw=(o,a,b)=>{const t=o[a];o[a]=o[b];o[b]=t};sw(u,'h','a');sw(u,'lh','la');sw(u,'sh','sa');u.zm=u.zm||{};sw(u.zm,'H','A');u.s2=u.s2||{};sw(u.s2,'H','A');u.ll=u.ll||{};sw(u.ll,'H','A');u.srv=u.srv=='H'?'A':'H';u.m=0;u.setM=0;u.zq=null;u.zok={}},
 clr:()=>{const u=UI.su;u.lh=[0,0,0,0,0,0,0];u.la=[0,0,0,0,0,0,0];u.sh=0;u.sa=0;u.zm={};u.zok={};u.zq=null;u.ll={H:0,A:0};UI.pk=null},
 lslot:(a,d)=>{const u=UI.su,key=d.k=='H'?'lh':'la';u.ll=u.ll||{};if(UI.pk&&UI.pk.key==key){u.ll[d.k]=UI.pk.n;u[key].forEach((v,i)=>{if(i&&v==UI.pk.n)u[key][i]=0});UI.pk=null}else u.ll[d.k]=0},
 texp:(a,d)=>{const t=T(d.t);if(t){dl(kaderName(t),teamJson(t))}return 0},
 tload:(a,d)=>{fetch('testdaten/Testspiel_'+d.v+'.json').then(r=>{if(!r.ok)throw 0;return r.text()}).then(importR).catch(()=>{msg='Testdatei nicht erreichbar (Internet oder erster App-Start erforderlich).';render()});return 0},
 zipx:(a,d,g)=>{const base=matchBase(g);
  dl(base+'.zip',mkZip([{name:base+'.dvw',data:dvwG(g)},{name:base+'.json',data:matchJson(g)},{name:base+'.csv',data:csv(aggG(g))},{name:base+'_Statistikbogen.html',data:sheetHtml(g)},...['h','a'].map(k=>T(g[k])).filter(Boolean).map(t=>({name:kaderName(t,g),data:teamJson(t)}))]));return 0},
 bogen:(a,d,g)=>{dl(matchBase(g)+'_Statistikbogen.html',sheetHtml(g));return 0},
 print:(a,d,g)=>{UI.out={kind:'rep'};render();const old=document.title,back=()=>{document.title=old};
  /* Der Seitentitel wird zum Dateinamen beim Sichern als PDF */
  setTimeout(()=>{document.title=matchBase(g)+'_Statistikbogen';addEventListener('afterprint',back,{once:true});setTimeout(back,60000);window.print()},300);return 0},
 dvw:(a,d,g)=>{UI.out={name:matchBase(g)+'.dvw',txt:dvwG(g)}},gjson:(a,d,g)=>{UI.out={name:matchBase(g)+'.json',txt:matchJson(g)}},csv:(a,d,g)=>{UI.out={name:matchBase(g)+'.csv',txt:csv(aggG(g))}},
 rsv:()=>{dl(fstem()+'_Kader_alle.json',JSON.stringify({app:'alliscout',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:S.teams},null,1));return 0},
 sv:()=>{dl(UI.out.name,UI.out.txt);return 0}
};
function act(a,d){/* Wer die Übung verlässt, bekommt zuerst seine eigenen Daten zurück */
 if(UI.tut&&(a=='tab'||a=='toggle'||a=='qr'||a=='tutgo'))tutEnd();
 const h=A7[a],g=G();
 if(h){UI.cf='';if(a!='cancel'&&a!='rfres'&&a!='star')msg='';if(a!='rfname')UI.rfl=null;const r=h(a,d,g);if(r!==0){save();render()}return}
 act0(a,d)}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.opt){opt()[t.dataset.opt]=t.checked?1:0;save();render()}});
function vBoard7(g){return`<div class='sb2' style='margin:8px'><div class='side'>${esc(teamName(g,'H'))}</div><div class='sc'>${g.sc.H}</div><div class='mid1'>Satz ${g.set} · Läufer ${lno(g.rot.H)}:${lno(g.rot.A)}</div><div class='sc'>${g.sc.A}</div><div class='side'>${esc(teamName(g,'A'))}</div></div>`}
function vTick7(g){return`<div class='tick' style='flex-wrap:wrap;margin:0 8px'>${g.ev.slice(-6).map(e=>`<span style='border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px'>${new Date(e.t).toTimeString().slice(0,8)} ${esc(lab7(g,e))}</span>`).join('')}</div>`}
let lastTab7=null;
function render(){if(!VIEW&&tab=='stats'&&lastTab7!='stats'){UI.sv='heat';if(!UI.vg)UI.stT='A'}if(tab!='stats')UI.vg=null;if(tab=='setup'||tab=='live'||tab=='teams')UI.an=0;lastTab7=tab;const g=G(),tabs=[['home','Start','home'],['teams','Teams','teams'],['setup','Spiel-Setup','setup'],['live','Spiel-Erfassung','capture'],['stats','Statistik','stats'],['exp','Export','export']].filter(([k])=>!UI.an||k=='home'||k=='stats'||(k=='exp'&&!UI.vg));
 $('#tabs').innerHTML=VIEW?'':tabs.map(([k,l,i],n)=>`<button data-a='tab' data-v='${k}' class='${tab==k||(k=='home'&&tab=='learn')?'on':''}'>${ic(i)}<span>${l}</span></button>`).join('');
 $('#qb').innerHTML=ic(VIEW?'eye':'link')+'<span>Koppeln</span>';$('#hb').innerHTML=ic('help');$('#gb').innerHTML=ic('gear');$('#ver').textContent=APP_VER;
 $('#tg').innerHTML=tab=='live'?ic('stats')+'<span>Statistik</span>':ic('capture')+'<span>Erfassung</span>';
 /* Zeichenflaechen sofort freigeben, sonst laeuft der Canvas-Speicher auf iPad/iPhone voll */
 document.querySelectorAll('#v canvas').forEach(c=>{c.width=0;c.height=0});
 const tc=VIEW?'':tutCard();
 $('#v').innerHTML=(VIEW?(g?vBoard7(g)+vTick7(g)+vStats():"<div class='pad'>Warte auf Daten vom Erfassungsgerät …</div>"):(tc+({home:vHome,learn:vLearn,teams:vTeams,setup:vSetupX,live:vLive,stats:vStats,exp:vExp})[tab]()))+overlays();
 $('#tg').style.display=VIEW||UI.an||tab=='home'||tab=='learn'?'none':'';if(UI.tut)tutMarks();document.querySelectorAll('.tick').forEach(e=>e.scrollLeft=e.scrollWidth);wake(!VIEW&&tab=='live');
 if(tab=='stats'||VIEW)heat();if(tab=='live'&&!VIEW)bindOv();if(UI.wz)bindWz();if(tab=='teams')bindSwipe()}
document.addEventListener('click',e=>{if(e.target.classList&&e.target.classList.contains('ov')&&(UI.hp||UI.mp||UI.kp||UI.gp||UI.brief||UI.cf)){UI.hp=UI.mp=UI.kp=UI.gp=0;UI.cf=null;UI.brief=null;render()}});
/* Bildschirm während der Erfassung anlassen (wo der Browser es kann) */
let _wl=null,_wlw=false;function wake(on){_wlw=on;try{if(on&&!_wl&&navigator.wakeLock&&!document.hidden){_wl=1;navigator.wakeLock.request('screen').then(l=>{_wl=l;l.addEventListener('release',()=>{_wl=null});if(!_wlw)l.release()}).catch(()=>{_wl=null})}else if(!on&&_wl&&_wl.release){_wl.release();_wl=null}}catch(e){_wl=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake(_wlw)});

/* ---------- Assistent: Annahme-Standard je Läufer (allgemein oder je Team, 5-1 und 6-2) ---------- */
const hasRf=t=>['rf','rf62'].some(f=>t[f]&&Object.values(t[f]).some(o=>Object.keys(o).length))||Object.values(t.rfn||{}).some(m=>Object.values(m).some(o=>Object.keys(o).length));
/* Grundaufstellung eines Teams: aus dem Setup, sonst aus dem letzten Spiel, sonst aus dem Kader */
function wzBase(tid){const u=UI.su;if(u&&tab=='setup')for(const k of['H','A']){if((k=='H'?u.h:u.a)==tid){const lu=k=='H'?u.lh:u.la,st=k=='H'?u.sh:u.sa;if(st&&lu.slice(1).every(n=>n))return{lu:lu.slice(),st,s2:u.s2&&u.s2[k]}}}
 const g=[...S.games].reverse().find(g=>g.h==tid||g.a==tid);if(g){const k=g.h==tid?'H':'A',lu=(startLU(g)[k]||[]).slice(),st=(g.sst||g.st)[k];const t=T(tid),isL=n=>t.players.some(p=>p.n==n&&p.pos=='L');lu.forEach((n,i)=>{if(i&&isL(n)){const mb=t.players.find(p=>p.pos=='MB'&&!lu.includes(p.n));lu[i]=mb?mb.n:0}});if(lu.includes(st))return{lu,st,s2:g.s2&&g.s2[k]}}
 const lu=defLU(tid),t=T(tid),s=t&&t.players.filter(p=>p.pos=='S').map(p=>p.n).find(n=>lu.includes(n));return{lu,st:s||lu[1],s2:0}}
function wzG(){const w=UI.wz,sz=[1,6,5,4,3,2][w.r];let lu=[0,1,2,3,4,5,6],st=sz,s2=w.m=='62'?lu[[1,6,5,4,3,2][(w.r+3)%6]]:0;
 if(w.t){const b=wzBase(w.t);lu=b.lu;st=b.st;for(let i=0;i<6&&lu.indexOf(st)!=sz;i++)lu=rotate(lu);
  const opp3=lu[[1,6,5,4,3,2][(w.r+3)%6]];s2=w.m=='62'?opp3:0}
 return{h:w.t||'_wz',a:'_wz',lu:{H:lu,A:[0,0,0,0,0,0,0]},st:{H:w.t?st:lu[sz]},s2:s2?{H:s2}:{},rot:{H:w.r,A:0},srv:'A',ph:'S',lib:{}}}
/* Welche Libera spielt fuer dieses Team? Aus dem Setup, sonst aus dem letzten Spiel, sonst aus dem Kader */
function wzLib(tm){const u=UI.su;if(u&&tab=='setup')for(const k of['H','A'])if((k=='H'?u.h:u.a)==tm.id)return libDef(u,k);
 const g=[...S.games].reverse().find(g=>g.h==tm.id||g.a==tm.id),v=g&&g.lpick?g.lpick[g.h==tm.id?'H':'A']:0;
 if(v&&tm.players.some(p=>p.n==v))return v;const p=tm.players.find(p=>p.pos=='L');return p?p.n:0}
/* Bei der Annahme ersetzt die Libera den Mittelblocker im Hinterfeld (Zone 1, 5, 6) */
function wzChips(){const w=UI.wz,g=wzG(),tm=w.t&&T(w.t);return[1,2,3,4,5,6].map(z=>{const role=roleAt(g,'H',z)||'AA',lib=role=='MB'&&isBack(z),n=lib?(tm?wzLib(tm):0):g.lu.H[z],p=tm&&tm.players.find(p=>p.n==n),
  m=rcvPos(tm,nkey(p),w.m,w.r,z)||(RDEF[role]&&RDEF[role][z])||RF[z],q=posC('H',m[0],m[1]);
  return{z,d:m[0],l:m[1],x:q[0],y:q[1],role:lib?'L':zd(role),lib,n,name:p?p.name:'',fix:!!(tm&&hasNamePos(tm,w.m,w.r,nkey(p)))}})}
function wzOpen(t,m,r){UI.wz={t:t||'',m:m||'51',r:r||0,by:0};UI.gp=0}
function wzHtml(){const w=UI.wz,max=w.m=='62'?3:6;if(w.r>=max)w.r=0;const sz=[1,6,5,4,3,2][w.r],ch=wzChips(),tm=w.t&&T(w.t),f=rfKey(w.m),
  changed=tm?!!((tm[f]&&tm[f][w.r]&&Object.keys(tm[f][w.r]).length)||ch.some(c=>c.fix)):!!((w.m=='62'?S.rfd62:S.rfd)||{})[w.r];
 return`<div class='ov'><div class='pnl wz'><h3>Annahme-Standard: Läufer ${lno(w.r)} <small class='msg'>(${w.r+1} von ${max} · ${changed?'angepasst':tm?'wie Standard':'Vorgabe'})</small></h3>
 <div class='row'><select data-wz='t' aria-label='Gilt für'><option value=''>Allgemeiner Standard (alle Teams)</option>${S.teams.map(t=>`<option value='${t.id}' ${t.id==w.t?'selected':''}>Nur ${esc(t.name)}</option>`).join('')}</select>
  <div class='seg'>${[['51','1 Zuspielerin'],['62','2 Zuspielerinnen (6-2)']].map(([v,l])=>`<button data-a='wzm' data-v='${v}' class='${w.m==v?'on':''}'>${l}</button>`).join('')}</div></div>
 ${tm?`<label class='own'><input type='checkbox' data-wz='by' ${w.by?'checked':''}> Beim Ziehen an den Namen der Spielerin binden (gilt dann nur für sie)</label>`:''}
 <p class='fine'>${w.m=='62'?'Zugespielt wird aus Zone '+sz+' (Hinterfeld), die zweite Zuspielerin steht gegenüber und greift an.':'Die Zuspielerin (Z) steht in Zone '+sz+'.'} Aufschlag von rechts. L = Libero für den Mittelblocker im Hinterfeld. Trikots ziehen, sie rasten im Raster ein.${ch.some(c=>c.fix)?' Mit Stern: an den Namen gebunden.':''}</p>
 <div class='ct' id='wzct'>${courtSvg0()}${ch.map(q=>`<div class='pc H wzp${q.role=='Z'?' zz':''}' style='left:${q.x*5}%;top:${q.y/11*100}%;${q.lib?jstLt(tm):'background:#2f80ed;color:#fff'}'><b>${q.role}${q.fix?' ★':''}</b><i>${q.name?esc(q.name):'Zone '+q.z}</i></div>`).join('')}<div id='wzgh' class='wzgh' hidden></div></div>
 <div class='row'><button data-a='wzn' data-v='-1' ${w.r==0?'disabled':''}>Zurück</button><button class='on' data-a='wzn' data-v='1'>${w.r==max-1?'Fertig':'Weiter: Läufer '+lno(w.r+1)}</button><button data-a='wzr'>Diesen Läufer zurücksetzen</button><button data-a='wzx'>Schließen</button></div>
 ${tm&&hasRf(tm)?`<div class='row'><button data-a='wzcp'>Anpassungen dieses Teams als allgemeinen Standard übernehmen</button></div>`:''}
 <p class='fine'>Team-Anpassungen stehen in der Kader-Datei und in den Spieldateien.</p></div></div>`}
function courtSvg0(){const s=COURTSVG.slice(0,COURTSVG.indexOf("<g fill='#fff' fill-opacity='.18'"));return s+'</svg>'}
function bindWz(){const el=document.getElementById('wzct');if(!el)return;const gh=document.getElementById('wzgh');let s=null,c=null;
 const M=e=>{const b=el.getBoundingClientRect();return[(e.clientX-b.left)/b.width*20,(e.clientY-b.top)/b.height*11]},
 tg=(m)=>snapDL(c.d+(s[0]-m[0]),c.l+(m[1]-s[1]));
 el.onpointerdown=e=>{const m=M(e);let bd=1.9;c=null;wzChips().forEach(q=>{const d=Math.hypot(q.x-m[0],q.y-m[1]);if(d<bd){bd=d;c=q}});if(c){el.setPointerCapture(e.pointerId);s=m}};
 el.onpointermove=e=>{if(!s||!c)return;const sp=tg(M(e)),p=posC('H',sp.d,sp.l);gh.hidden=false;gh.style.left=p[0]*5+'%';gh.style.top=p[1]/11*100+'%';gh.textContent=sp.lab};
 el.onpointerup=e=>{if(!s||!c)return;const sp=tg(M(e)),w=UI.wz,v=[sp.d,sp.l],tm=w.t&&T(w.t);
  if(!tm){const key=w.m=='62'?'rfd62':'rfd';S[key]=S[key]||{};S[key][w.r]=Object.assign({},S[key][w.r],{[c.z]:v})}
  else{const p=tm.players.find(p=>p.n==c.n),k=nkey(p);if(p&&(w.by||c.fix))setNamePos(tm,w.m,w.r,k,v);else setTeamPos(tm,w.m,w.r,c.z,v)}
  s=null;c=null;save();render()};
 el.onpointercancel=()=>{s=null;c=null}}
document.addEventListener('change',e=>{const d=e.target.dataset;if(!d||!d.wz||!UI.wz)return;if(d.wz=='t')UI.wz.t=e.target.value;else UI.wz.by=e.target.checked?1:0;render()});

const libInSix=u=>['H','A'].some(k=>{const t=T(k=='H'?u.h:u.a);return t&&(k=='H'?u.lh:u.la).slice(1).some(n=>t.players.some(p=>p.n==n&&p.pos=='L'))});
function libDef(u,k){const t=T(k=='H'?u.h:u.a);if(!t)return 0;const v=u.ll&&u.ll[k];if(v!==undefined)return t.players.some(p=>p.n==v)?v:0;const p=t.players.find(p=>p.pos=='L');return p?p.n:0}
document.addEventListener('drop',e=>{const s=e.target.closest&&e.target.closest('.lslot');if(!s||!UI.su)return;const[key,n]=(e.dataTransfer.getData('text')||'').split('|');if(key==(s.dataset.k=='H'?'lh':'la')&&n){e.preventDefault();e.stopPropagation();UI.pk={key,n:+n};act('lslot',{k:s.dataset.k})}},true);
function bindSwipe(){document.querySelectorAll('tr[data-sw]').forEach(tr=>{let x0=null,y0=0,dx=0,on=0;
 tr.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;dx=0;on=0});
 tr.addEventListener('pointermove',e=>{if(x0==null)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!on){if(Math.abs(mx)>12&&Math.abs(mx)>Math.abs(my)*1.5&&mx<0){on=1;try{tr.setPointerCapture(e.pointerId)}catch(_){}tr.classList.add('drag');if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}else return}
  dx=Math.min(0,mx);tr.style.setProperty('--dx',dx+'px');tr.style.setProperty('--op',Math.max(.2,1+dx/260))});
 const end=()=>{if(x0==null)return;x0=null;if(!on)return;tr.classList.remove('drag');if(dx<-100){tr.classList.add('gone');setTimeout(()=>act('pdel',{t:tr.dataset.t,v:tr.dataset.i}),240)}else{tr.style.setProperty('--dx','0px');tr.style.setProperty('--op',1)}};
 tr.addEventListener('pointerup',end);tr.addEventListener('pointercancel',end)})}

function boot(){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
 const parse=r=>{try{const v=JSON.parse(r);return v&&Array.isArray(v.teams)&&Array.isArray(v.games)?v:null}catch(e){return null}};
 S=parse(raw)||{teams:[],games:[],cur:''};
 const start=()=>{const g=G(),l=g&&g.ev.length&&g.ev[g.ev.length-1].t;/* laufendes Spiel: nach Neuladen direkt weiter */
  tab=g&&!g.done&&l&&Date.now()-l<20*60000?'live':'home';render()};
 start();
 IDB.get().then(r=>{const v=r&&parse(r);if(v&&!VIEW&&!UI.tut&&(v.ts||0)>(S.ts||0)){S=v;msg='Daten aus der Sicherung wiederhergestellt.';start()}});
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});}
