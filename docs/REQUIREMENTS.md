# Persönliche Anforderungen und Herkunft

## Originale

- [Design- und Entwicklungsanforderungen, Original](requirements/20261122-design-und-entwicklung.txt)
- [Zusatzanforderungen zum Projektgedächtnis, Original](requirements/20261122-projektgedaechtnis.txt)

Beide Texte bleiben bytegleich, einschließlich Schreibweise, Absatzabständen und Doppelnennungen. Die folgenden Verweise ordnen alle **9 Designpunkte (D)** und **125 Entwicklungspunkte (E)** dem führenden Dokument zu. Die Tabelle zählt Anforderungen, keine nachgewiesenen Produkteigenschaften.

## Zuordnung der Grundliste

| D | E | Anlass | Führende Regelstelle |
| --- | --- | --- | --- |
| 1, 5, 7 | 18, 25, 44, 103, 112 | Start/Weiter, Home/Zurück, obere Smartphone-Navigation gemäß Entscheidung vom 01.12.2026 | [Regelstelle](DESIGN-UX.md#gestaltungsrollen-und-positionen) |
| 2, 4, 8, 9 | 7, 23, 24, 26, 27, 28, 30, 43, 59, 67, 97, 100, 101, 102, 104, 105, 106, 107, 108, 109, 110, 111, 114 | Komponenten, Rundungen, Zustände, visuelle Hierarchie | [Regelstelle](DESIGN-UX.md#gestaltungsrollen-und-positionen) |
| 3, 6 | 8, 29, 90, 91, 92, 93, 94, 95, 98, 113, 115, 124 | Viewport, Safe Area, Eingabegeräte, Drehung und Überlauf | [Regelstelle](DESIGN-UX.md#robustes-layout) |
| – | 45, 46, 47, 60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 87, 88, 89, 96 | Bedienung, Aufgabenansicht, Suche und Navigation | [Regelstelle](DESIGN-UX.md#bedienung-und-navigation) |
| – | 1, 2, 3, 5, 9, 10, 11, 12, 20, 125 | Fächer, Gruppierung, Theorie, Aufgaben und Beispiele | [Regelstelle](LEARNING-CONTENT.md#inhalt-strukturieren-und-theorie-schreiben) |
| – | 4, 6, 13, 14, 21, 32, 33 | Formate, Referenzbeispiele, Wiederverwendung und Abstimmung | [Regelstelle](LEARNING-CONTENT.md#aufgabentypen-im-detail) |
| – | 15, 31, 48, 49, 50, 51, 52, 53, 86 | Wertung, Feedback, Fortschritt und Wiederholung | [Regelstelle](LEARNING-CONTENT.md#aufgaben-und-wertung) |
| – | 22 | Feste und zufällige Aufgabenfolgen | [Regelstelle](LEARNING-CONTENT.md#reihenfolge-zufall-und-schwierigkeit) |
| – | 16, 17, 19, 39, 40, 41, 58, 118 | Arbeitsweise, Kosten, Veröffentlichung und Fortschrittsstand | [Regelstelle](PROJECT-DECISIONS.md) |
| – | 34, 35, 36, 37, 42, 54, 55, 56, 116, 117, 119, 123 | Modulisolation, Hintergrundarbeit, Qualität und Build | [Regelstelle](../work/v30/ARCHITECTURE.md#lernbereich-hinzufügen) |
| – | 38, 57, 99, 120, 121, 122 | Datenformate, Offline, Sicherheit und sichtbare Sync-Zustände | [Regelstelle](../AGENTS.md#funktionen-sicherheit-und-kosten) |

Doppelnennungen sind weiter im Original auffindbar. Zusammengeführt sind unter anderem Theorie plus Aufgaben (E2/9/10), Auftragstypen und Abstimmung (E6/13/14/33), Eingabefelder (E108/110), Aufgabenboxen (E109/111) und Abstände (E7/114). Effiziente Arbeit und technische Einheitlichkeit bleiben gemeinsame Anforderungen an Design und Code. Für Grenzfälle und Vorrang älterer oder neuerer Betreiberentscheidungen siehe [Betreiberentscheidungen](PROJECT-DECISIONS.md#auslegung-und-offene-entscheidungen).

## Zuordnung des Zusatzauftrags

| Abschnitt des Originals | Dokumentation |
| --- | --- |
| 1–3 Gedächtnis, Struktur und Anforderungen | Diese Zuordnung, [AGENTS](../AGENTS.md#projektgedächtnis-pflegen) und die Originale |
| 4 Sicherheit, Kosten und Kompatibilität | [Betreiberentscheidungen](PROJECT-DECISIONS.md), [AGENTS](../AGENTS.md#funktionen-sicherheit-und-kosten) und [Firebase](../work/v30/FIREBASE.md) |
| 5 Aufgabentypen | [Aufgabentypen im Detail](LEARNING-CONTENT.md#aufgabentypen-im-detail) |
| 6 Ideen | [Ideen und Entwicklungs-Backlog](IDEAS-BACKLOG.md) |
| 7 Österreichische Stoffliste | [Stoffstruktur und belegte Grenzen](LEARNING-CONTENT.md#österreichische-stoffstruktur) |
| 8–9 Kontingent und Selbstständigkeit | [AGENTS](../AGENTS.md#kontingent-und-längere-arbeit), [Betreiberentscheidungen](PROJECT-DECISIONS.md) |
| 10–11 Pflege und Wiederherstellung | [AGENTS](../AGENTS.md#projektgedächtnis-pflegen), [aktuelle Übergabe](../work/active/HANDOFF.md) und [Architektur](../work/v30/ARCHITECTURE.md#testnachweis-und-übergabe) |
| 12 OneDrive, Quellenexport | [AGENTS](../AGENTS.md#projektgedächtnis-pflegen), [Explizite Exportinventarliste](../work/v30/package-source.cjs) |
| 13 Abschluss und offene Entscheidungen | [Betreiberentscheidungen](PROJECT-DECISIONS.md#auslegung-und-offene-entscheidungen) und [Übergabe](../work/active/HANDOFF.md) |

Die Leitlinien nennen Zielstandards für beauftragte Änderungen. Belege für tatsächlich vorhandene Muster stehen im Design-Dokument und in der Aufgabenübersicht. Historische Projektentscheidungen bleiben in den bestehenden Dateien erhalten und werden nur bei Bedarf nachgeschlagen.
