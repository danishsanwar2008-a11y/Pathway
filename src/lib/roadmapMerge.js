// "Keep my edits": rebuild a roadmap without losing what the student did to it,
// after new quiz answers, a goal change, a constraint change, or a remix. Touched items
// stay as they are; only untouched items are rebuilt. Items the student removed stay
// removed. The goal always follows the student's current goal.
import { answersToTags, getItemById, nodeFields, parseConstraints, remixInputs } from "./recommendationEngine";
import { buildPlan, generateRoadmap } from "./roadmapBuilder";
import { generateWhyOrder } from "./explanationGenerator";
import { edgesFor } from "./roadmapEdges";
import { STAGE_RANK, visibleYears, yearOf } from "./roadmapYears";

// Roadmaps saved before edits were recorded lock every year after a hand edit, so
// there's no telling what the student changed. Treat all of their items as touched.
const isUntrackedEdit = (roadmap) => !roadmap.edits && Object.keys(roadmap.placements || {}).length > 0 && !roadmap.version;

const nonEmptyKeys = (map = {}) =>
  Object.keys(map).filter((id) => (Array.isArray(map[id]) ? map[id].length > 0 : !!map[id]));

// Everything the student touched: added, swapped in, moved, started or done,
// rated, or with a ticked first step.
export function touchedIds(roadmap) {
  if (isUntrackedEdit(roadmap)) return new Set(roadmap.nodes.map((n) => n.id));
  return new Set([
    ...(roadmap.edits?.touched || []),
    ...nonEmptyKeys(roadmap.status),
    ...nonEmptyKeys(roadmap.ratings),
    ...nonEmptyKeys(roadmap.prereqDone),
  ]);
}

// A constraint set on the roadmap stays until the student changes the quiz answer
// behind it. The newer answer then wins.
export function carryConstraints(overrides = {}, oldAnswers = {}, newAnswers = {}) {
  const answerFor = { budget: "budget", weekly_hours: "weekly_hours", travel: "travel", online: "travel" };
  return Object.fromEntries(
    Object.entries(overrides).filter(([key]) => answerFor[key] && oldAnswers[answerFor[key]] === newAnswers[answerFor[key]])
  );
}

const clampYear = (year, years) => Math.min(years[years.length - 1], Math.max(years[0], year));

const sameEngineInputs = (oldAnswers, newAnswers, oldOverrides, newOverrides) =>
  JSON.stringify(answersToTags(oldAnswers)) === JSON.stringify(answersToTags(newAnswers)) &&
  JSON.stringify(buildPlan(oldAnswers)) === JSON.stringify(buildPlan(newAnswers)) &&
  JSON.stringify(parseConstraints(oldAnswers, oldOverrides)) === JSON.stringify(parseConstraints(newAnswers, newOverrides));

// What the student's items take up in each year, so the rebuild leaves room for them.
function reservedByYear(kept, placements) {
  const reserved = {};
  for (const node of kept) {
    const year = placements[node.id];
    reserved[year] ||= { steps: 0, ecs: 0 };
    reserved[year][node.kind === "path_step" ? "steps" : "ecs"] += 1;
  }
  return reserved;
}

