// Deterministic Recommendation Engine
// The AI does NOT choose the roadmap. Rules convert quiz answers → tags,
// filter by hard constraints, score fit/feasibility/progression, and select
// a small number of best-fit experiences organized into a logical progression.

import { EXPERIENCE_TYPES, STAGES, BUDGET_TIERS, getExperienceById } from "./experienceLibrary";
import { generateWhyOrder } from "./explanationGenerator";
import { subfieldLabel } from "./quizData";

// ---- Tag conversion ----
// Answers may be strings (older saved quizzes) or arrays (current multi-select
// questions). Everything is normalized to arrays first.
const arr = (v) => (Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]);

// Subfield answers → broad interest tags used by the current experience library.
export const SUBFIELD_INTERESTS = {
  coding: ["technology"],
  physical_building: ["engineering"],
  design_cad: ["engineering", "arts"],
  robotics: ["engineering", "technology"],
  space_aerospace: ["engineering", "science"],
  electronics: ["engineering", "technology"],
  eng_research: ["engineering", "science"],
  patient_care: ["community", "science"],
  medical_research: ["science"],
  public_health: ["community", "science"],
  neuro_psych: ["science"],
  biotech_genetics: ["science", "technology"],
  sports_medicine: ["science", "community"],
  starting: ["business"],
  selling: ["business", "communication"],
  marketing: ["business", "communication"],
  investing_finance: ["business"],
  leading_team: ["business", "leadership"],
  economics: ["business", "science"],
  debate_speech: ["communication"],
  mock_trial_law: ["communication", "leadership"],
  government_politics: ["leadership", "community"],
  model_un: ["communication", "leadership"],
  advocacy: ["community", "communication"],
  biology: ["science"],
  chemistry: ["science"],
  physics: ["science"],
  earth_environment: ["science", "community"],
  astronomy: ["science"],
  math: ["science"],
  psych_social: ["science", "community"],
  visual_art: ["arts"],
  graphic_digital: ["arts", "technology"],
  music: ["arts"],
  theater_performance: ["arts", "communication"],
  film_photo: ["arts"],
  architecture: ["arts", "engineering"],
  fashion: ["arts", "business"],
  journalism_writing: ["communication"],
  film_video: ["arts", "communication"],
  podcasting: ["communication"],
  social_content: ["communication", "arts"],
  public_speaking: ["communication"],
  marketing_pr: ["communication", "business"],
};
const RESEARCH_SUBFIELDS = ["eng_research", "medical_research", "neuro_psych", "biotech_genetics", "biology", "chemistry", "physics", "astronomy", "math", "psych_social"];

export function answersToTags(answers) {
  const environments = arr(answers.environment);
  const motivations = arr(answers.satisfying);
  const develops = arr(answers.develop);
  const experienceTypes = arr(answers.experience_type);
  const fields = arr(answers.adp_direction).filter((f) => f !== "other");
  const tries = arr(answers.adp_explore_try);
  const subfields = Object.keys(answers)
    .filter((k) => k.startsWith("adp_sub_"))
    .flatMap((k) => arr(answers[k]))
    .filter((v) => v && v !== "not_sure");

  // Learning style is no longer asked; derive a light internal signal from
  // what the student chose (used only for scoring, never shown as a trait).
  let learningStyle = answers.learning_style || "mix";
  if (!answers.learning_style) {
    if (environments.includes("workshop") || experienceTypes.includes("local_hands_on") || motivations.includes("building")) learningStyle = "doing";
    else if (environments.includes("lab") || experienceTypes.includes("research")) learningStyle = "reading";
    else if (experienceTypes.includes("mentorship")) learningStyle = "mentor";
  }

  // Priority is no longer asked; it can come from Remix or from the "held you back" answer.
  const barrierPriority = { no_time: "time", cost: "cost" }[answers.adp_barrier];

  // Tags the student confirmed from their writing. They only add to scores: direction
  // and tracks still come from the buttons.
  const aiTags = answers.ai_tags || {};
  const aiSubfields = arr(aiTags.subfields);

  const tags = {
    interests: [],
    explorer: false,
    focused: false,
    grade: parseInt(answers.grade || "9", 10),
    experienceLevel: "beginner",
    environment: environments[0],
    environments,
    learningStyle,
    competitionAppetite: answers.competition,
    leadershipInterest: false,
    communicationInterest: false,
    researchInterest: false,
    creativity: false,
    weeklyHours: answers.weekly_hours,
    budget: answers.budget === "unsure" ? "free" : answers.budget,
    budgetUnsure: answers.budget === "unsure",
    travelPreference: answers.travel,
    onlinePreference: answers.travel === "online" ? true : null,
    skills: [],
    motivation: motivations[0],
    motivations,
    joinCreate: answers.join_create,
    develop: develops[0],
    develops,
    experienceTypes,
    priority: answers.priority || barrierPriority || null,
    goal: answers.high_school_goal || null,
    directionField: fields[0] || (arr(answers.adp_direction).includes("other") ? "other" : null),
    directionFields: fields,
    subfields,
    barrier: answers.adp_barrier || null,
    deepen: answers.adp_deepen || null,
    aiInterests: [...new Set([...arr(aiTags.interests), ...aiSubfields.flatMap((s) => SUBFIELD_INTERESTS[s] || [])])],
    aiSubfields,
    aiExperienceTypes: arr(aiTags.experience_types),
    aiGoal: aiTags.goal?.goal_id || null,
  };

  // Explorer vs Focused
  if (["none", "exploring", "several"].includes(answers.certainty)) tags.explorer = true;
  if (["exact", "general"].includes(answers.certainty)) tags.focused = true;

  // Strongest signals first: chosen fields and subfields, then one-month tries,
  // then environments, motivations and skills to develop.
  const dirMap = {
    engineering_tech: ["engineering", "technology"],
    medicine_health: ["science", "community"],
    business_entrepreneurship: ["business"],
    law_politics: ["communication", "leadership"],
    science_research: ["science"],
    arts_design: ["arts"],
    media_communications: ["communication"],
  };
  fields.forEach((f) => (dirMap[f] || []).forEach((i) => tags.interests.push(i)));
  subfields.forEach((s) => (SUBFIELD_INTERESTS[s] || []).forEach((i) => tags.interests.push(i)));

  const tryMap = {
    building: "engineering",
    coding: "technology",
    speaking: "communication",
    helping: "community",
    researching: "science",
    creating: "arts",
    starting: "business",
  };
  tries.forEach((t) => tryMap[t] && tags.interests.push(tryMap[t]));

  const interestMap = {
    lab: "science",
    workshop: "engineering",
    business: "business",
    community: "community",
    studio: "arts",
    outdoors: "community",
    computer: "technology",
  };
  environments.forEach((e) => interestMap[e] && tags.interests.push(interestMap[e]));

  const satMap = {
    building: "engineering",
    solving: "science",
    helping: "community",
    leading: "leadership",
    creating: "arts",
    understanding: "science",
    winning: "competition",
  };
  motivations.forEach((m) => satMap[m] && tags.interests.push(satMap[m]));

  const devMap = {
    technical: "technology",
    communication: "communication",
    leadership: "leadership",
    problem_solving: "science",
    creativity: "arts",
    confidence: "leadership",
  };
  develops.forEach((d) => devMap[d] && tags.interests.push(devMap[d]));

  // Derived flags
  if (tags.interests.includes("leadership") || develops.includes("leadership") || motivations.includes("leading") || subfields.includes("leading_team")) {
    tags.leadershipInterest = true;
  }
  if (tags.interests.includes("communication") || develops.includes("communication")) {
    tags.communicationInterest = true;
  }
  if (develops.includes("creativity") || motivations.includes("creating") || environments.includes("studio")) {
    tags.creativity = true;
  }
  if (experienceTypes.includes("research") || tags.priority === "research" || tries.includes("researching") || subfields.some((s) => RESEARCH_SUBFIELDS.includes(s))) {
    tags.researchInterest = true;
  }

  // Experience level from current activities
  const realActs = arr(answers.current_activities).filter((a) => a !== "none");
  if (realActs.length === 0) tags.experienceLevel = "beginner";
  else if (realActs.length <= 2) tags.experienceLevel = "some";
  else if (realActs.length <= 4) tags.experienceLevel = "established";
  else tags.experienceLevel = "substantial";

  // Dedupe interests, keep order
  tags.interests = [...new Set(tags.interests)];

  return tags;
}

