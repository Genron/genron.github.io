# AGENTS.md

## Zweck

Dieses Repository ist das öffentliche Portfolio von Marco Sanfratello. Es verwaltet seinen beruflichen Werdegang und seine Kenntnisse auf Deutsch und Englisch. Dieselben Lebenslaufdaten werden auf der Website und im herunterladbaren PDF verwendet.

## Arbeitsablauf

1. Erstelle vor jeder Aufgabe zuerst einen Plan. Halte fest, was du umsetzen willst und woran du erkennst, dass die Aufgabe erfüllt ist.
2. Stelle gezielte Rückfragen, solange du dir weniger als 95 % sicher bist, dass du die Aufgabe richtig verstanden hast. Passe den Plan anhand der Antworten an.
3. Beginne erst mit der Umsetzung, wenn der Plan steht und du dir zu mindestens 95 % sicher bist, dass du die Aufgabe richtig verstanden hast.
4. Prüfe das Ergebnis nach der Umsetzung gegen den Plan. Wenn es vom Plan abweicht oder ein Prüfkriterium offenbleibt, arbeite nach und prüfe erneut. Wiederhole das, bis der Plan erfüllt ist.
5. Führe vor jedem Commit `npm run build` aus. Committe erst, wenn der Build erfolgreich war.

## Entwicklungsprinzipien

- Arbeite nach Domain-Driven Design (DDD). Verwende die Fachbegriffe des Portfolios in Datenmodellen und Code und trenne Fachlogik von Darstellung und Infrastruktur.
- Halte dich an die SOLID-Prinzipien. Richte Verantwortlichkeiten und Schnittstellen an der jeweiligen Aufgabe aus.
- Folge stets den bestehenden Konventionen des Repositories und den Konventionen der eingesetzten Technologien.
- Nutze nach Möglichkeit die eingebauten Funktionen und APIs der jeweiligen Technologie. Entwickle eine eigene Lösung, wenn diese Funktionen die Anforderungen nicht abdecken.
- Frage Marco vor dem Hinzufügen jeder neuen Abhängigkeit und warte auf seine Zustimmung.
- Definiere Styles in separaten Style-Dateien. Lege Styles nur im Notfall direkt in React-Komponenten fest, wenn sich die Anforderung mit einer separaten Style-Datei nicht umsetzen lässt.

## Features

