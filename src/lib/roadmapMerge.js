// "Keep my edits": rebuild a roadmap without losing what the student did to it,
// after new quiz answers, a constraint change, or a remix. Touched items stay as
// they are; only untouched items are rebuilt. Items the student removed stay removed.
import { answersToTags, generateRoadmap, parseConstraints, remixInputs } from "./recommendationEngine";
import { generateWhyOrder } from "./explanationGenerator";
import { STAGE_RANK, visibleYears, yearOf } from "./roadmapYears";

// Roadmaps saved before edits were recorded lock every year after a hand edit, so
// there's no telling what the student changed. Treat all of their items as touched.
const isUntrackedEdit = (roadmap) => !roadmap.edits && Object.keys(roadmap.placements || {}).length > 0;

const nonEmptyKeys = (map = {}) =>
  Object.keys(map).filter((id) => (Array.isArray(map[id]) ? map[id].length > 0 : !!map[id]));

// Everything the student touched: added, swapped in, moved, started or done,
// rated, or with a ticked prerequisite.
export function touchedIds(roadmap) {
  if (isUntrackedEdit(roadmap)) return new Set(roadmap.nodes.map((n) => n.id));
  return new Set([
    ...(roadmap.edits?.touched || []),
    ...nonEmptyKeys(roadmap.status),
    ...nonEmptyKeys(roadmap.ratings),
    ...nonEmptyKeys(roadmap.prereqChecks),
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
  JSON.stringify(parseConstraints(oldAnswers, oldOverrides)) === JSON.stringify(parseConstraints(newAnswers, newOverrides));

export function rebuildKeepingEdits({
  roadmap,
  oldAnswers,
  newAnswers,
  oldOverrides = {},
  newOverrides = {},
  getAhead = roadmap.getAhead,
  preferCurrentItems = true,
}) {
  // Nothing the engine reads has changed (for example, only a text box did).
  if (sameEngineInputs(oldAnswers, newAnswers, oldOverrides, newOverrides)) return roadmap;

  const oldYears = visibleYears(oldAnswers.grade);
  const years = visibleYears(newAnswers.grade);
  const touched = touchedIds(roadmap);
  const removed = roadmap.edits?.removed || [];
  const kept = roadmap.nodes.filter((n) => touched.has(n.id));
  const untouched = roadmap.nodes.filter((n) => !touched.has(n.id));
  const wasUntouched = new Set(untouched.map((n) => n.id));

  const fresh = generateRoadmap(newAnswers, newOverrides, { exclude: new Set([...kept.map((n) => n.id), ...removed]) });

  // Rebuild to the size a fresh roadmap would be, less what the student removed,
  // but never fewer than the untouched items being replaced (so what they added
  // doesn't crowd anything out). If they touched everything, nothing is rebuilt.
  // Items that still fit go first, unless this is a remix, where change is the point.
  const slots = untouched.length && Math.max(untouched.length, fresh.nodes.length - kept.length - removed.length);
  const currentFirst = (a, b) => (preferCurrentItems ? wasUntouched.has(b.id) - wasUntouched.has(a.id) : 0);
  const rebuilt = [...fresh.nodes]
    .sort((a, b) => currentFirst(a, b) || (b.fitScore || 0) - (a.fitScore || 0))
    .slice(0, slots);

  const placements = {};
  const yearInOldRoadmap = (node) => clampYear(yearOf(node, roadmap, oldYears), years);
  kept.forEach((n) => (placements[n.id] = yearInOldRoadmap(n)));

  // Same grade: items that stayed keep their year, and new items take the years
  // that opened up, earliest stages first. New grade, or newly "Get me ahead": let
  // the default spread place them, since that's what pulls them earlier.
  const justGotAhead = getAhead && !roadmap.getAhead;
  if (years.join() === oldYears.join() && !justGotAhead) {
    const stayed = new Set(rebuilt.filter((n) => wasUntouched.has(n.id)).map((n) => n.id));
    untouched.filter((n) => stayed.has(n.id)).forEach((n) => (placements[n.id] = yearInOldRoadmap(n)));
    const openYears = untouched.filter((n) => !stayed.has(n.id)).map(yearInOldRoadmap).sort((a, b) => a - b);
    rebuilt
      .filter((n) => !stayed.has(n.id))
      .sort((a, b) => STAGE_RANK[a.stage] - STAGE_RANK[b.stage])
      .forEach((n, i) => {
        if (openYears[i]) placements[n.id] = openYears[i];
      });
  }

  const nodes = [...kept, ...rebuilt]
    .sort((a, b) => STAGE_RANK[a.stage] - STAGE_RANK[b.stage] || (b.fitScore || 0) - (a.fitScore || 0))
    .map((n, order) => ({ ...n, order }));

  const onMap = new Set(nodes.map((n) => n.id));
  const branches = fresh.branches
    .map((b) => ({ ...b, nodeIds: b.nodeIds.filter((id) => onMap.has(id)) }))
    .filter((b) => b.nodeIds.length > 0);
  for (const node of nodes.filter((n) => touched.has(n.id))) {
    const branch = branches.find((b) => b.id === node.branch);
    if (branch) branch.nodeIds.push(node.id);
    else node.branch = null;
  }

  return {
    ...fresh,
    nodes,
    branches,
    connections: fresh.connections.filter((c) => (c.from === "__direction" || onMap.has(c.from)) && onMap.has(c.to)),
    pairings: fresh.pairings.filter((p) => p.ids.every((id) => onMap.has(id))),
    whyThisOrder: generateWhyOrder(fresh.tags, { nodes }),
    placements,
    status: roadmap.status || {},
    ratings: roadmap.ratings || {},
    prereqChecks: roadmap.prereqChecks || {},
    getAhead,
    edits: {
      touched: isUntrackedEdit(roadmap) ? [...touched] : roadmap.edits?.touched || [],
      removed,
    },
  };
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
  });
}
