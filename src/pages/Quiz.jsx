import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X, CheckCircle2 } from "lucide-react";
import AgeGate from "@/components/AgeGate";
import QuizQuestion from "@/components/quiz/QuizQuestion";
import { CORE_QUESTIONS } from "@/lib/quizData";
import { createSession, findNewAdaptive, findNextCore } from "@/lib/quizSession";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";
import { generateRoadmap } from "@/lib/recommendationEngine";
import { buildProfile } from "@/lib/profileBuilder";

const LOADING_STEPS = [
  "Understanding your interests...",
  "Checking your constraints...",
  "Finding the right progression...",
  "Building your roadmap...",
];

export default function Quiz() {
  const navigate = useNavigate();
  const [ageGate, setAgeGate] = React.useState(storage.getAgeGate());
  // Quiz session state: sequence (core + locked adaptive), answers, position.
  // Persisted locally so a refresh doesn't destroy progress.
  const [session, setSessionState] = React.useState(() => {
    const saved = storage.getQuizSession();
    // v2 sessions only — older saved sessions predate the stable-sequence logic.
    if (saved && saved.version === 2 && !saved.completed && saved.sequence?.length) {
      return { ...saved, maxIndex: Math.max(saved.maxIndex ?? 0, saved.index) };
    }
    return createSession();
  });
  const [started, setStarted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState(0);
  const [ready, setReady] = React.useState(false);

  const setSession = React.useCallback((s) => {
    setSessionState(s);
    storage.setQuizSession(s);
    storage.setAnswers(s.answers);
  }, []);

  // Start tracking
  React.useEffect(() => {
    if (ageGate && !started) {
      setStarted(true);
      track(EVENTS.QUIZ_STARTED, {});
    }
  }, [ageGate, started]);

  // Track question viewed
  React.useEffect(() => {
    const q = session.sequence[session.index];
    if (started && !loading && q) {
      track(EVENTS.QUIZ_QUESTION_VIEWED, { question_id: q.id, index: session.index });
    }
  }, [session.index, started, loading]);

  // Dropoff tracking on unmount
  React.useEffect(() => {
    return () => {
      if (started && !loading && !session.completed) {
        track(EVENTS.QUIZ_DROPOFF_QUESTION, {
          question_id: session.sequence[session.index]?.id,
          index: session.index,
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const question = session.sequence[session.index];

  const progressPercent = React.useMemo(() => {
    // Denominator: all core questions + adaptive questions locked so far.
    // Never shows a total that could still grow behind the user's back.
    const denom = CORE_QUESTIONS.length + session.lockedAdaptiveIds.length;
    return ((session.index + 1) / denom) * 100;
  }, [session]);

  // "Build My Roadmap" appears only when continuing from here completes the quiz.
  const isLast = React.useMemo(() => {
    if (!question) return false;
    const answersPlus = { ...session.answers };
    const newAdaptive = findNewAdaptive(answersPlus, session.lockedAdaptiveIds).filter(
      (q) => !session.sequence.some((s) => s.id === q.id)
    );
    // The quiz is only complete when every core question is in the sequence.
    return newAdaptive.length === 0 && !findNextCore(session.sequence);
  }, [session, question]);

  if (!ageGate) {
    return <AgeGate onDone={() => setAgeGate(storage.getAgeGate())} />;
  }

  const handleAnswer = (value) => {
    if (!question) return;
    const prev = session.answers[question.id];
    const same = Array.isArray(value) && Array.isArray(prev)
      ? value.length === prev.length && value.every((v) => prev.includes(v))
      : value === prev;

    let next = { ...session, answers: { ...session.answers, [question.id]: value }, notice: null };

    // Only a deliberate change to a question the user has already moved PAST
    // recalculates the future. First-time answers never do.
    const reachedBefore = session.index < (session.maxIndex ?? 0);
    if (!same && reachedBefore) {
      // Deliberately changed an EARLIER answer: recalculate only the FUTURE.
      // Past questions and their answers stay exactly as they were.
      const removedIds = session.sequence.slice(session.index + 1).map((s) => s.id);
      const answers = { ...next.answers };
      removedIds.forEach((id) => {
        // Adaptive answers depend on the changed condition — drop those.
        // Core questions reappear in the regenerated sequence and keep answers.
        if (id.startsWith("adp_")) delete answers[id];
      });
      next = {
        ...next,
        answers,
        sequence: session.sequence.slice(0, session.index + 1),
        lockedAdaptiveIds: session.lockedAdaptiveIds.filter((id) => !removedIds.includes(id)),
        maxIndex: session.index,
        notice: "We updated a few later questions based on your answer.",
      };
    }
    setSession(next);
  };

  const handleBack = () => {
    if (session.index > 0) {
      // Back only replays the stored sequence — nothing is regenerated,
      // and previous answers remain selected.
      setSessionState({ ...session, index: session.index - 1 });
      storage.setQuizSession({ ...session, index: session.index - 1 });
    }
  };

  const handleContinue = () => {
    const val = session.answers[question.id];
    if (val === undefined || (Array.isArray(val) && val.length === 0)) return;

    // Next question already locked in this session — stable replay, just advance.
    if (session.index < session.sequence.length - 1) {
      const next = { ...session, index: session.index + 1, maxIndex: Math.max(session.maxIndex ?? 0, session.index + 1), notice: null };
      setSession(next);
      return;
    }

    // Continuing past the newest question: lock any adaptive questions triggered
    // by answers so far (inserted right after this question, forward-only),
    // then append the next core question if one remains.
    const seq = [...session.sequence];
    const locked = [...session.lockedAdaptiveIds];
    for (const adp of findNewAdaptive(session.answers, locked)) {
      if (!seq.some((s) => s.id === adp.id)) {
        seq.push(adp);
        locked.push(adp.id);
      }
    }
    // Always append the next UNASKED core question — this guarantees the full
    // 15-question assessment runs to completion, whatever the sequence tail is.
    const nextCore = findNextCore(seq);
    if (nextCore) seq.push(nextCore);

    if (nextCore || seq.length > session.sequence.length) {
      setSession({ ...session, sequence: seq, lockedAdaptiveIds: locked, index: session.index + 1, maxIndex: Math.max(session.maxIndex ?? 0, session.index + 1), notice: null });
    } else {
      completeQuiz();
    }
  };

  const completeQuiz = () => {
    track(EVENTS.QUIZ_COMPLETED, { questions_answered: session.sequence.length });
    setSession({ ...session, completed: true });
    setLoading(true);
    setLoadingStep(0);
    const iv = setInterval(() => {
      setLoadingStep((s) => {
        if (s >= LOADING_STEPS.length - 1) {
          clearInterval(iv);
          return s;
        }
        return s + 1;
      });
    }, 700);

    setTimeout(() => {
      clearInterval(iv);
      const profile = buildProfile(session.answers);
      const roadmap = generateRoadmap(session.answers);
      storage.setProfile(profile);
      storage.setRoadmap(roadmap);
      storage.setConstraints({});
      setReady(true);
      setTimeout(() => navigate("/profile"), 1500);
    }, 3200);
  };

  if (loading) {
    return <LoadingTransition step={loadingStep} ready={ready} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-0 inset-x-0 z-40 h-16 flex items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-semibold">Pathway</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent mt-1" />
        </div>
        <button
          onClick={() => navigate("/")}
          className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Exit quiz"
        >
          <X size={20} />
        </button>
      </div>

      <QuizQuestion
        question={question}
        index={session.index}
        progressPercent={progressPercent}
        value={session.answers[question.id]}
        notice={session.notice}
        onAnswer={handleAnswer}
        onContinue={handleContinue}
        onBack={handleBack}
        canBack={session.index > 0}
        isLast={isLast}
      />
    </div>
  );
}

function LoadingTransition({ step, ready }) {
  if (ready) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={22} />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-semibold mb-2">Your path is ready.</div>
          <p className="text-sm text-muted-foreground">Taking you there…</p>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-background">
      <div className="max-w-md w-full text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl sm:text-4xl font-semibold mb-2"
        >
          Got it.
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="font-display text-2xl sm:text-3xl font-semibold text-accent italic mb-10"
        >
          Building your path...
        </motion.div>

        <div className="space-y-3">
          {LOADING_STEPS.map((s, i) => (
            <motion.div
              key={s}
              initial={{ opacity: 0.2 }}
              animate={{ opacity: i <= step ? 1 : 0.2 }}
              transition={{ duration: 0.4 }}
              className={`flex items-center justify-center gap-2 text-sm ${i <= step ? "text-foreground" : "text-muted-foreground/50"}`}
            >
              <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${i <= step ? "border-foreground" : "border-muted-foreground/30"}`}>
                {i < step && <span className="w-1.5 h-1.5 rounded-full bg-foreground" />}
                {i === step && <span className="w-1.5 h-1.5 rounded-full bg-foreground animate-pulse" />}
              </span>
              {s}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}