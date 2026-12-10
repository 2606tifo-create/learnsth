    // Exact, bounded rational arithmetic. No browser state or floating point comparison.
    function createMathRationals() {
      const limit = 300;
      function gcd(a, b) {
        a = a < 0n ? -a : a; b = b < 0n ? -b : b;
        while (b) { const rest = a % b; a = b; b = rest; }
        return a || 1n;
      }
      function rational(numerator, denominator = 1n) {
        let n = BigInt(numerator), d = BigInt(denominator);
        if (!d) throw new Error("Eine Division durch null ist nicht erlaubt.");
        if (n.toString().length > limit || d.toString().length > limit)
          throw new Error("Diese Zahlen sind für die Übung zu groß.");
        if (d < 0n) { n = -n; d = -d; }
        const factor = gcd(n, d);
        return Object.freeze({ n: n / factor, d: d / factor });
      }
      function decimal(text) {
        if (!/^\d{1,30}(?:[.,]\d{1,12})?$/.test(text))
          throw new Error("Verwende Zahlen mit höchstens 30 Stellen und 12 Nachkommastellen.");
        const parts = text.replace(",", ".").split(".");
        return rational(parts.join(""), 10n ** BigInt((parts[1] || "").length));
      }
      const add = (a, b) => rational(a.n * b.d + b.n * a.d, a.d * b.d);
      const negate = a => rational(-a.n, a.d);
      const subtract = (a, b) => add(a, negate(b));
      const multiply = (a, b) => rational(a.n * b.n, a.d * b.d);
      const divide = (a, b) => rational(a.n * b.d, a.d * b.n);
      const equal = (a, b) => a.n === b.n && a.d === b.d;
      const compare = (a, b) => a.n * b.d < b.n * a.d ? -1 : equal(a, b) ? 0 : 1;
      const format = a => a.n.toString() + (a.d === 1n ? "" : "/" + a.d.toString());
      return Object.freeze({ rational, decimal, add, negate, subtract, multiply, divide, equal, compare, format });
    }
