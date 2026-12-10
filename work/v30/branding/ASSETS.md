# learnsth: Logo-Dateien

Aktuelle Vorlage: vom Betreiber am 27.10.2026 bereitgestellte PNG-Datei „App symbohl Learnsth“, 1254 × 1254 Pixel. Sie zeigt ein blaues L-Buch auf hellblauem, abgerundetem Hintergrund. Die unveränderten Originalbytes liegen in learnsth-original.png; SHA-256: 0db5cf805ded9d6629d23d75fadaf864bad266ae3f8c1f63ac17dfc44fef445c. Aus der Bereitstellung werden keine zusätzlichen Urheber-, Marken- oder Lizenzrechte behauptet.

Der Betreiber hatte für die Logoaufbereitung ausdrücklich die lokale pixelgenaue Verarbeitung des Originals erlaubt. Auch diese Vorlage wird nicht neu gezeichnet: build-icons.ps1 entfernt nur bereits transparente Außenbereiche und damit verbundene neutrale weiße Randreste. Die hellblauen Bildflächen bleiben erhalten. Das zugeschnittene Zwischenbild ist learnsth-logo.png. Frühere orange Vorlagen bleiben in den gesicherten Quellprojekt-ZIPs erhalten.

Das optionale Exportwerkzeug verwendet die vorhandene Windows/.NET-Bildverarbeitung, keine Bild-API oder zusätzliche npm-Bibliothek. Es erstellt sechs PNG-Symbole und aktualisiert deren Größen, SHA-256-Prüfsummen sowie Manifest-URLs nach Dateiinhalt. Der normale Node-Build bleibt plattformunabhängig und benötigt dieses Werkzeug nicht.

Favicons und normale App-Symbole besitzen transparente runde Ecken. Das Apple-Symbol bekommt einen deckenden passenden hellblauen Hintergrund. Das maskierbare Symbol verwendet 10 Prozent Abstand auf jeder Seite über einem deckenden hellblauen Hintergrund, damit das blaue Buch im sicheren Kreis bleibt. Bestehende Pfade und die PWA-Identität bleiben erhalten; die geänderten Manifest-Icon-URLs ermöglichen die Erkennung neuer Bilddateien. Eine Installation oder sofortige Aktualisierung durch das Betriebssystem wird dadurch nicht garantiert.

assets-manifest.json prüft alle ausgelieferten Symbole nach Größe und SHA-256. OCR-Dateien, deren Herkunft und der separate OCR-Cache bleiben unverändert. Vorlage, Zwischenbild und Exportwerkzeug werden nur im Quellprojekt mitgegeben; die Website lädt lediglich die sechs kleinen Symboldateien.
