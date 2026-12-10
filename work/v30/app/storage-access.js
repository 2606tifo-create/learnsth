    "use strict";

    const browserStorage = LearnnovasBrowserStorage.create(function () { return window.localStorage; }, {
      onChange: showBrowserStorageNotice
    });
    const rawAppStorage = browserStorage.storage;
    const cloudSessionStorage = LearnnovasBrowserStorage.create(function () { return window.sessionStorage; });
    const cloudWorkspace = LearnnovasCloudWorkspace.create(rawAppStorage, cloudSessionStorage.storage, { onWrite: cloudLocalChanged });
    const appStorage = cloudWorkspace.storage;

    // Only accepted preference writes may be retried here. Learning stores own
    // their journals, pending edits and merges; raw account metadata is excluded.
    const retryableLocalSettings=new Set(["vokabelkarten-accent","vokabelkarten-theme-v1","vokabelkarten-daily-goal-v1","learnnovas-error-target-v1","learnnovas-paper-help-seen-v1","vokabelkarten-release-seen-v1","learnsth-launch-v1"]);
    function retryLocalSettings(){
      cloudWorkspace.assertCurrent();
      const welcomeKey=LearnnovasCloudWorkspace.prefix+"welcome-seen";
      browserStorage.retryFailedWrites((key,operation,value)=>{
        cloudWorkspace.assertCurrent();
        return operation==="set"&&(retryableLocalSettings.has(cloudWorkspace.translate(key))||key===welcomeKey&&value==="1");
      },(key,_operation,value)=>{
        cloudWorkspace.assertCurrent();
        if(key===welcomeKey)rawAppStorage.setItem(key,value);
        else {
          const setting=cloudWorkspace.translate(key);appStorage.setItem(setting,value);
          if(!browserStorage.isTemporary()){
            if(setting==="vokabelkarten-theme-v1"&&value===themeMode)setThemeMode(themeMode);
            if(setting==="vokabelkarten-accent"&&value===selectedAccent){accentStored=true;applyAccent(selectedAccent);}
            if(setting==="vokabelkarten-daily-goal-v1"&&value===JSON.stringify({version:1,minutes:dailyGoalMinutes})){dailyGoalStorageAvailable=true;updateDailyGoalForm();updateDashboardStorageStatus();}
            if(setting==="learnnovas-error-target-v1"&&value===String(newErrorSuccessTarget)&&document.getElementById("errorTargetInput").valueAsNumber===newErrorSuccessTarget)document.getElementById("errorTargetStatus").textContent="Gespeichert.";
          }
        }
      });
    }

    function showBrowserStorageNotice(state) {
      const notice = document.getElementById("browserStorageNotice");
      notice.hidden = !state.temporary && state.failedWrites.length === 0;
      notice.textContent = state.temporary
        ? "Speichern gesperrt. Neue Änderungen bleiben nur in diesem Tab. Lass ihn geöffnet."
        : "Änderungen sind noch nicht gespeichert. Lass diesen Tab geöffnet und versuche es erneut.";
      if(!state.temporary&&state.failureKinds?.includes("quota"))notice.textContent="Speicher voll. Neue Änderungen sind noch nicht gesichert. Lass diesen Tab geöffnet.";
      else if(!state.temporary&&state.failureKinds?.includes("blocked"))notice.textContent="Speichern ist blockiert. Neue Änderungen sind noch nicht gesichert. Prüfe die Website-Berechtigungen.";
    }

    // Jede Karte: [Englisch, Deutsch, feste Kennung]. Die bisherigen Kennungen bleiben erhalten.
    // Beim Einfügen oder Verschieben die Kennung mitnehmen, niemals neu nummerieren oder wiederverwenden.
    // Neue Karten erhalten einmalig eine neue eindeutige Kennung, unabhängig von Position und Unit.
