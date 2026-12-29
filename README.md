# AlliScout

Volleyball-Scouting für die Trainerbank. Aufschlag, Annahme, Angriff, Block und Abwehr werden mit Linien auf einem Spielfeld erfasst, die Auswertung steht sofort bereit, und ein zweites Gerät bekommt den Stand per QR-Code oder liest live mit.

AlliScout ist eine Web-App (PWA) für iPad, iPhone, Android und Desktop-Browser. Nach dem ersten Laden funktioniert sie **ohne Internet**, alle Daten bleiben auf dem eigenen Gerät.

**Version 1.3.1** · Stand 29.12.2026 · [Versionshistorie](#versionshistorie)

Was als *experimentell* gekennzeichnet ist, hängt von Netz, Kamera oder fremden Programmen ab und ist noch nicht unter echten Bedingungen bestätigt.

## Was die App kann

**Vorbereiten**
- Teams mit Nummer, Name und Position (Z, AA, MB, D, L), Trikotfarben, „Unsere Mannschaft“
- Schnellanlage: alle Trikotnummern in eine Zeile tippen, Namen sind freiwillig
- Spiel-Setup: Startaufstellung ziehen oder antippen, Libero-Plan, eine oder zwei Zuspielerinnen (6-2), Spielformat (Best of 3 oder Best of 5, 25 oder 20 Punkte, Entscheidungssatz bis 15)
- Annahme-Aufstellung je Läufer: allgemein, je Team oder an eine Spielerin gebunden

**Erfassen**
- Aufschlag und Angriff als Linie, Zonen 1–9 mit Unterfeldern A–D
- Mit Finger oder Stift. Schreibt der Stift, zählt der aufliegende Handballen nicht
- Die Feldhälfte, von der die nächste Linie erwartet wird, ist in der Trikotfarbe gerahmt; der Hinweis sagt, wessen Aktion du bewertest
- Ball am Block: eine zweite Linie zeigt, wohin er abprallt (Profil Fortgeschritten)
- Rotation, Läufer, Aufschlagrecht, Libero und Satzende führt die App selbst
- Wechsel mit Regelprüfung, auch die außergewöhnliche Auswechslung nach dem 6. Wechsel
- Auszeiten: Heatmaps des Gegners für 20 Sekunden (Dauer einstellbar), dazu Coach-Info für Auszeit und Satzpause
- Rückgängig und nachträgliches Korrigieren jedes Ballwechsels
- *Experimentell:* [Tribünen-Ansicht](#tribünen-ansicht-experimentell) zum Scouten von hinter dem Feld

**Auswerten**
- Heatmaps für Angriff und Aufschlag: Farbfläche für die Ziele, darüber die Linien (Kill und Ass grün, Fehler rot, Rest grau)
- Aufschlag im Satz in der Reihenfolge der nächsten Aufschlägerinnen, mit dem Läufer, gegen den sie aufschlagen
- Statistikbogen, Effizienz, Zuspielverteilung, Radar
- Spielerinnen vergleichen (Tabelle, Direktvergleich, Verlauf)
- Teamanalyse über mehrere Spiele, fürs eigene Team oder den Gegner
- Ausgang am Block je Angreiferin
- Für beendete Spiele: Satzverlauf, Video, Gegnerblatt und Spielerinnenbogen ([Nach dem Spiel](#nach-dem-spiel))
- Hinweis, wenn Sätze oder Spiele unterschiedlich genau erfasst sind

**Sichern und teilen**
- Ein ZIP mit allem (Spieldaten, Kader, CSV für den Videoabgleich, DVW *(experimentell)*, Statistikbogen)
- Statistikbogen als PDF, Übergabe per AirDrop
- Stand auf ein zweites Gerät per QR-Code, ganz ohne Netz
- *Experimentell:* live mitlesen im gemeinsamen WLAN

**Lernen**
- [Scouting lernen](#scouting-lernen): Grundlagen, geführtes Üben, drei Übungen auf dem Spielfeld, Bewertungstrainer, Checkliste fürs erste Spiel
- Kurzhilfe unter **?** mit häufigen Fragen

## Erste Schritte

1. App installieren (siehe [Installieren](#installieren-und-aktualisieren)).
2. **Start → Teams und Kader:** beide Mannschaften anlegen. Am schnellsten geht **Mehrere Spielerinnen anlegen**.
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

## Scouting lernen

Startseite → **Scouting lernen**. Nichts davon verändert gespeicherte Spiele.

| Übung | Ablauf |
|---|---|
| Grundlagen lesen | Zonen, Ballwechsel, Bewertungen, Rotation und Libero |
| Üben am Spielfeld | Geführt: Die App sagt jeden Schritt an |
| Linien treffen | Die App nennt Zonen, du ziehst die Linie. Drei Stufen (Aufschlag, Angriff, Zonen mit A bis D), je 10 Aufgaben mit Zeit |
| Zuschauen und nachzeichnen | Ein Ball fliegt übers Feld, danach zeichnest du seinen Weg. Drei Geschwindigkeiten, Abweichung in Metern |
| Bewertungstrainer | Situationen lesen und bewerten |
| Ballwechsel selbst erfassen | Sechs Ballwechsel auf dem echten Erfassungsfeld ohne Anleitung. Die App zeigt danach, was stimmt. **Ansehen** spielt den Weg des Balls ab |

Die besten Ergebnisse werden auf dem Gerät gespeichert.

## Tribünen-Ansicht (*experimentell*)

Für das Scouten von der Tribüne hinter dem Feld, zum Beispiel beim ersten Spiel eines Doppelspieltags mit zwei fremden Mannschaften. Das Feld steht hochkant: Das Netz liegt quer, eine Mannschaft unten bei dir, die andere oben.

**Einschalten:** Zahnrad → Einstellungen → **Tribünen-Ansicht**. Nur dort, und nur für dieses Gerät.

| Bereich | Inhalt |
|---|---|
| Hochkant, über dem Feld | Stand und Auszeiten, schmal |
| Hochkant, links | Bewertung, ihre Mitte auf Höhe des Netzes; Aufschlag- oder Angriffsart darüber und darunter |
| Hochkant, rechts | Bänke oberhalb und unterhalb des Netzes, Hinweis, wen du bewertest, außen die übrigen Knöpfe |
| Quer | Stand und Bank auf der einen, Hinweis, Bewertung und Knöpfe auf der anderen Seite |

- Unten steht die Mannschaft, die im Spiel-Setup links steht. Tauschen mit dem Pfeil-Knopf im Setup oder mit **Seiten** beim Erfassen.
- War es eine andere Spielerin, ihr Trikot auf dem Feld antippen.
- Im Querformat sitzt das Bedienfeld rechts oder links, wie es zur Hand passt (in den Einstellungen).
- Gespeichert wird dasselbe wie in der normalen Ansicht, die Auswertung bleibt unverändert.
- Am meisten Platz hat das Feld auf dem **iPad 13 Zoll hochkant**.
- Quer und auf kleineren iPads geht es auch, mit kleinerem Feld.
- Die Übungen **Linien treffen**, **Zuschauen und nachzeichnen** und **Ballwechsel selbst erfassen** zeigen das Feld ebenso gedreht. Nur die geführte Übung bleibt in der normalen Ansicht.

## Ball am Block

Gilt mit eingeschaltetem Block (Profil Fortgeschritten).

1. Angriffslinie bis zum Netz ziehen.
2. Zweite Linie vom Netz dorthin ziehen, wo der Ball landet.
3. Einen von zwei Knöpfen antippen:

| Ball fliegt | Knöpfe |
|---|---|
| ins Aus | Block-Out · Weitergespielt |
| ins Feld hinter dem Block | Punkt · Abgewehrt |
| zurück zur Angreiferin | Blockpunkt · Gesichert |

Die Blockerin schlägt die App vor, ein Antippen am Netz wählt eine andere. **Ohne Block** verwirft die zweite Linie. Ohne Berührung bleibt alles wie bisher: eine Linie, eine Bewertung.

## Fehler korrigieren

| Situation | Weg |
|---|---|
| Falsche Eingabe sofort bemerkt | **Rückgängig** |
| Punkt, Spielerin oder Bewertung falsch | **Korrigieren**, Ballwechsel antippen, ändern, Übernehmen |
| Ballwechsel vergessen oder doppelt erfasst | **Korrigieren**, nachtragen oder löschen |
| Wechsel vergessen | **Korrigieren**, „Wechsel nachtragen“, ab welchem Spielstand |
| Falsche Nummer erfasst, niemand wurde gewechselt | Trikot antippen, „Nummer war falsch erfasst“. Zählt nicht als Wechsel |
| Startaufstellung, Zuspielerin oder erster Aufschlag falsch | **Korrigieren**, „Satzbeginn“ |

Nach jeder Änderung rechnet die App den Satz neu durch. Mit ⚠ markierte Ballwechsel sind danach nicht mehr stimmig und sollten geprüft werden. Deshalb einen falschen Punkt möglichst früh richtigstellen und das Spiel danach neu sichern.

## Spiele und Kader verwalten

- Die Startseite listet alle Spiele: weiter erfassen, beenden, wieder öffnen, analysieren, sichern, exportieren, löschen.
- Vor dem Start eines Satzes und vor dem Löschen von Spielen, Sätzen und Kadern fragt die App nach. Beim Löschen eines Spiels ist wählbar, ob die Kader samt Namen mit gelöscht werden.
- **Nur analysieren** öffnet Spieldateien, ohne sie auf dem Gerät zu speichern.
- **Alles als Datei sichern** und **Sicherung laden** übertragen den gesamten Bestand.
- Gelöscht wird nur in der App. Gespeicherte Dateien in der Dateien-App extra löschen.

## Nach dem Spiel

Sobald ein Spiel beendet ist, gibt es in der Analyse drei weitere Reiter. Während des Scoutings sind sie nicht zu sehen.

| Reiter | Inhalt |
|---|---|
| **Satzverlauf** | Punktekurve je Satz, Serien, Auszeiten und Wechsel |
| **Video** | Die Aufnahme zum Spiel, mit Sprung zu jeder erfassten Aktion |
| **Bögen** | Gegnerblatt (zwei Seiten fürs Trainerteam) und je Spielerin eine Seite |

Die Bögen lassen sich drucken, als PDF sichern oder als Datei speichern. In der Teamanalyse gibt es sie auch über mehrere Spiele. Spielerinnenbögen enthalten Vornamen und Nummern: nur persönlich weitergeben.

**Video zuordnen**

1. Reiter **Video → Video wählen** (aus Mediathek oder Dateien).
2. Bei einer Aktion anhalten, die du sicher erkennst, und in der Liste bei dieser Aktion **Jetzt** tippen.
3. Danach nach Satz, Team, Aktion, Ergebnis oder Spielerin filtern, einzeln antippen oder **Gefilterte nacheinander** abspielen. Der Vorlauf ist einstellbar, „ab dem Aufschlag“ zeigt den ganzen Ballwechsel.

Wurde die Aufnahme zwischendurch angehalten, läuft die Zuordnung auseinander: nach der Pause erneut bei einer Aktion **Jetzt** tippen. Das Video bleibt auf dem Gerät und wird weder gespeichert noch übertragen, nach einem Neustart wählst du es wieder aus. Spielt es nicht ab, in MP4 (H.264) aufnehmen: *Einstellungen → Kamera → Formate → Maximale Kompatibilität*.

## Profile

| | Einfach | Standard | Fortgeschritten |
|---|---|---|---|
| Bewertung | + ! - = | # + ! - / = | # + ! - / = |
| Aufschlag- und Angriffsart | ja | ja | ja |
| Block mit Abpraller, Abwehr, Zuspiel-Tempo | – | – | ja |
| Anzahl Blockspielerinnen, Laufweg Mittelblock | – | – | ja |

Float und Hart sind vorgewählt und zählen ohne Antippen. Eine andere Art tippst du nur an, wenn es auf dem Feld anders war.

Jeder Punkt lässt sich einzeln schalten. „Einfach“ ist für eine Person allein geeignet, „Fortgeschritten“ setzt Übung oder eine zweite Person voraus.

| Bewertung | Annahme und Abwehr | Angriff |
|---|---|---|
| # | Perfekt: alle Angreiferinnen anspielbar | Punkt |
| + | Positiv: erstes Tempo möglich | Positiv: der Gegner kann nur einen Dankeball zurückspielen |
| ! | Eingeschränkt: kein erstes Tempo möglich | Blockkontrolle: die eigene Mannschaft spielt weiter |
| - | Negativ: nur noch ein Notzuspiel | Abgewehrt: der Gegner spielt weiter |
| / | Überpass: Ball geht direkt zum Gegner | Geblockt |
| = | Fehler | Fehler |

**Vergleichbarkeit:** Die App merkt sich bei jeder Aktion, was eingeschaltet war. Sind Sätze oder Spiele unterschiedlich genau erfasst, steht über der Auswertung ein Hinweis, und unvollständige Spalten sind mit * markiert.

- In jedem Profil vergleichbar: Spielstand, Kill-Quote, Angriffseffizienz, Asse, Fehler, positive Annahme
- Ohne Block fehlen Blockpunkte je Spielerin, auch in den Punkten. 0 heißt dann nicht „kein Block“
- Die einfache Bewertung kennt keine perfekte Annahme und keinen Überpass

## Zwei Geräte verbinden

Oben auf **Koppeln** tippen. Beide Wege kommen ohne eigenen Server und ohne Internetdienst aus.

### Stand per QR-Code (ohne Netz)

1. Erfassungsgerät: **Stand zeigen**. Die Codes wechseln von selbst.
2. Zweites Gerät: **Stand scannen** und die Kamera auf den Code richten, bis alle Teile übertragen sind.
3. Für den nächsten Stand **Neu scannen**.

Ein Satz braucht wenige Sekunden, ein ganzes Fünf-Satz-Spiel etwa zehn. Mit **Nur Satz** geht es schneller. Übertragen wird der Stand in diesem Moment, passend für Auszeit und Satzpause. Den Knopf gibt es auch am Satzende und in der Coach-Info. Das lesende Gerät speichert nichts dauerhaft, seine eigenen Daten bleiben erhalten.

### Live mitlesen (*experimentell*)

Beide Geräte müssen Gast im selben WLAN sein und untereinander Daten austauschen können.

| Netz | Live | QR-Code |
|---|---|---|
| Beide im selben WLAN (Router, Reise-Router, Hotspot eines dritten Geräts) | ja, wenn der Router es erlaubt | ja |
| iPad oder iPhone stellt selbst den Hotspot | nein | ja |
| Gar kein Netz | nein | ja |

#### Einstellungen am Router

| Was | So muss es sein |
|---|---|
| Geräte untereinander | Erlaubt. **FRITZ!Box:** `fritz.box` → *WLAN → Sicherheit* → „Die … angezeigten (aktiven) WLAN-Geräte dürfen untereinander kommunizieren“ anhaken → *Übernehmen* |
| Gäste-WLAN | Nicht benutzen. Geht es nicht anders: *WLAN → Gastzugang* → „WLAN-Geräte dürfen untereinander kommunizieren“ anhaken |
| Telekom Speedport | Die Option heißt ebenfalls „… WLAN-Geräte dürfen untereinander kommunizieren“ |
| Andere Router | **AP-Isolation** (auch Client-, Wireless- oder Station-Isolation) ausschalten |
| Zweiter Router | Er bildet ein eigenes Netz. Als *Access Point* betreiben oder beide Geräte mit demselben Router verbinden. Repeater sind in Ordnung |

Menünamen unterscheiden sich je nach Modell und Softwarestand.

**Auf den Geräten**
- Beide mit demselben WLAN verbinden. Unter *Einstellungen → WLAN → (i)* sollten die IP-Adressen gleich beginnen, zum Beispiel beide mit `192.168.178.`
- VPN ausschalten.
- Die Kamera erlauben, auch für Live: ohne sie finden sich die Geräte oft nicht.
- Hat das WLAN kein Internet, die Mobilen Daten ausschalten.

Kommt keine Verbindung zustande, nennt die App den wahrscheinlichen Grund. In Hallen- und Gast-WLANs, deren Router du nicht einstellen kannst, ist der QR-Code der sichere Weg. Auf dem Gerät, das selbst den Hotspot stellt, nutzt Safari für eine solche Direktverbindung nur den Mobilfunk; eine Einstellung dafür gibt es nicht.

## Dateien

Dateinamen beginnen mit Saison und Datum, zum Beispiel `2026-27_2026-12-23_Heim_vs_Gast`, und sortieren sich so von selbst. Auf iPad und iPhone beim Sichern „In Dateien sichern“ wählen; am schnellsten geht es mit einem Ordner „AlliScout“ in den Favoriten.

## Installieren und aktualisieren

**Bereitstellen (einmalig)**
1. Den Inhalt dieses Ordners in ein GitHub-Repository hochladen (Branch `main`, oberste Ebene). Die Ordner `node_modules`, `ios`, `www` und `ausgabe` gehören nicht dazu; sie entstehen erst beim Testen oder beim Bau der iOS-App.
2. *Settings → Pages* → „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.

**Installieren**
- iPad, iPhone: Adresse in Safari öffnen, Teilen → „Zum Home-Bildschirm“.
- Android: in Chrome öffnen, Menü → „App installieren“.
- Danach einmal online öffnen und neu starten, ab dann geht es offline.

**Aktualisieren**
1. In der App **Alles als Datei sichern**.
2. Im Repository *Add file → Upload files*, den Inhalt des neuen Ordners samt Unterordnern hineinziehen, *Commit changes*.
3. Von 1.0 kommend: `app.js`, `home.js`, `learn.js` und `sync.js` im Repository löschen, ihr Inhalt liegt jetzt in `js/`.
4. Nach ein bis zwei Minuten die App online öffnen, vollständig schließen, neu starten. Für die Kopplung beide Geräte auf denselben Stand bringen.

Das Symbol auf dem Home-Bildschirm dabei nicht löschen, sonst können gespeicherte Spiele verloren gehen. Bei eigenen Änderungen an den Dateien `CACHE` in `sw.js` hochzählen.

## Datenschutz und Impressum

Keine Konten, kein eigener Server, keine Analyse-Dienste. Impressum und Datenschutzerklärung stehen in `recht.html` und sind unten auf der Startseite verlinkt. Bei geänderten Angaben, anderem Hosting oder neuen Funktionen dort anpassen (keine Rechtsberatung).

Sicherungen und Exporte enthalten Namen und Trikotnummern:
- Bei Jugendteams nur Vornamen und Nummern eintragen, Dateien nicht in offene Gruppen stellen.
- Die Erfassung vorher mit dem Verein abstimmen, bei Jugendlichen mit Einverständnis der Eltern.
- Nach der Saison Spiele samt Kadern und die gespeicherten Dateien löschen.

## Bekannte Grenzen

- Noch nicht in der Halle erprobt.
- An echten Geräten noch nicht bestätigt: Ziehen mit dem Finger, Drucken und PDF, ZIP-Download, AirDrop, Video, Bildschirm-an. Antippen geht immer als Ersatz zum Ziehen.
- *Live mitlesen* ist *experimentell*: bisher nur in einem Heimnetz erfolgreich.
- Die Tribünen-Ansicht ist *experimentell*: noch nicht in der Halle und nicht an echten Geräten erprobt.
- Der DVW-Export ist *experimentell*: noch nicht in einem Zielprogramm geprüft.
- Die Hochkant-Ansicht und das Erfassen mit Stift sind noch nicht an einem echten iPad erprobt.
- Die iOS-App ([Anleitung](ios-auslieferung/ANLEITUNG.md)) ist vorbereitet, aber noch nie gebaut worden.
- Wohin der Ball vom Block abprallt, steht in der CSV, nicht in der DVW-Datei.
- Nur ein Gerät erfasst, das zweite liest nur.
- Die App nur in einem Fenster oder Tab öffnen.

## Versionshistorie

### 1.3.1 (29.12.2026)

- Alle Texte überarbeitet: Knöpfe, Meldungen, Hilfe und Übungen sind einheitlich und präzise formuliert
- **Bewertungen** heißen überall Perfekt, Positiv, Eingeschränkt, Negativ, Überpass und Fehler. „Eingeschränkt“ bedeutet: kein erstes Tempo möglich. Die gespeicherten Zeichen und die Auswertung bleiben gleich
- **Heatmaps in der Auszeit** erscheinen 20 statt 15 Sekunden. In den Einstellungen lässt sich die Dauer von 10 bis 60 Sekunden wählen oder die Anzeige abschalten
- **Einstellungen** neu geordnet: Profil mit einzelnen Schaltern, Annahme-Aufstellung, Aufstellung bei Angriff und Abwehr, Ansicht beim Erfassen, Heatmaps in der Auszeit, Spielformat, Sichern und Zurücksetzen
- Umbenannt: „Mehrere Spielerinnen anlegen“, „Libero-Einsatz festlegen“, „Spielstand per QR-Code übertragen“, „Alle Einstellungen zurücksetzen“

### 1.3 (29.12.2026)

Pflegeversion: gleicher Funktionsumfang wie 1.2, aufgeräumt.

*Behoben*
- Die Listen in der Kurzhilfe sind wieder lesbar (in der letzten 1.2 weiß auf blau und abgeschnitten)

*Aufgeräumt*
- Tribünen-Ansicht quer: Der Hinweis, wen du bewertest, steht nur noch einmal da
- Der Knopf „Wechsel“ zeigt keine Zahl mehr, der Stand steht an der Bank
- Kurzhilfe an die neue Aufteilung angepasst
- Alle Erfassungsansichten benutzen dieselben Bausteine; ungenutzter Code und ungenutzte Gestaltungsregeln entfernt

### 1.2 (28./29.12.2026)

*Neu*
- **Tribünen-Ansicht** (*experimentell*): Erfassen von hinter dem Feld, mit quer liegendem Netz und eigenem Bedienfeld, eigens angeordnet für das iPad 13 Zoll hochkant
- **Scouting lernen** mit drei neuen Übungen auf dem Spielfeld: Linien treffen, Zuschauen und nachzeichnen, Ballwechsel selbst erfassen

- **Auszeit** zeigt 15 Sekunden lang die Heatmaps des Gegners
- **Heatmaps** mit Farbfläche, feineren Linien, Position der Spielerin und Aufschlag in der Reihenfolge der nächsten Aufschlägerinnen samt Läufer
- **Querformat** neu aufgeteilt: Hinweis in einer Zeile über dem Feld, Bewertung mittig darunter, schmale Bank, größeres Feld
- **Hochkant** neu aufgeteilt: Feld und Bewertung groß, Bank als schmale Leiste
- **Stift:** Schreibt der Stift, zählt der aufliegende Handballen nicht
- **Schnellanlage** für Kader: alle Trikotnummern in eine Zeile, Libero und Zuspiel getrennt
- **Häufige Fragen** in der Kurzhilfe

*Verständlicher*
- Die Tasten für die Art von Aufschlag und Angriff stehen fest bei der Bewertung statt in den Feldecken
- Bei der Bewertung steht, wessen Aktion bewertet wird; die Feldhälfte der nächsten Linie ist in der Trikotfarbe gerahmt
- **Rückgängig** verwirft zuerst eine noch nicht bewertete Linie und nennt, was entfernt wurde
- In den Übungen ist das Feld größer
- „Best of 5 (3 Gewinnsätze)“, „Libero: wer und für wen“, „2. Zuspielerin (nur 6-2)“
- Kurs „Scouting lernen“ mit neuen Erklärungen und einem Bild der Erfassung; Erklärtexte vom Bildschirm in die Hilfe verlegt

*Behoben*
- Nach dem Scrollen oder Drehen des Geräts landet die gezogene Linie wieder genau unter dem Finger
- Die Unterfelder A und C waren vertauscht. Gespeicherte Spiele zeigen jetzt die richtigen Buchstaben
- Die Startzone beim Aufschlag richtet sich nach der Stelle hinter der Grundlinie (1, 9, 6, 7 oder 5)
- DVW-Export (*experimentell*) neu aufgebaut, mit Windows-Zeichensatz und Windows-Zeilenenden

### 1.1 (27.12.2026)

*Neu für beendete Spiele*
- **Satzverlauf** mit Punktekurve, Serien, Auszeiten und Wechseln
- **Video** zum Spiel, mit Sprung zu jeder Aktion
- **Gegnerblatt** und **Spielerinnenbogen** zum Drucken

*Verbindung*
- Stand per QR-Code ist nicht mehr *experimentell*
- Live mitlesen nennt bei Fehlschlag den wahrscheinlichen Grund; Router-Einstellungen beschrieben

*Behoben*
- Nachgetragene Ballwechsel bekommen eine Uhrzeit zwischen ihren Nachbarn statt der aktuellen

*Unterbau*
- Code in einzelne Dateien unter `js/` aufgeteilt
- Automatische Tests liegen bei
- Anleitung und Skripte für eine spätere iOS-App

### 1.0 (26.12.2026)

- Float und Hart sind in jedem Profil vorgewählt; die Art-Knöpfe gibt es jetzt auch im Profil „Einfach“
- Stand per QR-Code, Live mitlesen und DVW-Export als *experimentell* gekennzeichnet

### 0.9, Block und Vergleichbarkeit (26.12.2026)

- **Neu:** Ball am Block mit zweiter Linie erfassen: Block-Aus, Punkt ins Feld, abgewehrt, gesichert, Blockpunkt
- Abpraller in den Heatmaps, eigene Tabelle unter „Effizienz“, neue Spalte in der CSV
- **Neu:** Hinweise, wenn die Auswertung Sätze oder Spiele mit unterschiedlicher Erfassungstiefe mischt
- Behoben: Die vorgeschlagene Blockerin passt jetzt zur Position am Netz
- Behoben: Blockpunkte in der Coach-Info ohne Block-Erfassung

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

### Noch zu prüfen

- [ ] Ein ganzes Testspiel auf dem iPad ohne Datenverlust und ohne Neuladen
- [ ] Spielstand, Sätze und Wechsel stimmen mit dem Spielberichtsbogen überein
- [ ] Sichern, Sicherung laden und PDF auf iPad und iPhone
- [ ] Stand-Übertragung iPad–iPhone in der Halle
- [ ] Live mitlesen an einem zweiten Router
- [ ] Tribünen-Ansicht einen Satz lang von der Tribüne aus benutzt
- [ ] Ein Satz hochkant mit dem Stift erfasst
- [ ] Video vom iPad und iPhone laden, zuordnen, abspielen
- [ ] Eine zweite Person kommt mit „Scouting lernen“ allein zurecht
- [ ] Mit dem Verein geklärt: Name der App, Spielerinnendaten, Impressum

## Entstehung und Lizenzen

Mit Unterstützung von KI programmiert.

- qrcode-generator (MIT), lz-string (MIT), jsQR (Apache-2.0): Texte in `libs/LIZENZEN.txt`
- Barlow Semi Condensed (SIL Open Font License 1.1): `fonts/LICENSE-OFL.txt`
- Für die App selbst ist keine Lizenz vergeben. Eine Markenprüfung des Namens „AlliScout“ ist nicht erfolgt.

## Tests

Für Änderungen an der App, zum Nutzen nicht nötig. Braucht Node.js ab Version 20.

```
cd tests
npm run einrichten     # einmalig, lädt Playwright und einen Testbrowser
npm test               # alles, rund 7 Minuten
npm run schnell        # ohne Simulation und Zufallsklicks
node start.js video    # nur Tests, deren Name „video“ enthält
```

Die Tests bedienen die App in einem Chromium-Browser. Safari auf iPad und iPhone ersetzen sie nicht.

Sollen sie bei jedem Hochladen auf GitHub laufen: im Repository *Add file → Create new file*, Name `.github/workflows/tests.yml`, Inhalt aus `tests/github/tests.yml`.

## Aufbau des Ordners

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Gestaltung |
| `js/kern.js` | Zustand, Speichern, Symbole, Feldzeichnung |
| `js/regeln.js` | Rotation, Libero, Wechsel, Satzende |
| `js/erfassung.js`, `js/feld.js`, `js/ziehen.js` | Eingabe, Spielfeld, Ziehen |
| `js/tribuene.js` | Tribünen-Ansicht |
| `js/start.js`, `js/spiele.js`, `js/assistent.js` | Startseite, Spiele verwalten, Spiel-Setup |
| `js/korrigieren.js` | Nachträgliches Korrigieren |
| `js/statistik.js`, `js/berichte.js`, `js/video.js` | Auswertung, Satzverlauf und Bögen, Video |
| `js/export.js` | Dateien sichern und laden |
| `js/koppeln.js` | QR-Code und Live |
| `js/lernen.js`, `js/uebungen.js`, `js/hilfe.js` | Lernbereich, Übungen auf dem Spielfeld, Kurzhilfe |
| `js/aktionen.js`, `js/boot.js` | Knöpfe und Neuzeichnen, Start |
| `js/nativ.js` | Sichern und Drucken in der iOS-App |
| `recht.html` | Impressum und Datenschutzerklärung |
| `sw.js`, `manifest.json` | Offline-Betrieb und Installation |
| `libs/`, `fonts/`, `icons/`, `testdaten/` | Bibliotheken, Schrift, Symbole, Testspiele |
| `tests/` | Automatische Tests |
| `ios-auslieferung/` | Anleitung und Skripte für die iOS-App |
