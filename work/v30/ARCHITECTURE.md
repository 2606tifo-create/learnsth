# learnsth: aktive Architektur und gezielte Entwicklung

Aktuelle Einstiegskarte. Historische Nachweise bleiben in BUILD.md/work erhalten.
Keine Netzwerkdienste oder zusätzliche Werkzeuge für diesen Aufbau erforderlich.

## Wo arbeiten?
| Bestand | Zuständigkeit |
| --- | --- |
| app/*-catalog.js, *-rules.js | feste Inhalte / reine Domänenregeln |
| app/*-view.js, *-controller.js | Darstellung / fachlicher Ablauf und private Tabrunde |
| app/learning-area-registry.js | reine, zustandsfreie Lifecycle-Schnittstellen |
| app/learning-areas.js | einzige aktuelle Registrierung der Fachcontroller-Hooks |
| app/main.template.js, build-assembly.cjs | explizite Einbau-/Abhängigkeitsreihenfolge |
| build-isolation.cjs | explizite Factory-Exporte und private Implementierungssicht |
| baseline.html | stabile Oberflächenelemente und IDs |
| design.css, interface.css, ../custom/custom.css | Basis / bestehende Kaskade / eigene Listen |
| browser-storage.js, cloud-workspace.js, progress-store.js | Fehleradapter / Konto-Grenze / Journale und Undo |
| cloud-merge.js, cloud-sync.js, firebase-entry.js | Merge / geprüfte Transporthülle / bestehendes SDK |
| app/cloud-domain-validation.js | injizierte, lazy wiederverwendete Grammatik-/Spelling-/Packschemas |
| check-*.cjs, ../custom/check-*.cjs, dom-harness.cjs | aktive Regressionen und simulierte UI |
| build*.cjs, package-source.cjs | lokal reproduzierbarer Build und expliziter Quellenexport |
| assets/, assets-manifest.json | bestehende OCR-/Iconbestände und Integrität |
| ../../outputs/ | erzeugte HTML-/ZIP-/SEO-/Assetdateien; nicht als Quellen bearbeiten |
| fixtures/, ../archives/ | gezielte Kompatibilitätsstände; nicht als aktive Features laden |
| ../build-tests/, ../YYYYMMDD-*/ | QA-Fixtures bzw. private Arbeits-/Recoverybestände |

Vom Projektstamm aus mit `rg -n -m 3 'Suchbegriff' work/v30/app` beginnen. Die
`.ignore` überspringt Ausgaben, Abhängigkeiten, Archive und Arbeitsstände.
Einen benötigten Nachweis gezielt öffnen, etwa
`rg --no-ignore -n 'PASS' work/20261120-startup/tests84.log`; nicht die gesamte
Suche freischalten. Historische und generierte Dateien bleiben vorhanden.
`sourceFiles()` in `package-source.cjs` bestimmt unabhängig davon, was ins Quell-ZIP kommt.
Neue Aufträge erhalten einen datierten work-Ordner mit PLAN/STATUS/Logs/Checkpoint.
Bestehende Sicherungen niemals als Test-Cleanup entfernen. Große historische
Bestände dürfen später nur nach einem getrennten, geprüften Organisationsplan umziehen.

## Einstiegspunkte und gezielte Tests

Die Pfade in der Tabelle beginnen in `work/v30`. Pro Aufgabe mit dem passenden
ersten Test beginnen. Weitere vorhandene Prüfungen anhand der tatsächlich
berührten Verträge auswählen; `run-checks.cjs` bleibt die verbindliche Suitenliste.

