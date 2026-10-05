import React from "react";
import { motion } from "framer-motion";
import { X, GitBranch, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { BUILD_LABELS } from "@/lib/explanationGenerator";

// Confirmation for adding an Explore experience: shows WHERE it fits,
// what it would replace or complement, and what it develops.
export default function AddToRoadmapModal({ exp, placement, added, onConfirm, onClose }) {
  const kind = placement.kind;
  const develops = (placement.develops || []).map((b) => BUILD_LABELS[b] || b);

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
            <div className="text-[10px] font-bold uppercase tracking-wider text-accent mb-1">Add to my roadmap</div>
            <h3 className="font-display text-xl font-semibold leading-snug text-balance">{exp.name}</h3>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        {kind === "no_roadmap" && (
          <>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              You don't have a roadmap yet. Build one first — then anything you discover here can be added where it
              fits.
            </p>
            <Link
              to="/quiz"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium"
            >
              Build My Roadmap <ArrowRight size={15} />
            </Link>
          </>
        )}

        {kind === "already" && <p className="text-sm text-muted-foreground mb-4">This is already on your roadmap.</p>}

        {(kind === "insert" || kind === "replace") && (
          <>
            {kind === "replace" && (
              <div className="rounded-xl bg-accent/10 border border-accent/30 p-3 mb-3 text-sm">
                <span className="font-medium">Overlaps with your current step.</span>{" "}
                <span className="text-muted-foreground">
                  Confirming will replace "{placement.replacesName}" rather than adding alongside it — your path stays
                  focused on the right few.
                </span>
              </div>
            )}
            <div className="flex items-start gap-2 text-sm text-foreground/85 leading-relaxed mb-3">
              <GitBranch size={15} className="text-accent mt-0.5 flex-shrink-0" />
              <span>{placement.reason}</span>
            </div>
            {develops.length > 0 && (
              <div className="mb-5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  It would help you develop
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {develops.map((d) => (
                    <span key={d} className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary/50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={added ? onClose : onConfirm}
                className={`flex-1 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  added ? "bg-secondary text-muted-foreground" : "bg-foreground text-background hover:bg-foreground/90"
                }`}
              >
                {added ? "Already added" : "Add to Roadmap"}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}