function createSpellingCatalog(){
  const clauseSource='https://grammis.ids-mannheim.de/rechtschreibung/6203',listSource='https://grammis.ids-mannheim.de/rechtschreibung/6201';
  const rules=Object.freeze({
    subordinate:{title:'Hauptsatz und Nebensatz',explanation:'Nebensätze werden vom übergeordneten Satz durch Kommas abgegrenzt. Steht der Nebensatz mitten im Satz, braucht er links und rechts ein Komma.',example:'Lina bleibt drinnen, weil es schneit.',source:clauseSource},
    list:{title:'Aufzählungen',explanation:'Gleichrangige Wörter und Wortgruppen einer Aufzählung werden durch Kommas getrennt. Vor „und“ oder „oder“ steht in einer einfachen Aufzählung kein zusätzliches Komma.',example:'Wir brauchen Papier, Schere und Kleber.',source:listSource},
    relative:{title:'Relativsätze',explanation:'Ein Relativsatz beschreibt ein Nomen näher. Er wird mit Kommas abgetrennt. Ist er eingeschoben, stehen davor und danach Kommas.',example:'Die Katze, die am Fenster sitzt, schläft.',source:clauseSource},
    infinitive:{title:'Infinitivgruppen',explanation:'Satzwertige Infinitivgruppen werden mit Kommas abgegrenzt, etwa mit um, ohne, statt, anstatt, außer oder als. Nicht jedes einzelne zu verlangt ein Komma: Mehrteilige Prädikate und manche unerweiterten Infinitive sind anders aufgebaut.',example:'Ali trainiert, um schneller zu laufen.',source:clauseSource},
    main:{title:'Hauptsätze ohne Verbindungswort',explanation:'Werden zwei selbstständige Hauptsätze ohne verbindendes Wort zu einer Satzreihe verbunden, trennt ein Komma die beiden Teile.',example:'Der Regen hört auf, die Sonne kommt hervor.',source:listSource}
  });
  const specifications=[
    ['comma-subordinate-01-v1','subordinate','Ich bleibe zu Hause, weil es regnet.'],
    ['comma-subordinate-02-v1','subordinate','Wenn die Sonne scheint, spielen wir draußen.'],
    ['comma-subordinate-03-v1','subordinate','Mila glaubt, dass ihr Team gewinnt.'],
    ['comma-subordinate-04-v1','subordinate','Obwohl der Weg lang ist, gehen wir weiter.'],
    ['comma-subordinate-05-v1','subordinate','Das Konzert wird, wenn es regnet, in die Halle verlegt.'],
    ['comma-list-01-v1','list','Im Korb liegen Äpfel, Birnen und Bananen.'],
    ['comma-list-02-v1','list','Für das Bild brauche ich Rot, Blau, Grün und Gelb.'],
    ['comma-list-03-v1','list','Wir packen Hefte, Stifte, Bücher und einen Ball ein.'],
    ['comma-list-04-v1','list','Zum Frühstück gibt es Brot, Käse, Obst und Tee.'],
    ['comma-relative-01-v1','relative','Das Fahrrad, das vor der Schule steht, gehört Leo.'],
    ['comma-relative-02-v1','relative','Die Jacke, die du suchst, hängt im Flur.'],
    ['comma-relative-03-v1','relative','Ich lese das Buch, das du empfohlen hast.'],
    ['comma-relative-04-v1','relative','Mia besucht ihre Oma, die in Wien wohnt.'],
    ['comma-infinitive-01-v1','infinitive','Ich übe täglich, um sicherer zu werden.'],
    ['comma-infinitive-02-v1','infinitive','Ben verlässt das Zimmer, ohne die Tür zu schließen.'],
    ['comma-infinitive-03-v1','infinitive','Statt lange zu warten, fahren wir mit dem Bus.'],
    ['comma-infinitive-04-v1','infinitive','Mila geht spazieren, anstatt fernzusehen.'],
    ['comma-infinitive-05-v1','infinitive','Wir konnten nichts tun, außer auf Hilfe zu warten.'],
    ['comma-infinitive-06-v1','infinitive','Ihm blieb nichts anderes übrig, als um Hilfe zu bitten.'],
    ['comma-main-01-v1','main','Der Wind wird stärker, die Wolken ziehen auf.'],
    ['comma-main-02-v1','main','Ich rechne die Aufgabe, mein Bruder liest ein Buch.'],
    ['comma-main-03-v1','main','Die Glocke läutet, die Kinder gehen hinein, der Unterricht beginnt.']
  ];
  const texts=specifications.map(([id,group,correctText])=>{
    const words=correctText.split(' '),tokens=Object.freeze(words.map(word=>word.replace(/,$/,'')));
    const positions=Object.freeze(tokens.slice(0,-1).map((_,index)=>Object.freeze({id:id+'-gap-'+index,index})));
    const targets=Object.freeze(positions.filter(position=>words[position.index].endsWith(',')).map(position=>Object.freeze({...position,rule:group})));
    return Object.freeze({id,kind:'comma',level:'mixed',primaryRule:group,tokens,positions,targets,correctText});
  });
  const cases=createSpellingCaseCatalog();
  return Object.freeze({version:1,kinds:Object.freeze(['comma','case']),rules:Object.freeze({...rules,...cases.rules}),texts:Object.freeze([...texts,...cases.texts]),fixedStages:cases.fixedStages});
}
