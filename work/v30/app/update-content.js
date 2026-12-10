    // Public release notes, independent of learning-storage formats.
    const releaseRevision = "2026-11-29-v50-learning";
    const releaseSeenStorageKey = "vokabelkarten-release-seen-v1";
    const releaseNotes = [
      { version: "5.0", title: "Mehr Fächer, neue Übungen und leichtere Bedienung", items: [
        { title: "Vollbild am Handy", paragraphs: ["Zurück, Home, Einstellungen und die Erklärung sind näher am Daumen. Die Suche sitzt auf der Startseite über der Navigation. Start und Weiter schweben darüber, wenn sie gebraucht werden. Auf dem Tablet bleibt die Navigation oben."] },
        { title: "Fächer und Einstellungen", paragraphs: ["Kompaktere Fächerkarten mit geöffneten Hauptfächern. Haupt- und Nebenfächer lassen sich abwechselnd aufklappen. Theorie und Aufgaben sind nach Themen gruppiert. In den Einstellungen kannst du Optionen je Fach ändern und eine eigene Akzentfarbe im Farbkreis auswählen."] },
        { title: "Erklärung während der Übung", paragraphs: ["Der Erklärungsknopf öffnet eine kurze Hilfe zur aktuellen Aufgabe. Zurück bringt dich in dieselbe laufende Übung. Längere Theorietexte sind in aufklappbare Abschnitte gegliedert."] },
        { title: "Vokabeln", paragraphs: ["Eine feste Lernkarte mit mittigem Text und Platz zum Umbrechen. Lösen, Noch üben und Gewusst behalten ihre Plätze. Die Lernmodi passen kompakt auf eine Auswahlseite. Beim schriftlichen Test springt die Selbstkontrolle nach jeder Bewertung zum nächsten Wort. Fehler lassen sich danach erneut üben."] },
        { title: "Eigene Wortlisten", paragraphs: ["Füge Wortpaare aus kopiertem, zum Beispiel mit KI vorbereitetem Text ein oder tippe sie selbst. Vor dem Speichern kannst du die Vorschau bearbeiten. Die Klasse einer Vokabelliste lässt sich als Zahl eingeben."] },
        { title: "Unregelmäßige Verben", paragraphs: ["Übe Grundform, Simple Past und Past Participle in einer Tabelle. Nutze die vorgefertigten Listen mit 50, 100, 200 oder 300 Verben, wähle eine Anzahl oder lege eigene Listen per Textimport oder Tastatureingabe an."] },
        { title: "Zeitformen und Lernpakete", paragraphs: ["Klappe Gegenwart, Vergangenheit und Zukunft getrennt auf. Stelle Vokabeln und Grammatik zu eigenen Lernpaketen zusammen und setze einen begonnenen Abschnitt fort."] },
        { title: "Mathematik", paragraphs: ["Zu Brüchen, KlaPuStri, Vorzeichen und Termen gibt es eigene Erklärungen. Weitere Aufgaben führen durch den Satz des Pythagoras, die Primzahlen und die Primfaktorzerlegung. Flächen und Körper sind übersichtlich zusammengefasst."] },
        { title: "Deutsch", paragraphs: ["Übe Kommasetzung, Groß- und Kleinschreibung oder beides gemeinsam. Markierungen im Text werden beim Auswerten geprüft. Bei Wortarten und beim Erkennen von Nominal- und Verbalstil gibt es direkte Rückmeldung."] },
        { title: "ABC", paragraphs: ["Ordne Wörter alphabetisch und vergleiche deine Antwort mit der blau hinterlegten Lösung. Beim Nachfahren wählst du Groß- und Kleinbuchstaben einzeln oder mit gedrückter Maus in einem Zug. Stelle ein, wie oft jeder Buchstabe drankommt."] },
        { title: "Noten lesen", paragraphs: ["Wähle Violinschlüssel, Bassschlüssel oder beide, deutsche oder französische Notennamen sowie Kreuze und Bs. Antworte über Notenknöpfe oder die Klaviatur mit sichtbarem Tastendruck. Übe bis zum Beenden und sieh dann deine Statistik. Beide Schlüssel lassen sich auch nachfahren."] },
        { title: "Offline und Lernstand", paragraphs: ["Lerne lokal und nutze Google-Anmeldung und Abgleich bei Bedarf. Kontowechsel, parallele Änderungen und größere Cloud-Lernstände werden zuverlässiger behandelt. Wenn ein Offline-Update unvollständig ist, kann die installierte App mit der vorherigen vollständigen Version weiterlaufen."] }
      ] },
      { version: "4.0", title: "Neues Design, Theorie und Grammatik", items: [
        { title: "Einheitliches Design und Suche", paragraphs: ["Runde Karten, klare Rückmeldungen und einheitliche Seiten auf Handy und Computer. Finde vorhandene Lerninhalte direkt über die Suche auf der Startseite."] },
        { title: "Englische Zeitformen lernen", paragraphs: ["Lerne 13 Zeitformen mit verständlichen Erklärungen, Bildungsregeln, Signalwörtern und übersetzten Beispielen."] },
        { title: "Zeitformen üben", paragraphs: ["Wähle deine Zeiten und übe Erkennen, Sätze umwandeln oder auf Papier. Gültige Kurzformen werden akzeptiert; Enter prüft und führt weiter."] },
        { title: "Papieraufgaben kontrollieren", paragraphs: ["Drucke ein nummeriertes Grammatikblatt und importiere deine Antwortfotos lokal. Kontrolliere jede Nummer und Antwort vor der Bewertung. Handschrift kann falsch erkannt werden; manuelle Eingabe bleibt möglich."] },
        { title: "Mathematik-Theorie", paragraphs: ["Entdecke Flächen und Körper, darunter Prismen und Pyramiden. Lies Erklärungen und übe Formen, Beschriftungen und Formeln."] },
        { title: "Gezielt weiterlernen", paragraphs: ["Wähle bei Schulvokabeln A und B getrennt. Setze unfertige Übungen im jeweiligen Fach fort und wiederhole genau deine Fehler. Mathematik- und Grammatikrunden bleiben im geöffneten Tab."] },
        { title: "Lokaler Grammatikfortschritt", paragraphs: ["Sieh bearbeitete Aufgaben, richtige Antworten und Fehler pro Zeitform. Diese Statistik und deine Zeitauswahl bleiben auf diesem Gerät, getrennt nach Gast oder Konto und ohne Google-Abgleich."] }
      ] },
      { version: "3.0", title: "Neue Lernmöglichkeiten", items: [
        { title: "Kopfrechnen und Terme", paragraphs: ["Übe ganze Zahlen, Brüche und KlaPuStri – auf Wunsch mit negativen Zahlen und Buchstaben. Aufgaben und Antwortprüfung funktionieren offline."] },
        { title: "Schriftlicher Vokabeltest", paragraphs: ["Beantworte alle gewählten Vokabeln nummeriert auf Papier und fotografiere das ganze Blatt. Kontrolliere die erkannten Antworten vor der Bewertung; Handschrift kann falsch erkannt werden."] },
        { title: "Eigene Vokabellisten", paragraphs: ["Erstelle Listen von Hand oder aus einem Foto. Prüfe erkannte Wörter vor dem Speichern. Fotos bleiben auf deinem Gerät."] },
        { title: "Optional mit Google anmelden", paragraphs: ["Übernimm deinen Lernstand nach Bestätigung auf andere Geräte. Ohne Anmeldung lernst du weiter lokal."] },
        { title: "Fehler gezielt wiederholen", paragraphs: ["Übe Fehler getrennt nach Lernmodus und Liste oder wähle ausdrücklich Alle Fehler gemeinsam. Das Wiederholungsziel findest du unter Einstellungen → Lernen → Lernfortschritt → Dashboard → Fehlerwörter."] }
      ] },
      { version: "2.1", title: "Weiterlernen", items: [
        { title: "Übung fortsetzen", paragraphs: ["Kehre nach einer Pause zur begonnenen Vokabelübung zurück – mit deinen bisherigen Antworten."] },
        { title: "Schwierige Wörter erneut üben", paragraphs: ["Wiederhole nach einer Übung gezielt die schwierigen Wörter oder dieselbe Auswahl noch einmal."] }
      ] },
      { version: "2.0", title: "Dein Lernalltag", items: [
        { title: "Antworten eintippen", paragraphs: ["Gib die englische Übersetzung ein und erhalte direkt eine Rückmeldung."] },
        { title: "Tagesziel und Lernstatistik", paragraphs: ["Setze dir ein Tagesziel und verfolge Lernzeit und Serie im Dashboard."] },
        { title: "Offline lernen", paragraphs: ["Speichere die Website einmal mit Internet. Danach kannst du auch ohne Verbindung lernen."] }
      ] }
    ];
    const currentReleaseVersion = releaseNotes[0].version;
    const updateSheets = Object.fromEntries(releaseNotes.map(group => [
      group.version, { label: "Version " + group.version + (group.version === "2.0" ? " Beta" : ""), groups: [group] }
    ]));
