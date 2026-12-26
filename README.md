# AlliScout

Volleyball-Scouting für die Trainerbank. Aufschlag, Annahme, Angriff, Block und Abwehr werden mit Linien auf einem Spielfeld erfasst, die Auswertung steht sofort bereit, und ein zweites Gerät bekommt den Stand per QR-Code oder liest live mit.

AlliScout ist eine Web-App (PWA) für iPad, iPhone, Android und Desktop-Browser. Nach dem ersten Laden funktioniert sie **ohne Internet**, alle Daten bleiben auf dem eigenen Gerät.

**Version 0.9 (Beta)** · Stand 26.12.2026 · [Versionshistorie](#versionshistorie)

Noch nicht in der Halle getestet, deshalb noch keine 1.0.

## Was die App kann

**Vorbereiten**
- Teams mit Nummer, Name und Position (Z, AA, MB, D, L), Trikotfarben, „Unsere Mannschaft“
- Spiel-Setup: Startaufstellung ziehen oder antippen, Libero-Plan, eine oder zwei Zuspielerinnen (6-2), Spielformat (2 oder 3 Gewinnsätze, 25 oder 20 Punkte, Entscheidungssatz bis 15)
- Annahme-Aufstellung je Läufer: allgemein, je Team oder an eine Spielerin gebunden

**Erfassen**
- Aufschlag und Angriff als Linie, Zonen 1–9 mit Unterfeldern A–D
- Rotation, Läufer, Aufschlagrecht, Libero und Satzende führt die App selbst
- Wechsel mit Regelprüfung, auch die außergewöhnliche Auswechslung nach dem 6. Wechsel
- Auszeiten, Coach-Info für Auszeit und Satzpause
- Rückgängig und nachträgliches Korrigieren jedes Ballwechsels

**Auswerten**
- Heatmaps für Angriff und Aufschlag (Kill und Ass grün, Fehler rot, Rest grau)
- Statistikbogen, Effizienz, Zuspielverteilung, Radar
- Spielerinnen vergleichen (Tabelle, Direktvergleich, Verlauf)
- Teamanalyse über mehrere Spiele, fürs eigene Team oder den Gegner

**Sichern und teilen**
- Ein ZIP mit allem (Spieldaten, Kader, CSV für den Videoabgleich, DVW, Statistikbogen)
- Statistikbogen als PDF, Übergabe per AirDrop
- Stand auf ein zweites Gerät per QR-Code, ganz ohne Netz, oder live im gemeinsamen WLAN

**Lernen**
- Grundlagen, geführtes Üben am Spielfeld, Bewertungstrainer, Checkliste fürs erste Spiel

## Erste Schritte

1. App installieren (siehe [Installieren](#installieren-und-aktualisieren)).
2. **Start → Teams und Kader:** beide Mannschaften anlegen.
3. **Neues Spiel:** Aufstellung, Libero und ersten Aufschlag wählen, Satz starten.
4. Scouten. Ein Fehler? **Rückgängig** oder **Korrigieren**.
5. Nach dem Spiel **Spiel sichern (alles als ZIP)**.

Zum Ausprobieren liegen unten auf der Startseite drei Testspiele. Beim Laden werden nur die beiden Testteams und das Spiel-Setup zurückgesetzt, eigene Teams bleiben unberührt.

## Während des Spiels

| Situation | Weg |
|---|---|
| Spielerin auswechseln | Von der Bank auf das Feld ziehen, Trikot antippen oder **Wechsel** |
| Libero spontan tauschen | Libero von der Bank auf den Libero im Feld ziehen, oder **Libero → Sofort wechseln** |
| Spielerin fehlt im Kader | Im Tab **Teams** eintragen, sie steht sofort auf der Bank |
| Libero nachbenennen | Im Tab **Teams** die Position auf L stellen (höchstens zwei) |
| Verletzung nach dem 6. Wechsel | Wie ein normaler Wechsel, die Rückfrage bestätigen. Zählt nicht als Wechsel |
| Strafpunkt (rote Karte) | **Korrigieren → Stand jetzt anpassen** |
| Seiten wechseln | **Seiten** |
| Spiel vorzeitig beenden | **Beenden** |

## Fehler korrigieren

| Situation | Weg |
|---|---|
| Eben erst vertippt | **Rückgängig** |
| Punkt, Spielerin oder Bewertung falsch | **Korrigieren**, Ballwechsel antippen, ändern, Übernehmen |
| Ballwechsel vergessen oder zu viel | **Korrigieren**, nachtragen oder löschen |
| Wechsel vergessen | **Korrigieren**, „Wechsel nachtragen“, ab welchem Spielstand |
| Falsche Nummer erfasst, niemand wurde gewechselt | Trikot antippen, „Nummer war falsch erfasst“. Zählt nicht als Wechsel |
| Startaufstellung, Zuspielerin oder erster Aufschlag falsch | **Korrigieren**, „Satzbeginn“ |

Nach jeder Änderung rechnet die App den Satz neu durch. Mit ⚠ markierte Ballwechsel passen danach nicht mehr zum Spielverlauf und sollten geprüft werden. Deshalb einen falschen Punkt möglichst früh richtigstellen und das Spiel danach neu sichern.

## Spiele und Kader verwalten

- Die Startseite listet alle Spiele: weiter scouten, beenden, wieder öffnen, analysieren, sichern, exportieren, löschen.
- Vor dem Start eines Satzes und vor dem Löschen von Spielen, Sätzen und Kadern fragt die App nach. Beim Löschen eines Spiels ist wählbar, ob die Kader samt Namen mit gelöscht werden.
- **Nur analysieren** öffnet Spieldateien, ohne sie auf dem Gerät zu speichern.
- **Alles als Datei sichern** und **Sicherung laden** übertragen den gesamten Bestand.
- Gelöscht wird nur in der App. Gespeicherte Dateien in der Dateien-App extra löschen.

## Profile

| | Einfach | Standard | Fortgeschritten |
|---|---|---|---|
| Bewertung | + ! - = | # + ! - / = | # + ! - / = |
| Aufschlag- und Angriffsart | – | ja | ja |
| Block, Abwehr, Zuspiel-Tempo | – | – | ja |
| Anzahl Blockspielerinnen, Laufweg Mittelblock | – | – | ja |

Jeder Punkt lässt sich einzeln schalten. „Einfach“ schafft eine Person allein, für „Fortgeschritten“ braucht es Übung oder eine zweite Person.

## Zwei Geräte verbinden

Oben auf **Koppeln** tippen. Beide Wege kommen ohne Internet und ohne Server aus.

**Stand per QR-Code (geht immer)**

1. Erfassungsgerät: **Stand zeigen**. Die Codes wechseln von selbst.
2. Zweites Gerät: **Stand scannen** und draufhalten, bis alle Teile da sind.
3. Für den nächsten Stand **Neu scannen**.

Ein Satz braucht wenige Sekunden, ein ganzes Fünf-Satz-Spiel etwa zehn. Mit **Nur Satz** geht es schneller. Übertragen wird der Stand in diesem Moment, passend für Auszeit und Satzpause. Den Knopf gibt es auch am Satzende und in der Coach-Info. Das lesende Gerät speichert nichts dauerhaft, seine eigenen Daten bleiben erhalten.

**Live mitlesen (nur im gemeinsamen WLAN)**

| Netz | Live | QR-Code |
|---|---|---|
| Beide Geräte Gast im selben WLAN (Router, Reise-Router, Hotspot eines dritten Handys) | ja | ja |
| iPad oder iPhone stellt selbst den Hotspot | nein | ja |
| Gar kein Netz | nein | ja |

Auf dem Gerät, das den Hotspot stellt, nutzt Safari für eine solche Direktverbindung nur den Mobilfunk und nicht das eigene Hotspot-Netz. Eine Einstellung dafür gibt es nicht. Manche Hallen- und Gast-WLANs sperren außerdem die Verbindung zwischen Geräten. Hat das WLAN kein Internet, auf beiden Geräten die Mobilen Daten ausschalten.

## Dateien

Dateinamen beginnen mit Saison und Datum, zum Beispiel `2026-27_2026-12-23_Heim_vs_Gast`, und sortieren sich so von selbst. Auf iPad und iPhone beim Sichern „In Dateien sichern“ wählen; am schnellsten geht es mit einem Ordner „AlliScout“ in den Favoriten.

## Installieren und aktualisieren

**Bereitstellen (einmalig)**
1. Den Inhalt dieses Ordners in ein GitHub-Repository hochladen (Branch `main`, oberste Ebene).
2. *Settings → Pages* → „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.

**Installieren**
- iPad, iPhone: Adresse in Safari öffnen, Teilen → „Zum Home-Bildschirm“.
- Android: in Chrome öffnen, Menü → „App installieren“.
- Danach einmal online öffnen und neu starten, ab dann geht es offline.

**Aktualisieren**
1. In der App **Alles als Datei sichern**.
2. Im Repository *Add file → Upload files*, den Inhalt des neuen Ordners samt Unterordnern hineinziehen, *Commit changes*.
3. Nach ein bis zwei Minuten die App online öffnen, vollständig schließen, neu starten. Für die Kopplung beide Geräte auf denselben Stand bringen.

Das Symbol auf dem Home-Bildschirm dabei nicht löschen, sonst können gespeicherte Spiele verloren gehen. Bei eigenen Änderungen an den Dateien `CACHE` in `sw.js` hochzählen.

## Datenschutz und Impressum

Keine Konten, kein eigener Server, keine Analyse-Dienste. Impressum und Datenschutzerklärung stehen in `recht.html` und sind unten auf der Startseite verlinkt. Bei geänderten Angaben, anderem Hosting oder neuen Funktionen dort anpassen (keine Rechtsberatung).

Sicherungen und Exporte enthalten Namen und Trikotnummern:
- Bei Jugendteams nur Vornamen und Nummern eintragen, Dateien nicht in offene Gruppen stellen.
- Die Erfassung vorher mit dem Verein abstimmen, bei Jugendlichen mit Einverständnis der Eltern.
- Nach der Saison Spiele samt Kadern und die gespeicherten Dateien löschen.

## Bekannte Grenzen

- An echten Geräten noch nicht bestätigt: Ziehen mit dem Finger, Drucken und PDF, ZIP-Download, AirDrop, QR-Übertragung mit echter Kamera, Bildschirm-an. Antippen geht immer als Ersatz zum Ziehen.
- Die DVW-Datei ist noch nicht in einem Zielprogramm geprüft.
- Nur ein Gerät erfasst, das zweite liest nur.
- Die App nur in einem Fenster oder Tab öffnen.

## Versionshistorie

### 0.9, Kopplung überarbeitet (26.12.2026)

- **Neu:** Stand per QR-Code auf das zweite Gerät, ohne jedes Netz, also auch wenn das iPad den Hotspot stellt
- Koppeln-Fenster in „Per QR-Code“ und „Live mitlesen“ geteilt
- Lesegerät mit eigener Leiste: Neu scannen, Coach-Info, Beenden

### 0.9, Nachbesserungen (24./25.12.2026)

*Neu*
- **Korrigieren:** Ballwechsel ändern, nachtragen und löschen, auch in früheren Sätzen; der Satz wird neu berechnet
- Spiele bewusst beenden und wieder öffnen, Satz löschen, Kader beim Löschen eines Spiels mit entfernen
- Spontaner Libero-Tausch, „Nummer war falsch erfasst“, außergewöhnliche Auswechslung
- Impressum, Datenschutzerklärung, Lizenztexte

*Vereinfacht*
- Ein Einstellungsfenster, seltene Optionen eingeklappt
- Libero-Plan und Export auf das Wesentliche reduziert, Spielformat direkt im Setup
- Beschriftete Reiter auch im Hochformat und auf dem iPhone, Kurzhilfe nach Themen

*Behoben*
- Wechsel nach dem Nachtragen einer Spielerin während des Spiels
- Libero bei Aufstellung und Wechsel, Ziehen von Spielerinnen
- Fehlerhafte Zeichen auf den Knöpfen zum Koppeln

### 0.9 (23.12.2026)

Erste Beta: Erfassung mit Linien und Zonen, Rotation und Libero, Profile, Statistik und Teamanalyse, Export, zweites Gerät, Lernbereich.

### Bis zur 1.0

Die App ist noch nicht in der Halle getestet, deshalb bleibt es bei 0.9. 1.0 wird die Version, die diese Punkte besteht:

- [ ] Ein ganzes Testspiel auf dem iPad ohne Datenverlust und ohne Neuladen
- [ ] Spielstand, Sätze und Wechsel stimmen mit dem Spielberichtsbogen überein
- [ ] Sichern, Sicherung laden und PDF auf iPad und iPhone
- [ ] Stand-Übertragung iPad–iPhone in der Halle
- [ ] Eine zweite Person kommt mit „Scouting lernen“ allein zurecht
- [ ] Mit dem Verein geklärt: Name der App, Spielerinnendaten, Impressum

## Entstehung und Lizenzen

Mit Unterstützung von KI programmiert.

- qrcode-generator (MIT), lz-string (MIT), jsQR (Apache-2.0): Texte in `libs/LIZENZEN.txt`
- Barlow Semi Condensed (SIL Open Font License 1.1): `fonts/LICENSE-OFL.txt`
- Für die App selbst ist keine Lizenz vergeben. Eine Markenprüfung des Namens „AlliScout“ ist nicht erfolgt.

## Aufbau des Ordners

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Gestaltung |
| `app.js` | Erfassung, Regeln, Statistik, Export |
| `home.js` | Startseite, Korrigieren, Teamanalyse, Coach-Info |
| `learn.js` | Grundlagen, Übung, Bewertungstrainer |
| `sync.js` | Übertragung per QR-Code und Live-Kopplung |
| `recht.html` | Impressum und Datenschutzerklärung |
| `sw.js`, `manifest.json` | Offline-Betrieb und Installation |
| `libs/`, `fonts/`, `icons/`, `testdaten/` | Bibliotheken, Schrift, Symbole, Testspiele |
