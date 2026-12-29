/* AlliScout · Grundlagen, Uebung, Bewertungstrainer */
/* ================= Scouting lernen: Grundlagen, Üben am Feld, Bewertungstrainer ================= */
const courtPic=(inner,label)=>`<svg class='lpic' viewBox='0 0 20 11' role='img' aria-label='${label}'><rect width='20' height='11' rx='.4' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><g stroke='#fff' stroke-width='.08' fill='none'><path d='M1 1H19V10H1ZM7 1V10M13 1V10'/></g><path d='M10 .6V10.4' stroke='#fff' stroke-width='.2'/>${inner}</svg>`;
const txt=(x,y,t,s,c)=>`<text x='${x}' y='${y}' font-size='${s||1}' font-weight='700' text-anchor='middle' dominant-baseline='central' fill='${c||'#0b1b2e'}'>${t}</text>`;
/* Zonen der linken Feldhälfte: Netz rechts */
const zonePic=()=>{const Z=[[4,3,2],[7,8,9],[5,6,1]];let s='';Z.forEach((row,i)=>row.forEach((z,j)=>{s+=txt(10-1.5-i*3,2.5+j*3,z,1.4)}));
 s+=`<path d='M8.5 7V10M7 8.5H10' stroke='#fff' stroke-width='.06'/>`+txt(7.6,7.6,'D',.7,'#003781')+txt(9.4,7.6,'C',.7,'#003781')+txt(7.6,9.4,'A',.7,'#003781')+txt(9.4,9.4,'B',.7,'#003781');
 s+=`<g stroke='#003781' stroke-width='.04' stroke-dasharray='.2 .2'><path d='M4 1V10M1 4H10M1 7H10'/></g>`+txt(14.5,4.2,'Netz in der Mitte',.8)+txt(14.5,5.5,'Zone 1: hinten rechts',.8)+txt(14.5,6.8,'(Position 1 der Aufstellung)',.7);return courtPic(s,'Zonen 1 bis 9')};
const rotPic=()=>{const P={4:[8.5,2.5],3:[8.5,5.5],2:[8.5,8.5],5:[3,2.5],6:[3,5.5],1:[3,8.5]};let s=`<defs><marker id='ah' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='4' markerHeight='4' orient='auto'><path d='M0 0L10 5L0 10z' fill='#d62839'/></marker></defs>`;
 [[1,6],[6,5],[5,4],[4,3],[3,2],[2,1]].forEach(([a,b])=>{const p=P[a],q=P[b],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);s+=`<path d='M${p[0]+dx/l*.9} ${p[1]+dy/l*.9}L${q[0]-dx/l*1.1} ${q[1]-dy/l*1.1}' stroke='#d62839' stroke-width='.16' marker-end='url(#ah)'/>`});
 for(const z in P)s+=`<circle cx='${P[z][0]}' cy='${P[z][1]}' r='.75' fill='#fff' stroke='#003781' stroke-width='.1'/>`+txt(P[z][0],P[z][1],z,.9);return courtPic(s+txt(14.5,5.5,'Drehen im Uhrzeigersinn',.8),'Rotation')};

/* Schema der Erfassung: Linie ziehen, Art, Bewertung */
const capturePic=()=>{const box=(x,y,w,t,on,s)=>`<rect x='${x}' y='${y}' width='${w}' height='1.25' rx='.25' fill='${on?'#003781':'#fff'}' stroke='#003781' stroke-width='.07'/>`+txt(x+w/2,y+.66,t,s||.68,on?'#fff':'#0b1b2e'),
 num=(x,y,n)=>`<circle cx='${x}' cy='${y}' r='.6' fill='#ffc400' stroke='#0b1b2e' stroke-width='.06'/>`+txt(x,y+.03,n,.75),chip=(x,y,n,c)=>`<circle cx='${x}' cy='${y}' r='.7' fill='${c}' stroke='#0b1b2e' stroke-width='.08'/>`+txt(x,y+.03,n,.7,'#fff');
 let s=`<svg class='lpic' viewBox='0 0 20 14.8' role='img' aria-label='Erfassung: Linie ziehen, Art, Bewertung'><defs><marker id='cp' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='4' markerHeight='4' orient='auto'><path d='M0 0L10 5L0 10z' fill='#0b1b2e'/></marker></defs><rect width='20' height='11' rx='.4' fill='#003781'/><rect x='1' y='1' width='18' height='9' fill='#8cc4ea'/><rect x='7' y='1' width='6' height='9' fill='#b4dbf5'/><path d='M1 1H19V10H1ZM7 1V10M13 1V10' stroke='#fff' stroke-width='.08' fill='none'/><path d='M10 .6V10.4' stroke='#fff' stroke-width='.2'/>`;
 [[3,2.6,4],[3,5.5,5],[8.5,9.1,9]].forEach(p=>s+=chip(p[0],p[1],p[2],'#2f80ed'));[[11.5,2.5,3],[17,2.8,11],[11.5,9.1,8],[15.2,7.2,7]].forEach(p=>s+=chip(p[0],p[1],p[2],'#e63946'));
 s+=`<path d='M.5 8.6L14.4 7.2' stroke='#0b1b2e' stroke-width='.16' marker-end='url(#cp)'/>`+num(6,7.3,1);
 [[.2],[15.3]].forEach(([x0])=>['Float','Jump','Tops.'].forEach((t,i)=>s+=box(x0+i*1.52,11.9,1.46,t,!i,.5)));
 ['#','+','!','-','/','='].forEach((t,i)=>s+=box(5.6+i*1.48,11.9,1.4,t,0,.9));
 s+=num(2.5,14,2)+num(17.6,14,2)+num(10,14,3);return s+'</svg>'};

