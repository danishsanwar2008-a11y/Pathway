// Builds the roadmap. buildPlan() turns quiz answers and confirmed AI tags into a
// plan object using rules; buildRoadmap() turns a plan into items. A bigger AI can
// later produce the same plan from all the answers without changing the builder:
//   { pace: "steady" | "ahead", laneWeights: { build, research, lead, explore },
//     goal, preferTypes[], avoid[] }
// The engine still picks every item from our own data.
import { EXPERIENCE_TYPES } from "./experienceLibrary";
import { PATH_STEPS } from "../data/pathSteps";
import { goalById, studentFields } from "../data/goals";
import { FIELD_INTERESTS } from "../data/interpretVocabulary";
import { generateWhyOrder } from "./explanationGenerator";
import { edgesFor } from "./roadmapEdges";
import { STAGE_RANK, visibleYears } from "./roadmapYears";
import {
  answersToTags,
  deriveDirection,
  directionFocus,
  laneOf,
  nodeFields,
  parseConstraints,
  passesHardConstraints,
  remixInputs,
  scoreFeasibility,
  scoreFit,
  scorePathStep,
  scoreProgression,
  SUBFIELD_INTERESTS,
} from "./recommendationEngine";

const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const textOf = (v) => (typeof v === "string" ? v.trim() : "");

// ---- The plan ----
// The first chip is the final node and a second one is a side goal. Typed words become
// the title, while the chip decides what gets planned. "Not sure yet" with nothing
// typed becomes "Your signature project".
export function resolveGoal(answers, tags) {
  const chips = toArray(answers.hs_goal).filter((v) => v !== "not_sure");
  const fromWriting = answers.ai_tags?.goal || {};
  const picked = goalById(chips[0]) || goalById(fromWriting.goal_id);
  // A goal confirmed from their writing, beside a chip goal, becomes the side goal.
  const also = goalById(chips[1]) || (goalById(chips[0]) && fromWriting.goal_id !== chips[0] ? goalById(fromWriting.goal_id) : null);
  const text = textOf(answers.goal_text) || textOf(fromWriting.text) || null;

  if (!picked && !text) {
    return { id: null, signature: true, title: "Your signature project", text: null, focus: directionFocus(tags), also: null, typicalYear: 12, earliestYear: 11, relatedTags: [] };
  }
  return {
    id: picked?.id || null,
    signature: false,
    title: text || picked.label,
    text,
    focus: null,
    also: also?.label || null,
    typicalYear: picked?.typicalYear ?? 11,
    earliestYear: picked?.earliestYear ?? 10,
    relatedTags: [...(picked?.relatedTags || []), ...(also?.relatedTags || [])],
  };
}

function laneWeightsFor(answers, tags) {
  const has = (key, value) => toArray(answers[key]).includes(value);
  const preferred = [...tags.experienceTypes, ...tags.aiExperienceTypes];
  const weights = { build: 1, research: 1, lead: 1, explore: tags.explorer ? 2 : 0.5 };
  if (has("satisfying", "building") || has("satisfying", "creating") || has("environment", "workshop") || has("environment", "computer")) weights.build += 1;
  if (has("develop", "technical") || preferred.includes("independent_project")) weights.build += 1;
  if (has("satisfying", "understanding") || has("environment", "lab") || preferred.includes("research")) weights.research += 1.5;
  if (has("satisfying", "leading") || has("satisfying", "helping") || has("environment", "community") || has("develop", "leadership")) weights.lead += 1.5;
  return weights;
}

export function buildPlan(answers, { pace = "steady", avoid = [] } = {}) {
  const tags = answersToTags(answers);
  return {
    pace,
    laneWeights: laneWeightsFor(answers, tags),
    goal: resolveGoal(answers, tags),
    preferTypes: [...new Set([...tags.experienceTypes, ...tags.aiExperienceTypes])],
    avoid,
  };
}

// ---- Year rules ----
// Suggested items per year, including the goal in its own year. Never more than 3, and
// 12th is lighter. Nothing here limits what a student adds or moves themselves.
const QUOTAS = {
  focused: { 9: { steps: 1, ecs: 1 }, 10: { steps: 1, ecs: 2 }, 11: { steps: 1, ecs: 2 }, 12: { steps: 0, ecs: 2 } },
  exploring: { 9: { steps: 2, ecs: 1 }, 10: { steps: 2, ecs: 1 }, 11: { steps: 1, ecs: 2 }, 12: { steps: 0, ecs: 2 } },
};
const MAX_PER_YEAR = { 9: 3, 10: 3, 11: 3, 12: 2 };

