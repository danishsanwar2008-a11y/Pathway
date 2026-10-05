import React from "react";
import { motion } from "framer-motion";
import { Lock, Globe, Users, User, Clock, DollarSign, Sparkles } from "lucide-react";
import { STAGE_ACTIONS } from "@/lib/experienceLibrary";
import { formatCost, formatHours } from "@/lib/explanationGenerator";

const STAGE_COLORS = {
  EXPLORE: "text-emerald-700 bg-emerald-50 border-emerald-200",
  FOUNDATION: "text-sky-700 bg-sky-50 border-sky-200",
  DEVELOPMENT: "text-indigo-700 bg-indigo-50 border-indigo-200",
  REAL_WORLD: "text-amber-700 bg-amber-50 border-amber-200",
  SELECTIVE: "text-accent bg-accent/10 border-accent/40",
  SIGNATURE: "text-foreground bg-accent/15 border-accent/40",
};

export default function RoadmapNode({ node, index, stepLabel, onSelect, isActive, inPath, isPathStart }) {
  const isSignature = node.stage === "SIGNATURE";
  const isSelective = node.stage === "SELECTIVE";
  const dark = isSignature;
  const stageColor = dark
    ? "text-background bg-background/10 border-background/20"
    : STAGE_COLORS[node.stage] || "text-muted-foreground bg-secondary border-border";
  const muted = dark ? "text-background/60" : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.35 + index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      onClick={() => onSelect(node)}
      className={`relative cursor-pointer group rounded-2xl border p-5 transition-all duration-300 ${
        dark
          ? "bg-foreground text-background border-foreground shadow-xl shadow-foreground/20"
          : "bg-card border-border hover:border-foreground/30 hover:shadow-lg hover:shadow-foreground/5"
      } ${!dark && isSelective ? "border-accent/60 ring-1 ring-accent/25" : ""} ${
        isActive ? "ring-2 ring-accent/60" : inPath ? "ring-2 ring-accent/40" : ""
      }`}
    >
      {isPathStart && (
        <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wider shadow-sm">
          You are here
        </div>
      )}

      {/* Stage label */}
      <div className="flex items-center justify-between mb-3 gap-2">
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${stageColor}`}>
          {dark ? "Create something of your own" : STAGE_ACTIONS[node.stage]}
        </span>
        <span className={`text-[10px] uppercase tracking-wider ${muted}`}>{stepLabel}</span>
      </div>

      {/* Name */}
      <h3 className="font-display text-lg font-semibold leading-snug mb-2 text-balance">{node.name}</h3>

      {/* Purpose */}
      <p className={`text-sm leading-relaxed mb-4 line-clamp-2 ${dark ? "text-background/70" : "text-muted-foreground"}`}>
        {node.purpose}
      </p>

      {/* Meta row */}
      <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs ${muted}`}>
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

      {isSelective && !dark && (
        <div className="mt-3 pt-3 border-t border-accent/25 flex items-center gap-1.5 text-xs text-accent">
          <Lock size={12} />
          <span className="font-medium">Application required · Your paths converge here</span>
        </div>
      )}

      {/* CTA hint */}
      <div
        className={`mt-3 flex items-center gap-1.5 text-xs font-medium transition-colors ${
          dark ? "text-background/70 group-hover:text-background" : "text-foreground/60 group-hover:text-foreground"
        }`}
      >
        <Sparkles size={12} />
        <span>View details</span>
      </div>
    </motion.div>
  );
}