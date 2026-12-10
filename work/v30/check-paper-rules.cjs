"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "work/v30/app/paper-rules.js"), "utf8");
const answerSource = fs.readFileSync(path.join(root, "work/v30/app/answer-rules.js"), "utf8");
const context = vm.createContext(Object.create(null));
vm.runInContext(answerSource + "\n" + source, context);
const factory = vm.runInContext("createPaperRules", context);
const answerFactory = vm.runInContext("createAnswerRules", context);
const checker = answerFactory([{ entries: [{ english: "to notice sth." }, { english: "to throw away" }, { english: "to forbid sb. from doing sth." }] }]);
const rules = factory({ isAnswerCorrect: checker.isAnswerCorrect });
const plain = value => JSON.parse(JSON.stringify(value));
const cards = count => Array.from({ length: count }, (_, index) => ({ id: "stable-card-" + (index + 1), german: "Wort " + (index + 1), english: "answer" + (index + 1) }));
const answers = tasks => tasks.map(task => ({ number: task.number, text: task.english, confirmed: true }));
let checks = 0;
function check(name, action) { action(); checks++; console.log("PASS " + name); }
function rejectsReview(tasks, review, kind) {
  const result = rules.validateReview(tasks, review);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some(issue => issue.kind === kind), "Expected review issue " + kind);
  assert.throws(() => rules.evaluate(tasks, review), error => error.code === "paper-review-required");
}

check("Paper domain rules load independently; only the supplied existing answer checker is used", () => {
  assert.ok(!/\b(?:document|window|navigator|localStorage|fetch|Tesseract|LearnnovasOCR)\b/.test(source));
  assert.throws(() => factory({}), /Antwortprüfung/);
  let calls = 0;
  const provided = factory({ isAnswerCorrect(answer, expected) { calls++; return answer === expected; } });
  const tasks = provided.createRound(cards(2));
  const review = answers(tasks);
  review[0].confirmed = false;
  assert.throws(() => provided.evaluate(tasks, review), error => error.code === "paper-review-required");
  assert.equal(calls, 0, "Unconfirmed answers must never reach the checker");
  review[0].confirmed = true;
  assert.equal(provided.evaluate(tasks, review).correct, 2);
  assert.equal(calls, 2);
});

check("Round tasks snapshot the supplied selection and order, preserving stable IDs and edited vocabulary text", () => {
  const selected = cards(8).slice(3, 6).reverse();
  const tasks = rules.createRound(selected, 4);
  assert.deepEqual(plain(tasks.map(task => task.cardId)), ["stable-card-6", "stable-card-5", "stable-card-4"]);
  assert.deepEqual(plain(tasks.map(task => task.number)), [1, 2, 3]);
  assert.ok(Object.isFrozen(tasks) && tasks.every(Object.isFrozen));
  const previous = tasks[0].english;
  selected[0].english = "renamed later";
  selected.reverse();
  assert.equal(tasks[0].english, previous);
  assert.equal(tasks[0].cardId, "stable-card-6");
  assert.throws(() => { tasks[0].english = "altered"; }, TypeError);
});

check("A complete 30-answer sheet evaluates five actual mistakes with the existing checker", () => {
  const tasks = rules.createRound(cards(30));
  const mistakes = new Set([2, 7, 12, 21, 30]);
  const raw = tasks.map(task => task.number + ". " + (mistakes.has(task.number) ? "wrong" + task.number : task.english)).join("\n");
  const parsed = rules.parseNumberedAnswers(raw, tasks.length);
  assert.deepEqual(plain(parsed.issues), []);
  const result = rules.evaluate(tasks, parsed.suggestions.map(suggestion => ({ ...suggestion, confirmed: true })));
  assert.equal(result.total, 30);
  assert.equal(result.correct, 25);
  assert.equal(result.incorrect, 5);
  assert.equal(result.percentage, 83);
  assert.deepEqual(plain(result.cardIds), [...mistakes].map(number => "stable-card-" + number));
  assert.equal(result.rows[1].answer, "wrong2");
  assert.equal(result.rows[1].expected, "answer2");
});

check("Only literal explicit numbers are accepted; 1 and 7 stay separate, letter l/I are not repaired", () => {
  const parsed = rules.parseNumberedAnswers("1. first\n7) seventh\nl. accidental letter\nI: another letter\n2 third\n3 - fourth\n4: fifth\n5-sixth\n6. last", 7);
  assert.deepEqual(plain(parsed.suggestions.map(row => [row.number, row.text])), [[1,"first"],[7,"seventh"],[2,"third"],[3,"fourth"],[4,"fifth"],[5,"sixth"],[6,"last"]]);
  assert.equal(parsed.issues.filter(issue => issue.kind === "unnumbered").length, 2);
  assert.equal(parsed.issues.filter(issue => issue.kind === "missing").length, 0);
  assert.equal(parsed.issues[0].text, "l. accidental letter");
});