function quotaFor(year, { explorer, goalYear, reserved }) {
  const base = (explorer ? QUOTAS.exploring : QUOTAS.focused)[year];
  const kept = reserved[year] || { steps: 0, ecs: 0 };
  // After the goal: a lighter year that builds on it.
  const after = year > goalYear;
  let steps = after ? 0 : base.steps;
  let ecs = after ? (year === 12 ? 1 : 2) : base.ecs - (year === goalYear ? 1 : 0);
  steps = Math.max(0, steps - kept.steps);
  ecs = Math.max(0, ecs - kept.ecs);
  const room = MAX_PER_YEAR[year] - kept.steps - kept.ecs - (year === goalYear ? 1 : 0);
  if (steps + ecs > room) ecs = Math.max(0, room - steps);
  if (steps + ecs > room) steps = Math.max(0, room);
  return { steps, ecs };
}

// typicalYear by default, or the last visible year if it's already past. "Get me
// ahead" moves it halfway to earliestYear. It always leaves room to prepare when there's
// more than one year on the map. Both years are soft hints: students can move the goal.
export function placeGoal(goal, years, pace) {
  const first = years[0];
  const last = years[years.length - 1];
  if (goal.typicalYear < first) return last;
  let year = pace === "ahead" ? Math.floor((goal.typicalYear + goal.earliestYear) / 2) : goal.typicalYear;
  year = Math.max(first, year);
  if (year === first && years.length > 1) year = years[1];
  return Math.min(last, year);
}

// Each year's best-suited band comes first.
const BANDS_FOR_YEAR = { 9: ["early"], 10: ["mid", "early"], 11: ["late", "mid"], 12: ["late", "mid"] };

// ---- Fit with the goal ----
// A student's chosen field outweighs side signals like where they enjoy spending time.
function goalInterests(plan, tags) {
  const fromFields = tags.directionFields.flatMap((f) => FIELD_INTERESTS[f] || []);
  const fromGoal = plan.goal.relatedTags.flatMap((t) => SUBFIELD_INTERESTS[t] || []);
  const fromAnswers = plan.goal.signature ? tags.interests.slice(0, 3) : [];
  return [...new Set([...fromFields, ...fromGoal, ...fromAnswers])];
}

function goalFit(item, plan, interests) {
  const related = plan.goal.relatedTags;
  const has = (t) => related.includes(t);
  let fit = 0;
  if (interests.includes(item.category) || item.matchTags?.interests?.some((i) => interests.includes(i))) fit += 2;
  if ((item.builds || []).some((b) => related.includes(b))) fit += 1;
  if (has("research") && (item.subCategory === "Research" || item.builds?.includes("research"))) fit += 2;
  if (has("competition") && item.subCategory === "Competition") fit += 2;
  if (has("independent_project") && (item.subCategory === "Project" || item.individual)) fit += 1;
  if (has("mentorship") && item.subCategory === "Mentorship") fit += 1;
  if (has("summer_program") && item.stage === "SELECTIVE") fit += 1;
  return fit;
}

// ---- Choosing items ----
// Which stages suit a year, by how far it is from the goal. Earlier means simpler.
function stageWindow(distance, canBeSelective) {
  const top = canBeSelective ? 4 : 3;
  if (distance <= 0) return [Math.min(3, top), top];
  if (distance === 1) return [2, top];
  if (distance === 2) return [1, Math.min(3, top)];
  return [0, 2];
}