// ---- Constraint parsing ----
export function parseConstraints(answers, overrides = {}) {
  const budget = overrides.budget || answers.budget || "moderate";
  const budgetKey = budget === "unsure" ? "free" : budget;
  const weeklyHours = overrides.weekly_hours || answers.weekly_hours || "3-5";
  const travel = overrides.travel || answers.travel || "nearby";
  const online = overrides.online !== undefined ? overrides.online : answers.travel === "online";
  return { budget, budgetKey, weeklyHours, travel, online };
}

const HOURS_MAX = { "1-2": 2, "3-5": 5, "6-10": 10, "10+": 40 };
const TRAVEL_RANK = { local: 1, nearby: 2, regional: 3, anywhere: 4, online: 4 };
const EXP_TRAVEL = { none: 0, local: 1, nearby: 2, regional: 3, travel: 4 };

// ---- Hard constraint filter ----
// Which of the student's limits this experience goes past.
function constraintMisses(exp, constraints) {
  const misses = [];

  // Budget ceiling. Exception: financial aid.
  const budgetCeiling = BUDGET_TIERS[constraints.budgetKey] ?? BUDGET_TIERS.moderate;
  const overCeiling = exp.cost.max > budgetCeiling && !exp.cost.financialAid;
  // Free only: nothing paid, except experience types offering financial aid
  // (flagged as unverified cost in the UI — students confirm directly).
  const notFree =
    constraints.budgetKey === "free" &&
    !exp.cost.financialAid &&
    (exp.cost.max > 0 || (exp.cost.type !== "free" && !exp.cost.verified));
  if (overCeiling || notFree) misses.push("budget");

  // Weekly hours: the experience's min should not exceed the student's max
  const hoursMax = HOURS_MAX[constraints.weeklyHours] ?? 5;
  if (exp.weeklyHours.min > hoursMax) misses.push("hours");

  // Travel: experience travel requirement must fit willingness
  const travelRank = TRAVEL_RANK[constraints.travel] ?? 1;
  const expTravel = EXP_TRAVEL[exp.travelRequired] ?? 0;
  if (expTravel > travelRank && !(exp.onlineAvailable && constraints.online)) misses.push("travel");

  return misses;
}

function passesHardConstraints(exp, constraints, tags) {
  if (constraintMisses(exp, constraints).length > 0) return false;

  // Grade fit
  if (tags.grade < exp.gradeFit.min || tags.grade > exp.gradeFit.max) return false;

  return true;
}

// A student can keep an item past their limits. The engine never suggests one,
// so these notes tell them it no longer fits. Never a block.
const CONSTRAINT_NOTES = {
  budget: "Over your budget",
  hours: "More hours than you set",
  travel: "Farther than you set",
};

export function constraintNotes(node, constraints) {
  return constraintMisses(node, constraints).map((miss) => CONSTRAINT_NOTES[miss]);
}