check("Missing numbers and wrapped/un-numbered lines stay visible and never shift later answers", () => {
  const parsed = rules.parseNumberedAnswers("1. apple\ncontinued text without a number\n3. pear\n5. plum", 5);
  assert.deepEqual(plain(parsed.suggestions.map(row => row.number)), [1,3,5]);
  assert.deepEqual(plain(parsed.issues.filter(issue => issue.kind === "missing").map(issue => issue.number)), [2,4]);
  assert.equal(parsed.issues.find(issue => issue.kind === "unnumbered").text, "continued text without a number");
  assert.equal(parsed.suggestions[1].text, "pear");
});

check("Multiple pages use explicit numbers; duplicates, including identical text, require manual resolution", () => {
  const merged = rules.mergeNumberedPages(["1. apple\n2. pear", "3. plum\n2. pear\n4. orange"], 4);
  assert.equal(merged.suggestions.length, 5);
  const duplicate = merged.issues.find(issue => issue.kind === "duplicate");
  assert.equal(duplicate.number, 2);
  assert.equal(duplicate.page, 2);
  assert.equal(duplicate.firstPage, 1);
  assert.equal(merged.issues.filter(issue => issue.kind === "missing").length, 0);
  rejectsReview(rules.createRound(cards(4)), merged.suggestions.map(row => ({ ...row, confirmed: true })), "duplicate");
  const repeatedPage = rules.mergeNumberedPages(["1. apple", "1. apple"], 1);
  assert.equal(repeatedPage.issues[0].kind, "duplicate");
  assert.equal(repeatedPage.suggestions.length, 2);
});

check("Reordered pages above 30 tasks do not renumber answers or report per-page missing rows", () => {
  const tasks = rules.createRound(cards(75));
  const pages = [tasks.slice(50), tasks.slice(0,25), tasks.slice(25,50)].map(page => page.map(task => task.number + ": " + task.english).join("\r\n"));
  const merged = rules.mergeNumberedPages(pages, tasks.length);
  assert.deepEqual(plain(merged.issues), []);
  assert.equal(merged.suggestions[0].number, 51);
  const reviewed = rules.validateReview(tasks, merged.suggestions.map(row => ({ ...row, confirmed: true })));
  assert.equal(reviewed.valid, true);
  assert.equal(reviewed.answers[0].number, 1);
  assert.equal(rules.evaluate(tasks, reviewed.answers).correct, 75);
});

check("Unknown, unsafe and malformed numbering is preserved as an issue, never silently assigned", () => {
  const parsed = rules.parseNumberedAnswers("0. zero\n8. too high\n99999999999999999999. unsafe\n-1. negative\n1\n1. known\n2: other", 2);
  assert.deepEqual(plain(parsed.suggestions.map(row => row.number)), [1,2]);
  assert.equal(parsed.issues.filter(issue => issue.kind === "unknown").length, 3);
  assert.equal(parsed.issues.filter(issue => issue.kind === "unnumbered").length, 2);
  assert.equal(parsed.issues.find(issue => issue.rawNumber === "99999999999999999999").text, "99999999999999999999. unsafe");
});

check("Review rejects missing, duplicated, unknown, string-valued and unconfirmed task numbers", () => {
  const tasks = rules.createRound(cards(3)), review = answers(tasks);
  rejectsReview(tasks, review.slice(0,2), "missing");
  rejectsReview(tasks, review.concat(review[0]), "duplicate");
  rejectsReview(tasks, review.concat({ number: 4, text: "extra", confirmed: true }), "unknown");
  rejectsReview(tasks, [{ ...review[0], number: "1" }, ...review.slice(1)], "unknown");
  rejectsReview(tasks, [{ ...review[0], confirmed: "true" }, ...review.slice(1)], "unconfirmed");
  rejectsReview(tasks, [{ ...review[0], confirmed: false }, ...review.slice(1)], "unconfirmed");
  rejectsReview(tasks, [null, ...review.slice(1)], "unknown");
});

check("Unrecognized empty OCR text is not a wrong answer until the user explicitly confirms a blank", () => {
  const tasks = rules.createRound(cards(1));
  const empty = rules.parseNumberedAnswers("1.", 1);
  assert.equal(empty.suggestions[0].text, "");
  rejectsReview(tasks, [{ number: 1, text: "", confirmed: true }], "blank");
  rejectsReview(tasks, [{ number: 1, text: "", confirmed: false, blank: true }], "unconfirmed");
  rejectsReview(tasks, [{ number: 1, text: "answer1", confirmed: true, blank: true }], "blank");
  rejectsReview(tasks, [{ number: 1, text: "", confirmed: true, blank: "true" }], "invalid");
  let calls = 0;
  const provided = factory({ isAnswerCorrect() { calls++; return true; } });
  const result = provided.evaluate(tasks, [{ number: 1, text: "", confirmed: true, blank: true }]);
  assert.equal(result.incorrect, 1);
  assert.equal(calls, 0, "Explicitly confirmed blank answers are always wrong");
});