function pickEcs(count, year, ctx) {
  if (count <= 0) return [];
  const { plan, tags, constraints, used, chosen, interests, years, goalYear } = ctx;
  const experienced = tags.experienceLevel === "established" || tags.experienceLevel === "substantial";
  // Selective work never comes before preparation.
  const canBeSelective = year > years[0] || experienced;
  const allowSignature = year > goalYear;
  const [low, high] = stageWindow(goalYear - year, canBeSelective);
  const beginnerStart = year === years[0] && tags.experienceLevel === "beginner";

  const scored = EXPERIENCE_TYPES.filter((e) => !used.has(e.id) && passesHardConstraints(e, constraints, tags))
    .filter((e) => !chosen.some((c) => c.item.overlaps?.includes(e.id)))
    .filter((e) => allowSignature || e.stage !== "SIGNATURE")
    .filter((e) => canBeSelective || e.stage !== "SELECTIVE")
    .map((e) => {
      const lane = laneOf(e);
      const later = chosen.filter((c) => c.year > year);
      let score = scoreFit(e, tags) + scoreFeasibility(e, tags, constraints) + scoreProgression(e, tags);
      score += goalFit(e, plan, interests) * 4 + plan.laneWeights[lane];
      // Confirmed tags from the student's writing. Still less than their chosen field.
      if (tags.aiInterests.includes(e.category)) score += 2;
      if (later.some((c) => (e.leadsTo || []).includes(c.item.id))) score += 4;
      if (later.some((c) => c.lane === lane)) score += 2;
      if (chosen.some((c) => c.item.subCategory === e.subCategory)) score -= 1.5;
      return { e, lane, score, rank: STAGE_RANK[e.stage] };
    })
    .sort((a, b) => b.score - a.score);

  const inWindow = scored.filter((x) => x.rank >= low && x.rank <= high && (!beginnerStart || x.rank <= 1));
  const pool = [...inWindow, ...scored.filter((x) => !inWindow.includes(x))];

  const picked = [];
  for (const candidate of pool) {
    if (picked.length === count) break;
    picked.push(candidate);
    used.add(candidate.e.id);
  }
  return picked.map((x) => ({ item: x.e, year, lane: x.lane }));
}

// How directly a path step leads to the goal. Specific tags like "biology" say more
// than broad ones like "competition", which fit almost anything.
const BROAD_TAGS = ["competition", "research", "independent_project", "leadership", "mentorship", "communication", "problem_solving"];
const goalMatch = (step, goalTags) =>
  step.tags.filter((t) => goalTags.includes(t)).reduce((sum, t) => sum + (BROAD_TAGS.includes(t) ? 1 : 2), 0);

function pickSteps(count, year, ctx) {
  if (count <= 0) return [];
  const { plan, tags, constraints, used, chosen, fields, years, goalYear } = ctx;
  const goalTags = plan.goal.relatedTags;
  const bands = year === years[0] ? ["early", ...BANDS_FOR_YEAR[year]] : BANDS_FOR_YEAR[year];
  const onlyOnce = (s) => !s.overlaps.some((id) => used.has(id));
  // Later years are chosen first, so a goal's beginner steps are held for the first year.
  const heldForFirstYear = (s) => s.yearBand === "early" && year > years[0] && year <= goalYear && goalMatch(s, goalTags) > 0;
  const scored = PATH_STEPS.filter((s) => !used.has(s.id) && onlyOnce(s) && !heldForFirstYear(s) && passesHardConstraints(s, constraints, tags))
    .map((s) => {
      const laterTags = chosen.filter((c) => c.year > year).flatMap((c) => c.item.tags || []);
      // In the years before the goal, what leads to it comes first, then interests.
      // A step outside their field counts for less, and steps that suit this year come
      // first, so a goal's steps land in a sensible order.
      const inField = s.fields.length === 0 || s.fields.some((f) => fields.includes(f));
      const towardGoal = year <= goalYear ? (goalMatch(s, goalTags) * 6) / (inField ? 1 : 2) : 0;
      const suitsThisYear = towardGoal > 0 && s.yearBand === bands[0] ? 12 : 0;
      let score = towardGoal + suitsThisYear + scorePathStep(s, tags, fields, goalTags) + plan.laneWeights[s.lane];
      if (s.leadsTo.some((t) => laterTags.includes(t) || goalTags.includes(t))) score += 1.5;
      if (chosen.some((c) => c.lane === s.lane && c.year > year)) score += 1;
      if (chosen.some((c) => c.year === year && c.lane === s.lane)) score -= 1;
      return { s, score, band: bands.indexOf(s.yearBand) };
    })
    .sort((a, b) => b.score - a.score);

  const inBand = scored.filter((x) => x.band >= 0);
  const pool = [...inBand, ...scored.filter((x) => x.band < 0)];
  return pool.slice(0, count).map((x) => {
    used.add(x.s.id);
    return { item: x.s, year, lane: x.s.lane };
  });
}

// ---- The goal node ----
const GOAL_FIRST_STEPS = ["Write down what finishing this would look like", "Find the official rules or requirements", "Pick your first milestone"];
const CUSTOM_GOAL_FIRST_STEPS = ["Write down what finishing this would look like", "Find someone who has done something similar", "Pick your first milestone"];
const SIGNATURE_FIRST_STEPS = ["List what you've enjoyed most so far", "Pick one idea to take further", "Write a one-page plan"];