// ---- Scoring ----
function scoreFit(exp, tags) {
  let score = 0;
  // Interest overlap
  const expCats = new Set([exp.category, ...(exp.matchTags.interests || [])]);
  for (const interest of tags.interests) {
    if (expCats.has(interest) || exp.matchTags.interests?.includes(interest)) score += 3;
  }
  // Confirmed tags from the student's writing: a smaller boost than their button answers.
  for (const interest of tags.aiInterests || []) {
    if (expCats.has(interest)) score += 1.5;
  }
  // Environment match (student may pick up to 2)
  const envs = tags.environments || (tags.environment ? [tags.environment] : []);
  if (envs.some((e) => exp.matchTags.environments?.includes(e))) score += 2;
  // Motivation match (up to 3)
  const mots = tags.motivations || (tags.motivation ? [tags.motivation] : []);
  const motHits = mots.filter((m) => exp.matchTags.motivations?.includes(m)).length;
  score += Math.min(motHits, 2) * 1.5;
  // Learning style match (derived signal)
  if (tags.learningStyle && tags.learningStyle !== "mix" && exp.matchTags.learningStyles?.includes(tags.learningStyle)) score += 1.5;
  // Develop match (up to 2)
  const devs = tags.develops || (tags.develop ? [tags.develop] : []);
  if (devs.some((d) => exp.builds?.includes(d))) score += 2;
  // Kind of experience the student is excited about (up to 2)
  const xt = [...(tags.experienceTypes || []), ...(tags.aiExperienceTypes || [])];
  if (xt.includes("competition") && (exp.category === "competition" || exp.selectivity === "moderate" || exp.selectivity === "selective")) score += 1;
  if (xt.includes("independent_project") && exp.individual) score += 1;
  if (xt.includes("local_hands_on") && exp.matchTags.learningStyles?.includes("doing") && exp.travelRequired !== "travel") score += 1;
  if ((xt.includes("internship") || xt.includes("summer_program")) && (exp.stage === "REAL_WORLD" || exp.stage === "SELECTIVE")) score += 1;
  if (xt.includes("mentorship") && exp.matchTags.learningStyles?.includes("mentor")) score += 1;
  // What held them back / what they want to do next
  if (tags.barrier === "no_idea" || tags.barrier === "havent_tried") {
    if (exp.difficulty === "accessible") score += 1;
  }
  if (tags.barrier === "nothing_at_school" && (exp.onlineAvailable || exp.individual)) score += 1;
  if (tags.deepen === "same_area" && ["DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"].includes(exp.stage)) score += 1;
  if (tags.deepen === "different" && exp.category === "general") score += 1;
  // Competition appetite
  if (tags.competitionAppetite === "love" || tags.competitionAppetite === "like") {
    if (exp.category === "competition" || exp.selectivity === "moderate" || exp.selectivity === "selective") score += 1;
  }
  if (tags.competitionAppetite === "collab" && exp.individual === false) score += 1;
  // Leadership
  if (tags.leadershipInterest && exp.builds?.includes("leadership")) score += 1.5;
  // Communication
  if (tags.communicationInterest && exp.builds?.includes("communication")) score += 1.5;
  // Research
  if (tags.researchInterest && exp.builds?.includes("research")) score += 1.5;
  // Creativity
  if (tags.creativity && exp.builds?.includes("creativity")) score += 1.5;
  // Join vs create
  if (tags.joinCreate === "join" && !exp.individual && exp.selectivity === "open") score += 1;
  if (tags.joinCreate === "create" && (exp.individual || exp.stage === "SIGNATURE")) score += 1.5;
  // Priority alignment
  if (tags.priority === "hands_on" && exp.matchTags.learningStyles?.includes("doing")) score += 1;
  if (tags.priority === "research" && exp.builds?.includes("research")) score += 1.5;
  if (tags.priority === "leadership" && exp.builds?.includes("leadership")) score += 1.5;
  if (tags.priority === "exploration" && exp.category === "general") score += 2;
  if (tags.priority === "competition" && (exp.selectivity === "moderate" || exp.selectivity === "selective")) score += 1.5;
  if (tags.priority === "cost" && exp.cost.type === "free") score += 1.5;
  if (tags.priority === "time" && exp.weeklyHours.max <= 5) score += 1;
  // Explorer preference
  if (tags.explorer && exp.category === "general") score += 2;
  if (tags.explorer && exp.difficulty === "accessible") score += 1;
  // Goal alignment
  if (tags.goal === "direction" && exp.category === "general") score += 1.5;
  if (tags.goal === "real_world" && (exp.stage === "REAL_WORLD" || exp.stage === "SIGNATURE")) score += 1.5;
  if (tags.goal === "leadership" && exp.builds?.includes("leadership")) score += 1.5;
  if (tags.goal === "expertise" && (exp.stage === "SELECTIVE" || exp.stage === "SIGNATURE")) score += 1;
  return score;
}

function scoreFeasibility(exp, tags, constraints) {
  let score = 0;
  // Experience level appropriateness
  const levelRank = { beginner: 0, some: 1, established: 2, substantial: 3 };
  const stageRank = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };
  const studentLevel = levelRank[tags.experienceLevel] ?? 0;
  const expStage = stageRank[exp.stage] ?? 1;
  // Substantial experience students can skip to higher stages
  if (studentLevel >= 2 && expStage >= 2) score += 1;
  if (studentLevel === 0 && expStage <= 1) score += 2;
  if (studentLevel === 0 && expStage >= 3) score -= 2;
  // Free / low cost gets feasibility boost for budget-constrained
  if (constraints.budgetKey === "free" && exp.cost.type === "free") score += 1.5;
  // Online available boosts if online preferred
  if (constraints.online && exp.onlineAvailable) score += 0.5;
  // Lower time commitment is more feasible for low-hours students
  const hoursMax = HOURS_MAX[constraints.weeklyHours] ?? 5;
  if (exp.weeklyHours.max <= hoursMax) score += 1;
  return score;
}

function scoreProgression(exp, tags) {
  let score = 0;
  // Selective opportunities should come after preparation — handled in selection
  if (exp.stage === "SIGNATURE") score += 0.5; // aspirational anchor
  if (exp.leadsTo && exp.leadsTo.length > 0) score += 0.5;
  return score;
}

// ---- Interest tracks: how experiences branch on the map ----
// Tracks are groupings of experience types, NOT named opportunities.
const TRACKS = [
  { id: "technical", label: "Technical", categories: ["engineering"], interestTags: ["engineering", "technology"], builds: ["technical"] },
  { id: "research", label: "Research", categories: ["science"], interestTags: ["science"], builds: ["research"] },
  { id: "leadership", label: "Leadership", categories: ["community"], interestTags: ["leadership", "community"], builds: ["leadership"] },
  { id: "creative", label: "Creative", categories: ["arts"], interestTags: ["arts"], builds: ["creativity"] },
  { id: "business", label: "Business", categories: ["business", "communication"], interestTags: ["business", "communication"], builds: ["communication"] },
];

// For focused students with a single strong track: a deterministic second branch
// built from general, low-commitment experiences that expose them to their field.
const FIELD_TRACK = { id: "field", label: "Field Exposure", categories: ["general"], interestTags: [], builds: ["communication"] };