check("Actual wrong spellings and punctuation survive parsing and review; no expected-answer fuzzy repair", () => {
  const tasks = rules.createRound([{ id: "notice", german: "bemerken", english: "to notice sth." }, { id: "throw", german: "wegwerfen", english: "to throw away" }]);
  const parsed = rules.parseNumberedAnswers("1. notlce\n2. to throw-away", 2);
  assert.equal(parsed.suggestions[0].text, "notlce");
  assert.equal(parsed.suggestions[1].text, "to throw-away");
  const result = rules.evaluate(tasks, parsed.suggestions.map(row => ({ ...row, confirmed: true })));
  assert.equal(result.rows[0].answer, "notlce");
  assert.equal(result.rows[0].correct, false);
  assert.equal(result.rows[1].correct, checker.isAnswerCorrect("to throw-away", "to throw away"));
  assert.deepEqual(plain(result.cardIds), ["notice"]);
  assert.equal(rules.evaluate(tasks, [{ number:1, text:"notice", confirmed:true },{ number:2, text:"throw away", confirmed:true }]).correct, 2);
});

check("Repeated error rounds contain only the previous round's exact wrong IDs, never the original unit", () => {
  const first = rules.createRound(cards(30));
  const firstAnswers = answers(first);
  [2,7,12,21,30].forEach(number => { firstAnswers[number - 1].text = "incorrect"; });
  const firstResult = rules.evaluate(first, firstAnswers);
  const second = rules.createRound(firstResult.wrongCards, 2);
  assert.deepEqual(plain(second.map(task => task.cardId)), [2,7,12,21,30].map(number => "stable-card-" + number));
  assert.deepEqual(plain(second.map(task => task.number)), [1,2,3,4,5]);
  const secondAnswers = answers(second);
  secondAnswers[1].text = "still incorrect";
  const secondResult = rules.evaluate(second, secondAnswers);
  const third = rules.createRound(secondResult.wrongCards, 3);
  assert.deepEqual(plain(third.map(task => task.cardId)), ["stable-card-7"]);
  assert.equal(rules.evaluate(third, answers(third)).incorrect, 0);
  assert.equal(first.length, 30);
  assert.equal(second.length, 5);
});

check("Validated answer rows and results are independent copies, without modifying review data", () => {
  const tasks = rules.createRound(cards(2)), review = answers(tasks).reverse();
  review[0].text = " answer2 ";
  const original = JSON.stringify(review);
  const checked = rules.validateReview(tasks, review);
  assert.equal(checked.valid, true);
  assert.equal(checked.answers[1].text, " answer2 ");
  checked.answers[1].text = "changed copy";
  assert.equal(JSON.stringify(review), original);
  const result = rules.evaluate(tasks, review);
  result.rows[0].expected = "altered result";
  assert.equal(tasks[0].english, "answer1");
  assert.equal(JSON.stringify(review), original);
});

check("Untrusted task snapshots and oversized input are rejected without truncation or data changes", () => {
  assert.throws(() => rules.createRound([]), /Anzahl/);
  assert.throws(() => rules.createRound(cards(1), 0), /Rundennummer/);
  assert.throws(() => rules.createRound([cards(1)[0], cards(1)[0]]), /mehrfach/);
  assert.throws(() => rules.createRound([{ id: "x", german: "word", english: "" }]), /Englische/);
  const tasks = rules.createRound(cards(2));
  rejectsReview([{ ...tasks[0], number: 2 }, tasks[1]], answers(tasks), "tasks");
  rejectsReview(tasks, [{ number: 1, text: "x".repeat(rules.limits.answer + 1), confirmed: true }, answers(tasks)[1]], "invalid");
  assert.throws(() => rules.parseNumberedAnswers("x".repeat(rules.limits.rawText + 1), 1), /Text/);
  assert.throws(() => rules.parseNumberedAnswers(null, 1), /Text/);
  assert.throws(() => rules.parseNumberedAnswers("1. okay", 0), /Anzahl/);
  assert.throws(() => rules.mergeNumberedPages([], 1), /Textseiten/);
  assert.throws(() => rules.mergeNumberedPages(Array(rules.limits.pages + 1).fill(""), 1), /Textseiten/);
  assert.throws(() => rules.mergeNumberedPages(["x".repeat(1000001), "x".repeat(1000000)], 1), /zusammen/);
  const long = rules.createRound(cards(3432));
  assert.equal(long[3431].number, 3432);
  assert.equal(rules.evaluate(long, answers(long)).correct, 3432);
});

check("OCR HTML-looking content remains plain answer text and cannot execute code", () => {
  const raw = '1. <script>globalThis.changed=true</script>\n2. <img src=x onerror="throw Error(1)">';
  const parsed = rules.parseNumberedAnswers(raw, 2);
  assert.equal(parsed.suggestions[0].text, "<script>globalThis.changed=true</script>");
  assert.equal(vm.runInContext("typeof changed", context), "undefined");
  assert.equal(rules.evaluate(rules.createRound(cards(2)), parsed.suggestions.map(row => ({ ...row, confirmed: true }))).incorrect, 2);
});

console.log("PASS: " + checks + " paper-rule checks; no browser data, photo uploads, or network dependencies.");
