import React from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BUDGET_OPTIONS = [
  { value: "free", label: "Free only" },
  { value: "low", label: "Up to $100" },
  { value: "moderate", label: "Up to $500" },
  { value: "high", label: "Up to $2,000" },
  { value: "unlimited", label: "No limit" },
];

const HOURS_OPTIONS = [
  { value: "1-2", label: "1–2 hrs" },
  { value: "3-5", label: "3–5 hrs" },
  { value: "6-10", label: "6–10 hrs" },
  { value: "10+", label: "10+ hrs" },
];

const TRAVEL_OPTIONS = [
  { value: "local", label: "Local" },
  { value: "nearby", label: "Nearby" },
  { value: "regional", label: "Regional" },
  { value: "anywhere", label: "Anywhere" },
  { value: "online", label: "Online" },
];

export default function ConstraintsBar({ constraints, onChange, onRebuild, rebuilding }) {
  return (
    <div className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <SlidersHorizontal size={15} className="text-muted-foreground" />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your filters</span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SelectControl
          label="Budget"
          value={constraints.budget}
          options={BUDGET_OPTIONS}
          onChange={(v) => onChange({ budget: v })}
        />
        <SelectControl
          label="Hours / week"
          value={constraints.weekly_hours}
          options={HOURS_OPTIONS}
          onChange={(v) => onChange({ weekly_hours: v })}
        />
        <SelectControl
          label="Travel"
          value={constraints.travel}
          options={TRAVEL_OPTIONS}
          onChange={(v) => onChange({ travel: v })}
        />
        <ToggleControl
          label="Online OK"
          value={constraints.online}
          onChange={(v) => onChange({ online: v })}
        />
      </div>
      <AnimatePresence>
        {rebuilding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 flex items-center gap-2 text-sm text-accent"
          >
            <RotateCcw size={14} className="animate-spin" />
            <span>Rebuilding your roadmap…</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SelectControl({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-border bg-background px-3 py-2.5 pr-8 text-sm font-medium text-foreground cursor-pointer hover:border-foreground/30 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" viewBox="0 0 20 20" fill="none">
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </label>
  );
}

function ToggleControl({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`w-full rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
          value
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-background text-muted-foreground hover:border-foreground/30"
        }`}
      >
        {value ? "Yes" : "No"}
      </button>
    </label>
  );
}