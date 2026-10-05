import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

export default function QuizQuestion({ question, index, total, value, onAnswer, onBack, canBack }) {
  const isMulti = question.type === "multi";
  const selected = isMulti ? value || [] : value;
  const noneSelected = isMulti && question.allowNone && selected.includes("none");

  const toggleMulti = (val) => {
    if (val === "none") {
      onAnswer(["none"]);
      return;
    }
    let next = selected.filter((v) => v !== "none");
    if (next.includes(val)) {
      next = next.filter((v) => v !== val);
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
                Question {index + 1} of {total}
              </span>
              <span className="text-xs text-muted-foreground">{Math.round(((index + 1) / total) * 100)}%</span>
            </div>
            <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-foreground"
                initial={{ width: 0 }}
                animate={{ width: `${((index + 1) / total) * 100}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-balance mb-2">
                {question.text}
              </h2>
              {isMulti && (
                <p className="text-sm text-muted-foreground mb-6">Select all that apply.</p>
              )}
              {!isMulti && <div className="mb-6" />}

              <div className={`grid gap-2.5 ${isMulti ? "sm:grid-cols-2" : ""}`}>
                {question.options.map((opt, i) => {
                  const isSelected = isMulti ? selected.includes(opt.value) : selected === opt.value;
                  const isNone = opt.value === "none" || (question.noneLabel && opt.label === question.noneLabel);
                  return (
                    <motion.button
                      key={opt.value}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * i + 0.1, duration: 0.3 }}
                      onClick={() => (isMulti ? toggleMulti(opt.value) : onAnswer(opt.value))}
                      className={`group relative text-left p-4 rounded-2xl border transition-all duration-200 ${
                        isSelected
                          ? "border-foreground bg-foreground text-background shadow-lg shadow-foreground/5"
                          : "border-border bg-card hover:border-foreground/30 hover:shadow-md"
                      } ${isNone ? "sm:col-span-2" : ""}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-medium pr-3">{opt.label}</span>
                        <span
                          className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            isSelected
                              ? "border-background bg-background/20"
                              : "border-border group-hover:border-foreground/40"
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
                    transition={{ delay: 0.05 * question.options.length + 0.1 }}
                    onClick={() => toggleMulti("none")}
                    className={`sm:col-span-2 text-left p-4 rounded-2xl border transition-all ${
                      noneSelected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card hover:border-foreground/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-medium">{question.noneLabel || "Nothing yet"}</span>
                      <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${noneSelected ? "border-background" : "border-border"}`}>
                        {noneSelected && <Check size={12} strokeWidth={3} />}
                      </span>
                    </div>
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer nav */}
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
            onClick={() => canContinue && onAnswer(selected, true)}
            disabled={!canContinue}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              canContinue
                ? "bg-foreground text-background hover:scale-[1.02] active:scale-95"
                : "bg-secondary text-muted-foreground/50 cursor-not-allowed"
            }`}
          >
            Continue <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}