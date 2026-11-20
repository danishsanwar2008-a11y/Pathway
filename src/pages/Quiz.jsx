import React from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X, CheckCircle2 } from "lucide-react";
import AgeGate from "@/components/AgeGate";
import QuizQuestion from "@/components/quiz/QuizQuestion";
import HeardScreen from "@/components/quiz/HeardScreen";
import { seedActivities } from "@/components/roadmap/DoingNowPanel";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { activeCoreQuestions, isAnswered, UNDER13_REMOVED_ANSWERS } from "@/lib/quizData";
import { createSession, createEditSession, createRestartSession, questionById, advanceSession, isLastStep, SESSION_VERSION } from "@/lib/quizSession";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";
import { generateRoadmap } from "@/lib/roadmapBuilder";
import { buildProfile } from "@/lib/profileBuilder";
import { rebuildKeepingEdits, carryConstraints, stripGeneric } from "@/lib/roadmapMerge";
import { loadEcCatalog } from "@/lib/ecCatalog";
import { confirmedTags, hasTags, interpret, preloadInterpreter, releaseInterpreter, startingTags } from "@/lib/interpret";

const LOADING_STEPS = [
  "Understanding your interests...",
  "Checking your constraints...",
  "Finding the right progression...",
  "Building your roadmap...",
];