// Branch labels are AREAS OF DEVELOPMENT, not career paths — a branch reads as
// "here is a parallel way you can grow." Labels are derived from the actual
// experiences the branch contains, so every student's map is their own.
function labelForExperiences(picked) {
  const subs = new Set(picked.map((e) => e.subCategory));
  const observationFlavored = picked.every(
    (e) => e.subCategory === "Mentorship" || e.subCategory === "Research"
  );
  if (observationFlavored) return "Explore & Research";
  switch (picked[0]?.category) {
    case "engineering":
    case "technology":
      return "Build & Engineer";
    case "science":
      return "Explore & Research";
    case "business":
      if (subs.has("Entrepreneurship")) return "Build & Create";
      if (subs.has("Competition")) return "Business & Sales";
      return "Business & Entrepreneurship";
    case "arts":
      return "Creative & Design";
    case "community":
    case "communication":
      return "Lead & Communicate";
    default:
      return "Explore & Discover";
  }
}

// Keep labels unique: two parallel branches on one map never share a name.
function dedupeBranchLabels(branches) {
  const ALTS = {
    "Explore & Research": ["Explore & Research", "Explore & Discover", "Explore the Field"],
    "Explore & Discover": ["Explore & Discover", "Explore & Research", "Explore the Field"],
    "Build & Engineer": ["Build & Engineer", "Build & Create", "Build & Design"],
    "Build & Create": ["Build & Create", "Business & Sales", "Business & Entrepreneurship"],
    "Lead & Communicate": ["Lead & Communicate", "Lead & Serve", "Speak & Lead"],
    "Creative & Design": ["Creative & Design", "Create & Perform", "Design & Make"],
    "Business & Entrepreneurship": ["Business & Entrepreneurship", "Business & Sales", "Build & Create"],
    "Business & Sales": ["Business & Sales", "Business & Entrepreneurship", "Build & Create"],
  };
  const used = new Set();
  for (const b of branches) {
    const candidates = ALTS[b.label] || [b.label];
    b.label = candidates.find((c) => !used.has(c)) || b.label;
    used.add(b.label);
  }
}

// Deterministically pick 1-3 tracks from the student's quiz-derived interests
function deriveTracks(tags) {
  const scored = TRACKS.map((t) => {
    let s = 0;
    for (const i of tags.interests) {
      if (t.interestTags.includes(i) || t.categories.includes(i)) s += 2;
    }
    if (t.builds.includes("leadership") && tags.leadershipInterest) s += 1.5;
    if (t.builds.includes("research") && tags.researchInterest) s += 1.5;
    if (t.builds.includes("creativity") && tags.creativity) s += 1.5;
    if (t.builds.includes("communication") && tags.communicationInterest) s += 1.5;
    return { ...t, score: s };
  })
    .filter((t) => t.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return [
      { id: "general", label: "Foundation", categories: ["general"], interestTags: [], builds: [] },
      FIELD_TRACK,
    ];
  }
  // A focused student still branches: their track + deterministic field exposure
  if (scored.length === 1) return [scored[0], FIELD_TRACK];
  return scored.slice(0, Math.min(scored.length, 3));
}

// Ranking for a branch's first step: prefer accessible entry points (RULE 1)
function rankForBranch(e, tags) {
  let bonus = 0;
  if (e.stage === "FOUNDATION") bonus += 0.75;
  else if (e.stage === "EXPLORE") bonus += tags.explorer ? 0.75 : -0.25;
  // A focused student doesn't need a broad rotation — they need field exposure
  if (!tags.explorer && e.subCategory === "Exploration") bonus -= 0.5;
  return (e._affinity ? 10 : 0) + e._total + bonus;
}

// Shared node builder — one source of truth for roadmap node fields (used by
// generation, replacement, and Explore add-to-roadmap placements).
function nodeFields(exp, branch) {
  return {
    id: exp.id,
    experienceId: exp.id,
    name: exp.name,
    stage: exp.stage,
    category: exp.category,
    subCategory: exp.subCategory,
    description: exp.description,
    purpose: exp.purpose,
    difficulty: exp.difficulty,
    cost: exp.cost,
    weeklyHours: exp.weeklyHours,
    travelRequired: exp.travelRequired,
    onlineAvailable: exp.onlineAvailable,
    selectivity: exp.selectivity,
    applicationRequired: exp.applicationRequired,
    individual: exp.individual,
    gradeFit: exp.gradeFit,
    prerequisites: exp.prerequisites,
    builds: exp.builds,
    leadsTo: exp.leadsTo,
    howToStart: exp.howToStart,
    pairings: exp.pairings,
    branch: branch || null,
    fitScore: Math.round((exp._fit || 0) * 10) / 10,
  };
}

