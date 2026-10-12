import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { X, Clock, ArrowRight } from "lucide-react";

// Sample opportunity detail card shown when a story card is clicked (scenes 2-3).
export default function SampleModal({ sample, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 p-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-[20px] bg-card p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full border border-line px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Sample
              </span>
              <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                {sample.stage}
              </span>
            </div>
            <h3 className="font-display text-2xl leading-tight">{sample.label}</h3>
          </div>
          <button onClick={onClose} className="-mr-2 -mt-1 p-2 text-muted-foreground transition-colors hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">What it is</div>
        <p className="mb-4 text-sm leading-relaxed text-foreground/80">{sample.what}</p>

        <div className="mb-4 flex items-center gap-2 text-sm">
          <Clock size={14} className="text-gold-deep" />
          <span className="font-medium">{sample.time}</span>
        </div>

        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to start</div>
        <ul className="mb-5 space-y-1.5">
          {sample.start.map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
              <ArrowRight size={13} className="mt-1 flex-shrink-0 text-gold-deep" />
              <span>{step}</span>
            </li>
          ))}
        </ul>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          This is an illustrative sample, not a verified listing. Your real roadmap is built from your quiz answers.
        </p>
      </motion.div>
    </motion.div>
  );
}