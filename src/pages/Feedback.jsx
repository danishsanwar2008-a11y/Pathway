import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Star, Check, ArrowRight, Shield } from "lucide-react";
import Navbar from "@/components/Navbar";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

export default function Feedback() {
  const navigate = useNavigate();
  const [step, setStep] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const [form, setForm] = React.useState({
    helpfulness: 0,
    personalization: 0,
    fit: "",
    count: "",
    most_useful: "",
    confusing: "",
    would_change: "",
    would_use_again: "",
    would_recommend: "",
  });

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const payload = {
      ...form,
      respondent_type: "student",
      session_id: storage.getSession()?.id,
      submitted_at: new Date().toISOString(),
    };
    storage.setSurvey(payload);
    track(EVENTS.FEEDBACK_SUBMITTED, {
      helpfulness: form.helpfulness,
      personalization: form.personalization,
      fit: form.fit,
      count: form.count,
      would_recommend: form.would_recommend,
    });
    setDone(true);
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="w-14 h-14 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-5">
            <Check size={26} />
          </div>
          <h1 className="font-display text-3xl font-semibold mb-3">Thank you.</h1>
          <p className="text-muted-foreground mb-8">
            Your feedback is anonymous and helps us make Pathway better for students like you.
          </p>
          <button
            onClick={() => navigate("/roadmap")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-medium hover:scale-[1.02] transition-all"
          >
            Back to my roadmap <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    );
  }

  const questions = [
    {
      key: "helpfulness",
      render: () => (
        <RatingQuestion
          question="How helpful was this roadmap?"
          value={form.helpfulness}
          onChange={(v) => update("helpfulness", v)}
        />
      ),
      canContinue: () => form.helpfulness > 0,
    },
    {
      key: "personalization",
      render: () => (
        <RatingQuestion
          question="How personalized did this feel?"
          value={form.personalization}
          onChange={(v) => update("personalization", v)}
        />
      ),
      canContinue: () => form.personalization > 0,
    },
    {
      key: "fit",
      render: () => (
        <ChoiceQuestion
          question="Did the recommendations feel like they actually fit you?"
          options={["Yes", "Somewhat", "No"]}
          value={form.fit}
          onChange={(v) => update("fit", v)}
        />
      ),
      canContinue: () => !!form.fit,
    },
    {
      key: "count",
      render: () => (
        <ChoiceQuestion
          question="Did you receive too many recommendations?"
          options={["Too few", "About right", "Too many"]}
          value={form.count}
          onChange={(v) => update("count", v)}
        />
      ),
      canContinue: () => !!form.count,
    },
    {
      key: "most_useful",
      render: () => (
        <TextQuestion
          question="What was the most useful part?"
          value={form.most_useful}
          onChange={(v) => update("most_useful", v)}
          placeholder="The roadmap visual, the why explanations..."
        />
      ),
      canContinue: () => true,
    },
    {
      key: "confusing",
      render: () => (
        <TextQuestion
          question="What was confusing?"
          value={form.confusing}
          onChange={(v) => update("confusing", v)}
          placeholder="Anything that didn't make sense..."
        />
      ),
      canContinue: () => true,
    },
    {
      key: "would_change",
      render: () => (
        <TextQuestion
          question="What would you change?"
          value={form.would_change}
          onChange={(v) => update("would_change", v)}
          placeholder="One thing you'd improve..."
        />
      ),
      canContinue: () => true,
    },
    {
      key: "would_use_again",
      render: () => (
        <ChoiceQuestion
          question="Would you use something like this again?"
          options={["Yes", "Maybe", "No"]}
          value={form.would_use_again}
          onChange={(v) => update("would_use_again", v)}
        />
      ),
      canContinue: () => !!form.would_use_again,
    },
    {
      key: "would_recommend",
      render: () => (
        <ChoiceQuestion
          question="Would you recommend this to another student?"
          options={["Yes", "Maybe", "No"]}
          value={form.would_recommend}
          onChange={(v) => update("would_recommend", v)}
        />
      ),
      canContinue: () => !!form.would_recommend,
    },
  ];

  const current = questions[step];
  const isLast = step === questions.length - 1;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-5 sm:px-8 pt-28 pb-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-2 text-accent mb-3">
            <Shield size={16} />
            <span className="text-xs font-semibold uppercase tracking-wider">Anonymous feedback</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-balance">
            Help us make Pathway better.
          </h1>
          <p className="mt-3 text-muted-foreground text-sm">
            This takes 1–2 minutes. Your answers aren't connected to your identity.
          </p>
        </motion.div>

        {/* Progress */}
        <div className="flex gap-1.5 mb-8">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all ${i <= step ? "bg-foreground" : "bg-secondary"}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {current.render()}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between mt-10">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className={`text-sm font-medium ${step === 0 ? "text-muted-foreground/30 cursor-not-allowed" : "text-muted-foreground hover:text-foreground"}`}
          >
            Back
          </button>
          {isLast ? (
            <button
              onClick={submit}
              disabled={!current.canContinue()}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                current.canContinue() ? "bg-foreground text-background hover:scale-[1.02]" : "bg-secondary text-muted-foreground/50 cursor-not-allowed"
              }`}
            >
              Submit feedback
            </button>
          ) : (
            <button
              onClick={() => current.canContinue() && setStep((s) => s + 1)}
              disabled={!current.canContinue()}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                current.canContinue() ? "bg-foreground text-background hover:scale-[1.02]" : "bg-secondary text-muted-foreground/50 cursor-not-allowed"
              }`}
            >
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RatingQuestion({ question, value, onChange }) {
  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mb-6 text-balance">{question}</h2>
      <div className="flex gap-2 sm:gap-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`flex-1 aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
              value >= n ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/30"
            }`}
          >
            <Star size={20} className={value >= n ? "fill-current" : ""} />
            <span className="text-xs font-medium">{n}</span>
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground mt-2">
        <span>Not helpful</span>
        <span>Very helpful</span>
      </div>
    </div>
  );
}

function ChoiceQuestion({ question, options, value, onChange }) {
  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mb-6 text-balance">{question}</h2>
      <div className="space-y-2.5">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
              value === o ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/30"
            }`}
          >
            <span className="text-base font-medium">{o}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TextQuestion({ question, value, onChange, placeholder }) {
  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mb-6 text-balance">{question}</h2>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-2xl border border-border bg-card p-4 text-base resize-none focus:outline-none focus:border-foreground/40 focus:ring-2 focus:ring-accent/20 transition-all"
      />
      <p className="text-xs text-muted-foreground mt-2">Optional. Skip if you'd rather not.</p>
    </div>
  );
}