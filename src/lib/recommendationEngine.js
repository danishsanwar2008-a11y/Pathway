// Deterministic Recommendation Engine
// The AI does NOT choose the roadmap. Rules convert quiz answers → tags,
// filter by hard constraints, score fit/feasibility/progression, and select
// a small number of best-fit experiences organized into a logical progression.

import { EXPERIENCE_TYPES, STAGES, BUDGET_TIERS, getExperienceById } from "./experienceLibrary";
import { PATH_STEPS, getPathStepById } from "../data/pathSteps";
import { studentFields } from "../data/goals";
import { edgesFor } from "./roadmapEdges";
import { FIELD_SUBFIELDS, subfieldLabel } from "./quizData";
import { ecById, ecCatalog } from "./ecCatalog";
import { AID_PENALTY, checkLimits, rankEc, relevant, scoringContext, studentState, yearFits } from "./ecScoring";
import { visibleYears, yearOf } from "./roadmapYears";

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
  // Only used on the device, to match local-only programs.
  return { budget, budgetKey, weeklyHours, travel, online, homeState: studentState(answers) };
}

const HOURS_MAX = { "1-2": 2, "3-5": 5, "6-10": 10, "10+": 40 };
const TRAVEL_RANK = { local: 1, nearby: 2, regional: 3, anywhere: 4, online: 4 };
const EXP_TRAVEL = { none: 0, local: 1, nearby: 2, regional: 3, travel: 4 };

// ---- Hard constraint filter ----
// Which of the student's limits this experience goes past. Database ECs can have
// unknown hours or cost, and something unknown can't be over a limit.
function constraintMisses(exp, constraints) {
  const misses = [];
  const cost = exp.cost || {};

  // Budget ceiling. Exception: financial aid.
  const budgetCeiling = BUDGET_TIERS[constraints.budgetKey] ?? BUDGET_TIERS.moderate;
  const overCeiling = cost.max > budgetCeiling && !cost.financialAid;
  // Free only: nothing paid, except experience types offering financial aid
  // (flagged as unverified cost in the UI — students confirm directly).
  const notFree = constraints.budgetKey === "free" && !cost.financialAid && cost.max > 0;
  if (overCeiling || notFree) misses.push("budget");

  // Weekly hours: the experience's min should not exceed the student's max
  const hoursMax = HOURS_MAX[constraints.weeklyHours] ?? 5;
  if (exp.weeklyHours?.min > hoursMax) misses.push("hours");

  // Travel: experience travel requirement must fit willingness
  const travelRank = TRAVEL_RANK[constraints.travel] ?? 1;
  const expTravel = EXP_TRAVEL[exp.travelRequired] ?? 0;
  if (expTravel > travelRank && !(exp.onlineAvailable && constraints.online)) misses.push("travel");

  return misses;
}

export function passesHardConstraints(exp, constraints, tags) {
  if (constraintMisses(exp, constraints).length > 0) return false;

  // An unverified cost is never assumed free, so it isn't suggested on a free-only
  // budget. It isn't flagged as over budget either, because we don't know that.
  const { type, verified, financialAid } = exp.cost;
  if (constraints.budgetKey === "free" && type !== "free" && !verified && !financialAid) return false;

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
  if (node.kind === "goal") return [];
  if (!node.fromDatabase) return constraintMisses(node, constraints).map((miss) => CONSTRAINT_NOTES[miss]);
  // ECs added from Explore carry no scoring signals; the catalog has them.
  const signals = node.signals || ecById(node.id)?.signals;
  if (!signals) return [];
  const limits = checkLimits({ ...node, signals }, constraints);
  const notes = limits.misses.map((miss) => CONSTRAINT_NOTES[miss]);
  if (limits.overWithAid) notes.unshift(AID_NOTE);
  return notes;
}

export const AID_NOTE = "Over your budget · financial aid available";

