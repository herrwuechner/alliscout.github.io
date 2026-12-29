/* AlliScout · Teams, Berechnungen, Auswertungen, Heatmaps */
/* ================= v7b: Teams, Statistik, Export ================= */
const safeN=s=>String(s||'x').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]/g,'').trim().replace(/ +/g,'_')||'x';
const teamJson=t=>JSON.stringify({app:'alliscout',modes:opt(),rfd:S.rfd||{},rfd62:S.rfd62||{},teams:[t]},null,1);
function vTeams(){const L=S.teams,t1=T(UI.ed)||L[0],t2=T(UI.ed2)||L.find(x=>x!==t1);UI.ed=t1?t1.id:'';UI.ed2=t2?t2.id:'';
 const po=p=>POSL.map(([v,l])=>`<option value='${v}' ${p==v?'selected':''}>${l}</option>`).join(''),
 kit=(t,w)=>{const c=w=='l'?lcolOf(t):(t.col||{c:t.own?'blau':'rot',s:1}),hx=(PAL[c.c]||PAL.blau)[c.s==null?1:c.s],id=t.id+w,op=UI.cp==id;return`<div class='kit'><button data-a='cpo' data-v='${id}' class='kb${op?' on':''}'><i class='sw' style='background:${hx}'></i>${w=='l'?'Libero-Trikot':'Trikot'}</button>${op?`<div class='cpop'>${KITS.map(k=>`<button data-a='tcol' data-t='${t.id}' data-c='${k}' data-w='${w}' class='sw2${c.c==k?' sel':''}' title='${k}' style='background:${PAL[k][1]}'></button>`).join('')}</div>`:''}</div>`},
 col=(t,key)=>!t?`<div class='tc'><p>Noch kein Team. Mit „Neues Team“ anlegen, aus Datei laden oder auf der Startseite ein Testspiel wählen.</p></div>`:`<div class='tc'><div class='row'><select data-sel='${key}'>${L.map(x=>`<option value='${x.id}' ${x.id==t.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button data-a='texp' data-t='${t.id}' title='Nur diesen Kader als Datei speichern'>${ic('export')}Kader exportieren</button><button data-a='tdel' data-t='${t.id}' class='bad'>${ic('trash')}Löschen</button></div><input data-f='tn' data-t='${t.id}' value='${esc(t.name)}' style='width:100%'><label class='own'><input type='checkbox' data-f='to' data-t='${t.id}' ${t.own?'checked':''}> Unsere Mannschaft</label>${t.players.filter(p=>p.pos=='L').length>2?`<p class='msg'>Mehr als 2 Libero eingetragen (erlaubt sind 2).</p>`:''}<div class='row kits'>${kit(t,'j')}${kit(t,'l')}</div><table><tr><th>Nr.</th><th>Name</th><th>Position</th></tr>${t.players.map((p,i)=>`<tr data-sw='1' data-t='${t.id}' data-i='${i}'><td><input type='number' min='0' step='1' style='width:64px' data-f='pn' data-t='${t.id}' data-i='${i}' value='${esc(p.n)}'></td><td><input data-f='nm' data-t='${t.id}' data-i='${i}' value='${esc(p.name)}'></td><td><select data-f='ps' data-t='${t.id}' data-i='${i}'>${po(p.pos)}</select></td></tr>`).join('')}</table><button data-a='padd' data-t='${t.id}'>${ic('plus')}Spielerin</button><details class='qk'${t.players.length<6?' open':''}><summary>Mehrere Spielerinnen anlegen</summary>${[['n','Alle Trikotnummern','z. B. 1, 3, 5, 7, 9, 11, 12'],['l','davon Libero','z. B. 12'],['s','davon Zuspiel','z. B. 1']].map(([f,l,ph])=>`<label>${l}<input id='qk${f}_${key}' inputmode='decimal' autocomplete='off' placeholder='${ph}'></label>`).join('')}<button data-a='qkadd' data-t='${t.id}' data-k='${key}'>Anlegen</button><p class='fine'>Namen sind freiwillig und lassen sich jederzeit nachtragen.</p></details><p class='fine'>Spielerin entfernen: Zeile nach links wischen.${hasRf(t)?' Dieses Team hat eigene Annahmepositionen.':''}</p></div>`;
 return`<div class='pad'><div class='row'><button data-a='tnew'>${ic('plus')}Neues Team</button><label class='filebtn' title='Kader aus Datei laden. Ein Team mit gleichem Namen wird aktualisiert.'>${ic('file')}Kader aus Datei laden<input type='file' id='imp' accept='.json,application/json' hidden></label>${L.length>1?`<button data-a='rsv'>${ic('export')}Alle Kader exportieren</button>`:''}<span class='msg'>${esc(msg)}</span></div><p class='fine'>Datenschutz: Bei Jugendlichen nur Vornamen und Trikotnummern eintragen und Exporte nicht in offene Gruppen stellen.</p>
 <div class='g2' style='grid-template-columns:1fr 1fr'>${col(t1,'ed')}${col(t2,'ed2')}</div>
</div>`}
function testSetup(g,ids){const h=g?g.h:ids[0],a=g?g.a:ids[1];if(!T(h)||!T(a))return;const s=g&&startLU(g),st=g?g.sst||g.st:{};
 UI.su={h,a,set:1,srv:'H',lh:s?s.H.slice():defLU(h),la:s?s.A.slice():defLU(a),sh:0,sa:0,sw:0,zm:g?{H:st.H,A:st.A}:{}}}
/* Hat die Nummer in diesem Satz gespielt? (nur als Libero benannt zaehlt nicht) */
const playedN=(g,k,n)=>{const b=g.lib&&g.lib[k];return(startLU(g)[k]||[]).includes(n)||(g.lu[k]||[]).includes(n)||!!(b&&b.mb==n)||g.ev.some(e=>e.k==k&&e.pl==n)||((g.pair&&g.pair[k])||[]).some(p=>p.a==n||p.b==n)||(g.jr||[]).some(j=>j.k==k&&[j.out,j.inn,j.n,j.repl].includes(n))};
const inGames=(t,n)=>S.games.some(g=>['H','A'].some(k=>(k=='H'?g.h:g.a)==t.id&&(playedN(g,k,n)||((g.libs&&g.libs[k])||[]).includes(n))));
/* Nummer o in einem Satz durch v ersetzen: Aufstellung, Aktionen, Protokoll, Satzbeginn und Rueckgaengig-Staende */
function swapNum(g,k,o,v){const f=x=>x===o?v:x,list=l=>[...new Set(l.map(f))];
 const fix=s=>{for(const key of['lu','slu'])if(s[key]&&s[key][k])s[key][k]=s[key][k].map((x,i)=>i?f(x):x);for(const key of['st','sst','s2','lpick'])if(s[key]&&s[key][k]!=null)s[key][k]=f(s[key][k]);
  const b=s.lib&&s.lib[k];if(b){b.n=f(b.n);b.mb=f(b.mb)}for(const key of['libs','lout'])if(s[key]&&s[key][k])s[key][k]=list(s[key][k]);if(s.lp&&s.lp[k]){s.lp[k].a=f(s.lp[k].a);s.lp[k].d=f(s.lp[k].d)}if(s.pair&&s.pair[k])s.pair[k].forEach(p=>{p.a=f(p.a);p.b=f(p.b)});
  const r=s.lr&&s.lr[k];if(r&&r.was)r.was=r.was.split(':').map(x=>f(+x)).join(':')};
 fix(g);if(g.ini)fix(g.ini);g.ev.forEach(e=>{if(e.k==k)e.pl=f(e.pl)});
 (g.jr||[]).concat(g.q||[]).forEach(j=>{if(j.k!=k)return;for(const key of['out','inn','n','repl'])if(j[key]!=null)j[key]=f(j[key]);if(j.libs)j.libs=list(j.libs);if(j.lp){j.lp.a=f(j.lp.a);j.lp.d=f(j.lp.d)}});
 g.hist=(g.hist||[]).map(h=>{const s=JSON.parse(h);fix(s);return JSON.stringify(s)});g.upd=Date.now();g.rev=(g.rev||0)+1}
/* Trikotnummer im Kader geaendert: alle gespeicherten Spiele dieses Teams mitziehen */
function renumber(t,o,v){const f=x=>x===o?v:x;
 S.games.forEach(g=>{['H','A'].forEach(k=>{if((k=='H'?g.h:g.a)==t.id)swapNum(g,k,o,v)})});
 if(t.lp){t.lp.a=f(t.lp.a);t.lp.d=f(t.lp.d)}
 for(const m of Object.values(t.rfn||{}))for(const r of Object.values(m))if(r['#'+o]){r['#'+v]=r['#'+o];delete r['#'+o]}
 pend={};UI.su=null}
/* Auf dem Feld stand in Wirklichkeit v statt o: kein Wechsel, die Aktionen werden übernommen */
const setsBefore=g=>S.games.filter(x=>(x.m||x.id)==(g.m||g.id)&&x.id!=g.id&&x.set<g.set);
const sideOf=(x,tid)=>x.h==tid?'H':'A';
function fixPlayer(g,k,o,v,earlier){const tid=k=='H'?g.h:g.a;[g].concat(earlier?setsBefore(g):[]).forEach(x=>{const s=sideOf(x,tid);if(playedN(x,s,o)&&!playedN(x,s,v))swapNum(x,s,o,v)});pend={}}
function askFix(g,k,o,v){const t=teamOf(g,k),tid=t.id,old=setsBefore(g).filter(x=>playedN(x,sideOf(x,tid),o)&&!playedN(x,sideOf(x,tid),v));
 confirmDlg('Nummer richtigstellen?',`<p>Statt <b>${pName(t,o)}</b> stand <b>${pName(t,v)}</b> auf dem Feld.</p><p class='fine'>Aufstellung und Aktionen dieses Satzes zählen dann für #${v}. Es wird kein Wechsel gezählt.</p>`,'Ja, richtigstellen',
  c=>{fixPlayer(g,k,o,v,c[0]&&c[0].on);g.hint='Richtiggestellt: #'+v+' statt #'+o+'.'},{chk:old.length?[{l:`Auch in ${old.length>1?'den Sätzen':'Satz'} ${old.map(x=>x.set).sort().join(', ')} dieses Spiels`,on:1}]:[]})}
