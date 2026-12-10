    let futureReturnScreen = subjectScreen;
    const utilityReturnTrail = [];
    let fullscreenNoticeTimer = null;
    let customEditorDraft = null, customEditorBaseline = null;
    let customSelectedPhoto = null, customPhotoURL = null, customOCRController = null;
    let customOCRBusy = false, customOCRGeneration = 0;
    let studyOrder = "random";
    const progressStorageKey = "vokabelkarten-progress-v1";
    const resumableExerciseStorageKey = "vokabelkarten-resumable-exercise-v1";
    let resumableExercise = null;
    let vocabularyPackToken = null; // Current-tab context only; never part of a saved vocabulary format.
    let lastResumableExerciseSnapshot = null;
    const usageStorageKey = "vokabelkarten-usage-v1";
    const learningTimeStorageKey = "vokabelkarten-learning-time-v1";
    const dailyGoalStorageKey = "vokabelkarten-daily-goal-v1";
    const goalStreakStorageKey = "vokabelkarten-daily-goal-streak-v1";
    let newsReturnScreen = subjectScreen;
    let releaseAcknowledged = false;
    let currentUpdateSheet = currentReleaseVersion;
    const errorWordSuccessTarget = 2;
    const errorTargetStorageKey = "learnnovas-error-target-v1";
    const paperHelpStorageKey = "learnnovas-paper-help-seen-v1";
    let newErrorSuccessTarget = 2;
    let currentErrorSources = new Map();
    let currentErrorTargets = new Map();
    let errorSessionId = "";
    let paperState = null;
    let paperPhotos = [];
    let paperOCRController = null;
    let paperOCRBusy = false;
    let paperOCRGeneration = 0;
    let paperOCRStatus = "";
    let paperHelpOpen = false;
    let paperTaskExpanded = false;
    let paperPhotosMissing = false;
    const storageWarningText = "Dein Browser konnte den Lernstand nicht speichern.";

    const selectedGroups = new Set();
    const selectedGrades = new Set();
    let studyCards = [];
    let availableCards = [];
    let queue = [];
    let queueIndex = 0;
    let wrongThisRound = [];
    let roundNumber = 1;
    let revealed = false;
    let difficulty = new Map();
    let sessionMode = "all";
    let ratingHistory = [];
    let learningMode = "cards";
    let practiceScope = "all";
    let typedEvaluation = null;
    let typedSolutionShown = false;
    let wordProgress = new Map();
    let dashboardPracticeAmount = 25;
    let currentScreen = subjectScreen;
    let progressReady = false;
    let progressStorageAvailable = true;
    let progressLoadWarning = "";
    let progressSaveTimer = null;
    let lastProgressSnapshot = null;
    let progressStore = null;
    let usageDays = new Map();
    let pendingUsage = new Map();
    let usageStartedAt = null;
    let usageStorageAvailable = true;
    let usageLoadWarning = false;
    let learningDays = new Map();
    let pendingLearning = new Map();
    let learningStartedAt = null;
    let learningStorageAvailable = true;
    let learningLoadWarning = false;
    let dailyGoalMinutes = null;
    let dailyGoalStorageAvailable = true;
    let dailyGoalLoadWarning = false;
    let completedGoalDays = new Set();
    let goalStreakStorageAvailable = true;
    let goalStreakLoadWarning = false;
    const usageHoursFormat = new Intl.NumberFormat("de-AT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const contentAnimations = new WeakMap();
    let lastTypingMotionAt = -Infinity;
    let activePress = null;
    const accentOptions = [
      { id: "blue", name: "Blau", color: "#8accf4", seed: "#269ee5" },
      { id: "aqua", name: "Türkis", color: "#85d9d0", seed: "#008577" },
      { id: "green", name: "Grün", color: "#9edc9a", seed: "#438c42" },
      { id: "yellow", name: "Gelb", color: "#f4df8b", seed: "#9b7c00" },
      { id: "orange", name: "Orange", color: "#ffc089", seed: "#b85e1d" },
      { id: "coral", name: "Koralle", color: "#ffb4aa", seed: "#b34337" },
      { id: "rose", name: "Rosa", color: "#f5b6c8", seed: "#ba4d70" },
      { id: "graphite", name: "Graphit", color: "#c5d1d8", seed: "#526575" },
      // Read old preferences without putting retired colors in the fresh picker.
      { id: "purple", name: "Violett", color: "#c9bbf4", seed: "#7760b5", legacyOnly: true },
      { id: "white", name: "Weiß", color: "#ffffff", seed: "#7b8794", legacyOnly: true }
    ];
    let themeMode = "light";
    let selectedAccent = "blue";
    let accentStored = true;