| Änderung | Zuerst lesen | Erste Prüfung | Gezielt erweitern, wenn betroffen |
| --- | --- | --- | --- |
| Startseite, Suche oder Fachwechsel | `app/home-search.js`, `app/home-search-rules.js`, `app/navigation.js` | `check-home-search.cjs` für Suche; `check-launch.cjs` für Start | `check-search-scaling.cjs` für Rangliste oder Index; `check-subject-resume.cjs` für Fortsetzen |
| Vokabelantwort, Wiederholung, Rückgängig | `app/answer-rules.js`, `app/learning-rules.js`, `app/progress-adapter.js` | `check-writing.cjs` für Texteingabe; `check-journeys.cjs` für Lernabläufe | `check-paper-flow.cjs` für Selbstkontrolle; `check-progress-tabs-app.cjs` für Journale oder Mehrtab |
| Import und eigene Listen | `app/custom-import-rules.js`, `../custom/custom-store.js` | `check-custom-import.cjs` bzw. `../custom/check-custom-store.cjs` | `../custom/check-vocabulary-archive.cjs` für stabile IDs und Archivzugriff |
| Kontowechsel, Speicherung, Sync | `app/cloud-account-controller.js` für Anmeldung und Kontowechsel, `app/cloud-controller.js` für Datenabgleich und Wiederherstellung, `cloud-workspace.js` und `cloud-sync.js` | `check-cloud.cjs` nach Szenario, oder `check-storage-login.cjs` für Speicherfehler vor Anmeldung | `check-cloud-local-first.cjs` für Merge; `check-security-boundaries.cjs` für Grenzen und Validierung |
| Mathematik oder Noteneingabe | Fachregeln und Controller über die Modulkarte | `check-math.cjs` für Rechenregeln; `check-music-input.cjs` für Eingaben | `check-math-integration.cjs` für Bedienung/Navigation; `check-music-practice.cjs` für Lernablauf |
| Darstellung, Offline, Auslieferung | `interface.css`, `baseline.html`, `../custom/sw-custom.js`, `package-source.cjs` je nach Änderung | `check-layout.cjs`, `check-offline.cjs` bzw. `check-source-export.cjs` | `check-design.cjs` für Darstellung; `check-seo.cjs` bzw. `check-deliverables.cjs` für Website-Export |

Vor einem gezielten Test kurz prüfen, woher seine Eingaben kommen. Reine
Quellprüfungen wie `check-search-scaling.cjs` und der Quellenexport brauchen
keinen Website-Build. `check-home-search.cjs`, `check-launch.cjs` und
`check-offline.cjs` lesen `outputs/`: nach relevanten App-Änderungen einmal
bauen und alle folgenden Prüfungen gegen denselben Stand ausführen.
`check-storage-login.cjs` setzt aktuelle App-Quellen mit vorhandenen CSS-/Motion-
Builddateien zusammen; diese nur bei geänderten Eingaben neu erzeugen.
Wenn ein Volltest ansteht, baut `npm test` selbst; nicht allein dafür vorher
noch einmal bauen. Ein neuer Build ist nötig, wenn seine Eingaben seit der
verifizierten Ausgabe geändert wurden oder der Nachweis fehlt.

Nur wo der Test bereits Filter unterstützt, einen Fall statt der ganzen Suite
wählen, z. B. in PowerShell `$env:LEARNSTH_CLOUD_CHECK = 'Reload without writable history'`,
danach `node work/v30/check-cloud.cjs`; anschließend den Filter mit
`Remove-Item Env:LEARNSTH_CLOUD_CHECK` entfernen. Null Treffer sind ein Fehler.
Der Volltest lehnt den Filter vor dem Build ab. Für genaue Testnamen genügt
`rg -n -m 5 'Reload' work/v30/check-cloud.cjs`.

Erweiterte Fälle: Kontoereignisse, abgebrochene Blockuploads und Wiederverbindung
in `check-cloud.cjs`; gespeicherte Mischreihenfolge/Undo in `check-writing.cjs`;
Cache und Netzwechsel mit steuerbarer Zeit in `../custom/check-offline-custom.cjs`.
Der Custom-Worker-Harness akzeptiert optionale Timer, ohne Produktionscode oder
die übrigen Tests zu beeinflussen.

## Lernbereich hinzufügen
1. Daten, reine Regeln, Ansicht und privaten Controller trennen; bestehende Wertung verwenden.
2. Module in appFiles und main.template explizit eintragen. Keine Textsuch-Injektion.
3. Controller einmal in learning-areas.js registrieren: initialize, resolve,
   canLeave, beforeLeave, screenChanged, flushProgress nach tatsächlichem Bedarf.
   Jeder Hook hat eine explizite Reihenfolge. Alte Reihenfolge ist Regressionstestvertrag.
4. Neue Seiten als .local-topic-screen in der vorhandenen HTML-Oberfläche integrieren;
   History/Back/Home/Owner/Resume über bestehende Adapter prüfen. Registry enthält
   keinen zweiten Screen-/Lernzustand. Search/Hub-Kataloge bleiben explizite Produktregistrierung.
