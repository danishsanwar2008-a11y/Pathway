import React from "react";
import { motion } from "framer-motion";
import { Compass, GitMerge } from "lucide-react";
import RoadmapNode from "./RoadmapNode";
import DestinationCard from "./DestinationCard";
import { BRANCH_PURPOSES, FALLBACK_BRANCH_PURPOSE } from "./branchMeta";

// Mobile layout: direction banner, each personalized path as its own labeled
// vertical flow, then a visible convergence junction into Selective/Signature.
// Tapping a node highlights its path and gently quiets the other paths.
export default function MobileBranchFlow({ nodes, branches, direction, onSelectNode, activeNodeId, firstNodeId }) {
  const nodeMap = React.useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const convergence = nodes.filter((n) => n.stage === "SELECTIVE" || n.stage === "SIGNATURE");

  const branchOf = React.useMemo(() => {
    const m = {};
    branches.forEach((b, bi) => b.nodeIds.forEach((id) => (m[id] = bi)));
    return m;
  }, [branches]);

  const focusBranch = activeNodeId != null ? branchOf[activeNodeId] ?? null : null;

  const highlightSet = React.useMemo(() => {
    if (!activeNodeId) return new Set();
    const s = new Set([activeNodeId]);
    const bi = branchOf[activeNodeId];
    if (bi != null) {
      const ids = branches[bi].nodeIds;
      const idx = ids.indexOf(activeNodeId);
      ids.slice(0, idx + 1).forEach((id) => s.add(id));
      if (idx < ids.length - 1) s.add(ids[idx + 1]);
    }
    convergence.forEach((n) => s.add(n.id));
    return s;
  }, [activeNodeId, branches, branchOf, convergence]);

  return (
    <div className="space-y-8">
      {/* Direction banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-center"
      >
        <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-foreground text-background shadow-md">
          <Compass size={18} className="text-accent flex-shrink-0" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-background/50">Your direction</div>
            <div className="font-display text-base font-semibold leading-tight">{direction}</div>
          </div>
        </div>
      </motion.div>

      <p className="text-xs text-muted-foreground text-center -mt-3">
        Parallel paths to develop — every route builds toward bigger opportunities.
      </p>

      {/* Personalized paths */}
      {branches.map((b, bi) => {
        const dimmed = focusBranch != null && bi !== focusBranch;
        return (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + bi * 0.12, duration: 0.45 }}
            className={`transition-opacity duration-300 ${dimmed ? "opacity-30" : "opacity-100"}`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-foreground px-3 py-1 rounded-full border border-border bg-card inline-block mb-1.5">
              {b.label}
            </div>
            <p className="text-[11px] text-muted-foreground leading-snug mb-3 px-1">
              {BRANCH_PURPOSES[b.label] || FALLBACK_BRANCH_PURPOSE}
            </p>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-4">
                {b.nodeIds.map((id, i) => {
                  const node = nodeMap[id];
                  if (!node) return null;
                  return (
                    <div key={id} className="relative pl-16">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.12 + bi * 0.15 }}
                        className={`absolute left-4 top-6 w-5 h-5 rounded-full border-4 border-background z-10 ${
                          activeNodeId === id ? "bg-foreground" : "bg-accent"
                        }`}
                      />
                      <RoadmapNode
                        node={node}
                        index={bi * 3 + i}
                        stepLabel={`Step ${i + 1}`}
                        onSelect={onSelectNode}
                        isActive={activeNodeId === id}
                        inPath={activeNodeId != null && highlightSet.has(id) && activeNodeId !== id}
                        isPathStart={id === firstNodeId}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Convergence junction */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="flex flex-col items-center gap-2"
      >
        <div className="w-3.5 h-3.5 rounded-full bg-accent ring-4 ring-accent/20" />
        <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-accent">
          <GitMerge size={11} /> Paths converge
        </div>
      </motion.div>

      {convergence.length === 0 ? (
        <DestinationCard />
      ) : (
        <div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-accent/50" />
            <div className="space-y-4">
              {convergence.map((node, i) => (
                <div key={node.id} className="relative pl-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + i * 0.15 }}
                    className="absolute left-4 top-6 w-5 h-5 rounded-full bg-foreground border-4 border-background z-10"
                  />
                  <RoadmapNode
                    node={node}
                    index={branches.length * 3 + i}
                    stepLabel={node.stage === "SELECTIVE" ? "Converging" : "Destination"}
                    onSelect={onSelectNode}
                    isActive={activeNodeId === node.id}
                    inPath={activeNodeId != null && highlightSet.has(node.id) && activeNodeId !== node.id}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}