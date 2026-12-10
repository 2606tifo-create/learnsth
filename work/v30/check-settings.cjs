"use strict";
const fs = require("node:fs"), assert = require("node:assert/strict"), { webcrypto } = require("node:crypto");
const { createApp } = require("./dom-harness.cjs");
const workspace = require("./cloud-workspace.js");
const html = fs.readFileSync("outputs/index.html", "utf8");
function fresh(options = {}, display = "browser") {
  const app = createApp(html, new Map(), display, { configureStorage(raw, ctx, win) {
    ctx.crypto = webcrypto; ctx.TextEncoder = TextEncoder; win.sessionStorage = workspace.memory({});
    if (options.configureStorage) options.configureStorage(raw, ctx, win);
  } });
  // Model the native attribute query used by the profile menu.
  const elementPrototype = Object.getPrototypeOf(app.document.body);
  if (!elementPrototype.hasAttribute) elementPrototype.hasAttribute = function (name) {
    return this.getAttribute(name) !== null;
  };
  if (app.run("cloudWelcomeOpen")) app.run("cloudWelcomeClose()");
  return app;
}
const visible = app => app.get("settingsSearchResults").children.map(item => item.dataset.settingTarget);
const screen = app => app.run("currentScreen.id");
const result = (app, id) => app.get("settingsSearchResults").children.find(item => item.dataset.settingTarget === id);
async function search(app, text) { app.get("settingsSearch").value = text; await app.get("settingsSearch").dispatch("input"); }
function accentButton(app, id) {
  // Model native dataset-to-attribute reflection, absent from the lightweight DOM.
  for (const button of app.get("accentGrid").children) button.setAttribute("data-accent", button.dataset.accent);
  return app.get("accentGrid").children.find(button => button.dataset.accent === id);
}
async function run() {
  let count = 0;
  async function check(name, fn) { await fn(); count++; console.log("PASS " + name); }
  await check("Clipped setting cards do not trap scroll chaining to the page", () => {
    const css = fs.readFileSync("work/v30/interface.css", "utf8");
    const universal = [...css.matchAll(/(?:^|\n)\*\s*\{([^}]+)\}/g)].map(match => match[1]).join(";");
    assert.doesNotMatch(universal, /overscroll-behavior(?:-y)?\s*:\s*(none|contain)/,
      "Only real page scrollers may stop edge bounce; overflow-hidden details must pass scrolling to main");
  });
  await check("A settings result focuses and scrolls vertically without shifting the navigation", async () => {
    const app = fresh();
    await app.get("settingsButton").click();
    await search(app, "Vollbild");
    const scroller = app.get("appContent");
    const target = app.get("fullscreenSettingsButton");
    scroller.scrollLeft = 0;
    scroller.getBoundingClientRect = () => ({ top: 0, left: 0, height: 200 });
    target.getBoundingClientRect = () => ({ top: 260, left: 360, height: 30 });
    target.scrollIntoView = () => { scroller.scrollLeft = 97; };
    await result(app, "displaySettings").click();
    assert.equal(screen(app), "settingsAppearanceScreen");
    assert.equal(app.document.activeElement, target);
    assert.ok(scroller.scrollTop > 0, "A setting below the viewport is scrolled into view");
    assert.equal(scroller.scrollLeft, 0, "The filter jump never scrolls horizontally");
  });
  await check("Binary settings keep their native controls and share a decorative switch track", () => {
    const app = fresh();
    const fullscreen = app.get("fullscreenSettingsButton");
    assert.equal(fullscreen.tagName, "BUTTON");
    assert.equal(fullscreen.getAttribute("aria-pressed"), "false");
    assert.equal(fullscreen.querySelector(".settings-switch-track")?.getAttribute("aria-hidden"), "true");
    const input = app.get("mathLetters");
    assert.equal(input.getAttribute("type"), "checkbox");
    assert.equal(input.getAttribute("role"), "switch");
    assert.equal(input.parentElement.querySelector(".settings-switch-track")?.getAttribute("aria-hidden"), "true");
    const theme = app.get("darkModeToggle");
    assert.equal(theme.getAttribute("type"), "checkbox");
    assert.equal(theme.getAttribute("role"), "switch");
    assert.equal(theme.getAttribute("aria-describedby"), "themeStatus");
    assert.equal(theme.parentElement.querySelector(".settings-switch-track")?.getAttribute("aria-hidden"), "true");
    for (const id of ["accentSettings", "dailyGoalSettings", "privacySettings"]) {
      assert.equal(app.get(id).querySelector(".settings-switch-track"), null, id);
    }
  });
  await check("Four category buttons open their own Settings pages with the original controls", async () => {
    const app = fresh(); await app.get("settingsButton").click();
    const categories = app.get("settingsCategoryRows").querySelectorAll("button");
    assert.deepEqual(categories.map(row => row.textContent.trim()), ["Darstellung", "Lernen", "Fächereinstellungen", "Datenschutz & Cookies"]);
    assert.equal(app.get("settingsAccountTitle"), null);
    assert.equal(app.get("cloudSettings").parentElement.id, "profileScreen");
    assert.equal(app.get("profileScreen").hidden, true, "Settings overview leaves account controls on the separate profile screen");
    assert.ok(app.get("settingsSearchResults").hidden);
    for (const [row, page, controls] of [
      ["settingsAppearanceGroup","settingsAppearanceScreen", ["themeSettings", "accentSettings", "displaySettings"]],
      ["settingsLearningGroup","settingsLearningScreen", ["dashboardSettings", "dailyGoalSettings"]],
      ["settingsSubjectsGroup","settingsSubjectsScreen", ["settingsMajorSubjectsButton", "settingsMinorSubjectsButton"]],
      ["settingsHelpGroup","settingsPrivacyScreen", ["offlineSettings", "privacySettings", "helpCenterSettings", "updateSheetsSettings"]]
    ]) {
      assert.equal(app.get(row).tagName, "BUTTON");
      assert.equal(app.get(row).getAttribute("aria-controls"), page);
      assert.equal(app.get(page).getAttribute("data-back-target"), "settingsScreen");
      assert.ok(app.get(page).hidden);
      const original = controls.map(id => app.get(id));
      await app.get(row).click(); assert.equal(screen(app), page);
      assert.equal(app.get("settingsScreen").hidden, true);
      assert.equal(app.get("settingsButton").hidden, true);
      assert.deepEqual(app.get(page).querySelectorAll("[data-setting]"), original);
      await app.get("backButton").click(); assert.equal(screen(app), "settingsScreen");
      assert.equal(app.document.activeElement.id, row);
    }
    for (const id of ["dashboardSettings", "accentSettings", "dailyGoalSettings", "offlineSettings", "privacySettings", "helpCenterSettings", "updateSheetsSettings"]) {
      const item = app.get(id); assert.equal(item.tagName, "DETAILS"); assert.ok(item.querySelector("summary .settings-chevron"), id);
      assert.equal(item.open, false); assert.equal(item.getAttribute("name"), "settings-options");
    }
    for (const id of ["cloudSettings", "themeSettings", "displaySettings"]) { assert.equal(app.get(id).querySelector("summary"), null); assert.equal(app.get(id).tagName, "DIV"); }
    assert.equal(app.get("cloudSignIn").textContent, "Mit Google anmelden"); assert.equal(app.get("cloudStatus").textContent, "");
    assert.equal(app.get("fullscreenSettingsButton").textContent, "Vollbild starten"); assert.equal(app.get("fullscreenStatus").textContent, "");
  });
  await check("Search matches category, case, umlauts and synonyms without opening panels until selected", async () => {
    const app = fresh(); await app.get("settingsButton").click();
    app.get("dailyGoalSettings").open = true;
    const data = Array.from(app.stored);
    await search(app, " DARSTELLUNG "); assert.deepEqual(visible(app), ["themeSettings", "accentSettings", "displaySettings"]);
    assert.equal(app.get("settingsCategoryRows").hidden, true);
    assert.equal(app.get("accentSettings").open, false);
    await search(app, "darstellung gruen"); assert.deepEqual(visible(app), ["accentSettings"]);
    await search(app, "WEISS"); assert.deepEqual(visible(app), ["accentSettings"]);
    await search(app, "fehlerwörter"); assert.deepEqual(visible(app), ["dashboardSettings"]);
    await search(app, "statistik"); assert.deepEqual(visible(app), ["dashboardSettings"]);
    await app.get("settingsSearchClear").click(); assert.equal(visible(app).length, 0);
    assert.equal(app.get("settingsCategoryRows").hidden, false);
    assert.equal(app.get("dailyGoalSettings").open, true);
    assert.equal(app.get("themeSettings").getAttribute("name"), null, "Direct theme controls need no accordion");
    assert.equal(app.document.activeElement.id, "settingsSearch"); assert.deepEqual(Array.from(app.stored), data);
  });
  await check("Settings category filters combine with the query and keep their selection after Back", async () => {
    const app = fresh(); await app.get("settingsButton").click();
    const button = app.get("settingsSearchFilterButton"), panel = app.get("settingsSearchFilters");
    await button.click();
    await panel.querySelector('[data-filter-value="learning"]').click();
    assert.deepEqual(visible(app), ["dashboardSettings", "dailyGoalSettings"]);
    await search(app, "statistik"); assert.deepEqual(visible(app), ["dashboardSettings"]);
    await result(app, "dashboardSettings").click();
    assert.equal(screen(app), "settingsLearningScreen");
    await app.get("backButton").click();
    assert.equal(screen(app), "settingsScreen");
    assert.equal(button.getAttribute("aria-label"), "Filter (1 aktiv)");
    assert.deepEqual(visible(app), ["dashboardSettings"]);
    await app.get("settingsSearchClear").click();
    assert.deepEqual(visible(app), ["dashboardSettings", "dailyGoalSettings"]);
  });
  await check("Settings keeps Home and Back together, hides the gear, and retains editable error-word targets", async () => {
    const app = fresh();
    assert.equal(app.get("homeButton").hidden, true);
    assert.equal(app.document.querySelector(".app-wordmark"), null);
    await app.get("settingsButton").click();
    assert.equal(app.get("homeButton").hidden, false);
    assert.equal(app.get("settingsButton").hidden, true);
    assert.equal(app.get("backButton").hidden, false);
    assert.equal(app.get("errorWordSettings").closest("#settingsScreen"), null);
    assert.ok(app.get("errorWordSettings").closest("#dashboardScreen"));
    await search(app, "Fehlerwörter");
    assert.deepEqual(visible(app), ["dashboardSettings"]);
    await result(app, "dashboardSettings").click();
    await app.get("dashboardButton").click();
    app.get("errorTargetInput").value = "4";
    await app.get("errorTargetForm").dispatch("submit");
    assert.equal(app.run("newErrorSuccessTarget"), 4);
    assert.equal(app.get("homeButton").hidden, false);
    assert.equal(app.get("settingsButton").hidden, false);
    const reopened = createApp(html, app.stored);
    assert.equal(reopened.run("newErrorSuccessTarget"), 4);
  });
  await check("Mobile side navigation closes, opens the profile and returns to the previous screen", async () => {
    const app = fresh();
    const toggle = app.get("siteNavigationToggle"), sidebar = app.get("siteSidebar"), close = app.get("siteSidebarClose");
    const sidebarProfile = app.get("siteSidebarProfile");
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.notEqual(sidebar.getAttribute("inert"), null);
    await toggle.click();
    assert.equal(toggle.getAttribute("aria-expanded"), "true");
    assert.equal(sidebar.getAttribute("inert"), null);
    assert.equal(app.document.activeElement, close);
    await close.click();
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.equal(app.document.activeElement, toggle);
    await app.get("settingsButton").click();
    await toggle.click(); await sidebarProfile.click();
    assert.equal(screen(app), "profileScreen");
    assert.equal(sidebarProfile.getAttribute("aria-current"), "page");
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.equal(app.document.activeElement.id, "profileTitle");
    await app.get("backButton").click();
    assert.equal(screen(app), "settingsScreen");
    assert.equal(app.get("siteSidebarSettings").getAttribute("aria-current"), "page");
  });
  await check("Empty results, text-only input, Enter, Escape and reentering Settings remain usable", async () => {
    const app = fresh(); await app.get("settingsButton").click();
    await search(app, '<img src=x onerror="alert(1)">'); assert.equal(visible(app).length, 0);
    assert.match(app.get("settingsSearchStatus").textContent, /Keine Einstellung/); assert.equal(app.get("settingsSearchStatus").classList.contains("visually-hidden"), false);
    assert.equal(app.get("settingsSearchStatus").children.length, 0);
    await app.get("settingsSearch").dispatch("keydown", { key: "Escape" }); assert.equal(visible(app).length, 0);
    assert.equal(app.get("settingsCategoryRows").hidden, false);
    await search(app, "login"); await app.get("settingsSearch").dispatch("keydown", { key: "Enter" });
    assert.equal(screen(app), "profileScreen");
    assert.equal(app.document.activeElement.id, "profileTitle");
    let signInOfferVisible = true;
    for (let node = app.get("cloudSignIn"); node && node.id !== "profileScreen"; node = node.parentElement) {
      if (node.hidden) signInOfferVisible = false;
    }
    assert.equal(signInOfferVisible, false, "The profile does not offer Google sign-in");
    assert.equal(app.run("cloudSDK"), null, "Selecting a search result does not trigger login");
    await app.get("backButton").click(); assert.equal(screen(app), "settingsScreen");
    assert.equal(app.get("settingsSearch").value, "login", "The search is still present when returning from the profile");
    await search(app, "Tagesziel"); await app.get("settingsSearch").dispatch("keydown", { key: "Enter" }); assert.equal(app.document.activeElement.tagName, "SUMMARY");
    assert.equal(screen(app), "settingsLearningScreen");
    await app.get("backButton").click(); assert.equal(screen(app), "settingsScreen");
    assert.equal(app.get("settingsSearch").value, "Tagesziel");
    assert.equal(app.document.activeElement, result(app, "dailyGoalSettings"));
    await app.get("backButton").click(); await app.get("settingsButton").click();
    assert.equal(app.get("settingsSearch").value, ""); assert.equal(app.get("profileScreen").hidden, true);
    await search(app, "nichts"); app.run("showScreen(dashboardScreen)"); await app.get("dailyGoalOverview").click();
    assert.equal(app.get("dailyGoalSettings").open, true);
    assert.equal(screen(app), "settingsLearningScreen", "Dashboard shortcut reaches the actual learning page");
  });
  await check("Editing a search result uses the existing preference controls and survives reopening", async () => {
    const app = fresh(); await app.get("settingsButton").click(); await search(app, "Dunkelmodus");
    await result(app, "themeSettings").click();
    app.get("darkModeToggle").checked = true; await app.get("darkModeToggle").dispatch("change");
    assert.equal(app.run("themeMode"), "dark"); assert.equal(app.stored.get("vokabelkarten-theme-v1"), "dark");
    assert.equal(app.get("themeStatus").textContent, "");
    const blue = accentButton(app, "blue");
    await app.get("backButton").click(); await search(app, "Akzent"); await result(app, "accentSettings").click(); await blue.click();
    assert.equal(app.stored.get("vokabelkarten-accent"), "blue"); assert.equal(app.get("accentStatus").textContent, "");
    assert.equal(blue.getAttribute("aria-pressed"), "true");
    assert.equal(accentButton(app, "orange").getAttribute("aria-pressed"), "false");
    const reopened = createApp(html, app.stored); assert.equal(reopened.run("themeMode"), "dark"); assert.equal(reopened.run("selectedAccent"), "blue");
    assert.equal(reopened.get("darkModeToggle").checked, true);
    reopened.get("darkModeToggle").checked = false; await reopened.get("darkModeToggle").dispatch("change");
    assert.equal(reopened.run("themeMode"), "light"); assert.equal(reopened.stored.get("vokabelkarten-theme-v1"), "light");
    assert.equal(app.get("progressStorageNote").textContent, ""); assert.equal(app.get("customStorageNote").textContent, "");
  });
  await check("Blocked or full storage still gives warnings instead of a false saved message", async () => {
    for (const mode of ["blocked", "full"]) {
      const app = fresh({ configureStorage(raw, ctx, win) {
        if (mode === "blocked") Object.defineProperty(win, "localStorage", { get() { throw Error("blocked"); } });
        else raw.setItem = () => { throw Error("quota"); };
      } });
      app.get("darkModeToggle").checked = true; await app.get("darkModeToggle").dispatch("change");
      await accentButton(app, "blue").click();
      assert.match(app.get("themeStatus").textContent, /geöffnete Seite/); assert.match(app.get("accentStatus").textContent, /geöffnete Seite/);
      app.run("applyDailyGoal(15)"); assert.match(app.get("dailyGoalStatus").textContent, /geöffnete Seite/);
      app.run('chooseLearningMode(groups[0].entries.slice(0,2)); startModeSession("cards"); revealAnswer(); rateCard(false); saveProgress();');
      assert.ok(app.get("progressStorageNote").textContent.length > 0);
    }
  });
  await check("Fullscreen search respects installed-app visibility and still reports failures", async () => {
    const installed = fresh({}, "standalone"); await search(installed, "Vollbild"); assert.equal(visible(installed).length, 0);
    await installed.get("settingsSearchClear").click(); assert.equal(installed.get("displaySettings").hidden, true);
    const app = fresh(); await search(app, "Vollbild"); await app.get("fullscreenSettingsButton").click();
    assert.equal(app.get("fullscreenLabel").textContent, "Vollbild beenden"); assert.equal(app.get("fullscreenStatus").textContent, "");
    await app.get("fullscreenSettingsButton").click(); app.document.fullscreenEnabled = false;
    await app.get("fullscreenSettingsButton").click(); assert.match(app.get("fullscreenStatus").textContent, /nicht verfügbar/);
  });
  await check("Hidden Google action preserves its login handler, account status, first-import consent and logout with an isolated SDK stub", async () => {
    const app = fresh(); let login = 0, logout = 0, reload = 0;
    const sdk = { observe() {}, async login() { login++; }, async logout() { logout++; }, watch() { return () => {}; }, async head() { return null; } };
    app.ctx.settingsTestSDK = sdk; app.run("cloudSDK = settingsTestSDK");
    app.window.location = { reload: () => { reload++; } };
    await app.get("settingsButton").click();
    await search(app, "Konto"); await result(app, "cloudSettings").click();
    assert.equal(screen(app), "profileScreen");
    // The test drives the preserved handler without presenting an account action.
    await app.get("cloudSignIn").click(); assert.equal(login, 1, app.get("cloudStatus").textContent);
    await app.run('cloudAuthChanged({uid:"settings-test",name:"Testkonto"})');
    assert.equal(app.get("cloudSignIn").hidden, true); assert.equal(app.get("cloudSignOut").hidden, false); assert.equal(app.get("cloudSyncNow").hidden, false);
    assert.match(app.get("cloudStatus").textContent, /Testkonto/); assert.equal(app.run("cloudChoice.uid"), "settings-test");
    await app.get("cloudCancel").click(); assert.equal(app.run("cloudChoice"), null);
    assert.equal(app.run("cloudUser"), null); assert.equal(logout, 1); assert.equal(reload, 1);
    await app.run('cloudAuthChanged({uid:"settings-test",name:"Testkonto"})');
    app.run('cloudError({code:"permission-denied"})'); assert.match(app.get("cloudStatus").textContent, /Cloud-Zugriff ist gesperrt/);
    await app.get("cloudSignOut").click(); assert.equal(logout, 2); assert.equal(reload, 2);
    await app.run("cloudAuthChanged(null)"); assert.equal(app.get("cloudStatus").textContent, ""); assert.equal(app.get("cloudSignIn").hidden, false);
  });
  await check("Compact Starten keeps disabled selection, actual chosen units and the same start action", async () => {
    const app = fresh();
    await app.get("englishSubjectButton").click(); await app.get("vocabularyButton").click(); await app.get("schoolVocabularyButton").click();
    await app.get("gradeGrid").children[0].click();
    assert.equal(app.get("startButton").textContent.trim(), "Start");
    await app.get("clearButton").click(); assert.equal(app.get("startButton").disabled, true);
    await app.get("selectAllButton").click(); const selected = app.run("selectedWordCount()");
    await app.get("startButton").click(); assert.equal(app.run("currentScreen.id"), "modeScreen"); assert.equal(app.run("availableCards.length"), selected);
  });
  console.log("Completed " + count + " Settings/search/action checks with synthetic data. Browser layout and real Firebase are not exercised.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