5. Keine neuen Persistenzkeys ohne Daten-/Kosten-/Cloudvertrag. Cloud-Allowlist
   und Typprüfung bleiben bewusst explizit; neue Fächer bekommen nicht automatisch Schreibrechte.
6. Reine Regeln, Hookfolge und echte Bedienwege testen, Suite in run-checks registrieren. Einheitliche Benennung und Formatierung nach den vorhandenen Modulen anwenden. Vorhandene automatische Prüfungen für Modulgrenzen und Qualität nutzen. Fehler und Ressourcenverbrauch nach Fach isolieren und unnötige Hintergrundarbeit für inaktive Bereiche vermeiden.
   Neue nötige Hilfs-/Dokumentdateien auch im Quellenexport registrieren.

## Registry und Modulgrenzen
Registry erst vollständig registrieren, dann seal(). Doppelte IDs, unbekannte Hooks,
falsche Funktions-/Ordertypen und späte Registrierungen scheitern sichtbar. Resolve
reicht dieselbe Bildschirmreferenz weiter; canLeave stoppt beim ersten Nein. Fehler
werden nicht verschluckt, spätere Hooks laufen danach nicht weiter. Kein async Hook:
die bestehende Navigation ist synchron. Keine neue Instanz parallel zu alten Controllern.

Zehn reine Factory-Module sind beim Build lexikalisch gekapselt, einschließlich
Lernablaufregeln, Antwortprüfung und Navigationsregeln. Diese drei Factories werden
zusätzlich in einer leeren VM mit Wiederholung, Undo, Antworten und Back ausgeführt.
Ihre Domänenquellen und injizierten Parameter bleiben unverändert. Nur die in
build-isolation.cjs benannten Factories verlassen den privaten Scope; Fachabhängigkeiten
kommen über Parameter. Die Abhängigkeitsprüfung ist konservativ, kein Security-Sandbox
und kein vollständiger Free-Variable-Analyzer. Legacy-Module haben weiterhin gemeinsame
Bindings; der nächste Migrationsschritt muss seine tatsächlichen Ports zuerst belegen.

## Zustandsverantwortung
| Zustand | Eigentümer / Lebensdauer |
| --- | --- |
| Vokabelqueue, Zähler, Undo-Referenzen | bestehende app-state-Bindings; learningSessionState ist einziger Accessorport |
| Portform | Object.freeze schützt Schnittstelle; Setter und originale Arrays/Maps bleiben benutzbar |
| Mathe-/Musik-/Deutsch-/Tracing-/Irregularrunde | jeweiliger Controller/Tab; bisherige History-/Resume-/Ownerguards |
| Konto, Generation, Cloudepoch | cloud-workspace / cloud-controller; nie aus Fachcontroller kopieren |
| Dauerhafte Wort-/Ergebnisdaten | bestehende Stores/Codecs/Journale; keine neue zweite Wahrheit |
| Auswahlansichten, Animations-/Pointerzustand | flüchtige Ansicht; Cancel/Navigation beendet laufende Effekte |

## Schlüsseliteration und Daten
Optionales Port keys(): string[] liefert einen NEUEN Snapshot pro Operation.
Kein langlebiger Cache; same-length Ersetzungen/neue Tabs sind beim nächsten Aufruf
sichtbar. Scoped keys()/getItem prüfen die gebundene Generation davor und danach.
Das ist eine konsistente Schlüsselaufnahme, keine transaktionale Vollkopie aller Werte.
Native Storage ohne keys() bleibt über length/key kompatibel. Wiederholte length/key-
Schleifen auf virtuellen Adaptern vermeiden. Grammatikbridge reicht keys() ausdrücklich durch.

workspace.measure(data) validiert und liefert nur Schlüssel-/Zeichenanzahl sowie
verbleibende Zeichen; keine Inhalte, Schreiben oder Telemetrie. Nur bei Bedarf aufrufen.
Bestehende Grenzen:20000Keys/8000000UTF16-Key+Valuezeichen im Workspace;15999000UTF8Bytes
für die Transporthülle, maximal160Cloudblöcke. Diese Maße sind unterschiedlich.
Schemas werden gecacht, Nutzerwerte/Journale niemals. Live-Firestorestruktur und Rules unverändert.

