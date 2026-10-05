import React from "react";
import { RotateCcw } from "lucide-react";

// Combinable filter bar: one active choice per group, AND across groups.
export default function ExploreFilters({ groups, filters, onChange, onClear }) {
  const anyActive = Object.values(filters).some(Boolean);
  return (
    <div className="rounded-2xl border border-border bg-card p-5 mb-8">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Filter experiences
        </span>
        {anyActive && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw size={12} /> Clear all
          </button>
        )}
      </div>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.key} className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground w-32 flex-shrink-0">
              {g.label}
            </span>
            {g.options.map(([value, label]) => {
              const active = filters[g.key] === value;
              return (
                <button
                  key={value}
                  onClick={() => onChange(g.key, value)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    active
                      ? "bg-foreground text-background border-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}