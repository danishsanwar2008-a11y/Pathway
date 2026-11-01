// Local storage layer — Phase 1 stores everything on-device. No login required.
// Structured for clean migration to accounts in Phase 2.

const KEYS = {
  ageGate: "pathway.ageGate",
  answers: "pathway.quizAnswers",
  profile: "pathway.profile",
  roadmap: "pathway.roadmap",
  constraints: "pathway.constraints",
  edits: "pathway.edits",
  survey: "pathway.survey",
  session: "pathway.session",
  quizSession: "pathway.quizSession",
  activities: "pathway.activities",
  savedEcs: "pathway.savedEcs",
  roadmapLayout: "pathway.roadmapView",
};

const EXPLORE_VIEW = "pathway.exploreView";

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable */
  }
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export const storage = {
  // Age gate
  getAgeGate: () => safeGet(KEYS.ageGate, null),
  setAgeGate: (val) => safeSet(KEYS.ageGate, val),

  // Quiz answers
  getAnswers: () => safeGet(KEYS.answers, null),
  setAnswers: (a) => safeSet(KEYS.answers, a),
  clearAnswers: () => safeRemove(KEYS.answers),

  // Quiz session (sequence, locked adaptive questions, position, answers)
  getQuizSession: () => safeGet(KEYS.quizSession, null),
  setQuizSession: (s) => safeSet(KEYS.quizSession, s),

  // Profile
  getProfile: () => safeGet(KEYS.profile, null),
  setProfile: (p) => safeSet(KEYS.profile, p),

  // Roadmap
  getRoadmap: () => safeGet(KEYS.roadmap, null),
  setRoadmap: (r) => safeSet(KEYS.roadmap, r),

  // Constraints (overrides)
  getConstraints: () => safeGet(KEYS.constraints, {}),
  setConstraints: (c) => safeSet(KEYS.constraints, c),

  // Edits (removed nodes, interested marks, etc.)
  getEdits: () => safeGet(KEYS.edits, { removed: [], interested: [] }),
  setEdits: (e) => safeSet(KEYS.edits, e),

  // "What you're already doing" organizer: [{ id, category, name }]
  getActivities: () => safeGet(KEYS.activities, null),
  setActivities: (a) => safeSet(KEYS.activities, a),

  // ECs the student hearted in Explore: [id]
  getSavedEcs: () => safeGet(KEYS.savedEcs, []),
  setSavedEcs: (ids) => safeSet(KEYS.savedEcs, ids),

  // Explore's filters and scroll position, for coming back from an EC page. This
  // visit only, so it lives in sessionStorage.
  getExploreView: () => {
    try {
      return JSON.parse(sessionStorage.getItem(EXPLORE_VIEW)) || null;
    } catch {
      return null;
    }
  },
  setExploreView: (view) => {
    try {
      sessionStorage.setItem(EXPLORE_VIEW, JSON.stringify(view));
    } catch {
      /* storage full or unavailable */
    }
  },

  // Roadmap layout preference: "horizontal" (year rows) | "vertical" (year columns)
  getRoadmapLayout: () => safeGet(KEYS.roadmapLayout, null),
  setRoadmapLayout: (l) => safeSet(KEYS.roadmapLayout, l),

  // Survey state
  getSurvey: () => safeGet(KEYS.survey, null),
  setSurvey: (s) => safeSet(KEYS.survey, s),

  // Session id (anonymous, for return-visit detection)
  getSession: () => {
    let s = safeGet(KEYS.session, null);
    if (!s) {
      s = { id: cryptoRandomId(), firstVisit: Date.now() };
      safeSet(KEYS.session, s);
    }
    return s;
  },

  // Clear all local student data
  clearAll: () => {
    Object.values(KEYS).forEach(safeRemove);
    try {
      sessionStorage.removeItem(EXPLORE_VIEW);
    } catch {
      /* unavailable */
    }
    // The on-device model's files and vocabulary. Nothing personal, but "clear" means all of it.
    try {
      ["transformers-cache", "pathway-vocabulary"].forEach((name) => caches.delete(name).catch(() => {}));
    } catch {
      /* no Cache API here */
    }
  },

  hasRoadmap: () => !!safeGet(KEYS.roadmap, null),
};

function cryptoRandomId() {
  try {
    return crypto.randomUUID ? crypto.randomUUID() : "sess-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  } catch {
    return "sess-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}