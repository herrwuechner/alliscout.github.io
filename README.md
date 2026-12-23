# AlliScout

Volleyball-Scouting für die Trainerbank: Aufschlag, Annahme, Angriff, Block und Abwehr per Liniengeste auf einem Spielfeld erfassen, Statistikbogen mit Effizienz und Radar auswerten und auf einem zweiten Gerät live mitverfolgen. Die App läuft als Progressive Web App (PWA) komplett im Browser, funktioniert nach dem ersten Laden **ohne Internet** und speichert alle Daten ausschließlich auf dem eigenen Gerät.

Version 0.9 (erste Beta) · Lizenz der App: nach Wahl des Repository-Inhabers (siehe „Lizenz“)

## Funktionen

**Neu in Version 0.9 (erste Beta)**
- Ball als sauber ausgeschnittenes Foto (Molten V5M5000) in Spielsetup, Erfassung und App-Logo
- Pfeil in der Erfassung schmal, über den Spielerkreisen; Heatmaps zeigen gleiche Pfeile nebeneinander
- Statistikbogen im Aufbau des VBL-Matchreports (Startpositionen je Satz, Summen je Satz, Punktdifferenz-Diagramm, Positions- und Situationstabellen)
- Neuer Statistik-Tab Zuspiel (Verteilung je Läufer nach Annahme oder Abwehr)
- Testspiele mit Aufschlagarten und Angriffsarten
- Art-Auswahl (Aufschlag / Angriff) klein am unteren Feldrand, wechselt je nach Aktion; Linie schwarz mit Punkt am Start und Pfeil am Ende, nur die Linienart folgt der Wahl
- Aufschlagrecht per Ball an Position 1 antippen (Spielsetup und Erfassung), Rotationsbuttons am Feldrand im Setup
- Spielbericht nach dem Vorbild des VBL-Matchreports: Punkte je Satz, Spieler-Tabellen, Angriff nach Spielsituation
- Spielfeld mit eckigen Linien, nur die Freizone ist abgerundet; Feld, Bänke und Statistik passen sich Tablet und Handy an
- Aufschlag- und Angriffsart unter dem Feld (farbig, Seite des Ballziels aktiv, Startseite ausgegraut); Linienfarbe folgt der Art
- Satzende-Popup, danach automatisch Startaufstellung für den nächsten Satz, nach dem letzten Satz die Statistik
- Spielsetup mit schlichtem Feld und Rotationsbuttons
- Startaufstellungen im Statistikbogen als Spielbericht (Feldgrafik, Aufstellungsliste, Bank)
- Neuer Ball im Molten-Stil, neues App-Logo
- Ausgewechselte MB bei Libero-Tausch mit Namen und kleinem L

**Neu in Version 9 (Vorstufe)**
- Aufschlagart Float (Standard), Jump-Float, Topspin; Angriffsart Hart (durchgezogene Linie, Standard), Shot (gestrichelt), Tipp (Bogen zum Zielort); Auswertung im Statistikbogen
- Teams: Trikotfarbe und separate Libero-Trikotfarbe über ein aufklappbares Farbmenü; Farben stehen im Kader-Export; Kader lässt sich pro Team importieren
- Einstellungsmenü in der Kopfzeile: Erfassungsmodi, Annahmeriegel, Export und Import der Einstellungen
- Apple-artige Rundungen (iOS-Radien, kontinuierliche Ecken, wo der Browser es unterstützt)
- Beim Laden einer Spieldatei: alte Sätze behalten oder löschen

