import React from "react";
import { Plus, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CORE_QUESTIONS } from "@/lib/quizData";

const CATEGORY_OPTIONS = CORE_QUESTIONS.find((q) => q.id === "current_activities")?.options || [];
const catLabel = (v) => CATEGORY_OPTIONS.find((o) => o.value === v)?.label || v;
const newId = () => `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// Seed the strip from the quiz: each selected category, with the name the
// student typed for it (13+ only).
export function seedActivities(answers) {
  const cats = (Array.isArray(answers?.current_activities) ? answers.current_activities : []).filter((c) => c !== "none");
  const names = answers?.activity_names || {};
  return cats.map((c) => ({ id: newId(), category: c, name: (names[c] || "").trim() }));
}

/**
 * "Already doing": a slim strip showing where the student is today. Loaded from the
 * quiz; students can add or remove activities. Under 13: pick a category only.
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

  // One quiet line under the page title (founder's mockup, Nov 29, 2026).
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15px] text-muted-foreground">
      <span>Already doing:{activities.length === 0 && " nothing yet."}</span>
      {activities.map((a) => {
        const label = a.name || catLabel(a.category);
        return (
          <span key={a.id} className="inline-flex items-center gap-1 rounded-full bg-foreground/5 pl-2.5 pr-1 py-0.5 text-sm text-foreground/80">
            <span className="max-w-[12rem] truncate">{label}</span>
            <button
              onClick={() => onChange(activities.filter((x) => x.id !== a.id))}
              aria-label={`Remove ${label}`}
              className="p-1 rounded-full text-muted-foreground hover:text-foreground"
            >
              <X size={12} />
            </button>
          </span>
        );
      })}
      <Popover open={adding} onOpenChange={setAdding}>
        <PopoverTrigger asChild>
          <button className="inline-flex items-center gap-1 text-foreground underline underline-offset-[3px] hover:text-gold-deep">
            {activities.length === 0 ? "Add an activity" : <><Plus size={14} /> Add</>}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 rounded-2xl p-3 space-y-2">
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
          <button onClick={add} className="w-full rounded-full bg-foreground text-background text-xs font-medium py-2">
            Add
          </button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
