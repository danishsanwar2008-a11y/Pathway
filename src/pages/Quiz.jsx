import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import AgeGate from "@/components/AgeGate";
import QuizQuestion from "@/components/quiz/QuizQuestion";
import { buildQuizSequence, CORE_QUESTIONS, ADAPTIVE_QUESTIONS } from "@/lib/quizData";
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
  const [answers, setAnswers] = React.useState(storage.getAnswers() || {});
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [started, setStarted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState(0);

  const sequence = React.useMemo(() => buildQuizSequence(answers), [answers]);
  const total = sequence.length;

  // Start tracking
  React.useEffect(() => {
    if (ageGate && !started) {
      setStarted(true);
      track(EVENTS.QUIZ_STARTED, {});
    }
  }, [ageGate, started]);

  // Track question viewed
  React.useEffect(() => {
    if (started && currentIndex < total) {
      track(EVENTS.QUIZ_QUESTION_VIEWED, { question_id: sequence[currentIndex]?.id, index: currentIndex });
    }
  }, [currentIndex, started]);

  // Dropoff tracking on unmount
  React.useEffect(() => {
    return () => {
      if (started && !loading && currentIndex < total) {
        track(EVENTS.QUIZ_DROPOFF_QUESTION, { question_id: sequence[currentIndex]?.id, index: currentIndex });
      }
    };
    // eslint-disable-next-line
  }, []);

  if (!ageGate) {
    return <AgeGate onDone={(is13) => setAgeGate(storage.getAgeGate())} />;
  }

  const handleAnswer = (value, advance = false) => {
    const q = sequence[currentIndex];
    const newAnswers = { ...answers, [q.id]: value };
    setAnswers(newAnswers);
    storage.setAnswers(newAnswers);

    if (advance || q.type === "single") {
      // move next after a short delay for single-select
      const goNext = () => {
        if (currentIndex < total - 1) {
          setCurrentIndex((i) => i + 1);
        } else {
          completeQuiz(newAnswers);
        }
      };
      if (q.type === "single") {
        setTimeout(goNext, 250);
      } else {
        goNext();
      }
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const completeQuiz = (finalAnswers) => {
    track(EVENTS.QUIZ_COMPLETED, { questions_answered: total });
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
      const profile = buildProfile(finalAnswers);
      const roadmap = generateRoadmap(finalAnswers);
      storage.setProfile(profile);
      storage.setRoadmap(roadmap);
      storage.setConstraints({});
      clearInterval(iv);
      navigate("/profile");
    }, 3200);
  };

  if (loading) {
    return <LoadingTransition step={loadingStep} />;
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
        question={sequence[currentIndex]}
        index={currentIndex}
        total={total}
        value={answers[sequence[currentIndex]?.id]}
        onAnswer={handleAnswer}
        onBack={handleBack}
        canBack={currentIndex > 0}
      />
    </div>
  );
}

function LoadingTransition({ step }) {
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