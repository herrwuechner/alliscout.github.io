/* AlliScout · Ziehen mit Finger oder Maus, Wischen, Startfunktion */
/* ---------- Ziehen mit Finger, Stift oder Maus: Bank, Zonen, L-Felder, Trikots ---------- */
const DRAG={s:null,eat:false},suSide=key=>key=='lh'?'H':'A';
function dragSrc(el){
 if(el.matches('.bn[data-a=pick]'))return{t:'sbench',k:suSide(el.dataset.key),n:+el.dataset.n,el};
 if(el.matches('.pc.slot'))return+el.dataset.n?{t:'sslot',k:suSide(el.dataset.key),n:+el.dataset.n,z:+el.dataset.z,el}:null;
 if(el.matches('.lslot'))return+el.dataset.n?{t:'slib',k:el.dataset.k,n:+el.dataset.n,ph:el.dataset.ph,el}:null;
 if(el.matches('.bn[data-a=bpick]'))return{t:'bench',k:el.dataset.k,n:+el.dataset.n,el};
 return null}
/* Ziel ist immer das, was man sieht: naechstes sichtbares Trikot bzw. Feld, sonst die Bank */
function dragHit(d,x,y){const inside=(e,m)=>{const r=e.getBoundingClientRect();return x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m},all=s=>[...document.querySelectorAll(s)],bench=all('#v .bench').find(b=>inside(b,4)),bk=bench&&(bench.dataset.k||suSide(bench.dataset.key));
 if(d.t[0]=='s'){const ls=all('#v .lslot').find(e=>inside(e,8));if(ls)return{el:ls,k:ls.dataset.k,kind:'lib',ph:ls.dataset.ph};
  if(bench)return{el:bench,k:bk,kind:'bench'};
  let best=null,bd=1e9;all('#v .pc.slot').forEach(e=>{const r=e.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(q<bd&&q<r.width*.95){bd=q;best=e}});
  return best?{el:best,k:suSide(best.dataset.key),kind:'slot',z:+best.dataset.z}:null}
 if(d.t=='bench'){const cv=document.getElementById('ov');if(!cv||!inside(cv,0))return null;const r=cv.getBoundingClientRect(),px=(x-r.left)/r.width*20,py=(y-r.top)/r.height*11;let best=null,bd=2.1;
  for(const c of CHIPS){const q=Math.hypot(c.x-px,c.y-py);if(q<bd){bd=q;best=c}}
  return best?{el:document.querySelector(`#v .pc[data-k='${best.k}'][data-n='${best.n}']`),k:best.k,kind:'chip',n:best.n}:null}
 if(!bench)return null;const card=all('#v .bench .bn').find(c=>inside(c,2));return{el:card||bench,k:bk,kind:card?'card':'bench',n:card?+card.dataset.n:0}}
function dragVerdict(d,h){if(!h)return{};
 if(h.k!=d.k)return{bad:'Das ist die andere Mannschaft.'};
 if(d.t[0]=='s'){const u=UI.su;if(!u)return{};
  if(h.kind=='lib')return d.t=='slib'&&h.ph==d.ph?{}:{ok:h.ph=='a'?'Libero in der Annahme':'Libero beim eigenen Aufschlag'};
  if(h.kind=='bench')return d.t=='sbench'?{}:{ok:'auf die Bank'};
  if(d.t=='sslot'&&h.z==d.z)return{};const cur=u[suKey(d.k)][h.z];return{ok:cur&&cur!=d.n?(d.t=='sslot'?'mit #'+cur+' tauschen':'für #'+cur):'auf Zone '+h.z}}
 const g=G();if(!g||g.done)return{bad:'Der Satz ist beendet.'};
 if(d.t=='bench')return moveInfo(g,d.k,d.n,h.n);
 if(h.kind=='card')return moveInfo(g,d.k,h.n,d.n);
 const b=g.lib&&g.lib[d.k];return b&&b.n==d.n&&b.mb?moveInfo(g,d.k,b.mb,d.n):{ok:'Wechsel auswählen'}}
