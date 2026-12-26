/**
 * Movie Night — Main Application Controller
 */
(function () {
  let state = MovieStorage.load();

  let activeTab = "pick";
  let pickList = "watchlist";
  let libraryListView = "watchlist";
  let pickCategories = [];
  let libraryGenres = [];
  let libraryGenreMenuOpen = false;
  let pickPlatform = "ALL";
  let pickFilterMode = "all";
  let currentPickId = null;
  let isRolling = false;
  let pendingImportItems = [];
  let modalFilterValue = false;
  let modalListValue = "watchlist";
  let modalDvdValue = false;
  let showsBucketView = "primary";
  let modalShowBucketValue = "primary";
  let modalShowDvdValue = false;
  let pickFiltersOpen = false;
  let libraryToolsOpen = false;
  let showsToolsOpen = false;
  let activeCatAction = null; // { mode: "rename" | "move" | "remove", cat: string }
  let selectedMoveMovieIds = new Set();
  let activePlatAction = null; // { mode: "rename", plat: string }
  let deferredInstallPrompt = null;

  const el = {
    tabBtns: document.querySelectorAll(".tab-btn"),
    tabPanels: document.querySelectorAll(".tab-panel"),
    badgeUnwatched: document.getElementById("badge-unwatched"),
    badgeWatched: document.getElementById("badge-watched"),
    badgeShows: document.getElementById("badge-shows"),
    btnInstallPwa: document.getElementById("btn-install-pwa"),
    updateBanner: document.getElementById("update-banner"),
    btnUpdateApply: document.getElementById("btn-update-apply"),
    btnUpdateDismiss: document.getElementById("btn-update-dismiss"),
    btnCheckUpdates: document.getElementById("btn-check-updates"),
    updateStatusText: document.getElementById("update-status-text"),
    btnSettingsOpen: document.getElementById("btn-settings-open"),
    modalSettings: document.getElementById("modal-settings"),
    themeGrid: document.getElementById("theme-grid"),
    bgParticles: document.getElementById("bg-particles"),
    metaThemeColor: document.getElementById("meta-theme-color"),

    pickListSwitcher: document.getElementById("pick-list-switcher"),
    pickCountWatchlist: document.getElementById("pick-count-watchlist"),
    pickCountExtra: document.getElementById("pick-count-extra"),
    btnPickFiltersToggle: document.getElementById("btn-pick-filters-toggle"),
    pickFiltersBadge: document.getElementById("pick-filters-badge"),
    pickFiltersShelf: document.getElementById("pick-filters-shelf"),
    pickCatPills: document.getElementById("pick-category-pills"),
    pickPlatformFilter: document.getElementById("pick-platform-filter"),
    pickFilterPills: document.getElementById("pick-filter-pills"),
    poolCountText: document.getElementById("pool-count-text"),
    reelIdle: document.getElementById("reel-idle"),
    reelSpinning: document.getElementById("reel-spinning"),
    reelFlashTitle: document.getElementById("reel-flash-title"),
    reelFlashMeta: document.getElementById("reel-flash-meta"),
    reelResult: document.getElementById("reel-result"),
    resultTitle: document.getElementById("result-title"),
    resultListBadge: document.getElementById("result-list-badge"),
    resultCategory: document.getElementById("result-category"),
    resultPlatform: document.getElementById("result-platform"),
    resultDvd: document.getElementById("result-dvd"),
    resultFilterToggle: document.getElementById("result-filter-toggle"),
    reelEmpty: document.getElementById("reel-empty"),
    btnRoll: document.getElementById("btn-roll"),
    btnRollAgain: document.getElementById("btn-roll-again"),
    btnMarkWatched: document.getElementById("btn-mark-watched"),

    sampleBanner: document.getElementById("sample-banner"),
    btnClearSamples: document.getElementById("btn-clear-samples"),
    btnOpenAdd: document.getElementById("btn-open-add"),
    btnOpenImport: document.getElementById("btn-open-import"),
    btnOpenCategories: document.getElementById("btn-open-categories"),
    libraryListSwitcher: document.getElementById("library-list-switcher"),
    libCountWatchlist: document.getElementById("lib-count-watchlist"),
    libCountExtra: document.getElementById("lib-count-extra"),
    librarySearch: document.getElementById("library-search"),
    btnLibraryToolsToggle: document.getElementById("btn-library-tools-toggle"),
    libraryToolsBadge: document.getElementById("library-tools-badge"),
    libraryToolsShelf: document.getElementById("library-tools-shelf"),
    libraryGenreDropdown: document.getElementById("library-genre-dropdown"),
    btnLibraryGenreToggle: document.getElementById("btn-library-genre-toggle"),
    libraryGenreLabel: document.getElementById("library-genre-label"),
    libraryGenreMenu: document.getElementById("library-genre-menu"),
    libraryPlatformFilter: document.getElementById("library-platform-filter"),
    libraryReqFilter: document.getElementById("library-req-filter"),
    librarySort: document.getElementById("library-sort"),
    libraryCategoryStats: document.getElementById("library-category-stats"),
    libraryList: document.getElementById("library-list"),
    libraryEmpty: document.getElementById("library-empty"),

    watchedProgressText: document.getElementById("watched-progress-text"),
    watchedProgressBar: document.getElementById("watched-progress-bar"),
    btnOpenReset: document.getElementById("btn-open-reset"),
    watchedSearch: document.getElementById("watched-search"),
    watchedCatFilter: document.getElementById("watched-cat-filter"),
    watchedList: document.getElementById("watched-list"),
    watchedEmpty: document.getElementById("watched-empty"),

    showsCountPill: document.getElementById("shows-count-pill"),
    showsBucketSwitcher: document.getElementById("shows-bucket-switcher"),
    showsCountPrimary: document.getElementById("shows-count-primary"),
    showsCountExtra: document.getElementById("shows-count-extra"),
    btnShowsToolsToggle: document.getElementById("btn-shows-tools-toggle"),
    showsToolsBadge: document.getElementById("shows-tools-badge"),
    showsToolsShelf: document.getElementById("shows-tools-shelf"),
    btnOpenAddShow: document.getElementById("btn-open-add-show"),
    showsGenreFilter: document.getElementById("shows-genre-filter"),
    showsSort: document.getElementById("shows-sort"),
    showsSearch: document.getElementById("shows-search"),
    showsList: document.getElementById("shows-list"),
    showsEmpty: document.getElementById("shows-empty"),

    modalShow: document.getElementById("modal-show"),
    modalShowTitle: document.getElementById("modal-show-title"),
    formEditShow: document.getElementById("form-edit-show"),
    showIdInput: document.getElementById("show-id-input"),
    showTitleInput: document.getElementById("show-title-input"),
    showDuplicateAlert: document.getElementById("show-duplicate-alert"),
    showDuplicateMsg: document.getElementById("show-duplicate-msg"),
    showBucketSegment: document.getElementById("show-bucket-segment"),
    showGenreInput: document.getElementById("show-genre-input"),
    showPlatformInput: document.getElementById("show-platform-input"),
    showDvdSegment: document.getElementById("show-dvd-segment"),
    showSeasonInput: document.getElementById("show-season-input"),
    showEpisodeInput: document.getElementById("show-episode-input"),
    btnSaveShow: document.getElementById("btn-save-show"),
    btnDeleteShow: document.getElementById("btn-delete-show"),

    modalMovie: document.getElementById("modal-movie"),
    modalMovieTitle: document.getElementById("modal-movie-title"),
    formMovie: document.getElementById("form-movie"),
    movieIdInput: document.getElementById("movie-id-input"),
    movieTitleInput: document.getElementById("movie-title-input"),
    movieDuplicateAlert: document.getElementById("movie-duplicate-alert"),
    movieDuplicateMsg: document.getElementById("movie-duplicate-msg"),
    btnDupRename: document.getElementById("btn-dup-rename"),
    btnDupSuggest: document.getElementById("btn-dup-suggest"),
    movieListSegment: document.getElementById("movie-list-segment"),
    movieCategoryInput: document.getElementById("movie-category-input"),
    moviePlatformInput: document.getElementById("movie-platform-input"),
    movieDvdSegment: document.getElementById("movie-dvd-segment"),
    movieFilterSegment: document.getElementById("movie-filter-segment"),

    modalImport: document.getElementById("modal-import"),
    importTabs: document.querySelectorAll(".import-tab"),
    importPanelFile: document.getElementById("import-panel-file"),
    importPanelPaste: document.getElementById("import-panel-paste"),
    importDefaultList: document.getElementById("import-default-list"),
    importDefaultCat: document.getElementById("import-default-category"),
    importDefaultPlatform: document.getElementById("import-default-platform"),
    importDefaultFilter: document.getElementById("import-default-filter"),
    importDropzone: document.getElementById("import-dropzone"),
    btnChooseImportFile: document.getElementById("btn-choose-import-file"),
    importFileInput: document.getElementById("import-file-input"),
    importPasteInput: document.getElementById("import-paste-input"),
    btnParsePaste: document.getElementById("btn-parse-paste"),
    btnSampleCsv: document.getElementById("btn-sample-csv"),
    btnSampleTxt: document.getElementById("btn-sample-txt"),
    importPreviewSection: document.getElementById("import-preview-section"),
    importPreviewSummary: document.getElementById("import-preview-summary"),
    importDupNote: document.getElementById("import-dup-note"),
    importPreviewBody: document.getElementById("import-preview-body"),
    btnConfirmImport: document.getElementById("btn-confirm-import"),

    modalCategories: document.getElementById("modal-categories"),
    formAddCategory: document.getElementById("form-add-category"),
    newCategoryInput: document.getElementById("new-category-input"),
    categoriesManageList: document.getElementById("categories-manage-list"),
    manageTabs: document.querySelectorAll("[data-manage-mode]"),
    managePanelCategories: document.getElementById("manage-panel-categories"),
    managePanelPlatforms: document.getElementById("manage-panel-platforms"),
    formAddPlatform: document.getElementById("form-add-platform"),
    newPlatformInput: document.getElementById("new-platform-input"),
    platformsManageList: document.getElementById("platforms-manage-list"),

    modalReset: document.getElementById("modal-reset"),
    resetScopeSelect: document.getElementById("reset-scope-select"),
    resetScopeNote: document.getElementById("reset-scope-note"),
    btnConfirmReset: document.getElementById("btn-confirm-reset"),


    btnExportJson: document.getElementById("btn-export-json"),
    btnChooseBackupFile: document.getElementById("btn-choose-backup-file"),
    inputRestoreJson: document.getElementById("input-restore-json"),

    floatingScrollControls: document.getElementById("floating-scroll-controls"),
    btnScrollTop: document.getElementById("btn-scroll-top"),
    btnScrollBottom: document.getElementById("btn-scroll-bottom"),
    toast: document.getElementById("toast")
  };

  /* ================= MANUAL USER-APPROVED PWA UPDATES ================= */
  const APP_VERSION = "v18";
  let swRegistration = null;
  let waitingWorker = null;
  let updateBannerDismissed = false;
  let userApprovedUpdate = false;
  let isReloadingForUpdate = false;

  function setUpdateStatus(htmlMsg) {
    if (el.updateStatusText) {
      el.updateStatusText.innerHTML = htmlMsg;
    }
  }

  function showUpdateBanner(worker, forceShow) {
    if (worker) waitingWorker = worker;
    setUpdateStatus(`<strong>Update ready!</strong> Tap <strong>Update Now</strong> in the top banner to install.`);
    if (el.updateBanner && (forceShow || !updateBannerDismissed)) {
      el.updateBanner.classList.remove("hidden");
    }
  }

  function trackInstallingWorker(worker, announceWhenReady) {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        showUpdateBanner(worker, Boolean(announceWhenReady));
        if (announceWhenReady) {
          showToast("Update available! Tap Update Now at the top.");
        }
      }
    });
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (userApprovedUpdate && !isReloadingForUpdate) {
        isReloadingForUpdate = true;
        window.location.reload();
      }
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { updateViaCache: "none" })
        .then((reg) => {
          swRegistration = reg;
          if (reg.waiting && navigator.serviceWorker.controller) {
            showUpdateBanner(reg.waiting, false);
          }
          if (reg.installing) {
            trackInstallingWorker(reg.installing, false);
          }
          reg.addEventListener("updatefound", () => {
            trackInstallingWorker(reg.installing, false);
          });
        })
        .catch((err) => {
          console.warn("Service worker registration skipped:", err);
        });
    });
  }

  if (el.btnUpdateApply) {
    el.btnUpdateApply.addEventListener("click", () => {
      const target = waitingWorker || (swRegistration && swRegistration.waiting);
      userApprovedUpdate = true;
      el.btnUpdateApply.disabled = true;
      el.btnUpdateApply.textContent = "Updating…";
      if (target) {
        target.postMessage({ type: "SKIP_WAITING" });
      } else {
        window.location.reload();
      }
    });
  }

  if (el.btnUpdateDismiss) {
    el.btnUpdateDismiss.addEventListener("click", () => {
      updateBannerDismissed = true;
      if (el.updateBanner) el.updateBanner.classList.add("hidden");
      showToast("Update dismissed. Check Settings anytime to update.");
    });
  }

  if (el.btnCheckUpdates) {
    el.btnCheckUpdates.addEventListener("click", async () => {
      updateBannerDismissed = false;
      if (!("serviceWorker" in navigator)) {
        showToast(`Offline updates not supported in this browser (${APP_VERSION}).`);
        return;
      }

      if (waitingWorker || (swRegistration && swRegistration.waiting)) {
        const w = waitingWorker || swRegistration.waiting;
        showUpdateBanner(w, true);
        closeModal(el.modalSettings);
        showToast("Update available! Tap Update Now at the top.");
        return;
      }

      const originalLabel = el.btnCheckUpdates.textContent;
      el.btnCheckUpdates.disabled = true;
      el.btnCheckUpdates.textContent = "Checking…";
      setUpdateStatus("Checking for a newer version…");

      try {
        if (!swRegistration) {
          swRegistration = await navigator.serviceWorker.getRegistration();
        }
        if (!swRegistration) {
          swRegistration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
        }
        await swRegistration.update();

        if (swRegistration.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(swRegistration.waiting, true);
          closeModal(el.modalSettings);
          showToast("Update available! Tap Update Now at the top.");
        } else if (swRegistration.installing) {
          setUpdateStatus("Downloading new version in the background…");
          trackInstallingWorker(swRegistration.installing, true);
          showToast("New version found! Banner will appear once ready.");
        } else {
          setUpdateStatus(`You are on the latest version (<strong>${APP_VERSION}</strong>).`);
          showToast(`You're up to date (${APP_VERSION}).`);
        }
      } catch (err) {
        console.warn("Manual update check failed:", err);
        setUpdateStatus(`Could not check right now. Current version: <strong>${APP_VERSION}</strong>.`);
        showToast("Could not check for updates (check connection).");
      } finally {
        el.btnCheckUpdates.disabled = false;
        el.btnCheckUpdates.textContent = originalLabel;
      }
    });
  }

  // Capture PWA Install App prompt
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    el.btnInstallPwa.classList.remove("hidden");
  });

  el.btnInstallPwa.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    el.btnInstallPwa.classList.add("hidden");
  });

  window.addEventListener("appinstalled", () => {
    el.btnInstallPwa.classList.add("hidden");
    showToast("Movie Night installed!");
  });

  /* ================= THEMES & BACKGROUNDS ================= */
  const THEME_STORAGE_KEY = "movie_night_android_theme_v1";
  const THEMES = {
    dark: { label: "Classic Dark", color: "#11121a", particles: null },
    light: { label: "Popcorn Butter", color: "#f3e09b", particles: null },
    winter: { label: "Winter Snow", color: "#0e1b2e", particles: "snow" },
    autumn: { label: "Autumn Leaves", color: "#22150e", particles: "leaf" },
    spring: { label: "Spring Garden", color: "#e6f2e2", particles: null },
    ocean: { label: "Ocean Breeze", color: "#0b2235", particles: null }
  };
  let currentTheme = "dark";

  function renderThemeParticles(particleType) {
    if (!el.bgParticles) return;
    el.bgParticles.innerHTML = "";
    if (!particleType) return;

    const count = particleType === "snow" ? 22 : 14;
    const leafSymbols = ["🍂", "🍁"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = `bg-particle bg-particle-${particleType}`;
      span.textContent = particleType === "snow" ? "❄" : leafSymbols[i % leafSymbols.length];
      span.style.left = `${(i * 100 / count + (i % 3) * 2.1) % 98}%`;
      span.style.fontSize = particleType === "snow"
        ? `${10 + (i % 4) * 4}px`
        : `${15 + (i % 3) * 5}px`;
      span.style.animationDuration = `${9 + (i % 6) * 2.2}s`;
      span.style.animationDelay = `-${(i * 1.7) % 14}s`;
      frag.appendChild(span);
    }
    el.bgParticles.appendChild(frag);
  }

  function applyTheme(themeId) {
    const validId = THEMES[themeId] ? themeId : "dark";
    currentTheme = validId;
    if (validId === "dark") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", validId);
    }
    if (el.metaThemeColor) {
      el.metaThemeColor.setAttribute("content", THEMES[validId].color);
    }
    if (el.themeGrid) {
      el.themeGrid.querySelectorAll("[data-theme-choice]").forEach((btn) => {
        const isSelected = btn.dataset.themeChoice === validId;
        btn.classList.toggle("active", isSelected);
        btn.setAttribute("aria-checked", String(isSelected));
      });
    }
    renderThemeParticles(THEMES[validId].particles);
  }

  function setAndSaveTheme(themeId, announce) {
    const validId = THEMES[themeId] ? themeId : "dark";
    applyTheme(validId);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, validId);
    } catch (_) {}
    if (announce) {
      showToast(`Background: ${THEMES[validId].label}`);
    }
  }

  function initTheme() {
    let saved = "dark";
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw && THEMES[raw]) saved = raw;
    } catch (_) {}
    applyTheme(saved);
  }

  if (el.themeGrid) {
    el.themeGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-theme-choice]");
      if (!btn) return;
      setAndSaveTheme(btn.dataset.themeChoice, true);
    });
  }

  try { initTheme(); } catch (err) { console.warn('Theme init error:', err); }

  /* ================= VOICE DICTATION (ALL TEXT INPUTS) ================= */
  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;
  let activeVoiceBtn = null;

  function stopVoiceRecognition() {
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch (_) {}
      activeRecognition = null;
    }
    if (activeVoiceBtn) {
      activeVoiceBtn.classList.remove("listening");
      activeVoiceBtn = null;
    }
  }

  const TITLE_SMALL_WORDS = new Set([
    "a", "an", "and", "as", "at", "but", "by", "for", "in", "it",
    "nor", "of", "on", "or", "so", "the", "to", "up", "yet"
  ]);

  function toSmartTitleCase(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "";
    return words.map((word, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === words.length - 1;
      const afterColon = idx > 0 && /[:\-–—]$/.test(words[idx - 1]);
      const match = word.match(/^([^A-Za-z0-9]*)([A-Za-z0-9'’-]+)([^A-Za-z0-9]*)$/);
      if (!match) return word;
      const lead = match[1];
      const core = match[2];
      const trail = match[3];
      // Preserve intentional all-caps acronyms (e.g., FBI, CIA, II, III, IV)
      if (core.length >= 2 && core === core.toUpperCase() && /[A-Z]/.test(core)) {
        return lead + core + trail;
      }
      const lowerCore = core.toLowerCase();
      if (!isFirst && !isLast && !afterColon && TITLE_SMALL_WORDS.has(lowerCore)) {
        return lead + lowerCore + trail;
      }
      return lead + lowerCore.charAt(0).toUpperCase() + lowerCore.slice(1) + trail;
    }).join(" ");
  }

  function initVoiceInputs() {
    if (!SpeechRecognitionAPI) {
      document.documentElement.classList.add("voice-unsupported");
      return;
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".voice-btn");
      if (!btn) return;
      e.preventDefault();

      const targetId = btn.dataset.voiceTarget;
      const inputEl = targetId ? document.getElementById(targetId) : null;
      if (!inputEl) return;

      // Tapping the active mic stops listening
      if (activeVoiceBtn === btn && activeRecognition) {
        stopVoiceRecognition();
        return;
      }

      stopVoiceRecognition();

      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        activeRecognition = recognition;
        activeVoiceBtn = btn;
        btn.classList.add("listening");
        showToast("🎤 Listening… speak now");

        recognition.onresult = (event) => {
          const rawTranscript = event.results && event.results[0] && event.results[0][0]
            ? event.results[0][0].transcript.trim()
            : "";
          if (!rawTranscript) return;

          const transcript = btn.dataset.voiceTitlecase === "true"
            ? toSmartTitleCase(rawTranscript)
            : rawTranscript;

          if (btn.dataset.voiceAppend === "true") {
            const existing = inputEl.value.trim();
            inputEl.value = existing ? `${existing}\n${transcript}` : transcript;
          } else {
            inputEl.value = transcript;
          }
          inputEl.focus();
          inputEl.dispatchEvent(new Event("input", { bubbles: true }));
          showToast(`Heard: "${transcript}"`);
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            showToast("Microphone permission denied.");
          } else if (event.error === "no-speech") {
            showToast("No speech detected. Try again.");
          } else if (event.error !== "aborted") {
            showToast("Voice input error. Try again.");
          }
        };

        recognition.onend = () => {
          if (activeVoiceBtn === btn) {
            btn.classList.remove("listening");
            activeVoiceBtn = null;
            activeRecognition = null;
          }
        };

        recognition.start();
      } catch (_) {
        stopVoiceRecognition();
        showToast("Could not start voice input.");
      }
    });
  }

  try { initVoiceInputs(); } catch (err) { console.warn('Voice init error:', err); }

  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function saveAndRender() {
    MovieStorage.save(state);
    renderAll();
  }

  function matchesTitleSearch(title, rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return true;
    const rawTitle = String(title || "").toLowerCase();
    const cleanTitle = rawTitle.replace(/[^a-z0-9\s]/g, " ");
    const compactTitle = rawTitle.replace(/[^a-z0-9]/g, "");
    const tokens = q.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
    if (!tokens.length) return rawTitle.includes(q);
    return tokens.every((tok) => cleanTitle.includes(tok) || compactTitle.includes(tok));
  }

  function stripLeadingArticle(title) {
    return String(title || "").trim().replace(/^(?:the|a|an)\s+/i, "");
  }

  function compareTitlesAlphabetical(titleA, titleB, sortMode) {
    const mode = sortMode || "az";
    const ignoreArticle = mode === "az-no-article" || mode === "za-no-article";
    const aKey = ignoreArticle ? stripLeadingArticle(titleA) : String(titleA || "").trim();
    const bKey = ignoreArticle ? stripLeadingArticle(titleB) : String(titleB || "").trim();
    let cmp = aKey.localeCompare(bKey, undefined, { sensitivity: "base", numeric: true });
    if (cmp === 0) {
      cmp = String(titleA || "").localeCompare(String(titleB || ""), undefined, { sensitivity: "base", numeric: true });
    }
    return (mode === "za" || mode === "za-no-article") ? -cmp : cmp;
  }

  const DVD_FILTER_VALUE = "DVDs";
  const DVD_ONLY_VALUE = "DVD_ONLY";

  function isMovieOnDvd(item) {
    if (!item) return false;
    return Boolean(item.onDvd) || /^dvds?(?:\s+only)?$/i.test(String(item.platform || "").trim());
  }

  function isDvdOnlyItem(item) {
    if (!item) return false;
    const plat = String(item.platform || "").trim();
    const hasStreaming = Boolean(plat) && !/^dvds?(?:\s+only)?$/i.test(plat);
    return isMovieOnDvd(item) && !hasStreaming;
  }

  function matchesPlatformFilter(item, selectedPlat) {
    if (!selectedPlat || selectedPlat === "ALL") return true;
    if (selectedPlat === DVD_FILTER_VALUE) return isMovieOnDvd(item);
    if (selectedPlat === DVD_ONLY_VALUE) return isDvdOnlyItem(item);
    return (item.platform || "") === selectedPlat;
  }

  function getShowBucket(show) {
    return MovieStorage.normalizeShowBucket(show && show.bucket);
  }

  function formatShowBucketLabel(bucketKey) {
    return bucketKey === "extra" ? "Extra" : "Primary";
  }

  function getMovieList(movie) {
    return MovieStorage.normalizeMovieList(movie && movie.list, movie && movie.category);
  }

  function formatListLabel(listKey) {
    return listKey === "extra" ? "Extra Movies" : "Watch List";
  }

  function getFilteredRollPool() {
    return state.movies.filter((m) => {
      if (m.watched) return false;
      const catLower = String(m.category || "").trim().toLowerCase();
      if (catLower === "show" || catLower === "shows") return false;
      if (getMovieList(m) !== pickList) return false;
      if (pickCategories.length > 0 && !pickCategories.includes(m.category)) return false;
      if (!matchesPlatformFilter(m, pickPlatform)) return false;
      if (pickFilterMode === "requires-filter" && !m.requiresFilter) return false;
      if (pickFilterMode === "no-filter" && m.requiresFilter) return false;
      return true;
    });
  }

  function renderAll() {
    const unwatchedCount = state.movies.filter((m) => !m.watched).length;
    const watchedCount = state.movies.filter((m) => m.watched).length;
    const showsCount = (state.shows || []).length;
    el.badgeUnwatched.textContent = unwatchedCount;
    el.badgeWatched.textContent = watchedCount;
    el.badgeShows.textContent = showsCount;

    renderCategorySelects();
    renderPickSection();
    renderLibrarySection();
    renderWatchedSection();
    renderShowsSection();
    scheduleScrollArrowsUpdate();
  }

  function renderLibraryGenreMenu() {
    if (!el.libraryGenreMenu || !el.libraryGenreLabel) return;
    libraryGenres = libraryGenres.filter((g) => state.categories.includes(g));
    const isSearching = Boolean(el.librarySearch && el.librarySearch.value.trim());
    const baseMovies = isSearching
      ? state.movies
      : state.movies.filter((m) => !m.watched && getMovieList(m) === libraryListView);

    const totalCount = baseMovies.length;
    const isAll = libraryGenres.length === 0;
    const selectedTotal = isAll
      ? totalCount
      : baseMovies.filter((m) => libraryGenres.includes(m.category)).length;

    if (isAll) {
      el.libraryGenreLabel.textContent = `All Genres (${totalCount})`;
    } else if (libraryGenres.length === 1) {
      el.libraryGenreLabel.textContent = `${libraryGenres[0]} (${selectedTotal})`;
    } else {
      el.libraryGenreLabel.textContent = `${libraryGenres.length} Genres (${selectedTotal})`;
    }

    const itemsHtml = state.categories
      .map((g) => {
        const cnt = baseMovies.filter((m) => m.category === g).length;
        const checked = libraryGenres.includes(g);
        return `
          <label class="multi-select-option">
            <span class="multi-select-option-left">
              <input type="checkbox" value="${escapeHtml(g)}" ${checked ? "checked" : ""} />
              <span>${escapeHtml(g)}</span>
            </span>
            <span class="multi-select-count">(${cnt})</span>
          </label>
        `;
      })
      .join("");

    el.libraryGenreMenu.innerHTML = `
      <label class="multi-select-option multi-select-all">
        <span class="multi-select-option-left">
          <input type="checkbox" value="ALL" ${isAll ? "checked" : ""} />
          <strong>All Genres</strong>
        </span>
        <span class="multi-select-count">(${totalCount})</span>
      </label>
      <div class="multi-select-divider"></div>
      ${itemsHtml}
    `;
  }

  function renderCategorySelects() {
    // Watched tab genre dropdown with live watched counts per genre
    if (el.watchedCatFilter) {
      const prevWatched = el.watchedCatFilter.value || "ALL";
      const watchedMovies = state.movies.filter((m) => m.watched);
      el.watchedCatFilter.innerHTML =
        `<option value="ALL">All Genres (${watchedMovies.length})</option>` +
        state.categories
          .map((c) => {
            const cnt = watchedMovies.filter((m) => m.category === c).length;
            return `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${cnt})</option>`;
          })
          .join("");
      el.watchedCatFilter.value = state.categories.includes(prevWatched) ? prevWatched : "ALL";
    }

    // Shows tab genre filter + Add/Edit Show genre dropdown
    const showGenres = state.categories.filter((c) => !MovieImporter.isShowCategory(c));
    if (el.showsGenreFilter) {
      const prevShowGenre = el.showsGenreFilter.value || "ALL";
      el.showsGenreFilter.innerHTML = `<option value="ALL">All Genres</option>` +
        showGenres.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
      el.showsGenreFilter.value = (prevShowGenre === "ALL" || showGenres.includes(prevShowGenre)) ? prevShowGenre : "ALL";
    }
    if (el.showGenreInput) {
      const prevShowInput = el.showGenreInput.value || "";
      el.showGenreInput.innerHTML = `<option value="">Genre (optional)</option>` +
        showGenres.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
      el.showGenreInput.value = showGenres.includes(prevShowInput) ? prevShowInput : "";
    }

    const singleSelects = [el.movieCategoryInput, el.importDefaultCat];
    singleSelects.forEach((sel) => {
      const prev = sel.value;
      sel.innerHTML = state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      if (state.categories.includes(prev)) sel.value = prev;
    });

    const platforms = state.platforms || MovieStorage.DEFAULT_PLATFORMS;
    const streamingPlatforms = platforms.filter((p) => !/^dvds?(?:\s+only)?$/i.test(p));
    const allPlatFilterSelects = [el.pickPlatformFilter, el.libraryPlatformFilter].filter(Boolean);
    allPlatFilterSelects.forEach((sel) => {
      const prev = sel === el.pickPlatformFilter ? pickPlatform : (sel.value || "ALL");
      const platOptions = streamingPlatforms
        .map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`)
        .join("");
      sel.innerHTML = `<option value="ALL">All Platforms</option>` +
        platOptions +
        `<option value="${DVD_FILTER_VALUE}">💿 DVDs</option>` +
        `<option value="${DVD_ONLY_VALUE}">💿 DVD Only</option>`;
      const validValues = ["ALL", DVD_FILTER_VALUE, DVD_ONLY_VALUE, ...streamingPlatforms];
      sel.value = validValues.includes(prev) ? prev : "ALL";
      if (sel === el.pickPlatformFilter) pickPlatform = sel.value;
    });

    const platSingleSelects = [
      { sel: el.moviePlatformInput, emptyLabel: "Platform: Not Set", includeDvdOnly: true },
      { sel: el.showPlatformInput, emptyLabel: "Streaming Platform (optional)", includeDvdOnly: true },
      { sel: el.importDefaultPlatform, emptyLabel: "None / Not Set", includeDvdOnly: false }
    ];
    platSingleSelects.forEach(({ sel, emptyLabel, includeDvdOnly }) => {
      if (!sel) return;
      const prev = sel.value || "";
      const dvdOnlyOpt = includeDvdOnly ? `<option value="${DVD_ONLY_VALUE}">💿 DVD Only</option>` : "";
      sel.innerHTML = `<option value="">${emptyLabel}</option>` +
        streamingPlatforms.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("") +
        dvdOnlyOpt;
      const validSingle = ["", ...(includeDvdOnly ? [DVD_ONLY_VALUE] : []), ...streamingPlatforms];
      sel.value = validSingle.includes(prev) ? prev : "";
    });
  }

  function updatePickFiltersBadge() {
    if (!el.pickFiltersBadge) return;
    let activeCount = 0;
    if (pickCategories.length > 0) activeCount += 1;
    if (pickPlatform !== "ALL") activeCount += 1;
    if (pickFilterMode !== "all") activeCount += 1;
    if (activeCount > 0) {
      el.pickFiltersBadge.textContent = `${activeCount} active`;
      el.pickFiltersBadge.classList.remove("hidden");
    } else {
      el.pickFiltersBadge.textContent = "";
      el.pickFiltersBadge.classList.add("hidden");
    }
  }

  function updateLibraryToolsBadge() {
    if (!el.libraryToolsBadge) return;
    let activeCount = 0;
    if (libraryGenres.length > 0) activeCount += 1;
    if (el.libraryPlatformFilter && el.libraryPlatformFilter.value !== "ALL") activeCount += 1;
    if (el.libraryReqFilter && el.libraryReqFilter.value !== "all") activeCount += 1;
    if (el.librarySort && el.librarySort.value !== "az") activeCount += 1;
    if (activeCount > 0) {
      el.libraryToolsBadge.textContent = `${activeCount} active`;
      el.libraryToolsBadge.classList.remove("hidden");
    } else {
      el.libraryToolsBadge.textContent = "";
      el.libraryToolsBadge.classList.add("hidden");
    }
  }

  function updateShowsToolsBadge() {
    if (!el.showsToolsBadge) return;
    let activeCount = 0;
    if (el.showsSearch && el.showsSearch.value.trim()) activeCount += 1;
    if (el.showsGenreFilter && el.showsGenreFilter.value !== "ALL") activeCount += 1;
    if (el.showsSort && el.showsSort.value !== "az") activeCount += 1;
    if (activeCount > 0) {
      el.showsToolsBadge.textContent = `${activeCount} active`;
      el.showsToolsBadge.classList.remove("hidden");
    } else {
      el.showsToolsBadge.textContent = "";
      el.showsToolsBadge.classList.add("hidden");
    }
  }

  function setPickFiltersOpen(isOpen) {
    pickFiltersOpen = Boolean(isOpen);
    if (el.pickFiltersShelf) el.pickFiltersShelf.classList.toggle("hidden", !pickFiltersOpen);
    if (el.btnPickFiltersToggle) el.btnPickFiltersToggle.setAttribute("aria-expanded", String(pickFiltersOpen));
    scheduleScrollArrowsUpdate();
  }

  function setLibraryToolsOpen(isOpen) {
    libraryToolsOpen = Boolean(isOpen);
    if (el.libraryToolsShelf) el.libraryToolsShelf.classList.toggle("hidden", !libraryToolsOpen);
    if (el.btnLibraryToolsToggle) el.btnLibraryToolsToggle.setAttribute("aria-expanded", String(libraryToolsOpen));
    if (!libraryToolsOpen) setLibraryGenreMenuOpen(false);
    scheduleScrollArrowsUpdate();
  }

  function setLibraryGenreMenuOpen(isOpen) {
    libraryGenreMenuOpen = Boolean(isOpen);
    if (el.libraryGenreMenu) el.libraryGenreMenu.classList.toggle("hidden", !libraryGenreMenuOpen);
    if (el.btnLibraryGenreToggle) el.btnLibraryGenreToggle.setAttribute("aria-expanded", String(libraryGenreMenuOpen));
  }

  function setShowsToolsOpen(isOpen) {
    showsToolsOpen = Boolean(isOpen);
    if (el.showsToolsShelf) el.showsToolsShelf.classList.toggle("hidden", !showsToolsOpen);
    if (el.btnShowsToolsToggle) el.btnShowsToolsToggle.setAttribute("aria-expanded", String(showsToolsOpen));
    scheduleScrollArrowsUpdate();
  }

  function renderPickSection() {
    const pickableCategories = state.categories.filter((cat) => !MovieImporter.isShowCategory(cat));
    pickCategories = pickCategories.filter((cat) => pickableCategories.includes(cat));
    const isAllSelected = pickCategories.length === 0;

    const pillsHtml = [
      `<button class="pill ${isAllSelected ? "active" : ""}" data-cat="ALL" type="button" aria-pressed="${isAllSelected}">All Genres</button>`,
      ...pickableCategories.map((cat) => {
        const active = pickCategories.includes(cat);
        return `<button class="pill ${active ? "active" : ""}" data-cat="${escapeHtml(cat)}" type="button" aria-pressed="${active}">${escapeHtml(cat)}</button>`;
      })
    ].join("");
    el.pickCatPills.innerHTML = pillsHtml;

    const unwatchedWatchlist = state.movies.filter((m) => !m.watched && !MovieImporter.isShowCategory(m.category) && getMovieList(m) === "watchlist").length;
    const unwatchedExtra = state.movies.filter((m) => !m.watched && !MovieImporter.isShowCategory(m.category) && getMovieList(m) === "extra").length;
    if (el.pickCountWatchlist) el.pickCountWatchlist.textContent = unwatchedWatchlist;
    if (el.pickCountExtra) el.pickCountExtra.textContent = unwatchedExtra;
    if (el.pickListSwitcher) {
      el.pickListSwitcher.querySelectorAll("[data-pick-list]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.pickList === pickList);
      });
    }

    const pool = getFilteredRollPool();
    const listName = formatListLabel(pickList);
    const catSummary = pickCategories.length > 0 ? ` • ${pickCategories.join(", ")}` : "";
    const label = pool.length === 1
      ? `1 unwatched movie ready in ${listName}${catSummary}`
      : `${pool.length} unwatched movies ready in ${listName}${catSummary}`;
    el.poolCountText.textContent = label;
    updatePickFiltersBadge();
    el.btnRoll.disabled = isRolling || pool.length === 0;

    if (!isRolling) {
      if (pool.length === 0) {
        currentPickId = null;
        showReelState("empty");
      } else if (currentPickId) {
        const picked = pool.find((m) => m.id === currentPickId);
        if (picked) {
          populateResultCard(picked);
          showReelState("result");
        } else {
          currentPickId = null;
          showReelState("idle");
        }
      } else {
        showReelState("idle");
      }
    }
  }

  function showReelState(mode) {
    el.reelIdle.classList.toggle("hidden", mode !== "idle");
    el.reelSpinning.classList.toggle("hidden", mode !== "spinning");
    el.reelResult.classList.toggle("hidden", mode !== "result");
    el.reelEmpty.classList.toggle("hidden", mode !== "empty");
  }

  function populateResultCard(movie) {
    el.resultTitle.textContent = movie.title;
    if (el.resultListBadge) {
      const mList = getMovieList(movie);
      el.resultListBadge.textContent = mList === "extra" ? "🎞️ Extra Movies" : "🍿 Watch List";
    }
    el.resultCategory.textContent = movie.category;
    if (movie.platform) {
      el.resultPlatform.textContent = `📡 ${movie.platform}`;
      el.resultPlatform.classList.remove("hidden");
    } else {
      el.resultPlatform.textContent = "";
      el.resultPlatform.classList.add("hidden");
    }
    if (el.resultDvd) {
      el.resultDvd.classList.toggle("hidden", !isMovieOnDvd(movie));
    }
    if (movie.requiresFilter) {
      el.resultFilterToggle.className = "badge badge-filter-req badge-clickable";
      el.resultFilterToggle.textContent = "🛡️ Requires Filter";
    } else {
      el.resultFilterToggle.className = "badge badge-filter-none badge-clickable";
      el.resultFilterToggle.textContent = "✓ No Filter Needed";
    }
  }

  function startRoll() {
    if (isRolling) return;
    const pool = getFilteredRollPool();
    if (!pool.length) {
      showReelState("empty");
      return;
    }

    isRolling = true;
    el.btnRoll.disabled = true;
    showReelState("spinning");

    let candidates = pool;
    if (pool.length > 1 && currentPickId) {
      candidates = pool.filter((m) => m.id !== currentPickId);
    }
    const winner = candidates[Math.floor(Math.random() * candidates.length)];

    const totalSteps = pool.length === 1 ? 6 : 16;
    let step = 0;

    function nextTick() {
      const sample = pool[Math.floor(Math.random() * pool.length)];
      el.reelFlashTitle.textContent = sample.title;
      const platPart = sample.platform ? ` • 📡 ${sample.platform}` : "";
      const dvdPart = isMovieOnDvd(sample) ? " • 💿 DVD" : "";
      el.reelFlashMeta.textContent = `${sample.category}${platPart}${dvdPart} • ${sample.requiresFilter ? "🛡️ Requires Filter" : "✓ No Filter Needed"}`;
      step++;

      if (step < totalSteps) {
        const delay = 55 + Math.pow(step / totalSteps, 2.2) * 230;
        setTimeout(nextTick, delay);
      } else {
        isRolling = false;
        currentPickId = winner.id;
        populateResultCard(winner);
        showReelState("result");
        el.btnRoll.disabled = false;
      }
    }

    nextTick();
  }

  function renderLibrarySection() {
    const hasSamples = state.movies.some((m) => m.isSample);
    el.sampleBanner.classList.toggle("hidden", !hasSamples);

    const unwatchedWatchlist = state.movies.filter((m) => !m.watched && getMovieList(m) === "watchlist").length;
    const unwatchedExtra = state.movies.filter((m) => !m.watched && getMovieList(m) === "extra").length;
    if (el.libCountWatchlist) el.libCountWatchlist.textContent = unwatchedWatchlist;
    if (el.libCountExtra) el.libCountExtra.textContent = unwatchedExtra;
    if (el.libraryListSwitcher) {
      el.libraryListSwitcher.querySelectorAll("[data-library-list]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.libraryList === libraryListView);
      });
    }

    renderLibraryGenreMenu();
    const search = el.librarySearch.value.trim();
    const isSearching = Boolean(search);
    const req = el.libraryReqFilter.value || "all";
    const plat = el.libraryPlatformFilter.value || "ALL";

    // When searching, search across Watch List, Extra Movies, AND Watched simultaneously
    const listMovies = isSearching
      ? state.movies
      : state.movies.filter((m) => getMovieList(m) === libraryListView);
    const genreMovies = listMovies.filter((m) =>
      libraryGenres.length === 0 ? true : libraryGenres.includes(m.category)
    );
    const totalInScope = genreMovies.length;
    const watchedInScope = genreMovies.filter((m) => m.watched).length;
    const unwatchedInScope = totalInScope - watchedInScope;
    const watchedPct = totalInScope ? Math.round((watchedInScope / totalInScope) * 100) : 0;

    const list = genreMovies
      .filter((m) => (isSearching ? true : !m.watched))
      .filter((m) => matchesPlatformFilter(m, plat))
      .filter((m) => (req === "all" ? true : req === "requires-filter" ? m.requiresFilter : !m.requiresFilter))
      .filter((m) => matchesTitleSearch(m.title, search))
      .sort((a, b) => compareTitlesAlphabetical(a.title, b.title, el.librarySort ? el.librarySort.value : "az"));

    if (el.libraryCategoryStats) {
      const listName = isSearching ? "Watch List, Extra & Watched" : formatListLabel(libraryListView);
      const genreLabel = libraryGenres.length === 0 ? "All Genres" : libraryGenres.join(", ");
      const scopeLabel = `${listName} • ${genreLabel}`;
      const movieWord = totalInScope === 1 ? "movie" : "movies";
      const extraFilterActive = Boolean(isSearching || plat !== "ALL" || req !== "all" || libraryGenres.length > 0);
      const filterNote = isSearching
        ? `<div class="library-stats-note">Found ${list.length} match${list.length === 1 ? "" : "es"} across Watch List, Extra &amp; Watched</div>`
        : (extraFilterActive
          ? `<div class="library-stats-note">Showing ${list.length} of ${unwatchedInScope} unwatched with active filters</div>`
          : "");
      el.libraryCategoryStats.innerHTML = `
        <div class="library-stats-top">
          <span class="library-stats-title">${escapeHtml(scopeLabel)}</span>
          <div class="library-stats-counts">
            <span class="stat-chip">${totalInScope} ${movieWord}</span>
            <span class="stat-chip stat-chip-watched">✅ ${watchedInScope} watched</span>
            <span class="stat-chip stat-chip-left">${unwatchedInScope} left</span>
          </div>
        </div>
        <div class="progress-track library-stats-progress" aria-hidden="true">
          <div class="progress-fill" style="width: ${watchedPct}%"></div>
        </div>
        ${filterNote}
      `;
    }

    el.libraryEmpty.classList.toggle("hidden", list.length > 0);
    el.libraryList.innerHTML = list.map((m) => renderMovieCard(m, false, isSearching)).join("");
    updateLibraryToolsBadge();
  }

  function renderWatchedCompactRow(movie) {
    const listPill = getMovieList(movie) === "extra" ? "🎞️ Extra" : "🍿 Watch List";
    return `
      <article class="watched-compact-row">
        <div class="watched-compact-info">
          <h3 class="watched-compact-title">${escapeHtml(movie.title)}</h3>
          <div class="watched-compact-pills">
            <span class="badge badge-list">${listPill}</span>
            <span class="badge badge-category">${escapeHtml(movie.category)}</span>
          </div>
        </div>
        <button class="btn btn-secondary watched-undo-btn" data-action="unwatch" data-id="${movie.id}" type="button" title="Move back to unwatched" aria-label="Move ${escapeHtml(movie.title)} back to unwatched">↩</button>
      </article>
    `;
  }

  function renderWatchedSection() {
    const search = el.watchedSearch.value.trim();
    const genre = el.watchedCatFilter ? (el.watchedCatFilter.value || "ALL") : "ALL";

    const allWatched = state.movies.filter((m) => m.watched);
    const scopedMovies = genre === "ALL"
      ? state.movies
      : state.movies.filter((m) => m.category === genre);
    const scopedWatched = scopedMovies.filter((m) => m.watched);
    const total = scopedMovies.length;
    const pct = total ? Math.round((scopedWatched.length / total) * 100) : 0;

    const list = allWatched
      .filter((m) => (genre === "ALL" ? true : m.category === genre))
      .filter((m) => matchesTitleSearch(m.title, search))
      .sort((a, b) => (b.watchedAt || "").localeCompare(a.watchedAt || ""));

    if (genre === "ALL") {
      el.watchedProgressText.textContent = search
        ? `${list.length} of ${allWatched.length} watched matched`
        : `${allWatched.length} of ${total} watched (${pct}%)`;
    } else {
      el.watchedProgressText.textContent = search
        ? `${list.length} of ${scopedWatched.length} ${genre} watched`
        : `${scopedWatched.length} ${genre} watched (${pct}% of ${total})`;
    }
    el.watchedProgressBar.style.width = `${pct}%`;
    el.btnOpenReset.textContent = "🔄 Reset";
    el.btnOpenReset.disabled = allWatched.length === 0;

    el.watchedEmpty.classList.toggle("hidden", list.length > 0);
    el.watchedList.innerHTML = list.map((m) => renderWatchedCompactRow(m)).join("");
  }


  /* ================= SHOWS ================= */
  function renderShowsSection() {
    const shows = Array.isArray(state.shows) ? state.shows : [];
    const primaryCount = shows.filter((s) => getShowBucket(s) === "primary").length;
    const extraCount = shows.filter((s) => getShowBucket(s) === "extra").length;
    if (el.showsCountPrimary) el.showsCountPrimary.textContent = primaryCount;
    if (el.showsCountExtra) el.showsCountExtra.textContent = extraCount;
    if (el.showsBucketSwitcher) {
      el.showsBucketSwitcher.querySelectorAll("[data-shows-bucket]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.showsBucket === showsBucketView);
      });
    }

    const search = el.showsSearch.value.trim();
    const isSearching = Boolean(search);
    const genre = el.showsGenreFilter ? (el.showsGenreFilter.value || "ALL") : "ALL";

    // When searching, search across BOTH Primary & Extra buckets automatically
    const scopedShows = isSearching
      ? shows
      : shows.filter((s) => getShowBucket(s) === showsBucketView);

    const list = scopedShows
      .filter((s) => (genre === "ALL" ? true : (s.genre || "") === genre))
      .filter((s) => matchesTitleSearch(s.title, search))
      .sort((a, b) => compareTitlesAlphabetical(a.title, b.title, el.showsSort ? el.showsSort.value : "az"));

    if (el.showsCountPill) {
      const totalAll = shows.length;
      const bucketTotal = scopedShows.length;
      const word = totalAll === 1 ? "show" : "shows";
      if (isSearching) {
        el.showsCountPill.textContent = `${list.length} of ${totalAll} ${word}`;
      } else if (genre !== "ALL") {
        el.showsCountPill.textContent = `${list.length} of ${bucketTotal} in ${formatShowBucketLabel(showsBucketView)}`;
      } else {
        el.showsCountPill.textContent = `${totalAll} ${word}`;
      }
    }

    updateShowsToolsBadge();

    el.showsEmpty.classList.toggle("hidden", list.length > 0);
    el.showsList.innerHTML = list
      .map((show) => {
        const badges = [];
        if (isSearching) {
          badges.push(`<span class="badge badge-list">${getShowBucket(show) === "extra" ? "🎞️ Extra" : "📺 Primary"}</span>`);
        }
        if (show.genre) {
          badges.push(`<span class="badge badge-category">${escapeHtml(show.genre)}</span>`);
        }
        if (show.platform) {
          badges.push(`<span class="badge badge-platform">📡 ${escapeHtml(show.platform)}</span>`);
        }
        if (isMovieOnDvd(show)) {
          badges.push(`<span class="badge badge-dvd">💿 DVD</span>`);
        }
        const badgesHtml = badges.length ? `<div class="show-platform-wrap">${badges.join("")}</div>` : "";
        return `
        <article class="show-row">
          <div class="show-info show-info-stack">
            <div class="show-title-line">
              <h3 class="show-title">${escapeHtml(show.title)}</h3>
              <button class="show-edit-btn" data-show-action="edit" data-id="${show.id}" type="button" aria-label="Edit ${escapeHtml(show.title)}" title="Edit or delete show">✏️</button>
            </div>
            ${badgesHtml}
          </div>
          <div class="show-counters">
            <div class="stepper-group">
              <span class="stepper-label">Season</span>
              <div class="stepper">
                <button class="stepper-btn" data-show-action="season-dec" data-id="${show.id}" type="button" ${show.season <= 1 ? "disabled" : ""} aria-label="Previous season">−</button>
                <span class="stepper-val">${show.season}</span>
                <button class="stepper-btn stepper-btn-plus" data-show-action="season-inc" data-id="${show.id}" type="button" aria-label="Next season">+</button>
              </div>
            </div>
            <div class="stepper-group">
              <span class="stepper-label">Episode</span>
              <div class="stepper">
                <button class="stepper-btn" data-show-action="ep-dec" data-id="${show.id}" type="button" ${show.episode <= 1 ? "disabled" : ""} aria-label="Previous episode">−</button>
                <span class="stepper-val">${show.episode}</span>
                <button class="stepper-btn stepper-btn-plus" data-show-action="ep-inc" data-id="${show.id}" type="button" aria-label="Next episode">+</button>
              </div>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  function hideShowDuplicateAlert() {
    if (el.showDuplicateAlert) {
      el.showDuplicateAlert.classList.add("hidden");
    }
  }

  function setModalShowBucketSegment(bucketVal) {
    modalShowBucketValue = bucketVal === "extra" ? "extra" : "primary";
    if (el.showBucketSegment) {
      el.showBucketSegment.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.bucketValue === modalShowBucketValue);
      });
    }
  }

  function setModalShowDvdSegment(val) {
    modalShowDvdValue = Boolean(val);
    if (el.showDvdSegment) {
      el.showDvdSegment.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.dvdValue === String(modalShowDvdValue));
      });
    }
    if (!modalShowDvdValue && el.showPlatformInput && el.showPlatformInput.value === DVD_ONLY_VALUE) {
      el.showPlatformInput.value = "";
    }
  }

  function openAddShowModal() {
    hideShowDuplicateAlert();
    if (el.modalShowTitle) el.modalShowTitle.textContent = "Add Show";
    if (el.btnSaveShow) el.btnSaveShow.textContent = "Add Show";
    if (el.btnDeleteShow) el.btnDeleteShow.classList.add("hidden");
    el.showIdInput.value = "";
    el.showTitleInput.value = "";
    if (el.showGenreInput) el.showGenreInput.value = "";
    el.showPlatformInput.value = "";
    setModalShowBucketSegment(showsBucketView);
    setModalShowDvdSegment(false);
    el.showSeasonInput.value = 1;
    el.showEpisodeInput.value = 1;
    openModal(el.modalShow);
    setTimeout(() => el.showTitleInput.focus(), 50);
  }

  function openEditShowModal(id) {
    const show = (state.shows || []).find((s) => s.id === id);
    if (!show) return;
    hideShowDuplicateAlert();
    if (el.modalShowTitle) el.modalShowTitle.textContent = "Edit Show";
    if (el.btnSaveShow) el.btnSaveShow.textContent = "Save Show";
    if (el.btnDeleteShow) el.btnDeleteShow.classList.remove("hidden");
    el.showIdInput.value = show.id;
    el.showTitleInput.value = show.title;
    if (el.showGenreInput) el.showGenreInput.value = show.genre || "";
    const onDvd = isMovieOnDvd(show);
    el.showPlatformInput.value = (!show.platform && onDvd) ? DVD_ONLY_VALUE : (show.platform || "");
    setModalShowBucketSegment(getShowBucket(show));
    setModalShowDvdSegment(onDvd);
    el.showSeasonInput.value = show.season;
    el.showEpisodeInput.value = show.episode;
    openModal(el.modalShow);
  }

  function renderMovieCard(movie, isWatchedView, showListBadge) {
    const filterBadge = movie.requiresFilter
      ? `<button class="badge badge-filter-req badge-clickable" data-action="toggle-filter" data-id="${movie.id}" type="button" title="Tap to toggle filter status">🛡️ Requires Filter</button>`
      : `<button class="badge badge-filter-none badge-clickable" data-action="toggle-filter" data-id="${movie.id}" type="button" title="Tap to toggle filter status">✓ No Filter Needed</button>`;

    const isWatchedItem = Boolean(isWatchedView || movie.watched);
    const actions = isWatchedItem
      ? `
        <button class="btn btn-secondary" data-action="unwatch" data-id="${movie.id}" type="button">↩ Put Back in Roll</button>
        <button class="btn btn-secondary" data-action="edit" data-id="${movie.id}" type="button">✏️ Edit</button>
        <button class="btn btn-ghost" data-action="delete" data-id="${movie.id}" type="button">🗑️</button>
      `
      : `
        <button class="btn btn-success" data-action="watch" data-id="${movie.id}" type="button">✅ Watched</button>
        <button class="btn btn-secondary" data-action="edit" data-id="${movie.id}" type="button">✏️ Edit</button>
        <button class="btn btn-ghost" data-action="delete" data-id="${movie.id}" type="button">🗑️</button>
      `;

    return `
      <article class="movie-card">
        <div>
          <h3 class="movie-card-title">${escapeHtml(movie.title)}</h3>
          <div class="movie-card-badges">
            ${showListBadge ? `<span class="badge badge-list">${getMovieList(movie) === "extra" ? "🎞️ Extra" : "🍿 Watch List"}</span>` : ""}
            ${movie.watched && !isWatchedView ? `<span class="badge badge-watched-tag">✅ Watched</span>` : ""}
            <span class="badge badge-category">${escapeHtml(movie.category)}</span>
            ${movie.platform ? `<span class="badge badge-platform">📡 ${escapeHtml(movie.platform)}</span>` : ""}
            ${isMovieOnDvd(movie) ? `<span class="badge badge-dvd">💿 DVD</span>` : ""}
            ${filterBadge}
          </div>
        </div>
        <div class="movie-card-actions">${actions}</div>
      </article>
    `;
  }

  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
  }

  function setModalFilterSegment(val) {
    modalFilterValue = Boolean(val);
    el.movieFilterSegment.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === String(modalFilterValue));
    });
  }

  function setModalListSegment(listVal) {
    modalListValue = listVal === "extra" ? "extra" : "watchlist";
    if (el.movieListSegment) {
      el.movieListSegment.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.listValue === modalListValue);
      });
    }
  }

  function setModalDvdSegment(val) {
    modalDvdValue = Boolean(val);
    if (el.movieDvdSegment) {
      el.movieDvdSegment.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.dvdValue === String(modalDvdValue));
      });
    }
    if (!modalDvdValue && el.moviePlatformInput && el.moviePlatformInput.value === DVD_ONLY_VALUE) {
      el.moviePlatformInput.value = "";
    }
  }

  function hideDuplicateAlert() {
    if (el.movieDuplicateAlert) {
      el.movieDuplicateAlert.classList.add("hidden");
    }
  }

  function findDuplicateMovie(title, excludeId) {
    const norm = String(title || "").trim().toLowerCase();
    if (!norm) return null;
    return state.movies.find((m) => m.id !== excludeId && m.title.trim().toLowerCase() === norm) || null;
  }

  function suggestUniqueMovieTitle(baseTitle, excludeId) {
    const cleanBase = String(baseTitle || "").trim().replace(/\s*\(\d+\)$/, "");
    let n = 2;
    while (n < 100) {
      const candidate = `${cleanBase} (${n})`;
      if (!findDuplicateMovie(candidate, excludeId)) return candidate;
      n++;
    }
    return `${cleanBase} (Copy)`;
  }

  function showDuplicateAlert(existingMovie, attemptedTitle, excludeId) {
    if (!el.movieDuplicateAlert || !el.movieDuplicateMsg) return;
    const listLabel = formatListLabel(getMovieList(existingMovie));
    const statusLabel = existingMovie.watched ? "Watched" : "Unwatched";
    const suggested = suggestUniqueMovieTitle(attemptedTitle, excludeId);
    el.movieDuplicateMsg.innerHTML =
      `<strong>"${escapeHtml(existingMovie.title)}"</strong> already exists in <strong>${escapeHtml(listLabel)}</strong> (${escapeHtml(existingMovie.category)} • ${statusLabel}). Please rename it to save a separate entry.`;
    if (el.btnDupSuggest) {
      el.btnDupSuggest.textContent = `Use "${suggested}"`;
      el.btnDupSuggest.dataset.suggestedTitle = suggested;
    }
    el.movieDuplicateAlert.classList.remove("hidden");
  }

  function openAddModal() {
    hideDuplicateAlert();
    el.modalMovieTitle.textContent = "Add Movie";
    el.movieIdInput.value = "";
    el.movieTitleInput.value = "";
    const defaultCat = state.categories.find((c) => c.toLowerCase() !== "extra" && !MovieImporter.isShowCategory(c)) || state.categories[0] || "Classic";
    el.movieCategoryInput.value = defaultCat;
    el.moviePlatformInput.value = "";
    setModalListSegment(libraryListView);
    setModalDvdSegment(false);
    setModalFilterSegment(false);
    openModal(el.modalMovie);
    setTimeout(() => el.movieTitleInput.focus(), 50);
  }

  function openEditModal(id) {
    const movie = state.movies.find((m) => m.id === id);
    if (!movie) return;
    hideDuplicateAlert();
    el.modalMovieTitle.textContent = "Edit Movie";
    el.movieIdInput.value = movie.id;
    el.movieTitleInput.value = movie.title;
    el.movieCategoryInput.value = movie.category;
    const onDvd = isMovieOnDvd(movie);
    el.moviePlatformInput.value = (!movie.platform && onDvd) ? DVD_ONLY_VALUE : (movie.platform || "");
    setModalListSegment(getMovieList(movie));
    setModalDvdSegment(onDvd);
    setModalFilterSegment(movie.requiresFilter);
    openModal(el.modalMovie);
  }

  function renderCategoriesModalList() {
    el.categoriesManageList.innerHTML = state.categories
      .map((cat, idx) => {
        const catMovies = state.movies
          .filter((m) => m.category === cat)
          .sort((a, b) => compareTitlesAlphabetical(a.title, b.title, "az"));
        const count = catMovies.length;
        const canDelete = state.categories.length > 1;
        const isActionOpen = activeCatAction && activeCatAction.cat === cat;
        const otherCats = state.categories.filter((c) => c !== cat);

        let inlinePanel = "";
        if (isActionOpen && activeCatAction.mode === "rename") {
          const inputId = `cat-rename-input-${idx}`;
          inlinePanel = `
            <div class="manage-inline-panel">
              <p class="manage-inline-hint">Rename <strong>${escapeHtml(cat)}</strong> across all movies &amp; shows:</p>
              <div class="manage-inline-row">
                <div class="voice-field-wrap">
                  <input id="${inputId}" class="input cat-rename-input" type="text" value="${escapeHtml(cat)}" autocomplete="off" />
                  <button type="button" class="voice-btn" data-voice-target="${inputId}" aria-label="Voice input new genre name" title="Voice input">🎤</button>
                </div>
              </div>
              <div class="manage-inline-btns">
                <button class="btn btn-ghost btn-sm" data-cat-cancel="1" type="button">Cancel</button>
                <button class="btn btn-primary btn-sm" data-cat-save-rename="${escapeHtml(cat)}" type="button">Save Name</button>
              </div>
            </div>
          `;
        } else if (isActionOpen && activeCatAction.mode === "move") {
          const newInputId = `cat-new-dest-${idx}`;
          const destOptions = [
            ...otherCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`),
            `<option value="__NEW__">➕ Create a new genre…</option>`
          ].join("");
          const defaultNewVisible = otherCats.length === 0 ? "" : " hidden";
          const validIds = new Set(catMovies.map((m) => m.id));
          selectedMoveMovieIds = new Set([...selectedMoveMovieIds].filter((id) => validIds.has(id)));
          const selCount = selectedMoveMovieIds.size;

          const checklistHtml = catMovies
            .map((m) => {
              const checked = selectedMoveMovieIds.has(m.id);
              const metaParts = [getMovieList(m) === "extra" ? "Extra" : "Watch List"];
              if (m.watched) metaParts.push("Watched");
              return `
                <label class="move-movie-option">
                  <input type="checkbox" class="move-movie-cb" value="${escapeHtml(m.id)}" ${checked ? "checked" : ""} />
                  <span class="move-movie-title">${escapeHtml(m.title)}</span>
                  <span class="move-movie-meta">${metaParts.join(" • ")}</span>
                </label>
              `;
            })
            .join("");

          inlinePanel = `
            <div class="manage-inline-panel">
              <div class="move-movie-toolbar">
                <p class="manage-inline-hint">Select movies in <strong>${escapeHtml(cat)}</strong> to move (${selCount} of ${count} selected):</p>
                <div class="move-movie-toolbar-btns">
                  <button class="btn btn-ghost btn-xs" data-move-select-all="${escapeHtml(cat)}" type="button">Select All</button>
                  <button class="btn btn-ghost btn-xs" data-move-clear-all="1" type="button">Clear</button>
                </div>
              </div>
              <div class="move-movie-checklist">${checklistHtml}</div>
              <div class="manage-inline-row">
                <select class="select cat-dest-select" aria-label="Destination genre">${destOptions}</select>
              </div>
              <div class="manage-inline-row cat-new-dest-wrap${defaultNewVisible}">
                <div class="voice-field-wrap">
                  <input id="${newInputId}" class="input cat-new-dest-input" type="text" placeholder="Enter new genre name…" autocomplete="off" />
                  <button type="button" class="voice-btn" data-voice-target="${newInputId}" aria-label="Voice input new genre name" title="Voice input">🎤</button>
                </div>
              </div>
              <div class="manage-inline-btns">
                <button class="btn btn-ghost btn-sm" data-cat-cancel="1" type="button">Done</button>
                <button class="btn btn-primary btn-sm cat-confirm-move-btn" data-cat-confirm-move="${escapeHtml(cat)}" data-remove-after="false" type="button" ${selCount === 0 ? "disabled" : ""}>
                  Move ${selCount} Selected
                </button>
              </div>
            </div>
          `;
        } else if (isActionOpen && activeCatAction.mode === "remove") {
          const newInputId = `cat-new-dest-${idx}`;
          const destOptions = [
            ...otherCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`),
            `<option value="__NEW__">➕ Create a new genre…</option>`
          ].join("");
          const defaultNewVisible = otherCats.length === 0 ? "" : " hidden";
          inlinePanel = `
            <div class="manage-inline-panel">
              <p class="manage-inline-hint">
                Move all <strong>${count}</strong> movie${count === 1 ? "" : "s"} out of <strong>${escapeHtml(cat)}</strong> before removing it:
              </p>
              <div class="manage-inline-row">
                <select class="select cat-dest-select" aria-label="Destination genre">${destOptions}</select>
              </div>
              <div class="manage-inline-row cat-new-dest-wrap${defaultNewVisible}">
                <div class="voice-field-wrap">
                  <input id="${newInputId}" class="input cat-new-dest-input" type="text" placeholder="Enter new genre name…" autocomplete="off" />
                  <button type="button" class="voice-btn" data-voice-target="${newInputId}" aria-label="Voice input new genre name" title="Voice input">🎤</button>
                </div>
              </div>
              <div class="manage-inline-btns">
                <button class="btn btn-ghost btn-sm" data-cat-cancel="1" type="button">Cancel</button>
                <button class="btn btn-danger btn-sm" data-cat-confirm-move="${escapeHtml(cat)}" data-remove-after="true" type="button">
                  Move ${count} &amp; Remove
                </button>
              </div>
            </div>
          `;
        }

        return `
          <li class="category-item">
            <div class="category-item-main">
              <div class="category-item-label">
                <strong>${escapeHtml(cat)}</strong>
                <span class="muted"> (${count})</span>
              </div>
              <div class="category-item-actions">
                <button class="btn btn-ghost btn-sm" data-rename-cat="${escapeHtml(cat)}" type="button" title="Rename genre">✏️ Rename</button>
                ${count > 0 ? `<button class="btn btn-ghost btn-sm" data-move-cat="${escapeHtml(cat)}" type="button" title="Select movies to move to another genre">📦 Move</button>` : ""}
                ${canDelete ? `<button class="btn btn-ghost btn-sm" data-del-cat="${escapeHtml(cat)}" type="button">Remove</button>` : ""}
              </div>
            </div>
            ${inlinePanel}
          </li>
        `;
      })
      .join("");
  }

  function renderPlatformsModalList() {
    const platforms = state.platforms || MovieStorage.DEFAULT_PLATFORMS;
    el.platformsManageList.innerHTML = platforms
      .map((plat, idx) => {
        const mCount = state.movies.filter((m) => (m.platform || "") === plat).length;
        const sCount = (state.shows || []).filter((s) => (s.platform || "") === plat).length;
        const total = mCount + sCount;
        const isRenaming = activePlatAction && activePlatAction.mode === "rename" && activePlatAction.plat === plat;

        let inlinePanel = "";
        if (isRenaming) {
          const inputId = `plat-rename-input-${idx}`;
          inlinePanel = `
            <div class="manage-inline-panel">
              <p class="manage-inline-hint">Rename <strong>${escapeHtml(plat)}</strong> across all movies &amp; shows:</p>
              <div class="manage-inline-row">
                <div class="voice-field-wrap">
                  <input id="${inputId}" class="input plat-rename-input" type="text" value="${escapeHtml(plat)}" autocomplete="off" />
                  <button type="button" class="voice-btn" data-voice-target="${inputId}" aria-label="Voice input new platform name" title="Voice input">🎤</button>
                </div>
              </div>
              <div class="manage-inline-btns">
                <button class="btn btn-ghost btn-sm" data-plat-cancel="1" type="button">Cancel</button>
                <button class="btn btn-primary btn-sm" data-plat-save-rename="${escapeHtml(plat)}" type="button">Save Name</button>
              </div>
            </div>
          `;
        }

        return `
          <li class="category-item">
            <div class="category-item-main">
              <div class="category-item-label">
                <strong>${escapeHtml(plat)}</strong>
                <span class="muted"> (${total})</span>
              </div>
              <div class="category-item-actions">
                <button class="btn btn-ghost btn-sm" data-rename-plat="${escapeHtml(plat)}" type="button" title="Rename platform">✏️ Rename</button>
                <button class="btn btn-ghost btn-sm" data-del-plat="${escapeHtml(plat)}" type="button">Remove</button>
              </div>
            </div>
            ${inlinePanel}
          </li>
        `;
      })
      .join("");
  }

  function getWatchedPoolForReset() {
    return state.movies.filter((m) => m.watched);
  }

  function updateResetModalConfirmState() {
    const scope = el.resetScopeSelect.value || "ALL";
    const watched = getWatchedPoolForReset();
    const count = scope === "ALL"
      ? watched.length
      : watched.filter((m) => m.category === scope).length;

    if (scope === "ALL") {
      el.btnConfirmReset.textContent = `Reset All (${count})`;
      if (el.resetScopeNote) {
        el.resetScopeNote.textContent = `This will move all ${count} watched movie${count === 1 ? "" : "s"} back to unwatched.`;
      }
    } else {
      el.btnConfirmReset.textContent = `Reset ${scope} (${count})`;
      if (el.resetScopeNote) {
        el.resetScopeNote.textContent = `Only the ${count} watched movie${count === 1 ? "" : "s"} in "${scope}" will be reset. Other genres will stay watched.`;
      }
    }
    el.btnConfirmReset.disabled = count === 0;
  }

  function renderResetModalOptions(preferredCategory) {
    const watched = getWatchedPoolForReset();
    const catOptions = [];
    const availableCats = [];
    state.categories.forEach((cat) => {
      const count = watched.filter((m) => m.category === cat).length;
      if (count > 0) {
        availableCats.push(cat);
        catOptions.push(`<option value="${escapeHtml(cat)}">${escapeHtml(cat)} only (${count} watched)</option>`);
      }
    });
    const allOption = `<option value="ALL">All Genres (${watched.length} watched)</option>`;
    // List individual categories first, with All Categories at the bottom so single-category reset is front and center
    el.resetScopeSelect.innerHTML = [...catOptions, allOption].join("");

    if (preferredCategory && preferredCategory !== "ALL" && availableCats.includes(preferredCategory)) {
      el.resetScopeSelect.value = preferredCategory;
    } else if (availableCats.length === 1) {
      el.resetScopeSelect.value = availableCats[0];
    } else {
      el.resetScopeSelect.value = "ALL";
    }
    updateResetModalConfirmState();
  }

  function resetImportModal() {
    pendingImportItems = [];
    if (el.importDefaultList) el.importDefaultList.value = libraryListView;
    el.importFileInput.value = "";
    el.importPasteInput.value = "";
    el.importPreviewSection.classList.add("hidden");
    el.importPreviewBody.innerHTML = "";
    el.btnConfirmImport.disabled = true;
    el.btnConfirmImport.textContent = "Import 0 Movies";
  }

  function getExistingTitleSet() {
    return new Set(state.movies.map((m) => m.title.trim().toLowerCase()));
  }

  function getExistingShowTitleSet() {
    return new Set((state.shows || []).map((s) => s.title.trim().toLowerCase()));
  }

  function showImportPreview(candidates) {
    pendingImportItems = candidates;
    const newItems = candidates.filter((c) => !c.isDuplicate);
    const newMoviesCount = newItems.filter((c) => !c.isShow).length;
    const newShowsCount = newItems.filter((c) => c.isShow).length;
    const dupCount = candidates.length - newItems.length;

    el.importPreviewSection.classList.remove("hidden");
    const parts = [];
    if (newMoviesCount > 0) parts.push(`${newMoviesCount} movie${newMoviesCount === 1 ? "" : "s"}`);
    if (newShowsCount > 0) parts.push(`${newShowsCount} show${newShowsCount === 1 ? "" : "s"}`);
    el.importPreviewSummary.textContent = parts.length ? `${parts.join(" + ")} ready to import` : "0 new items to import";
    el.importDupNote.textContent = dupCount > 0 ? `${dupCount} duplicate${dupCount === 1 ? "" : "s"} will be skipped` : "";

    el.importPreviewBody.innerHTML = candidates
      .slice(0, 150)
      .map((item) => {
        const listText = item.isShow
          ? '<span class="muted">—</span>'
          : (item.list === "extra" ? "🎞️ Extra" : "🍿 Watch List");
        const filterText = item.isShow ? '<span class="muted">—</span>' : (item.requiresFilter ? "🛡️ Filter" : "✓ None");
        let statusText = `<span style="color:#4ade80">New</span>`;
        if (item.isDuplicate) {
          statusText = `<span class="muted">Duplicate (skip)</span>`;
        } else if (item.isShow) {
          statusText = `<span style="color:#f5c542">→ Shows Tab</span>`;
        }
        return `
          <tr>
            <td>${escapeHtml(item.title)}</td>
            <td>${listText}</td>
            <td>${escapeHtml(item.category)}</td>
            <td>${[item.platform ? escapeHtml(item.platform) : "", item.onDvd ? "💿 DVD" : ""].filter(Boolean).join(" + ") || '<span class="muted">—</span>'}</td>
            <td>${filterText}</td>
            <td>${statusText}</td>
          </tr>
        `;
      })
      .join("");

    el.btnConfirmImport.disabled = newItems.length === 0;
    el.btnConfirmImport.textContent = newItems.length === 0
      ? "Import 0 Items"
      : `Import ${parts.join(" & ")}`;
  }

  // Tabs
  el.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      el.tabBtns.forEach((b) => {
        const isActive = b.dataset.tab === activeTab;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      el.tabPanels.forEach((p) => p.classList.toggle("active", p.id === `tab-${activeTab}`));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Tonight's Pick controls
  if (el.pickListSwitcher) {
    el.pickListSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick-list]");
      if (!btn) return;
      pickList = btn.dataset.pickList === "extra" ? "extra" : "watchlist";
      currentPickId = null;
      renderPickSection();
    });
  }

  if (el.libraryListSwitcher) {
    el.libraryListSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-library-list]");
      if (!btn) return;
      libraryListView = btn.dataset.libraryList === "extra" ? "extra" : "watchlist";
      renderLibrarySection();
    });
  }



  el.pickCatPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill");
    if (!btn) return;
    const chosen = btn.dataset.cat;
    if (chosen === "ALL") {
      pickCategories = [];
    } else if (pickCategories.includes(chosen)) {
      pickCategories = pickCategories.filter((c) => c !== chosen);
    } else {
      pickCategories = [...pickCategories, chosen];
    }
    currentPickId = null;
    renderPickSection();
  });

  el.pickFilterPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill");
    if (!btn) return;
    pickFilterMode = btn.dataset.filterMode;
    el.pickFilterPills.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === btn));
    currentPickId = null;
    renderPickSection();
  });

  el.pickPlatformFilter.addEventListener("change", () => {
    pickPlatform = el.pickPlatformFilter.value || "ALL";
    currentPickId = null;
    renderPickSection();
  });

  el.btnRoll.addEventListener("click", startRoll);
  el.btnRollAgain.addEventListener("click", startRoll);

  el.btnMarkWatched.addEventListener("click", () => {
    if (!currentPickId) return;
    const movie = state.movies.find((m) => m.id === currentPickId);
    if (!movie) return;
    movie.watched = true;
    movie.watchedAt = new Date().toISOString();
    currentPickId = null;
    saveAndRender();
    showToast(`Marked "${movie.title}" as watched!`);
  });

  el.resultFilterToggle.addEventListener("click", () => {
    if (!currentPickId) return;
    const movie = state.movies.find((m) => m.id === currentPickId);
    if (!movie) return;
    movie.requiresFilter = !movie.requiresFilter;
    saveAndRender();
    showToast(movie.requiresFilter ? "Marked as Requires Filter" : "Marked as No Filter Needed");
  });

  // Library actions
  el.btnClearSamples.addEventListener("click", () => {
    state.movies = state.movies.filter((m) => !m.isSample);
    currentPickId = null;
    saveAndRender();
    showToast("Sample movies cleared.");
  });

  el.btnOpenAdd.addEventListener("click", openAddModal);

  el.btnOpenImport.addEventListener("click", () => {
    closeModal(el.modalSettings);
    resetImportModal();
    openModal(el.modalImport);
  });

  el.btnOpenCategories.addEventListener("click", () => {
    closeModal(el.modalSettings);
    activeCatAction = null;
    activePlatAction = null;
    renderCategoriesModalList();
    renderPlatformsModalList();
    openModal(el.modalCategories);
  });

  [el.librarySearch, el.libraryPlatformFilter, el.libraryReqFilter, el.librarySort].filter(Boolean).forEach((ctrl) => {
    ctrl.addEventListener("input", renderLibrarySection);
    ctrl.addEventListener("change", renderLibrarySection);
  });

  if (el.btnLibraryGenreToggle) {
    el.btnLibraryGenreToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setLibraryGenreMenuOpen(!libraryGenreMenuOpen);
    });
  }

  if (el.libraryGenreMenu) {
    el.libraryGenreMenu.addEventListener("change", (e) => {
      const cb = e.target.closest('input[type="checkbox"]');
      if (!cb) return;
      const val = cb.value;
      if (val === "ALL") {
        libraryGenres = [];
      } else if (cb.checked) {
        if (!libraryGenres.includes(val)) libraryGenres = [...libraryGenres, val];
      } else {
        libraryGenres = libraryGenres.filter((g) => g !== val);
      }
      renderLibrarySection();
    });
  }

  document.addEventListener("click", (e) => {
    if (libraryGenreMenuOpen && el.libraryGenreDropdown && !el.libraryGenreDropdown.contains(e.target)) {
      setLibraryGenreMenuOpen(false);
    }
  });

  [el.watchedSearch, el.watchedCatFilter].filter(Boolean).forEach((ctrl) => {
    ctrl.addEventListener("input", renderWatchedSection);
    ctrl.addEventListener("change", renderWatchedSection);
  });

  function handleCardClick(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const movie = state.movies.find((m) => m.id === id);
    if (!movie) return;

    if (action === "toggle-filter") {
      movie.requiresFilter = !movie.requiresFilter;
      saveAndRender();
      showToast(`${movie.title}: ${movie.requiresFilter ? "Requires Filter" : "No Filter Needed"}`);
    } else if (action === "watch") {
      movie.watched = true;
      movie.watchedAt = new Date().toISOString();
      if (currentPickId === id) currentPickId = null;
      saveAndRender();
      showToast(`Moved "${movie.title}" to Watched List.`);
    } else if (action === "unwatch") {
      movie.watched = false;
      movie.watchedAt = null;
      saveAndRender();
      showToast(`Returned "${movie.title}" to the roll.`);
    } else if (action === "edit") {
      openEditModal(id);
    } else if (action === "delete") {
      if (confirm(`Delete "${movie.title}" from your library?`)) {
        state.movies = state.movies.filter((m) => m.id !== id);
        if (currentPickId === id) currentPickId = null;
        saveAndRender();
        showToast(`Deleted "${movie.title}".`);
      }
    }
  }

  el.libraryList.addEventListener("click", handleCardClick);
  el.watchedList.addEventListener("click", handleCardClick);

  if (el.movieListSegment) {
    el.movieListSegment.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      setModalListSegment(btn.dataset.listValue);
    });
  }

  if (el.moviePlatformInput) {
    el.moviePlatformInput.addEventListener("change", () => {
      if (el.moviePlatformInput.value === DVD_ONLY_VALUE) {
        setModalDvdSegment(true);
      }
    });
  }

  if (el.movieDvdSegment) {
    el.movieDvdSegment.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      setModalDvdSegment(btn.dataset.dvdValue === "true");
    });
  }

  el.movieFilterSegment.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    setModalFilterSegment(btn.dataset.value === "true");
  });

  el.formMovie.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = el.movieTitleInput.value.trim();
    const category = el.movieCategoryInput.value;
    const rawPlatform = el.moviePlatformInput.value || "";
    const isDvdOnlySelected = rawPlatform === DVD_ONLY_VALUE;
    const platform = isDvdOnlySelected ? "" : rawPlatform;
    const onDvd = isDvdOnlySelected ? true : modalDvdValue;
    if (!title) return;

    const editId = el.movieIdInput.value;

    // If user assigns category "Show", move/add it into the Shows tab instead of Movies
    if (MovieImporter.isShowCategory(category)) {
      if (!Array.isArray(state.shows)) state.shows = [];
      if (editId) {
        state.movies = state.movies.filter((m) => m.id !== editId);
        if (currentPickId === editId) currentPickId = null;
      }
      if (!state.shows.some((s) => s.title.toLowerCase() === title.toLowerCase())) {
        state.shows.push({
          id: MovieStorage.createId("sh"),
          title,
          bucket: "primary",
          platform,
          onDvd,
          season: 1,
          episode: 1,
          updatedAt: new Date().toISOString()
        });
        showToast(`Moved "${title}" to Shows tab (S1 E1).`);
      } else {
        showToast(`"${title}" is already in your Shows tab.`);
      }
      closeModal(el.modalMovie);
      saveAndRender();
      return;
    }

    const duplicate = findDuplicateMovie(title, editId || null);
    if (duplicate) {
      showDuplicateAlert(duplicate, title, editId || null);
      showToast(`"${duplicate.title}" already exists. Rename it to save.`);
      return;
    }

    hideDuplicateAlert();

    if (editId) {
      const movie = state.movies.find((m) => m.id === editId);
      if (movie) {
        movie.title = title;
        movie.list = modalListValue;
        movie.category = category;
        movie.platform = platform;
        movie.onDvd = onDvd;
        movie.requiresFilter = modalFilterValue;
        movie.isSample = false;
      }
      showToast(`Updated "${title}".`);
    } else {
      state.movies.push({
        id: MovieStorage.createId("mv"),
        title,
        list: modalListValue,
        category,
        platform,
        onDvd,
        requiresFilter: modalFilterValue,
        watched: false,
        watchedAt: null,
        isSample: false
      });
      showToast(`Added "${title}" to ${formatListLabel(modalListValue)} (${category}).`);
    }

    closeModal(el.modalMovie);
    saveAndRender();
  });

  if (el.movieTitleInput) {
    el.movieTitleInput.addEventListener("input", () => {
      if (!el.movieDuplicateAlert || el.movieDuplicateAlert.classList.contains("hidden")) return;
      const dup = findDuplicateMovie(el.movieTitleInput.value, el.movieIdInput.value || null);
      if (!dup) hideDuplicateAlert();
    });
  }

  if (el.btnDupRename) {
    el.btnDupRename.addEventListener("click", () => {
      if (el.movieTitleInput) {
        el.movieTitleInput.focus();
        el.movieTitleInput.select();
      }
    });
  }

  if (el.btnDupSuggest) {
    el.btnDupSuggest.addEventListener("click", () => {
      const suggested = el.btnDupSuggest.dataset.suggestedTitle;
      if (suggested && el.movieTitleInput) {
        el.movieTitleInput.value = suggested;
        hideDuplicateAlert();
        el.movieTitleInput.focus();
        showToast(`Renamed to "${suggested}". Tap Save Movie when ready.`);
      }
    });
  }

  // Import Modal events
  el.importTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.importMode;
      el.importTabs.forEach((t) => t.classList.toggle("active", t === tab));
      el.importPanelFile.classList.toggle("hidden", mode !== "file");
      el.importPanelPaste.classList.toggle("hidden", mode !== "paste");
    });
  });

  el.btnChooseImportFile.addEventListener("click", (e) => {
    e.stopPropagation();
    el.importFileInput.value = "";
    el.importFileInput.click();
  });

  el.importDropzone.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    el.importFileInput.value = "";
    el.importFileInput.click();
  });

  el.btnChooseBackupFile.addEventListener("click", () => {
    el.inputRestoreJson.value = "";
    el.inputRestoreJson.click();
  });

  el.importFileInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const defCat = el.importDefaultCat.value || state.categories[0] || "Classic";
      const defFilter = el.importDefaultFilter.value === "true";
      const defPlatform = el.importDefaultPlatform.value || "";
      const defList = el.importDefaultList ? el.importDefaultList.value : libraryListView;
      const candidates = await MovieImporter.parseFile(file, defCat, defFilter, defPlatform, getExistingTitleSet(), getExistingShowTitleSet(), defList);
      showImportPreview(candidates);
    } catch (err) {
      alert(err.message || "Could not read that file.");
    }
  });

  el.btnParsePaste.addEventListener("click", () => {
    const text = el.importPasteInput.value;
    if (!text.trim()) {
      showToast("Paste at least one movie title first.");
      return;
    }
    const defCat = el.importDefaultCat.value || state.categories[0] || "Classic";
    const defFilter = el.importDefaultFilter.value === "true";
    const defPlatform = el.importDefaultPlatform.value || "";
    const defList = el.importDefaultList ? el.importDefaultList.value : libraryListView;
    const candidates = MovieImporter.parseTextOrCsv(text, defCat, defFilter, defPlatform, getExistingTitleSet(), getExistingShowTitleSet(), defList);
    showImportPreview(candidates);
  });

  if (el.btnSampleCsv) {
    el.btnSampleCsv.addEventListener("click", () => {
      if (window.MovieImporter) MovieImporter.downloadSampleCsv();
    });
  }
  if (el.btnSampleTxt) {
    el.btnSampleTxt.addEventListener("click", () => {
      if (window.MovieImporter) MovieImporter.downloadSampleTxt();
    });
  }

  el.btnConfirmImport.addEventListener("click", () => {
    const toAdd = pendingImportItems.filter((c) => !c.isDuplicate);
    if (!toAdd.length) return;

    if (!Array.isArray(state.platforms)) state.platforms = [...MovieStorage.DEFAULT_PLATFORMS];
    if (!Array.isArray(state.shows)) state.shows = [];

    let addedMovies = 0;
    let addedShows = 0;

    toAdd.forEach((item) => {
      if (item.platform && !state.platforms.includes(item.platform)) {
        state.platforms.push(item.platform);
      }
      if (item.isShow) {
        state.shows.push({
          id: MovieStorage.createId("sh"),
          title: item.title,
          bucket: "primary",
          platform: item.platform || "",
          onDvd: Boolean(item.onDvd),
          season: 1,
          episode: 1,
          updatedAt: new Date().toISOString()
        });
        addedShows++;
      } else {
        if (!state.categories.includes(item.category)) {
          state.categories.push(item.category);
        }
        const chosenList = el.importDefaultList ? el.importDefaultList.value : libraryListView;
        const targetList = item.list === "extra"
          ? "extra"
          : (item.list === "watchlist"
            ? "watchlist"
            : (String(item.category || "").trim().toLowerCase() === "extra" ? "extra" : (chosenList === "extra" ? "extra" : "watchlist")));
        state.movies.push({
          id: MovieStorage.createId("mv"),
          title: item.title,
          list: targetList,
          category: item.category,
          platform: item.platform || "",
          onDvd: Boolean(item.onDvd),
          requiresFilter: item.requiresFilter,
          watched: false,
          watchedAt: null,
          isSample: false
        });
        addedMovies++;
      }
    });

    closeModal(el.modalImport);
    saveAndRender();
    const msgParts = [];
    if (addedMovies > 0) msgParts.push(`${addedMovies} movie${addedMovies === 1 ? "" : "s"}`);
    if (addedShows > 0) msgParts.push(`${addedShows} show${addedShows === 1 ? "" : "s"}`);
    showToast(`Imported ${msgParts.join(" & ")}!`);
  });

  // Genres Modal events
  el.formAddCategory.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.newCategoryInput.value.trim();
    if (!name) return;
    if (state.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      showToast("That genre already exists.");
      return;
    }
    state.categories.push(name);
    el.newCategoryInput.value = "";
    saveAndRender();
    renderCategoriesModalList();
    showToast(`Added genre "${name}".`);
  });

  el.categoriesManageList.addEventListener("change", (e) => {
    const cb = e.target.closest(".move-movie-cb");
    if (cb) {
      if (cb.checked) selectedMoveMovieIds.add(cb.value);
      else selectedMoveMovieIds.delete(cb.value);
      const panel = cb.closest(".manage-inline-panel");
      if (panel) {
        const total = panel.querySelectorAll(".move-movie-cb").length;
        const hint = panel.querySelector(".manage-inline-hint");
        if (hint && activeCatAction) {
          hint.innerHTML = `Select movies in <strong>${escapeHtml(activeCatAction.cat)}</strong> to move (${selectedMoveMovieIds.size} of ${total} selected):`;
        }
        const btn = panel.querySelector(".cat-confirm-move-btn");
        if (btn) {
          btn.textContent = `Move ${selectedMoveMovieIds.size} Selected`;
          btn.disabled = selectedMoveMovieIds.size === 0;
        }
      }
      return;
    }

    const sel = e.target.closest(".cat-dest-select");
    if (!sel) return;
    const panel = sel.closest(".manage-inline-panel");
    const newWrap = panel && panel.querySelector(".cat-new-dest-wrap");
    if (newWrap) {
      const showNew = sel.value === "__NEW__";
      newWrap.classList.toggle("hidden", !showNew);
      if (showNew) {
        const inp = newWrap.querySelector(".cat-new-dest-input");
        if (inp) inp.focus();
      }
    }
  });

  el.categoriesManageList.addEventListener("click", (e) => {
    const cancelBtn = e.target.closest("[data-cat-cancel]");
    if (cancelBtn) {
      activeCatAction = null;
      selectedMoveMovieIds = new Set();
      renderCategoriesModalList();
      return;
    }

    const selAllBtn = e.target.closest("[data-move-select-all]");
    if (selAllBtn) {
      const cat = selAllBtn.dataset.moveSelectAll;
      selectedMoveMovieIds = new Set(state.movies.filter((m) => m.category === cat).map((m) => m.id));
      renderCategoriesModalList();
      return;
    }

    const clearAllBtn = e.target.closest("[data-move-clear-all]");
    if (clearAllBtn) {
      selectedMoveMovieIds = new Set();
      renderCategoriesModalList();
      return;
    }

    const renameBtn = e.target.closest("[data-rename-cat]");
    if (renameBtn) {
      const cat = renameBtn.dataset.renameCat;
      selectedMoveMovieIds = new Set();
      activeCatAction = (activeCatAction && activeCatAction.mode === "rename" && activeCatAction.cat === cat)
        ? null
        : { mode: "rename", cat };
      renderCategoriesModalList();
      const inp = el.categoriesManageList.querySelector(".cat-rename-input");
      if (inp) { inp.focus(); inp.select(); }
      return;
    }

    const saveRenameBtn = e.target.closest("[data-cat-save-rename]");
    if (saveRenameBtn) {
      const oldCat = saveRenameBtn.dataset.catSaveRename;
      const panel = saveRenameBtn.closest(".manage-inline-panel");
      const inp = panel && panel.querySelector(".cat-rename-input");
      const newName = inp ? inp.value.trim() : "";
      if (!newName) {
        showToast("Please enter a genre name.");
        return;
      }
      if (newName.toLowerCase() !== oldCat.toLowerCase() &&
          state.categories.some((c) => c.toLowerCase() === newName.toLowerCase())) {
        showToast(`Genre "${newName}" already exists.`);
        return;
      }
      state.categories = state.categories.map((c) => (c === oldCat ? newName : c));
      state.movies.forEach((m) => { if (m.category === oldCat) m.category = newName; });
      (state.shows || []).forEach((s) => { if (s.genre === oldCat) s.genre = newName; });
      pickCategories = pickCategories.map((c) => (c === oldCat ? newName : c));
      libraryGenres = libraryGenres.map((c) => (c === oldCat ? newName : c));
      if (el.watchedCatFilter && el.watchedCatFilter.value === oldCat) el.watchedCatFilter.value = newName;
      if (el.showsGenreFilter && el.showsGenreFilter.value === oldCat) el.showsGenreFilter.value = newName;
      activeCatAction = null;
      saveAndRender();
      renderCategoriesModalList();
      showToast(`Renamed "${oldCat}" to "${newName}".`);
      return;
    }

    const moveBtn = e.target.closest("[data-move-cat]");
    if (moveBtn) {
      const cat = moveBtn.dataset.moveCat;
      selectedMoveMovieIds = new Set();
      activeCatAction = (activeCatAction && activeCatAction.mode === "move" && activeCatAction.cat === cat)
        ? null
        : { mode: "move", cat };
      renderCategoriesModalList();
      return;
    }

    const confirmMoveBtn = e.target.closest("[data-cat-confirm-move]");
    if (confirmMoveBtn) {
      const sourceCat = confirmMoveBtn.dataset.catConfirmMove;
      const removeAfter = confirmMoveBtn.dataset.removeAfter === "true";
      const panel = confirmMoveBtn.closest(".manage-inline-panel");
      const sel = panel && panel.querySelector(".cat-dest-select");
      let targetCat = sel ? sel.value : "";

      if (!removeAfter && selectedMoveMovieIds.size === 0) {
        showToast("Select at least one movie to move.");
        return;
      }

      if (targetCat === "__NEW__") {
        const newInp = panel && panel.querySelector(".cat-new-dest-input");
        const createdName = newInp ? newInp.value.trim() : "";
        if (!createdName) {
          showToast("Please enter a name for the new genre.");
          if (newInp) newInp.focus();
          return;
        }
        if (createdName.toLowerCase() === sourceCat.toLowerCase()) {
          showToast("Choose a different name from the genre being moved.");
          return;
        }
        const existingMatch = state.categories.find((c) => c.toLowerCase() === createdName.toLowerCase());
        if (existingMatch) {
          targetCat = existingMatch;
        } else {
          state.categories.push(createdName);
          targetCat = createdName;
        }
      }

      if (!targetCat || targetCat === sourceCat) return;

      let movedCount = 0;
      state.movies.forEach((m) => {
        if (m.category === sourceCat && (removeAfter || selectedMoveMovieIds.has(m.id))) {
          m.category = targetCat;
          movedCount++;
        }
      });

      if (removeAfter) {
        (state.shows || []).forEach((s) => { if (s.genre === sourceCat) s.genre = targetCat; });
        state.categories = state.categories.filter((c) => c !== sourceCat);
        if (pickCategories.includes(sourceCat)) {
          pickCategories = [...new Set(pickCategories.map((c) => (c === sourceCat ? targetCat : c)))];
        }
        if (libraryGenres.includes(sourceCat)) {
          libraryGenres = [...new Set(libraryGenres.map((c) => (c === sourceCat ? targetCat : c)))];
        }
        if (el.watchedCatFilter && el.watchedCatFilter.value === sourceCat) el.watchedCatFilter.value = targetCat;
        if (el.showsGenreFilter && el.showsGenreFilter.value === sourceCat) el.showsGenreFilter.value = targetCat;
        activeCatAction = null;
        selectedMoveMovieIds = new Set();
      } else {
        selectedMoveMovieIds = new Set();
        const remaining = state.movies.filter((m) => m.category === sourceCat).length;
        if (remaining === 0) {
          activeCatAction = null;
        }
      }

      saveAndRender();
      renderCategoriesModalList();
      showToast(
        removeAfter
          ? `Moved ${movedCount} movie${movedCount === 1 ? "" : "s"} to "${targetCat}" and removed "${sourceCat}".`
          : `Moved ${movedCount} movie${movedCount === 1 ? "" : "s"} from "${sourceCat}" to "${targetCat}".`
      );
      return;
    }

    const delBtn = e.target.closest("[data-del-cat]");
    if (!delBtn) return;
    const cat = delBtn.dataset.delCat;
    if (state.categories.length <= 1) return;

    const count = state.movies.filter((m) => m.category === cat).length;
    if (count > 0) {
      selectedMoveMovieIds = new Set();
      activeCatAction = (activeCatAction && activeCatAction.mode === "remove" && activeCatAction.cat === cat)
        ? null
        : { mode: "remove", cat };
      renderCategoriesModalList();
      return;
    }

    if (!confirm(`Remove genre "${cat}"?`)) return;
    (state.shows || []).forEach((s) => { if (s.genre === cat) s.genre = ""; });
    state.categories = state.categories.filter((c) => c !== cat);
    pickCategories = pickCategories.filter((c) => c !== cat);
    libraryGenres = libraryGenres.filter((c) => c !== cat);
    if (el.showsGenreFilter && el.showsGenreFilter.value === cat) el.showsGenreFilter.value = "ALL";
    activeCatAction = null;
    saveAndRender();
    renderCategoriesModalList();
    showToast(`Removed "${cat}".`);
  });

  // Reset Watched Modal
  el.btnOpenReset.addEventListener("click", () => {
    const currentWatchedCat = el.watchedCatFilter ? el.watchedCatFilter.value : "ALL";
    renderResetModalOptions(currentWatchedCat);
    openModal(el.modalReset);
  });

  el.resetScopeSelect.addEventListener("change", updateResetModalConfirmState);

  el.btnConfirmReset.addEventListener("click", () => {
    const scope = el.resetScopeSelect.value;
    let count = 0;
    state.movies.forEach((m) => {
      if (m.watched && (scope === "ALL" || m.category === scope)) {
        m.watched = false;
        m.watchedAt = null;
        count++;
      }
    });
    closeModal(el.modalReset);
    saveAndRender();
    const label = scope === "ALL" ? "all genres" : scope;
    showToast(`Reset ${count} movie${count === 1 ? "" : "s"} (${label}) back to unwatched!`);
  });

  // Settings, Backup & Restore Modal
  if (el.btnSettingsOpen) {
    el.btnSettingsOpen.addEventListener("click", () => openModal(el.modalSettings));
  }
  el.btnExportJson.addEventListener("click", () => {
    MovieStorage.exportJson(state, currentTheme);
    showToast("Backup downloaded.");
  });

  el.inputRestoreJson.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = MovieStorage.parseJsonBackup(text);
      const restoredTheme = restored._backupTheme || null;
      delete restored._backupTheme;
      const showNote = restored.shows && restored.shows.length ? ` and ${restored.shows.length} shows` : "";
      if (confirm(`Restore ${restored.movies.length} movies${showNote} from backup? This replaces your current list.`)) {
        state = restored;
        currentPickId = null;
        if (restoredTheme && THEMES[restoredTheme]) {
          setAndSaveTheme(restoredTheme, false);
        }
        closeModal(el.modalSettings);
        saveAndRender();
        showToast("Backup restored!");
      }
    } catch (err) {
      alert(err.message || "Invalid JSON backup file.");
    } finally {
      el.inputRestoreJson.value = "";
    }
  });

  // Modal close buttons & backdrop clicks
  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.close);
      if (target) closeModal(target);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });


  // Collapsible Shelves (Pick Filters & Library Tools)
  if (el.btnPickFiltersToggle) {
    el.btnPickFiltersToggle.addEventListener("click", () => setPickFiltersOpen(!pickFiltersOpen));
  }
  if (el.btnLibraryToolsToggle) {
    el.btnLibraryToolsToggle.addEventListener("click", () => setLibraryToolsOpen(!libraryToolsOpen));
  }
  if (el.btnShowsToolsToggle) {
    el.btnShowsToolsToggle.addEventListener("click", () => setShowsToolsOpen(!showsToolsOpen));
  }

  // Shows Tab events
  if (el.showsBucketSwitcher) {
    el.showsBucketSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-shows-bucket]");
      if (!btn) return;
      showsBucketView = btn.dataset.showsBucket === "extra" ? "extra" : "primary";
      renderShowsSection();
    });
  }

  if (el.showBucketSegment) {
    el.showBucketSegment.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      setModalShowBucketSegment(btn.dataset.bucketValue);
    });
  }

  if (el.showPlatformInput) {
    el.showPlatformInput.addEventListener("change", () => {
      if (el.showPlatformInput.value === DVD_ONLY_VALUE) {
        setModalShowDvdSegment(true);
      }
    });
  }

  if (el.showDvdSegment) {
    el.showDvdSegment.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      setModalShowDvdSegment(btn.dataset.dvdValue === "true");
    });
  }

  if (el.btnOpenAddShow) {
    el.btnOpenAddShow.addEventListener("click", openAddShowModal);
  }

  if (el.showTitleInput) {
    el.showTitleInput.addEventListener("input", hideShowDuplicateAlert);
  }

  el.showsSearch.addEventListener("input", renderShowsSection);
  if (el.showsGenreFilter) el.showsGenreFilter.addEventListener("change", renderShowsSection);
  if (el.showsSort) el.showsSort.addEventListener("change", renderShowsSection);

  el.showsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-show-action]");
    if (!btn) return;
    const action = btn.dataset.showAction;
    const id = btn.dataset.id;
    const show = (state.shows || []).find((s) => s.id === id);
    if (!show) return;

    if (action === "season-inc") {
      show.season += 1;
      show.episode = 1;
      show.updatedAt = new Date().toISOString();
      saveAndRender();
      showToast(`${show.title}: Season ${show.season}, Episode 1`);
    } else if (action === "season-dec") {
      if (show.season > 1) {
        show.season -= 1;
        show.updatedAt = new Date().toISOString();
        saveAndRender();
      }
    } else if (action === "ep-inc") {
      show.episode += 1;
      show.updatedAt = new Date().toISOString();
      saveAndRender();
    } else if (action === "ep-dec") {
      if (show.episode > 1) {
        show.episode -= 1;
        show.updatedAt = new Date().toISOString();
        saveAndRender();
      }
    } else if (action === "edit") {
      openEditShowModal(id);
    }
  });

  el.formEditShow.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!Array.isArray(state.shows)) state.shows = [];
    const id = el.showIdInput.value;
    const title = el.showTitleInput.value.trim();
    const rawPlatform = el.showPlatformInput.value || "";
    const isDvdOnlySelected = rawPlatform === DVD_ONLY_VALUE;
    const platform = isDvdOnlySelected ? "" : rawPlatform;
    const onDvd = isDvdOnlySelected ? true : modalShowDvdValue;
    const bucket = modalShowBucketValue === "extra" ? "extra" : "primary";
    const genre = el.showGenreInput ? (el.showGenreInput.value || "") : "";
    const season = Math.max(1, parseInt(el.showSeasonInput.value, 10) || 1);
    const episode = Math.max(1, parseInt(el.showEpisodeInput.value, 10) || 1);
    if (!title) return;

    const dupShow = state.shows.find((s) => s.id !== id && s.title.trim().toLowerCase() === title.toLowerCase());
    if (dupShow) {
      if (el.showDuplicateAlert && el.showDuplicateMsg) {
        const dupBucketLabel = formatShowBucketLabel(getShowBucket(dupShow));
        el.showDuplicateMsg.innerHTML = `<strong>"${escapeHtml(dupShow.title)}"</strong> is already in <strong>${dupBucketLabel}</strong> Shows (S${dupShow.season} E${dupShow.episode}).`;
        el.showDuplicateAlert.classList.remove("hidden");
      }
      showToast(`"${dupShow.title}" is already in your shows list.`);
      return;
    }

    hideShowDuplicateAlert();

    if (id) {
      const show = state.shows.find((s) => s.id === id);
      if (!show) return;
      show.title = title;
      show.bucket = bucket;
      show.genre = genre;
      show.platform = platform;
      show.onDvd = onDvd;
      show.season = season;
      show.episode = episode;
      show.updatedAt = new Date().toISOString();
      closeModal(el.modalShow);
      saveAndRender();
      showToast(`Updated "${title}" (${formatShowBucketLabel(bucket)} • S${season} E${episode}).`);
    } else {
      state.shows.push({
        id: MovieStorage.createId("sh"),
        title,
        bucket,
        genre,
        platform,
        onDvd,
        season,
        episode,
        updatedAt: new Date().toISOString()
      });
      closeModal(el.modalShow);
      saveAndRender();
      showToast(`Added "${title}" to ${formatShowBucketLabel(bucket)} (S${season} E${episode}).`);
    }
  });

  el.btnDeleteShow.addEventListener("click", () => {
    const id = el.showIdInput.value;
    const show = (state.shows || []).find((s) => s.id === id);
    if (!show) return;
    if (confirm(`Delete "${show.title}" from your shows?`)) {
      state.shows = state.shows.filter((s) => s.id !== id);
      closeModal(el.modalShow);
      saveAndRender();
      showToast(`Deleted "${show.title}".`);
    }
  });


  // Manage Categories & Platforms tab toggle
  el.manageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.manageMode;
      el.manageTabs.forEach((t) => t.classList.toggle("active", t === tab));
      el.managePanelCategories.classList.toggle("hidden", mode !== "categories");
      el.managePanelPlatforms.classList.toggle("hidden", mode !== "platforms");
    });
  });

  el.formAddPlatform.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.newPlatformInput.value.trim();
    if (!name) return;
    if (!Array.isArray(state.platforms)) state.platforms = [...MovieStorage.DEFAULT_PLATFORMS];
    if (state.platforms.some((p) => p.toLowerCase() === name.toLowerCase())) {
      showToast("That platform already exists.");
      return;
    }
    state.platforms.push(name);
    el.newPlatformInput.value = "";
    saveAndRender();
    renderPlatformsModalList();
    showToast(`Added platform "${name}".`);
  });

  el.platformsManageList.addEventListener("click", (e) => {
    const cancelBtn = e.target.closest("[data-plat-cancel]");
    if (cancelBtn) {
      activePlatAction = null;
      renderPlatformsModalList();
      return;
    }

    const renameBtn = e.target.closest("[data-rename-plat]");
    if (renameBtn) {
      const plat = renameBtn.dataset.renamePlat;
      activePlatAction = (activePlatAction && activePlatAction.mode === "rename" && activePlatAction.plat === plat)
        ? null
        : { mode: "rename", plat };
      renderPlatformsModalList();
      const inp = el.platformsManageList.querySelector(".plat-rename-input");
      if (inp) { inp.focus(); inp.select(); }
      return;
    }

    const saveRenameBtn = e.target.closest("[data-plat-save-rename]");
    if (saveRenameBtn) {
      const oldPlat = saveRenameBtn.dataset.platSaveRename;
      const panel = saveRenameBtn.closest(".manage-inline-panel");
      const inp = panel && panel.querySelector(".plat-rename-input");
      const newName = inp ? inp.value.trim() : "";
      if (!newName) {
        showToast("Please enter a platform name.");
        return;
      }
      if (/^dvds?(?:\s+only)?$/i.test(newName)) {
        showToast("DVDs is handled by the Own on DVD toggle.");
        return;
      }
      if (!Array.isArray(state.platforms)) state.platforms = [...MovieStorage.DEFAULT_PLATFORMS];
      if (newName.toLowerCase() !== oldPlat.toLowerCase() &&
          state.platforms.some((p) => p.toLowerCase() === newName.toLowerCase())) {
        showToast(`Platform "${newName}" already exists.`);
        return;
      }
      state.platforms = state.platforms.map((p) => (p === oldPlat ? newName : p));
      state.movies.forEach((m) => { if (m.platform === oldPlat) m.platform = newName; });
      (state.shows || []).forEach((s) => { if (s.platform === oldPlat) s.platform = newName; });
      if (pickPlatform === oldPlat) pickPlatform = newName;
      if (el.libraryPlatformFilter && el.libraryPlatformFilter.value === oldPlat) el.libraryPlatformFilter.value = newName;

      activePlatAction = null;
      saveAndRender();
      renderPlatformsModalList();
      showToast(`Renamed "${oldPlat}" to "${newName}".`);
      return;
    }

    const btn = e.target.closest("[data-del-plat]");
    if (!btn) return;
    const plat = btn.dataset.delPlat;
    const mCount = state.movies.filter((m) => (m.platform || "") === plat).length;
    const sCount = (state.shows || []).filter((s) => (s.platform || "") === plat).length;
    const total = mCount + sCount;
    const msg = total > 0
      ? `Remove "${plat}"? Its ${total} item(s) will have their platform cleared.`
      : `Remove platform "${plat}"?`;
    if (!confirm(msg)) return;

    state.movies.forEach((m) => { if (m.platform === plat) m.platform = ""; });
    (state.shows || []).forEach((s) => { if (s.platform === plat) s.platform = ""; });
    state.platforms = state.platforms.filter((p) => p !== plat);
    if (pickPlatform === plat) pickPlatform = "ALL";
    activePlatAction = null;
    saveAndRender();
    renderPlatformsModalList();
    showToast(`Removed "${plat}".`);
  });

  /* ================= FLOATING BOTTOM-RIGHT SCROLL ARROWS ================= */
  let scrollArrowsRaf = null;

  function updateFloatingScrollArrows() {
    if (!el.floatingScrollControls) return;
    const doc = document.documentElement;
    const scrollHeight = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const viewportHeight = window.innerHeight || doc.clientHeight || 0;
    const maxScroll = scrollHeight - viewportHeight;
    const isScrollable = maxScroll > 220;

    el.floatingScrollControls.classList.toggle("hidden", !isScrollable);
    if (!isScrollable) return;

    const currentY = window.scrollY || window.pageYOffset || 0;
    if (el.btnScrollTop) el.btnScrollTop.disabled = currentY <= 24;
    if (el.btnScrollBottom) el.btnScrollBottom.disabled = currentY >= maxScroll - 24;
  }

  function scheduleScrollArrowsUpdate() {
    if (scrollArrowsRaf) cancelAnimationFrame(scrollArrowsRaf);
    scrollArrowsRaf = requestAnimationFrame(() => {
      scrollArrowsRaf = null;
      updateFloatingScrollArrows();
    });
  }

  if (el.btnScrollTop) {
    el.btnScrollTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (el.btnScrollBottom) {
    el.btnScrollBottom.addEventListener("click", () => {
      const maxY = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
      window.scrollTo({ top: maxY, behavior: "smooth" });
    });
  }

  window.addEventListener("scroll", scheduleScrollArrowsUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollArrowsUpdate, { passive: true });

  // Also refresh scroll arrows whenever user switches tabs
  el.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => setTimeout(scheduleScrollArrowsUpdate, 60));
  });

  renderAll();
})();
