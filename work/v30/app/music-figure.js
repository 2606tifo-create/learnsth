function createMusicFigure(doc = null) {
  const treblePath="M54 177 C76 184 78 160 64 119 L49 73 C42 48 67 42 67 64 C67 85 31 105 31 130 C31 158 78 157 78 132 C78 109 43 110 43 133 C43 146 63 148 67 136";
  const bassPath="M38 107 C26 83 66 80 65 104 C65 122 48 139 32 145 C52 131 54 117 54 104 C54 88 36 92 38 107";
  function clef(value){
    if(!doc||!["treble","bass"].includes(value))throw Error("Unbekannter Schlüssel.");
    const node=(tag,attrs)=>{const item=doc.createElementNS("http://www.w3.org/2000/svg",tag);for(const[key,val]of Object.entries(attrs))item.setAttribute(key,String(val));return item;};
    const svg=node("svg",{viewBox:value==="treble"?"20 35 70 155":"20 75 70 80",class:"music-clef-symbol",role:"img","aria-label":value==="treble"?"Violinschlüssel":"Bassschlüssel"});
    svg.append(node("path",value==="treble"?{d:treblePath,fill:"none",stroke:"currentColor","stroke-width":5,"stroke-linecap":"round","stroke-linejoin":"round"}:{d:bassPath,fill:"currentColor"}));
    if(value==="bass")for(const cy of [94,110])svg.append(node("circle",{cx:76,cy,r:3.5,fill:"currentColor"}));
    return svg;
  }
  function geometry(step) {
    if (!Number.isInteger(step) || step < -4 || step > 12) throw Error("Ungültige Notengeometrie");
    return { y: 150 - step * 8, ledgerSteps: step < 0 ? [-2, -4].filter(value => value >= step) : [10, 12].filter(value => value <= step) };
  }
  function position(step) {
    if (step >= 0 && step <= 8) return step % 2 ? "im " + ((step + 1) / 2) + ". Zwischenraum von unten" : "auf der " + (step / 2 + 1) + ". Linie von unten";
    const distance = step < 0 ? -step : step - 8, side = step < 0 ? "unter" : "über";
    return distance % 2 ? "im " + ((distance + 1) / 2) + ". Zwischenraum " + side + " dem System" : "auf der " + (distance / 2) + ". Hilfslinie " + side + " dem System";
  }
  function render(note, accidental = null, signature = null) {
    if (!doc || !["treble", "bass"].includes(note.clef) || ![null, "sharp", "flat", "natural"].includes(accidental) || ![null,"g-major"].includes(signature)) throw Error("Ungültige Notendarstellung");
    const shape = geometry(note.step), ns = "http://www.w3.org/2000/svg";
    const element = (tag, attributes) => { const node = doc.createElementNS(ns, tag); for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value)); return node; };
    const svg = element("svg", { viewBox: "0 0 360 220", class: "music-staff", role: "img", "aria-label": (note.clef === "treble" ? "Violinschlüssel" : "Bassschlüssel") + ": Note " + position(note.step) + (accidental ? ", mit " + ({sharp:"Kreuz",flat:"Be",natural:"Auflösungszeichen"}[accidental]) : "") });
    for (const y of [86, 102, 118, 134, 150]) svg.append(element("line", { x1: 22, x2: 338, y1: y, y2: y, stroke: "currentColor", "stroke-width": 1.5 }));
    if (note.clef === "treble") {
      // Original G-clef path: its inner spiral surrounds G on the second line (y134).
      svg.append(element("path", { d: "M54 177 C76 184 78 160 64 119 L49 73 C42 48 67 42 67 64 C67 85 31 105 31 130 C31 158 78 157 78 132 C78 109 43 110 43 133 C43 146 63 148 67 136", fill: "none", stroke: "currentColor", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      svg.append(element("circle", { cx: 53, cy: 177, r: 5, fill: "currentColor" }));
    } else {
      // Original F-clef path and two dots bracketing the F line y102.
      svg.append(element("path", { d: "M38 107 C26 83 66 80 65 104 C65 122 48 139 32 145 C52 131 54 117 54 104 C54 88 36 92 38 107", fill: "currentColor" }));
      svg.append(element("circle", { cx: 76, cy: 94, r: 3.5, fill: "currentColor" }), element("circle", { cx: 76, cy: 110, r: 3.5, fill: "currentColor" }));
    }
    for (const step of shape.ledgerSteps) svg.append(element("line", { x1: 210, x2: 250, y1: 150 - step * 8, y2: 150 - step * 8, stroke: "currentColor", "stroke-width": 2 }));
    if (signature) {
      const y=note.clef==="treble"?86:102;
      svg.append(element("path",{d:"M105 "+(y-15)+"v32 M114 "+(y-18)+"v32 M99 "+(y-5)+"l21 -5 M99 "+(y+6)+"l21 -5",stroke:"currentColor","stroke-width":2.5,fill:"none","data-signature":"g-major"}));
      svg.setAttribute("aria-label",svg.getAttribute("aria-label")+", Tonartvorzeichnung G-Dur");
    }
    if (accidental) {
      const y = shape.y, attributes = { stroke: "currentColor", "stroke-width": 2.5, fill: "none" };
      const paths = {
        sharp: "M193 " + (y-15) + "v32 M202 " + (y-18) + "v32 M187 " + (y-5) + "l21 -5 M187 " + (y+6) + "l21 -5",
        flat: "M195 " + (y-25) + "v36 C219 " + (y-2) + " 207 " + (y-14) + " 195 " + (y-2),
        natural: "M193 " + (y-20) + "v27 l10 -5 M203 " + (y+20) + "v-27 l-10 5"
      };
      svg.append(element("path", { d: paths[accidental], ...attributes }));
    }
    svg.append(element("ellipse", { cx: 230, cy: shape.y, rx: 11, ry: 7.5, transform: "rotate(-18 230 " + shape.y + ")", fill: "currentColor" }));
    svg.append(element("line", { x1: note.step < 4 ? 240 : 220, x2: note.step < 4 ? 240 : 220, y1: shape.y, y2: shape.y + (note.step < 4 ? -46 : 46), stroke: "currentColor", "stroke-width": 2 }));
    return svg;
  }
  return Object.freeze({ geometry, position, render, clef, paths:Object.freeze({treble:treblePath,bass:bassPath}) });
}
