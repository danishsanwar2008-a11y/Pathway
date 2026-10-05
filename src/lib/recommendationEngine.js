// Deterministic Recommendation Engine
// The AI does NOT choose the roadmap. Rules convert quiz answers → tags,
// filter by hard constraints, score fit/feasibility/progression, and select
// a small number of best-fit experiences organized into a logical progression.

import { EXPERIENCE_TYPES, STAGES, BUDGET_TIERS } from "./experienceLibrary";

// ---- Tag conversion ----
export function answersToTags(answers) {
  const tags = {
    interests: [],
    explorer: false,
    focused: false,
    grade: parseInt(answers.grade || "9", 10),
    experienceLevel: "beginner",
    environment: answers.environment,
    learningStyle: answers.learning_style,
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
    motivation: answers.satisfying,
    joinCreate: answers.join_create,
    develop: answers.develop,
    priority: answers.priority,
    goal: answers.high_school_goal,
  };

  // Explorer vs Focused
  if (["none", "exploring", "several"].includes(answers.certainty)) {
    tags.explorer = true;
  }
  if (["exact", "general"].includes(answers.certainty)) {
    tags.focused = true;
  }

  // Interests from environment + satisfying + develop + adaptive
  const interestMap = {
    lab: "science",
    workshop: "engineering",
    business: "business",
    community: "community",
    studio: "arts",
    outdoors: "community",
    computer: "technology",
  };
  if (interestMap[answers.environment]) tags.interests.push(interestMap[answers.environment]);

  const satMap = {
    building: "engineering",
    solving: "science",
    helping: "community",
    leading: "leadership",
    creating: "arts",
    understanding: "science",
    winning: "competition",
  };
  if (satMap[answers.satisfying]) tags.interests.push(satMap[answers.satisfying]);

  const devMap = {
    technical: "technology",
    communication: "communication",
    leadership: "leadership",
    problem_solving: "science",
    creativity: "arts",
    confidence: "leadership",
  };
  if (devMap[answers.develop]) tags.interests.push(devMap[answers.develop]);

  // Adaptive signals
  if (answers.adp_engineering_focus) {
    tags.interests.push("engineering");
    if (answers.adp_engineering_focus === "research") tags.researchInterest = true;
  }
  if (answers.adp_business_focus) {
    tags.interests.push("business");
    if (answers.adp_business_focus === "leading_team") tags.leadershipInterest = true;
  }
  if (answers.adp_explore_try) {
    const tryMap = {
      building: "engineering",
      coding: "technology",
      speaking: "communication",
      helping: "community",
      researching: "science",
      creating: "arts",
      starting: "business",
    };
    if (tryMap[answers.adp_explore_try]) tags.interests.push(tryMap[answers.adp_explore_try]);
  }

  // Derive flags
  if (tags.interests.includes("leadership") || answers.develop === "leadership" || answers.satisfying === "leading") {
    tags.leadershipInterest = true;
  }
  if (tags.interests.includes("communication") || answers.develop === "communication") {
    tags.communicationInterest = true;
  }
  if (answers.develop === "creativity" || answers.satisfying === "creating" || answers.environment === "studio") {
    tags.creativity = true;
  }
  if (answers.experience_type === "research" || answers.priority === "research") {
    tags.researchInterest = true;
  }

  // Experience level from current activities
  const acts = answers.current_activities || [];
  const realActs = acts.filter((a) => a !== "none");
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
const TRAVEL_RANK = { local: 0, nearby: 1, regional: 2, anywhere: 3, online: 4 };
const EXP_TRAVEL = { none: 0, local: 1, nearby: 2, regional: 3, travel: 4 };

// ---- Hard constraint filter ----
function passesHardConstraints(exp, constraints, tags) {
  // Budget ceiling
  const budgetCeiling = BUDGET_TIERS[constraints.budgetKey] ?? BUDGET_TIERS.moderate;
  if (exp.cost.max > budgetCeiling) {
    // exception: verified financial aid
    if (!exp.cost.financialAid) return false;
  }
  // Free only: hide cost-not-verified
  if (constraints.budgetKey === "free") {
    if (exp.cost.type !== "free" && !exp.cost.verified) return false;
    if (exp.cost.max > 0 && !exp.cost.financialAid) return false;
  }

  // Weekly hours: the experience's min should not exceed the student's max
  const hoursMax = HOURS_MAX[constraints.weeklyHours] ?? 5;
  if (exp.weeklyHours.min > hoursMax) return false;

  // Travel: experience travel requirement must fit willingness
  const travelRank = TRAVEL_RANK[constraints.travel] ?? 1;
  const expTravel = EXP_TRAVEL[exp.travelRequired] ?? 0;
  if (expTravel > travelRank && !(exp.onlineAvailable && constraints.online)) return false;

  // Grade fit
  if (tags.grade < exp.gradeFit.min || tags.grade > exp.gradeFit.max) return false;

  return true;
}

// ---- Scoring ----
function scoreFit(exp, tags) {
  let score = 0;
  // Interest overlap
  const expCats = new Set([exp.category, ...(exp.matchTags.interests || [])]);
  for (const interest of tags.interests) {
    if (expCats.has(interest) || exp.matchTags.interests?.includes(interest)) score += 3;
  }
  // Environment match
  if (exp.matchTags.environments?.includes(tags.environment)) score += 2;
  // Motivation match
  if (exp.matchTags.motivations?.includes(tags.motivation)) score += 2;
  // Learning style match
  if (tags.learningStyle !== "mix" && exp.matchTags.learningStyles?.includes(tags.learningStyle)) score += 1.5;
  // Develop match
  if (exp.builds?.includes(tags.develop)) score += 2;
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

// ---- Main recommendation ----
export function generateRoadmap(answers, overrides = {}) {
  const tags = answersToTags(answers);
  const constraints = parseConstraints(answers, overrides);

  // Filter by hard constraints
  let candidates = EXPERIENCE_TYPES.filter((e) => passesHardConstraints(e, constraints, tags));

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

  // Determine target stages based on experience level
  // Beginner: EXPLORE/FOUNDATION → DEVELOPMENT → REAL_WORLD → SELECTIVE → SIGNATURE
  // Substantial: FOUNDATION/DEVELOPMENT → REAL_WORLD → SELECTIVE → SIGNATURE
  let targetStages;
  if (tags.experienceLevel === "substantial") {
    targetStages = ["DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"];
  } else if (tags.experienceLevel === "established") {
    targetStages = ["FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"];
  } else if (tags.experienceLevel === "some") {
    targetStages = ["FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"];
  } else {
    targetStages = tags.explorer
      ? ["EXPLORE", "FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"]
      : ["FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"];
  }

  // RULE 1: first step must be Accessible/Foundation unless substantial experience
  // RULE 2: no Selective before Development/comparable prep
  // Select best candidate per stage
  const selected = [];
  const usedIds = new Set();
  let hasPrepStep = false;

  for (const stage of targetStages) {
    const stageCandidates = candidates
      .filter((e) => e.stage === stage && !usedIds.has(e.id))
      .sort((a, b) => b._total - a._total);

    if (stageCandidates.length === 0) continue;

    // RULE 2: skip SELECTIVE if no prep yet
    if (stage === "SELECTIVE" && !hasPrepStep) {
      // try to find a development/real-world alt instead — skip selective for now
      continue;
    }

    let pick = stageCandidates[0];

    // RULE 1 enforcement: if this is the first pick and stage is too high for a beginner, force foundation
    if (selected.length === 0 && tags.experienceLevel === "beginner" && stage !== "EXPLORE" && stage !== "FOUNDATION") {
      // find a foundation candidate instead
      const foundationAlt = candidates
        .filter((e) => (e.stage === "FOUNDATION" || e.stage === "EXPLORE") && !usedIds.has(e.id))
        .sort((a, b) => b._total - a._total)[0];
      if (foundationAlt) pick = foundationAlt;
    }

    selected.push(pick);
    usedIds.add(pick.id);
    if (pick.stage === "FOUNDATION" || pick.stage === "DEVELOPMENT" || pick.stage === "REAL_WORLD" || pick.stage === "EXPLORE") {
      hasPrepStep = true;
    }
  }

  // Ensure 5-6 nodes. If fewer, backfill from best remaining candidates at adjacent stages.
  let backfill = candidates
    .filter((e) => !usedIds.has(e.id))
    .sort((a, b) => b._total - a._total);

  while (selected.length < 5 && backfill.length > 0) {
    const next = backfill.shift();
    // Don't add selective before prep
    if (next.stage === "SELECTIVE" && !hasPrepStep) continue;
    selected.push(next);
    usedIds.add(next.id);
    if (["FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "EXPLORE"].includes(next.stage)) hasPrepStep = true;
  }

  // Cap at 6
  const roadmap = selected.slice(0, 6);

  // Sort by stage order
  const stageOrder = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };
  roadmap.sort((a, b) => stageOrder[a.stage] - stageOrder[b.stage]);

  // Build node objects with connections
  const nodes = roadmap.map((exp, idx) => ({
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
    order: idx,
    fitScore: Math.round(exp._fit * 10) / 10,
  }));

  // Build connections (each node → next)
  const connections = nodes.slice(0, -1).map((n, i) => ({
    from: n.id,
    to: nodes[i + 1].id,
  }));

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
    connections,
    pairings,
    tags,
    constraints,
    direction: deriveDirection(tags),
    generatedAt: new Date().toISOString(),
  };
}

function deriveDirection(tags) {
  if (tags.explorer) {
    return "Exploring";
  }
  const primary = tags.interests[0];
  const labelMap = {
    engineering: "Engineering + Technology",
    technology: "Technology",
    science: "Science + Research",
    business: "Business + Entrepreneurship",
    arts: "Arts + Creative",
    community: "Community + Service",
    communication: "Communication + Leadership",
    leadership: "Leadership",
    competition: "Competition + Achievement",
  };
  return labelMap[primary] || "Building Your Direction";
}

// ---- Remix ----
export function remixRoadmap(answers, currentRoadmap, remixPreference, overrides = {}) {
  // Adjust tags based on remix preference, then regenerate
  const adjustedAnswers = { ...answers };
  const adjustedOverrides = { ...overrides };

  switch (remixPreference) {
    case "more_hands_on":
      adjustedAnswers.learning_style = "doing";
      adjustedAnswers.priority = "hands_on";
      break;
    case "more_research":
      adjustedAnswers.priority = "research";
      adjustedAnswers.experience_type = "research";
      break;
    case "more_leadership":
      adjustedAnswers.priority = "leadership";
      adjustedAnswers.develop = "leadership";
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
      adjustedAnswers.develop = "creativity";
      adjustedAnswers.satisfying = "creating";
      adjustedAnswers.environment = "studio";
      break;
    default:
      break;
  }

  return generateRoadmap(adjustedAnswers, adjustedOverrides);
}

// ---- Not for me: replace a single node with best alternative at same stage ----
export function replaceNode(answers, roadmap, nodeId, overrides = {}) {
  const tags = answersToTags(answers);
  const constraints = parseConstraints(answers, overrides);
  const oldNode = roadmap.nodes.find((n) => n.id === nodeId);
  if (!oldNode) return roadmap;

  const usedIds = new Set(roadmap.nodes.map((n) => n.id));

  // Find best alternative at the same stage (or adjacent), not already used, passing constraints
  const alternatives = EXPERIENCE_TYPES.filter(
    (e) => e.stage === oldNode.stage && !usedIds.has(e.id) && passesHardConstraints(e, constraints, tags)
  )
    .map((e) => ({ ...e, _total: scoreFit(e, tags) + scoreFeasibility(e, tags, constraints) + scoreProgression(e, tags) }))
    .sort((a, b) => b._total - a._total);

  if (alternatives.length === 0) {
    // try adjacent stage
    const stageOrder = STAGES;
    const idx = stageOrder.indexOf(oldNode.stage);
    const adjacent = EXPERIENCE_TYPES.filter(
      (e) => (e.stage === stageOrder[Math.max(0, idx - 1)] || e.stage === stageOrder[Math.min(5, idx + 1)]) && !usedIds.has(e.id) && passesHardConstraints(e, constraints, tags)
    )
      .map((e) => ({ ...e, _total: scoreFit(e, tags) + scoreFeasibility(e, tags, constraints) }))
      .sort((a, b) => b._total - a._total);
    if (adjacent.length === 0) return roadmap;
    var replacement = adjacent[0];
  } else {
    var replacement = alternatives[0];
  }

  const newNodes = roadmap.nodes.map((n) =>
    n.id === nodeId
      ? {
          ...n,
          id: replacement.id,
          experienceId: replacement.id,
          name: replacement.name,
          stage: replacement.stage,
          category: replacement.category,
          subCategory: replacement.subCategory,
          description: replacement.description,
          purpose: replacement.purpose,
          difficulty: replacement.difficulty,
          cost: replacement.cost,
          weeklyHours: replacement.weeklyHours,
          travelRequired: replacement.travelRequired,
          onlineAvailable: replacement.onlineAvailable,
          selectivity: replacement.selectivity,
          applicationRequired: replacement.applicationRequired,
          individual: replacement.individual,
          gradeFit: replacement.gradeFit,
          prerequisites: replacement.prerequisites,
          builds: replacement.builds,
          leadsTo: replacement.leadsTo,
          howToStart: replacement.howToStart,
          pairings: replacement.pairings,
        }
      : n
  );

  return { ...roadmap, nodes: newNodes };
}