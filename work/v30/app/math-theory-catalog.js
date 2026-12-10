    // Fixed explanations only; no exercise generator, grading or learner state.
    function createMathTheoryCatalog() {
      const n = value => ({ kind: "number", text: String(value) });
      const f = (top, bottom) => ({ kind: "fraction", n: String(top), d: String(bottom) });
      const op = (sign, left, right) => ({ kind: "binary", op: sign, left, right });
      const step = (label, left, right) => ({ label, left, right });
      const group = value => ({ kind: "group", value });
      const power = (value, exponent) => ({ kind: "power", value, exponent });
      const minus = value => ({ kind: "unary", op: "-", value });
      const root = value => ({ kind: "sqrt", value });
      const plus = value => ({ kind: "unary", op: "+", value });
      const example = (id, title, label, left, result) => ({ id, title, steps: [step(label, left, result)], result });
      return Object.freeze({ topics: [{ id: "fractions", title: "Brüche rechnen",
        keywords: "Bruchrechnen Zähler Nenner erweitern kürzen Kehrwert addieren subtrahieren multiplizieren dividieren",
        introduction: "Der Zähler steht über dem Bruchstrich, der Nenner darunter. Der Nenner sagt, in wie viele gleich große Teile ein Ganzes geteilt ist. Beim Erweitern und Kürzen teilst oder multiplizierst du Zähler und Nenner mit derselben von null verschiedenen Zahl; der Wert bleibt gleich.",
        sections: [
          { id: "add", title: "Brüche addieren",
            rule: "Gleicher Nenner: Zähler addieren, Nenner beibehalten. Verschiedene Nenner: erst auf einen gemeinsamen Nenner erweitern, dann addieren und möglichst kürzen.",
            note: "Nur gleich große Bruchteile lassen sich direkt zusammenzählen. Ein gemeinsamer Nenner ist ein gemeinsames Vielfaches der Nenner; das kleinste gemeinsame Vielfache hält die Zahlen klein.",
            examples: [
              { id: "add-same", title: "Gleiche Nenner", steps: [
                step("Zähler addieren: 1 + 2 = 3. Der Nenner 5 bleibt gleich.", op("+", f(1,5), f(2,5)), f(3,5))
              ], result: f(3,5) },
              { id: "add-unlike", title: "Verschiedene Nenner", steps: [
                step("Gemeinsamer Nenner 6: den ersten Bruch mit 3, den zweiten mit 2 erweitern.", op("+", f(1,2), f(1,3)), op("+", f(3,6), f(2,6))),
                step("Die Zähler zusammenzählen, den gemeinsamen Nenner beibehalten.", op("+", f(3,6), f(2,6)), op("/", op("+", n(3), n(2)), n(6))),
                step("3 + 2 = 5. Der Ergebnisbruch ist bereits vollständig gekürzt.", op("/", op("+", n(3), n(2)), n(6)), f(5,6))
              ], result: f(5,6) }
            ], mistake: "Addiere nicht die Nenner: Ein Halb plus ein Drittel ist nicht zwei Fünftel. Erweitere beide Brüche zuerst auf gleich große Teile." },
          { id: "subtract", title: "Brüche subtrahieren",
            rule: "Gleicher Nenner: Zähler subtrahieren, Nenner beibehalten. Verschiedene Nenner: erst erweitern, dann die Zähler in der richtigen Reihenfolge subtrahieren und kürzen.",
            note: "Beim Erweitern ändern sich Zähler und Nenner gemeinsam. Das Minuszeichen zwischen den Brüchen bleibt erhalten.",
            examples: [
              { id: "subtract-same", title: "Gleiche Nenner", steps: [
                step("Die Zähler subtrahieren: 3 − 1 = 2. Der Nenner bleibt 4.", op("-", f(3,4), f(1,4)), f(2,4)),
                step("Zähler und Nenner durch 2 teilen.", f(2,4), f(1,2))
              ], result: f(1,2) },
              { id: "subtract-unlike", title: "Verschiedene Nenner", steps: [
                step("Auf Nenner 12 erweitern: den ersten Bruch mit 2, den zweiten mit 3.", op("-", f(5,6), f(1,4)), op("-", f(10,12), f(3,12))),
                step("Zähler subtrahieren: 10 − 3 = 7. Der Nenner bleibt 12; Kürzen ist nicht möglich.", op("-", f(10,12), f(3,12)), f(7,12))
              ], result: f(7,12) }
            ], mistake: "Subtrahiere nicht die Nenner. Vertausche auch nicht die Reihenfolge: Anders als bei der Addition ändert sich dadurch das Ergebnis." },
          { id: "multiply", title: "Brüche multiplizieren",
            rule: "Zähler mal Zähler, Nenner mal Nenner. Gemeinsame Faktoren kannst du vor dem Multiplizieren oder im Ergebnis kürzen.",
            note: "Zum Multiplizieren brauchst du keinen gemeinsamen Nenner. Vorkürzen hält die Zahlen kleiner: Teile einen Zähler und einen Nenner des Produkts durch denselben gemeinsamen Faktor.",
            examples: [
              { id: "multiply", title: "Erst multiplizieren, dann kürzen", steps: [
                step("Zähler: 2 · 9 = 18. Nenner: 3 · 10 = 30.", op("*", f(2,3), f(9,10)), f(18,30)),
                step("Zähler und Nenner durch 6 teilen.", f(18,30), f(3,5))
              ], result: f(3,5) },
              { id: "cancel-first", title: "Dieselbe Rechnung mit Vorkürzen", steps: [
                step("2 und 10 durch 2 kürzen; 9 und 3 durch 3 kürzen.", op("*", f(2,3), f(9,10)), op("*", f(1,1), f(3,5))),
                step("Die gekürzten Faktoren multiplizieren: 1 · 3 oben, 1 · 5 unten.", op("*", f(1,1), f(3,5)), f(3,5))
              ], result: f(3,5) }
            ], mistake: "Kürzen ist nur zwischen gemeinsamen Faktoren in Zähler und Nenner erlaubt. Über ein Plus- oder Minuszeichen hinweg darfst du keine einzelnen Summanden streichen. Bei einer Summe zuerst rechnen oder einen gemeinsamen Faktor ausklammern." },
          { id: "divide", title: "Brüche dividieren",
            rule: "Durch einen Bruch teilen heißt: mit seinem Kehrwert multiplizieren. Drehe nur den zweiten Bruch um; dann multipliziere und kürze.",
            note: "Der Kehrwert entsteht durch Vertauschen von Zähler und Nenner. Durch null darfst du nicht dividieren: Auch ein Bruch mit Zähler 0 hat den Wert null und besitzt keinen Kehrwert. Ein Nenner darf grundsätzlich nicht 0 sein.",
            examples: [
              { id: "divide", title: "Mit dem Kehrwert multiplizieren", steps: [
                step("Den zweiten Bruch umdrehen: Aus 2/5 wird 5/2. Division wird Multiplikation.", op("/", f(3,4), f(2,5)), op("*", f(3,4), f(5,2))),
                step("Zähler: 3 · 5 = 15. Nenner: 4 · 2 = 8. Der Bruch ist bereits gekürzt.", op("*", f(3,4), f(5,2)), f(15,8))
              ], result: f(15,8) }
            ], mistake: "Drehe nicht beide Brüche um und behalte nach dem Umdrehen kein Divisionszeichen. Ein Zähler darf größer als der Nenner sein: 15/8 ist ein gültiger Ergebnisbruch." }
        ]
      }, { id: "klapustri", title: "KlaPuStri",
        keywords: "Reihenfolge Klammern Punkt vor Strich Potenzen Wurzeln gleichrangig links rechts Rechenregeln",
        introduction: "KlaPuStri hilft dir, die Reihenfolge beim Rechnen zu beachten. Die vollständige Reihenfolge lautet: Klammern, dann Potenzen und Wurzeln, dann Punktrechnung (mal und geteilt), danach Strichrechnung (plus und minus). Arbeite schrittweise und schreibe den noch nicht berechneten Rest unverändert ab.",
        sections: [
          { id: "brackets", title: "1. Klammern zuerst",
            rule: "Berechne zuerst das Innere einer Klammer. Auch darin gelten die Rechenregeln. Bei verschachtelten Klammern arbeitest du von innen nach außen.",
            note: "Runde ( ), eckige [ ] und geschweifte { } Klammern können als Rechenklammern zusammengehörige Ausdrücke kennzeichnen. Verschiedene Formen helfen beim Überblick; entscheidend ist, welche Klammer in welcher liegt.",
            examples: [
              { id: "brackets", title: "Eine Klammer vor der Multiplikation", steps: [
                step("Zuerst 5 + 3 in der Klammer berechnen.", op("*",group(op("+",n(5),n(3))),n(4)),op("*",n(8),n(4))),
                step("Danach 8 mal 4 rechnen.",op("*",n(8),n(4)),n(32))
              ], result: n(32) },
              { id: "nested", title: "Klammern von innen nach außen", steps: [
                step("Die innerste Klammer: 3 + 2 = 5.",op("*",n(2),group(op("+",n(5),group(op("+",n(3),n(2)))))),op("*",n(2),group(op("+",n(5),n(5))))),
                step("Die äußere Klammer: 5 + 5 = 10.",op("*",n(2),group(op("+",n(5),n(5)))),op("*",n(2),n(10))),
                step("Zum Schluss multiplizieren.",op("*",n(2),n(10)),n(20))
              ], result: n(20) }
            ], mistake: "Rechne nicht einfach von links nach rechts über eine Klammer hinweg. In 2 · (5 + (3 + 2)) kommt zuerst die innerste Summe dran, nicht 2 · 5." },
          { id: "powers", title: "2. Potenzen und Wurzeln",
            rule: "Werte Potenzen und Wurzeln vor Punkt- und Strichrechnungen aus, soweit keine Klammer eine andere Reihenfolge vorgibt.",
            note: "3² bedeutet 3 · 3. √36 ist die nichtnegative Zahl, deren Quadrat 36 ergibt: also 6. Beachte bei negativen Zahlen genau, ob das Minus zur potenzierten Klammer gehört.",
            examples: [
              { id: "power", title: "Eine Potenz vor der Addition", steps: [
                step("Zuerst 3² = 9 berechnen.",op("+",n(5),power(n(3),2)),op("+",n(5),n(9))),
                step("Dann 5 + 9 addieren.",op("+",n(5),n(9)),n(14))
              ], result: n(14) },
              { id: "root", title: "Eine Quadratwurzel vor der Addition", steps: [
                step("Zuerst √36 = 6, denn 6 · 6 = 36.",op("+",root(n(36)),n(2)),op("+",n(6),n(2))),
                step("Anschließend 6 + 2 rechnen.",op("+",n(6),n(2)),n(8))
              ], result: n(8) },
              { id: "negative-group", title: "Das Minus gehört zur Basis", steps: [
                step("Die ganze Klammer (−3) wird quadriert: (−3) · (−3).",power(group(minus(n(3))),2),op("*",group(minus(n(3))),group(minus(n(3))))),
                step("Zwei negative Faktoren ergeben ein positives Produkt.",op("*",group(minus(n(3))),group(minus(n(3)))),n(9))
              ], result: n(9) },
              { id: "negative-power", title: "Das Minus steht vor der Potenz", steps: [
                step("Ohne Klammer wird nur 3 quadriert. Das führende Minus bleibt davor.",minus(power(n(3),2)),minus(n(9)))
              ], result: minus(n(9)) }
            ], mistake: "(−3)² = 9, aber −3² = −9. Die Klammer verändert die Basis der Potenz. Eine Quadratwurzel wie √36 steht für 6, nicht für ±6; die Gleichung x² = 36 hat dagegen zwei Lösungen." },
          { id: "point", title: "3. Punkt vor Strich",
            rule: "Multiplikation und Division kommen vor Addition und Subtraktion. Eine Klammer geht weiterhin vor.",
            note: "Du musst nicht alles von links nach rechts rechnen: Zuerst suchst du die Operation mit dem höchsten Rang.",
            examples: [
              { id: "point-first", title: "Multiplikation vor Addition", steps: [
                step("Zuerst 4 · 3 = 12; die 8 davor bleibt stehen.",op("+",n(8),op("*",n(4),n(3))),op("+",n(8),n(12))),
                step("Jetzt addieren.",op("+",n(8),n(12)),n(20))
              ], result: n(20) },
              { id: "combined", title: "Klammer, Punkt, Strich kombinieren", steps: [
                step("Zuerst die Klammer: 12 − 4 = 8.",op("+",op("*",group(op("-",n(12),n(4))),n(3)),n(5)),op("+",op("*",n(8),n(3)),n(5))),
                step("Dann multiplizieren: 8 · 3 = 24.",op("+",op("*",n(8),n(3)),n(5)),op("+",n(24),n(5))),
                step("Zuletzt die 5 addieren.",op("+",n(24),n(5)),n(29))
              ], result: n(29) }
            ], mistake: "8 + 4 · 3 ist nicht (8 + 4) · 3. Ohne eine solche Klammer wird 4 · 3 zuerst berechnet." },
          { id: "equal", title: "4. Gleichrangig: von links nach rechts",
            rule: "Multiplikation und Division sind gleichrangig. Addition und Subtraktion sind ebenfalls gleichrangig. Bei einer Folge gleichrangiger Operationen rechnest du von links nach rechts.",
            note: "Mal hat keinen Vorrang vor geteilt; plus hat keinen Vorrang vor minus. Rechne innerhalb des gerade höchsten Rangs jeweils von links nach rechts.",
            examples: [
              { id: "equal-multiply", title: "Geteilt und mal", steps: [
                step("Zuerst die links stehende Division: 24 : 6 = 4.",op("*",op("/",n(24),n(6)),n(2)),op("*",n(4),n(2))),
                step("Danach 4 · 2 = 8.",op("*",n(4),n(2)),n(8))
              ], result: n(8) },
              { id: "equal-add", title: "Minus und plus", steps: [
                step("Zuerst 10 − 4 = 6.",op("+",op("-",n(10),n(4)),n(2)),op("+",n(6),n(2))),
                step("Dann 6 + 2 = 8.",op("+",n(6),n(2)),n(8))
              ], result: n(8) }
            ], mistake: "Bei 24 : 6 · 2 darfst du nicht zuerst 6 · 2 rechnen: Das würde eine nicht vorhandene Klammer erfinden. Ebenso ist 10 − 4 + 2 nicht 10 − (4 + 2)." }
        ]
      }, { id: "signs", title: "Vorzeichenregeln",
        keywords: "Positive negative Zahlen Vorzeichen Plus Minus Gegenzahl Betrag addieren subtrahieren multiplizieren dividieren Null",
        introduction: "Positive Zahlen liegen auf der Zahlengeraden rechts von 0, negative links davon. Der Betrag ist der Abstand von 0 und daher nie negativ. Unterscheide das Vorzeichen einer Zahl vom Rechenzeichen zwischen zwei Zahlen. Welche Regel gilt, hängt von der Rechenart ab.",
        sections: [
          { id: "addition", title: "Positive und negative Zahlen addieren",
            rule: "Gleiche Vorzeichen: Beträge addieren und das gemeinsame Vorzeichen behalten. Unterschiedliche Vorzeichen: den kleineren vom größeren Betrag abziehen; das Ergebnis erhält das Vorzeichen der Zahl mit dem größeren Betrag. Gleiche entgegengesetzte Beträge ergeben 0.",
            note: "Auf der Zahlengeraden bewegt dich die Addition einer positiven Zahl nach rechts, die Addition einer negativen Zahl nach links. 0 verändert eine Summe nicht.",
            examples: [
              example("add-pp","Zwei positive Zahlen","Beide Zahlen sind positiv: 5 + 3 = 8.",op("+",n(5),n(3)),n(8)),
              example("add-pn","Eine negative Zahl addieren","5 hat den größeren Betrag: 5 − 3 = 2, also positiv.",op("+",n(5),group(minus(n(3)))),n(2)),
              example("add-np","Eine positive Zahl zu einer negativen","−5 hat den größeren Betrag: 5 − 3 = 2, mit Minuszeichen.",op("+",minus(n(5)),n(3)),minus(n(2))),
              example("add-nn","Zwei negative Zahlen","Beträge addieren: 5 + 3 = 8. Das gemeinsame Minus bleibt.",op("+",minus(n(5)),group(minus(n(3)))),minus(n(8))),
              example("add-opposites","Gleiche entgegengesetzte Beträge","5 und −5 sind Gegenzahlen; sie heben sich zu 0 auf.",op("+",n(5),group(minus(n(5)))),n(0))
            ], mistake: "Zwei negative Summanden ergeben kein positives Ergebnis: −5 + (−3) = −8. Die Regel für zwei negative Faktoren darfst du nicht auf eine Addition übertragen." },
          { id: "subtraction", title: "Subtrahieren heißt: die Gegenzahl addieren",
            rule: "Beim Subtrahieren addierst du die Gegenzahl des zweiten Wertes. Die Gegenzahl von 3 ist −3, die Gegenzahl von −3 ist 3. Die erste Zahl bleibt unverändert.",
            note: "Die Kurzform „Minus und Minus ergibt Plus“ gilt nicht pauschal. Beim Subtrahieren einer negativen Zahl wird aus dem Rechenminus und dem Vorzeichen der zweiten Zahl ein Plus. Das sagt noch nicht, dass das Ergebnis positiv sein muss.",
            examples: [
              { id: "subtract-negative", title: "Eine negative Zahl abziehen", steps: [
                step("−3 abziehen bedeutet die Gegenzahl +3 addieren.",op("-",n(8),group(minus(n(3)))),op("+",n(8),n(3))),
                step("Die Summe berechnen.",op("+",n(8),n(3)),n(11))
              ], result: n(11) },
              example("subtract-positive","Von einer negativen Zahl weiter abziehen","Von −5 noch 3 abziehen: auf der Zahlengeraden nach links zu −8.",op("-",minus(n(5)),n(3)),minus(n(8))),
              { id: "subtract-double-negative", title: "Eine negative Zahl von einer negativen abziehen", steps: [
                step("Nur die zweite Zahl durch ihre Gegenzahl ersetzen und addieren.",op("-",minus(n(5)),group(minus(n(3)))),op("+",minus(n(5)),n(3))),
                step("−5 + 3 = −2. Das Ergebnis ist trotz der Umformung negativ.",op("+",minus(n(5)),n(3)),minus(n(2)))
              ], result: minus(n(2)) }
            ], mistake: "−5 − 3 = −8, aber −5 − (−3) = −2. Streiche nicht beliebige Minuszeichen. Es kommt darauf an, welches Zeichen ein Vorzeichen und welches eine Rechenoperation ist." },
          { id: "multiplication", title: "Vorzeichen bei der Multiplikation",
            rule: "Für von 0 verschiedene Faktoren gilt: Plus × Plus → Plus; Plus × Minus → Minus; Minus × Plus → Minus; Minus × Minus → Plus. Gleiche Vorzeichen ergeben ein positives, unterschiedliche ein negatives Produkt.",
            note: "Berechne zuerst das Vorzeichen und multipliziere dann die Beträge. Ist mindestens ein Faktor 0, ist das Produkt 0; 0 ist weder positiv noch negativ.",
            examples: [
              example("multiply-pp","Plus mal Plus","Gleiche Vorzeichen: positiv. 4 · 3 = 12.",op("*",group(plus(n(4))),group(plus(n(3)))),n(12)),
              example("multiply-pn","Plus mal Minus","Unterschiedliche Vorzeichen: negativ. Betrag 4 · 3 = 12.",op("*",group(plus(n(4))),group(minus(n(3)))),minus(n(12))),
              example("multiply-np","Minus mal Plus","Unterschiedliche Vorzeichen: negativ.",op("*",group(minus(n(4))),group(plus(n(3)))),minus(n(12))),
              example("multiply-nn","Minus mal Minus","Gleiche Vorzeichen: positiv.",op("*",group(minus(n(4))),group(minus(n(3)))),n(12)),
              example("multiply-zero","Ein Faktor ist 0","0 mal jede Zahl ergibt 0.",op("*",n(0),group(minus(n(3)))),n(0))
            ], mistake: "Die Regel Minus mal Minus ergibt Plus betrifft ein Produkt, nicht die Summe zweier negativer Zahlen. Ein Faktor 0 ist ein eigener Fall und ergibt kein positives oder negatives Produkt." },
          { id: "division", title: "Vorzeichen bei der Division",
            rule: "Bei von 0 verschiedenen Zahlen gelten dieselben Vorzeichenregeln wie beim Multiplizieren: gleiche Vorzeichen → positiver Quotient, unterschiedliche Vorzeichen → negativer Quotient. Teile dann die Beträge.",
            note: "0 geteilt durch eine von 0 verschiedene Zahl ist 0. Durch 0 darfst du niemals teilen, auch 0 : 0 ist nicht definiert. Der Divisor muss immer von 0 verschieden sein.",
            examples: [
              example("divide-pp","Plus durch Plus","Gleiche Vorzeichen: positiv. 24 : 6 = 4.",op("/",n(24),n(6)),n(4)),
              example("divide-np","Minus durch Plus","Unterschiedliche Vorzeichen: negativ.",op("/",minus(n(24)),n(6)),minus(n(4))),
              example("divide-pn","Plus durch Minus","Unterschiedliche Vorzeichen: negativ.",op("/",n(24),group(minus(n(6)))),minus(n(4))),
              example("divide-nn","Minus durch Minus","Gleiche Vorzeichen: positiv.",op("/",minus(n(24)),group(minus(n(6)))),n(4)),
              example("divide-zero","0 als Dividend","0 : 6 = 0. Der Divisor 6 ist nicht 0.",op("/",n(0),n(6)),n(0))
            ], mistake: "Verwechsle 0 : 6 mit 6 : 0 nicht. Nur die erste Rechnung ist erlaubt. Die Vorzeichenregel macht eine Division durch 0 nicht gültig." }
        ]
      }, createMathTermTheory()] });
    }
