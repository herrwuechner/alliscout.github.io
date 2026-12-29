// Zonen und Unterfelder wie ueblich benannt (A hinten rechts, B vorn rechts, C vorn links, D hinten links),
// Aufschlag-Startzonen 1 9 6 7 5 und Aufbau der DVW-Datei
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
 const ok=(n,v,i)=>console.log((v?'ok   ':'FAIL ')+n+(v?'':' '+JSON.stringify(i)));
 const p=await b.newPage({viewport:{width:1180,height:820}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await p.goto(process.env.ALLI_URL);await p.waitForTimeout(400);
 await p.locator("[data-a='htest'][data-v='halb']").click();await p.waitForTimeout(500);if(await p.locator('.dlg button.on').count())await p.locator('.dlg button.on').first().click();await p.waitForTimeout(200);

 /* Unterfelder: je Mannschaft mit Blick zum Netz, in beiden Seitenlagen */
 const z=await p.evaluate(()=>{const out=[];for(const sw of[0,1]){G().sw=sw;for(const k of['H','A']){
   /* d = Meter vom Netz, l = Meter von links aus Sicht der Mannschaft */
   const at=(d,l)=>{const left=(k=='H')!=!!sw;return left?[10-d,1+l]:[10+d,10-l]};
   const want={A:[2.2,2.2],B:[.8,2.2],C:[.8,.8],D:[2.2,.8]};
   for(const L in want){const g=geo(...at(...want[L]));out.push([sw,k,L,g.k,g.z,szl(g.s)])}}}
  G().sw=0;return out});
 ok('Unterfelder A bis D liegen richtig, fuer beide Mannschaften und nach Seitenwechsel',z.length==16&&z.every(q=>q[3]==q[1]&&q[4]==4&&q[5]==q[2]),z.filter(q=>q[5]!=q[2]||q[4]!=4));
 ok('Bezeichnung beim Verschieben der Annahme passt dazu',await p.evaluate(()=>snapLab(.75,.75)=='4C'&&snapLab(.75,2.25)=='4B'&&snapLab(2.25,2.25)=='4A'&&snapLab(2.25,.75)=='4D'),0);
 const s=await p.evaluate(()=>[0.2,2,4.5,6,8.8].map(l=>[srvZone(.5,1+l),srvZone(19.5,10-l)]));
 ok('Aufschlag: von links nach rechts 5, 7, 6, 9, 1 (beide Seiten)',JSON.stringify(s)=='[[5,5],[7,7],[6,6],[9,9],[1,1]]',s);

 /* Ein Ballwechsel mit bekannten Orten, dann die Datei pruefen */
 await p.evaluate(()=>{setProf('l3');tab='live';msg='';save();render()});await p.waitForTimeout(200);
 if(await p.locator("[data-a='sec']").count()){await p.locator("[data-a='sec']").first().click();await p.locator("[data-a='start']").first().click();await p.waitForTimeout(200)}
 const r=await p.evaluate(()=>{const g=G(),sv=g.srv,o=opp(sv),n0=g.ev.length,
   at=(k,d,l)=>{const left=(k=='H')!=!!sw();return left?[10-d,1+l]:[10+d,10-l]},behind=(k,l)=>at(k,9.5,l);
  UI.sty='J';ovEnd(...behind(sv,3),...at(o,8.2,1));const so=pend.x.fz;resolve(G(),'+');
  ovEnd(...at(o,.8,.8),...at(sv,7.5,8.3));pend.tp='1';resolve(G(),'#');
  return{sv,o,so,ev:G().ev.slice(n0).map(e=>[e.act,e.k,e.fz,e.to,szl(e.ts),e.ty]),txt:dvwG(G())}});
 const L=r.txt.split('\n'),i=L.indexOf('[3SCOUT]'),codes=L.slice(i+1).map(l=>l.split(';')[0]),mk=k=>k=='H'?'\\*':'a';
 ok('Aufschlagstelle wird als Startzone 7 gemerkt',r.so==7,[r.so,r.ev]);
 ok('DVW Aufschlag: Art M, Wertung an der richtigen Stelle, Start 7, Ziel 5 mit Unterfeld',codes.some(c=>new RegExp('^'+mk(r.sv)+'\\d\\dSM[-!+/=#]~~~75[ABCD]$').test(c)),codes.slice(-8));
 ok('DVW Annahme: Startzone des Aufschlags, Ort der Annahme',codes.some(c=>new RegExp('^'+mk(r.o)+'\\d\\dRM\\+~~~75[ABCD]$').test(c)),codes.slice(-8));
 ok('DVW Angriff: Tempo Q, Zone 4 nach Zone 1, Schlagart H',codes.some(c=>new RegExp('^'+mk(r.o)+'\\d\\dAQ#~~~41[ABCD]H').test(c)),codes.slice(-8));
 const all=codes.filter(c=>/^[*a]\d\d[SRABDE]/.test(c)),re=/^[*a]\d\d[SRABDE][HMQTUFON][=\/\-!+#](~{3}[0-9~]([0-9~]([ABCD~]([HPT~][0-4]?)?)?)?)?$/;
 ok('DVW: alle Aktionscodes haben den richtigen Aufbau',all.length>20&&all.every(c=>re.test(c)),all.filter(c=>!re.test(c)).slice(0,6));
 ok('DVW: jede Zeile im Spielteil hat 27 Felder, Satz und Aufschlagposition gefuellt',L.slice(i+1).every(l=>{const f=l.split(';');return f.length==27&&+f[8]>=1&&(l.startsWith('**')||(+f[9]>=1&&+f[10]>=1))}),L.slice(i+1).filter(l=>l.split(';').length!=27).slice(0,3));
 const sec=n=>{const a=L.indexOf('['+n+']'),o=[];for(let j=a+1;j<L.length&&!L[j].startsWith('[');j++)o.push(L[j]);return o};
 ok('DVW: alle Abschnitte vorhanden',['3MATCH','3TEAMS','3MORE','3COMMENTS','3SET','3PLAYERS-H','3PLAYERS-V','3ATTACKCOMBINATION','3SETTERCALL','3WINNINGSYMBOLS','3RESERVE','3SCOUT'].every(n=>L.includes('['+n+']'))&&sec('3SET').length==5,L.filter(l=>l.startsWith('[')));
 const pl=sec('3PLAYERS-H').map(l=>l.split(';')),names=await p.evaluate(()=>T(G().h).players.map(q=>[q.n,q.name]));
 ok('DVW Kader: Trikotnummer im zweiten, Name im zehnten Feld',pl.length==names.length&&pl.every((f,j)=>+f[1]==names[j][0]&&f[9]==names[j][1]&&f.length==18),[pl.slice(0,2),names.slice(0,2)]);
 const by=await p.evaluate(()=>{const u=winBytes('Jörg Čiž\nx');return[...u]});
 ok('DVW: Windows-Zeichensatz und Zeilenende',JSON.stringify(by)==JSON.stringify([74,246,114,103,32,67,105,122,13,10,120]),by);
 ok('Keine Fehler in der Konsole',!errs.length,errs.slice(0,5));
 await b.close()})();
