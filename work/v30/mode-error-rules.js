(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasModeErrorRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const modes = new Set(["cards", "write", "paper"]);
  const scopes = new Set(["mode", "all", "legacy"]);
  const allowed = new Set(["mode", "sourceId", "sourceName", "scope", "target", "targets", "sessionId", "targetsCaptured"]);
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const text = (value, maximum) => typeof value === "string" && value.length > 0 && value.length <= maximum;
  const sameWord = (a, b) => a && b && a.english === b.english && a.german === b.german;
  const keyFor = (cardId, mode, sourceId) => JSON.stringify([cardId, mode, sourceId]);
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

  // New metadata is optional for old events, but an explicitly supplied context
  // must be valid. It is copied into the same durable rating, never another key.
  function validateContext(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)
      || Object.keys(value).some(key => !allowed.has(key)) || !modes.has(value.mode)
      || !text(value.sourceId, 400)) throw new Error("Invalid rating error context.");
    const scope = value.scope === undefined ? "mode" : value.scope;
    const target = value.target === undefined ? 2 : value.target;
    const sourceName = value.sourceName === undefined ? null : value.sourceName;
    const sessionId = value.sessionId === undefined ? null : value.sessionId;
    const targets = value.targets === undefined ? [] : value.targets;
    if (!scopes.has(scope) || !Number.isSafeInteger(target) || target < 1 || target > 10
      || (sourceName !== null && !text(sourceName, 300))
      || (sessionId !== null && !text(sessionId, 300))
      || (value.targetsCaptured !== undefined && typeof value.targetsCaptured !== "boolean")
      || !Array.isArray(targets) || targets.length > 10000
      || targets.some(id => !text(id, 1000)) || new Set(targets).size !== targets.length) {
      throw new Error("Invalid rating error context.");
    }
    const context = { mode: value.mode, sourceId: value.sourceId, sourceName, scope, target, targets: targets.slice(), sessionId };
    if (value.targetsCaptured !== undefined) context.targetsCaptured = value.targetsCaptured;
    return context;
  }

  function oldStreak(record, target) {
    if (count(record.correctSessionStreak)) return Math.min(target, record.correctSessionStreak);
    if (!record.lastCorrect || !record.correct) return 0;
    if (!record.incorrect && !record.lastSessionHadError) return Math.min(target, record.correct);
    return record.lastSessionHadError === false ? 1 : 0;
  }

  // The projection has no storage/browser state. Baseline words must already
  // include legacy Undo adjustments; events must be ordered and exclude Undo.
  // A new failure changes the episode identifier, protecting stale target IDs.
  function project({ words = [], events = [], successTarget = 2 } = {}) {
    const legacyTarget = successTarget;
    if (!Number.isSafeInteger(legacyTarget) || legacyTarget < 1 || legacyTarget > 10
      || !Array.isArray(words) || !Array.isArray(events)) throw new Error("Invalid error projection.");
    const records = new Map(), byId = new Map();
    function put(record) {
      const key = keyFor(record.cardId, record.mode, record.sourceId);
      const previous = records.get(key);
      if (previous) byId.delete(previous.id);
      records.set(key, record);
      byId.set(record.id, record);
    }
    function reduce(record) {
      if (!record || !record.open) return;
      record.remaining = Math.max(0, record.remaining - 1);
      record.open = record.remaining > 0;
    }
    words.forEach(entry => {
      if (!Array.isArray(entry) || entry.length !== 2) return;
      const [cardId, word] = entry;
      if (typeof cardId !== "string" || !word || typeof word.english !== "string" || typeof word.german !== "string"
        || !count(word.correct) || !count(word.incorrect) || typeof word.lastCorrect !== "boolean") return;
      if (!word.incorrect && word.lastCorrect && !word.lastSessionHadError) return;
      const remaining = Math.max(0, legacyTarget - oldStreak(word, legacyTarget));
      put({ id: "legacy:" + encodeURIComponent(cardId), cardId, english: word.english, german: word.german,
        mode: "legacy", sourceId: null, sourceName: null, remaining, target: legacyTarget,
        incorrect: word.incorrect, open: remaining > 0 });
    });
    events.forEach(event => {
      const context = own(event, "errorContext") ? validateContext(event.errorContext) : null;
      const mode = context ? context.mode : "legacy";
      const sourceId = context ? context.sourceId : null;
      const key = keyFor(event.cardId, mode, sourceId);
      const previous = records.get(key);
      const matching = sameWord(previous, event) ? previous : null;
      if (!event.wasCorrect) {
        const target = context ? context.target : legacyTarget;
        put({ id: "error:" + event.id, cardId: event.cardId, english: event.english, german: event.german,
          mode, sourceId, sourceName: context ? context.sourceName : null,
          remaining: target, target, incorrect: (matching ? matching.incorrect : 0) + 1, open: true });
      } else if (!context) {
        // Old first-attempt ratings keep their original semantics. They never
        // claim a new list/mode, and modern aggregate streaks are not consulted.
        if (event.firstAttempt) reduce(matching);
      } else if (context.scope === "mode") {
        if ((!context.targetsCaptured && !context.targets.length)
          || (matching && context.targets.includes(matching.id))) reduce(matching);
      } else {
        context.targets.forEach(id => {
          const record = byId.get(id);
          if (record && record.cardId === event.cardId && sameWord(record, event)
            && (context.scope === "all" || record.mode === "legacy")) reduce(record);
        });
      }
    });
    return Array.from(records.values(), record => ({ ...record }));
  }

  return Object.freeze({ validateContext, project });
});
