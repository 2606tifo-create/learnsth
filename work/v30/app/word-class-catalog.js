function createWordClassCatalog() {
  const categories=Object.freeze({preposition:"Präpositionen",article:"Artikel",pronoun:"Pronomen",attributive:"Adjektivattribute"});
  const sentences=[];
  function add(category,rows){rows.forEach(([before,word,after,explanation],index)=>sentences.push({id:"word-class-sentence-"+category+"-"+(index+1),category,before,word,after,explanation}));}
  add("preposition",[
    ["Das Geschenk ist ","für"," dich.","Für verbindet das Geschenk mit seiner Empfängerin oder seinem Empfänger."],
    ["Ich fahre ","mit"," dem Bus.","Mit leitet hier die Angabe zum Verkehrsmittel ein."],
    ["Wir warten ","bei"," der Haltestelle.","Bei beschreibt hier einen Ort und steht vor der Nomengruppe der Haltestelle."],
    ["Er geht ","ohne"," seine Tasche.","Ohne drückt aus, dass die Tasche nicht dabei ist."],
    ["Das Wasser kommt ","aus"," der Flasche.","Aus gibt hier die Herkunft des Wassers an."],
    ["Wir fahren ","nach"," Wien.","Nach leitet hier die Richtung zu einem Ort ein."],
    ["Sie stimmt ","gegen"," den Vorschlag.","Gegen drückt hier eine ablehnende Beziehung zum Vorschlag aus."],
    ["Wir bleiben ","wegen"," des Regens daheim.","Wegen leitet die Angabe zum Grund ein."],
    ["Sie kommt ","trotz"," des Schnees.","Trotz nennt einen Umstand, der sie nicht vom Kommen abhält."],
    ["Die Katze liegt ","unter"," dem Tisch.","Unter beschreibt die räumliche Lage der Katze zum Tisch."],
    ["Der Stuhl steht ","neben"," dem Regal.","Neben beschreibt die räumliche Beziehung zwischen Stuhl und Regal."],
    ["Der Ball liegt ","zwischen"," zwei Kisten.","Zwischen beschreibt hier einen Ort im Verhältnis zu zwei Kisten."]
  ]);
  add("article",[
    ["Ich sehe ","den"," Vogel am Fenster.","Den begleitet hier das Nomen Vogel. Es ist ein bestimmter Artikel im Akkusativ."],
    ["Lina liest ","ein"," Buch.","Ein führt hier das Nomen Buch als unbestimmter Artikel ein."],
    ["Wir füttern ","die"," Enten am Teich.","Die begleitet das Nomen Enten als bestimmter Artikel im Plural."],
    ["Ben hilft ","dem"," Kind beim Aufräumen.","Dem begleitet das Nomen Kind als bestimmter Artikel im Dativ."],
    ["Mira öffnet ","eine"," Tasche.","Eine begleitet das Nomen Tasche als unbestimmter Artikel."],
    ["Wir zeichnen ","einen"," Baum.","Einen begleitet das Nomen Baum als unbestimmter Artikel im Akkusativ."],
    ["Ich beobachte den Himmel mit ","einem"," Fernrohr.","Einem begleitet das Nomen Fernrohr als unbestimmter Artikel im Dativ."],
    ["Die Stimme ","einer"," Sängerin erklingt.","Einer begleitet das Nomen Sängerin als unbestimmter Artikel im Genitiv."],
    ["Die Farbe ","eines"," Blattes verändert sich.","Eines begleitet das Nomen Blattes als unbestimmter Artikel im Genitiv."],
    ["Ich packe ","das"," Geschenk ein.","Das begleitet das Nomen Geschenk als bestimmter Artikel."],
    ["Hier liegt ","der"," Schlüssel.","Der begleitet hier das Nomen Schlüssel als bestimmter Artikel."],
    ["Das Dach ","des"," Hauses ist rot.","Des begleitet das Nomen Hauses als bestimmter Artikel im Genitiv."]
  ]);
  add("pronoun",[
    ["","Ich"," male ein Bild.","Ich ist ein Personalpronomen und bezeichnet die sprechende Person."],
    ["","Du"," kennst den Weg.","Du ist ein Personalpronomen für die angesprochene Person."],
    ["Lena ist müde. ","Sie"," geht nach Hause.","Sie ersetzt hier den Namen Lena und ist ein Personalpronomen."],
    ["Tim kommt später. ","Er"," fährt noch mit dem Bus.","Er ersetzt hier den Namen Tim und ist ein Personalpronomen."],
    ["Das Kind lacht. ","Es"," freut sich.","Es nimmt die Nomengruppe das Kind wieder auf."],
    ["","Wir"," sammeln die Hefte ein.","Wir ist ein Personalpronomen für eine Gruppe mit der sprechenden Person."],
    ["","Ihr"," dürft nun anfangen.","Ihr ist hier ein Personalpronomen für mehrere angesprochene Personen."],
    ["Die Lehrerin ruft ","mich"," nach vorn.","Mich ist die Akkusativform des Personalpronomens ich."],
    ["Ich kann ","dich"," gut hören.","Dich ist die Akkusativform des Personalpronomens du."],
    ["Ich gebe ","ihm"," das Buch.","Ihm ist eine Dativform eines Personalpronomens und steht hier für eine Person."],
    ["Der Ausflug gefällt ","uns"," sehr.","Uns ist hier die Dativform des Personalpronomens wir."],
    ["","Mein"," Bruder spielt Gitarre.","Mein begleitet das Nomen Bruder. In dieser Übung heißt diese begleitende Form schulisch Possessivpronomen."],
    ["Welchen Korb möchtest du? ","Den"," nehmen wir.","Den steht hier anstelle der Nomengruppe den Korb: ein Demonstrativpronomen."],
    ["Der Vogel, ","den"," ich sehe, sitzt am Fenster.","Den leitet hier einen Relativsatz ein und bezieht sich auf den Vogel: ein Relativpronomen."]
  ]);
  add("attributive",[
    ["Der ","rote"," Ball rollt.","Rote beschreibt hier das Nomen Ball näher und ist ein Adjektivattribut."],
    ["Die ","kleine"," Katze schläft.","Kleine gehört hier zum Nomen Katze und beschreibt es näher."],
    ["Ein ","hoher"," Turm steht am Fluss.","Hoher steht beim Nomen Turm und ist ein Adjektivattribut."],
    ["Wir besuchen das ","alte"," Schloss.","Alte beschreibt hier das Nomen Schloss als Adjektivattribut."],
    ["Die ","warme"," Suppe schmeckt gut.","Warme gehört zum Nomen Suppe und beschreibt dessen Eigenschaft."],
    ["Ich höre die ","lauten"," Trommeln.","Lauten steht hier beim Nomen Trommeln und ist ein Adjektivattribut."],
    ["Die ","blauen"," Schuhe sind neu.","Blauen beschreibt das Nomen Schuhe. Neu steht dagegen beim Verb und ist hier kein Attribut."],
    ["Das ","schnelle"," Rad rollt bergab.","Schnelle gehört zum Nomen Rad. Es beschreibt nicht die Tätigkeit rollen."],
    ["Wir lesen ein ","spannendes"," Buch.","Spannendes beschreibt hier das Nomen Buch näher."],
    ["Ich esse einen ","frischen"," Apfel.","Frischen ist ein Adjektivattribut beim Nomen Apfel."],
    ["Sie trägt einen ","silbernen"," Ring.","Silbernen beschreibt hier das Nomen Ring als Adjektivattribut."],
    ["Ben kauft ein ","neues"," Heft.","Neues gehört hier zum Nomen Heft und beschreibt es näher."]
  ]);
  const words=[];
  function isolated(category,list,explanation){list.forEach((word,index)=>words.push({id:"word-class-word-"+category+"-"+(index+1),category,word,before:"",after:"",explanation:typeof explanation==="function"?explanation(word):explanation}));}
  isolated("preposition",["für","mit","bei","ohne","aus","nach","gegen","wegen","trotz","unter","neben","zwischen"],word=>word+" ist eine Präposition. Sie verbindet Wörter, zum Beispiel in einer Orts-, Richtungs- oder Beziehungsangabe.");
  isolated("article",["ein"],"Ein gehört im hier gemeinten unbetonten Grundgebrauch zu den unbestimmten Artikeln, etwa in ein Buch. Zahlwörter sind nicht Teil dieser Auswahl.");
  isolated("pronoun",["ich","du","er","sie","es","wir","ihr","mich","dich","ihn","ihm","uns","euch","jemand","niemand"],word=>word+" gehört zu den Pronomen. Es kann für eine Person oder eine entsprechende Nomengruppe stehen.");
  return Object.freeze({categories,sentences,words});
}
