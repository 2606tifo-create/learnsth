function createWordClassTheoryCatalog(catalog) {
  const byId=new Map(catalog.sentences.map(example=>[example.id,example]));
  const examples=(...ids)=>ids.map(id=>{const example=byId.get("word-class-sentence-"+id);if(!example)throw Error("Fehlendes Wortartenbeispiel: "+id);return example;});
  return [
    {id:"articles",title:"Artikel begleiten ein Nomen",paragraphs:[
      "Artikel stehen in einer Nomengruppe bei einem Nomen. Bestimmte Artikel sind zum Beispiel der, die und das; unbestimmte Artikel ein und eine. Ihre Form hängt von Geschlecht, Zahl und Fall ab. Zwischen Artikel und Nomen kann noch ein Adjektiv stehen: der rote Ball.",
      "Beachte den ganzen Satz. In Ich sehe den Vogel begleitet den das Nomen Vogel. Das gleiche Wort kann an anderer Stelle ein Pronomen sein. Die Endung allein reicht deshalb oft nicht zur Bestimmung."
    ],examples:examples("article-1","article-2","article-12")},
    {id:"pronouns",title:"Pronomen ersetzen oder begleiten",paragraphs:[
      "Personalpronomen wie ich, du, er, sie, es, wir und ihr können für Personen oder Nomengruppen stehen. Ihre Fallformen sind etwa mich, dich, ihm und uns. Prüfe, worauf sie sich im Satz beziehen.",
      "Possessivformen wie mein und dein können ein Nomen begleiten. Diese Übung verwendet dafür die schulische Bezeichnung Possessivpronomen. Manche Grammatiken nennen die begleitenden Formen Possessivartikel. Hier ordnest du mein in mein Bruder der Kategorie Pronomen zu.",
      "Relativpronomen leiten einen Relativsatz ein und beziehen sich auf ein vorher genanntes Nomen. Auch die Form den kann diese Funktion übernehmen."
    ],examples:examples("pronoun-3","pronoun-12","pronoun-14")},
    {id:"prepositions",title:"Präpositionen stellen Beziehungen her",paragraphs:[
      "Präpositionen verbinden Wörter und drücken zum Beispiel Ort, Richtung, Zeit oder Grund aus: unter dem Tisch, nach Wien, seit Montag, wegen des Regens. Häufig folgt auf sie eine Nomengruppe oder ein Pronomen.",
      "Frage nach der Beziehung: Wo liegt etwas? Wohin geht jemand? Seit wann? Für wen? Eine Präposition ist nicht selbst der Artikel oder das Pronomen, das ihr folgt. In für dich ist für die Präposition, dich ein Pronomen."
    ],examples:examples("preposition-1","preposition-5","preposition-8")},
    {id:"attributes",title:"Adjektivattribute beschreiben ein Nomen",paragraphs:[
      "Ein Adjektivattribut gehört zu einem Nomen und beschreibt es näher: der rote Ball, eine warme Suppe. Es ist hier eine Verwendung eines Adjektivs im Satz, keine zusätzliche Wortart neben dem Adjektiv.",
      "Vergleiche: Die warme Suppe schmeckt gut. Warme gehört zum Nomen Suppe und ist ein Adjektivattribut. In Die Suppe ist warm steht warm dagegen prädikativ beim Verb ist. Es ist ein Adjektiv, aber hier kein Adjektivattribut.",
      "Auch in Das Rad rollt schnell beschreibt schnell die Tätigkeit. Nur ein Adjektiv zu finden reicht also nicht. Suche das Nomen, zu dem es als Attribut gehört."
    ],examples:examples("attributive-1","attributive-6","attributive-7")},
    {id:"context",title:"Gleiche Form, andere Funktion",paragraphs:[
      "Ich sehe den Vogel: den begleitet das Nomen. Welchen Korb möchtest du? Den nehmen wir: Den steht anstelle von den Korb. Im ersten Fall wählst du Artikel, im zweiten Pronomen.",
      "Die Übung markiert genau das Wort, das du bestimmen sollst. Andere Wörter im selben Satz können natürlich zu anderen Kategorien gehören. Entscheidend sind der Zusammenhang und die Funktion des markierten Worts."
    ],examples:examples("article-1","pronoun-13")},
    {id:"formats",title:"So passen Theorie und Aufgaben zusammen",paragraphs:[
      "Wähle eine oder mehrere der vier Kategorien und anschließend ein Format. Im Satzformat ist ein Zielwort markiert. Im Einzelwortformat verwenden wir nur Formen, die unter den angebotenen Kategorien klar zugeordnet werden können.",
      "Adjektivattribute gibt es deshalb ausschließlich im Satzformat. Mehrdeutige Formen wie den werden ebenfalls im Satz gezeigt. Bei isolierten Artikeln ist das Angebot bewusst klein: ein im unbetonten Grundgebrauch. Für vielfältige Artikelbeispiele nutze Wörter im Satz.",
      "Nach deiner Antwort erhältst du die passende Kategorie und eine Erklärung. Eine neue Auswahl verändert eine bereits offene Runde nicht; Fortsetzen bringt dich zu deren ursprünglicher Auswahl zurück."
    ]}
  ];
}
