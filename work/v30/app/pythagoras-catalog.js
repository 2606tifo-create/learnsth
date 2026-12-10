    function createPythagorasCatalog() {
      const n = value => ({kind:"number",text:String(value)}), v = name => ({kind:"variable",name});
      const op = (sign,left,right) => ({kind:"binary",op:sign,left,right}), sq = value => ({kind:"power",value,exponent:2});
      const root = value => ({kind:"sqrt",value}), relation = (left,right,sign="=") => ({kind:"relation",left,right,op:sign});
      const sample = (caption,formula) => ({caption,formula}), step = (label,left,right) => ({label,left,right});
      const calc = (id,target,given,rotation=0) => ({id,type:"calculate",target,given,rotation});
      const converse = (id,sides,rotation=0) => ({id,type:"converse",sides,rotation});
      const identify = (id,a,b,rotation,labelCase) => ({id,type:"identify",given:{a,b},rotation,labelCase});
      return Object.freeze({
        theory:{id:"pythagoras",title:"Satz des Pythagoras",keywords:"Rechtwinkliges Dreieck Hypotenuse Kathete rechter Winkel Quadrat Wurzel Umkehrung Seitenlänge",
          introduction:"Mit dem Satz des Pythagoras berechnest du eine fehlende Seite in einem rechtwinkligen Dreieck. Du quadrierst die bekannten Seitenlängen, addierst oder subtrahierst passend und ziehst anschließend die Quadratwurzel.",
          sections:[
            {id:"right-angle",title:"Rechter Winkel, Katheten und Hypotenuse",
              rule:"Ein rechtwinkliges Dreieck hat einen Winkel von genau 90°. Die beiden Seiten an diesem Winkel heißen Katheten. Die gegenüberliegende Seite heißt Hypotenuse und ist die längste Seite.",
              note:"Wir nennen die Katheten meist a und b und die Hypotenuse c. Die Buchstaben sind eine übliche Benennung. Entscheidend ist immer die tatsächliche Lage gegenüber dem rechten Winkel, auch bei gedrehten Skizzen.",examples:[],
              samples:[sample("Für ein rechtwinkliges Dreieck gilt: Kathete² + Kathete² = Hypotenuse².",relation(op("+",sq(v("a")),sq(v("b"))),sq(v("c"))))],
              mistake:"Wähle die Hypotenuse nicht nach ihrer Bildschirmposition aus. Sie liegt gegenüber dem rechten Winkel und ist länger als jede einzelne Kathete."},
            {id:"hypotenuse",title:"Die Hypotenuse berechnen",
              rule:"Sind beide Katheten bekannt, addierst du ihre Quadrate. Danach ziehst du die Quadratwurzel: Gesucht ist die Seitenlänge c, nicht ihr Quadrat c².",
              note:"Alle Längen müssen vor dem Einsetzen in derselben Einheit stehen. Das Ergebnis einer Seitenlänge hat wieder eine Längeneinheit, zum Beispiel cm.",
              samples:[sample("Nach c umgestellt",relation(v("c"),root(op("+",sq(v("a")),sq(v("b"))))))],
              examples:[{id:"hyp-3-4",title:"a = 3 cm, b = 4 cm; gesucht c",steps:[
                step("In c = √(a² + b²) die Zahlen einsetzen.",root(op("+",sq(n(3)),sq(n(4)))),root(op("+",n(9),n(16)))),
                step("Die Quadrate addieren.",root(op("+",n(9),n(16))),root(n(25))),
                step("Die nichtnegative Quadratwurzel von 25 ist 5.",root(n(25)),n(5))
              ],result:n(5),unit:"cm"}],mistake:"Aus c² = 25 folgt für eine Seitenlänge c = 5 cm. Die 25 ist die Quadratzahl und noch nicht die gesuchte Länge. Negative Seitenlängen sind hier ausgeschlossen."},
            {id:"leg",title:"Eine fehlende Kathete berechnen",
              rule:"Ist die Hypotenuse und eine Kathete bekannt, subtrahierst du das Quadrat der bekannten Kathete vom Quadrat der Hypotenuse. Ziehe anschließend die Quadratwurzel.",
              note:"Die Hypotenuse muss länger sein als die bekannte Kathete. Unter der Wurzel steht dann eine positive Zahl.",
              samples:[sample("Nach a umgestellt",relation(v("a"),root(op("-",sq(v("c")),sq(v("b")))))),sample("Nach b umgestellt",relation(v("b"),root(op("-",sq(v("c")),sq(v("a"))))))],
              examples:[{id:"leg-13-5",title:"c = 13 cm, a = 5 cm; gesucht b",steps:[
                step("In b = √(c² − a²) einsetzen und die Quadrate berechnen.",root(op("-",sq(n(13)),sq(n(5)))),root(op("-",n(169),n(25)))),
                step("Die Quadrate subtrahieren.",root(op("-",n(169),n(25))),root(n(144))),
                step("Die Quadratwurzel ziehen.",root(n(144)),n(12))
              ],result:n(12),unit:"cm"}],mistake:"Bei einer fehlenden Kathete wird subtrahiert. Addieren würde eine Seite ergeben, die sogar länger als die schon bekannte Hypotenuse ist."},
            {id:"converse",title:"Ist das Dreieck rechtwinklig?",
              rule:"Bei der Umkehrung prüfst du, ob die Summe der Quadrate der beiden kürzeren Seiten dem Quadrat der längsten Seite entspricht. Nur die längste Seite kommt als Hypotenuse infrage.",
              note:"Die drei positiven Seitenlängen müssen zuerst ein Dreieck bilden können: Die beiden kürzeren Seiten zusammen müssen länger als die längste Seite sein.",examples:[],
              samples:[sample("3 cm, 4 cm und 5 cm: 9 + 16 = 25. Das Dreieck ist rechtwinklig.",relation(op("+",sq(n(3)),sq(n(4))),sq(n(5)))),sample("3 cm, 4 cm und 6 cm bilden ein Dreieck, aber 25 ≠ 36: Es ist nicht rechtwinklig.",relation(op("+",sq(n(3)),sq(n(4))),sq(n(6)),"≠"))],
              mistake:"Der Satz darf nicht als Berechnungsvorschrift für beliebige Dreiecke verwendet werden. Die Umkehrung prüft gerade erst, ob ein gültiges Dreieck rechtwinklig ist."},
            {id:"rounding",title:"Genau rechnen, am Ende runden",
              rule:"In den Aufgaben rundest du Längenergebnisse auf zwei Nachkommastellen. Rechne die Quadrate und ihre Summe oder Differenz vorher genau aus und runde erst die fertige Wurzel.",
              note:"Du kannst ein Dezimalkomma oder einen Dezimalpunkt eingeben. Zum Beispiel bedeuten 5, 5,0 und 5.00 dieselbe Länge. Die Einheit cm steht neben dem Eingabefeld.",examples:[],
              mistake:"Vergiss weder die Quadratwurzel noch die Längeneinheit. Runde keine Zwischenwerte unnötig früh; dadurch kann das Endergebnis falsch werden."}
          ]},
        banks:{
          easy:[calc("hyp-3-4","c",{a:"3",b:"4"}),calc("hyp-6-8","c",{a:"6",b:"8"},90),calc("hyp-5-12","c",{a:"5",b:"12"},180),calc("hyp-8-15","c",{a:"8",b:"15"},270),calc("hyp-7-24","c",{a:"7",b:"24"}),calc("hyp-9-12","c",{a:"9",b:"12"},90),calc("hyp-12-16","c",{a:"12",b:"16"},180),calc("hyp-10-24","c",{a:"10",b:"24"},270),calc("leg-13-5","b",{c:"13",a:"5"},90),converse("right-3-4-5",["3","4","5"]),identify("sides-one","3","4",0,0),identify("sides-two","5","12",90,1)],
          hard:[calc("hyp-12-35","c",{a:"12",b:"35"},180),calc("hyp-15-20","c",{a:"15",b:"20"},270),calc("hyp-decimal","c",{a:"4.5",b:"6"},90),calc("hyp-root","c",{a:"7",b:"9"}),calc("leg-a-25-7","a",{c:"25",b:"7"},180),calc("leg-b-17-8","b",{c:"17",a:"8"},90),calc("leg-decimal","a",{c:"12.5",b:"7.5"},270),calc("leg-root","b",{c:"20",a:"11"}),converse("right-5-12-13",["13","5","12"]),converse("not-right-6-7-10",["6","7","10"]),identify("sides-one","12","35",180,2),identify("sides-two","4.5","6",270,0)],
          expert:[calc("hyp-decimal","c",{a:"23.6",b:"17.8"},270),calc("hyp-large","c",{a:"48",b:"73"},90),calc("hyp-small-decimal","c",{a:"0.75",b:"1.25"},180),calc("leg-a-decimal","a",{c:"42.8",b:"31.4"},270),calc("leg-b-large","b",{c:"105",a:"63"}),calc("leg-a-fine","a",{c:"18.25",b:"11.75"},90),calc("leg-b-root","b",{c:"29.7",a:"18.4"},180),converse("right-decimal",["1.5","2","2.5"]),converse("not-right-large",["9","10","12"]),converse("not-right-decimal",["3.1","4.2","5.3"]),identify("sides-one","5","12",270,1),identify("sides-two","8","15",90,2)]
        }
      });
    }
