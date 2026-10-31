// The arrows on the roadmap, as { from, to } between item ids. They're worked out
// from the items and their years, so they stay right after any edit. An item points
// at what it leads to, then the next item in its lane, and everything before the goal
// ends up converging on it.
export function edgesFor(nodes = [], placements = {}) {
  const yearOf = (n) => placements[n.id] ?? 0;
  const goal = nodes.find((n) => n.kind === "goal");
  const goalYear = goal ? yearOf(goal) : Infinity;
  const items = nodes.filter((n) => n.kind !== "goal");
  const incoming = new Map();
  const edges = [];
  const link = (from, to) => {
    edges.push({ from, to });
    incoming.set(to, (incoming.get(to) || 0) + 1);
  };
  const nearest = (list) => [...list].sort((a, b) => yearOf(a) - yearOf(b))[0];

  for (const node of items) {
    const year = yearOf(node);
    if (goal && year === goalYear) {
      link(node.id, goal.id);
      continue;
    }
    const later = items.filter((m) => yearOf(m) > year && (year >= goalYear || yearOf(m) <= goalYear));
    const leadsTo = nearest(later.filter((m) => (node.leadsTo || []).includes(m.id)));
    const sameLane = nearest(later.filter((m) => m.lane === node.lane));
    const nextYearMoves = later
      .filter((m) => yearOf(m) === Math.min(...later.map(yearOf)))
      .sort((a, b) => (incoming.get(a.id) || 0) - (incoming.get(b.id) || 0));

    const target = leadsTo || sameLane;
    if (target) link(node.id, target.id);
    else if (goal && year <= goalYear) {
      if (goalYear === year + 1 || later.length === 0) link(node.id, goal.id);
      else link(node.id, nextYearMoves[0].id);
    } else if (nextYearMoves[0]) link(node.id, nextYearMoves[0].id);
  }

  // Anything right after the goal grows out of it.
  if (goal) {
    const after = items.filter((m) => yearOf(m) > goalYear);
    const firstAfter = Math.min(...after.map(yearOf));
    after.filter((m) => yearOf(m) === firstAfter).forEach((m) => link(goal.id, m.id));
  }
  return edges;
}
