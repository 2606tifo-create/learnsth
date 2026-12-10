(function (root, factory) {
  "use strict";
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasProgressStore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  // Each document owns one journal. No tab can replace another tab's answers.
  // The old v1 keys remain readable materialized views; journals are authoritative.
  const PREFIX = "learnnovas-progress-tabs-v1:";
  const BASE_KEY = PREFIX + "base";
  const JOURNAL_PREFIX = PREFIX + "journal:";
  const copy = value => JSON.parse(JSON.stringify(value));
  const validCount = value => Number.isSafeInteger(value) && value >= 0;
  const sameWord = (a, b) => a && b && a.english === b.english && a.german === b.german;
  const validWord = value => value && typeof value.english === "string" && typeof value.german === "string"
    && validCount(value.correct) && validCount(value.incorrect) && typeof value.lastCorrect === "boolean"
    && Number.isFinite(value.lastPracticed) && value.lastPracticed >= 0;
  const compare = (a, b) => a.clock - b.clock || a.id.localeCompare(b.id);
  const errorRules = typeof module === "object" && module.exports
    ? require("./mode-error-rules.js") : root.LearnnovasModeErrorRules;

  function streak(record, target) {
    if (!record) return 0;
    if (validCount(record.correctSessionStreak)) return Math.min(target, record.correctSessionStreak);
    if (!record.lastCorrect || !record.correct) return 0;
    if (!record.incorrect && !record.lastSessionHadError) return Math.min(target, record.correct);
    return record.lastSessionHadError === false ? 1 : 0;
  }

  function create(storage, options = {}) {
    const progressKey = options.progressKey || "vokabelkarten-progress-v1";
    const resumeKey = options.resumeKey || "vokabelkarten-resumable-exercise-v1";
    const target = options.successTarget || 2;
    const now = options.now || Date.now;
    const uuid = options.randomUUID || (() => root.crypto && typeof root.crypto.randomUUID === "function"
      ? root.crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2));
    const id = uuid();
    let sequence = 0, clock = 0;
    let lastSessionSignature;
    const own = { version: 1, id, clock: 0, events: [], undos: [], legacyUndos: [], snapshot: null, resume: null };

    function sessionSignature(snapshot) {
      if (!snapshot || !snapshot.session) return null;
      const session = copy(snapshot.session);
      session.order = session.order === "original" ? "original" : "random";
      if (Array.isArray(session.history)) session.history.forEach(previous => {
        previous.progressEventId = typeof previous.progressEventId === "string" ? previous.progressEventId : null;
        if (validWord(previous.wordProgressBefore)) {
          const record = previous.wordProgressBefore;
          record.correctSessionStreak = streak(record, target);
          if (record.lastSessionHadError === undefined) record.lastSessionHadError = record.incorrect > 0 || !record.lastCorrect;
        }
      });
      const signature = [snapshot.learningMode, snapshot.practiceScope, snapshot.available, snapshot.vocabulary, session];
      if (Object.prototype.hasOwnProperty.call(snapshot, "errorContext")) signature.push(snapshot.errorContext);
      return JSON.stringify(signature,
        (_, value) => value && typeof value === "object" && !Array.isArray(value)
          ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
    }

    function baseline() {
      const raw = storage.getItem(BASE_KEY);
      if (raw === null) return null;
      const value = JSON.parse(raw);
      if (!value || value.version !== 1 || (value.progress !== null
        && (!value.progress || value.progress.version !== 1 || !Array.isArray(value.progress.words)))) {
        throw new Error("Invalid concurrent progress baseline; saved data was not replaced.");
      }
      return value;
    }

    function journals(includePending = true) {
      const values = new Map();
      const keys = typeof storage.keys === "function" ? storage.keys()
        : Array.from({ length: storage.length }, (_, index) => storage.key(index));
      for (const key of keys) {
        if (!key || !key.startsWith(JOURNAL_PREFIX)) continue;
        const raw = storage.getItem(key);
        if (raw === null) continue; // A browser data clear can happen during enumeration.
        const value = JSON.parse(raw);
        if (!value || value.version !== 1 || typeof value.id !== "string"
          || key !== JOURNAL_PREFIX + value.id || !validCount(value.clock)
          || !Array.isArray(value.events) || !Array.isArray(value.undos) || !Array.isArray(value.legacyUndos)) {
          throw new Error("Invalid concurrent progress journal; saved data was not replaced.");
        }
        values.set(value.id, value);
        clock = Math.max(clock, value.clock);
      }
      if (includePending && (own.snapshot || own.events.length || own.undos.length || own.legacyUndos.length)) values.set(id, own);
      return Array.from(values.values());
    }

    function nextClock() {
      journals();
      clock = Math.max(clock + 1, Math.floor(now()));
      return clock;
    }

    function ensureBaseline() {
      let value = baseline();
      if (value) return value;
      const raw = storage.getItem(progressKey);
      // Initialization may finish in a different tab between these two reads.
      value = baseline();
      if (value) return value;
      const progress = raw === null ? null : JSON.parse(raw);
      if (progress !== null && (!progress || progress.version !== 1 || !Array.isArray(progress.words))) {
        throw new Error("Invalid legacy progress; saved data was not replaced.");
      }
      // A derived view without its baseline cannot safely be used as a fresh seed.
      if (progress && progress.learnnovasTabs) throw new Error("Concurrent progress baseline is missing.");
      const resumeRaw = storage.getItem(resumeKey);
      // Re-read before creation: another tab may have initialized it meanwhile.
      value = baseline();
      if (value) return value;
      storage.setItem(BASE_KEY, JSON.stringify({ version: 1, progress, resumeRaw }));
      return baseline();
    }

    function ratings(entries) {
      const events = new Map(), undone = new Set(), oldUndos = new Map();
      entries.forEach(journal => {
        journal.undos.forEach(key => { if (typeof key !== "string") throw new Error("Invalid undo."); undone.add(key); });
        journal.legacyUndos.forEach(undo => {
          if (!undo || typeof undo.id !== "string" || typeof undo.cardId !== "string"
            || typeof undo.wasCorrect !== "boolean" || (undo.before !== null && !validWord(undo.before))) throw new Error("Invalid legacy undo.");
          oldUndos.set(undo.id, undo);
        });
        journal.events.forEach(event => {
          if (!event || typeof event.id !== "string" || typeof event.cardId !== "string"
            || typeof event.english !== "string" || typeof event.german !== "string"
            || typeof event.wasCorrect !== "boolean" || typeof event.firstAttempt !== "boolean"
            || typeof event.hadError !== "boolean" || !validCount(event.clock)
            || !Number.isFinite(event.practicedAt) || event.practicedAt < 0) throw new Error("Invalid rating.");
          if (Object.prototype.hasOwnProperty.call(event, "errorContext")) errorRules.validateContext(event.errorContext);
          if (events.has(event.id)) throw new Error("Duplicate concurrent rating identifier.");
          events.set(event.id, event);
        });
      });
      return { events: Array.from(events.values()).filter(event => !undone.has(event.id)).sort(compare), oldUndos };
    }

    function legacyWords(base, oldUndos) {
      const words = new Map(base && base.progress ? base.progress.words : []);
      // Undoing an answer from an old save adjusts the immutable old baseline,
      // before any new ratings. Two tabs undoing that same answer count only once.
      Array.from(oldUndos.values()).sort((a, b) => {
        const total = value => value.before ? value.before.correct + value.before.incorrect : 0;
        return total(b) - total(a) || a.id.localeCompare(b.id);
      }).forEach(undo => {
        const previous = words.get(undo.cardId);
        if (!validWord(previous) || !sameWord(previous, undo)) return;
        const correct = Math.max(0, previous.correct - (undo.wasCorrect ? 1 : 0));
        const incorrect = Math.max(0, previous.incorrect - (undo.wasCorrect ? 0 : 1));
        if (!correct && !incorrect && undo.before === null) words.delete(undo.cardId);
        else {
          const restore = undo.before && correct === undo.before.correct && incorrect === undo.before.incorrect
            ? undo.before : previous;
          words.set(undo.cardId, { ...copy(restore), correct, incorrect });
        }
      });
      return words;
    }

    function mergeWords(base, entries) {
      const merged = ratings(entries);
      const words = legacyWords(base, merged.oldUndos);
      merged.events.forEach(event => {
        const saved = words.get(event.cardId);
        const previous = validWord(saved) && sameWord(saved, event) ? saved : null;
        const priorStreak = streak(previous, target);
        words.set(event.cardId, {
          english: event.english, german: event.german,
          correct: (previous ? previous.correct : 0) + (event.wasCorrect ? 1 : 0),
          incorrect: (previous ? previous.incorrect : 0) + (event.wasCorrect ? 0 : 1),
          lastCorrect: event.wasCorrect, lastPracticed: event.practicedAt,
          lastSessionHadError: event.firstAttempt ? !event.wasCorrect
            : !event.wasCorrect || event.hadError || Boolean(previous && previous.lastSessionHadError),
          correctSessionStreak: !event.wasCorrect ? 0 : event.firstAttempt ? Math.min(target, priorStreak + 1) : priorStreak
        });
      });
      return Array.from(words);
    }

    function read(trackSession = true) {
      const base = baseline();
      if (!base) {
        const raw = storage.getItem(progressKey);
        if (baseline()) return read(trackSession);
        if (trackSession && lastSessionSignature === undefined) lastSessionSignature = sessionSignature(raw ? JSON.parse(raw) : null);
        return raw;
      }
      const entries = journals();
      const snapshots = entries.filter(journal => journal.snapshot).sort(compare);
      const latest = snapshots.length ? snapshots[snapshots.length - 1].snapshot : base.progress;
      if (!latest) return null;
      if (trackSession && lastSessionSignature === undefined) lastSessionSignature = sessionSignature(latest);
      return JSON.stringify({ ...copy(latest), words: mergeWords(base, entries), learnnovasTabs: 1 });
    }

    function readResume() {
      const base = baseline();
      if (!base) {
        const raw = storage.getItem(resumeKey);
        return baseline() ? readResume() : raw;
      }
      const entries = journals().filter(journal => journal.resume).map(journal => ({ ...journal.resume, id: journal.id })).sort(compare);
      if (!entries.length) return base.resumeRaw;
      const value = entries[entries.length - 1].value;
      return value === null ? null : JSON.stringify(value);
    }

    function rate(card, wasCorrect, firstAttempt, hadError, practicedAt, context) {
      const errorContext = context === undefined ? null : errorRules.validateContext(context);
      const eventId = id + ":" + (++sequence);
      const event = { id: eventId, cardId: card.id, english: card.english, german: card.german,
        wasCorrect, firstAttempt, hadError, practicedAt, clock: nextClock() };
      if (errorContext) event.errorContext = errorContext;
      own.events.push(event);
      return eventId;
    }

    function undo(eventId, card, before, wasCorrect) {
      if (eventId) {
        if (!own.undos.includes(eventId)) own.undos.push(eventId);
      } else {
        const undoId = JSON.stringify([card.id, before]);
        if (!own.legacyUndos.some(value => value.id === undoId)) own.legacyUndos.push({
          id: undoId, cardId: card.id, english: card.english, german: card.german,
          before: copy(before), wasCorrect
        });
      }
    }

    function save(snapshot) {
      const base = ensureBaseline();
      if (lastSessionSignature === undefined) lastSessionSignature = sessionSignature(base.progress);
      const signature = sessionSignature(snapshot);
      own.clock = nextClock();
      own.snapshot = copy(snapshot);
      // Statistics come from answers, never from another tab's full word map.
      delete own.snapshot.words;
      if (snapshot.session && signature !== lastSessionSignature) {
        const session = snapshot.session;
        const active = session.kind === "paper"
          ? Boolean(session.paper && session.paper.stage !== "result")
          : session.queueIndex < session.rounds[session.round].queue.length;
        const value = {
          version: 1, learningMode: snapshot.learningMode, practiceScope: snapshot.practiceScope,
          available: snapshot.available, vocabulary: snapshot.vocabulary, session
        };
        if (Object.prototype.hasOwnProperty.call(snapshot, "errorContext")) value.errorContext = copy(snapshot.errorContext);
        own.resume = { clock: own.clock, value: active ? copy(value) : null };
      }
      // The journal is durable BEFORE updating either shared compatibility key.
      storage.setItem(JOURNAL_PREFIX + id, JSON.stringify(own));
      lastSessionSignature = signature;
      const data = JSON.parse(read(false));
      storage.setItem(progressKey, JSON.stringify(data));
      const resume = readResume();
      if (resume === null) storage.removeItem(resumeKey);
      else storage.setItem(resumeKey, resume);
      return { data, resume };
    }

    function words() {
      const base = baseline();
      if (!base) return null;
      return mergeWords(base, journals());
    }

    function readErrors() {
      let base = baseline();
      if (!base) {
        const raw = storage.getItem(progressKey);
        if (baseline()) return readErrors();
        const progress = raw === null ? null : JSON.parse(raw);
        if (progress !== null && (!progress || progress.version !== 1 || !Array.isArray(progress.words))) {
          throw new Error("Invalid legacy progress; saved data was not replaced.");
        }
        if (progress && progress.learnnovasTabs) throw new Error("Concurrent progress baseline is missing.");
        base = { progress };
      }
      const merged = ratings(journals());
      // The immutable old seed and metadata-less ratings are the only sources
      // for unknown legacy errors. The current materialized word totals cannot
      // attribute historical answers to a particular list or learning mode.
      return errorRules.project({ words: Array.from(legacyWords(base, merged.oldUndos)), events: merged.events, successTarget: 2 });
    }

    function activeRatings(ids) {
      if(!Array.isArray(ids)||ids.length>200000||ids.some(value=>typeof value!=="string"||value.length>256))throw new TypeError("Ungültige Bewertungskennungen.");
      const selected=new Set(ids);
      return Object.freeze(ratings(journals()).events.filter(event=>selected.has(event.id)).map(event=>Object.freeze({id:event.id,cardId:event.cardId,wasCorrect:event.wasCorrect})));
    }
    return { read, readResume, rate, undo, save, words, readErrors, activeRatings, hasBaseline: () => Boolean(baseline()), isStorageKey: key => typeof key === "string"
      && (key === progressKey || key.startsWith(PREFIX)) };
  }

  return { create, prefix: PREFIX, baseKey: BASE_KEY, journalPrefix: JOURNAL_PREFIX };
});
