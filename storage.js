/**
 * Movie Night — Storage & State Layer (Watch List + Extra Movies + Shows + Platforms)
 */
window.MovieStorage = (function () {
  const STORAGE_KEY = "movie_night_android_v1";
  const EXTRA_SHOW_MIGRATION_KEY = "movie_night_android_extra_show_cats_v1";
  const LIST_MIGRATION_KEY = "movie_night_android_lists_v1";
  const DEFAULT_CATEGORIES = ["Action", "Christmas Movies", "Classic", "Comedy", "Drama", "Extra", "Show"];
  const DEFAULT_PLATFORMS = ["Prime Video", "Fandango", "Hallmark+", "Apple TV", "Paramount+", "YouTube"];

  function createId(prefix) {
    return (prefix || "mv") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function normalizeMovieList(rawList, category) {
    const cleaned = String(rawList || "").trim().toLowerCase();
    if (cleaned === "extra" || cleaned === "extra movies") return "extra";
    if (cleaned === "watchlist" || cleaned === "watch list") return "watchlist";
    if (String(category || "").trim().toLowerCase() === "extra") return "extra";
    return "watchlist";
  }

  function normalizeShowBucket(rawBucket) {
    const cleaned = String(rawBucket || "").trim().toLowerCase();
    if (cleaned === "extra" || cleaned === "extra shows") return "extra";
    return "primary";
  }

  function getStarterMovies() {
    return [
      { id: createId("mv"), title: "Rear Window", category: "Classic", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "Casablanca", category: "Classic", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "The Princess Bride", category: "Comedy", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "Arsenic and Old Lace", category: "Comedy", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "Mission: Impossible - Dead Reckoning", category: "Action", platform: "Prime Video", onDvd: false, list: "watchlist", requiresFilter: true, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "Top Gun: Maverick", category: "Action", platform: "Paramount+", onDvd: false, list: "watchlist", requiresFilter: true, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "12 Angry Men", category: "Drama", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "Hidden Figures", category: "Drama", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "It's a Wonderful Life", category: "Christmas Movies", platform: "Prime Video", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId("mv"), title: "White Christmas", category: "Christmas Movies", platform: "", onDvd: false, list: "watchlist", requiresFilter: false, watched: false, watchedAt: null, isSample: true }
    ];
  }

  function normalizePositiveInt(val, fallback) {
    const n = parseInt(val, 10);
    return Number.isFinite(n) && n >= 1 ? n : fallback;
  }

  function normalizeState(raw) {
    const categories = Array.isArray(raw && raw.categories) && raw.categories.length
      ? Array.from(new Set(raw.categories.map((c) => String(c).trim()).filter(Boolean)))
      : [...DEFAULT_CATEGORIES];

    const platforms = Array.isArray(raw && raw.platforms) && raw.platforms.length
      ? Array.from(new Set(raw.platforms.map((p) => String(p).trim()).filter(Boolean)))
      : [...DEFAULT_PLATFORMS];

    const movies = Array.isArray(raw && raw.movies)
      ? raw.movies
          .filter((m) => m && m.title)
          .map((m) => {
            const cat = String(m.category || categories[0] || "Classic").trim();
            if (!categories.includes(cat)) categories.push(cat);
            let platform = String(m.platform || "").trim();
            let onDvd = Boolean(m.onDvd);
            if (/^dvds?(?:\s+only)?$/i.test(platform)) {
              onDvd = true;
              platform = "";
            }
            if (platform && !platforms.includes(platform)) platforms.push(platform);
            return {
              id: m.id || createId("mv"),
              title: String(m.title).trim(),
              category: cat,
              platform,
              onDvd,
              list: normalizeMovieList(m.list, cat),
              requiresFilter: Boolean(m.requiresFilter),
              watched: Boolean(m.watched),
              watchedAt: m.watched ? (m.watchedAt || new Date().toISOString()) : null,
              isSample: Boolean(m.isSample)
            };
          })
      : getStarterMovies();

    const shows = Array.isArray(raw && raw.shows)
      ? raw.shows
          .filter((s) => s && s.title)
          .map((s) => {
            let platform = String(s.platform || "").trim();
            let onDvd = Boolean(s.onDvd);
            if (/^dvds?(?:\s+only)?$/i.test(platform)) {
              onDvd = true;
              platform = "";
            }
            if (platform && !platforms.includes(platform)) platforms.push(platform);
            const genre = String(s.genre || "").trim();
            if (genre && !categories.includes(genre)) categories.push(genre);
            return {
              id: s.id || createId("sh"),
              title: String(s.title).trim(),
              bucket: normalizeShowBucket(s.bucket),
              genre,
              platform,
              onDvd,
              season: normalizePositiveInt(s.season, 1),
              episode: normalizePositiveInt(s.episode, 1),
              updatedAt: s.updatedAt || new Date().toISOString()
            };
          })
      : [];

    return { categories, platforms, movies, shows };
  }

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const fresh = {
          categories: [...DEFAULT_CATEGORIES],
          platforms: [...DEFAULT_PLATFORMS],
          movies: getStarterMovies(),
          shows: []
        };
        try {
          localStorage.setItem(EXTRA_SHOW_MIGRATION_KEY, "1");
          localStorage.setItem(LIST_MIGRATION_KEY, "1");
        } catch (_) {}
        save(fresh);
        return fresh;
      }
      const parsed = JSON.parse(saved);
      const state = normalizeState(parsed);
      let changed = false;

      // One-time migration to ensure "Extra" and "Show" categories exist for older users
      if (!localStorage.getItem(EXTRA_SHOW_MIGRATION_KEY)) {
        ["Extra", "Show"].forEach((newCat) => {
          if (!state.categories.some((c) => c.toLowerCase() === newCat.toLowerCase())) {
            state.categories.push(newCat);
            changed = true;
          }
        });
        try { localStorage.setItem(EXTRA_SHOW_MIGRATION_KEY, "1"); } catch (_) {}
      }

      // One-time migration to persist list ("watchlist" | "extra") on existing saved movies
      if (!localStorage.getItem(LIST_MIGRATION_KEY)) {
        changed = true;
        try { localStorage.setItem(LIST_MIGRATION_KEY, "1"); } catch (_) {}
      }

      if (changed) save(state);
      return state;
    } catch (err) {
      console.error("Failed to load Movie Night data:", err);
      return {
        categories: [...DEFAULT_CATEGORIES],
        platforms: [...DEFAULT_PLATFORMS],
        movies: getStarterMovies(),
        shows: []
      };
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save Movie Night data:", err);
    }
  }

  function exportJson(state, activeTheme) {
    const payload = {
      app: "Movie Night",
      version: 18,
      theme: activeTheme || "dark",
      exportedAt: new Date().toISOString(),
      categories: state.categories,
      platforms: state.platforms || [...DEFAULT_PLATFORMS],
      movies: state.movies,
      shows: state.shows || []
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `movie-night-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function parseJsonBackup(text) {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.movies)) {
      throw new Error("Invalid backup file: missing movies list.");
    }
    const normalized = normalizeState(parsed);
    if (typeof parsed.theme === "string" && parsed.theme.trim()) {
      normalized._backupTheme = parsed.theme.trim();
    }
    return normalized;
  }

  return {
    DEFAULT_CATEGORIES,
    DEFAULT_PLATFORMS,
    normalizeMovieList,
    normalizeShowBucket,
    createId,
    load,
    save,
    exportJson,
    parseJsonBackup
  };
})();
