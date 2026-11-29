// Builds the roadmap. buildPlan() turns quiz answers and confirmed AI tags into a
// plan object using rules; buildRoadmap() turns a plan into items. A bigger AI can
// later produce the same plan from all the answers without changing the builder:
//   { pace: "steady" | "ahead", laneWeights: { build, research, lead, explore },
//     goal, preferTypes[], avoid[], unsure, remix }
// Every item is a real EC from the database (ecCatalog), plus the student's goal.
// Generic starter moves live in Guides, never on the roadmap (founder, Nov 20, 2026).
import { goalById, studentFields } from "../data/goals";
import { ecCatalog } from "./ecCatalog";
import { rankEc, relevant, REMIX_WEIGHT, remixFit, scoringContext, STAGE_RANK, yearFits } from "./ecScoring";
import { generateWhyOrder } from "./explanationGenerator";
import { edgesFor } from "./roadmapEdges";
import { visibleYears } from "./roadmapYears";
import { answersToTags, deriveDirection, directionFocus, nodeFields, parseConstraints, remixInputs } from "./recommendationEngine";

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
    return { id: null, signature: true, title: "Your signature project", text: null, focus: directionFocus(tags), also: null, typicalYear: 12, earliestYear: 11, relatedTags: [], ecSlug: null };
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
    ecSlug: picked?.ecSlug || null,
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

// A student who said they have no idea everywhere the quiz lets them: "I honestly have
// no idea", no goal, and "Not sure" on every other question that offers it. They get
// entry-level ECs that are open to everyone, ideally with no application (founder, Nov 20).
const notSure = (v) => v == null || v === "unsure" || (Array.isArray(v) && v.every((x) => x === "not_sure"));
export const isUnsure = (answers = {}) =>
  answers.certainty === "none" &&
  !textOf(answers.goal_text) &&
  notSure(answers.hs_goal) &&
  notSure(answers.competition) &&
  notSure(answers.join_create) &&
  notSure(answers.adp_deepen);

// `remix` is the student's last Remix choice (REMIX_PREFERENCES in ecScoring.js): it
// leans every pick that way and stays with the roadmap through later rebuilds.
export function buildPlan(answers, { pace = "steady", avoid = [], remix = null } = {}) {
  const tags = answersToTags(answers);
  return {
    pace: remix === "get_ahead" ? "ahead" : pace,
    laneWeights: laneWeightsFor(answers, tags),
    goal: resolveGoal(answers, tags),
    preferTypes: [...new Set([...tags.experienceTypes, ...tags.aiExperienceTypes])],
    avoid,
    unsure: isUnsure(answers),
    remix,
  };
}

// ---- Year rules ----
// Suggested items per year, including the goal in its own year. Never more than 3, and
// 12th is lighter. Nothing here limits what a student adds or moves themselves.
const QUOTAS = {
  focused: { 9: 2, 10: 3, 11: 3, 12: 2 },
  exploring: { 9: 3, 10: 3, 11: 2, 12: 2 },
};
const MAX_PER_YEAR = { 9: 3, 10: 3, 11: 3, 12: 2 };