/* Libero, die erst waehrend des Spiels im Kader auftauchen, gelten sofort auch im laufenden Satz */
function libSync(t,p){if(!p||!p.n)return;let note='';S.games.forEach(g=>{if(g.done||g.end)return;['H','A'].forEach(k=>{if((k=='H'?g.h:g.a)!=t.id||!g.libs||!g.libs[k])return;
  const n=p.n,has=g.libs[k].includes(n);if(libGone(g,k,n))return;let libs;
  if(p.pos=='L'&&!has){if(playedN(g,k,n)){note='#'+n+' hat in diesem Satz schon als Feldspielerin gespielt und bleibt es bis zum Satzende.';return}
   if(g.libs[k].length>=2){note='Für den laufenden Satz sind schon zwei Libero benannt.';return}libs=g.libs[k].concat(n)}
  else if(p.pos!='L'&&has){if((g.lib&&g.lib[k]&&g.lib[k].n==n)||g.ev.some(e=>e.k==k&&e.pl==n)){note='#'+n+' hat in diesem Satz schon als Libero gespielt und bleibt es bis zum Satzende.';return}libs=g.libs[k].filter(x=>x!=n)}
  else return;
  snap(g);libInit(g);const P=Object.assign({},g.lp[k]);P.sa=P.sa.slice();P.sd=P.sd.slice();
  if(!libs.includes(n)){if(P.a==n)P.a=libs[0]||0;if(P.d==n)P.d=libs[0]||0}else if(!P.a&&!P.d)P.a=P.d=n;
  jlog(g,{t:'plan',k,lp:P,libs});applyPlan(g,k,P,libs);if(!note)note=libs.includes(n)?'#'+n+' ist jetzt auch im laufenden Satz Libero.':'#'+n+' ist im laufenden Satz kein Libero mehr.'})});
 if(note)msg=note}
