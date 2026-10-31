import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, ArrowRight, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { PATH_STEPS } from "@/data/pathSteps";
import { studentFields } from "@/data/goals";
import { scorePathStep } from "@/lib/recommendationEngine";

/**
 * The "View" side drawer: general starting moves (join a club, start a small
 * project, …) that help any student get going, leaving out any already on their
 * map. Top of the drawer links to the founder-written Guides.
 */
export default function ViewDrawer({ open, onOpenChange, roadmap, answers }) {
  const [expanded, setExpanded] = React.useState(null);

  const moves = React.useMemo(() => {
    if (!open || !roadmap?.tags) return [];
    const onMap = new Set((roadmap.nodes || []).map((n) => n.id));
    const fields = studentFields(answers);
    return PATH_STEPS.filter((s) => s.yearBand === "early" && !onMap.has(s.id))
      .map((s) => ({ s, score: scorePathStep(s, roadmap.tags, fields) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(({ s }) => s);
  }, [open, roadmap, answers]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto p-0">
        <div className="p-6 border-b border-border">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display text-2xl font-normal">Guides to get started</SheetTitle>
            <SheetDescription>
              Practical guides on choosing, starting, and going deep in an activity.
            </SheetDescription>
          </SheetHeader>
          <Link
            to="/guides"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-foreground text-background text-sm font-medium hover:scale-[1.02] transition-transform"
          >
            <BookOpen size={15} /> Go to Guides <ArrowRight size={14} className="text-accent" />
          </Link>
        </div>

        <div className="p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Starting moves</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Simple first steps anyone can take, picked for your interests.
          </p>
          <ul className="space-y-2">
            {moves.map((m) => {
              const isOpen = expanded === m.id;
              return (
                <li key={m.id} className="rounded-2xl border border-border bg-card">
                  <button
                    onClick={() => setExpanded(isOpen ? null : m.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-3 text-left px-4 py-3"
                  >
                    <span className="text-sm font-medium">{m.name}</span>
                    <ChevronDown size={16} className={`flex-shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 -mt-1 space-y-2">
                      <p className="text-sm text-muted-foreground leading-relaxed">{m.description}</p>
                      {m.howToStart && (
                        <p className="text-sm leading-relaxed">
                          <span className="font-medium">How to start: </span>
                          {m.howToStart}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