// ---- Main recommendation ----
// `exclude` (a Set of ids) leaves experiences out of the running: "Keep my edits"
// uses it for items the student kept or removed.
export function generateRoadmap(answers, overrides = {}, { exclude } = {}) {
  const tags = answersToTags(answers);
  const constraints = parseConstraints(answers, overrides);

  // Filter by hard constraints
  let candidates = EXPERIENCE_TYPES.filter((e) => !exclude?.has(e.id) && passesHardConstraints(e, constraints, tags));

  // Score every candidate
  candidates = candidates.map((e) => {
    const fit = scoreFit(e, tags);
    const feasibility = scoreFeasibility(e, tags, constraints);
    const progression = scoreProgression(e, tags);
    return {
      ...e,
      _fit: fit,
      _feasibility: feasibility,
      _progression: progression,
      _total: fit + feasibility + progression,
    };
  });

  // ---- Branch structure: experiences split into parallel tracks that converge ----
  const stageRank = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };
  const tracks = deriveTracks(tags);
  const usedIds = new Set();

  // RULE 1: start each student at their actual developmental level — beginners
  // begin accessible; experienced students never get another introductory club.
  const levelFloor = tags.experienceLevel === "beginner" || tags.experienceLevel === "some" ? 1 : 2;
  const startStages =
    tags.experienceLevel === "beginner"
      ? ["EXPLORE", "FOUNDATION"]
      : tags.experienceLevel === "some"
        ? ["FOUNDATION", "DEVELOPMENT"]
        : ["DEVELOPMENT", "REAL_WORLD"];

  const branches = [];
  let branchNodes = [];

  for (const track of tracks) {
    // The field-exposure branch draws on EXPLORE-stage experiences, which sit
    // below every student's start stages — allow them there only.
    const trackStartStages = track.id === "field" ? ["EXPLORE", ...startStages] : startStages;
    const matchesTrack = (e) =>
      track.categories.includes(e.category) ||
      (e.matchTags?.interests || []).some((i) => track.interestTags.includes(i)) ||
      (e.builds || []).some((b) => track.builds.includes(b));

    const pool = candidates
      .filter((e) => !usedIds.has(e.id))
      .map((e) => ({ ...e, _affinity: matchesTrack(e) ? 1 : 0 }))
      .sort((a, b) => b._affinity - a._affinity || b._total - a._total);

    const picked = [];
    const first = pool
      .filter((e) => trackStartStages.includes(e.stage))
      .sort((a, b) => rankForBranch(b, tags) - rankForBranch(a, tags))[0];
    if (first) {
      picked.push(first);
      usedIds.add(first.id);
    }
    // pool is sorted affinity-first — the first on-track DEVELOPMENT/REAL_WORLD
    // step is the right "later" pick for this branch
    const later = pool
      .filter((e) => !picked.includes(e) && (e.stage === "DEVELOPMENT" || e.stage === "REAL_WORLD"))[0];
    if (later) {
      picked.push(later);
      usedIds.add(later.id);
    }
    if (picked.length > 0) {
      picked.sort((a, b) => stageRank[a.stage] - stageRank[b.stage]);
      branches.push({ id: track.id, label: labelForExperiences(picked), nodeIds: picked.map((p) => p.id) });
      branchNodes.push(...picked);
    }
  }

  // Backfill so every student gets at least four preparation steps across branches
  while (branchNodes.length < 4 && branches.length > 0) {
    const smallest = branches.slice().sort((a, b) => a.nodeIds.length - b.nodeIds.length)[0];
    const track = tracks.find((t) => t.id === smallest.id) || FIELD_TRACK;
    const matchesTrack = (e) =>
      track.categories.includes(e.category) ||
      (e.matchTags?.interests || []).some((i) => track.interestTags.includes(i)) ||
      (e.builds || []).some((b) => track.builds.includes(b));

    // Prefer on-track steps at the student's level; then any on-track step;
    // then any step at the student's level; then anything.
    const scoredPool = (filterFn) =>
      candidates
        .filter((e) => !usedIds.has(e.id) && filterFn(e))
        .map((e) => ({ ...e, _affinity: matchesTrack(e) ? 1 : 0 }))
        .sort((a, b) => b._affinity - a._affinity || b._total - a._total);
    let pool = scoredPool((e) => stageRank[e.stage] >= levelFloor && stageRank[e.stage] <= 3 && matchesTrack(e));
    if (pool.length === 0) pool = scoredPool((e) => stageRank[e.stage] <= 3 && matchesTrack(e));
    if (pool.length === 0) pool = scoredPool((e) => stageRank[e.stage] >= levelFloor && stageRank[e.stage] <= 3);
    if (pool.length === 0) pool = scoredPool((e) => stageRank[e.stage] <= 3);
    const next = pool[0];
    if (!next) break;
    usedIds.add(next.id);
    smallest.nodeIds.push(next.id);
    branchNodes.push(next);
  }

  // Labels must match the branch's final contents (backfills may have changed them)
  const expMap = new Map(candidates.map((e) => [e.id, e]));
  for (const b of branches) {
    b.label = labelForExperiences(b.nodeIds.map((id) => expMap.get(id)).filter(Boolean));
  }
  dedupeBranchLabels(branches);

  // RULE 2: Selective only after preparation. The branches ARE the preparation —
  // they converge into the strongest selective, then the signature opportunity.
  const convergence = [];
  if (branchNodes.length > 0) {
    // The convergence step must serve the student's actual direction: prefer a
    // selective opportunity within their tracks; if none exists, skip it honestly.
    const trackCats = new Set(tracks.flatMap((t) => t.categories));
    const trackInts = new Set(tracks.flatMap((t) => t.interestTags));
    const selAffinity = (e) =>
      (trackCats.has(e.category) ? 2 : 0) +
      ((e.matchTags?.interests || []).some((i) => trackInts.has(i)) ? 1 : 0);
    const selectivePool = candidates
      .filter((e) => e.stage === "SELECTIVE" && !usedIds.has(e.id))
      .sort((a, b) => selAffinity(b) - selAffinity(a) || b._total - a._total);
    if (selectivePool.length > 0 && selAffinity(selectivePool[0]) > 0) {
      convergence.push(selectivePool[0]);
      usedIds.add(selectivePool[0].id);
    }
  }
  const signature = candidates
    .filter((e) => e.stage === "SIGNATURE" && !usedIds.has(e.id))
    .sort((a, b) => b._total - a._total)[0];
  if (signature) convergence.push(signature);

  // Cap the map at six steps so it reads as one clear progression: trim the
  // weakest branch overflow (never below one step per branch).
  while (branchNodes.length + convergence.length > 6 && branches.some((b) => b.nodeIds.length > 1)) {
    let worst = null;
    for (const b of branches) {
      if (b.nodeIds.length <= 1) continue;
      const last = expMap.get(b.nodeIds[b.nodeIds.length - 1]);
      if (last && (!worst || last._total < worst._total)) worst = last;
    }
    if (!worst) break;
    for (const b of branches) {
      if (b.nodeIds[b.nodeIds.length - 1] === worst.id) {
        b.nodeIds.pop();
        break;
      }
    }
    branchNodes = branchNodes.filter((n) => n.id !== worst.id);
  }

  const roadmapList = [...branchNodes, ...convergence];

  // Safety: if branch selection found nothing, fall back to flat top picks
  if (roadmapList.length === 0) {
    roadmapList.push(...candidates.sort((a, b) => b._total - a._total).slice(0, 5));
  }

  // Flat order follows stage order so "first step" and detail-panel navigation stay sensible
  roadmapList.sort((a, b) => stageRank[a.stage] - stageRank[b.stage] || b._total - a._total);

  // Keep each branch's chain in stage order (backfills may have landed out of order)
  const expById = new Map(roadmapList.map((e) => [e.id, e]));
  for (const b of branches) {
    b.nodeIds.sort((x, y) => stageRank[expById.get(x)?.stage ?? 0] - stageRank[expById.get(y)?.stage ?? 0]);
  }

  const branchOf = new Map();
  for (const b of branches) for (const id of b.nodeIds) branchOf.set(id, b.id);

  // Build node objects
  const nodes = roadmapList.map((exp, idx) => ({
    ...nodeFields(exp, branchOf.get(exp.id) || null),
    order: idx,
  }));

  // Connections: direction fans out to branches, chains within each, converges at the end
  const connections = [];
  const selectiveNode = nodes.find((n) => n.stage === "SELECTIVE");
  const signatureNode = nodes.find((n) => n.stage === "SIGNATURE");
  for (const b of branches) {
    if (b.nodeIds[0]) connections.push({ from: "__direction", to: b.nodeIds[0] });
    for (let i = 0; i < b.nodeIds.length - 1; i++) connections.push({ from: b.nodeIds[i], to: b.nodeIds[i + 1] });
    const last = b.nodeIds[b.nodeIds.length - 1];
    if (last && selectiveNode) connections.push({ from: last, to: selectiveNode.id });
  }
  if (selectiveNode && signatureNode) connections.push({ from: selectiveNode.id, to: signatureNode.id });

  // Identify complementary pairings present in the roadmap
  const pairings = [];
  for (const node of nodes) {
    for (const pairId of node.pairings || []) {
      const partner = nodes.find((n) => n.experienceId === pairId);
      if (partner && !pairings.some((p) => p.ids.includes(pairId) && p.ids.includes(node.id))) {
        pairings.push({
          ids: [node.id, partner.id],
          reason: `These experiences complement each other — ${node.name.toLowerCase()} builds skills that ${partner.name.toLowerCase()} can use, and vice versa.`,
        });
      }
    }
  }

  return {
    nodes,
    branches,
    connections,
    pairings,
    tags,
    constraints,
    direction: deriveDirection(tags),
    whyThisOrder: generateWhyOrder(tags, { nodes: roadmapList }),
    generatedAt: new Date().toISOString(),
  };
}