const sameName=(a,b)=>String(a||'').trim().toLowerCase()==String(b||'').trim().toLowerCase();
function importR(txt,mode,del){try{const j=JSON.parse(txt),arr=Array.isArray(j)?j:j.teams||[j],map={};let n=0;
 /* Erst fragen, dann aendern */
 if(!mode&&(j.games||[]).length&&S.games.length){askImport(txt);render();return}
 if(!mode&&!j.test&&!(j.games||[]).length){const hit=arr.filter(t=>t&&Array.isArray(t.players)&&S.teams.some(x=>sameName(x.name,t.name)&&x.players.length));if(hit.length){askRoster(txt,hit);render();return}}
 arr.forEach(t=>{if(!t||!t.name||!Array.isArray(t.players))return;const pl=t.players.map(p=>{const ps=p.pos=='Z'?'S':p.pos;return{n:Math.max(0,Math.floor(+p.n)||0),name:String(p.name||''),pos:['S','AA','MB','D','L'].includes(ps)?ps:'AA'}}),tn=String(t.name).trim(),ex=S.teams.find(x=>sameName(x.name,tn));
  if(ex){if(j.test){ex.test=1;ex.players=pl;ex.own=t.own?1:0;ex.col=t.col;ex.lcol=t.lcol;delete ex.rf;delete ex.rf62;delete ex.rfn;delete ex.lp}else if((j.games||[]).length||mode=='merge'){pl.forEach(p=>{if(!ex.players.some(q=>q.n==p.n))ex.players.push(p)})}else{/* ersetzen, aber wer schon gespielt hat, bleibt */ex.players=pl.concat(ex.players.filter(q=>!pl.some(p=>p.n==q.n)&&inGames(ex,q.n)))}if(t.col)ex.col=t.col;if(t.lcol)ex.lcol=t.lcol;for(const f of['rf','rf62','rfn','lp'])if(t[f])ex[f]=t[f];map[t.id]=ex.id}else{const id=uid();S.teams.push({id,name:tn,test:j.test?1:undefined,own:t.own?1:0,col:t.col,lcol:t.lcol,rf:t.rf,rf62:t.rf62,rfn:t.rfn,lp:t.lp,players:pl});map[t.id]=id}n++});
 if(j.modes){Object.assign(opt(),j.modes)}if(j.rfd&&Object.keys(j.rfd).length)S.rfd=j.rfd;if(j.rfd62&&Object.keys(j.rfd62).length)S.rfd62=j.rfd62;
 if(mode=='del'){const used=new Set(S.games.flatMap(g=>[g.h,g.a]));S.games=[];S.cur='';pend={};const keep=new Set([...Object.values(map),...(j.games||[]).flatMap(g=>[map[g.h]||g.h,map[g.a]||g.a])]);if(del)S.teams=S.teams.filter(t=>!used.has(t.id)||keep.has(t.id)||(t.own&&!t.test))}
 let ng=0;const gs=(j.games||[]).filter(g=>g&&g.id&&Array.isArray(g.ev));gs.forEach(g=>{g.h=map[g.h]||g.h;g.a=map[g.a]||g.a;const i=S.games.findIndex(x=>x.id==g.id),ver=x=>x.upd||(x.ev.length?x.ev[x.ev.length-1].t:0);const bk=Math.max(Date.now(),g.upd||0);if(i<0){g.hist=[];g.q=[];g.bk=bk;S.games.push(g);ng++}else if(j.test||ver(g)>ver(S.games[i])){g.hist=[];g.q=[];g.bk=bk;S.games[i]=g;ng++}else if(ver(g)==ver(S.games[i]))S.games[i].bk=bk});
 if(gs.length){S.cur=gs[gs.length-1].id;pend={};UI.vg=null;UI.su=null;tab=UI.dest||'live'}else if(UI.dest=='setup'&&n){UI.su=null;tab='setup'}UI.dest='';
 if(j.test)testSetup(gs[0],arr.map(t=>map[t.id]));
 save();msg=(n||ng||!(j.modes||j.rfd))?n+' Team(s), '+ng+' Satz/Sätze importiert'+(mode=='del'?' (alte Sätze gelöscht)':mode=='keep'?' (alte Sätze behalten)':'')+'.':'Einstellungen importiert.'}catch(e){msg='Import nicht möglich: Die Datei ist beschädigt oder keine AlliScout-Datei.'}render()}

/* ---------- Erfassungstiefe: womit wurde erfasst? ----------
   Jede Aktion traegt in q, was beim Erfassen eingeschaltet war. Saetze von frueher haben das nicht: dort gilt die Einstellung beim Satzbeginn */
const QK=[['blk',2],['dig',4],['simple',8]];
const qBits=o=>(+o.blk?2:0)|(+o.dig?4:0)|(o.rd=='simple'?8:0);
const qNow=()=>qBits(opt());
const evQ=g=>{if(!g.opt)return g.ev;const q=qBits(g.opt);return g.ev.map(e=>e.q!=null?e:Object.assign({q},e))};
/* je Satz: 1 = durchgehend an, 0 = aus, .5 = teils, null = unbekannt */
function setCov(g){const a=evQ(g).filter(e=>e.act!='E'&&e.act!='P'&&e.q!=null),r={blk:null,dig:null,simple:null};
 if(a.length)QK.forEach(([k,b])=>{const n=a.filter(e=>e.q&b).length;r[k]=n==0?0:n==a.length?1:.5});
 /* Block- oder Abwehraktionen trotz ausgeschaltetem Schalter (von Hand nachgetragen): teils */
 for(const[k,act]of[['blk','B'],['dig','D']])if(!r[k]&&g.ev.some(e=>e.act==act))r[k]=r[k]===0?.5:1;
 return r}
const covSets=g0=>(g0.vir?g0.sets.map(x=>x.g):setsOf(g0)).filter(x=>x.ev.some(e=>e.act!='P'));
function depth(sets){const c=sets.map(setCov),out={short:[],long:[],mixed:false,part:{}};
 for(const[k,name,why]of[['blk','Block','Blockpunkte je Spielerin fehlen dort, auch in „Pkt“. Eine 0 heißt nicht „kein Block“. Geblockte Angriffe sind trotzdem erfasst.'],['dig','Abwehr','Abwehrwerte stammen nur aus den Sätzen mit Erfassung.']]){
  const known=c.filter(x=>x[k]!=null),full=known.filter(x=>x[k]==1).length,none=known.filter(x=>x[k]==0).length;if(!known.length||full==known.length)continue;
  out.part[k]=1;if(none==known.length)out.short.push(name+' nicht erfasst');else{out.mixed=true;out.part[k]=2;out.short.push(name+' nur in '+full+' von '+known.length+' Sätzen'+(full+none<known.length?' vollständig':''))}
  out.long.push('<b>'+name+':</b> '+why)}
 const known=c.filter(x=>x.simple!=null),sim=known.filter(x=>x.simple>0).length;
 if(sim){const all=known.every(x=>x.simple==1);if(!all)out.mixed=true;out.part.simple=all?1:2;out.short.push(all?'einfache Bewertung':'einfache Bewertung in '+sim+' von '+known.length+' Sätzen');
  out.long.push('<b>Einfache Bewertung:</b> Perfekte Annahme zählt dort als „+“, der Überpass als „−“, beim Angriff fehlen „+“ und „!“. „Annahme perfekt“ wird nur aus ausführlich bewerteten Annahmen berechnet.')}
 return out}
