function createSpellingCaseCatalog(){
  const source=id=>'https://grammis.ids-mannheim.de/rechtschreibung/'+id;
  const rules={
    start:{title:'Satzanfänge',explanation:'Das erste Wort eines Satzes beginnt groß.',example:'Heute scheint die Sonne. Morgen spielen wir draußen.',source:source(6162)},
    noun:{title:'Nomen',explanation:'Nomen bezeichnen etwa Dinge, Lebewesen und Gefühle. Sie werden großgeschrieben, auch ohne einen Artikel direkt davor.',example:'Der Hund spielt im Garten. Das macht Freude.',source:source(6193)},
    name:{title:'Eigennamen',explanation:'Namen von Personen, Orten und Ländern beginnen groß. Bei mehrteiligen Namen können kleine Verbindungswörter dazugehören.',example:'Lea fährt von Wien nach Deutschland.',source:source(6195)},
    verbnoun:{title:'Verben als Nomen',explanation:'Wird ein Verb als Nomen verwendet, beginnt es groß. Ein Artikel oder eine Verbindung wie beim oder zum kann das zeigen.',example:'Das Lesen macht Spaß. Beim Schwimmen werde ich müde.',source:source(6194)},
    adjnoun:{title:'Adjektive als Nomen',explanation:'Ein substantiviertes Adjektiv steht selbst für etwas oder jemanden und beginnt groß. Ein Adjektiv vor einem Nomen bleibt dagegen klein. Bezieht es sich auf ein weggelassenes, vorher genanntes Nomen, kann es ebenfalls kleinbleiben.',example:'Ich wünsche dir alles Gute und etwas Schönes. Der Älteste unserer Familie erzählt.',source:source(6194)},
    daytime:{title:'Tageszeiten',explanation:'Tageszeiten als Nomen schreibt man groß, auch nach heute, morgen oder gestern. Adverbien wie abends und morgens bleiben dagegen klein.',example:'Wir treffen uns heute Abend. Abends lese ich gern.',source:source(6193)},
    calendar:{title:'Wochentage und Monate',explanation:'Wochentage und Monatsnamen sind Nomen und beginnen groß. Ein Adverb wie montags bleibt klein.',example:'Am Montag beginnt der Unterricht. Im Mai ist es oft warm.',source:source(6193)},
    formal:{title:'Höfliche Anrede',explanation:'Die förmliche Anrede Sie und ihre Formen Ihnen, Ihr und Ihre werden großgeschrieben. Gewöhnliche Pronomen wie er, sie und ihr stehen im Satzinneren normalerweise klein. In Briefen ist bei du/ihr auch Großschreibung möglich.',example:'Frau Berger, können Sie mir helfen? Ich danke Ihnen für Ihre Zeit.',source:source(6197)},
    number:{title:'Zahlen als Nomen',explanation:'Zahlwörter beginnen groß, wenn sie eine benannte Zahl oder Ziffer als Nomen bezeichnen. Gewöhnliches Zählen bleibt klein.',example:'Ich habe eine Eins bekommen. Auf dem Tisch liegen drei Stifte.',source:source(6194)},
    colon:{title:'Nach dem Doppelpunkt',explanation:'Nach einem Doppelpunkt beginnt ein selbstständiger Satz groß. Eine Wortgruppe oder Aufzählung behält die normale Schreibweise: Nomen bleiben auch dort groß.',example:'Auf dem Schild steht: Wir öffnen morgen. Ich packe ein: ein Brot und Wasser.',source:source(6162)},
    language:{title:'Sprachen und sprachbezogene Adjektive',explanation:'Ein Sprachname als Nomen beginnt groß, ein sprachbezogenes Adjektiv klein. Bei „Sie spricht Deutsch/deutsch“ sind je nach Verständnis beide Schreibweisen möglich; unsere Aufgaben verwenden eindeutige Fälle.',example:'Mein Deutsch wird besser. Ich lerne die deutsche Sprache.',source:source(6194)},
    superlative:{title:'Superlative mit am',explanation:'Antwortet ein Superlativ mit am auf die Frage „Wie?“, bleibt er klein. Wird ein Wort tatsächlich als Nomen verwendet, gilt die Nomenregel.',example:'Dieses Bild gefällt mir am besten. Hier ist es am schönsten.',source:source(6194)},
    adverb:{title:'Adverbien',explanation:'Zeitadverbien wie heute, morgen und gestern schreibt man im Satzinneren klein. Am Satzanfang gilt die Satzanfangsregel.',example:'Wir kommen morgen. Ich habe gestern gelesen.',source:source(6193)},
    lower:{title:'Gewöhnliche Kleinschreibung',explanation:'Gewöhnliche Verben, Adjektive, Pronomen und kleine Begleitwörter schreibt man im Satzinneren klein. Nur ein passender Großschreibgrund ändert das.',example:'Wir lesen gern. Der kleine Hund läuft schnell und sie lacht.',source:source(6194)}
  };
  // Fixed own texts. Annotations identify each word's intended rule, not a
  // runtime language guess. A changed text receives a new versioned identity.
  const specifications=[
    ['case-easy-01-v1','easy','noun','{start}Heute geht {name}Lea mit ihrem {noun}Hund in den {noun}Park. {start}Dort spielt sie mit einem roten {noun}Ball.'],
    ['case-easy-02-v1','easy','calendar','{start}Am {calendar}Montag besucht {name}Tom seine {noun}Oma. {start}Sie backt einen kleinen {noun}Kuchen und trinkt dazu {noun}Tee.'],
    ['case-easy-03-v1','easy','calendar','{start}Im {calendar}Mai blühen viele {noun}Blumen. {start}Der {noun}Garten sieht bunt aus und die {noun}Bienen fliegen umher.'],
    ['case-easy-04-v1','easy','daytime','{start}Der kleine {noun}Hund schläft im {noun}Haus. {start}Am {daytime}Abend wird er wach und läuft in den {noun}Garten.'],
    ['case-easy-05-v1','easy','name','{name}Mia fährt {adverb}morgen nach {name}Wien. {start}Sie besucht dort ihre {noun}Freundin und bleibt bis zum {noun}Sonntag.'],
    ['case-easy-06-v1','easy','noun','{start}Unser {noun}Lehrer liest eine {noun}Geschichte. {start}Die {noun}Kinder hören aufmerksam zu und malen danach ein schönes {noun}Bild.'],
    ['case-medium-01-v1','medium','verbnoun','{start}Das {verbnoun}Lesen macht {name}Ben viel {noun}Spaß. {start}Beim {verbnoun}Schwimmen trifft er seine {noun}Freunde. {start}Danach gehen sie gemeinsam nach {noun}Hause und trinken etwas {noun}Wasser.'],
    ['case-medium-02-v1','medium','daytime','{start}Heute {daytime}Abend treffe ich {name}Lea. {start}Morgen {daytime}Mittag gehen wir in den {noun}Park. {start}Gestern war es dort am {superlative}schönsten und wir blieben besonders lange draußen.'],
    ['case-medium-03-v1','medium','calendar','{start}Im {calendar}September beginnt die {noun}Schule. {start}An jedem {calendar}Dienstag haben wir {noun}Sport. {start}Ich freue mich auf das {verbnoun}Spielen mit meinem {noun}Team und auf unsere gemeinsamen {noun}Pausen.'],
    ['case-medium-04-v1','medium','adjnoun','{start}Ich wünsche dir alles {adjnoun}Gute. {start}In deiner {noun}Tasche liegt etwas {adjnoun}Schönes. {start}Nach dem {verbnoun}Öffnen erzählst du mir von deinem {noun}Geschenk und wir freuen uns gemeinsam.'],
    ['case-medium-05-v1','medium','name','{start}Die {noun}Stadt {name}Berlin liegt in {name}Deutschland. {start}Dort besuchen wir ein {noun}Museum. {start}Meine {noun}Schwester fotografiert die alten {noun}Häuser besonders gern und zeigt mir später ihre {noun}Bilder.'],
    ['case-medium-06-v1','medium','superlative','{start}Unsere {noun}Gruppe übt das {verbnoun}Singen. {start}Die leisen {noun}Stimmen werden langsam lauter. {start}Am {superlative}besten gelingt uns das {noun}Lied nach einer kurzen {noun}Pause und einem tiefen {noun}Atemzug.'],
    ['case-hard-01-v1','hard','formal','{start}Frau {name}Keller, können {formal}Sie mir helfen? {start}Ich danke {formal}Ihnen für {formal}Ihre {noun}Zeit. {formal}Ihr {noun}Rat hilft mir beim {verbnoun}Lernen für die nächste {noun}Aufgabe und macht mir wieder {noun}Mut. {start}Nun verstehe ich den schwierigen {noun}Text besser.'],
    ['case-hard-02-v1','hard','number','{start}In meinem {noun}Heft steht eine {number}Eins. {start}Über diese {noun}Note freue ich mich sehr. {start}Morgen möchte ich beim {verbnoun}Schreiben besonders sorgfältig arbeiten und nichts {adjnoun}Wichtiges vergessen. {start}Deshalb lege ich schon {adverb}heute alle nötigen {noun}Sachen auf meinen {noun}Tisch.'],
    ['case-hard-03-v1','hard','language','{start}Mein {language}Deutsch wird durch das {verbnoun}Lesen besser. {start}Ich lerne die deutsche {noun}Sprache gern. {start}Heute übe ich am {superlative}liebsten mit einer kurzen {noun}Geschichte aus {name}Österreich. {start}Danach erzähle ich meinem {noun}Bruder etwas {adjnoun}Neues über die {noun}Figuren.'],
    ['case-hard-04-v1','hard','colon','{start}Auf dem {noun}Zettel steht: {colon}Wir treffen uns {adverb}heute {daytime}Abend am {noun}Bahnhof. {start}Danach fahren wir nach {name}Salzburg und besuchen unsere {noun}Freunde. {start}Für die {noun}Reise packen wir ein: ein {noun}Brot, einen {noun}Apfel und {noun}Wasser. {start}Alles passt in einen kleinen {noun}Rucksack.'],
    ['case-hard-05-v1','hard','adjnoun','{start}Im {calendar}November planen wir etwas {adjnoun}Neues. {start}Am {calendar}Freitag möchten wir gemeinsam das {verbnoun}Kochen lernen. {start}Dabei brauchen wir nichts {adjnoun}Teures und verwenden einfache {noun}Zutaten. {start}Das {adjnoun}Beste an diesem {noun}Tag ist unsere gemeinsame {noun}Zeit und die {noun}Freude am {verbnoun}Ausprobieren.'],
    ['case-hard-06-v1','hard','adjnoun','{start}Der {adjnoun}Älteste unserer {noun}Familie erzählt vom {verbnoun}Reisen. {start}Seine {noun}Geschichten gefallen mir am {superlative}besten. {start}Gestern {daytime}Abend hörte ich besonders aufmerksam zu und stellte ihm nach dem {verbnoun}Erzählen viele {noun}Fragen. {start}Ich erfuhr etwas {adjnoun}Spannendes über ein fernes {noun}Land.']
  ];
  const uppercase=new Set(['start','noun','name','verbnoun','adjnoun','daytime','calendar','formal','number','colon','language']);
  const texts=specifications.map(([id,level,primaryRule,annotated])=>{
    const words=annotated.split(' ').map(word=>{const match=word.match(/^\{([a-z]+)\}/);return {token:word.replace(/^\{[a-z]+\}/,''),rule:match?.[1]||'lower'};});
    const tokens=Object.freeze(words.map(word=>word.token));
    const positions=Object.freeze(words.map((word,index)=>Object.freeze({id:id+'-word-'+index,index,rule:'case-'+word.rule,expected:word.token})));
    const targets=Object.freeze(positions.filter((_,index)=>uppercase.has(words[index].rule)));
    return Object.freeze({id,kind:'case',level,primaryRule:'case-'+primaryRule,tokens,positions,targets,correctText:tokens.join(' ')});
  });
  const fixedStages = [
    ['basics', 'Satzanfänge und Nomen', ['easy-01', 'easy-06']],
    ['names-and-time', 'Namen und Zeitangaben', ['easy-05', 'easy-04', 'medium-03']],
    ['nominalization', 'Verben und Adjektive als Nomen', ['medium-01', 'medium-04', 'hard-05']],
    ['special-cases', 'Besondere Fälle', ['hard-01', 'hard-02', 'hard-04']],
    ['mixed-check', 'Großschreibung bei Sprachen und Namen', ['easy-02', 'medium-02', 'medium-06', 'hard-03']],
    ['final-check', 'Gemischter Abschlusstest', ['easy-03','medium-05','hard-06','hard-03','hard-05']]
  ].map(([id,title,keys])=>Object.freeze({id,title,textIds:Object.freeze(keys.map(key=>'case-'+key+'-v1'))}));
  return Object.freeze({rules:Object.freeze(Object.fromEntries(Object.entries(rules).map(([key,value])=>['case-'+key,Object.freeze(value)]))),texts:Object.freeze(texts),fixedStages:Object.freeze(fixedStages)});
}
