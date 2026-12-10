function createMusicRules(roundRules) {
  const names = Object.freeze(["C", "D", "E", "F", "G", "A", "H"]);
  const levels = Object.freeze({ easy: [0, 8], medium: [-2, 10], hard: [-4, 12] });
  function note(clef, step) {
    if (!["treble", "bass"].includes(clef) || !Number.isInteger(step) || step < -4 || step > 12) throw Error("Ungültige Notenposition");
    const absolute = (clef === "treble" ? 30 : 18) + step;
    return Object.freeze({ id: "note-" + clef + "-" + step, clef, step, name: names[absolute % 7], octave: Math.floor(absolute / 7) });
  }
  function shuffled(items, random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const draw = Number(random()), j = Number.isFinite(draw) ? Math.max(0, Math.min(i, Math.floor(draw * (i + 1)))) : 0;
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function questions(clef, level, random = Math.random) {
    if (!["treble", "bass", "mixed"].includes(clef) || !Object.hasOwn(levels, level)) throw Error("Unbekannte Notenaufgabe");
    const [low, high] = levels[level];
    const bank = key => shuffled(Array.from({ length: high - low + 1 }, (_, index) => {
      const value = note(key, low + index);
      return { ...value, answer: value.name, choices: names.slice() };
    }), random);
    if (clef !== "mixed") return bank(clef).slice(0, 12);
    const treble = bank("treble"), bass = bank("bass");
    return Array.from({ length: 12 }, (_, index) => index % 2 ? bass[Math.floor(index / 2)] : treble[Math.floor(index / 2)]);
  }
  function alteredName(clef, step, accidental = null, signature = null) {
    if (![null,"sharp","flat","natural"].includes(accidental) || ![null,"g-major"].includes(signature)) throw Error("Unbekanntes Notenbeispiel");
    const value=note(clef,step),index=names.indexOf(value.name);
    const effective=accidental || (signature==="g-major"&&value.name==="F"?"sharp":null);
    return effective==="sharp"?["Cis","Dis","Eis","Fis","Gis","Ais","His"][index]:effective==="flat"?["Ces","Des","Es","Fes","Ges","As","B"][index]:value.name;
  }
  return Object.freeze({ names, levels, note, alteredName, questions, start: roundRules.start, answer: roundRules.answer, next: roundRules.next });
}
