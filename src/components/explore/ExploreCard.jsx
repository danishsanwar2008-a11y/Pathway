import React from "react";
import { motion } from "framer-motion";
import { Eye, Plus, Check, Sparkles, ArrowRightLeft } from "lucide-react";
import { formatCost } from "@/lib/explanationGenerator";

export default function ExploreCard({ exp, fieldLabel, levelLabel, fitReason, added, onView, onAdd, index = 0, swapMode = false }) {
  const format = exp.onlineAvailable ? (exp.travelRequired === "none" ? "Online" : "Hybrid") : "In person";
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.4 }}
      className="rounded-2xl border border-border bg-card p-5 flex flex-col hover:border-foreground/30 hover:shadow-lg hover:shadow-foreground/5 transition-all"
    >
      <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
          {fieldLabel}
        </span>
        {exp.subCategory && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-border text-muted-foreground">
            {exp.subCategory}
          </span>
        )}
        {levelLabel && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-accent/40 text-accent">
            {levelLabel}
          </span>
        )}
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug mb-1.5 text-balance">{exp.name}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3">{exp.description}</p>

      <div className={`grid ${exp.weeklyHours ? "grid-cols-3" : "grid-cols-2"} gap-2 text-xs mb-3`}>
        {exp.weeklyHours && <Meta label="Time" value={`${exp.weeklyHours.min}–${exp.weeklyHours.max} hrs/wk`} />}
        <Meta label="Cost" value={formatCost(exp.cost)} />
        <Meta label="Format" value={format} />
      </div>

      <div className="flex items-start gap-1.5 text-xs text-foreground/80 bg-secondary/60 rounded-xl p-2.5 mb-4">
        <Sparkles size={13} className="text-accent mt-0.5 flex-shrink-0" />
        <span className="leading-relaxed">{fitReason}</span>
      </div>

      <div className="mt-auto flex gap-2">
        <button
          onClick={onView}
          className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-full border border-border hover:border-foreground/40 transition-all"
        >
          <Eye size={14} /> View Details
        </button>
        <button
          onClick={onAdd}
          disabled={added}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-full transition-all ${
            added
              ? "bg-secondary text-muted-foreground cursor-default"
              : "bg-foreground text-background hover:bg-foreground/90"
          }`}
        >
          {added ? (
            <>
              <Check size={14} /> On your roadmap
            </>
          ) : swapMode ? (
            <>
              <ArrowRightLeft size={14} /> Swap into my roadmap
            </>
          ) : (
            <>
              <Plus size={14} /> Add to Roadmap
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded-lg bg-secondary/50 px-2.5 py-1.5 min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-medium text-foreground truncate">{value}</div>
    </div>
  );
}