export default function Quiz() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [ageGate, setAgeGate] = React.useState(storage.getAgeGate());
  // Quiz session state: sequence (core + locked adaptive), answers, position.
  // Persisted locally so a refresh doesn't destroy progress.
  const [session, setSessionState] = React.useState(() => {
    const saved = storage.getQuizSession();
    // Only resume sessions saved by the current quiz version — older ones used
    // different questions and are discarded.
    const resumable =
      saved &&
      saved.version === SESSION_VERSION &&
      !saved.completed &&
      saved.sequenceIds?.length &&
      saved.sequenceIds.every((id) => questionById(id));

    // A finished quiz always reopens as "Edit my answers", from any link, so a
    // student can't overwrite their roadmap without seeing the dialog.
    const savedAnswers = storage.getAnswers();
    if (savedAnswers && storage.hasRoadmap() && !(resumable && (saved.editing || saved.restarting))) {
      return createEditSession(savedAnswers, { under13: storage.getAgeGate()?.is13 === false });
    }
    if (resumable) return { ...saved, maxIndex: Math.max(saved.maxIndex ?? 0, saved.index) };
    return createSession();
  });
  const [started, setStarted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [retryBuild, setRetryBuild] = React.useState(null); // set when the ECs couldn't load
  const [finishedEdit, setFinishedEdit] = React.useState(null); // edit session waiting for the dialog
  const [confirmStartOver, setConfirmStartOver] = React.useState(false);
  const [reading, setReading] = React.useState(false); // reading the student's written answers
  const [heard, setHeard] = React.useState(null); // { session, found, tags } for "Here's what we heard"
  // This quiz replaces a finished one, rather than being the student's first.
  const replacesFinishedQuiz = session.editing || session.restarting;
  const under13 = !!ageGate && ageGate.is13 === false;
  const ctx = React.useMemo(() => ({ under13 }), [under13]);
  const cameFrom = { roadmap: "/roadmap", profile: "/profile" }[params.get("from")];

  const setSession = React.useCallback((s) => {
    setSessionState(s);
    storage.setQuizSession(s);
    // Until a replacement quiz is submitted, the saved answers must keep matching
    // the saved roadmap.
    if (!s.editing && !s.restarting) storage.setAnswers(s.answers);
  }, []);

  // Start loading the real ECs the roadmap is built from, so they're ready at the end.
  React.useEffect(() => {
    loadEcCatalog();
  }, []);

  // Start tracking
  React.useEffect(() => {
    if (ageGate && !started) {
      setStarted(true);
      if (!session.editing) track(EVENTS.QUIZ_STARTED, {});
    }
  }, [ageGate, started, session.editing]);

  // Track question viewed
  React.useEffect(() => {
    const q = questionById(session.sequenceIds[session.index]);
    if (started && !loading && q) {
      track(EVENTS.QUIZ_QUESTION_VIEWED, { question_id: q.id, index: session.index });
    }
  }, [session.index, started, loading]);

  // Dropoff tracking on unmount
  React.useEffect(() => {
    return () => {
      if (started && !loading && !session.completed) {
        track(EVENTS.QUIZ_DROPOFF_QUESTION, {
          question_id: session.sequenceIds[session.index],
          index: session.index,
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const question = questionById(session.sequenceIds[session.index]);

  const progressPercent = React.useMemo(() => {
    // Denominator: applicable core questions + branch questions added so far.
    const denom = activeCoreQuestions(ctx).length + session.lockedAdaptiveIds.length;
    return ((session.index + 1) / denom) * 100;
  }, [session, ctx]);

  // "Build My Roadmap" appears only when continuing from here completes the quiz.
  const isLast = React.useMemo(() => (question ? isLastStep(session, ctx) : false), [session, question, ctx]);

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
      const removedIds = session.sequenceIds.slice(session.index + 1);
      const answers = { ...next.answers };
      removedIds.forEach((id) => {
        // Branch answers depend on the changed answer — drop those (and their text boxes).
        // Core questions reappear in the regenerated sequence and keep answers.
        if (id.startsWith("adp_")) {
          // When editing, a branch question that still applies comes back prefilled.
          if (session.editing && questionById(id)?.condition(answers, ctx)) return;
          delete answers[id];
          const fu = questionById(id)?.followupText;
          if (fu) delete answers[fu.id];
        }
      });
      next = {
        ...next,
        answers,
        sequenceIds: session.sequenceIds.slice(0, session.index + 1),
        lockedAdaptiveIds: session.lockedAdaptiveIds.filter((id) => !removedIds.includes(id)),
        maxIndex: session.index,
        notice: "We updated a few later questions based on your answer.",
      };
    }
    setSession(next);
  };

  // Free-text boxes and location never change the path — just store the value.
  // The first typed character quietly starts loading the on-device model, so a
  // student who never types never downloads it.
  const handleText = (id, text) => {
    if (under13) return;
    preloadInterpreter();
    setSession({ ...session, answers: { ...session.answers, [id]: text } });
  };
  const handleActivityName = (cat, text) => {
    if (under13) return;
    preloadInterpreter();
    const names = { ...(session.answers.activity_names || {}), [cat]: text };
    setSession({ ...session, answers: { ...session.answers, activity_names: names } });
  };
  const handleLocation = (field, val) => {
    if (under13 && field === "zip") return;
    setSession({ ...session, answers: { ...session.answers, [field]: val } });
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
    if (!isAnswered(question, session.answers, ctx)) return;

    const { session: nextSession, done } = advanceSession(session, ctx);
    if (done) {
      finishQuestions(nextSession);
    } else {
      setSession(nextSession);
    }
  };

  // The last step before the roadmap: a replacement quiz asks what to keep.
  const submitQuiz = (finalSession) => {
    if (replacesFinishedQuiz) setFinishedEdit(finalSession);
    else completeQuiz(finalSession);
  };

  // After the last question: show "Here's what we heard" if the student's writing
  // gave us anything to confirm.
  const finishQuestions = async (finalSession) => {
    if (under13) {
      submitQuiz(finalSession);
      return;
    }
    setReading(true);
    const found = await interpret(finalSession.answers);
    setReading(false);
    const tags = startingTags(found, finalSession.answers.ai_tags);
    if (hasTags(tags)) setHeard({ session: finalSession, found, tags });
    else submitQuiz(finalSession);
  };

  const confirmHeard = (selected) => {
    const { session: finalSession, found } = heard;
    const ai_tags = confirmedTags(selected, found, finalSession.answers.ai_tags);
    setHeard(null);
    submitQuiz({ ...finalSession, answers: { ...finalSession.answers, ai_tags } });
  };

  const skipHeard = () => {
    const answers = { ...heard.session.answers };
    delete answers.ai_tags;
    const finalSession = { ...heard.session, answers };
    setHeard(null);
    submitQuiz(finalSession);
  };

  const exitQuiz = () => {
    if (!replacesFinishedQuiz) {
      navigate("/");
      return;
    }
    // Leaving discards it: the saved answers and roadmap were never changed.
    storage.setQuizSession(null);
    navigate(cameFrom || "/");
  };

  const startOver = () => {
    setConfirmStartOver(false);
    setSession(createRestartSession());
  };

  // `editChoice` is set when resubmitting an edit: "keep" or "fresh".
  const completeQuiz = (finalSession = session, editChoice = null) => {
    // Guest mode (under 13): never keep open text or ZIP, even if present.
    const answers = { ...finalSession.answers };
    if (under13) {
      UNDER13_REMOVED_ANSWERS.forEach((k) => delete answers[k]);
    }
    answers.quiz_date = new Date().toISOString();
    finalSession = { ...finalSession, answers, editing: false, restarting: false };

    // Read these before saving the new answers below.
    const keepEdits = editChoice === "keep";
    const previous = {
      roadmap: storage.getRoadmap(),
      answers: storage.getAnswers() || {},
      constraints: storage.getConstraints(),
    };

    const editedActivities = storage.getActivities();
    if (keepEdits && editedActivities) {
      // Keep the student's organizer; add only activities new to this quiz.
      const known = new Set(previous.answers.current_activities || []);
      storage.setActivities([...editedActivities, ...seedActivities(answers).filter((a) => !known.has(a.category))]);
    } else {
      // A new quiz resets the activity organizer so it re-seeds from these answers.
      storage.setActivities(null);
    }
    releaseInterpreter();
    if (editChoice) track(EVENTS.QUIZ_EDITED, { choice: editChoice });
    track(EVENTS.QUIZ_COMPLETED, { questions_answered: finalSession.sequenceIds.length });
    setSession({ ...finalSession, completed: true });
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

    const build = () => {
      const profile = buildProfile(finalSession.answers);
      const constraints = keepEdits ? carryConstraints(previous.constraints, previous.answers, answers) : {};
      // An old roadmap loses its generic items; their spots fill with real ECs.
      const base = keepEdits ? stripGeneric(previous.roadmap) : null;
      const roadmap = keepEdits
        ? rebuildKeepingEdits({
            roadmap: base,
            oldAnswers: previous.answers,
            newAnswers: answers,
            oldOverrides: previous.constraints,
            newOverrides: constraints,
            force: !!base.needsEcs,
            fillAll: !!base.needsEcs,
          })
        : generateRoadmap(answers);
      storage.setProfile(profile);
      storage.setRoadmap(roadmap);
      storage.setConstraints(constraints);
      setReady(true);
      setTimeout(() => navigate(cameFrom || "/profile"), 1500);
    };
    // The roadmap is built from real ECs only, so wait for them (and the animation).
    const attempt = () =>
      loadEcCatalog().then((list) => {
        if (!list.length) return setRetryBuild(() => () => {
          setRetryBuild(null);
          attempt();
        });
        build();
      });
    setTimeout(() => {
      clearInterval(iv);
      setLoadingStep(LOADING_STEPS.length - 1);
      attempt();
    }, 3200);
  };

  if (loading) {
    return <LoadingTransition step={loadingStep} ready={ready} onRetry={retryBuild} />;
  }

  if (reading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 bg-background">
        <div className="font-display text-3xl sm:text-4xl font-semibold">Got it.</div>
      </div>
    );
  }

  if (heard) {
    return <HeardScreen initialTags={heard.tags} onConfirm={confirmHeard} onSkip={skipHeard} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-0 inset-x-0 z-40 h-16 flex items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-semibold">Pathway</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent mt-1" />
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          {session.editing && (
            <button
              onClick={() => setConfirmStartOver(true)}
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
            >
              Start over with a blank quiz
            </button>
          )}
          <button
            onClick={exitQuiz}
            className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Exit quiz"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <QuizQuestion
        question={question}
        index={session.index}
        progressPercent={progressPercent}
        value={session.answers[question.id]}
        answers={session.answers}
        under13={under13}
        notice={session.notice}
        onAnswer={handleAnswer}
        onText={handleText}
        onLocation={handleLocation}
        onActivityName={handleActivityName}
        onContinue={handleContinue}
        onBack={handleBack}
        canBack={session.index > 0}
        isLast={isLast}
        finishLabel={replacesFinishedQuiz ? "Update my roadmap" : undefined}
      />

      <Dialog open={confirmStartOver} onOpenChange={setConfirmStartOver}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-semibold">Start over?</DialogTitle>
            <DialogDescription className="leading-relaxed">
              This starts a new quiz. Your answers and roadmap stay until you finish it.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-2.5">
            <button
              onClick={startOver}
              className="w-full px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Start over
            </button>
            <button
              onClick={() => setConfirmStartOver(false)}
              className="w-full px-5 py-3 rounded-full border border-border bg-card text-sm font-medium hover:border-foreground/30 transition-colors"
            >
              Cancel
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!finishedEdit} onOpenChange={(open) => !open && setFinishedEdit(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-semibold">Update your roadmap?</DialogTitle>
            <DialogDescription className="leading-relaxed">
              Keep my edits saves everything you've changed on your roadmap and only rebuilds the rest. Start fresh
              rebuilds the whole roadmap from your new answers, and your changes to it can't be recovered.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-2.5">
            <button
              onClick={() => completeQuiz(finishedEdit, "keep")}
              className="w-full px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Keep my edits (recommended)
            </button>
            <button
              onClick={() => completeQuiz(finishedEdit, "fresh")}
              className="w-full px-5 py-3 rounded-full border border-border bg-card text-sm font-medium hover:border-foreground/30 transition-colors"
            >
              Start fresh
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LoadingTransition({ step, ready, onRetry }) {
  if (onRetry) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5 bg-background">
        <div role="status" className="max-w-md text-center">
          <div className="font-display text-3xl sm:text-4xl font-semibold mb-3">We couldn't load ECs right now.</div>
          <p className="text-muted-foreground mb-6">Your answers are saved. Your roadmap is built from real programs, so it needs them to load first.</p>
          <button onClick={onRetry} className="px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
            Try again
          </button>
        </div>
      </div>
    );
  }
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