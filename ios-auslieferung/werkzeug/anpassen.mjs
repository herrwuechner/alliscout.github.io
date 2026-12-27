/* Traegt nach "cap add ios" alles ein, was die App braucht. Darf beliebig oft laufen. */
import {copyFileSync, existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const hier = fileURLToPath(new URL('..', import.meta.url));
const app = join(hier, 'ios', 'App', 'App');
if (!existsSync(app)) { console.error('Ordner ios/ fehlt. Zuerst "npm run einrichten".'); process.exit(1); }
const version = (readFileSync(join(hier, 'www', 'js', 'kern.js'), 'utf8').match(/APP_VER='([^']+)'/) || [])[1];
if (!version) throw new Error('Versionsnummer (APP_VER) in www/js/kern.js nicht gefunden');

/* Info.plist: Texte zu den Berechtigungen und Angabe zur Verschluesselung */
const plist = join(app, 'Info.plist');
let p = readFileSync(plist, 'utf8');
const eintraege = {
  NSCameraUsageDescription: '<string>Die Kamera liest den QR-Code, mit dem zwei Geräte gekoppelt werden.</string>',
  NSLocalNetworkUsageDescription: '<string>Für das Live-Mitlesen verbinden sich zwei Geräte im selben WLAN.</string>',
  ITSAppUsesNonExemptEncryption: '<false/>'
};
for (const [schluessel, wert] of Object.entries(eintraege))
  if (!p.includes('<key>' + schluessel + '</key>'))
    p = p.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>' + schluessel + '</key>\n\t' + wert + '\n</dict>\n</plist>\n');
writeFileSync(plist, p);

/* App-Symbol, 1024 Punkte ohne Transparenz */
copyFileSync(join(hier, 'werkzeug', 'icon-1024.png'), join(app, 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512@2x.png'));

/* Datenschutz-Manifest, verlangt Apple wegen des Datei-Plugins */
writeFileSync(join(app, 'PrivacyInfo.xcprivacy'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>NSPrivacyTracking</key>
	<false/>
	<key>NSPrivacyCollectedDataTypes</key>
	<array/>
	<key>NSPrivacyAccessedAPITypes</key>
	<array>
		<dict>
			<key>NSPrivacyAccessedAPIType</key>
			<string>NSPrivacyAccessedAPICategoryFileTimestamp</string>
			<key>NSPrivacyAccessedAPITypeReasons</key>
			<array>
				<string>C617.1</string>
			</array>
		</dict>
	</array>
</dict>
</plist>
`);

/* Projektdatei: Manifest aufnehmen, Versionsnummer setzen */
const projekt = join(hier, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
let x = readFileSync(projekt, 'utf8');
if (!x.includes('PrivacyInfo.xcprivacy')) {
  const datei = 'A11150000000000000000001', bau = 'A11150000000000000000002';
  const nach = (marke, zeile) => { if (!x.includes(marke)) { console.error('Projektdatei hat einen unerwarteten Aufbau: ' + marke); process.exit(1); } x = x.replace(marke, marke + '\n' + zeile); };
  nach('/* Begin PBXBuildFile section */', `\t\t${bau} /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = ${datei} /* PrivacyInfo.xcprivacy */; };`);
  nach('/* Begin PBXFileReference section */', `\t\t${datei} /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.plist.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };`);
  const gruppe = x.match(/\n(\t+)[0-9A-F]{24} \/\* Info\.plist \*\/,/);
  const bauphase = x.match(/isa = PBXResourcesBuildPhase;[\s\S]*?files = \(/);
  if (!gruppe || !bauphase) { console.error('Projektdatei hat einen unerwarteten Aufbau (Gruppe oder Ressourcen).'); process.exit(1); }
  x = x.replace(gruppe[0], `\n${gruppe[1]}${datei} /* PrivacyInfo.xcprivacy */,` + gruppe[0]);
  x = x.replace(bauphase[0], bauphase[0] + `\n\t\t\t\t${bau} /* PrivacyInfo.xcprivacy in Resources */,`);
}
x = x.replace(/MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + version + ';');
writeFileSync(projekt, x);
console.log('Angepasst: Berechtigungen, App-Symbol, Datenschutz-Manifest, Version ' + version + '.');
