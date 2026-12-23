# AlliScout

Volleyball-Scouting für die Trainerbank. Aufschlag, Annahme, Angriff, Block und Abwehr werden mit Linien auf einem Spielfeld erfasst, die Auswertung steht sofort bereit, und ein zweites Gerät kann live mitlesen.

AlliScout ist eine Web-App (PWA). Sie läuft im Browser, funktioniert nach dem ersten Laden **ohne Internet** und speichert alle Daten ausschließlich auf dem eigenen Gerät.

**Version 0.9** (erste Beta)

## Startseite

- **Weiter scouten**, **Neues Spiel**, **Teams und Kader**, **Nur analysieren** (Spieldatei laden und direkt auswerten)
- **Scouting lernen** für neue Scouts und Co-Trainerinnen und Co-Trainer
- Liste aller gespeicherten Spiele mit Weiter, Analyse, Export, Löschen
- Teamanalyse über alle gespeicherten Spiele eines Teams, zum Beispiel zur Gegnervorbereitung
- Alle Daten als Datei sichern und wieder laden
- Alle Spiele aus dem Speicher des Geräts löschen, mit Rückfrage; Teams und Einstellungen bleiben
- Ganz unten Testspiele: nur Mannschaften, angefangenes Spiel, fertiges Spiel über fünf Sätze. Beim Laden werden die beiden Testteams und das Spiel-Setup zurückgesetzt, eigene Teams bleiben unberührt

## Scouting lernen

1. Sechs kurze Grundlagen-Seiten (Aufgabe des Scouts, Zonen, Ballwechsel, Bewertung, Rotation, Kennzahlen)
2. Geführtes Üben auf dem echten Erfassungsfeld in 17 Schritten, mit „Zeig es mir“ bei jedem Schritt
3. Bewertungstrainer mit 14 Spielsituationen in gemischter Reihenfolge; die Lösung zeigt die Bewertungslogik
4. Checkliste für das erste Spiel

Die Übung arbeitet mit eigenen Übungsteams und verändert keine gespeicherten Spiele.

## Profile

