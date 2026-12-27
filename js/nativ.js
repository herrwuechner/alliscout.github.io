/* AlliScout · Nur fuer die iOS-App (Capacitor, siehe Ordner ios-auslieferung).
   Im Browser ist nativeApp() falsch und nichts hiervon wird benutzt. */

const nativeApp=()=>{const c=window.Capacitor;return!!(c&&c.isNativePlatform&&c.isNativePlatform())};
const nplug=n=>((window.Capacitor||{}).Plugins||{})[n];
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(blob)});

/* Sichern: Datei zwischenlegen und ueber das Teilen-Blatt von iOS weitergeben ("In Dateien sichern") */
async function nativeSave(name,blob){const F=nplug('Filesystem'),Sh=nplug('Share');
 if(!F||!Sh){msg='Sichern ist in dieser App-Fassung nicht eingerichtet.';render();return false}
 try{const w=await F.writeFile({path:name,data:await b64(blob),directory:'CACHE'});await Sh.share({files:[w.uri]});return true}
 catch(e){if(/cancel/i.test(String(e&&e.message||e)))return false;msg='Speichern nicht möglich.';render();return false}}

/* Drucken: window.print() gibt es in der App nicht. Das Plugin druckt die Ansicht so, wie sie mit den
   Druckregeln aussieht (printHtml des Plugins koennte weder Spalten noch Zeichnungen) und meldet sich,
   wenn der Druckdialog wieder zu ist. */
function nativePrint(name){const P=nplug('Printer');
 if(!(P&&P.printWebView)){msg='Drucken ist in dieser App-Fassung nicht eingerichtet. Nutze „Als Datei sichern“.';render();return Promise.resolve()}
 return P.printWebView({name}).catch(()=>{})}