## CSS/HTML und Sicherheit
### Vorgeschlagene Datenmigration (nicht implementiert; gesonderte Freigabe nötig)
1. Einen versionierten, injizierten Store-Port neben dem bestehenden Adapter entwickeln:
   Snapshot lesen, immutable Ereignis anhängen, Head mit erwarteter Generation vergleichen.
   Owner/Generation bleiben im Workspace maßgeblich; kein fachlicher Store verwaltet sie neu.
2. Nach ausdrücklicher Migrationsfreigabe zuerst rein lesenden Export mit Manifest,
   Keyanzahl und SHA-256 je Rawkey/Wert erstellen; Quota/Blockade vor jedem Schreibschritt
   prüfen. Originale einschließlich Legacy, Tombstones, Journale und alte Generationen behalten.
3. In getrennten Zielnamespace kopieren, jede Bytefolge rücklesen und vergleichen. Bei
   Fehler unveränderten Altadapter weiterverwenden; niemals einen halben Zielstand aktivieren.
4. Umstellung nur unter Generation-/Mehrtabvergleich: fremde Änderung verwirft den Versuch,
   nicht die Daten. Erst nach vollständiger Prüfung atomaren Auswahlmarker aktivieren.
   Unterstützung älterer App-Tabs und unveränderter Cloud-v1-Hülle vorher nachweisen;
   automatische Rückmigration in einen inzwischen geänderten Altstand ist ausgeschlossen.
5. Abbruch/Crash an jedem Schritt, gemischte App-Versionen, volle/gesperrte Speicher,
   Offline-Neustart, Konto-/Tabwechsel, Undo und additive Konflikte synthetisch testen.
   Ein Browser-Downgrade darf neue Daten nicht verwerfen. Ohne belegte Kompatibilität
   bleibt der Altadapter aktiv. Keine automatische Bereinigung nach Erfolg.
6. Rollback bedeutet Auswahl des verifizierten Altstands nur solange keine neueren
   Ereignisse verloren gingen; sonst kontrollierter Export/Abgleich vor Rückkehr.
   IndexedDB, neue Firestore-Strukturen oder Delta-Cloud benötigen getrennte Entscheidungen.

### CSP-Vorschlag (keine aktive Änderung)
Zuerst tatsächliche Inlineblöcke, SDK-Ladewege, lokale Assets, Worker/Blob/WASM,
Google-Auth-Endpunkte und file://-Offlineverhalten inventarisieren. Eine ausschließlich
lokale Header-Testvariante mit exakten Skripthashes erstellen; weder pauschales unsafe-inline
noch externe Reportingdienste hinzufügen. Dann Online/Offline-Neustart, Auth-Popup,
OCR-Worker und SDK-Initialisierung in verbundenem Chrome prüfen. Jede Blockade vor
Rollout beheben; bei fehlendem Browsernachweis keine erzwungene CSP veröffentlichen.
Hashgenerierung und erlaubte Quellen als Build-Vertrag testen. Die vorherigen Header
bleiben als rückrollbare Variante erhalten; keine Live-Änderung innerhalb dieses Auftrags.