**Neu in Version 8**
- Name AlliScout, Vereinsfarben (Allianz-Blau #003781, Weiß, Rot als Kontrast) dezent im Design
- Erfassungsmodi: Bewertungstiefe ausführlich (# + ! - / =) oder einfach (+ ! - =), Aufstellung bei Angriff/Abwehr als Rollen-Schema oder reguläre Position; die Modi stehen in allen Exporten und werden beim Import wieder gesetzt
- Annahme-Standard-Assistent für alle 6 Läufer (Teams, Annahme-Standard einrichten)
- Zweiter Libero mit Libero-Regeln; ausgewechselte Mittelblockerin bleibt ausgegraut auf der Bank sichtbar
- Startaufstellungen je Satz im Statistikbogen
- Zweistufige Hilfe: Kurzhilfe und Grundlagen

**Teams**
- Zwei Kader nebeneinander bearbeiten (Nummer, Name, Position Z/AA/MB/D/L), Trikotfarbe (6 Farben × 3 Töne)
- Kader einzeln als JSON exportieren, Kader oder ganze Spiele importieren
- Testdaten (Vollspiel mit 4 Sätzen, Halbspiel mit 1,5 Sätzen) mit einem Klick laden

**Spiel-Setup**
- Spielfeld mit Aufstellung beider Teams, Auswechselspielerinnen per Ziehen oder Antippen platzieren
- Zuspielerin (Z) wird automatisch erkannt; bei zwei Zuspielerinnen auf dem Feld Rückfrage (Vorschlag: Hinterfeld)
- Seiten tauschen wirkt sofort auf die Feldansicht
- Startaufstellung des letzten Satzes wird für den nächsten Satz vorbelegt

**Spiel-Erfassung**
- Aufschlag, Angriff als Linie ziehen; Start, Zonen 1–9 und Unterfelder A–D werden erkannt
- Läufer-System (Läufer 1–6) mit Rollen relativ zur Zuspielerin, Libero-Automatik, Auswechslungen mit Bestätigung, Rotation, Sätze (25 / 15), Seitenwechsel im 5. Satz
- Annahmeaufstellung je Läufer, per Ziehen fein einstellbar (Raster: Zonenmitten, Unterfelder, Linienkreuze), wird pro Team und Läufer gespeichert
- Optional einschaltbar: Block, Abwehr, Zuspiel-Tempo
- Korrekturmenü, unbegrenztes Rückgängig, Hilfefenster

**Statistik**
- Statistikbogen (Punkte, Aufschlag, Annahme, Angriff, Block, Sideout/Breakpoint je Läufer)
- Effizienz-Balken und Radar je Mannschaft und Spielerin
- Heatmaps für Angriff und Aufschlag, beste Quote zuerst
- Zuspielerentscheidungen (Setter Distribution) nach Annahme-/Abwehrqualität und Läufer

**Export**
- ZIP mit DVW, vollständigem JSON, CSV und Statistikbogen
- Statistikbogen drucken bzw. als PDF sichern, oder als HTML-Datei speichern
- Einzeldateien, Kader einzeln

**Zweites Gerät (Live-Ansicht)**
- Kopplung ohne Server per QR-Code (WebRTC im selben WLAN oder Hotspot), schreibgeschützte Statistikansicht auf dem iPhone

## Installation

1. Alle Dateien dieses Ordners in ein GitHub-Repository hochladen (Branch `main`, Ordner-Wurzel).
2. Im Repository unter *Settings → Pages* „Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen.
3. Die Adresse `https://<benutzer>.github.io/<repository>/` im Safari (iPad/iPhone) oder Chrome (Android) öffnen.
4. iPad/iPhone: Teilen → „Zum Home-Bildschirm“. Android: Menü → „App installieren“.
5. Einmal online öffnen und die App neu starten; danach funktioniert sie offline.

Jedes statische Hosting (Netlify, eigener Webserver) funktioniert ebenso. Es gibt keinen Build-Schritt.

## Aktualisieren (GitHub, ohne Kommandozeile)

1. Neues ZIP entpacken.
2. Im Repository *Add file → Upload files*, den **Inhalt** des Ordners hineinziehen (Ordner `libs`, `icons`, `fonts`, `testdaten` mit hochladen). Dateien mit gleichem Namen werden überschrieben.
3. Dateien, die es in der neuen Version nicht mehr gibt, im Repository einzeln löschen (Datei öffnen → Papierkorb-Symbol).
4. *Commit changes*. Nach ein bis zwei Minuten ist Pages aktualisiert.
5. App online öffnen und zweimal komplett schließen und neu starten (Service Worker ersetzt den Cache). Die Versionsnummer steht neben dem Namen in der Kopfzeile.

Der Cache-Name in `sw.js` (`CACHE`) wird bei jeder Version erhöht; nur dadurch erkennt der Browser die Änderung.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css`, `app.js`, `sync.js` | App, Oberfläche, Logik, Gerätekopplung |
| `sw.js`, `manifest.json` | Offline-Betrieb, Installation |
| `libs/` | qrcode-generator, jsQR, lz-string (lokal) |
| `fonts/` | Barlow Semi Condensed (SIL Open Font License 1.1) |
| `icons/` | App-Symbole |
| `testdaten/` | `Testspiel_voll.json`, `Testspiel_halb.json`, `Testspiel_teams.json` (nur Mannschaften, Start im Spiel-Setup) |

## Datenschutz

Alle Spieldaten bleiben im Speicher des Geräts (localStorage und IndexedDB). Es gibt keine Konten, keinen Server und keine Analyse. Zwischen zwei gekoppelten Geräten werden Daten direkt übertragen. Exportdateien enthalten Namen und Nummern der Spielerinnen; bei Jugendteams am besten nur Vornamen und Trikotnummern verwenden und Dateien nicht in offene Gruppen weitergeben.

## Bedienung in Kurzform

Setup: Aufstellung legen, „Satz starten“. Erfassung: Aufschlaglinie ziehen, Annahme bewerten, Angriffslinie ziehen, Wirkung bewerten. Das Fragezeichen oben rechts öffnet die ausführliche Hilfe.

## Ungeprüfte Funktionen

Diese Funktionen sind umgesetzt, aber noch nicht in der Praxis auf allen Zielgeräten oder mit der jeweiligen Fremdsoftware geprüft:

- Kopplung per Kamera-QR auf echten iPad-/iPhone-/Android-Geräten (Textcode als Ersatz vorhanden)
- Drag-and-drop der Auswechselspielerinnen im Setup per Touch (Antippen als Ersatz vorhanden)
- Drucken bzw. PDF-Sicherung des Statistikbogens auf iPadOS
- ZIP-Download auf iOS
- Block-, Abwehr- und Zuspiel-Logik im echten Spielbetrieb
- Standard-Annahmeaufstellungen je Läufer gegenüber den Aufstellungen der eigenen Mannschaft
- Anzeige im Home-Bildschirm-Modus ohne Verlauf am oberen Rand (iOS)
- Aufschlag-/Annahme-Zuordnung (Annahme # und + → Aufschlag -; ! → !; - → +; / → /; = → Ass) gegenüber der eigenen Auswertungspraxis

## Lizenz und Drittkomponenten

- qrcode-generator (MIT), jsQR (Apache-2.0), lz-string (MIT)
- Barlow Semi Condensed (SIL Open Font License 1.1, Lizenztext in `fonts/LICENSE-OFL.txt`)
- Der Name „AlliScout“ wurde per Websuche geprüft; eine rechtliche Markenprüfung ist nicht erfolgt.
