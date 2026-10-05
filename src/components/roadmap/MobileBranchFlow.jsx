import React from "react";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import RoadmapNode from "./RoadmapNode";
import DestinationCard from "./DestinationCard";

// Mobile layout for the branching map: direction banner, then each interest
// track as its own labeled vertical flow, converging into Selective/Signature.
export default function MobileBranchFlow({ nodes, branches, direction, onSelectNode, activeNodeId }) {
  const nodeMap = React.useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const convergence = nodes.filter((n) => n.stage === "SELECTIVE" || n.stage === "SIGNATURE");

  return (
    <div className="space-y-8">
      {/* Direction banner */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-foreground text-background shadow-md">
          <Compass size={18} className="text-accent flex-shrink-0" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-background/50">Your direction</div>
            <div className="font-display text-base font-semibold leading-tight">{direction}</div>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center -mt-2">
        Parallel paths to develop — every route builds toward bigger opportunities.
      </p>

      {branches.map((b, bi) => (
        <div key={b.id}>
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 py-1 rounded-full border border-border bg-card inline-block mb-3">
            {b.label}
          </div>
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
                      transition={{ delay: i * 0.15 + bi * 0.2 }}
                      className="absolute left-4 top-6 w-5 h-5 rounded-full bg-foreground border-4 border-background z-10"
                    />
                    <RoadmapNode
                      node={node}
                      index={bi * 2 + i}
                      stepLabel={`Step ${i + 1}`}
                      onSelect={onSelectNode}
                      isActive={activeNodeId === id}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      {convergence.length === 0 && (
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-accent px-3 py-1 rounded-full border border-accent/40 bg-accent/10 inline-block mb-3">
            Where branches meet
          </div>
          <DestinationCard />
        </div>
      )}

      {convergence.length > 0 && (
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-accent px-3 py-1 rounded-full border border-accent/40 bg-accent/10 inline-block mb-3">
            Where branches meet
          </div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-4">
              {convergence.map((node, i) => (
                <div key={node.id} className="relative pl-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.15 }}
                    className="absolute left-4 top-6 w-5 h-5 rounded-full bg-accent border-4 border-background z-10"
                  />
                  <RoadmapNode
                    node={node}
                    index={branches.length * 2 + i}
                    stepLabel={node.stage === "SELECTIVE" ? "Converging" : "Destination"}
                    onSelect={onSelectNode}
                    isActive={activeNodeId === node.id}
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