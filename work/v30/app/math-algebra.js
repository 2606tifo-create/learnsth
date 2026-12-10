    // Canonical polynomials with rational coefficients; division is by constants only.
    function createMathAlgebra(numbers) {
      const variables = Object.freeze(["x", "y", "a", "b"]);
      const constantKey = "0,0,0,0", zero = numbers.rational(0);
      function constant(value) { return value.n ? new Map([[constantKey, value]]) : new Map(); }
      function variable(name) {
        const position = variables.indexOf(name);
        if (position < 0) throw new Error("Erlaubte Buchstaben sind x, y, a und b.");
        const powers = [0, 0, 0, 0]; powers[position] = 1;
        return new Map([[powers.join(","), numbers.rational(1)]]);
      }
      function add(a, b) {
        const result = new Map(a);
        for (const [key, value] of b) {
          const sum = numbers.add(result.get(key) || zero, value);
          if (sum.n) result.set(key, sum); else result.delete(key);
        }
        if (result.size > 64) throw new Error("Dieser Term hat zu viele unterschiedliche Teile.");
        return result;
      }
      const negate = a => new Map(Array.from(a, ([key, value]) => [key, numbers.negate(value)]));
      const subtract = (a, b) => add(a, negate(b));
      function multiply(a, b) {
        let result = new Map();
        for (const [aKey, aValue] of a) for (const [bKey, bValue] of b) {
          const bPowers = bKey.split(",").map(Number);
          const powers = aKey.split(",").map((power, index) => Number(power) + bPowers[index]);
          if (powers.reduce((sum, power) => sum + power, 0) > 6)
            throw new Error("Potenzen werden nur bis zum Gesamtgrad 6 unterstützt.");
          result = add(result, new Map([[powers.join(","), numbers.multiply(aValue, bValue)]]));
        }
        return result;
      }
      function scalar(value) {
        if (!value.size) return zero;
        if (value.size === 1 && value.has(constantKey)) return value.get(constantKey);
        throw new Error("Im Nenner sind nur Zahlen oder Terme mit einem konstanten Wert erlaubt.");
      }
      function divide(a, b) {
        const denominator = scalar(b);
        if (!denominator.n) throw new Error("Eine Division durch null ist nicht erlaubt.");
        return new Map(Array.from(a, ([key, value]) => [key, numbers.divide(value, denominator)]));
      }
      function power(value, exponent) {
        if (!Number.isInteger(exponent) || exponent < 0 || exponent > 4)
          throw new Error("Erlaubt sind nur ganze Hochzahlen von 0 bis 4.");
        if (!value.size && exponent === 0) throw new Error("Null hoch null ist in diesen Übungen nicht definiert.");
        let result = constant(numbers.rational(1));
        for (let index = 0; index < exponent; index++) result = multiply(result, value);
        return result;
      }
      function equal(a, b) {
        return a.size === b.size && Array.from(a).every(([key, value]) => b.has(key) && numbers.equal(value, b.get(key)));
      }
      function entries(value) {
        return Array.from(value).sort(([a], [b]) => {
          const aPowers = a.split(",").map(Number), bPowers = b.split(",").map(Number);
          const degree = bPowers.reduce((sum, item) => sum + item, 0) - aPowers.reduce((sum, item) => sum + item, 0);
          if (degree) return degree;
          for (let index = 0; index < 4; index++) if (aPowers[index] !== bPowers[index]) return bPowers[index] - aPowers[index];
          return 0;
        });
      }
      function format(value) {
        return entries(value).map(([key, coefficient], index) => {
          const letters = key.split(",").flatMap((power, position) => Number(power) ? [variables[position] + (Number(power) === 1 ? "" : "^" + power)] : []).join("*");
          const negative = coefficient.n < 0n, magnitude = negative ? numbers.negate(coefficient) : coefficient;
          const prefix = negative ? (index ? " - " : "-") : (index ? " + " : "");
          const text = letters && numbers.equal(magnitude, numbers.rational(1)) ? letters : numbers.format(magnitude) + (letters ? "*" + letters : "");
          return prefix + text;
        }).join("") || "0";
      }
      function toAST(value) {
        let result = null;
        for (const [key, coefficient] of entries(value)) {
          const magnitude = coefficient.n < 0n ? numbers.negate(coefficient) : coefficient;
          let term = magnitude.d === 1n ? { kind: "number", text: magnitude.n.toString() }
            : { kind: "fraction", n: magnitude.n.toString(), d: magnitude.d.toString() };
          let hasLetter = false;
          key.split(",").forEach((powerText, index) => {
            for (let count = 0; count < Number(powerText); count++) {
              const letter = { kind: "variable", name: variables[index] };
              term = !hasLetter && numbers.equal(magnitude, numbers.rational(1)) ? letter : { kind: "binary", op: "*", left: term, right: letter };
              hasLetter = true;
            }
          });
          result = result ? { kind: "binary", op: coefficient.n < 0n ? "-" : "+", left: result, right: term }
            : coefficient.n < 0n ? { kind: "unary", op: "-", value: term } : term;
        }
        return result || { kind: "number", text: "0" };
      }
      return Object.freeze({ constant, variable, add, negate, subtract, multiply, divide, power, equal, scalar, entries, format, toAST });
    }
