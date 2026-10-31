import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { US_STATES, isAnswered } from "@/lib/quizData";

const REASSURANCES = [
  "There's no wrong answer.",
  "You don't need to know yet.",
  "Be honest — this helps us build a better path.",
  "Pick what actually sounds interesting to you.",
];

const PRIVACY_NOTE = "Your written answers stay on your device and help personalize your roadmap. Don't include names or personal info.";

const ACTIVITY_PLACEHOLDERS = {
  sports: "Varsity soccer",
  clubs: "Robotics club, Key Club",
  volunteering: "Food bank on weekends",
  research: "Summer lab project",
  work: "Part-time at a bakery",
  arts: "Orchestra, violin",
  projects: "Built a weather station",
  competitions: "Science Olympiad",
  leadership: "Class treasurer",
};

export default function QuizQuestion({
  question,
  index,
  progressPercent,
  value,
  answers = {},
  under13 = false,
  notice,
  onAnswer,
  onText,
  onLocation,
  onActivityName,
  onContinue,
  onBack,
  canBack,
  isLast,
  finishLabel = "Build My Roadmap",
}) {
  const options = question.optionsFor ? question.optionsFor(answers) : question.options;
  const isMulti = question.type === "multi";
  const isText = question.type === "text";
  const maxSelect = isMulti ? question.maxSelect || 5 : 0;
  const selected = isMulti ? (Array.isArray(value) ? value : []) : value;
  const exclusive = isMulti ? [...(question.exclusive || []), "none"] : [];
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
    // "Nothing yet" / "Not sure yet" can't be combined with other picks.
    if (exclusive.includes(val)) {
      onAnswer(selected.includes(val) ? [] : [val]);
      return;
    }
    let next = selected.filter((v) => !exclusive.includes(v));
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

  const canContinue = isAnswered(question, answers, { under13 });
  const textValue = isText ? answers[question.id] || "" : "";

  const subtitle = question.hint
    ? question.hint
    : isMulti
      ? `Select up to ${maxSelect}.`
      : REASSURANCES[index % REASSURANCES.length];

  const fu = question.followupText;
  const showFollowup = !!fu && !under13 && (fu.showWhen ? fu.showWhen(value) : true);

  let continueLabel = isLast ? finishLabel : "Continue";
  if (isText && !textValue.trim() && !isLast) continueLabel = "Skip";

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
                  {selected.filter((v) => !exclusive.includes(v)).length} / {maxSelect} selected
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
              <p className="text-sm text-muted-foreground mb-6">
                {subtitle}
                {isMulti && question.hint && !/up to/i.test(question.hint) ? ` Select up to ${maxSelect}.` : ""}
              </p>

              {isText ? (
                <div>
                  <textarea
                    value={textValue}
                    onChange={(e) => onText?.(question.id, e.target.value.slice(0, question.maxLength || 1000))}
                    placeholder={question.placeholder}
                    rows={5}
                    maxLength={question.maxLength || 1000}
                    className="w-full rounded-2xl border border-border bg-card p-4 text-base leading-relaxed placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/40 resize-y"
                  />
                  <div className="mt-2 flex items-start justify-between gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Lock size={12} /> {PRIVACY_NOTE}
                    </span>
                    <span className="tabular-nums flex-shrink-0">
                      {textValue.length} / {question.maxLength || 1000}
                    </span>
                  </div>
                </div>
              ) : (
                <div className={`grid gap-2.5 ${isMulti ? "sm:grid-cols-2" : ""}`}>
                  {options.map((opt, i) => {
                    const isSelected = isMulti ? selected.includes(opt.value) : selected === opt.value;
                    const isWide = opt.value === "none" || exclusive.includes(opt.value);
                    return (
                      <motion.button
                        key={opt.value}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.04 * i + 0.08, duration: 0.28 }}
                        onClick={() => (isMulti ? toggleMulti(opt.value) : onAnswer(opt.value))}
                        aria-pressed={isSelected}
                        className={`group relative text-left p-4 rounded-2xl border transition-all duration-200 ${
                          isMulti
                            ? isSelected
                              ? "border-primary bg-accent/10 shadow-sm"
                              : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                            : isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                              : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                        } ${isMulti && isWide ? "sm:col-span-2" : ""}`}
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
                  {isMulti && question.allowNone && !options.some((o) => o.value === "none") && (
                    <motion.button
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * options.length + 0.08 }}
                      onClick={() => toggleMulti("none")}
                      aria-pressed={noneSelected}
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
              )}

              {/* Optional text box under the options (e.g. "Something else", "Tell us about it") */}
              <AnimatePresence>
                {showFollowup && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-5 overflow-hidden"
                  >
                    <label className="block text-sm font-medium mb-2">{fu.label}</label>
                    <textarea
                      value={answers[fu.id] || ""}
                      onChange={(e) => onText?.(fu.id, e.target.value.slice(0, fu.maxLength || 600))}
                      placeholder={fu.placeholder}
                      rows={fu.maxLength && fu.maxLength <= 150 ? 1 : 3}
                      maxLength={fu.maxLength || 600}
                      className="w-full rounded-2xl border border-border bg-card p-3.5 text-base placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/40 resize-y"
                    />
                    <p className="mt-1.5 text-xs text-muted-foreground flex items-center gap-1.5">
                      <Lock size={12} /> {PRIVACY_NOTE}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Name your activities (13+, optional) — shows up in "What you're already doing" */}
              <AnimatePresence>
                {question.activityNames && !under13 && selected.filter((v) => v !== "none").length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-5 overflow-hidden"
                  >
                    <div className="rounded-2xl border border-border bg-card/60 p-4">
                      <p className="text-sm font-medium mb-1">What are they, specifically? <span className="text-muted-foreground font-normal">(optional)</span></p>
                      <p className="text-xs text-muted-foreground mb-3">These show up on your roadmap under "What you're already doing."</p>
                      <div className="space-y-2">
                        {selected
                          .filter((v) => v !== "none")
                          .map((cat) => {
                            const opt = question.options.find((o) => o.value === cat);
                            return (
                              <div key={cat} className="flex items-center gap-3">
                                <span className="w-28 flex-shrink-0 text-sm text-muted-foreground">{opt?.label}</span>
                                <input
                                  value={answers.activity_names?.[cat] || ""}
                                  onChange={(e) => onActivityName?.(cat, e.target.value.slice(0, 80))}
                                  placeholder={ACTIVITY_PLACEHOLDERS[cat] || "What is it?"}
                                  maxLength={80}
                                  className="flex-1 min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                                />
                              </div>
                            );
                          })}
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
                        <Lock size={12} /> {PRIVACY_NOTE}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Location: ZIP (13+, optional) or state (under 13, optional) */}
              {question.location && (
                <div className="mt-5 rounded-2xl border border-border bg-card/60 p-4">
                  {under13 ? (
                    <>
                      <label htmlFor="quiz-state" className="block text-sm font-medium mb-2">
                        Your state <span className="text-muted-foreground font-normal">(optional)</span>
                      </label>
                      <select
                        id="quiz-state"
                        value={answers.state || ""}
                        onChange={(e) => onLocation?.("state", e.target.value)}
                        className="w-full sm:w-48 rounded-xl border border-border bg-background px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-ring/50"
                      >
                        <option value="">Select a state</option>
                        {US_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <>
                      <label htmlFor="quiz-zip" className="block text-sm font-medium mb-2">
                        ZIP code <span className="text-muted-foreground font-normal">(optional — helps us find local options)</span>
                      </label>
                      <input
                        id="quiz-zip"
                        inputMode="numeric"
                        autoComplete="off"
                        value={answers.zip || ""}
                        onChange={(e) => onLocation?.("zip", e.target.value.replace(/\D/g, "").slice(0, 5))}
                        placeholder="e.g. 77479"
                        className="w-full sm:w-40 rounded-xl border border-border bg-background px-3 py-2.5 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/50"
                      />
                    </>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">We never ask for your address.</p>
                </div>
              )}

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
            {continueLabel} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
