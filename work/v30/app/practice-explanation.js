    const practiceExplanation = (() => {
      const get = id => document.getElementById(id);
      const screen = get("practiceExplanationScreen");
      const button = get("practiceExplanationButton");
      const grammar = ["Englische Zeitformen", "Achte darauf, wann etwas passiert und ob die Handlung abgeschlossen ist, gerade abläuft oder sich wiederholt. „She plays“ beschreibt zum Beispiel eine Gewohnheit, „she is playing“ eine gerade laufende Handlung."];
      const explanations = {
        quizScreen: ["Vokabeln", "Lies das deutsche Wort und überlege dir die englische Übersetzung. Vergleiche beide danach. Unsichere Wörter kannst du mit „Noch üben“ für die nächste Runde vormerken."],
        paperScreen: ["Schriftlicher Vokabeltest", "Schreibe zu jeder Nummer die englische Übersetzung auf dein Blatt. Vergleiche beim Kontrollieren Wörter mit derselben Nummer."],
        grammarExerciseScreen: grammar,
        grammarPaperScreen: grammar,
        irregularPracticeScreen: ["Unregelmäßige Verben", "Lerne Grundform, Simple Past und Past Participle zusammen. Beispiel: go – went – gone. Im Simple Past steht „went“ allein, das Past Participle „gone“ steht etwa in „has gone“."],
        mathPracticeScreen: () => {
          const { mode, letters } = mathSession?.settings ?? mathConfig;
          if (letters) return ["Terme", "Fasse nur gleichartige Terme zusammen. Beispiele: 3x + 2x = 5x, aber 3x + 2 lässt sich nicht weiter zusammenfassen. Rechne Klammern vor Punkt- und Strichrechnungen."];
          if (mode === "fraction") return ["Brüche", "Beim Addieren und Subtrahieren bringst du die Brüche zuerst auf denselben Nenner. Beim Multiplizieren rechnest du Zähler mal Zähler und Nenner mal Nenner. Beim Dividieren multiplizierst du mit dem Kehrwert des zweiten Bruchs."];
          if (mode === "klapustri") return ["KlaPuStri", "Rechne zuerst die Klammern, dann Multiplikation und Division und zuletzt Addition und Subtraktion. Bei gleichem Rang rechnest du von links nach rechts."];
          return ["Vorzeichen und Kopfrechnen", "Eine negative Zahl zu subtrahieren bedeutet, ihr Gegenstück zu addieren. Bei Multiplikation und Division geben gleiche Vorzeichen ein positives Ergebnis und verschiedene Vorzeichen ein negatives."];
        },
        theoryQuizScreen: ["Flächen und Körper", "Der Umfang ist die Länge des Rands einer Fläche, der Flächeninhalt beschreibt ihre Größe. Bei Körpern ist die Oberfläche die Summe der Außenflächen, das Volumen ist der Rauminhalt."],
        pythagorasPracticeScreen: ["Satz des Pythagoras", "Im rechtwinkligen Dreieck liegt c gegenüber dem rechten Winkel. Es gilt c² = a² + b². Rechne mit den Quadraten und ziehe am Schluss die Wurzel, wenn du eine Seitenlänge suchst."],
        primeScreen: () => primeController.session()?.mode === "tasks"
          ? ["Primzahlen", "Eine Primzahl ist größer als 1 und hat genau zwei positive Teiler: 1 und sich selbst. Prüfe, ob die Zahl durch eine Primzahl bis zu ihrer Quadratwurzel teilbar ist."] : null,
        factorPracticeScreen: ["Primfaktorzerlegung", "Teile die Zahl wiederholt durch Primzahlen, bis der Quotient 1 ist. Das Produkt aller gefundenen Primfaktoren ergibt die ursprüngliche Zahl."],
        spellingPracticeScreen: () => {
          const kind = spellingController.session()?.selection.kind;
          const comma = "Kommas trennen unter anderem Teile einer Aufzählung oder einen Nebensatz vom Hauptsatz.";
          const capitals = "Satzanfänge, Nomen und nominalisierte Wörter beginnen groß. Artikel und Begleiter können dir helfen, ein Nomen zu erkennen.";
          if (kind === "comma") return ["Kommasetzung", comma];
          if (kind === "case") return ["Groß- und Kleinschreibung", capitals];
          return ["Rechtschreibung", comma + " " + capitals];
        },
        wordClassPracticeScreen: ["Wortarten", "Ein Artikel begleitet ein Nomen, ein Pronomen kann es vertreten. Eine Präposition zeigt eine Beziehung an, etwa einen Ort. Ein Adjektivattribut beschreibt ein Nomen näher, zum Beispiel „das rote Fahrrad“."],
        stylePracticeScreen: ["Nominal- und Verbalstil", "Im Nominalstil trägt oft ein Nomen die Handlung, etwa „nach der Überprüfung“. Im Verbalstil übernimmt das Verb diese Aufgabe: „nachdem wir es überprüft haben“."],
        abcPracticeScreen: ["Alphabet", "Ordne nach A bis Z. Groß- und Kleinbuchstaben haben denselben Platz im Alphabet. Bei gleichem Anfangsbuchstaben vergleichst du die nächsten Buchstaben."],
        tracingPracticeScreen: ["Nachziehen", "Beginne beim markierten Startpunkt und folge der Vorlage. Hebe den Finger oder die Maus dort ab, wo ein neuer Strich beginnt."],
        musicPracticeScreen: ["Noten lesen", "Bestimme zuerst den Notenschlüssel und dann die Linie oder den Zwischenraum. Im Violinschlüssel liegt G auf der zweiten Linie von unten, im Bassschlüssel liegt F auf der vierten. Ein Kreuz erhöht um einen Halbton, ein B erniedrigt um einen Halbton."],
      };
      function content(origin) {
        const entry = explanations[origin.id];
        return typeof entry === "function" ? entry() : entry;
      }
      function prepare(origin, explanation) {
        screen.setAttribute("data-back-target", origin.id);
        get("practiceExplanationTopic").textContent = explanation[0];
        get("practiceExplanationText").textContent = explanation[1];
      }
      function initialize() {
        button.addEventListener("click", () => {
          const explanation = content(currentScreen);
          if (!explanation) return;
          prepare(currentScreen, explanation);
          openLearningScreen(screen);
        });
        mathNavigation.addTopicAdapter("practice-explanation", {
          snapshot: target => target === screen ? screen.getAttribute("data-back-target") : null,
          restore(originId, target) {
            if (target !== screen) return target;
            const origin = get(originId), explanation = origin && content(origin);
            if (!explanation) return currentScreen;
            prepare(origin, explanation);
            return target;
          }
        });
      }
      function update(origin) {
        button.hidden = !content(origin);
        document.body.classList.toggle("practice-explanation-available", !button.hidden);
      }
      return Object.freeze({ initialize, update, screen });
    })();
