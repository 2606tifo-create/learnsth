    // Generates only expressions supported by the exact checker. RNG is injectable for tests.
    function createMathGenerator(numbers, algebra, expressions, random = Math.random) {
      const operators = ["+", "-", "*", "/"];
      const number = value => value < 0 ? { kind: "unary", op: "-", value: number(-value) } : { kind: "number", text: String(value) };
      const variable = name => ({ kind: "variable", name });
      const group = value => ({ kind: "group", value });
      const binary = (op, left, right) => ({ kind: "binary", op, left, right });
      const int = (min, max) => min + Math.floor(Math.min(.999999999, Math.max(0, random())) * (max - min + 1));
      const choose = items => items[int(0, items.length - 1)];
      const usesNumericChoice = mode => mode === "klapustri" || mode === "terms";
      function settings(raw = {}) {
        const mode = ["integer", "fraction", "klapustri", "terms"].includes(raw.mode) ? raw.mode : "integer";
        const negative = raw.negative === true;
        const positive = raw.positive !== false || !negative;
        return Object.freeze({ mode, difficulty: ["easy", "hard", "expert"].includes(raw.difficulty) ? raw.difficulty : "easy",
          positive, negative, letters: raw.letters === true,
          numeric: ["integer", "fraction", "mixed"].includes(raw.numeric) ? raw.numeric : "integer" });
      }
      const level = config => ["easy", "hard", "expert"].indexOf(config.difficulty);
      const signed = (value, config) => config.negative && int(0, 3) === 0 ? -value : value;
      function fraction(n, d) {
        return n < 0 ? { kind: "unary", op: "-", value: fraction(-n, d) } : { kind: "fraction", n: String(n), d: String(d) };
      }
      function coefficient(config, forceFraction = false) {
        const difficulty = level(config), max = [8, 18, 32][difficulty];
        const useFraction = forceFraction || config.mode === "fraction" || usesNumericChoice(config.mode) && config.numeric === "fraction";
        if (useFraction) {
          const d = int(2, max), n = signed(int(1, d - 1), config);
          return fraction(n, d);
        }
        return number(signed(int(1, [9, 24, 60][difficulty]), config));
      }
      const term = (coefficientNode, name) => binary("*", coefficientNode, variable(name));
      function difference(left, right, config, scalar = false) {
        const result = binary("-", left, right);
        if (config.negative || Array.from(expressions.evaluate(result).values()).every(value => value.n >= 0n)) return result;
        return scalar ? binary("-", right, left) : binary("+", left, right);
      }
      function basicIntegers(config, op) {
        const difficulty = level(config);
        if (op === "+" || op === "-") {
          const ranges = [[3, 25], [125, 498], [1275, 9876]][difficulty];
          let a = int(...ranges), b = int(...ranges);
          if (!config.negative && op === "-" && a < b) [a, b] = [b, a];
          if (difficulty) {
            // Carrying / borrowing raises the workload independently of the range.
            a = Math.floor(a / 10) * 10 + int(op === "+" ? 6 : 1, op === "+" ? 9 : 3);
            b = Math.floor(b / 10) * 10 + int(op === "+" ? 4 : 6, 9);
            if (!config.negative && op === "-" && a <= b) a += 10;
          }
          let result = binary(op, number(signed(a, config)), number(signed(b, config)));
          if (difficulty === 2) {
            const limit = !config.negative && op === "-" ? Math.min(240, Math.floor((a - b) / 2)) : 240;
            result = binary(op, result, number(signed(int(1, limit), config)));
          }
          return result;
        }
        if (op === "*") {
          let a = int(...[[2, 10], [12, 29], [25, 125]][difficulty]);
          let b = int(...[[2, 10], [12, 19], [24, 64]][difficulty]);
          if (difficulty && a % 10 < 2) a += 2;
          if (difficulty && b % 10 < 2) b += 2;
          return binary(op, number(signed(a, config)), number(signed(b, config)));
        }
        let divisor = int(...[[2, 10], [6, 19], [12, 36]][difficulty]);
        let quotient = int(...[[2, 10], [12, 39], [48, 248]][difficulty]);
        if (difficulty && divisor % 10 < 2) divisor += 2;
        if (difficulty && quotient % 10 < 2) quotient += 2;
        divisor = signed(divisor, config); quotient = signed(quotient, config);
        return binary("/", number(divisor * quotient), number(divisor));
      }
      function basicFractions(config, op) {
        const difficulty = level(config), max = [8, 19, 36][difficulty];
        const d1 = int(2, max);
        let d2 = difficulty ? int(2, max) : d1 * choose([1, 2]);
        if (difficulty && d2 === d1) d2 = d1 === max ? d1 - 1 : d1 + 1;
        const n1 = signed(int(1, difficulty ? max + 4 : d1 - 1), config);
        const n2 = signed(int(1, difficulty ? max + 4 : d2 - 1), config);
        let a = fraction(n1, d1), b = fraction(n2, d2);
        if (!config.negative && op === "-" && numbers.compare(numbers.rational(n1, d1), numbers.rational(n2, d2)) < 0) [a, b] = [b, a];
        let result = binary(op, a, b);
        if (difficulty === 2) {
          // Expert tasks genuinely add a step, including mixed whole/fraction arithmetic.
          result = binary(choose(["+", "*"]), group(result), number(signed(int(2, 9), config)));
        }
        return result;
      }
      function basicLetters(config, op) {
        const difficulty = level(config), letter = choose(["x", "a", "b"]);
        let a = coefficient(config), b = coefficient(config);
        if (!config.negative && op === "-" && numbers.compare(algebra.scalar(expressions.evaluate(a)), algebra.scalar(expressions.evaluate(b))) < 0) [a, b] = [b, a];
        let result;
        if (op === "+" || op === "-") result = binary(op, term(a, letter), term(b, letter));
        else if (op === "*") result = binary("*", a, difficulty ? group(binary("+", term(b, letter), coefficient(config))) : term(b, letter));
        else {
          const divisor = int(2, [5, 9, 16][difficulty]);
          const dividend = config.mode === "fraction" ? term(a, letter) : binary("*", number(divisor), term(a, letter));
          result = binary("/", difficulty ? group(binary("+", dividend, number(divisor * int(1, 9)))) : dividend, number(divisor));
        }
        if (difficulty && (op === "+" || op === "-")) result = binary("+", result, coefficient(config));
        if (difficulty === 2) {
          const other = letter === "x" ? "y" : letter === "a" ? "b" : "a";
          result = binary("+", result, term(coefficient(config), other));
        }
        return result;
      }
      function klapuIntegers(config) {
        const difficulty = level(config), a = int(3, [10, 25, 70][difficulty]), b = int(2, [8, 19, 48][difficulty]);
        const c = int(2, [6, 12, 19][difficulty]), k = int(2, 9);
        const sum = binary("+", number(signed(a, config)), number(signed(b, config)));
        if (!difficulty) return choose([
          binary("+", number(signed(a, config)), binary("*", number(signed(b, config)), number(c))),
          binary("*", group(sum), number(c)),
          binary("+", number(a), binary("/", number(b * c), number(c))),
          binary("-", number(a + b), binary("/", number(b * c), number(c)))
        ]);
        const quotient = binary("/", number((a + b) * c), group(binary("+", number(a), number(b))));
        if (difficulty === 1) return choose([
          binary("-", binary("*", group(sum), number(c)), number(config.negative ? a * c + b * c + k : k)),
          binary("+", quotient, binary("*", number(signed(k, config)), group(binary("+", number(a), number(b)))))
        ]);
        const product = binary("*", group(binary("+", number(signed(a, config)), number(b))), group(binary("-", number(c + k), number(k))));
        return choose([
          binary("-", product, number(config.negative ? a * b * c : k)),
          binary("+", product, quotient)
        ]);
      }
      function klapuFractions(config) {
        const difficulty = level(config), a = coefficient(config, true), b = coefficient(config, true), c = coefficient(config, true);
        const factor = config.numeric === "mixed" ? number(signed(int(2, 9), config)) : coefficient(config, true);
        const sum = group(binary("+", a, b));
        if (!difficulty) return choose([binary("*", sum, factor), binary("+", a, binary("/", b, factor))]);
        const product = binary("*", sum, factor);
        let result = choose(["+", "-"]) === "-" ? difference(product, c, config, true) : binary("+", product, c);
        if (difficulty === 2) result = binary("+", product, binary("/", c, coefficient(config, true)));
        // Every mixed task includes a whole number and a genuine fraction operand.
        if (config.numeric === "mixed" && !containsWhole(result)) result = binary("+", result, number(int(1, 9)));
        return result;
      }
      function klapuLetters(config) {
        const difficulty = level(config), letter = choose(["x", "a"]), other = letter === "x" ? "y" : "b";
        const first = group(binary("+", term(coefficient(config), letter), coefficient(config)));
        const factor = config.numeric === "fraction" ? coefficient(config, true) : number(signed(int(2, [5, 9, 16][difficulty]), config));
        let result = binary("*", factor, first);
        if (difficulty) {
          const nextTerm = term(coefficient(config), letter);
          result = choose(["+", "-"]) === "-" ? difference(result, nextTerm, config) : binary("+", result, nextTerm);
        }
        if (difficulty === 2) {
          const second = group(binary("+", term(coefficient(config), other), term(coefficient(config), letter)));
          // Two short bracket products retain the challenge without a long,
          // redundant multiply-then-divide chain on narrow phone screens.
          const multiplier = config.numeric === "integer" ? number(int(2, 9)) : coefficient(config, true);
          result = binary("+", binary("*", factor, first), binary("*", multiplier, second));
        }
        if (config.numeric === "mixed") result = binary("+", result, term(coefficient(config, true), difficulty === 2 ? other : letter));
        return result;
      }
      function containsWhole(node) {
        return node.kind === "number" || node.value && containsWhole(node.value) || node.left && containsWhole(node.left) || node.right && containsWhole(node.right);
      }
      function fingerprint(node) {
        if (node.kind === "number") return node.text;
        if (node.kind === "fraction") return node.n + "/" + node.d;
        if (node.kind === "variable") return node.name;
        if (node.kind === "group") return "(" + fingerprint(node.value) + ")";
        if (node.kind === "unary") return node.op + "(" + fingerprint(node.value) + ")";
        return "(" + fingerprint(node.left) + node.op + fingerprint(node.right) + ")";
      }
      function create(raw, recent = []) {
        const config = settings(raw), blocked = new Set(recent);
        let fallback = null;
        for (let attempt = 0; attempt < 160; attempt++) {
          const op = choose(operators);
          let ast;
          if (usesNumericChoice(config.mode)) ast = config.letters || config.mode === "terms" ? klapuLetters(config)
            : config.numeric === "integer" ? klapuIntegers(config) : klapuFractions(config);
          else ast = config.letters ? basicLetters(config, op) : config.mode === "fraction" ? basicFractions(config, op) : basicIntegers(config, op);
          let solution;
          try {
            if (!config.positive) ast = negativeOperands(ast);
            solution = expressions.evaluate(ast);
          } catch (_) { continue; }
          if (!config.negative && Array.from(solution.values()).some(value => value.n < 0n)) continue;
          if (!config.negative && !nonnegativeSteps(ast)) continue;
          const whole = config.mode === "integer" || usesNumericChoice(config.mode) && config.numeric === "integer";
          if (whole && Array.from(solution.values()).some(value => value.d !== 1n)) continue;
          const key = fingerprint(ast);
          const task = { ast, solution, key, settings: config, answer: algebra.format(solution), answerAST: algebra.toAST(solution) };
          fallback = task;
          if (!blocked.has(key)) return task;
        }
        // A bounded RNG with no entropy still yields a valid task instead of freezing.
        if (fallback) return fallback;
        throw new Error("Die Aufgabe konnte nicht erstellt werden. Starte die Übung bitte erneut.");
      }
      function negativeOperands(ast) {
        // A sign belongs to the complete number/fraction, never its denominator.
        if (ast.kind === "number" || ast.kind === "fraction") {
          const value = BigInt(ast.kind === "number" ? ast.text : ast.n);
          if (value === 0n) throw new RangeError("Negative Aufgaben benötigen Zahlen kleiner als null.");
          const field = ast.kind === "number" ? "text" : "n";
          return { kind: "unary", op: "-", value: { ...ast, [field]: String(value < 0n ? -value : value) } };
        }
        if (ast.kind === "unary" && ["number", "fraction"].includes(ast.value.kind)) return negativeOperands(ast.value);
        if (ast.kind === "variable") return ast;
        if (ast.value) return { ...ast, value: negativeOperands(ast.value) };
        return { ...ast, left: negativeOperands(ast.left), right: negativeOperands(ast.right) };
      }
      function nonnegativeSteps(ast) {
        if (ast.kind === "binary") {
          if (Array.from(expressions.evaluate(ast).values()).some(value => value.n < 0n)) return false;
          return nonnegativeSteps(ast.left) && nonnegativeSteps(ast.right);
        }
        return !ast.value || nonnegativeSteps(ast.value);
      }
      return Object.freeze({ settings, create, fingerprint });
    }
