import React from "react";
import MindMapView from "./MindMapView";
import MobileBranchFlow from "./MobileBranchFlow";

const FALLBACK_BRANCH_LABELS = {
  engineering: "Build & Engineer",
  science: "Explore & Research",
  community: "Lead & Communicate",
  arts: "Creative & Design",
  business: "Business & Entrepreneurship",
  communication: "Lead & Communicate",
  general: "Explore & Discover",
};

export default function RoadmapView({ nodes, branches, direction, pairings, onSelectNode, activeNodeId }) {
  // New roadmaps carry explicit branches. Older saved roadmaps (pre-branching)
  // get a deterministic fallback: group nodes by category so the map still branches.
  const layout = React.useMemo(() => {
    if (branches && branches.length > 0) return branches;
    if (!nodes || nodes.length === 0) return [];
    const counts = {};
    nodes.forEach((n) => {
      counts[n.category] = (counts[n.category] || 0) + 1;
    });
    const top = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => ({ id: cat, label: FALLBACK_BRANCH_LABELS[cat] || cat, nodeIds: [] }));
    for (const n of nodes) {
      const group = top.find((g) => g.id === n.category);
      if (group) group.nodeIds.push(n.id);
      else if (top[0]) top[0].nodeIds.push(n.id);
    }
    return top.filter((g) => g.nodeIds.length > 0);
  }, [branches, nodes]);

  const firstNodeId = nodes?.[0]?.id;

  return (
    <div>
      {/* Desktop / tablet: branching mind-map with pan + zoom */}
      <div className="hidden md:block">
        <MindMapView
          nodes={nodes}
          branches={layout}
          pairings={pairings}
          direction={direction}
          onSelectNode={onSelectNode}
          activeNodeId={activeNodeId}
          firstNodeId={firstNodeId}
        />
      </div>

      {/* Mobile: branch-grouped vertical flow */}
      <div className="md:hidden">
        <MobileBranchFlow
          nodes={nodes}
          branches={layout}
          direction={direction}
          onSelectNode={onSelectNode}
          activeNodeId={activeNodeId}
          firstNodeId={firstNodeId}
        />
      </div>
    </div>
  );
}