const DIRECTION_FIELD_LABELS = {
  engineering_tech: "Engineering & Technology",
  medicine_health: "Medicine & Health",
  business_entrepreneurship: "Business & Entrepreneurship",
  law_politics: "Law & Public Policy",
  science_research: "Science & Research",
  arts_design: "Arts & Design",
  media_communications: "Media & Communications",
};

const EXPLORER_DOMAINS = [
  { interests: ["engineering", "technology"], label: "STEM & Engineering" },
  { interests: ["science"], label: "Science & Research" },
  { interests: ["business"], label: "Business & Entrepreneurship" },
  { interests: ["arts"], label: "the Arts & Design" },
  { interests: ["community", "leadership"], label: "People & Leadership" },
  { interests: ["communication"], label: "Media & Communication" },
];

function deriveDirection(tags) {
  const fieldLabels = (tags.directionFields || []).map((f) => DIRECTION_FIELD_LABELS[f]).filter(Boolean);
  if (fieldLabels.length) {
    const subs = (tags.subfields || []).slice(0, 2).map(subfieldLabel);
    const base = fieldLabels.join(" + ");
    return subs.length ? `${base} · ${subs.join(", ")}` : base;
  }
  if (tags.directionField && DIRECTION_FIELD_LABELS[tags.directionField]) {
    return DIRECTION_FIELD_LABELS[tags.directionField];
  }
  if (tags.explorer) {
    const domain = EXPLORER_DOMAINS.find((d) => (tags.interests || []).some((i) => d.interests.includes(i)));
    return domain ? `Exploring ${domain.label}` : "Still Exploring";
  }
  const primary = tags.interests[0];
  const labelMap = {
    engineering: "Engineering & Technology",
    technology: "Technology",
    science: "Science & Research",
    business: "Business & Entrepreneurship",
    arts: "Arts & Creative",
    community: "Community & Service",
    communication: "Communication & Leadership",
    leadership: "Leadership",
    competition: "Competition & Achievement",
  };
  return labelMap[primary] || "Building Your Direction";
}

// ---- Remix ----
// A remix is a rebuild from adjusted answers and constraints.
export function remixInputs(answers, remixPreference, overrides = {}) {
  const adjustedAnswers = { ...answers };
  const adjustedOverrides = { ...overrides };

  switch (remixPreference) {
    case "more_hands_on":
      adjustedAnswers.learning_style = "doing";
      adjustedAnswers.priority = "hands_on";
      adjustedAnswers.experience_type = ["local_hands_on"];
      break;
    case "more_research":
      adjustedAnswers.priority = "research";
      adjustedAnswers.experience_type = ["research"];
      break;
    case "more_leadership":
      adjustedAnswers.priority = "leadership";
      adjustedAnswers.develop = ["leadership"];
      break;
    case "more_local":
      adjustedOverrides.travel = "local";
      break;
    case "less_expensive":
      adjustedOverrides.budget = "free";
      break;
    case "less_time":
      adjustedOverrides.weekly_hours = "1-2";
      break;
    case "more_competitive":
      adjustedAnswers.competition = "love";
      adjustedAnswers.priority = "competition";
      break;
    case "more_exploratory":
      adjustedAnswers.certainty = "exploring";
      break;
    case "more_creative":
      adjustedAnswers.develop = ["creativity"];
      adjustedAnswers.satisfying = ["creating"];
      adjustedAnswers.environment = ["studio"];
      break;
    case "get_ahead": {
      // Ambitious students: favor selective/real-world work and place it earlier.
      const xt = Array.isArray(answers.experience_type) ? answers.experience_type : answers.experience_type ? [answers.experience_type] : [];
      adjustedAnswers.experience_type = [...new Set([...xt, "research", "summer_program"])].slice(0, 3);
      adjustedAnswers.priority = "competition";
      adjustedAnswers.high_school_goal = "expertise";
      break;
    }
    default:
      break;
  }

  return { answers: adjustedAnswers, overrides: adjustedOverrides };
}

export function remixRoadmap(answers, currentRoadmap, remixPreference, overrides = {}) {
  const remix = remixInputs(answers, remixPreference, overrides);
  const result = generateRoadmap(remix.answers, remix.overrides);
  return remixPreference === "get_ahead" ? { ...result, getAhead: true } : result;
}