const LESSONS=[
 {t:'Was du als Scout tust',h:()=>`<p>Du hältst fest, <b>wer was wohin und wie gut</b> gespielt hat. Daraus werden später Antworten: Wo verlieren wir Punkte? Wohin greift die Gegnerin an? Wer braucht Unterstützung in der Annahme?</p>
  <p><b>Du musst nicht jede Berührung erfassen.</b> Aufschlag, Annahme und Angriff reichen für den Anfang. Alles andere rechnet die App dazu oder du schaltest es später ein.</p>
  <ul><li>Am besten sitzt du erhöht oder hinter der Grundlinie, von dort sind die Ballwege gut zu sehen.</li><li>Schau erst auf den Ball, dann tippen. Eine Sekunde Verzögerung ist normal.</li><li>Ballwechsel verpasst? In Ruhe weiter erfassen und den Punkt später über <b>Korrigieren</b> nachtragen. Ein richtiger Punktestand ist wichtiger als jede einzelne Aktion.</li></ul>`},
 {t:'Feld und Zonen',h:()=>zonePic()+`<p>Jede Feldhälfte hat neun Zonen. Die sechs Grundpositionen sind 1 bis 6, dazu 7, 8 und 9 in der Mitte. Gezählt wird immer aus Sicht der Mannschaft, die auf dieser Seite steht, mit Blick zum Netz.</p>
  <p>Die <b>Zonennummern</b> musst du dir nicht merken: Du <b>ziehst eine Linie</b> von der Spielerin dorthin, wo der Ball hingeht. Die App liest Startzone und Zielzone selbst ab.</p>${capturePic()}<p class='fine'><b>1</b> Linie ziehen. <b>2</b> Art nur antippen, wenn es nicht Float (Aufschlag) oder Hart (Angriff) war. <b>3</b> Bewerten. Im Hinweis steht, wen du gerade bewertest.</p><p>Jede Zone ist noch in vier Unterfelder <b>A bis D</b> geteilt, aus Sicht der Mannschaft mit Blick zum Netz: <b>A</b> hinten rechts, <b>B</b> vorn rechts, <b>C</b> vorn links, <b>D</b> hinten links. Aufschlagen darf man von überall hinter der Grundlinie, die App merkt sich die Stelle als 1, 9, 6, 7 oder 5. Beim Angriff zählt, wo die Linie beginnt (<b>Startpunkt</b>): Daraus wählt die App die Angreiferin vor, zum Beispiel Zone 4 die Außenangreiferin am Netz, Zone 8 die Angreiferin aus dem Hinterfeld. Beginnst du direkt auf einer Spielerin, gilt sie.</p>`},
 {t:'Ein Ballwechsel',h:()=>`<div class='chain'><span>Aufschlag</span><i>→</i><span>Annahme</span><i>→</i><span>Zuspiel</span><i>→</i><span>Angriff</span><i>→</i><span>Block / Abwehr</span></div>
  <ol><li><b>Aufschlag:</b> Linie vom Aufschlagfeld dorthin ziehen, wo der Ball ankommt.</li><li><b>Annahme bewerten.</b> Den Aufschlag bewertet die App daraus automatisch: eine negative Annahme bedeutet einen positiven Aufschlag.</li><li><b>Angriff:</b> Linie von der Angreiferin zum Ziel ziehen, dann das Ergebnis antippen.</li><li>Geht der Ball weiter, folgt der nächste Angriff. Endet er, zählt die App den Punkt und dreht die Rotation.</li></ol>`},
 {t:'Die Bewertungen',h:()=>`<table class='hlt zt'><tr><th></th><th>Annahme und Abwehr</th><th></th><th>Angriff</th></tr>
  <tr><td><b>#</b></td><td>perfekt: alle Angreiferinnen anspielbar</td><td><b>#</b></td><td>direkter Punkt</td></tr><tr><td><b>+</b></td><td>positiv: erstes Tempo möglich</td><td><b>+</b></td><td>positiv: der Gegner kann nur einen Dankeball zurückspielen</td></tr>
  <tr><td><b>!</b></td><td>eingeschränkt: kein erstes Tempo möglich</td><td><b>!</b></td><td>Blockkontrolle: Ball kommt vom Block zurück, eigene Mannschaft spielt weiter</td></tr><tr><td><b>-</b></td><td>negativ: nur noch ein Notzuspiel</td><td><b>-</b></td><td>abgewehrt: der Gegner spielt weiter</td></tr>
  <tr><td><b>/</b></td><td>Überpass: Ball geht direkt zum Gegner, kein eigener Angriff</td><td><b>/</b></td><td>geblockt: Punkt für den Gegner</td></tr><tr><td><b>=</b></td><td>Fehler: Ball nicht mehr spielbar</td><td><b>=</b></td><td>Fehler: Aus oder Netz</td></tr></table>
  <p>Bewertet wird immer das <b>Ergebnis</b>, nicht die Technik. Am Anfang reicht das Profil „Einfach“: Annahme <b>+ ! - =</b>, Angriff <b># - / =</b>. Ein <b>Dankeball</b> ist ein leichter Ball ohne Angriff. Er wird nicht eigens erfasst.</p>`},
 {t:'Rotation, Läufer, Libero',h:()=>rotPic()+`<p>Gewinnt eine Mannschaft das Aufschlagrecht zurück, rückt jede Spielerin eine Position weiter. Der <b>Läufer</b> heißt nach der Zone, auf der die Zuspielerin steht (Läufer 1 = Zuspielerin auf Zone 1, Läufer 6 = Zone 6). Sie folgen in der Reihenfolge 1, 6, 5, 4, 3, 2.</p>
  <p>Der <b>Libero</b> kommt nur ins Hinterfeld, meist für die Mittelblockerin, und zählt nicht als Wechsel. Die App wechselt ihn nach dem Libero-Plan selbst ein und aus. Von Hand geht es durch Ziehen oder über den Knopf „Libero“.</p>`},
 {t:'Was die Zahlen sagen',h:()=>`<ul><li><b>Punktquote (Kill %):</b> Angriffe, die direkt Punkt sind.</li><li><b>Effizienz:</b> (Punkte − Fehler − geblockt) geteilt durch alle Angriffe. Kann negativ sein.</li><li><b>Annahme positiv:</b> Anteil # und +. Er zeigt, wie oft ein variabler Angriff möglich war.</li><li><b>Side-out:</b> Punkt, wenn der Gegner aufschlägt. <b>Breakpoint:</b> Punkt bei eigenem Aufschlag.</li></ul>
  <p>Vorsicht bei kleinen Zahlen: 2 von 2 belegt noch keine Stärke. In der Pause hilft der Knopf <b>Coach-Info</b>, er nennt nur, was auffällt.</p>`}];

