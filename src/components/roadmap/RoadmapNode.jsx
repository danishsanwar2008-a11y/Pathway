import React from "react";
import { motion } from "framer-motion";
import { Lock, Globe, Users, User, Clock, DollarSign, Sparkles } from "lucide-react";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { formatCost, formatHours } from "@/lib/explanationGenerator";

const STAGE_COLORS = {
  EXPLORE: "text-emerald-700 bg-emerald-50 border-emerald-200",
  FOUNDATION: "text-sky-700 bg-sky-50 border-sky-200",
  DEVELOPMENT: "text-indigo-700 bg-indigo-50 border-indigo-200",
  REAL_WORLD: "text-amber-700 bg-amber-50 border-amber-200",
  SELECTIVE: "text-rose-700 bg-rose-50 border-rose-200",
  SIGNATURE: "text-foreground bg-accent/15 border-accent/40",
};

export default function RoadmapNode({ node, index, onSelect, isActive, isLast, stepLabel }) {
  const stageColor = STAGE_COLORS[node.stage] || "text-muted-foreground bg-secondary border-border";
  const isSelective = node.stage === "SELECTIVE";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.15, duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      onClick={() => onSelect(node)}
      className={`relative cursor-pointer group rounded-2xl border bg-card p-5 transition-all duration-300 ${
        isActive ? "border-foreground shadow-xl shadow-foreground/10" : "border-border hover:border-foreground/30 hover:shadow-lg"
      } ${isSelective ? "ring-1 ring-rose-200" : ""}`}
    >
      {/* Stage label */}
      <div className="flex items-center justify-between mb-3">
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${stageColor}`}>
          {STAGE_LABELS[node.stage]}
        </span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
          {stepLabel || `Step ${index + 1}`}
        </span>
      </div>

      {/* Name */}
      <h3 className="font-display text-lg font-semibold leading-snug mb-2 text-balance">
        {node.name}
      </h3>

      {/* Purpose */}
      <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
        {node.purpose}
      </p>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock size={12} /> {formatHours(node.weeklyHours)}
        </span>
        <span className="inline-flex items-center gap-1">
          <DollarSign size={12} /> {formatCost(node.cost)}
        </span>
        {node.onlineAvailable && (
          <span className="inline-flex items-center gap-1">
            <Globe size={12} /> Online
          </span>
        )}
        {node.individual ? <User size={12} /> : <Users size={12} />}
      </div>

      {isSelective && (
        <div className="mt-3 pt-3 border-t border-rose-100 flex items-center gap-1.5 text-xs text-rose-700">
          <Lock size={12} />
          <span className="font-medium">Application required · Build experience first</span>
        </div>
      )}

      {/* CTA hint */}
      <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-foreground/70 group-hover:text-foreground transition-colors">
        <Sparkles size={12} />
        <span>View details</span>
      </div>
    </motion.div>
  );
}