# Volleyball Scout (PWA)

Offline-fähige Scouting-App. Dateien: `index.html`, `app.js`, `sync.js`, `style.css`, `sw.js`, `manifest.json`, `icons/`, `libs/` (qrcode.js, jsQR.js, lz-string.min.js, alles lokal, keine CDNs).

## Auf GitHub Pages bereitstellen
1. Neues Repository anlegen, den Inhalt dieses Ordners ins Hauptverzeichnis hochladen (nicht den Ordner selbst).
2. Settings, Pages, Branch `main`, Ordner `/ (root)` wählen. Nach ca. 1 Minute ist die App unter `https://<name>.github.io/<repo>/` erreichbar.
3. Netlify geht genauso: Ordner per Drag-and-drop auf netlify.com/drop ziehen.

## Erste Einrichtung auf iPad und iPhone (einmal mit Internet)
1. Link in Safari öffnen und kurz warten, bis die Seite geladen ist (der Service Worker legt alles im Cache ab).
2. Teilen-Symbol, „Zum Home-Bildschirm“. Danach nur noch über das Symbol starten.
3. Flugmodus-Test: Flugmodus an, App starten. Sie muss laden und die Daten zeigen.

## Koppeln (ohne Internet, ohne Server)
Beide Geräte müssen im selben persönlichen Hotspot (oder privaten WLAN) sein. Hallen-WLANs sperren oft die Verbindung zwischen Geräten.
1. iPad: „Koppeln“, „Dieses Gerät erfasst (Host)“. Kamera erlauben. Ein QR-Code erscheint.
2. iPhone: „Koppeln“, „Dieses Gerät liest aus“. Kamera erlauben, den QR-Code des iPads scannen. Das iPhone zeigt danach einen Antwort-Code.
3. iPad: „Weiter: Antwort scannen“, den Code des iPhones scannen. Danach zeigt das iPhone live Spielstand und Statistik.
Hilft bei Scan-Problemen: Bildschirm-Helligkeit hoch, Gerät ruhig halten, ca. 25 bis 40 cm Abstand. Alternativ den Code als Text kopieren und auf dem anderen Gerät unter „Code als Text einfügen“ einsetzen.

## Updates
In `sw.js` den Wert `CACHE='vbscout-v1'` erhöhen (v2, v3 …), Dateien neu hochladen, App einmal mit Internet öffnen und danach noch einmal neu starten. Daten auf dem Gerät bleiben erhalten.

## Daten
Alles liegt im Browser (localStorage und IndexedDB als Sicherung). Nach jedem Satz und Spiel „Export“ nutzen (JSON komplett, CSV, DVW, Kader-JSON). Teams und ganze Spiele lassen sich im Tab „Teams“ per Datei wieder importieren. Mitgelieferte Testdateien: `Testspiel_voll.json`, `Testspiel_halb.json`.

## Bekannte Grenzen
- Getestet nur in Chromium mit zwei Fenstern (Handshake, Live-Updates, Rückgängig, Offline-Neustart). Noch nicht auf echten iPads und iPhones.
- Safari versteckt lokale Adressen hinter .local-Namen. Die App fragt deshalb die Kamera schon beim Erzeugen des Codes an. Ob die Verbindung dadurch auf allen iOS-Versionen klappt, ist ungeprüft.
- Wake Lock (Display bleibt an) funktioniert in installierten Web-Apps nach meinem Wissen erst ab iOS 18.4. Sonst: Einstellungen, Anzeige & Helligkeit, Automatische Sperre auf „Nie“.
- Reißt die Verbindung ab, ist ein neues Koppeln nötig (ohne Server gibt es keinen automatischen Wiederaufbau). Die Daten bleiben dabei erhalten. Beim Zurückkehren in die App sendet der Host automatisch den vollständigen Stand erneut.
- Der DVW-Export ist vereinfacht und nicht mit Data Volley getestet.
