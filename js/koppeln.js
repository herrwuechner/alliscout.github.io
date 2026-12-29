/* AlliScout · Uebertragung per QR-Code und Live-Kopplung */
/* koppeln.js: Stand an ein zweites Geraet. Zwei Wege, beide ohne Server und ohne Internet.
   1) QR-Uebertragung: Das Erfassungsgeraet zeigt den Stand als Folge von QR-Codes, das Lesegeraet filmt sie ab.
      Braucht kein Netz und geht deshalb auch, wenn das iPad selbst der Hotspot ist.
   2) Live per WebRTC: nur wenn beide Geraete Gast im selben WLAN sind. Stellt eines selbst den Hotspot, geht es nicht:
      Safari (WebKit) gibt einer Web-App nur die Verbindung der Standardroute, beim Hotspot-Geber also den Mobilfunk. */
const SYNC=(()=>{
  const P=()=>document.getElementById('pp'),ST=()=>document.getElementById('st'),$id=i=>document.getElementById(i);
  let pc=null,dc=null,role='',stream=null,wl=null,raf=0,scanGen=0,step='menu',code='',err='',info='',lastEv=0,lastPn=0,lastGid='',lastTeams='',lastSig='',chunks={},cid=0,lastMsg=0,hb=0,gen=0;
  let own=null;               /* eigene Daten, solange nur gelesen wird */
  let out=null,outAll=true,outSlow=false,outTimer=0,outGen=0;   /* QR-Sender */
  let got=null,rx=null;       /* QR-Empfang: angefangene Uebertragung, zuletzt empfangener Stand */
  const open_=()=>!!dc&&dc.readyState==='open';
  const hm=t=>new Date(t).toTimeString().slice(0,5);
  const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- Status in der Kopfzeile ---------- */
  function setState(){
    const s=ST();if(!s)return;let c='off',t='';
    if(rx&&VIEW){c='ok';t='\u25cf Stand '+hm(rx.ts)}
    else if(open_()){const age=lastMsg?Math.round((Date.now()-lastMsg)/1000):0;
      if(role==='client'&&lastMsg&&age>12){c='warn';t='\u25cf verbunden, keine Daten seit '+age+' s'}
      else{c='ok';t='\u25cf verbunden'+(role==='client'&&lastMsg?' (vor '+age+' s)':role==='host'?' (Host)':'')}}
    else if(pc){const i=pc.iceConnectionState;
      if(['failed','disconnected','closed'].includes(i)||(dc&&dc.readyState==='closed')){c='bad';t='\u25cf getrennt \u2013 zum erneuten Koppeln antippen'}
      else{c='warn';t='\u25cf koppelt \u2026'}}
    s.className=c;if(c=='off')s.innerHTML=ic('link')+'<span>Koppeln</span>';else s.textContent=t;
  }
  setInterval(setState,2000);

  /* ---------- Kamera und Scannen ---------- */
  async function cam(){
    if(stream&&stream.getTracks().every(t=>t.readyState==='live'))return stream;
    stream=null;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){err='Kamera nicht verf\u00fcgbar (nur \u00fcber HTTPS).';return null}
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});return stream}
    catch(e){err=(e&&e.name==='NotAllowedError')?'Kamera blockiert. iOS: Einstellungen \u2192 '+(nativeApp()?'AlliScout':'Safari')+' \u2192 Kamera \u2192 Erlauben, dann die App neu \u00f6ffnen.':'Kamera-Fehler: '+(e&&e.message||e);return null}
  }
  const camOff=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  function stopScan(){scanGen++;cancelAnimationFrame(raf);raf=0}
  /* Verkleinern mit Flaechenmittel. Das Verkleinern der Zeichenflaeche laesst Stoerungen stehen, an denen jsQR scheitert */
  function shrink(src,z,s){
    if(s>=z)return{d:src,s:z};
    const f=z/s,at=new Int32Array(s),w=[],t=new Float32Array(s*z),d=new Uint8ClampedArray(s*s*4);
    for(let x=0;x<s;x++){const a=x*f,b=a+f,i0=Math.floor(a),l=[];for(let i=i0;i<b&&i<z;i++)l.push((Math.min(i+1,b)-Math.max(i,a))/f);at[x]=i0;w.push(l)}
    for(let y=0;y<z;y++)for(let x=0;x<s;x++){const l=w[x];let v=0;for(let k=0,p=(y*z+at[x])*4+1;k<l.length;k++,p+=4)v+=src[p]*l[k];t[y*s+x]=v}
    for(let y=0;y<s;y++){const l=w[y];for(let x=0;x<s;x++){let v=0;for(let k=0;k<l.length;k++)v+=t[(at[y]+k)*s+x]*l[k];const p=(y*s+x)*4;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}}
    return{d,s};
  }
  /* Ausgewertet wird das mittlere Quadrat, genau der Ausschnitt, den die Vorschau zeigt. onHit gibt true zurueck, wenn fertig.
     Welche Groesse jsQR am besten liest, haengt von Abstand und Licht ab: die zuletzt erfolgreiche wird bevorzugt,
     jeder zweite Fehlversuch probiert eine andere */
  const SIZES=[360,480,420,560,720];
  function startScan(onHit){
    stopScan();const v=$id('vid');if(!v||!stream)return;
    v.srcObject=stream;v.setAttribute('playsinline','');v.muted=true;v.play().catch(()=>{});
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let last=0,good=0,miss=0;const my=scanGen;
    const tick=t=>{if(my!==scanGen)return;raf=requestAnimationFrame(tick);if(t-last<50||v.readyState<2||!v.videoWidth)return;last=t;
      const w=v.videoWidth,hh=v.videoHeight,side=Math.min(w,hh),z=Math.min(side,720);if(cv.width!==z){cv.width=z;cv.height=z}
      cx.drawImage(v,(w-side)/2,(hh-side)/2,side,side,0,0,z,z);
      const n=miss%2?(good+1+((miss>>1)%(SIZES.length-1)))%SIZES.length:good,p=shrink(cx.getImageData(0,0,z,z).data,z,SIZES[n]);
      const r=window.jsQR&&jsQR(p.d,p.s,p.s,{inversionAttempts:'dontInvert'});
      if(!r){miss++;return}
      good=n;miss=0;if(onHit(r)&&my===scanGen)stopScan()};
    raf=requestAnimationFrame(tick);
  }

  /* ---------- QR-Uebertragung: verpacken ---------- */
  /* Der Stand wird spaltenweise gepackt und komprimiert. Nicht mitgeschickt wird, was nur zum Weitererfassen dient */
  const DROP=['hist','jr','ini','bk'],NIX='\u0001';
  function cols(list){const k=[];list.forEach(e=>{for(const x in e)if(k.indexOf(x)<0)k.push(x)});return{k,n:list.length,c:k.map(x=>list.map(e=>e[x]===undefined?NIX:e[x]))}}
  function rows(t){const a=[];for(let i=0;i<t.n;i++){const o={};t.k.forEach((x,j)=>{if(t.c[j][i]!==NIX)o[x]=t.c[j][i]});a.push(o)}return a}
  function packGame(g){const o=Object.assign({},g);DROP.forEach(k=>delete o[k]);o.ev=cols(g.ev||[]);o.pts=cols(g.pts||[]);return o}
  const unpackGame=o=>Object.assign({},o,{ev:rows(o.ev),pts:rows(o.pts),hist:[]});
  function snapshot(all){
    const g=G();if(!g)return null;const m=g.m||g.id;
    const games=S.games.filter(x=>(x.m||x.id)===m&&(all||x.id===g.id)),ids=[g.h,g.a];
    return{v:1,ts:Date.now(),m,all:all?1:0,cur:g.id,teams:S.teams.filter(t=>ids.indexOf(t.id)>=0),games:games.map(packGame)};
  }
  async function squeeze(str){
    if(window.CompressionStream){const s=new Blob([str]).stream().pipeThrough(new CompressionStream('deflate-raw'));return{c:1,b:new Uint8Array(await new Response(s).arrayBuffer())}}
    return{c:2,b:LZString.compressToUint8Array(str)};
  }
  async function unsqueeze(c,b){
    if(c===2)return LZString.decompressFromUint8Array(b);
    if(!window.DecompressionStream)throw new Error('alt');
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  /* Bild = 'AS', Version, Kennung (2), Nummer, Anzahl, Verfahren, Daten */
  const PART=350;   /* Version 12: verzeiht auch schraeges Draufhalten */
  function toFrames(c,b){
    const n=Math.max(1,Math.ceil(b.length/PART));if(n>255)throw new Error('Der Stand ist zu gro\u00df. Bitte nur den aktuellen Satz \u00fcbertragen.');
    const sid=Math.floor(Math.random()*65536),list=[];let type=0;
    for(let i=0;i<n;i++){
      const part=b.subarray(i*PART,(i+1)*PART),bytes=[65,83,1,sid>>8,sid&255,i,n,c];for(let j=0;j<part.length;j++)bytes.push(part[j]);
      const q=qrcode(type,'L');q.addData(String.fromCharCode.apply(null,bytes),'Byte');q.make();
      if(!type)type=(q.getModuleCount()-17)/4;   /* alle Bilder gleich gross, damit nichts springt */
      list.push(q);
    }
    return list;
  }

  /* ---------- QR-Sender ---------- */
  function stopAnim(){outGen++;clearInterval(outTimer);outTimer=0}
  function paint(){
    const cv=$id('qrc');if(!cv||!out)return;const q=out.frames[out.i],m=q.getModuleCount(),s=Math.max(2,Math.floor(900/(m+8))),x=cv.getContext('2d');
    if(cv.width!==(m+8)*s){cv.width=(m+8)*s;cv.height=(m+8)*s}
    x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#000';
    for(let r=0;r<m;r++)for(let c=0;c<m;c++)if(q.isDark(r,c))x.fillRect((c+4)*s,(r+4)*s,s,s);
    const n=$id('qrn');if(n)n.textContent=out.frames.length>1?'Bild '+(out.i+1)+' von '+out.frames.length+' \u00b7 Stand '+hm(out.ts):'Stand '+hm(out.ts);
  }
  function animate(){
    clearInterval(outTimer);outTimer=0;paint();
    if(out&&out.frames.length>1)outTimer=setInterval(()=>{out.i=(out.i+1)%out.frames.length;paint()},outSlow?500:200);
  }
  async function build(){
    stopAnim();const my=outGen;out=null;
    try{const d=snapshot(outAll),z=await squeeze(JSON.stringify(d));if(my!==outGen)return;
      out={frames:toFrames(z.c,z.b),i:0,ts:d.ts,bytes:z.b.length};animate();wlReq();
    }catch(e){err=e.message||String(e);draw()}
  }
  function qrShow(){
    if(VIEW||!(typeof G==='function'&&G())){step='menu';err=VIEW?'Dieses Ger\u00e4t liest gerade mit und kann nichts senden.':'Auf diesem Ger\u00e4t ist noch kein Spiel ge\u00f6ffnet.';draw();return}
    camOff();stopScan();step='qrShow';err='';info='';draw();build();
  }

  /* ---------- QR-Empfang ---------- */
  function progress(){
    const el=$id('qrprog');if(!el||!got)return;
    el.innerHTML='<div class="qrsq">'+Array.from({length:got.n},(_,i)=>'<i class="'+(got.parts[i]?'on':'')+'"></i>').join('')+'</div><p><b>'+got.have+' von '+got.n+'</b> Teilen empfangen. Kamera bitte weiter auf den Code richten.</p>';
  }
  function note(t){const el=$id('qrmsg');if(el)el.innerHTML=t?'<div class="err">'+h(t)+'</div>':''}
  function onFrame(r){
    const b=r.binaryData;
    if(!b||b.length<9||b[0]!==65||b[1]!==83){if(r.data&&r.data.indexOf('VB1:')===0)note('Das ist ein Code f\u00fcr die Live-Verbindung. Am Erfassungsger\u00e4t \u201eStand zeigen\u201c w\u00e4hlen.');return false}
    if(b[2]!==1){note('Die beiden Ger\u00e4te haben verschiedene Versionen. Auf beiden die App neu laden.');return false}
    const sid=b[3]*256+b[4],i=b[5],n=b[6],c=b[7];
    if(!got||got.sid!==sid||got.n!==n)got={sid,n,c,parts:new Array(n),have:0};
    if(i<n&&!got.parts[i]){got.parts[i]=b.slice(8);got.have++;note('');progress()}
    if(got.have<n)return false;
    const done=got;got=null;finish(done);return true;
  }
  async function finish(f){
    try{
      const all=new Uint8Array(f.parts.reduce((s,p)=>s+p.length,0));let at=0;f.parts.forEach(p=>{all.set(p,at);at+=p.length});
      applyRx(JSON.parse(await unsqueeze(f.c,all)));
    }catch(e){err=e&&e.message==='alt'?'Dieses Ger\u00e4t unterst\u00fctzt die \u00dcbertragung nicht. Bitte iOS aktualisieren.':'Der Code lie\u00df sich nicht lesen. Bitte noch einmal scannen.';step='qrScan';draw()}
  }
  function applyRx(d){
    if(!d||d.v!==1||!Array.isArray(d.games)||!d.games.length)throw new Error('leer');
    const games=d.games.map(unpackGame);
    if(pc){closePc();role=''}
    if(!VIEW){own=S;VIEW=true;rx=null}
    if(!rx||rx.m!==d.m)S={teams:[],games:[],cur:null,fl:0};
    d.teams.forEach(t=>{const i=S.teams.findIndex(x=>x.id===t.id);if(i<0)S.teams.push(t);else S.teams[i]=t});
    const ids=games.map(g=>g.id);
    S.games=S.games.filter(x=>d.all?(x.m||x.id)!==d.m:ids.indexOf(x.id)<0).concat(games).sort((a,b)=>a.set-b.set);
    S.cur=d.cur;rx={ts:d.ts,m:d.m};
    step='menu';err='';info='';closePanel();tab='stats';render();setState();
  }
  async function qrScan(){
    stopAnim();step='qrScan';err='';info='';got=null;draw();
    await cam();if(step==='qrScan')draw();
  }

  /* ---------- Live: SDP kuerzen und kodieren ---------- */
  function qrInto(el,text){
    try{const q=qrcode(0,'L');q.addData(text,'Byte');q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})}
    catch(e){el.textContent='QR-Code zu gro\u00df ('+text.length+' Zeichen). Bitte den Code als Text \u00fcbertragen.'}
  }
  /* IPv6-Adressen bleiben drin (ausser fe80) */
  function slim(sdp){
    const lines=[];let nc=0,n6=0;
    sdp.split(/\r?\n/).forEach(l=>{if(!l)return;
      if(l.indexOf('a=ice-options:trickle')===0)return;
      if(l.indexOf('a=candidate:')===0){const p=l.split(' ');if(p[2]&&p[2].toLowerCase()!=='udp')return;const ip=(p[4]||'').toLowerCase();if(ip.indexOf(':')>=0){if(ip.indexOf('fe80')===0||++n6>3)return}nc++}
      lines.push(l)});
    return{sdp:lines.join('\r\n')+'\r\n',nc};
  }
  /* 172.20.10.2 bis .14 sind Geraete an einem iPhone/iPad-Hotspot. Der Hotspot-Geber selbst meldet diese Adresse nicht */
  const addr=sdp=>String(sdp||'').split(/\r?\n/).filter(l=>l.indexOf('a=candidate:')===0).map(l=>l.split(' ')[4]||'');
  const onHot=sdp=>addr(sdp).some(a=>a.indexOf('172.20.10.')===0);
  function hotWarn(){const a=pc&&pc.localDescription&&pc.localDescription.sdp,b=pc&&pc.remoteDescription&&pc.remoteDescription.sdp;if(!a||!b)return'';
    if(onHot(a)===onHot(b))return'';
    return(onHot(a)?'Das andere Ger\u00e4t':'Dieses Ger\u00e4t')+' stellt vermutlich selbst den Hotspot bereit. Dann ist keine Live-Verbindung m\u00f6glich. Bitte per QR-Code \u00fcbertragen.'}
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

  /* ---------- Live: Verbindung ---------- */
  function closePc(){gen++;try{if(dc)dc.close()}catch(e){}try{if(pc)pc.close()}catch(e){}dc=null;pc=null;clearInterval(hb);hb=0}
  function newPc(){
    closePc();const my=gen;pc=new RTCPeerConnection({iceServers:[]});
    pc.oniceconnectionstatechange=()=>{setState();if(my!==gen)return;if(pc&&pc.iceConnectionState==='failed'&&role==='host'&&!open_()&&step==='connecting')fail();else draw()};pc.onconnectionstatechange=()=>setState();
    return pc;
  }
  /* Woran liegt es? Die Adressen beider Seiten verraten, ob es zwei Netze sind oder der Router trennt */
  const v4=a=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a),net=a=>a.split('.').slice(0,3).join('.');
  function why(a,b){
    const x=a.filter(v4),y=b.filter(v4);
    if(x.length&&y.length){
      if(!x.some(p=>y.some(q=>net(p)===net(q))))return'Die beiden Ger\u00e4te sind in verschiedenen Netzen ('+net(x[0])+'.x und '+net(y[0])+'.x). Beide mit demselben WLAN verbinden, nicht ins G\u00e4ste-WLAN. Ist ein zweiter Router angeschlossen, muss er als Access Point laufen.';
      return'Beide Ger\u00e4te sind im selben Netz ('+net(x[0])+'.x), k\u00f6nnen aber keine Daten austauschen. Im Router die Kommunikation zwischen WLAN-Ger\u00e4ten erlauben (FRITZ!Box: WLAN \u2192 Sicherheit; bei anderen: AP- oder Client-Isolation aus) und VPN ausschalten.'}
    if(a.concat(b).some(s=>/\.local$/.test(s)))return'Die Ger\u00e4te finden einander nicht. Auf beiden die Kamera erlauben. Bleibt es dabei, trennt der Router die Ger\u00e4te (G\u00e4ste-WLAN, AP-Isolation oder gesperrtes Multicast).';
    return''}
  function fail(){const l=pc&&pc.localDescription,r=pc&&pc.remoteDescription;
    err=hotWarn()||(l&&r&&why(addr(l.sdp),addr(r.sdp)))||'Die Live-Verbindung kommt nicht zustande. Sie geht nur, wenn beide Ger\u00e4te Gast im selben WLAN sind, nicht mit iPad oder iPhone als Hotspot.';info='';draw()}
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
    if(m.t==='FULL'){if(!VIEW)own=S;rx=null;S={teams:m.teams,games:m.games,cur:m.cur,fl:0};VIEW=true;tab='stats';render();setState();return}
    if(m.t==='ADD_EVENT'||m.t==='UNDO'||m.t==='SCORE_UPDATE'){
      const g=S.games.find(x=>x.id===m.gid);
      if(!g||g.ev.length<m.e0||g.pts.length<m.p0){send({t:'REQ'});return}
      g.ev.length=m.e0;m.evs.forEach(e=>g.ev.push(e));g.pts.length=m.p0;m.pts.forEach(p=>g.pts.push(p));
      Object.assign(g,m.m);S.cur=m.gid;render();setState();
    }
  }
  function resync(){if(role==='host')sendFull();else send({t:'REQ'})}
  function leave(){
    closePc();camOff();stopScan();stopAnim();role='';step='menu';code='';err='';info='';rx=null;got=null;
    if(VIEW){/* eigene Daten dieses Ger\u00e4ts wiederherstellen */
      if(own)S=own;own=null;VIEW=false;tab='home';render()}
    setState();draw();
  }

  /* ---------- Wake Lock ---------- */
  async function wlReq(){try{if(!('wakeLock' in navigator)||document.hidden||wl)return;wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;wlReq();if(open_())resync();
    if(step==='qrScan'&&P()&&!P().hidden){camOff();cam().then(()=>{if(step==='qrScan')draw()})}setState()});
  document.addEventListener('pointerdown',()=>{if(!wl)wlReq()},{passive:true});

  /* ---------- Live: Ablauf ---------- */
  async function hostStart(){
    role='host';step='hostOffer';err='';info='Kamera wird angefragt \u2026';code='';draw();
    await cam();if(stream)info='';
    try{
      newPc();wireDc(pc.createDataChannel('vb',{ordered:true}));
      await pc.setLocalDescription(await pc.createOffer());await gather(pc);
      const r=slim(pc.localDescription.sdp);
      if(!r.nc){err='Keine Netzwerkadresse gefunden. Mit einem WLAN verbinden oder per QR-Code \u00fcbertragen.';code='';draw();return}
      code=enc('O',r.sdp);info='Schritt 1: Dieses Ger\u00e4t zeigt den Angebots-Code. Das zweite Ger\u00e4t scannt ihn.';
    }catch(e){err='Fehler beim Erzeugen des Codes: '+(e&&e.message||e)}
    draw();
  }
  async function hostScan(){step='hostScan';err='';draw();if(!stream){await cam();draw()}}
  async function handleAnswer(txt){
    try{const d=dec(txt);if(d.k!=='A')throw new Error('Das ist ein Angebots-Code. Hier wird der Antwort-Code vom iPhone erwartet.');
      if(!pc||pc.signalingState!=='have-local-offer')throw new Error('Kein offenes Angebot. Bitte neu starten.');
      await pc.setRemoteDescription({type:'answer',sdp:d.s});step='connecting';err='';info='Verbinde \u2026';draw();
      setTimeout(()=>{if(role==='host'&&!open_()&&step==='connecting')fail()},15000);
    }catch(e){err=e.message||String(e);draw()}
  }
  async function clientStart(){role='client';step='clientScan';err='';code='';info='';draw();await cam();draw()}
  async function handleOffer(txt){
    try{const d=dec(txt);if(d.k!=='O')throw new Error('Das ist ein Antwort-Code. Hier wird der Angebots-Code vom iPad erwartet.');
      step='clientWork';info='Antwort wird erzeugt \u2026';err='';draw();
      newPc();pc.ondatachannel=e=>wireDc(e.channel);
      await pc.setRemoteDescription({type:'offer',sdp:d.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);
      const r=slim(pc.localDescription.sdp);if(!r.nc)throw new Error('Keine Netzwerkadresse gefunden. WLAN pr\u00fcfen oder per QR-Code \u00fcbertragen.');
      code=enc('A',r.sdp);camOff();step='clientAnswer';info='Schritt 2: Zeige diesen Code dem Erfassungsger\u00e4t (dort \u201eWeiter: Antwort scannen\u201c).';err=hotWarn();draw();
    }catch(e){err=e.message||String(e);step='clientScan';draw()}
  }
  const liveHit=fn=>r=>{if(r.data&&r.data.indexOf('VB1:')===0){fn(r.data);return true}return false};

  /* ---------- Oberflaeche ---------- */
  function menu(){
    const E=err?`<div class="err">${h(err)}</div>`:'';
    if(open_())return`<p><b>Live verbunden</b> als ${role==='host'?'Erfassungsger\u00e4t':'Leseger\u00e4t'}.</p>${E}<div class="row"><button data-p="resync" class="on">Neu synchronisieren</button><button data-p="leave" class="bad">Trennen</button></div><p class="inf">Bei Abbruch: trennen und neu koppeln, es gehen keine Daten verloren.</p>`;
    const g=!VIEW&&typeof G==='function'?G():null,send_=!!g;
    const reading=VIEW?`<p><b>Dieses Ger\u00e4t liest nur.</b> ${rx?'Stand von '+hm(rx.ts)+' Uhr.':''}</p><div class="row"><button data-p="qrscan" class="on">Neu scannen</button><button data-p="leave" class="bad">Beenden, eigene Daten laden</button></div>`:'';
    if(VIEW)return`${E}${reading}`;
    return`${E}<section class="pk"><h4>Per QR-Code <small>ohne Netz</small></h4>
      <p>Ohne WLAN, ohne Hotspot, ohne Internet. Der Stand wird auf Knopfdruck \u00fcbertragen, z. B. in Auszeit und Satzpause.</p>
      <div class="row"><button data-p="qrshow" class="${send_?'on':''}">Stand zeigen<small>Ger\u00e4t, das erfasst</small></button><button data-p="qrscan" class="${send_?'':'on'}">Stand scannen<small>Ger\u00e4t, das liest</small></button></div></section>
      <section class="pk"><h4>Live mitlesen <small>nur im gemeinsamen WLAN</small> <em class="xp">experimentell</em></h4>
      <p>Beide Ger\u00e4te sind Gast im selben WLAN: Router oder Hotspot eines <b>dritten</b> Ger\u00e4ts. <b>Nicht</b> m\u00f6glich, wenn iPad oder iPhone selbst den Hotspot stellt.</p>
      <div class="row"><button data-p="host">Live erfassen<small>iPad</small></button><button data-p="client">Live mitlesen<small>iPhone</small></button></div>
      <details><summary>Live-Verbindung kommt nicht zustande? Voraussetzungen im WLAN</summary><ul><li>Beide Ger\u00e4te im selben WLAN, <b>nicht</b> im G\u00e4ste-WLAN.</li><li>Die Ger\u00e4te m\u00fcssen untereinander Daten austauschen k\u00f6nnen. FRITZ!Box: <i>WLAN \u2192 Sicherheit \u2192 \u201e\u2026 WLAN-Ger\u00e4te d\u00fcrfen untereinander kommunizieren\u201c</i> anhaken. Andere Router: AP-/Client-Isolation ausschalten.</li><li>Kein zweiter Router dazwischen (Repeater nur als Repeater oder Access Point).</li><li>VPN aus, Kamera auf beiden Ger\u00e4ten erlauben.</li></ul><p>Hat das WLAN kein Internet, auf beiden Ger\u00e4ten die Mobilen Daten ausschalten. Manche Hallen-WLANs sperren die Verbindung zwischen Ger\u00e4ten. Dann per QR-Code \u00fcbertragen.</p></details></section>
      ${g?'<div class="row"><button data-p="share">Als Datei teilen (AirDrop)</button></div>':''}`;
  }
  function draw(){
    const el=P();if(!el||el.hidden)return;let b='';
    stopScan();
    const E=err?`<div class="err">${h(err)}</div>`:'',I=info?`<div class="inf">${h(info)}</div>`:'';
    const pasteBox=(lab,act)=>`<details ${err?'open':''}><summary>Code als Text einf\u00fcgen (falls das Scannen nicht möglich ist)</summary><textarea id="pin" placeholder="VB1:\u2026"></textarea><button data-p="${act}">${lab}</button></details>`;
    const codeBox=`<details><summary>Code als Text anzeigen / kopieren</summary><textarea id="codeTxt" readonly>${h(code)}</textarea><button data-p="copy">Code kopieren</button></details>`;
    const useQr=(p,lab)=>err?`<div class="row"><button data-p="${p}">${lab}</button></div>`:'';
    if(step==='menu'||step==='connected'){b=menu()}
    else if(step==='qrShow'){
      const g=G(),sets=setsOf(g).length;
      b=`${E}<div class="row qrbar">${sets>1?`<div class="seg"><button data-p="qrall" class="${outAll?'on':''}">Ganzes Spiel</button><button data-p="qrset" class="${outAll?'':'on'}">Nur Satz ${g.set} (schneller)</button></div>`:''}<button data-p="qrslow" class="${outSlow?'on':''}">Langsamer wechseln</button></div>
        <canvas id="qrc" class="qrc" role="img" aria-label="QR-Code mit dem Spielstand"></canvas><p class="inf" id="qrn">Wird erzeugt \u2026</p>
        <p class="inf">Am zweiten Ger\u00e4t: <b>Koppeln \u2192 Stand scannen</b> und auf den Code halten, bis alle Teile übertragen sind. Display hell stellen.</p>`;
    }else if(step==='qrScan'){
      b=`<p>Kamera auf den Code des Erfassungsger\u00e4ts halten.</p>${E}<div id="qrmsg"></div><video id="vid" class="sq"></video><div id="qrprog"></div><div class="row"><button data-p="menu">Zur\u00fcck</button></div>`;
    }else if(step==='hostOffer'){
      b=`${I}${E}${useQr('qrshow','Stattdessen Stand per QR-Code zeigen')}<div id="qrbox"></div>${codeBox}<div class="row"><button data-p="toscan" class="on" ${code?'':'disabled'}>Weiter: Antwort scannen</button><button data-p="restart">Abbrechen</button></div>${pasteBox('Antwort-Code \u00fcbernehmen','paste')}`;
    }else if(step==='hostScan'){
      b=`<p><b>Schritt 3:</b> Kamera auf den Antwort-Code des zweiten Ger\u00e4ts halten.</p>${E}<video id="vid" class="sq"></video>${pasteBox('Antwort-Code \u00fcbernehmen','paste')}<div class="row"><button data-p="backoffer">\u2190 Zur\u00fcck zum Angebots-Code</button></div>`;
    }else if(step==='connecting'){
      b=`${I}${E}${useQr('qrshow','Stattdessen Stand per QR-Code zeigen')}<div class="row"><button data-p="restart">Neu starten</button></div>`;
    }else if(step==='clientScan'){
      b=`<p><b>Schritt 1:</b> Kamera auf den Angebots-Code des Erfassungsger\u00e4ts halten.</p>${E}<video id="vid" class="sq"></video>${pasteBox('Angebots-Code \u00fcbernehmen','paste')}<div class="row"><button data-p="restart">Abbrechen</button></div>`;
    }else if(step==='clientWork'){
      b=`${I}${E}`;
    }else if(step==='clientAnswer'){
      b=`${I}${E}${useQr('qrscan','Stattdessen Stand per QR-Code scannen')}<div id="qrbox"></div>${codeBox}<div class="row"><button data-p="restart">Abbrechen</button></div>`;
    }
    const title={qrShow:'Stand zeigen',qrScan:'Stand scannen'}[step]||'Zweites Ger\u00e4t';
    el.innerHTML=`<div class="pnl${step==='qrShow'?' send':''}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${title}</h3><button data-p="close">Schlie\u00dfen</button></div>${b}</div>`;
    const q=$id('qrbox');if(q&&code)qrInto(q,code);
    if(step==='qrShow'&&out)paint();
    if(stream){
      if(step==='qrScan'){progress();startScan(onFrame)}
      else if(step==='hostScan')startScan(liveHit(handleAnswer));
      else if(step==='clientScan')startScan(liveHit(handleOffer));
    }
  }
  function openPanel(){const el=P();el.hidden=false;if(rx&&VIEW){qrScan();return}if(open_())step='connected';else if(!role||step==='connected')step='menu';err=step==='menu'?'':err;draw()}
  function closePanel(){const el=P();el.hidden=true;stopScan();stopAnim();out=null;if(step==='qrScan'||step==='qrShow'){step='menu';camOff()}else if(!role)camOff()}
  async function copyCode(){const t=$id('codeTxt');try{await navigator.clipboard.writeText(code);info='Code kopiert.'}catch(e){if(t){t.select();document.execCommand&&document.execCommand('copy');info='Code markiert/kopiert.'}}draw()}
  /* Von der Live-Kopplung zur QR-Uebertragung wechseln */
  const dropLive=()=>{if(!open_()){closePc();role='';code='';info=''}};
  function onPanel(e){
    const b=e.target.closest('[data-p]');if(!b)return;const a=b.dataset.p;
    if(a==='close')closePanel();
    else if(a==='qrshow'){dropLive();qrShow()}else if(a==='qrscan'){dropLive();qrScan()}
    else if(a==='qrall'||a==='qrset'){outAll=a==='qrall';draw();build()}
    else if(a==='qrslow'){outSlow=!outSlow;draw();if(out)animate()}
    else if(a==='menu'){camOff();stopScan();step='menu';err='';draw()}
    else if(a==='host')hostStart();else if(a==='client')clientStart();
    else if(a==='toscan')hostScan();
    else if(a==='backoffer'){stopScan();step='hostOffer';err='';draw()}
    else if(a==='paste'){const t=($id('pin')||{}).value;if(role==='host')handleAnswer(t);else handleOffer(t)}
    else if(a==='share'){A7.share()}else if(a==='copy')copyCode();else if(a==='resync'){resync();info='Neu synchronisiert.';draw()}
    else if(a==='leave')leave();
    else if(a==='restart'){closePc();camOff();role='';code='';err='';info='';step='menu';draw()}
  }
  /* Leiste ueber der Ansicht des Lesegeraets */
  function bar(){
    if(!VIEW)return'';
    return`<div class="vbar np"><span>Nur lesen \u00b7 ${rx?'Stand von <b>'+hm(rx.ts)+' Uhr</b>':'live'}</span>${rx?'<button data-a="qrx" class="on">Neu scannen</button>':''}<button data-a="brief">Coach-Info</button><button data-a="vleave">Beenden</button></div>`;
  }
  return{
    init(){const el=P();if(el)el.addEventListener('click',onPanel);setState()},
    open:openPanel,push,resync,leave,bar,
    show(){P().hidden=false;qrShow()},
    scan(){P().hidden=false;qrScan()},
    get state(){return{role,step,open:open_(),lastMsg,rx,frames:out?out.frames.length:0,bytes:out?out.bytes:0}},
    /* fuer Tests */
    _:{snapshot,squeeze,unsqueeze,toFrames,onFrame,unpackGame,why}
  };
})();
window.SYNC=SYNC;SYNC.init();