const QUIZ=[
 ['R','Der Aufschlag kommt flach. Die Annahme geht genau ans Netz zur Zuspielposition, sie kann auch die Mitte schnell anspielen.','#','Perfekt: alle Angreiferinnen sind anspielbar.'],
 ['R','Die Annahme kommt zwei Meter vom Netz. Die Zuspielerin erreicht den Ball gut, ein schneller Angriff über die Mitte ist noch möglich.','+','Positiv: das erste Tempo ist möglich.'],
 ['R','Die Annahme fliegt hoch Richtung Drei-Meter-Linie. Ein schneller Angriff ist nicht mehr möglich, die Zuspielerin spielt hoch nach außen.','!','Eingeschränkt: kein erstes Tempo möglich.'],
 ['R','Die Annahme springt weit nach hinten. Eine Mitspielerin kann den Ball nur noch hoch nach vorne spielen.','-','Negativ: nur noch ein Notzuspiel.'],
 ['R','Die Annahme fliegt direkt über das Netz zum Gegner.','/','Überpass: der Ball geht direkt zum Gegner.'],
 ['R','Der Aufschlag trifft die Annahmespielerin am Unterarm und der Ball fliegt ins Aus.','=','Annahmefehler, für die Aufschlägerin ein Ass.'],
 ['A','Die Angreiferin schlägt hart diagonal, der Ball landet unberührt im Feld.','#','Direkter Punkt.'],
 ['A','Der Angriff wird von der Abwehr gerade noch erreicht und als hoher, leichter Ball zurückgespielt.','+','Positiv: der Gegner kann nur einen Dankeball zurückspielen.'],
 ['A','Der Block berührt den Ball, er kommt auf der eigenen Seite herunter und wird weitergespielt.','!','Blockkontrolle: die eigene Mannschaft spielt weiter.'],
 ['A','Der Gegner wehrt den Angriff sauber ab und baut selbst einen Angriff auf.','-','Abgewehrt, der Ballwechsel läuft normal weiter.'],
 ['A','Der Ball prallt vom Block ab und fällt direkt vor der Angreiferin zu Boden.','/','Geblockt: Punkt für den Gegner.'],
 ['A','Der Angriff geht einen halben Meter hinter die Grundlinie, niemand hat ihn berührt.','=','Angriffsfehler.'],
 ['D','Die Abwehr hält einen harten Ball hoch in die Feldmitte nach vorne, die Zuspielerin kann alle Angreiferinnen anspielen.','#','Perfekt: alle Angreiferinnen sind anspielbar.'],
 ['D','Die Abwehr berührt den Ball nur, er fliegt hinter die Bank.','=','Fehler: der Ball ist nicht mehr spielbar.']];