// ---- Not for me: alternatives that serve the SAME developmental purpose ----
export function findAlternatives(answers, roadmap, nodeId, overrides = {}, count = 3) {
  const tags = answersToTags(answers);
  const constraints = parseConstraints(answers, overrides);
  const oldNode = roadmap.nodes.find((n) => n.id === nodeId);
  if (!oldNode) return [];
  const usedIds = new Set(roadmap.nodes.map((n) => n.id));
  const stageOrder = STAGES;
  const idx = stageOrder.indexOf(oldNode.stage);

  const sameStage = EXPERIENCE_TYPES.filter(
    (e) => e.stage === oldNode.stage && !usedIds.has(e.id) && passesHardConstraints(e, constraints, tags)
  );
  const pool =
    sameStage.length > 0
      ? sameStage
      : EXPERIENCE_TYPES.filter(
          (e) =>
            (e.stage === stageOrder[Math.max(0, idx - 1)] || e.stage === stageOrder[Math.min(5, idx + 1)]) &&
            !usedIds.has(e.id) &&
            passesHardConstraints(e, constraints, tags)
        );

  return pool
    .map((e) => ({
      ...e,
      _shared: (e.builds || []).filter((b) => (oldNode.builds || []).includes(b)).length,
      _total: scoreFit(e, tags) + scoreFeasibility(e, tags, constraints) + scoreProgression(e, tags),
    }))
    .sort((a, b) => b._shared - a._shared || b._total - a._total)
    .slice(0, count)
    .map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description,
      sharedBuilds: (e.builds || []).filter((b) => (oldNode.builds || []).includes(b)),
      cost: e.cost,
      weeklyHours: e.weeklyHours,
      selectivity: e.selectivity,
    }));
}

// What the student changed by hand, so a quiz edit can keep it. `placements`
// can't show this: every hand edit locks all items to their current year.
//   touched: items they added, swapped in, or moved
//   removed: items they took off the roadmap, which must not come back
function recordEdit(roadmap, { touched = [], removed = [] }) {
  const prev = roadmap.edits || { touched: [], removed: [] };
  return {
    touched: [...new Set([...prev.touched.filter((id) => !removed.includes(id)), ...touched])],
    removed: [...new Set([...prev.removed.filter((id) => !touched.includes(id)), ...removed])],
  };
}

export function replaceNode(answers, roadmap, nodeId, overrides = {}, replacementId = null) {
  const oldNode = roadmap.nodes.find((n) => n.id === nodeId);
  if (!oldNode) return roadmap;
  const alts = findAlternatives(answers, roadmap, nodeId, overrides, replacementId ? 99 : 1);
  const alt = replacementId ? alts.find((a) => a.id === replacementId) : alts[0];
  if (!alt) return roadmap;
  const replacement = getExperienceById(alt.id) || alt;

  const newNodes = roadmap.nodes.map((n) =>
    n.id === nodeId ? { ...nodeFields(replacement, n.branch), order: n.order } : n
  );

  // Keep branch membership intact — the node keeps its slot in its track
  const branches = (roadmap.branches || []).map((b) => ({
    ...b,
    nodeIds: b.nodeIds.map((id) => (id === nodeId ? replacement.id : id)),
  }));

  const edits = recordEdit(roadmap, { touched: [replacement.id], removed: [nodeId] });
  return { ...roadmap, nodes: newNodes, branches, edits };
}

// ---- Explore ECs: where would this experience fit on the roadmap? ----
const STAGE_RANK = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };

export function findPlacement(exp, roadmap, tags) {
  if (!roadmap || !roadmap.nodes || roadmap.nodes.length === 0) {
    return { kind: "insert", branchId: null, afterNodeId: null, reason: "This becomes a first step on your path.", develops: exp.builds || [] };
  }
  if (roadmap.nodes.some((n) => n.id === exp.id)) {
    return { kind: "already", reason: "This is already on your roadmap.", develops: exp.builds || [] };
  }

  const nodes = roadmap.nodes;
  // Overlap: the same KIND of step is already on the map — replacing keeps the
  // path focused instead of collecting extras. (Pairings are complementary,
  // not overlapping — they anchor the insertion below, not a replacement.)
  const overlap = nodes.find((n) => n.category === exp.category && n.subCategory === exp.subCategory);
  if (overlap) {
    return {
      kind: "replace",
      replacesNodeId: overlap.id,
      replacesName: overlap.name,
      reason: `This overlaps with your current "${overlap.name}" step. Consider replacing rather than adding, so your path stays focused on the right few.`,
      develops: exp.builds || [],
    };
  }

  // Insert into the most related branch (shared category or skills), else the shortest one
  const related = (b) =>
    (b.nodeIds || [])
      .map((id) => nodes.find((n) => n.id === id))
      .filter(Boolean)
      .some((n) => n.category === exp.category || (exp.builds || []).some((s) => (n.builds || []).includes(s)));
  // A library-listed pairing partner already on the map anchors the insertion
  const pairingWith = nodes.find((n) => (exp.pairings || []).includes(n.id) || (n.pairings || []).includes(exp.id));
  const branch =
    (pairingWith && (roadmap.branches || []).find((b) => (b.nodeIds || []).includes(pairingWith.id))) ||
    (roadmap.branches || []).find(related) ||
    (roadmap.branches || []).slice().sort((a, b) => (a.nodeIds || []).length - (b.nodeIds || []).length)[0];
  const branchNodes = ((branch && branch.nodeIds) || []).map((id) => nodes.find((n) => n.id === id)).filter(Boolean);
  const after =
    [...branchNodes].reverse().find((n) => STAGE_RANK[n.stage] < STAGE_RANK[exp.stage]) ||
    branchNodes[branchNodes.length - 1] ||
    null;
  const afterId = pairingWith && STAGE_RANK[pairingWith.stage] < STAGE_RANK[exp.stage] ? pairingWith.id : after ? after.id : null;
  return {
    kind: "insert",
    branchId: branch ? branch.id : null,
    afterNodeId: afterId,
    reason: pairingWith
      ? `This pairs well with your current "${pairingWith.name}" step — doing them alongside each other strengthens both.`
      : after
        ? `This fits best after your current "${after.name}" step — the earlier steps prepare you for it.`
        : "This fits as an early step on your path.",
    develops: exp.builds || [],
  };
}