Die bisherige Kaskade bleibt bytegleich. Besonders interface.css: Musik (.music-piano,
.piano-*), Quiz (#quizScreen/.study-card), Auswahl (.task-start/.minimal-choices),
Tracing und SafeArea-Regeln fachlich zuordnen; spätere Regeln nicht ohne Pixelnachweis
vor frühere Regeln ziehen. baseline.html-IDs/DOMreihenfolge bleiben unverändert.
Sinnvoller Folgeschritt: komponentenweise Extraktion mit exakt gleichem kompilierten
CSS und realer Viewportmatrix; keine neue Kaskade allein wegen Dateigröße.

Nutzereingaben über Textknoten/textContent; vier bestehende innerHTML-Zuweisungen sind
feste geprüfte SVGs. check-security-boundaries verbietet neue ausführbare Datensenken.
CSP erst nach Inventar und isoliertem Browsertest (Inlinehashes/SDK-Injektion/Blobworker/
WASM/Offline). Kein ungeprüftes unsafe-inline oder externer Reportingdienst.

Sicherheitsstand14.11.2026: transitive re2js2.8.6 meldete GHSA-gg6h-894w-4m9c
(opt-in LOOKBEHINDS/repeated matching). Nutzer genehmigte gezieltes Update auf2.8.7,
fest per overrides/Lockfile, keine anderen Paketversionen oder neuen direkten Pakete.
Erneuter npm audit0Funde; keine Garantie für künftig unbekannte Sicherheitsprobleme.
check-security-boundaries prüft den exakten Pin und begrenzte Standard-/Lookbehindsemantik.

## Prüfen und ausliefern
Vier weitere Regressionen: check-publication-io, check-search-scaling,
check-test-workspace und check-screen-updates. run-checks.cjs bleibt die aktive Liste.
Alle neuen großen Buildfixtures verwenden test-workspace.cjs. Der Runner übergibt
LEARNSTH_TEST_RUN; Aufrufe einzelner Suiten nutzen runs/standalone. Präfix/Run-ID
werden geprüft, Symlinkpfade abgelehnt, jeder Fixtureordner ist neu und eindeutig.
Keine historische Datei wird verschoben oder entfernt; die Aufbewahrung wächst weiterhin.

publishFiles vergleicht aktuelle Zielbytes unter derselben Publikationssperre.
Identische Dateien werden nicht zwischengespeichert/umbenannt. Die Rückgabe zählt
weiterhin alle angeforderten Dateien. Bei Lesefehler Abbruch vor Änderungen;
gemischte Updates nutzen weiterhin atomaren Ersatz/Rollback und Recoverymanifest.
Die Sperre koordiniert unsere Buildprozesse, nicht beliebige fremde Dateieditoren.
Suchregeln halten höchstens24 Ranglistenplätze (kurz25 beim Einfügen) statt alle
Treffer; alle IDs werden weiter zur Duplikaterkennung gelesen. Kein Nutzerwertcache.
Die Startseitensuche baut die abgeleiteten Texte des öffentlichen Schulkatalogs
erst bei der ersten aktiven Suche auf und verwendet sie in derselben Seite wieder.
Eigene Listen werden pro Suche über die bestehenden Kontogrenzen abgefragt.
renderScreenVisibility aktualisiert hidden nur bei geändertem Wert; vorhandene
Bildschirmgruppen werden weiterhin frisch gelesen. Navigation und Zustandsbesitzer bleiben gleich.

Zustands-/Lifecycle-Grenze: app-state bleibt die einzige alte Vokabelzustandsquelle.
Fachrunden bleiben private Controllerzustände; learning-areas registriert18Portadapter
in geprüfter Reihenfolge. Neue Komponenten verwenden Ports statt weitere Globals.
Die zehn Factorygrenzen sichern Exporte/Abhängigkeiten schrittweise ab, beseitigen
den gemeinsamen klassischen Gültigkeitsbereich der übrigen Module jedoch nicht.
Für echte weitere Entkopplung jeweils einen konkreten Controller samt History/Owner/
Resume-Vertrag migrieren; keine kopierten Zustände oder neuen zentralen God-Controller.

Gezielt node work/v30/check-storage-iteration.cjs / check-learning-areas.cjs /
check-module-isolation.cjs / check-security-boundaries.cjs. Danach relevante Alt-Suiten.
npm test baut und führt alle aktuell in run-checks.cjs registrierten Suiten aus.
npm run package:source erzeugt den geprüften Quellenexport. Volltests nicht parallel.
DOM-/Storage-/Cachetests simulieren Browser und ersetzen weder Touch/Haptik noch
Google-Popup, echte Speicherquoten, Browserperformance oder installierten Offline-Neustart.
Vor Abschluss tatsächliche ZIPs/index/Assets/SEO/AGENTS/IDs/Archive prüfen.
Vier Ausgaben: index.html, learnsth-offline.html, learnsth-v3.0.zip, learnsth-quellprojekt.zip.
Der Betreiber lädt das geprüfte Netlify-ZIP manuell hoch; Codex veröffentlicht nicht selbstständig.

### Testnachweis und Übergabe

Maßgeblich ist die 48-Stunden-Regel in [AGENTS.md](../../AGENTS.md). Bei einem erfolgreichen vollständigen Lauf Abschlusszeit mit Zeitzone (bevorzugt ISO-UTC), Version, Suitenanzahl, Exitcode und Pfad zum vollständigen Protokoll im Auftragsordner dokumentieren. Bei Unterbrechung oder Fehler ausdrücklich kennzeichnen und den letzten erfolgreichen Nachweis erhalten. Für die Frist den letzten belegten abgeschlossenen Volltest prüfen; ein fehlgeschlagener Lauf ist keine Freigabe. Beim Stand dieser Anleitung ist der letzte nachgewiesene erfolgreiche Volltest vom **20.11.2026, 20:27:53 UTC**, 84 Suiten, Exit 0; lokaler Beleg: `work/20261120-startup/TEST-RESULT.json`. Diese Angabe ist ein Ausgangspunkt, kein Ersatz für aktuellere Nachweise. Arbeitsprotokolle gehören nicht automatisch ins portable Quell-ZIP.

Bei kleinen Änderungen direkt passende `check-*.cjs` ausführen. Tests, die erzeugte HTML-Dateien lesen, brauchen vorher einen zum Code passenden Build. Reine Dokumentation auf Inhalt, Querverweise und Umfang prüfen. Ändert sich die Quelleninventarliste, das Quellen-ZIP und die betroffenen Einträge prüfen; dafür keinen Website-Build und keinen Volltest starten.

Für längere Aufträge eine kurze `STATUS.md` im Arbeitsordner fortschreiben:

| Feld | Inhalt |
| --- | --- |
| Stand | Version, letztes abgeschlossenes Paket und betroffene Dateien |
| Verträge | Relevante Entscheidungen samt Dateiverweis; nur seit der letzten Übergabe Geändertes |
| Prüfung | Testfall, Ergebnis, Logpfad und bei Bedarf laufender Prozess |
| Sicherung | Letzter verifizierter Wiederherstellungspunkt |
| Weiter | Offene Fehler, nächster konkreter Schritt und nötige Entscheidungen |

Bei Wiederaufnahme zuerst Status und betroffene Quellen prüfen, laufende
Prozesse beobachten und erst bei fehlendem oder widersprüchlichem Nachweis
frühere Arbeit wiederholen. Keine Gesprächsarchive für die Übergabe kopieren.

### Effizient arbeiten und messen

1. Erst Modulkarte und einschlägigen Regelabschnitt lesen. Suchpfade auf aktive Quellen begrenzen; erzeugtes HTML, Abhängigkeiten, Backups, Archive und Testausgaben nur zur konkreten Diagnose oder Verifikation öffnen.
2. Ausgaben begrenzen: interessierende Fälle, Fehlerursache, Exitcode und Pfad ausgeben, vollständige Logs lokal behalten. Nur bei neuer Evidenz oder geändertem Code erneut prüfen; akzeptierte Änderungen nicht unnötig neu analysieren.
3. Zusammengehörige Änderungen durch einen gemeinsamen Prüfpunkt abschließen. Bei unveränderten Build-Eingaben die verifizierten Ausgaben erneut nutzen; Änderungen nur an Testauswahl oder Arbeitsnotizen erfordern keinen Website-Build. Der vorhandene Build vermeidet bereits das Ersetzen bytegleicher Ausgaben; er berechnet sie dennoch beim Aufruf. Quellen-ZIP nur aktualisieren, wenn mitgelieferte Dateien geändert wurden.
4. Freiwillige lokale Stichproben ohne neue Telemetrie: Aufgabenart, Modell/Stufe, Modellaufrufe, Eingabe-, Cache-Eingabe- und Ausgabedelta, Tests und Nacharbeit erfassen, sofern verfügbar. Keine Gesprächsinhalte oder sensiblen Daten sammeln. Vergleich möglichst mit ähnlichen Aufgaben und gleicher Cache-Situation. Kontingent separat mit Fenster, Zeitpunkt, Resetzeit und paralleler Nutzung beobachten; Kontowert oder Tokenzahl nicht als individuelles Kontingent ausgeben. Erst belastbar gemessene Einsparungen beziffern.

## Später genehmigen/prüfen, nicht automatisch migrieren
IndexedDB hinter bestehendem Port; nichtdestruktive Snapshot-/Archivstrategie mit
Rückprüfung und Dualread; fachweise Cloud-Synchronisation mit Formatversionierung;
bedarfsweises SDK/Fachladen mit weiter selbständiger Offline-HTML; SourceMaps für
lokale Fehlerdiagnose; echte Browserbaseline. Kein zusätzliches Backend nötig.
Ab100kLOC Fachgrenzen automatisiert prüfen, ab250k bedarfsgesteuerte Fachpakete;
500k/1M erfordern weitere Daten-/Subsystemarbeit, keine heutige Skalierbarkeitsgarantie.