export function rebuildKeepingEdits({
  roadmap,
  oldAnswers,
  newAnswers,
  oldOverrides = {},
  newOverrides = {},
  getAhead = !!roadmap.getAhead,
  preferCurrentItems = true,
  force = false,
}) {
  // Nothing the engine reads has changed (for example, only a text box did).
  if (!force && getAhead === !!roadmap.getAhead && sameEngineInputs(oldAnswers, newAnswers, oldOverrides, newOverrides)) return roadmap;

  const oldYears = visibleYears(oldAnswers.grade);
  const years = visibleYears(newAnswers.grade);
  const touched = touchedIds(roadmap);
  const removed = (roadmap.edits?.removed || []).filter((id) => id !== "goal");
  const oldGoal = roadmap.nodes.find((n) => n.kind === "goal");
  const items = roadmap.nodes.filter((n) => n.kind !== "goal");
  // Older saved items pick up their first steps and kind from the library.
  const kept = items.filter((n) => touched.has(n.id)).map((n) => refreshed(n));
  const untouched = items.filter((n) => !touched.has(n.id));
  const wasUntouched = new Set(untouched.map((n) => n.id));

  const placements = {};
  const oldYearOf = (node) => clampYear(yearOf(node, roadmap, oldYears), years);
  kept.forEach((n) => (placements[n.id] = oldYearOf(n)));

  const fresh = generateRoadmap(newAnswers, newOverrides, {
    exclude: new Set([...kept.map((n) => n.id), ...removed]),
    reserved: reservedByYear(kept, placements),
    pace: getAhead ? "ahead" : "steady",
  });
  const freshGoal = fresh.nodes.find((n) => n.kind === "goal");
  const freshItems = fresh.nodes.filter((n) => n.kind !== "goal");

  // Rebuild to the size a fresh roadmap would be, less what the student removed, but
  // never fewer than the untouched items being replaced. Nothing is rebuilt if they
  // touched everything. Items that still fit go first, unless this is a remix, where
  // change is the point.
  const slots = untouched.length && Math.max(untouched.length, freshItems.length - removed.length);
  const currentFirst = (a, b) => (preferCurrentItems ? wasUntouched.has(b.id) - wasUntouched.has(a.id) : 0);
  const rebuilt = [...freshItems].sort((a, b) => currentFirst(a, b) || (b.fitScore || 0) - (a.fitScore || 0)).slice(0, slots);
  rebuilt.forEach((n) => (placements[n.id] = fresh.placements[n.id]));

  // A goal the student moved keeps its year, unless the goal itself has changed.
  const sameGoal = !!oldGoal && oldGoal.goalId === freshGoal.goalId && oldGoal.name === freshGoal.name;
  const goalMoved = sameGoal && touched.has("goal") && (roadmap.edits?.touched || []).includes("goal");
  placements.goal = goalMoved ? oldYearOf(oldGoal) : fresh.placements.goal;

  const sortedItems = [...kept, ...rebuilt].sort(
    (a, b) => placements[a.id] - placements[b.id] || STAGE_RANK[a.stage] - STAGE_RANK[b.stage]
  );
  const nodes = [...sortedItems, freshGoal].map((n, order) => ({ ...n, order }));

  const withoutGoal = ({ goal: _goal, ...rest } = {}) => rest;
  const keepGoalProgress = (map = {}) => (sameGoal ? map : withoutGoal(map));
  const onMap = new Set(nodes.map((n) => n.id));

  return {
    ...fresh,
    nodes,
    edges: edgesFor(nodes, placements),
    pairings: fresh.pairings.filter((p) => p.ids.every((id) => onMap.has(id))),
    whyThisOrder: generateWhyOrder(fresh.tags, { nodes, goal: fresh.goal }),
    placements,
    status: keepGoalProgress(roadmap.status),
    ratings: keepGoalProgress(roadmap.ratings),
    prereqDone: keepGoalProgress(roadmap.prereqDone),
    getAhead,
    edits: {
      touched: (isUntrackedEdit(roadmap) ? [...touched] : roadmap.edits?.touched || []).filter((id) => id !== "goal" || goalMoved),
      removed,
    },
  };
}

// A saved item, with the latest first steps and kind from the library.
function refreshed(node) {
  const item = getItemById(node.id);
  if (!item) return node;
  return { ...nodeFields(item), fitScore: node.fitScore, order: node.order };
}

export function remixKeepingEdits({ roadmap, answers, preference, overrides = {} }) {
  const remix = remixInputs(answers, preference, overrides);
  return rebuildKeepingEdits({
    roadmap,
    oldAnswers: answers,
    newAnswers: remix.answers,
    oldOverrides: overrides,
    newOverrides: remix.overrides,
    getAhead: preference === "get_ahead",
    preferCurrentItems: false,
    force: true,
  });
}

// Roadmaps saved before path steps and goals existed get both, keeping the student's work.
export function upgradeRoadmap(roadmap, answers, overrides = {}) {
  if (!roadmap || roadmap.version === 2) return roadmap;
  return rebuildKeepingEdits({ roadmap, oldAnswers: answers, newAnswers: answers, oldOverrides: overrides, newOverrides: overrides, force: true });
}