// ---- Scoring ----
export function scoreFit(exp, tags) {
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

export function scoreFeasibility(exp, tags, constraints) {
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

// How well a path step suits this student. Path steps carry quiz vocabulary directly.
export function scorePathStep(step, tags, fields, goalTags = []) {
  // A topic the student confirmed from their writing counts as a softer field.
  const confirmedFields = Object.entries(FIELD_SUBFIELDS)
    .filter(([, f]) => f.options.some((o) => (tags.aiSubfields || []).includes(o.value)))
    .map(([field]) => field);
  const inField = step.fields.some((f) => fields.includes(f));
  const inConfirmedField = step.fields.some((f) => confirmedFields.includes(f));
  let score = step.fields.length === 0 ? 1 : inField ? 4 : inConfirmedField ? 2 : -2;
  const wanted = new Set([...tags.subfields, ...tags.experienceTypes, ...tags.develops, ...goalTags]);
  score += step.tags.filter((t) => wanted.has(t)).length * 2;
  // Confirmed tags from the student's writing: a smaller boost than button answers.
  const fromWriting = new Set([...(tags.aiSubfields || []), ...(tags.aiExperienceTypes || [])]);
  score += step.tags.filter((t) => fromWriting.has(t)).length * 3;
  return score;
}

// Which lane an item belongs to. Path steps carry theirs.
export function laneOf(item) {
  if (item.lane) return item.lane;
  if (item.stage === "EXPLORE" || item.category === "general") return "explore";
  if (item.subCategory === "Research" || item.category === "science") return "research";
  if (["community", "communication"].includes(item.category) || item.subCategory === "Leadership") return "lead";
  return "build";
}

export const getItemById = (id) => ecById(id) || getExperienceById(id) || getPathStepById(id);

export function scoreProgression(exp, tags) {
  let score = 0;
  // Selective opportunities should come after preparation — handled in selection
  if (exp.stage === "SIGNATURE") score += 0.5; // aspirational anchor
  if (exp.leadsTo && exp.leadsTo.length > 0) score += 0.5;
  return score;
}

// Shared node builder — one source of truth for roadmap node fields (used by
// generation, replacement, and Explore add-to-roadmap placements).
export function nodeFields(exp, branch) {
  return {
    id: exp.id,
    experienceId: exp.id,
    kind: exp.kind || "ec",
    lane: laneOf(exp),
    tags: exp.tags || [],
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
    ...(exp.fromDatabase ? databaseFields(exp) : {}),
  };
}

// What a database EC keeps on the roadmap: enough for its card, notes, PDF and links.
// The detail panel loads the full EC (requirements, description) by slug when opened.
function databaseFields(exp) {
  return {
    fromDatabase: true,
    slug: exp.slug,
    organization: exp.organization,
    logoUrl: exp.logoUrl,
    applicationUrl: exp.applicationUrl,
    officialUrl: exp.officialUrl,
    requirements: exp.requirements,
    deadline: exp.deadline,
    lastVerified: exp.lastVerified,
    location: exp.location,
    format: exp.format,
    season: exp.season,
    seasonLabel: exp.seasonLabel,
    deadlineMonth: exp.deadlineMonth,
    teamLabel: exp.teamLabel,
    teamOrIndividual: exp.teamOrIndividual,
    leadsToText: exp.leadsToText,
    fieldLabel: exp.fieldLabel,
    experienceLabels: exp.experienceLabels,
    minGrade: exp.minGrade,
    maxGrade: exp.maxGrade,
    signals: exp.signals || null,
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

const explorerDomain = (tags) => EXPLORER_DOMAINS.find((d) => (tags.interests || []).some((i) => d.interests.includes(i)))?.label;

// What a student's direction centers on, in the same words as their direction.
export function directionFocus(tags) {
  const field = (tags.directionFields || []).map((f) => DIRECTION_FIELD_LABELS[f]).find(Boolean);
  if (tags.subfields?.[0]) return subfieldLabel(tags.subfields[0]);
  return field || (tags.explorer ? explorerDomain(tags) : null) || null;
}

export function deriveDirection(tags) {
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
    const domain = explorerDomain(tags);
    return domain ? `Exploring ${domain}` : "Still Exploring";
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

// ---- Swap options: real ECs that do a similar job in the same year ----
// The best fits within the student's limits. When a program over their budget with
// financial aid just missed the cut, it takes the last of 3 spots, with a note
// (founder, Nov 20, 2026). "Not for me" (count 1) only takes ECs within budget.
export function findAlternatives(answers, roadmap, nodeId, overrides = {}, count = 3) {
  const oldNode = roadmap.nodes.find((n) => n.id === nodeId);
  if (!oldNode || oldNode.kind === "goal") return [];
  const ctx = scoringContext(answersToTags(answers), fieldsOf(answers), parseConstraints(answers, overrides));
  const year = yearOf(oldNode, roadmap, visibleYears(answers.grade));
  const used = new Set(roadmap.nodes.map((n) => n.id));
  const old = oldNode.signals || ecById(oldNode.id)?.signals;
  const oldRank = STAGE_RANK[oldNode.stage] ?? 1;
  const overlap = (a = [], b = []) => a.filter((x) => b.includes(x)).length;
  const similarity = (s) =>
    old ? Math.min(overlap(s.types, old.types), 2) + Math.min(overlap(s.subfields, old.subfields), 2) + (overlap(s.quizFields, old.quizFields) ? 1 : 0) : 0;

  const ranked = ecCatalog()
    .filter((e) => !used.has(e.id) && yearFits(e, year) && relevant(e, ctx) && Math.abs((STAGE_RANK[e.stage] ?? 1) - oldRank) <= 1)
    .map((e) => {
      const r = rankEc(e, ctx);
      const similar = similarity(e.signals);
      return r && { e, similar, overWithAid: r.overWithAid, rank: r.score + similar * 2 + (e.stage === oldNode.stage ? 1 : 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.rank - a.rank || a.e.name.localeCompare(b.e.name));

  const picks = ranked.filter((x) => !x.overWithAid).slice(0, count);
  // The aid program that would have made the cut if not for its price.
  const cut = picks.length >= count ? picks[count - 1].rank : -Infinity;
  const nearMiss = count >= 3 && ranked.find((x) => x.overWithAid && x.similar > 0 && x.rank + AID_PENALTY >= cut);
  if (nearMiss) picks.splice(Math.min(picks.length, count - 1), 1, nearMiss);
  return picks.map(({ e, overWithAid }) => optionFields(e, overWithAid));
}

// What a swap or Add option shows: stored facts only.
const optionFields = (e, overWithAid) => ({
  id: e.id,
  name: e.name,
  kind: "ec",
  stage: e.stage,
  organization: e.organization,
  logoUrl: e.logoUrl,
  description: e.description,
  sharedBuilds: [],
  cost: e.cost,
  weeklyHours: e.weeklyHours,
  selectivity: e.selectivity,
  note: overWithAid ? AID_NOTE : null,
});

// The arrows follow the items, so every edit redraws them.
const withEdges = (roadmap) => ({ ...roadmap, edges: edgesFor(roadmap.nodes, roadmap.placements || {}) });

// The fields a student picked, or those their one-month answers point to.
const fieldsOf = (answers) => studentFields(answers);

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
  const replacement = getItemById(alt.id) || alt;

  const newNodes = roadmap.nodes.map((n) =>
    n.id === nodeId ? { ...nodeFields(replacement, n.branch), order: n.order } : n
  );

  // Keep branch membership intact — the node keeps its slot in its track
  const branches = (roadmap.branches || []).map((b) => ({
    ...b,
    nodeIds: b.nodeIds.map((id) => (id === nodeId ? replacement.id : id)),
  }));

  const placements = { ...(roadmap.placements || {}) };
  if (placements[nodeId] !== undefined) placements[replacement.id] = placements[nodeId];
  delete placements[nodeId];
  const edits = recordEdit(roadmap, { touched: [replacement.id], removed: [nodeId] });
  return withEdges({ ...roadmap, nodes: newNodes, branches, placements, edits });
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
  const ctx = scoringContext(answersToTags(answers), fieldsOf(answers), parseConstraints(answers, overrides));
  const years = visibleYears(answers.grade);
  const year = years[yearIndex] ?? years[0];
  const used = new Set((roadmap?.nodes || []).map((n) => n.id));
  const target = yearCount <= 1 ? 4 : (yearIndex / (yearCount - 1)) * 5; // ideal stage rank for this year
  return ecCatalog()
    .filter((e) => !used.has(e.id) && yearFits(e, year) && relevant(e, ctx))
    .map((e) => {
      const r = rankEc(e, ctx);
      return r && { e, overWithAid: r.overWithAid, score: r.score - Math.abs((STAGE_RANK[e.stage] ?? 1) - target) * 1.5 };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.e.name.localeCompare(b.e.name))
    .slice(0, count)
    .map(({ e, overWithAid }) => optionFields(e, overWithAid));
}

// `item` carries a database EC, which isn't in the library.
export function addExperienceToRoadmap(roadmap, experienceId, year = null, item = null) {
  const exp = getItemById(experienceId) || item;
  if (!exp || roadmap.nodes.some((n) => n.id === exp.id)) return roadmap;
  const node = { ...nodeFields(exp, null), order: roadmap.nodes.length };
  const placements = { ...(roadmap.placements || {}) };
  if (year) placements[exp.id] = year;
  return withEdges({ ...roadmap, nodes: [...roadmap.nodes, node], placements, edits: recordEdit(roadmap, { touched: [exp.id] }) });
}

export function moveNodeInRoadmap(roadmap, nodeId, year) {
  return withEdges({
    ...roadmap,
    placements: { ...(roadmap.placements || {}), [nodeId]: year },
    edits: recordEdit(roadmap, { touched: [nodeId] }),
  });
}

export function removeNodeFromRoadmap(roadmap, nodeId) {
  const nodes = roadmap.nodes.filter((n) => n.id !== nodeId).map((n, i) => ({ ...n, order: i }));
  const branches = (roadmap.branches || []).map((b) => ({ ...b, nodeIds: b.nodeIds.filter((id) => id !== nodeId) }));
  const placements = { ...(roadmap.placements || {}) };
  delete placements[nodeId];
  const status = { ...(roadmap.status || {}) };
  delete status[nodeId];
  return withEdges({ ...roadmap, nodes, branches, placements, status, edits: recordEdit(roadmap, { removed: [nodeId] }) });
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
  return withEdges({ ...next, placements, status });
}

// Explore ECs "swap back": replace a roadmap EC with ANY chosen experience,
// keeping the old EC's year (the student picked it on purpose).
export function replaceNodeWithExperience(roadmap, nodeId, experienceId, year = null, item = null) {
  const exp = getItemById(experienceId) || item;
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
  return withEdges({ ...roadmap, nodes, branches, placements, status, edits });
}