function depthBox(g0){const d=depth(covSets(g0));if(!d.short.length)return'';
 return`<details class='depth${d.mixed?' warn':''}'><summary><b>${d.mixed?'⚠ Unterschiedlich genau erfasst:':'ⓘ Reduziert erfasst:'}</b> ${d.short.join(' · ')}</summary><ul>${d.long.map(x=>'<li>'+x+'</li>').join('')}</ul><p>${d.mixed?'Beim Vergleich von Sätzen, Spielen und Spielerinnen beachten. ':''}In jedem Profil vergleichbar: Spielstand, Kill-Quote, Angriffseffizienz, Asse, Fehler und positive Annahme.</p></details>`}
/* Kurzbezeichnung eines Spiels fuer die Spielauswahl der Teamanalyse */
function covTag(sets){const d=depth(sets);if(!d.short.length)return'voll';if(d.mixed)return'gemischt';const c=setCov(sets[0]);
 return c.blk||c.dig?'teils':c.simple?'Einfach':'Standard'}
const depthText=sets=>{const d=depth(sets);return d.short.length?d.short.join(', '):'vollständig (Block, Abwehr)'};

/* ---------- Statistik-Berechnung ---------- */
const pc=(a,b)=>b?Math.round(a/b*100)+'%':'–',pcn=(a,b)=>b?a/b:0;
function pstat(ev,k,pl){const e=ev.filter(x=>x.k==k&&(pl==null||x.pl==pl)),c=(a,r)=>e.filter(x=>x.act==a&&(r==null||x.res==r)).length;
 const r={S_:c('S'),ace:c('S','#'),se:c('S','='),sp:e.filter(x=>x.act=='S'&&'#+/'.includes(x.res)).length,R_:c('R'),re:c('R','='),rpos:c('R','#')+c('R','+'),
  /* perfekt gibt es nur in der ausfuehrlichen Bewertung */Rf:e.filter(x=>x.act=='R'&&!(x.q&8)).length,rperf:e.filter(x=>x.act=='R'&&x.res=='#'&&!(x.q&8)).length,A_:c('A'),ak:c('A','#'),ae:c('A','='),ab:c('A','/'),bp:c('B','#'),be:c('B','='),D_:c('D'),dpos:c('D','#')+c('D','+'),de:c('D','=')};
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
 const e=x.ev.find(e=>e.k==k&&e.pl==n&&e.act!='E');if(!e&&!x.ev.some(e=>e.k==k&&e.pl==n))return'';
 return`<span class='bd g'>${isLib(x,k,n)?'L':(e&&e.z)||'•'}</span>`}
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
function vblPos(g0,k){const all=aggG(g0),L=[0,1,2,3,4,5],ZZ=[1,6,5,4,3,2],c=r=>{const pts=all.pts.filter(p=>p.r&&p.r[k]==r),ev=all.ev.filter(e=>e.k==k&&e.r==r),s=vblStat(ev,k),sp=pts.filter(p=>p.s==k),rp=pts.filter(p=>p.s!=k);
  const diff=pts.filter(p=>p.w==k).length-pts.filter(p=>p.w!=k).length,bp=sp.length?sp.filter(p=>p.w==k).length/sp.length:null,so=rp.length?rp.filter(p=>p.w==k).length/rp.length:null;return{diff,S:s.S_,bp,sEff:s.sEff,R:s.R_,so,rEff:s.rEff}};
 const d=L.map(c);const row=(l,f)=>`<tr><td class='l'>${l}</td>${d.map(f).map(v=>`<td>${v}</td>`).join('')}</tr>`;
 return`<table><tr><th class='l'>${esc(teamName(g0,k))}</th>${ZZ.map(z=>`<th>P${z}</th>`).join('')}</tr>${row('Pkte Diff',x=>(x.diff>0?'+':'')+x.diff)}${row('N Auf',x=>N0(x.S))}${row('BP%',x=>P0(x.bp))}${row('Auf Eff%',x=>P0(x.sEff))}${row('N Ann',x=>N0(x.R))}${row('SO%',x=>P0(x.so))}${row('Ann Eff%',x=>P0(x.rEff))}</table>`}
function vblSit(g){const f=k=>{const c={good:[0,0,0,0,0],bad:[0,0,0,0,0],cnt:[0,0,0,0,0]};g.ev.forEach((e,i)=>{if(e.k!=k||e.act!='A')return;let q=null;for(let j=i-1;j>=0&&j>i-6;j--){const o=g.ev[j];if(o.k!=k)continue;if(o.act=='R'||o.act=='D'){q=o;break}if(o.act=='A')break}if(!q)return;const cl=q.act=='D'?c.cnt:'#+'.includes(q.res)?c.good:c.bad;cl[4]++;if(e.res=='=')cl[0]++;if(e.res=='/')cl[1]++;if(e.res=='#')cl[3]++});[c.good,c.bad,c.cnt].forEach(a=>a[2]=a[4]?Math.round(a[3]/a[4]*100)+'%':'');return c};
 const H=f('H'),A=f('A'),r=(l,a,b)=>`<tr><th colspan='8' class='l' style='background:#e1e8f2;color:#10253d'>${l}</th></tr><tr><td>${N0(a[0])}</td><td>${N0(a[1])}</td><td>${a[2]}</td><td>${N0(a[4])}</td><td>${N0(b[4])}</td><td>${b[2]}</td><td>${N0(b[1])}</td><td>${N0(b[0])}</td></tr>`;
 return`<table><tr><th colspan='4'>${esc(teamName(g,'H'))}</th><th colspan='4'>${esc(teamName(g,'A'))}</th></tr><tr><th>Fhl</th><th>Blk</th><th>K%</th><th>S</th><th>S</th><th>K%</th><th>Blk</th><th>Fhl</th></tr>${r('Ang nach pos. Annahme (R+#)',H.good,A.good)}${r('Ang nach neg. Annahme (R-!)',H.bad,A.bad)}${r('Gegenangriff (nach Abwehr)',H.cnt,A.cnt)}</table>`}
