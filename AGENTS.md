# learnsth – verbindliche Entwicklungsregeln

Arbeite im Hauptordner neben `package.json`. Sicherheit, Datenschutz, Datenbestand und Korrektheit haben Vorrang vor Tempo und Kontingent. Der konkrete Betreiberauftrag bestimmt den Umfang. Verbindliche Projektentscheidungen werden durch spätere Zusatzdokumente nicht stillschweigend ersetzt; bei echten Widersprüchen die betroffene Maßnahme zurückstellen und den Konflikt dokumentieren.

## Vor dem Ändern

- Ermittle Ziel, betroffene Module und Risiken. Prüfe bestehende Änderungen; sichere den Ausgangsstand vor Codeänderungen nachvollziehbar und überprüfe die Wiederherstellbarkeit (geeigneter Checkpoint, hier vorzugsweise geprüfte ZIP-/Dateisicherung). Fremde Änderungen und vorhandene Sicherungen bewahren.
- Erledige klare Teile selbstständig. Bündele zusammengehörige Änderungen, trenne unabhängige Aufgaben und sammle entscheidende Rückfragen. Hol vor riskanten Produktentscheidungen oder Datenmigrationen ausdrückliche Zustimmung ein; prüfe Kompatibilität, Sicherung und Wiederherstellung. Keine Datenbereinigung aus einer allgemeinen Änderungsfreigabe ableiten.
- Nutze vorhandene Komponenten und Schnittstellen. Klare Zuständigkeiten, kleine Module, einheitliche Fehlerbehandlung, keine doppelte Lernlogik, unnötigen Globals oder unbegründeten Umbauten. Wichtige Schnittstellenentscheidungen dokumentieren. Quellen in `work/v30` und `work/custom` bearbeiten, nicht erzeugte Ausgaben.

## Welche Dokumente bei Bedarf lesen?

