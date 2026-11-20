// Shared labels and limits for stages, levels and budgets. The generic EC library that
// used to live here moved to Guides as starting moves (src/data/startingMoves.js) on
// Nov 20, 2026: roadmaps show only real ECs from the database.

export const STAGES = ["EXPLORE", "FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"];

export const STAGE_LABELS = {
  EXPLORE: "Explore",
  FOUNDATION: "Foundation",
  DEVELOPMENT: "Development",
  REAL_WORLD: "Real-World",
  SELECTIVE: "Selective",
  SIGNATURE: "Signature",
};

// Action-first progression labels — what the student should DO at each stage.
// The roadmap reads as a sequence of actions, not a list of activity categories.
export const STAGE_ACTIONS = {
  EXPLORE: "Try something new",
  FOUNDATION: "Build the foundation",
  DEVELOPMENT: "Go deeper & apply",
  REAL_WORLD: "Get real-world exposure",
  SELECTIVE: "Pursue a selective opportunity",
  SIGNATURE: "Create something of your own",
};

// Field labels used across Explore ECs filters and cards.
export const FIELD_LABELS = {
  engineering: "Engineering & Tech",
  technology: "Computer Science",
  science: "Science & Research",
  business: "Business & Entrepreneurship",
  arts: "Arts & Design",
  community: "Community & Social Impact",
  communication: "Communication & Leadership",
  general: "General Exploration",
};

// Explore ECs level labels (friendlier difficulty wording).
export const LEVEL_LABELS = {
  accessible: "Beginner",
  development: "Intermediate",
  real_world: "Advanced",
  selective: "Selective",
  signature: "Signature",
};

export const DIFFICULTY_LABELS = {
  accessible: "Accessible",
  development: "Development",
  real_world: "Real-World",
  selective: "Selective",
  signature: "Signature",
};

// Budget tiers (max spend per single opportunity)
export const BUDGET_TIERS = {
  free: 0,
  low: 100,
  moderate: 500,
  high: 2000,
  unlimited: 999999,
};
