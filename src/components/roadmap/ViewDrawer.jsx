import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, ArrowRight, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { movesFor } from "@/data/startingMoves";
import { studentFields } from "@/data/goals";

/**
 * The "View" side drawer: a few starting moves (join a club, start a small project)
 * for the student's fields. Top of the drawer links to the founder-written Guides.
 */
export default function ViewDrawer({ open, onOpenChange, answers }) {
  const [expanded, setExpanded] = React.useState(null);

  // Six starting moves for the student's fields (then any field). The full list is in Guides.
  const moves = React.useMemo(() => (open ? movesFor(studentFields(answers)).slice(0, 6) : []), [open, answers]);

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
                    <div className="px-4 pb-4 -mt-1 space-y-2 text-sm">
                      {m.about && <p className="text-muted-foreground leading-relaxed">{m.about}</p>}
                      <ol className="list-decimal pl-5 space-y-1 leading-relaxed">
                        {m.firstSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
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