function sheet(g0){const g=aggG(g0),ss=setsOf(g0),wH=ss.filter(x=>x.sc.H>x.sc.A).length,wA=ss.filter(x=>x.sc.A>x.sc.H).length,t0=g.ev.length?new Date(g.ev[0].t):null,
 dur=x=>{if(x.ev.length<2)return'';const m=Math.round((x.ev[x.ev.length-1].t-x.ev[0].t)/60000);return m>=1?m+' min':''};
 return`<div class='vbl'><div class='hd'><div class='lg'>${esc(APP_NAME)}<br><small style='font-weight:400;font-size:11px'>Spielbericht</small></div><div class='box res'><b>Spielergebnis</b><div><span>${esc(teamName(g,'H'))}</span><span>${wH}</span></div><div><span>${esc(teamName(g,'A'))}</span><span>${wA}</span></div></div><div class='inf'>${t0?`Datum: ${t0.toLocaleDateString('de-DE')}<br>Uhrzeit: ${t0.toTimeString().slice(0,5)}<br>`:''}Punkte: ${g.sc.H}:${g.sc.A}<br>Erfassung: ${esc(depthText(covSets(g0)))}</div><div class='box sat'><table><tr><th>Satz</th>${ss.map(x=>`<th>${x.set}</th>`).join('')}</tr><tr><td><b>Stand</b></td>${ss.map(x=>`<td><b>${x.sc.H}-${x.sc.A}</b></td>`).join('')}</tr><tr><td>Dauer</td>${ss.map(x=>`<td>${dur(x)}</td>`).join('')}</tr></table></div></div>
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
 (tm.D_?barsHtml('Abwehr positiv (# und +)',[...st.filter(x=>x.s.D_).map(x=>({l:nm(x.n),v:pcn(x.s.dpos,x.s.D_),t:pc(x.s.dpos,x.s.D_)+' ('+x.s.D_+')'}))]):'')+sitHtml(g,k)+`</div>${blkHtml(g,k)}</div>`}
/* Was passiert, wenn der Angriff den Block trifft? Nur eingezeichnete Abpraller */
function blkHtml(g,k){const a=g.ev.filter(e=>e.k==k&&e.act=='A'&&e.d);if(!a.length)return'';
 const out=e=>e.d[2]<1||e.d[2]>19||e.d[3]<1||e.d[3]>10,C=[['Gesamt',()=>1],['Block-Aus',e=>e.res=='#'&&out(e)],['Punkt',e=>e.res=='#'&&!out(e)],['Weiter',e=>!'#/='.includes(e.res)],['Geblockt',e=>e.res=='/']],
 row=(l,l2,cls)=>`<tr class='${cls||''}'><td class='l'>${l}</td>${C.map(c=>`<td>${l2.filter(c[1]).length||'–'}</td>`).join('')}</tr>`;
 return`<div class='eb'><h4>Ball am Block: Ausgang</h4><div class='sx'><table class='pt'><tr><th class='l'>Spielerin</th>${C.map(c=>`<th>${c[0]}</th>`).join('')}</tr>${[...new Set(a.map(e=>e.pl))].sort((x,y)=>a.filter(e=>e.pl==y).length-a.filter(e=>e.pl==x).length).map(n=>row(`<b>#${n}</b> ${esc(pn(g,k,n))}`,a.filter(e=>e.pl==n))).join('')}${row('<b>Team</b>',a,'tot')}</table></div><p class='fine'>Nur Angriffe, bei denen der Abpraller eingezeichnet wurde. Punkt = vom Block ins Feld, Weiter = Ball blieb im Spiel.</p></div>`}

/* ---------- Radar ---------- */
const RAX=['Kill-Quote','Angriffseffizienz','Annahme positiv','Annahme perfekt','Aufschlagdruck','Fehlerfrei'];
function radarVals(s){const acts=s.S_+s.R_+s.A_+s.D_+s.bp;const cl=v=>Math.max(0,Math.min(1,v));
 return[cl(pcn(s.ak,s.A_)/.6),cl((s.eff+.2)/.8),cl(pcn(s.rpos,s.R_)),cl(pcn(s.rperf,s.Rf)/.7),cl(pcn(s.sp,s.S_)/.5),acts?cl(1-pcn(s.errs,acts)*5):0]}
function radarDraw(c,series,labs){labs=labs||RAX;const x=c.getContext('2d'),W=c.width,H=c.height,cx=W/2,cy=H/2+4,R=Math.min(W,H)*.34,n=6,ang=i=>-Math.PI/2+i*2*Math.PI/n;
 x.clearRect(0,0,W,H);x.lineWidth=1;x.strokeStyle='#b9c9db';
 for(let r=1;r<=4;r++){x.beginPath();for(let i=0;i<n;i++){const a=ang(i);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*R*r/4,cy+Math.sin(a)*R*r/4)}x.closePath();x.stroke()}
 x.fillStyle='#10253d';x.font='600 '+Math.round(Math.min(W,H)/21)+'px "Barlow Semi Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';
 for(let i=0;i<n;i++){const a=ang(i);x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.stroke();x.fillText(labs[i],cx+Math.cos(a)*(R+Math.min(W,H)*.1),cy+Math.sin(a)*(R+Math.min(W,H)*.075))}
 series.forEach(s=>{x.beginPath();s.v.forEach((v,i)=>{const a=ang(i);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*R*v,cy+Math.sin(a)*R*v)});x.closePath();x.globalAlpha=s.fa==null?.25:s.fa;x.fillStyle=s.col;x.fill();x.globalAlpha=1;x.strokeStyle=s.col;x.lineWidth=2.5;x.stroke()})}
function radarHtml(g,k){const pl=plist(g,k);return`<div class='rg'><div class='hc'><div class='hh'><b>Team ${esc(teamName(g,k))}</b><span>gegen ${esc(teamName(g,opp(k)))} (grau)</span></div><canvas data-rd='T' width='520' height='420'></canvas></div>`+pl.map(n=>`<div class='hc'><div class='hh'><b>#${n} ${esc(pn(g,k,n))}</b></div><canvas data-rd='${n}' width='300' height='250'></canvas></div>`).join('')+`</div><p class='fine'>Alle Achsen von innen 0 % nach außen 100 % einer festen Skala: Kill-Quote bis 60 %, Effizienz −20 % bis +60 %, Annahme perfekt bis 70 %, Aufschlagdruck bis 50 %, Fehlerfrei = 1 − 5 × Fehleranteil.</p>`}
function radars(){const g0=SG();if(!g0)return;const g=aggG(g0),k=g0.vir?'H':UI.stT,col=tcol(teamOf(g,k)).hx;document.querySelectorAll('canvas[data-rd]').forEach(c=>{const id=c.dataset.rd;
 const labs=pstat(g.ev,k).Rf?RAX:RAX.map((t,i)=>i==3?'Perfekt fehlt':t);
 if(id=='T')radarDraw(c,[{v:radarVals(pstat(g.ev,opp(k))),col:'#8a98a8',fa:.12},{v:radarVals(pstat(g.ev,k)),col}],labs);else radarDraw(c,[{v:radarVals(pstat(g.ev,k,+id)),col}],labs)})}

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
 const row=(l,a)=>{const T0=a.length;return`<tr><td>${l}</td>${cols.map(([c])=>{const s=a.filter(x=>x.col==c),kl=s.filter(x=>x.res=='#').length;return`<td>${s.length?`${s.length} <small>${Math.round(s.length/T0*100)}%</small>${kl?` <small class='kl'>K${kl}</small>`:''}`:'–'}</td>`}).join('')}<td><b>${T0}</b></td><td>${pc(a.filter(x=>x.res=='#').length,T0)}</td></tr>`};
 const dd=d.filter(x=>(f=='all'||(x.pq&&x.pq.src==f)||(f=='N'&&!x.pq))&&(sel<0||x.r==sel)),Q=['#','+','!','-','/'],QN={'#':'perfekt','+':'positiv','!':'eingeschränkt','-':'negativ','/':'Überpass'};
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
/* Position im Spiel: aus der Rolle auf dem Feld, sonst aus dem Kader */
function heatPos(g0,k,n){if(!g0.vir){const ss=setsOf(g0).slice().reverse();for(const x of ss){if(isLib(x,k,n))return'L';let z=x.lu[k].indexOf(n);if(z>0)return zd(roleAt(x,k,z));const lu=startLU(x)[k]||[];z=lu.indexOf(n);if(z>0){const st=(x.sst||x.st||{})[k];return zd(roleFor(lu,lu.indexOf(st),z))}}}
 const p=teamOf(g0,k).players.find(p=>p.n==n);return p?zd(p.pos):''}
/* Reihenfolge der Aufschlaegerinnen. Im Satz: ab der naechsten. Nach dem Satz: ab der ersten seiner Startaufstellung.
   r = Laeufer der anderen Mannschaft, gegen den sie aufschlaegt (bleibt den ganzen Satz gleich). Nach dem Spiel: null, dann zaehlt die Quote */
function srvOrder(g0,k){if(g0.vir||g0.end||matchDone(g0))return null;
 const o=opp(k),end=!!g0.done,h=g0.hist&&g0.hist[0]?JSON.parse(g0.hist[0]):null,p0=g0.pts[0],lu=(end?startLU(g0):g0.lu)[k],srv=end?(p0?p0.s:h?h.srv:g0.srv):g0.srv,
  rot=end?(p0&&p0.r?p0.r:h?h.rot:g0.rot)[o]:g0.rot[o],lib=!end&&g0.lib&&g0.lib[k];
 if(!lu)return null;return[0,1,2,3,4,5].map(i=>{const n=lu[(srv==k?i:i+1)%6+1];return{n:lib&&lib.n==n?lib.mb:n,r:(rot+i)%6}})}
function heatRows(g,k,act){return[...new Set(g.ev.filter(e=>e.k==k&&e.act==act&&e.pl).map(e=>e.pl))].map(n=>{const a=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n),h=a.filter(e=>e.res=='#').length,f=a.filter(e=>e.res=='=').length,bl=act=='A'?a.filter(e=>e.res=='/').length:0;return{n,t:a.length,q:h/a.length,ef:(h-f-bl)/a.length}}).sort((x,y)=>y.q-x.q||y.ef-x.ef||y.t-x.t)}
/* Angriff und Aufschlag nebeneinander, mit Trennlinie. pop = Kurzfassung im Auszeit-Fenster */
function heatHtml(g0,k,pop){const g=aggG(g0),ord=srvOrder(g0,k),A=heatRows(g,k,'A'),S0=heatRows(g,k,'S'),
 tyq=(act,n)=>{const a=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n),ks=act=='S'?['F','J','T']:['h','s','t'],d=act=='S'?'F':'h',o=ks.map(c=>{const x=a.filter(e=>(e.ty||d)==c);if(!x.length)return'';const h=x.filter(e=>catOf(e)=='k').length,f=x.filter(e=>catOf(e)=='f').length;return`<span class='tq'><b>${act=='A'?{h:'━ ',s:'┅ ',t:'⌒ '}[c]:''}${TYL[c]}</b> ${x.length}× · <span class='tk'>${act=='A'?'Kill':'Ass'} ${Math.round(h/x.length*100)}%</span> · <span class='tf'>Fhl ${Math.round(f/x.length*100)}%</span></span>`}).join('');return o?`<div class='tqs'>${o}</div>`:''},
 card=(act,r,x)=>{const ps=heatPos(g0,k,r.n);return`<div class='hc' data-n='${r.n}'><div class='hh'><b>${x&&x.i?`<em class='hi'>${x.i}.</em> `:''}#${r.n} ${esc(pn(g,k,r.n))}${ps?` <i class='hp'>${ps}</i>`:''}</b>${x&&x.r!=null?`<em class='lv' title='Läufer von ${esc(teamName(g,opp(k)))}, wenn sie aufschlägt'>gegen L${lno(x.r)}</em>`:''}</div>${r.t?`<div class='hq'>${r.t}× · <b class='tk'>${act=='A'?'Kill':'Ass'} ${Math.round(r.q*100)}%</b> · Eff ${Math.round(r.ef*100)}%</div>${pop?'':tyq(act,r.n)}<canvas data-p='${r.n}' data-s='${act}' data-k='${k}' width='1120' height='616'></canvas>`:`<p class='fine'>noch kein Aufschlag erfasst</p>`}</div>`},
 sv=ord?ord.map((x,i)=>card('S',S0.find(r=>r.n==x.n)||{n:x.n,t:0},{i:i+1,r:x.r})).join('')+S0.filter(r=>!ord.some(x=>x.n==r.n)).map(r=>card('S',r)).join(''):S0.map(r=>card('S',r)).join(''),
 sh=!ord?'beste Quote zuerst':g0.done?`Reihenfolge der Startaufstellung aus Satz ${g0.set}`:'nächste Aufschlägerin zuerst';
 return`<p class='leg3'><i><span class='mk'></span>Kill / Ass</i><i><span class='ms'></span>Standard</i><i><span class='mf'></span>Fehler, geblockt</i><i><span class='mh'></span>wohin gespielt: selten bis oft</i></p>
 <div class='hsplit'><section><h4>Angriff <small>beste Quote zuerst</small></h4><div class='hg'>${A.map(r=>card('A',r)).join('')||"<p class='fine'>Noch kein Angriff erfasst.</p>"}</div></section><section><h4>Aufschlag <small>${sh}</small></h4><div class='hg'>${sv||"<p class='fine'>Noch kein Aufschlag erfasst.</p>"}</div></section></div>`}
