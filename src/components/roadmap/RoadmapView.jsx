import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import RoadmapNode from "./RoadmapNode";
import { STAGE_LABELS } from "@/lib/experienceLibrary";

export default function RoadmapView({ nodes, onSelectNode, activeNodeId }) {
  return (
    <div>
      {/* Desktop: horizontal flow */}
      <div className="hidden lg:block">
        <div className="relative overflow-x-auto scrollbar-hide pb-4">
          <div className="flex items-stretch gap-0 min-w-max px-2">
            {nodes.map((node, i) => (
              <React.Fragment key={node.id}>
                <div className="w-72 flex-shrink-0">
                  <RoadmapNode
                    node={node}
                    index={i}
                    onSelect={onSelectNode}
                    isActive={activeNodeId === node.id}
                  />
                </div>
                {i < nodes.length - 1 && (
                  <div className="flex items-center justify-center w-16 flex-shrink-0">
                    <motion.svg
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.15 + 0.3 }}
                      width="64"
                      height="24"
                      viewBox="0 0 64 24"
                      fill="none"
                    >
                      <motion.path
                        d="M2 12 H 58"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        className="text-border"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: i * 0.15 + 0.4, duration: 0.5 }}
                      />
                      <path d="M54 8 L60 12 L54 16" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-border" />
                    </motion.svg>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile: vertical flow */}
      <div className="lg:hidden">
        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-4">
            {nodes.map((node, i) => (
              <div key={node.id} className="relative pl-16">
                {/* dot */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.15 + 0.2 }}
                  className="absolute left-4 top-6 w-5 h-5 rounded-full bg-foreground border-4 border-background z-10"
                />
                <RoadmapNode
                  node={node}
                  index={i}
                  onSelect={onSelectNode}
                  isActive={activeNodeId === node.id}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}