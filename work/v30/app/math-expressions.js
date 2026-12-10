    // Whitelisted recursive-descent grammar. Inputs are never executed as code.
    function createMathExpressions(numbers, algebra) {
      function tokenize(input) {
        if (typeof input !== "string" || !input.trim()) throw new Error("Gib zuerst deine Antwort ein.");
        if (input.length > 240) throw new Error("Deine Antwort darf höchstens 240 Zeichen enthalten.");
        const text = input.replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/");
        const tokens = [];
        for (let index = 0; index < text.length;) {
          if (/\s/.test(text[index])) { index++; continue; }
          const numeric = text.slice(index).match(/^\d+(?:[.,]\d+)?/);
          if (numeric) { tokens.push({ type: "number", text: numeric[0] }); index += numeric[0].length; }
          else if (/[xyab]/.test(text[index])) { tokens.push({ type: "variable", text: text[index++] }); }
          else if ("+-*/()^".includes(text[index])) { tokens.push({ type: text[index], text: text[index++] }); }
          else throw new Error("Verwende Zahlen, x, y, a, b und die Zeichen + − * / ( ) oder ^.");
          if (tokens.length > 120) throw new Error("Dieser Ausdruck hat zu viele Rechenschritte.");
        }
        tokens.push({ type: "end" }); return tokens;
      }
      function parse(input) {
        const tokens = tokenize(input); let position = 0, depth = 0;
        const peek = () => tokens[position];
        const take = type => { if (peek().type !== type) return false; position++; return true; };
        const binary = (op, left, right) => ({ kind: "binary", op, left, right });
        function primary() {
          const token = peek();
          if (take("number")) { numbers.decimal(token.text); return { kind: "number", text: token.text }; }
          if (take("variable")) return { kind: "variable", name: token.text };
          if (take("(")) {
            if (++depth > 16) throw new Error("Verwende höchstens 16 verschachtelte Klammern.");
            const value = sum();
            if (!take(")")) throw new Error("Eine schließende Klammer fehlt.");
            depth--; return { kind: "group", value };
          }
          throw new Error("Hier fehlt eine Zahl, ein Buchstabe oder eine öffnende Klammer.");
        }
        function exponent() {
          const value = primary();
          if (!take("^")) return value;
          const token = peek();
          if (token.type !== "number" || !/^[0-4]$/.test(token.text))
            throw new Error("Erlaubt sind nur ganze Hochzahlen von 0 bis 4.");
          position++; return { kind: "power", value, exponent: Number(token.text) };
        }
        function unary() {
          if (take("+")) return { kind: "unary", op: "+", value: unary() };
          if (take("-")) return { kind: "unary", op: "-", value: unary() };
          return exponent();
        }
        function product() {
          let value = unary();
          while (true) {
            if (take("*")) value = binary("*", value, unary());
            else if (take("/")) value = binary("/", value, unary());
            else if (["variable", "("].includes(peek().type)) value = binary("*", value, unary());
            else break;
          }
          return value;
        }
        function sum() {
          let value = product();
          while (["+", "-"].includes(peek().type)) { const op = peek().type; position++; value = binary(op, value, product()); }
          return value;
        }
        const result = sum();
        if (peek().type !== "end") throw new Error("Prüfe die Rechenzeichen und Klammern deiner Antwort.");
        return result;
      }
      function evaluate(ast) {
        let count = 0;
        function visit(node, depth = 0) {
          if (++count > 240 || depth > 64) throw new Error("Dieser Ausdruck ist zu umfangreich.");
          if (node.kind === "number") return algebra.constant(numbers.decimal(node.text));
          if (node.kind === "fraction") return algebra.constant(numbers.rational(node.n, node.d));
          if (node.kind === "variable") return algebra.variable(node.name);
          if (node.kind === "group") return visit(node.value, depth + 1);
          if (node.kind === "unary") { const value = visit(node.value, depth + 1); return node.op === "-" ? algebra.negate(value) : value; }
          if (node.kind === "power") return algebra.power(visit(node.value, depth + 1), node.exponent);
          if (node.kind !== "binary") throw new Error("Dieser Ausdruck wird nicht unterstützt.");
          const left = visit(node.left, depth + 1), right = visit(node.right, depth + 1);
          const operations = { "+": algebra.add, "-": algebra.subtract, "*": algebra.multiply, "/": algebra.divide };
          if (!operations[node.op]) throw new Error("Dieses Rechenzeichen wird nicht unterstützt.");
          return operations[node.op](left, right);
        }
        return visit(ast);
      }
      function check(input, expected, letters = true) {
        try {
          const ast = parse(input);
          if (!letters && tokenize(input).some(token => token.type === "variable"))
            throw new Error("Bei dieser Aufgabe brauchst du nur Zahlen und Rechenzeichen.");
          return { status: algebra.equal(evaluate(ast), expected) ? "correct" : "incorrect", message: "" };
        } catch (error) { return { status: "invalid", message: error.message }; }
      }
      return Object.freeze({ parse, evaluate, check });
    }