function goalNode(goal) {
  const firstSteps = goal.signature ? SIGNATURE_FIRST_STEPS : goal.id ? GOAL_FIRST_STEPS : CUSTOM_GOAL_FIRST_STEPS;
  return {
    id: "goal",
    experienceId: null,
    kind: "goal",
    goalId: goal.id,
    goalSignature: goal.signature,
    goalText: goal.text,
    alsoGoal: goal.also,
    focus: goal.focus,
    name: goal.title,
    lane: "build",
    stage: "SIGNATURE",
    category: "general",
    subCategory: "Goal",
    description: goal.signature
      ? "One piece of work that's truly yours, chosen from what you enjoy most. You can change it any time."
      : "What everything on this map is building toward. You can change it any time.",
    purpose: "Where it all comes together.",
    difficulty: "signature",
    cost: { min: 0, max: 0, type: "free", verified: false, stipend: false },
    weeklyHours: null,
    travelRequired: null,
    onlineAvailable: true,
    selectivity: null,
    applicationRequired: false,
    individual: true,
    gradeFit: null,
    prerequisites: firstSteps,
    builds: [],
    leadsTo: [],
    howToStart: `${firstSteps.join(". ")}.`,
    pairings: [],
    fitScore: 0,
  };
}

// ---- Building ----
export function buildRoadmap(plan, { answers, tags, constraints, reserved = {} }) {
  const years = visibleYears(answers.grade);
  const goalYear = placeGoal(plan.goal, years, plan.pace);
  const used = new Set(plan.avoid);
  const chosen = [];
  const ctx = {
    plan,
    tags,
    constraints,
    used,
    chosen,
    years,
    goalYear,
    interests: goalInterests(plan, tags),
    fields: studentFields(answers),
  };

  // Backward from the goal, then the years after it.
  const before = years.filter((y) => y <= goalYear).reverse();
  const after = years.filter((y) => y > goalYear);
  for (const year of [...before, ...after]) {
    const quota = quotaFor(year, { explorer: tags.explorer, goalYear, reserved });
    const ecs = pickEcs(quota.ecs, year, ctx);
    chosen.push(...ecs);
    // If too few ECs fit the student's limits, path steps fill the gap, and vice versa.
    const steps = pickSteps(quota.steps + (quota.ecs - ecs.length), year, ctx);
    chosen.push(...steps);
    if (steps.length < quota.steps + (quota.ecs - ecs.length)) {
      chosen.push(...pickEcs(quota.steps + (quota.ecs - ecs.length) - steps.length, year, ctx));
    }
  }

  const sorted = [...chosen].sort((a, b) => a.year - b.year || STAGE_RANK[a.item.stage] - STAGE_RANK[b.item.stage]);
  const items = sorted.map(({ item }) => {
    const fit = item.kind === "path_step" ? scorePathStep(item, tags, ctx.fields, plan.goal.relatedTags) : scoreFit(item, tags);
    return nodeFields({ ...item, _fit: fit });
  });
  const goal = goalNode(plan.goal);
  const nodes = [...items, goal].map((n, order) => ({ ...n, order }));
  const placements = { goal: goalYear };
  sorted.forEach(({ item, year }) => (placements[item.id] = year));

  return {
    version: 2,
    nodes,
    edges: edgesFor(nodes, placements),
    placements,
    plan,
    goal: { id: plan.goal.id, title: plan.goal.title, signature: plan.goal.signature },
    branches: [],
    connections: [],
    pairings: pairingsIn(nodes),
    tags,
    constraints,
    direction: deriveDirection(tags),
    whyThisOrder: generateWhyOrder(tags, { nodes, goal: plan.goal }),
    getAhead: plan.pace === "ahead",
    generatedAt: new Date().toISOString(),
  };
}

function pairingsIn(nodes) {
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
  return pairings;
}

// `exclude` keeps items out of the running and `reserved` holds their spots in a year:
// "Keep my edits" uses both for what the student kept or removed.
export function generateRoadmap(answers, overrides = {}, { exclude, reserved, pace } = {}) {
  const plan = buildPlan(answers, { pace, avoid: [...(exclude || [])] });
  return buildRoadmap(plan, {
    answers,
    tags: answersToTags(answers),
    constraints: parseConstraints(answers, overrides),
    reserved,
  });
}

export function remixRoadmap(answers, currentRoadmap, remixPreference, overrides = {}) {
  const remix = remixInputs(answers, remixPreference, overrides);
  return generateRoadmap(remix.answers, remix.overrides, { pace: remixPreference === "get_ahead" ? "ahead" : "steady" });
}
