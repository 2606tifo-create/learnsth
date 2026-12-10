    function createMathView() {
      const get = id => document.getElementById(id);
      const modes = { integer: "Normale Zahlen", fraction: "Brüche", klapustri: "KlaPuStri", terms: "Terme" };
      const difficulties = { easy: "Leicht", hard: "Schwer", expert: "Sehr schwer" };
      const types = { integer: "Nur normale Zahlen", fraction: "Nur Brüche", mixed: "Zahlen und Brüche" };
      const signs = { "+": "+", "-": "−", "*": "×", "/": "÷" };
      function mathElement(tag, text) {
        const element = document.createElementNS("http://www.w3.org/1998/Math/MathML", tag);
        if (text !== undefined) element.textContent = text;
        return element;
      }
      function renderNode(node) {
        if (node.kind === "number") return mathElement("mn", node.text);
        if (node.kind === "variable") return mathElement("mi", node.name);
        if (node.kind === "relation") { const row = mathElement("mrow"); row.append(renderNode(node.left), mathElement("mo", node.op), renderNode(node.right)); return row; }
        if (node.kind === "quotient") { const fraction = mathElement("mfrac"); fraction.append(renderNode(node.numerator), renderNode(node.denominator)); return fraction; }
        if (node.kind === "sqrt") { const root = mathElement("msqrt"); root.appendChild(renderNode(node.value)); return root; }
        if (node.kind === "fraction") {
          const result = mathElement("mfrac"); result.append(mathElement("mn", node.n), mathElement("mn", node.d)); return result;
        }
        const row = mathElement("mrow");
        if (node.kind === "group") row.append(mathElement("mo", "("), renderNode(node.value), mathElement("mo", ")"));
        else if (node.kind === "unary") row.append(mathElement("mo", node.op === "-" ? "−" : "+"), renderNode(node.value));
        else if (node.kind === "power") {
          const power = mathElement("msup"); power.append(renderNode(node.value), mathElement("mn", String(node.exponent))); return power;
        } else {
          // Parenthesize every lower-precedence child, including right-hand division/subtraction.
          const rank = item => item.kind === "binary" ? ("+-".includes(item.op) ? 1 : 2) : 3;
          function child(item, right) {
            const needsGroup = rank(item) < rank(node) || right && rank(item) === rank(node) && ["-", "/"].includes(node.op)
              || item.kind === "unary" && ["*", "/", "-"].includes(node.op);
            return renderNode(needsGroup ? { kind: "group", value: item } : item);
          }
          const implicit = node.op === "*" && !node.explicitMultiplication && (node.right.kind === "variable" || node.right.kind === "group");
          row.append(child(node.left, false), mathElement("mo", implicit ? "\u2062" : signs[node.op]), child(node.right, true));
        }
        return row;
      }
      function plain(node) {
        if (node.kind === "number") return node.text;
        if (node.kind === "variable") return node.name;
        if (node.kind === "relation") return plain(node.left) + (node.op === "=" ? " gleich " : node.op === "≈" ? " ungefähr gleich " : " ungleich ") + plain(node.right);
        if (node.kind === "quotient") return "Bruch mit Zähler " + plain(node.numerator) + " und Nenner " + plain(node.denominator);
        if (node.kind === "sqrt") return "Quadratwurzel aus " + plain(node.value);
        if (node.kind === "fraction") return node.n + " durch " + node.d;
        if (node.kind === "group") return "Klammer auf " + plain(node.value) + " Klammer zu";
        if (node.kind === "unary") return (node.op === "-" ? "minus " : "plus ") + plain(node.value);
        if (node.kind === "power") return plain(node.value) + " hoch " + node.exponent;
        return plain(node.left) + " " + ({ "+": "plus", "-": "minus", "*": "mal", "/": "geteilt durch" })[node.op] + " " + plain(node.right);
      }
      function expression(target, node, question = false) {
        const math = mathElement("math"); math.setAttribute("display", "inline"); math.setAttribute("aria-label", plain(node) + (question ? " gleich Fragezeichen" : ""));
        const row = mathElement("mrow"); row.append(renderNode(node));
        if (question) row.append(mathElement("mo", "="), mathElement("mo", "?"));
        math.append(row); target.replaceChildren(math);
        target._mathDisplay = { node, question };
        fitExpression(target);
      }
      function fitExpression(target) {
        const math = target.querySelector("math"), display = target._mathDisplay;
        if (!math || !display || !target.clientWidth) return;
        const available = target.clientWidth - 4;
        math.style.fontSize = "28px";
        const width = math.getBoundingClientRect().width;
        if (width <= available) return;
        const size = Math.max(18, Math.floor(28 * available / width));
        math.style.fontSize = size + "px";
        if (math.getBoundingClientRect().width <= available) return;
        // Wrap only at top-level addition/subtraction, preserving every group
        // and sign. This is display layout, never an algebraic transformation.
        const parts = [];
        function split(node, sign = "") {
          if (node.kind === "binary" && ["+", "-"].includes(node.op)) {
            split(node.left, sign);
            const right = node.op === "-" && node.right.kind === "binary" && ["+", "-"].includes(node.right.op)
              ? { kind: "group", value: node.right } : node.right;
            parts.push({ sign: signs[node.op], node: right });
          } else parts.push({ sign, node });
        }
        split(display.node);
        if (parts.length === 1 && display.node.kind === "binary") {
          const node = display.node;
          const grouped = (child, right) => child.kind === "binary" && (["+", "-"].includes(child.op) || right && node.op === "/")
            || child.kind === "unary" ? { kind: "group", value: child } : child;
          parts.splice(0, 1, { sign: "", node: grouped(node.left, false) }, { sign: signs[node.op], node: grouped(node.right, true) });
        }
        if (parts.length > 1) {
          const table = mathElement("mtable"); table.setAttribute("columnalign", "left"); table.setAttribute("rowspacing", "0.12em");
          parts.forEach((part, index) => {
            const row = mathElement("mtr"), cell = mathElement("mtd");
            if (part.sign) cell.append(mathElement("mo", part.sign));
            cell.append(renderNode(part.node));
            if (display.question && index === parts.length - 1) cell.append(mathElement("mo", "="), mathElement("mo", "?"));
            row.append(cell); table.append(row);
          });
          math.replaceChildren(table);
        }
        const wrappedWidth = math.getBoundingClientRect().width;
        if (wrappedWidth > available) math.style.fontSize = Math.max(16, Math.floor(size * available / wrappedWidth)) + "px";
      }
      function description(config) {
        const options = [modes[config.mode], config.negative ? config.positive ? "Plus- und negative Zahlen" : "Negative Zahlen" : "Pluszahlen", config.mode === "terms" || config.letters ? "Mit Buchstaben" : "Ohne Buchstaben"];
        if (["klapustri", "terms"].includes(config.mode)) options.push(types[config.numeric]);
        return options.join(" · ");
      }
      function settings(config) {
        get("mathSettingsMode").textContent = modes[config.mode];
        get("mathPositive").checked = config.positive;
        get("mathNegative").checked = config.negative;
        const terms = config.mode === "terms", letters = get("mathLetters");
        letters.checked = terms || config.letters;
        letters.disabled = terms;
        letters.closest("label").hidden = terms;
        signChoice();
        get("mathNumericOptions").hidden = !terms && config.mode !== "klapustri";
        get("mathNumericOptions").querySelectorAll("input").forEach(input => { input.checked = input.value === config.numeric; });
        get("mathDifficultySummary").textContent = description(config);
      }
      function signChoice() {
        const valid = get("mathPositive").checked || get("mathNegative").checked;
        get("mathContinueButton").disabled = !valid;
        get("mathSignsError").hidden = valid;
        return valid;
      }
      function practice(session) {
        get("mathPracticeCaption").textContent = modes[session.settings.mode] + " · " + difficulties[session.settings.difficulty];
        get("mathTaskNumber").textContent = "Aufgabe " + (session.correct + session.incorrect + (session.feedback ? 0 : 1));
        get("mathSessionScore").textContent = session.correct + " richtig · " + session.incorrect + " falsch";
        const answer = get("mathAnswer"); answer.value = session.draft;
        answer.setAttribute("inputmode", session.settings.letters || session.settings.negative || session.settings.mode !== "integer" ? "text" : "numeric");
        answer.setAttribute("placeholder", session.settings.letters ? "z. B. 3x + 2" : session.settings.mode === "integer" ? "Dein Ergebnis" : "z. B. 3/4");
        // The controller protects checked drafts without closing phone keyboards.
        answer.readOnly = false;
        answer.classList.toggle("is-correct", session.feedback === "correct");
        answer.setAttribute("aria-invalid", String(session.feedback === "incorrect"));
        get("mathCheckButton").textContent = session.feedback ? "Nächste Aufgabe →" : "Antwort prüfen";
        get("mathSymbolKeys").hidden = Boolean(session.feedback);
        get("mathLetterKeys").hidden = !session.settings.letters;
        get("mathSolution").hidden = session.feedback !== "incorrect";
        get("mathFeedback").className = "math-feedback" + (session.feedback ? " is-" + session.feedback : "");
        renderAnswerVerdict(get("mathFeedback"), session.feedback);
        expression(get("mathTaskExpression"), session.task.ast, true);
        if (session.feedback === "incorrect") expression(get("mathSolution"), session.task.answerAST);
      }
      function invalid(message) {
        get("mathFeedback").className = "math-feedback is-invalid";
        get("mathFeedback").textContent = message;
        get("mathAnswer").setAttribute("aria-invalid", "true");
      }
      function finish(session) {
        const total = session.correct + session.incorrect;
        get("mathFinishDescription").textContent = description(session.settings) + " · " + difficulties[session.settings.difficulty];
        get("mathFinishTotal").textContent = String(total); get("mathFinishCorrect").textContent = String(session.correct);
        get("mathFinishIncorrect").textContent = String(session.incorrect);
        get("mathFinishRate").textContent = total ? Math.round(session.correct / total * 100) + " %" : "–";
      }
      function viewport() {
        const active = currentScreen === mathPracticeScreen, viewport = window.visualViewport;
        const compact = mathScreens.includes(currentScreen) && currentScreen !== mathTasksScreen;
        const setup = [mathScreen, mathModeScreen, mathSettingsScreen].includes(currentScreen);
        const height = viewport ? viewport.height : window.innerHeight;
        const width = viewport ? viewport.width : window.innerWidth;
        const root = document.documentElement;
        document.body.classList.toggle("math-practice-active", active);
        document.body.classList.toggle("math-compact-active", compact);
        document.body.classList.toggle("math-setup-active", setup);
        document.body.classList.toggle("math-setup-short", setup && height < 480);
        document.body.classList.toggle("math-setup-landscape", setup && width >= 480 && height < 400);
        if (compact && viewport) root.style.setProperty("--math-viewport-height", viewport.height + "px");
        else root.style.removeProperty("--math-viewport-height");
        root.style.setProperty("--math-viewport-top", compact && viewport ? (viewport.offsetTop || 0) + "px" : "0px");
        document.body.classList.toggle("math-keyboard-active", active && Boolean(viewport && viewport.height < 500));
        document.body.classList.toggle("math-short-viewport", active && Boolean(viewport && viewport.height < 360));
        document.body.classList.toggle("math-zoomed", compact && Boolean(viewport && viewport.scale > 1));
        if (active) ["mathTaskExpression", "mathSolution"].forEach(id => {
          const target = get(id), saved = target._mathDisplay;
          if (saved && !target.hidden) expression(target, saved.node, saved.question);
        });
      }
      function screenChanged(screen) {
        if (screen !== mathPracticeScreen) get("mathAnswer").blur();
        viewport();
      }
      return Object.freeze({ settings, signChoice, practice, invalid, finish, expression, screenChanged, viewport });
    }
