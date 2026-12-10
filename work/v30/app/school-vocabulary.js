    const rawGroups = [
      {
        id: "g1-unit-1", grade: 1, kicker: "Unit 1 · A + B", title: "My new school",
        rows: [
          ["(in the) playground", "(auf dem) Schulhof, (auf dem) Spielplatz", "g1-unit-1-0"], ["at school", "in der Schule", "g1-unit-1-1"], ["Hi. / Hello.", "Hallo.", "g1-unit-1-2"], ["What is your name?", "Wie heißt du?", "g1-unit-1-3"],
          ["I am … / My name is …", "Ich bin … (Name). / Mein Name ist … / Ich heiße …", "g1-unit-1-4"], ["How old are you?", "Wie alt bist du?", "g1-unit-1-5"], ["I am … (years old).", "Ich bin … (Jahre alt).", "g1-unit-1-6"],
          ["I am in year … (5).", "Ich bin in der … (5.) Klasse.", "g1-unit-1-7"], ["This is …", "Das ist …", "g1-unit-1-8"], ["Nice to meet you.", "Schön, dich kennenzulernen.", "g1-unit-1-9"], ["Where are you from?", "Woher bist / kommst du?", "g1-unit-1-10"],
          ["I am from …", "Ich bin / komme aus …", "g1-unit-1-11"], ["She is new here.", "Sie ist neu hier.", "g1-unit-1-12"], ["and", "und", "g1-unit-1-13"], ["brother", "Bruder", "g1-unit-1-14"], ["sister", "Schwester", "g1-unit-1-15"], ["same", "gleicher, gleiche, gleiches", "g1-unit-1-16"],
          ["in the same class", "in der gleichen Klasse", "g1-unit-1-17"], ["teacher", "Lehrer:in", "g1-unit-1-18"], ["friendly", "freundlich", "g1-unit-1-19"], ["new", "neu", "g1-unit-1-20"], ["mobile phone", "Handy, Mobiltelefon", "g1-unit-1-21"], ["Thanks. / Thank you.", "Danke(schön).", "g1-unit-1-22"],
          ["(a) text message (from … to …)", "(eine) Textnachricht / SMS (von … an …)", "g1-unit-1-23"], ["Where are you?", "Wo bist du?", "g1-unit-1-24"], ["my best friend", "mein bester Freund, meine beste Freundin", "g1-unit-1-25"], ["See you soon.", "Bis bald.", "g1-unit-1-26"], ["It’s magic!", "Es ist Magie / Zauberei!", "g1-unit-1-27"], ["broomstick", "Besen(stiel)", "g1-unit-1-28"],
          ["Mr (Fontana)", "Herr (Fontana)", "g1-unit-1-29"], ["Mrs (Bucket)", "Frau (Bucket)", "g1-unit-1-30"], ["Europe", "Europa", "g1-unit-1-31"], ["European", "Europäer:in, europäisch", "g1-unit-1-32"], ["Austria", "Österreich", "g1-unit-1-33"], ["Austrian", "Österreicher:in, österreichisch", "g1-unit-1-34"],
          ["England", "England", "g1-unit-1-35"], ["English", "Engländer:in, englisch", "g1-unit-1-36"], ["the USA (United States of America)", "USA (Vereinigte Staaten von Amerika)", "g1-unit-1-37"], ["American", "Amerikaner:in, amerikanisch", "g1-unit-1-38"], ["Germany", "Deutschland", "g1-unit-1-39"], ["German", "Deutsche:r, deutsch", "g1-unit-1-40"],
          ["Serbia", "Serbien", "g1-unit-1-41"], ["Serbian", "Serbe / Serbin, serbisch", "g1-unit-1-42"], ["Turkey", "Türkei", "g1-unit-1-43"], ["Turkish", "Türke / Türkin, türkisch", "g1-unit-1-44"], ["Italy", "Italien", "g1-unit-1-45"], ["Italian", "Italiener:in, italienisch", "g1-unit-1-46"], ["to come", "kommen", "g1-unit-1-47"], ["to spell", "buchstabieren", "g1-unit-1-48"]
        ]
      },
      {
        id: "g1-unit-1-pages", grade: 1, kicker: "Zusatzthema · Unit 1", title: "A new class",
        rows: [
          ["(very) hungry", "(sehr) hungrig", "g1-unit-1-pages-0"], ["Look, this is …!", "Schau, das ist …!", "g1-unit-1-pages-1"], ["We are lucky.", "Wir haben Glück.", "g1-unit-1-pages-2"], ["(I am) sorry.", "Es tut mir leid.", "g1-unit-1-pages-3"], ["Well, …", "Nun ja, … / Tja, …", "g1-unit-1-pages-4"], ["You are right.", "Du hast Recht.", "g1-unit-1-pages-5"]
        ]
      },
      {
        id: "g1-unit-2", grade: 1, kicker: "Unit 2 · A + B", title: "My school things",
        rows: [
          ["What colour is / are …?", "Welche Farbe hat / haben …?", "g1-unit-2-0"], ["(my) favourite (colour)", "(meine) Lieblings(farbe)", "g1-unit-2-1"], ["to like", "mögen", "g1-unit-2-2"], ["to love", "lieben", "g1-unit-2-3"], ["to hate", "hassen", "g1-unit-2-4"], ["to need", "brauchen", "g1-unit-2-5"],
          ["bottle", "Flasche", "g1-unit-2-6"], ["thing", "Ding, Sache", "g1-unit-2-7"], ["school things", "Schulsachen", "g1-unit-2-8"], ["school bag", "Schultasche", "g1-unit-2-9"], ["cap", "Kappe", "g1-unit-2-10"], ["poster", "Poster, Plakat", "g1-unit-2-11"], ["scarf", "Schal", "g1-unit-2-12"], ["scooter", "Scooter, Roller", "g1-unit-2-13"], ["skateboard", "Skateboard", "g1-unit-2-14"],
          ["pink", "rosa", "g1-unit-2-15"], ["(light) blue", "(hell)blau", "g1-unit-2-16"], ["brown", "braun", "g1-unit-2-17"], ["black", "schwarz", "g1-unit-2-18"], ["red", "rot", "g1-unit-2-19"], ["orange", "orange", "g1-unit-2-20"], ["yellow", "gelb", "g1-unit-2-21"], ["green", "grün", "g1-unit-2-22"], ["(dark) blue", "(dunkel)blau", "g1-unit-2-23"], ["purple", "lila, violett", "g1-unit-2-24"], ["white", "weiß", "g1-unit-2-25"], ["grey", "grau", "g1-unit-2-26"],
          ["numbers", "Zahlen", "g1-unit-2-27"], ["zero", "null", "g1-unit-2-28"], ["one", "eins", "g1-unit-2-29"], ["two", "zwei", "g1-unit-2-30"], ["three", "drei", "g1-unit-2-31"], ["four", "vier", "g1-unit-2-32"], ["five", "fünf", "g1-unit-2-33"], ["six", "sechs", "g1-unit-2-34"], ["seven", "sieben", "g1-unit-2-35"], ["eight", "acht", "g1-unit-2-36"], ["nine", "neun", "g1-unit-2-37"], ["ten", "zehn", "g1-unit-2-38"],
          ["eleven", "elf", "g1-unit-2-39"], ["twelve", "zwölf", "g1-unit-2-40"], ["thirteen", "dreizehn", "g1-unit-2-41"], ["fourteen", "vierzehn", "g1-unit-2-42"], ["fifteen", "fünfzehn", "g1-unit-2-43"], ["sixteen", "sechzehn", "g1-unit-2-44"], ["seventeen", "siebzehn", "g1-unit-2-45"], ["eighteen", "achtzehn", "g1-unit-2-46"], ["nineteen", "neunzehn", "g1-unit-2-47"], ["twenty", "zwanzig", "g1-unit-2-48"], ["twenty-one", "einundzwanzig", "g1-unit-2-49"], ["thirty", "dreißig", "g1-unit-2-50"], ["forty", "vierzig", "g1-unit-2-51"], ["fifty", "fünfzig", "g1-unit-2-52"], ["sixty", "sechzig", "g1-unit-2-53"], ["seventy", "siebzig", "g1-unit-2-54"], ["eighty", "achtzig", "g1-unit-2-55"], ["ninety", "neunzig", "g1-unit-2-56"], ["one hundred", "einhundert", "g1-unit-2-57"], ["one hundred and one", "einhunderteins", "g1-unit-2-58"],
          ["How many … are there?", "Wie viele … sind da / gibt es?", "g1-unit-2-59"], ["There is …", "Da ist …", "g1-unit-2-60"], ["There are …", "Da sind … / Es gibt …", "g1-unit-2-61"], ["paintbox (with watercolours)", "Malkasten (mit Wasserfarben)", "g1-unit-2-62"], ["paintbrush, brush", "Pinsel", "g1-unit-2-63"], ["pen", "Stift, Füller, Feder", "g1-unit-2-64"], ["pencil", "Bleistift", "g1-unit-2-65"], ["pencil case", "Federpennal", "g1-unit-2-66"],
          ["coloured pencil(s)", "Farbstift(e)", "g1-unit-2-67"], ["glue stick", "Kleber", "g1-unit-2-68"], ["ruler", "Lineal", "g1-unit-2-69"], ["rubber", "Radiergummi", "g1-unit-2-70"], ["folder", "Mappe", "g1-unit-2-71"], ["exercise book", "Heft", "g1-unit-2-72"], ["felt pen (or: felt-tip)", "Filzstift", "g1-unit-2-73"], ["highlighter", "Textmarker", "g1-unit-2-74"], ["sharpener", "Spitzer", "g1-unit-2-75"], ["(a pair of) scissors", "(eine) Schere", "g1-unit-2-76"], ["lunch box", "Jausenbox", "g1-unit-2-77"]
        ]
      },
      {
        id: "g1-unit-2-pages", grade: 1, kicker: "Zusatzthema · Unit 2", title: "It’s magic",
        rows: [
          ["at home", "zu Hause", "g1-unit-2-pages-0"], ["for me / you", "für mich / dich", "g1-unit-2-pages-1"], ["game", "Spiel", "g1-unit-2-pages-2"], ["I spy with my little eye (something green / blue / yellow / red / …)", "Ich sehe was, das du nicht siehst (und das ist grün / blau / gelb / rot / …)", "g1-unit-2-pages-3"],
          ["difficult", "schwierig", "g1-unit-2-pages-4"], ["easy", "einfach", "g1-unit-2-pages-5"], ["animal", "Tier", "g1-unit-2-pages-6"], ["funny", "komisch, seltsam; lustig", "g1-unit-2-pages-7"]
        ]
      },
      {
        id: "g1-unit-3", grade: 1, kicker: "Unit 3 · A + B", title: "My feelings",
        rows: [
          ["feelings", "Gefühle", "g1-unit-3-0"], ["to feel", "sich fühlen", "g1-unit-3-1"], ["How do you feel?", "Wie fühlst du dich?", "g1-unit-3-2"], ["I am cold.", "Mir ist kalt.", "g1-unit-3-3"], ["We are hot.", "Uns ist heiß.", "g1-unit-3-4"], ["happy", "glücklich", "g1-unit-3-5"], ["unhappy", "unglücklich", "g1-unit-3-6"], ["sad", "traurig", "g1-unit-3-7"], ["good", "gut", "g1-unit-3-8"], ["bad", "schlecht", "g1-unit-3-9"],
          ["to be afraid (of …)", "Angst haben (vor …)", "g1-unit-3-10"], ["tired", "müde", "g1-unit-3-11"], ["proud (of …)", "stolz (auf …)", "g1-unit-3-12"], ["angry (with …)", "verärgert (über …)", "g1-unit-3-13"], ["I am angry with …", "Ich ärgere mich über …", "g1-unit-3-14"], ["bored", "gelangweilt", "g1-unit-3-15"], ["thirsty", "durstig", "g1-unit-3-16"],
          ["so (happy / cold / …)", "so (glücklich / kalt / …)", "g1-unit-3-17"], ["very (excited / scared / …)", "sehr (aufgeregt / verängstigt / …)", "g1-unit-3-18"], ["when", "wenn", "g1-unit-3-19"], ["beautiful", "schön", "g1-unit-3-20"], ["pet", "Haustier", "g1-unit-3-21"], ["to play", "spielen", "g1-unit-3-22"], ["Let’s play with it!", "Lass(t) uns damit spielen!", "g1-unit-3-23"], ["can", "können", "g1-unit-3-24"],
          ["my favourite animal", "mein Lieblingstier", "g1-unit-3-25"], ["tiger", "Tiger", "g1-unit-3-26"], ["lion", "Löwe", "g1-unit-3-27"], ["snake", "Schlange", "g1-unit-3-28"], ["bird", "Vogel", "g1-unit-3-29"], ["butterfly", "Schmetterling", "g1-unit-3-30"], ["bat", "Fledermaus", "g1-unit-3-31"], ["spider", "Spinne", "g1-unit-3-32"], ["hippo", "Nilpferd", "g1-unit-3-33"], ["monkey", "Affe", "g1-unit-3-34"], ["penguin", "Pinguin", "g1-unit-3-35"],
          ["little", "klein", "g1-unit-3-36"], ["big", "groß", "g1-unit-3-37"], ["(in the) forest", "(im) Wald", "g1-unit-3-38"], ["I have got …", "Ich habe …", "g1-unit-3-39"], ["He / She / It has got …", "Er / Sie / Es hat …", "g1-unit-3-40"], ["to ask", "fragen", "g1-unit-3-41"], ["to say", "sagen", "g1-unit-3-42"], ["dinner", "Abendessen", "g1-unit-3-43"], ["breakfast", "Frühstück", "g1-unit-3-44"],
          ["a lot of / lots of (new friends)", "viele (neue Freund:innen)", "g1-unit-3-45"], ["but", "aber", "g1-unit-3-46"], ["because", "weil", "g1-unit-3-47"], ["so", "deshalb", "g1-unit-3-48"]
        ]
      },
      {
        id: "g1-unit-3-pages", grade: 1, kicker: "Zusatzthema · Unit 3", title: "No school",
        rows: [
          ["(in the) garden", "(im) Garten", "g1-unit-3-pages-0"], ["Can we have …, please?", "Können wir bitte … haben?", "g1-unit-3-pages-1"], ["water", "Wasser", "g1-unit-3-pages-2"], ["child", "Kind", "g1-unit-3-pages-3"], ["children (pl.)", "Kinder", "g1-unit-3-pages-4"], ["Have a drink.", "Trink(t) etwas.", "g1-unit-3-pages-5"], ["Have a snack.", "Iss / Esst eine Kleinigkeit.", "g1-unit-3-pages-6"], ["Help!", "Hilfe!", "g1-unit-3-pages-7"], ["to shout for help", "um Hilfe rufen", "g1-unit-3-pages-8"]
        ]
      },
      {
        id: "g1-unit-4", grade: 1, kicker: "Unit 4 · A + B", title: "My body",
        rows: [
          ["body", "Körper", "g1-unit-4-0"], ["body parts", "Körperteile", "g1-unit-4-1"], ["head", "Kopf", "g1-unit-4-2"], ["ear(s)", "Ohr(en)", "g1-unit-4-3"], ["face", "Gesicht", "g1-unit-4-4"], ["eye(s)", "Auge(n)", "g1-unit-4-5"], ["nose", "Nase", "g1-unit-4-6"], ["mouth", "Mund", "g1-unit-4-7"], ["tongue", "Zunge", "g1-unit-4-8"], ["tooth", "Zahn", "g1-unit-4-9"], ["teeth", "Zähne", "g1-unit-4-10"],
          ["neck", "Hals", "g1-unit-4-11"], ["back", "Rücken", "g1-unit-4-12"], ["belly", "Bauch", "g1-unit-4-13"], ["arm", "Arm", "g1-unit-4-14"], ["hand", "Hand", "g1-unit-4-15"], ["finger(s)", "Finger (Einzahl und Mehrzahl)", "g1-unit-4-16"], ["thumb", "Daumen", "g1-unit-4-17"], ["leg", "Bein", "g1-unit-4-18"], ["knee", "Knie", "g1-unit-4-19"], ["foot", "Fuß", "g1-unit-4-20"], ["feet", "Füße", "g1-unit-4-21"], ["toe(s)", "Zehe(n)", "g1-unit-4-22"], ["hair", "Haar(e)", "g1-unit-4-23"],
          ["left", "linke:r/s", "g1-unit-4-24"], ["right", "rechte:r/s", "g1-unit-4-25"], ["small", "klein", "g1-unit-4-26"], ["short", "kurz", "g1-unit-4-27"], ["long", "lang", "g1-unit-4-28"], ["to look like", "aussehen", "g1-unit-4-29"], ["What do they look like?", "Wie sehen sie aus?", "g1-unit-4-30"], ["with", "mit", "g1-unit-4-31"], ["with your hand / finger / …", "mit deiner Hand / deinem Finger / …", "g1-unit-4-32"], ["to touch", "berühren", "g1-unit-4-33"], ["to close", "schließen", "g1-unit-4-34"], ["to open", "öffnen", "g1-unit-4-35"],
          ["to stand (on one leg / your toes)", "(auf einem Bein / deinen Zehenspitzen) stehen", "g1-unit-4-36"], ["to clap (your hands)", "(in deine Hände) klatschen", "g1-unit-4-37"], ["to stamp (your feet)", "(mit deinen Füßen) stampfen", "g1-unit-4-38"], ["to look", "schauen", "g1-unit-4-39"]
        ]
      },
      {
        id: "g1-unit-4-pages", grade: 1, kicker: "Zusatzthema · Unit 4", title: "The Monster body shop",
        rows: [
          ["to have no time", "keine Zeit haben", "g1-unit-4-pages-0"], ["shop", "Geschäft, Laden", "g1-unit-4-pages-1"], ["to go shopping", "einkaufen gehen", "g1-unit-4-pages-2"], ["to buy", "kaufen", "g1-unit-4-pages-3"], ["(It is) perfect (for …)", "(Es ist / passt) perfekt (für …)", "g1-unit-4-pages-4"], ["Welcome to …", "Willkommen bei / in …", "g1-unit-4-pages-5"]
        ]
      },
      {
        id: "g1-unit-5", grade: 1, kicker: "Unit 5 · A + B", title: "My clothes",
        rows: [
          ["clothes", "Kleider, Kleidung", "g1-unit-5-0"], ["to wear (clothes)", "(Kleidung) tragen", "g1-unit-5-1"], ["school uniform", "Schuluniform", "g1-unit-5-2"], ["trousers (pl.)", "Hose", "g1-unit-5-3"], ["shirt", "Hemd", "g1-unit-5-4"], ["blouse", "Bluse", "g1-unit-5-5"], ["pullover", "Pullover", "g1-unit-5-6"], ["tie", "Krawatte", "g1-unit-5-7"], ["shoe(s)", "Schuh(e)", "g1-unit-5-8"], ["boot(s)", "Stiefel", "g1-unit-5-9"], ["trainers", "Turnschuhe", "g1-unit-5-10"], ["sandals", "Sandalen", "g1-unit-5-11"], ["hat", "Hut", "g1-unit-5-12"], ["dress", "Kleid", "g1-unit-5-13"], ["leggings", "Leggings", "g1-unit-5-14"], ["striped", "gestreift", "g1-unit-5-15"], ["sock(s)", "Socke(n)", "g1-unit-5-16"], ["(a pair of) jeans", "(eine) Jeans(hose)", "g1-unit-5-17"], ["T-shirt", "T-Shirt", "g1-unit-5-18"], ["skirt", "Rock", "g1-unit-5-19"], ["jacket", "Jacke", "g1-unit-5-20"],
          ["to go out", "ausgehen", "g1-unit-5-21"], ["to meet my / our friends", "meine / unsere Freund:innen treffen", "g1-unit-5-22"], ["How often …?", "Wie oft …?", "g1-unit-5-23"], ["always", "immer", "g1-unit-5-24"], ["never", "nie", "g1-unit-5-25"], ["often", "oft", "g1-unit-5-26"], ["sometimes", "manchmal", "g1-unit-5-27"], ["usually", "normalerweise, üblicherweise", "g1-unit-5-28"], ["who", "wer", "g1-unit-5-29"],
          ["too (small / big / short / long / …)", "zu (klein / groß / kurz / lang / …)", "g1-unit-5-30"], ["cheap", "billig", "g1-unit-5-31"], ["really (cheap / expensive / …)", "wirklich (billig / teuer / …)", "g1-unit-5-32"], ["to buy online", "online kaufen", "g1-unit-5-33"], ["to give up", "aufgeben", "g1-unit-5-34"], ["right", "richtig", "g1-unit-5-35"], ["wrong", "falsch", "g1-unit-5-36"], ["good clothes", "gute Kleidung", "g1-unit-5-37"], ["better clothes", "bessere Kleidung", "g1-unit-5-38"], ["the best clothes", "die beste Kleidung", "g1-unit-5-39"], ["to know", "kennen, wissen", "g1-unit-5-40"], ["to look for", "suchen", "g1-unit-5-41"], ["sunglasses (pl.)", "Sonnenbrille", "g1-unit-5-42"]
        ]
      },
      {
        id: "g1-unit-5-pages", grade: 1, kicker: "Zusatzthema · Unit 5", title: "Aunt Mabel’s wedding",
        rows: [
          ["wedding", "Hochzeit", "g1-unit-5-pages-0"], ["What about …? / How about …?", "Wie wär’s mit …?", "g1-unit-5-pages-1"], ["to sell", "verkaufen", "g1-unit-5-pages-2"], ["mall", "Einkaufszentrum", "g1-unit-5-pages-3"], ["different", "anders, verschieden", "g1-unit-5-pages-4"]
        ]
      },
      {
        id: "g1-unit-6", grade: 1, kicker: "Unit 6 · A + B", title: "My friends",
        rows: [
          ["to call (someone)", "jemanden nennen", "g1-unit-6-0"], ["everybody", "jede:r", "g1-unit-6-1"], ["to come to the party", "zur Party kommen", "g1-unit-6-2"], ["to have a party", "eine Party machen / feiern", "g1-unit-6-3"], ["at the party", "auf der Party", "g1-unit-6-4"], ["amazing", "toll, erstaunlich", "g1-unit-6-5"], ["great", "großartig", "g1-unit-6-6"], ["Yes, of course.", "Ja, natürlich. Ja, sicher.", "g1-unit-6-7"],
          ["to play the guitar", "Gitarre spielen", "g1-unit-6-8"], ["to play the piano", "Klavier spielen", "g1-unit-6-9"], ["to play the drums", "Schlagzeug spielen", "g1-unit-6-10"], ["to play an instrument", "ein Instrument spielen", "g1-unit-6-11"], ["to play basketball", "Basketball spielen", "g1-unit-6-12"], ["to dance", "tanzen", "g1-unit-6-13"], ["to sing", "singen", "g1-unit-6-14"], ["today", "heute", "g1-unit-6-15"], ["tomorrow", "morgen", "g1-unit-6-16"], ["See you tomorrow.", "Bis morgen.", "g1-unit-6-17"], ["parrot", "Papagei", "g1-unit-6-18"], ["I don’t know.", "Ich weiß nicht.", "g1-unit-6-19"], ["birthday", "Geburtstag", "g1-unit-6-20"],
          ["to eat (an) ice cream", "(ein) Eis essen", "g1-unit-6-21"], ["to make popcorn / sandwiches", "Popcorn / Sandwiches machen", "g1-unit-6-22"], ["to be the best", "der / die / das Beste sein", "g1-unit-6-23"], ["to ride a skateboard", "Skateboard fahren", "g1-unit-6-24"], ["to ride a unicycle", "Einrad fahren", "g1-unit-6-25"]
        ]
      },
      {
        id: "g1-unit-6-pages", grade: 1, kicker: "Zusatzthema · Unit 6", title: "A new unicycle",
        rows: [
          ["(to ride a) bicycle / bike", "(mit einem) Fahrrad (fahren)", "g1-unit-6-pages-0"], ["helmet", "Helm", "g1-unit-6-pages-1"], ["expensive", "teuer", "g1-unit-6-pages-2"], ["cheap", "billig", "g1-unit-6-pages-3"], ["dangerous", "gefährlich", "g1-unit-6-pages-4"], ["(next) week", "(nächste) Woche", "g1-unit-6-pages-5"], ["later", "später", "g1-unit-6-pages-6"], ["Happy birthday!", "Alles Gute zum Geburtstag!", "g1-unit-6-pages-7"], ["birthday present", "Geburtstagsgeschenk", "g1-unit-6-pages-8"], ["son", "Sohn", "g1-unit-6-pages-9"]
        ]
      },
      {
        id: "g1-unit-7", grade: 1, kicker: "Unit 7 · A + B", title: "My family",
        rows: [
          ["family", "Familie", "g1-unit-7-0"], ["mother / mum", "Mutter / Mama", "g1-unit-7-1"], ["father / dad", "Vater / Papa", "g1-unit-7-2"], ["parents", "Eltern", "g1-unit-7-3"], ["son", "Sohn", "g1-unit-7-4"], ["daughter", "Tochter", "g1-unit-7-5"], ["baby / babies", "Baby / Babys", "g1-unit-7-6"], ["grandmother / granny / grannie", "Großmutter / Oma", "g1-unit-7-7"], ["grandfather / granddad", "Großvater / Opa", "g1-unit-7-8"], ["grandparents", "Großeltern", "g1-unit-7-9"], ["aunt", "Tante", "g1-unit-7-10"], ["uncle", "Onkel", "g1-unit-7-11"], ["cousin", "Cousin, Cousine", "g1-unit-7-12"], ["crazy", "verrückt", "g1-unit-7-13"], ["to live", "leben, wohnen", "g1-unit-7-14"], ["holidays", "Ferien", "g1-unit-7-15"], ["to be on holiday", "auf Urlaub sein", "g1-unit-7-16"], ["very much", "sehr viel, sehr gern", "g1-unit-7-17"], ["to stay with …", "bei … bleiben, mit … Zeit verbringen", "g1-unit-7-18"],
          ["How …?", "Wie …?", "g1-unit-7-19"], ["How many (people) …?", "Wie viele (Leute) …?", "g1-unit-7-20"], ["What …?", "Was …?", "g1-unit-7-21"], ["When …?", "Wann …?", "g1-unit-7-22"], ["Where …?", "Wo …?", "g1-unit-7-23"], ["Who …?", "Wer …?", "g1-unit-7-24"], ["Why …?", "Warum …?", "g1-unit-7-25"],
          ["pet", "Haustier", "g1-unit-7-26"], ["pet shop", "Tierhandlung", "g1-unit-7-27"], ["How much is it?", "Wie viel kostet es?", "g1-unit-7-28"], ["It is £ … (= … pounds).", "Es kostet … Pfund.", "g1-unit-7-29"], ["fish", "Fisch(e)", "g1-unit-7-30"], ["to feed the cat", "(die Katze) füttern", "g1-unit-7-31"], ["cat food", "Katzenfutter", "g1-unit-7-32"], ["I want …", "Ich möchte …", "g1-unit-7-33"], ["I don’t want …", "Ich möchte nicht …", "g1-unit-7-34"], ["mouse / mice", "Maus / Mäuse", "g1-unit-7-35"], ["parrot", "Papagei", "g1-unit-7-36"], ["to speak", "sprechen", "g1-unit-7-37"], ["(a sweet) rabbit", "(ein süßes) Kaninchen", "g1-unit-7-38"], ["guinea pig", "Meerschweinchen", "g1-unit-7-39"], ["allergic to", "allergisch gegen", "g1-unit-7-40"], ["boring / bored", "langweilig / gelangweilt", "g1-unit-7-41"], ["cage", "Käfig", "g1-unit-7-42"], ["basket", "Korb", "g1-unit-7-43"], ["to sit (on a stand)", "(auf einem Ständer) sitzen", "g1-unit-7-44"]
        ]
      },
      {
        id: "g1-unit-7-pages", grade: 1, kicker: "Zusatzthema · Unit 7", title: "A questionnaire about dogs",
        rows: [
          ["to have a lot of time", "viel Zeit haben", "g1-unit-7-pages-0"], ["to live in a house / flat", "in einem Haus / einer Wohnung wohnen / leben", "g1-unit-7-pages-1"], ["to play outside", "draußen spielen", "g1-unit-7-pages-2"], ["to learn (tricks)", "(Tricks) lernen", "g1-unit-7-pages-3"], ["pretty", "hübsch", "g1-unit-7-pages-4"], ["quiet", "ruhig", "g1-unit-7-pages-5"]
        ]
      },
      {
        id: "g1-unit-8", grade: 1, kicker: "Unit 8 · A + B", title: "The Broomsticks’ house",
        rows: [
          ["my home", "mein Zuhause", "g1-unit-8-0"], ["room", "Raum, Zimmer", "g1-unit-8-1"], ["(in the) kitchen", "(in der) Küche", "g1-unit-8-2"], ["dining room", "Esszimmer", "g1-unit-8-3"], ["living room", "Wohnzimmer", "g1-unit-8-4"], ["bedroom", "Schlafzimmer", "g1-unit-8-5"], ["bathroom", "Badezimmer", "g1-unit-8-6"], ["toilet", "Toilette", "g1-unit-8-7"], ["window", "Fenster", "g1-unit-8-8"], ["front door", "Haustüre", "g1-unit-8-9"], ["terrace", "Terrasse", "g1-unit-8-10"], ["roof", "Dach", "g1-unit-8-11"], ["(in the) attic", "(am) Dachboden", "g1-unit-8-12"], ["balcony", "Balkon", "g1-unit-8-13"], ["slide", "Rutsche", "g1-unit-8-14"], ["stairs", "Treppen, Stiegen", "g1-unit-8-15"], ["upstairs / downstairs", "oben / unten", "g1-unit-8-16"], ["on the left / on the right", "auf der linken Seite / auf der rechten Seite; links / rechts", "g1-unit-8-17"], ["next to", "neben", "g1-unit-8-18"], ["between … and …", "zwischen … und …", "g1-unit-8-19"], ["opposite", "gegenüber", "g1-unit-8-20"], ["behind", "hinter", "g1-unit-8-21"], ["in front of", "vor", "g1-unit-8-22"],
          ["under", "unter", "g1-unit-8-23"], ["on top of", "oben drauf, drüber", "g1-unit-8-24"], ["furniture", "Möbel", "g1-unit-8-25"], ["(in) bed", "(im) Bett", "g1-unit-8-26"], ["TV / television", "Fernseher, Fernsehgerät", "g1-unit-8-27"], ["(on the) desk", "(auf dem) Schreibtisch", "g1-unit-8-28"], ["cupboard", "Kasten, Schrank", "g1-unit-8-29"], ["chair", "Sessel, Stuhl", "g1-unit-8-30"], ["armchair", "Lehnstuhl", "g1-unit-8-31"], ["lamp", "Lampe", "g1-unit-8-32"], ["shelf / shelves", "Regal / Regale", "g1-unit-8-33"], ["mirror", "Spiegel", "g1-unit-8-34"], ["(on the) floor", "(am) Boden", "g1-unit-8-35"], ["(on the) wall", "(an der) Wand", "g1-unit-8-36"], ["(at the) table", "(bei) Tisch", "g1-unit-8-37"], ["to do my homework", "meine Hausaufgaben machen", "g1-unit-8-38"]
        ]
      },
      {
        id: "g1-unit-8-pages", grade: 1, kicker: "Zusatzthema · Unit 8", title: "A new house",
        rows: [
          ["(not) enough", "(nicht) genug", "g1-unit-8-pages-0"], ["road", "(Land-)Straße", "g1-unit-8-pages-1"], ["to hide", "sich verstecken", "g1-unit-8-pages-2"], ["to play hide and seek", "Verstecken spielen", "g1-unit-8-pages-3"], ["hiding place", "Versteck", "g1-unit-8-pages-4"], ["alone", "allein", "g1-unit-8-pages-5"], ["to look out of the window", "aus dem Fenster schauen", "g1-unit-8-pages-6"], ["bathtub", "Badewanne", "g1-unit-8-pages-7"], ["fridge", "Kühlschrank", "g1-unit-8-pages-8"]
        ]
      },
      {
        id: "g1-unit-9", grade: 1, kicker: "Unit 9 · A + B", title: "My day",
        rows: [
          ["month", "Monat", "g1-unit-9-0"], ["January", "Jänner", "g1-unit-9-1"], ["February", "Februar", "g1-unit-9-2"], ["March", "März", "g1-unit-9-3"], ["April", "April", "g1-unit-9-4"], ["May", "Mai", "g1-unit-9-5"], ["June", "Juni", "g1-unit-9-6"], ["July", "Juli", "g1-unit-9-7"], ["August", "August", "g1-unit-9-8"], ["September", "September", "g1-unit-9-9"], ["October", "Oktober", "g1-unit-9-10"], ["November", "November", "g1-unit-9-11"], ["December", "Dezember", "g1-unit-9-12"], ["calendar", "Kalender", "g1-unit-9-13"], ["letter", "Brief", "g1-unit-9-14"], ["riddle", "Rätsel", "g1-unit-9-15"], ["something", "etwas", "g1-unit-9-16"], ["to walk (towards yourself / the window)", "(auf dich selbst / das Fenster zu) gehen", "g1-unit-9-17"], ["step(s)", "Schritt(e), Stufe(n)", "g1-unit-9-18"], ["ordinal numbers", "Ordnungszahlen", "g1-unit-9-19"],
          ["1st – first", "1. – erste:r", "g1-unit-9-20"], ["2nd – second", "2. – zweite:r", "g1-unit-9-21"], ["3rd – third", "3. – dritte:r", "g1-unit-9-22"], ["4th – fourth", "4. – vierte:r", "g1-unit-9-23"], ["5th – fifth", "5. – fünfte:r", "g1-unit-9-24"], ["6th – sixth", "6. – sechste:r", "g1-unit-9-25"], ["7th – seventh", "7. – siebte:r", "g1-unit-9-26"], ["8th – eighth", "8. – achte:r", "g1-unit-9-27"], ["9th – ninth", "9. – neunte:r", "g1-unit-9-28"], ["10th – tenth", "10. – zehnte:r", "g1-unit-9-29"], ["11th – eleventh", "11. – elfte:r", "g1-unit-9-30"], ["12th – twelfth", "12. – zwölfte:r", "g1-unit-9-31"], ["13th – thirteenth", "13. – dreizehnte:r", "g1-unit-9-32"], ["14th – fourteenth", "14. – vierzehnte:r", "g1-unit-9-33"], ["15th – fifteenth", "15. – fünfzehnte:r", "g1-unit-9-34"], ["16th – sixteenth", "16. – sechzehnte:r", "g1-unit-9-35"], ["17th – seventeenth", "17. – siebzehnte:r", "g1-unit-9-36"], ["18th – eighteenth", "18. – achtzehnte:r", "g1-unit-9-37"], ["19th – nineteenth", "19. – neunzehnte:r", "g1-unit-9-38"], ["20th – twentieth", "20. – zwanzigste:r", "g1-unit-9-39"], ["21st – twenty-first", "21. – einundzwanzigste:r", "g1-unit-9-40"], ["22nd – twenty-second", "22. – zweiundzwanzigste:r", "g1-unit-9-41"], ["23rd – twenty-third", "23. – dreiundzwanzigste:r", "g1-unit-9-42"], ["24th – twenty-fourth", "24. – vierundzwanzigste:r", "g1-unit-9-43"], ["25th – twenty-fifth", "25. – fünfundzwanzigste:r", "g1-unit-9-44"], ["26th – twenty-sixth", "26. – sechsundzwanzigste:r", "g1-unit-9-45"], ["27th – twenty-seventh", "27. – siebenundzwanzigste:r", "g1-unit-9-46"], ["28th – twenty-eighth", "28. – achtundzwanzigste:r", "g1-unit-9-47"], ["29th – twenty-ninth", "29. – neunundzwanzigste:r", "g1-unit-9-48"], ["30th – thirtieth", "30. – dreißigste:r", "g1-unit-9-49"], ["40th – fortieth", "40. – vierzigste:r", "g1-unit-9-50"], ["50th – fiftieth", "50. – fünfzigste:r", "g1-unit-9-51"], ["60th – sixtieth", "60. – sechzigste:r", "g1-unit-9-52"], ["70th – seventieth", "70. – siebzigste:r", "g1-unit-9-53"], ["80th – eightieth", "80. – achtzigste:r", "g1-unit-9-54"], ["90th – ninetieth", "90. – neunzigste:r", "g1-unit-9-55"], ["100th – one-hundredth", "100. – hundertste:r", "g1-unit-9-56"], ["owl", "Eule", "g1-unit-9-57"], ["to wake up", "aufwachen", "g1-unit-9-58"], ["to get up", "aufstehen", "g1-unit-9-59"], ["note", "Notiz", "g1-unit-9-60"],
          ["daily routines", "Tagesablauf", "g1-unit-9-61"], ["to start", "starten, anfangen", "g1-unit-9-62"], ["to finish", "beenden, fertig werden", "g1-unit-9-63"], ["to go to bed", "zu Bett gehen", "g1-unit-9-64"], ["to watch TV", "fernsehen", "g1-unit-9-65"], ["to help in the house", "bei der Hausarbeit helfen", "g1-unit-9-66"], ["to go to school", "zur Schule gehen", "g1-unit-9-67"], ["to brush my teeth", "meine Zähne putzen", "g1-unit-9-68"], ["to listen to music", "Musik hören", "g1-unit-9-69"], ["to practise doing magic", "zaubern üben", "g1-unit-9-70"], ["to wait for the bus", "auf den Bus warten", "g1-unit-9-71"], ["to have breakfast / lunch / dinner", "frühstücken / mittagessen / abendessen", "g1-unit-9-72"], ["to play computer games", "Computerspiele spielen", "g1-unit-9-73"], ["to do sports", "Sport machen", "g1-unit-9-74"], ["to get dressed", "sich anziehen", "g1-unit-9-75"], ["to play with a friend", "mit einem / einer Freund:in spielen", "g1-unit-9-76"], ["to have a shower", "sich duschen", "g1-unit-9-77"], ["weekend", "Wochenende", "g1-unit-9-78"], ["weekend activities", "Wochenendaktivitäten", "g1-unit-9-79"], ["to text a friend", "einem / einer Freund:in eine Textnachricht schicken", "g1-unit-9-80"], ["before school / after school", "vor der Schule / nach der Schule", "g1-unit-9-81"], ["in the morning", "am Morgen, in der Früh", "g1-unit-9-82"], ["in the afternoon", "am Nachmittag", "g1-unit-9-83"], ["in the evening", "am Abend", "g1-unit-9-84"], ["at night", "nachts, in der Nacht", "g1-unit-9-85"]
        ]
      },
      {
        id: "g1-unit-9-pages", grade: 1, kicker: "Zusatzthema · Unit 9", title: "Let’s celebrate!",
        rows: [
          ["invitation", "Einladung", "g1-unit-9-pages-0"], ["to give him / her a present (for his / her birthday)", "ihm / ihr ein Geschenk (zum Geburtstag) geben", "g1-unit-9-pages-1"], ["to get a present", "ein Geschenk bekommen", "g1-unit-9-pages-2"], ["We don’t do that.", "Wir machen das nicht.", "g1-unit-9-pages-3"]
        ]
      },
      {
        id: "g1-unit-10", grade: 1, kicker: "Unit 10 · A + B", title: "My activities",
        rows: [
          ["activity / activities", "Aktivität(en)", "g1-unit-10-0"], ["Look, what he / she is doing.", "Schau, was er / sie macht.", "g1-unit-10-1"], ["to swim (in the lake)", "(im See) schwimmen", "g1-unit-10-2"], ["to run (in the park)", "(im Park) laufen", "g1-unit-10-3"], ["to climb the tree", "auf den Baum klettern", "g1-unit-10-4"], ["to drop (a spider / the ice cream)", "(eine Spinne / das Eis) fallen lassen", "g1-unit-10-5"], ["to listen to music / the radio", "Musik / Radio hören", "g1-unit-10-6"], ["to sit (on the blanket / bench)", "(auf der Decke / Bank) sitzen", "g1-unit-10-7"], ["to read the newspaper", "die Zeitung lesen", "g1-unit-10-8"], ["to lie (on the grass / bench)", "(im Gras / auf der Bank) liegen", "g1-unit-10-9"], ["to relax", "sich entspannen", "g1-unit-10-10"], ["to walk (on the tightrope)", "(auf dem Hochseil) gehen", "g1-unit-10-11"], ["to go for a walk", "spazieren gehen", "g1-unit-10-12"], ["to cry", "weinen", "g1-unit-10-13"], ["(in the) car / (on the) bus", "(im) Auto / (im) Bus", "g1-unit-10-14"], ["to clean (the room / house)", "(das Zimmer / Haus) putzen", "g1-unit-10-15"], ["to be cheeky", "frech sein", "g1-unit-10-16"], ["to talk to grandmother (on the phone)", "mit Großmutter (am Telefon) reden", "g1-unit-10-17"], ["to write an email to Mira", "ein E-Mail an Mira schreiben", "g1-unit-10-18"],
          ["sports day", "Sporttag", "g1-unit-10-19"], ["to play tennis / hockey / table tennis", "Tennis / Hockey / Tischtennis spielen", "g1-unit-10-20"], ["to play basketball / baseball / volleyball", "Basketball / Baseball / Volleyball spielen", "g1-unit-10-21"], ["to do yoga / judo", "Yoga / Judo machen", "g1-unit-10-22"], ["to try out / do a (new) sport", "einen (neuen) Sport ausprobieren / machen", "g1-unit-10-23"], ["mascot", "Maskottchen", "g1-unit-10-24"], ["to turn … into …", "… in … verwandeln", "g1-unit-10-25"], ["Can somebody help me, please?", "Kann mir bitte jemand helfen?", "g1-unit-10-26"], ["to be good at (tennis / …)", "gut sein in (Tennis / …)", "g1-unit-10-27"], ["to be not good at (volleyball / …) at all", "überhaupt nicht gut sein in (Volleyball / …)", "g1-unit-10-28"], ["to be bad at (hockey / …)", "schlecht sein in (Hockey / …)", "g1-unit-10-29"]
        ]
      },
      {
        id: "g1-unit-10-pages", grade: 1, kicker: "Zusatzthema · Unit 10", title: "Make everything different today!",
        rows: [
          ["normally", "normalerweise", "g1-unit-10-pages-0"], ["to make everything different", "alles anders machen", "g1-unit-10-pages-1"], ["What is different?", "Was ist anders?", "g1-unit-10-pages-2"], ["to bang on the floor (with a broomstick, for example)", "auf den Boden klopfen (z. B. mit einem Besenstiel)", "g1-unit-10-pages-3"], ["to do karate / gymnastics", "Karate / Gymnastik machen", "g1-unit-10-pages-4"]
        ]
      },
      {
        id: "g1-unit-11", grade: 1, kicker: "Unit 11 · A + B", title: "My favourite food",
        rows: [
          ["fast food", "Fast Food; wörtlich: schnelles Essen", "g1-unit-11-0"], ["pineapple and ham pizza", "Pizza Hawaii (mit Ananas und Schinken)", "g1-unit-11-1"], ["sausage", "Wurst", "g1-unit-11-2"], ["chips", "Pommes frites", "g1-unit-11-3"], ["crisps", "(Kartoffel-)Chips", "g1-unit-11-4"], ["healthy food / unhealthy food", "gesundes Essen / ungesundes Essen", "g1-unit-11-5"], ["vegetables", "Gemüse", "g1-unit-11-6"], ["salad", "Salat", "g1-unit-11-7"], ["potato(es)", "Kartoffel(n)", "g1-unit-11-8"], ["tomato(es)", "Tomate(n)", "g1-unit-11-9"], ["carrot(s)", "Karotte(n)", "g1-unit-11-10"], ["mushroom(s)", "Pilz(e)", "g1-unit-11-11"], ["broccoli", "Brokkoli", "g1-unit-11-12"], ["cucumber", "Gurke", "g1-unit-11-13"], ["peas", "Erbsen", "g1-unit-11-14"], ["meat", "Fleisch", "g1-unit-11-15"], ["chicken", "Huhn", "g1-unit-11-16"], ["pasta", "Nudeln", "g1-unit-11-17"], ["rice", "Reis", "g1-unit-11-18"], ["main dish", "Hauptspeise", "g1-unit-11-19"], ["dessert", "Nachspeise", "g1-unit-11-20"], ["fruit", "Frucht, Obst", "g1-unit-11-21"], ["fruit salad", "Obstsalat", "g1-unit-11-22"], ["strawberry / strawberries", "Erdbeere / Erdbeeren", "g1-unit-11-23"], ["grapes", "Trauben", "g1-unit-11-24"], ["to make the best food", "das beste Essen machen", "g1-unit-11-25"], ["to put … in …", "… in … (hinein)geben", "g1-unit-11-26"], ["to put … on …", "… auf … (hinauf)geben", "g1-unit-11-27"], ["to go to a restaurant", "in ein Restaurant gehen", "g1-unit-11-28"], ["to cook pasta / chicken / rice (for him / her)", "Nudeln / Huhn / Reis (für ihn / sie) kochen", "g1-unit-11-29"], ["a great cook", "ein großartiger Koch, eine großartige Köchin", "g1-unit-11-30"], ["to make a cake", "einen Kuchen machen", "g1-unit-11-31"], ["to phone you / them", "dich / euch / Sie / sie anrufen", "g1-unit-11-32"], ["(to have a) sleepover", "(eine) Übernachtungs- / Pyjamaparty (machen)", "g1-unit-11-33"], ["to have a midnight feast", "einen Mitternachtsschmaus haben", "g1-unit-11-34"],
          ["What do you eat / drink / have for breakfast?", "Was isst / trinkst / hast du zum Frühstück?", "g1-unit-11-35"], ["bacon and egg(s)", "Speck und Ei(er)", "g1-unit-11-36"], ["boiled egg", "gekochtes Ei", "g1-unit-11-37"], ["toast and / with jam", "Toast und / mit Marmelade", "g1-unit-11-38"], ["(a cup of) tea", "(eine Tasse) Tee", "g1-unit-11-39"], ["(a glass of) orange juice", "(ein Glas) Orangensaft", "g1-unit-11-40"], ["(a glass / bottle / carton of) milk", "(ein Glas / eine Flasche / eine Packung) Milch", "g1-unit-11-41"], ["(a glass of) water", "(ein Glas) Wasser", "g1-unit-11-42"], ["(a bottle of) lemonade", "(eine Flasche) Limonade", "g1-unit-11-43"], ["Would you like some …?", "Möchtest du / Möchten Sie / Möchtet ihr …?", "g1-unit-11-44"], ["Yes, please. / No, thank you.", "Ja, bitte. / Nein, danke.", "g1-unit-11-45"], ["I would / I’d like some …, please.", "Ich hätte gerne …, bitte.", "g1-unit-11-46"], ["I’d love a cup / glass of …", "Ich möchte sehr gerne eine Tasse / ein Glas …", "g1-unit-11-47"], ["Can I have some orange juice, please?", "Kann ich bitte etwas Orangensaft haben?", "g1-unit-11-48"], ["Sorry, there is / are no more …", "Es tut mir leid, es gibt keine*n … mehr.", "g1-unit-11-49"]
        ]
      },
      {
        id: "g1-unit-11-pages", grade: 1, kicker: "Zusatzthema · Unit 11", title: "In a restaurant",
        rows: [
          ["menu", "Speisekarte", "g1-unit-11-pages-0"], ["waiter / waitress", "Kellner:in", "g1-unit-11-pages-1"], ["guest", "Gast", "g1-unit-11-pages-2"], ["Are you ready to order?", "Sind Sie / Seid ihr / Bist du bereit zu bestellen?", "g1-unit-11-pages-3"], ["What can I get you?", "Was kann ich Ihnen / euch / dir bringen?", "g1-unit-11-pages-4"], ["price(s)", "Preis(e)", "g1-unit-11-pages-5"]
        ]
      },
      {
        id: "g1-unit-12", grade: 1, kicker: "Unit 12 · A + B", title: "At the supermarket · In town",
        rows: [
          ["(to write a) shopping list", "(eine) Einkaufsliste (schreiben)", "g1-unit-12-0"], ["at the supermarket", "im Supermarkt", "g1-unit-12-1"], ["What else do we need?", "Was brauchen wir noch?", "g1-unit-12-2"], ["here / (over) there", "hier / dort (drüben)", "g1-unit-12-3"], ["paper", "Papier", "g1-unit-12-4"], ["They only cost £ …", "Sie kosten nur … Pfund.", "g1-unit-12-5"], ["to be on offer / special offer", "im Angebot sein / Sonderangebot", "g1-unit-12-6"], ["to put … back", "… zurücklegen", "g1-unit-12-7"], ["in the trolley", "im / in den Einkaufswagen", "g1-unit-12-8"], ["a kilo (kg) of apples / bananas", "ein Kilo (kg) Äpfel / Bananen", "g1-unit-12-9"], ["half a kilo of carrots", "ein halbes Kilo Karotten", "g1-unit-12-10"], ["a bottle of apple juice / milk", "eine Flasche Apfelsaft / Milch", "g1-unit-12-11"], ["a bar of chocolate", "ein Schokoriegel", "g1-unit-12-12"], ["a packet of cheese and onion crisps", "eine Packung Käse-Zwiebel-Chips", "g1-unit-12-13"], ["cauliflower", "Karfiol, Blumenkohl", "g1-unit-12-14"], ["yogurt / yoghurt", "Joghurt", "g1-unit-12-15"], ["sweets", "Süßigkeiten", "g1-unit-12-16"], ["pear", "Birne", "g1-unit-12-17"],
          ["(at the) newsagent’s", "(im) Zeitungsgeschäft", "g1-unit-12-18"], ["(at the) shoe shop", "(im) Schuhgeschäft", "g1-unit-12-19"], ["(at the) sports shop", "(im) Sportgeschäft", "g1-unit-12-20"], ["(at the) clothes shop", "(im) Kleidergeschäft", "g1-unit-12-21"], ["(at the) flower shop", "(im) Blumengeschäft", "g1-unit-12-22"], ["(at the) book shop", "(in der) Buchhandlung", "g1-unit-12-23"], ["(at the) magic shop", "(im) Zauberladen", "g1-unit-12-24"], ["(at the) post office", "(auf dem) Postamt", "g1-unit-12-25"], ["(at the) bank", "(auf der) Bank", "g1-unit-12-26"], ["(at the) bakery", "(in der) Bäckerei", "g1-unit-12-27"], ["newspaper", "Zeitung", "g1-unit-12-28"], ["magazine", "Zeitschrift", "g1-unit-12-29"], ["bread", "Brot", "g1-unit-12-30"], ["bubble gum", "Kaugummi", "g1-unit-12-31"], ["pocket money", "Taschengeld", "g1-unit-12-32"]
        ]
      },
      {
        id: "g1-unit-12-pages", grade: 1, kicker: "Zusatzthema · Unit 12", title: "At the newsagent’s",
        rows: [
          ["What can I do for you?", "Was kann ich für dich / euch / Sie tun?", "g1-unit-12-pages-0"], ["Anything else?", "Sonst noch etwas?", "g1-unit-12-pages-1"], ["Here you are.", "Hier, bitteschön.", "g1-unit-12-pages-2"], ["It tastes like …", "Es schmeckt wie …", "g1-unit-12-pages-3"], ["It’s tasty.", "Es schmeckt gut. Es hat einen guten Geschmack.", "g1-unit-12-pages-4"], ["It smells funny.", "Es riecht komisch / seltsam.", "g1-unit-12-pages-5"], ["(to make) bubble(s)", "Blase(n machen)", "g1-unit-12-pages-6"], ["to burst", "zerplatzen", "g1-unit-12-pages-7"], ["strange", "seltsam, merkwürdig, sonderbar", "g1-unit-12-pages-8"]
        ]
      },
      {
        id: "g1-unit-13", grade: 1, kicker: "Unit 13 · A + B", title: "My week",
        rows: [
          ["timetable", "Stundenplan", "g1-unit-13-0"], ["(school) subject", "Unterrichtsfach", "g1-unit-13-1"], ["lesson", "Unterrichtsstunde, -einheit", "g1-unit-13-2"], ["English", "Englisch", "g1-unit-13-3"], ["biology", "Biologie", "g1-unit-13-4"], ["maths / mathematics", "Mathe / Mathematik", "g1-unit-13-5"], ["I.T. (information technology)", "Informatik", "g1-unit-13-6"], ["German", "Deutsch", "g1-unit-13-7"], ["geography", "Geographie", "g1-unit-13-8"], ["history", "Geschichte", "g1-unit-13-9"], ["P.E. (physical education)", "Bewegung und Sport", "g1-unit-13-10"], ["handicrafts", "Werken", "g1-unit-13-11"], ["music", "Musikerziehung", "g1-unit-13-12"], ["art", "Kunst (Bildnerische Erziehung)", "g1-unit-13-13"], ["R.E. (religious education)", "Religion", "g1-unit-13-14"], ["break / lunch break / lunch", "Pause / Mittagspause / Mittagessen", "g1-unit-13-15"], ["Shame on you!", "Schäm dich!", "g1-unit-13-16"], ["country / countries", "Land / Länder", "g1-unit-13-17"], ["language", "Sprache", "g1-unit-13-18"], ["to work (with)", "arbeiten (mit)", "g1-unit-13-19"], ["to get fit", "fit werden", "g1-unit-13-20"], ["nature", "Natur", "g1-unit-13-21"], ["(to be) fun", "Spaß (machen)", "g1-unit-13-22"], ["(to go to the) cinema", "(ins) Kino (gehen)", "g1-unit-13-23"],
          ["Good idea.", "Gute Idee.", "g1-unit-13-24"], ["every (day / week)", "jede*n (Tag / Woche)", "g1-unit-13-25"], ["What’s the time? / What time is it?", "Wie spät ist es?", "g1-unit-13-26"], ["at … o’clock", "um … Uhr", "g1-unit-13-27"], ["at five / ten / twenty to …", "um fünf / zehn / zwanzig vor …", "g1-unit-13-28"], ["at five / ten / twenty past …", "um fünf / zehn / zwanzig nach …", "g1-unit-13-29"], ["(at) quarter to / past", "(um) Viertel vor / nach", "g1-unit-13-30"], ["half past six", "halb sieben (6:30)", "g1-unit-13-31"], ["on Monday / Tuesday / …", "am Montag / Dienstag / …", "g1-unit-13-32"], ["at the weekend", "am Wochenende", "g1-unit-13-33"], ["(too) late", "(zu) spät", "g1-unit-13-34"], ["Thursday is fine with me.", "Donnerstag passt für mich.", "g1-unit-13-35"], ["Monday is a problem for me.", "Montag ist ein Problem für mich.", "g1-unit-13-36"], ["a basketball / football match", "ein Basketball- / Fußballspiel", "g1-unit-13-37"], ["to go to the dentist", "zum Zahnarzt gehen", "g1-unit-13-38"], ["to go to church", "in die Kirche gehen", "g1-unit-13-39"], ["It looks exciting / interesting / …", "Es sieht aufregend / interessant / … aus.", "g1-unit-13-40"], ["dark", "dunkel", "g1-unit-13-41"], ["to buy a ticket", "ein Ticket / eine Eintrittskarte kaufen", "g1-unit-13-42"]
        ]
      },
      {
        id: "g1-unit-13-pages", grade: 1, kicker: "Zusatzthema · Unit 13", title: "Have I got too many hobbies?",
        rows: [
          ["from … to … o’clock", "von … bis … Uhr", "g1-unit-13-pages-0"], ["hobby / hobbies", "Hobby(s)", "g1-unit-13-pages-1"], ["in town", "in der Stadt", "g1-unit-13-pages-2"], ["to spend (too much) time on …", "(zu viel) Zeit mit … verbringen", "g1-unit-13-pages-3"], ["to think", "denken, glauben", "g1-unit-13-pages-4"], ["I think he / she is right.", "Ich glaube, er / sie hat Recht.", "g1-unit-13-pages-5"], ["to understand", "verstehen", "g1-unit-13-pages-6"], ["to get home", "heimkommen", "g1-unit-13-pages-7"], ["to be back from …", "zurück sein von …", "g1-unit-13-pages-8"], ["other (subjects)", "andere (Fächer)", "g1-unit-13-pages-9"], ["I don’t want to stop.", "Ich will nicht aufhören.", "g1-unit-13-pages-10"], ["important", "wichtig", "g1-unit-13-pages-11"], ["Thank you for your comments.", "Danke für deine / eure / Ihre Kommentare.", "g1-unit-13-pages-12"], ["to turn off my mobile phone", "mein Handy ausschalten", "g1-unit-13-pages-13"]
        ]
      },
      {
        id: "g1-unit-14", grade: 1, kicker: "Unit 14 · A + B", title: "My trip to the zoo",
        rows: [
          ["my trip to (the zoo / …)", "mein Ausflug nach / in (den Zoo / …)", "g1-unit-14-0"], ["yesterday", "gestern", "g1-unit-14-1"], ["at the zoo", "im Zoo", "g1-unit-14-2"], ["animals in the zoo", "Tiere im Zoo", "g1-unit-14-3"], ["sea lion", "Seelöwe", "g1-unit-14-4"], ["polar bear", "Eisbär", "g1-unit-14-5"], ["rhino", "Nashorn", "g1-unit-14-6"], ["pelican", "Pelikan", "g1-unit-14-7"], ["anteater", "Ameisenbär", "g1-unit-14-8"], ["giraffe", "Giraffe", "g1-unit-14-9"], ["dolphin", "Delfin", "g1-unit-14-10"], ["crocodile", "Krokodil", "g1-unit-14-11"], ["to escape (from the cage)", "(aus dem Käfig) flüchten / entkommen", "g1-unit-14-12"], ["yesterday afternoon", "gestern Nachmittag", "g1-unit-14-13"], ["to happen", "passieren", "g1-unit-14-14"], ["Something terrible happened.", "Etwas Schreckliches passierte.", "g1-unit-14-15"], ["to hear (of something) on the radio", "(von etwas) im Radio hören", "g1-unit-14-16"], ["to discover", "entdecken", "g1-unit-14-17"], ["zoo director", "Zoodirektor:in", "g1-unit-14-18"], ["somebody", "jemand", "g1-unit-14-19"], ["to have a picnic / snack in the backpack", "eine Jause / einen Snack im Rucksack haben", "g1-unit-14-20"], ["to take the backpack / the picnic (away)", "den Rucksack / die Jause (weg-)nehmen", "g1-unit-14-21"], ["Go away!", "Geh weg!", "g1-unit-14-22"], ["to run away (as fast as you can)", "weglaufen (so schnell du kannst)", "g1-unit-14-23"], ["class trip", "Schulausflug, Klassenfahrt", "g1-unit-14-24"], ["to take a photo / lots of photos", "ein Foto / viele Fotos machen", "g1-unit-14-25"], ["then", "dann", "g1-unit-14-26"], ["sun", "Sonne", "g1-unit-14-27"], ["to come out", "herauskommen", "g1-unit-14-28"], ["sky", "Himmel", "g1-unit-14-29"], ["to turn blue / red / …", "blau / rot / … werden", "g1-unit-14-30"], ["to shout loudly", "laut schreien", "g1-unit-14-31"], ["to roar", "brüllen", "g1-unit-14-32"]
        ]
      },
      {
        id: "g1-unit-14-pages", grade: 1, kicker: "Zusatzthema · Unit 14", title: "Bruno the anteater",
        rows: [
          ["to live near (a farm / the city / …)", "in der Nähe von (einem Bauernhof / der Stadt / …) leben", "g1-unit-14-pages-0"], ["coffee", "Kaffee", "g1-unit-14-pages-1"], ["coffee farm", "Kaffeefarm / Kaffeeplantage", "g1-unit-14-pages-2"], ["coffee beans", "Kaffeebohnen", "g1-unit-14-pages-3"], ["coffee shop", "Kaffeehaus", "g1-unit-14-pages-4"], ["to look through (the window)", "durch (das Fenster) schauen", "g1-unit-14-pages-5"], ["to see a programme on television", "ein Fernsehprogramm anschauen", "g1-unit-14-pages-6"], ["ant", "Ameise", "g1-unit-14-pages-7"], ["to catch", "fangen", "g1-unit-14-pages-8"], ["One day, …", "Eines Tages …", "g1-unit-14-pages-9"], ["box", "Schachtel, Kiste", "g1-unit-14-pages-10"], ["zookeeper", "Zoowärter:in", "g1-unit-14-pages-11"], ["to take a taxi", "ein Taxi nehmen", "g1-unit-14-pages-12"], ["the best restaurant / place in the world", "das beste Restaurant / der beste Ort der Welt", "g1-unit-14-pages-13"], ["Dear …,", "Liebe:r …! (Brief- / E-Mail-Anrede)", "g1-unit-14-pages-14"], ["(a good) life", "(ein gutes) Leben", "g1-unit-14-pages-15"], ["free", "frei (auch: gratis)", "g1-unit-14-pages-16"], ["The weather is nice / bad.", "Das Wetter ist gut / schlecht.", "g1-unit-14-pages-17"]
        ]
      },
      {
        id: "g1-unit-15", grade: 1, kicker: "Unit 15 · A + B", title: "My adventure",
        rows: [
          ["adventure", "Abenteuer", "g1-unit-15-0"], ["in the jungle", "im Dschungel", "g1-unit-15-1"], ["in the city", "in der (Groß-)Stadt", "g1-unit-15-2"], ["to bite (into a banana)", "(in eine Banane) hineinbeißen", "g1-unit-15-3"], ["to arrive (in America / Africa)", "(in Amerika / Afrika) ankommen", "g1-unit-15-4"], ["to climb (trees / mountains)", "(auf Bäume / Berge) hinaufklettern", "g1-unit-15-5"], ["to swim (in the sea)", "(im Meer) schwimmen", "g1-unit-15-6"], ["to go by bike / car / canoe", "mit dem Rad / Auto / Kanu fahren", "g1-unit-15-7"], ["to hunt / to go hunting", "jagen / jagen gehen", "g1-unit-15-8"], ["to show (somebody) how to hunt / to fish / …", "(jemandem) zeigen, wie man jagt / fischt / …", "g1-unit-15-9"], ["to enjoy", "genießen", "g1-unit-15-10"], ["street", "Straße", "g1-unit-15-11"], ["traffic", "Verkehr", "g1-unit-15-12"], ["traffic light", "Ampel", "g1-unit-15-13"], ["skyscraper", "Wolkenkratzer", "g1-unit-15-14"], ["village", "Dorf", "g1-unit-15-15"], ["(on the other side of the) river", "(auf der anderen Seite des) Fluss(es)", "g1-unit-15-16"], ["plant", "Pflanze", "g1-unit-15-17"], ["bow and arrow", "Pfeil und Bogen", "g1-unit-15-18"], ["(mountain) gorilla", "(Berg-)Gorilla", "g1-unit-15-19"], ["to fight hard", "hart kämpfen", "g1-unit-15-20"], ["to lose (a game)", "(ein Spiel) verlieren", "g1-unit-15-21"], ["to learn more about …", "mehr lernen / erfahren über …", "g1-unit-15-22"], ["What was it about?", "Worum ging es?", "g1-unit-15-23"], ["It was about …", "Es ging um …", "g1-unit-15-24"], ["a part of (Africa / …)", "ein Teil von (Afrika / …)", "g1-unit-15-25"], ["(film) scene", "(Film-)Szene", "g1-unit-15-26"], ["a group of tourists", "eine Gruppe Tourist:innen", "g1-unit-15-27"], ["to go deep into the jungle", "tief in den Dschungel gehen", "g1-unit-15-28"], ["guide", "(Reise-)Führer:in", "g1-unit-15-29"], ["instructions", "Anweisungen, Anleitungen", "g1-unit-15-30"], ["It was his / her job.", "Es war seine / ihre Aufgabe.", "g1-unit-15-31"], ["to protect", "(be-)schützen", "g1-unit-15-32"], ["hour", "Stunde", "g1-unit-15-33"], ["after some hours", "nach einigen Stunden", "g1-unit-15-34"], ["to make a loud noise", "ein lautes Geräusch / Lärm machen", "g1-unit-15-35"]
        ]
      },
      {
        id: "g1-unit-15-pages", grade: 1, kicker: "Zusatzthema · Unit 15", title: "Dian Fossey",
        rows: [
          ["the last gorillas", "die letzten Gorillas", "g1-unit-15-pages-0"], ["for a long time", "(für) lange Zeit", "g1-unit-15-pages-1"], ["buffalo", "Büffel", "g1-unit-15-pages-2"], ["state", "Staat", "g1-unit-15-pages-3"], ["leader", "Anführer:in", "g1-unit-15-pages-4"], ["(to get up) early", "früh (aufstehen)", "g1-unit-15-pages-5"], ["a safe place", "ein sicherer Platz / Ort", "g1-unit-15-pages-6"], ["vegetarian", "Vegetarier:in", "g1-unit-15-pages-7"], ["leaf / leaves", "Blatt / Blätter", "g1-unit-15-pages-8"], ["to fight for …", "um … kämpfen", "g1-unit-15-pages-9"], ["different sounds and cries", "verschiedene Geräusche und Schreie", "g1-unit-15-pages-10"], ["(many) people", "(viele) Leute", "g1-unit-15-pages-11"], ["to beat on / hit their chests", "auf ihre Brust / ihren Oberkörper trommeln", "g1-unit-15-pages-12"], ["(to give a) presentation (about …)", "(eine) Präsentation / (ein) Referat (über … halten)", "g1-unit-15-pages-13"], ["Thank you for listening to my presentation.", "Danke für eure / deine / Ihre Aufmerksamkeit.", "g1-unit-15-pages-14"], ["I hope you enjoyed my presentation.", "Ich hoffe, meine Präsentation hat euch / dir / Ihnen gefallen.", "g1-unit-15-pages-15"], ["Have you got any questions?", "Habt ihr / Hast du / Haben Sie noch Fragen?", "g1-unit-15-pages-16"]
        ]
      },
      {
        id: "g2-unit-0", grade: 2, kicker: "Unit 0", title: "Welcome back to easy!",
        rows: [
          ["Welcome back (to …)!", "Willkommen zurück (zu …)!", "g2-unit-0-0"], ["last day (of the summer holidays)", "letzter Tag (der Sommerferien)", "g2-unit-0-1"],
          ["How is it going?", "Wie geht’s?", "g2-unit-0-2"], ["to hope", "hoffen", "g2-unit-0-3"], ["sure", "sicher, sicherlich, mit Sicherheit", "g2-unit-0-4"],
          ["Let’s … / Let us …", "Lass(t) uns …", "g2-unit-0-5"], ["school day", "Schultag", "g2-unit-0-6"], ["together", "gemeinsam, zusammen", "g2-unit-0-7"],
          ["to have (so much) fun with …", "(so viel) Spaß haben mit …", "g2-unit-0-8"], ["Yuck!", "Igitt! Pfui! Ekelhaft!", "g2-unit-0-9"],
          ["to remember …", "sich an … erinnern", "g2-unit-0-10"], ["a fun day (at the park)", "ein lustiger Tag (im Park)", "g2-unit-0-11"], ["to choose", "(aus)wählen", "g2-unit-0-12"],
          ["to walk around (in the classroom)", "(im Klassenzimmer) herumgehen", "g2-unit-0-13"], ["to describe", "beschreiben", "g2-unit-0-14"], ["to guess", "(er)raten", "g2-unit-0-15"]
        ]
      },
      {
        id: "g2-unit-0-pages", grade: 2, kicker: "Zusatzthema · Unit 0", title: "Classroom language / phrases",
        rows: [
          ["Quiet, please.", "Sei bitte leise.", "g2-unit-0-pages-0"], ["Open the door, please.", "Öffne bitte die Tür.", "g2-unit-0-pages-1"], ["Close the window, please.", "Schließe bitte das Fenster.", "g2-unit-0-pages-2"],
          ["Good morning, everybody.", "Guten Morgen, alle miteinander.", "g2-unit-0-pages-3"], ["Good afternoon.", "Schönen Nachmittag.", "g2-unit-0-pages-4"], ["Sit down, please.", "Setz dich / Setzt euch bitte nieder.", "g2-unit-0-pages-5"],
          ["Stand up, please.", "Steh(t) bitte auf.", "g2-unit-0-pages-6"], ["Stop talking, please.", "Hör(t) bitte auf zu reden.", "g2-unit-0-pages-7"], ["You’re a chatterbox.", "Du bist eine Plaudertasche.", "g2-unit-0-pages-8"],
          ["Listen.", "Hör(t) zu.", "g2-unit-0-pages-9"], ["Talk.", "Sprich. / Sprecht.", "g2-unit-0-pages-10"], ["Read.", "Lies. / Lest.", "g2-unit-0-pages-11"], ["Write.", "Schreib(t).", "g2-unit-0-pages-12"],
          ["What’s … in English / in German?", "Was heißt … auf Englisch / auf Deutsch?", "g2-unit-0-pages-13"], ["What’s the matter?", "Was ist los?", "g2-unit-0-pages-14"],
          ["Work in groups of three / four / …", "Arbeitet in Dreiergruppen / Vierergruppen / …", "g2-unit-0-pages-15"], ["Work with a partner.", "Arbeite(t) mit einer Partnerin / einem Partner.", "g2-unit-0-pages-16"],
          ["Have you got any questions?", "Hast du / Habt ihr eine / irgendwelche Frage(n)?", "g2-unit-0-pages-17"], ["Sorry, I have got a question.", "Entschuldigung, ich habe eine Frage.", "g2-unit-0-pages-18"],
          ["Can you repeat that, please?", "Kannst du / Könnt ihr / Können Sie das wiederholen, bitte?", "g2-unit-0-pages-19"], ["Are you ready?", "Bist du / Seid ihr bereit?", "g2-unit-0-pages-20"],
          ["Open your book(s) on page x.", "Öffne dein Buch / Öffnet eure Bücher auf Seite x.", "g2-unit-0-pages-21"], ["Are you done?", "Bist du / Seid ihr fertig?", "g2-unit-0-pages-22"],
          ["Yes, I am / we are done.", "Ja, ich bin / wir sind fertig.", "g2-unit-0-pages-23"], ["No, I am not / we are not done.", "Nein, ich bin / wir sind nicht fertig.", "g2-unit-0-pages-24"],
          ["I am sorry, I left my book at home.", "Es tut mir leid, ich habe mein Buch zu Hause vergessen.", "g2-unit-0-pages-25"], ["Let’s check the answers.", "Lass(t) uns die Antworten vergleichen.", "g2-unit-0-pages-26"],
          ["Listen to the chant / song.", "Hör dir / Hört euch den Sprechgesang / das Lied an.", "g2-unit-0-pages-27"], ["Listen up!", "Hör(t) her!", "g2-unit-0-pages-28"],
          ["Listen carefully.", "Hör(t) gut zu.", "g2-unit-0-pages-29"], ["Be quiet, please.", "Sei(d) bitte leise.", "g2-unit-0-pages-30"], ["Repeat after me.", "Sprich / Sprecht mir nach.", "g2-unit-0-pages-31"],
          ["Sing along.", "Singe / Singt mit.", "g2-unit-0-pages-32"], ["Take turns.", "Wechselt euch ab.", "g2-unit-0-pages-33"], ["Try again.", "Versuch(t) es noch mal.", "g2-unit-0-pages-34"], ["Well done.", "Gut gemacht.", "g2-unit-0-pages-35"],
          ["Clean the board, please.", "Lösch(t) die Tafel, bitte.", "g2-unit-0-pages-36"], ["Open the door / window, please.", "Öffne / Öffnet die Tür / das Fenster, bitte.", "g2-unit-0-pages-37"],
          ["Close the door / window, please.", "Schließe / Schließt die Tür / das Fenster, bitte.", "g2-unit-0-pages-38"], ["Open your folder(s), please.", "Öffne deine / Öffnet eure Mappe(n), bitte.", "g2-unit-0-pages-39"],
          ["Close your folder(s), please.", "Schließe / Schließt deine / eure Mappe(n), bitte.", "g2-unit-0-pages-40"],
          ["Take out your easy book(s), easy pad(s), easy grammar and how-tos, please.", "Nimm dein easy Buch / Nehmt eure easy Bücher, deinen Übungsblock / eure easy Übungsblöcke, deine / eure easy Grammatik und Kurzanleitungen heraus, bitte.", "g2-unit-0-pages-41"],
          ["May I go to the toilet, please?", "Darf ich bitte auf die Toilette gehen?", "g2-unit-0-pages-42"], ["Your homework is …", "Deine / Eure Hausübung ist …", "g2-unit-0-pages-43"], ["Goodbye.", "Auf Wiedersehen.", "g2-unit-0-pages-44"]
        ]
      },
      {
        id: "g2-unit-1", grade: 2, kicker: "Unit 1 · A + B", title: "After the holidays",
        rows: [
          ["to talk (to …) about (your summer holidays)", "(mit …) über (deine Sommerferien) sprechen", "g2-unit-1-0"], ["to go on holiday (singular)", "auf Urlaub fahren", "g2-unit-1-1"],
          ["lake", "See", "g2-unit-1-2"], ["river", "Fluss", "g2-unit-1-3"], ["(a long) beach", "(ein langer) Strand", "g2-unit-1-4"], ["to have fun / to be (a lot of) fun", "Spaß haben, (viel) Spaß machen", "g2-unit-1-5"],
          ["to stay at home / at a campsite / at a hotel", "zu Hause bleiben / auf einem Campingplatz / in einem Hotel übernachten", "g2-unit-1-6"], ["yummy", "lecker", "g2-unit-1-7"],
          ["tent", "Zelt", "g2-unit-1-8"], ["bike tour, bike trip", "Radtour", "g2-unit-1-9"], ["rock", "Felsen, Gestein", "g2-unit-1-10"], ["to go swimming", "schwimmen / baden gehen", "g2-unit-1-11"],
          ["to go horse riding", "reiten gehen", "g2-unit-1-12"], ["to help with the pigs", "bei den Schweinen helfen", "g2-unit-1-13"], ["to milk a cow", "eine Kuh melken", "g2-unit-1-14"],
          ["(to learn) to windsurf", "windsurfen (lernen)", "g2-unit-1-15"], ["outside", "draußen, im Freien", "g2-unit-1-16"], ["free time", "Freizeit", "g2-unit-1-17"], ["to make new friends", "neue Freund:innen finden", "g2-unit-1-18"],
          ["wonderful", "wunderbar, wunderschön", "g2-unit-1-19"], ["bed and breakfast", "Unterkunft mit Frühstück", "g2-unit-1-20"], ["youth hostel", "Jugendherberge", "g2-unit-1-21"], ["clean", "sauber, rein", "g2-unit-1-22"],
          ["one day / night", "eines Tages / Nachts", "g2-unit-1-23"], ["the next day", "am nächsten Tag", "g2-unit-1-24"], ["the famous Eiffel Tower", "der berühmte Eiffelturm", "g2-unit-1-25"],
          ["to take (a lot of) pictures (from up there)", "(viele) Bilder / Fotos (von dort oben aus) machen", "g2-unit-1-26"],
          ["to go shopping for / to buy souvenirs", "Reiseandenken kaufen", "g2-unit-1-27"], ["travel agent", "Reisebüro, Reiseberater:in / Reiseberater", "g2-unit-1-28"],
          ["speech bubble / thought bubble", "Sprechblase / Denkblase", "g2-unit-1-29"], ["(to go by) train / bus / car / bicycle / plane", "(mit dem) Zug / Bus / Auto / Rad (fahren) / (mit dem) Flugzeug (fliegen)", "g2-unit-1-30"],
          ["to decide (to …)", "entscheiden / beschließen (zu …)", "g2-unit-1-31"], ["to talk (to … about …)", "sich (mit … über …) unterhalten", "g2-unit-1-32"], ["suddenly", "plötzlich", "g2-unit-1-33"],
          ["How was your summer?", "Wie war dein Sommer?", "g2-unit-1-34"], ["the beautiful sea", "das schöne Meer", "g2-unit-1-35"], ["to hear people screaming", "Leute schreien hören", "g2-unit-1-36"],
          ["shark", "Hai(fisch)", "g2-unit-1-37"], ["at that moment", "in diesem Moment", "g2-unit-1-38"], ["to turn around and run away (fast)", "sich umdrehen und (schnell) weglaufen", "g2-unit-1-39"],
          ["of course", "natürlich, selbstverständlich", "g2-unit-1-40"], ["Where did you go?", "Wohin bist du / seid ihr / sind Sie gefahren / gereist?", "g2-unit-1-41"],
          ["How long did you stay?", "Wie lange bist du / seid ihr / sind Sie geblieben?", "g2-unit-1-42"], ["Who did you go with?", "Mit wem bist du / seid ihr / sind Sie gefahren / verreist?", "g2-unit-1-43"],
          ["How did you get there?", "Wie bist du / seid ihr / sind Sie dorthin gekommen?", "g2-unit-1-44"], ["Where did you stay?", "Wo hast du / habt ihr / haben Sie übernachtet?", "g2-unit-1-45"],
          ["What did you do there?", "Was hast du / habt ihr / haben Sie dort gemacht?", "g2-unit-1-46"], ["Did you buy any souvenirs?", "Hast du / Habt ihr / Haben Sie irgendwelche Reiseandenken gekauft?", "g2-unit-1-47"],
          ["to remember a story", "sich an eine Geschichte erinnern", "g2-unit-1-48"], ["all summer long", "den ganzen Sommer (lang)", "g2-unit-1-49"], ["In fact, …", "In Wirklichkeit, eigentlich …", "g2-unit-1-50"]
        ]
      },
      {
        id: "g2-unit-1-pages", grade: 2, kicker: "Zusatzthema · Unit 1", title: "Holidays in Austria",
        rows: [
          ["almost", "beinahe, fast", "g2-unit-1-pages-0"], ["to cross the street", "die Straße überqueren", "g2-unit-1-pages-1"], ["to wait for …", "auf … warten", "g2-unit-1-pages-2"], ["luckily", "glücklicherweise", "g2-unit-1-pages-3"],
          ["lovely", "schön, herrlich, entzückend", "g2-unit-1-pages-4"], ["to jump in(to …)", "(in …) hineinspringen", "g2-unit-1-pages-5"], ["to climb onto …", "auf … hinaufklettern", "g2-unit-1-pages-6"],
          ["to look at …", "… anschauen", "g2-unit-1-pages-7"], ["each", "jede:r / s Einzelne", "g2-unit-1-pages-8"], ["to get lost", "sich verirren, verloren gehen", "g2-unit-1-pages-9"],
          ["to visit …", "… besuchen, … besichtigen", "g2-unit-1-pages-10"], ["(too) lazy", "(zu) faul", "g2-unit-1-pages-11"], ["even", "sogar", "g2-unit-1-pages-12"], ["to spend time all alone", "Zeit ganz alleine verbringen", "g2-unit-1-pages-13"],
          ["to spend time with …", "Zeit mit … verbringen", "g2-unit-1-pages-14"], ["to go to a funfair", "auf einen Jahrmarkt / in den Prater gehen", "g2-unit-1-pages-15"], ["Write back soon.", "Schreib bald zurück.", "g2-unit-1-pages-16"], ["shock", "Schock, Schreck", "g2-unit-1-pages-17"]
        ]
      },
      {
        id: "g2-unit-2", grade: 2, kicker: "Unit 2 · A + B", title: "Back to school",
        rows: [
          ["back to school", "zurück in der Schule", "g2-unit-2-0"], ["(in the) corridor", "(am) Gang", "g2-unit-2-1"], ["Did you hear?", "Hast du / Habt ihr / Haben Sie (schon) gehört?", "g2-unit-2-2"],
          ["class teacher", "Klassenlehrer:in", "g2-unit-2-3"], ["no longer", "nicht mehr (länger)", "g2-unit-2-4"], ["strict", "streng", "g2-unit-2-5"], ["a real monster", "ein echtes / wirkliches Monster", "g2-unit-2-6"],
          ["I heard that …", "Ich habe gehört, dass …", "g2-unit-2-7"], ["Come on, give her a chance.", "Komm schon, gib ihr eine Chance.", "g2-unit-2-8"], ["cafeteria", "Cafeteria, Kantine, Imbissstube", "g2-unit-2-9"],
          ["head teacher", "Schulleiter:in", "g2-unit-2-10"], ["maybe, perhaps", "vielleicht", "g2-unit-2-11"], ["sporty", "sportlich", "g2-unit-2-12"], ["to be late for the lesson(s)", "zu spät zur Stunde / zu den Stunden kommen", "g2-unit-2-13"],
          ["to go / get into the classroom", "in die Klasse (hinein)gehen", "g2-unit-2-14"], ["to miss (your friends)", "(deine Freund:innen) vermissen", "g2-unit-2-15"], ["test", "Schularbeit", "g2-unit-2-16"],
          ["check, check-up", "Überprüfung, Test", "g2-unit-2-17"], ["to get to know …", "… kennenlernen", "g2-unit-2-18"], ["at the weekend", "am Wochenende", "g2-unit-2-19"],
          ["to be going to do …", "… machen werden", "g2-unit-2-20"], ["to walk home (from school)", "(von der Schule) nach Hause gehen", "g2-unit-2-21"], ["plans for the weekend", "Pläne fürs Wochenende", "g2-unit-2-22"],
          ["trip", "Ausflug, Reise", "g2-unit-2-23"], ["to take me / him / her on a fishing trip", "mich / ihn / sie zum Fischen mitnehmen", "g2-unit-2-24"],
          ["to be (really) into …", "… (wirklich) mögen / gerne haben", "g2-unit-2-25"], ["since", "seit", "g2-unit-2-26"], ["That sounds good / easy / boring / exciting / …", "Das klingt gut / einfach / langweilig / aufregend / …", "g2-unit-2-27"],
          ["all day (long)", "den ganzen Tag (lang)", "g2-unit-2-28"], ["We didn’t catch a single fish.", "Wir haben nicht einen einzigen Fisch gefangen.", "g2-unit-2-29"],
          ["to look after (a pet / …)", "auf (ein Haustier / …) aufpassen, sich um (ein Haustier / …) kümmern", "g2-unit-2-30"], ["to be glad (that …)", "froh sein, (dass …)", "g2-unit-2-31"],
          ["to study for a test", "für eine Schularbeit lernen / büffeln / pauken", "g2-unit-2-32"], ["together", "gemeinsam", "g2-unit-2-33"], ["boat tour", "Bootsrundfahrt", "g2-unit-2-34"], ["to go fishing", "fischen gehen", "g2-unit-2-35"],
          ["to be at your dad’s / granny’s / friend’s (place)", "bei deinem Papa / deiner Oma / deinem / deiner Freund:in (zuhause) sein", "g2-unit-2-36"],
          ["to like … better (than …)", "… mehr mögen (als …)", "g2-unit-2-37"], ["family member", "Familienmitglied", "g2-unit-2-38"], ["to stay up late", "lange aufbleiben", "g2-unit-2-39"], ["That sounds like a lot of work.", "Das klingt nach einer Menge Arbeit." , "g2-unit-2-40"]
        ]
      },
      {
        id: "g2-unit-2-pages", grade: 2, kicker: "Zusatzthema · Unit 2", title: "Adam in the USA",
        rows: [
          ["travel freak", "Reisefreak", "g2-unit-2-pages-0"], ["outdoor fan", "Naturliebhaber:in", "g2-unit-2-pages-1"], ["(hip-hop) dancer", "(Hip-Hop-)Tänzer:in", "g2-unit-2-pages-2"], ["(to stay) for half a year", "ein halbes Jahr lang (bleiben)", "g2-unit-2-pages-3"],
          ["to be different from …", "anders als … sein", "g2-unit-2-pages-4"], ["to ask for help", "um Hilfe fragen / bitten", "g2-unit-2-pages-5"], ["the others", "die Anderen", "g2-unit-2-pages-6"],
          ["to have a look around (Los Angeles)", "sich umsehen (in Los Angeles)", "g2-unit-2-pages-7"], ["blog post", "Blogeintrag", "g2-unit-2-pages-8"], ["comment (on …)", "Kommentar (zu …)", "g2-unit-2-pages-9"],
          ["to comment on …", "… kommentieren", "g2-unit-2-pages-10"], ["I can’t wait for …", "Ich kann … kaum erwarten.", "g2-unit-2-pages-11"], ["surprised", "überrascht", "g2-unit-2-pages-12"],
          ["to join a school club", "(sich) einem Schulverein anschließen / beitreten", "g2-unit-2-pages-13"], ["search", "Suche", "g2-unit-2-pages-14"], ["awesome", "fantastisch, spitze, großartig", "g2-unit-2-pages-15"]
        ]
      },
      {
        id: "g2-unit-3", grade: 2, kicker: "Unit 3 · A + B", title: "Story time",
        rows: [
          ["reading habits", "Lesegewohnheiten", "g2-unit-3-0"], ["scared", "verängstigt, erschrocken", "g2-unit-3-1"], ["(to give you) nightmare(s)", "Alptraum / Alpträume (verursachen)", "g2-unit-3-2"],
          ["spooky (stories)", "gruselig(e) / schaurig(e) / unheimlich(e) (Geschichten)", "g2-unit-3-3"], ["(news / story) corner", "(Nachrichten- / Geschichten-) Ecke", "g2-unit-3-4"],
          ["ghost", "Geist, Gespenst", "g2-unit-3-5"], ["brave", "mutig", "g2-unit-3-6"], ["area", "Bereich", "g2-unit-3-7"], ["for real", "in echt", "g2-unit-3-8"], ["lives of famous women / men", "Leben berühmter Frauen / Männer", "g2-unit-3-9"],
          ["love", "Liebe", "g2-unit-3-10"], ["friendship", "Freundschaft", "g2-unit-3-11"], ["to matter", "zählen, wichtig sein", "g2-unit-3-12"], ["a whole (bookshelf)", "ein:e ganze:r (Bücherregal)", "g2-unit-3-13"],
          ["hero, heroes", "Held:in, Helden", "g2-unit-3-14"], ["adventure stories", "Abenteuergeschichten", "g2-unit-3-15"], ["to borrow books from the library", "Bücher aus der Bibliothek ausleihen", "g2-unit-3-16"],
          ["bookworm", "Bücherwurm", "g2-unit-3-17"], ["(to get) goosebumps", "Gänsehaut (bekommen)", "g2-unit-3-18"], ["sound", "Geräusch, Ton", "g2-unit-3-19"], ["to look so real", "so echt / real aussehen", "g2-unit-3-20"],
          ["by the end of (November)", "bis Ende (November)", "g2-unit-3-21"], ["I totally forgot about that.", "Das hab ich total vergessen.", "g2-unit-3-22"], ["dance classes", "Tanzstunden", "g2-unit-3-23"],
          ["All right, let’s try.", "Also gut, lass(t) es uns versuchen.", "g2-unit-3-24"], ["to prefer", "bevorzugen, vorziehen", "g2-unit-3-25"], ["to forget", "vergessen", "g2-unit-3-26"], ["title", "Titel, Überschrift", "g2-unit-3-27"],
          ["information (singular)", "Information, Informationen", "g2-unit-3-28"], ["in school / bed", "in der Schule, im Bett", "g2-unit-3-29"], ["to agree on (where to go)", "sich darauf einigen (wohin man geht / fährt)", "g2-unit-3-30"],
          ["to cycle to (the north coast)", "zur (Nordküste) radeln", "g2-unit-3-31"], ["to be busy", "beschäftigt sein", "g2-unit-3-32"], ["to finally arrive at (the hostel)", "endlich bei (dem Hostel) ankommen", "g2-unit-3-33"],
          ["Nothing can go wrong.", "Es kann nichts schiefgehen.", "g2-unit-3-34"], ["at the end", "endlich, schließlich, am Ende", "g2-unit-3-35"], ["during (the lesson / your holidays)", "während (der Stunde / deines Urlaubs)", "g2-unit-3-36"],
          ["plant", "Pflanze", "g2-unit-3-37"], ["to order (breakfast)", "(Frühstück) bestellen", "g2-unit-3-38"], ["in the street", "auf der Straße", "g2-unit-3-39"], ["to ask him / her to do …", "ihn / sie bitten zu …", "g2-unit-3-40"],
          ["(to be) away", "weg (sein)", "g2-unit-3-41"], ["still", "noch immer, nach wie vor", "g2-unit-3-42"], ["to move", "sich bewegen", "g2-unit-3-43"], ["to run back to …", "zurücklaufen zu …", "g2-unit-3-44"],
          ["to pull", "ziehen", "g2-unit-3-45"], ["strong", "stark", "g2-unit-3-46"], ["to hold …", "… (zurück)halten", "g2-unit-3-47"], ["What might happen next?", "Was könnte als Nächstes passieren?", "g2-unit-3-48"],
          ["he / she / it might (call / wait / …)", "er / sie / es könnte (anrufen / warten / …)", "g2-unit-3-49"], ["to be after …", "hinter … her sein", "g2-unit-3-50"], ["café", "Kaffeehaus", "g2-unit-3-51"],
          ["to leave (the table / your camera)", "(den Tisch) verlassen, (deine Kamera) zurücklassen", "g2-unit-3-52"], ["wet", "nass, feucht", "g2-unit-3-53"], ["(all) broken", "(völlig) kaputt", "g2-unit-3-54"],
          ["onto (the table)", "auf (den Tisch) hinauf", "g2-unit-3-55"], ["into (the house)", "in (das Haus) hinein", "g2-unit-3-56"]
        ]
      },
      {
        id: "g2-unit-3-pages", grade: 2, kicker: "Zusatzthema · Unit 3", title: "Mira’s spooky books",
        rows: [
          ["The book / story is about …", "In dem Buch / der Geschichte geht es um …", "g2-unit-3-pages-0"], ["to read a story to …", "… eine Geschichte vorlesen", "g2-unit-3-pages-1"],
          ["at Halloween", "zu Halloween", "g2-unit-3-pages-2"], ["to fake an accident", "einen Unfall vortäuschen", "g2-unit-3-pages-3"], ["at the lake", "beim See", "g2-unit-3-pages-4"],
          ["to feel sorry for …", "Mitgefühl für … empfinden, … tut einem leid", "g2-unit-3-pages-5"], ["to become friends with …", "Freundschaft schließen mit …", "g2-unit-3-pages-6"],
          ["to scare …", "… erschrecken", "g2-unit-3-pages-7"], ["to try (to …)", "versuchen (zu …)", "g2-unit-3-pages-8"], ["gravestone", "Grabstein", "g2-unit-3-pages-9"], ["to be missing", "nicht vorhanden sein, fehlen", "g2-unit-3-pages-10"]
        ]
      },
      {
        id: "g2-unit-4", grade: 2, kicker: "Unit 4 · A + B", title: "Halloween night",
        rows: [
          ["(to go) trick-or-treat(ing)", "Süßes, sonst gibt’s Saures! (von Haus zu Haus gehen und Süßigkeiten sammeln)", "g2-unit-4-0"],
          ["(to wear a) costume", "(ein/e) Kostüm / Verkleidung (tragen)", "g2-unit-4-1"], ["to dress up (as …)", "sich verkleiden (als …)", "g2-unit-4-2"], ["pumpkin", "Kürbis", "g2-unit-4-3"], ["skeleton", "Skelett", "g2-unit-4-4"],
          ["to go from house to house and ask for sweets", "von Haus zu Haus gehen und um Süßigkeiten fragen / bitten", "g2-unit-4-5"], ["just one more …", "nur noch ein:e (einzige:r / s) …", "g2-unit-4-6"],
          ["full (bag)", "voll (e / e / r / s) (Tasche)", "g2-unit-4-7"], ["front door", "Haustüre", "g2-unit-4-8"], ["worried", "besorgt, beunruhigt, beängstigt", "g2-unit-4-9"], ["to need help", "Hilfe brauchen", "g2-unit-4-10"],
          ["to go inside (slowly)", "(langsam) hineingehen", "g2-unit-4-11"], ["to have a (quick) look", "(schnell) nachschauen", "g2-unit-4-12"], ["to not see a thing", "überhaupt nichts sehen", "g2-unit-4-13"],
          ["to hit your head (hard)", "dir (fest) deinen Kopf (an)stoßen", "g2-unit-4-14"], ["to look around (the house) carefully", "sich sorgfältig (im Haus) umsehen", "g2-unit-4-15"],
          ["to stop (doing …)", "aufhören (… zu tun)", "g2-unit-4-16"], ["until", "bis", "g2-unit-4-17"], ["to shout angrily / loudly", "wütend / laut schreien", "g2-unit-4-18"], ["to find the thief", "den / die Dieb:in finden", "g2-unit-4-19"],
          ["to knock on a door", "an eine Tür klopfen", "g2-unit-4-20"], ["to steal sweets", "Süßigkeiten stehlen", "g2-unit-4-21"], ["vampires", "Vampire", "g2-unit-4-22"], ["(to be) near (…)", "in der Nähe (von … sein)", "g2-unit-4-23"],
          ["to hide (behind the bushes)", "sich (hinter den Büschen) verstecken", "g2-unit-4-24"], ["to sound like (a wolf)", "wie (ein Wolf) klingen", "g2-unit-4-25"], ["squeaky garden gate", "quietschendes Gartentor", "g2-unit-4-26"],
          ["church bell", "Kirchenglocke", "g2-unit-4-27"], ["to ring (12 o’clock)", "läuten, (12 Uhr) schlagen", "g2-unit-4-28"], ["wet grass", "nasses / feuchtes Gras", "g2-unit-4-29"], ["foul apples", "faulige Äpfel", "g2-unit-4-30"],
          ["smelly feet", "stinkende Füße", "g2-unit-4-31"], ["the middle of …", "die Mitte von …", "g2-unit-4-32"], ["(magic) wand", "Zauberstab", "g2-unit-4-33"], ["light", "Licht", "g2-unit-4-34"],
          ["to follow … to …", "… (bis) zu(m) … (ver)folgen", "g2-unit-4-35"], ["to be sad", "traurig sein", "g2-unit-4-36"], ["next", "(als) nächste:r / s", "g2-unit-4-37"], ["to smile (at …)", "(… an)lächeln", "g2-unit-4-38"],
          ["to smell", "riechen", "g2-unit-4-39"], ["haunted (castle)", "verwunschenes / Spuk-(Schloss)", "g2-unit-4-40"], ["graveyard", "Friedhof", "g2-unit-4-41"], ["(I’ve) got you!", "(Ich) hab dich (überführt)!", "g2-unit-4-42"],
          ["to play a trick on …", "… einen Streich spielen", "g2-unit-4-43"]
        ]
      },
      {
        id: "g2-unit-4-pages", grade: 2, kicker: "Zusatzthema · Unit 4", title: "Halloween",
        rows: [
          ["to scream (loudly)", "(laut) schreien", "g2-unit-4-pages-0"], ["to be around", "da / in der Nähe sein", "g2-unit-4-pages-1"], ["to have a blast", "einen Mordsspaß haben", "g2-unit-4-pages-2"],
          ["to look mean", "gemein aussehen", "g2-unit-4-pages-3"], ["to make sure (that …)", "sicherstellen, dass …", "g2-unit-4-pages-4"], ["When the clock strikes midnight, …", "Wenn die Uhr Mitternacht schlägt, …", "g2-unit-4-pages-5"],
          ["I’m afraid it’s too late.", "Ich schätze, es ist (jetzt) zu spät.", "g2-unit-4-pages-6"], ["to celebrate", "feiern", "g2-unit-4-pages-7"], ["a long time ago", "vor langer Zeit", "g2-unit-4-pages-8"],
          ["to turn on the light", "das Licht aufdrehen", "g2-unit-4-pages-9"], ["to put up (pumpkins)", "(Kürbisse) aufstellen", "g2-unit-4-pages-10"], ["jack-o’-lantern", "geschnitzter Kürbiskopf zu Halloween", "g2-unit-4-pages-11"],
          ["to solve (a riddle)", "(ein Rätsel) lösen", "g2-unit-4-pages-12"], ["to look scary", "furchterregend aussehen", "g2-unit-4-pages-13"]
        ]
      },
      {
        id: "g2-unit-5", grade: 2, kicker: "Unit 5 · A + B", title: "At a camp",
        rows: [
          ["at a camp", "in einem Camp, auf einem Lager", "g2-unit-5-0"], ["fox, foxes", "Fuchs, Füchse", "g2-unit-5-1"], ["(to make a) magic potion", "(einen) Zaubertrank (machen)", "g2-unit-5-2"], ["to chop wood", "Holz hacken", "g2-unit-5-3"],
          ["to make a campfire", "ein Lagerfeuer machen", "g2-unit-5-4"], ["to go on a boat tour", "eine Bootstour machen", "g2-unit-5-5"], ["to fly (on a broomstick)", "(auf einem Besen) fliegen", "g2-unit-5-6"], ["the top of the mountains", "die Berggipfel", "g2-unit-5-7"],
          ["to go canoeing", "Kanu fahren gehen", "g2-unit-5-8"], ["to sleep in a cabin / tent", "in einer Hütte / einem Zelt schlafen", "g2-unit-5-9"], ["What are you waiting for?", "Worauf wartest du / warten Sie / wartet ihr?", "g2-unit-5-10"], ["brave (person)", "mutige Person", "g2-unit-5-11"],
          ["to join …", "sich … anschließen", "g2-unit-5-12"], ["You should (not) …", "Du solltest (nicht) …", "g2-unit-5-13"], ["to discover scary places", "gruselige / unheimliche Orte entdecken", "g2-unit-5-14"], ["book of spells", "Buch mit Zaubersprüchen", "g2-unit-5-15"],
          ["my / your / his / her / our / their own …", "mein / dein / sein / ihr / unser / ihr eigene:r/s …", "g2-unit-5-16"], ["goat", "Ziege", "g2-unit-5-17"], ["to find out more about …", "mehr über … herausfinden", "g2-unit-5-18"], ["indoors, outdoors", "drinnen, draußen", "g2-unit-5-19"],
          ["swimwear", "Badekleidung", "g2-unit-5-20"], ["I want to know how to …", "Ich will wissen, wie man …", "g2-unit-5-21"], ["… sounds really boring to me.", "… klingt echt langweilig für mich.", "g2-unit-5-22"], ["to make … interested in …", "das Interesse von … an … wecken", "g2-unit-5-23"],
          ["to tell (…) a story", "(…) eine Geschichte erzählen", "g2-unit-5-24"], ["girl scouts, boy scouts", "Pfadfinder:innen", "g2-unit-5-25"], ["(Every time there was a) full moon, …", "(Jedes Mal bei) Vollmond …", "g2-unit-5-26"], ["to believe in …", "an … glauben", "g2-unit-5-27"],
          ["I am not sure.", "Ich bin mir nicht sicher.", "g2-unit-5-28"], ["another", "ein:e weitere:r/s", "g2-unit-5-29"], ["to take … with me / you / him / her / us / them", "… mitnehmen, … bei mir / dir / ihm / ihr / uns / ihnen tragen", "g2-unit-5-30"], ["torch, torches", "Taschenlampe(n), Fackel(n)", "g2-unit-5-31"],
          ["to feel tired", "müde werden", "g2-unit-5-32"], ["to sit on a rock", "auf einem Stein / Felsen sitzen", "g2-unit-5-33"], ["badge", "Abzeichen", "g2-unit-5-34"], ["After some time, …", "Nach einiger Zeit …", "g2-unit-5-35"], ["That was when …", "Das war der Moment, als …", "g2-unit-5-36"], ["to spot …", "… erspähen", "g2-unit-5-37"], ["eighty years ago", "vor achtzig Jahren", "g2-unit-5-38"]
        ]
      },
      {
        id: "g2-unit-5-pages", grade: 2, kicker: "Zusatzthema · Unit 5", title: "A camp diary",
        rows: [
          ["diary", "Tagebuch", "g2-unit-5-pages-0"], ["Dear diary, …", "Liebes Tagebuch, …", "g2-unit-5-pages-1"], ["Yours, …", "Dein:e … (am Ende eines Briefes / Tagebuchs)", "g2-unit-5-pages-2"], ["to cook soup over the fire", "Suppe über dem Feuer kochen", "g2-unit-5-pages-3"],
          ["to go to sleep", "sich schlafen legen", "g2-unit-5-pages-4"], ["must (do / stop / …)", "(tun / aufhören / …) müssen", "g2-unit-5-pages-5"], ["My spell went wrong.", "Mein Zauberspruch ging schief / daneben.", "g2-unit-5-pages-6"], ["It made me sad.", "Es machte mich traurig.", "g2-unit-5-pages-7"],
          ["My potion made her hair orange.", "Mein Zaubertrank hat ihre Haare orange gefärbt / gemacht.", "g2-unit-5-pages-8"], ["to feel terrible", "sich schrecklich fühlen", "g2-unit-5-pages-9"], ["… didn’t work.", "… hat nicht funktioniert.", "g2-unit-5-pages-10"], ["broom", "Besen", "g2-unit-5-pages-11"],
          ["when the moon shines bright", "wenn der Mond hell leuchtet", "g2-unit-5-pages-12"], ["tears", "Tränen", "g2-unit-5-pages-13"], ["She wasn’t sure (if …).", "Sie war (sich) nicht sicher (, ob …).", "g2-unit-5-pages-14"], ["to miss home (too much)", "Zuhause (zu sehr) vermissen", "g2-unit-5-pages-15"],
          ["to be pretty sure that …", "(sich) ziemlich sicher sein, dass …", "g2-unit-5-pages-16"], ["to be the right thing (for …)", "das Richtige sein (für …)", "g2-unit-5-pages-17"], ["to be right", "Recht haben", "g2-unit-5-pages-18"]
        ]
      },
      {
        id: "g2-unit-6", grade: 2, kicker: "Unit 6 · A + B", title: "Free time",
        rows: [
          ["free time", "Freizeit", "g2-unit-6-0"], ["ironing board", "Bügelbrett", "g2-unit-6-1"], ["ironing, to iron", "Bügeln, bügeln", "g2-unit-6-2"], ["watering can", "Gießkanne", "g2-unit-6-3"], ["baseball bat", "Baseballschläger", "g2-unit-6-4"],
          ["collection of minerals", "Mineraliensammlung", "g2-unit-6-5"], ["controller", "Steuergerät, Joystick", "g2-unit-6-6"], ["wool and knitting needles", "Wolle und Stricknadeln", "g2-unit-6-7"], ["to take … to …", "… zu / in … mitnehmen", "g2-unit-6-8"],
          ["to bring – brought – brought", "(mit)bringen – brachte (mit) – (mit)gebracht", "g2-unit-6-9"], ["to do magic", "zaubern", "g2-unit-6-10"], ["whose", "wessen", "g2-unit-6-11"], ["mine", "meine:r/s", "g2-unit-6-12"], ["yours", "deine:r/s, eure:r/s, Ihre:r/s", "g2-unit-6-13"], ["his", "seine:r/s", "g2-unit-6-14"],
          ["hers", "ihre:r/s (Einzahl)", "g2-unit-6-15"], ["its", "seine:r/s, ihre:r/s (für Dinge und Tiere)", "g2-unit-6-16"], ["ours", "unser:e/r/s", "g2-unit-6-17"], ["theirs", "ihre:r/s (Mehrzahl)", "g2-unit-6-18"], ["to belong to …", "… gehören", "g2-unit-6-19"],
          ["to think – thought – thought", "denken – dachte – gedacht", "g2-unit-6-20"], ["…’s hobby is …", "Das Hobby von … ist …", "g2-unit-6-21"], ["to do origami", "Origami falten", "g2-unit-6-22"], ["to teach … how to …", "… lehren, wie man …", "g2-unit-6-23"], ["I’d like to see …", "Ich würde gerne … sehen.", "g2-unit-6-24"],
          ["a friend of mine / ours", "ein:e Freund:in von mir / uns", "g2-unit-6-25"], ["certainly", "sicherlich", "g2-unit-6-26"], ["skateboarding", "Skateboarden", "g2-unit-6-27"], ["painting", "Malen, Gemälde", "g2-unit-6-28"], ["gardening", "Gartenarbeit", "g2-unit-6-29"],
          ["to take pictures", "Bilder / Fotos machen", "g2-unit-6-30"], ["… is not a(n) …", "… ist kein:e …", "g2-unit-6-31"], ["dog leash", "Hundeleine", "g2-unit-6-32"], ["unusual", "ungewöhnlich", "g2-unit-6-33"], ["to put on gloves", "Handschuhe anziehen", "g2-unit-6-34"], ["goal", "Tor (auch: Ziel)", "g2-unit-6-35"],
          ["goalkeeper", "Torwart, Torhüter:in", "g2-unit-6-36"], ["football pitch", "Fußballplatz", "g2-unit-6-37"], ["at the top (of …)", "(ganz) oben, an der Spitze (auf / bei …)", "g2-unit-6-38"], ["at the bottom (of …)", "(ganz) unten (auf / bei …)", "g2-unit-6-39"], ["in the middle", "in der Mitte", "g2-unit-6-40"],
          ["in the bottom right / left corner", "im rechten / linken unteren Eck", "g2-unit-6-41"], ["to stretch", "(sich) dehnen", "g2-unit-6-42"], ["to hold up a sign", "ein Zeichen / Schild hochhalten", "g2-unit-6-43"], ["drink", "Getränk", "g2-unit-6-44"], ["player from the other team", "Spieler:in des anderen Teams", "g2-unit-6-45"],
          ["to foul …", "… foulen (beim Sport)", "g2-unit-6-46"], ["on the field", "auf dem (Spiel-)Feld", "g2-unit-6-47"], ["to do nothing", "nichts tun", "g2-unit-6-48"], ["to run towards …", "auf … zulaufen", "g2-unit-6-49"], ["to score (a goal)", "punkten, treffen, Punkte erzielen (ein Tor schießen)", "g2-unit-6-50"],
          ["to carry a player (off the field)", "eine:n Spieler:in vom Feld tragen", "g2-unit-6-51"], ["It is 4 to 2.", "Es steht 4 zu 2.", "g2-unit-6-52"], ["to give … to … (= person)", "… (= Person) geben", "g2-unit-6-53"], ["bucket", "Kübel", "g2-unit-6-54"], ["to stand around", "herumstehen", "g2-unit-6-55"], ["to kick the ball", "den Ball kicken", "g2-unit-6-56"], ["to cheer", "jubeln", "g2-unit-6-57"]
        ]
      },
      {
        id: "g2-unit-6-pages", grade: 2, kicker: "Zusatzthema · Unit 6", title: "Which free time type are you?",
        rows: [
          ["stressed", "gestresst", "g2-unit-6-pages-0"], ["to take things easy", "Dinge leichtnehmen", "g2-unit-6-pages-1"], ["(to feel) nervous", "(sich) nervös (fühlen)", "g2-unit-6-pages-2"], ["to spend time with …", "Zeit mit … verbringen", "g2-unit-6-pages-3"],
          ["to meet people on the internet", "Leute im Internet kennenlernen / treffen", "g2-unit-6-pages-4"], ["to sit down in front of a computer", "sich vor einen Computer setzen", "g2-unit-6-pages-5"], ["to look up from (the screen)", "seinen Blick von (dem Bildschirm) erheben", "g2-unit-6-pages-6"],
          ["already (dark outside)", "schon (dunkel draußen)", "g2-unit-6-pages-7"], ["holiday on an island", "Urlaub auf einer Insel", "g2-unit-6-pages-8"], ["4-year-old daughter", "vierjährige Tochter", "g2-unit-6-pages-9"], ["sports champ", "ein Champion im Sport", "g2-unit-6-pages-10"], ["animal lover", "Tierliebhaber:in", "g2-unit-6-pages-11"], ["to go for a run", "laufen gehen", "g2-unit-6-pages-12"]
        ]
      },
      {
        id: "g2-unit-7", grade: 2, kicker: "Unit 7", title: "Unit 7 vocabulary",
        rows: [
          ["famous", "berühmt", "g2-unit-7-0"], ["deep down in the lake", "tief unten im See", "g2-unit-7-1"], ["to play tricks on (tourists)", "(Touristen) einen Streich spielen", "g2-unit-7-2"], ["to show … to … (= a person)", "… (= einer Person) zeigen", "g2-unit-7-3"],
          ["parts of my body", "Teile meines Körpers", "g2-unit-7-4"], ["That’s fun!", "Das macht Spaß!", "g2-unit-7-5"], ["fun factor", "Spaßfaktor", "g2-unit-7-6"], ["risk", "Risiko", "g2-unit-7-7"], ["Don’t you think (that) …", "Denkst du nicht auch, (dass) …", "g2-unit-7-8"],
          ["dinosaur", "Dinosaurier", "g2-unit-7-9"], ["long neck", "langer Hals", "g2-unit-7-10"], ["Don’t you worry.", "Mach dir keine Sorgen.", "g2-unit-7-11"], ["history tour", "Geschichtsreise", "g2-unit-7-12"], ["a great day out", "ein großartiger Tag draußen / auswärts", "g2-unit-7-13"],
          ["times", "Zeiten (z. B. Abfahrtszeiten)", "g2-unit-7-14"], ["to agree on …", "sich auf … einigen", "g2-unit-7-15"], ["north / south / west / east of …", "nördlich / südlich / westlich / östlich von …", "g2-unit-7-16"], ["in the north / south / west / east of …", "im Norden / Süden / Westen / Osten von …", "g2-unit-7-17"]
        ]
      },
      {
        id: "g2-unit-7-pages", grade: 2, kicker: "Zusatzthema · Unit 7", title: "Who is better?",
        rows: [
          ["(to have a) visitor", "(eine:n) Besucher:in (haben)", "g2-unit-7-pages-0"], ["dragon", "Drache", "g2-unit-7-pages-1"], ["What do you mean?", "Wie meinst du das?", "g2-unit-7-pages-2"], ["That can’t be true!", "Das kann nicht wahr sein!", "g2-unit-7-pages-3"], ["That’s true.", "Das stimmt. / Das ist richtig.", "g2-unit-7-pages-4"],
          ["battle of the creatures", "Schlacht der Kreaturen", "g2-unit-7-pages-5"], ["unicorn", "Einhorn", "g2-unit-7-pages-6"], ["versus (vs.)", "gegen, im Vergleich zu", "g2-unit-7-pages-7"], ["tastier than …", "leckerer / schmackhafter als …", "g2-unit-7-pages-8"], ["healthier than …", "gesünder als …", "g2-unit-7-pages-9"],
          ["stranger", "Fremde:r", "g2-unit-7-pages-10"], ["Let’s have a race!", "Lass(t) uns ein Wettrennen veranstalten.", "g2-unit-7-pages-11"], ["Ready, steady, go!", "Auf die Plätze, fertig, los!", "g2-unit-7-pages-12"], ["Hey guys!", "Hallo Leute!", "g2-unit-7-pages-13"], ["surely", "sicherlich, mit Sicherheit", "g2-unit-7-pages-14"],
          ["cos (short form of ‘because’)", "weil, denn", "g2-unit-7-pages-15"], ["I’m as happy as can be.", "Ich bin so glücklich, wie man nur sein kann.", "g2-unit-7-pages-16"]
        ]
      },
      {
        id: "g2-unit-8", grade: 2, kicker: "Unit 8 · A + B", title: "Animals are amazing / Special pets",
        rows: [
          ["fantastic", "fantastisch", "g2-unit-8-0"], ["three-toed sloth", "Dreifingerfaultier", "g2-unit-8-1"], ["chimp", "Schimpanse", "g2-unit-8-2"], ["size", "Größe", "g2-unit-8-3"], ["milli- / centimetre, metre", "Millimeter (mm), Zentimeter (cm), Meter (m)", "g2-unit-8-4"],
          ["centimetre, centimetres (cm)", "Zentimeter (cm)", "g2-unit-8-5"], ["millimetre, millimetres (mm)", "Millimeter (mm)", "g2-unit-8-6"], ["weight", "Gewicht", "g2-unit-8-7"], ["gram, kilogram", "Gramm (g), Kilogramm (kg)", "g2-unit-8-8"], ["about 20 centimetres", "circa 20 Zentimeter", "g2-unit-8-9"],
          ["between 0.7 and 1.1 kg", "zwischen 0,7 und 1,1 kg", "g2-unit-8-10"], ["20 to 25 centimetres", "20 bis 25 Zentimeter", "g2-unit-8-11"], ["for up to 18 hours a day", "bis zu 18 Stunden lang pro Tag", "g2-unit-8-12"], ["nuts", "Nüsse", "g2-unit-8-13"], ["crab", "Krabbe", "g2-unit-8-14"],
          ["to lose an arm / a leg / a tail", "einen Arm / ein Bein / einen Schwanz verlieren", "g2-unit-8-15"], ["to grow body parts again", "Körperteile nachbilden / nachwachsen lassen", "g2-unit-8-16"], ["to run at 112 kilometres an hour", "112 Stundenkilometer (km/h) laufen", "g2-unit-8-17"], ["almost as fast as a car", "fast so schnell wie ein Auto", "g2-unit-8-18"],
          ["an Austrian motorway", "eine österreichische Autobahn", "g2-unit-8-19"], ["dung", "Mist, Dung", "g2-unit-8-20"], ["powerful insect", "kräftiges / starkes Insekt", "g2-unit-8-21"], ["to lift", "(hoch)heben", "g2-unit-8-22"], ["to move 4 metres an hour", "sich 4 Meter pro Stunde bewegen", "g2-unit-8-23"], ["slime", "Schleim", "g2-unit-8-24"],
          ["to live (about 1000m below the sea level)", "(circa 1000 m unter dem Meeresspiegel) leben", "g2-unit-8-25"], ["to believe", "glauben", "g2-unit-8-26"], ["(a different) shape", "(eine andere) Form", "g2-unit-8-27"], ["in / during the break", "in / während der Pause", "g2-unit-8-28"], ["heavy", "schwer", "g2-unit-8-29"],
          ["the slowest / fastest / laziest", "der / die / das langsamste / schnellste / faulste", "g2-unit-8-30"], ["the most amazing / intelligent / beautiful animal", "das erstaunlichste / intelligenteste / schönste Tier", "g2-unit-8-31"], ["ugly – uglier – the ugliest", "hässlich – hässlicher – der / die / das hässlichste", "g2-unit-8-32"], ["as strong as a dung beetle", "so stark wie ein Mistkäfer", "g2-unit-8-33"],
          ["as fast as a cheetah", "so schnell wie ein Gepard", "g2-unit-8-34"], ["(fish) tank", "Aquarium", "g2-unit-8-35"], ["to keep (an axolotl in a fish tank)", "(einen Axolotl in einem Aquarium) halten", "g2-unit-8-36"], ["to count (to …)", "(bis …) zählen", "g2-unit-8-37"], ["That’s why it’s so difficult.", "Deshalb ist es so schwierig.", "g2-unit-8-38"],
          ["They are all different colours.", "Sie haben alle unterschiedliche Farben.", "g2-unit-8-39"], ["How much …?", "Wie viel …?", "g2-unit-8-40"], ["How many …?", "Wie viele …?", "g2-unit-8-41"], ["a lot of / lots of …", "viel(e) …", "g2-unit-8-42"], ["a little (milk)", "ein bisschen (Milch)", "g2-unit-8-43"], ["a few (plants)", "ein paar (Pflanzen)", "g2-unit-8-44"],
          ["twice a day", "zweimal am Tag", "g2-unit-8-45"], ["fat", "dick, fett", "g2-unit-8-46"], ["How much money do I need to …?", "Wie viel Geld brauche ich, um zu …?", "g2-unit-8-47"], ["second-hand", "gebraucht", "g2-unit-8-48"], ["… is having babies", "… bekommt Nachwuchs", "g2-unit-8-49"], ["All we need is …", "Alles, was wir brauchen, ist …", "g2-unit-8-50"],
          ["food bowl", "Futternapf, Futterschale", "g2-unit-8-51"], ["budgies", "Wellensittiche", "g2-unit-8-52"], ["different kinds of …", "verschiedene Arten von …", "g2-unit-8-53"], ["(fish) species", "(Fisch-)Arten", "g2-unit-8-54"]
        ]
      },
      {
        id: "g2-unit-8-pages", grade: 2, kicker: "Zusatzthema · Unit 8", title: "Ask our expert",
        rows: [
          ["announcer", "Sprecher:in", "g2-unit-8-pages-0"], ["to invite … to …", "… zu … einladen", "g2-unit-8-pages-1"], ["to take a lot of time", "viel Zeit (ver)brauchen", "g2-unit-8-pages-2"], ["to think about …", "über … nachdenken", "g2-unit-8-pages-3"], ["for a moment", "einen Moment lang", "g2-unit-8-pages-4"],
          ["to take your pet for a walk (on a leash)", "dein Haustier zu einem Spaziergang ausführen (an der Leine)", "g2-unit-8-pages-5"], ["neighbour", "Nachbar:in", "g2-unit-8-pages-6"], ["It’s better not to get a pet.", "Es ist besser, sich kein Haustier anzuschaffen.", "g2-unit-8-pages-7"], ["to start with …", "mit … anfangen / beginnen", "g2-unit-8-pages-8"],
          ["easy to look after", "pflegeleicht", "g2-unit-8-pages-9"], ["cheap / easy to keep", "billig / einfach in der Haltung", "g2-unit-8-pages-10"], ["noisy and dirty", "laut und schmutzig", "g2-unit-8-pages-11"], ["No way!", "Nie im Leben!", "g2-unit-8-pages-12"], ["… amaze(s) me", "… versetzt / versetzen mich ins Staunen", "g2-unit-8-pages-13"], ["truly", "wirklich, wahrhaftig", "g2-unit-8-pages-14"]
        ]
      },
      {
        id: "g2-unit-9", grade: 2, kicker: "Unit 9 · A + B", title: "Superpowers",
        rows: [
          ["to be good at (maths)", "gut in (Mathe) sein", "g2-unit-9-0"], ["superpowers", "Superkräfte", "g2-unit-9-1"], ["at …’s house / place", "bei … (zu Hause)", "g2-unit-9-2"], ["maths potion", "Mathe-Zaubertrank", "g2-unit-9-3"], ["recipe", "Kochrezept", "g2-unit-9-4"],
          ["to put in (some salt)", "(etwas Salz) hineingeben", "g2-unit-9-5"], ["chocolate biscuit", "Schokokeks", "g2-unit-9-6"], ["to mix together", "zusammenmischen", "g2-unit-9-7"], ["to add (broccoli)", "(Brokkoli) hinzufügen", "g2-unit-9-8"], ["hot chocolate", "Trinkschokolade / Kakao", "g2-unit-9-9"],
          ["half a litre", "ein halber Liter", "g2-unit-9-10"], ["Wait until (it is cool).", "Warte, bis (es kühl / abgekühlt ist).", "g2-unit-9-11"], ["two pieces of (garlic)", "zwei Stücke (Knoblauch)", "g2-unit-9-12"], ["raspberry, raspberries", "Himbeere(n)", "g2-unit-9-13"], ["Shake everything (for 3 minutes).", "Schüttle alles (3 Minuten lang).", "g2-unit-9-14"],
          ["to pour … onto / into …", "… auf / in … (hinein-/hinauf-)schütten", "g2-unit-9-15"], ["drop(s)", "Tropfen", "g2-unit-9-16"], ["five exercises", "fünf Übungen", "g2-unit-9-17"], ["wizard", "Zauberer, Zauberin", "g2-unit-9-18"], ["answer", "Antwort", "g2-unit-9-19"], ["What’s happening?", "Was passiert gerade?", "g2-unit-9-20"],
          ["to come from …", "von … (her)kommen", "g2-unit-9-21"], ["There are … everywhere.", "Überall sind …", "g2-unit-9-22"], ["ready", "fertig", "g2-unit-9-23"], ["answering machine", "Anrufbeantworter", "g2-unit-9-24"], ["lab(oratory)", "Labor", "g2-unit-9-25"], ["first visit to …", "erster Besuch bei …", "g2-unit-9-26"],
          ["to walk into …", "in … hineingehen", "g2-unit-9-27"], ["jar", "Gefäß, Krug, Becher", "g2-unit-9-28"], ["tadpoles", "Kaulquappen", "g2-unit-9-29"], ["to not see … anywhere", "… nirgendwo sehen", "g2-unit-9-30"], ["to undo a spell", "einen Zauberspruch rückgängig machen", "g2-unit-9-31"],
          ["to send – sent – sent", "senden – sendete – gesendet", "g2-unit-9-32"], ["to turn into …", "sich in … verwandeln", "g2-unit-9-33"], ["to follow …", "… folgen, … befolgen (auch: jemanden verfolgen)", "g2-unit-9-34"], ["to have to (find)", "(finden) müssen", "g2-unit-9-35"], ["somewhere", "irgendwo(hin)", "g2-unit-9-36"],
          ["(to look) everywhere", "überall (schauen / nachsehen)", "g2-unit-9-37"], ["to not find … anywhere", "… nirgendwo finden", "g2-unit-9-38"], ["to fly in", "hereinfliegen", "g2-unit-9-39"], ["to keep you fit and healthy", "dich fit und gesund halten", "g2-unit-9-40"], ["delicious", "köstlich, lecker, schmackhaft", "g2-unit-9-41"],
          ["Let’s see.", "Schauen wir mal.", "g2-unit-9-42"], ["at first", "zuerst", "g2-unit-9-43"], ["anything, anybody, anywhere", "irgendetwas, irgendwer, irgendwo", "g2-unit-9-44"], ["without", "ohne", "g2-unit-9-45"], ["at the same time", "zur gleichen Zeit", "g2-unit-9-46"], ["in the same place", "am selben Ort / Platz", "g2-unit-9-47"], ["clean and tidy", "sauber und ordentlich", "g2-unit-9-48"], ["half an hour", "eine halbe Stunde", "g2-unit-9-49"]
        ]
      },
      {
        id: "g2-unit-9-pages", grade: 2, kicker: "Zusatzthema · Unit 9", title: "Superfood for superpowers",
        rows: [
          ["at the market", "auf dem Markt", "g2-unit-9-pages-0"], ["(at a) stand", "(bei einem) Marktstand", "g2-unit-9-pages-1"], ["foods", "Lebensmittel", "g2-unit-9-pages-2"], ["ginger", "Ingwer", "g2-unit-9-pages-3"], ["seaweed", "Seegras", "g2-unit-9-pages-4"], ["dried grasshoppers", "getrocknete Grashüpfer", "g2-unit-9-pages-5"],
          ["a cup of ice", "eine Tasse Eis", "g2-unit-9-pages-6"], ["two handfuls of …", "zwei Hände voll …", "g2-unit-9-pages-7"], ["coconut milk", "Kokosmilch", "g2-unit-9-pages-8"], ["bowl", "Schüssel", "g2-unit-9-pages-9"], ["smooth", "glatt, gleichmäßig", "g2-unit-9-pages-10"], ["creamy", "cremig", "g2-unit-9-pages-11"],
          ["to pour (… into a glass)", "(… in ein Glas) gießen / schütten", "g2-unit-9-pages-12"], ["fish sticks (AE) / fish fingers (BE)", "Fischstäbchen", "g2-unit-9-pages-13"], ["coke", "Cola", "g2-unit-9-pages-14"], ["to spend your free time", "deine Freizeit verbringen", "g2-unit-9-pages-15"], ["to have a cookie", "ein Keks essen", "g2-unit-9-pages-16"], ["now and then", "ab und zu, hin und wieder", "g2-unit-9-pages-17"]
        ]
      },
      {
        id: "g2-unit-10", grade: 2, kicker: "Unit 10 · A + B", title: "Future times",
        rows: [
          ["dream job", "Traumberuf", "g2-unit-10-0"], ["Listen up!", "Horch(t) her!", "g2-unit-10-1"], ["I have to be (good at …); I have to do …", "Ich muss (gut) sein (in …) / … tun", "g2-unit-10-2"], ["He / She has to be (good at …) / has to do …", "Er / Sie muss (gut) sein (in …) / … tun", "g2-unit-10-3"],
          ["I don’t have to be / do …; He / She doesn’t have to be / do …", "Ich muss nicht … sein / tun; Er / Sie muss nicht … sein / tun", "g2-unit-10-4"], ["vet", "Tierärztin, Tierarzt", "g2-unit-10-5"], ["hospital", "Krankenhaus", "g2-unit-10-6"], ["car mechanic", "Automechaniker:in", "g2-unit-10-7"],
          ["painter", "Maler:in", "g2-unit-10-8"], ["inventor", "Erfinder:in", "g2-unit-10-9"], ["to invent (a machine)", "(eine Maschine) erfinden", "g2-unit-10-10"], ["to sell", "verkaufen", "g2-unit-10-11"], ["to earn a lot of money", "eine Menge Geld verdienen", "g2-unit-10-12"], ["musician", "Musiker:in", "g2-unit-10-13"],
          ["police officer", "Polizist:in", "g2-unit-10-14"], ["nurse", "Krankenschwester, Krankenpfleger", "g2-unit-10-15"], ["secretary", "Sekretär:in", "g2-unit-10-16"], ["shop assistant", "Verkäufer:in", "g2-unit-10-17"], ["footballer, football player", "Fußballspieler:in", "g2-unit-10-18"], ["to have great ideas", "großartige Ideen haben", "g2-unit-10-19"], ["plans for the future", "Zukunftspläne", "g2-unit-10-20"],
          ["in 2060", "(im Jahr) 2060", "g2-unit-10-21"], ["crystal ball", "Glaskugel, Kristallkugel", "g2-unit-10-22"], ["factory", "Fabrik", "g2-unit-10-23"], ["crowded street", "überfüllte Straße", "g2-unit-10-24"], ["electric car", "Elektroauto", "g2-unit-10-25"], ["robot", "Roboter", "g2-unit-10-26"], ["spaceship", "Raumschiff", "g2-unit-10-27"], ["petrol station", "Tankstelle", "g2-unit-10-28"], ["pavement", "Gehsteig, Gehweg", "g2-unit-10-29"], ["rubbish", "Müll, Abfall, Gerümpel", "g2-unit-10-30"],
          ["sea animals", "Meerestiere", "g2-unit-10-31"], ["plastic bottle", "Plastikflasche", "g2-unit-10-32"], ["plastic bag", "Plastiksackerl, Plastiktasche", "g2-unit-10-33"], ["to see the future", "die Zukunft (vorher)sehen", "g2-unit-10-34"], ["too many people", "zu viele Leute", "g2-unit-10-35"], ["Oh dear, …", "Ach du meine Güte, … / Ach herrje, …", "g2-unit-10-36"],
          ["to make electricity", "Elektrizität erzeugen", "g2-unit-10-37"], ["to fly to Mars / the moon", "zum Mars / Mond fliegen", "g2-unit-10-38"], ["(to be) safe", "sicher (sein)", "g2-unit-10-39"], ["accident", "Unfall", "g2-unit-10-40"], ["only", "nur, lediglich, ausschließlich", "g2-unit-10-41"], ["poem", "Gedicht", "g2-unit-10-42"]
        ]
      },
      {
        id: "g2-unit-10-pages", grade: 2, kicker: "Zusatzthema · Unit 10", title: "Tech of the future",
        rows: [
          ["driver", "Fahrer:in", "g2-unit-10-pages-0"], ["to imagine …", "sich … vorstellen", "g2-unit-10-pages-1"], ["to enjoy the ride", "die Fahrt genießen", "g2-unit-10-pages-2"], ["to sleep", "schlafen", "g2-unit-10-pages-3"], ["to be different from …", "anders sein als …", "g2-unit-10-pages-4"], ["to break down", "kaputtgehen", "g2-unit-10-pages-5"],
          ["to take … to …", "… zu … bringen", "g2-unit-10-pages-6"], ["to use …", "… verwenden", "g2-unit-10-pages-7"], ["to wish", "(sich) wünschen", "g2-unit-10-pages-8"], ["to save the planet", "den Planeten retten", "g2-unit-10-pages-9"], ["That’s not the only thing … has to offer.", "Das ist nicht das Einzige, was … zu bieten hat.", "g2-unit-10-pages-10"], ["to take you wherever you want to go", "dich hinbringen, wo immer du hin möchtest", "g2-unit-10-pages-11"],
          ["(your favourite) TV series", "(deine Lieblings-)Fernsehserie", "g2-unit-10-pages-12"], ["to hurt yourself (badly)", "dich (schwer) verletzen", "g2-unit-10-pages-13"], ["the nearest (hospital)", "das nächste / nächstgelegene (Krankenhaus)", "g2-unit-10-pages-14"], ["hardly ever", "kaum", "g2-unit-10-pages-15"], ["to worry about (the price of …)", "sich Sorgen machen um (den Preis von …)", "g2-unit-10-pages-16"], ["to become as old as a tree", "so alt wie ein Baum werden", "g2-unit-10-pages-17"], ["a future as bright as can be", "eine Zukunft, die so strahlend / vielversprechend ist, wie nur möglich", "g2-unit-10-pages-18"]
        ]
      },
      {
        id: "g2-unit-11", grade: 2, kicker: "Unit 11 · A + B", title: "A class trip / London",
        rows: [
          ["to go on a class trip (next month)", "(nächsten Monat) auf Klassenreise fahren", "g2-unit-11-0"], ["to take … on a trip", "mit … verreisen", "g2-unit-11-1"], ["too far away", "zu weit weg", "g2-unit-11-2"], ["to take … to …", "… nach … mitnehmen", "g2-unit-11-3"], ["Brandenburg Gate", "Brandenburger Tor", "g2-unit-11-4"],
          ["too expensive", "zu teuer", "g2-unit-11-5"], ["(to find) a cheap hostel", "eine günstige Jugendherberge (finden)", "g2-unit-11-6"], ["That’s not polite.", "Das ist nicht höflich.", "g2-unit-11-7"], ["Could we …, please?", "Könnten wir bitte …?", "g2-unit-11-8"], ["That sounds great.", "Das klingt großartig.", "g2-unit-11-9"],
          ["Thank you very much. – You are (very) welcome.", "Vielen Dank. – (Sehr) gern geschehen.", "g2-unit-11-10"], ["to get there", "dorthin kommen", "g2-unit-11-11"], ["how to (be polite in class)", "wie man (in der Klasse höflich ist)", "g2-unit-11-12"], ["May I …?", "Darf ich …? / Dürfte ich …?", "g2-unit-11-13"], ["to leave the room", "den Raum verlassen", "g2-unit-11-14"],
          ["Could you tell me …?", "Könntest du mir sagen, …?", "g2-unit-11-15"], ["to take … with you (to / on …)", "… mitnehmen (zu / nach / auf …)", "g2-unit-11-16"], ["map of London", "Karte von London", "g2-unit-11-17"], ["heavy rucksack / backpack", "schwerer Rucksack", "g2-unit-11-18"], ["to travel", "reisen", "g2-unit-11-19"], ["travelling", "das Reisen", "g2-unit-11-20"],
          ["to want somebody to …", "wollen, dass jemand … ist / etwas macht", "g2-unit-11-21"], ["flag", "Flagge, Fahne", "g2-unit-11-22"], ["the Tube", "Londoner U-Bahn", "g2-unit-11-23"], ["below", "unterhalb", "g2-unit-11-24"], ["waxworks", "Wachsfiguren", "g2-unit-11-25"], ["famous people", "berühmte Leute", "g2-unit-11-26"], ["London Dungeon", "Touristenattraktion mit blutrünstiger Geschichte", "g2-unit-11-27"],
          ["space shuttle", "Raumschiff", "g2-unit-11-28"], ["to land on the moon", "auf dem Mond landen", "g2-unit-11-29"], ["Science Museum", "Wissenschaftsmuseum", "g2-unit-11-30"], ["double decker bus", "Doppeldeckerbus", "g2-unit-11-31"], ["London Eye", "das höchste Riesenrad Europas (in London)", "g2-unit-11-32"], ["the Houses of Parliament", "Parlamentsgebäude", "g2-unit-11-33"], ["bell", "Glocke", "g2-unit-11-34"],
          ["clock tower", "Uhrenturm", "g2-unit-11-35"], ["Big Ben", "Stundenglocke der Uhr im Londoner Parlamentsgebäude", "g2-unit-11-36"], ["to go sightseeing", "Sehenswürdigkeiten besichtigen", "g2-unit-11-37"], ["building(s)", "Gebäude", "g2-unit-11-38"], ["Madame Tussaud’s", "Wachsfigurenmuseum", "g2-unit-11-39"], ["I don’t like them at all. – Neither do I.", "Ich mag sie überhaupt nicht. – Ich auch nicht.", "g2-unit-11-40"],
          ["I think our trip to London will be great. – So do I.", "Ich denke, unsere Reise nach London wird toll. – Ich auch.", "g2-unit-11-41"], ["the oldest underground train in the world", "die älteste U-Bahn der Welt", "g2-unit-11-42"], ["sights", "Sehenswürdigkeiten", "g2-unit-11-43"], ["to ring", "läuten", "g2-unit-11-44"], ["to agree (with …)", "(…) zustimmen", "g2-unit-11-45"], ["a great view over London", "ein großartiger Ausblick über London", "g2-unit-11-46"]
        ]
      },
      {
        id: "g2-unit-11-pages", grade: 2, kicker: "Zusatzthema · Unit 11", title: "Travelling on the Tube",
        rows: [
          ["train", "Zug", "g2-unit-11-pages-0"], ["No worries.", "Keine Sorge.", "g2-unit-11-pages-1"], ["First, …", "Zuerst …", "g2-unit-11-pages-2"], ["Northern Line", "U-Bahn-Linie (in London) von Nord nach Süd", "g2-unit-11-pages-3"], ["circle", "Kreis", "g2-unit-11-pages-4"], ["at some stations", "bei manchen Haltestellen", "g2-unit-11-pages-5"],
          ["to mean", "bedeuten", "g2-unit-11-pages-6"], ["to change (at …) to (another Tube line)", "(in / bei …) in (eine andere U-Bahn-Linie) umsteigen", "g2-unit-11-pages-7"], ["to tell … the way to …", "… den Weg nach / zu … erklären", "g2-unit-11-pages-8"], ["to take the … Line to …", "die … Linie nach / zu … nehmen", "g2-unit-11-pages-9"], ["for free", "gratis, kostenlos", "g2-unit-11-pages-10"],
          ["… is such a(n) …", "… ist so / solch ein:e …", "g2-unit-11-pages-11"], ["up in the air", "(hoch) in die Luft hinauf", "g2-unit-11-pages-12"], ["to have some afternoon tea", "nachmittags Tee trinken", "g2-unit-11-pages-13"], ["to be ready to explore …", "bereit sein … zu erforschen / entdecken", "g2-unit-11-pages-14"], ["awesome", "fantastisch, hammermäßig", "g2-unit-11-pages-15"]
        ]
      },
      {
        id: "g2-unit-12", grade: 2, kicker: "Unit 12 · A + B", title: "Three days in London",
        rows: [
          ["to write – wrote – written", "schreiben – schrieb – geschrieben", "g2-unit-12-0"], ["report", "Bericht, Reportage", "g2-unit-12-1"], ["to get lost (in / at …)", "(in / bei / auf …) verloren gehen", "g2-unit-12-2"], ["on the Thames", "auf der Themse (Fluss)", "g2-unit-12-3"], ["Camden Market", "Ansammlung von Märkten im Londoner Bezirk Camden Town", "g2-unit-12-4"],
          ["to stay in groups of three", "in Dreiergruppen bleiben", "g2-unit-12-5"], ["to start out", "losstarten, aufbrechen", "g2-unit-12-6"], ["stand", "Verkaufsstand", "g2-unit-12-7"], ["all sorts of things", "alle möglichen Dinge", "g2-unit-12-8"], ["to panic", "die Nerven wegschmeißen", "g2-unit-12-9"], ["to be lost", "verloren (gegangen) sein", "g2-unit-12-10"],
          ["The mobile phone rang.", "Das Handy läutete.", "g2-unit-12-11"], ["I told you (…).", "Ich habe (es) dir (doch) gesagt (, dass …).", "g2-unit-12-12"], ["to be on your way back to …", "auf dem / deinem Rückweg zu / nach … sein", "g2-unit-12-13"], ["to turn right / left (into … Street)", "nach rechts / links (in die … Straße) abbiegen", "g2-unit-12-14"],
          ["at the next crossing", "bei der nächsten Kreuzung", "g2-unit-12-15"], ["to go straight (on)", "geradeaus (weiter)gehen", "g2-unit-12-16"], ["to walk along …", "… entlanggehen", "g2-unit-12-17"], ["to go / walk past … (on your right / left)", "an … (zu deiner Rechten / Linken) vorbeigehen", "g2-unit-12-18"], ["at the next traffic lights", "bei der nächsten Ampel", "g2-unit-12-19"],
          ["… is on the left.", "… ist auf der linken Seite.", "g2-unit-12-20"], ["You can’t miss it.", "Du kannst es (gar) nicht übersehen.", "g2-unit-12-21"], ["on the street", "auf der Straße", "g2-unit-12-22"], ["to ask somebody for the way", "jemanden nach dem Weg fragen", "g2-unit-12-23"], ["to tell … to …", "… sagen, dass sie / er … tun soll", "g2-unit-12-24"],
          ["to draw", "zeichnen", "g2-unit-12-25"], ["Excuse me, …", "Entschuldige / Entschuldigt / Entschuldigen Sie (mich), …", "g2-unit-12-26"], ["to go out of …", "aus … hinausgehen", "g2-unit-12-27"], ["phone shop", "Telefonladen, Handygeschäft", "g2-unit-12-28"], ["to have a sandwich", "ein Sandwich essen", "g2-unit-12-29"], ["(must) – must not", "(müssen) – nicht dürfen", "g2-unit-12-30"],
          ["to wait until …", "warten bis …", "g2-unit-12-31"], ["in my pocket", "in meiner Hosentasche", "g2-unit-12-32"], ["to play ball", "Ball spielen", "g2-unit-12-33"], ["to look (clever)", "(klug / clever) aussehen (to look auch: (drein)schauen)", "g2-unit-12-34"], ["shiny", "glänzend, funkelnd", "g2-unit-12-35"], ["to feel (like …)", "sich (wie …) anfühlen", "g2-unit-12-36"],
          ["statue", "Statue, Standbild, Bildsäule", "g2-unit-12-37"], ["to fall down and break", "hinunterfallen und (zer)brechen", "g2-unit-12-38"], ["to smile", "lächeln", "g2-unit-12-39"], ["to be (not) allowed to", "(nicht) dürfen", "g2-unit-12-40"], ["at the museum / park", "im Museum / Park", "g2-unit-12-41"], ["to have to do …", "… tun müssen", "g2-unit-12-42"],
          ["to know what it’s like", "wissen, wie es ist / sich anfühlt", "g2-unit-12-43"], ["disaster", "Unglück, Katastrophe, Unheil, Desaster", "g2-unit-12-44"], ["to pay money for …", "Geld bezahlen für …", "g2-unit-12-45"], ["(in) Hyde Park", "(im) Hyde Park", "g2-unit-12-46"], ["one place at a time", "nur ein(en) Ort auf einmal", "g2-unit-12-47"]
        ]
      },
      {
        id: "g2-unit-12-pages", grade: 2, kicker: "Zusatzthema · Unit 12", title: "Mira’s magic bus tour",
        rows: [
          ["maze", "Irrgarten, Labyrinth", "g2-unit-12-pages-0"], ["to have tips for …", "für … Tipps / Ratschläge haben (tips auch: Trinkgeld)", "g2-unit-12-pages-1"], ["to find your way out", "den / deinen Weg hinaus finden", "g2-unit-12-pages-2"], ["to go in pairs", "zu zweit / in Paaren gehen", "g2-unit-12-pages-3"],
          ["to go into a different direction", "in eine andere Richtung gehen", "g2-unit-12-pages-4"], ["ladder", "Leiter", "g2-unit-12-pages-5"], ["to get out", "hinausgehen, rauskommen", "g2-unit-12-pages-6"], ["drinking fountain", "Trinkwasserbrunnen", "g2-unit-12-pages-7"], ["information centre", "Informationszentrum", "g2-unit-12-pages-8"], ["key", "Schlüssel (auch: Lösung)", "g2-unit-12-pages-9"], ["entry and exit", "Eingang und Ausgang", "g2-unit-12-pages-10"], ["to cross the bridge", "die Brücke überqueren", "g2-unit-12-pages-11"]
        ]
      },
      {
        id: "g2-unit-13", grade: 2, kicker: "Unit 13 · A + B", title: "Look at that!",
        rows: [
          ["Have you ever … (+ 3rd form)?", "Hast du schon jemals … (+ 3. Verbform)?", "g2-unit-13-0"], ["Has he / she / it ever … (+ 3rd form)?", "Hat er / sie / es schon jemals … (+ 3. Verbform)?", "g2-unit-13-1"], ["to slip – slipped – slipped", "ausrutschen – rutschte aus – ausgerutscht", "g2-unit-13-2"], ["banana skin", "Bananenschale", "g2-unit-13-3"],
          ["to change (the colour of your / their / his / her hair)", "(deine / deren / seine / ihre Haarfarbe ver)ändern", "g2-unit-13-4"], ["to dye your hair", "deine Haare färben", "g2-unit-13-5"], ["to cheat (in a test)", "(bei einer Schularbeit) schummeln", "g2-unit-13-6"], ["to be pretty sure (that …)", "ziemlich sicher sein (, dass …)", "g2-unit-13-7"],
          ["truth or dare", "Wahrheit oder Pflicht (Spiel)", "g2-unit-13-8"], ["to play – played – played", "spielen – spielte – gespielt", "g2-unit-13-9"], ["(a) kind of …", "(eine) Art von …", "g2-unit-13-10"], ["I’ll take …", "Ich nehme …", "g2-unit-13-11"], ["I want you to …", "Ich möchte, dass du …", "g2-unit-13-12"], ["I completely forgot.", "Ich habe das / es vollkommen vergessen!", "g2-unit-13-13"],
          ["experiences", "Erfahrungen", "g2-unit-13-14"], ["questionnaire", "Fragebogen", "g2-unit-13-15"], ["to find (out) – found (out) – found (out)", "(heraus)finden – fand (heraus) – (heraus)gefunden", "g2-unit-13-16"], ["to touch – touched – touched", "berühren – berührte – berührt", "g2-unit-13-17"], ["lots of times", "viele Male", "g2-unit-13-18"],
          ["in the beginning", "am Anfang, zuerst", "g2-unit-13-19"], ["to lie – lied – lied", "lügen – log – gelogen", "g2-unit-13-20"], ["snail", "Schnecke", "g2-unit-13-21"], ["What have you done?", "Was hast du / habt ihr / haben Sie getan / angestellt?", "g2-unit-13-22"], ["have / has just … (+ 3rd form)", "habe / hast / hat / haben / habt soeben … (+ 3. Verbform)", "g2-unit-13-23"],
          ["sugar", "Zucker", "g2-unit-13-24"], ["salt and pepper", "Salz und Pfeffer", "g2-unit-13-25"], ["(one) knife, (many) knives", "(ein) Messer, (viele) Messer", "g2-unit-13-26"], ["fork and spoon", "Gabel und Löffel", "g2-unit-13-27"], ["oven", "Ofen, Backrohr", "g2-unit-13-28"], ["dishwasher", "Geschirrspüler", "g2-unit-13-29"], ["drawer", "Schublade", "g2-unit-13-30"],
          ["to put all the shopping in the fridge", "den ganzen Einkauf im Kühlschrank verstauen", "g2-unit-13-31"], ["a (total) mess", "ein (völliges) Durcheinander", "g2-unit-13-32"], ["moves", "Bewegungen", "g2-unit-13-33"], ["to be full of …", "voll mit / von … sein", "g2-unit-13-34"], ["cream", "Creme, Schlagobers, Rahm", "g2-unit-13-35"], ["(the monsters) are loose", "(die Monster) sind los", "g2-unit-13-36"], ["closed", "geschlossen, zu", "g2-unit-13-37"],
          ["fly, flies", "Fliege, Fliegen", "g2-unit-13-38"], ["on the table", "auf dem Tisch", "g2-unit-13-39"], ["empty", "leer", "g2-unit-13-40"], ["to wash (your hair)", "(deine Haare) waschen", "g2-unit-13-41"], ["to mime", "pantomimisch darstellen", "g2-unit-13-42"], ["to slurp (the soup)", "(die Suppe) schlürfen", "g2-unit-13-43"], ["a piece of cake", "ein Stück Torte", "g2-unit-13-44"], ["plate", "Teller", "g2-unit-13-45"],
          ["tasty", "schmackhaft", "g2-unit-13-46"], ["pork", "Schweinefleisch", "g2-unit-13-47"], ["to go crazy", "durchdrehen, verrückt werden", "g2-unit-13-48"], ["to paint", "malen, bemalen", "g2-unit-13-49"]
        ]
      },
      {
        id: "g2-unit-13-pages", grade: 2, kicker: "Zusatzthema · Unit 13", title: "Let’s make our classroom great!",
        rows: [
          ["comfy corner", "gemütliches Eck", "g2-unit-13-pages-0"], ["in my drawing", "auf meiner Zeichnung", "g2-unit-13-pages-1"], ["to take off old posters", "alte Poster herunternehmen", "g2-unit-13-pages-2"], ["to put up new posters", "neue Poster aufhängen", "g2-unit-13-pages-3"],
          ["stars on the wall", "Sterne an der Wand", "g2-unit-13-pages-4"], ["gumball machine", "Kaugummiautomat", "g2-unit-13-pages-5"], ["competition", "Wettbewerb, Wettkampf", "g2-unit-13-pages-6"], ["bean bag", "Sitzsack", "g2-unit-13-pages-7"], ["to come true", "wahr werden", "g2-unit-13-pages-8"],
          ["You’ve done your very best!", "Du hast / Ihr habt / Sie haben dein / euer / Ihr Allerbestes gegeben.", "g2-unit-13-pages-9"], ["chest", "Truhe, Kiste, Kasten", "g2-unit-13-pages-10"], ["fancy", "schick, ausgefallen, raffiniert", "g2-unit-13-pages-11"]
        ]
      },
      {
        id: "g2-unit-14", grade: 2, kicker: "Unit 14 · A + B", title: "We have changed",
        rows: [
          ["What’s up?", "Was geht ab?", "g2-unit-14-0"], ["What a surprise!", "Was für eine Überraschung!", "g2-unit-14-1"], ["(to get) braces (pl.)", "(eine) Zahnspange (bekommen)", "g2-unit-14-2"], ["to change your hairstyle", "deine Frisur verändern", "g2-unit-14-3"], ["(to get) glasses (pl.)", "(eine) Brille (bekommen)", "g2-unit-14-4"],
          ["to look for …", "… suchen", "g2-unit-14-5"], ["to redecorate", "neu dekorieren, renovieren", "g2-unit-14-6"], ["last July", "letzten Juli", "g2-unit-14-7"], ["to die (in …)", "(im Jahre …) sterben", "g2-unit-14-8"], ["once, twice, three times", "einmal, zweimal, dreimal", "g2-unit-14-9"], ["to decide on …", "sich für … entscheiden", "g2-unit-14-10"],
          ["sports club", "Sportverein", "g2-unit-14-11"], ["to join the football (BrE) / soccer (AmE) club", "sich dem Fußballclub anschließen", "g2-unit-14-12"], ["sneakers (AmE), trainers (BrE)", "Turnschuhe, Sportschuhe", "g2-unit-14-13"], ["instead (of …)", "anstelle (von …), statt (dessen)", "g2-unit-14-14"], ["not yet", "noch nicht", "g2-unit-14-15"], ["already", "schon, bereits", "g2-unit-14-16"],
          ["Time to get up!", "(Es ist) Zeit aufzustehen!", "g2-unit-14-17"], ["alarm clock", "Wecker", "g2-unit-14-18"], ["Let me sleep!", "Lass(t) mich schlafen!", "g2-unit-14-19"], ["grumpy", "grantig, mürrisch", "g2-unit-14-20"], ["sleep", "(der) Schlaf", "g2-unit-14-21"], ["Sure, that’s the reason.", "Das ist ganz bestimmt der Grund.", "g2-unit-14-22"],
          ["Are you telling me (that) …?", "Willst du mir erzählen / weismachen, dass …?", "g2-unit-14-23"], ["now", "jetzt", "g2-unit-14-24"], ["How many times have I told you to …?", "Wie oft habe ich dir schon gesagt, dass du …?", "g2-unit-14-25"], ["to tidy up (your room)", "(dein Zimmer) aufräumen", "g2-unit-14-26"], ["sunshine", "Sonnenschein", "g2-unit-14-27"],
          ["to go back to bed", "zurück ins Bett gehen", "g2-unit-14-28"], ["cheese / ham sandwich", "Käse- / Schinkensandwich", "g2-unit-14-29"], ["vegetarian", "Vegetarier:in", "g2-unit-14-30"], ["Meat is murder!", "Fleisch ist Mord!", "g2-unit-14-31"], ["Sounds better.", "Klingt besser.", "g2-unit-14-32"], ["to go camping", "campen / zelten gehen", "g2-unit-14-33"], ["two days ago", "vor zwei Tagen", "g2-unit-14-34"],
          ["to go on a trip", "eine Reise machen, verreisen", "g2-unit-14-35"], ["rebellious", "rebellisch", "g2-unit-14-36"], ["We want to leave!", "Wir wollen los!", "g2-unit-14-37"], ["to load the dishwasher", "den Geschirrspüler einräumen", "g2-unit-14-38"], ["to set the table", "den Tisch decken", "g2-unit-14-39"], ["to take out the rubbish", "den Müll hinaustragen", "g2-unit-14-40"], ["the rest of the cake", "den Rest des Kuchens", "g2-unit-14-41"],
          ["What a mess!", "Was für ein Durcheinander!", "g2-unit-14-42"], ["to stay at home", "zu Hause bleiben", "g2-unit-14-43"], ["Leave me alone!", "Lass(t) mich in Ruhe!", "g2-unit-14-44"], ["… doesn’t eat any meat.", "… isst kein Fleisch.", "g2-unit-14-45"], ["to go sailing", "segeln gehen", "g2-unit-14-46"], ["last year / night / week", "letzte(s) Jahr / Nacht / Woche", "g2-unit-14-47"], ["annoying", "nervig, lästig", "g2-unit-14-48"], ["privacy", "Privatsphäre, Privatbereich", "g2-unit-14-49"]
        ]
      },
      {
        id: "g2-unit-14-pages", grade: 2, kicker: "Zusatzthema · Unit 14", title: "Troubles with teens – and parents",
        rows: [
          ["a hard day at work", "ein anstrengender Arbeitstag", "g2-unit-14-pages-0"], ["I’ve grown up.", "Ich bin erwachsen(er) geworden.", "g2-unit-14-pages-1"], ["Deal with it.", "Komm klar damit.", "g2-unit-14-pages-2"], ["wife", "Ehefrau", "g2-unit-14-pages-3"], ["to shout at …", "… anschreien", "g2-unit-14-pages-4"], ["to shock …", "… schocken / schockieren", "g2-unit-14-pages-5"],
          ["early bird", "Frühaufsteher:in", "g2-unit-14-pages-6"], ["to come downstairs", "die Stiege herunterkommen", "g2-unit-14-pages-7"], ["shocked", "geschockt, schockiert", "g2-unit-14-pages-8"], ["to put on (a lot of) make-up", "(sehr viel) Make-up (auf)tragen", "g2-unit-14-pages-9"], ["to laugh at …", "… auslachen", "g2-unit-14-pages-10"], ["troubles", "Schwierigkeiten, Mühen", "g2-unit-14-pages-11"],
          ["teens", "Jugendliche", "g2-unit-14-pages-12"], ["helpful comment", "hilfreicher Kommentar", "g2-unit-14-pages-13"], ["What about you?", "Was ist mit dir? / Wie sieht’s mit dir aus?", "g2-unit-14-pages-14"], ["…, right?", "…, stimmt’s / richtig?", "g2-unit-14-pages-15"], ["to be OK with …", "mit … leben können", "g2-unit-14-pages-16"], ["Haven’t seen you for a while.", "Hab dich schon eine ganze Weile nicht mehr gesehen.", "g2-unit-14-pages-17"],
          ["leather belt", "Ledergürtel", "g2-unit-14-pages-18"], ["heels", "Absätze (auch: Fersen)", "g2-unit-14-pages-19"], ["to be gone", "weg / verschwunden sein", "g2-unit-14-pages-20"], ["chores", "Hausarbeiten, Aufgaben", "g2-unit-14-pages-21"]
        ]
      },
      {
        id: "g2-unit-15", grade: 2, kicker: "Unit 15 · A + B", title: "That hurts!",
        rows: [
          ["Ouch!", "Auweh!", "g2-unit-15-0"], ["That hurts!", "Das tut weh!", "g2-unit-15-1"], ["injury, injuries", "Verletzung, Verletzungen", "g2-unit-15-2"], ["In the meantime, …", "Währenddessen …", "g2-unit-15-3"], ["(to catch a) sunburn", "(sich einen) Sonnenbrand (holen)", "g2-unit-15-4"], ["shining sun", "scheinende Sonne", "g2-unit-15-5"],
          ["to prove", "beweisen", "g2-unit-15-6"], ["after-sun lotion", "After-Sun-Balsam", "g2-unit-15-7"], ["to run off", "loslaufen, davonlaufen", "g2-unit-15-8"], ["to fall over …", "über … drüber fallen", "g2-unit-15-9"], ["to scrape / bruise (your knee)", "dir (dein Knie) aufschürfen / prellen", "g2-unit-15-10"], ["to heal", "heilen", "g2-unit-15-11"],
          ["What’s the matter with …?", "Was ist los mit …?", "g2-unit-15-12"], ["(to get … a) plaster", "(… ein) Pflaster (holen)", "g2-unit-15-13"], ["plaster cast", "Gips", "g2-unit-15-14"], ["to fall to the ground", "zu Boden fallen / stürzen", "g2-unit-15-15"], ["ankle", "Knöchel", "g2-unit-15-16"], ["voice", "Stimme", "g2-unit-15-17"], ["to sprain (your ankle)", "(deinen Knöchel) verstauchen", "g2-unit-15-18"],
          ["black eye", "blaues Auge", "g2-unit-15-19"], ["to put on some ice", "etwas Eis auflegen", "g2-unit-15-20"], ["to take out", "herausnehmen", "g2-unit-15-21"], ["blood", "Blut", "g2-unit-15-22"], ["bandage", "Verband, Bandage", "g2-unit-15-23"], ["dizzy", "schwindelig, benommen", "g2-unit-15-24"], ["broken glass", "zerbrochenes Glas", "g2-unit-15-25"],
          ["to be away (for ten minutes)", "(zehn Minuten lang) weg sein", "g2-unit-15-26"], ["to get in trouble", "in Schwierigkeiten geraten", "g2-unit-15-27"], ["to cut your hand; a cut on your hand", "dich in deine Hand schneiden; ein Schnitt in deiner Hand", "g2-unit-15-28"], ["to break your arm; broken arm", "dir den Arm brechen; gebrochener Arm", "g2-unit-15-29"], ["It happened when …", "Es passierte, als …", "g2-unit-15-30"],
          ["to realise", "bemerken, realisieren", "g2-unit-15-31"], ["confused", "verwirrt", "g2-unit-15-32"], ["to (not) feel well", "sich (nicht) gesund fühlen", "g2-unit-15-33"], ["to have toothache", "Zahnweh haben", "g2-unit-15-34"], ["to catch (a cold) – caught – caught", "(sich eine Erkältung ein-)fangen – fing (ein) – (ein)gefangen", "g2-unit-15-35"],
          ["to have a headache", "Kopfschmerzen haben", "g2-unit-15-36"], ["to take these pills", "diese Tabletten nehmen", "g2-unit-15-37"], ["You will soon be better.", "Du wirst dich bald besser fühlen.", "g2-unit-15-38"], ["to have a temperature", "Fieber haben", "g2-unit-15-39"], ["Get well soon!", "Gute Besserung!", "g2-unit-15-40"], ["ill", "krank", "g2-unit-15-41"],
          ["at the doctor’s", "bei der Ärztin / dem Arzt", "g2-unit-15-42"], ["in the waiting room", "im Wartezimmer", "g2-unit-15-43"], ["(to have) a sore throat", "Halsschmerzen haben", "g2-unit-15-44"], ["to have stomach-ache", "Bauchschmerzen haben", "g2-unit-15-45"], ["to have a cold", "eine Erkältung haben, erkältet sein", "g2-unit-15-46"], ["I need some medicine.", "Ich brauche Medizin.", "g2-unit-15-47"],
          ["to go to the hospital", "ins Krankenhaus gehen", "g2-unit-15-48"], ["We care about your health.", "Wir sorgen / kümmern uns um deine / eure / Ihre Gesundheit.", "g2-unit-15-49"], ["An apple a day keeps the doctor away.", "Ein Apfel am Tag hält den Doktor fern.", "g2-unit-15-50"], ["one spoonful / pill every three hours", "ein Löffel voll / eine Tablette alle drei Stunden", "g2-unit-15-51"]
        ]
      },
      {
        id: "g2-unit-15-pages", grade: 2, kicker: "Zusatzthema · Unit 15", title: "Lovesick Freddy",
        rows: [
          ["to be lovesick", "Liebeskummer haben", "g2-unit-15-pages-0"], ["for several days", "(bereits) seit einigen Tagen", "g2-unit-15-pages-1"], ["girlfriend", "Freundin (mit der man in einer Paarbeziehung ist)", "g2-unit-15-pages-2"], ["to miss the bus to school", "den Bus zur Schule versäumen", "g2-unit-15-pages-3"],
          ["to pick … up", "… abholen", "g2-unit-15-pages-4"], ["to stay in touch", "in Kontakt bleiben", "g2-unit-15-pages-5"], ["on the phone", "am Telefon", "g2-unit-15-pages-6"], ["Doesn’t matter.", "Ist egal. Tut nichts zur Sache.", "g2-unit-15-pages-7"], ["forever", "für immer", "g2-unit-15-pages-8"], ["to be with your best friend", "mit deinem / deiner besten Freund:in unterwegs sein", "g2-unit-15-pages-9"]
        ]
      },
      {
        id: "g3-unit-1", grade: 3, kicker: "Unit 1 · A + B", title: "Mira’s dilemma",
        rows: [
          ["(to be in a) dilemma", "(in einer) Zwickmühle (sein)", "g3-unit-1-0"], ["to make a decision", "eine Entscheidung treffen", "g3-unit-1-1"],
          ["to give up (my magic powers)", "(meine Zauberkräfte) aufgeben / hergeben", "g3-unit-1-2"], ["to (dis)appear", "auftauchen / verschwinden", "g3-unit-1-3"],
          ["to make … (dis)appear", "… her- / wegzaubern", "g3-unit-1-4"], ["to be worried about (+ing)", "besorgt sein wegen …", "g3-unit-1-5"],
          ["to give … advice", "… einen Rat geben", "g3-unit-1-6"], ["to do something about …", "etwas gegen … tun", "g3-unit-1-7"], ["useful", "nützlich, brauchbar, sinnvoll", "g3-unit-1-8"],
          ["this time", "diesmal, dieses Mal", "g3-unit-1-9"], ["to take a test", "eine Prüfung machen", "g3-unit-1-10"], ["everyday life", "(all)tägliches Leben", "g3-unit-1-11"],
          ["to cope with …", "mit … klarkommen", "g3-unit-1-12"], ["advantage", "Vorteil", "g3-unit-1-13"], ["finally", "(schluss)endlich, schließlich", "g3-unit-1-14"],
          ["I’ll do anything!", "Ich tue alles!", "g3-unit-1-15"], ["to trust", "vertrauen", "g3-unit-1-16"], ["right now", "(genau) jetzt, in diesem Moment", "g3-unit-1-17"],
          ["The truth is …", "Die Wahrheit ist …", "g3-unit-1-18"], ["as a matter of fact", "um genau zu sein", "g3-unit-1-19"], ["Nobody wants to be in your shoes.", "Niemand möchte du sein / an deiner Stelle sein", "g3-unit-1-20"],
          ["day and night", "Tag und Nacht", "g3-unit-1-21"], ["helpful", "hilfreich", "g3-unit-1-22"], ["hardly", "kaum", "g3-unit-1-23"], ["(to change) my whole life", "mein ganzes Leben (verändern)", "g3-unit-1-24"],
          ["to seem", "(er)scheinen", "g3-unit-1-25"], ["all by yourself / myself", "(du) / (ich) ganz alleine", "g3-unit-1-26"], ["Back when I was your age …", "Als ich damals in deinem Alter war …", "g3-unit-1-27"],
          ["classmates", "Klassenkolleg:innen", "g3-unit-1-28"], ["to be honest …", "Um ehrlich zu sein, …", "g3-unit-1-29"], ["to listen to your heart", "auf dein Herz hören", "g3-unit-1-30"],
          ["the same", "der / die / das Gleiche", "g3-unit-1-31"], ["at the same time", "gleichzeitig, zur selben Zeit", "g3-unit-1-32"],
          ["unfortunately", "unglücklicherweise", "g3-unit-1-33"], ["(to answer) immediately", "unmittelbar / sofort (antworten)", "g3-unit-1-34"],
          ["On the one hand …, but on the other hand …", "Einerseits …, aber andererseits …", "g3-unit-1-35"], ["as usual", "wie immer, wie gewöhnlich", "g3-unit-1-36"],
          ["just as …", "genau in dem Moment, als …", "g3-unit-1-37"], ["to drop to the ground", "zu Boden fallen", "g3-unit-1-38"], ["to fall off …", "von … herunterfallen", "g3-unit-1-39"],
          ["In fact …", "Genau genommen …", "g3-unit-1-40"], ["to keep a diary", "ein Tagebuch führen", "g3-unit-1-41"], ["to understand – understood – understood", "verstehen – verstand – verstanden", "g3-unit-1-42"],
          ["special", "besondere:r / besonderes", "g3-unit-1-43"], ["to pretend to …", "… vortäuschen, so tun, als ob …", "g3-unit-1-44"], ["valuable", "kostbar, wertvoll", "g3-unit-1-45"],
          ["speechless", "sprachlos", "g3-unit-1-46"], ["talkative", "gesprächig, redselig", "g3-unit-1-47"], ["rich", "reich, wohlhabend", "g3-unit-1-48"], ["(private) airplane", "(Privat-)Flugzeug", "g3-unit-1-49"],
          ["(at the) airport", "(am) Flughafen", "g3-unit-1-50"], ["science teacher", "Lehrperson der Naturwissenschaften", "g3-unit-1-51"], ["boyfriend", "Freund (Liebesbeziehung)", "g3-unit-1-52"],
          ["What a liar!", "Was für ein:e Lügner:in!", "g3-unit-1-53"], ["(to act) as if …", "(handeln / so tun), als ob …", "g3-unit-1-54"], ["joyful", "froh, freudvoll", "g3-unit-1-55"],
          ["to take off, to land", "abheben, landen", "g3-unit-1-56"], ["disappointed", "enttäuscht", "g3-unit-1-57"], ["curious (about …)", "neugierig (auf …)", "g3-unit-1-58"]
        ]
      },
      {
        id: "g3-unit-1-pages", grade: 3, kicker: "Zusatzthema · Unit 1", title: "My pages · Mira’s dilemma",
        rows: [
          ["member", "Mitglied", "g3-unit-1-pages-0"], ["to explain", "erklären", "g3-unit-1-pages-1"], ["pros and cons", "Vor- und Nachteile", "g3-unit-1-pages-2"], ["in the end", "am Ende, am Schluss", "g3-unit-1-pages-3"],
          ["simple", "einfach, schlicht", "g3-unit-1-pages-4"], ["annoying", "nervig, lästig", "g3-unit-1-pages-5"], ["to be worth a total of … pounds", "einen Gesamtwert von … Pfund haben", "g3-unit-1-pages-6"],
          ["No false promises!", "Keine falschen Versprechen!", "g3-unit-1-pages-7"], ["to break into (a lab)", "(in ein Labor) einbrechen", "g3-unit-1-pages-8"], ["thief, thieves", "Dieb:in, Diebe", "g3-unit-1-pages-9"],
          ["The police are looking for the thieves.", "Die Polizei sucht nach den Dieb:innen.", "g3-unit-1-pages-10"], ["to ask sb. for sth.", "jemanden um etwas bitten / fragen", "g3-unit-1-pages-11"],
          ["no more …", "kein(e) … mehr", "g3-unit-1-pages-12"], ["(to share a) secret (with …)", "(ein) Geheimnis (teilen mit …)", "g3-unit-1-pages-13"], ["to choose between …", "wählen zwischen …", "g3-unit-1-pages-14"]
        ]
      },
      {
        id: "g3-unit-2", grade: 3, kicker: "Unit 2 · A + B", title: "Being a good friend",
        rows: [
          ["What is (a good friend) like?", "Wie ist (ein:e gute:r Freund:in)?", "g3-unit-2-0"], ["romantic relationship", "Liebesbeziehung", "g3-unit-2-1"], ["a close relationship", "eine enge Beziehung", "g3-unit-2-2"],
          ["pen friend", "Brieffreund:in", "g3-unit-2-3"], ["fair-weather friend", "Schönwetterfreund:in (nur in guten Zeiten da)", "g3-unit-2-4"], ["to know … inside out", "… in- und auswendig kennen", "g3-unit-2-5"],
          ["to be on the same wavelength", "auf derselben Wellenlänge sein", "g3-unit-2-6"], ["to go through thick and thin", "durch dick und dünn gehen", "g3-unit-2-7"],
          ["friend for a reason", "ein:e Freund:in aus einem bestimmten Grund", "g3-unit-2-8"], ["friend for a season", "ein:e Freund:in für eine gewisse / begrenzte Zeit", "g3-unit-2-9"],
          ["friend for a lifetime", "ein:e Freund:in fürs Leben", "g3-unit-2-10"], ["to stay with …", "bei … bleiben", "g3-unit-2-11"], ["to argue / quarrel (with …)", "(mit …) streiten / diskutieren", "g3-unit-2-12"],
          ["in my opinion", "meiner Meinung nach", "g3-unit-2-13"], ["misunderstanding", "Missverständnis", "g3-unit-2-14"], ["… is hard to find.", "… ist schwer zu finden.", "g3-unit-2-15"],
          ["to make up", "sich versöhnen", "g3-unit-2-16"], ["to rely on …", "sich auf … verlassen", "g3-unit-2-17"], ["to let … down", "… im Stich lassen", "g3-unit-2-18"],
          ["to help … through bad times", "… durch schwere Zeiten helfen", "g3-unit-2-19"], ["to disagree with …", "… widersprechen, mit … nicht einer Meinung sein", "g3-unit-2-20"],
          ["honest", "ehrlich", "g3-unit-2-21"], ["to have / organise a sleepover", "eine Pyjamaparty machen / veranstalten", "g3-unit-2-22"], ["jealous", "eifersüchtig", "g3-unit-2-23"],
          ["to change", "(sich) verändern", "g3-unit-2-24"], ["to end a friendship", "eine Freundschaft beenden", "g3-unit-2-25"], ["rumours", "Gerüchte", "g3-unit-2-26"],
          ["Rumour has it (that …)", "Gerüchten zufolge (…, es wird gemunkelt, dass …)", "g3-unit-2-27"], ["to have (got) a crush on …", "in … verknallt sein", "g3-unit-2-28"],
          ["to be crazy for …", "auf … abfahren / fliegen", "g3-unit-2-29"], ["parallel class", "Parallelklasse", "g3-unit-2-30"], ["What a coincidence!", "Was für ein Zufall!", "g3-unit-2-31"],
          ["quite (sure)", "ziemlich (sicher)", "g3-unit-2-32"], ["to be mad at …", "sauer auf … sein", "g3-unit-2-33"], ["agony aunt", "Kummerkastentante", "g3-unit-2-34"],
          ["to bake a cake", "einen Kuchen backen", "g3-unit-2-35"], ["lonely-hearts advertisement", "Kontaktanzeige", "g3-unit-2-36"], ["at risk", "in Gefahr", "g3-unit-2-37"], ["guy", "Kerl, Typ", "g3-unit-2-38"],
          ["at / on the weekend", "am Wochenende", "g3-unit-2-39"], ["to run into somebody", "jemanden zufällig treffen", "g3-unit-2-40"], ["(un)likely", "(un)wahrscheinlich", "g3-unit-2-41"]
        ]
      },
      {
        id: "g3-unit-2-pages", grade: 3, kicker: "Zusatzthema · Unit 2", title: "My pages · Friendship",
        rows: [
          ["main (message)", "hauptsächliche / Haupt-(Botschaft)", "g3-unit-2-pages-0"], ["mood", "Stimmung", "g3-unit-2-pages-1"], ["aggressive", "aggressiv", "g3-unit-2-pages-2"], ["sentimental", "gefühlsbetont", "g3-unit-2-pages-3"],
          ["positive", "positiv, bejahend", "g3-unit-2-pages-4"], ["tragic", "tragisch, traurig", "g3-unit-2-pages-5"], ["(to win money in / on the) lottery", "(Geld in der) Lotterie (gewinnen)", "g3-unit-2-pages-6"],
          ["lonely island", "verlassene / einsame Insel", "g3-unit-2-pages-7"], ["in a(n) … way", "auf eine … Art und Weise", "g3-unit-2-pages-8"], ["(un)realistic", "(un)realistisch, wirklichkeitsgetreu / -fremd", "g3-unit-2-pages-9"],
          ["entertaining", "unterhaltsam, kurzweilig", "g3-unit-2-pages-10"], ["to totally / completely / partly agree (with …)", "(…) völlig / komplett / teilweise zustimmen", "g3-unit-2-pages-11"],
          ["All in all, …", "Zusammenfassend / Unterm Strich …", "g3-unit-2-pages-12"], ["To sum up, …", "Um nochmals zusammenzufassen, …", "g3-unit-2-pages-13"], ["to have good marks", "gute Noten haben", "g3-unit-2-pages-14"],
          ["whether", "ob", "g3-unit-2-pages-15"], ["to guide", "führen", "g3-unit-2-pages-16"], ["to be angry (with …)", "(auf …) böse sein", "g3-unit-2-pages-17"], ["quality, qualities", "Qualität(en), Eigenschaft(en)", "g3-unit-2-pages-18"],
          ["Opposites attract.", "Gegensätze ziehen sich an.", "g3-unit-2-pages-19"], ["enemy", "Feind:in, Gegner:in", "g3-unit-2-pages-20"], ["saying", "Sprichwort", "g3-unit-2-pages-21"]
        ]
      },
      {
        id: "g3-unit-3", grade: 3, kicker: "Unit 3 · A + B", title: "Books across cultures",
        rows: [
          ["author", "Autor:in", "g3-unit-3-0"], ["setting", "Schauplatz, Handlungsort", "g3-unit-3-1"], ["plot", "Handlung (eines Buchs oder Films)", "g3-unit-3-2"], ["genre", "(Buch-)Gattung, Genre", "g3-unit-3-3"],
          ["main character", "Hauptfigur", "g3-unit-3-4"], ["theme", "Thema, Hauptmotiv (eines Buchs / einer Geschichte)", "g3-unit-3-5"], ["fiction", "erfundene Geschichte, Roman", "g3-unit-3-6"],
          ["non-fiction", "Sachbuch (mit echten Geschichten / Begebenheiten und Fakten)", "g3-unit-3-7"], ["to hang out (with …)", "abhängen (mit …)", "g3-unit-3-8"],
          ["to set off (on …)", "(zu …) aufbrechen / losfahren", "g3-unit-3-9"], ["to look up (information)", "(Informationen) nachschlagen / suchen", "g3-unit-3-10"],
          ["to come up with (a story)", "sich (eine Geschichte) ausdenken / einfallen lassen", "g3-unit-3-11"], ["to give up", "aufgeben", "g3-unit-3-12"], ["to bring up", "hier: erwähnen", "g3-unit-3-13"],
          ["to come across …", "auf … stoßen, … zufällig finden", "g3-unit-3-14"], ["to figure out", "herausfinden", "g3-unit-3-15"], ["to miss out (on …)", "sich … entgehen lassen, … versäumen / verpassen", "g3-unit-3-16"],
          ["to look forward to … (+ing)", "sich auf … freuen", "g3-unit-3-17"], ["to check out", "hier: sich etwas ansehen", "g3-unit-3-18"], ["graphic novel", "Comicroman", "g3-unit-3-19"],
          ["shy", "schüchtern, zurückhaltend", "g3-unit-3-20"], ["lonely", "einsam, allein, verlassen", "g3-unit-3-21"], ["lively", "aufgeweckt, lebendig, lebhaft", "g3-unit-3-22"],
          ["thrilling", "spannend, mitreißend", "g3-unit-3-23"], ["heart-warming", "herzerwärmend", "g3-unit-3-24"], ["(to know) each other", "(sich) gegenseitig (kennen), einander (kennen)", "g3-unit-3-25"],
          ["(to talk to) each other", "(sich) miteinander (unterhalten), miteinander (sprechen)", "g3-unit-3-26"], ["a window on other places / worlds", "ein Fenster zu anderen Orten / Welten", "g3-unit-3-27"],
          ["review", "Bericht, Bewertung", "g3-unit-3-28"], ["neighbourhood", "Umgebung, Viertel, auch: Nachbarschaft", "g3-unit-3-29"], ["strict rules", "strenge Regeln", "g3-unit-3-30"],
          ["to mix … with …", "… mit … vermischen", "g3-unit-3-31"], ["to miss out (on …)", "sich (…) entgehen lassen", "g3-unit-3-32"], ["a must-read", "ein sehr lesenswertes Buch", "g3-unit-3-33"],
          ["to survive", "überleben", "g3-unit-3-34"], ["to continue … (+ing)", "… fortsetzen / weitermachen", "g3-unit-3-35"], ["to fight back", "sich wehren / verteidigen, zurückschlagen", "g3-unit-3-36"],
          ["journey", "Reise, Weg (auch sprichwörtlich)", "g3-unit-3-37"], ["to be disappointed", "enttäuscht werden / sein", "g3-unit-3-38"], ["to recommend (+ing)", "empfehlen", "g3-unit-3-39"],
          ["choice (of book)", "(Buch-)Wahl / Auswahl", "g3-unit-3-40"], ["quest", "Suche, Suchmission, Aufgabe", "g3-unit-3-41"], ["to dive into …", "in … eintauchen", "g3-unit-3-42"],
          ["to flip through …", "… überfliegen / durchblättern", "g3-unit-3-43"], ["Give it a try!", "Versuch es (doch) mal!", "g3-unit-3-44"]
        ]
      },
      {
        id: "g3-unit-3-pages", grade: 3, kicker: "Zusatzthema · Unit 3", title: "My pages · Books",
        rows: [
          ["chapter", "Kapitel", "g3-unit-3-pages-0"], ["(kind of) tricky", "(irgendwie) schwierig, verwickelt, knifflig", "g3-unit-3-pages-1"], ["to connect (with …)", "(sich mit …) verbinden", "g3-unit-3-pages-2"],
          ["background (character)", "Hintergrund(figur)", "g3-unit-3-pages-3"], ["to discover a hidden treasure", "einen versteckten Schatz entdecken", "g3-unit-3-pages-4"], ["recently", "in letzter Zeit, vor Kurzem", "g3-unit-3-pages-5"],
          ["incredible", "unglaublich", "g3-unit-3-pages-6"], ["appearance", "Aussehen", "g3-unit-3-pages-7"], ["cover", "Buchumschlag", "g3-unit-3-pages-8"], ["to judge …", "… beurteilen, über … urteilen", "g3-unit-3-pages-9"],
          ["to put a book down", "ein Buch weg- / zur Seite legen", "g3-unit-3-pages-10"]
        ]
      },
      {
        id: "g3-unit-4", grade: 3, kicker: "Unit 4 · A + B", title: "A visit to Ireland",
        rows: [
          ["travel blog", "Reiseblog", "g3-unit-4-0"], ["to take the ferry", "die Fähre nehmen", "g3-unit-4-1"], ["road trip", "Autoreise", "g3-unit-4-2"], ["to travel south", "in den Süden / nach Süden reisen", "g3-unit-4-3"],
          ["guidebook", "Reiseführer, Reisehandbuch", "g3-unit-4-4"], ["eagle", "Adler", "g3-unit-4-5"], ["to cross the border (between … and …)", "die Grenze (zwischen … und …) überqueren", "g3-unit-4-6"],
          ["to change money (from pounds to euros)", "Geld wechseln (von Pfund in Euro)", "g3-unit-4-7"], ["currency", "Währung, Zahlungsmittel", "g3-unit-4-8"], ["to waste time", "Zeit verschwenden", "g3-unit-4-9"],
          ["tourist attraction", "Ausflugsziel, Touristenattraktion", "g3-unit-4-10"], ["cliffs", "Klippen, steile Felsen", "g3-unit-4-11"], ["myth", "Mythos, Sage, Märchen", "g3-unit-4-12"], ["while", "während", "g3-unit-4-13"],
          ["edge", "Kante, Rand", "g3-unit-4-14"], ["dizzy", "schwindlig", "g3-unit-4-15"], ["leprechaun", "(irischer) Kobold", "g3-unit-4-16"], ["to take a wrong turn (at the crossroads)", "(an der Kreuzung) falsch abbiegen", "g3-unit-4-17"],
          ["century", "Jahrhundert", "g3-unit-4-18"], ["to regret a mistake", "einen Fehler bereuen", "g3-unit-4-19"], ["the front tyre (is losing air)", "der Vorderreifen (verliert Luft)", "g3-unit-4-20"],
          ["Irish", "irisch, Ir:e / Irin", "g3-unit-4-21"], ["to change the wheel", "den Reifen wechseln", "g3-unit-4-22"], ["enormous", "gewaltig, riesig, enorm", "g3-unit-4-23"],
          ["(a castle) on a hill", "(eine Burg / ein Schloss) auf einem Hügel", "g3-unit-4-24"], ["college", "(Fach-)Hochschule", "g3-unit-4-25"], ["when", "als", "g3-unit-4-26"],
          ["a long way from here", "weit weg von hier", "g3-unit-4-27"], ["to start off", "beginnen, anfangen", "g3-unit-4-28"], ["brochure", "Broschüre, Werbeprospekt", "g3-unit-4-29"],
          ["giant, giantess", "Riese, Riesin", "g3-unit-4-30"], ["Scottish", "schottisch, Schotte / Schottin", "g3-unit-4-31"], ["to build (a causeway)", "(einen Damm) bauen", "g3-unit-4-32"],
          ["to go across the sea", "das Meer überqueren", "g3-unit-4-33"], ["dressed as (a baby)", "(als Baby) ge- / verkleidet", "g3-unit-4-34"], ["impressive", "beeindruckend", "g3-unit-4-35"],
          ["tourist information centre", "Touristeninformationszentrum", "g3-unit-4-36"], ["to queue (for a long time)", "sich (lange Zeit) anstellen", "g3-unit-4-37"],
          ["to upload / download", "hochladen / herunterladen", "g3-unit-4-38"], ["to book a room (in a B&B)", "ein Zimmer buchen (in einer Frühstückspension)", "g3-unit-4-39"],
          ["audio guide", "Audioführung (über Kopfhörer)", "g3-unit-4-40"], ["to climb over stones", "über Steine klettern", "g3-unit-4-41"], ["to tell … to be careful", "… sagen, dass er / sie vorsichtig sein soll", "g3-unit-4-42"],
          ["to enjoy the view", "den Ausblick genießen", "g3-unit-4-43"], ["to marry", "heiraten", "g3-unit-4-44"]
        ]
      },
      {
        id: "g3-unit-4-pages", grade: 3, kicker: "Zusatzthema · Unit 4", title: "My pages · Ireland",
        rows: [
          ["to teach others (about …)", "andere (…) lehren / unterrichten", "g3-unit-4-pages-0"], ["to become a saint", "ein:e Heilige:r werden", "g3-unit-4-pages-1"],
          ["(celebrations) go on for a whole week", "(Feierlichkeiten) dauern eine ganze Woche an", "g3-unit-4-pages-2"], ["all across the country", "quer durchs ganze Land, überall im ganzen Land", "g3-unit-4-pages-3"],
          ["parade", "Umzug, Parade", "g3-unit-4-pages-4"], ["milkshake", "Milchmixgetränk", "g3-unit-4-pages-5"], ["to check (that you can get there)", "kontrollieren, dass du dorthin (durch)kommst", "g3-unit-4-pages-6"],
          ["closed roads", "gesperrte Straßen", "g3-unit-4-pages-7"], ["comfortable (clothes)", "bequeme Kleidung", "g3-unit-4-pages-8"], ["rainproof jacket", "wasserdichte (Regen-)Jacke", "g3-unit-4-pages-9"],
          ["to run past …", "an … vorbeilaufen", "g3-unit-4-pages-10"], ["to put out (your leg)", "(dein Bein) ausstrecken", "g3-unit-4-pages-11"], ["shamrock", "Kleeblatt", "g3-unit-4-pages-12"]
        ]
      },
      {
        id: "g3-unit-5", grade: 3, kicker: "Unit 5 · A + B", title: "Special days",
        rows: [
          ["(to eat) turkey (for Thanksgiving dinner)", "Truthahn (zum Thanksgiving-Mahl essen)", "g3-unit-5-0"], ["to have a celebration", "eine Feier machen / veranstalten", "g3-unit-5-1"],
          ["to come together", "zusammenkommen", "g3-unit-5-2"], ["The most important part of … is …", "Der wichtigste Teil von … ist …", "g3-unit-5-3"], ["pumpkin pie", "Kürbiskuchen", "g3-unit-5-4"],
          ["to tell the truth", "die Wahrheit sagen", "g3-unit-5-5"], ["tribe", "Stamm, Volk", "g3-unit-5-6"], ["Native American people", "Ureinwohner Nordamerikas", "g3-unit-5-7"],
          ["to live on the east coast", "an der Ostküste wohnen / leben", "g3-unit-5-8"], ["to take place", "stattfinden", "g3-unit-5-9"], ["(66 days) at sea", "(66 Tage) auf dem Meer", "g3-unit-5-10"],
          ["to catch fish", "Fische fangen", "g3-unit-5-11"], ["to grow corn", "Mais anpflanzen", "g3-unit-5-12"], ["to farm the land", "das Land bewirtschaften", "g3-unit-5-13"], ["to know how to …", "wissen, wie man …", "g3-unit-5-14"],
          ["settlers", "Siedler:innen", "g3-unit-5-15"], ["harvest", "Ernte", "g3-unit-5-16"], ["kind", "freundlich, nett, lieb", "g3-unit-5-17"], ["to teach … how to …", "… beibringen, wie man …", "g3-unit-5-18"],
          ["to show … how to …", "… zeigen, wie man …", "g3-unit-5-19"], ["to get dark (at 5 o’clock)", "(um 5 Uhr) finster werden", "g3-unit-5-20"],
          ["to take somebody 6 hours to …", "jemand braucht 6 Stunden, um zu …", "g3-unit-5-21"], ["feast", "Festessen, Festmahl", "g3-unit-5-22"], ["to work out in the end", "am Ende funktionieren / klappen", "g3-unit-5-23"],
          ["treason", "Verrat", "g3-unit-5-24"], ["soldier", "Soldat:in", "g3-unit-5-25"], ["to search the cellars", "die Keller durchsuchen", "g3-unit-5-26"], ["36 barrels of gunpowder", "36 Fässer Schießpulver", "g3-unit-5-27"],
          ["fortunately", "glücklicherweise", "g3-unit-5-28"], ["to light (the gunpowder)", "(das Schießpulver) entzünden / anzünden", "g3-unit-5-29"],
          ["to blow up (the Houses of Parliament)", "(das Parlament) in die Luft sprengen", "g3-unit-5-30"], ["Protestant", "evangelische Person, Protestant:in, evangelisch / protestantisch", "g3-unit-5-31"],
          ["Catholic", "Katholik:in, katholisch", "g3-unit-5-32"], ["to put … on the throne", "… zum Thron verhelfen", "g3-unit-5-33"],
          ["to find out about (this terrible plot)", "auf (diese furchtbare Verschwörung) aufmerksam werden / draufkommen", "g3-unit-5-34"],
          ["anonymous letter", "anonymer Brief, Brief ohne Angabe eines Absenders / einer Absenderin", "g3-unit-5-35"],
          ["to stay away from (the building)", "von (dem Gebäude) fernbleiben", "g3-unit-5-36"], ["to go to work", "zur Arbeit gehen", "g3-unit-5-37"], ["to stay at home", "zuhause bleiben", "g3-unit-5-38"],
          ["to protect the king (from …)", "(den König vor …) schützen", "g3-unit-5-39"], ["to warn the guards of the plot", "(die Wachen) vor (der Verschwörung) warnen", "g3-unit-5-40"],
          ["tower", "Turm", "g3-unit-5-41"], ["ceremony", "Feier, Zeremonie", "g3-unit-5-42"], ["opening", "Eröffnung, Öffnung, Auftakt", "g3-unit-5-43"], ["large crowd", "große Menschenmenge", "g3-unit-5-44"],
          ["to watch … on television", "sich … im Fernsehen ansehen", "g3-unit-5-45"], ["to give a speech", "eine Rede halten", "g3-unit-5-46"], ["to enter …", "… betreten, in … eintreten", "g3-unit-5-47"],
          ["in case (there is a …)", "falls / für den Fall, dass (dort ein:e … ist)", "g3-unit-5-48"], ["to make life difficult for …", "… das Leben schwer machen", "g3-unit-5-49"],
          ["firework", "Feuerwerk (skörper)", "g3-unit-5-50"], ["to complain", "sich beschweren", "g3-unit-5-51"]
        ]
      },
      {
        id: "g3-unit-5-pages", grade: 3, kicker: "Zusatzthema · Unit 5", title: "My pages · Festivals",
        rows: [
          ["Diwali", "hinduistisches Lichterfest", "g3-unit-5-pages-0"], ["Buddhists and Hindus", "Buddhist:innen und Hinduist:innen", "g3-unit-5-pages-1"], ["Ramadan", "Fastenmonat der Muslime", "g3-unit-5-pages-2"],
          ["to give (money and food) to poor people", "armen Leuten (Geld und Essen) geben", "g3-unit-5-pages-3"], ["to only eat at night", "nur in der Nacht essen", "g3-unit-5-pages-4"],
          ["to have a barbecue", "eine Grillerei machen, grillen", "g3-unit-5-pages-5"], ["Hanukkah", "jüdisches Lichterfest", "g3-unit-5-pages-6"],
          ["(to take place) in the same season every year", "zur gleichen Jahreszeit jedes Jahr (stattfinden)", "g3-unit-5-pages-7"]
        ]
      },
      {
        id: "g3-unit-6", grade: 3, kicker: "Unit 6 · A + B", title: "Customs and habits",
        rows: [
          ["customs", "Gebräuche, Gepflogenheiten", "g3-unit-6-0"], ["habits", "Gewohnheiten", "g3-unit-6-1"], ["manners", "Manieren, Umgangsformen", "g3-unit-6-2"], ["British", "britisch, Brit:e / Britin", "g3-unit-6-3"],
          ["researchers", "Forscher:innen", "g3-unit-6-4"], ["to make a study (with 2000 participants)", "eine Studie machen (mit 2000 Teilnehmer:innen)", "g3-unit-6-5"],
          ["to prefer (+ing)", "bevorzugen, vorziehen", "g3-unit-6-6"], ["to consider (+ing)", "bedenken, berücksichtigen", "g3-unit-6-7"], ["to avoid (+ing)", "(ver)meiden, ausweichen", "g3-unit-6-8"],
          ["to practise (+ing)", "üben, trainieren", "g3-unit-6-9"], ["regions", "Regionen, Gebiete", "g3-unit-6-10"], ["results", "Ergebnisse", "g3-unit-6-11"], ["half of all", "die Hälfte von allen / allem", "g3-unit-6-12"],
          ["one third", "ein Drittel", "g3-unit-6-13"], ["(not even) one quarter", "(nicht einmal) ein Viertel", "g3-unit-6-14"], ["except", "außer", "g3-unit-6-15"], ["90 per cent (of the people)", "90 Prozent (der Leute)", "g3-unit-6-16"],
          ["survey", "Umfrage", "g3-unit-6-17"], ["to be (very / a little) proud", "(sehr / ein wenig) stolz sein", "g3-unit-6-18"], ["to have a look at …", "sich … ansehen, auf … einen Blick werfen", "g3-unit-6-19"],
          ["to beat someone", "jemanden übertreffen / besiegen", "g3-unit-6-20"], ["to put the kettle on (in a crisis)", "den Wasserkocher aufsetzen (in einer Krise)", "g3-unit-6-21"],
          ["to dunk biscuits in tea", "Kekse in den Tee tunken", "g3-unit-6-22"], ["to go to the pub", "in die Kneipe / Bar gehen", "g3-unit-6-23"], ["Sunday roast", "Sonntagsbraten", "g3-unit-6-24"],
          ["to have a roast dinner (on Sundays)", "ein traditionelles (Sonntags-)Essen genießen, meist Fleisch mit Beilagen und Bratensauce", "g3-unit-6-25"],
          ["to eat fry-ups (for breakfast)", "ein deftiges Frühstück essen, z. B. gebratenen Speck, Eier und Würstchen", "g3-unit-6-26"],
          ["Welsh", "walisisch, Waliser:innen (= Personen aus Wales)", "g3-unit-6-27"], ["impossible", "unmöglich", "g3-unit-6-28"], ["to defend", "verteidigen, (be)schützen", "g3-unit-6-29"],
          ["to hit the ball", "den Ball schlagen", "g3-unit-6-30"], ["to run from one side to the other", "von einer Seite zur anderen laufen", "g3-unit-6-31"], ["winning team", "Gewinner:innen-Mannschaft", "g3-unit-6-32"],
          ["professional (cricket matches)", "professionelle (Cricketspiele)", "g3-unit-6-33"], ["similar to (football)", "ähnlich wie (Fußball)", "g3-unit-6-34"],
          ["to carry / kick the ball (towards the goal)", "den Ball (zum Tor hin) tragen / kicken", "g3-unit-6-35"], ["to throw the ball backwards", "den Ball rückwärts / nach hinten werfen", "g3-unit-6-36"],
          ["to throw – threw – thrown", "werfen – warf – geworfen", "g3-unit-6-37"], ["injured", "verletzt", "g3-unit-6-38"], ["to tackle", "anpacken, angehen, attackieren", "g3-unit-6-39"],
          ["to throw sb. on the ground", "jemanden zu Boden werfen", "g3-unit-6-40"], ["(rugby) post", "(Rugby-)Tor (auch: Pfahl, Pflock, Ständer, Säule)", "g3-unit-6-41"],
          ["to touch the ball down (behind the goal line)", "den Ball zu Boden bringen (hinter der Torlinie)", "g3-unit-6-42"],
          ["to get (another) five points", "(weitere) 5 Punkte bekommen", "g3-unit-6-43"], ["the top bars", "die oberen Stangen", "g3-unit-6-44"], ["to manage …", "… schaffen / bewältigen / erreichen", "g3-unit-6-45"],
          ["to be unique (to Scotland)", "einzigartig / spezifisch (für Schottland) sein", "g3-unit-6-46"], ["to be super-fit", "sehr fit sein", "g3-unit-6-47"], ["curved stick", "gekrümmter / gebogener Stock oder Stab", "g3-unit-6-48"],
          ["to get the ball into the goal", "den Ball ins Tor bekommen", "g3-unit-6-49"], ["to take the ball away from (another player)", "den Ball (einem anderen Spieler / einer anderen Spielerin) wegnehmen", "g3-unit-6-50"],
          ["origin", "Ursprung, Herkunft", "g3-unit-6-51"], ["an extra pair of swimming trunks", "eine zusätzliche Badehose", "g3-unit-6-52"], ["to push … under the water", "… unter Wasser drücken", "g3-unit-6-53"]
        ]
      },
      {
        id: "g3-unit-6-pages", grade: 3, kicker: "Zusatzthema · Unit 6", title: "My pages · Customs and habits",
        rows: [
          ["to have (British) afternoon tea", "eine kleine Nachmittagsmahlzeit einnehmen: meist Tee, Sandwiches und süße Snacks", "g3-unit-6-pages-0"],
          ["to take a break", "eine Pause machen", "g3-unit-6-pages-1"], ["when it comes to … (+ing)", "wenn es um … geht", "g3-unit-6-pages-2"], ["one of the most beloved …", "eine:r der beliebtesten …", "g3-unit-6-pages-3"],
          ["available", "verfügbar, vorhanden", "g3-unit-6-pages-4"], ["flavour", "Geschmack(srichtung)", "g3-unit-6-pages-5"], ["to compete", "konkurrieren, im Wettbewerb stehen, gegeneinander antreten", "g3-unit-6-pages-6"],
          ["lettuce", "(Blatt-)Salat", "g3-unit-6-pages-7"], ["to be(com)e an expert on / at sth.", "ein:e Expert:in in etwas sein / werden", "g3-unit-6-pages-8"]
        ]
      },
      {
        id: "g3-unit-7", grade: 3, kicker: "Unit 7 · A + B", title: "Thank you for the music",
        rows: [
          ["music style, music genre", "Musikstil / -richtung", "g3-unit-7-0"], ["electronic music", "elektronische Musik", "g3-unit-7-1"], ["classical music", "klassische Musik", "g3-unit-7-2"], ["stage", "Bühne", "g3-unit-7-3"],
          ["artist", "Künstler:in", "g3-unit-7-4"], ["(a huge) success", "(ein riesengroßer) Erfolg", "g3-unit-7-5"], ["business", "Geschäft, Arbeit, Firma", "g3-unit-7-6"], ["melody", "Tonfolge, Melodie", "g3-unit-7-7"],
          ["microphone", "Mikrophon", "g3-unit-7-8"], ["headphones (pl.)", "Kopfhörer", "g3-unit-7-9"], ["speaker", "Lautsprecher (auch: Redner:in, Sprecher:in)", "g3-unit-7-10"], ["beat", "Takt, Rhythmus", "g3-unit-7-11"],
          ["motivating", "motivierend, anregend", "g3-unit-7-12"], ["calming", "beruhigend", "g3-unit-7-13"], ["energising", "antreibend, energiespendend", "g3-unit-7-14"], ["rhythmic", "rhythmisch, gleichmäßig", "g3-unit-7-15"],
          ["to perform", "(auf einer Bühne) auftreten", "g3-unit-7-16"], ["to look different", "anders aussehen", "g3-unit-7-17"], ["to look (at …) differently", "(…) anders sehen, aus einer anderen Perspektive anschauen", "g3-unit-7-18"],
          ["to let … take over", "… die Führung übernehmen lassen", "g3-unit-7-19"], ["obviously", "offensichtlich, offenbar", "g3-unit-7-20"], ["I enjoy … best when …", "Ich genieße … am meisten, wenn …", "g3-unit-7-21"],
          ["to stand still", "stillstehen, stehen bleiben", "g3-unit-7-22"], ["on the radio", "im Radio", "g3-unit-7-23"], ["audience", "Publikum, Zuschauer:innen", "g3-unit-7-24"],
          ["the peak of (the hippie movement)", "der Höhepunkt (der Hippie-Bewegung)", "g3-unit-7-25"], ["among them", "unter ihnen", "g3-unit-7-26"], ["festival area", "Festivalgelände", "g3-unit-7-27"],
          ["muddy", "schlammig, matschig", "g3-unit-7-28"], ["global warming", "Klimawärmung", "g3-unit-7-29"], ["to found", "gründen", "g3-unit-7-30"], ["founded", "gegründet", "g3-unit-7-31"], ["to raise money", "Geld sammeln", "g3-unit-7-32"],
          ["all over the world / all around the world", "auf der ganzen Welt", "g3-unit-7-33"], ["benefit concert", "Wohltätigkeitskonzert", "g3-unit-7-34"], ["open-air event", "Veranstaltung unter freiem Himmel", "g3-unit-7-35"],
          ["to inform … (about …)", "… (über …) informieren", "g3-unit-7-36"], ["to get together", "sich treffen, zusammenkommen", "g3-unit-7-37"],
          ["to dream – dreamed / dreamt (of … +ing)", "(von …) träumen – träumte – geträumt", "g3-unit-7-38"], ["Danube", "Donau", "g3-unit-7-39"], ["original idea", "ursprüngliche Idee", "g3-unit-7-40"],
          ["to include (many international stars)", "(viele internationale Berühmtheiten) umfassen", "g3-unit-7-41"], ["to be for a good cause", "für einen guten Zweck sein", "g3-unit-7-42"]
        ]
      },
      {
        id: "g3-unit-7-pages", grade: 3, kicker: "Zusatzthema · Unit 7", title: "My pages · Music",
        rows: [
          ["to release (a benefit album)", "(ein Wohltätigkeitsalbum) herausgeben / veröffentlichen", "g3-unit-7-pages-0"], ["a huge collection", "eine riesengroße Sammlung", "g3-unit-7-pages-1"],
          ["a new record", "ein neuer Rekord", "g3-unit-7-pages-2"], ["to tour (Europe)", "(in Europa) auf Tour gehen", "g3-unit-7-pages-3"], ["to become number one hits", "Nummer-eins-Hits werden", "g3-unit-7-pages-4"],
          ["work of art", "Kunstwerk", "g3-unit-7-pages-5"], ["to offer an extra handful of (songs)", "eine Handvoll zusätzlicher (Lieder) bieten", "g3-unit-7-pages-6"], ["acoustic music", "Instrumentalmusik", "g3-unit-7-pages-7"],
          ["a new release", "eine neue Veröffentlichung", "g3-unit-7-pages-8"], ["eleven tracks", "elf Musiktitel", "g3-unit-7-pages-9"], ["background music", "Hintergrundmusik", "g3-unit-7-pages-10"], ["latest album", "neuestes Album", "g3-unit-7-pages-11"]
        ]
      },
      {
        id: "g3-unit-8", grade: 3, kicker: "Unit 8 · A + B", title: "Talents and passions",
        rows: [
          ["passion(s)", "Leidenschaft(en)", "g3-unit-8-0"], ["to edit (a photo)", "(ein Foto) nachbearbeiten", "g3-unit-8-1"], ["to sew", "nähen", "g3-unit-8-2"], ["to prepare (a meal)", "(eine Mahlzeit) vor- / zubereiten", "g3-unit-8-3"],
          ["to block (my way)", "(meinen Weg) blockieren", "g3-unit-8-4"], ["obstacle", "Hindernis, Hürde", "g3-unit-8-5"], ["image", "Bild, Abbildung", "g3-unit-8-6"], ["to post …", "… posten / online veröffentlichen", "g3-unit-8-7"],
          ["since noon", "seit Mittag", "g3-unit-8-8"], ["social media", "soziale Medien", "g3-unit-8-9"], ["volunteer", "ehrenamtliche:r / freiwillige:r Helfer:in", "g3-unit-8-10"], ["volunteer work", "ehrenamtliche Arbeit", "g3-unit-8-11"],
          ["to stay connected with …", "mit … verbunden bleiben", "g3-unit-8-12"], ["to depend on …", "von … abhängen / abhängig sein", "g3-unit-8-13"], ["to happen spontaneously", "spontan passieren", "g3-unit-8-14"],
          ["to discuss ideas", "Ideen besprechen", "g3-unit-8-15"], ["to spend some time … (+ing)", "etwas Zeit damit verbringen zu …", "g3-unit-8-16"], ["to make plans", "Pläne schmieden", "g3-unit-8-17"],
          ["to talk … out", "… ausdiskutieren", "g3-unit-8-18"], ["to work around (future problems)", "(zukünftige Probleme) umgehen / vermeiden", "g3-unit-8-19"], ["form of social contact", "Form von sozialem Kontakt", "g3-unit-8-20"],
          ["to recharge your batteries", "deine Batterien wiederaufladen (sprichwörtlich)", "g3-unit-8-21"], ["tricks", "hier: Kunststücke", "g3-unit-8-22"], ["free-time (activities)", "Freizeit(aktivitäten)", "g3-unit-8-23"],
          ["on one’s own", "allein, auf eigene Faust", "g3-unit-8-24"], ["to have sth. in common (with …)", "etwas (mit …) gemeinsam haben", "g3-unit-8-25"],
          ["to turn (a hobby / talent) into a career", "(ein Hobby / Talent) zum Beruf machen", "g3-unit-8-26"], ["wings", "Flügel", "g3-unit-8-27"], ["efficient", "gut funktionierend, effizient, wirkungsvoll, leistungsstark", "g3-unit-8-28"],
          ["human (being)", "Mensch, menschliches Wesen", "g3-unit-8-29"], ["environment", "Umwelt", "g3-unit-8-30"], ["strengths and weaknesses", "Stärken und Schwächen", "g3-unit-8-31"],
          ["It’s not your fault (that …)", "Es ist nicht deine Schuld (dass …)", "g3-unit-8-32"], ["to work out", "hier: gelingen, klappen", "g3-unit-8-33"], ["15 million subscribers", "15 Millionen Abonnent:innen", "g3-unit-8-34"],
          ["agents and managers", "Vertreter:innen / Vermittler:innen und Manager:innen", "g3-unit-8-35"], ["key to success", "Schlüssel zum Erfolg", "g3-unit-8-36"], ["to stay true to yourself", "dir selbst treu bleiben", "g3-unit-8-37"],
          ["professional (climber)", "professionelle:r / hauptberufliche:r (Kletterer / Kletterin)", "g3-unit-8-38"], ["hardworking", "fleißig, hart arbeitend", "g3-unit-8-39"], ["to receive an award", "einen Preis erhalten", "g3-unit-8-40"]
        ]
      },
      {
        id: "g3-unit-8-pages", grade: 3, kicker: "Zusatzthema · Unit 8", title: "My pages · Talents",
        rows: [
          ["outcome", "Ergebnis, Resultat", "g3-unit-8-pages-0"], ["to be good at … (+ing)", "gut … können", "g3-unit-8-pages-1"], ["judge", "Jurymitglied, Richter:in", "g3-unit-8-pages-2"], ["competition", "Wettbewerb", "g3-unit-8-pages-3"],
          ["masterpiece", "Meisterwerk", "g3-unit-8-pages-4"], ["deadline", "Abgabetermin, Frist", "g3-unit-8-pages-5"], ["sewing machine", "Nähmaschine", "g3-unit-8-pages-6"]
        ]
      },
      {
        id: "g3-unit-9", grade: 3, kicker: "Unit 9 · A + B", title: "Teenage problems",
        rows: [
          ["bystander", "Schaulustige:r, Zuschauer:in", "g3-unit-9-0"], ["to speak up", "etwas sagen, den Mund aufmachen (sprichwörtlich)", "g3-unit-9-1"], ["bullying", "Mobbing", "g3-unit-9-2"], ["bully", "Fiesling, Mobber", "g3-unit-9-3"],
          ["mean girls", "gemeine Mädchen", "g3-unit-9-4"], ["to make fun of …", "sich über … lustig machen", "g3-unit-9-5"], ["to tease … (for …)", "… (wegen …) hänseln / ärgern", "g3-unit-9-6"],
          ["to dress", "sich kleiden", "g3-unit-9-7"], ["hurtful", "schmerzhaft, verletzend", "g3-unit-9-8"], ["victim", "Opfer", "g3-unit-9-9"], ["to put pressure on … (to …)", "Druck auf … ausüben (zu …)", "g3-unit-9-10"],
          ["embarrassed", "beschämt, in Verlegenheit gebracht", "g3-unit-9-11"], ["peer pressure", "Gruppenzwang, Gruppendruck", "g3-unit-9-12"], ["to get on well with …", "gut mit … auskommen", "g3-unit-9-13"],
          ["to play tricks (on others)", "(anderen) Streiche spielen", "g3-unit-9-14"], ["weaker people", "schwächere Personen", "g3-unit-9-15"], ["to be attacked", "angegriffen werden", "g3-unit-9-16"],
          ["to experience (different forms of bullying)", "(verschiedene Arten von Mobbing) erleben", "g3-unit-9-17"], ["to drive … crazy", "… verrückt machen", "g3-unit-9-18"],
          ["to go crazy", "ausflippen, verrückt werden", "g3-unit-9-19"], ["to go through (a situation) alone", "alleine (in einer Situation) klarkommen", "g3-unit-9-20"],
          ["Better behave!", "Benimm dich lieber!", "g3-unit-9-21"], ["brain", "Gehirn", "g3-unit-9-22"], ["discussion (about …)", "Diskussion / Gespräch (über …)", "g3-unit-9-23"],
          ["to afford (it)", "(es) sich leisten können", "g3-unit-9-24"], ["(to get … out of their) comfort zone", "(… aus seiner / ihrer) Komfortzone (locken)", "g3-unit-9-25"],
          ["to lead to …", "zu … führen", "g3-unit-9-26"], ["to have strong arguments with …", "große Debatten / Diskussionen mit … haben", "g3-unit-9-27"], ["a difficult topic", "ein schwieriges Thema", "g3-unit-9-28"],
          ["to appreciate", "schätzen, würdigen", "g3-unit-9-29"], ["a guide to … (+ing / noun)", "eine Anleitung für …, ein …-Führer", "g3-unit-9-30"], ["to be fully developed", "vollständig entwickelt sein", "g3-unit-9-31"],
          ["to be still developing", "sich noch (weiter)entwickeln", "g3-unit-9-32"], ["to feel sleepy", "sich schläfrig / müde fühlen", "g3-unit-9-33"], ["time to rest", "Zeit zum (Aus-)Ruhen", "g3-unit-9-34"],
          ["to have a good night’s sleep", "gut / fest schlafen", "g3-unit-9-35"], ["survey", "Umfrage, Befragung", "g3-unit-9-36"], ["stepsiblings", "Stiefgeschwister", "g3-unit-9-37"],
          ["to do fun stuff", "lustige Sachen machen", "g3-unit-9-38"], ["to have friends over", "Freunde bei sich (zu Hause) haben", "g3-unit-9-39"], ["to keep … (+ing)", "weiterhin / ständig …", "g3-unit-9-40"],
          ["to improve sth.", "etwas verbessern", "g3-unit-9-41"], ["(to have enough) data", "(genug) Daten (haben)", "g3-unit-9-42"], ["(school) psychologist", "(Schul-)Psychologe / Psychologin", "g3-unit-9-43"],
          ["to follow (the) rules", "sich an (die) Regeln halten", "g3-unit-9-44"]
        ]
      },
      {
        id: "g3-unit-9-pages", grade: 3, kicker: "Zusatzthema · Unit 9", title: "My pages · Teenage problems",
        rows: [
          ["to take care of …", "sich um … kümmern", "g3-unit-9-pages-0"], ["to treat … (differently / like a child)", "jemanden (anders / wie ein Kind) behandeln", "g3-unit-9-pages-1"],
          ["compared to …", "verglichen mit …, im Vergleich zu …", "g3-unit-9-pages-2"], ["although", "obwohl", "g3-unit-9-pages-3"], ["half of them", "die Hälfte von ihnen", "g3-unit-9-pages-4"], ["around two thirds", "ungefähr zwei Drittel", "g3-unit-9-pages-5"],
          ["to save money", "Geld sparen", "g3-unit-9-pages-6"], ["to mention …", "… erwähnen", "g3-unit-9-pages-7"], ["to change your opinion (on …)", "deine Meinung (über …) ändern", "g3-unit-9-pages-8"],
          ["the whole issue", "das ganze Problem(feld)", "g3-unit-9-pages-9"], ["Tell me about it!", "Wem sagst du das!", "g3-unit-9-pages-10"], ["Why is that?", "Warum ist das so?", "g3-unit-9-pages-11"],
          ["uncertainty", "Unsicherheit", "g3-unit-9-pages-12"], ["grades and exams", "Noten und Prüfungen", "g3-unit-9-pages-13"]
        ]
      },
      {
        id: "g3-unit-10", grade: 3, kicker: "Unit 10 · A + B", title: "Heroes over the centuries",
        rows: [
          ["(ancient and more recent) hero", "(historischer / antiker und neuerer / moderner) Held", "g3-unit-10-0"], ["heroes", "Helden (Mehrzahl, männlich)", "g3-unit-10-1"],
          ["heroine", "Heldin", "g3-unit-10-2"], ["heroines", "Heldinnen (Mehrzahl, weiblich)", "g3-unit-10-3"], ["over the centuries", "über die Jahrhunderte", "g3-unit-10-4"],
          ["to make (a lot of) money", "(viel) Geld verdienen", "g3-unit-10-5"], ["to help another person / other people", "einer anderen Person / anderen Leuten helfen", "g3-unit-10-6"],
          ["to look up to …", "zu … aufschauen (sprichwörtlich)", "g3-unit-10-7"], ["brave", "tapfer, mutig", "g3-unit-10-8"], ["criminal", "Verbrecher:in, Kriminelle:r", "g3-unit-10-9"],
          ["armour", "Rüstung, Panzer", "g3-unit-10-10"], ["(Roman) gladiator", "(römische:r) Gladiator:in, Schwertkämpfer:in (meist aber männlich)", "g3-unit-10-11"],
          ["generous", "großzügig", "g3-unit-10-12"], ["on horseback", "(auf einem Pferd) reitend", "g3-unit-10-13"], ["Greek god", "griechische:r Gott / Göttin", "g3-unit-10-14"], ["courage", "Mut, Tapferkeit", "g3-unit-10-15"],
          ["courageous", "mutig, tapfer", "g3-unit-10-16"], ["intelligence", "Intelligenz", "g3-unit-10-17"], ["adventurous", "abenteuerlich", "g3-unit-10-18"], ["to pick some (golden) apples", "ein paar (goldene) Äpfel pflücken", "g3-unit-10-19"],
          ["to be watched by (a dragon)", "von (einem Drachen) bewacht werden", "g3-unit-10-20"], ["Who else could …?", "Wer sonst könnte …?", "g3-unit-10-21"], ["either … or …", "entweder … oder …", "g3-unit-10-22"],
          ["foreigner", "Fremde:r, Ausländer:in", "g3-unit-10-23"], ["huge arena", "riesige Arena / Sportanlage", "g3-unit-10-24"], ["(to fight against) wild animals", "(gegen) wilde Tiere (kämpfen)", "g3-unit-10-25"],
          ["to carry (a large shield)", "(ein großes Schutzschild) tragen", "g3-unit-10-26"], ["made of metal", "aus Metall gemacht", "g3-unit-10-27"], ["dead", "tot", "g3-unit-10-28"],
          ["medieval (knights)", "mittelalterliche (Ritter)", "g3-unit-10-29"], ["soldier", "Soldat:in", "g3-unit-10-30"], ["rich", "reich, wohlhabend", "g3-unit-10-31"], ["at a very young age", "in sehr jungem Alter", "g3-unit-10-32"],
          ["educated", "erzogen, (aus)gebildet", "g3-unit-10-33"], ["to behave (at the table)", "sich (bei Tisch) benehmen", "g3-unit-10-34"], ["hundreds of years ago", "vor Hunderten von Jahren", "g3-unit-10-35"],
          ["role in society", "Rolle in der Gesellschaft", "g3-unit-10-36"], ["(to fight in) wars", "(in) Kriegen (kämpfen)", "g3-unit-10-37"], ["to receive (knighthood)", "(den Ritterstand) erhalten", "g3-unit-10-38"],
          ["contribution (to …)", "Beitrag (zu …)", "g3-unit-10-39"], ["(the same kind of) honour", "(dieselbe Art von) Ehre / Auszeichnung", "g3-unit-10-40"], ["wife, wives", "Ehefrau, Ehefrauen", "g3-unit-10-41"],
          ["to stop violence against girls and women", "Gewalt gegen Mädchen und Frauen stoppen", "g3-unit-10-42"], ["warrior", "Krieger:in, Kämpfer:in", "g3-unit-10-43"],
          ["secret passion", "geheime Leidenschaft", "g3-unit-10-44"], ["thrilling", "spannend, aufregend", "g3-unit-10-45"], ["to climb up walls", "Wände hochklettern", "g3-unit-10-46"], ["to swing from ropes", "an Seilen schwingen", "g3-unit-10-47"],
          ["to overcome (difficult obstacles)", "(schwierige Hindernisse) überwinden / bewältigen", "g3-unit-10-48"], ["to apply for …", "sich für … bewerben", "g3-unit-10-49"],
          ["to take part (in …)", "(an …) teilnehmen", "g3-unit-10-50"], ["to have all that it takes", "alles haben, was nötig ist", "g3-unit-10-51"], ["to push the limits", "die Grenzen überschreiten", "g3-unit-10-52"],
          ["(to improve) your skills", "deine Fähigkeiten (verbessern)", "g3-unit-10-53"], ["confidence / be confident", "Vertrauen, Zuversicht, selbstbewusst sein", "g3-unit-10-54"],
          ["cheering crowd", "jubelnde(s) Menge / Publikum", "g3-unit-10-55"], ["racing heart", "rasendes Herz, Herzrasen", "g3-unit-10-56"], ["to believe in yourself", "an dich selbst glauben", "g3-unit-10-57"],
          ["willpower", "Willenskraft", "g3-unit-10-58"], ["freedom fighter", "Freiheitskämpfer:in", "g3-unit-10-59"], ["to wear a cape", "einen Umhang tragen", "g3-unit-10-60"]
        ]
      },
      {
        id: "g3-unit-10-pages", grade: 3, kicker: "Zusatzthema · Unit 10", title: "My pages · Heroes",
        rows: [
          ["produced by …", "gemacht / produziert von …", "g3-unit-10-pages-0"], ["on Earth", "auf der Erde (Planet)", "g3-unit-10-pages-1"], ["to kidnap … (as a baby)", "… (als Baby) entführen", "g3-unit-10-pages-2"],
          ["in order to … (verb)", "um zu … (Verb)", "g3-unit-10-pages-3"], ["thankfulness", "Dankbarkeit", "g3-unit-10-pages-4"], ["rival", "Gegner:in", "g3-unit-10-pages-5"], ["to take control of …", "Kontrolle über … übernehmen", "g3-unit-10-pages-6"],
          ["evil enemy", "böse:r Feind:in", "g3-unit-10-pages-7"], ["full of excitement and emotions", "voller Begeisterung / Aufregung und Gefühle", "g3-unit-10-pages-8"],
          ["definitely worth watching", "auf jeden Fall sehenswert", "g3-unit-10-pages-9"]
        ]
      },
      {
        id: "g3-unit-11", grade: 3, kicker: "Unit 11 · A + B", title: "Powerful voices",
        rows: [
          ["powerful voices", "starke, kraftvolle Stimmen", "g3-unit-11-0"], ["right to (education)", "Recht auf (Bildung)", "g3-unit-11-1"], ["quote", "Zitat", "g3-unit-11-2"], ["silent", "still, leise, ruhig", "g3-unit-11-3"],
          ["to be tired of … (+ing)", "… satthaben, genug haben von …", "g3-unit-11-4"], ["to be treated like a second-class citizen", "wie ein:e Bürger:in zweiter Klasse behandelt werden", "g3-unit-11-5"],
          ["insane", "verrückt, wahnsinnig", "g3-unit-11-6"], ["yet", "trotzdem, dennoch", "g3-unit-11-7"], ["in front of their very eyes", "(direkt) vor ihren Augen", "g3-unit-11-8"],
          ["to go on with …", "weitermachen mit …", "g3-unit-11-9"], ["seat", "Sitzplatz", "g3-unit-11-10"], ["in / at the back (of the bus)", "hinten (im Bus)", "g3-unit-11-11"], ["in / the front", "vorne", "g3-unit-11-12"],
          ["black person", "Schwarze:r / Schwarzer", "g3-unit-11-13"], ["white person", "Weiße:r / Weißer", "g3-unit-11-14"], ["person / people of colour (PoC)", "Person(en) / Menschen mit nicht weißer Hautfarbe", "g3-unit-11-15"],
          ["to arrest somebody", "jemanden verhaften", "g3-unit-11-16"], ["to send … to prison", "… ins Gefängnis stecken", "g3-unit-11-17"], ["law", "Gesetz", "g3-unit-11-18"],
          ["(to walk one step towards) equality", "(einen Schritt in Richtung) Gleichberechtigung (gehen)", "g3-unit-11-19"], ["climate", "Klima", "g3-unit-11-20"], ["to go on strike", "streiken", "g3-unit-11-21"],
          ["to make people aware (of …)", "Leute (auf …) aufmerksam machen / hinweisen", "g3-unit-11-22"], ["environmental activist", "Umweltaktivist:in (Person, die sich für die Umwelt einsetzt / engagiert)", "g3-unit-11-23"],
          ["future generations", "zukünftige Generationen", "g3-unit-11-24"], ["to demonstrate (for …)", "(für …) demonstrieren / auf die Straße gehen", "g3-unit-11-25"], ["to admire somebody", "jemanden bewundern", "g3-unit-11-26"],
          ["justice", "Gerechtigkeit", "g3-unit-11-27"], ["to fight for something", "für etwas kämpfen", "g3-unit-11-28"], ["to fight something", "etwas bekämpfen", "g3-unit-11-29"], ["biography", "Lebensgeschichte, Biographie", "g3-unit-11-30"],
          ["nickname", "Spitzname, Kosename", "g3-unit-11-31"], ["first name, last name", "Vorname, Nachname", "g3-unit-11-32"], ["full name", "vollständiger Name", "g3-unit-11-33"], ["composer", "Komponist:in", "g3-unit-11-34"],
          ["lucky", "glücklich, froh", "g3-unit-11-35"], ["to be married", "verheiratet sein", "g3-unit-11-36"], ["It took him / her … years (to …).", "Es dauerte … Jahre (bis er / sie …).", "g3-unit-11-37"],
          ["purpose", "Zweck, Aufgabe", "g3-unit-11-38"], ["to leave out", "auslassen, weglassen", "g3-unit-11-39"], ["to be left out", "aus- / weggelassen werden", "g3-unit-11-40"],
          ["to be best known for …", "am bekanntesten sein für …", "g3-unit-11-41"], ["to found (a company)", "(eine Firma) gründen", "g3-unit-11-42"], ["to face challenges", "sich Herausforderungen (gegenüber)stellen", "g3-unit-11-43"],
          ["chimpanzee", "Schimpanse", "g3-unit-11-44"], ["ape", "Affe, Menschenaffe", "g3-unit-11-45"], ["happiness", "Fröhlichkeit, Zufriedenheit", "g3-unit-11-46"], ["sadness", "Traurigkeit", "g3-unit-11-47"],
          ["to communicate with …", "sich mit … verständigen", "g3-unit-11-48"]
        ]
      },
      {
        id: "g3-unit-11-pages", grade: 3, kicker: "Zusatzthema · Unit 11", title: "My pages · Powerful voices",
        rows: [
          ["teen activist", "junge:r Aktivist:in", "g3-unit-11-pages-0"], ["cause", "Anliegen, Thema, Ziel", "g3-unit-11-pages-1"], ["to fight for your rights", "für deine Rechte kämpfen", "g3-unit-11-pages-2"], ["much more", "viel mehr", "g3-unit-11-pages-3"],
          ["to teach sb. a lesson", "jemandem eine Lehre sein", "g3-unit-11-pages-4"], ["to spread a message", "eine Botschaft verbreiten", "g3-unit-11-pages-5"], ["to inspire others", "andere inspirieren", "g3-unit-11-pages-6"],
          ["to organise marches", "Protestmärsche organisieren", "g3-unit-11-pages-7"], ["to create change", "Veränderung bewirken", "g3-unit-11-pages-8"], ["children’s rights", "Kinderrechte", "g3-unit-11-pages-9"],
          ["the pros and cons", "Für und Wider (Argumente)", "g3-unit-11-pages-10"], ["to have a debate on sth.", "eine Debatte (mit Regeln) führen über …", "g3-unit-11-pages-11"],
          ["to collect and donate …", "… sammeln und spenden", "g3-unit-11-pages-12"], ["main aim", "Hauptziel", "g3-unit-11-pages-13"], ["to be equal", "gleich(wertig) sein", "g3-unit-11-pages-14"]
        ]
      },
      {
        id: "g3-unit-12", grade: 3, kicker: "Unit 12 · A + B", title: "Silent heroes and heroines",
        rows: [
          ["everyday hero", "Alltagsheld:in", "g3-unit-12-0"], ["to do (something) good", "(etwas) Gutes tun", "g3-unit-12-1"], ["(to talk about it) in public", "in der Öffentlichkeit (darüber sprechen)", "g3-unit-12-2"],
          ["hope", "Hoffnung", "g3-unit-12-3"], ["ordinary", "gewöhnlich, normal", "g3-unit-12-4"], ["health care", "Gesundheitsversorgung", "g3-unit-12-5"], ["heroic deeds", "Helden- / Heldinnentaten", "g3-unit-12-6"],
          ["apparently", "scheinbar, anscheinend", "g3-unit-12-7"], ["to save people’s lives", "Menschenleben retten", "g3-unit-12-8"], ["popularity", "Beliebtheit", "g3-unit-12-9"],
          ["to care (for yourself / others)", "sich / dich (um dich selbst / andere) kümmern", "g3-unit-12-10"], ["firefighter", "Feuerwehrmann, Feuerwehrfrau", "g3-unit-12-11"],
          ["paramedic", "Rettungssanitäter:in", "g3-unit-12-12"], ["young carer", "junge:r pflegende:r Angehörige:r", "g3-unit-12-13"], ["relative", "Verwandte:r", "g3-unit-12-14"], ["addiction", "Sucht, Abhängigkeit", "g3-unit-12-15"],
          ["disability", "Behinderung", "g3-unit-12-16"], ["wheelchair", "Rollstuhl", "g3-unit-12-17"], ["to destroy something", "etwas zerstören", "g3-unit-12-18"], ["to breathe", "atmen", "g3-unit-12-19"],
          ["to judge … (for …)", "über … urteilen (wegen …)", "g3-unit-12-20"], ["muscle(s)", "Muskel(n)", "g3-unit-12-21"], ["to cover …", "… bedecken / abdecken", "g3-unit-12-22"], ["bones", "Knochen", "g3-unit-12-23"],
          ["to shape (your body)", "(deinen Körper) formen", "g3-unit-12-24"], ["to die from …", "an … sterben", "g3-unit-12-25"], ["illness", "Krankheit", "g3-unit-12-26"], ["nerves in the brain", "Nerven im Gehirn", "g3-unit-12-27"],
          ["to control (muscles)", "(Muskeln) kontrollieren / steuern", "g3-unit-12-28"], ["weak / weaker", "schwach / schwächer", "g3-unit-12-29"], ["housework", "Hausarbeit", "g3-unit-12-30"], ["simply", "(schlicht und) einfach", "g3-unit-12-31"],
          ["to hang around (with my friends)", "(mit meinen Freund:innen) abhängen", "g3-unit-12-32"], ["close friends", "enge Freund:innen", "g3-unit-12-33"],
          ["Doctors without Borders (DWB)", "Ärzte ohne Grenzen (= Organisation für medizinische Nothilfe)", "g3-unit-12-34"], ["earthquake", "Erdbeben", "g3-unit-12-35"],
          ["to feel like a hero", "sich wie ein:e Held:in fühlen", "g3-unit-12-36"], ["to be overweight", "übergewichtig sein", "g3-unit-12-37"], ["for his / her age", "für sein / ihr Alter", "g3-unit-12-38"],
          ["to move (to …)", "(nach …) umziehen", "g3-unit-12-39"], ["helpful", "hilfsbereit", "g3-unit-12-40"], ["to call somebody names", "jemanden beschimpfen / als etwas bezeichnen", "g3-unit-12-41"],
          ["to make bad jokes", "schlechte / gemeine Witze machen", "g3-unit-12-42"], ["to act (against the bullies)", "(gegen Mobber:innen) handeln", "g3-unit-12-43"],
          ["to be thankful (to sb.)", "(jemandem) dankbar sein", "g3-unit-12-44"], ["to be affected by …", "betroffen sein von …", "g3-unit-12-45"], ["to cause (a lot of pain)", "(viel Schmerz) verursachen", "g3-unit-12-46"],
          ["suffering", "Leid", "g3-unit-12-47"], ["dangers", "Gefahren", "g3-unit-12-48"], ["to recognise", "(wieder)erkennen", "g3-unit-12-49"], ["attention", "Aufmerksamkeit", "g3-unit-12-50"],
          ["to be used to … (+ing)", "daran gewöhnt sein zu …", "g3-unit-12-51"], ["destroyed houses", "zerstörte Häuser", "g3-unit-12-52"], ["to be trained (to help people)", "trainiert sein (Leuten zu helfen)", "g3-unit-12-53"],
          ["safely", "sicher, gefahrlos", "g3-unit-12-54"], ["to pick up items", "Gegenstände aufheben", "g3-unit-12-55"], ["to switch on / off", "ein- / ausschalten", "g3-unit-12-56"],
          ["sense of smell", "Geruchssinn", "g3-unit-12-57"], ["special ability", "besondere Fähigkeit", "g3-unit-12-58"]
        ]
      },
      {
        id: "g3-unit-12-pages", grade: 3, kicker: "Zusatzthema · Unit 12", title: "My pages · Everyday heroes",
        rows: [
          ["to enter (a competition)", "(an einem Wettbewerb) teilnehmen", "g3-unit-12-pages-0"], ["to make a difference", "einen Unterschied machen", "g3-unit-12-pages-1"], ["injustice", "Ungerechtigkeit", "g3-unit-12-pages-2"],
          ["smoke", "Rauch", "g3-unit-12-pages-3"], ["within (a few minutes)", "innerhalb (weniger Minuten)", "g3-unit-12-pages-4"], ["to come in all shapes and sizes", "in allen Formen und Größen vorkommen / vorhanden sein", "g3-unit-12-pages-5"],
          ["to stand up for …", "für … ein- / aufstehen, sich für … einsetzen", "g3-unit-12-pages-6"], ["to support the weak ones", "die Schwachen unterstützen", "g3-unit-12-pages-7"]
        ]
      },
      {
        id: "g3-unit-13", grade: 3, kicker: "Unit 13 · A + B", title: "TV and me",
        rows: [
          ["kissing / to kiss", "Küssen / … küssen", "g3-unit-13-0"], ["murder", "Mord", "g3-unit-13-1"], ["detective", "Detektiv:in", "g3-unit-13-2"], ["touching", "berührend, bewegend", "g3-unit-13-3"],
          ["film genre", "Filmgenre", "g3-unit-13-4"], ["Good point!", "Gutes Argument! Da ist was dran!", "g3-unit-13-5"], ["to be absolutely right", "absolut Recht haben", "g3-unit-13-6"], ["the same", "der / die / das Gleiche", "g3-unit-13-7"],
          ["about the same", "ungefähr das Gleiche", "g3-unit-13-8"], ["bar chart", "Balkendiagramm", "g3-unit-13-9"], ["line graph", "Liniengraph", "g3-unit-13-10"], ["pie chart", "Kuchendiagramm", "g3-unit-13-11"],
          ["age group", "Altersgruppe", "g3-unit-13-12"], ["bar", "hier: Balken", "g3-unit-13-13"], ["to make … laugh / cry", "… zum Lachen / Weinen bringen", "g3-unit-13-14"], ["pupil", "Pupille (= schwarzer Mittelpunkt im Auge)", "g3-unit-13-15"],
          ["(exciting) plot", "(aufregende) Handlung", "g3-unit-13-16"], ["to become five times its normal size", "fünfmal so groß wie normal werden", "g3-unit-13-17"],
          ["those guys over there", "diese Typen dort drüben", "g3-unit-13-18"], ["to look like trouble", "nach Ärger aussehen", "g3-unit-13-19"], ["on a date", "bei einer Verabredung", "g3-unit-13-20"],
          ["chewing gum", "Kaugummi", "g3-unit-13-21"], ["season", "Staffel (einer Fernsehserie)", "g3-unit-13-22"], ["episode", "Folge (einer Fernsehserie)", "g3-unit-13-23"],
          ["local news", "Ortsnachrichten, lokale Nachrichten", "g3-unit-13-24"], ["documentary", "Doku, Dokumentarfilm", "g3-unit-13-25"], ["commercial", "Werbung", "g3-unit-13-26"],
          ["to pause (the film)", "(den Film) pausieren", "g3-unit-13-27"], ["toilet break", "Toilettenpause, Klopause", "g3-unit-13-28"], ["to choose (from …)", "(aus …) wählen / auswählen", "g3-unit-13-29"],
          ["to subscribe to …", "… abonnieren", "g3-unit-13-30"], ["streaming service", "Onlineanbieter für Filme, Serien, Musik etc.", "g3-unit-13-31"],
          ["to inform myself / yourself (about …)", "mich / dich (über …) informieren", "g3-unit-13-32"], ["to be available (on …)", "(auf …) verfügbar sein", "g3-unit-13-33"], ["to own", "besitzen", "g3-unit-13-34"],
          ["most talked-about (films)", "meistdiskutierte (Filme)", "g3-unit-13-35"],
          ["to enjoy myself / yourself / himself / herself / ourselves / yourselves / themselves", "Spaß haben, mich / dich / sich / uns / euch vergnügen", "g3-unit-13-36"],
          ["spoiler", "(Spiel-)Verderber:in, jemand, der ein Filmende ausplaudert", "g3-unit-13-37"], ["monthly fee", "monatliche Gebühr", "g3-unit-13-38"],
          ["regular (viewer)", "regelmäßige:r (Zuseher:in)", "g3-unit-13-39"], ["… (person) doesn’t mind …", "… ist … (Person) egal, … macht … nichts aus", "g3-unit-13-40"],
          ["viewing habits", "Fernseh- / Filmschaugewohnheiten", "g3-unit-13-41"], ["channel", "(Fernseh-)Sender", "g3-unit-13-42"], ["commercial break", "Werbeunterbrechung", "g3-unit-13-43"],
          ["to scare away (thieves)", "(Diebe / Diebinnen) vertreiben / verscheuchen", "g3-unit-13-44"], ["latest trends", "neueste Entwicklungen / Trends", "g3-unit-13-45"], ["to save energy", "Energie sparen", "g3-unit-13-46"],
          ["possible", "möglich, machbar", "g3-unit-13-47"], ["to personalise …", "… personalisieren / auf eine einzelne Person abstimmen", "g3-unit-13-48"]
        ]
      },
      {
        id: "g3-unit-13-pages", grade: 3, kicker: "Zusatzthema · Unit 13", title: "My pages · TV",
        rows: [
          ["(on) average", "(im) Durchschnitt, durchschnittlich", "g3-unit-13-pages-0"], ["daily", "täglich", "g3-unit-13-pages-1"], ["mobile devices", "mobile Geräte", "g3-unit-13-pages-2"], ["exactly", "genau, exakt", "g3-unit-13-pages-3"],
          ["prank", "Streich, Schabernack", "g3-unit-13-pages-4"], ["candy", "Süßigkeiten", "g3-unit-13-pages-5"], ["how-to videos", "Erklärvideos", "g3-unit-13-pages-6"], ["rainbow", "Regenbogen", "g3-unit-13-pages-7"],
          ["DIY (Do it yourself!)", "Heimwerken, Basteln", "g3-unit-13-pages-8"], ["mostly", "meistens, hauptsächlich", "g3-unit-13-pages-9"]
        ]
      },
      {
        id: "g3-unit-14", grade: 3, kicker: "Unit 14 · A + B", title: "Fame and fans",
        rows: [
          ["show business", "Showgeschäft, Unterhaltungsindustrie", "g3-unit-14-0"], ["fashion", "Mode", "g3-unit-14-1"], ["to star in …", "eine Hauptrolle spielen in …", "g3-unit-14-2"], ["biopic", "Biografie, Lebensgeschichte", "g3-unit-14-3"],
          ["over the summer", "über den Sommer", "g3-unit-14-4"], ["blockbuster film", "Kassenschlager, Superhit-Film", "g3-unit-14-5"], ["producer", "Produzent:in", "g3-unit-14-6"], ["support", "Unterstützung", "g3-unit-14-7"],
          ["loyal fans", "treue Fans", "g3-unit-14-8"], ["giveaway", "Gewinnspiel, Werbegeschenk", "g3-unit-14-9"], ["autographed", "unterschrieben", "g3-unit-14-10"], ["to tag (three friends)", "(drei Freund:innen) markieren (in sozialen Medien)", "g3-unit-14-11"],
          ["to keep some things secret", "manche Dinge geheim halten", "g3-unit-14-12"], ["signature", "Unterschrift", "g3-unit-14-13"], ["vlogger", "Person, die einen Videoblog führt", "g3-unit-14-14"],
          ["to do sports professionally", "beruflich / professionell Sport betreiben", "g3-unit-14-15"], ["dance moves", "Tanzbewegungen", "g3-unit-14-16"], ["extremely (talented)", "extrem (talentiert)", "g3-unit-14-17"],
          ["terribly (hurt)", "schrecklich (verletzt)", "g3-unit-14-18"], ["celebrities", "Promis, Berühmtheiten", "g3-unit-14-19"], ["sports person (singular)", "Sportler:in (Einzahl)", "g3-unit-14-20"],
          ["sports people (plural)", "Sportler:innen (Mehrzahl)", "g3-unit-14-21"], ["racecar drivers", "Rennfahrer:innen", "g3-unit-14-22"], ["children’s rights", "Kinderrechte", "g3-unit-14-23"],
          ["to make … a thing of the past", "… zu einer Angelegenheit der Vergangenheit machen", "g3-unit-14-24"], ["meet-ups and get-togethers", "Treffen und Zusammenkünfte", "g3-unit-14-25"],
          ["something feels tough", "etwas fühlt sich zäh / hart / schwierig an", "g3-unit-14-26"], ["to feel down about something", "sich wegen etwas traurig / niedergeschlagen fühlen", "g3-unit-14-27"],
          ["breakthrough", "Durchbruch", "g3-unit-14-28"], ["breakdown", "Zusammenbruch", "g3-unit-14-29"], ["to put substances into your body", "Stoffe / Substanzen in deinen Körper geben", "g3-unit-14-30"],
          ["professional life", "Berufsleben", "g3-unit-14-31"], ["ups and downs", "Höhen und Tiefen", "g3-unit-14-32"], ["excellent", "hervorragend, exzellent", "g3-unit-14-33"], ["to inspire somebody", "jemanden inspirieren", "g3-unit-14-34"],
          ["to be in the public eye", "im Rampenlicht der Öffentlichkeit stehen", "g3-unit-14-35"], ["to rise fast and fall quickly", "schnell aufsteigen und rasch abstürzen", "g3-unit-14-36"],
          ["to take drugs and drink alcohol", "Drogen nehmen und Alkohol trinken", "g3-unit-14-37"], ["mental health", "psychische Gesundheit", "g3-unit-14-38"], ["to speak openly about …", "offen über … sprechen", "g3-unit-14-39"],
          ["to balance … with …", "… mit … ausgleichen / (aus)balancieren", "g3-unit-14-40"], ["to reach (a lot of people)", "(viele Leute) erreichen", "g3-unit-14-41"], ["bomb attack", "Bombenangriff", "g3-unit-14-42"],
          ["diversity", "Vielfalt, Diversität, Unterschiedlichkeit", "g3-unit-14-43"], ["to bring people together", "Leute zusammenbringen", "g3-unit-14-44"], ["to be part of a community", "Teil einer Gemeinschaft sein", "g3-unit-14-45"],
          ["a sense of belonging", "ein Gefühl der Zugehörigkeit", "g3-unit-14-46"], ["(to use) security services", "(einen) Sicherheitsdienst (in Anspruch nehmen)", "g3-unit-14-47"]
        ]
      },
      {
        id: "g3-unit-14-pages", grade: 3, kicker: "Zusatzthema · Unit 14", title: "My pages · Fame and fans",
        rows: [
          ["to lean back", "sich zurücklehnen", "g3-unit-14-pages-0"], ["less talented (candidates)", "weniger talentierte (Kandidat:innen)", "g3-unit-14-pages-1"], ["a great opportunity", "eine großartige Gelegenheit, Chance", "g3-unit-14-pages-2"],
          ["to be made fun of (by …)", "(von …) veräppelt / durch den Kakao gezogen werden", "g3-unit-14-pages-3"], ["to be criticised (by …)", "(von …) kritisiert werden", "g3-unit-14-pages-4"],
          ["afterwards", "danach, hinterher", "g3-unit-14-pages-5"], ["amusing", "unterhaltsam, lustig", "g3-unit-14-pages-6"], ["to present …", "… präsentieren / (her)zeigen", "g3-unit-14-pages-7"], ["(advertising) contract", "(Werbe-)Vertrag", "g3-unit-14-pages-8"]
        ]
      },
      {
        id: "g3-unit-15", grade: 3, kicker: "Unit 15 · A + B", title: "It’s game time!",
        rows: [
          ["board game", "Brettspiel", "g3-unit-15-0"], ["board", "(Spiel-)Brett", "g3-unit-15-1"], ["dice", "Würfel (Einzahl und Mehrzahl)", "g3-unit-15-2"], ["counter", "Spielfigur (bei Brettspielen)", "g3-unit-15-3"],
          ["complex", "kompliziert, vielschichtig", "g3-unit-15-4"], ["(game) console", "(Spiele-)Konsole", "g3-unit-15-5"], ["realm", "Reich, Königreich", "g3-unit-15-6"], ["to get on someone’s nerves", "jemandem auf die Nerven gehen", "g3-unit-15-7"],
          ["If looks could kill …", "Wenn Blicke töten könnten …", "g3-unit-15-8"], ["annoyed", "verärgert, genervt", "g3-unit-15-9"], ["to suggest … (+ing)", "… vorschlagen / anregen", "g3-unit-15-10"], ["tiny screen", "winzig kleiner Bildschirm", "g3-unit-15-11"],
          ["childish", "kindisch", "g3-unit-15-12"], ["debate", "Debatte, Diskussion, Rededuell", "g3-unit-15-13"], ["to use (your) imagination", "(deine) Vorstellungskraft / Fantasie verwenden", "g3-unit-15-14"],
          ["argument", "Argument, Beweis (auch: Streit)", "g3-unit-15-15"], ["counter-argument", "Gegenargument", "g3-unit-15-16"], ["to sound the same", "gleich klingen", "g3-unit-15-17"], ["addictive", "süchtig machend", "g3-unit-15-18"],
          ["(hours of) non-stop gameplay", "(stundenlanges) pausenloses Spielen", "g3-unit-15-19"], ["a wildly popular game", "ein sehr beliebtes Spiel", "g3-unit-15-20"], ["to grow special plants", "besondere Pflanzen züchten", "g3-unit-15-21"],
          ["to approach", "annähern, entgegenkommen", "g3-unit-15-22"], ["approaching", "herannahend", "g3-unit-15-23"], ["to shoot at animals", "auf Tiere schießen", "g3-unit-15-24"], ["to create your own world", "deine eigene Welt erschaffen", "g3-unit-15-25"],
          ["to shuffle the cards", "die Karten mischen", "g3-unit-15-26"], ["to deal the cards", "(Spiel-)Karten austeilen", "g3-unit-15-27"], ["to draw a card from the deck", "eine Karte vom Stapel abheben", "g3-unit-15-28"],
          ["to pick a piece / a card", "ein Teil / eine Karte nehmen", "g3-unit-15-29"], ["to score / get a point", "einen Punkt erreichen / bekommen", "g3-unit-15-30"], ["to lose points", "Punkte verlieren", "g3-unit-15-31"],
          ["to give someone a clue", "jemandem einen Hinweis / Tipp geben", "g3-unit-15-32"], ["to get rid of something", "etwas loswerden", "g3-unit-15-33"], ["to check out game reviews", "Berichte über Spiele lesen", "g3-unit-15-34"],
          ["to complete a row of tiles", "eine Reihe vervollständigen", "g3-unit-15-35"], ["tiles", "Fliesen, Kacheln (hier: Spielsteine)", "g3-unit-15-36"], ["(the highest) score of points", "(der höchste) Punktestand", "g3-unit-15-37"],
          ["It doesn’t take long (to understand).", "Es dauert nicht lange (bis man versteht).", "g3-unit-15-38"], ["even though", "obwohl", "g3-unit-15-39"], ["a bit of luck (needed)", "ein bisschen Glück (nötig)", "g3-unit-15-40"],
          ["to make a pile", "einen Stapel machen", "g3-unit-15-41"], ["frustrated", "frustriert, entmutigt", "g3-unit-15-42"], ["confused (person)", "verwirrte Person", "g3-unit-15-43"], ["confusing (rules)", "verwirrende Regeln", "g3-unit-15-44"],
          ["competitive", "wettkampfmäßig", "g3-unit-15-45"], ["cooperative", "zusammenarbeitend", "g3-unit-15-46"], ["(to be) fitting", "passend (sein)", "g3-unit-15-47"], ["to fit best", "am besten passen", "g3-unit-15-48"],
          ["to quote a person", "eine Person zitieren (= wiederholen, was diese Person gesagt hat)" , "g3-unit-15-49"]
        ]
      },
      {
        id: "g3-unit-15-pages", grade: 3, kicker: "Zusatzthema · Unit 15", title: "My pages · Games",
        rows: [
          ["chess", "Schach", "g3-unit-15-pages-0"], ["to play one round (of chess)", "eine Runde (Schach) spielen", "g3-unit-15-pages-1"], ["from either discipline", "aus jedem Bereich / jeder Disziplin (hier: Sportart)", "g3-unit-15-pages-2"],
          ["seven different levels", "sieben verschiedene Stufen / Ebenen", "g3-unit-15-pages-3"], ["variant", "(Spiel-)Art, Variante", "g3-unit-15-pages-4"], ["brutal", "grausam, gemein, brutal", "g3-unit-15-pages-5"],
          ["version", "Spielart, Modell, Version", "g3-unit-15-pages-6"], ["to be based on (a film series)", "angelehnt an / basierend auf (einer Filmreihe)", "g3-unit-15-pages-7"], ["loneliness", "Einsamkeit", "g3-unit-15-pages-8"],
          ["to keep up with …", "mit … auf dem Laufenden sein / Schritt halten", "g3-unit-15-pages-9"], ["nay-sayer and yay-sayer", "Nein-Sager:in und Ja-Sager:in", "g3-unit-15-pages-10"],
          ["super (expensive)", "mega / super (teuer)", "g3-unit-15-pages-11"], ["opinion of … (+ person)", "Einschätzung von … (+ Person)", "g3-unit-15-pages-12"]
        ]
      },
      {
        id: "unit-1",
        kicker: "Unit 1 · A + B",
        title: "What a wonderful world",
        rows: [
          ["to die out", "aussterben", "unit-1-0"],
          ["to come up with sth.", "sich etwas einfallen lassen", "unit-1-1"],
          ["to think of sth. / to think about sth.", "an etwas denken / über etwas nachdenken", "unit-1-2"],
          ["to go for a swim / a ride / a walk", "schwimmen / Rad fahren / spazieren gehen", "unit-1-3"],
          ["to pass sth.", "an etwas vorbeigehen / vorbeifahren", "unit-1-4"],
          ["to be covered by sth.", "von etwas bedeckt sein", "unit-1-5"],
          ["to be home to sb. / sth.", "Heimat für jdn. / etwas sein", "unit-1-6"],
          ["the perfect spot for diving / snorkelling / sunbathing", "die perfekte Stelle zum Tauchen / Schnorcheln / Sonnenbaden", "unit-1-7"],
          ["to admit sth.", "etwas zugeben", "unit-1-8"],
          ["exotic", "exotisch", "unit-1-9"],
          ["frozen", "vereist, gefroren", "unit-1-10"],
          ["unbelievable", "unglaublich, fantastisch", "unit-1-11"],
          ["stunning", "umwerfend, verblüffend, fantastisch", "unit-1-12"],
          ["imagination", "Vorstellungskraft", "unit-1-13"],
          ["landscape", "Landschaft", "unit-1-14"],
          ["to sunbathe", "sich sonnen", "unit-1-15"],
          ["mountain range", "Gebirgszug", "unit-1-16"],
          ["to go for a swim", "schwimmen gehen", "unit-1-17"],
          ["wildlife", "Tier- und Pflanzenwelt", "unit-1-18"],
          ["wilderness", "Wildnis", "unit-1-19"],
          ["Pacific Ocean", "Pazifischer Ozean, Pazifik", "unit-1-20"],
          ["extraordinary (wildlife)", "außergewöhnliche Tier- und Pflanzenwelt", "unit-1-21"],
          ["mammals", "Säugetiere", "unit-1-22"],
          ["(healthy) diet", "(gesunde) Ernährung", "unit-1-23"],
          ["destination", "Ziel, Reiseziel", "unit-1-24"],
          ["to be shaped like sth.", "förmig wie etwas aussehen", "unit-1-25"],
          ["nature documentary", "Naturdokumentation", "unit-1-26"],
          ["to melt", "schmelzen", "unit-1-27"],
          ["to continue (to do sth.)", "andauern, etwas weiterhin machen", "unit-1-28"],
          ["endangered species", "vom Aussterben bedrohte Art", "unit-1-29"],
          ["polar bear", "Eisbär", "unit-1-30"],
          ["polar (ice / region / explorer)", "polar (Polareis / -gebiet / -forscher:in)", "unit-1-31"]
        ]
      },
      {
        id: "unit-1-pages",
        kicker: "Zusatzthema · Unit 1",
        title: "My pages · Places and nature",
        rows: [
          ["a huge number of ...", "eine große Anzahl von ...", "unit-1-pages-0"],
          ["(the local) population", "(die lokale) Bevölkerung", "unit-1-pages-1"],
          ["protection", "Schutz", "unit-1-pages-2"],
          ["rare", "selten", "unit-1-pages-3"],
          ["unique", "einzigartig", "unit-1-pages-4"],
          ["endangered", "gefährdet", "unit-1-pages-5"],
          ["to be in danger (of being destroyed)", "in Gefahr sein (zerstört zu werden)", "unit-1-pages-6"],
          ["natural disaster", "Naturkatastrophe", "unit-1-pages-7"],
          ["climate change", "Klimawandel", "unit-1-pages-8"],
          ["to destroy sth.", "etwas zerstören", "unit-1-pages-9"],
          ["rather", "eher, ziemlich", "unit-1-pages-10"],
          ["to be situated (in ... / at the border of ...)", "(in ... / an der Grenze zu ...) liegen", "unit-1-pages-11"],
          ["well-known", "bekannt, berühmt", "unit-1-pages-12"],
          ["to cut down a forest", "einen Wald abholzen", "unit-1-pages-13"],
          ["to have an influence on (an ecosystem)", "einen Einfluss auf ein Ökosystem haben", "unit-1-pages-14"]
        ]
      },
      {
        id: "unit-2",
        kicker: "Unit 2 · A + B",
        title: "The world fights back",
        rows: [
          ["natural disaster", "Naturkatastrophe", "unit-2-0"],
          ["volcano", "Vulkan", "unit-2-1"],
          ["volcanic eruption", "Vulkanausbruch", "unit-2-2"],
          ["hurricane", "Orkan, Wirbelsturm", "unit-2-3"],
          ["tsunami", "Tsunami", "unit-2-4"],
          ["earthquake", "Erdbeben", "unit-2-5"],
          ["flood", "Überschwemmung, Überflutung, Hochwasser", "unit-2-6"],
          ["drought", "Trockenheit, Dürre", "unit-2-7"],
          ["landslide", "Erdrutsch", "unit-2-8"],
          ["thunderstorm", "Gewitter", "unit-2-9"],
          ["Surprisingly, ...", "Überraschenderweise ...", "unit-2-10"],
          ["Unfortunately, ...", "Leider ...", "unit-2-11"],
          ["to release CO₂", "CO₂ freisetzen", "unit-2-12"],
          ["to stretch from ... to ...", "sich von ... bis zu ... erstrecken", "unit-2-13"],
          ["(extreme) heat", "(extreme) Hitze", "unit-2-14"],
          ["for longer periods of time", "über längere Zeit hinweg", "unit-2-15"],
          ["to be located between ... and ...", "sich zwischen ... und ... befinden", "unit-2-16"],
          ["to cause sth.", "etwas verursachen", "unit-2-17"],
          ["On average, ...", "Im Durchschnitt ...", "unit-2-18"],
          ["I'm not sure if ...", "Ich bin mir nicht sicher, ob ...", "unit-2-19"],
          ["role-play", "Rollenspiel", "unit-2-20"],
          ["in the news", "in den Nachrichten, in der Berichterstattung", "unit-2-21"],
          ["wildfire", "Lauffeuer, unkontrollierbarer Großflächenbrand", "unit-2-22"],
          ["to collapse", "zusammenstürzen, zusammenbrechen, einbrechen", "unit-2-23"],
          ["blizzard", "Schneesturm", "unit-2-24"],
          ["(massive) destruction", "(gewaltige) Zerstörung", "unit-2-25"],
          ["to rebuild", "wieder aufbauen", "unit-2-26"],
          ["avalanche", "Lawine", "unit-2-27"],
          ["(worse) conditions", "(schlimmere, schlechtere) Bedingungen, Zustände", "unit-2-28"],
          ["to expect sth.", "etwas erwarten", "unit-2-29"],
          ["to be evacuated", "evakuiert werden, an einen sicheren Ort gebracht werden", "unit-2-30"],
          ["to stay behind", "zurückbleiben", "unit-2-31"],
          ["to prevent sth.", "etwas verhindern", "unit-2-32"],
          ["to reduce sth.", "etwas verringern, reduzieren", "unit-2-33"],
          ["to involve", "involvieren, beinhalten", "unit-2-34"],
          ["Don't waste any time ...ing.", "Verschwende keine Zeit damit, ... zu ...", "unit-2-35"],
          ["catchy", "eingängig, griffig", "unit-2-36"],
          ["outlook on sth.", "Aussicht auf etwas", "unit-2-37"]
        ]
      },
      {
        id: "unit-2-pages",
        kicker: "Zusatzthema · Unit 2",
        title: "My pages · Climate and the future",
        rows: [
          ["to raise awareness about sth.", "Bewusstsein für etwas schärfen", "unit-2-pages-0"],
          ["long-term", "langfristig", "unit-2-pages-1"],
          ["global warming", "Erderwärmung", "unit-2-pages-2"],
          ["to be affected by sth.", "von etwas betroffen sein", "unit-2-pages-3"],
          ["to solve a problem", "ein Problem lösen", "unit-2-pages-4"],
          ["way of life", "Lebensweise", "unit-2-pages-5"],
          ["to take better care of sth.", "besser auf etwas achten, sich besser um etwas kümmern", "unit-2-pages-6"],
          ["pollution", "Umweltverschmutzung", "unit-2-pages-7"],
          ["climate justice", "Klimagerechtigkeit", "unit-2-pages-8"],
          ["consequences", "Folgen, Konsequenzen", "unit-2-pages-9"],
          ["to save", "retten", "unit-2-pages-10"]
        ]
      },
      {
        id: "unit-3",
        kicker: "Unit 3 · A + B",
        title: "Getting active",
        rows: [
          ["clean", "sauber", "unit-3-0"],
          ["to travel green", "umweltfreundlich reisen", "unit-3-1"],
          ["to go on a holiday", "verreisen, Urlaub machen", "unit-3-2"],
          ["to go abroad", "ins Ausland gehen oder fahren", "unit-3-3"],
          ["to go on a safari", "eine Safari machen", "unit-3-4"],
          ["to go on a cruise", "eine Kreuzfahrt machen", "unit-3-5"],
          ["to go on / to take a city trip", "einen Städtetrip machen", "unit-3-6"],
          ["to go on a bike tour", "eine Fahrradtour machen", "unit-3-7"],
          ["to go backpacking", "mit dem Rucksack unterwegs sein, eine Rucksackreise machen", "unit-3-8"],
          ["to go camping", "campen, zelten gehen", "unit-3-9"],
          ["to listen to a tour guide", "einem Fremdenführer / einer Fremdenführerin zuhören", "unit-3-10"],
          ["to book a package holiday", "eine Pauschalreise buchen", "unit-3-11"],
          ["beach holiday", "Strandurlaub", "unit-3-12"],
          ["sightseeing tour", "Stadtrundfahrt, Stadtrundgang", "unit-3-13"],
          ["to reduce waste", "Abfall reduzieren", "unit-3-14"],
          ["to predict the future", "die Zukunft vorhersagen", "unit-3-15"],
          ["to have an impact on sth.", "eine Auswirkung auf etwas haben", "unit-3-16"],
          ["overuse (of water)", "übermäßiger Verbrauch (von Wasser)", "unit-3-17"],
          ["means of transportation", "Verkehrsmittel", "unit-3-18"],
          ["harmful (gases)", "schädliche Gase", "unit-3-19"],
          ["to respect (nature)", "die Natur respektieren", "unit-3-20"],
          ["to make a difference", "einen Unterschied machen", "unit-3-21"],
          ["to make a change", "etwas verändern", "unit-3-22"],
          ["to improve sth.", "etwas verbessern", "unit-3-23"],
          ["to support sb.", "jdn. unterstützen", "unit-3-24"],
          ["to bother sb.", "jdn. beunruhigen, stören", "unit-3-25"],
          ["to be in your control", "in deinen Händen liegen, in deiner Kontrolle sein", "unit-3-26"],
          ["to consider sth.", "etwas bedenken, abwägen", "unit-3-27"],
          ["properly", "richtig, ordentlich", "unit-3-28"],
          ["to share the same values", "die gleichen Werte teilen", "unit-3-29"],
          ["to keep sth. in mind", "etwas im Hinterkopf behalten", "unit-3-30"],
          ["to fail", "scheitern, versagen", "unit-3-31"],
          ["to take baby steps / to take small steps", "kleine Schritte machen", "unit-3-32"],
          ["to have patience", "Geduld haben", "unit-3-33"],
          ["to care about sth.", "sich für etwas interessieren, etwas für wichtig halten", "unit-3-34"],
          ["There is a high chance that ...", "Die Wahrscheinlichkeit ist groß, dass ...", "unit-3-35"],
          ["to join in", "mitmachen", "unit-3-36"],
          ["man-made (climate change)", "menschengemacht (Klimawandel)", "unit-3-37"],
          ["action(s)", "Handlung(en)", "unit-3-38"],
          ["to have an impact on sth. / sb.", "Auswirkungen oder Einfluss auf etwas / jdn. haben", "unit-3-39"],
          ["to swap your clothes", "deine Kleidung mit jemand anderem tauschen", "unit-3-40"],
          ["to be made from (cotton)", "aus (Baumwolle) gemacht sein", "unit-3-41"],
          ["freshwater", "Süßwasser", "unit-3-42"],
          ["dirty laundry", "schmutzige Wäsche", "unit-3-43"]
        ]
      },
      {
        id: "unit-3-pages",
        kicker: "Zusatzthema · Unit 3",
        title: "My pages · Waste and action",
        rows: [
          ["food waste", "Lebensmittelverschwendung", "unit-3-pages-0"],
          ["to forbid sb. from doing sth.", "jdm. etwas verbieten, untersagen", "unit-3-pages-1"],
          ["flour", "Mehl", "unit-3-pages-2"],
          ["to throw away", "wegwerfen", "unit-3-pages-3"],
          ["to remove sth.", "etwas entfernen, beseitigen", "unit-3-pages-4"],
          ["to notice sth.", "etwas bemerken", "unit-3-pages-5"],
          ["to do sth. about it", "etwas dagegen tun", "unit-3-pages-6"]
        ]
      },
      {
        id: "culture-usa",
        kicker: "Culture spot · A + B",
        title: "Let US entertain you!",
        rows: [
          ["borough", "Bezirk, Stadtteil", "culture-usa-0"],
          ["means of transport", "Verkehrsmittel", "culture-usa-1"],
          ["nickname", "Spitzname", "culture-usa-2"],
          ["food stand", "Essensstand", "culture-usa-3"],
          ["memorial", "Denkmal", "culture-usa-4"],
          ["pond", "Teich", "culture-usa-5"],
          ["height", "Höhe, Größe", "culture-usa-6"],
          ["chessboard", "Schachbrett", "culture-usa-7"],
          ["to perform a play", "ein Theaterstück aufführen", "culture-usa-8"],
          ["tip", "hier: Trinkgeld", "culture-usa-9"],
          ["unemployed", "arbeitslos", "culture-usa-10"],
          ["to get somebody's attention", "jemandes Aufmerksamkeit bekommen", "culture-usa-11"],
          ["to earn some extra money", "sich etwas dazuverdienen", "culture-usa-12"],
          ["to keep your body in shape", "den Körper in Form halten", "culture-usa-13"],
          ["to remain (+ adjective)", "... bleiben", "culture-usa-14"],
          ["to do a road trip", "eine lange Reise mit dem Pkw oder Wohnmobil machen", "culture-usa-15"],
          ["unlimited possibilities", "unbegrenzte Möglichkeiten", "culture-usa-16"],
          ["to consist of sth.", "aus etwas bestehen", "culture-usa-17"],
          ["memory", "Erinnerung", "culture-usa-18"],
          ["sunset", "Sonnenuntergang", "culture-usa-19"],
          ["two-hour drive", "zweistündige Autofahrt", "culture-usa-20"],
          ["impressive", "beeindruckend", "culture-usa-21"],
          ["It took us more than five hours!", "Wir haben mehr als fünf Stunden gebraucht!", "culture-usa-22"],
          ["back tyre", "Hinterreifen", "culture-usa-23"],
          ["damaged", "beschädigt", "culture-usa-24"],
          ["traveller", "Reisende:r", "culture-usa-25"],
          ["seafood", "Meeresfrüchte", "culture-usa-26"],
          ["narrow", "eng, schmal", "culture-usa-27"]
        ]
      },
      {
        id: "story-1",
        kicker: "Eigenes Thema",
        title: "My story (part 1)",
        rows: [
          ["to fall asleep", "einschlafen", "story-1-0"],
          ["Too many thoughts are running through my head.", "Zu viele Gedanken schwirren durch meinen Kopf.", "story-1-1"],
          ["I must have missed something.", "Ich muss etwas übersehen haben.", "story-1-2"],
          ["meaningless", "bedeutungslos", "story-1-3"],
          ["On the second-to-last day, ...", "Am vorletzten Tag ...", "story-1-4"],
          ["My eyes fell on a painting.", "Mein Blick fiel auf ein Gemälde, ein Bild.", "story-1-5"],
          ["(oddly) familiar", "(seltsam, auf seltsame Weise) vertraut", "story-1-6"],
          ["ceiling", "Zimmerdecke", "story-1-7"],
          ["treasure", "Schatz", "story-1-8"],
          ["quest", "Suche", "story-1-9"],
          ["to draw somebody's attention to sb. / sth.", "jemandes Aufmerksamkeit auf jdn. oder etwas lenken", "story-1-10"],
          ["to make sense", "Sinn ergeben", "story-1-11"],
          ["family crest", "Familienwappen", "story-1-12"]
        ]
      },
      {
        id: "unit-4",
        kicker: "Unit 4 · A + B",
        title: "Future job decisions",
        rows: [
          ["career day", "Berufsinformationstag", "unit-4-0"],
          ["career path", "beruflicher Werdegang", "unit-4-1"],
          ["car mechanic", "Automechaniker:in", "unit-4-2"],
          ["zookeeper", "Zoowärter:in", "unit-4-3"],
          ["nurse", "Krankenpfleger:in", "unit-4-4"],
          ["shop assistant", "Verkäufer:in", "unit-4-5"],
          ["vet", "Tierärztin, Tierarzt", "unit-4-6"],
          ["librarian", "Bibliothekar:in", "unit-4-7"],
          ["punctual", "pünktlich", "unit-4-8"],
          ["ambitious", "ehrgeizig", "unit-4-9"],
          ["patient", "geduldig; als Nomen: Patient:in", "unit-4-10"],
          ["focused on sth.", "auf etwas konzentriert", "unit-4-11"],
          ["to take responsibility for sth.", "Verantwortung für etwas übernehmen", "unit-4-12"],
          ["engine", "Motor", "unit-4-13"],
          ["hands-on", "praktisch, zum Anpacken", "unit-4-14"],
          ["experience", "Erfahrung", "unit-4-15"],
          ["salary", "Gehalt, Lohn, Bezahlung", "unit-4-16"],
          ["degree", "(Universitäts-)Abschluss, akademischer Grad", "unit-4-17"],
          ["to earn (money)", "(Geld) verdienen", "unit-4-18"],
          ["stressful", "stressig", "unit-4-19"],
          ["long working hours", "lange Arbeitszeiten", "unit-4-20"],
          ["nights, night shift", "Nachtschicht", "unit-4-21"],
          ["healthcare", "Gesundheitswesen", "unit-4-22"],
          ["education", "Bildung", "unit-4-23"],
          ["farmer", "Landwirt:in", "unit-4-24"],
          ["architect", "Architekt:in", "unit-4-25"],
          ["plumber", "Installateur:in", "unit-4-26"],
          ["ski instructor", "Skilehrer:in", "unit-4-27"],
          ["waiter, waitress", "Kellner, Kellnerin", "unit-4-28"],
          ["journalist", "Journalist:in", "unit-4-29"],
          ["to be good at sth.", "etwas gut können", "unit-4-30"],
          ["to recognise sb. / sth.", "jdn. oder etwas erkennen", "unit-4-31"],
          ["to deal with sb. / sth.", "mit jdm. oder etwas umgehen", "unit-4-32"],
          ["career adviser", "Berufsberater:in", "unit-4-33"],
          ["apprenticeship", "Lehre, Ausbildung", "unit-4-34"],
          ["apprentice", "Lehrling", "unit-4-35"],
          ["internship", "Praktikum", "unit-4-36"],
          ["intern", "Praktikant:in", "unit-4-37"],
          ["to take your A-levels", "die Matura machen", "unit-4-38"],
          ["benefit (of ...)", "Vorteil, Nutzen (von ...)", "unit-4-39"],
          ["general knowledge", "Allgemeinwissen", "unit-4-40"],
          ["critical thinking", "kritisches Denken", "unit-4-41"],
          ["demanding", "anstrengend, anspruchsvoll", "unit-4-42"],
          ["workload", "Arbeitsbelastung", "unit-4-43"],
          ["to cope with", "mit etwas zurechtkommen", "unit-4-44"],
          ["option", "Möglichkeit, Option", "unit-4-45"],
          ["to pick sth.", "etwas auswählen, aussuchen", "unit-4-46"],
          ["to change jobs", "den Job wechseln", "unit-4-47"],
          ["skills", "Fähigkeiten, Fertigkeiten, Kompetenzen", "unit-4-48"],
          ["to stay in school", "weiter zur Schule gehen", "unit-4-49"],
          ["long-term goal", "langfristiges Ziel", "unit-4-50"],
          ["success", "Erfolg", "unit-4-51"],
          ["to be fed up with sth.", "die Nase von etwas voll haben", "unit-4-52"],
          ["to be independent (of your parents)", "unabhängig sein (von deinen Eltern)", "unit-4-53"]
        ]
      },
      {
        id: "unit-4-pages",
        kicker: "Zusatzthema · Unit 4",
        title: "My pages · Everyday work",
        rows: [
          ["vacation", "Urlaub", "unit-4-pages-0"],
          ["to run out of sth.", "etwas nicht mehr haben", "unit-4-pages-1"],
          ["customer service", "Kundenbetreuung", "unit-4-pages-2"],
          ["to chat with sb.", "sich mit jdm. unterhalten, mit jdm. plaudern", "unit-4-pages-3"],
          ["proud", "stolz", "unit-4-pages-4"],
          ["rude", "unhöflich", "unit-4-pages-5"],
          ["to queue", "anstehen, Schlange stehen", "unit-4-pages-6"]
        ]
      },
      {
        id: "unit-5",
        kicker: "Unit 5 · A + B",
        title: "Exploring the world of work",
        rows: [
          ["tool", "Werkzeug", "unit-5-0"],
          ["to take an online course", "einen Online-Kurs machen", "unit-5-1"],
          ["to get / gain experience", "Erfahrung bekommen, sammeln", "unit-5-2"],
          ["application letter", "Bewerbungsschreiben", "unit-5-3"],
          ["to work full-time", "Vollzeit arbeiten", "unit-5-4"],
          ["to meet regularly with sb.", "sich regelmäßig mit jdm. treffen", "unit-5-5"],
          ["enjoyable", "unterhaltsam, angenehm, genießbar", "unit-5-6"],
          ["satisfying", "zufriedenstellend", "unit-5-7"],
          ["challenge", "Herausforderung", "unit-5-8"],
          ["to keep up with sth.", "sich über etwas auf dem Laufenden halten, mit etwas Schritt halten", "unit-5-9"],
          ["to learn new skills", "neue Fähigkeiten, Kompetenzen erlernen", "unit-5-10"],
          ["work-life balance", "(ausgewogenes) Verhältnis zwischen Berufs- und Privatleben", "unit-5-11"],
          ["a tight deadline", "eine sehr kurze Frist", "unit-5-12"],
          ["to work part-time", "Teilzeit arbeiten", "unit-5-13"],
          ["hard skills", "fachliche Fähigkeiten", "unit-5-14"],
          ["soft skills", "zwischenmenschliche Fähigkeiten", "unit-5-15"],
          ["job interview", "Vorstellungsgespräch, Bewerbungsgespräch", "unit-5-16"],
          ["company", "Unternehmen, Firma", "unit-5-17"],
          ["employer", "Arbeitgeber:in", "unit-5-18"],
          ["to apply for a job", "sich für eine Stelle bewerben", "unit-5-19"],
          ["to quit one's job", "seine Stelle aufgeben, kündigen", "unit-5-20"],
          ["to earn a fair wage / salary", "einen gerechten Lohn, ein gerechtes Gehalt verdienen", "unit-5-21"],
          ["to work (unpaid) overtime", "(unbezahlte) Überstunden machen", "unit-5-22"],
          ["working hours", "Arbeitszeit, Arbeitsstunden", "unit-5-23"],
          ["to be in the mood for ...", "Lust haben auf ..., in der Stimmung für ... sein", "unit-5-24"],
          ["job ad(vert)", "Stellenausschreibung", "unit-5-25"],
          ["employee", "Arbeitnehmer:in", "unit-5-26"],
          ["flight attendant", "Flugbegleiter:in", "unit-5-27"],
          ["welcoming", "einladend, gastfreundlich", "unit-5-28"],
          ["days off per year", "freie Tage pro Jahr", "unit-5-29"],
          ["to have a passion for sth.", "eine Leidenschaft für etwas haben", "unit-5-30"],
          ["applicant", "Bewerber:in", "unit-5-31"],
          ["to work from nine to five", "regelmäßige Arbeitszeiten haben (09:00 bis 17:00)", "unit-5-32"],
          ["to work flexible hours", "flexible Arbeitszeiten haben", "unit-5-33"],
          ["to work nights / night shifts", "Nachtschichten, Nachtdienste arbeiten", "unit-5-34"],
          ["to be reliable", "verlässlich sein", "unit-5-35"],
          ["to work alone / in a team", "alleine oder in einem Team arbeiten", "unit-5-36"],
          ["secondary school", "Mittelschule, Unterstufe", "unit-5-37"]
        ]
      },
      {
        id: "unit-5-pages",
        kicker: "Zusatzthema · Unit 5",
        title: "My pages · Society and roles",
        rows: [
          ["In past decades, ...", "In den vergangenen Jahrzehnten ...", "unit-5-pages-0"],
          ["traditional", "traditionell", "unit-5-pages-1"],
          ["gender (role)", "soziales Geschlecht, Geschlechtsrolle", "unit-5-pages-2"],
          ["male", "männlich", "unit-5-pages-3"],
          ["female", "weiblich", "unit-5-pages-4"],
          ["examples of sth.", "Beispiele für etwas", "unit-5-pages-5"],
          ["caring role / job", "Pflegeberufe, soziale Berufe", "unit-5-pages-6"],
          ["society's expectations", "die Erwartungen der Gesellschaft", "unit-5-pages-7"],
          ["to encourage sb. to do sth.", "jdn. ermutigen, etwas zu tun", "unit-5-pages-8"],
          ["to break stereotypes", "mit Stereotypen, Klischees und Rollenbildern brechen", "unit-5-pages-9"],
          ["role model", "Vorbild", "unit-5-pages-10"],
          ["to succeed in ...", "erfolgreich sein mit oder in ...", "unit-5-pages-11"]
        ]
      },
      {
        id: "unit-6",
        kicker: "Unit 6 · A + B",
        title: "Think before you shop",
        rows: [
          ["to be willing to do sth.", "bereit sein, etwas zu tun", "unit-6-0"],
          ["a wage that you can live on", "ein Lohn, von dem man leben kann", "unit-6-1"],
          ["average wage", "Durchschnittslohn", "unit-6-2"],
          ["housing", "Unterkunft, Wohnen", "unit-6-3"],
          ["child labour", "Kinderarbeit", "unit-6-4"],
          ["to convince sb.", "jdn. überzeugen", "unit-6-5"],
          ["to prevent sth. from happening", "verhindern, dass etwas geschieht", "unit-6-6"],
          ["working conditions", "Arbeitsbedingungen", "unit-6-7"],
          ["impact", "Einfluss, Auswirkung", "unit-6-8"],
          ["garbage", "Müll, Abfall", "unit-6-9"],
          ["bargain", "Schnäppchen, günstiger Kauf", "unit-6-10"],
          ["second-hand (clothes)", "gebrauchte Kleidung", "unit-6-11"],
          ["to swap", "tauschen", "unit-6-12"],
          ["affordable", "leistbar", "unit-6-13"],
          ["sustainable", "nachhaltig", "unit-6-14"],
          ["description", "Beschreibung", "unit-6-15"],
          ["to show interest", "Interesse zeigen", "unit-6-16"],
          ["sale", "Verkauf, auch: Abverkauf", "unit-6-17"],
          ["fashion brand / label", "Modemarke", "unit-6-18"],
          ["eco-friendly", "umweltfreundlich", "unit-6-19"],
          ["fashionable", "modisch, schick", "unit-6-20"],
          ["to harm", "hier: zerstören", "unit-6-21"],
          ["environment", "Umwelt", "unit-6-22"],
          ["to recycle", "wiederverwerten", "unit-6-23"],
          ["item", "Gegenstand, Artikel, Teil", "unit-6-24"],
          ["materials", "Materialien, Stoffe", "unit-6-25"],
          ["to harm sb. / sth.", "jdn. oder etwas schädigen", "unit-6-26"]
        ]
      },
      {
        id: "unit-6-pages",
        kicker: "Zusatzthema · Unit 6",
        title: "My pages · Reuse and repair",
        rows: [
          ["to repair sth.", "etwas reparieren, wieder in Stand setzen", "unit-6-pages-0"],
          ["inspiring", "inspirierend", "unit-6-pages-1"],
          ["cheap", "billig", "unit-6-pages-2"],
          ["short-term", "kurzfristig", "unit-6-pages-3"],
          ["alternative (to ...)", "Alternative zu ..., andere Möglichkeit", "unit-6-pages-4"],
          ["linen", "Leinen", "unit-6-pages-5"],
          ["cotton", "Baumwolle", "unit-6-pages-6"],
          ["trendy", "angesagt, in, modisch", "unit-6-pages-7"],
          ["low-quality (adjective)", "von geringer oder schlechter Qualität", "unit-6-pages-8"],
          ["piece of clothing", "Kleidungsstück", "unit-6-pages-9"],
          ["work contract", "Arbeitsvertrag", "unit-6-pages-10"],
          ["to deliver", "liefern", "unit-6-pages-11"],
          ["order", "hier: Bestellung", "unit-6-pages-12"],
          ["port", "Hafen", "unit-6-pages-13"]
        ]
      },
      {
        id: "unit-7",
        kicker: "Unit 7 · A + B",
        title: "Trend or trash?",
        rows: [
          ["trash", "Müll, Abfall", "unit-7-0"],
          ["brand", "Marke, Markenartikel", "unit-7-1"],
          ["to favour sth.", "etwas bevorzugen, für gut halten, befürworten", "unit-7-2"],
          ["to figure out", "herausfinden", "unit-7-3"],
          ["to want sb. (not) to do sth.", "wollen, dass jmd. etwas (nicht) tut", "unit-7-4"],
          ["to tell sb. (not) to do sth.", "jdm. sagen, dass er etwas (nicht) tun soll", "unit-7-5"],
          ["to ask sb. (not) to do sth.", "jdn. bitten, etwas (nicht) zu tun", "unit-7-6"],
          ["to belong to sth.", "zu etwas gehören", "unit-7-7"],
          ["to be accepted by sb.", "von jdm. akzeptiert werden", "unit-7-8"],
          ["self-confidence", "Selbstbewusstsein", "unit-7-9"],
          ["to overdo it", "es übertreiben, zu weit gehen", "unit-7-10"],
          ["to change for the better", "sich zum Besseren verändern", "unit-7-11"],
          ["in-item", "Trendteil, angesagtes Kleidungsstück", "unit-7-12"],
          ["to think twice", "es sich gut überlegen, zweimal nachdenken", "unit-7-13"],
          ["up to date", "aktuell, zeitgemäß, auf dem neuesten Stand", "unit-7-14"],
          ["to imitate sb.", "jdn. nachmachen, kopieren", "unit-7-15"],
          ["body decoration", "Körperschmuck", "unit-7-16"],
          ["cosmetic surgery", "Schönheitsoperation", "unit-7-17"],
          ["painful", "schmerzhaft", "unit-7-18"],
          ["tattooist, tattoo artist", "Tätowierer:in", "unit-7-19"],
          ["nose stud", "Nasenstecker, Nasenpiercing", "unit-7-20"],
          ["eyebrow piercing", "Augenbrauenpiercing", "unit-7-21"],
          ["old-fashioned", "altmodisch", "unit-7-22"],
          ["ink", "Tinte", "unit-7-23"],
          ["to advise sb. (not) to do sth.", "jdm. raten oder empfehlen, etwas (nicht) zu tun", "unit-7-24"],
          ["branding", "Brandmarke", "unit-7-25"],
          ["scar", "Narbe", "unit-7-26"],
          ["to remove sth.", "etwas entfernen", "unit-7-27"],
          ["to regret sth.", "etwas bereuen", "unit-7-28"],
          ["to get / have your eyebrows done", "sich die Augenbrauen machen lassen", "unit-7-29"],
          ["customer", "Kunde, Kundin", "unit-7-30"],
          ["to beg sb. (not) to do sth.", "jdn. anflehen, etwas (nicht) zu tun", "unit-7-31"]
        ]
      },
      {
        id: "unit-7-pages",
        kicker: "Zusatzthema · Unit 7",
        title: "My pages · Style and identity",
        rows: [
          ["to dress up as ...", "sich als ... verkleiden", "unit-7-pages-0"],
          ["to become (someone else)", "jemand anders werden", "unit-7-pages-1"],
          ["to identify with ...", "sich mit ... identifizieren", "unit-7-pages-2"],
          ["villain", "Bösewicht", "unit-7-pages-3"],
          ["all year round", "das ganze Jahr hindurch", "unit-7-pages-4"],
          ["to dive into a world of fantasy", "in eine Fantasiewelt eintauchen", "unit-7-pages-5"],
          ["skincare", "Hautpflegeprodukte", "unit-7-pages-6"],
          ["to damage", "schaden, verletzen", "unit-7-pages-7"],
          ["social media (sg.)", "soziale Medien", "unit-7-pages-8"]
        ]
      },
      {
        id: "unit-8",
        kicker: "Unit 8 · A + B",
        title: "A diverse world",
        rows: [
          ["unique", "einzigartig", "unit-8-0"],
          ["diverse", "vielfältig", "unit-8-1"],
          ["to feel insecure", "sich unsicher fühlen", "unit-8-2"],
          ["ability", "Fähigkeit", "unit-8-3"],
          ["disabled person / person with a disability", "behinderte Person, Person mit einer Behinderung oder Einschränkung", "unit-8-4"],
          ["to respect each other", "sich gegenseitig respektieren", "unit-8-5"],
          ["mindset", "Denkweise, Einstellung", "unit-8-6"],
          ["to feel sorry for sb.", "Mitgefühl mit jdm. haben", "unit-8-7"],
          ["gifted", "begabt, talentiert", "unit-8-8"],
          ["genius", "genial, auch: Genie", "unit-8-9"],
          ["'nerd'", "Streber:in, Freak", "unit-8-10"],
          ["to cope with sth.", "mit etwas zurechtkommen, klarkommen", "unit-8-11"],
          ["to try to commit suicide", "versuchen, Selbstmord zu begehen", "unit-8-12"],
          ["to skydive", "Fallschirm springen", "unit-8-13"],
          ["bestselling author", "Bestsellerautor:in", "unit-8-14"],
          ["rocky road", "steiniger, mühevoller Weg", "unit-8-15"],
          ["blind", "blind", "unit-8-16"],
          ["deaf", "taub", "unit-8-17"],
          ["mute", "stumm", "unit-8-18"],
          ["to overcome sth.", "etwas überwinden, meistern", "unit-8-19"],
          ["obstacle", "Hürde, Hindernis", "unit-8-20"],
          ["to fail an exam", "eine Prüfung nicht bestehen", "unit-8-21"],
          ["to pass an exam", "eine Prüfung bestehen", "unit-8-22"],
          ["to join a club", "einem Verein beitreten", "unit-8-23"],
          ["to feel lost", "sich verloren fühlen", "unit-8-24"],
          ["to take language classes", "Sprachkurse besuchen", "unit-8-25"],
          ["to practise", "üben", "unit-8-26"],
          ["to keep trying", "es weiterhin versuchen, am Ball bleiben", "unit-8-27"],
          ["self-confident", "selbstsicher, selbstvertrauend, selbstbewusst", "unit-8-28"],
          ["confidently (adv.)", "selbstbewusst", "unit-8-29"],
          ["in front of a large audience", "vor einem großen Publikum", "unit-8-30"],
          ["creative", "kreativ, gestaltend, schöpferisch", "unit-8-31"],
          ["patient", "geduldig", "unit-8-32"],
          ["goal", "Ziel", "unit-8-33"],
          ["support", "Unterstützung", "unit-8-34"],
          ["courage", "Mut, Tapferkeit", "unit-8-35"],
          ["resilience", "Widerstandsfähigkeit, Belastbarkeit", "unit-8-36"],
          ["motivation", "Motivation, innerer Antrieb, Leistungsbereitschaft", "unit-8-37"],
          ["empathy", "Einfühlsamkeit, Mitgefühl", "unit-8-38"],
          ["positivity", "positive Einstellung", "unit-8-39"],
          ["bright", "hell, kräftig", "unit-8-40"]
        ]
      },
      {
        id: "unit-8-pages",
        kicker: "Zusatzthema · Unit 8",
        title: "My pages · Inclusion",
        rows: [
          ["to break barriers", "Hindernisse, Hürden überwinden", "unit-8-pages-0"],
          ["to take place", "stattfinden", "unit-8-pages-1"],
          ["fashion brand", "Modemarke", "unit-8-pages-2"],
          ["to prove", "beweisen", "unit-8-pages-3"],
          ["beauty", "Schönheit", "unit-8-pages-4"],
          ["to deserve sth.", "etwas verdienen", "unit-8-pages-5"],
          ["to matter", "zählen, wichtig sein", "unit-8-pages-6"],
          ["to be known for sth.", "für etwas bekannt sein", "unit-8-pages-7"],
          ["inclusive", "inklusiv, alle einbeziehend", "unit-8-pages-8"]
        ]
      },
      {
        id: "unit-9",
        kicker: "Unit 9 · A + B",
        title: "It's all about love",
        rows: [
          ["to hug sb.", "jdn. umarmen", "unit-9-0"],
          ["kindness", "Freundlichkeit", "unit-9-1"],
          ["passion", "Leidenschaft", "unit-9-2"],
          ["belief", "Glaube, Ansicht, Überzeugung", "unit-9-3"],
          ["warmth", "Wärme", "unit-9-4"],
          ["care", "Fürsorge, Pflege, Betreuung", "unit-9-5"],
          ["to care about sth. / sb.", "sich für etwas oder jdn. interessieren, sich etwas oder jdn. zu Herzen nehmen", "unit-9-6"],
          ["to admire sb.", "jdn. bewundern", "unit-9-7"],
          ["to share the same interests", "die gleichen Interessen teilen", "unit-9-8"],
          ["touch", "Berührung", "unit-9-9"],
          ["beautiful memory", "schöne Erinnerung", "unit-9-10"],
          ["to receive a gift", "ein Geschenk erhalten", "unit-9-11"],
          ["quality time", "gemeinsame Zeit", "unit-9-12"],
          ["to be attracted to sb.", "sich zu jdm. hingezogen fühlen", "unit-9-13"],
          ["to say sth. out loud", "etwas laut aussprechen", "unit-9-14"],
          ["homosexual", "homosexuell, gleichgeschlechtlich liebend", "unit-9-15"],
          ["gay", "schwul, lesbisch", "unit-9-16"],
          ["lesbian", "lesbisch", "unit-9-17"],
          ["to come out to sb.", "sich jdm. outen", "unit-9-18"],
          ["to lock oneself in", "sich selbst einsperren", "unit-9-19"],
          ["to ask for advice", "um Rat bitten", "unit-9-20"],
          ["to fear sth.", "sich vor etwas fürchten", "unit-9-21"],
          ["to face challenges", "vor Herausforderungen stehen, mit Herausforderungen umgehen müssen", "unit-9-22"],
          ["I can't blame him / her for that.", "Das kann ich ihm oder ihr nicht übel nehmen.", "unit-9-23"],
          ["look", "Aussehen", "unit-9-24"],
          ["character", "Charakter, Persönlichkeit", "unit-9-25"],
          ["personal qualities", "persönliche Eigenschaften", "unit-9-26"],
          ["talent", "Talent, Begabung", "unit-9-27"],
          ["to value sth. / sb.", "etwas oder jdn. wertschätzen", "unit-9-28"],
          ["to treat others with respect", "andere mit Respekt behandeln", "unit-9-29"],
          ["self-love", "Selbstliebe", "unit-9-30"],
          ["to care for sb.", "sich um jdn. kümmern", "unit-9-31"],
          ["well-being", "Wohlbefinden", "unit-9-32"],
          ["body positivity", "den eigenen Körper annehmen, wie er ist", "unit-9-33"],
          ["Beauty is in the eye of the beholder.", "Schönheit liegt im Auge des Betrachters oder der Betrachterin.", "unit-9-34"],
          ["ad(vertisement)", "Werbespot, Inserat", "unit-9-35"]
        ]
      },
      {
        id: "unit-9-pages",
        kicker: "Zusatzthema · Unit 9",
        title: "My pages · Identity",
        rows: [
          ["identity", "Identität, das eigene Ich", "unit-9-pages-0"],
          ["biological sex", "biologisches Geschlecht", "unit-9-pages-1"],
          ["gender", "soziales Geschlecht", "unit-9-pages-2"],
          ["progress", "Fortschritt", "unit-9-pages-3"],
          ["to represent sb. / sth.", "jdn. oder etwas repräsentieren, für jdn. oder etwas stehen", "unit-9-pages-4"],
          ["sexual orientation", "sexuelle Neigung", "unit-9-pages-5"],
          ["LGBTQ+", "Lesbian, Gay, Bisexual, Transgender, Queer und weitere Identitäten", "unit-9-pages-6"]
        ]
      },
      {
        id: "unit-10",
        kicker: "Unit 10 · A + B",
        title: "Against all odds",
        rows: [
          ["(over)crowded place", "überfüllter, überlaufener Ort", "unit-10-0"],
          ["raft", "Schlauchboot", "unit-10-1"],
          ["risky", "riskant, gewagt", "unit-10-2"],
          ["against all odds", "trotz aller Schwierigkeiten, trotz extrem geringer Chancen", "unit-10-3"],
          ["to welcome sb.", "jdn. begrüßen, willkommen heißen", "unit-10-4"],
          ["refugee", "Flüchtling, Flüchtende:r", "unit-10-5"],
          ["to flee (from ...)", "(vor ...) flüchten", "unit-10-6"],
          ["to flee from the bombs", "vor den Bomben fliehen", "unit-10-7"],
          ["with nothing but the clothes on your back", "mit nichts außer der Kleidung, die du gerade trägst", "unit-10-8"],
          ["to start a new chapter", "ein neues Kapitel im Leben beginnen", "unit-10-9"],
          ["to have no choice but to do sth.", "keine andere Wahl haben, als etwas zu tun", "unit-10-10"],
          ["to leave (sth. / sb.) behind", "etwas oder jdn. zurücklassen", "unit-10-11"],
          ["apartment", "Wohnung", "unit-10-12"],
          ["safety", "Sicherheit", "unit-10-13"],
          ["to experience sth.", "etwas erleben", "unit-10-14"],
          ["to come to an end", "aufhören, ein Ende nehmen", "unit-10-15"],
          ["to exclude sb.", "jdn. ausgrenzen, ausschließen", "unit-10-16"],
          ["to cross the border", "die Grenze überqueren", "unit-10-17"],
          ["to have sth. in common", "etwas gemeinsam haben", "unit-10-18"],
          ["to be common", "häufig vorkommen, weitverbreitet sein", "unit-10-19"],
          ["to shake hands (with sb.) / to shake sb.'s hand", "jdm. die Hand schütteln", "unit-10-20"],
          ["to give sb. a hug", "jdn. umarmen", "unit-10-21"],
          ["to pat sb. on the back", "jdm. auf die Schulter klopfen", "unit-10-22"],
          ["generation", "Generation", "unit-10-23"],
          ["to make eye contact", "Augenkontakt herstellen", "unit-10-24"],
          ["body language", "Körpersprache", "unit-10-25"],
          ["to show respect", "Respekt zeigen", "unit-10-26"],
          ["impolite", "unhöflich", "unit-10-27"],
          ["personal space", "(persönliche) Distanzzone, Intimsphäre", "unit-10-28"],
          ["gesture", "Geste", "unit-10-29"],
          ["to put your hands on your hips", "die Hände auf die Hüften legen", "unit-10-30"]
        ]
      },
      {
        id: "unit-10-pages",
        kicker: "Zusatzthema · Unit 10",
        title: "My pages · Feelings and friendship",
        rows: [
          ["dark atmosphere", "düstere Stimmung", "unit-10-pages-0"],
          ["to be hopeful", "hoffnungsvoll sein", "unit-10-pages-1"],
          ["curious", "neugierig", "unit-10-pages-2"],
          ["heartbroken", "untröstlich, mit gebrochenem Herzen", "unit-10-pages-3"],
          ["to feel misunderstood", "sich nicht verstanden, missverstanden fühlen", "unit-10-pages-4"],
          ["to remind sb. of sth.", "jdn. an etwas erinnern", "unit-10-pages-5"],
          ["to feel lost", "sich verloren fühlen", "unit-10-pages-6"],
          ["lonely", "einsam, allein", "unit-10-pages-7"]
        ]
      },
      {
        id: "unit-11",
        kicker: "Unit 11 · A + B",
        title: "Can't stop this feeling",
        rows: [
          ["amused", "amüsiert, belustigt", "unit-11-0"],
          ["envious", "neidisch", "unit-11-1"],
          ["surprised", "überrascht", "unit-11-2"],
          ["curious", "neugierig", "unit-11-3"],
          ["happy", "fröhlich, glücklich, zufrieden", "unit-11-4"],
          ["grateful", "dankbar", "unit-11-5"],
          ["lonely", "einsam", "unit-11-6"],
          ["embarrassed", "beschämt, in Verlegenheit gebracht, peinlich berührt", "unit-11-7"],
          ["anxious", "ängstlich, unruhig, besorgt", "unit-11-8"],
          ["loved", "geliebt", "unit-11-9"],
          ["silly", "dumm, dämlich, blöd", "unit-11-10"],
          ["proud", "stolz", "unit-11-11"],
          ["shy", "schüchtern", "unit-11-12"],
          ["angry", "verärgert, wütend, zornig", "unit-11-13"],
          ["afraid", "besorgt, befürchtend, ängstlich", "unit-11-14"],
          ["disgusted", "angewidert, empört", "unit-11-15"],
          ["disappointed", "enttäuscht", "unit-11-16"],
          ["annoyed", "verärgert, gereizt, gequält", "unit-11-17"],
          ["sad", "traurig", "unit-11-18"],
          ["miserable", "elend, unglücklich, miserabel", "unit-11-19"],
          ["exhausted", "erschöpft", "unit-11-20"],
          ["fearful", "ängstlich", "unit-11-21"],
          ["bored", "gelangweilt", "unit-11-22"],
          ["confused", "verwirrt", "unit-11-23"],
          ["moody", "missmutig, launisch", "unit-11-24"],
          ["hurt", "verletzt", "unit-11-25"],
          ["joyful", "freudig, froh", "unit-11-26"],
          ["guilty", "schuldig", "unit-11-27"],
          ["jealous", "eifersüchtig", "unit-11-28"],
          ["weird", "seltsam, komisch", "unit-11-29"],
          ["to get well", "gesund werden", "unit-11-30"],
          ["to struggle with anxiety", "mit Angstzuständen kämpfen", "unit-11-31"],
          ["to pretend", "vortäuschen", "unit-11-32"],
          ["to grow out of sth.", "aus etwas herauswachsen", "unit-11-33"],
          ["to make excuses", "sich herausreden, Ausreden erfinden", "unit-11-34"],
          ["to stand sth.", "etwas ertragen, aushalten", "unit-11-35"],
          ["self-esteem", "Selbstwert", "unit-11-36"],
          ["depressed", "niedergeschlagen, depressiv", "unit-11-37"],
          ["to fail (a school subject)", "in einem Unterrichtsgegenstand durchfallen", "unit-11-38"],
          ["to refuse to do sth.", "sich weigern, etwas zu tun", "unit-11-39"],
          ["helpless", "hilflos", "unit-11-40"],
          ["to freak sb. out", "jdn. zum Ausflippen bringen", "unit-11-41"],
          ["to cope with sth.", "mit etwas zurechtkommen, etwas bewältigen", "unit-11-42"],
          ["to become tolerable", "erträglich werden", "unit-11-43"],
          ["to manage sth.", "etwas bewältigen", "unit-11-44"],
          ["to suffer from sth.", "an etwas leiden", "unit-11-45"],
          ["mental health", "psychische, seelische Gesundheit", "unit-11-46"],
          ["survey", "Umfrage", "unit-11-47"],
          ["to feel comfortable (+ -ing)", "sich wohlfühlen bei ...", "unit-11-48"],
          ["to receive treatment", "eine Behandlung erhalten", "unit-11-49"],
          ["day off", "freier Tag", "unit-11-50"],
          ["stressful", "stressig", "unit-11-51"],
          ["to be diagnosed with sth.", "mit einer Krankheit diagnostiziert werden", "unit-11-52"],
          ["to ask for sth. (advice, support)", "um etwas bitten (Rat, Unterstützung)", "unit-11-53"]
        ]
      },
      {
        id: "unit-11-pages",
        kicker: "Zusatzthema · Unit 11",
        title: "My pages · Getting support",
        rows: [
          ["to complain about sth.", "sich über etwas beschweren", "unit-11-pages-0"],
          ["permission", "Erlaubnis", "unit-11-pages-1"],
          ["to improve sth.", "etwas verbessern, besser machen", "unit-11-pages-2"],
          ["independent", "unabhängig", "unit-11-pages-3"],
          ["confident", "selbstbewusst", "unit-11-pages-4"],
          ["harmful", "schädlich, gefährlich", "unit-11-pages-5"],
          ["to offer a solution", "eine Lösung anbieten", "unit-11-pages-6"],
          ["to reduce (the risks of ...)", "die Risiken von ... reduzieren, verringern", "unit-11-pages-7"]
        ]
      },
      {
        id: "unit-12",
        kicker: "Unit 12 · A + B",
        title: "In the summertime",
        rows: [
          ["(summer) vibes (pl.)", "Schwingungen, Sommerstimmung", "unit-12-0"],
          ["to be keen on doing sth.", "Lust haben, etwas zu tun; etwas sehr gerne tun", "unit-12-1"],
          ["to improve sth.", "etwas verbessern, besser machen", "unit-12-2"],
          ["sunshine", "Sonnenschein", "unit-12-3"],
          ["(film) director", "(Film-)Regisseur:in", "unit-12-4"],
          ["to chill in the park / on the train", "im Park oder im Zug abhängen", "unit-12-5"],
          ["to pick sth.", "etwas auswählen", "unit-12-6"],
          ["to add a song to a playlist", "ein Lied zu einer Playlist hinzufügen", "unit-12-7"],
          ["to hang out (with ...)", "sich mit ... herumtreiben, abhängen", "unit-12-8"],
          ["to end up (in the same class)", "in derselben Klasse landen, in dieselbe Klasse kommen", "unit-12-9"],
          ["to be optimistic", "optimistisch, zuversichtlich sein", "unit-12-10"],
          ["to have worries", "Sorgen haben, sich Sorgen machen", "unit-12-11"],
          ["mood", "Stimmung", "unit-12-12"],
          ["to miss sb. / sth.", "jdn. oder etwas vermissen", "unit-12-13"],
          ["professional equipment", "professionelle Ausstattung", "unit-12-14"],
          ["to edit a film", "einen Film schneiden", "unit-12-15"],
          ["to do a summer job", "einen Ferialjob machen", "unit-12-16"],
          ["school report", "Zeugnis", "unit-12-17"],
          ["film genre", "Filmgenre, Filmart", "unit-12-18"],
          ["blockbuster movie", "Kinohit", "unit-12-19"],
          ["to attract a huge audience", "ein großes Publikum anziehen", "unit-12-20"],
          ["major", "bedeutend, wichtig", "unit-12-21"],
          ["to release a film", "einen Film veröffentlichen", "unit-12-22"],
          ["groundbreaking special effects", "bahnbrechende Spezialeffekte", "unit-12-23"],
          ["unforgettable characters", "unvergessliche Charaktere", "unit-12-24"],
          ["worldwide", "weltweit", "unit-12-25"],
          ["to promote sth.", "etwas bewerben", "unit-12-26"],
          ["to amaze sb.", "jdn. erstaunen, verblüffen", "unit-12-27"],
          ["incredible visual effects", "unglaubliche optische, bildliche Effekte", "unit-12-28"],
          ["cast", "Besetzung", "unit-12-29"],
          ["to attract sb. / to appeal to sb.", "jdn. anziehen", "unit-12-30"],
          ["aim", "Zweck, Ziel", "unit-12-31"],
          ["to give an overview (of ...)", "einen Überblick geben (über ...)", "unit-12-32"],
          ["breakthroughs (pl.)", "Durchbruch (Singular)", "unit-12-33"],
          ["to set new standards", "neue Standards, Maßstäbe setzen", "unit-12-34"],
          ["(major) progress", "(bedeutender) Fortschritt", "unit-12-35"],
          ["point of view", "Perspektive, Sicht, Blickwinkel", "unit-12-36"],
          ["production costs", "Produktions-, Herstellungskosten", "unit-12-37"],
          ["budget", "Budget, Geldbetrag für einen bestimmten Zweck", "unit-12-38"]
        ]
      },
      {
        id: "unit-12-pages",
        kicker: "Zusatzthema · Unit 12",
        title: "My pages · Films",
        rows: [
          ["female / male", "weiblich, männlich", "unit-12-pages-0"],
          ["percentage", "Prozentsatz", "unit-12-pages-1"],
          ["to increase", "(an)steigen, zunehmen", "unit-12-pages-2"],
          ["the fewest ...", "die wenigsten ...", "unit-12-pages-3"],
          ["main character", "Hauptfigur", "unit-12-pages-4"],
          ["to have sth. in common", "etwas gemeinsam haben", "unit-12-pages-5"],
          ["to pass a test", "einen Test bestehen", "unit-12-pages-6"],
          ["box office", "Kino- oder Theaterkasse", "unit-12-pages-7"],
          ["meaningful", "bedeutend, relevant", "unit-12-pages-8"]
        ]
      },
      {
        id: "culture-australia",
        kicker: "Culture spot · A + B",
        title: "Australia, not Austria!",
        rows: [
          ["rollercoaster", "Achterbahn", "culture-australia-0"],
          ["easy access", "leichter Zugang", "culture-australia-1"],
          ["to suggest ... (+ -ing)", "vorschlagen", "culture-australia-2"],
          ["to come true", "in Erfüllung gehen", "culture-australia-3"],
          ["to make sth. come true", "etwas in Erfüllung gehen lassen, wahr werden lassen", "culture-australia-4"],
          ["to feel like ... (+ -ing)", "Lust haben, etwas zu tun", "culture-australia-5"],
          ["wave", "Welle", "culture-australia-6"],
          ["to guarantee (an unforgettable experience)", "(ein unvergessliches Erlebnis) garantieren", "culture-australia-7"],
          ["If you don't mind ... (+ -ing)", "Wenn es dir nichts ausmacht, zu ...", "culture-australia-8"],
          ["to miss sth.", "etwas verpassen", "culture-australia-9"],
          ["to recommend ... (+ -ing)", "empfehlen", "culture-australia-10"],
          ["Remember to ...", "Denk daran, ...", "culture-australia-11"],
          ["cuddly", "kuschelig", "culture-australia-12"],
          ["deadly", "tödlich", "culture-australia-13"],
          ["people down under", "Menschen in oder aus Australien und Neuseeland", "culture-australia-14"],
          ["far-off", "abgelegen, weit entfernt", "culture-australia-15"],
          ["highway", "Autobahn", "culture-australia-16"],
          ["dirt road", "unbefestigte, nicht asphaltierte Straße", "culture-australia-17"],
          ["in the outback", "im Hinterland, Busch", "culture-australia-18"],
          ["weather forecast", "Wettervorhersage", "culture-australia-19"],
          ["to be taken from sb.", "jdm. weggenommen werden", "culture-australia-20"],
          ["painful", "schmerzhaft", "culture-australia-21"],
          ["to be punished", "bestraft werden", "culture-australia-22"],
          ["to keep sb.'s memory alive", "die Erinnerung an jdn. bewahren", "culture-australia-23"],
          ["the pain of not knowing", "der Schmerz, etwas nicht zu wissen", "culture-australia-24"],
          ["roots", "Wurzeln", "culture-australia-25"],
          ["to heal", "heilen", "culture-australia-26"],
          ["traditions", "Traditionen, Überlieferungen", "culture-australia-27"],
          ["to pass sth. on", "etwas weitergeben", "culture-australia-28"],
          ["Despite everything, ...", "Trotz allem ...", "culture-australia-29"],
          ["peoples", "Völker", "culture-australia-30"]
        ]
      },
      {
        id: "story-2",
        kicker: "Eigenes Thema",
        title: "My story (part 2)",
        rows: [
          ["trail", "Weg, Pfad", "story-2-0"],
          ["respect", "Respekt", "story-2-1"],
          ["behaviour", "Verhalten, Benehmen", "story-2-2"],
          ["clue", "Hinweis", "story-2-3"],
          ["Aboriginal, aboriginal people", "Aboriginal, Ureinwohner:in in Australien", "story-2-4"],
          ["indigenous people", "Ureinwohner:innen, die ersten Menschen eines Ortes", "story-2-5"]
        ]
      },
      {
        id: "culture-new-zealand",
        kicker: "Culture spot · A + B",
        title: "New Zealand, the Kiwi nation",
        rows: [
          ["to vote (for ...)", "(...) wählen, (für ...) abstimmen", "culture-new-zealand-0"],
          ["nature reserve", "Naturschutzgebiet", "culture-new-zealand-1"],
          ["countryside", "ländliche Gegend, Land", "culture-new-zealand-2"],
          ["to hire a boat", "ein Boot mieten", "culture-new-zealand-3"],
          ["to hike up a mountain", "auf einen Berg hinaufwandern", "culture-new-zealand-4"],
          ["busy", "hier: belebt, verkehrsreich", "culture-new-zealand-5"],
          ["foreign country", "fremdes Land, Ausland", "culture-new-zealand-6"],
          ["starting point", "Ausgangspunkt", "culture-new-zealand-7"],
          ["to get a kick out of ... (+ -ing / noun)", "Freude an etwas haben", "culture-new-zealand-8"],
          ["cave", "Höhle", "culture-new-zealand-9"],
          ["tourist attraction", "Ausflugsziel, Touristenattraktion", "culture-new-zealand-10"],
          ["once-in-a-lifetime experience", "einmaliges Erlebnis", "culture-new-zealand-11"],
          ["warrior", "Krieger:in", "culture-new-zealand-12"],
          ["to identify as / with", "sich als / mit ... identifizieren", "culture-new-zealand-13"],
          ["to offend sb.", "jdn. beleidigen, kränken", "culture-new-zealand-14"],
          ["to be rude", "unhöflich, ungezogen sein", "culture-new-zealand-15"],
          ["to compliment sb. on sth.", "jdm. ein Kompliment für etwas machen", "culture-new-zealand-16"],
          ["to cause confusion", "Verwirrung auslösen, verursachen", "culture-new-zealand-17"],
          ["to connect with sb.", "eine Verbindung zu jdm. aufbauen", "culture-new-zealand-18"],
          ["to disagree over sth.", "über etwas uneinig sein", "culture-new-zealand-19"],
          ["to recover from ...", "sich von ... erholen, wieder fit oder gesund werden", "culture-new-zealand-20"],
          ["to trade goods", "mit Waren handeln", "culture-new-zealand-21"],
          ["battle", "Schlacht, Kampf", "culture-new-zealand-22"],
          ["war", "Krieg", "culture-new-zealand-23"],
          ["to sign", "unterschreiben", "culture-new-zealand-24"],
          ["to rule a country", "ein Land regieren", "culture-new-zealand-25"],
          ["loss", "Verlust, Schaden", "culture-new-zealand-26"],
          ["to make up for sth.", "etwas wiedergutmachen, für etwas entschädigen", "culture-new-zealand-27"],
          ["unfair treatment", "unfaire Behandlung", "culture-new-zealand-28"],
          ["ongoing topic", "ständiges, fortlaufendes Thema", "culture-new-zealand-29"],
          ["protest", "Protest, Demonstration", "culture-new-zealand-30"],
          ["equal rights", "gleiche Rechte", "culture-new-zealand-31"]
        ]
      },
      {
        id: "story-3",
        kicker: "Eigenes Thema",
        title: "My story (part 3)",
        rows: [
          ["riddle", "Rätsel", "story-3-0"],
          ["to wink at sb.", "jdm. zuzwinkern", "story-3-1"],
          ["to blush", "erröten, rot werden", "story-3-2"],
          ["How come ...?", "Wie kommt es, dass ...?", "story-3-3"],
          ["disrespect", "Respektlosigkeit", "story-3-4"],
          ["privacy", "Privatsphäre", "story-3-5"],
          ["to work sth. out", "etwas lösen, hinkriegen", "story-3-6"],
          ["to scratch one's head", "sich am Kopf kratzen", "story-3-7"],
          ["a waste of time", "Zeitverschwendung", "story-3-8"],
          ["to hold your breath", "den Atem anhalten", "story-3-9"],
          ["to hesitate", "zögern", "story-3-10"],
          ["to nod (one's head)", "mit dem Kopf nicken", "story-3-11"],
          ["to grab sth.", "nach etwas greifen, sich etwas schnappen", "story-3-12"],
          ["to notice", "bemerken", "story-3-13"]
        ]
      }
    ];

    const groupOrder = [
      "g1-unit-1", "g1-unit-1-pages", "g1-unit-2", "g1-unit-2-pages", "g1-unit-3", "g1-unit-3-pages",
      "g1-unit-4", "g1-unit-4-pages", "g1-unit-5", "g1-unit-5-pages", "g1-unit-6", "g1-unit-6-pages",
      "g1-unit-7", "g1-unit-7-pages", "g1-unit-8", "g1-unit-8-pages", "g1-unit-9", "g1-unit-9-pages",
      "g1-unit-10", "g1-unit-10-pages", "g1-unit-11", "g1-unit-11-pages", "g1-unit-12", "g1-unit-12-pages",
      "g1-unit-13", "g1-unit-13-pages", "g1-unit-14", "g1-unit-14-pages", "g1-unit-15", "g1-unit-15-pages",
      "g2-unit-0", "g2-unit-0-pages", "g2-unit-1", "g2-unit-1-pages", "g2-unit-2", "g2-unit-2-pages",
      "g2-unit-3", "g2-unit-3-pages", "g2-unit-4", "g2-unit-4-pages", "g2-unit-5", "g2-unit-5-pages",
      "g2-unit-6", "g2-unit-6-pages", "g2-unit-7", "g2-unit-7-pages", "g2-unit-8", "g2-unit-8-pages",
      "g2-unit-9", "g2-unit-9-pages", "g2-unit-10", "g2-unit-10-pages", "g2-unit-11", "g2-unit-11-pages",
      "g2-unit-12", "g2-unit-12-pages", "g2-unit-13", "g2-unit-13-pages", "g2-unit-14", "g2-unit-14-pages",
      "g2-unit-15", "g2-unit-15-pages",
      "g3-unit-1", "g3-unit-1-pages", "g3-unit-2", "g3-unit-2-pages", "g3-unit-3", "g3-unit-3-pages",
      "g3-unit-4", "g3-unit-4-pages", "g3-unit-5", "g3-unit-5-pages", "g3-unit-6", "g3-unit-6-pages",
      "g3-unit-7", "g3-unit-7-pages", "g3-unit-8", "g3-unit-8-pages", "g3-unit-9", "g3-unit-9-pages",
      "g3-unit-10", "g3-unit-10-pages", "g3-unit-11", "g3-unit-11-pages", "g3-unit-12", "g3-unit-12-pages",
      "g3-unit-13", "g3-unit-13-pages", "g3-unit-14", "g3-unit-14-pages", "g3-unit-15", "g3-unit-15-pages",
      "unit-1", "unit-1-pages", "unit-2", "unit-2-pages", "unit-3", "unit-3-pages",
      "culture-usa", "story-1",
      "unit-4", "unit-4-pages", "unit-5", "unit-5-pages", "unit-6", "unit-6-pages",
      "culture-australia", "story-2",
      "unit-7", "unit-7-pages", "unit-8", "unit-8-pages", "unit-9", "unit-9-pages",
      "culture-new-zealand", "story-3",
      "unit-10", "unit-10-pages", "unit-11", "unit-11-pages", "unit-12", "unit-12-pages"
    ];
    const schoolVocabularyIds = new Set();
    const groups = rawGroups.slice().sort(function (a, b) {
      const gradeDifference = (a.grade || 4) - (b.grade || 4);
      if (gradeDifference) return gradeDifference;
      return groupOrder.indexOf(a.id) - groupOrder.indexOf(b.id);
    }).map(function (group) {
      return {
        id: group.id,
        grade: group.grade || 4,
        kicker: group.kicker,
        title: group.title,
        entries: group.rows.map(function (row) {
          const id = row[2];
          if (typeof id !== "string" || !id.trim() || id.startsWith("custom-word-") || schoolVocabularyIds.has(id)) {
            throw new Error("Fehlende oder doppelte feste Vokabelkennung in " + group.id);
          }
          schoolVocabularyIds.add(id);
          return {
            id: id,
            english: row[0],
            german: row[1],
            group: group.title
          };
        })
      };
    });

