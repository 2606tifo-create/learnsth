function createStyleCatalog() {
  const modes=Object.freeze({recognize:"Stil erkennen",rewrite:"Sätze umschreiben"});
  const levels=Object.freeze({easy:"Leicht",medium:"Mittel",hard:"Schwer"});
  const pairs=[];
  function add(id,level,nominal,verbal,noteN,noteV){pairs.push({id,level,nominal,verbal,explanations:{nominal:noteN,verbal:noteV}});}
  add("style-easy-1","easy",
    ["Die Reinigung des Klassenraums erfolgt durch uns.","Wir führen die Reinigung des Klassenraums durch."],
    ["Wir reinigen den Klassenraum.","Den Klassenraum reinigen wir."],
    "Die Handlung steckt im Nomen Reinigung; erfolgt oder führen durch trägt die Satzform.","Das Verb reinigen nennt die Handlung unmittelbar. Wir und Klassenraum bleiben erhalten.");
  add("style-easy-2","easy",
    ["Die Planung des Ausflugs erfolgt durch die Klasse.","Die Klasse führt die Planung des Ausflugs durch."],
    ["Die Klasse plant den Ausflug.","Den Ausflug plant die Klasse."],
    "Planung ist die nominale Bezeichnung der Handlung. Die Klasse ist weiterhin die Handelnde.","Das Verb plant drückt die Tätigkeit aus. Es ersetzt die nominale Verbindung mit Planung.");
  add("style-easy-3","easy",
    ["Mia gibt eine Beschreibung des Bildes.","Die Beschreibung des Bildes erfolgt durch Mia."],
    ["Mia beschreibt das Bild.","Das Bild beschreibt Mia."],
    "Das Nomen Beschreibung trägt den Inhalt der Handlung; Mia bleibt die beschreibende Person.","Beschreibt ist das inhaltlich aussagekräftige Verb. Es nennt, was Mia tut.");
  add("style-easy-4","easy",
    ["Die Erklärung der Regel erfolgt durch den Trainer.","Der Trainer gibt eine Erklärung der Regel."],
    ["Der Trainer erklärt die Regel.","Die Regel erklärt der Trainer."],
    "Erklärung ist die nominale Form. Die Regel steht als Genitivattribut dabei.","Das Verb erklärt nennt die Handlung direkt; die Regel ist das zugehörige Objekt.");
  add("style-easy-5","easy",
    ["Die Untersuchung des Bodens erfolgt durch die Gruppe.","Die Gruppe führt eine Untersuchung des Bodens durch."],
    ["Die Gruppe untersucht den Boden.","Den Boden untersucht die Gruppe."],
    "Die Untersuchung des Bodens ist eine Nominalgruppe, die die Tätigkeit ausdrückt.","Untersucht beschreibt die Tätigkeit als Verb. Die Gruppe und der Boden bleiben gleich.");
  add("style-easy-6","easy",
    ["Die Wiederholung des Versuchs erfolgt durch die Schüler.","Die Schüler führen die Wiederholung des Versuchs durch."],
    ["Die Schüler wiederholen den Versuch.","Den Versuch wiederholen die Schüler."],
    "Das Geschehen wird durch das Nomen Wiederholung mit Genitivattribut dargestellt.","Wiederholen ist das zentrale Verb und benennt unmittelbar die Tätigkeit der Schüler.");
  add("style-easy-7","easy",
    ["Die Prüfung der Lampe erfolgt durch den Hausmeister.","Der Hausmeister führt die Prüfung der Lampe durch."],
    ["Der Hausmeister prüft die Lampe.","Die Lampe prüft der Hausmeister."],
    "Die nominale Verbindung Prüfung der Lampe benennt das Geschehen.","Prüft ist das aussagekräftige Verb. Es ist keine bloße Verbindung mit dem Nomen Prüfung.");
  add("style-easy-8","easy",
    ["Die Sortierung der Bücher erfolgt durch die Bibliothekarin.","Die Bibliothekarin führt die Sortierung der Bücher durch."],
    ["Die Bibliothekarin sortiert die Bücher.","Die Bücher sortiert die Bibliothekarin."],
    "Sortierung der Bücher ist die nominale Darstellung der Handlung.","Sortiert nennt als Verb direkt, was die Bibliothekarin mit den Büchern tut.");
  add("style-medium-1","medium",
    ["Wegen des starken Regens bleibt die Klasse im Gebäude.","Die Klasse bleibt wegen des starken Regens im Gebäude."],
    ["Weil es stark regnet, bleibt die Klasse im Gebäude.","Die Klasse bleibt im Gebäude, weil es stark regnet."],
    "Der Grund wird nominal mit wegen und der Nominalgruppe des starken Regens ausgedrückt.","Der Grund steht in einem weil-Satz mit dem Verb regnet. Der übrige Inhalt bleibt gleich.");
  add("style-medium-2","medium",
    ["Trotz des Lärms arbeitet Mia konzentriert.","Mia arbeitet trotz des Lärms konzentriert."],
    ["Obwohl es laut ist, arbeitet Mia konzentriert.","Mia arbeitet konzentriert, obwohl es laut ist."],
    "Der Gegengrund ist in der nominalen Verbindung trotz des Lärms zusammengefasst.","Der Gegengrund wird als obwohl-Satz mit ist und laut formuliert.");
  add("style-medium-3","medium",
    ["Bei rechtzeitiger Anmeldung bekommst du einen Platz.","Du bekommst bei rechtzeitiger Anmeldung einen Platz."],
    ["Wenn du dich rechtzeitig anmeldest, bekommst du einen Platz.","Du bekommst einen Platz, wenn du dich rechtzeitig anmeldest."],
    "Die Bedingung ist nominal als bei rechtzeitiger Anmeldung formuliert.","Der wenn-Satz nennt die Bedingung mit dem Verb anmeldest und dem handelnden du.");
  add("style-medium-4","medium",
    ["Nach dem Ende der Stunde gingen wir nach Hause.","Wir gingen nach dem Ende der Stunde nach Hause."],
    ["Nachdem die Stunde beendet war, gingen wir nach Hause.","Wir gingen nach Hause, nachdem die Stunde beendet war."],
    "Die Zeitbeziehung ist als Nominalgruppe nach dem Ende der Stunde dargestellt; gingen bleibt Vergangenheit.","Die Zeitbeziehung wird durch einen nachdem-Satz mit beendet war ausgedrückt.");
  add("style-medium-5","medium",
    ["Während des Spiels der Kinder bereitete der Lehrer den Ausflug vor.","Der Lehrer bereitete den Ausflug während des Spiels der Kinder vor."],
    ["Während die Kinder spielten, bereitete der Lehrer den Ausflug vor.","Der Lehrer bereitete den Ausflug vor, während die Kinder spielten."],
    "Während des Spiels der Kinder ist eine nominale Zeitangabe mit Genitiven.","Der während-Satz enthält das Verb spielten. Beide Vorgänge bleiben gleichzeitig und in der Vergangenheit.");
  add("style-medium-6","medium",
    ["Vor dem Überqueren der Straße schaust du nach links und rechts.","Du schaust vor dem Überqueren der Straße nach links und rechts."],
    ["Bevor du die Straße überquerst, schaust du nach links und rechts.","Du schaust nach links und rechts, bevor du die Straße überquerst."],
    "Das substantivierte Überqueren steht nach vor dem und bildet die nominale Zeitangabe.","Der bevor-Satz verwendet das Verb überquerst. Die Reihenfolge der Handlungen bleibt erhalten.");
  add("style-medium-7","medium",
    ["Wegen des Ausfalls des Busses kamen wir später an.","Wir kamen wegen des Ausfalls des Busses später an."],
    ["Weil der Bus ausfiel, kamen wir später an.","Wir kamen später an, weil der Bus ausfiel."],
    "Der Grund ist nominal in Ausfall des Busses ausgedrückt; die Haupthandlung bleibt in der Vergangenheit.","Der weil-Satz drückt den Grund verbal durch ausfiel aus.");
  add("style-medium-8","medium",
    ["Trotz seiner Krankheit nahm Tom am Gespräch teil.","Tom nahm trotz seiner Krankheit am Gespräch teil."],
    ["Obwohl Tom krank war, nahm er am Gespräch teil.","Tom nahm am Gespräch teil, obwohl er krank war."],
    "Seine Krankheit ist eine nominale Darstellung des Gegengrunds; seine bezieht sich auf Tom.","Der obwohl-Satz beschreibt Toms Zustand verbal mit krank war. Die Teilnahme bleibt Vergangenheit.");
  add("style-hard-1","hard",
    ["Nach der sorgfältigen Prüfung der Messwerte änderte die Gruppe den Bericht zur verständlichen Darstellung der Ergebnisse.","Zur verständlichen Darstellung der Ergebnisse änderte die Gruppe nach der sorgfältigen Prüfung der Messwerte den Bericht."],
    ["Nachdem die Gruppe die Messwerte sorgfältig geprüft hatte, änderte sie den Bericht, damit die Ergebnisse verständlich dargestellt wurden.","Die Gruppe änderte den Bericht, nachdem sie die Messwerte sorgfältig geprüft hatte, damit die Ergebnisse verständlich dargestellt wurden."],
    "Prüfung und Darstellung fassen Zeitbeziehung und Zweck nominal zusammen. Gruppe, Messwerte und Ergebnisse bleiben erhalten.","Geprüft hatte und dargestellt wurden stehen in Neben­sätzen. Die Prüfung liegt zeitlich vor der Änderung des Berichts.");
  add("style-hard-2","hard",
    ["Wegen des Defekts der Heizung musste die Klasse den Raum trotz des Wunsches der Kinder nach einem Verbleib in diesem Raum wechseln.","Trotz des Wunsches der Kinder nach einem Verbleib in diesem Raum musste die Klasse wegen des Defekts der Heizung den Raum wechseln."],
    ["Weil die Heizung defekt war, musste die Klasse den Raum wechseln, obwohl die Kinder gern dort geblieben wären.","Obwohl die Kinder gern dort geblieben wären, musste die Klasse den Raum wechseln, weil die Heizung defekt war."],
    "Defekt, Wunsch und Verbleib bilden die nominalen Angaben zu Grund und Gegengrund. Die Notwendigkeit musste bleibt erhalten.","Weil und obwohl führen verbale Beschreibungen von Ursache und unerfülltem Wunsch ein.");
  add("style-hard-3","hard",
    ["Bei vollständiger Einreichung aller Unterlagen für das nächste Schuljahr und Einhaltung der Frist werden die Anträge der Bewerber geprüft.","Die Anträge der Bewerber werden bei vollständiger Einreichung aller Unterlagen für das nächste Schuljahr und Einhaltung der Frist geprüft."],
    ["Wenn die Bewerber alle Unterlagen für das nächste Schuljahr vollständig einreichen und die Frist einhalten, werden ihre Anträge geprüft.","Ihre Anträge werden geprüft, wenn die Bewerber alle Unterlagen für das nächste Schuljahr vollständig einreichen und die Frist einhalten."],
    "Die beiden Bedingungen stecken in den Nomen Einreichung und Einhaltung. Die Prüfung der Anträge ist weiterhin an beide Bedingungen gebunden.","Der wenn-Satz nennt beide Bedingungen mit den Verben einreichen und einhalten.");
  add("style-hard-4","hard",
    ["Trotz der Niederlage im Spiel setzte die Mannschaft ihr Training zur Vorbereitung auf das nächste Turnier fort.","Die Mannschaft setzte trotz der Niederlage im Spiel ihr Training zur Vorbereitung auf das nächste Turnier fort."],
    ["Obwohl die Mannschaft das Spiel verloren hatte, trainierte sie weiter, um sich auf das nächste Turnier vorzubereiten.","Die Mannschaft trainierte weiter, obwohl sie das Spiel verloren hatte, um sich auf das nächste Turnier vorzubereiten."],
    "Niederlage, Training und Vorbereitung tragen die wichtigen Vorgänge und Beziehungen nominal.","Verloren hatte, trainierte und vorzubereiten benennen Vorgänge verbal; um zu drückt weiterhin das Ziel aus.");
  add("style-hard-5","hard",
    ["Nach der gründlichen Besprechung des Vorschlags nahm der Ausschuss vor dem Ende der Sitzung die Abstimmung darüber vor.","Vor dem Ende der Sitzung nahm der Ausschuss nach der gründlichen Besprechung des Vorschlags die Abstimmung darüber vor."],
    ["Nachdem der Ausschuss den Vorschlag gründlich besprochen hatte, stimmte er darüber ab, bevor die Sitzung beendet wurde.","Der Ausschuss stimmte über den Vorschlag ab, nachdem er ihn gründlich besprochen hatte und bevor die Sitzung beendet wurde."],
    "Besprechung, Ende und Abstimmung fassen die Vorgänge nominal zusammen. Die Abstimmung bleibt nach der Besprechung und vor dem Sitzungsende.","Besprochen hatte, stimmte ab und beendet wurde bilden die zeitlich geordneten verbalen Vorgänge.");
  add("style-hard-6","hard",
    ["Wegen der Renovierung der Bibliothek war den Kindern bis zum Abschluss der Arbeiten keine Ausleihe von Büchern möglich.","Bis zum Abschluss der Arbeiten war den Kindern wegen der Renovierung der Bibliothek keine Ausleihe von Büchern möglich."],
    ["Weil die Bibliothek renoviert wurde, konnten die Kinder keine Bücher ausleihen, bis die Arbeiten abgeschlossen waren.","Bis die Arbeiten abgeschlossen waren, konnten die Kinder keine Bücher ausleihen, weil die Bibliothek renoviert wurde."],
    "Renovierung, Abschluss und Ausleihe sind nominale Bezeichnungen. Keine Möglichkeit bleibt eine Verneinung; die Zeitgrenze bleibt erhalten.","Renoviert wurde, ausleihen und abgeschlossen waren beschreiben Vorgänge verbal, ohne die Verneinung konnten keine zu verändern.");
  add("style-hard-7","hard",
    ["Vor Beginn des geplanten Ausflugs der Klasse in die kleine Stadt am Fluss erfolgte durch die Lehrerin die Kontrolle der Fahrkarten aller Kinder.","Die Kontrolle der Fahrkarten aller Kinder erfolgte durch die Lehrerin vor Beginn des geplanten Ausflugs der Klasse in die kleine Stadt am Fluss."],
    ["Bevor die Klasse den geplanten Ausflug in die kleine Stadt am Fluss begann, kontrollierte die Lehrerin die Fahrkarten aller Kinder.","Ehe die Klasse den geplanten Ausflug in die kleine Stadt am Fluss begann, kontrollierte die Lehrerin die Fahrkarten aller Kinder."],
    "Beginn und Kontrolle tragen den Inhalt nominal; die Lehrerin kontrolliert weiterhin alle Fahrkarten vor dem Ausflug.","Begann und kontrollierte sind die aussagekräftigen Verben. Bevor oder ehe bewahrt die zeitliche Reihenfolge.");
  add("style-hard-8","hard",
    ["Wegen der Verspätung der Lieferung musste das Team den Reparaturbeginn trotz der bereits vorhandenen Werkzeuge verschieben.","Trotz der bereits vorhandenen Werkzeuge musste das Team wegen der Verspätung der Lieferung den Reparaturbeginn verschieben."],
    ["Weil sich die Lieferung verspätete, musste das Team später mit der Reparatur beginnen, obwohl die Werkzeuge schon bereitlagen.","Obwohl die Werkzeuge schon bereitlagen, musste das Team später mit der Reparatur beginnen, weil sich die Lieferung verspätete."],
    "Verspätung und Reparaturbeginn fassen die Vorgänge nominal zusammen; trotz verbindet den Gegengrund der vorhandenen Werkzeuge.","Verspätete, beginnen und bereitlagen beschreiben die Vorgänge verbal; musste und die spätere Zeit bleiben erhalten.");
  return Object.freeze({modes,levels,pairs});
}
