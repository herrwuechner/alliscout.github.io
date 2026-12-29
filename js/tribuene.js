/* AlliScout · Tribünen-Ansicht (experimentell): Erfassen von hinter dem Feld, das Netz liegt quer.
   Gedreht wird nur die Darstellung. Gespeichert wird dasselbe wie in der normalen Ansicht. */
/* Eigene Geraete-Einstellung, nicht Teil des Scouting-Profils */
const tribSet=()=>!!(S.dev&&S.dev.trib);
/* Die gefuehrte Uebung bleibt beim normalen Bild, ihre Erklaerungen beziehen sich darauf. Beim selbst Erfassen gilt die Einstellung */
const tribOn=()=>tribSet()&&!VIEW&&(!UI.tut||UI.tut.rally!=null);
/* Feldkoordinate (20 x 11, Netz senkrecht) als Position in Prozent. Gedreht erscheint (x,y) bei (y, 20-x) */
const courtAt=(x,y,rot)=>rot?`left:${y/11*100}%;top:${(20-x)*5}%`:`left:${x*5}%;top:${y/11*100}%`;
/* Bildschirmpunkt als Feldkoordinate */
/* die Lage wird bei jeder Beruehrung neu gemessen, damit auch nach dem Scrollen alles stimmt */
function ovXY(cv,cx,cy){const r=cv.getBoundingClientRect(),u=(cx-r.left)/r.width,v=(cy-r.top)/r.height;return cv.dataset.rot?[20-v*20,u*11]:[u*20,v*11]}

/* Spielerinnenwahl so angeordnet, wie die Mannschaft von der Tribuene aus steht:
   unten (nah) Netz oben, oben (fern) Netz unten und seitenverkehrt */
const TGRID={near:[4,3,2,5,6,1],far:[1,6,5,2,3,4]};
function tribPick(g,k,sel,lab,far){return`<div class='tpick ${far?'far':'near'}'><span>${lab} · ${esc(teamOf(g,k).name)}</span><div>`+TGRID[far?'far':'near'].map(z=>{const n=g.lu[k][z],r=g.lib&&g.lib[k]&&g.lib[k].n==n?'L':zd(roleAt(g,k,z));
 return`<button data-a='pp' data-n='${n}' data-z='${z}' class='${n==sel?'on':''}'><b>${n||'–'}</b><small>${esc(pn(g,k,n))}</small><i>${r}</i></button>`}).join('')+'</div></div>'}
function tribType(c){const list=c=='S'?[['F','Float'],['J','Jump'],['T','Topspin']]:[['h','Hart'],['s','Shot'],['t','Tipp']],cur=c=='S'?(pend.sv&&pend.x?pend.x.ty:UI.sty)||'F':(pend.act=='A'&&pend.x?pend.x.ty:UI.aty)||'h';
 return`<div class='ttype'>${list.map(([v,l])=>`<button data-a='ty' data-c='${c}' data-v='${v}' class='${cur==v?'on':''}' style='--c:${TYC[v]}'>${l}</button>`).join('')}</div>`}

/* Hochformat (iPad): Feld in der Mitte, Bewertung links, Bank und Werkzeuge rechts */
const TPORT=window.matchMedia('(orientation:portrait) and (min-width:601px) and (min-height:501px)');
{const neu=()=>{if(tab=='live'&&tribOn())render()};TPORT.addEventListener?TPORT.addEventListener('change',neu):TPORT.addListener(neu)}