const heatNote=(g,k)=>`<p class='fine'>Quote = Ass bzw. Kill in %, Eff = (Punkte − Fehler − geblockt) / Gesamt. „gegen L4“ = Läufer der anderen Mannschaft, wenn diese Spielerin aufschlägt. Raster = 1,5-m-Felder. Angriffsart: <b>Hart</b> = durchgezogen, <b>Shot</b> = gestrichelt, <b>Tipp</b> = Bogen.${g.ev.some(e=>e.k==k&&e.d)?' <b>Block-Abpraller</b> = Balken am Netz, ab dort gepunktet.':''}</p>`;
/* Auszeit: Heatmaps des Gegners, Dauer laut Einstellung (0 = aus). Ohne eigene Mannschaft im Spiel die der Mannschaft, die keine Auszeit nimmt */
let _toi=0;
const foeOf=(g,k)=>teamOf(g,'H').own&&!teamOf(g,'A').own?'A':teamOf(g,'A').own&&!teamOf(g,'H').own?'H':opp(k);
function toOpen(g,k){const sec=+opt().tos;if(UI.tut||!sec)return;const f=foeOf(g,k);if(!aggG(g).ev.some(e=>e.k==f&&(e.act=='A'||e.act=='S')))return;
 UI.toh={k:f,by:k,end:Date.now()+sec*1000};clearInterval(_toi);_toi=setInterval(()=>{if(!UI.toh)return clearInterval(_toi);const r=Math.ceil((UI.toh.end-Date.now())/1000);if(r<=0||tab!='live')return toClose(1);const e=document.getElementById('tosec');if(e)e.textContent=r},250)}
