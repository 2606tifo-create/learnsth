    function colorChannels(hex) {
      return [1, 3, 5].map(function (index) { return parseInt(hex.slice(index, index + 2), 16); });
    }

    function blendColor(color, target, amount) {
      const from = colorChannels(color);
      const to = colorChannels(target);
      return "#" + from.map(function (channel, index) {
        return Math.round(channel + (to[index] - channel) * amount).toString(16).padStart(2, "0");
      }).join("");
    }

    function designLuminance(hex) {
      const values = colorChannels(hex).map(function (v) { const c = v / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
      return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
    }

    function designContrast(a, b) {
      const x = designLuminance(a), y = designLuminance(b);
      return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
    }

    function designReadableAccent(color, background, dark) {
      let result = color;
      const backgrounds = Array.isArray(background) ? background : [background];
      for (let step = 0; step <= 20 && backgrounds.some(function (surface) { return designContrast(result, surface) < 4.5; }); step += 1) result = blendColor(color, dark ? "#ffffff" : "#000000", step / 20);
      return result;
    }

    function applyAccent(id, persist = false) {
      const accentId = id === "teal" ? "white" : id;
      const custom = createAccentColorRules().normalizeHex(accentId);
      const option = custom ? {id:custom,color:custom} : accentOptions.find(function (item) { return item.id === accentId; }) || accentOptions[0];
      selectedAccent = option.id;
      const color = option.color;
      const isWhite = option.id === "white";
      const themeColor = option.seed || color;
      const dark = themeMode === "dark";
      const surface = dark ? "#1d2429" : "#ffffff";
      const page = dark ? "#101518" : "#ffffff";
      const feature = blendColor(themeColor, dark ? "#1d252b" : "#ffffff", dark ? .78 : .66);
      const focusSurface = blendColor(themeColor, dark ? "#243139" : "#ffffff", dark ? .70 : .64);
      const iconSurface = blendColor(themeColor, dark ? "#22313b" : "#ffffff", dark ? .60 : .47);
      const secondary = blendColor(themeColor, dark ? "#252f36" : "#f0f3f7", dark ? .94 : .96);
      const line = blendColor(themeColor, dark ? "#38434a" : "#d7e1e8", .90);
      const darkInk = custom ? "#000000" : "#17202f";
      const onAccent = designContrast(color, "#ffffff") >= designContrast(color, darkInk) ? "#ffffff" : darkInk;
      const selected = blendColor(themeColor, surface, dark ? .80 : .82);
      const textSurfaces = [surface, page, selected, focusSurface, feature, iconSurface, secondary];
      const strong = designReadableAccent(isWhite ? (dark ? "#eef2f7" : "#46546a") : color, textSurfaces, dark);
      const properties = {
        "--surface": surface, "--surface-rgb": colorChannels(surface).join(","),
        "--ink": dark ? "#edf4fa" : "#111c27", "--muted": designReadableAccent(dark ? "#b2bec9" : "#58636f", textSurfaces, dark),
        "--green": designReadableAccent(dark ? "#88ddb0" : "#17673b", textSurfaces, dark),
        "--red": designReadableAccent(dark ? "#ffa4a5" : "#a62f30", textSurfaces, dark),
        "--accent": color, "--accent-strong": strong, "--accent-outline": strong,
        "--on-control": designContrast(strong, "#ffffff") >= designContrast(strong, "#111c27") ? "#ffffff" : "#111c27",
        "--on-accent": onAccent, "--accent-button-border": custom ? strong : isWhite ? "#cbd2dd" : "transparent",
        "--accent-rgb": colorChannels(themeColor).join(","), "--shadow-rgb": dark ? "0,0,0" : "25,35,51",
        "--paper": surface, "--paper-rgb": colorChannels(surface).join(","), "--card-rgb": colorChannels(surface).join(","),
        "--cream": page, "--line": line, "--page": page,
        "--halo": "transparent", "--feature": feature, "--focus-surface": focusSurface,
        "--icon-surface": iconSurface, "--nav-surface": blendColor(themeColor, dark ? "#23313a" : "#ffffff", .88),
        "--selected": selected, "--hover-line": strong, "--secondary": secondary,
        "--secondary-line": line, "--round": selected,
        "--progress-track": blendColor(themeColor, dark ? "#30383d" : "#edf1f4", .84), "--progress-start": blendColor(color, surface, .25),
        "--card-line": line, "--hard-bg": page,
        "--hard-line": line, "--repeat-bg": page
      };
      Object.keys(properties).forEach(function (name) {
        document.documentElement.style.setProperty(name, properties[name]);
      });
      document.documentElement.dataset.theme = themeMode;
      document.documentElement.dataset.palette = "mono";
      document.querySelector('meta[name="theme-color"]').content = page;
      accentGrid.querySelectorAll("button").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.accent === selectedAccent));
        const choice = accentOptions.find(function (item) { return item.id === button.dataset.accent; });
        button.hidden = Boolean(choice?.legacyOnly && choice.id !== selectedAccent);
      });
      const customButton=document.getElementById("accentCustomButton");
      if(customButton){customButton.setAttribute("aria-pressed",String(Boolean(custom)));customButton.textContent=custom?"Farbkreis · "+custom:"Eigene Farbe im Farbkreis";}
      if (persist || id === "teal") {
        try {
          appStorage.setItem("vokabelkarten-accent", selectedAccent);
          accentStored = !(typeof browserStorage !== "undefined" && browserStorage.isTemporary());
        } catch (error) {
          accentStored = false;
        }
      }
      updateAnimatedText(accentStatus, accentStored ? "" : "Farbe nur für diese geöffnete Seite gespeichert.");
    }

    function setThemeMode(mode, persist = false) {
      themeMode = mode === "dark" ? "dark" : "light";
      let stored = true;
      if (persist) {
        try { appStorage.setItem("vokabelkarten-theme-v1", themeMode); }
        catch (error) { stored = false; }
      }
      document.getElementById("darkModeToggle").checked = themeMode === "dark";
      applyAccent(selectedAccent);
      document.getElementById("themeStatus").textContent = stored && !(typeof browserStorage !== "undefined" && browserStorage.isTemporary())
        ? "" : "Darstellung nur für diese geöffnete Seite gespeichert.";
    }

    const darkModeToggle = document.getElementById("darkModeToggle");
    darkModeToggle.addEventListener("change", function () {
      setThemeMode(darkModeToggle.checked ? "dark" : "light", true);
    });

    function renderAccentOptions() {
      accentOptions.forEach(function (option) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "color-option";
        button.dataset.accent = option.id;
        button.hidden = Boolean(option.legacyOnly && option.id !== selectedAccent);
        button.style.setProperty("--swatch", option.color);
        button.setAttribute("aria-pressed", String(option.id === selectedAccent));
        button.setAttribute("aria-label", option.name + " als Akzentfarbe");
        const swatch = document.createElement("span");
        swatch.className = "color-swatch";
        swatch.setAttribute("aria-hidden", "true");
        swatch.innerHTML = '<svg class="material-icon " data-symbol="check" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="m382-354 339-339q12-12 28-12t28 12q12 12 12 28.5T777-636L410-268q-12 12-28 12t-28-12L182-440q-12-12-11.5-28.5T183-497q12-12 28.5-12t28.5 12l142 143Z"/></svg>';
        button.appendChild(swatch);
        addText(button, "span", "", option.name);
        button.addEventListener("click", function () { applyAccent(option.id, true); });
        accentGrid.appendChild(button);
      });
    }

