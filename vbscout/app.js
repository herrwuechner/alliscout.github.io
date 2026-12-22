
const $=s=>document.querySelector(s),KEY="vbscout1",AL={S:"Aufschlag",R:"Annahme",E:"Zuspiel",A:"Angriff",B:"Block",D:"Abwehr"};
const TABS=[["teams","1 Teams"],["setup","2 Spiel-Setup"],["live","3 Live"],["stats","4 Statistik"],["exp","5 Export"]];
const GRID={H:[5,4,6,3,1,2],A:[2,1,3,6,4,5]};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),opp=k=>k=="H"?"A":"H";
let S,tab="live",pend={},msg="",UI={stT:"A",stP:"",stK:"SA",ed:"",sub:0,cf:"",out:null,su:null};
let VIEW=false;let _idbT=0;
const IDB={open(){return new Promise((r,j)=>{const q=indexedDB.open('vbscout',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
 async set(v){try{const d=await this.open();d.transaction('kv','readwrite').objectStore('kv').put(v,'state')}catch(e){}},
 async get(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}};
const save=()=>{if(VIEW)return;let j='';try{j=JSON.stringify(S)}catch(e){return}
 try{localStorage.setItem(KEY,j)}catch(e){msg='Speicher voll oder gesperrt: bitte Spiel exportieren.'}
 clearTimeout(_idbT);_idbT=setTimeout(()=>IDB.set(j),250);
 if(window.SYNC)SYNC.push()};
const G=()=>S.games.find(g=>g.id===S.cur),T=id=>S.teams.find(t=>t.id===id);
const pn=(g,k,n)=>{const t=T(k=="H"?g.h:g.a),p=t&&t.players.find(p=>p.n==n);return p?p.name:""};
const pad=n=>String(n).padStart(2,"0");
const LZ={1:0,6:1,5:2,4:3,3:4,2:5},autoSt=(id,arr)=>{const t=T(id),p=arr.slice(1).find(n=>t&&t.players.some(x=>x.n==n&&x.pos=="S"));return p||arr[1]};
function mkGame(h,a,set,srv,lh,la,sh,sa){const st={H:lh.includes(sh)?sh:autoSt(h,lh),A:la.includes(sa)?sa:autoSt(a,la)};return{id:uid(),h,a,set,f:srv,ph:"S",st,lu:{H:lh,A:la},rot:{H:LZ[lh.indexOf(st.H)]||0,A:LZ[la.indexOf(st.A)]||0},sc:{H:0,A:0},srv,subs:{H:0,A:0},to:{H:0,A:0},ev:[],pts:[],hist:[]}}
function defLU(id){const ps=((T(id)||{}).players||[]).filter(p=>p.pos!="L").slice(0,6).map(p=>p.n);while(ps.length<6)ps.push(0);return[0,...ps]}
function seed(){
 const mk=(name,own,l)=>({id:uid(),name,own,players:l.map(p=>({n:p[0],name:p[1],pos:p[2]}))});
 const a=mk("Eigenes Team",1,[[1,"Anna","S"],[5,"Mia","AA"],[9,"Jana","MB"],[7,"Lea","AA"],[11,"Sara","MB"],[12,"Eva","D"],[3,"Lisa","L"],[14,"Nora","AA"]]);
 const b=mk("Gegner SV",0,[[2,"Klein","S"],[4,"Brandt","AA"],[6,"Vogel","MB"],[8,"Wolf","AA"],[10,"Keller","MB"],[13,"Roth","D"],[15,"Hahn","L"]]);
 S={teams:[a,b],games:[],cur:""};
 const g=mkGame(a.id,b.id,1,"H",[0,1,5,9,7,11,12],[0,2,4,6,8,10,13]);S.games.push(g);S.cur=g.id;demo(g);g.q=[];g.lib={};save()}
function demo(g){const R=()=>"#+!-="[Math.random()*5|0],Z=()=>1+(Math.random()*6|0),P=k=>g.lu[k][Z()];
 for(let i=0;i<16;i++){const s=g.srv,r=opp(s),b=g.sc.H+g.sc.A,pt=()=>g.sc.H+g.sc.A>b;
  rec(g,s,g.lu[s][1],"S",R(),Z());if(pt())continue;
  rec(g,r,P(r),"R","#+!-"[Math.random()*4|0],0);
  rec(g,r,P(r),"A",R(),Z());if(pt())continue;
  rec(g,s,P(s),"D","+!-"[Math.random()*3|0],0);
  rec(g,s,P(s),"A",R(),Z());if(pt())continue;
  award(g,Math.random()<.5?"H":"A")}
 g.hist=[]}
function snap(g){g.hist.push(JSON.stringify({lu:g.lu,rot:g.rot,sc:g.sc,srv:g.srv,subs:g.subs,to:g.to,ph:g.ph,ne:g.ev.length,np:g.pts.length}));if(g.hist.length>400)g.hist.shift()}
function undo(){const g=G();if(!g||!g.hist.length)return;const s=JSON.parse(g.hist.pop());Object.assign(g,{lu:s.lu,rot:s.rot,sc:s.sc,srv:s.srv,subs:s.subs,to:s.to,ph:s.ph,done:0});g.ev.length=s.ne;g.pts.length=s.np}
const rotate=a=>{const o=a.slice();o[1]=a[2];o[6]=a[1];o[5]=a[6];o[4]=a[5];o[3]=a[4];o[2]=a[3];return o};
function award(g,w){g.pts.push({w,s:g.srv,r:{...g.rot}});g.sc[w]++;if(w!=g.srv){g.lu[w]=rotate(g.lu[w]);g.rot[w]=(g.rot[w]+1)%6;g.srv=w}g.ph="S"}
function rec(g,k,pl,act,res,to,ns){if(!ns)snap(g);const z=g.lu[k].indexOf(pl);
 const e={t:Date.now(),k,pl,act,res,z:z>0?z:0,to:to||0,s:g.srv,r:g.rot[k],set:g.set};
 let w=null;if(ns);else if(res=="=")w=opp(k);else if(res=="#"&&"SAB".includes(act))w=k;
 if(w)e.pt=w;g.ev.push(e);if(w)award(g,w)}
const lab=(g,e)=>e.act=="P"?"Punkt "+(e.k=="H"?"Heim":"Gast"):`${e.k=="H"?"H":"G"} #${e.pl} ${pn(g,e.k,e.pl)} ${AL[e.act]} ${e.res}`;
/* ---------- Views ---------- */
function court(g,k){return`<div class="court">`+GRID[k].map(z=>{const n=g.lu[k][z],sel=pend.k==k&&pend.pl==n&&n;return`<button class="cell${sel?" sel":""}${g.srv==k&&z==1?" sv":""}" data-a="cell" data-k="${k}" data-z="${z}" data-n="${n}"><small>Z${z}${g.st&&g.st[k]==n?" ★":""}</small><b>${n||"–"}</b><span>${esc(pn(g,k,n))}</span></button>`}).join("")+"</div>"}
function subPanel(g){const o=k=>T(k=="H"?g.h:g.a).players.map(p=>`<option value="${k}:${p.n}">${k=="H"?"Heim":"Gast"} #${p.n} ${esc(p.name)} (${esc(p.pos)})</option>`).join("");
 return`<div class="ov"><div class="pnl"><h3>Wechsel / Libero</h3><label>Spieler rein<br><select id="sp">${o("H")}${o("A")}</select></label><label>Auf Zone<br><select id="sz">${[1,2,3,4,5,6].map(z=>`<option>${z}</option>`).join("")}</select></label><label><input type="checkbox" id="sl"> Libero-Wechsel (zählt nicht)</label><div class="row"><button data-a="subok" class="on">Übernehmen</button><button data-a="sub">Abbrechen</button></div></div></div>`}
function vLive(){const g=G();if(!g)return`<div class="pad">Kein Spiel aktiv. Starte eines im Tab „Spiel-Setup“.</div>`;
 const h=T(g.h),a=T(g.a),toB=k=>`<button data-a="to" data-v="${k}" ${g.to[k]>=2?"disabled":""}>Timeout ${g.to[k]}/2</button>`;
 const pt=pend.act?`${pend.act} ${pend.pl?"#"+pend.pl+" "+esc(pn(g,pend.k,pend.pl)):"(Spieler wählen)"}${pend.to?" → Ziel Z"+pend.to:""}`:(g.done?"Satz beendet":g.ph=="A"?"Angriff: Linie von der Angreiferin zum Ziel ziehen":"Aufschlag: Linie vom Aufschläger zur Annahme ziehen");
 return`<div class="live"><div class="sb"><div class="side">${esc(h.name)}<br>${toB("H")}</div><div class="sc">${g.sc.H}</div>
 <div class="mid1">Satz ${g.set}<br>Aufschlag: <b>${esc(g.srv=="H"?h.name:a.name)}</b> #${g.lu[g.srv][1]}<br>Wechsel ${g.subs.H}/6 · ${g.subs.A}/6<br>Läufer ${g.rot.H+1} : ${g.rot.A+1}</div><div class="sc">${g.sc.A}</div><div class="side">${esc(a.name)}<br>${toB("A")}</div></div>
 <div class="mid">${court(g,"H")}<div class="net"></div>${court(g,"A")}<canvas id="ov"></canvas></div>
 <div class="row6">${(UI.def?["B","D"]:["B"]).map(k=>`<button data-a="act" data-v="${k}" class="${pend.act==k?"on":""}"><b>${k}</b> ${AL[k]}</button>`).join("")}<button data-a="def" class="${UI.def?"on":""}">Abwehr erfassen: ${UI.def?"an":"aus"}</button>${g.ph!="A"?`<button data-a="sfault" class="bad">Aufschlagfehler</button>`:""}</div>
 <div class="rate">${[["#","Punkt"],["+","gut"],["!","mittel"],["-","schwach"],["=","Fehler"]].map(([r,l],i)=>`<button data-a="res" data-v="${r}" class="r${i}"><b>${r}</b> ${l}</button>`).join("")}</div>
 <div class="tools"><button data-a="undo" class="bad">↶ Rückgängig</button><button data-a="sub">⇄ Wechsel</button><button data-a="pt" data-v="H">+1 Heim</button><button data-a="pt" data-v="A">+1 Gast</button></div>
 <div class="tick"><i>${msg||(pend.sv?"Annahme bewerten (Ziel Z"+pend.to+")":pt)}</i>${g.ev.slice(-5).reverse().map(e=>`<span>${esc(lab(g,e))}</span>`).join("")}</div></div>${UI.sub?subPanel(g):""}`}
function vTeams(){const t=T(UI.ed)||S.teams[0];UI.ed=t?t.id:"";
 const pl=t?t.players.map((p,i)=>`<tr><td><input type="number" style="width:70px" data-f="pn" data-i="${i}" value="${esc(p.n)}"></td><td><input data-f="nm" data-i="${i}" value="${esc(p.name)}"></td><td><select data-f="ps" data-i="${i}">${[["S","Zuspiel S"],["AA","Außen AA"],["MB","Mittelblock MB"],["D","Diagonal D"],["L","Libero L"]].map(([v,l])=>`<option value="${v}" ${p.pos==v?"selected":""}>${l}</option>`).join("")}</select></td><td><button data-a="pdel" data-v="${i}" class="bad">✕</button></td></tr>`).join(""):"";
 return`<div class="pad"><div class="row"><select data-sel="ed">${S.teams.map(x=>`<option value="${x.id}" ${x.id==UI.ed?"selected":""}>${esc(x.name)}</option>`).join("")}</select><button data-a="tnew">+ Neues Team</button><button data-a="tdel" class="bad">${UI.cf=="tdel"?"Wirklich löschen?":"Team löschen"}</button></div>
 ${t?`<div class="row"><input data-f="tn" value="${esc(t.name)}"><label><input type="checkbox" data-f="to" ${t.own?"checked":""}> Eigenes Team</label></div><table><tr><th>Nr.</th><th>Name</th><th>Position</th><th></th></tr>${pl}</table><div class="row"><button data-a="padd">+ Spieler</button></div>`:""}
 <h3>Kader-Backup (JSON)</h3><div class="row"><button data-a="rexp">Alle Kader als JSON anzeigen</button><label class="msg">Datei importieren: <input type="file" id="imp" accept=".json,application/json"></label></div>
 <textarea id="jt" placeholder="JSON hier einfügen oder Export kopieren …">${esc(UI.rj||"")}</textarea><div class="row"><button data-a="rimp" class="on">Aus Text importieren</button><button data-a="rsv">Als Datei speichern</button><span class="msg">${esc(msg)}</span></div></div>`}
function vSetup(){const u=UI.su||(UI.su={h:S.teams[0].id,a:(S.teams[1]||S.teams[0]).id,set:1,srv:"H",lh:defLU(S.teams[0].id),la:defLU((S.teams[1]||S.teams[0]).id)});
 const tO=v=>S.teams.map(t=>`<option value="${t.id}" ${t.id==v?"selected":""}>${esc(t.name)}</option>`).join("");
 const lu=(k,t,arr)=>`<div><h4>${esc((T(t)||{}).name)}</h4>`+[1,2,3,4,5,6].map(z=>`<div class="row" style="margin:3px 0">Zone ${z} <select data-su="${k}.${z}"><option value="0">–</option>${((T(t)||{}).players||[]).map(p=>`<option value="${p.n}" ${arr[z]==p.n?"selected":""}>#${p.n} ${esc(p.name)} (${esc(p.pos)})</option>`).join("")}</select></div>`).join("")+"</div>";
 return`<div class="pad"><div class="row">Heim <select data-su="h">${tO(u.h)}</select> Gast <select data-su="a">${tO(u.a)}</select> Satz <select data-su="set">${[1,2,3,4,5].map(n=>`<option ${n==u.set?"selected":""}>${n}</option>`).join("")}</select> Aufschlag zuerst <select data-su="srv"><option value="H" ${u.srv=="H"?"selected":""}>Heim</option><option value="A" ${u.srv=="A"?"selected":""}>Gast</option></select></div>
 <div class="g2" style="grid-template-columns:1fr 1fr">${lu("lh",u.h,u.lh)}${lu("la",u.a,u.la)}</div><p class="msg">Libero-Einsatz und Wechsel später im Live-Tab über „Wechsel“.</p>
 <div class="row"><button data-a="start" class="on">Spiel starten</button><span class="msg">${esc(msg)}</span></div><h3>Bisherige Spiele</h3>`+S.games.map(g=>`<div class="row">${esc(T(g.h).name)} ${g.sc.H}:${g.sc.A} ${esc(T(g.a).name)} (Satz ${g.set}) <button data-a="open" data-v="${g.id}" class="${g.id==S.cur?"on":""}">Öffnen</button><button data-a="gdel" data-v="${g.id}" class="bad">${UI.cf=="gdel"+g.id?"Sicher?":"Löschen"}</button></div>`).join("")+"</div>"}
function sTable(g,k){const nums=[...new Set(g.ev.filter(x=>x.k==k&&x.pl).map(x=>x.pl))].sort((a,b)=>a-b);
 const p=(a,b)=>b?Math.round(a/b*100)+"%":"–";
 const row=(l,e)=>{const c=(a,r)=>e.filter(x=>x.act==a&&(!r||x.res==r)).length,sT=c("S"),sA=c("S","#"),sE=c("S","="),rT=c("R"),rP=c("R","#"),rG=c("R","+"),rE=c("R","="),aT=c("A"),aK=c("A","#"),aB=c("A","-"),aE=c("A","=");
  return`<tr><td>${l}</td><td>${sT}</td><td>${sA}</td><td>${sE}</td><td>${p(sA,sT)}</td><td>${p(sA-sE,sT)}</td><td>${rT}</td><td>${rP}</td><td>${rG}</td><td>${rE}</td><td>${p(rP+rG,rT)}</td><td>${p(rP,rT)}</td><td>${aT}</td><td>${aK}</td><td>${aB}</td><td>${aE}</td><td>${p(aK,aT)}</td><td>${p(aK-aE-aB,aT)}</td><td>${c("B","#")}</td><td>${c("B","+")}</td><td>${c("B","=")}</td></tr>`};
 const all=g.ev.filter(x=>x.k==k);
 return`<table><tr><th rowspan="2">Spieler</th><th colspan="5">Aufschlag</th><th colspan="6">Annahme</th><th colspan="6">Angriff</th><th colspan="3">Block</th></tr><tr><th>Ges</th><th>#</th><th>=</th><th>Ass%</th><th>Eff</th><th>Ges</th><th>#</th><th>+</th><th>=</th><th>Pos%</th><th>Perf%</th><th>Ges</th><th>#</th><th>Blk</th><th>=</th><th>Kill%</th><th>Eff</th><th>#</th><th>+</th><th>=</th></tr>`+nums.map(n=>row(`#${n} ${esc(pn(g,k,n))}`,all.filter(x=>x.pl==n))).join("")+row("<b>Team</b>",all)+"</table>"}
function soTable(g,k){const f=a=>{const w=a.filter(p=>p.w==k).length;return a.length?`${w}/${a.length} (${Math.round(w/a.length*100)}%)`:"–"};
 let h="<table><tr><th>Läufer</th><th>Sideout</th><th>Breakpoint</th></tr>";
 for(let r=0;r<6;r++)h+=`<tr><td>${r+1}</td><td>${f(g.pts.filter(p=>p.s!=k&&p.r[k]==r))}</td><td>${f(g.pts.filter(p=>p.s==k&&p.r[k]==r))}</td></tr>`;
 return h+`<tr><td><b>Gesamt</b></td><td>${f(g.pts.filter(p=>p.s!=k))}</td><td>${f(g.pts.filter(p=>p.s==k))}</td></tr></table>`}
function vStats(){const g=G();if(!g)return`<div class="pad">Kein Spiel aktiv.</div>`;const k=UI.stT,nums=[...new Set(g.ev.filter(x=>x.k==k&&x.pl).map(x=>x.pl))].sort((a,b)=>a-b);
 const b=(key,v,l)=>`<button data-a="set" data-key="${key}" data-v="${v}" class="${UI[key]==v?"on":""}">${l}</button>`;
 return`<div class="pad"><div class="row">${b("stT","H","Heim: "+esc(T(g.h).name))}${b("stT","A","Gast: "+esc(T(g.a).name))}${b("stK","S","Aufschlag")}${b("stK","A","Angriff")}${b("stK","SA","Beides")}<select data-sel="stP"><option value="">Alle Spieler</option>${nums.map(n=>`<option value="${n}" ${UI.stP==n?"selected":""}>#${n} ${esc(pn(g,k,n))}</option>`).join("")}</select></div>
 <div class="g2"><div><div class="sx">${sTable(g,k)}</div><h4>Sideout / Breakpoint je Läufer</h4>${soTable(g,k)}</div><div><canvas id="hc" width="640" height="320"></canvas><p style="color:var(--mu);font-size:12px">Pfeile: grün = Punkt, gelb = im Spiel, rot = Fehler. Heim links, Gast rechts. Ohne Zielzone nur ein Punkt am Startort.</p></div></div></div>`}
function heat(){const c=$("#hc");if(!c)return;const g=G(),k=UI.stT,x=c.getContext("2d"),W=c.width,H=c.height;x.clearRect(0,0,W,H);
 x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(4,4,W-8,H-8);x.beginPath();x.moveTo(W/2,4);x.lineTo(W/2,H-4);x.stroke();x.lineWidth=1;x.globalAlpha=.4;x.beginPath();x.moveTo(W/3,4);x.lineTo(W/3,H-4);x.moveTo(W*2/3,4);x.lineTo(W*2/3,H-4);x.stroke();x.globalAlpha=1;
 const M={5:[0,0],4:[1,0],6:[0,1],3:[1,1],1:[0,2],2:[1,2]},zc=(t,z)=>{const[cl,r]=M[z];let X=cl?W*5/12:W/6,Y=(r*2+1)/6*H;return t=="H"?[X,Y]:[W-X,H-Y]};
 x.fillStyle="#ffffff33";x.font="20px sans-serif";x.textAlign="center";for(const t of["H","A"])for(let z=1;z<=6;z++){const[a,b]=zc(t,z);x.fillText(z,a,b+7)}
 const col={"#":"#2ecc71","=":"#ff5c5c"};
 g.ev.filter(e=>e.k==k&&UI.stK.includes(e.act)&&e.act!="P"&&(!UI.stP||e.pl==UI.stP)&&e.z).forEach(e=>{const[a,b]=zc(k,e.z);x.strokeStyle=x.fillStyle=col[e.res]||"#f1c40f";x.lineWidth=2;
  x.beginPath();x.arc(a,b,4,0,7);x.fill();if(!e.to)return;const[c2,d]=zc(opp(k),e.to),an=Math.atan2(d-b,c2-a);
  x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke();x.beginPath();x.moveTo(c2,d);x.lineTo(c2-10*Math.cos(an-.4),d-10*Math.sin(an-.4));x.lineTo(c2-10*Math.cos(an+.4),d-10*Math.sin(an+.4));x.fill()})}
function csv(g){const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
 return["Satz;Zeit;Team;Nr;Name;Aktion;Bewertung;Startzone;Zielzone;Aufschlag;Laeufer"].concat(g.ev.map(e=>[e.set,new Date(e.t).toISOString(),e.k=="H"?T(g.h).name:T(g.a).name,e.pl,pn(g,e.k,e.pl),e.act=="P"?"Punkt":AL[e.act],e.res,e.z,e.to,e.s,e.r+1].map(q).join(";"))).join("\n")}
function dvw(g){const h=T(g.h),a=T(g.a),L=["[3DATAVOLLEYSCOUT]","FILEFORMAT: 2.0","GENERATOR-DAY: "+new Date().toISOString(),"[3MATCH]",new Date().toLocaleDateString("de")+";;;;","[3TEAMS]",`${h.id};${h.name};${g.sc.H};;`,`${a.id};${a.name};${g.sc.A};;`];
 [["H",h],["A",a]].forEach(([k,t])=>{L.push("[3PLAYERS-"+k+"]");t.players.forEach((p,i)=>L.push(`${k=="H"?0:1};${i+1};${p.n};;;;${p.name};;;${p.pos};;`))});
 L.push("[3SCOUT]","**"+g.set+"set");const sc={H:0,A:0};
 g.ev.forEach(e=>{if(e.act!="P")L.push(`${e.k=="H"?"*":"a"}${pad(e.pl)}${e.act}${e.res}`);if(e.pt){sc[e.pt]++;L.push(`${e.pt=="H"?"*":"a"}p${pad(sc.H)}:${pad(sc.A)}`)}});return L.join("\n")}
function rep(g){return`<h2>${esc(T(g.h).name)} ${g.sc.H} : ${g.sc.A} ${esc(T(g.a).name)} (Satz ${g.set})</h2>`+["H","A"].map(k=>`<h3>${esc(T(k=="H"?g.h:g.a).name)}</h3><div class="sx">${sTable(g,k)}</div>${soTable(g,k)}`).join("")}
function vExp(){const g=G(),o=UI.out;if(!g)return`<div class="pad">Kein Spiel aktiv.</div>`;
 return`<div class="pad"><div class="row np"><button data-a="csv">CSV-Rohdaten</button><button data-a="dvw">DVW (Data Volley)</button><button data-a="rjson">Kader JSON</button><button data-a="gjson">Spiel komplett (JSON)</button><button data-a="rep">Spielbericht</button></div>
 ${o&&o.name?`<div class="np"><div class="row"><b>${esc(o.name)}</b><button data-a="sv" class="on">Datei speichern</button><button data-a="cp">Kopieren</button><span class="msg">${esc(msg)}</span></div><textarea id="ot" readonly>${esc(o.txt)}</textarea></div>`:""}
 <div class="rep ${o&&o.kind=="rep"?"show":""}"><p class="np msg">Zum Speichern als PDF: Menü der Seite „Export → PDF“.</p>${o&&o.kind=="rep"?rep(g):""}</div></div>`}
function render(){$("#tabs").innerHTML=TABS.map(([k,l])=>`<button data-a="tab" data-v="${k}" class="${tab==k?"on":""}">${l}</button>`).join("");
 $("#tg").textContent=tab=="live"?"📊 Statistik":"🏐 Eingabe";const g=G();
 $("#v").innerHTML=VIEW?(g?vBoard(g)+vTick(g)+vStats():"<div class='pad'>Warte auf Daten vom Erfassungsger\u00e4t \u2026</div>"):({teams:vTeams,setup:vSetupX,live:vLive,stats:vStats,exp:vExp})[tab](); 
 if(VIEW){$("#tabs").innerHTML="";$("#tg").style.display="none"}else $("#tg").style.display=""
 if(tab=="stats"||VIEW)heat();if(tab=="live"&&!VIEW)bindOv();
}
/* ---------- Linien-Eingabe, Sätze, Setup, Sync ---------- */
function srvRec(g,rr){const s=pend.k,r=opp(s),sr={"#":"-","+":"!","!":"+","-":"+","=":"#"}[rr];rec(g,s,pend.pl,"S",sr,pend.to);rec(g,r,g.lu[r][pend.to]||0,"R",rr,0,1);if(sr!="#")g.ph="A"}
function chkSet(g){const m=Math.max(g.sc.H,g.sc.A),lim=g.set==5?15:25;if(m>=lim&&Math.abs(g.sc.H-g.sc.A)>=2){g.done=1;UI.su={h:g.h,a:g.a,set:Math.min(5,g.set+1),srv:g.f=="H"?"A":"H",lh:[0,0,0,0,0,0,0],la:[0,0,0,0,0,0,0],sh:0,sa:0};tab="setup";msg="Satz "+g.set+" beendet ("+g.sc.H+":"+g.sc.A+"). Aufstellung für den nächsten Satz setzen."}}
function place(key,n,z){const arr=UI.su[key];arr.forEach((v,i)=>{if(i&&v==n)arr[i]=0});arr[z]=n;UI.pk=null}
function ovEnd(a,b,far,ln){const g=G();if(!g||g.done)return;msg="";
 if(!far){if(a)act("cell",a);return}
 if(!a||!b||a.k==b.k){msg="Linie von einer Spielerin zum gegnerischen Feld ziehen.";render();return}
 if(g.ph!="A"){if(a.k!=g.srv){msg="Aufschlag: beim Aufschläger starten.";render();return}pend={act:"S",sv:1,k:a.k,pl:g.lu[a.k][1],to:+b.z,ln}}
 else pend={act:"A",k:a.k,pl:+a.n,to:+b.z,ln};render()}
function bindOv(){const c=$("#ov");if(!c)return;const R=c.getBoundingClientRect();c.width=R.width;c.height=R.height;const x=c.getContext("2d"),L=(p,col)=>{x.clearRect(0,0,c.width,c.height);if(!p)return;x.strokeStyle=col;x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[2],p[3]);x.stroke()};
 const cell=(px,py)=>{c.style.pointerEvents="none";const el=document.elementFromPoint(px,py);c.style.pointerEvents="";const b=el&&el.closest(".cell");return b?b.dataset:null};let s=null;L(pend.ln,pend.act=="S"?"#4da3ff":"#f1c40f");
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);s={x:e.clientX-R.left,y:e.clientY-R.top,c:cell(e.clientX,e.clientY)}};
 c.onpointermove=e=>{if(s)L([s.x,s.y,e.clientX-R.left,e.clientY-R.top],"#fff")};
 c.onpointerup=e=>{if(!s)return;const ln=[s.x,s.y,e.clientX-R.left,e.clientY-R.top],a=s.c,b=cell(e.clientX,e.clientY);s=null;ovEnd(a,b,Math.hypot(ln[2]-ln[0],ln[3]-ln[1])>40,ln)}}
const vBoard=g=>`<div class="sb" style="margin:8px"><div class="side">${esc(T(g.h).name)}</div><div class="sc">${g.sc.H}</div><div class="mid1">Satz ${g.set}<br>Läufer ${g.rot.H+1} : ${g.rot.A+1}</div><div class="sc">${g.sc.A}</div><div class="side">${esc(T(g.a).name)}</div></div>`;
const vTick=g=>`<div class="tick" style="flex-wrap:wrap;margin:0 8px">${g.ev.slice(-6).reverse().map(e=>`<span style="border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px">${new Date(e.t).toTimeString().slice(0,8)} ${esc(lab(g,e))}</span>`).join("")}</div>`;
function vSetup2(){const u=UI.su||(UI.su={h:S.teams[0].id,a:(S.teams[1]||S.teams[0]).id,set:1,srv:"H",lh:defLU(S.teams[0].id),la:defLU((S.teams[1]||S.teams[0]).id),sh:0,sa:0});
 const tO=v=>S.teams.map(t=>`<option value="${t.id}" ${t.id==v?"selected":""}>${esc(t.name)}</option>`).join("");
 const side=(k,id,key,sk)=>{const t=T(id)||{players:[]},arr=u[key];
  const slots=GRID[k].map(z=>{const n=arr[z],p=t.players.find(p=>p.n==n);return`<div class="cell slot" data-a="slot" data-key="${key}" data-z="${z}"><small>Zone ${z}</small>${n?`<b>${n} <span data-a="star" data-sk="${sk}" data-n="${n}">${u[sk]==n?"★":"☆"}</span></b><span>${esc(p?p.name:"")}</span>`:"<b>＋</b>"}</div>`}).join("");
  const bench=t.players.filter(p=>!arr.includes(p.n)).map(p=>`<button class="chip${UI.pk&&UI.pk.key==key&&UI.pk.n==p.n?" on":""}" draggable="true" data-a="pick" data-key="${key}" data-n="${p.n}">#${p.n} ${esc(p.name)} ${esc(p.pos)}</button>`).join("");
  return`<div><h4>${esc(t.name||"")}</h4><div class="court" style="grid-template-rows:repeat(3,72px);flex:none">${slots}</div><div>${bench}</div><div class="row"><input id="qn_${k}" type="number" placeholder="Nr" style="width:70px"><input id="qm_${k}" placeholder="Name"><button data-a="qadd" data-k="${k}">+ Spielerin</button></div></div>`};
 return`<div class="pad"><div class="row">Heim <select data-su="h">${tO(u.h)}</select> Gast <select data-su="a">${tO(u.a)}</select> Satz <select data-su="set">${[1,2,3,4,5].map(n=>`<option ${n==u.set?"selected":""}>${n}</option>`).join("")}</select> Aufschlag zuerst <select data-su="srv"><option value="H" ${u.srv=="H"?"selected":""}>Heim</option><option value="A" ${u.srv=="A"?"selected":""}>Gast</option></select></div>
 <p class="msg">${esc(msg)||"Spielerin antippen oder ziehen, dann Zone wählen. ☆ markiert die Zuspielerin (★), aus ihr folgen Läufer und Rotation. Zone ohne Auswahl antippen = leeren."}</p>
 <div class="g2" style="grid-template-columns:1fr 1fr">${side("H",u.h,"lh","sh")}${side("A",u.a,"la","sa")}</div>
 <div class="row"><button data-a="start" class="on">Satz ${u.set} starten</button></div><h3>Sätze</h3>`+S.games.map(g=>`<div class="row">Satz ${g.set}: ${esc(T(g.h).name)} ${g.sc.H}:${g.sc.A} ${esc(T(g.a).name)} <button data-a="open" data-v="${g.id}" class="${g.id==S.cur?"on":""}">Öffnen</button><button data-a="gdel" data-v="${g.id}" class="bad">${UI.cf=="gdel"+g.id?"Sicher?":"Löschen"}</button></div>`).join("")+"</div>"}
document.addEventListener("dragstart",e=>{const b=e.target.closest&&e.target.closest("[data-a=pick]");if(b)e.dataTransfer.setData("text",b.dataset.key+"|"+b.dataset.n)});
document.addEventListener("dragover",e=>{if(e.target.closest&&e.target.closest(".slot"))e.preventDefault()});
document.addEventListener("drop",e=>{const s=e.target.closest&&e.target.closest(".slot");if(!s)return;e.preventDefault();const[key,n]=e.dataTransfer.getData("text").split("|");if(key==s.dataset.key){place(key,+n,+s.dataset.z);save();render()}});
/* ---------- v3: Zonen 1-9 mit A-D, Linien-Eingabe ---------- */
const RZ={1:1,2:2,3:3,4:4,5:5,6:6,7:5,8:6,9:1},CM={4:[1.5,1.5],3:[1.5,4.5],2:[1.5,7.5],5:[7.5,1.5],6:[7.5,4.5],1:[7.5,7.5]},ZM={4:[0,0],3:[0,1],2:[0,2],7:[1,0],8:[1,1],9:[1,2],5:[2,0],6:[2,1],1:[2,2]},SO={A:[-.7,-.7],B:[-.7,.7],C:[.7,.7],D:[.7,-.7]},QC={'#':'#1e9e4a','+':'#7ab51d','!':'#e0a800','-':'#f07d1a','=':'#d62839'};
const sw=()=>{try{const g=G();return g&&g.sw?1:0}catch(e){return 0}},FL=()=>{try{return S&&S.fl?1:0}catch(e){return 0}},r2=v=>+v.toFixed(2),cn=(...v)=>(sw()!=FL()?v.map((c,i)=>(i%2?11:20)-c):v).map(r2);
const posC=(k,d,l)=>k=='H'?[10-d,1+l]:[10+d,10-l];
const pos=(k,d,l)=>{const q=posC((k=='H')!=!!sw()?'H':'A',d,l);return FL()?[20-q[0],11-q[1]]:q};
const zctr=(k,z,s,c)=>{const m=ZM[z]||[1,1],o=SO[s]||[0,0];return(c?posC:pos)(k,m[0]*3+1.5+o[0],m[1]*3+1.5+o[1])};
const geo=(x,y)=>{if(FL()){x=20-x;y=11-y}const cx=x-1,cy=y-1,lf=cx<9,k=(lf!=!!sw())?'H':'A',d=lf?9-cx:cx-9,l=lf?cy:9-cy,cl=v=>Math.min(8.99,Math.max(0,v)),dd=cl(d),ll=cl(l);return{k,out:d<0||d>9||l<0||l>9,z:[[4,3,2],[7,8,9],[5,6,1]][dd/3|0][ll/3|0],s:[['A','B'],['D','C']][dd%3>=1.5?1:0][ll%3>=1.5?1:0]}};
const mkx=(o,q)=>{const a=geo(o[0],o[1]),b=geo(q[0],q[1]);return{p:cn(o[0],o[1],q[0],q[1]),to:b.out?0:b.z,ts:b.out?'':b.s,ot:b.out?1:0,fz:a.z,fs:a.s}};
const COURTSVG=(()=>{let s=`<svg viewBox='0 0 20 11' preserveAspectRatio='none'><rect width='20' height='11' fill='#1d4577'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-opacity='.12' stroke-width='.04'>`;
 for(let i=1;i<12;i++)s+=`<path d='M${1+i*1.5} 1V10'/>`;for(let j=1;j<6;j++)s+=`<path d='M1 ${1+j*1.5}H19'/>`;
 s+=`</g><g stroke='#fff' stroke-opacity='.4' stroke-width='.06'><path d='M4 1V10M16 1V10M1 4H19M1 7H19'/></g><g stroke='#fff' stroke-width='.1'><path d='M7 1V10M13 1V10' stroke-opacity='.9' stroke-dasharray='.3 .2'/><path d='M1 1H19V10H1Z' fill='none'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.22'/><g fill='#fff' fill-opacity='.18' font-size='1.5' text-anchor='middle' dominant-baseline='central'>`;
 for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');s+=`<text x='${p[0]}' y='${p[1]}'>${z}</text>`}
 return s+'</g></svg>'})();
function rec(g,k,pl,act,res,to,ns,x){if(!ns)snap(g);const z=g.lu[k].indexOf(pl);const e={t:Date.now(),k,pl,act,res,z:z>0?z:0,to:to||0,s:g.srv,r:g.rot[k],set:g.set};if(x)Object.assign(e,x);if(act=='A'&&!ns&&g.st&&g.st[k]&&g.st[k]!=pl&&g.lu[k].includes(g.st[k]))g.ev.push({t:e.t,k,pl:g.st[k],act:'E',res:'',z:g.lu[k].indexOf(g.st[k]),to:0,s:g.srv,r:g.rot[k],set:g.set});let w=null;if(ns);else if(res=='=')w=opp(k);else if(res=='#'&&'SAB'.includes(act))w=k;if(w)e.pt=w;g.ev.push(e);if(w)award(g,w)}
function srvRec(g,rr){const s=pend.k,r=opp(s),x=pend.x,sr={'#':'-','+':'!','!':'+','-':'+','=':'#'}[rr];rec(g,s,pend.pl,'S',sr,x.to,0,x);rec(g,r,pend.rl||g.lu[r][RZ[x.to]]||0,'R',rr,0,1,{to:x.to,ts:x.ts});if(sr!='#'){g.ph='A';g.rc=r}}
function demo(g){const R=()=>'#+!-='[Math.random()*5|0],P=k=>g.lu[k][1+(Math.random()*6|0)],tg=k=>pos(k,Math.random()*9.6-.3,Math.random()*9.6-.3);
 for(let i=0;i<16;i++){const s=g.srv,r=opp(s),b=g.sc.H+g.sc.A,pt=()=>g.sc.H+g.sc.A>b,at=k=>mkx(pos(k,.3+Math.random()*3,Math.random()*9),tg(opp(k)));
  let x=mkx(pos(s,9.5,Math.random()*9),tg(r));rec(g,s,g.lu[s][1],'S',R(),0,0,x);if(pt())continue;
  rec(g,r,P(r),'R','#+!-'[Math.random()*4|0],0,1,{to:x.to,ts:x.ts});
  rec(g,r,P(r),'A',R(),0,0,at(r));if(pt())continue;rec(g,s,P(s),'A',R(),0,0,at(s));if(pt())continue;award(g,Math.random()<.5?'H':'A')}
 g.hist=[]}
function stepOf(g){if(g.done)return 4;if(pend.sv)return 1;if(pend.act=='A'&&pend.x)return 3;if(pend.act=='B'||pend.act=='D')return 5;return g.ph=='A'?2:0}
function chips(g){let h='';for(const k of['H','A'])for(let z=1;z<=6;z++){const n=g.lu[k][z],m=CM[z],p=pos(k,m[0],m[1]);h+=`<div class='pc ${k}${g.srv==k&&z==1?' sv':''}${pend.k==k&&pend.pl==n&&n?' sel':''}' style='left:${p[0]*5}%;top:${p[1]/11*100}%'><b>${n||'–'}${g.st&&g.st[k]==n?'★':''}</b><i>${esc(pn(g,k,n))}</i></div>`}return h}
function vLive(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv. Starte eines im Tab „Spiel-Setup“.</div>`;
 const h=T(g.h),a=T(g.a),st=stepOf(g),x=pend.x,att=st==3||st==5,on=!!(st==1||(att&&pend.pl)),sv=g.srv,nm=(k,n)=>`<b>#${n} ${esc(pn(g,k,n))}</b>`,
 lb=st==1?['perfekt','gut','mittel','schwach','Fehler = Ass']:att?['Punkt','gut','im Spiel','geblockt / abgewehrt','Fehler']:['','','','',''],
 tx=st==0?`Linie vom Aufschläger ${nm(sv,g.lu[sv][1])} ins gegnerische Feld ziehen. Der Start rastet an der Grundlinie ein.`:st==1?`Aufschlag auf ${x.to}${x.ts}. Annahme von ${nm(opp(pend.k),pend.rl)} bewerten. Andere Spielerin: Nummer auf dem Feld antippen.`:st==2?'Angriff: Linie von der Angreiferin zum Ziel ziehen. Start im Feld, die Spielerin wird erkannt.':st==3?`Angriff ${nm(pend.k,pend.pl)} (${pend.role||'?'}) aus ${x.fz}${x.fs} nach ${x.to}${x.ts}.${UI.def?' Verteidigerin antippen (optional).':' Angreiferin ggf. per Antippen umwählen.'} Wirkung bewerten.`:st==5?`${AL[pend.act]}: Spielerin im Feld antippen${pend.pl?' (#'+pend.pl+')':''}, dann bewerten.`:'Satz beendet.',
 toB=k=>`<button data-a='to' data-v='${k}' ${g.to[k]>=2?'disabled':''}>TO ${k=='H'?'H':'G'} ${g.to[k]}/2</button>`;
 return`<div class='live'><div class='sb2'><div class='side'>${esc(h.name)}</div><div class='sc'>${g.sc.H}</div><div class='mid1'>Satz ${g.set} · Läufer ${g.rot.H+1}:${g.rot.A+1}<br>${BALL} Aufschlag: <b>${esc(sv=='H'?h.name:a.name)}</b></div><div class='sc'>${g.sc.A}</div><div class='side'>${esc(a.name)}</div></div>
 <div class='stage'>${bench(g,sw()!=FL()?'A':'H')}<div class='ct'>${courtSvg()}${chips(g)}<div class='tl l'>${esc((sw()!=FL()?a:h).name)} · L${g.rot[sw()!=FL()?'A':'H']+1}</div><div class='tl r'>${esc((sw()!=FL()?h:a).name)} · L${g.rot[sw()!=FL()?'H':'A']+1}</div><canvas id='ov'></canvas></div>${bench(g,sw()!=FL()?'H':'A')}</div>
 <div class='guide s${st}'>${[['S','Aufschlag'],['R','Annahme'],['A','Angriff'],['#','Wirkung']].map((t,i)=>`<u class='${i==st?'on':''}'><b>${t[0]}</b>${t[1]}</u>`).join('')}<span>${msg||g.hint||tx}</span></div>
 <div class='rate2${on?'':' off'}'>${['#','+','!','-','='].map((r,i)=>`<button class='q${i}' data-a='res' data-v='${r}' ${on?'':'disabled'}><b>${r}</b>${lb[i]}</button>`).join('')}</div>
 <div class='tools2'><button class='und' data-a='undo'>↶ Rückgängig</button><button data-a='act' data-v='B' class='${pend.act=='B'?'on':''}'>Block</button>${UI.def?`<button data-a='act' data-v='D' class='${pend.act=='D'?'on':''}'>Abwehr</button>`:''}<button data-a='def' class='${UI.def?'on':''}'>Abwehr erfassen: ${UI.def?'an':'aus'}</button>${st==0?`<button data-a='sfault' class='bad'>Aufschlagfehler</button>`:''}${toB('H')}${toB('A')}<button data-a='sub'>⇄ Wechsel ${g.subs.H}/${g.subs.A}</button><button data-a='pt' data-v='H'>+1 H</button><button data-a='pt' data-v='A'>+1 G</button></div>
 <div class='tick'>${g.ev.slice(-6).reverse().map(e=>`<span style='border-left:5px solid ${QC[e.res]||'#9aa'};padding-left:4px'>${new Date(e.t).toTimeString().slice(0,8)} ${esc(lab(g,e))}</span>`).join('')}</div></div>${UI.sub?subPanel(g):''}${g.q&&g.q.length?qPanel(g):''}`}
function ovEnd(x0,y0,x1,y1){const g=G();if(!g||g.done)return;msg='';const a=geo(x0,y0),b=geo(x1,y1),far=Math.hypot(x1-x0,y1-y0)>1.2;
 if(!far){if(UI.bp){const b=UI.bp;UI.bp=null;subDrop(b.k,b.n,a);return}const c=chipAt(x0,y0);if(c){if(pend.sv&&c.k!=pend.k)pend.rl=c.n;else if(pend.x&&!pend.sv&&UI.def&&c.k!=pend.k)pend.df=c.n;else if(pend.act=='A'&&pend.x&&c.k==pend.k)pend.pl=c.n;else if(pend.act=='B'||pend.act=='D'){pend.k=c.k;pend.pl=c.n}else msg='Bitte eine Linie ziehen, nicht nur tippen.'}else msg='Bitte eine Linie ziehen, nicht nur tippen.';render();return}
 {const c=chipAt(x0,y0);if(c&&g.ph!='A'&&!pend.sv&&c.k!=g.srv&&b.k==c.k){const t=tc(x1,y1),key=c.k+g.rot[c.k];g.rf=g.rf||{};g.rf[key]=Object.assign({},g.rf[key],{[c.z]:[Math.min(9,Math.max(.5,t.d)),Math.min(8.5,Math.max(.5,t.l))]});msg='Annahmeposition gespeichert (L'+(g.rot[c.k]+1)+').';render();return}}
 if(g.ph!='A'){const s=g.srv;if(b.k==s){msg='Aufschlag: Linie ins gegnerische Feld ziehen.';render();return}
  const so=[(((s=='H')!=!!sw())!=!!FL())?.5:19.5,Math.min(10,Math.max(1,y0))],x=mkx(so,[x1,y1]);
  if(b.out){rec(g,s,g.lu[s][1],'S','=',0,0,x);pend={};chkSet(g);msg='Aufschlag aus = Fehler';save();render();return}
  pend={act:'S',sv:1,k:s,pl:g.lu[s][1],rl:g.lu[opp(s)][RZ[x.to]]||0,x,ln:[so[0],so[1],x1,y1]};render();return}
 if(a.k==b.k){msg='Angriff: Linie von der eigenen Seite ins gegnerische Feld ziehen.';render();return}
 const pl=attacker(g,a.k,a.z),x=mkx([x0,y0],[x1,y1]);
 if(b.out){rec(g,a.k,pl,'A','=',0,0,x);pend={};chkSet(g);msg='Angriff aus = Fehler';save();render();return}
 pend={act:'A',k:a.k,pl,x,ln:[x0,y0,x1,y1],to:x.to,role:roleAt(g,a.k,g.lu[a.k].indexOf(pl))};render()}
function bindOv(){const c=$('#ov');if(!c)return;const R=c.getBoundingClientRect();c.width=R.width;c.height=R.height;const x=c.getContext('2d'),M=e=>[(e.clientX-R.left)/R.width*20,(e.clientY-R.top)/R.height*11],
 L=(p,col)=>{x.clearRect(0,0,c.width,c.height);HNT(x,c);if(!p)return;const f=c.width/20,h=c.height/11;x.strokeStyle=x.fillStyle=col;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(p[0]*f,p[1]*h);x.lineTo(p[2]*f,p[3]*h);x.stroke();x.beginPath();x.arc(p[2]*f,p[3]*h,9,0,7);x.fill()};
 let s=null;L(pend.ln,'#fff');
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);s=M(e)};
 c.onpointermove=e=>{if(s){const m=M(e);L([s[0],s[1],m[0],m[1]],'#ffffffcc')}};
 c.onpointerup=e=>{if(!s)return;const m=M(e),o=s;s=null;ovEnd(o[0],o[1],m[0],m[1])};c.onpointercancel=()=>{s=null};c.ondragover=e=>e.preventDefault();c.ondrop=e=>{e.preventDefault();const t=e.dataTransfer.getData('text').split('|');if(t[0]=='bench')subDrop(t[1],+t[2],geo((e.clientX-R.left)/R.width*20,(e.clientY-R.top)/R.height*11))}}
function zTables(g,k){const ev=g.ev.filter(e=>e.k==k&&UI.stK.includes(e.act)&&(!UI.stP||e.pl==UI.stP)),c=(a,r)=>a.filter(e=>e.res==r).length,pc=(a,n)=>n?Math.round(a/n*100)+'%':'–';
 let t=`<h4>Ziel (wohin): Zone 1–9, Unterfelder A–D</h4><table><tr><th>Zone</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Σ</th><th>#</th><th>=</th><th>#%</th></tr>`;
 for(let z=1;z<=9;z++){const a=ev.filter(e=>e.to==z);t+=`<tr><td>${z}</td>`+['A','B','C','D'].map(s=>`<td>${a.filter(e=>e.ts==s).length}</td>`).join('')+`<td>${a.length}</td><td>${c(a,'#')}</td><td>${c(a,'=')}</td><td>${pc(c(a,'#'),a.length)}</td></tr>`}
 const o=ev.filter(e=>e.ot);t+=`<tr><td>aus</td><td colspan='4'></td><td>${o.length}</td><td>${c(o,'#')}</td><td>${c(o,'=')}</td><td></td></tr></table><h4>Angriff: Startzone (von wo)</h4><table><tr><th>Zone</th><th>Σ</th><th>#</th><th>=</th><th>#%</th></tr>`;
 for(let z=1;z<=9;z++){const a=ev.filter(e=>e.act=='A'&&(e.fz||e.z)==z);if(a.length)t+=`<tr><td>${z}</td><td>${a.length}</td><td>${c(a,'#')}</td><td>${c(a,'=')}</td><td>${pc(c(a,'#'),a.length)}</td></tr>`}
 return t+'</table>'}
function vStats(){const g=G();if(!g)return`<div class='pad'>Kein Spiel aktiv.</div>`;const k=UI.stT,nums=[...new Set(g.ev.filter(x=>x.k==k&&x.pl).map(x=>x.pl))].sort((a,b)=>a-b);
 const b=(key,v,l)=>`<button data-a='set' data-key='${key}' data-v='${v}' class='${UI[key]==v?'on':''}'>${l}</button>`;
 return`<div class='pad'><div class='row'>${b('stT','H','Heim: '+esc(T(g.h).name))}${b('stT','A','Gast: '+esc(T(g.a).name))}${b('stK','S','Aufschlag')}${b('stK','A','Angriff')}${b('stK','SA','Beides')}<select data-sel='stP'><option value=''>Alle Spieler</option>${nums.map(n=>`<option value='${n}' ${UI.stP==n?'selected':''}>#${n} ${esc(pn(g,k,n))}</option>`).join('')}</select></div>
 <div class='g2'><div><div class='sx'>${sTable(g,k)}</div><h4>Sideout / Breakpoint je Läufer</h4>${soTable(g,k)}</div><div><canvas id='hc' width='800' height='440'></canvas><p style='font-size:12px;color:var(--mu)'>Pfeilfarbe = Qualität: <b style='color:#2ecc71'>#</b> <b style='color:#9be15d'>+</b> <b style='color:#f1c40f'>!</b> <b style='color:#ff9f43'>-</b> <b style='color:#ff5c5c'>=</b>. Unterfelder A–D im Uhrzeigersinn, A = vorne links (vom Netz aus gesehen).</p>${zTables(g,k)}</div></div></div>`}
function heat(){const c=$('#hc');if(!c)return;const g=G(),k=UI.stT,x=c.getContext('2d'),W=c.width,H=c.height,f=W/20,h=H/11;
 x.fillStyle='#1a2432';x.fillRect(0,0,W,H);x.fillStyle='#22506b';x.fillRect(f,h,18*f,9*h);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(f,h,18*f,9*h);x.beginPath();x.moveTo(10*f,h);x.lineTo(10*f,10*h);x.stroke();
 x.globalAlpha=.35;x.lineWidth=1;x.beginPath();[4,7,13,16].forEach(v=>{x.moveTo(v*f,h);x.lineTo(v*f,10*h)});[4,7].forEach(v=>{x.moveTo(f,v*h);x.lineTo(19*f,v*h)});x.stroke();x.globalAlpha=1;
 x.fillStyle='#ffffff30';x.font=Math.round(h*1.1)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');x.fillText(z,p[0]*f,p[1]*h)}
 g.ev.filter(e=>e.k==k&&UI.stK.includes(e.act)&&(!UI.stP||e.pl==UI.stP)).forEach(e=>{const tz=e.to?zctr(opp(k),e.to,e.ts):[null,null],q=e.p||[...(e.act=='S'?pos(k,9.8,7.5):zctr(k,e.z||1,'')),...tz];
  x.strokeStyle=x.fillStyle=QC[e.res]||'#fff';x.lineWidth=2.5;x.beginPath();x.arc(q[0]*f,q[1]*h,4,0,7);x.fill();if(q[2]==null)return;
  const an=Math.atan2((q[3]-q[1])*h,(q[2]-q[0])*f),ex=q[2]*f,ey=q[3]*h;x.beginPath();x.moveTo(q[0]*f,q[1]*h);x.lineTo(ex,ey);x.stroke();x.beginPath();x.moveTo(ex,ey);x.lineTo(ex-11*Math.cos(an-.4),ey-11*Math.sin(an-.4));x.lineTo(ex-11*Math.cos(an+.4),ey-11*Math.sin(an+.4));x.fill()})}
/* ---------- v4: Regeln, Libero, Seitenwechsel, Gesamtstatistik ---------- */
const roleAt=(g,k,z)=>{const sz=g.lu[k].indexOf(g.st&&g.st[k]);return sz<1?'':['S','AA','MB','D','AA','MB'][((z-sz)%6+6)%6]};
function attacker(g,k,z){const at=(r,fr)=>{for(let q=1;q<=6;q++)if(roleAt(g,k,q)==r&&(q>=2&&q<=4)==fr)return g.lu[k][q];return 0},v={4:()=>at('AA',1),3:()=>at('MB',1),2:()=>at('D',1)||at('S',1),9:()=>at('D',0),1:()=>at('D',0),8:()=>at('AA',0),7:()=>at('AA',0),6:()=>at('AA',0),5:()=>at('AA',0)}[z];return(v&&v())||g.lu[k][RZ[z]]||0}
const startLU=g=>g.hist&&g.hist[0]?JSON.parse(g.hist[0]).lu:g.lu;
const libOf=(g,k)=>{const p=T(k=='H'?g.h:g.a).players.find(p=>p.pos=='L'&&!g.lu[k].includes(p.n));return p?p.n:0};
function libQ(g,lo,wi){const q=[],lb=g.lib||(g.lib={}),b=lb[wi];if(b&&g.lu[wi][4]==b.n)q.push({t:'out',k:wi,n:b.n,mb:b.mb});const z=g.lu[lo][1];if(!lb[lo]&&roleAt(g,lo,1)=='MB'){const l=libOf(g,lo);if(l)q.push({t:'in',k:lo,n:l,mb:z})}return q}
function award(g,w){g.hint='';const L=g.srv;g.pts.push({w,s:g.srv,r:{...g.rot}});g.sc[w]++;let q=[];if(w!=g.srv){g.lu[w]=rotate(g.lu[w]);g.rot[w]=(g.rot[w]+1)%6;g.srv=w;q=libQ(g,L,w)}
 if(g.set==5&&!g.sd&&g.sc[w]>=8){g.sd=1;q.push({t:'side',k:'H'})}if(q.length)g.q=(g.q||[]).concat(q);g.ph='S'}
function snap(g){g.hist.push(JSON.stringify({lu:g.lu,rot:g.rot,sc:g.sc,srv:g.srv,subs:g.subs,to:g.to,ph:g.ph,lib:g.lib||{},sw:g.sw||0,ne:g.ev.length,np:g.pts.length}));if(g.hist.length>400)g.hist.shift()}
function undo(){const g=G();if(!g||!g.hist.length)return;const s=JSON.parse(g.hist.pop());Object.assign(g,{lu:s.lu,rot:s.rot,sc:s.sc,srv:s.srv,subs:s.subs,to:s.to,ph:s.ph,lib:s.lib,sw:s.sw,done:0,q:[],hint:''});if(g.set==5&&Math.max(g.sc.H,g.sc.A)<8)g.sd=0;g.ev.length=s.ne;g.pts.length=s.np}
function qAns(g,v){const q=(g.q||[]).shift();if(!q||v!='1')return;snap(g);const lb=g.lib||(g.lib={});
 if(q.t=='in'){const i=g.lu[q.k].indexOf(q.mb);if(i>0){g.lu[q.k][i]=q.n;lb[q.k]={n:q.n,mb:q.mb}}}
 else if(q.t=='out'){const i=g.lu[q.k].indexOf(q.n);if(i>0)g.lu[q.k][i]=q.mb;delete lb[q.k]}
 else if(q.t=='side'){g.sw=g.sw?0:1;pend={}}}
function qPanel(g){const q=g.q[0],tn=esc(T(q.k=='H'?g.h:g.a).name),nm=n=>'#'+n+' '+esc(pn(g,q.k,n));
 const tx=q.t=='in'?`${tn} hat nach dem Aufschlag der Mittelblockerin ${nm(q.mb)} das Aufschlagrecht verloren. Libero ${nm(q.n)} für sie einwechseln?`:q.t=='out'?`Libero ${nm(q.n)} würde nach vorne rotieren (Zone 4). Mittelblockerin ${nm(q.mb)} wieder einwechseln?`:'Fünfter Satz: Eine Mannschaft hat 8 Punkte. Seiten jetzt wechseln?';
 return`<div class='ov'><div class='pnl' style='max-width:420px'><h3>${q.t=='side'?'Seitenwechsel':'Liberowechsel'}</h3><div>${tx}</div><div class='row'><button class='on' data-a='qa' data-v='1'>Ja</button><button data-a='qa' data-v='0'>Nein</button></div></div></div>`}
function chkSet(g){const m=Math.max(g.sc.H,g.sc.A),lim=g.set==5?15:25;if(m>=lim&&Math.abs(g.sc.H-g.sc.A)>=2){g.done=1;g.q=[];pend={};const s=startLU(g);UI.su={h:g.h,a:g.a,set:Math.min(5,g.set+1),srv:g.f=='H'?'A':'H',lh:s.H.slice(),la:s.A.slice(),sh:g.st.H,sa:g.st.A,sw:g.sw?0:1,m:g.m||g.id};tab='setup';msg='Satz '+g.set+' beendet ('+g.sc.H+':'+g.sc.A+'). Startaufstellung des letzten Satzes ist vorbelegt, Seiten sind getauscht.'}}
function courtSvg(){let s=COURTSVG.slice(0,COURTSVG.indexOf(`<g fill='#fff' fill-opacity='.18'`))+`<g fill='#fff' fill-opacity='.18' font-size='1.5' text-anchor='middle' dominant-baseline='central'>`;for(const t of['H','A'])for(let z=1;z<=9;z++){const p=zctr(t,z,'');s+=`<text x='${p[0]}' y='${p[1]}'>${z}</text>`}return s+'</g></svg>'}
function chips(g){let h='';for(const k of['H','A'])for(let z=1;z<=6;z++){const n=g.lu[k][z],m=CM[z],p=pos(k,m[0],m[1]),r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':roleAt(g,k,z);h+=`<div class='pc ${k}${g.srv==k&&z==1?' sv':''}${pend.k==k&&pend.pl==n&&n?' sel':''}' style='left:${p[0]*5}%;top:${p[1]/11*100}%'><b>${n||'–'}${g.st&&g.st[k]==n?'★':''}</b><i>${r} ${esc(pn(g,k,n))}</i>${g.srv==k&&z==1?BALL:''}</div>`}return h}
function aggG(g){const gs=S.games.filter(x=>(x.m||x.id)==(g.m||g.id));return{...g,ev:gs.flatMap(x=>x.ev),pts:gs.flatMap(x=>x.pts),sc:{H:gs.reduce((a,x)=>a+x.sc.H,0),A:gs.reduce((a,x)=>a+x.sc.A,0)},ns:gs.length}}
function vSetupX(){if(S.teams.length<2)return`<div class='pad'>Lege zuerst zwei Teams an (Tab 1) oder importiere eine Testdatei.</div>`;const h=vSetup2(),u=UI.su;return h.replace('<div class="pad">',`<div class="pad"><div class='row'><button data-a='swap' class='${u.sw?'on':''}'>⇄ Seiten tauschen: ${u.sw?'ja (Heim rechts)':'nein (Heim links)'}</button><button data-a='flip' class='${S.fl?'on':''}'>⟲ Ansicht drehen (Bank gegenüber)</button></div>`)}
function vStats(){const g0=G();if(!g0)return`<div class='pad'>Kein Spiel aktiv.</div>`;const g=aggG(g0),k=UI.stT;
 const b=(key,v,l)=>`<button data-a='set' data-key='${key}' data-v='${v}' class='${UI[key]==v?'on':''}'>${l}</button>`,
 rows=act=>[...new Set(g.ev.filter(e=>e.k==k&&e.act==act&&e.pl).map(e=>e.pl))].map(n=>{const a=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n),h=a.filter(e=>e.res=='#').length,f=a.filter(e=>e.res=='=').length,bl=act=='A'?a.filter(e=>e.res=='-').length:0;return{n,t:a.length,q:h/a.length,ef:(h-f-bl)/a.length}}).sort((x,y)=>y.q-x.q||y.t-x.t),
 card=(act,r)=>`<div class='hc'><div class='hh'><b>#${r.n} ${esc(pn(g,k,r.n))}</b><span>${r.t}× · ${act=='A'?'Kill':'Ass'} ${Math.round(r.q*100)}% · Eff ${Math.round(r.ef*100)}%</span></div><canvas data-p='${r.n}' data-s='${act}' width='280' height='154'></canvas></div>`;
 return`<div class='pad'><div class='row'>${b('stT','H','Heim: '+esc(T(g.h).name))}${b('stT','A','Gast: '+esc(T(g.a).name))}<span class='msg'>Gesamtspiel: ${g.ns} Satz/Sätze, ${g.sc.H}:${g.sc.A} Punkte</span></div>
 <div class='g2' style='grid-template-columns:1fr 1fr'><div><h4>Angriff, beste Quote zuerst</h4><div class='hg'>${rows('A').map(r=>card('A',r)).join('')}</div></div><div><h4>Aufschlag, beste Quote zuerst</h4><div class='hg'>${rows('S').map(r=>card('S',r)).join('')}</div></div></div>
 <p style='font-size:12px;color:var(--mu)'>Pfeilfarbe = Qualität: <b style='color:#2ecc71'>#</b> <b style='color:#9be15d'>+</b> <b style='color:#f1c40f'>!</b> <b style='color:#ff9f43'>-</b> <b style='color:#ff5c5c'>=</b>. Quote = Ass bzw. Kill in %, Eff = (# − Fehler − geblockt) / Ges.</p>
 <div class='g2'><div class='sx'>${sTable(g,k)}</div><div><h4>Sideout / Breakpoint je Läufer</h4>${soTable(g,k)}<div class='row'>${b('stK','S','Aufschlag')}${b('stK','A','Angriff')}${b('stK','SA','Beides')}</div>${zTables(g,k)}</div></div></div>`}
function heat(){const g0=G();if(!g0)return;const g=aggG(g0),k=UI.stT;document.querySelectorAll('canvas[data-s]').forEach(c=>{const act=c.dataset.s,n=+c.dataset.p,x=c.getContext('2d'),W=c.width,H=c.height,f=W/20,h=H/11;
 x.fillStyle='#1d4577';x.fillRect(0,0,W,H);x.fillStyle='#8cc4ea';x.fillRect(f,h,18*f,9*h);x.fillStyle='#b4dbf5';x.fillRect(7*f,h,6*f,9*h);x.strokeStyle='#fff';x.lineWidth=1.5;x.strokeRect(f,h,18*f,9*h);x.beginPath();x.moveTo(10*f,h);x.lineTo(10*f,10*h);x.stroke();
 x.globalAlpha=.3;x.lineWidth=1;x.beginPath();[4,7,13,16].forEach(v=>{x.moveTo(v*f,h);x.lineTo(v*f,10*h)});[4,7].forEach(v=>{x.moveTo(f,v*h);x.lineTo(19*f,v*h)});x.stroke();x.globalAlpha=1;
 g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n).forEach(e=>{const tz=e.to?zctr(opp(k),e.to,e.ts,1):[null,null],q=e.p||[...(e.act=='S'?posC(k,9.8,7.5):zctr(k,e.z||1,'',1)),...tz];
  x.strokeStyle=x.fillStyle=QC[e.res]||'#fff';x.lineWidth=2;x.beginPath();x.arc(q[0]*f,q[1]*h,3,0,7);x.fill();if(q[2]==null)return;
  const an=Math.atan2((q[3]-q[1])*h,(q[2]-q[0])*f),ex=q[2]*f,ey=q[3]*h;x.beginPath();x.moveTo(q[0]*f,q[1]*h);x.lineTo(ex,ey);x.stroke();x.beginPath();x.moveTo(ex,ey);x.lineTo(ex-8*Math.cos(an-.4),ey-8*Math.sin(an-.4));x.lineTo(ex-8*Math.cos(an+.4),ey-8*Math.sin(an+.4));x.fill()})})}
/* ---------- v5: Bank, Wechsel per Drag and drop, Spielerauswahl ---------- */
const BALL=`<svg class='ball' viewBox='0 0 24 24'><circle cx='12' cy='12' r='11' fill='#fff' stroke='#1d4fa3' stroke-width='1.2'/><path d='M12 1.5C8 6 8 18 12 22.5M12 1.5C16 6 16 18 12 22.5' fill='none' stroke='#f2c500' stroke-width='3.6'/><path d='M2 9c6 2 14 2 20 0M2 15c6-2 14-2 20 0' fill='none' stroke='#1d4fa3' stroke-width='3.2'/></svg>`;
function bench(g,k){const t=T(k=='H'?g.h:g.a),sel=UI.bp&&UI.bp.k==k?UI.bp.n:0;
 return`<div class='bench'><div class='bt'>Bank · ${esc(t.name)}</div>`+t.players.filter(p=>!g.lu[k].includes(p.n)).map(p=>`<div class='bn${p.pos=='L'?' lb':''}${sel==p.n?' sel':''}' draggable='true' data-a='bpick' data-k='${k}' data-n='${p.n}'><b>${p.n}</b><span>${esc(p.name)}</span><i>${esc(p.pos)}</i></div>`).join('')+`<div class='bs'>${g.subs[k]}/6 Wechsel</div></div>`}
function strip(g,st){if(st!=1&&st!=3)return'';const k=st==1?opp(pend.k):pend.k,sel=st==1?pend.rl:pend.pl;
 return`<div class='strip'><span>${st==1?'Annahme von':'Angriff von'}</span>`+[1,2,3,4,5,6].map(z=>{const n=g.lu[k][z],r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':roleAt(g,k,z);return`<button data-a='pp' data-n='${n}' class='${n==sel?'on':''}'><b>${n}</b>${esc(pn(g,k,n))} <i>${r}</i></button>`}).join('')+'</div>'}
function subDrop(k,n,a){const g=G();if(!g||g.done)return;if(a.k!=k){msg='Bitte auf eine Spielerin der eigenen Mannschaft ziehen.';render();return}const z=RZ[a.z],out=g.lu[k][z];if(!out){msg='In dieser Zone steht niemand.';render();return}g.q=(g.q||[]).concat([{t:'sub',k,z,out,inn:n}]);render()}
function libQ(g,lo,wi){const lb=g.lib||(g.lib={}),b=lb[wi];g.hint='';
 if(b&&g.lu[wi][4]==b.n){g.lu[wi][4]=b.mb;delete lb[wi];g.hint='Libero automatisch ausgewechselt: Mittelblockerin #'+b.mb+' ist wieder im Spiel.'}
 autoLib(g,'H');autoLib(g,'A');return[]}
function qAns(g,v){const q=(g.q||[]).shift();if(!q||v!='1')return;
 if(q.t=='sub'){const L=g.lu[q.k],lb=g.lib||(g.lib={}),ro=T(q.k=='H'?g.h:g.a).players,pi=ro.find(p=>p.n==q.inn)||{},po=ro.find(p=>p.n==q.out)||{},i=L.indexOf(q.out);
  if(i<1)return;if(pi.pos=='L'&&i>=2&&i<=4){msg='Libero darf nicht in die Vorderreihe.';return}
  if(pi.pos!='L'&&po.pos!='L'&&g.subs[q.k]>=6){msg='Max. 6 Wechsel erreicht.';return}
  snap(g);L[i]=q.inn;if(pi.pos=='L'){lb[q.k]={n:q.inn,mb:q.out};if(g.nl)delete g.nl[q.k]}else if(po.pos=='L'){delete lb[q.k];(g.nl||(g.nl={}))[q.k]=1}else g.subs[q.k]++;return}
 if(q.t=='side'){snap(g);g.sw=g.sw?0:1;pend={}}}
function qPanel(g){const q=g.q[0],k=q.k||'H',tn=esc(T(k=='H'?g.h:g.a).name),nm=n=>'#'+n+' '+esc(pn(g,k,n)),pl=n=>((T(k=='H'?g.h:g.a).players.find(p=>p.n==n))||{}).pos,
 tx=q.t=='sub'?`${tn}: ${nm(q.inn)}${pl(q.inn)=='L'?' (Libero)':''} für ${nm(q.out)} einwechseln?`:'Fünfter Satz: Eine Mannschaft hat 8 Punkte. Seiten jetzt wechseln?';
 return`<div class='ov'><div class='pnl' style='max-width:420px'><h3>${q.t=='sub'?'Wechsel bestätigen':'Seitenwechsel'}</h3><div>${tx}</div><div class='row'><button class='on' data-a='qa' data-v='1'>Ja</button><button data-a='qa' data-v='0'>Nein</button></div></div></div>`}
document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('.bn');if(b)e.dataTransfer.setData('text','bench|'+b.dataset.k+'|'+b.dataset.n)});
/* ---------- v6: hell, Trikotfarben, Annahmeriegel, Libero-Automatik ---------- */
const PAL={blau:['#8fbcff','#2f80ed','#0d3b8e'],rot:['#ff9a9a','#e63946','#8f1d27'],gruen:['#8fe0a0','#2eaa5a','#14602f'],gelb:['#ffe680','#ffc400','#b88a00'],violett:['#cfaaff','#8e44ad','#4f2272'],grau:['#dde4ec','#7d8a99','#2c3642']},RF={4:[3.5,1.5],3:[2,4.5],2:[3.5,7.5],5:[6.5,2.2],6:[7.2,4.5],1:[6.5,6.8]};
const tcol=t=>{const c=(t&&t.col)||{c:t&&t.own?'blau':'rot',s:1},hx=(PAL[c.c]||PAL.blau)[c.s]||'#2f80ed',l=parseInt(hx.slice(1,3),16)*.3+parseInt(hx.slice(3,5),16)*.59+parseInt(hx.slice(5,7),16)*.11;return{hx,tx:l>150?'#10253d':'#fff'}},
 jst=(g,k)=>{const c=tcol(T(k=='H'?g.h:g.a));return`background:${c.hx};color:${c.tx}`},
 tc=(x,y)=>{if(FL()){x=20-x;y=11-y}const lf=x-1<9;return{d:lf?10-x:x-10,l:lf?y-1:10-y}};
let CHIPS=[];
const chipAt=(x,y)=>{let b=null,bd=1.6;for(const c of CHIPS){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;b=c}}return b};
function fm(g,k,z){if(g.ph=='A'&&g.rc==k){const r=roleAt(g,k,z);return(z>=2&&z<=4?{AA:[1.5,1.5],MB:[1.5,4.5],D:[1.5,7.5],S:[1.2,6.5]}:{AA:[6,4.5],D:[6.5,7.5],MB:[7.5,1.5],S:[7.5,6]})[r]||CM[z]}
 if(g.ph=='A')return CM[z];if(g.srv!=k)return(g.rf&&g.rf[k+g.rot[k]]&&g.rf[k+g.rot[k]][z])||RF[z];return z==1?[9.1,7.5]:CM[z]}
function chips(g){let h='';CHIPS=[];for(const k of['H','A'])for(let z=1;z<=6;z++){const n=g.lu[k][z],m=fm(g,k,z),p=pos(k,m[0],m[1]),r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':roleAt(g,k,z),sel=(pend.k==k&&pend.pl==n&&n)||(pend.sv&&k!=pend.k&&pend.rl==n&&n)||(pend.x&&!pend.sv&&k!=pend.k&&pend.df==n&&n);CHIPS.push({k,n,z,x:p[0],y:p[1]});
  h+=`<div class='pc ${k}${sel?' sel':''}' style='left:${p[0]*5}%;top:${p[1]/11*100}%;${jst(g,k)}'><b>${n||'–'}${g.st&&g.st[k]==n?'★':''}</b><i>${r} ${esc(pn(g,k,n))}</i>${g.srv==k&&z==1?BALL:''}</div>`}return h}
function autoLib(g,k){const lb=g.lib||(g.lib={});if(lb[k]||(g.nl&&g.nl[k]))return;const l=libOf(g,k);if(!l)return;for(const z of[6,5,1]){if(z==1&&g.srv==k)continue;if(roleAt(g,k,z)=='MB'&&g.lu[k][z]){lb[k]={n:l,mb:g.lu[k][z]};g.lu[k][z]=l;g.hint='Libero #'+l+' für Mittelblockerin #'+lb[k].mb+' eingewechselt.';return}}}
function HNT(x,c){const g=G();if(!g||g.done||g.ph=='A'||pend.sv)return;const gm=aggG(g),pl=g.lu[g.srv][1],f=c.width/20,h=c.height/11,fl=sw()!=FL();x.save();x.globalAlpha=.3;x.lineWidth=3;
 gm.ev.filter(e=>e.act=='S'&&e.k==g.srv&&e.pl==pl&&e.p).forEach(e=>{let q=e.p;if(fl)q=[20-q[0],11-q[1],20-q[2],11-q[3]];x.strokeStyle=x.fillStyle=QC[e.res]||'#555';x.beginPath();x.moveTo(q[0]*f,q[1]*h);x.lineTo(q[2]*f,q[3]*h);x.stroke();x.beginPath();x.arc(q[2]*f,q[3]*h,6,0,7);x.fill()});x.restore()}
function vTeams(){const L=S.teams,t1=T(UI.ed)||L[0],t2=T(UI.ed2)||L.find(x=>x!==t1);UI.ed=t1?t1.id:'';UI.ed2=t2?t2.id:'';
 const po=p=>[['S','Zuspiel S'],['AA','Außen AA'],['MB','Mittelblock MB'],['D','Diagonal D'],['L','Libero L']].map(([v,l])=>`<option value='${v}' ${p==v?'selected':''}>${l}</option>`).join(''),
 col=(t,key)=>!t?`<div class='tc'><p>Noch kein Team. Mit „+ Neues Team“ anlegen oder eine Datei importieren.</p></div>`:`<div class='tc'><div class='row'><select data-sel='${key}'>${L.map(x=>`<option value='${x.id}' ${x.id==t.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button data-a='tdel' data-t='${t.id}' class='bad'>${UI.cf=='tdel'?'Sicher?':'Löschen'}</button></div><input data-f='tn' data-t='${t.id}' value='${esc(t.name)}' style='width:100%'><div class='row'>Trikot: ${Object.keys(PAL).map(c=>`<span style='display:inline-flex;gap:3px;margin-right:6px'>${PAL[c].map((hx,i)=>`<button data-a='tcol' data-t='${t.id}' data-c='${c}' data-s='${i}' style='min-height:34px;width:34px;padding:0;background:${hx};border:${t.col&&t.col.c==c&&t.col.s==i?'3px solid #10253d':'1px solid #999'}'></button>`).join('')}</span>`).join('')}</div><table><tr><th>Nr.</th><th>Name</th><th>Position</th><th></th></tr>${t.players.map((p,i)=>`<tr><td><input type='number' style='width:64px' data-f='pn' data-t='${t.id}' data-i='${i}' value='${esc(p.n)}'></td><td><input data-f='nm' data-t='${t.id}' data-i='${i}' value='${esc(p.name)}'></td><td><select data-f='ps' data-t='${t.id}' data-i='${i}'>${po(p.pos)}</select></td><td><button data-a='pdel' data-t='${t.id}' data-v='${i}' class='bad'>✕</button></td></tr>`).join('')}</table><button data-a='padd' data-t='${t.id}'>+ Spielerin</button></div>`;
 return`<div class='pad'><div class='row'><button data-a='tnew'>+ Neues Team</button><span class='msg'>${esc(msg)}</span></div><div class='g2' style='grid-template-columns:1fr 1fr'>${col(t1,'ed')}${col(t2,'ed2')}</div><h3>Import / Export (Kader oder ganzes Spiel, JSON)</h3><div class='row'><button data-a='rexp'>Alle Kader als JSON anzeigen</button><label>Datei importieren: <input type='file' id='imp' accept='.json,application/json'></label></div><textarea id='jt' placeholder='JSON hier einfügen …'>${esc(UI.rj||'')}</textarea><div class='row'><button data-a='rimp' class='on'>Aus Text importieren</button><button data-a='rsv'>Als Datei speichern</button></div></div>`}
function importR(txt){try{const j=JSON.parse(txt),arr=Array.isArray(j)?j:j.teams||[j],map={};let n=0;
 arr.forEach(t=>{if(!t||!t.name||!Array.isArray(t.players))return;const pl=t.players.map(p=>({n:+p.n||0,name:String(p.name||''),pos:['S','AA','MB','D','L'].includes(p.pos)?p.pos:'AA'})),ex=S.teams.find(x=>x.name==t.name);if(ex){ex.players=pl;if(t.col)ex.col=t.col;map[t.id]=ex.id}else{const id=uid();S.teams.push({id,name:String(t.name),own:t.own?1:0,col:t.col,players:pl});map[t.id]=id}n++});
 let ng=0;(j.games||[]).forEach(g=>{g.h=map[g.h]||g.h;g.a=map[g.a]||g.a;if(!S.games.some(x=>x.id==g.id)){g.hist=[];S.games.push(g);ng++}});if(ng){S.cur=j.games[j.games.length-1].id;tab='live'}
 save();msg=n+' Team(s), '+ng+' Satz/Sätze importiert.'}catch(e){msg='Import fehlgeschlagen: kein gültiges JSON.'}render()}
/* ---------- Export helpers ---------- */
async function dl(name,txt){try{const type=/\.csv$/.test(name)?'text/csv':/\.json$/.test(name)?'application/json':'text/plain';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);msg='Download gestartet (Dateien-App oder Downloads).'}
 catch(e){msg='Speichern nicht m\u00f6glich \u2013 bitte Text kopieren.'}render()}
/* ---------- Actions ---------- */
function act(a,d){const g=G(),cf=UI.cf;UI.cf="";msg="";const ask=key=>{if(cf==key)return true;UI.cf=key;msg="Zum Bestätigen nochmal tippen.";return false};
 const t=T(d.t)||T(UI.ed);
 if(a=="tab")tab=d.v;else if(a=="toggle")tab=tab=="live"?"stats":"live";
 else if(a=="act"){pend={act:d.v};if(d.v=="S"&&g&&!pend.pl){pend.k=g.srv;pend.pl=g.lu[g.srv][1]}}
 else if(a=="cell"){const k=d.k,n=+d.n;if((pend.act=="S"||pend.act=="A")&&pend.pl&&pend.k&&pend.k!=k)pend.to=+d.z;else{pend.k=k;pend.pl=n;pend.to=0}}
 else if(a=="res"){if(g.done)msg="Satz beendet.";else if(!pend.act||!pend.pl)msg="Erst Linie ziehen oder Aktion und Spieler wählen.";else{if(pend.sv)srvRec(g,d.v);else{rec(g,pend.k,pend.pl,pend.act,d.v,pend.to,0,pend.x);if(pend.df&&pend.act=='A'&&'+!-'.includes(d.v))rec(g,opp(pend.k),pend.df,'D',{'+':'-','!':'!','-':'+'}[d.v],0,1)}pend={};chkSet(g)}}
 else if(a=="sfault"){if(!g.done){rec(g,g.srv,g.lu[g.srv][1],"S","=",0);pend={};chkSet(g)}}
 else if(a=="undo"){undo();pend={}}
 else if(a=="pt"){snap(g);g.ev.push({t:Date.now(),k:d.v,pl:0,act:"P",res:"",z:0,to:0,s:g.srv,r:g.rot[d.v],set:g.set,pt:d.v});award(g,d.v);chkSet(g)}
 else if(a=="to"){if(g.to[d.v]<2){snap(g);g.to[d.v]++}else msg="Max. 2 Timeouts."}
 else if(a=="sub")UI.sub=UI.sub?0:1;
 else if(a=="subok"){const[k,n]=$("#sp").value.split(":"),z=+$("#sz").value,lib=$("#sl").checked;
  if(g.lu[k].includes(+n))msg="Spieler steht schon auf dem Feld.";else if(!lib&&g.subs[k]>=6)msg="Max. 6 Wechsel erreicht.";else{snap(g);g.lu[k][z]=+n;if(!lib)g.subs[k]++;UI.sub=0}}
 else if(a=="set")UI[d.key]=d.v;
 else if(a=="tnew"){const n={id:uid(),name:"Neues Team",own:0,players:[]};S.teams.push(n);UI.ed=n.id}
 else if(a=="tdel"){if(ask("tdel")){S.teams=S.teams.filter(x=>x.id!=(d.t||UI.ed));UI.ed="";UI.ed2="";UI.su=null}else if(0)msg="Mindestens 2 Teams nötig."}
 else if(a=="padd"&&t)t.players.push({n:(Math.max(0,...t.players.map(p=>p.n))||0)+1,name:"",pos:"AA"});
 else if(a=="pdel"&&t)t.players.splice(+d.v,1);
 else if(a=="rexp"){UI.rj=JSON.stringify({teams:S.teams},null,1)}
 else if(a=="rsv"){dl("kader.json",UI.rj=JSON.stringify({teams:S.teams},null,1));return}
 else if(a=="rimp"){importR($("#jt").value);return}
 else if(a=="start"){const u=UI.su;if(u.h==u.a)msg="Heim und Gast müssen verschieden sein.";else if(new Set(u.lh.slice(1)).size<6||new Set(u.la.slice(1)).size<6||u.lh.slice(1).includes(0)||u.la.slice(1).includes(0))msg="Aufstellung unvollständig oder doppelt.";
  else{const n=mkGame(u.h,u.a,+u.set,u.srv,u.lh.slice(),u.la.slice(),u.sh,u.sa);n.m=u.m||n.id;n.sw=u.sw?1:0;UI.su=null;snap(n);autoLib(n,'H');autoLib(n,'A');S.games.push(n);S.cur=n.id;tab="live";pend={}}}
 else if(a=="pick")UI.pk={key:d.key,n:+d.n};
 else if(a=="slot"){if(UI.pk&&UI.pk.key==d.key)place(d.key,UI.pk.n,+d.z);else UI.su[d.key][+d.z]=0}
 else if(a=="star")UI.su[d.sk]=+d.n;
 else if(a=="qadd"){const tt=T(d.k=="H"?UI.su.h:UI.su.a),n=+$("#qn_"+d.k).value,nm=$("#qm_"+d.k).value||"N.N.";if(n&&tt&&!tt.players.some(p=>p.n==n))tt.players.push({n,name:nm,pos:"AA"});else msg="Nummer fehlt oder ist schon vergeben."}
 else if(a=='gjson'){UI.out={name:'spiel.json',txt:JSON.stringify({app:'vbscout',teams:[T(g.h),T(g.a)],games:S.games.filter(x=>(x.m||x.id)==(g.m||g.id)).map(x=>({...x,hist:[],q:[]}))})}}else if(a=='tcol')T(d.t).col={c:d.c,s:+d.s};else if(a=="qa")qAns(g,d.v);else if(a=="pp"){if(pend.sv)pend.rl=+d.n;else pend.pl=+d.n}else if(a=="bpick")UI.bp=UI.bp&&UI.bp.n==+d.n&&UI.bp.k==d.k?null:{k:d.k,n:+d.n};else if(a=="swap")UI.su.sw=!UI.su.sw;else if(a=="flip")S.fl=S.fl?0:1;else if(a=="qr"){SYNC.open();return}else if(a=="def")UI.def=!UI.def;
 else if(a=="open"){S.cur=d.v;tab="live";pend={}}
 else if(a=="gdel"){if(ask("gdel"+d.v)){S.games=S.games.filter(x=>x.id!=d.v);if(S.cur==d.v)S.cur=(S.games[0]||{}).id||""}}
 else if(a=="csv")UI.out={name:"spiel.csv",txt:csv(g)};else if(a=="dvw")UI.out={name:"spiel.dvw",txt:dvw(g)};
 else if(a=="rjson")UI.out={name:"kader.json",txt:JSON.stringify({teams:S.teams},null,1)};else if(a=="rep")UI.out={kind:"rep"};
 else if(a=="sv"){dl(UI.out.name,UI.out.txt);return}
 else if(a=="cp"){const ta=$("#ot");ta.select();try{navigator.clipboard.writeText(ta.value).catch(()=>document.execCommand("copy"))}catch(e){document.execCommand("copy")}msg="Kopiert."}
 save();render()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled)act(b.dataset.a,b.dataset)});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset,te=T(d.t)||T(UI.ed);
 if(t.id=="imp"){const f=t.files[0];if(f){const r=new FileReader();r.onload=()=>importR(String(r.result));r.readAsText(f)}return}
 if(d.sel){UI[d.sel]=t.value;if(d.sel=="stT")UI.stP="";render();return}
 if(d.su){const[a,b]=d.su.split("."),u=UI.su;if(b)u[a][+b]=+t.value;else u[a]=t.value;if(a=="h")u.lh=defLU(u.h);if(a=="a")u.la=defLU(u.a);render();return}
 if(d.f&&te){const p=te.players[+d.i];if(d.f=="tn")te.name=t.value;else if(d.f=="to")te.own=t.checked?1:0;else if(d.f=="pn")p.n=+t.value||0;else if(d.f=="nm")p.name=t.value;else if(d.f=="ps")p.pos=t.value;save();render()}});
(function init(){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
 const load=r=>{try{S=JSON.parse(r)}catch(e){S=null}if(!S||!Array.isArray(S.teams)||!Array.isArray(S.games))S={teams:[],games:[],cur:""}};
 load(raw);if(S.teams.length<2||!G())tab="teams";render();
 if(!raw)IDB.get().then(v=>{if(v&&!VIEW){load(v);tab=(S.teams.length<2||!G())?"teams":"live";render();msg="Daten aus Sicherung wiederhergestellt.";}});
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});})();
