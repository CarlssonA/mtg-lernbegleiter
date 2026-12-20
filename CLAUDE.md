# MTG Lernbegleiter

PWA fürs iPad, die einer Einsteigerin hilft, Magic: The Gathering zu verstehen.
Primär Querformat (Referenz 1180×820), Start vom Homescreen, Hosting auf GitHub Pages (Account CarlssonA).

## Entscheidungen
- **Stack:** Plain HTML, CSS, JavaScript (ES-Module). Kein Framework, kein Build-Schritt.
- **Theme:** ein einziges Theme in mittlerer Helligkeit (Schiefergrau, helle Schrift, oranger Akzent). Kein Umschalter.
- **Begriffe zweisprachig:** Englischer und deutscher Name gehören zu einem gemeinsamen Glossar-Eintrag, erklärt auf Deutsch.
  In `data/keywords.json`: `aliases` = weitere Namen (sichtbar als „Auch: …“), `forms` = gebeugte Formen (nur für Suche und Links).
  Jede Wortform darf nur zu einem Eintrag gehören. Alle Texte laufen durch `js/terms.js`, das die Begriffe verlinkt.
- **Deutsche Namen:** Maßgeblich ist die Schreibweise auf deutschen Karten (Scryfall). Deshalb „Fliegend“ (auch: Flugfähigkeit)
  und „Einsatzverzögerung“ (auch: Einsatzschwäche).

## Lokal testen
`python` ist auf diesem PC nur der Microsoft-Store-Platzhalter. Stattdessen im Projektordner:

    C:\ProgramData\miniforge3\python.exe -m http.server 8000

Dann http://localhost:8000 öffnen. Direkt per Doppelklick geht es nicht (ES-Module und fetch brauchen HTTP).

## Offline-Betrieb (PWA)
- `sw.js` speichert alle App-Dateien und liefert sie immer zuerst aus dem Cache.
- **Vor jedem Deploy `VERSION` in `sw.js` hochzählen**, sonst behalten installierte iPads die alte Version.
  Neue Dateien zusätzlich in `FILES` eintragen. Updates erscheinen beim übernächsten Start: einer lädt, der nächste zeigt sie.
- Auf `localhost` ist der Service Worker aus. Zum Testen http://127.0.0.1:8000 in Chrome oder Edge öffnen
  (der eingebaute Browser der Claude-App blockiert Service Worker).

## Regeln
- Inhalte nur in `data/*.json`, nie im JS hart codieren.
- Farben nur über die CSS-Variablen oben in `styles.css`. Textkontrast mindestens 4.5:1.
  `--accent` nicht als Textfarbe auf `--surface-2` verwenden (nur 4.28:1).
- Zustand (Zug, Step, Checkliste) in localStorage, nur über `js/state.js`.
- UI-Sprache Deutsch, MTG-Fachbegriffe Englisch mit deutscher Übersetzung.
- Keine MTG-Logos, Mana-Symbole oder Kartenbilder (Markenrecht). Icons als Inline-SVG, keine Emoji.
- Touch-Ziele mindestens 44 px, Hauptbuttons 72 px. Radien: Karten 16–24, Buttons 14–20, Chips rund.
- Nur relative Pfade, weil GitHub Pages die App unter `/mtg-lernbegleiter/` ausliefert.
- Schriften: Space Grotesk (Überschriften), Inter (Text). Noch nicht eingebunden, aktuell System-Fallback.

## Arbeitsweise
- Vor größeren Schritten kurz den Plan nennen, bei Unklarheiten nachfragen.
- Nur umsetzen, was besprochen ist. Extras als Frage vorschlagen.
- Kleine, nachvollziehbare Commits.

## Features v1
1. **Zug-Navigator (`#/zug`, Startscreen):** 12 Steps in 5 Phasen. Pro Step Phase, Name EN/DE, Speed-Badge,
   „Was passiert?“, „Was darfst du?“, optionaler Tipp. Weiter/Zurück, Sprung über die Liste.
   Letzter Step: „Zug beenden“. Header „Nächster Zug“: Zug +1, zurück auf Untap, Checkliste leeren. Merksatz-Box.
2. **Checkliste pro Zug:** Items des aktuellen Steps bekommen „Jetzt“. Übersteht Reload, wird bei neuem Zug geleert.
3. **Glossar (`#/glossar`):** Suche über EN und DE (case-insensitive), Filter Alle / Grundlagen / Kampf / Schutz / Timing.
   Liste links (400 px), Detail rechts mit EN, DE, Tag, Erklärung, „Gut zu wissen“ und
   „Wichtig in: <Step>“ als Link in den Navigator. Keywords in Navigator-Texten verlinken ins Glossar.

Nicht in v1: Modus „Zug des Gegners“, mehr Keywords, Lebenspunkte-Zähler.

## Layout Navigator
- Header 64 px: „Zug N“ · „Schritt x/12“, rechts [Glossar] [Nächster Zug]
- Phasen-Leiste: Breite 3:1:5:1:2, pro Step ein Balken, vergangen gedimmt, aktuell Akzent
- Steps-Liste 272 px | Step-Karte flexibel | Checkliste 300 px + Merksatz
- Unten: Zurück 140×72, Weiter restliche Breite × 72
- Unter 1000 px: Steps-Liste weg, Checkliste unter die Step-Karte

## Stand
- [x] Session 1: Grundgerüst, JSON, Navigator, Checkliste, localStorage, Theme
- [x] Session 2a: Glossar mit Keywords und Grundbegriffen, Begriffe in allen Texten verlinkt
- [x] Session 2b: PWA (Manifest, Icons, Service Worker)
- [ ] Session 2c: GitHub Pages, Test auf dem iPad

## Abnahme v1
- Kompletter Zug durchklickbar, Zurück und Sprung über die Liste funktionieren
- Checkliste übersteht Reload, wird bei neuem Zug geleert
- Glossar findet „haste“, „Eile“ und „EILE“
- App startet vom iPad-Homescreen im Vollbild und läuft im Flugmodus
