(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LearnnovasCustomStore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var STORAGE_KEY = "learnnovas-custom-vocabulary-v1";
  var LIST_ID = /^custom-list-[A-Za-z0-9][A-Za-z0-9-]{0,159}$/;
  var CARD_ID = /^custom-word-[A-Za-z0-9][A-Za-z0-9-]{0,159}$/;
  var MAX_ENTRIES = 2000;

  function copy(value) { return JSON.parse(JSON.stringify(value)); }
  function fail(message) { throw new Error(message); }
  function text(value, limit, label) {
    if (typeof value !== "string") fail(label + " fehlt.");
    value = value.trim();
    if (!value || value.length > limit) fail(label + " muss 1 bis " + limit + " Zeichen enthalten.");
    return value;
  }
  function grade(value) {
    if (value === null || value === undefined || value === "") return null;
    if (!Number.isSafeInteger(value) || value < 1) fail("Gib eine ganze Schulklasse von 1 bis 9007199254740991 ein oder lasse das Feld leer.");
    return value;
  }
  function sameCard(a, b) { return a.english === b.english && a.german === b.german; }
  function checkedCard(value, withGroup) {
    if (!value || typeof value !== "object" || !CARD_ID.test(value.id)) fail("Eine eigene Vokabel hat eine ungültige Kennung.");
    var result = { id: value.id, english: text(value.english, 300, "Englische Vokabel"), german: text(value.german, 300, "Deutsche Übersetzung") };
    if (withGroup) result.group = text(value.group, 100, "Listenname");
    return result;
  }
  function checkedList(value) {
    if (!value || typeof value !== "object" || !LIST_ID.test(value.id)) fail("Eine Vokabelliste hat eine ungültige Kennung.");
    if (!Array.isArray(value.entries) || value.entries.length > MAX_ENTRIES) fail("Eine Liste darf höchstens " + MAX_ENTRIES + " Vokabeln enthalten.");
    var ids = new Set();
    var entries = value.entries.map(function (entry) {
      var card = checkedCard(entry, false);
      if (ids.has(card.id)) fail("Eine Vokabelkennung kommt in einer Liste mehrfach vor.");
      ids.add(card.id);
      return card;
    });
    return { id: value.id, name: text(value.name, 100, "Listenname"), grade: grade(value.grade), entries: entries };
  }
  function checkedState(value) {
    if (!value || value.version !== 1 || !Array.isArray(value.lists) || !Array.isArray(value.archive)) fail("Die gespeicherten eigenen Vokabeln haben ein unbekanntes Format.");
    var listIds = new Set();
    var activeCardIds = new Set();
    var archive = new Map();
    value.archive.forEach(function (entry) {
      var card = checkedCard(entry, true);
      if (archive.has(card.id)) fail("Eine archivierte Vokabelkennung kommt mehrfach vor.");
      archive.set(card.id, card);
    });
    var lists = value.lists.map(function (entry) {
      var list = checkedList(entry);
      if (listIds.has(list.id)) fail("Eine Listenkennung kommt mehrfach vor.");
      listIds.add(list.id);
      list.entries.forEach(function (card) {
        if (activeCardIds.has(card.id)) fail("Zwei Listen verwenden dieselbe Vokabelkennung.");
        activeCardIds.add(card.id);
        var historical = archive.get(card.id);
        if (historical && !sameCard(historical, card)) fail("Ein archivierter Vokabeltext wurde verändert.");
        archive.set(card.id, { id: card.id, english: card.english, german: card.german, group: list.name });
      });
      return list;
    });
    return { lists: lists, archive: Array.from(archive.values()) };
  }
  function emptyState() { return { lists: [], archive: [] }; }
  function encoded(state) { return JSON.stringify({ version: 1, lists: state.lists, archive: state.archive }); }
  function parse(raw) { return raw === null ? emptyState() : checkedState(JSON.parse(raw)); }

  function create(storage, options) {
    if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") fail("Der lokale Speicher ist nicht verfügbar.");
    options = options || {};
    var state = emptyState();
    var lastRaw = null;
    var warning = "";
    var readOnly = false;
    var loaded = false;
    var counter = 0;

    function snapshot(options) {
      if (options && options.includeArchive === false) return copy({ lists: state.lists, warning: warning, readOnly: readOnly });
      return copy({ lists: state.lists, archive: state.archive, warning: warning, readOnly: readOnly });
    }
    function listSummaries() {
      return state.lists.map(function(list){return {id:list.id,name:list.name,grade:list.grade,count:list.entries.length};});
    }
    function catalog() { return copy(state.archive); }
    // List views only need active entries. Historical revisions stay in storage
    // and in the full snapshot, without being copied for every UI lookup.
    function getList(id) {
      var list = state.lists.find(function (entry) { return entry.id === id; });
      return list ? copy(list) : null;
    }
    function registerCatalog(target) {
      if (!target || typeof target.has !== "function" || typeof target.set !== "function") fail("Der Vokabelkatalog ist nicht verfügbar.");
      var added = 0;
      state.archive.forEach(function (card) {
        if (!target.has(card.id)) { target.set(card.id, copy(card)); added += 1; }
      });
      return added;
    }
    function issue(message) { warning = warning ? warning + " " + message : message; }
    function newId(prefix, reserved) {
      for (var attempt = 0; attempt < 50; attempt += 1) {
        counter += 1;
        var entropy;
        if (typeof options.randomUUID === "function") entropy = options.randomUUID();
        else if (root && root.crypto && typeof root.crypto.randomUUID === "function") entropy = root.crypto.randomUUID();
        else entropy = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 13) + "-" + counter.toString(36);
        var candidate = prefix + entropy;
        if ((prefix === "custom-list-" ? LIST_ID : CARD_ID).test(candidate) && !reserved.has(candidate)) return candidate;
      }
      fail("Eine eindeutige Kennung konnte nicht erstellt werden. Bitte versuche es erneut.");
    }
    function recover(snapshots) {
      var archive = new Map(state.archive.map(function (card) { return [card.id, card]; }));
      var recovered = 0;
      var conflicts = false;
      function add(id, english, german) {
        if (typeof id !== "string" || !CARD_ID.test(id)) return;
        var card;
        try { card = checkedCard({ id: id, english: english, german: german, group: "Frühere eigene Vokabeln" }, true); }
        catch (_) { return; }
        var previous = archive.get(id);
        if (previous) { if (!sameCard(previous, card)) conflicts = true; return; }
        archive.set(id, card);
        recovered += 1;
      }
      (Array.isArray(snapshots) ? snapshots : []).forEach(function (saved) {
        if (!saved || typeof saved !== "object") return;
        if (Array.isArray(saved.vocabulary)) saved.vocabulary.forEach(function (entry) {
          if (Array.isArray(entry)) add(entry[0], entry[1], entry[2]);
        });
        if (Array.isArray(saved.words)) saved.words.forEach(function (entry) {
          if (Array.isArray(entry) && entry[1] && typeof entry[1] === "object") add(entry[0], entry[1].english, entry[1].german);
        });
      });
      state.archive = Array.from(archive.values());
      if (recovered) issue("Frühere eigene Vokabeln wurden für deinen gespeicherten Lernstand wiederhergestellt.");
      if (conflicts) issue("Ein gespeicherter Vokabeltext widerspricht einer bestehenden Kennung. Die vorhandenen Texte wurden nicht überschrieben.");
    }
    function load(recoverySnapshots, options) {
      state = emptyState(); warning = ""; readOnly = false; lastRaw = null;
      try {
        lastRaw = storage.getItem(STORAGE_KEY);
        state = parse(lastRaw);
      } catch (_) {
        readOnly = true;
        issue("Die eigenen Vokabellisten konnten nicht sicher gelesen werden. Die gespeicherten Daten bleiben erhalten; Änderungen sind vorerst gesperrt.");
      }
      loaded = true;
      recover(recoverySnapshots);
      return snapshot(options);
    }
    function writableState() {
      if (!loaded) load();
      if (readOnly) fail("Die gespeicherten eigenen Vokabeln sind geschützt. Lade die Seite neu oder sichere die Daten, bevor du Änderungen speicherst.");
      var latestRaw;
      try { latestRaw = storage.getItem(STORAGE_KEY); }
      catch (_) { fail("Dein Browser konnte die gespeicherten Listen nicht lesen. Dein Entwurf bleibt erhalten."); }
      var latest;
      try { latest = parse(latestRaw); }
      catch (_) {
        readOnly = true;
        issue("Die eigenen Vokabellisten wurden außerhalb dieser Seite beschädigt. Änderungen sind gesperrt; die gespeicherten Daten bleiben erhalten.");
        fail("Die gespeicherten Listen konnten nicht sicher gelesen werden. Dein Entwurf bleibt erhalten.");
      }
      // Keep every old revision, including snapshots recovered from main progress.
      var archive = new Map(state.archive.map(function (card) { return [card.id, copy(card)]; }));
      latest.archive.forEach(function (card) {
        var previous = archive.get(card.id);
        if (previous && !sameCard(previous, card)) fail("Eine Vokabelkennung wurde in einer anderen Seite verändert. Lade die Seite neu; dein Entwurf bleibt erhalten.");
        archive.set(card.id, copy(card));
      });
      return { lists: copy(latest.lists), archive: archive, raw: latestRaw };
    }
    function commit(next) {
      var serialized = encoded(next);
      try { storage.setItem(STORAGE_KEY, serialized); }
      catch (_) { fail("Dein Browser konnte die Liste nicht dauerhaft speichern. Der Speicher ist möglicherweise voll. Dein Entwurf bleibt erhalten."); }
      state = next;
      lastRaw = serialized;
      warning = "";
    }
    function checkConflict(id, latest) {
      var prior = state.lists.find(function (list) { return list.id === id; });
      var current = latest.lists.find(function (list) { return list.id === id; });
      if (!prior || !current) fail("Diese Liste ist nicht mehr verfügbar. Lade die Listen neu; dein Entwurf bleibt erhalten.");
      if (JSON.stringify(prior) !== JSON.stringify(current)) fail("Diese Liste wurde in einer anderen geöffneten Seite geändert. Lade die Listen neu; dein Entwurf bleibt erhalten.");
      return current;
    }
    function saveList(draft) {
      if (!draft || typeof draft !== "object") fail("Die Vokabelliste fehlt.");
      var name = text(draft.name, 100, "Listenname");
      var schoolGrade = grade(draft.grade);
      if (!Array.isArray(draft.entries) || draft.entries.length > MAX_ENTRIES) fail("Eine Liste darf höchstens " + MAX_ENTRIES + " Vokabeln enthalten.");
      if (draft.id !== undefined && !LIST_ID.test(draft.id)) fail("Die Listenkennung ist ungültig.");
      var latest = writableState();
      var previous = draft.id === undefined ? null : checkConflict(draft.id, latest);
      var reservedLists = new Set(latest.lists.map(function (list) { return list.id; }));
      var listId = previous ? previous.id : newId("custom-list-", reservedLists);
      var previousCards = new Map(previous ? previous.entries.map(function (card) { return [card.id, card]; }) : []);
      var submittedIds = new Set();
      var reservedCards = new Set(latest.archive.keys());
      var entries = draft.entries.map(function (entry) {
        if (!entry || typeof entry !== "object") fail("Eine Vokabelzeile ist ungültig.");
        var english = text(entry.english, 300, "Englische Vokabel");
        var german = text(entry.german, 300, "Deutsche Übersetzung");
        var previousCard = null;
        if (entry.id !== undefined && entry.id !== "") {
          if (!CARD_ID.test(entry.id) || !previousCards.has(entry.id)) fail("Eine Vokabel gehört nicht zu dieser Liste. Lade die Liste neu; dein Entwurf bleibt erhalten.");
          if (submittedIds.has(entry.id)) fail("Eine Vokabelzeile kommt mehrfach vor.");
          submittedIds.add(entry.id);
          previousCard = previousCards.get(entry.id);
        }
        var id = previousCard && previousCard.english === english && previousCard.german === german
          ? previousCard.id : newId("custom-word-", reservedCards);
        reservedCards.add(id);
        var card = { id: id, english: english, german: german };
        latest.archive.set(id, { id: id, english: english, german: german, group: name });
        return card;
      });
      var saved = { id: listId, name: name, grade: schoolGrade, entries: entries };
      var index = latest.lists.findIndex(function (list) { return list.id === listId; });
      if (index < 0) latest.lists.push(saved);
      else latest.lists[index] = saved;
      commit({ lists: latest.lists, archive: Array.from(latest.archive.values()) });
      return copy(saved);
    }
    function deleteList(id) {
      if (!LIST_ID.test(id)) fail("Die Listenkennung ist ungültig.");
      var latest = writableState();
      if (!state.lists.some(function (list) { return list.id === id; }) && !latest.lists.some(function (list) { return list.id === id; })) return false;
      checkConflict(id, latest);
      commit({ lists: latest.lists.filter(function (list) { return list.id !== id; }), archive: Array.from(latest.archive.values()) });
      return true;
    }
    return { load: load, saveList: saveList, deleteList: deleteList, snapshot: snapshot, listSummaries: listSummaries, catalog: catalog,
      getList: getList, registerCatalog: registerCatalog };
  }
  return { key: STORAGE_KEY, create: create, limits: { name: 100, word: 300, entries: MAX_ENTRIES } };
});
