/* Alle Tests nacheinander. Aufruf:  npm test  |  npm run schnell  |  node start.js qr live */
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const wurzel=path.join(__dirname,'..'),aus=path.join(__dirname,'ausgabe');
const TYP={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webm':'video/webm'};
/* [Datei, Argumente, Umgebung, lang] */
const HANDY={W:'390',H:'844'};
const TESTS=[['01_ablauf',['.']],['02_libero_ziehen',['.']],['03_libero_regeln'],['04_wechsel'],['05_wechsel_richtigstellen'],['06_zwei_liberos'],
 ['07_korrigieren_beenden'],['08_neu_durchrechnen',['60']],['09_dateinamen'],['10_spiele_und_kader'],['11_menues'],['12_block'],['13_standardwerte'],
 ['14_erfassungstiefe'],['15_testspiele'],['16_qr'],['17_live'],['18_nach_dem_spiel'],['18_nach_dem_spiel',[],HANDY],['19_mehrere_spiele'],
 ['20_video_abgleich'],['20_video_abgleich',[],HANDY],['21_app_huelle'],['22_offline'],['25_tribuene',['.']],['26_uebungen',['.']],['27_zonen_dvw'],['28_heatmaps_auszeit',['.']],['23_simulation',['12','16'],{},1],
 ['24_zufall',['7','1180','820'],{},1],['24_zufall',['11','390','844'],{},1]];

const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
 const f=path.join(wurzel,path.normalize(p));
 if(!f.startsWith(wurzel))return res.writeHead(403).end();
 fs.readFile(f,(e,d)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':TYP[path.extname(f)]||'application/octet-stream'});res.end(d)})});

const lauf=(name,args,env)=>new Promise(fertig=>{let text='';const t0=Date.now();
 const k=spawn(process.execPath,['-r',path.join(__dirname,'helfer.js'),path.join(__dirname,name+'.js'),...args],{cwd:aus,env:{...process.env,...env}});
 const uhr=setTimeout(()=>{text+='\nFAIL Zeitueberschreitung';k.kill('SIGKILL')},600000);
 k.stdout.on('data',d=>text+=d);k.stderr.on('data',d=>text+=d);
 k.on('close',code=>{clearTimeout(uhr);fertig({ok:code===0,text,s:Math.round((Date.now()-t0)/1000)})})});

server.listen(0,'127.0.0.1',async()=>{
 fs.mkdirSync(aus,{recursive:true});
 const url=`http://127.0.0.1:${server.address().port}/`,argv=process.argv.slice(2),schnell=argv.includes('--schnell'),nur=argv.filter(a=>!a.startsWith('--'));
 const liste=TESTS.filter(([n,,,lang])=>!(schnell&&lang)&&(!nur.length||nur.some(x=>n.includes(x))));
 let rot=0;
 for(const[name,args=[],env={}]of liste){
  const r=await lauf(name,args,{...env,ALLI_URL:url});
  console.log(`${r.ok?'ok    ':'FEHLER'} ${name}${env.W?' (Handy)':''}  ${r.s} s`);
  if(!r.ok){rot++;const z=r.text.split('\n'),f=z.filter(x=>/^FAIL|Error|error/.test(x));console.log((f.length?f:z.slice(-15)).slice(0,15).map(x=>'       '+x.slice(0,400)).join('\n'))}
 }
 console.log(rot?`\n${rot} von ${liste.length} Tests fehlgeschlagen`:`\nAlle ${liste.length} Tests bestanden`);
 process.exitCode=rot||!liste.length?1:0;server.close();
});
