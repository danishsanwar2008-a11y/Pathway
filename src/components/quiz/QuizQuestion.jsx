import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

const REASSURANCES = [
  "There's no wrong answer.",
  "You don't need to know yet.",
  "Be honest — this helps us build a better path.",
  "Pick what actually sounds interesting to you.",
];

export default function QuizQuestion({
  question,
  index,
  progressPercent,
  value,
  notice,
  onAnswer,
  onContinue,
  onBack,
  canBack,
  isLast,
}) {
  const isMulti = question.type === "multi";
  const maxSelect = isMulti ? question.maxSelect || 5 : 0;
  const selected = isMulti ? value || [] : value;
  const noneSelected = isMulti && question.allowNone && selected.includes("none");
  const [limitMsg, setLimitMsg] = React.useState(false);
  const limitTimer = React.useRef(null);

  React.useEffect(() => {
    setLimitMsg(false);
    return () => window.clearTimeout(limitTimer.current);
  }, [question.id]);

  const flashLimit = () => {
    setLimitMsg(true);
    window.clearTimeout(limitTimer.current);
    limitTimer.current = window.setTimeout(() => setLimitMsg(false), 2500);
  };

  const toggleMulti = (val) => {
    if (val === "none") {
      onAnswer(["none"]);
      return;
    }
    let next = selected.filter((v) => v !== "none");
    if (next.includes(val)) {
      next = next.filter((v) => v !== val);
    } else if (next.length >= maxSelect) {
      flashLimit();
      return;
    } else {
      next = [...next, val];
    }
    onAnswer(next);
  };

  const canContinue = isMulti ? selected.length > 0 : !!selected;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-5 py-24">
        <div className="w-full max-w-2xl">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Question {index + 1}
              </span>
              {isMulti && (
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                  {selected.length} / {maxSelect} selected
                </span>
              )}
            </div>
            <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, progressPercent)}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
            <AnimatePresence>
              {notice && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-2.5 text-xs font-medium text-accent"
                >
                  {notice}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.28 }}
            >
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-balance mb-2">
                {question.text}
              </h2>
              {isMulti ? (
                <p className="text-sm text-muted-foreground mb-6">Select up to {maxSelect}.</p>
              ) : (
                <p className="text-sm text-muted-foreground mb-6">
                  {REASSURANCES[index % REASSURANCES.length]}
                </p>
              )}

              <div className={`grid gap-2.5 ${isMulti ? "sm:grid-cols-2" : ""}`}>
                {question.options.map((opt, i) => {
                  const isSelected = isMulti ? selected.includes(opt.value) : selected === opt.value;
                  const isNone = opt.value === "none" || (question.noneLabel && opt.label === question.noneLabel);
                  return (
                    <motion.button
                      key={opt.value}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * i + 0.08, duration: 0.28 }}
                      onClick={() => (isMulti ? toggleMulti(opt.value) : onAnswer(opt.value))}
                      className={`group relative text-left p-4 rounded-2xl border transition-all duration-200 ${
                        isMulti
                          ? isSelected
                            ? "border-primary bg-accent/10 shadow-sm"
                            : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                          : isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                            : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                      } ${isNone ? "sm:col-span-2" : ""}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-medium pr-3">{opt.label}</span>
                        <span
                          className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            isMulti
                              ? isSelected
                                ? "border-accent bg-accent text-accent-foreground"
                                : "border-border group-hover:border-primary/40"
                              : isSelected
                                ? "border-primary-foreground/40 bg-primary-foreground/15"
                                : "border-border group-hover:border-primary/40"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
                {isMulti && question.allowNone && !question.options.some((o) => o.value === "none") && (
                  <motion.button
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * question.options.length + 0.08 }}
                    onClick={() => toggleMulti("none")}
                    className={`sm:col-span-2 text-left p-4 rounded-2xl border transition-all ${
                      noneSelected ? "border-primary bg-accent/10 shadow-sm" : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-medium">{question.noneLabel || "Nothing yet"}</span>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          noneSelected ? "border-accent bg-accent text-accent-foreground" : "border-border"
                        }`}
                      >
                        {noneSelected && <Check size={12} strokeWidth={3} />}
                      </span>
                    </div>
                  </motion.button>
                )}
              </div>

              <AnimatePresence>
                {limitMsg && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 text-sm font-medium text-foreground"
                  >
                    You can select up to {maxSelect}.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer nav — nothing advances automatically; Continue is always explicit */}
      <div className="sticky bottom-0 border-t border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-2xl mx-auto px-5 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            disabled={!canBack}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              canBack ? "text-muted-foreground hover:text-foreground" : "text-muted-foreground/30 cursor-not-allowed"
            }`}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button
            onClick={() => canContinue && onContinue()}
            disabled={!canContinue}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              canContinue
                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] active:scale-95"
                : "bg-secondary text-muted-foreground/60 cursor-not-allowed"
            }`}
          >
            {isLast ? "Build My Roadmap" : "Continue"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}