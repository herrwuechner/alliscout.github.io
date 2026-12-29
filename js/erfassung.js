/* AlliScout · Ereignisse, Raster, Formationen, Bewertung, Eingabe auf dem Feld */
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
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
 flag:'<path d="M5.5 21V4M5.5 4.5h12l-2.6 4 2.6 4h-12"/>'
};
const ic=(n,c)=>`<svg class="ic${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const zd=r=>r==='S'?'Z':(r||''),opt=()=>{const o=S.opt||(S.opt={});if(o.blk==null)o.blk=0;if(o.dig==null)o.dig=0;if(o.set==null)o.set=0;if(!o.rd)o.rd='full';if(!o.af)o.af='fix';if(o.rsA==null)o.rsA=1;if(o.rsS==null)o.rsS=1;if(o.ty==null)o.ty=1;if(o.tos==null)o.tos=20;/* einmalig: das alte Profil Einfach hatte keine Art-Knoepfe */if(!o.v10){if(o.rd=='simple'&&!+o.ty&&!+o.blk&&!+o.dig&&!+o.set&&!+o.nb&&!+o.call)o.ty=1;o.v10=1}if(o.nb==null)o.nb=0;if(o.call==null)o.call=0;if(!o.win)o.win=3;if(!o.p)o.p=25;return o};
const PROF={ll:{n:'Einfach',d:'Das Wesentliche: Aufschlag, Annahme in vier Stufen, Angriff. Float und Hart sind vorgewählt. Ohne Block, Abwehr und Tempo. Für einen Scout allein geeignet.',o:{rd:'simple',ty:1,blk:0,dig:0,set:0,nb:0,call:0}},
 std:{n:'Standard',d:'Sechs statt vier Bewertungsstufen. Float und Hart sind vorgewählt.',o:{rd:'full',ty:1,blk:0,dig:0,set:0,nb:0,call:0}},
 l3:{n:'Fortgeschritten',d:'Zusätzlich Block samt Abpraller, Abwehr, Zuspiel-Tempo, Zahl der Blockspielerinnen und Laufweg der Mittelblockerin. Am besten zu zweit oder mit Übung.',o:{rd:'full',ty:1,blk:1,dig:1,set:1,nb:1,call:1}}};
const profOf=()=>{const o=opt();return Object.keys(PROF).find(k=>Object.entries(PROF[k].o).every(([a,v])=>o[a]==v))||'own'};
const setProf=k=>{if(PROF[k])Object.assign(opt(),PROF[k].o)};
const fmtOf=g=>(g&&g.fmt)||{w:3,p:25,tb:15},maxSets=f=>2*f.w-1;
const CALLS=[['V','Vorn'],['S','Schuss'],['K','Kopf'],['E','Einbeiner']],CALLN={V:'Aufsteiger vorn',S:'Schuss',K:'Aufsteiger hinten (Kopf)',E:'Einbeiner'};
const POSL=[['S','Zuspiel (Z)'],['AA','Außen (AA)'],['MB','Mitte (MB)'],['D','Diagonal (D)'],['L','Libero (L)']];
const RROLE=['S','AA','MB','D','AA','MB'],roleFor=(lu,sz,z)=>sz<1?'':RROLE[((z-sz)%6+6)%6];
/* Bewertungsskalen: ausführlich (6 Stufen) und einfach (4 Stufen) */
const RL={
 R:[['#','Perfekt'],['+','Positiv'],['!','Eingeschränkt'],['-','Negativ'],['/','Überpass'],['=','Fehler / Ass']],
 A:[['#','Punkt'],['+','Positiv'],['!','Blockkontrolle'],['-','Abgewehrt'],['/','Geblockt'],['=','Fehler']],
 B:[['#','Blockpunkt'],['+','Abgeschwächt'],['!','Zurück zum Gegner'],['-','Berührung'],['/','Block-Out'],['=','Fehler']],
 D:[['#','Perfekt'],['+','Positiv'],['!','Eingeschränkt'],['-','Negativ'],['/','Überpass'],['=','Fehler']]
};
/* Annahmebewertung -> Aufschlagbewertung (die Wirkung ist gegenläufig) */
const RLS={R:[['+','Positiv'],['!','Eingeschränkt'],['-','Negativ'],['=','Fehler / Ass']],D:[['+','Positiv'],['!','Eingeschränkt'],['-','Negativ'],['=','Fehler']],A:[['#','Punkt'],['-','Abgewehrt'],['/','Geblockt'],['=','Fehler']]};
const rlab=c=>(opt().rd=='simple'&&RLS[c])||RL[c];
const R2S={'#':'-','+':'-','!':'!','-':'+','/':'/','=':'#'};
const AL7={S:'Aufschlag',R:'Annahme',E:'Zuspiel',A:'Angriff',B:'Block',D:'Abwehr',P:'Punkt'};

/* ---------- 6-2: zweite Zuspielerin ---------- */
function setterNow(g,k){const p=g.st&&g.st[k],s2=g.s2&&g.s2[k];if(!p)return 0;if(s2&&g.lu[k].includes(s2)&&g.lu[k].includes(p)){const zp=g.lu[k].indexOf(p),z2=g.lu[k].indexOf(s2);if(Math.abs(zp-z2)==3||Math.abs(zp-z2)==3)return[1,5,6].includes(zp)?p:s2}return p}
/* ---------- Ereignis-Kern ---------- */
function core(g,k,pl,act,res,to,x,o){o=o||{};if(act=='A'&&opt().rsA)UI.aty='h';if(act=='S'&&opt().rsS)UI.sty='F';const z=g.lu[k].indexOf(pl);
 const e={t:Date.now(),k,pl,act,res,z:z>0?z:0,to:to||0,s:g.srv,r:g.rot[k],set:g.set,q:qNow()};if(x)Object.assign(e,x);
 const sN=g.st&&g.st[k]?setterNow(g,k):0;if(o.e&&act=='A'&&sN&&sN!=pl&&g.lu[k].includes(sN))g.ev.push({t:e.t,k,pl:sN,act:'E',res:'',z:g.lu[k].indexOf(sN),to:0,s:g.srv,r:g.rot[k],set:g.set,tp:(x&&x.tp)||''});
 let w=null;if(o.aw){if(res=='='&&act!='R')w=opp(k);else if(res=='/'&&act=='A')w=opp(k);else if(res=='#'&&'SAB'.includes(act))w=k}
 if(w)e.pt=w;g.ev.push(e);if(w)award(g,w);return e}
function srvRec(g,rr){const s=pend.k,r=opp(s),x=pend.x,sr=R2S[rr];
 core(g,s,pend.pl,'S',sr,x.to,x,{aw:1});
 core(g,r,pend.rl||g.lu[r][RZ[x.to]]||0,'R',rr,0,Object.assign({to:x.to,ts:x.ts},pend.call?{call:pend.call}:{}),{});
 if(sr!='#')g.ph='A'}

/* ---------- Geometrie / Raster ---------- */
function snapLab(d,l){const zi=Math.min(2,d/3|0),zj=Math.min(2,l/3|0),zone=[[4,3,2],[7,8,9],[5,6,1]][zi][zj],i=Math.round(d/.75),j=Math.round(l/.75);
 if(i%2&&j%2)return zone+[['C','B'],['D','A']][(d%3)>=1.5?1:0][(l%3)>=1.5?1:0];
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
 /* nach der sichtbaren Position am Netz waehlen, nicht nach der Rotationszone */
 let b=0,bd=99;for(const z of[2,3,4]){const m=fm(g,op,z),d=Math.abs(posC(op,m[0],m[1])[1]-yn);if(d<bd&&g.lu[op][z]){bd=d;b=g.lu[op][z]}}return b}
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
  if(pend.dl){const d=pend.d,z=pend.dz;
   /* Die Angriffslinie endet am Block, d fuehrt von dort zum Auftreffpunkt. Zielzone ist, wo der Ball landet */
   const b0=pickBlocker(g,k,x);Object.assign(x,{p:[x.p[0],x.p[1],d[0],d[1]],d:d.slice(),to:z.side=='opp'?z.z:0,ts:z.side=='opp'?z.s:'',ot:z.side=='out'?1:0});
   bl=pend.bl||b0;br={'#':z.side=='out'?'/':'-','/':'#','!':'!','-':'+'}[v]||''}
  else if(o.blk){if(v=='/'){bl=pend.bl||pickBlocker(g,k,pend.x);br='#'}
   else if(v=='!'){bl=pend.bl||pickBlocker(g,k,pend.x);br='!'}
   else if(pend.bl&&(v=='-'||v=='+')){bl=pend.bl;br=v=='-'?'+':'-'}}
  if(bl&&br=='#'){core(g,k,pend.pl,'A','/',0,x,{e:1});core(g,op,bl,'B','#',0,{},{aw:1})}
  else{core(g,k,pend.pl,'A',v,0,x,{e:1,aw:1});if(bl)core(g,op,bl,'B',br,0,{},{})}
  const won=g.ev[g.ev.length-1].pt;
  if(!won&&o.dig&&(v=='-'||v=='+')){pend={act:'D',k:op,pl:pend.df||pickDigger(g,k,x.d?{p:x.d}:x),x:{}};chkSet(g);return}
  pend={};chkSet(g);return}
 core(g,pend.k,pend.pl,pend.act,v,0,pend.x||{},{aw:1});pend={};chkSet(g)}

/* ---------- Satzende / Spielende ---------- */
const setsOf=g=>g.vir?[g]:S.games.filter(x=>(x.m||x.id)==(g.m||g.id)).sort((a,b)=>a.set-b.set);
function chkSet(g){const f=fmtOf(g),m=Math.max(g.sc.H,g.sc.A),lim=g.set==maxSets(f)?f.tb:f.p;
 if(m>=lim&&Math.abs(g.sc.H-g.sc.A)>=2){g.done=1;g.q=[];pend={};UI.se=g.id}}
function setEnd(g){UI.se=null;
  if(g.end){tab='stats';return}
  const ss=setsOf(g),wH=ss.filter(x=>x.done&&x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.done&&x.sc.A>x.sc.H).length;
  const f=fmtOf(g);if(wH>=f.w||wA>=f.w||g.set>=maxSets(f)){endMatch(g.m||g.id);UI.su=null;tab='stats';msg='Spiel beendet: '+wH+':'+wA+' Sätze.'+(isSaved(ss)?'':' Noch nicht gesichert.');return}
  const s=startLU(g);UI.su={h:g.h,a:g.a,set:g.set+1,srv:g.f=='H'?'A':'H',lh:s.H.slice(),la:s.A.slice(),sh:g.st.H,sa:g.st.A,sw:g.sw?0:1,m:g.m||g.id,zm:{H:g.st.H,A:g.st.A},s2:Object.assign({},g.s2||{}),lo:Object.assign({},g.lout||{}),lp:{}};for(const k of['H','A']){const P=libPlan(g,k);UI.su.lp[k]={t:k=='H'?g.h:g.a,a:P.a,d:P.d,sa:P.sa.slice(),sd:P.sd.slice(),on:P.on}}
  tab='setup';msg='Satz '+g.set+' beendet ('+g.sc.H+':'+g.sc.A+'). Startaufstellung des letzten Satzes ist vorbelegt, Seiten sind getauscht. Bitte Aufstellung für Satz '+UI.su.set+' prüfen und starten.'}
function sePanel(g){const ss=setsOf(g),wH=ss.filter(x=>x.done&&x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.done&&x.sc.A>x.sc.H).length,fin=wH>=fmtOf(g).w||wA>=fmtOf(g).w||g.set>=maxSets(fmtOf(g)),w=g.sc.H>g.sc.A?'H':'A';
 return`<div class='ov'><div class='pnl se'><h3>${fin?'Spielende':'Satz '+g.set+' beendet'}</h3><p class='big'>${esc(teamName(g,'H'))} <b>${g.sc.H}:${g.sc.A}</b> ${esc(teamName(g,'A'))}</p><p>${fin?`Spiel beendet nach Sätzen ${wH}:${wA}. Weiter zu den Statistiken.`:`${esc(teamName(g,w))} gewinnt Satz ${g.set} (Sätze ${wH}:${wA}). Weiter zur Startaufstellung für Satz ${g.set+1}.`}</p><div class='col'>${fin?`<button class='${isSaved(ss)?'':'on'}' data-a='share'>${ic('export')}${isSaved(ss)?'✓ Gesichert · nochmals teilen':'Spiel als Datei sichern'}</button>`:`<button data-a='qrsnd'>${ic('link')}Spielstand per QR-Code übertragen</button><button data-a='share'>${ic('sync')}Stand teilen (AirDrop)</button>`}<button data-a='brief'>${ic('bulb')}${fin?'Coach-Info':'Coach-Info zur Pause'}</button><button class='${fin&&!isSaved(ss)?'':'on'}' data-a='sec'>${fin?'Spiel beenden, zu den Statistiken':'Satzende bestätigen, Aufstellung Satz '+(g.set+1)}</button><button data-a='sex'>Letzten Ballwechsel zurücknehmen</button><button data-a='kor' data-v='${g.id}'>${ic('fix')}Korrigieren</button>${fin?'':`<button data-a='mend' data-v='${g.m||g.id}'>${ic('flag')}Spiel hier beenden</button>`}</div></div></div>`}

/* ---------- Eingabe auf dem Feld ---------- */
/* Block-Abpraller: zweite Linie, die dort am Netz beginnt, wo die noch nicht bewertete Angriffslinie das Netz trifft */
function atBlock(x,y){const l=pend.act=='A'&&pend.x&&pend.ln;if(!l||!opt().blk||Math.abs(x-10)>1.8)return false;
 /* von der Blockseite oder direkt am Netz, sonst ist es ein neu gezogener Angriff */
 if((x-10)*(l[0]-10)>0&&Math.abs(x-10)>.5)return false;
 const c=chipAt(x,y);if(c&&c.k==pend.k)return false;
 const cy=l[2]==l[0]?l[1]:l[1]+(l[3]-l[1])*(10-l[0])/(l[2]-l[0]);
 return Math.hypot(x-10,y-cy)<=2.5||Math.hypot(x-l[2],y-l[3])<=1.8}
const dSide=b=>b.out?'out':b.k==pend.k?'own':'opp';
const dWhere=z=>z.side=='out'?'ins Aus':z.side=='own'?'zurück ins eigene Feld ('+z.z+szl(z.s)+')':'ins Feld dahinter ('+z.z+szl(z.s)+')';
function setDefl(x0,y0,x1,y1){const b=geo(x1,y1);pend.dl=[x0,y0,x1,y1];pend.d=cn(x0,y0,x1,y1);pend.dz={side:dSide(b),k:b.k,z:b.z,s:b.s}}
/* Nach einem Abpraller bleiben nur zwei Ausgaenge: Ball tot oder Ball wird gespielt */
const dRates=()=>{const z=pend.dz;return z.side=='out'?[['#','Block-Out'],[z.k==pend.k?'!':'-','Weitergespielt']]:z.side=='opp'?[['#','Punkt'],['-','Abgewehrt']]:[['/','Blockpunkt'],['!','Gesichert']]};
function ovEnd(x0,y0,x1,y1){const g=G();if(!g||g.done)return;msg='';UI.rfl=null;if(Math.hypot(x1-x0,y1-y0)>1.2)g.hint='';
 if(g.ph=='A'&&atBlock(x0,y0)&&Math.hypot(x1-x0,y1-y0)>.6){UI.bp=null;setDefl(x0,y0,x1,y1);render();return}
 /* Linie bis zum Block, die knapp vor dem Netz endet: zaehlt als am Netz */
 if(g.ph=='A'&&opt().blk&&(x0-10)*(x1-10)>0&&Math.abs(x1-10)<=1&&Math.abs(x0-10)>Math.abs(x1-10)+.5)x1=x0<10?10.15:9.85;
 const a=geo(x0,y0),b=geo(x1,y1),c0=chipAt(x0,y0),rch=!!(c0&&g.ph!='A'&&!pend.sv&&!UI.bp&&c0.k!=g.srv),ov=$('#ov'),slop=ov?22/(Math.max(ov.getBoundingClientRect().width,ov.getBoundingClientRect().height)/20):.6,far=Math.hypot(x1-x0,y1-y0)>(rch?Math.max(.5,slop):1.2),o=opt();if(far)UI.bp=null;
 if(!far){const c=chipAt(x0,y0);
  if(UI.bp){const q=UI.bp;UI.bp=null;if(!c)msg='Bitte auf ein Trikot tippen.';else if(c.k!=q.k)msg='Das ist die andere Mannschaft.';else moveIn(g,q.k,q.n,c.n);save();render();return}
  if(c){if(pend.sv&&c.k!=pend.k)pend.rl=c.n;
   else if(pend.act=='A'&&pend.x&&c.k==pend.k)pend.pl=c.n;
   else if(pend.act=='A'&&pend.x){const front=c.z>=2&&c.z<=4;if(o.blk&&(front||!o.dig))pend.bl=pend.bl==c.n?0:c.n;else if(o.dig)pend.df=pend.df==c.n?0:c.n;else msg='Block/Abwehr bitte in den Einstellungen einschalten.'}
   else if(pend.act=='D'||pend.act=='B'){pend.k=c.k;pend.pl=c.n}
   else if(!pend.act&&!UI.tut)UI.pm={k:c.k,n:c.n};
   else msg='Bitte eine Linie ziehen, nicht nur tippen.'}
  else msg='Bitte eine Linie ziehen, nicht nur tippen.';
  render();return}
 if(rch){const c=c0;if(b.k!=c.k){msg='Trikot im eigenen Feld loslassen.';render();return}const cur=fm(g,c.k,c.z),t0=tc(x0,y0),t1=tc(x1,y1),sp=snapDL(cur[0]+t1.d-t0.d,cur[1]+t1.l-t0.l),tm=teamOf(g,c.k),q=rcv(g,c.k),pl=tm.players.find(p=>p.n==c.n),key=nkey(pl),v=[sp.d,sp.l];UI.rfl=null;
  if(hasNamePos(tm,q.m,q.r,key)){setNamePos(tm,q.m,q.r,key,v);msg='Position für '+(pl.name||'#'+pl.n)+' gespeichert, Läufer '+lno(q.r)+' ('+sp.lab+').'}
  else{const old=tm[rfKey(q.m)]&&tm[rfKey(q.m)][q.r]&&tm[rfKey(q.m)][q.r][c.z];setTeamPos(tm,q.m,q.r,c.z,v);
   if(pl)UI.rfl={t:tm.id,m:q.m,r:q.r,z:c.z,key,v,old,nm:pl.name||'#'+c.n};msg='Annahmeposition für '+tm.name+', Läufer '+lno(q.r)+(q.m=='62'?' (6-2)':'')+' gespeichert ('+sp.lab+').';if(UI.rfl)UI.rfl.txt=msg}
  save();render();return}
 if(g.ph!='A'){const s=g.srv;if(b.k==s){msg='Aufschlag: Linie ins gegnerische Feld ziehen.';render();return}
  const so=[(((s=='H')!=!!sw())!=!!FL())?.5:19.5,Math.min(10,Math.max(1,y0))],x=Object.assign(mkx(so,[x1,y1]),{ty:(o.ty&&UI.sty)||'F',fz:srvZone(so[0],so[1]),fs:''});
  if(b.out){snap(g);core(g,s,g.lu[s][1],'S','=',0,x,{aw:1});pend={};chkSet(g);msg='Aufschlag aus = Fehler';save();render();return}
  const rc=nearChip(opp(s),x1,y1,4);
  pend={act:'S',sv:1,k:s,pl:g.lu[s][1],rl:rc?rc.n:(g.lu[opp(s)][RZ[x.to]]||0),x,ln:[so[0],so[1],x1,y1]};render();return}
 if(a.k==b.k){msg='Angriff: Linie von der eigenen Seite ins gegnerische Feld ziehen.';render();return}
 /* direkt auf einer Spielerin begonnen: diese, sonst nach Startzone */const nc=nearChip(a.k,x0,y0,.7),lib=g.lib&&g.lib[a.k]&&g.lib[a.k].n,pl=nc&&nc.n!=lib?nc.n:attacker(g,a.k,a.z),x=Object.assign(mkx([x0,y0],[x1,y1]),{ty:(o.ty&&UI.aty)||'h'});
 if(b.out){snap(g);core(g,a.k,pl,'A','=',0,x,{e:1,aw:1});pend={};chkSet(g);msg='Angriff aus = Fehler'+(o.blk?'. War der Block dran? Rückgängig, Linie bis zum Netz, dann von dort ins Aus.':'');save();render();return}
 const zi=g.lu[a.k].indexOf(pl),role=g.lib&&g.lib[a.k]&&g.lib[a.k].n==pl?'L':roleAt(g,a.k,zi);
 const tp=o.set?(zi==1||zi>=5?'2':(role=='MB'?'1':'H')):'';
 pend={act:'A',k:a.k,pl,x,ln:[x0,y0,x1,y1],to:x.to,role,tp};render()}
/* Drehen oder Groessenaenderung: die Zeichenflaeche neu anpassen */
let _ovRz=0;window.addEventListener('resize',()=>{clearTimeout(_ovRz);_ovRz=setTimeout(()=>{if(tab=='live'&&!VIEW)bindOv();if(document.querySelector('canvas[data-s]'))heat()},200)});
function bindOv(){const c=$('#ov');if(!c)return;const R=c.getBoundingClientRect();const dpr=Math.max(1,Math.min(3,window.devicePixelRatio||1));c.width=Math.round(R.width*dpr);c.height=Math.round(R.height*dpr);const x=c.getContext('2d'),rot=!!c.dataset.rot;
 /* Gezeichnet wird immer im Querformat-Feld (20 x 11). Gedreht liegt dessen linke Seite unten, die Schrift bleibt aufrecht */
 const cw=rot?{width:R.height,height:R.width}:{width:R.width,height:R.height},f=cw.width/20,h=cw.height/11,M=e=>ovXY(c,e.clientX,e.clientY),
  turn=()=>rot?x.setTransform(0,-dpr,dpr,0,0,R.height*dpr):x.setTransform(dpr,0,0,dpr,0,0),scr=(X,Y)=>rot?[Y,R.height-X]:[X,Y],flat=()=>x.setTransform(dpr,0,0,dpr,0,0);turn();
 const L=(p,col,gh,ty,df)=>{x.clearRect(0,0,cw.width,cw.height);HNT(x,cw);
  if(gh){const q=pos(gh.k,gh.d,gh.l),rr=Math.min(f,h)*.75;x.save();x.strokeStyle='#003781';x.lineWidth=3;x.setLineDash([6,4]);x.beginPath();x.arc(q[0]*f,q[1]*h,rr,0,7);x.stroke();x.setLineDash([]);x.fillStyle='#003781';x.beginPath();x.arc(q[0]*f,q[1]*h,5,0,7);x.fill();
   flat();const c0=scr(q[0]*f,q[1]*h);x.font='700 '+Math.round(h*.6)+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';const tw=x.measureText(gh.lab).width+14;x.fillStyle='#003781';x.fillRect(c0[0]-tw/2,c0[1]-rr-h*.85,tw,h*.7);x.fillStyle='#fff';x.fillText(gh.lab,c0[0],c0[1]-rr-h*.3);x.restore();return}
  if(!p)return;
  if(df){DR(x,[p[0],p[1],df[0],df[1]],f,h,ty,1);DFL(x,df,f,h);return}
  DR(x,p,f,h,ty);
  const gg=G();if(gg&&gg.ph=='A'&&!pend.sv&&Math.hypot(p[2]-p[0],p[3]-p[1])>.6){const a=geo(p[0],p[1]),b=geo(p[2],p[3]),nc=nearChip(a.k,p[0],p[1],.7),n=pend.act=='A'?pend.pl:nc&&!(gg.lib&&gg.lib[a.k]&&gg.lib[a.k].n==nc.n)?nc.n:attacker(gg,a.k,a.z),
   tag=(t,px,py)=>{x.save();flat();x.font='700 '+Math.max(13,Math.round(h*.52))+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';const w=x.measureText(t).width+12,bh=Math.max(18,h*.68),at=scr(px*f,py*h),X=Math.min(R.width-w/2-2,Math.max(w/2+2,at[0])),Y=Math.max(bh/2+2,at[1]-h*.9);x.fillStyle='#0b1b2e';x.fillRect(X-w/2,Y-bh/2,w,bh);x.fillStyle='#fff';x.fillText(t,X,Y+1);x.restore()};
   if(a.k!=b.k){tag('aus '+a.z+szl(a.s)+(n?' · #'+n:''),p[0],p[1]);if(!b.out)tag(b.z+szl(b.s),p[2],p[3])}}};
 let s=null,dc=null,cc=null,bd=null,df=false,cur=null;const off=e=>{const r=c.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom},base=()=>L(pend.ln,(pend.x&&TYC[pend.x.ty])||'#fff',null,pend.act=='A'&&pend.x?pend.x.ty:'',pend.act=='A'&&pend.dl);base();
 c.onpointerdown=e=>{if(!penOk(e,cur))return;if(cur){dragEnd();base()}cur={id:e.pointerId,type:e.pointerType,t:Date.now()};c.setPointerCapture(e.pointerId);s=M(e);const g=G();dc=(g&&g.ph!='A'&&!pend.sv&&!UI.bp)?chipAt(s[0],s[1]):null;if(dc&&dc.k==g.srv)dc=null;cc=chipAt(s[0],s[1]);bd=null;
  /* Abpraller: am Netz stehen die Blockerinnen, der Strich darf sie nicht zur Bank ziehen */df=!!(g&&g.ph=='A'&&atBlock(s[0],s[1]));if(df)cc=null};
 c.onpointermove=e=>{if(!sameP(e,cur)||!s)return;const m=M(e);
  if(df){if(Math.hypot(m[0]-s[0],m[1]-s[1])>.3)L(pend.ln,(pend.x&&TYC[pend.x.ty])||'#fff',null,pend.x.ty,[s[0],s[1],m[0],m[1]]);return}
  if(cc&&off(e)){const d={t:'chip',k:cc.k,n:cc.n};if(dragHit(d,e.clientX,e.clientY)){bd=d;L(null,'');dragMove(d,e.clientX,e.clientY,e.pointerType=='touch');return}}
  if(bd){bd=null;dragEnd()}
  if(dc){if(geo(m[0],m[1]).k==dc.k){const gg=G(),cur=fm(gg,dc.k,dc.z),t0=tc(s[0],s[1]),t=tc(m[0],m[1]),sp=snapDL(cur[0]+t.d-t0.d,cur[1]+t.l-t0.l);L(null,'',{k:dc.k,d:sp.d,l:sp.l,lab:sp.lab})}else L(null,'')}else{const gg=G(),ty=gg&&gg.ph=='A'?(UI.aty||'h'):(UI.sty||'F');L([s[0],s[1],m[0],m[1]],TYC[ty],null,gg&&gg.ph=='A'?ty:'')}};
 c.onpointerup=e=>{if(!sameP(e,cur)||!s)return;cur=null;const m=M(e),o=s,q=cc&&off(e)?{t:'chip',k:cc.k,n:cc.n}:null,h=q&&dragHit(q,e.clientX,e.clientY);s=null;dc=null;cc=null;bd=null;dragEnd();
  /* Auf Touch folgt noch ein Klick an derselben Stelle: er darf in keinem neu geoeffneten Fenster landen */DRAG.eat=true;
  if(h){msg='';dragDrop(q,h);save();render();return}ovEnd(o[0],o[1],m[0],m[1])};c.onpointercancel=e=>{if(!sameP(e,cur))return;cur=null;s=null;dc=null;cc=null;bd=null;dragEnd();base()};}
