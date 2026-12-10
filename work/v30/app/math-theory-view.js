    function createMathTheoryView(mathView) {
      function element(tag, text, className = "") {
        const item = document.createElement(tag); item.className = className;
        if (text !== undefined) item.textContent = text; return item;
      }
      function equation(left, right) {
        const line = element("div", undefined, "math-theory-line"), first = element("span"), second = element("span");
        mathView.expression(first, left); mathView.expression(second, right);
        line.append(first, element("span", "="), second); return line;
      }
      function render(topic, target) {
        target.replaceChildren(element("p", topic.introduction, "geometry-note"));
        const collapsible = topic.sections.length > 4;
        for (const [index, section] of topic.sections.entries()) {
          const article = element(collapsible ? "details" : "article", undefined, "geometry-panel math-theory-section");
          const heading = element("h2", section.title);
          if (collapsible) {
            const summary = element("summary"); summary.appendChild(heading); article.appendChild(summary); article.open = index === 0;
          } else article.appendChild(heading);
          article.append(element("p", section.rule, "math-theory-rule"), element("p", section.note));
          for (const sample of section.samples || []) {
            const box = element("div", undefined, "math-theory-example"), formula = element("span");
            mathView.expression(formula, sample.formula); box.append(element("p", sample.caption), formula); article.appendChild(box);
          }
          for (const example of section.examples) {
            const box = element("section", undefined, "math-theory-example"), steps = element("ol");
            box.appendChild(element("h3", example.title));
            if (example.condition) box.appendChild(element("p", "Bedingung: " + example.condition, "math-theory-condition"));
            for (const step of example.steps) {
              const row = element("li"); row.append(element("p", step.label), equation(step.left, step.right)); steps.appendChild(row);
            }
            box.appendChild(steps);
            const result = element("div", undefined, "math-theory-result"), formula = element("span");
            mathView.expression(formula, example.result); result.append(element("strong", "Ergebnis"), formula);
            if (example.unit) formula.appendChild(element("span", " " + example.unit));
            box.appendChild(result); article.appendChild(box);
          }
          article.append(element("h3", "Häufiger Fehler"), element("p", section.mistake)); target.appendChild(article);
        }
      }
      return Object.freeze({ render });
    }