function toClose(draw){clearInterval(_toi);if(!UI.toh)return;UI.toh=null;if(draw)render()}
function toHtml(){const g=G(),o=UI.toh;if(!g||tab!='live'){toClose();return''}
 return`<div class='ov tohov'><div class='pnl toh'><div class='tohh'><h3>Heatmaps ${esc(teamName(g,o.k))}<small>Auszeit ${esc(teamName(g,o.by))}</small></h3><span>schließt in <b id='tosec'>${Math.max(1,Math.ceil((o.end-Date.now())/1000))}</b> s</span><button class='on' data-a='toclose'>${ic('close')}Schließen</button></div>${heatHtml(g,o.k,1)}</div></div>`}
const SG=()=>UI.vg||G();
function vStats(){const g0=SG();if(!g0)return`<div class='pad'>Kein Spiel aktiv.</div>`;repSide(g0);const g=aggG(g0),vir=g0.vir,k=vir?'H':UI.stT,after=!VIEW&&reportable(g0),sv=vir&&['bogen','verl','video'].includes(UI.sv)||!after&&REPV.includes(UI.sv)?'heat':UI.sv||'heat';
 const b=(key,v,l)=>`<button data-a='set' data-key='${key}' data-v='${v}' class='${(UI[key]||(key=='sv'?'bogen':''))==v?'on':''}'>${l}</button>`;
 let body='';
 if(sv=='bogen')body=sheet(g0);
 else if(sv=='verl'||sv=='rep')body=repHtml(g0);
 else if(sv=='video')body=videoHtml(g0);
 else if(sv=='eff')body=effHtml(g,k);
 else if(sv=='radar')body=radarHtml(g,k);
 else if(sv=='zu')body=zuHtml(g,k);
 else if(sv=='pl')body=playersHtml(g0,k);
 else body=heatHtml(g0,k)+heatNote(g,k);
 return`<div class='pad stats'><div class='row'>${vir?`<b class='vh'>Teamanalyse ${esc(teamName(g,'H'))}</b>`:`<div class='seg'>${b('stT','H','Heim: '+esc(teamName(g,'H')))}${b('stT','A','Gast: '+esc(teamName(g,'A')))}</div>`}<div class='seg'>${b('sv','heat','Heatmaps')}${vir?'':b('sv','bogen','Statistikbogen')}${b('sv','eff','Effizienz')}${b('sv','zu','Zuspiel')}${b('sv','pl','Spielerinnen')}${b('sv','radar','Radar')}</div>${after?`<div class='seg after'>${vir?'':b('sv','verl','Satzverlauf')+b('sv','video','Video')}${b('sv','rep','Bögen')}</div>`:''}<span class='msg'>${vir?g.nm+' Spiel(e) · ':''}${g.ns} Satz/Sätze · ${g.sc.H}:${g.sc.A} Punkte</span>${!vir&&!VIEW&&g0.done&&!isSaved(setsOf(g0))?`<button data-a='share' class='bksave'>${ic('export')}Spiel sichern</button>`:''}${!vir&&!VIEW&&!UI.peek&&g0.ev.length?`<button data-a='kor' data-v='${g0.id}'>${ic('fix')}Korrigieren</button>`:''}</div>${vir?tmBar(g0):''}${!vir&&!VIEW&&!after&&g0.ev.length?`<p class='fine'>Satzverlauf, Video und Bögen gibt es, sobald das Spiel beendet ist.</p>`:''}${depthBox(g0)}${body}
</div>`}
/* Farbflaeche unter den Linien: wohin wurde gespielt? Glocken um jeden Zielpunkt, hell = selten, orange = oft */
const HRAMP=[[126,196,236],[255,226,92],[255,140,40]];
function heatField(x,pts,W,H){if(!pts.length)return;const w=112,h=62,d=new Float32Array(w*h),s=4.6*w/112,R=Math.ceil(s*3);let mx=0;
 pts.forEach(([px,py])=>{const cx=px/20*w,cy=py/11*h;for(let j=Math.max(0,Math.floor(cy-R));j<Math.min(h,cy+R);j++)for(let i=Math.max(0,Math.floor(cx-R));i<Math.min(w,cx+R);i++){const v=d[j*w+i]+=Math.exp(-((i-cx)**2+(j-cy)**2)/(2*s*s));if(v>mx)mx=v}});
 const top=Math.max(mx,2.4),o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d'),im=c.createImageData(w,h);
 for(let i=0;i<w*h;i++){const v=d[i]/top;if(v<.04)continue;const t=Math.min(1,v)*2,a=HRAMP[Math.min(1,Math.floor(t))],b=HRAMP[Math.min(2,Math.floor(t)+1)],f=t>=2?1:t%1;
  for(let q=0;q<3;q++)im.data[i*4+q]=t>=2?HRAMP[2][q]:a[q]+(b[q]-a[q])*f;im.data[i*4+3]=Math.min(1,v*2.4)*205}
 c.putImageData(im,0,0);x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(o,0,0,W,H);x.restore();o.width=0}
