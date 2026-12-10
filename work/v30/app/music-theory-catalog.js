function createMusicTheoryCatalog() {
  return [
    {id:"staff",title:"Fünf Linien, viele Töne",paragraphs:[
      "Ein Notensystem besteht aus fünf Linien und vier Zwischenräumen. Wir zählen die Linien von unten. Der Notenkopf liegt entweder auf einer Linie oder zwischen zwei Linien. Je weiter oben er steht, desto höher klingt der Ton.",
      "Gehe beim Lesen einen Platz nach dem anderen: Linie, Zwischenraum, nächste Linie. Der Notenschlüssel sagt dir, welche Töne zu diesen Plätzen gehören."
    ],examples:[{clef:"treble",step:0,expected:"E",caption:"Violinschlüssel: Auf der untersten Linie liegt E."}]},
    {id:"names",title:"Die deutschen Notennamen",paragraphs:[
      "Die Stammtöne heißen C, D, E, F, G, A, H. Danach beginnt dieselbe Buchstabenfolge eine Oktave höher wieder mit C. Abwärts liest du die Folge rückwärts.",
      "Achtung: Wir verwenden deutsche Notennamen. H ist ein Stammton; B entsteht durch die Erniedrigung von H. In den Aufgaben wählst du nur den Buchstaben des Stammtons, keine Oktavnummer."
    ]},
    {id:"treble",title:"Violinschlüssel: Das G als Anker",paragraphs:[
      "Der Violinschlüssel heißt auch G-Schlüssel. Seine innere Schleife umgibt die zweite Linie von unten: Dort steht das eingestrichene G. Von hier aus kannst du in der Notenfolge nach oben und unten zählen.",
      "Linien von unten: E, G, H, D, F. Zwischenräume von unten: F, A, C, E. Gleiche Buchstaben an unterschiedlichen Höhen gehören zu verschiedenen Oktaven."
    ],examples:[{clef:"treble",step:2,expected:"G",caption:"G liegt auf der zweiten Linie von unten."},{clef:"treble",step:4,expected:"H",caption:"Auf der mittleren Linie steht H."}]},
    {id:"bass",title:"Bassschlüssel: Die Punkte zeigen auf F",paragraphs:[
      "Der Bassschlüssel heißt auch F-Schlüssel. Seine beiden Punkte stehen oberhalb und unterhalb der vierten Linie von unten. Diese Linie ist das kleine F.",
      "Linien von unten: G, H, D, F, A. Zwischenräume von unten: A, C, E, G. Dieselbe Position bedeutet also im Bassschlüssel einen anderen Ton als im Violinschlüssel. Prüfe zuerst den Schlüssel!"
    ],examples:[{clef:"bass",step:6,expected:"F",caption:"Die beiden Punkte umgeben die F-Linie."},{clef:"bass",step:0,expected:"G",caption:"Auf der untersten Linie des Basssystems steht G."}]},
    {id:"ledger",title:"Hilfslinien über und unter dem System",paragraphs:[
      "Für höhere oder tiefere Töne reichen die fünf Linien nicht aus. Kurze Hilfslinien führen das System in gleichen Abständen weiter. Zähle auch dort Linie und Zwischenraum abwechselnd.",
      "Das mittlere C klingt in beiden folgenden Beispielen gleich. Im Violinschlüssel liegt es auf der ersten Hilfslinie unter dem System, im Bassschlüssel auf der ersten darüber."
    ],examples:[{clef:"treble",step:-2,expected:"C",caption:"Mittleres C: erste Hilfslinie unter dem Violinsystem."},{clef:"bass",step:10,expected:"C",caption:"Dasselbe mittlere C: erste Hilfslinie über dem Basssystem."}]},
    {id:"accidentals",title:"Kreuz, Be und Auflösungszeichen",paragraphs:[
      "Ein Kreuz ♯ vor dem Notenkopf bedeutet: einen Halbton über dem Stammton spielen, etwa F → Fis. Ein Be ♭ bedeutet: einen Halbton unter dem Stammton spielen, etwa H → B. Andere Beispiele sind E → Es und A → As.",
      "Ein Auflösungszeichen ♮ hebt eine geltende Veränderung auf: Aus Fis wird wieder F. Die Zeichen stehen vor der Note auf ihrer Höhe. Nicht jedes Kreuz oder Be führt auf eine schwarze Klaviertaste; zum Beispiel klingt Eis wie F."
    ],examples:[{clef:"treble",step:1,accidental:"sharp",expected:"Fis",caption:"F mit Kreuz heißt Fis."},{clef:"treble",step:4,accidental:"flat",expected:"B",caption:"H mit Be heißt im Deutschen B."},{clef:"treble",step:1,accidental:"natural",expected:"F",caption:"Das Auflösungszeichen macht aus einem zuvor veränderten F wieder F."}]},
    {id:"signature",title:"Tonartvorzeichnung am Zeilenanfang",paragraphs:[
      "Tonartvorzeichen stehen nach dem Schlüssel und vor einer möglichen Taktangabe. Sie gelten grundsätzlich für die betreffenden Tonnamen in allen Oktaven, bis die Vorzeichnung geändert wird. Sie müssen nicht vor jeder Note wiederholt werden.",
      "Beispiel G-Dur: Das Kreuz am Anfang legt Fis statt F fest. Auch ein F in einer anderen Oktave wird dadurch zu Fis. Ein Auflösungszeichen direkt vor einer Note kann diese Vorgabe vorübergehend ändern."
    ],examples:[{clef:"treble",step:1,signature:"g-major",expected:"Fis",caption:"G-Dur: Das Kreuz am Schlüssel gilt auch für dieses F – es klingt Fis."},{clef:"treble",step:1,signature:"g-major",accidental:"natural",expected:"F",caption:"G-Dur mit Auflösungszeichen vor der Note: Hier klingt F."}]},
    {id:"measure",title:"Versetzungszeichen innerhalb eines Takts",paragraphs:[
      "Ein Zeichen unmittelbar vor einer Note gilt für diesen Ton in derselben Oktavlage bis zum Taktende oder bis ein neues Zeichen ihn verändert. Eine Pause oder ein anderer Ton dazwischen hebt es nicht auf. Für denselben Tonnamen in einer anderen Oktave gilt es nicht automatisch.",
      "Ohne Tonartvorzeichnung: F mit Kreuz → Fis. Ein weiteres F auf derselben Höhe im selben Takt bleibt Fis, auch ohne neues Kreuz. Ein Auflösungszeichen macht es wieder zu F. Bei neu angesetzten Noten im nächsten Takt gilt wieder die Tonartvorzeichnung: ohne Vorzeichnung F, in G-Dur dagegen Fis.",
      "Schlüssel lesen, Position abzählen, Tonartvorzeichnung prüfen, dann auf Zeichen im aktuellen Takt achten. Die Aufgaben üben zunächst die unveränderten Stammtöne und beide Schlüssel."
    ]}
  ];
}