| Aufgabe | Einstieg |
| --- | --- |
| Zuständiges Modul oder passende Tests finden | [Einstiegspunkte und gezielte Tests](work/v30/ARCHITECTURE.md#einstiegspunkte-und-gezielte-tests) |
| Build, Moduleinbau, Offline/PWA, Assets oder Export ändern | Passende Abschnitte in [BUILD.md](work/v30/BUILD.md), verbindliche Quellen-/Build-Details im Altbestand |
| Anmeldung, Migration, Kontowechsel, Daten oder Sync ändern | [FIREBASE.md](work/v30/FIREBASE.md) und Altbestand: „Nutzerdaten und Speicherverträge“, „Bei zukünftigen Login-, Cloud- und API-Funktionen“, „Lokale Sicherung vor Google-Anmeldung“ |
| Design, Navigation und Bedienung ändern | [Design und UX](docs/DESIGN-UX.md); einschlägige fachliche Details im Altbestand lesen |
| Lerninhalte, Fach oder Aufgaben ändern | [Lerninhalte und Aufgaben](docs/LEARNING-CONTENT.md); aktives Quellmodul über die Architekturkarte bestimmen |
| Testabdeckung bewerten oder ausbauen | [Teststrategie](docs/TEST-STRATEGY.md) |
| Neues Chatfenster, Übergabe oder Betreiberentscheidung | [Aktueller Stand](work/active/HANDOFF.md), [Betreiberentscheidungen](docs/PROJECT-DECISIONS.md), [Regelherkunft](docs/REQUIREMENTS.md) und bei Planung [Backlog](docs/IDEAS-BACKLOG.md) |
| Frühere Releases, Prüfberichte oder Gründe einer Entscheidung nachschlagen | Datierte Nachweise im Altbestand bzw. im betreffenden Arbeitsordner; daraus keine aktuelle Testfreigabe ableiten |

Der [Altbestand der Entwicklungsrichtlinien](work/archives/entwicklungsrichtlinien-bis-20261121.md) ist bytegleich erhalten. Seine fachlichen, technischen und Sicherheitsvorgaben gelten weiter, soweit sie nicht ausdrücklich ersetzt wurden. Versionsstände, Testergebnisse, Reviewabläufe und damalige Einschränkungen darin sind historische Nachweise. Bei dokumentierten Altständen gelten die aktuelle 48-Stunden-Regel, die Prüfung der passenden Auth-UID vor Öffnen des Kontostands und der Betreiber-Upload gemäß dieser Anleitung. Bei Musik gilt die spätere Einseiten-Auswahl, nicht die ältere Schrittfolge. Die verlinkten Regelwerke ergänzen diese Anleitung; sie überschreiben keine bestehenden Betreiberentscheidungen.

## Funktionen, Sicherheit und Kosten

- Lernfortschritte, Statistiken, stabile IDs, Nutzerlisten, gespeicherte Aufgaben, Journale, Undo, Resume, Lernmodi, Archive und Formate erhalten. Alte Werte bei Fehlern nicht löschen oder ungeprüft überschreiben. Responsive Bedienung, Tastatur, Barrierefreiheit, Offline/PWA, OCR, Local First, Cloud-Sync und Netlify-Kompatibilität schützen. Auswahlen bleiben breit mit Safe-Area-Abständen. Schwebende Buttons stehen überall frei ohne Hintergrundbalken oder Platte. Home und Zurück bleiben zusammen oben. Einstellungen, Übungserklärung und Startseitensuche bleiben auch auf dem Handy im Vollbild und in der installierten App im oberen Bereich. Update Sheets nutzen die runde Gestaltung. Keine amtlichen Quellenblöcke in Lernerklärungen; fachliche Nachweise erhalten.
- Private Daten, Warteschlangen und Caches nach Konto trennen. Kontoinhalt erst nach passender SDK-UID öffnen, auch nach Reload; eine passende lokal wiederhergestellte Sitzung braucht dafür keine Serverantwort. Bei fehlender Anmeldung, Speicherfehler oder fremder UID sicher sperren; Daten und Originale behalten. Rollen und Ressourcenzugriff an der zuständigen Sicherheitsgrenze prüfen, standardmäßig verweigern. Keine produktiven Nutzerdaten verändern; Firebase-Produktionsregeln nur nach ausdrücklicher Genehmigung.
- Eingaben, Importe und externe Daten validieren und sicher als Text darstellen; keine unkontrollierte HTML-Ausgabe. Keine Geheimnisse, Zugangsdaten, privaten Schlüssel oder Tokens in Code, Logs oder Ausgaben. Nur getrennte Testkonten und synthetische Daten verwenden. Kritische Befunde dokumentieren und vor Freigabe klären. Simulierte Prüfungen nicht als echte Firebase-, Browser- oder Gerätetests ausgeben.
- Ausschließlich kostenlose Maßnahmen. Bei möglichen Gebühren oder unklarer Kostenfreiheit einen kostenlosen Weg wählen oder den Schritt auslassen. Keine kostenpflichtigen APIs, Hosting-Upgrades, Abonnements, Datenbanken, Cloud-Dienste, Zusatzcredits oder Tarifänderungen eigenständig einrichten. Das vorhandene ChatGPT-Abonnement ist keine zusätzliche Ausgabe. Keine unnötigen Abhängigkeiten; bei npm-Änderungen Herkunft, Lizenz, Audit und Lockfile nach den Detailregeln prüfen.

- Bei Funktionen mit Cookies, Browserspeicher oder Drittanbieterdiensten das [Datenschutzverzeichnis](docs/PRIVACY.md) und die Build-Prüfung überprüfen und bei Bedarf aktualisieren. Ungeklärte Zugriffe bleiben deaktiviert.

## Prüfen und ausliefern

- Kleine Änderungen gezielt prüfen. Fehler reproduzieren, Ursache eingrenzen, korrigieren und ursprünglichen Fall sowie angrenzende Verträge prüfen. Gefilterte Läufe nur werten, wenn die erwarteten Fälle tatsächlich liefen. Fehler untersuchen; Tests für ein grünes Ergebnis weder deaktivieren noch abschwächen.
- **48-Stunden-Regel:** Während einer aktiven Entwicklungsaufgabe am Abschlussprüfpunkt den letzten nachgewiesenen vollständigen Lauf prüfen. Sind seitdem mindestens 48 Stunden vergangen, zuerst die beauftragte Änderung abschließen, dann selbstständig `npm test` vollständig ausführen. Unter 48 Stunden grundsätzlich gezielt prüfen. Ist ein frischer bestandener Volltest für eine Freigabe zwingend, hat diese Prüfung Vorrang. Reine Dokumentationsarbeit löst keinen App-Volltest aus. Keine Hintergrundautomatisierung.
- Lokale Ausgaben nur bei Bedarf erzeugen. Website-ZIP mit **index.html an der Wurzel**, Offline-Einzel-HTML, Assets, SEO, Worker und Lizenzen erhalten und passend prüfen. Das Quellen-ZIP muss **AGENTS.md an der Wurzel** samt mitgelieferten Regeln enthalten. Keine Website automatisch oder selbstständig veröffentlichen; der Betreiber lädt das geprüfte ZIP manuell bei Netlify hoch.
- Abschluss knapp auf Deutsch: Änderung, Belege, offene Prüflücken, Ausgaben. Bei Kamera/OCR, Offline/PWA oder Touch gelten die zusätzlichen realen Prüfpflichten des Altbestands; fehlende Umgebung benennen.

## Kontingent und längere Arbeit

- Betroffenen Bereich zuerst bestimmen; große generierte Dateien, Archive, Backups und Abhängigkeiten aus normalen Suchen ausschließen. Kurze Ausgaben und relevante Quellstellen bevorzugen. Keine identischen Wiederholungen ohne neue Evidenz; bei Sicherheits- oder Diagnosebedarf gezielt vertiefen. Lange Logs lokal halten.
- `rg` verwendet die Projektdatei `.ignore`. Für ausgeschlossene Nachweise oder Assets nur bei Bedarf `rg --no-ignore <Muster> <enger Pfad>` verwenden; versteckte Ziele ggf. mit `--hidden` ergänzen.
- Vor längeren Arbeiten und zwischen großen Schritten live prüfen. Bei höchstens 10 % Rest im 5-Stunden-Fenster pausieren, sicheren Stand und Resetzeit notieren und nach bestätigter Erholung ohne Routinefreigabe fortsetzen. Fehlende Anzeige nicht als freies Kontingent werten. Explizite Stopps und strengere auftragsspezifische Grenzen gelten weiter.
- GPT-6.2 mittel als Standard; niedrig für klare Routine, hoch für komplexe Architektur, Sicherheit, Migration, Cloud/Offline und schwer reproduzierbare Fehler. Modellwechsel nur als vollzogen melden, wenn er tatsächlich möglich und erfolgt ist.
- Bei längerer aktiver Entwicklung ungefähr alle ein bis zwei Tage nach einem sinnvollen Abschnitt einen lokal testbaren Stand ermöglichen. Nutze die [kompakte Übergabe](work/v30/ARCHITECTURE.md#testnachweis-und-übergabe). Eine Fortsetzung nach Sitzungsende oder Reset nur zusagen, wenn sie tatsächlich unterstützt und genehmigt ist.

## Projektgedächtnis pflegen

- Bei Wiederaufnahme zuerst die [aktuelle Übergabe](work/active/HANDOFF.md), dann nur die relevanten Quellen und Regeln lesen. Während aktiver Arbeit geänderte Entscheidungen, neue Formate, bekannte Fehler und Behebung, Prüfnachweise, nächste Schritte und verifizierte Sicherung im passenden bestehenden Dokument aktualisieren. Ideen separat im [Backlog](docs/IDEAS-BACKLOG.md) führen. Wichtige Entscheidungen und Schnittstellen mit Herkunft festhalten.
- Erst vorhandene Aufgabenformate prüfen. Fehlt ein passendes Format, eindeutig umsetzbare Teile erledigen und die nötigen Fragen gesammelt und nummeriert mit praktikablen Vorschlägen vorlegen. Produktumfang und grundlegende Entscheidungen bleiben beim Betreiber.
- Wichtige Projektdokumente im bestehenden OneDrive-Quellordner mit relativen Links speichern und im Quellenexport explizit führen. Keine OneDrive-Einstellungen ändern. Lokale Dateiprüfung und bestätigten OneDrive-Sync getrennt melden. Projektgedächtnis bei aktiver Arbeit pflegen. Keine Hintergrundarbeit oder automatische Fortsetzung ohne eingerichteten Mechanismus zusagen.