function dragDrop(d,h){if(!h)return;const v=dragVerdict(d,h);if(v.bad){msg=v.bad;return}if(!v.ok)return;msg='';
 if(d.t[0]=='s'){const u=UI.su,key=suKey(d.k);
  if(h.kind=='lib')suLib(u,d.k,h.ph,d.n);
  else if(h.kind=='bench'){if(d.t=='sslot')u[key][d.z]=0;else suUnlib(u,d.k,d.ph)}
  else place(key,d.n,h.z);
  UI.pk=null;return}
 const g=G();UI.bp=null;
 if(d.t=='bench')moveIn(g,d.k,d.n,h.n);
 else if(h.kind=='card')moveIn(g,d.k,h.n,d.n);
 else{const b=g.lib&&g.lib[d.k];if(b&&b.n==d.n&&b.mb)moveIn(g,d.k,b.mb,d.n);else UI.pm={k:d.k,n:d.n}}}
function dragEnd(){const e=document.getElementById('dgh');if(e)e.remove();document.querySelectorAll('.dropok,.dropbad,.dragsrc').forEach(q=>q.classList.remove('dropok','dropbad','dragsrc'))}
function dragMove(d,x,y,touch){const h=dragHit(d,x,y),v=dragVerdict(d,h);let e=document.getElementById('dgh');if(!e){e=document.createElement('div');e.id='dgh';document.body.appendChild(e)}
 document.querySelectorAll('.dropok,.dropbad').forEach(q=>q.classList.remove('dropok','dropbad'));if(h&&h.el&&(v.ok||v.bad))h.el.classList.add(v.bad?'dropbad':'dropok');
 const g=d.t[0]=='s'?null:G(),t=(g?teamOf(g,d.k):UI.su&&suT(UI.su,d.k))||{},lib=d.t=='slib'||(g&&isLib(g,d.k,d.n)),c=tcol(lib?{col:lcolOf(t)}:t);
 e.className=touch?'touch':'';e.innerHTML=`<b style='background:${c.hx};color:${c.tx}'>${d.n}</b>${v.ok||v.bad?`<span class='${v.bad?'no':v.warn?'wa':'ok'}'>${esc(v.bad||v.ok)}</span>`:''}`;
 const w=e.offsetWidth/2,s=e.querySelector('span');e.style.left=x+'px';e.style.top=y+'px';if(s){const half=s.offsetWidth/2;s.style.left='calc(50% + '+Math.round(Math.max(half+4-x,Math.min(0,innerWidth-4-half-x)))+'px)'}}
document.addEventListener('pointerdown',e=>{DRAG.eat=false;if(e.button>0||DRAG.s)return;const t=e.target;if(!t.closest||t.closest('[data-a=star]'))return;
 const el=t.closest('#v .bn[data-a=pick],#v .pc.slot,#v .lslot,#v .bn[data-a=bpick]');if(!el)return;const s=dragSrc(el);if(s)DRAG.s=Object.assign(s,{x:e.clientX,y:e.clientY,id:e.pointerId,on:0,touch:e.pointerType=='touch'})});
document.addEventListener('pointermove',e=>{const d=DRAG.s;if(!d||e.pointerId!=d.id)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.on=1;d.el.classList.add('dragsrc')}e.preventDefault();dragMove(d,e.clientX,e.clientY,d.touch)},{passive:false});
document.addEventListener('pointerup',e=>{const d=DRAG.s;if(!d||e.pointerId!=d.id)return;DRAG.s=null;if(!d.on)return;DRAG.eat=true;const h=dragHit(d,e.clientX,e.clientY);dragEnd();/* erst nach dem Ende der Beruehrung neu zeichnen */setTimeout(()=>{dragDrop(d,h);save();render()},0)});
document.addEventListener('pointercancel',e=>{if(DRAG.s&&e.pointerId==DRAG.s.id){DRAG.s=null;dragEnd()}});
/* Nach dem Ziehen darf der folgende Klick nichts ausloesen */
document.addEventListener('click',e=>{if(DRAG.eat){DRAG.eat=false;e.stopPropagation();e.preventDefault()}},true);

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
 if('serviceWorker' in navigator&&location.protocol!=='file:'&&!nativeApp())navigator.serviceWorker.register('sw.js').catch(()=>{});}