const toScale=(a,r)=>opt().rd!='simple'?r:a=='A'?(r=='+'||r=='!'?'-':r):(r=='#'?'+':r=='/'?'-':r);

/* Bewertungslogik: welche Frage führt zu welchem Zeichen */
const LOGIC={
 full:{
  R:{'#':'Perfekt: alle Angreiferinnen sind anspielbar.','+':'Positiv: das erste Tempo ist möglich, die Zuspielerin muss sich bewegen.','!':'Eingeschränkt: kein erstes Tempo möglich, meist Zuspiel nach außen.','-':'Negativ: nur noch ein Notzuspiel.','/':'Überpass: der Ball geht direkt zum Gegner.','=':'Fehler: der Ball ist nicht mehr spielbar.'},
  A:{'#':'Punkt für die angreifende Mannschaft.','+':'Positiv: der Gegner kann nur einen Dankeball zurückspielen.','!':'Blockkontrolle: der Ball kommt vom Block zurück, die eigene Mannschaft spielt weiter.','-':'Abgewehrt: der Gegner baut einen eigenen Angriff auf.','/':'Geblockt: Punkt für den Gegner.','=':'Fehler: Aus oder Netz, Punkt für den Gegner.'},
  D:{'#':'Perfekt: alle Angreiferinnen sind anspielbar.','+':'Positiv: das erste Tempo ist möglich.','!':'Eingeschränkt: kein erstes Tempo möglich.','-':'Negativ: nur noch ein Notzuspiel.','/':'Überpass: der Ball geht direkt zum Gegner.','=':'Fehler: der Ball ist nicht mehr spielbar.'}},
 simple:{
  R:{'+':'Positiv: das erste Tempo ist möglich (auch perfekt).','!':'Eingeschränkt: kein erstes Tempo möglich.','-':'Negativ: nur ein Notzuspiel oder Überpass.','=':'Fehler: der Ball ist nicht mehr spielbar.'},
  A:{'#':'Punkt für die angreifende Mannschaft.','-':'Abgewehrt: der Ballwechsel läuft weiter.','/':'Geblockt: Punkt für den Gegner.','=':'Fehler: Aus oder Netz.'},
  D:{'+':'Positiv: das erste Tempo ist möglich (auch perfekt).','!':'Eingeschränkt: kein erstes Tempo möglich.','-':'Negativ: nur ein Notzuspiel oder Überpass.','=':'Fehler: der Ball ist nicht mehr spielbar.'}}};
