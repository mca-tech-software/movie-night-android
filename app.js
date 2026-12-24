/**
 * Movie Night — Main Application Controller
 */
(function () {
  let state = MovieStorage.load();

  let activeTab = "pick";
  let pickList = "watchlist";
  let libraryListView = "watchlist";
  let watchedListFilter = "ALL";
  let pickCategory = "ALL";
  let pickPlatform = "ALL";
  let pickFilterMode = "all";
  let currentPickId = null;
  let isRolling = false;
  let pendingImportItems = [];
  let modalFilterValue = false;
  let modalListValue = "watchlist";
  let modalDvdValue = false;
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
    libraryCatFilter: document.getElementById("library-cat-filter"),
    libraryPlatformFilter: document.getElementById("library-platform-filter"),
    libraryReqFilter: document.getElementById("library-req-filter"),
    libraryCategoryStats: document.getElementById("library-category-stats"),
    libraryList: document.getElementById("library-list"),
    libraryEmpty: document.getElementById("library-empty"),

    watchedProgressText: document.getElementById("watched-progress-text"),
    watchedProgressBar: document.getElementById("watched-progress-bar"),
    btnOpenReset: document.getElementById("btn-open-reset"),
    watchedListSwitcher: document.getElementById("watched-list-switcher"),
    watchedSearch: document.getElementById("watched-search"),
    watchedCatFilter: document.getElementById("watched-cat-filter"),
    watchedPlatformFilter: document.getElementById("watched-platform-filter"),
    watchedList: document.getElementById("watched-list"),
    watchedEmpty: document.getElementById("watched-empty"),

    formQuickAddShow: document.getElementById("form-quick-add-show"),
    quickShowName: document.getElementById("quick-show-name"),
    quickShowPlatform: document.getElementById("quick-show-platform"),
    showsPlatformFilter: document.getElementById("shows-platform-filter"),
    showsSearch: document.getElementById("shows-search"),
    showsList: document.getElementById("shows-list"),
    showsEmpty: document.getElementById("shows-empty"),

    modalShow: document.getElementById("modal-show"),
    formEditShow: document.getElementById("form-edit-show"),
    showIdInput: document.getElementById("show-id-input"),
    showTitleInput: document.getElementById("show-title-input"),
    showPlatformInput: document.getElementById("show-platform-input"),
    showSeasonInput: document.getElementById("show-season-input"),
    showEpisodeInput: document.getElementById("show-episode-input"),
    btnDeleteShow: document.getElementById("btn-delete-show"),

    modalMovie: document.getElementById("modal-movie"),
    modalMovieTitle: document.getElementById("modal-movie-title"),
    formMovie: document.getElementById("form-movie"),
    movieIdInput: document.getElementById("movie-id-input"),
    movieTitleInput: document.getElementById("movie-title-input"),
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
  const APP_VERSION = "v14";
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

  const DVD_FILTER_VALUE = "DVDs";

  function isMovieOnDvd(movie) {
    if (!movie) return false;
    return Boolean(movie.onDvd) || /^dvds?$/i.test(String(movie.platform || "").trim());
  }

  function matchesPlatformFilter(movie, selectedPlat) {
    if (!selectedPlat || selectedPlat === "ALL") return true;
    if (selectedPlat === DVD_FILTER_VALUE) return isMovieOnDvd(movie);
    return (movie.platform || "") === selectedPlat;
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
      if (pickCategory !== "ALL" && m.category !== pickCategory) return false;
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

  function renderCategorySelects() {
    const filterSelects = [el.libraryCatFilter, el.watchedCatFilter];
    filterSelects.forEach((sel) => {
      const prev = sel.value || "ALL";
      sel.innerHTML = `<option value="ALL">All Categories</option>` +
        state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      sel.value = state.categories.includes(prev) ? prev : "ALL";
    });

    const singleSelects = [el.movieCategoryInput, el.importDefaultCat];
    singleSelects.forEach((sel) => {
      const prev = sel.value;
      sel.innerHTML = state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      if (state.categories.includes(prev)) sel.value = prev;
    });

    const platforms = state.platforms || MovieStorage.DEFAULT_PLATFORMS;
    const moviePlatFilterSelects = [el.pickPlatformFilter, el.libraryPlatformFilter, el.watchedPlatformFilter];
    const hasDvdInPlatforms = platforms.some((p) => /^dvds?$/i.test(p));
    moviePlatFilterSelects.forEach((sel) => {
      const prev = sel === el.pickPlatformFilter ? pickPlatform : (sel.value || "ALL");
      const platOptions = platforms
        .filter((p) => !/^dvds?$/i.test(p))
        .map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`)
        .join("");
      sel.innerHTML = `<option value="ALL">All Platforms</option>` +
        platOptions +
        `<option value="${DVD_FILTER_VALUE}">💿 DVDs</option>`;
      const validValues = ["ALL", DVD_FILTER_VALUE, ...platforms.filter((p) => !/^dvds?$/i.test(p))];
      sel.value = validValues.includes(prev) ? prev : "ALL";
      if (sel === el.pickPlatformFilter) pickPlatform = sel.value;
    });

    if (el.showsPlatformFilter) {
      const prevShowPlat = el.showsPlatformFilter.value || "ALL";
      el.showsPlatformFilter.innerHTML = `<option value="ALL">All Platforms</option>` +
        platforms.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
      el.showsPlatformFilter.value = (prevShowPlat === "ALL" || platforms.includes(prevShowPlat)) ? prevShowPlat : "ALL";
    }

    const platSingleSelects = [
      { sel: el.moviePlatformInput, emptyLabel: "Platform: Not Set" },
      { sel: el.showPlatformInput, emptyLabel: "Platform: Not Set" },
      { sel: el.quickShowPlatform, emptyLabel: "Streaming Platform (optional)" },
      { sel: el.importDefaultPlatform, emptyLabel: "None / Not Set" }
    ];
    platSingleSelects.forEach(({ sel, emptyLabel }) => {
      const prev = sel.value || "";
      sel.innerHTML = `<option value="">${emptyLabel}</option>` +
        platforms.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
      sel.value = platforms.includes(prev) ? prev : "";
    });
  }

  function renderPickSection() {
    if (pickCategory !== "ALL" && !state.categories.includes(pickCategory)) {
      pickCategory = "ALL";
    }

    const pickableCategories = state.categories.filter((cat) => !MovieImporter.isShowCategory(cat));
    if (pickCategory !== "ALL" && !pickableCategories.includes(pickCategory)) {
      pickCategory = "ALL";
    }

    const pillsHtml = [
      `<button class="pill ${pickCategory === "ALL" ? "active" : ""}" data-cat="ALL" type="button">All Categories</button>`,
      ...pickableCategories.map(
        (cat) => `<button class="pill ${pickCategory === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
      )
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
    const label = pool.length === 1
      ? `1 unwatched movie ready in ${listName}`
      : `${pool.length} unwatched movies ready in ${listName}`;
    el.poolCountText.textContent = label;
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

    const search = el.librarySearch.value.trim().toLowerCase();
    const cat = el.libraryCatFilter.value || "ALL";
    const req = el.libraryReqFilter.value || "all";
    const plat = el.libraryPlatformFilter.value || "ALL";

    const listMovies = state.movies.filter((m) => getMovieList(m) === libraryListView);
    const categoryMovies = listMovies.filter((m) => (cat === "ALL" ? true : m.category === cat));
    const totalInCat = categoryMovies.length;
    const watchedInCat = categoryMovies.filter((m) => m.watched).length;
    const unwatchedInCat = totalInCat - watchedInCat;
    const watchedPct = totalInCat ? Math.round((watchedInCat / totalInCat) * 100) : 0;

    const list = categoryMovies
      .filter((m) => !m.watched)
      .filter((m) => matchesPlatformFilter(m, plat))
      .filter((m) => (req === "all" ? true : req === "requires-filter" ? m.requiresFilter : !m.requiresFilter))
      .filter((m) => (!search ? true : m.title.toLowerCase().includes(search)))
      .sort((a, b) => a.title.localeCompare(b.title));

    if (el.libraryCategoryStats) {
      const listName = formatListLabel(libraryListView);
      const scopeLabel = cat === "ALL" ? `${listName} • All Categories` : `${listName} • ${cat}`;
      const movieWord = totalInCat === 1 ? "movie" : "movies";
      const extraFilterActive = Boolean(search || plat !== "ALL" || req !== "all");
      const filterNote = extraFilterActive
        ? `<div class="library-stats-note">Showing ${list.length} of ${unwatchedInCat} unwatched with active filters</div>`
        : "";
      el.libraryCategoryStats.innerHTML = `
        <div class="library-stats-top">
          <span class="library-stats-title">${escapeHtml(scopeLabel)}</span>
          <div class="library-stats-counts">
            <span class="stat-chip">${totalInCat} ${movieWord}</span>
            <span class="stat-chip stat-chip-watched">✅ ${watchedInCat} watched</span>
            <span class="stat-chip stat-chip-left">${unwatchedInCat} left</span>
          </div>
        </div>
        <div class="progress-track library-stats-progress" aria-hidden="true">
          <div class="progress-fill" style="width: ${watchedPct}%"></div>
        </div>
        ${filterNote}
      `;
    }

    el.libraryEmpty.classList.toggle("hidden", list.length > 0);
    el.libraryList.innerHTML = list.map((m) => renderMovieCard(m, false)).join("");
  }

  function renderWatchedSection() {
    if (el.watchedListSwitcher) {
      el.watchedListSwitcher.querySelectorAll("[data-watched-list]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.watchedList === watchedListFilter);
      });
    }

    const search = el.watchedSearch.value.trim().toLowerCase();
    const cat = el.watchedCatFilter.value || "ALL";
    const plat = el.watchedPlatformFilter.value || "ALL";

    const listScopedAll = watchedListFilter === "ALL"
      ? state.movies
      : state.movies.filter((m) => getMovieList(m) === watchedListFilter);
    const watchedInList = listScopedAll.filter((m) => m.watched);
    const scopedMovies = cat === "ALL"
      ? listScopedAll
      : listScopedAll.filter((m) => m.category === cat);
    const scopedWatched = scopedMovies.filter((m) => m.watched);
    const total = scopedMovies.length;
    const pct = total ? Math.round((scopedWatched.length / total) * 100) : 0;

    const listPrefix = watchedListFilter === "ALL" ? "" : `${formatListLabel(watchedListFilter)} • `;
    if (cat === "ALL") {
      el.watchedProgressText.textContent = `${listPrefix}${scopedWatched.length} of ${total} movies watched (${pct}%)`;
      el.btnOpenReset.textContent = "🔄 Reset Watched…";
    } else {
      el.watchedProgressText.textContent = `${listPrefix}${scopedWatched.length} of ${total} ${cat} watched (${pct}%)`;
      el.btnOpenReset.textContent = scopedWatched.length > 0
        ? `🔄 Reset ${cat} (${scopedWatched.length})…`
        : "🔄 Reset Watched…";
    }
    el.watchedProgressBar.style.width = `${pct}%`;
    el.btnOpenReset.disabled = state.movies.filter((m) => m.watched).length === 0;

    const list = watchedInList
      .filter((m) => (cat === "ALL" ? true : m.category === cat))
      .filter((m) => matchesPlatformFilter(m, plat))
      .filter((m) => (!search ? true : m.title.toLowerCase().includes(search)))
      .sort((a, b) => (b.watchedAt || "").localeCompare(a.watchedAt || ""));

    el.watchedEmpty.classList.toggle("hidden", list.length > 0);
    el.watchedList.innerHTML = list.map((m) => renderMovieCard(m, true)).join("");
  }


  /* ================= SHOWS ================= */
  function renderShowsSection() {
    const shows = Array.isArray(state.shows) ? state.shows : [];
    const search = el.showsSearch.value.trim().toLowerCase();
    const plat = el.showsPlatformFilter.value || "ALL";

    const list = shows
      .filter((s) => (plat === "ALL" ? true : (s.platform || "") === plat))
      .filter((s) => (!search ? true : s.title.toLowerCase().includes(search)))
      .sort((a, b) => a.title.localeCompare(b.title));

    el.showsEmpty.classList.toggle("hidden", list.length > 0);
    el.showsList.innerHTML = list
      .map((show) => `
        <article class="show-row">
          <div class="show-info show-info-stack">
            <div class="show-title-line">
              <h3 class="show-title">${escapeHtml(show.title)}</h3>
              <button class="show-edit-btn" data-show-action="edit" data-id="${show.id}" type="button" aria-label="Edit ${escapeHtml(show.title)}" title="Edit or delete show">✏️</button>
            </div>
            ${show.platform ? `<div class="show-platform-wrap"><span class="badge badge-platform">📡 ${escapeHtml(show.platform)}</span></div>` : ""}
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
      `)
      .join("");
  }

  function openEditShowModal(id) {
    const show = (state.shows || []).find((s) => s.id === id);
    if (!show) return;
    el.showIdInput.value = show.id;
    el.showTitleInput.value = show.title;
    el.showPlatformInput.value = show.platform || "";
    el.showSeasonInput.value = show.season;
    el.showEpisodeInput.value = show.episode;
    openModal(el.modalShow);
  }

  function renderMovieCard(movie, isWatchedView) {
    const filterBadge = movie.requiresFilter
      ? `<button class="badge badge-filter-req badge-clickable" data-action="toggle-filter" data-id="${movie.id}" type="button" title="Tap to toggle filter status">🛡️ Requires Filter</button>`
      : `<button class="badge badge-filter-none badge-clickable" data-action="toggle-filter" data-id="${movie.id}" type="button" title="Tap to toggle filter status">✓ No Filter Needed</button>`;

    const actions = isWatchedView
      ? `
        <button class="btn btn-secondary" data-action="unwatch" data-id="${movie.id}" type="button">↩ Put Back in Roll</button>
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
            ${isWatchedView && watchedListFilter === "ALL" ? `<span class="badge badge-list">${getMovieList(movie) === "extra" ? "🎞️ Extra" : "🍿 Watch List"}</span>` : ""}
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
  }

  function openAddModal() {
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
    el.modalMovieTitle.textContent = "Edit Movie";
    el.movieIdInput.value = movie.id;
    el.movieTitleInput.value = movie.title;
    el.movieCategoryInput.value = movie.category;
    el.moviePlatformInput.value = movie.platform || "";
    setModalListSegment(getMovieList(movie));
    setModalDvdSegment(isMovieOnDvd(movie));
    setModalFilterSegment(movie.requiresFilter);
    openModal(el.modalMovie);
  }

  function renderCategoriesModalList() {
    el.categoriesManageList.innerHTML = state.categories
      .map((cat) => {
        const count = state.movies.filter((m) => m.category === cat).length;
        const canDelete = state.categories.length > 1;
        return `
          <li class="category-item">
            <div>
              <strong>${escapeHtml(cat)}</strong>
              <span class="muted"> (${count})</span>
            </div>
            ${canDelete ? `<button class="btn btn-ghost btn-sm" data-del-cat="${escapeHtml(cat)}" type="button">Remove</button>` : ""}
          </li>
        `;
      })
      .join("");
  }


  function renderPlatformsModalList() {
    const platforms = state.platforms || MovieStorage.DEFAULT_PLATFORMS;
    el.platformsManageList.innerHTML = platforms
      .map((plat) => {
        const mCount = state.movies.filter((m) => (m.platform || "") === plat).length;
        const sCount = (state.shows || []).filter((s) => (s.platform || "") === plat).length;
        const total = mCount + sCount;
        return `
          <li class="category-item">
            <div>
              <strong>${escapeHtml(plat)}</strong>
              <span class="muted"> (${total})</span>
            </div>
            <button class="btn btn-ghost btn-sm" data-del-plat="${escapeHtml(plat)}" type="button">Remove</button>
          </li>
        `;
      })
      .join("");
  }

  function getWatchedPoolForReset() {
    return state.movies.filter((m) => m.watched && (watchedListFilter === "ALL" || getMovieList(m) === watchedListFilter));
  }

  function updateResetModalConfirmState() {
    const scope = el.resetScopeSelect.value || "ALL";
    const watched = getWatchedPoolForReset();
    const listLabel = watchedListFilter === "ALL" ? "all lists" : formatListLabel(watchedListFilter);
    const count = scope === "ALL"
      ? watched.length
      : watched.filter((m) => m.category === scope).length;

    if (scope === "ALL") {
      el.btnConfirmReset.textContent = watchedListFilter === "ALL"
        ? `Reset All (${count})`
        : `Reset All in ${formatListLabel(watchedListFilter)} (${count})`;
      if (el.resetScopeNote) {
        el.resetScopeNote.textContent = `This will move all ${count} watched movie${count === 1 ? "" : "s"} in ${listLabel} back to unwatched.`;
      }
    } else {
      el.btnConfirmReset.textContent = `Reset ${scope} (${count})`;
      if (el.resetScopeNote) {
        el.resetScopeNote.textContent = `Only the ${count} watched movie${count === 1 ? "" : "s"} in "${scope}" (${listLabel}) will be reset. Other categories will stay watched.`;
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
    const allOption = `<option value="ALL">All Categories (${watched.length} watched)</option>`;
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

  if (el.watchedListSwitcher) {
    el.watchedListSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-watched-list]");
      if (!btn) return;
      watchedListFilter = btn.dataset.watchedList || "ALL";
      renderWatchedSection();
    });
  }

  el.pickCatPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill");
    if (!btn) return;
    pickCategory = btn.dataset.cat;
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
    renderCategoriesModalList();
    renderPlatformsModalList();
    openModal(el.modalCategories);
  });

  [el.librarySearch, el.libraryCatFilter, el.libraryPlatformFilter, el.libraryReqFilter].forEach((ctrl) => {
    ctrl.addEventListener("input", renderLibrarySection);
    ctrl.addEventListener("change", renderLibrarySection);
  });

  [el.watchedSearch, el.watchedCatFilter, el.watchedPlatformFilter].forEach((ctrl) => {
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
    const platform = el.moviePlatformInput.value || "";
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
          platform,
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

    if (editId) {
      const movie = state.movies.find((m) => m.id === editId);
      if (movie) {
        movie.title = title;
        movie.list = modalListValue;
        movie.category = category;
        movie.platform = platform;
        movie.onDvd = modalDvdValue;
        movie.requiresFilter = modalFilterValue;
        movie.isSample = false;
      }
      showToast(`Updated "${title}".`);
    } else {
      if (state.movies.some((m) => m.title.trim().toLowerCase() === title.toLowerCase())) {
        showToast(`"${title}" is already in your library.`);
        return;
      }
      state.movies.push({
        id: MovieStorage.createId("mv"),
        title,
        list: modalListValue,
        category,
        platform,
        onDvd: modalDvdValue,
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
          platform: item.platform || "",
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

  // Categories Modal events
  el.formAddCategory.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.newCategoryInput.value.trim();
    if (!name) return;
    if (state.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      showToast("That category already exists.");
      return;
    }
    state.categories.push(name);
    el.newCategoryInput.value = "";
    saveAndRender();
    renderCategoriesModalList();
    showToast(`Added category "${name}".`);
  });

  el.categoriesManageList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-cat]");
    if (!btn) return;
    const cat = btn.dataset.delCat;
    const fallback = state.categories.find((c) => c !== cat);
    if (!fallback) return;

    const count = state.movies.filter((m) => m.category === cat).length;
    const msg = count > 0
      ? `Remove "${cat}"? Its ${count} movie(s) will be moved to "${fallback}".`
      : `Remove category "${cat}"?`;
    if (!confirm(msg)) return;

    state.movies.forEach((m) => {
      if (m.category === cat) m.category = fallback;
    });
    state.categories = state.categories.filter((c) => c !== cat);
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
      const listMatch = watchedListFilter === "ALL" || getMovieList(m) === watchedListFilter;
      if (m.watched && listMatch && (scope === "ALL" || m.category === scope)) {
        m.watched = false;
        m.watchedAt = null;
        count++;
      }
    });
    closeModal(el.modalReset);
    saveAndRender();
    const label = scope === "ALL" ? "all categories" : scope;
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


  // Shows Tab events
  el.formQuickAddShow.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = el.quickShowName.value.trim();
    if (!title) return;
    if (!Array.isArray(state.shows)) state.shows = [];
    if (state.shows.some((s) => s.title.toLowerCase() === title.toLowerCase())) {
      showToast(`"${title}" is already in your shows list.`);
      return;
    }
    const platform = el.quickShowPlatform.value || "";
    state.shows.push({
      id: MovieStorage.createId("sh"),
      title,
      platform,
      season: 1,
      episode: 1,
      updatedAt: new Date().toISOString()
    });
    el.quickShowName.value = "";
    saveAndRender();
    showToast(`Added "${title}" (S1 E1).`);
  });

  el.showsSearch.addEventListener("input", renderShowsSection);
  el.showsPlatformFilter.addEventListener("change", renderShowsSection);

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
    const id = el.showIdInput.value;
    const show = (state.shows || []).find((s) => s.id === id);
    if (!show) return;
    const title = el.showTitleInput.value.trim();
    const season = Math.max(1, parseInt(el.showSeasonInput.value, 10) || 1);
    const episode = Math.max(1, parseInt(el.showEpisodeInput.value, 10) || 1);
    if (!title) return;

    show.title = title;
    show.platform = el.showPlatformInput.value || "";
    show.season = season;
    show.episode = episode;
    show.updatedAt = new Date().toISOString();
    closeModal(el.modalShow);
    saveAndRender();
    showToast(`Updated "${title}" (S${season} E${episode}).`);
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
    saveAndRender();
    renderPlatformsModalList();
    showToast(`Removed "${plat}".`);
  });

  /* ================= FLOATING BOTTOM-RIGHT SCROLL ARROWS (v14) ================= */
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
