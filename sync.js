/* sync.js: serverloses Pairing per WebRTC und QR-Code. Keine STUN-/Signaling-Server.
   Host (Erfassung, iPad) erzeugt Angebot-QR, Lesegeraet (iPhone) scannt und zeigt Antwort-QR, Host scannt diese. */
const SYNC=(()=>{
  const P=()=>document.getElementById('pp'),ST=()=>document.getElementById('st');
  let pc=null,dc=null,role='',stream=null,wl=null,raf=0,step='menu',code='',err='',info='',lastEv=0,lastPn=0,lastGid='',lastTeams='',lastSig='',chunks={},cid=0,lastMsg=0,hb=0,gen=0;
  const open_=()=>!!dc&&dc.readyState==='open';

  /* ---------- Status ---------- */
  function setState(){
    const s=ST();if(!s)return;let c='off',t='';
    if(open_()){const age=lastMsg?Math.round((Date.now()-lastMsg)/1000):0;
      if(role==='client'&&lastMsg&&age>12){c='warn';t='\u25cf verbunden, keine Daten seit '+age+' s'}
      else{c='ok';t='\u25cf verbunden'+(role==='client'&&lastMsg?' (vor '+age+' s)':role==='host'?' (Host)':'')}}
    else if(pc){const i=pc.iceConnectionState;
      if(['failed','disconnected','closed'].includes(i)||(dc&&dc.readyState==='closed')){c='bad';t='\u25cf getrennt \u2013 tippen zum Neu-Koppeln'}
      else{c='warn';t='\u25cf koppelt \u2026'}}
    s.className=c;if(c=='off')s.innerHTML=ic('link')+'<span>Koppeln</span>';else s.textContent=t;
  }
  setInterval(setState,2000);

  /* ---------- Kamera, QR ---------- */
  async function cam(){
    if(stream)return stream;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){err='Kamera nicht verf\u00fcgbar (nur \u00fcber HTTPS). Code stattdessen als Text einf\u00fcgen.';return null}
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});return stream}
    catch(e){err=(e&&e.name==='NotAllowedError')?'Kamera blockiert. iOS: Einstellungen \u2192 Safari \u2192 Kamera \u2192 Erlauben (bei installierter App die Seite neu \u00f6ffnen). Alternativ Code als Text einf\u00fcgen.':'Kamera-Fehler: '+(e&&e.message||e);return null}
  }
  const camOff=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  function stopScan(){cancelAnimationFrame(raf);raf=0}
  function startScan(onCode){
    stopScan();const v=document.getElementById('vid');if(!v||!stream)return;
    v.srcObject=stream;v.setAttribute('playsinline','');v.muted=true;v.play().catch(()=>{});
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let last=0;
    const tick=t=>{raf=requestAnimationFrame(tick);if(t-last<120||v.readyState<2||!v.videoWidth)return;last=t;
      const w=v.videoWidth,h=v.videoHeight;cv.width=w;cv.height=h;cx.drawImage(v,0,0,w,h);
      const r=window.jsQR&&jsQR(cx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'});
      if(r&&r.data&&r.data.indexOf('VB1:')===0){stopScan();onCode(r.data)}};
    raf=requestAnimationFrame(tick);
  }
  function qrInto(el,text){
    try{const q=qrcode(0,'L');q.addData(text,'Byte');q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})}
    catch(e){el.textContent='QR-Code zu gro\u00df ('+text.length+' Zeichen). Bitte den Code als Text \u00fcbertragen.'}
  }

  /* ---------- SDP kuerzen und kodieren ---------- */
  /* IPv6-Adressen bleiben drin (ausser fe80): am iPhone-Hotspot ist das unter Umstaenden der einzige Weg */
  function slim(sdp){
    const out=[];let nc=0,n6=0;
    sdp.split(/\r?\n/).forEach(l=>{if(!l)return;
      if(l.indexOf('a=ice-options:trickle')===0)return;
      if(l.indexOf('a=candidate:')===0){const p=l.split(' ');if(p[2]&&p[2].toLowerCase()!=='udp')return;const ip=(p[4]||'').toLowerCase();if(ip.indexOf(':')>=0){if(ip.indexOf('fe80')===0||++n6>3)return}nc++}
      out.push(l)});
    return{sdp:out.join('\r\n')+'\r\n',nc};
  }
  /* Netzlage aus den Adressen beider Seiten: 172.20.10.2 bis .14 sind Geraete an einem iPhone/iPad-Hotspot.
     Der Hotspot-Geber selbst meldet diese Adresse nicht, weil iOS der Web-App nur die Mobilfunk-Verbindung gibt. */
  const addr=sdp=>String(sdp||'').split(/\r?\n/).filter(l=>l.indexOf('a=candidate:')===0).map(l=>l.split(' ')[4]||'');
  const onHot=sdp=>addr(sdp).some(a=>a.indexOf('172.20.10.')===0);
  function hotWarn(){const a=pc&&pc.localDescription&&pc.localDescription.sdp,b=pc&&pc.remoteDescription&&pc.remoteDescription.sdp;if(!a||!b)return'';
    if(onHot(a)===onHot(b))return'';
    return(onHot(a)?'Das andere Ger\u00e4t':'Dieses Ger\u00e4t')+' stellt offenbar selbst den Hotspot. Dann gibt iOS der App dort nur die Mobilfunk-Verbindung, und die Direktverbindung klappt meistens nicht.'}
  const enc=(k,sdp)=>'VB1:'+LZString.compressToEncodedURIComponent(JSON.stringify({k,s:sdp}));
  function dec(txt){
    txt=String(txt||'');const i=txt.indexOf('VB1:');if(i<0)throw new Error('Kein g\u00fcltiger Kopplungscode (muss mit VB1: beginnen).');
    let j=null;try{j=JSON.parse(LZString.decompressFromEncodedURIComponent(txt.slice(i+4).replace(/[\r\n]+/g,'').trim()))}catch(e){}
    if(!j||!j.k||!j.s)throw new Error('Code unvollst\u00e4ndig oder besch\u00e4digt. Bitte neu scannen oder vollst\u00e4ndig einf\u00fcgen.');
    return j;
  }
  function gather(c){return new Promise(res=>{
    if(c.iceGatheringState==='complete')return res();
    const t=setTimeout(res,5000);
    c.addEventListener('icegatheringstatechange',()=>{if(c.iceGatheringState==='complete'){clearTimeout(t);res()}});
    c.addEventListener('icecandidate',e=>{if(!e.candidate){clearTimeout(t);res()}});
  })}

  /* ---------- Verbindung ---------- */
  function closePc(){gen++;try{if(dc)dc.close()}catch(e){}try{if(pc)pc.close()}catch(e){}dc=null;pc=null;clearInterval(hb);hb=0}
  function newPc(){
    closePc();const my=gen;pc=new RTCPeerConnection({iceServers:[]});
    pc.oniceconnectionstatechange=()=>{setState();if(my!==gen)return;if(pc&&pc.iceConnectionState==='failed'&&role==='host'&&!open_()&&step==='connecting')fail();else draw()};pc.onconnectionstatechange=()=>setState();
    return pc;
  }
  function fail(){err=(hotWarn()||'Verbindung kommt nicht zustande. Sind beide Ger\u00e4te im selben WLAN?')+' L\u00f6sungen stehen unter \u201eNeu starten\u201c.';info='';draw()}
  function wireDc(ch){
    dc=ch;
    ch.onopen=()=>{step='connected';err='';info='';camOff();stopScan();wlReq();lastMsg=Date.now();setState();
      if(role==='host'){sendFull();clearInterval(hb);hb=setInterval(()=>send({t:'PING',n:Date.now()}),4000)}
      draw()};
    ch.onclose=()=>{setState();draw()};ch.onerror=()=>{setState()};
    ch.onmessage=e=>onMsg(e.data);
    if(ch.readyState==='open')ch.onopen();
  }
  function send(o){
    if(!open_())return;let s;try{s=JSON.stringify(o)}catch(e){return}
    if(s.length<=15000){dc.send(s);return}
    const id=++cid,n=Math.ceil(s.length/15000);
    for(let i=0;i<n;i++)dc.send(JSON.stringify({t:'CH',id,i,n,d:s.slice(i*15000,(i+1)*15000)}));
  }
  /* Aendert sich rueckwirkend etwas (Korrektur, Satz beendet oder geloescht), wird alles neu gesendet */
  const sig=g=>S.games.filter(x=>(x.m||x.id)===(g.m||g.id)).map(x=>x.id+':'+(x.rev||0)+':'+(x.end?1:0)).join();
  function meta(g){const m=Object.assign({},g);delete m.ev;delete m.pts;delete m.hist;return m}
  function sendFull(){
    const g=G(),mid=g?(g.m||g.id):'';
    const games=S.games.filter(x=>g&&(x.m||x.id)===mid).map(x=>Object.assign({},x,{hist:[]}));
    send({t:'FULL',teams:S.teams,games,cur:S.cur});
    lastSig=g?sig(g):'';lastGid=g?g.id:'';lastTeams=JSON.stringify(S.teams);lastEv=g?g.ev.length:0;lastPn=g?g.pts.length:0;
  }
  function push(){
    if(role!=='host'||!open_())return;
    try{const g=G();if(!g)return;const teams=JSON.stringify(S.teams);
      if(g.id!==lastGid||teams!==lastTeams||sig(g)!==lastSig){sendFull();return}
      const e0=Math.min(lastEv,g.ev.length),p0=Math.min(lastPn,g.pts.length),evs=g.ev.slice(e0),pts=g.pts.slice(p0);
      send({t:evs.length?'ADD_EVENT':(g.ev.length<lastEv?'UNDO':'SCORE_UPDATE'),gid:g.id,e0,evs,p0,pts,m:meta(g)});
      lastEv=g.ev.length;lastPn=g.pts.length;
    }catch(e){}
  }
  function onMsg(raw){
    let m;try{m=JSON.parse(raw)}catch(e){return}
    lastMsg=Date.now();
    if(m.t==='CH'){const c=chunks[m.id]||(chunks[m.id]=[]);c[m.i]=m.d;if(c.filter(Boolean).length===m.n){delete chunks[m.id];onMsg(c.join(''))}return}
    if(role==='host'){if(m.t==='REQ')sendFull();return}
    if(m.t==='PING')return;
    if(m.t==='FULL'){if(!VIEW)own=S;S={teams:m.teams,games:m.games,cur:m.cur,fl:0};VIEW=true;tab='stats';render();setState();return}
    if(m.t==='ADD_EVENT'||m.t==='UNDO'||m.t==='SCORE_UPDATE'){
      const g=S.games.find(x=>x.id===m.gid);
      if(!g||g.ev.length<m.e0||g.pts.length<m.p0){send({t:'REQ'});return}
      g.ev.length=m.e0;m.evs.forEach(e=>g.ev.push(e));g.pts.length=m.p0;m.pts.forEach(p=>g.pts.push(p));
      Object.assign(g,m.m);S.cur=m.gid;render();setState();
    }
  }
  let own=null;
  function resync(){if(role==='host')sendFull();else send({t:'REQ'})}
  function leave(){
    const wasClient=role==='client';closePc();camOff();stopScan();role='';step='menu';code='';err='';info='';
    if(VIEW){/* eigene Daten dieses Geräts wiederherstellen */
      if(own)S=own;own=null;VIEW=false;tab='home';render()}
    setState();draw();
  }

  /* ---------- Wake Lock ---------- */
  async function wlReq(){try{if(!('wakeLock' in navigator)||document.hidden||wl)return;wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;wlReq();if(open_())resync();setState()});
  document.addEventListener('pointerdown',()=>{if(!wl)wlReq()},{passive:true});

  /* ---------- Ablauf ---------- */
  async function hostStart(){
    role='host';step='hostOffer';err='';info='Kamera wird angefragt \u2026';code='';draw();
    await cam();if(stream)info='';
    try{
      newPc();wireDc(pc.createDataChannel('vb',{ordered:true}));
      await pc.setLocalDescription(await pc.createOffer());await gather(pc);
      const r=slim(pc.localDescription.sdp);
      if(!r.nc){err='Keine lokalen Netzwerkadressen gefunden. Mit einem WLAN verbinden und erneut versuchen.';code='';draw();return}
      code=enc('O',r.sdp);info='Schritt 1: Dieses Ger\u00e4t zeigt den Angebots-Code. Das zweite Ger\u00e4t scannt ihn.';
    }catch(e){err='Fehler beim Erzeugen des Codes: '+(e&&e.message||e)}
    draw();
  }
  async function hostScan(){step='hostScan';err='';draw();if(!stream)await cam();draw();if(stream)startScan(handleAnswer)}
  async function handleAnswer(txt){
    try{const d=dec(txt);if(d.k!=='A')throw new Error('Das ist ein Angebots-Code. Hier wird der Antwort-Code vom iPhone erwartet.');
      if(!pc||pc.signalingState!=='have-local-offer')throw new Error('Kein offenes Angebot. Bitte neu starten.');
      await pc.setRemoteDescription({type:'answer',sdp:d.s});step='connecting';err='';info='Verbinde \u2026';draw();
      setTimeout(()=>{if(role==='host'&&!open_()&&step==='connecting')fail()},15000);
    }catch(e){err=e.message||String(e);draw();if(step==='hostScan'&&stream)startScan(handleAnswer)}
  }
  async function clientStart(){role='client';step='clientScan';err='';code='';info='';draw();await cam();draw();if(stream)startScan(handleOffer)}
  async function handleOffer(txt){
    try{const d=dec(txt);if(d.k!=='O')throw new Error('Das ist ein Antwort-Code. Hier wird der Angebots-Code vom iPad erwartet.');
      step='clientWork';info='Antwort wird erzeugt \u2026';err='';draw();
      newPc();pc.ondatachannel=e=>wireDc(e.channel);
      await pc.setRemoteDescription({type:'offer',sdp:d.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);
      const r=slim(pc.localDescription.sdp);if(!r.nc)throw new Error('Keine lokalen Netzwerkadressen. WLAN/Hotspot pr\u00fcfen.');
      code=enc('A',r.sdp);camOff();step='clientAnswer';info='Schritt 2: Zeige diesen Code dem Erfassungsger\u00e4t (dort \u201eWeiter: Antwort scannen\u201c).';err=hotWarn();draw();
    }catch(e){err=e.message||String(e);step='clientScan';draw();if(stream)startScan(handleOffer)}
  }

  /* ---------- Oberflaeche ---------- */
  const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* Welche Netze funktionieren */
  const GUIDE=()=>`<div class="netz"><p><b>Beide Ger\u00e4te ins selbe WLAN</b> (Router daheim oder Hotspot eines dritten Handys).</p><details><summary>Verbindung klappt nicht?</summary>
   <p><b class="ja">Live, zuverl\u00e4ssig:</b> Beide Ger\u00e4te sind <b>Gast im selben WLAN</b>: Router zu Hause, ein kleiner Reise-Router an der Powerbank oder der Hotspot eines <b>dritten</b> Handys. Hat das WLAN kein Internet, auf beiden Ger\u00e4ten die <b>Mobilen Daten ausschalten</b>. Manche Hallen-WLANs sperren die Verbindung zwischen Ger\u00e4ten.</p>
   <p><b class="nein">Meist nicht:</b> iPad oder iPhone stellt selbst den Hotspot f\u00fcr das andere. iOS l\u00e4sst eine Web-App auf dem Hotspot-Geber nur \u00fcber den Mobilfunk senden, nicht in den eigenen Hotspot.</p>
   <p><b>Ohne gemeinsames Netz (Satzpause):</b> Stand als Datei per <b>AirDrop</b> \u00fcbergeben. Auf dem zweiten Ger\u00e4t in \u201eDateien\u201c sichern, dann in AlliScout \u201eNur analysieren\u201c. Ein neuerer Stand ersetzt den alten.</p>
   </details>${!VIEW&&typeof G==='function'&&G()?'<div class="row"><button data-p="share">Aktuellen Spielstand teilen (AirDrop)</button></div>':''}</div>`;
  function draw(){
    const el=P();if(!el||el.hidden)return;let b='';
    const E=err?`<div class="err">${h(err)}</div>`:'',I=info?`<div class="inf">${h(info)}</div>`:'';
    const pasteBox=(lab,act)=>`<details ${err?'open':''}><summary>Code als Text einf\u00fcgen (falls Kamera/Scan nicht klappt)</summary><textarea id="pin" placeholder="VB1:\u2026"></textarea><button data-p="${act}">${lab}</button></details>`;
    const codeBox=`<details><summary>Code als Text anzeigen / kopieren</summary><textarea id="codeTxt" readonly>${h(code)}</textarea><button data-p="copy">Code kopieren</button></details>`;
    if(step==='menu'||step==='connected'){
      if(open_()){b=`<p><b>Verbunden</b> als ${role==='host'?'Host (Erfassung)':'Leseger\u00e4t'}.</p>${E}<div class="row"><button data-p="resync" class="on">Neu synchronisieren</button><button data-p="leave" class="bad">Trennen</button></div><p class="inf">Display bleibt an (Wake Lock, soweit vom Ger\u00e4t unterst\u00fctzt). Bei Verbindungsabbruch: Trennen und neu koppeln, ohne Datenverlust.</p>`}
      else{b=`<p>Das zweite Ger\u00e4t zeigt die Statistik live, nur lesend. Die Daten gehen direkt von Ger\u00e4t zu Ger\u00e4t, ohne Server.</p>${E}<div class="row"><button data-p="host" class="on">Dieses Ger\u00e4t erfasst (Host, iPad)</button><button data-p="client">Dieses Ger\u00e4t liest mit (iPhone)</button></div>${VIEW?'<div class="row"><button data-p="leave" class="bad">Lesemodus verlassen, eigene Daten laden</button></div>':''}${GUIDE()}`}
    }else if(step==='hostOffer'){
      b=`${I}${E}<div id="qrbox"></div>${codeBox}<div class="row"><button data-p="toscan" class="on" ${code?'':'disabled'}>Weiter: Antwort scannen</button></div>${pasteBox('Antwort-Code \u00fcbernehmen','paste')}`;
    }else if(step==='hostScan'){
      b=`<p><b>Schritt 3:</b> Kamera auf den Antwort-Code des zweiten Ger\u00e4ts halten.</p>${E}<video id="vid"></video>${pasteBox('Antwort-Code \u00fcbernehmen','paste')}<div class="row"><button data-p="backoffer">\u2190 Zur\u00fcck zum Angebots-Code</button></div>`;
    }else if(step==='connecting'){
      b=`${I}${E}<div class="row"><button data-p="restart">Neu starten</button></div>`;
    }else if(step==='clientScan'){
      b=`<p><b>Schritt 1:</b> Kamera auf den Angebots-Code des Erfassungsger\u00e4ts halten.</p>${E}<video id="vid"></video>${pasteBox('Angebots-Code \u00fcbernehmen','paste')}`;
    }else if(step==='clientWork'){
      b=`${I}${E}`;
    }else if(step==='clientAnswer'){
      b=`${I}${E}<div id="qrbox"></div>${codeBox}`;
    }
    el.innerHTML=`<div class="pnl"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Geräte koppeln</h3><button data-p="close">Schlie\u00dfen</button></div>${b}</div>`;
    const q=document.getElementById('qrbox');if(q&&code)qrInto(q,code);
    if((step==='hostScan'||step==='clientScan')&&stream){startScan(step==='hostScan'?handleAnswer:handleOffer)}
  }
  function openPanel(){const el=P();el.hidden=false;if(open_())step='connected';else if(!role||step==='connected')step='menu';draw()}
  function closePanel(){const el=P();el.hidden=true;stopScan()}
  async function copyCode(){const t=document.getElementById('codeTxt');try{await navigator.clipboard.writeText(code);info='Code kopiert.'}catch(e){if(t){t.select();document.execCommand&&document.execCommand('copy');info='Code markiert/kopiert.'}}draw()}
  function onPanel(e){
    const b=e.target.closest('[data-p]');if(!b)return;const a=b.dataset.p;
    if(a==='close')closePanel();
    else if(a==='host')hostStart();else if(a==='client')clientStart();
    else if(a==='toscan')hostScan();
    else if(a==='backoffer'){stopScan();step='hostOffer';draw()}
    else if(a==='paste'){const t=(document.getElementById('pin')||{}).value;if(role==='host')handleAnswer(t);else handleOffer(t)}
    else if(a==='share'){A7.share()}else if(a==='copy')copyCode();else if(a==='resync'){resync();info='Neu synchronisiert.';draw()}
    else if(a==='leave'){leave()}
    else if(a==='restart'){leave();step='menu';draw()}
  }
  return{
    init(){const el=P();if(el)el.addEventListener('click',onPanel);setState()},
    open:openPanel,push,resync,leave,
    get state(){return{role,step,open:open_(),lastMsg}}
  };
})();
window.SYNC=SYNC;SYNC.init();
