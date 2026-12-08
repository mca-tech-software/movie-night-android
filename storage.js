/**
 * Movie Night Android — Storage & State Layer
 */
window.MovieStorage = (function () {
  const STORAGE_KEY = "movie_night_android_v1";
  const DEFAULT_CATEGORIES = ["Action", "Christmas Movies", "Classic", "Comedy", "Drama"];

  function createId() {
    return "mv_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function getStarterMovies() {
    return [
      { id: createId(), title: "Rear Window", category: "Classic", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "Casablanca", category: "Classic", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "The Princess Bride", category: "Comedy", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "Arsenic and Old Lace", category: "Comedy", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "Mission: Impossible - Dead Reckoning", category: "Action", requiresFilter: true, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "Top Gun: Maverick", category: "Action", requiresFilter: true, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "12 Angry Men", category: "Drama", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "Hidden Figures", category: "Drama", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "It's a Wonderful Life", category: "Christmas Movies", requiresFilter: false, watched: false, watchedAt: null, isSample: true },
      { id: createId(), title: "White Christmas", category: "Christmas Movies", requiresFilter: false, watched: false, watchedAt: null, isSample: true }
    ];
  }

  function normalizeState(raw) {
    const categories = Array.isArray(raw && raw.categories) && raw.categories.length
      ? Array.from(new Set(raw.categories.map((c) => String(c).trim()).filter(Boolean)))
      : [...DEFAULT_CATEGORIES];

    const movies = Array.isArray(raw && raw.movies)
      ? raw.movies
          .filter((m) => m && m.title)
          .map((m) => {
            const cat = String(m.category || categories[0] || "Classic").trim();
            if (!categories.includes(cat)) categories.push(cat);
            return {
              id: m.id || createId(),
              title: String(m.title).trim(),
              category: cat,
              requiresFilter: Boolean(m.requiresFilter),
              watched: Boolean(m.watched),
              watchedAt: m.watched ? (m.watchedAt || new Date().toISOString()) : null,
              isSample: Boolean(m.isSample)
            };
          })
      : getStarterMovies();

    return { categories, movies };
  }

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const fresh = { categories: [...DEFAULT_CATEGORIES], movies: getStarterMovies() };
        save(fresh);
        return fresh;
      }
      return normalizeState(JSON.parse(saved));
    } catch (err) {
      console.error("Failed to load Movie Night Android data:", err);
      return { categories: [...DEFAULT_CATEGORIES], movies: getStarterMovies() };
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save Movie Night Android data:", err);
    }
  }

  function exportJson(state) {
    const payload = {
      app: "Movie Night",
      platform: "Android",
      version: 3,
      exportedAt: new Date().toISOString(),
      categories: state.categories,
      movies: state.movies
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
    return normalizeState(parsed);
  }

  return {
    DEFAULT_CATEGORIES,
    createId,
    load,
    save,
    exportJson,
    parseJsonBackup
  };
})();
