// Optional adapters must start only here, after purpose-specific permission.
const privacyIntegrations = Object.freeze({});

(function initializePrivacy() {
  const get = id => document.getElementById(id);
  const consent = LearnsthPrivacy.createPrivacyConsent(privacyCatalog, privacyIntegrations, () => window.localStorage, () => window.sessionStorage);
  const banner = get("privacyBanner"), settings = get("privacySettings"), listing = get("privacyInventory");
  const options = get("privacyOptions"), choices = get("privacyChoices"), status = get("privacyStatus");
  const bannerStatus = get("privacyBannerStatus");
  const controls = new Map();
  let rendered = false;
  const label = {
    essential: "Für die Grundfunktion erforderlich", requested: "Für eine gewählte Funktion",
    hosting: "Auslieferung", optional: "Optional · Einwilligung", pending: "In Prüfung · deaktiviert"
  };
  function text(tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    return element;
  }
  function renderInventory() {
    if (rendered) return;
    rendered = true;
    const groups = new Map();
    for (const entry of privacyCatalog) {
      if (!groups.has(entry.category)) {
        const group = document.createElement("section");
        group.append(text("h3", entry.category));
        groups.set(entry.category, group);
        listing.append(group);
      }
      const details = document.createElement("details");
      details.className = "privacy-entry";
      const summary = text("summary", entry.title);
      const facts = document.createElement("dl");
      for (const [title, value] of [
        ["Technik", entry.technology], ["Anbieter", entry.provider], ["Zweck", entry.purpose],
        ["Daten", entry.data], ["Speicherdauer", entry.retention], ["Namen und Speicherbereiche", entry.identifiers],
        ["Personenbezogene Daten", entry.personalData], ["Einordnung", label[entry.mode] + ". " + entry.necessity]
      ]) facts.append(text("dt", title), text("dd", value));
      details.append(summary, facts);
      groups.get(entry.category).append(details);
    }
  }
  function update() {
    banner.hidden = !consent.needsChoice();
    for (const [id, input] of controls) input.checked = consent.allows(id);
    const state = consent.status();
    const message = state.storageFailed
      ? "Die Auswahl konnte nicht dauerhaft gespeichert werden. Optionale Dienste bleiben hier ausgeschaltet. Versuche die Auswahl später erneut zu speichern."
      : state.cleanupPending ? "Der optionale Dienst bleibt ausgeschaltet. Seine lokalen Daten konnten noch nicht vollständig entfernt werden."
      : state.serviceFailed ? "Ein erlaubter Dienst konnte nicht gestartet werden." : "";
    status.textContent = message;
    bannerStatus.textContent = message;
  }
  async function save(ids, origin) {
    const stored = await consent.choose(ids);
    update();
    if (stored && !status.textContent) status.textContent = "Auswahl gespeichert.";
    if (banner.hidden && origin?.closest("#privacyBanner")) focusScreenHeading(currentScreen);
  }
  const chevron = get("helpCenterSettings").querySelector("summary .settings-chevron");
  if (chevron) settings.querySelector("summary").append(chevron.cloneNode(true));
  settings.addEventListener("toggle", () => { if (settings.open) renderInventory(); });
  get("privacySettingsLink").addEventListener("click", () => {
    if (settingsView.openItem(settings)) renderInventory();
  });
  if (!consent.offered.length) return;
  options.hidden = false;
  get("privacyNoOptional").hidden = true;
  for (const entry of consent.offered) {
    const field = document.createElement("label"), input = document.createElement("input");
    input.type = "checkbox";
    field.append(input, text("span", entry.title + " · " + entry.purpose));
    choices.append(field);
    controls.set(entry.id, input);
  }
  const allIds = consent.offered.map(entry => entry.id);
  for (const [id, ids] of [["privacyBannerAccept", allIds], ["privacyBannerReject", []], ["privacyReject", []]]) {
    get(id).addEventListener("click", event => save(ids, event.currentTarget));
  }
  get("privacySave").addEventListener("click", () => save(
    Array.from(controls).filter(([, input]) => input.checked).map(([id]) => id)
  ));
  window.addEventListener("storage", event => {
    if (event.key === null || event.key === LearnsthPrivacy.key) consent.reload().then(update);
  });
  consent.reload().then(update);
  update();
})();
