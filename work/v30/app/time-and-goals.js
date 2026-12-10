    function localUsageDay(timestamp) {
      const date = new Date(timestamp);
      return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    }

    function readTimeDays(storageKey, onInvalid) {
      const saved = appStorage.getItem(storageKey);
      if (!saved) return new Map();
      try {
        const data = JSON.parse(saved);
        requireProgress(data && data.version === 1 && Array.isArray(data.days));
        const days = new Map();
        data.days.forEach(function (entry) {
          requireProgress(Array.isArray(entry) && /^\d{4}-\d{2}-\d{2}$/.test(entry[0]));
          const date = new Date(entry[0] + "T12:00:00Z");
          requireProgress(Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === entry[0]);
          requireProgress(Number.isFinite(entry[1]) && entry[1] >= 0 && entry[1] <= Number.MAX_SAFE_INTEGER);
          requireProgress(!days.has(entry[0]));
          days.set(entry[0], entry[1]);
        });
        return days;
      } catch (error) {
        onInvalid();
        return new Map();
      }
    }

    function readUsageDays() {
      return readTimeDays(usageStorageKey, function () { usageLoadWarning = true; });
    }

    function readLearningDays() {
      return readTimeDays(learningTimeStorageKey, function () { learningLoadWarning = true; });
    }

    function loadUsage() {
      try { usageDays = readUsageDays(); }
      catch (error) { usageStorageAvailable = false; }
    }

    function loadLearningTime() {
      try { learningDays = readLearningDays(); }
      catch (error) { learningStorageAvailable = false; }
    }

    function validDailyGoal(minutes) {
      return Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440;
    }

    function loadDailyGoal() {
      let saved;
      try { saved = appStorage.getItem(dailyGoalStorageKey); }
      catch (error) { dailyGoalStorageAvailable = false; }
      if (saved) {
        try {
          const data = JSON.parse(saved);
          requireProgress(data && data.version === 1 && validDailyGoal(data.minutes));
          dailyGoalMinutes = data.minutes;
        } catch (error) { dailyGoalLoadWarning = true; }
      }
      renderDailyGoalSettings();
    }

    function updateDailyGoalForm(showError = false) {
      const minutes = dailyGoalInput.valueAsNumber;
      const valid = validDailyGoal(minutes);
      dailyGoalSave.disabled = !valid;
      dailyGoalInput.setAttribute("aria-invalid", String(!valid && showError));
      dailyGoalStatus.classList.toggle("is-error", !valid && showError);
      const message = !valid ? "Gib eine ganze Zahl von 1 bis 1440 ein."
        : dailyGoalLoadWarning ? "Das frühere Tagesziel konnte nicht geladen werden. Wähle eine neue Zeit."
        : !dailyGoalStorageAvailable ? "Tagesziel nur für diese geöffnete Seite gespeichert."
        : minutes !== dailyGoalMinutes ? "Noch nicht gespeichert." : "";
      if (dailyGoalStatus.textContent !== message) dailyGoalStatus.textContent = message;
      return valid;
    }

    function renderDailyGoalSettings() {
      dailyGoalInput.value = String(dailyGoalMinutes || 10);
      dailyGoalSettings.querySelectorAll("[data-minutes]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(Number(button.dataset.minutes) === dailyGoalMinutes));
      });
      updateDailyGoalForm();
    }

    function applyDailyGoal(minutes) {
      if (!validDailyGoal(minutes)) return;
      flushLearningTime();
      dailyGoalMinutes = minutes;
      dailyGoalLoadWarning = false;
      try {
        appStorage.setItem(dailyGoalStorageKey, JSON.stringify({ version: 1, minutes: minutes }));
        dailyGoalStorageAvailable = !(typeof browserStorage !== "undefined" && browserStorage.isTemporary());
      } catch (error) { dailyGoalStorageAvailable = false; }
      dailyGoalInput.blur();
      renderDailyGoalSettings();
      renderDailyGoal();
      recordGoalDays();
      renderGoalStreak();
      updateDashboardStorageStatus();
      animateContent(dailyGoalStatus, 0);
    }

    function learningToday(timestamp = Date.now()) {
      const day = localUsageDay(timestamp);
      return (learningDays.get(day) || 0) + (pendingLearning.get(day) || 0);
    }

    function liveLearningToday() {
      const timestamp = Date.now();
      let milliseconds = learningToday(timestamp);
      if (learningStartedAt !== null && document.visibilityState === "visible" && document.hasFocus()) {
        const elapsed = Math.round(performance.now() - learningStartedAt);
        if (elapsed > 0 && elapsed <= 45000) {
          const midnight = new Date(timestamp);
          midnight.setHours(0, 0, 0, 0);
          milliseconds += Math.min(elapsed, timestamp - midnight.getTime());
        }
      }
      return milliseconds;
    }

    function describeGoalTime(milliseconds) {
      const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
      const minutes = Math.floor(seconds / 60);
      const rest = seconds % 60;
      if (!seconds) return "0 Min.";
      if (!minutes) return rest + " Sek.";
      return minutes + " Min." + (rest ? " " + rest + " Sek." : "");
    }

    function renderDailyGoal() {
      const milliseconds = liveLearningToday();
      const minutes = Math.floor(milliseconds / 60000);
      const percent = dailyGoalMinutes ? Math.min(100, milliseconds / (dailyGoalMinutes * 60000) * 100) : 0;
      const complete = dailyGoalMinutes !== null && percent >= 100;
      const remaining = dailyGoalMinutes ? Math.max(0, dailyGoalMinutes * 60000 - milliseconds) : 0;
      dailyGoalOverview.classList.toggle("is-complete", complete);
      dailyGoalCaption.textContent = complete ? "Ziel erreicht" : "Tagesziel";
      dailyGoalValue.textContent = dailyGoalMinutes ? minutes + " / " + dailyGoalMinutes + " Min." : "Festlegen";
      dailyGoalFill.style.width = percent + "%";
      animateProgress(dailyGoalFill);
      dailyGoalDetails.classList.toggle("has-daily-goal", dailyGoalMinutes !== null);
      dailyGoalProgressText.textContent = dailyGoalMinutes
        ? "Heute " + describeGoalTime(milliseconds) + " von " + dailyGoalMinutes + " Min."
        : "Genutzte Zeit";
      dailyGoalRemaining.hidden = dailyGoalMinutes === null;
      dailyGoalRemaining.textContent = complete ? "Tagesziel erreicht."
        : "Noch " + describeGoalTime(Math.ceil(remaining / 1000) * 1000) + " bis zum Tagesziel.";
      dailyGoalOverview.setAttribute("aria-label", dailyGoalMinutes
        ? "Tagesziel: heute " + minutes + " von " + dailyGoalMinutes + " Minuten gelernt. " + (complete ? "Ziel erreicht. " : "Noch " + Math.ceil(remaining / 60000) + " Minuten. ") + "Tagesziel in den Einstellungen ändern."
        : "Tagesziel in den Einstellungen festlegen");
    }

    function updateDashboardStorageStatus() {
      const status = typeof browserStorage !== "undefined" && browserStorage.isTemporary()
        ? "Deine Daten bleiben nur in dieser geöffneten Seite. Beim Neuladen oder Schließen gehen neue Fortschritte und Änderungen verloren."
        : !usageStorageAvailable || !progressStorageAvailable || !learningStorageAvailable || !dailyGoalStorageAvailable || !goalStreakStorageAvailable
        ? "Dein Browser konnte die Daten nicht dauerhaft speichern."
        : usageLoadWarning ? "Die frühere Zeitstatistik konnte nicht geladen werden. Die Zeitmessung beginnt neu."
        : learningLoadWarning ? "Die frühere Lernzeit konnte nicht geladen werden. Die Lernzeitmessung beginnt neu."
        : goalStreakLoadWarning ? "Die frühere Serie konnte nicht vollständig geladen werden. Deine Lernzeiten bleiben erhalten."
        : "";
      if (dashboardStorageStatus.textContent !== status) dashboardStorageStatus.textContent = status;
    }

    function saveUsage() {
      try {
        // Merge newly measured time with the latest local data from other tabs.
        const days = readUsageDays();
        pendingUsage.forEach(function (milliseconds, day) { days.set(day, (days.get(day) || 0) + milliseconds); });
        if (pendingUsage.size) appStorage.setItem(usageStorageKey, JSON.stringify({ version: 1, days: Array.from(days).sort() }));
        usageDays = days;
        pendingUsage.clear();
        usageStorageAvailable = true;
      } catch (error) { usageStorageAvailable = false; }
      updateDashboardStorageStatus();
    }

    function saveLearningTime() {
      const changedDays = Array.from(pendingLearning.keys());
      try {
        const days = readLearningDays();
        pendingLearning.forEach(function (milliseconds, day) { days.set(day, (days.get(day) || 0) + milliseconds); });
        if (pendingLearning.size) appStorage.setItem(learningTimeStorageKey, JSON.stringify({ version: 1, days: Array.from(days).sort() }));
        learningDays = days;
        pendingLearning.clear();
        learningStorageAvailable = true;
      } catch (error) { learningStorageAvailable = false; }
      recordGoalDays(changedDays);
      updateDashboardStorageStatus();
    }

    function readGoalDays() {
      const saved = appStorage.getItem(goalStreakStorageKey);
      if (!saved) return null;
      try {
        const data = JSON.parse(saved);
        requireProgress(data && data.version === 1 && Array.isArray(data.days));
        const days = new Set();
        data.days.forEach(function (day) {
          const date = typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(day + "T12:00:00Z") : null;
          if (date && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day) days.add(day);
          else goalStreakLoadWarning = true;
        });
        return days;
      } catch (error) { goalStreakLoadWarning = true; return new Set(); }
    }

    function loadGoalStreak() {
      try {
        const saved = readGoalDays();
        if (saved) completedGoalDays = saved;
        else {
          // Existing learning times have no historic goal values. Import them
          // once using the user's saved goal; later changes never erase a day.
          if (dailyGoalMinutes !== null) learningDays.forEach(function (milliseconds, day) {
            if (day <= localUsageDay(Date.now()) && milliseconds >= dailyGoalMinutes * 60000) completedGoalDays.add(day);
          });
          appStorage.setItem(goalStreakStorageKey, JSON.stringify({ version: 1, days: Array.from(completedGoalDays).sort() }));
        }
      } catch (error) { goalStreakStorageAvailable = false; }
      recordGoalDays();
    }

    function recordGoalDays(changedDays = []) {
      try {
        const saved = readGoalDays();
        if (saved) saved.forEach(function (day) { completedGoalDays.add(day); });
        const before = completedGoalDays.size;
        if (dailyGoalMinutes !== null) {
          const today = localUsageDay(Date.now());
          new Set(changedDays.concat(today)).forEach(function (day) {
            const milliseconds = (learningDays.get(day) || 0) + (pendingLearning.get(day) || 0);
            if (day <= today && milliseconds >= dailyGoalMinutes * 60000) completedGoalDays.add(day);
          });
        }
        if (!saved || completedGoalDays.size !== saved.size || completedGoalDays.size !== before) {
          appStorage.setItem(goalStreakStorageKey, JSON.stringify({ version: 1, days: Array.from(completedGoalDays).sort() }));
        }
        goalStreakStorageAvailable = true;
      } catch (error) { goalStreakStorageAvailable = false; }
    }

    function goalStreak(timestamp = Date.now()) {
      const today = localUsageDay(timestamp);
      const todayComplete = completedGoalDays.has(today) || (dailyGoalMinutes !== null && learningToday(timestamp) >= dailyGoalMinutes * 60000);
      const date = new Date(timestamp);
      date.setHours(12, 0, 0, 0);
      if (!todayComplete) date.setDate(date.getDate() - 1);
      let count = 0;
      while ((localUsageDay(date.getTime()) === today && todayComplete) || completedGoalDays.has(localUsageDay(date.getTime()))) {
        count++;
        date.setDate(date.getDate() - 1);
      }
      return { count: count, todayComplete: todayComplete };
    }

    function renderGoalStreak() {
      const streak = goalStreak();
      const days = document.getElementById("streakDays");
      if (days.textContent !== String(streak.count)) days.textContent = String(streak.count);
      document.getElementById("streakUnit").textContent = streak.count === 1 ? "Tag" : "Tage";
      document.getElementById("streakHint").textContent = dailyGoalMinutes === null
        ? "Lege in den Einstellungen ein Tagesziel fest."
        : streak.todayComplete ? "Tagesziel heute erreicht. Weiter so!"
        : streak.count ? "Erreiche heute dein Tagesziel und führe die Serie fort."
        : "Erreiche dein Tagesziel an aufeinanderfolgenden Tagen.";
    }

    function addUsagePeriod(start, milliseconds) {
      addTimePeriod(pendingUsage, start, milliseconds);
    }

    function addTimePeriod(days, start, milliseconds) {
      const end = start + milliseconds;
      while (start < end) {
        const date = new Date(start);
        const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
        const next = Math.min(end, midnight);
        const day = localUsageDay(start);
        days.set(day, (days.get(day) || 0) + next - start);
        start = next;
      }
    }

    function flushUsage() {
      if (usageStartedAt !== null) {
        const now = performance.now();
        const elapsed = Math.round(now - usageStartedAt);
        usageStartedAt = now;
        // A suspended phone or sleeping computer must not add hours on resuming.
        if (elapsed > 0 && elapsed <= 45000) addUsagePeriod(Date.now() - elapsed, elapsed);
      }
      saveUsage();
    }

    function flushLearningTime() {
      if (learningStartedAt !== null) {
        const now = performance.now();
        const elapsed = Math.round(now - learningStartedAt);
        learningStartedAt = now;
        if (elapsed > 0 && elapsed <= 45000) addTimePeriod(pendingLearning, Date.now() - elapsed, elapsed);
      }
      saveLearningTime();
    }

    function updateUsageTracking() {
      flushUsage();
      flushLearningTime();
      const cloudBlocked = typeof cloudAwaiting !== "undefined" && cloudAwaiting;
      usageStartedAt = !cloudBlocked && document.visibilityState === "visible" && document.hasFocus() ? performance.now() : null;
      learningStartedAt = !cloudBlocked && isActiveLearningScreen() && document.visibilityState === "visible" && document.hasFocus() ? performance.now() : null;
      if (!dashboardScreen.hidden) renderDashboardUsage();
      else renderDailyGoal();
    }

    function usageSummary(timestamp = Date.now()) {
      const monday = new Date(timestamp);
      monday.setHours(0, 0, 0, 0);
      monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
      const nextMonday = new Date(monday);
      nextMonday.setDate(nextMonday.getDate() + 7);
      const firstDay = localUsageDay(monday.getTime());
      const nextWeek = localUsageDay(nextMonday.getTime());
      let weekly = 0;
      let total = 0;
      const days = new Map(usageDays);
      pendingUsage.forEach(function (milliseconds, day) { days.set(day, (days.get(day) || 0) + milliseconds); });
      if (usageStartedAt !== null && document.visibilityState === "visible" && document.hasFocus()) {
        const elapsed = Math.round(performance.now() - usageStartedAt);
        if (elapsed > 0 && elapsed <= 45000) addTimePeriod(days, timestamp - elapsed, elapsed);
      }
      days.forEach(function (milliseconds, day) {
        total += milliseconds;
        if (day >= firstDay && day < nextWeek) weekly += milliseconds;
      });
      return { today: days.get(localUsageDay(timestamp)) || 0, weekly: weekly, total: total };
    }

    function describeUsage(milliseconds) {
      const minutes = Math.floor(milliseconds / 60000);
      if (!minutes) return "Unter 1 Minute";
      const hours = Math.floor(minutes / 60);
      return hours ? hours + " Std. " + (minutes % 60) + " Min." : minutes + " Min.";
    }

    function describeDailyUse(milliseconds) {
      const seconds = Math.floor(milliseconds / 1000);
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor(seconds / 60) % 60;
      return (hours ? hours + " Std. " : "") + minutes + " Min. " + (seconds % 60) + " Sek.";
    }

    function renderDashboardUsage() {
      const summary = usageSummary();
      document.getElementById("todayMinutes").textContent = String(Math.floor(summary.today / 60000));
      document.getElementById("todayDuration").textContent = describeDailyUse(summary.today);
      document.getElementById("weeklyHours").textContent = usageHoursFormat.format(summary.weekly / 3600000);
      document.getElementById("totalHours").textContent = usageHoursFormat.format(summary.total / 3600000);
      document.getElementById("weeklyDuration").textContent = describeUsage(summary.weekly);
      document.getElementById("totalDuration").textContent = describeUsage(summary.total);
      renderDailyGoal();
      updateDashboardStorageStatus();
      renderGoalStreak();
    }

