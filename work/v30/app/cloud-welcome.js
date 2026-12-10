    const cloudWelcomeDialog = document.getElementById("cloudWelcome");
    const cloudWelcomeSeenKey = LearnnovasCloudWorkspace.prefix + "welcome-seen";
    let cloudWelcomeOpen = false, cloudWelcomeStarted = false, cloudWelcomePreviousFocus = null;

    function cloudWelcomeMessage(text) {
      if (cloudWelcomeOpen) document.getElementById("cloudWelcomeStatus").textContent = text;
    }
    function cloudWelcomeClose(continueLearning = true) {
      if (!cloudWelcomeOpen) return;
      cloudWelcomeOpen = false;
      if (typeof cloudWelcomeDialog.close === "function" && cloudWelcomeDialog.open) cloudWelcomeDialog.close();
      cloudWelcomeDialog.hidden = true;
      if (cloudWelcomePreviousFocus && cloudWelcomePreviousFocus.isConnected) cloudWelcomePreviousFocus.focus();
      else if (document.activeElement && document.activeElement.closest("#cloudWelcome") === cloudWelcomeDialog) document.activeElement.blur();
      if (continueLearning !== false) finishLaunch();
    }
    async function cloudWelcomeLogin() {
      const button = document.getElementById("cloudWelcomeSignIn");
      if (button.disabled) return;
      button.disabled = true;
      try { await cloudLogin(); } finally { button.disabled = false; }
    }
    function cloudWelcomeStart() {
      if (cloudWelcomeStarted) return;
      cloudWelcomeStarted = true;
      document.getElementById("cloudWelcomeSignIn").addEventListener("click", cloudWelcomeLogin);
      for (const id of ["cloudWelcomeLater", "cloudWelcomeClose"])
        document.getElementById(id).addEventListener("click", cloudWelcomeClose);
      cloudWelcomeDialog.addEventListener("cancel", function (event) { event.preventDefault(); cloudWelcomeClose(); });
      cloudWelcomeDialog.addEventListener("close", cloudWelcomeClose);
      cloudWelcomeDialog.addEventListener("click", function (event) { if (event.target === cloudWelcomeDialog) cloudWelcomeClose(); });
      if (cloudWorkspace.uid || rawAppStorage.getItem(LearnnovasCloudWorkspace.prefix + "enabled") === "1"
        || rawAppStorage.getItem(cloudWelcomeSeenKey) === "1") return;
      // Local to this browser, never part of the cloud learning snapshot.
      // A denied write cannot make the optional dialog block local learning.
      try { rawAppStorage.setItem(cloudWelcomeSeenKey, "1"); } catch (_) {}
      cloudWelcomePreviousFocus = document.activeElement;
      cloudWelcomeOpen = true;
      cloudWelcomeDialog.hidden = false;
      if (typeof cloudWelcomeDialog.showModal === "function") cloudWelcomeDialog.showModal();
      document.getElementById("cloudWelcomeLater").focus();
    }
