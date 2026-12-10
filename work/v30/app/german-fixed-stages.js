// Stage attempts are separate from regular subject progress and contain no answers.
const germanFixedStages = (() => {
  const get = id => document.getElementById(id);
  const rounds = new WeakMap(), widgets = new Map(), pending = new Map();
  const namespace = "learnsth-german-fixed-v1";
  const stageId = /^[a-z]+-[a-z0-9-]+-v1$/;
  const attemptId = /^[A-Za-z0-9-]{1,100}$/;
  let serial = 0;

  function node(tag, text, className = "") {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function storeFor(owner) {
    if (owner !== cloudWorkspace || !cloudCanUseLocalData()) return null;
    try { owner.assertCurrent(); return owner.deviceStore(namespace); }
    catch (_) { return null; }
  }
  function parse(raw) {
    if (typeof raw !== "string" || raw.length > 360) return null;
    try {
      const event = JSON.parse(raw);
      if (event?.version === 1 && typeof event.stage === "string" && stageId.test(event.stage) &&
          Number.isSafeInteger(event.time) && event.time >= 0 && event.time <= 8.64e15 &&
          typeof event.results === "string" && /^[01]{1,24}$/.test(event.results)) return event;
    } catch (_) { /* Preserve a damaged entry and continue reading the other attempts. */ }
    return null;
  }
  function write(store, id, raw) {
    const previous = store.getItem(id);
    if (previous === null) store.setItem(id, raw);
    return store.getItem(id) === raw;
  }
  function history() {
    const owner = cloudWorkspace, store = storeFor(owner);
    const events = new Map();
    if (!store) return { events, unavailable: true };
    let warning = false;
    try {
      for (const id of store.keys()) {
        if (!attemptId.test(id)) continue;
        const event = parse(store.getItem(id));
        if (event) events.set(id, event);
        else warning = true;
      }
    } catch (_) {
      return { events: new Map(), unavailable: true };
    }
    for (const [id, entry] of pending) {
      if (entry.owner !== owner) continue;
      try { if (write(store, id, entry.raw)) pending.delete(id); else warning = true; }
      catch (_) { warning = true; }
      if (!events.has(id)) events.set(id, parse(entry.raw));
    }
    if (!storeFor(owner)) return { events: new Map(), unavailable: true };
    return { events, warning };
  }
  const correctCount = results => Array.from(results).filter(value => value === "1").length;
  const description = results => correctCount(results) + " von " + results.length + " richtig";
  const liveBars = new WeakMap();
  function fillBar(bar, results) {
    const labels = { "1": "richtig", "0": "falsch", "-": "offen" };
    if (bar.children.length !== results.length) {
      bar.replaceChildren(...Array.from(results, () => {
        const part = node("span");
        part.setAttribute("aria-hidden", "true");
        return part;
      }));
    }
    const accessible = Array.from(results, (value, index) => {
      const part = bar.children[index];
      const tone = value === "1" ? "correct" : value === "0" ? "incorrect" : "pending";
      if (part.dataset.tone !== tone) {
        part.dataset.tone = tone;
        part.textContent = value === "1" ? "✓" : value === "0" ? "×" : "";
      }
      return "Aufgabe " + (index + 1) + ": " + labels[value];
    });
    bar.setAttribute("aria-label", accessible.join(", "));
  }
  function barFor(results, small = false) {
    const element = node("div", "", "spelling-segments" + (small ? " german-fixed-mini" : ""));
    element.setAttribute("role", "img");
    fillBar(element, results);
    return element;
  }
  function renderStages(container, topic, stages, onStart) {
    const data = history();
    const byStage = new Map();
    for (const event of data.events.values()) {
      if (!event.stage.startsWith(topic + "-")) continue;
      if (!byStage.has(event.stage)) byStage.set(event.stage, []);
      byStage.get(event.stage).push(event);
    }
    const date = new Intl.DateTimeFormat("de-AT", { dateStyle: "short", timeStyle: "short" });
    const rows = stages.map((stage, index) => {
      const row = node(container.tagName === "OL" ? "li" : "article", "", "german-fixed-stage");
      const button = node("button", "", "geometry-entry german-fixed-stage-button");
      const title = node("strong", "Stufe " + (index + 1) + " · " + stage.title);
      button.type = "button";
      button.setAttribute("data-fixed-stage", stage.id);
      button.addEventListener("click", () => onStart(stage));
      button.append(title);
      const attempts = byStage.get(topic + "-" + stage.id + "-v1") ?? [];
      const sorted = attempts.slice().sort((a, b) => b.time - a.time);
      const best = sorted.reduce((best, event) =>
        !best || correctCount(event.results) * best.results.length > correctCount(best.results) * event.results.length ? event : best, null);
      const score = node("span", best ? "Bestes Ergebnis · " + description(best.results) : "Noch offen", "german-fixed-stage-score");
      if (best) score.append(barFor(best.results, true));
      button.append(score);
      row.append(button);
      if (best) {
        const details = node("details", "", "german-fixed-history");
        details.append(node("summary", "Durchläufe ansehen (" + sorted.length + ")"));
        const list = node("ol", "", "german-fixed-attempts");
        for (const event of sorted) {
          const item = node("li");
          item.append(node("span", date.format(event.time) + " · " + description(event.results) + (event === best ? " · Bestes Ergebnis" : "")), barFor(event.results, true));
          list.append(item);
        }
        details.append(list);
        row.append(details);
      }
      return row;
    });
    if (data.warning || data.unavailable || browserStorage.isTemporary()) {
      const status = node(container.tagName === "OL" ? "li" : "p",
        data.unavailable ? "Der Verlauf ist gerade nicht verfügbar." :
          "Der Verlauf ist möglicherweise nur teilweise oder vorübergehend verfügbar.", "geometry-note");
      status.setAttribute("role", "status");
      rows.push(status);
    }
    container.replaceChildren(...rows);
  }
  function visibleRound(state) {
    const round = rounds.get(state);
    return round && storeFor(round.owner) ? round : null;
  }
  function begin(topic, stage, start, session) {
    const owner = cloudWorkspace;
    if (!storeFor(owner)) return false;
    const before = session();
    start();
    const state = session(), count = state?.questions?.length ?? state?.ids?.length;
    if (state === before || !Number.isInteger(count) || count < 1 || count > 24) return false;
    const id = (window.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2)) + "-" + (++serial);
    rounds.set(state, { id, owner, stage: topic + "-" + stage.id + "-v1", outcomes: Array(count).fill("-"),
      replay: () => begin(topic, stage, start, session), completed: false });
    screenChanged(currentScreen);
    return true;
  }
  function mark(state, index, correct) {
    const round = visibleRound(state);
    if (!round || round.completed || round.outcomes[index] !== "-") return;
    round.outcomes[index] = correct ? "1" : "0";
    screenChanged(currentScreen);
  }
  function complete(state) {
    const round = visibleRound(state);
    if (!round || round.completed || round.outcomes.includes("-")) return;
    round.completed = true;
    const raw = JSON.stringify({version: 1, stage: round.stage, time: Date.now(), results: round.outcomes.join("")});
    const store = storeFor(round.owner);
    pending.set(round.id, { owner: round.owner, raw });
    if (store) try { if (write(store, round.id, raw)) pending.delete(round.id); } catch (_) { /* Keep the attempt in this tab. */ }
  }
  const readers = {
    spelling: () => spellingController.session(), abc: () => abcController.session(), style: () => styleController.session(),
    wordClass: () => wordClassController.session(), tracing: () => tracingController.session("letters")
  };
  function screenChanged(screen) {
    const match = /^(spelling|abc|style|wordClass|tracing)(Practice|Result)Screen$/.exec(screen.id);
    if (!match) return;
    const state = readers[match[1]]();
    const round = visibleRound(state);
    let widget = widgets.get(screen.id);
    if (!round) {
      if (widget) widget.hidden = true;
      screen.removeAttribute("data-german-fixed-round");
      return;
    }
    screen.setAttribute("data-german-fixed-round", "");
    const result = match[2] === "Result";
    // The spelling view already draws the live and final segment bars.
    if (!result && match[1] === "spelling") return;
    if (!widget) {
      widget = node("div", "", "german-fixed-round-info");
      const children = Array.from(screen.children);
      const heading = children.findIndex(child => child.tagName === "H1" || child.classList.contains("intro"));
      screen.insertBefore(widget, children[heading + 1] ?? null);
      widgets.set(screen.id, widget);
    }
    const outcomes = round.outcomes.join("");
    widget.hidden = false;
    if (!result) {
      const bar = widget.children[0];
      if (bar && liveBars.get(bar) === round) fillBar(bar, outcomes);
      else {
        const newBar = barFor(outcomes);
        liveBars.set(newBar, round);
        widget.replaceChildren(newBar);
      }
      return;
    }
    const actions = node("div", "", "german-fixed-result-actions");
    const retry = node("button", "Stufe wiederholen", "primary-button");
    const back = node("button", "Stufen ansehen", "secondary-button");
    retry.type = back.type = "button";
    retry.addEventListener("click", () => { if (visibleRound(state) === round && readers[match[1]]() === state) round.replay(); });
    back.addEventListener("click", () => goBackOneLevel());
    actions.append(retry, back);
    const summary = round.completed ? description(outcomes) : "Durchlauf nicht abgeschlossen";
    widget.replaceChildren(node("p", summary), barFor(outcomes), actions);
    if (pending.has(round.id) || browserStorage.isTemporary()) widget.append(node("p", "Dieser Durchlauf ist noch nicht dauerhaft gespeichert.", "geometry-note"));
  }
  return Object.freeze({ begin, mark, complete, screenChanged, renderStages, isFixed: state => Boolean(visibleRound(state)) });
})();
