import React from "react";
import { Plus, X, Activity } from "lucide-react";
import { CORE_QUESTIONS } from "@/lib/quizData";

const CATEGORY_OPTIONS = CORE_QUESTIONS.find((q) => q.id === "current_activities")?.options || [];
const catLabel = (v) => CATEGORY_OPTIONS.find((o) => o.value === v)?.label || v;
const newId = () => `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// Seed the organizer from the quiz: each selected category, with the name the
// student typed for it (13+ only).
export function seedActivities(answers) {
  const cats = (Array.isArray(answers?.current_activities) ? answers.current_activities : []).filter((c) => c !== "none");
  const names = answers?.activity_names || {};
  return cats.map((c) => ({ id: newId(), category: c, name: (names[c] || "").trim() }));
}

/**
 * "What you're already doing" — a small organizer that shows where the student
 * is today. Loaded from the quiz; students can add or remove activities.
 * Under 13: pick a category only (no free text).
 */
export default function DoingNowPanel({ activities, onChange, under13 }) {
  const [adding, setAdding] = React.useState(false);
  const [cat, setCat] = React.useState(CATEGORY_OPTIONS[0]?.value || "clubs");
  const [name, setName] = React.useState("");

  const add = () => {
    if (!under13 && !name.trim()) return;
    onChange([...activities, { id: newId(), category: cat, name: under13 ? "" : name.trim().slice(0, 80) }]);
    setName("");
    setAdding(false);
  };

  return (
    <aside className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-1">
        <Activity size={14} className="text-accent" />
        <h3 className="text-xs font-semibold uppercase tracking-wider">What you're already doing</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Where you are today.</p>

      {activities.length === 0 && !adding && (
        <p className="text-sm text-muted-foreground mb-3">Nothing yet — that's a fine place to start.</p>
      )}

      <ul className="space-y-2 mb-3">
        {activities.map((a) => (
          <li key={a.id} className="group flex items-start justify-between gap-2 rounded-xl bg-secondary/40 px-3 py-2">
            <div className="min-w-0">
              <div className="text-sm font-medium leading-snug truncate">{a.name || catLabel(a.category)}</div>
              {a.name && <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{catLabel(a.category)}</div>}
            </div>
            <button
              onClick={() => onChange(activities.filter((x) => x.id !== a.id))}
              aria-label={`Remove ${a.name || catLabel(a.category)}`}
              className="p-1 -mr-1 text-muted-foreground/60 hover:text-foreground opacity-70 group-hover:opacity-100"
            >
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>

      {adding ? (
        <div className="space-y-2">
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            aria-label="Activity type"
          >
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {!under13 && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 80))}
              onKeyDown={(e) => e.key === "Enter" && add()}
              placeholder="e.g. Robotics club"
              maxLength={80}
              autoFocus
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              aria-label="Activity name"
            />
          )}
          <div className="flex gap-2">
            <button onClick={add} className="flex-1 rounded-full bg-foreground text-background text-xs font-medium py-2">
              Add
            </button>
            <button onClick={() => setAdding(false)} className="flex-1 rounded-full border border-border text-xs font-medium py-2">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-sm text-muted-foreground hover:text-foreground hover:border-foreground/40"
        >
          <Plus size={14} /> Add an activity
        </button>
      )}
    </aside>
  );
}