const PATH={R:'Vorgehen: 1. Ist der Ball nicht mehr spielbar? Dann =. 2. Geht er direkt zum Gegner? Dann /. 3. Sonst: Welche Angreiferinnen kann die Zuspielerin anspielen? Alle #, mit erstem Tempo +, ohne erstes Tempo !, nur Notzuspiel -.',
 D:'Vorgehen: 1. Ist der Ball nicht mehr spielbar? Dann =. 2. Geht er direkt zum Gegner? Dann /. 3. Sonst wie bei der Annahme: Welche Angreiferinnen sind anspielbar?',
 A:'Vorgehen: 1. Ist der Ballwechsel beendet? Eigener Punkt #, geblockt /, eigener Fehler =. 2. Läuft er weiter: Kommt der Ball vom Block zurück (!), spielt der Gegner nur einen Dankeball (+) oder baut er einen Angriff auf (-)?'};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=0|Math.random()*(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* gemischt, dieselbe Aktion möglichst nicht öfter als zweimal hintereinander */
const quizOrder=()=>{let o;for(let n=0;n<30;n++){o=shuffle(QUIZ.map((_,i)=>i));if(!o.some((v,i)=>i>1&&QUIZ[v][0]==QUIZ[o[i-1]][0]&&QUIZ[v][0]==QUIZ[o[i-2]][0]))break}return o};
function logicHtml(a,right,sel){const L=LOGIC[opt().rd=='simple'?'simple':'full'][a];
 return`<div class='logic'><h4>Bewertungslogik ${a=='R'?'bei der Annahme':a=='D'?'bei der Abwehr':'beim Angriff'}</h4><table><tr><th>Bewertung</th><th>Bedeutung</th>${a=='R'?'<th>Aufschlag</th>':''}</tr>${rlab(a).map(([v])=>`<tr class='${v==right?'ok':v==sel?'no':''}'><td><b>${v}</b></td><td>${L[v]||''}</td>${a=='R'?`<td><b>${R2S[v]}</b></td>`:''}</tr>`).join('')}</table><p class='fine'>${PATH[a]}</p></div>`}

const CHECK=['Teams mit Trikotnummern anlegen, „Unsere Mannschaft“ markieren.','Profil wählen. Beim ersten Mal „Einfach“.','Akku laden, Bildschirmsperre ausschalten.','App einmal ohne Internet öffnen: So siehst du vorher, ob sie in der Halle ohne Netz startet.','Vor dem Satz: Aufstellung vom Schiedsgericht oder vom Einspielen ablesen, Zuspielerin (Z) prüfen.','Nach jedem Satz Punktestand mit dem Anschreiber vergleichen.','Nach dem Spiel unter „Start“ eine Sicherung speichern.'];

function vLearn(){const s=UI.ls;
 if(UI.dr)return vDrill();
 if(s!=null){const l=LESSONS[s];return`<div class='pad learn'><div class='row'><button data-a='ls' data-v='-1'>Übersicht</button><span class='msg'>Grundlagen ${s+1} von ${LESSONS.length}</span></div><div class='lesson'><h2>${l.t}</h2>${l.h()}</div><div class='row'>${s?`<button data-a='ls' data-v='${s-1}'>Zurück</button>`:''}<button class='on' data-a='ls' data-v='${s<LESSONS.length-1?s+1:-1}'>${s<LESSONS.length-1?'Weiter':'Fertig'}</button></div></div>`}
 if(UI.qz){const q=UI.qz;if(q.i>=QUIZ.length)return`<div class='pad learn'><div class='lesson'><h2>Abgeschlossen</h2><p><b>${q.ok} von ${QUIZ.length}</b> richtig. ${q.ok>=12?'Sehr sicher. Als Nächstes eignet sich das Üben am Spielfeld oder ein Testspiel.':q.ok>=9?'Gute Grundlage. Eine zweite Runde festigt die Grenzfälle.':'Bitte noch einmal „Die Bewertungen“ lesen und den Trainer wiederholen.'}</p><div class='row'><button class='on' data-a='qzs'>Noch einmal</button><button data-a='qzx'>Zur Übersicht</button></div></div></div>`;
  const[a,text,r,why]=QUIZ[q.ord[q.i]],right=toScale(a,r);
  return`<div class='pad learn'><div class='row'><button data-a='qzx'>Übersicht</button><span class='msg'>Situation ${q.i+1} von ${QUIZ.length} · ${q.ok} richtig</span></div><div class='lesson'><h2>${AL7[a]} bewerten</h2><p class='scen'>${text}</p>
  <div class='rate2 qzr'>${rlab(a).map(([v,l])=>`<button data-a='qzr' data-v='${v}' data-r='${v}' class='${q.sel?(v==right?'ok':v==q.sel?'no':'dim'):''}'><b>${v}</b>${l}</button>`).join('')}</div>
  ${q.sel?`<p class='fb ${q.sel==right?'ok':'no'}'><b>${q.sel==right?'Richtig.':'Richtig wäre '+right+'.'}</b> ${why}</p><button class='on' data-a='qzn'>Weiter</button>${logicHtml(a,right,q.sel)}`:''}</div></div>`}
 const card=(n,t,d,btn)=>`<div class='lcard'><span class='ln'>${n}</span><div><h3>${t}</h3><p>${d}</p>${btn}</div></div>`;
 return`<div class='pad learn'><h2>Scouting lernen</h2><p>Am besten in dieser Reihenfolge, etwa 45 Minuten. Die Übungen 3 bis 6 kannst du immer wieder machen. Nichts davon verändert deine gespeicherten Spiele.</p>${tribSet()?`<p class='fine'>Die Tribünen-Ansicht ist an: Die Übungen 3, 4 und 6 zeigen das Feld ebenso gedreht.</p>`:''}
 ${card(1,'Grundlagen lesen',LESSONS.map(l=>l.t).join(' · '),`<div class='row'><button class='on' data-a='ls' data-v='0'>Grundlagen starten</button></div>`)}
 ${card(2,'Üben am Spielfeld','Geführte Ballwechsel auf dem echten Erfassungsfeld: Aufschlag, Annahme, Angriff, Korrigieren.'+(S.tutDone?' <b>Schon einmal abgeschlossen.</b>':''),`<div class='row'><button class='on' data-a='tutgo'>Übung starten</button></div>`)}
 ${card(3,'Linien treffen',`Die App nennt Zonen, du ziehst die Linie. ${DRN} Aufgaben je Stufe, mit Zeit.`,`<div class='row'>${[1,2,3].map(v=>`<button class='${v==1?'on':''}' data-a='drgo' data-k='line' data-v='${v}'>${LINELAB[v]}${bestText('line',v)?` <small>${bestText('line',v)}</small>`:''}</button>`).join('')}</div>`)}
 ${card(4,'Zuschauen und nachzeichnen',`Ein Ball fliegt übers Feld, danach zeichnest du seinen Weg. Wie in der Halle: erst beobachten, dann zeichnen.`,`<div class='row'>${SEELAB.map((l,v)=>`<button class='${v==0?'on':''}' data-a='drgo' data-k='see' data-v='${v}'>${l}${bestText('see',v)?` <small>${bestText('see',v)}</small>`:''}</button>`).join('')}</div>`)}
 ${card(5,'Bewertungstrainer',QUIZ.length+' Spielsituationen, du wählst die Bewertung. Gemischte Reihenfolge, mit Erklärung der Bewertungslogik. Stufen wie in deinem Profil.',`<div class='row'><button class='on' data-a='qzs'>Trainer starten</button></div>`)}
 ${card(6,'Ballwechsel selbst erfassen',`${RALLY.length} Ballwechsel auf dem echten Erfassungsfeld, ohne Anleitung. Du liest, was passiert, erfasst es, und die App prüft es.`+((S.best||{}).rally?` <b>Bisher bestes Ergebnis: ${S.best.rally.h} von ${S.best.rally.n}.</b>`:''),`<div class='row'><button class='on' data-a='rygo'>Ballwechsel starten</button></div>`)}
 ${card(7,'Vor dem ersten echten Spiel',`Danach ein Testspiel auf der Startseite ausprobieren.`,`<ul class='chk'>${CHECK.map(c=>`<li><label><input type='checkbox'> ${c}</label></li>`).join('')}</ul>`)}</div>`}

/* ---------- Üben am Spielfeld ---------- */
const tlast=act=>{const g=G();for(let i=g.ev.length-1;i>=0;i--)if(g.ev[i].act==act)return g.ev[i];return null};
const tcount=act=>G().ev.filter(e=>e.act==act).length;
const rateBtn=v=>`[data-a='res'][data-v='${v}']`;
/* need: nötiger Zustand erreicht; auto: Schritt vorführen; demo: Linie auf dem Feld; mark: hervorgehobene Elemente */
const STEPS=[
 {t:'Das Erfassungsfeld',x:'Links steht deine Mannschaft, rechts der Gegner. Oben der Spielstand, unten die Bewertungen. Gleich schlägt der Gegner auf (Ball rechts oben).',btn:'Übung beginnen'},
 {t:'Aufschlag zeichnen',x:'Der Gegner schlägt auf. Ziehe mit dem Finger eine Linie von rechts außen dorthin, wo der Ball ankommt: folge dem blinkenden Pfeil.',demo:[19.5,8,4.2,5.5],need:()=>!!pend.sv,auto:()=>ovEnd(19.5,8,4.2,5.5)},
 {t:'Aufschlagart wählen',x:'Es war ein Sprungflatterball. Tippe neben der Bewertung auf „Jump“. Ohne Auswahl zählt „Float“.',mark:".ttype button[data-v='J']",need:()=>!!(pend.x&&pend.x.ty=='J'),auto:()=>act('ty',{c:'S',v:'J'})},
 {t:'Annahme bewerten',x:'Die Annahme ist positiv: Ein schneller Angriff ist möglich, die Zuspielerin muss sich aber bewegen. Tippe auf „+“. Die App bewertet den Aufschlag passend dazu selbst.',mark:rateBtn('+'),need:()=>(tlast('R')||{}).res=='+',made:()=>tcount('R'),auto:()=>resolve(G(),'+')},
 {t:'Angriff zeichnen',x:'Der Angriff kommt von vorne links: Zone 4. Beim Ziehen zählt, wo die Linie beginnt. Jede Zone hat vier Unterfelder A bis D, und die App wählt die passende Angreiferin vor. Ziehe vom Pfeilanfang zum Ziel.',demo:[9.1,2.9,16,8.8],need:()=>pend.act=='A',auto:()=>ovEnd(9.1,2.9,16,8.8)},
 {t:'Startzone prüfen',x:'In der Hinweiszeile steht, wer angegriffen hat und von wo: „aus 4B nach …“. Die Außenangreiferin am Netz ist schon gewählt. War es eine andere Spielerin, tippe auf dem Feld ihr Trikot an.',btn:'Stimmt, weiter'},
 {t:'Punkt!',x:'Der Ball landet im Feld. Tippe auf „#“. Die Angreiferin hat die App am Startpunkt erkannt; bei Bedarf auf dem Feld ein anderes Trikot antippen.',mark:rateBtn('#'),need:()=>(tlast('A')||{}).res=='#',made:()=>tcount('A'),auto:()=>resolve(G(),'#')},
 {t:'Was gerade passiert ist',x:'1:0 für dich. Weil vorher der Gegner aufgeschlagen hat, hat deine Mannschaft das Aufschlagrecht und ist eine Position weitergerückt. Das übernimmt die App.',btn:'Weiter'},
 {t:'Eigener Aufschlag',x:'Jetzt schlägst du auf. Linie von links außen ins rechte Feld ziehen.',demo:[.5,8.5,15.5,5.5],need:()=>!!pend.sv,auto:()=>ovEnd(.5,8.5,15.5,5.5)},
 {t:'Gegnerische Annahme',x:'Der Gegner nimmt perfekt an. Tippe auf „#“. Der eigene Aufschlag wird dadurch negativ bewertet.',mark:rateBtn('#'),need:()=>(tlast('R')||{}).res=='#',made:()=>tcount('R'),auto:()=>resolve(G(),'#')},
 {t:'Gegnerischer Angriff',x:'Der Gegner greift an. Ziehe die Linie von seinem Feld in deines.',demo:[11.5,8.5,4,3],need:()=>pend.act=='A'&&pend.k=='A',auto:()=>ovEnd(11.5,8.5,4,3)},
 {t:'Abgewehrt',x:'Deine Mannschaft wehrt den Ball ab. Bewerte den Angriff mit „-“: der Ballwechsel läuft weiter.',mark:rateBtn('-'),need:()=>(tlast('A')||{}).res=='-',made:()=>tcount('A'),auto:()=>resolve(G(),'-')},
 {t:'Gegenangriff',x:'Jetzt aus dem Hinterfeld: Start in der Mitte hinter der Drei-Meter-Linie, Zone 8 (Pipe). Die App wählt die Angreiferin aus dem Hinterfeld.',demo:[5.4,5.5,17.5,2.5],need:()=>pend.act=='A'&&pend.k=='H',auto:()=>ovEnd(5.4,5.5,17.5,2.5)},
 {t:'Ein Fehler',x:'Der Ball geht knapp ins Aus. Tippe auf „=“: Punkt für den Gegner.',mark:rateBtn('='),need:()=>(tlast('A')||{}).res=='=',made:()=>tcount('A'),auto:()=>resolve(G(),'=')},
 {t:'Falsche Eingabe: Rückgängig',x:'Angenommen, der Ball war doch im Feld. Tippe auf „Rückgängig“. Die letzte Aktion und der Punkt werden entfernt.',mark:"[data-a='undo']",need:()=>tcount('A')<UI.tut.n,auto:()=>{undo();pend={}}},
 {t:'Noch einmal richtig',x:'Ziehe den Angriff erneut aus Zone 8 und bewerte mit „#“.',demo:[5.4,5.5,17.5,2.5],mark:rateBtn('#'),need:()=>{const e=G().ev[G().ev.length-1];return!!e&&e.act=='A'&&e.k=='H'&&e.res=='#'},auto:()=>{ovEnd(5.4,5.5,17.5,2.5);resolve(G(),'#')}},
 {t:'Coach-Info',x:'In Auszeit und Satzpause hilft „Coach-Info“: Sie fasst zusammen, was auffällt. Tippe darauf und schließe das Fenster wieder.',mark:"[data-a='brief']",need:()=>!!UI.tut.brief&&!UI.brief,auto:()=>{UI.tut.brief=1;UI.brief=null}},
 {t:'Fertig',x:'Du kannst Aufschlag, Annahme, Angriff und Korrigieren. Mehr braucht ein erstes Spiel nicht. Fehler, die du erst ein paar Punkte später merkst, behebst du mit „Korrigieren“. Als Nächstes: Bewertungstrainer oder auf der Startseite „Angefangenes Spiel“ laden.',btn:'Übung beenden',end:1}];

function practiceState(){const mk=(id,name,own,first,col)=>({id,name,own,col:{c:col,s:1},players:[[1,'Anna','S'],[5,'Mia','AA'],[9,'Jana','MB'],[11,'Sara','D'],[7,'Lea','AA'],[12,'Eva','MB'],[3,'Lisa','L']].map(([n,nm,pos])=>({n:n+first,name:nm,pos}))});
 const s={teams:[mk('_th','Übungsteam',1,0,'allianz'),mk('_ta','Übungsgegner',0,20,'rot')],games:[],cur:'',rfd:{},tutDone:S.tutDone,
  opt:{rd:'full',ty:1,blk:0,dig:0,set:0,nb:0,call:0,af:'fix',rsA:1,rsS:1,win:3,p:25}};
 return s}
/* Frisches Uebungsspiel. Die Einstellungen dieses Geraets (Tribuenen-Ansicht) gelten auch hier */
function practiceGame(srv,dev){S=practiceState();if(dev)S.dev=dev;
 const g=mkGame('_th','_ta',1,srv,[0,1,5,9,11,7,12],[0,21,25,29,31,27,32],1,21);g.m=g.id;g.lpick={H:3,A:23};g.fmt={w:3,p:25,tb:15};snap(g);autoLib(g,'H');autoLib(g,'A');g.hint='';S.games.push(g);S.cur=g.id;
 pend={};msg='';UI.su=null;UI.sty='F';UI.aty='h';UI.brief=null;UI.bp=null;UI.sub=0;UI.pm=null;UI.lpp=null;tab='live'}
function tutStart(){UI.tut={i:0,bak:JSON.stringify(S),n:0,brief:0};practiceGame('A')}
function tutEnd(done){if(!UI.tut)return;const dev=S.dev;S=JSON.parse(UI.tut.bak);if(dev)S.dev=dev;UI.tut=null;UI.brief=null;pend={};msg='';tab='learn';if(done){S.tutDone=1}save()}
function tutNext(){const t=UI.tut;t.i++;const st=STEPS[t.i];t.n=tcount('A');t.base=st&&st.made?st.made():0;t.brief=0}
function tutCard(){const t=UI.tut,m=document.getElementById('v').classList;m.remove('rly');if(!t||tab!='live'){m.remove('tutm');return''}
 if(t.rally!=null)return rallyCard();
 while(STEPS[t.i].need&&STEPS[t.i].need())tutNext();
 const st=STEPS[t.i],wrong=st.made&&st.made()>t.base;
 document.getElementById('v').classList.add('tutm');
 return`<div class='tutcard${wrong?' warn':''}'><div class='th1'><b>Übung ${t.i+1}/${STEPS.length}: ${st.t}</b><span class='tp'><i style='width:${Math.round(t.i/(STEPS.length-1)*100)}%'></i></span></div>
 <p>${wrong?'Das war eine andere Bewertung. Tippe auf „Rückgängig“ und versuche es noch einmal.':st.x}</p>
 <div class='tb'>${st.btn?`<button class='on' data-a='${st.end?'tutdone':'tutnx'}'>${st.btn}</button>`:`<button data-a='tutauto'>Schritt vorführen</button>`}<button data-a='tutx'>Beenden</button></div></div>`}
function tutMarks(){const t=UI.tut;if(!t||t.rally!=null||tab!='live')return;const st=STEPS[t.i];
 if(st.mark)document.querySelectorAll('#v '+st.mark).forEach(e=>e.classList.add('tpulse'));
 const ct=document.querySelector('#v .ct');if(st.demo&&ct&&!pend.act){const[a,b,c,d]=st.demo;
  ct.insertAdjacentHTML('beforeend',`<svg class='tdemo' viewBox='0 0 20 11' preserveAspectRatio='none'><path d='M${a} ${b}L${c} ${d}'/><circle class='s' cx='${a}' cy='${b}' r='.45'/><circle class='e' cx='${c}' cy='${d}' r='.45'/><circle class='m' r='.3'><animateMotion dur='1.6s' repeatCount='indefinite' path='M${a} ${b}L${c} ${d}'/></circle></svg>`)}}

Object.assign(A7,{
 ls:(a,d)=>{UI.ls=+d.v<0?null:+d.v;window.scrollTo(0,0);const m=document.getElementById('v');if(m)m.scrollTop=0},
 qzs:()=>{UI.qz={i:0,ok:0,sel:'',ord:quizOrder()}},qzx:()=>{UI.qz=null},
 qzr:(a,d)=>{const q=UI.qz;if(q.sel)return;q.sel=d.r;const[k,,r]=QUIZ[q.ord[q.i]];if(d.r==toScale(k,r))q.ok++},
 qzn:()=>{UI.qz.i++;UI.qz.sel=''},
 tutgo:()=>{tutStart()},tutnx:()=>{tutNext()},tutx:()=>{tutEnd()},tutdone:()=>{tutEnd(1)},
 tutauto:()=>{const st=STEPS[UI.tut.i];if(st.made&&st.made()>UI.tut.base){undo();pend={}}if(st.auto)st.auto()}
});