Die Featureliste wird in den [GitHub Issues](https://github.com/Genron/genron.github.io/issues) gepflegt.

1. **Planen.** Halte das gewünschte Verhalten und die Prüfkriterien im Issue fest. Kläre offene fachliche Fragen dort mit Marco. Bis zum Arbeitsbeginn gilt der Status `open`.
2. **Umsetzen.** Wechsle zu Beginn jedes neuen Tickets auf `main` und aktualisiere ihn mit `git pull`. Erstelle vom aktualisierten `main` einen Feature-Branch mit der Ticketnummer im Namen, zum Beispiel `codex/13-debounce-downloads`. Vermerke den Branch im Issue, setze den Status auf `in_progress` und setze das Ticket auf diesem Branch um.
3. **Review.** Führe `npm run build` aus und dokumentiere die relevanten Prüfungen im Pull Request. Verknüpfe den Pull Request mit dem Issue, zum Beispiel mit `Closes #11`. Sobald der Pull Request zur Prüfung offen ist, gilt `in_review`. Wenn Marco die Umsetzung zurückweist, setze den Status zurück auf `in_progress`.
4. **Abschliessen.** Beim Merge des Pull Requests in `main` schliesst GitHub das verknüpfte Issue automatisch. Damit gilt das Feature als `done`. Lösche nach dem bestätigten Merge den Remote-Feature-Branch, falls er noch vorhanden ist. Wechsle zurück auf `main` und lösche den lokalen Feature-Branch.

## Inhalte pflegen

Marcos Zertifikate und Weiterbildungsnachweise liegen als PDFs unter `C:\Users\Marco\Documents\Dokumente\arbeit\zertifikate`. Kopiere beim Redesign die benötigten PDFs in das Repository, sofern sie zur Veröffentlichung freigegeben sind.

Die aktiven Inhaltsquellen sind [`src/data/cv_de.json`](src/data/cv_de.json) und [`src/data/cv_en.json`](src/data/cv_en.json). Inhaltliche Änderungen in beiden Sprachen nachvollziehen. Namen, Zeiträume, Rollen, Abschlüsse und Links müssen inhaltlich übereinstimmen. Formulierungen dürfen idiomatisch übersetzt werden.

| Bereich DE / EN | Was hier gepflegt wird |
| --- | --- |
| Persönliche Daten / Personal Details | Kurzprofil, persönliche Angaben, Sprachen, Interessen und Referenzen, soweit zur Veröffentlichung bestimmt. |
| Beruflicher Werdegang / Career History | Anstellungen und Rollen mit Zeitraum, Arbeitgeber und Aufgaben oder Verantwortungsbereich. |
| Fähigkeiten / Skills | Technische Kenntnisse sowie Methoden, Prozesse und Tools in den vorhandenen Gruppen. Kenntnisstand nur angeben, wenn er belegt oder von Marco bestätigt ist. |
| Weiterbildungen und Zertifikate / Further Education and Certifications | Kurs, Weiterbildung oder Zertifizierung mit Datum und gegebenenfalls Anbieter und öffentlichem Nachweis. Kursteilnahme und erworbene Zertifizierung klar benennen. |
| Vorträge / Presentations | Selbst gehaltene Vorträge mit Thema, Anlass, Zeitpunkt und gegebenenfalls öffentlichem Link. |
| Projekte / Projects | Berufliche Projekte mit Zeitraum, Rolle, eigenem Beitrag, eingesetzten Technologien und bestätigten Ergebnissen. Kunden und interne Details nur aufführen, wenn sie öffentlich genannt werden dürfen. |

Für neue Einträge bestätigte Angaben von Marco oder eindeutig zuordenbare Quellen verwenden. Bei fehlenden Daten, widersprüchlichen Angaben oder unklarer Sichtbarkeit gezielt nachfragen. Die JSON-Dateien werden in das öffentlich ausgelieferte Frontend eingebunden. Private Kontaktdaten, vertrauliche Projektinformationen und nicht zur Veröffentlichung bestimmte Referenzen bleiben ausserhalb des Repositories.

## Datenformat und Darstellung

- [`src/types/types.d.ts`](src/types/types.d.ts) definiert die aktive Struktur `CV` mit `title`, `subtitle` und einer geordneten Liste `categories`. Jede Kategorie hat einen Titel und `entries`. Jeder Eintrag hat `title`, optional `content.title` und `content.__html` als Array von Strings. Die ebenfalls deklarierte Struktur `CV_gen` wird von der aktuellen Darstellung nicht verwendet.
- Die Datenreihenfolge bestimmt die Reihenfolge der Einträge und der PDF-Abschnitte. Auf der Startseite kennzeichnet `portfolioSection` die Kategorien `projects`, `career` und `learning`. Einträge mit `content.portfolio` erscheinen dort mit Kurzfassung und Zeitraum aus demselben CV-Eintrag.
- Für `content.__html` ist Klartext pro Array-Element der Standard. Einen Link separat im vorhandenen Format `<a href='https://example.com'>Linktext</a>` ablegen. Nur geprüften Text und vertrauenswürdige Links übernehmen. Der PDF-Renderer erkennt Links anhand dieses genauen Formats und behandelt übrigen Inhalt als Klartext.
- [`src/index.tsx`](src/index.tsx) registriert `/` für die Portfolio-Seite und `/cv` für den PDF-Viewer. [`src/App.tsx`](src/App.tsx) rendert das Portfolio mit Navigation, Sprachwechsel und Profilbild. Beide Routen akzeptieren `?l=de` und `?l=en`. [`src/services/language.ts`](src/services/language.ts) legt Englisch als Voreinstellung fest.
- [`src/MyDocument.tsx`](src/MyDocument.tsx) rendert den kompakten A4-CV für den Viewer und den Download. [`src/FullCvDocument.tsx`](src/FullCvDocument.tsx) rendert den vollständigen beruflichen CV. Beide verwenden `@react-pdf/renderer` und teilen Kopf, Fusszeile und Typografie.
- Die Startseite lädt einzeln den kompakten CV der aktiven Sprache herunter. [`src/services/dossier.tsx`](src/services/dossier.tsx) bündelt beide kompakten und beide vollständigen CVs mit den bereinigten CYP- und iSAQB-Nachweisen. In `public/dossier/` werden nur die bereinigten öffentlichen Kopien abgelegt.
- [`src/data/me.jpg`](src/data/me.jpg) ist das verwendete Profilbild für Website und PDF. Bei Änderungen an Name, Berufsbezeichnung oder Kontaktwegen auch die fest hinterlegten Angaben in `src/App.tsx`, `src/MyDocument.tsx`, `src/Footer.tsx` und `public/index.html` prüfen. Das Web-Layout liegt in `src/App.css` und `src/index.css`.

## Lokal entwickeln und prüfen

React 18, TypeScript, Create React App (`react-scripts`) und npm. Das Repository enthält `package-lock.json` und legt keine Node-Version fest.

| Befehl | Zweck |
| --- | --- |
| `npm ci` | Abhängigkeiten aus der Lockdatei installieren. |
| `npm start` | Entwicklungsserver starten, standardmässig auf `http://localhost:3000`. |
| `npm run build` | Produktionsbuild in `build/` erzeugen und die TypeScript-Kompilierung prüfen. |
| `npm test -- --watchAll=false` | Vorhandene Jest-Tests einmalig ausführen. |

[`src/App.test.tsx`](src/App.test.tsx) prüft die zweisprachige Startseite, die Sprachauswahl beim CV-Download und den Dossier-Button.

Bei Inhaltsänderungen die betroffenen Einträge auf `/?l=de` und `/?l=en` ansehen, den Sprachwechsel ausprobieren und den PDF-Download für beide Sprachen öffnen. Bei längeren Einträgen zusätzlich mobile Darstellung, Seitenumbrüche und Linkdarstellung prüfen. Bei Routing-Änderungen den direkten Aufruf von `/cv` auch auf GitHub Pages prüfen. Der lokale Entwicklungsserver und das statische Hosting können sich bei direkten Aufrufen unterscheiden.

## Automatische Dependency-Updates

1. Prüfe nach jedem Commit auf main das Alter des letzten Dependency updates auf main. Wenn es mindestens sieben Tage alt ist, prüfe mit `npm outdated`, ob neuere Versionen der vorhandenen Abhängigkeiten verfügbar sind.
2. Wenn Updates verfügbar sind, erstelle dafür einen neuen Branch von main. Aktualisiere die Abhängigkeiten und die `package-lock.json`. Passe die Versionsangaben in `package.json` an, soweit das jeweilige Update es erfordert.
3. Prüfe die Installation, den Build und die relevanten Tests. Committe die Dependency-Updates auf dem separaten Branch, pushe ihn und eröffne auf GitHub einen Pull Request mit Ziel `main`.

## Automatische Branch-Cleanup

1. Prüfe nach jedem Commit auf `main`, welche lokalen Branches einen letzten Commit haben, der älter als 14 Tage ist, und keinen zugehörigen Remote-Branch haben.
2. Liste die betroffenen Branches auf und frage Marco vor dem Löschen um Bestätigung. Lösche nur die Branches, deren Löschung Marco bestätigt hat.

## Veröffentlichung

Die öffentliche Website liegt unter [genron.github.io](https://genron.github.io). [`.github/workflows/build-react-app.yml`](.github/workflows/build-react-app.yml) startet bei Pushes auf `main` und bei Pull Requests mit Ziel `main`. Der Workflow verwendet `omkartapale/react-deployment-gh-pages@v1.0.0` für Build und Deployment. Bei Änderungen am Deployment die Action-Konfiguration und die GitHub-Pages-Einstellungen des Repositories prüfen.
