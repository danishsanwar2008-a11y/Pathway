import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Example question titles drawn from the real quiz.
const QUESTIONS = [
  "What grade are you in?",
  "Where do you feel most at home?",
  "What have you already tried?",
  "How much time can you really give?",
];

const FAN = [
  { rotate: -8, x: -70, y: 14 },
  { rotate: -2.5, x: -24, y: 4 },
  { rotate: 2.5, x: 24, y: 4 },
  { rotate: 8, x: 70, y: 14 },
];

export default function QuizSection() {
  return (
    <section id="take-the-quiz" className="bg-background px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">The Quiz</p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-balance sm:text-4xl md:text-5xl">
            Most quizzes ask what you like. Ours asks who you are.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Pathway asks about your grade, your background, what your school offers, what you've already done, how much
            time you really have, and where you're curious — then adapts as you answer.
          </p>
        </motion.div>

        {/* fanning question cards */}
        <div className="relative mx-auto mt-14 h-[150px] w-full max-w-md">
          {QUESTIONS.map((q, i) => (
            <div key={q} className="absolute left-1/2 top-1/2 -ml-[128px] -mt-[36px] h-[72px] w-64">
              <motion.div
                initial={{ rotate: 0, x: 0, y: 0, opacity: 0 }}
                whileInView={{ opacity: 1, rotate: FAN[i].rotate, x: FAN[i].x, y: FAN[i].y }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ type: "spring", stiffness: 110, damping: 17, delay: i * 0.08 }}
                className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-line bg-card px-4 shadow-[0_10px_24px_rgba(10,10,10,0.05)]"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Question {i + 1}
                </span>
                <span className="mt-0.5 text-sm font-medium text-foreground">{q}</span>
              </motion.div>
            </div>
          ))}
        </div>

        {/* thin gold progress line */}
        <div className="mx-auto mt-10 h-[2px] w-44 overflow-hidden rounded-full bg-line">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.45, ease: "easeOut" }}
            className="h-full w-full origin-left bg-gold"
          />
        </div>

        <div className="mt-10">
          <Link
            to="/quiz"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-all hover:scale-[1.02] active:scale-95 sm:w-auto"
          >
            Start the quiz <span aria-hidden className="text-gold">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}