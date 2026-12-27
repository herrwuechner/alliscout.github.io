# AlliScout als iOS-App ausliefern

Für später, wenn die Web-App eine Weile erprobt ist. Die Web-App auf GitHub Pages bleibt davon unberührt.
Die App ist dieselbe Oberfläche in einer iOS-Hülle (Capacitor).

**Stand 27.12.2026:** Das Xcode-Projekt wurde mit diesen Skripten probeweise erzeugt (ohne Mac).
**Gebaut, installiert oder auf einem Gerät getestet wurde die App noch nicht.** Versionsangaben von Apple
ändern sich jedes Jahr, vor dem Start kurz prüfen.

## Was du brauchst

| Was | Wozu |
| --- | --- |
| Mac mit Apple-Chip, macOS 26.6 oder neuer | Xcode 27 läuft nur dort |
| Xcode 27 (kostenlos im App Store) | App bauen und hochladen |
| Node.js 24 oder neuer (nodejs.org, „LTS“) | Skripte und Capacitor |
| Apple Developer Program, 99 US-Dollar im Jahr | TestFlight und App Store |

Ohne die kostenpflichtige Mitgliedschaft geht nur: per Kabel auf das eigene Gerät, die App läuft dann **7 Tage**.

## Weg A: mit dem Mac (empfohlen)

### 1. Projekt erzeugen
Terminal öffnen:

```
cd ~/Daten_NW/volleyball/alliscout/ios-auslieferung
npm install
npm run einrichten
npm run oeffnen
```

`einrichten` nimmt die App aus dem Ordner darüber oder aus der `alliscout.zip` darin, je nachdem, wo die
höhere Versionsnummer steht; welche es war, steht in der Ausgabe. Danach ist Xcode offen. Berechtigungstexte, App-Symbol, Datenschutz-Manifest
und Versionsnummer sind schon eingetragen.

### 2. Zuerst auf dem iPad ausprobieren
1. Xcode → links **App** (blaues Symbol) → Target **App** → **Signing & Capabilities** → bei **Team** deinen Account wählen.
   Ist die Kennung `de.wuechner.alliscout` vergeben, eine eigene eintragen (auch in `capacitor.config.json`).
2. iPad per Kabel anschließen. Am iPad: Einstellungen → Datenschutz & Sicherheit → **Entwicklermodus** einschalten.
3. Oben in Xcode das iPad als Ziel wählen und auf ▶ drücken.

### 3. Über TestFlight verteilen
1. appstoreconnect.apple.com → **Apps → +** → neue App mit derselben Kennung anlegen.
2. In Xcode als Ziel **Any iOS Device** wählen → **Product → Archive** → **Distribute App** → **TestFlight Internal Only** → hochladen.
3. In App Store Connect unter **TestFlight** eine interne Gruppe anlegen und dich eintragen. Co-Trainer müssen
   dafür als Benutzer in deinem App-Store-Connect-Konto stehen. Personen ohne Konto gehen nur als externe
   Tester, dann prüft Apple die erste Fassung vorab.
4. Auf iPad und iPhone die App **TestFlight** installieren und AlliScout laden. Jeder Build läuft **90 Tage**.

### 4. Neue Version
Neue `alliscout.zip` ablegen (oder entpackt darüberkopieren), dann `npm run einrichten`, in Xcode bei **Build**
die Zahl um eins erhöhen, wieder **Archive** und hochladen.

## Weg B: über GitHub (ohne eigenes Xcode)

Nötig, wenn der Mac zu alt ist. Die Mitgliedschaft braucht es auch hier.

1. Den ganzen Ordner samt `ios-auslieferung/` ins Repository laden.
2. In GitHub **Add file → Create new file**, Name `.github/workflows/ios-testflight.yml`, Inhalt aus
   `ios-auslieferung/github/ios-testflight.yml` einfügen.
3. In App Store Connect die App anlegen (Weg A, Punkt 3.1) und unter **Benutzer und Zugriff → Integrationen →
   App Store Connect API** einen **Team-Schlüssel** mit der Rolle **Admin** erzeugen (nur so darf Apple in der
   Cloud signieren). Die `.p8`-Datei lässt sich nur einmal laden.
4. Im Repository unter **Settings → Secrets and variables → Actions** anlegen:

| Name | Inhalt |
| --- | --- |
| `ASC_KEY_ID` | Schlüssel-ID |
| `ASC_ISSUER_ID` | Issuer-ID (steht über der Schlüsselliste) |
| `ASC_KEY_P8` | der ganze Text der `.p8`-Datei |
| `APPLE_TEAM_ID` | Team-ID (developer.apple.com → Membership) |

5. **Actions → iOS-App nach TestFlight → Run workflow**.

Den Schlüssel nie in eine Datei im Repository schreiben, das Repository ist öffentlich.

## Daten aus der Web-App übernehmen
Die App hat ihren eigenen Speicher und startet leer. In der Web-App **Start → Alles als Datei sichern**,
in der neuen App **Start → Sicherung laden**. Löschst du die App, sind ihre Daten weg: vorher sichern.

## Nach der ersten Installation prüfen
- [ ] Erfassen: ganzer Satz, Bildschirm bleibt an (sonst am iPad die automatische Sperre auf „Nie“)
- [ ] Oben und unten nichts von Statusleiste oder Home-Balken verdeckt
- [ ] Kamera: QR-Übertragung zwischen iPad und iPhone, Live im WLAN
- [ ] Spiel sichern und Sicherung laden („In Dateien sichern“ im Teilen-Blatt)
- [ ] Drucken von Statistikbogen, Gegnerblatt, Spielerinnenbogen (im Druckdialog Querformat wählen).
      Sieht der Ausdruck falsch aus: „Als Datei sichern“ und aus Safari drucken
- [ ] Video wählen, abspielen, „Jetzt“ zuordnen

## Falls es später in den App Store soll
Für dich und das Trainerteam reicht TestFlight. Eine öffentliche Veröffentlichung braucht zusätzlich eine
Prüfung durch Apple, Bildschirmfotos (nur mit den Testmannschaften, keine echten Namen), Angaben zum
Datenschutz mit Link (vorhanden: `recht.html` auf GitHub Pages) und ein eigenes App-Symbol ohne Rechte
Dritter. Apple lehnt Apps ab, die nur eine Webseite zeigen; AlliScout läuft ohne Netz und nutzt Kamera,
Teilen und Drucken, eine Zusage ist das nicht.