export function applyPlacement(roadmap, placement, exp) {
  if (!placement || placement.kind === "already") return roadmap;
  let nodes = [...roadmap.nodes];
  const branches = (roadmap.branches || []).map((b) => ({ ...b, nodeIds: [...b.nodeIds] }));

  if (placement.kind === "replace") {
    nodes = nodes.map((n) => (n.id === placement.replacesNodeId ? { ...nodeFields(exp, n.branch), order: n.order } : n));
    for (const b of branches) b.nodeIds = b.nodeIds.map((id) => (id === placement.replacesNodeId ? exp.id : id));
  } else {
    const branch = branches.find((b) => b.id === placement.branchId) || branches[0] || null;
    const node = { ...nodeFields(exp, branch ? branch.id : null), order: -1 };
    if (branch) {
      const afterIdx = placement.afterNodeId ? branch.nodeIds.indexOf(placement.afterNodeId) : -1;
      branch.nodeIds.splice(afterIdx >= 0 ? afterIdx + 1 : branch.nodeIds.length, 0, exp.id);
    }
    nodes.push(node);
  }

  // Re-sequence: order follows stage progression, then fit
  nodes.sort((a, b) => STAGE_RANK[a.stage] - STAGE_RANK[b.stage] || (b.fitScore || 0) - (a.fitScore || 0));
  nodes.forEach((n, i) => (n.order = i));
  return { ...roadmap, nodes, branches };
}

// ---- Score every experience for a profile — Explore ECs uses the same engine ----
export function scoreExperiences(tags, constraints = null) {
  const c =
    constraints ||
    { budgetKey: "unlimited", weeklyHours: "10+", travel: "anywhere", online: true, budget: "unlimited" };
  return EXPERIENCE_TYPES.map((e) => ({
    ...e,
    _total: scoreFit(e, tags) + scoreFeasibility(e, tags, c) + scoreProgression(e, tags),
  })).sort((a, b) => b._total - a._total);
}
// ---- Year-based roadmap editing ----
// Suggestions for a specific year column: fits the student's constraints,
// isn't already on the map, and suits the point in high school.
export function suggestForYear(answers, roadmap, overrides = {}, yearIndex = 0, yearCount = 4, count = 5) {
  const tags = answersToTags(answers);
  const constraints = parseConstraints(answers, overrides);
  const used = new Set((roadmap?.nodes || []).map((n) => n.id));
  const target = yearCount <= 1 ? 4 : (yearIndex / (yearCount - 1)) * 5; // ideal stage rank for this year
  return EXPERIENCE_TYPES.filter((e) => !used.has(e.id) && passesHardConstraints(e, constraints, tags))
    .map((e) => {
      const total = scoreFit(e, tags) + scoreFeasibility(e, tags, constraints) + scoreProgression(e, tags);
      const stageGap = Math.abs((STAGE_RANK[e.stage] ?? 1) - target);
      return { e, score: total - stageGap * 1.5 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ e }) => ({ id: e.id, name: e.name, stage: e.stage, description: e.description }));
}

export function addExperienceToRoadmap(roadmap, experienceId, year = null) {
  const exp = getExperienceById(experienceId);
  if (!exp || roadmap.nodes.some((n) => n.id === exp.id)) return roadmap;
  const node = { ...nodeFields(exp, null), order: roadmap.nodes.length };
  const placements = { ...(roadmap.placements || {}) };
  if (year) placements[exp.id] = year;
  return { ...roadmap, nodes: [...roadmap.nodes, node], placements, edits: recordEdit(roadmap, { touched: [exp.id] }) };
}

export function moveNodeInRoadmap(roadmap, nodeId, year) {
  return {
    ...roadmap,
    placements: { ...(roadmap.placements || {}), [nodeId]: year },
    edits: recordEdit(roadmap, { touched: [nodeId] }),
  };
}

export function removeNodeFromRoadmap(roadmap, nodeId) {
  const nodes = roadmap.nodes.filter((n) => n.id !== nodeId).map((n, i) => ({ ...n, order: i }));
  const branches = (roadmap.branches || []).map((b) => ({ ...b, nodeIds: b.nodeIds.filter((id) => id !== nodeId) }));
  const placements = { ...(roadmap.placements || {}) };
  delete placements[nodeId];
  const status = { ...(roadmap.status || {}) };
  delete status[nodeId];
  return { ...roadmap, nodes, branches, placements, status, edits: recordEdit(roadmap, { removed: [nodeId] }) };
}

// Swap keeps the old EC's year so the student's plan doesn't jump around.
export function swapNodeInRoadmap(answers, roadmap, nodeId, replacementId, overrides = {}, year = null) {
  const next = replaceNode(answers, roadmap, nodeId, overrides, replacementId);
  if (next === roadmap) return roadmap;
  const placements = { ...(roadmap.placements || {}) };
  delete placements[nodeId];
  if (year) placements[replacementId] = year;
  const status = { ...(roadmap.status || {}) };
  delete status[nodeId];
  return { ...next, placements, status };
}

// Explore ECs "swap back": replace a roadmap EC with ANY chosen experience,
// keeping the old EC's year (the student picked it on purpose).
export function replaceNodeWithExperience(roadmap, nodeId, experienceId, year = null) {
  const exp = getExperienceById(experienceId);
  const old = roadmap.nodes.find((n) => n.id === nodeId);
  if (!exp || !old || roadmap.nodes.some((n) => n.id === exp.id)) return roadmap;
  const nodes = roadmap.nodes.map((n) => (n.id === nodeId ? { ...nodeFields(exp, n.branch), order: n.order } : n));
  const branches = (roadmap.branches || []).map((b) => ({ ...b, nodeIds: b.nodeIds.map((id) => (id === nodeId ? exp.id : id)) }));
  const placements = { ...(roadmap.placements || {}) };
  delete placements[nodeId];
  if (year) placements[exp.id] = year;
  const status = { ...(roadmap.status || {}) };
  delete status[nodeId];
  const edits = recordEdit(roadmap, { touched: [exp.id], removed: [nodeId] });
  return { ...roadmap, nodes, branches, placements, status, edits };
}