function heat(){const g0=UI.toh&&tab=='live'?G():SG();if(!g0)return;const g=aggG(g0);document.querySelectorAll('canvas[data-s]').forEach(c=>{const k=c.dataset.k,act=c.dataset.s,n=+c.dataset.p,x=c.getContext('2d'),W=560,H=308,f=W/20,h=H/11,
  /* genau so viele Bildpunkte wie auf dem Schirm, sonst werden duenne Linien unscharf. u = Einheiten je CSS-Pixel */
  cw=c.clientWidth||W,dp=Math.max(2,Math.min(3,window.devicePixelRatio||1));c.width=Math.round(cw*dp);c.height=Math.round(cw*dp*11/20);const sc=c.width/W,u=W/cw;x.setTransform(sc,0,0,sc,0,0);
 const evs=g.ev.filter(e=>e.k==k&&e.act==act&&e.pl==n).map(e=>{const tz=e.to?zctr(opp(k),e.to,e.ts,1):[null,null],q=e.p||[...(e.act=='S'?posC(k,9.8,7.5):zctr(k,e.z||1,'',1)),...tz];return{e,q,c:catOf(e),key:q.map(v=>v==null?'x':Math.round(v*5)).join(',')}}),grp={};evs.forEach(o=>{(grp[o.key]=grp[o.key]||[]).push(o)});
 x.fillStyle='#dbe2ea';x.fillRect(0,0,W,H);x.fillStyle='#fffdf7';x.fillRect(f,h,18*f,9*h);x.fillStyle='#f4efe2';x.fillRect(7*f,h,6*f,9*h);
 heatField(x,evs.filter(o=>o.q[2]!=null).map(o=>o.e.d?[o.e.d[2],o.e.d[3]]:[o.q[2],o.q[3]]),W,H);
 x.strokeStyle='rgba(110,125,145,.28)';x.lineWidth=.8*u;x.beginPath();for(let i=1;i<12;i++){x.moveTo((1+i*1.5)*f,h);x.lineTo((1+i*1.5)*f,10*h)}for(let j=1;j<6;j++){x.moveTo(f,(1+j*1.5)*h);x.lineTo(19*f,(1+j*1.5)*h)}x.stroke();
 x.strokeStyle='rgba(80,95,115,.6)';x.beginPath();[4,7,13,16].forEach(v=>{x.moveTo(v*f,h);x.lineTo(v*f,10*h)});[4,7].forEach(v=>{x.moveTo(f,v*h);x.lineTo(19*f,v*h)});x.stroke();
 x.lineWidth=1.2*u;x.strokeRect(f,h,18*f,9*h);x.strokeStyle='#003781';x.lineWidth=2.2*u;x.beginPath();x.moveTo(10*f,h*.6);x.lineTo(10*f,10.4*h);x.stroke();
 /* Kills zuletzt, damit sie oben liegen */
 evs.map(o=>o).sort((a,b)=>'sfk'.indexOf(a.c)-'sfk'.indexOf(b.c)).forEach(o=>{const e=o.e,q=o.q,G0=grp[o.key],idx=G0.indexOf(o),cnt=G0.length,col=CAT[o.c],kill=o.c=='k',fail=o.c=='f';
  if(q[2]==null){x.fillStyle=col;x.beginPath();x.arc(q[0]*f,q[1]*h,4,0,7);x.fill();return}
  const an=Math.atan2((q[3]-q[1])*h,(q[2]-q[0])*f),off=(idx-(cnt-1)/2)*3.2*u,ox=-Math.sin(an)*off,oy=Math.cos(an)*off,sx=q[0]*f+ox,sy=q[1]*h+oy,ex=q[2]*f+ox,ey=q[3]*h+oy;
  let a2=an,cx=0,cy=0;const arc=act=='A'&&e.ty=='t';if(arc){const len=Math.hypot(ex-sx,ey-sy);cx=(sx+ex)/2;cy=(sy+ey)/2-Math.max(14,len*.35);a2=Math.atan2(ey-cy,ex-cx)}
  const line=()=>{x.beginPath();x.moveTo(sx,sy);if(arc)x.quadraticCurveTo(cx,cy,ex,ey);else x.lineTo(ex,ey);x.stroke()};
  /* mit Abpraller: ex/ey ist der Block, Pfeilspitze bzw. Kreuz sitzen am Auftreffpunkt tx/ty */
  const dv=e.d?[e.d[2]*f+ox,e.d[3]*h+oy]:null,tx=dv?dv[0]:ex,ty=dv?dv[1]:ey;if(dv)a2=Math.atan2(ty-ey,tx-ex);
  x.lineCap='round';const lw=(kill?1.7:fail?1.3:.9)*u,hd=(kill?7:5.5)*u;x.setLineDash(act=='A'&&e.ty=='s'?[5*u,3.5*u]:[]);
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=lw+1.5*u;line();
  x.strokeStyle=x.fillStyle=col;x.lineWidth=lw;line();x.setLineDash([]);
  x.beginPath();x.arc(sx,sy,(kill?2:1.6)*u,0,7);x.fill();
  if(dv){x.lineWidth=2.6*u;x.beginPath();x.moveTo(ex,ey-3.5*u);x.lineTo(ex,ey+3.5*u);x.stroke();x.lineWidth=1.5*u;x.setLineDash([.1,3*u]);x.beginPath();x.moveTo(ex,ey);x.lineTo(tx,ty);x.stroke();x.setLineDash([])}
  if(fail){const q3=2.6*u;x.lineWidth=1.6*u;x.beginPath();x.moveTo(tx-q3,ty-q3);x.lineTo(tx+q3,ty+q3);x.moveTo(tx+q3,ty-q3);x.lineTo(tx-q3,ty+q3);x.stroke()}
  else{x.beginPath();x.moveTo(tx,ty);x.lineTo(tx-hd*Math.cos(a2-.38),ty-hd*Math.sin(a2-.38));x.lineTo(tx-hd*Math.cos(a2+.38),ty-hd*Math.sin(a2+.38));x.closePath();x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.2*u;x.stroke();x.fill()}
  })});radars()}