function vTrib(g,P){const{st,sv,L,Rr,on,dfl,labs,toB,tempo,nbs,calls,rw,type,K}=P,o=opt(),left=S.dev&&S.dev.hand=='l',
 team=(k,where)=>`<div class='tteam ${where}${sv==k?' srv':''}'><div class='tname'>${sv==k?BALL:''}<b>${esc(teamOf(g,k).name)}</b></div><div class='tscore'><div class='sc'>${g.sc[k]}</div><div class='tmeta'><small>Läufer ${lno(g.rot[k])}</small>${toB(k)}</div></div></div>`,
 pick=st==1?tribPick(g,opp(pend.k),pend.rl,'Annahme',opp(pend.k)==Rr):st==3?tribPick(g,pend.k,pend.pl,'Angriff',pend.k==Rr):st==5?tribPick(g,pend.k,pend.pl,AL7[pend.act],pend.k==Rr):'',
 side=`<div class='tcol'>${team(Rr,'far')}${bench(g,Rr)}<div class='tset'>Satz ${g.set}<span>fern ↑ · nah ↓</span></div>${bench(g,L)}${team(L,'near')}</div>`,
 court=`<div class='stage'><div class='ct rot'>${courtSvg(1)}${nextMark(g,L,1)}${chips(g,1)}${balls(g.srv,'',L)}<div class='tl l'>${esc(teamOf(g,L).name)}</div><div class='tl r'>${esc(teamOf(g,Rr).name)}</div><canvas id='ov' data-rot='1'></canvas></div></div>`,
 choose=`<div class='topt'>${pick}${tempo||nbs||calls?`<div class='optrow'>${tempo}${nbs}${calls}</div>`:''}${type}</div>`;
 if(TPORT.matches){
  /* Hochformat: Stand schmal ueber dem Feld, links die Wertungen (Mitte auf Netzhoehe), rechts Baenke am Netz, Hinweis und
     Knoepfe untereinander. Seiten und Beenden liegen links und rechts vom Stand, weg von den haeufigen Knoepfen */
  const half=(k,pf,r)=>`<div class='fteam${r?' r':''}${sv==k?' srv':''}'><i style='background:${tcol(teamOf(g,k)).hx}'></i><b>${pf} ${esc(teamOf(g,k).name)}</b><small>L${lno(g.rot[k])}</small>${toB(k)}</div>`,
   ext=!!(o.set||o.nb||o.call);
  return`<div class='live trib tport${ext?' ext':''}'>
 <div class='feck'>${K.side}</div><div class='feck r'>${K.end}</div><div class='fscore'>${half(Rr,'▲')}<div class='fpts'>${sv==Rr?BALL:''}<span class='sc'>${g.sc[Rr]}</span><small>Satz ${g.set}</small><span class='sc'>${g.sc[L]}</span>${sv==L?BALL:''}</div>${half(L,'▼',1)}</div>
 ${court}
 <div class='tpan fl'><div class='fa o'>${type}</div>${rateHtml(labs,on,dfl)}<div class='fa u'>${typ2(type)}</div></div>
 <div class='fr'><div class='fh o'><div class='tools2 fbt two'>${K.brief}${K.kor}</div>${tempo||nbs||calls?`<div class='optrow'>${tempo}${nbs}${calls}</div>`:ext?'':tickHtml(g,3)}${bench(g,Rr)}</div>
  <div class='fh u'>${bench(g,L)}${guideBar(g,rw?Object.assign({},P,{tx:`<small>Du bewertest:</small><br>${rw}${P.det?'<br>'+P.det:''}`}):P)}
   <div class='tools2 fbt'>${st==0?K.sf.replace('fehler','&shy;fehler'):''}${K.sub}${K.lib}${K.und}</div></div></div></div>`}
 return`<div class='live trib${left?' lefty':''}'>${side}${court}
 <div class='tpan'>${guideBar(g,P)}
  ${choose}
  ${rateHtml(labs,on,dfl)}
  <div class='tools2'>${K.und}${K.sf}
   ${K.sub}${K.lib}${K.kor}${K.brief}${K.side}${K.end}</div>
  ${tickHtml(g,3)}
 </div></div>`}

/* Abschnitt im Einstellungsfenster: nur hier laesst sich die Ansicht einschalten */
function tribSettings(){const d=S.dev||{};return`<div class='tgl2'><b>Ansicht beim Erfassen <em class='xp'>experimentell</em></b><small>Für das Scouten von der Tribüne hinter dem Feld: Das Netz liegt quer, die nahe Mannschaft unten. Gilt nur auf diesem Gerät.</small>
 <label class='tgl'><input type='checkbox' data-dev='trib' ${d.trib?'checked':''}><span><b>Tribünen-Ansicht</b><small>Am besten auf dem iPad.</small></span></label>
 ${d.trib?`<small>Bedienfeld mit den Bewertungen im Querformat (im Hochformat stehen sie immer links)</small><div class='seg'>${[['l','links'],['r','rechts']].map(([v,l])=>`<button data-a='hand' data-v='${v}' class='${(d.hand||'r')==v?'on':''}'>${l}</button>`).join('')}</div>`:''}</div>`}
