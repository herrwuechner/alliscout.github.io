/* Kopiert die Web-App nach www/. Quelle: der uebergeordnete Ordner oder die alliscout.zip darin,
   je nachdem, wo die hoehere Versionsnummer steht. Eine andere Quelle geht so:  npm run web -- /Pfad/zum/App-Ordner */
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const hier = fileURLToPath(new URL('..', import.meta.url));
const oben = resolve(hier, '..');
const istApp = d => existsSync(join(d, 'index.html')) && existsSync(join(d, 'js', 'kern.js'));
const version = d => (istApp(d) && readFileSync(join(d, 'js', 'kern.js'), 'utf8').match(/APP_VER='([^']+)'/) || [])[1] || '';
let quelle = process.argv[2] ? resolve(process.argv[2]) : oben;
if (!process.argv[2] && existsSync(join(oben, 'alliscout.zip'))) {
  const tmp = mkdtempSync(join(tmpdir(), 'alliscout-'));
  execFileSync('unzip', ['-q', join(oben, 'alliscout.zip'), '-d', tmp]);
  const zip = join(tmp, 'alliscout');
  if (!istApp(oben) || version(zip).localeCompare(version(oben), 'de', {numeric: true}) > 0) quelle = zip;
}
if (!istApp(quelle)) {
  console.error('App nicht gefunden: ' + quelle + '\nErwartet werden index.html und der Ordner js/ (ab Version 1.1).');
  process.exit(1);
}
const ziel = join(hier, 'www');
rmSync(ziel, {recursive: true, force: true});
mkdirSync(ziel);
for (const name of ['index.html', 'recht.html', 'style.css', 'manifest.json', 'js', 'libs', 'fonts', 'icons', 'testdaten'])
  cpSync(join(quelle, name), join(ziel, name), {recursive: true});

/* Nur in der App: bis unter die Statusleiste zeichnen und den Abstand selbst setzen */
const seite = join(ziel, 'index.html');
let html = readFileSync(seite, 'utf8');
html = html.replace('initial-scale=1">', 'initial-scale=1, viewport-fit=cover">').replace('<html', '<html class="native"');
if (!html.includes('viewport-fit=cover') || !html.includes('class="native"')) {
  console.error('index.html hat einen unerwarteten Aufbau, bitte web-kopieren.mjs pruefen.');
  process.exit(1);
}
writeFileSync(seite, html);
console.log('Web-App ' + version(quelle) + ' aus ' + quelle + ' nach www/ kopiert.');
