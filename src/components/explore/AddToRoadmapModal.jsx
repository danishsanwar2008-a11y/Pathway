import React from "react";
import { motion } from "framer-motion";
import { X, ArrowRight, ArrowRightLeft, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { YEAR_LABELS, isEarly } from "@/lib/roadmapYears";

/**
 * Confirmation for Explore ECs.
 *  - mode "add":     pick which year it goes in (suggested year preselected)
 *  - mode "replace": swap the EC the student came from; it keeps that year
 * Early Selective/Signature picks get a gentle note, never a block.
 */
export default function AddToRoadmapModal({ exp, mode, hasRoadmap, years = [], suggestedYear, replacing, replacingYear, onConfirm, onClose }) {
  const [year, setYear] = React.useState(suggestedYear || years[0]);
  const targetYear = mode === "replace" ? replacingYear : year;
  const early = targetYear && isEarly(exp, targetYear);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-center justify-center p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-background rounded-3xl shadow-2xl max-w-md w-full p-6"
      >
        <div className="flex items-start justify-between mb-4 gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-accent mb-1">
              {mode === "replace" ? "Swap into my roadmap" : "Add to my roadmap"}
            </div>
            <h3 className="font-display text-xl leading-snug text-balance">{exp.name}</h3>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">{STAGE_LABELS[exp.stage]}</div>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {!hasRoadmap ? (
          <>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              You don't have a roadmap yet. Take the quiz first — then anything you find here can go straight onto it.
            </p>
            <Link to="/quiz" className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
              Build My Roadmap <ArrowRight size={15} />
            </Link>
          </>
        ) : (
          <>
            {mode === "replace" ? (
              <div className="rounded-2xl border border-border bg-card p-4 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground line-through truncate">{replacing?.name}</span>
                  <ArrowRightLeft size={14} className="flex-shrink-0 text-accent" />
                  <span className="font-medium truncate">{exp.name}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">It takes the same spot in {YEAR_LABELS[replacingYear]} grade.</p>
              </div>
            ) : (
              <div className="mb-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Which year?</div>
                <div className="flex flex-wrap gap-2">
                  {years.map((y) => (
                    <button
                      key={y}
                      onClick={() => setYear(y)}
                      className={`px-3.5 py-1.5 rounded-full text-sm border transition-all ${
                        y === year ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground/40"
                      }`}
                    >
                      {YEAR_LABELS[y]}
                      {y === suggestedYear && <span className={`ml-1.5 text-[10px] ${y === year ? "text-gold" : "text-accent"}`}>suggested</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {early && (
              <div className="flex items-start gap-2 rounded-xl bg-accent/10 p-3 mb-4 text-sm">
                <Info size={15} className="text-accent mt-0.5 flex-shrink-0" />
                <span>
                  This is a {STAGE_LABELS[exp.stage]}-level EC. Most students do this in 11th–12th — great if you want to get ahead.
                </span>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary/50">
                {mode === "replace" ? "Pick another" : "Cancel"}
              </button>
              <button
                onClick={() => onConfirm(targetYear)}
                className="flex-1 px-4 py-2.5 rounded-full bg-foreground text-background text-sm font-medium hover:bg-foreground/90"
              >
                {mode === "replace" ? "Swap it in" : `Add to ${YEAR_LABELS[year]}`}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
