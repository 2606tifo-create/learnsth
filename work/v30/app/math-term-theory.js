    // Fixed theory examples. Variable denominators here do not extend the answer parser.
    function createMathTermTheory() {
      const n = value => ({ kind: "number", text: String(value) }), v = name => ({ kind: "variable", name });
      const op = (sign, left, right, explicitMultiplication = false) => ({ kind: "binary", op: sign, left, right, explicitMultiplication });
      const g = value => ({ kind: "group", value }), p = (value, exponent) => ({ kind: "power", value, exponent });
      const neg = value => ({ kind: "unary", op: "-", value }), pos = value => ({ kind: "unary", op: "+", value });
      const q = (numerator, denominator) => ({ kind: "quotient", numerator, denominator });
      const x = () => v("x"), y = () => v("y"), cx = a => op("*",n(a),x()), cy = a => op("*",n(a),y());
      const step = (label, left, right) => ({ label, left, right });
      const ex = (id,title,label,left,result) => ({ id,title,steps:[step(label,left,result)],result });
      const sample = (caption,formula) => ({ caption,formula });
      return { id: "terms", title: "Terme", keywords: "Variable Koeffizient Konstante gleichartige Terme Klammern Distributivgesetz ausmultiplizieren vereinfachen kürzen Faktoren Summanden Probe Einsetzen Exponenten Potenzen",
        introduction: "Ein Term ist ein mathematischer Ausdruck aus Zahlen, Variablen, Rechenzeichen und gegebenenfalls Klammern. Ein Term allein behauptet noch keine Gleichheit. Du kannst seinen Wert berechnen, wenn du passende Zahlen für die Variablen einsetzt, oder ihn nach gültigen Regeln umformen.",
        sections: [
          { id: "parts", title: "Die Bestandteile eines Terms",
            rule: "Eine Variable ist ein Platzhalter für eine Zahl. Ein Koeffizient ist der Zahlenfaktor vor einem Variablenteil. Eine Konstante hat keinen Variablenteil. Rechenzeichen verbinden Teile; Klammern fassen zusammengehörige Ausdrücke zusammen.",
            note: "In 3x + 5 ist x die Variable, 3 der Koeffizient und 5 die Konstante. 3x bedeutet 3 · x. Verschiedene Buchstaben können unterschiedliche Zahlen vertreten; derselbe Buchstabe hat innerhalb derselben Einsetzung denselben Wert.",
            samples: [sample("Variable, Koeffizient und Konstante",op("+",cx(3),n(5))),sample("Zwei verschiedene Variablen a und b",op("+",op("*",n(2),v("a")),op("*",n(4),v("b")))),sample("Ein Faktor vor einer Klammer",op("*",n(5),g(op("+",x(),n(3))))),sample("3x ist die Kurzschreibweise für 3 mal x",op("*",n(3),x(),true))],
            examples: [], mistake: "3x bedeutet eine Multiplikation, nicht 3 + x. x und y sind nicht automatisch gleich. Gleichartige Terme brauchen denselben Variablenteil mit denselben Exponenten." },
          { id: "like", title: "Gleichartige Terme zusammenfassen",
            rule: "Addiere oder subtrahiere nur die Koeffizienten gleichartiger Terme. Der Variablenteil bleibt gleich. x und x² sind nicht gleichartig, weil ihre Exponenten verschieden sind.",
            note: "Ordne bei mehreren Variablen die gleichartigen Summanden zusammen. Nimm das Vorzeichen jedes Summanden beim Umordnen mit.",
            examples: [
              { id:"like-add",title:"Koeffizienten addieren",steps:[step("Der gemeinsame Variablenteil ist x.",op("+",cx(2),cx(3)),op("*",g(op("+",n(2),n(3))),x())),step("2 + 3 = 5; x bleibt stehen.",op("*",g(op("+",n(2),n(3))),x()),cx(5))],result:cx(5) },
              { id:"like-chain",title:"Mit Plus und Minus zusammenfassen",steps:[step("Die Koeffizienten mit ihren Vorzeichen zusammennehmen.",op("+",op("-",cx(7),cx(4)),cx(2)),op("*",g(op("+",op("-",n(7),n(4)),n(2))),x())),step("7 − 4 + 2 = 5.",op("*",g(op("+",op("-",n(7),n(4)),n(2))),x()),cx(5))],result:cx(5) },
              { id:"two-variables",title:"x-Terme und y-Terme getrennt",steps:[step("Gleichartige Teile sammeln; das Minus bleibt bei 2x.",op("+",op("-",op("+",cx(4),cy(3)),cx(2)),cy(5)),op("+",g(op("-",cx(4),cx(2))),g(op("+",cy(3),cy(5))))),step("x-Koeffizienten: 4 − 2; y-Koeffizienten: 3 + 5.",op("+",g(op("-",cx(4),cx(2))),g(op("+",cy(3),cy(5)))),op("+",cx(2),cy(8)))],result:op("+",cx(2),cy(8)) }
            ], mistake: "3x + 2y ergibt nicht 5xy. Unterschiedliche Variablenteile lassen sich bei Plus oder Minus nicht so zusammenfassen. Auch x + x² bleibt eine Summe." },
          { id: "products", title: "Variablen multiplizieren",
            rule: "Beim Multiplizieren werden Zahlenfaktoren und Variablenfaktoren miteinander multipliziert. Bei gleicher Basis werden die Exponenten addiert: x² · x³ = x⁵.",
            note: "Unterscheide x + x = 2x von x · x = x². Unterschiedliche Variablen kannst du als Produkt xy schreiben; das bedeutet x · y.",
            examples: [
              ex("square","Dieselbe Variable zweimal","x mal x ist das Quadrat von x.",op("*",x(),x(),true),p(x(),2)),
              ex("different-product","Verschiedene Variablen als Produkt","Das Malzeichen darf in xy weggelassen werden.",op("*",x(),y(),true),op("*",x(),y())),
              { id:"coefficient-product",title:"Zahlen und Variablen getrennt multiplizieren",steps:[step("3 · 2 und x · x zusammenfassen.",op("*",cx(3),cx(2)),op("*",op("*",n(3),n(2)),op("*",x(),x(),true))),step("3 · 2 = 6 und x · x = x².",op("*",op("*",n(3),n(2)),op("*",x(),x(),true)),op("*",n(6),p(x(),2)))],result:op("*",n(6),p(x(),2)) },
              ex("powers-product","Exponenten bei gleicher Basis addieren","Zwei und drei Faktoren x ergeben insgesamt fünf Faktoren x.",op("*",p(x(),2),p(x(),3)),p(x(),5))
            ], mistake: "x · x ist nicht 2x. Exponenten addierst du beim Multiplizieren von Potenzen gleicher Basis, nicht bei einer Summe wie x² + x³." },
          { id:"brackets",title:"Plus oder Minus vor einer Klammer",
            rule:"Ein Plus vor einer Klammer lässt die Vorzeichen unverändert. Ein Minus entspricht dem Faktor −1: Jeder Summand in der Klammer erhält beim Auflösen sein entgegengesetztes Vorzeichen.",
            note:"Ändere bei einer Minusklammer alle Plus- und Minuszeichen ihrer Summanden, nicht nur das erste. Klammern können auch negative Zahlen und mehr als zwei Summanden enthalten.",
            examples:[
              ex("plus-bracket","Plusklammer weglassen","Kein Vorzeichen ändert sich.",pos(g(op("-",cx(3),n(4)))),op("-",cx(3),n(4))),
              ex("minus-bracket","Beide Vorzeichen ändern","Aus +3x wird −3x; aus +5 wird −5.",neg(g(op("+",cx(3),n(5)))),op("-",neg(cx(3)),n(5))),
              ex("minus-many","Drei Summanden in einer Minusklammer","+4x wird −4x, −3y wird +3y, +2 wird −2.",neg(g(op("+",op("-",cx(4),cy(3)),n(2)))),op("-",op("+",neg(cx(4)),cy(3)),n(2))),
              ex("minus-subtraction","Minus vor einem negativen Summanden","Das Minus vor der Klammer ändert auch −3 in +3.",neg(g(op("-",x(),n(3)))),op("+",neg(x()),n(3)))
            ],mistake:"−(x − 3) ist −x + 3, nicht −x − 3. Ein Minus vor der Klammer verändert jeden Summanden." },
          { id:"distribute",title:"Ausmultiplizieren: das Distributivgesetz",
            rule:"Multipliziere jeden Summanden in der Klammer mit dem gesamten Faktor davor. Der Faktor kann eine Zahl oder selbst ein Term sein.",
            note:"Schreibe die Einzelprodukte zuerst getrennt auf. So vergisst du keinen Summanden und behältst die Vorzeichen.",
            examples:[
              {id:"distribute-number",title:"Eine Zahl vor der Klammer",steps:[step("3 wird mit x und mit 4 multipliziert.",op("*",n(3),g(op("+",x(),n(4)))),op("+",cx(3),op("*",n(3),n(4)))),step("Das Zahlenprodukt ausrechnen.",op("+",cx(3),op("*",n(3),n(4))),op("+",cx(3),n(12)))],result:op("+",cx(3),n(12))},
              {id:"distribute-term",title:"2x als Faktor vor drei Summanden",steps:[step("Das ganze 2x mit x, mit 2y und mit −3 multiplizieren.",op("*",cx(2),g(op("-",op("+",x(),cy(2)),n(3)))),op("-",op("+",op("*",cx(2),x(),true),op("*",cx(2),cy(2))),op("*",cx(2),n(3)))),step("2x · x = 2x²; 2x · 2y = 4xy; 2x · 3 = 6x.",op("-",op("+",op("*",cx(2),x(),true),op("*",cx(2),cy(2))),op("*",cx(2),n(3))),op("-",op("+",op("*",n(2),p(x(),2)),op("*",cx(4),y())),cx(6)))],result:op("-",op("+",op("*",n(2),p(x(),2)),op("*",cx(4),y())),cx(6))}
            ],mistake:"Bei 2x(x + 2y − 3) gehört x zum Faktor 2x und muss in jedem Einzelprodukt vorkommen. Multipliziere nicht nur den ersten Summanden." },
          {id:"two-brackets",title:"Zwei Klammern multiplizieren",
            rule:"Multipliziere jeden Summanden der ersten Klammer mit jedem Summanden der zweiten. Fasse erst danach die gleichartigen Terme zusammen.",
            note:"Bei zwei Summanden in jeder Klammer entstehen zunächst vier Produkte.",
            examples:[{id:"two-brackets",title:"(x + 2)(x + 3)",steps:[step("x · x, x · 3, 2 · x und 2 · 3 bilden.",op("*",g(op("+",x(),n(2))),g(op("+",x(),n(3)))),op("+",op("+",op("+",p(x(),2),cx(3)),cx(2)),n(6))),step("3x + 2x = 5x.",op("+",op("+",op("+",p(x(),2),cx(3)),cx(2)),n(6)),op("+",op("+",p(x(),2),cx(5)),n(6)))],result:op("+",op("+",p(x(),2),cx(5)),n(6))}],
            mistake:"Nur den ersten und letzten Summanden zu multiplizieren lässt die beiden mittleren Produkte weg."},
          {id:"division",title:"Terme dividieren und Faktoren kürzen",
            rule:"Schreibe eine Division als Bruch. Kürze nur gemeinsame Faktoren des gesamten Zählers und Nenners. Eine Variable im Divisor darf nicht 0 sein.",
            note:"Bei beiden folgenden Beispielen gilt x ≠ 0. Diese ursprüngliche Bedingung bleibt nach dem Kürzen erhalten. Faktoren sind durch Multiplikation verbunden; Summanden durch Plus oder Minus.",
            samples:[sample("Hier darf x nicht aus der Summe gestrichen werden; der Bruch ist nicht einfach 3.",q(op("+",x(),n(3)),x()))],
            examples:[
              {id:"divide-variable",title:"6xy : 3x",condition:"x ≠ 0",steps:[step("Die Division als Bruch schreiben.",op("/",op("*",cx(6),y()),cx(3)),q(op("*",cx(6),y()),cx(3))),step("Zahlenfaktoren und gemeinsame x-Faktoren trennen.",q(op("*",cx(6),y()),cx(3)),op("*",op("*",q(n(6),n(3)),q(x(),x())),y())),step("6 : 3 = 2 und x : x = 1, weil x ≠ 0.",op("*",op("*",q(n(6),n(3)),q(x(),x())),y()),cy(2))],result:cy(2)},
              {id:"divide-square",title:"12x² : 3x",condition:"x ≠ 0",steps:[step("Als Bruch schreiben.",op("/",op("*",n(12),p(x(),2)),cx(3)),q(op("*",n(12),p(x(),2)),cx(3))),step("12 : 3 = 4; von x · x wird ein gemeinsamer Faktor x gekürzt.",q(op("*",n(12),p(x(),2)),cx(3)),cx(4))],result:cx(4)}
            ],mistake:"Aus (x + 3)/x darf nicht 3 werden. x ist kein gemeinsamer Faktor beider Summanden. Du kannst stattdessen für x ≠ 0 die Summe 1 + 3/x erhalten, aber keine Summanden beliebig streichen."},
          {id:"simplify",title:"Mehrere Regeln kombinieren",
            rule:"Löse zuerst die Klammern korrekt auf. Ordne dann gleichartige Terme mit ihren Vorzeichen und fasse ihre Koeffizienten zusammen.",
            note:"Wähle eine übersichtliche Reihenfolge. Jeder einzelne Umformungsschritt muss den Wert für alle zulässigen Einsetzungen erhalten.",
            examples:[{id:"combine-rules",title:"Klammer auflösen und zusammenfassen",steps:[step("3 mit 2x und mit 4 multiplizieren.",op("+",op("-",op("*",n(3),g(op("+",cx(2),n(4)))),cx(2)),n(5)),op("+",op("-",op("+",cx(6),n(12)),cx(2)),n(5))),step("x-Terme und Konstanten ordnen.",op("+",op("-",op("+",cx(6),n(12)),cx(2)),n(5)),op("+",op("+",op("-",cx(6),cx(2)),n(12)),n(5))),step("6x − 2x = 4x und 12 + 5 = 17.",op("+",op("+",op("-",cx(6),cx(2)),n(12)),n(5)),op("+",cx(4),n(17)))],result:op("+",cx(4),n(17))}],
            mistake:"Beim Umordnen bleibt −2x negativ. Ausmultiplizieren verändert nicht nur den ersten Term in einer Klammer."},
          {id:"probe",title:"Die Probe durch Einsetzen",
            rule:"Setze dieselbe zulässige Zahl in den ursprünglichen und in den umgeformten Term ein. Unterschiedliche Ergebnisse zeigen einen Fehler. Eine einzelne übereinstimmende Probe ist eine hilfreiche Kontrolle, aber kein Beweis für alle zulässigen Werte.",
            note:"Eine gültige Umformung begründest du durch Rechenregeln. Einsetzen hilft beim Aufspüren von Fehlern; verbotene Werte wie x = 0 bei einem ursprünglichen Divisor x bleiben ausgeschlossen.",
            examples:[
              {id:"probe-like",title:"2x + 3x und 5x: setze x = 2 ein",steps:[step("Im ursprünglichen Term wird jedes x durch 2 ersetzt.",op("+",op("*",n(2),n(2)),op("*",n(3),n(2))),op("+",n(4),n(6))),step("Der ursprüngliche Term ergibt 10.",op("+",n(4),n(6)),n(10)),step("Der vereinfachte Term ergibt mit x = 2 ebenfalls 10.",op("*",n(5),n(2)),n(10))],result:n(10)},
              {id:"probe-bracket",title:"4(x + 3) und 4x + 12: setze x = 5 ein",steps:[step("Ursprünglicher Term mit x = 5: zuerst die Klammer.",op("*",n(4),g(op("+",n(5),n(3)))),op("*",n(4),n(8))),step("4 · 8 ergibt 32.",op("*",n(4),n(8)),n(32)),step("Der vereinfachte Term ergibt ebenfalls 32.",op("+",op("*",n(4),n(5)),n(12)),n(32))],result:n(32)}
            ],mistake:"Eine passende Probe beweist keine allgemeine Gleichwertigkeit. Zwei unterschiedliche Terme können für einzelne eingesetzte Zahlen zufällig dasselbe Ergebnis haben."},
          {id:"priority",title:"Auch bei Termen gilt die Rechenreihenfolge",
            rule:"Beachte weiter Klammern, Potenzen und Wurzeln, Punktrechnung und Strichrechnung. Gleichrangige Rechnungen werden von links nach rechts ausgewertet.",
            note:"Die Themen KlaPuStri und Vorzeichenregeln erklären diese Grundlagen ausführlich. Insbesondere gilt −5 − 3 = −8, dagegen −5 − (−3) = −2.",
            examples:[ex("point-mistake","Punkt vor Strich nicht vergessen","Zuerst 4 · 2 = 8, danach 3 + 8 = 11.",op("+",n(3),op("*",n(4),n(2))),n(11))],
            mistake:"3 + 4 · 2 ist 11, nicht 14. Gleichartige Terme, Faktoren, Summanden und Vorzeichen haben verschiedene Rollen; verwende die jeweils passende Regel."}
        ] };
    }
