import React from "react";
import { Link } from "react-router-dom";
import { BookMarked, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import { storage } from "@/lib/storage";
import { visibleYears, YEAR_LABELS, YEAR_NAMES } from "@/lib/roadmapYears";

// Course planner — the second roadmap type (plan classes year by year).
// Placeholder layout so the feature has its home; editing comes in a later round.
export default function CoursePlanner() {
  const years = visibleYears((storage.getAnswers() || {}).grade);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-24">
        <div className="mb-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-2">Course planner</div>
          <h1 className="font-display text-3xl sm:text-5xl leading-tight">Plan your classes, year by year.</h1>
        </div>
        <ResearchTabs />

        <div className="rounded-3xl border border-dashed border-border bg-card/60 p-6 sm:p-8 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/15 text-accent flex items-center justify-center flex-shrink-0">
              <BookMarked size={18} />
            </div>
            <div>
              <div className="font-medium">Coming soon</div>
              <p className="text-sm text-muted-foreground">You'll add your courses for each year and see them next to your EC roadmap.</p>
            </div>
          </div>
          <Link to="/roadmap" className="text-sm font-medium underline underline-offset-4">Back to my roadmap</Link>
        </div>

        <div className="overflow-x-auto pb-2">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))`, minWidth: years.length * 200 }}>
          {years.map((y) => (
            <section key={y} className="rounded-3xl border border-border bg-card p-4">
              <div className="text-center mb-4">
                <div className="inline-block px-3 py-1 rounded-full bg-foreground text-background text-xs font-semibold">{YEAR_LABELS[y]} grade</div>
                <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{YEAR_NAMES[y]}</div>
              </div>
              <div className="space-y-2" aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 rounded-xl bg-secondary/50" />
                ))}
              </div>
              <button disabled className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-sm text-muted-foreground cursor-not-allowed">
                <Plus size={14} /> Add a course
              </button>
            </section>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
}