| | Einfach | Standard | Fortgeschritten |
|---|---|---|---|
| Bewertung | einfach (+ ! - =) | ausführlich (# + ! - / =) | ausführlich |
| Aufschlag- und Angriffsart | aus | an | an |
| Block, Abwehr | aus | aus | an |
| Zuspiel-Tempo | aus | aus | an |
| Zahl der Blockspielerinnen (0–3) | aus | aus | an |
| Laufweg der Mittelblockerin | aus | aus | an |

Jeder Punkt lässt sich in den Einstellungen einzeln schalten. Dort gibt es auch „Alle Einstellungen auf Standard“, mit Rückfrage. Das Spielformat wird getrennt eingestellt: 3 oder 2 Gewinnsätze, 25 oder 20 Punkte je Satz, Entscheidungssatz bis 15.

Empfehlung: Mit „Einfach“ erfasst eine Person allein Aufschlag, Annahme und Angriff. Für „Fortgeschritten“ sind Übung oder eine zweite Person sinnvoll.

## Funktionen

**Teams**
- Kader mit Nummer, Name und Position (Z, AA, MB, D, L), Trikot- und Libero-Trikotfarbe, „Unsere Mannschaft“
- Kader einzeln als Datei exportieren und laden, samt eigener Annahmepositionen

**Spiel-Setup**
- Startaufstellung per Ziehen oder Antippen, eigenes Feld für den Libero
- Zuspielerin wird erkannt, optional zweite Zuspielerin (6-2)
- Seiten tauschen, Aufstellung drehen, Satznummer und Aufstellung werden fortgeschrieben

**Spiel-Erfassung**
- Aufschlag und Angriff als Linie; Zonen 1–9 und Unterfelder A–D werden für Start und Ziel erkannt
- Die Angreiferin wird aus der Startzone vorgewählt
- Läufer 1–6 (benannt nach der Zone der Zuspielerin), Libero-Automatik, Tausch zwischen zwei Libero, Regelprüfung bei Wechseln
- Annahme-Standard je Läufer, für eine oder zwei Zuspielerinnen (6-2), allgemein, je Team oder an einen Namen gebunden, mit Libero statt Mittelblocker im Hinterfeld; Anpassung auch während des Spiels durch Ziehen
- Korrekturmenü, Rückgängig, Seitenwechsel im Entscheidungssatz
- **Coach-Info** für Auszeit und Satzpause: die wichtigsten Auffälligkeiten in wenigen Sätzen
- Bildschirm bleibt während der Erfassung an, soweit der Browser das unterstützt

**Statistik**
- Heatmaps für Angriff und Aufschlag: Kill und Ass grün, Fehler rot, alles andere grau
- Balken für Kill, Standard und Fehler
- Statistikbogen mit Werten je Satz, Punktverlauf, Läufer- und Situationstabellen
- Effizienz, Angriff nach Annahme und im Gegenangriff, Angriff gegen den Block
- Zuspielverteilung je Läufer, nach Annahmequalität und nach Laufweg der Mittelblockerin
- Radar je Mannschaft und Spielerin

**Export**
- ZIP mit vollständigen Spieldaten (JSON), Kader-Dateien, CSV mit Zeitangaben für den Videoabgleich, DVW-Datei und Statistikbogen
- DVW-Export für Programme, die dieses Format lesen
- Statistikbogen drucken, als PDF sichern oder als HTML-Datei speichern

**Zweites Gerät**
- Live mitlesen: Kopplung ohne Server per QR-Code, nur lesend
- Stand teilen: Spieldatei per AirDrop übergeben und auf dem zweiten Gerät unter „Nur analysieren“ laden; ein neuerer Stand ersetzt den alten

## Zwei Geräte verbinden

| Netz | Live-Verbindung |
|---|---|
| Beide Geräte sind Gast im selben WLAN (Router, Reise-Router, Hotspot eines dritten Handys) | ja |
| Ein Gerät stellt selbst den Hotspot für das andere | meist nicht |
| Kein gemeinsames Netz | nein, dafür „Stand teilen“ per AirDrop |

- Hat das WLAN kein Internet (zum Beispiel ein Reise-Router), auf beiden Geräten die Mobilen Daten ausschalten.
- Manche Hallen- und Gast-WLANs sperren die Verbindung zwischen Geräten.
- Hintergrund zum Hotspot: Safari nutzt für solche Direktverbindungen im Wesentlichen nur die Verbindung, über die das Gerät ins Internet geht. Beim Hotspot-Geber ist das der Mobilfunk, nicht der eigene Hotspot.

## Dateien benennen und ablegen

| Datei | Name (Beispiel) |
|---|---|
| Spiel (JSON, ZIP, DVW, CSV) | `2026-27_2026-12-23_Heim_vs_Gast` mit passender Endung |
| Statistikbogen | `2026-27_2026-12-23_Heim_vs_Gast_Statistikbogen` |
| Kader, wenn das Team heute spielt | `2026-27_2026-12-23_Heim_vs_Gast_Kader_Heim` |
| Kader ohne Spiel | `2026-27_2026-12-23_Kader_Heim` |

Nach Namen sortiert stehen die Dateien so in zeitlicher Reihenfolge. Die Saison läuft von Juli bis Juni, das Datum ist bei Spielen der Spieltag.

Zum Ordner:
- Chrome und Edge: Die App öffnet und speichert im zuletzt benutzten Ordner.
- iPad und iPhone: Safari lässt eine Web-App keinen Ordner vorgeben. Beim Speichern erscheint das Teilen-Menü („In Dateien sichern“). Am schnellsten geht es mit einem Ordner „AlliScout“, der in der Dateien-App zu den Favoriten hinzugefügt ist.

## Installation

1. Alle Dateien dieses Ordners in ein GitHub-Repository hochladen (Branch `main`, oberste Ebene).
2. Im Repository unter *Settings → Pages* „Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen.
3. Die Adresse `https://<benutzer>.github.io/<repository>/` in Safari (iPad, iPhone) oder Chrome (Android) öffnen.
4. iPad, iPhone: Teilen → „Zum Home-Bildschirm“. Android: Menü → „App installieren“.

5. Einmal online öffnen und die App neu starten. Danach funktioniert sie offline.

**Verlauf über der Menüleiste (iPad):** Ab iPadOS 26 legt das System in Home-Bildschirm-Apps einen Unschärfe-Verlauf über den oberen Rand. AlliScout verhindert das ab dieser Version. Nach dem Hochladen die App einmal mit Internet öffnen, komplett schließen und erneut öffnen. Das Symbol **nicht** vorschnell löschen: Dabei können die gespeicherten Spiele verloren gehen – vorher immer eine Sicherung erstellen.

Jedes andere statische Hosting funktioniert ebenso. Es gibt keinen Build-Schritt.

## Aktualisieren (GitHub, ohne Kommandozeile)

1. Vorher in der App unter *Start → Alles als Datei sichern* eine Sicherung speichern.
2. Neues ZIP entpacken.
3. Im Repository *Add file → Upload files* und den **Inhalt** des Ordners hineinziehen, samt der Ordner `libs`, `icons`, `fonts`, `testdaten`.
4. *Commit changes*. Nach ein bis zwei Minuten ist die Seite aktualisiert.
5. App online öffnen, vollständig schließen und neu starten, bei Bedarf zweimal.

Bei eigenen Änderungen an den Dateien den Namen `CACHE` in `sw.js` hochzählen, sonst zeigt der Browser den alten Stand.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Gestaltung |
| `app.js` | Erfassung, Regeln, Statistik, Export |
| `home.js` | Startseite, Teamanalyse, Coach-Info |
| `learn.js` | Grundlagen, Übung, Bewertungstrainer |
| `sync.js` | Kopplung zweier Geräte |
| `sw.js`, `manifest.json` | Offline-Betrieb und Installation |
| `libs/` | qrcode-generator, jsQR, lz-string |
| `fonts/` | Barlow Semi Condensed |
| `icons/`, `testdaten/` | App-Symbole, Testspiele |

## Datenschutz

Alle Daten bleiben auf dem Gerät. Es gibt keine Konten, keinen Server und keine Analyse-Dienste. Zwischen zwei gekoppelten Geräten werden Daten direkt übertragen.

Sicherungen und Exporte enthalten Namen und Trikotnummern. Bei Jugendteams nur Vornamen und Nummern eintragen und Dateien nicht in offene Gruppen stellen.

## Noch nicht auf allen Geräten erprobt

- Kopplung per Kamera und QR-Code auf echten Geräten außerhalb des Heim-WLANs (ein Textcode dient als Ersatz)
- „Stand teilen“ per AirDrop
- Ziehen der Spielerinnen per Finger im Setup (Antippen dient als Ersatz)
- Drucken, PDF-Sicherung und ZIP-Download auf iPadOS und iOS
- Bildschirm-an-Funktion

## Lizenz und Drittkomponenten

- qrcode-generator (MIT), jsQR (Apache-2.0), lz-string (MIT)
- Barlow Semi Condensed (SIL Open Font License 1.1, Text in `fonts/LICENSE-OFL.txt`)
- Die Lizenz der App legt der Inhaber des Repositorys fest. Eine Markenprüfung des Namens „AlliScout“ ist nicht erfolgt.