function quotaFor(year, { explorer, goalYear, firstYear, reserved }) {
  const r = reserved[year] || {};
  const kept = (r.ecs || 0) + (r.steps || 0);
  const goalHere = year === goalYear ? 1 : 0;
  // After the goal: a lighter year that builds on it.
  let n = year > goalYear ? (year === 12 ? 1 : 2) : (explorer ? QUOTAS.exploring : QUOTAS.focused)[year] - goalHere;
  n = Math.min(n - kept, MAX_PER_YEAR[year] - kept - goalHere);
  // The first year always has at least one EC.
  if (year === firstYear && kept === 0) n = Math.max(n, 1);
  return Math.max(0, n);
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

// ---- Choosing ECs ----
// Which stages suit a year, by how far it is from the goal. Earlier means simpler.
function stageWindow(distance, canBeSelective) {
  const top = canBeSelective ? 4 : 3;
  if (distance <= 0) return [Math.min(3, top), top];
  if (distance === 1) return [2, top];
  if (distance === 2) return [1, Math.min(3, top)];
  return [0, 2];
}

// How directly an EC leads to the goal: its stored subfields count more than its
// experience type, which fits almost anything.
function goalFit(e, goal) {
  const related = goal.relatedTags;
  if (!related.length) return 0;
  const s = e.signals;
  return Math.min(s.subfields.filter((x) => related.includes(x)).length, 2) * 2 + (s.types.some((t) => related.includes(t)) ? 1.5 : 0);
}

// Two ECs that would feel like the same thing in one year: the same organization, the
// same kind of experience in the same field, or (for unsure students) the same field.
function clashes(e, others, unsure) {
  const s = e.signals;
  return others.some((o) => {
    const t = o.signals;
    if (!t) return false;
    if (e.organization && o.organization === e.organization) return true;
    const sameField = s.fields.some((f) => t.fields.includes(f));
    if (unsure) return sameField;
    return sameField && s.types[0] === t.types[0];
  });
}

function pickEcs(count, year, ctx) {
  if (count <= 0) return [];
  const { plan, tags, used, chosen, years, goalYear, scoring } = ctx;
  const experienced = tags.experienceLevel === "established" || tags.experienceLevel === "substantial";
  // Selective work never comes before preparation.
  const canBeSelective = year > years[0] || experienced;
  const allowSignature = year > goalYear;
  const unsureTop = year >= 11 ? 2 : 1;
  // Get me ahead treats each year as one step closer to the goal: more advanced work,
  // earlier. The first year stays an accessible start unless they already have experience.
  const leanAhead = plan.pace === "ahead" && (year > years[0] || experienced);
  const distance = goalYear - year - (leanAhead ? 1 : 0);
  const [low, high] = plan.unsure ? [0, unsureTop] : stageWindow(distance, canBeSelective);
  const beginnerStart = year === years[0] && tags.experienceLevel === "beginner";
  const later = chosen.filter((c) => c.year > year);
  const organizations = new Set(chosen.map((c) => c.item.organization).filter(Boolean));
  const fieldsOnMap = new Set(chosen.flatMap((c) => c.item.signals.fields));
  // Focused students get at most one general program (like a university summer course)
  // on the whole map: their field comes first.
  const isGeneral = (e) => tags.focused && e.signals.general && !e.signals.quizFields.some((f) => scoring.fields.includes(f));
  let generalTaken = chosen.some((c) => isGeneral(c.item));

  const scored = ecCatalog()
    .filter((e) => !used.has(e.id) && yearFits(e, year) && relevant(e, scoring))
    .filter((e) => allowSignature || e.stage !== "SIGNATURE")
    .filter((e) => canBeSelective || e.stage !== "SELECTIVE")
    .filter((e) => !plan.unsure || (e.signals.open && (STAGE_RANK[e.stage] ?? 9) <= unsureTop))
    .map((e) => {
      const r = rankEc(e, scoring);
      if (!r) return null;
      let score = r.score + goalFit(e, plan.goal) * 3 + plan.laneWeights[e.lane];
      if (plan.unsure) score += (e.signals.noApplication ? 4 : 0) + (e.signals.general ? 1 : 0);
      if (plan.remix && (plan.remix !== "get_ahead" || leanAhead)) score += remixFit(e, plan.remix, scoring.constraints) * REMIX_WEIGHT;
      // Explorers see a spread of fields.
      if (tags.explorer && !plan.unsure && !e.signals.fields.some((f) => fieldsOnMap.has(f))) score += 1.5;
      if (later.some((c) => c.item.lane === e.lane)) score += 1;
      if (organizations.has(e.organization)) score -= 3;
      return { e, score, rank: STAGE_RANK[e.stage] ?? 1 };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.e.name.localeCompare(b.e.name));

  const inWindow = scored.filter((x) => x.rank >= low && x.rank <= high && (!beginnerStart || x.rank <= 1));
  // A beginner's first year stays accessible even when the window holds nothing for them.
  const accessible = beginnerStart ? scored.filter((x) => x.rank <= 1 && !inWindow.includes(x)) : [];
  const ordered = [...inWindow, ...accessible, ...scored.filter((x) => !inWindow.includes(x) && !accessible.includes(x))];
  // A general program only fills a spot nothing in their field can.
  const pool = [...ordered.filter((x) => !isGeneral(x.e)), ...ordered.filter((x) => isGeneral(x.e))];
  const sameYear = chosen.filter((c) => c.year === year).map((c) => c.item);

  // First keep each year varied; then, except for unsure students, fill what's left.
  const picked = [];
  for (const varied of plan.unsure ? [true] : [true, false]) {
    for (const x of pool) {
      if (picked.length === count) break;
      if (picked.includes(x)) continue;
      if (isGeneral(x.e) && (generalTaken || varied)) continue;
      if (varied && clashes(x.e, [...sameYear, ...picked.map((p) => p.e)], plan.unsure)) continue;
      picked.push(x);
      if (isGeneral(x.e)) generalTaken = true;
    }
  }
  picked.forEach((x) => used.add(x.e.id));
  return picked.map((x) => ({ item: x.e, year, score: x.score }));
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
    // A goal that is a real program links to that EC's page.
    ecSlug: goal.ecSlug || null,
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
// The pages load the EC catalog before building (loadEcCatalog in ecCatalog.js).
export function buildRoadmap(plan, { answers, tags, constraints, reserved = {} }) {
  const years = visibleYears(answers.grade);
  const goalYear = placeGoal(plan.goal, years, plan.pace);
  // A goal that is a real program is never also a separate item.
  const goalEc = plan.goal.ecSlug ? ecCatalog().find((e) => e.slug === plan.goal.ecSlug) : null;
  const used = new Set([...plan.avoid, ...(goalEc ? [goalEc.id] : [])]);
  const chosen = [];
  const ctx = { plan, tags, used, chosen, years, goalYear, scoring: scoringContext(tags, studentFields(answers), constraints) };

  // Backward from the goal, then the years after it.
  const before = years.filter((y) => y <= goalYear).reverse();
  const after = years.filter((y) => y > goalYear);
  for (const year of [...before, ...after]) {
    const count = quotaFor(year, { explorer: tags.explorer || plan.unsure, goalYear, firstYear: years[0], reserved });
    chosen.push(...pickEcs(count, year, ctx));
  }

  const sorted = [...chosen].sort((a, b) => a.year - b.year || STAGE_RANK[a.item.stage] - STAGE_RANK[b.item.stage]);
  const items = sorted.map(({ item, score }) => nodeFields({ ...item, _fit: score }));
  const goal = goalNode(plan.goal);
  const nodes = [...items, goal].map((n, order) => ({ ...n, order }));
  const placements = { goal: goalYear };
  sorted.forEach(({ item, year }) => (placements[item.id] = year));

  return {
    version: 3,
    nodes,
    edges: edgesFor(nodes, placements),
    placements,
    plan,
    goal: { id: plan.goal.id, title: plan.goal.title, signature: plan.goal.signature },
    branches: [],
    connections: [],
    pairings: [],
    tags,
    constraints,
    direction: deriveDirection(tags),
    whyThisOrder: generateWhyOrder(tags, { nodes, goal: plan.goal, unsure: plan.unsure }),
    getAhead: plan.pace === "ahead",
    generatedAt: new Date().toISOString(),
  };
}

// `exclude` keeps items out of the running and `reserved` holds their spots in a year:
// "Keep my edits" uses both for what the student kept or removed.
// `remix` leans the picks toward a Remix choice; the student's saved answers stay as they are.
export function generateRoadmap(answers, overrides = {}, { exclude, reserved, pace, remix = null } = {}) {
  const input = remixInputs(answers, remix, overrides);
  const plan = buildPlan(input.answers, { pace, avoid: [...(exclude || [])], remix });
  return buildRoadmap(plan, {
    answers: input.answers,
    tags: answersToTags(input.answers),
    constraints: parseConstraints(input.answers, input.overrides),
    reserved,
  });
}

export function remixRoadmap(answers, currentRoadmap, remixPreference, overrides = {}) {
  return generateRoadmap(answers, overrides, { remix: remixPreference });
}
