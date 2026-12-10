    // Numbered paper answers are suggestions until the user confirms every row.
    // This factory has no photo, browser, storage or navigation dependencies.
    function createPaperRules(options) {
      if (!options || typeof options.isAnswerCorrect !== "function") {
        throw new TypeError("Die vorhandene Antwortprüfung fehlt.");
      }
      const isAnswerCorrect = options.isAnswerCorrect;
      const limits = Object.freeze({ tasks: 10000, pages: 100, rawText: 2000000, answer: 2000, id: 200 });

      function count(value, maximum, label) {
        if (!Number.isSafeInteger(value) || value < 1 || value > maximum) {
          throw new RangeError(label + " muss zwischen 1 und " + maximum + " liegen.");
        }
        return value;
      }

      function text(value, maximum, label, allowBlank) {
        if (typeof value !== "string" || value.length > maximum || (!allowBlank && !value.trim())) {
          throw new TypeError(label + " ist leer, ungültig oder zu lang.");
        }
        return value;
      }

      function createRound(cards, roundNumber = 1) {
        count(roundNumber, limits.tasks, "Rundennummer");
        if (!Array.isArray(cards)) throw new TypeError("Die Vokabelauswahl ist ungültig.");
        count(cards.length, limits.tasks, "Anzahl der Aufgaben");
        const ids = new Set();
        const tasks = cards.map(function (card, index) {
          if (!card || typeof card !== "object") throw new TypeError("Eine Vokabel ist ungültig.");
          const cardId = text(card.id, limits.id, "Vokabelkennung", false);
          if (ids.has(cardId)) throw new TypeError("Eine Vokabelkennung kommt mehrfach vor.");
          ids.add(cardId);
          return Object.freeze({ number: index + 1, cardId: cardId,
            german: text(card.german, limits.answer, "Deutsche Vokabel", false),
            english: text(card.english, limits.answer, "Englische Vokabel", false) });
        });
        // Every round numbers only the supplied selection, in its supplied order.
        return Object.freeze(tasks);
      }

      function checkedTasks(tasks) {
        if (!Array.isArray(tasks)) throw new TypeError("Der Aufgabenstand ist ungültig.");
        count(tasks.length, limits.tasks, "Anzahl der Aufgaben");
        const ids = new Set();
        return tasks.map(function (task, index) {
          if (!task || typeof task !== "object" || task.number !== index + 1) {
            throw new TypeError("Die Aufgabennummern müssen eindeutig von 1 an aufeinander folgen.");
          }
          const cardId = text(task.cardId, limits.id, "Vokabelkennung", false);
          if (ids.has(cardId)) throw new TypeError("Eine Vokabelkennung kommt mehrfach vor.");
          ids.add(cardId);
          return { number: task.number, cardId: cardId,
            german: text(task.german, limits.answer, "Deutsche Vokabel", false),
            english: text(task.english, limits.answer, "Englische Vokabel", false) };
        });
      }

      function mergeNumberedPages(rawTexts, maxNumber) {
        count(maxNumber, limits.tasks, "Anzahl der Aufgaben");
        if (!Array.isArray(rawTexts) || !rawTexts.length || rawTexts.length > limits.pages) {
          throw new TypeError("Bitte 1 bis " + limits.pages + " Textseiten übergeben.");
        }
        let totalLength = 0;
        rawTexts.forEach(function (rawText) {
          text(rawText, limits.rawText, "Erkannter Text", true);
          totalLength += rawText.length;
        });
        if (totalLength > limits.rawText) throw new RangeError("Die erkannten Textseiten sind zusammen zu lang.");
        const suggestions = [], issues = [], first = new Map();
        rawTexts.forEach(function (rawText, pageIndex) {
          rawText.split(/\r\n?|\n/).forEach(function (sourceLine, lineIndex) {
            const source = sourceLine.trim();
            if (!source) return;
            const position = { page: pageIndex + 1, line: lineIndex + 1 };
            // Literal decimal numbers only: never infer numbers from row order,
            // letter I/l, expected vocabulary, fuzzy spelling or a previous page.
            const match = /^([0-9]+)(?:\s*[.):\-]\s*|\s+)(.*)$/.exec(source);
            if (!match) {
              issues.push({ kind: "unnumbered", text: source, page: position.page, line: position.line });
              return;
            }
            const number = Number(match[1]), answer = match[2].trim();
            if (!Number.isSafeInteger(number) || number < 1 || number > maxNumber) {
              issues.push({ kind: "unknown", number: Number.isSafeInteger(number) ? number : undefined,
                rawNumber: match[1], text: source, page: position.page, line: position.line });
              return;
            }
            const suggestion = { number: number, text: answer, page: position.page, line: position.line };
            suggestions.push(suggestion);
            if (first.has(number)) {
              const original = first.get(number);
              issues.push({ kind: "duplicate", number: number, text: answer,
                page: position.page, line: position.line, firstPage: original.page, firstLine: original.line });
            } else first.set(number, suggestion);
          });
        });
        for (let number = 1; number <= maxNumber; number += 1) {
          if (!first.has(number)) issues.push({ kind: "missing", number: number });
        }
        return { suggestions: suggestions, issues: issues };
      }

      function parseNumberedAnswers(rawText, maxNumber) {
        return mergeNumberedPages([rawText], maxNumber);
      }

      function validateReview(tasks, answers) {
        let snapshot;
        try { snapshot = checkedTasks(tasks); }
        catch (error) { return { valid: false, issues: [{ kind: "tasks", message: error.message }], answers: [] }; }
        if (!Array.isArray(answers) || answers.length > limits.tasks * 2) {
          return { valid: false, issues: [{ kind: "invalid", message: "Die kontrollierten Antworten sind ungültig." }], answers: [] };
        }
        const issues = [], rows = new Map();
        answers.forEach(function (answer, index) {
          if (!answer || typeof answer !== "object" || !Number.isSafeInteger(answer.number)
            || answer.number < 1 || answer.number > snapshot.length) {
            issues.push({ kind: "unknown", index: index, number: answer && answer.number });
            return;
          }
          const number = answer.number;
          if (rows.has(number)) issues.push({ kind: "duplicate", number: number, index: index });
          else rows.set(number, answer);
          if (typeof answer.text !== "string" || answer.text.length > limits.answer) {
            issues.push({ kind: "invalid", number: number, index: index, message: "Die Antwort ist ungültig oder zu lang." });
          }
          if (answer.confirmed !== true) issues.push({ kind: "unconfirmed", number: number, index: index });
          if (answer.blank !== undefined && typeof answer.blank !== "boolean") {
            issues.push({ kind: "invalid", number: number, index: index, message: "Die Kennzeichnung einer leeren Antwort ist ungültig." });
          }
          if (typeof answer.text === "string") {
            if (!answer.text.trim() && answer.blank !== true) issues.push({ kind: "blank", number: number, index: index });
            if (answer.text.trim() && answer.blank === true) issues.push({ kind: "blank", number: number, index: index });
          }
        });
        snapshot.forEach(function (task) {
          if (!rows.has(task.number)) issues.push({ kind: "missing", number: task.number });
        });
        if (issues.length) return { valid: false, issues: issues, answers: [] };
        return { valid: true, issues: [], answers: snapshot.map(function (task) {
          const answer = rows.get(task.number);
          return { number: task.number, text: answer.text, confirmed: true, blank: answer.blank === true };
        }) };
      }

      function evaluate(tasks, answers) {
        const review = validateReview(tasks, answers);
        if (!review.valid) {
          const error = new Error("Bitte zuerst alle Aufgabennummern und Antworten vollständig kontrollieren und bestätigen.");
          error.code = "paper-review-required";
          error.issues = review.issues;
          throw error;
        }
        const snapshot = checkedTasks(tasks);
        const rows = snapshot.map(function (task, index) {
          const answer = review.answers[index];
          return { number: task.number, cardId: task.cardId, german: task.german,
            answer: answer.text, expected: task.english,
            correct: answer.blank ? false : Boolean(isAnswerCorrect(answer.text, task.english)) };
        });
        const wrongCards = snapshot.filter(function (task, index) { return !rows[index].correct; })
          .map(function (task) { return { id: task.cardId, german: task.german, english: task.english }; });
        const correct = rows.length - wrongCards.length;
        return { total: rows.length, correct: correct, incorrect: wrongCards.length,
          percentage: Math.round(correct * 100 / rows.length), rows: rows,
          wrongCards: wrongCards, cardIds: wrongCards.map(function (card) { return card.id; }) };
      }

      return Object.freeze({ createRound: createRound, parseNumberedAnswers: parseNumberedAnswers,
        mergeNumberedPages: mergeNumberedPages, validateReview: validateReview, evaluate: evaluate, limits: limits });
    }
