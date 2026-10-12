import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { storage } from "@/lib/storage";
import HeroSearch from "@/components/landing/HeroSearch";
import CredibilityPanel from "@/components/landing/CredibilityPanel";

export default function Hero() {
  const navigate = useNavigate();
  const start = () => navigate(storage.hasRoadmap() ? "/roadmap" : "/quiz");

  const scrollToHow = (e) => {
    e.preventDefault();
    document.querySelector("#how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-background">
      {/* faint black dot grid */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(10,10,10,0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* thin gold curve, drawing in from bottom-left toward the headline */}
      <svg
        aria-hidden
        className="absolute bottom-0 left-0 h-[70vh] w-[60vw]"
        viewBox="0 0 600 800"
        fill="none"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M-30 830 C 140 660, 40 460, 230 330 C 350 250, 470 170, 520 40"
          stroke="#C9A24A"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.55 }}
          transition={{ duration: 1.6, delay: 0.5, ease: "easeInOut" }}
        />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-28 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[11fr_9fr] lg:gap-16">
          {/* left: copy, search bar, actions */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-7 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep"
            >
              A Personalized Extracurricular Roadmap
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-[clamp(44px,5.2vw,80px)] leading-[1.04] text-foreground"
            >
              Don't just build a résumé.
              <br />
              Build your{" "}
              <span className="relative inline-block italic">
                path
                <motion.svg
                  aria-hidden
                  viewBox="0 0 140 14"
                  preserveAspectRatio="none"
                  fill="none"
                  className="absolute -bottom-[0.08em] left-0 h-[0.12em] w-full"
                >
                  <motion.path
                    d="M3 10 C 30 4, 55 12, 80 7 S 120 4, 137 8"
                    stroke="#C9A24A"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: 0.9, ease: "easeOut" }}
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-6 max-w-[540px] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            >
              Pathway gets to know your background, interests, and time — then builds a step-by-step plan of the
              activities that actually fit you. Not a list of thousands. A path.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 max-w-xl"
            >
              <HeroSearch />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <button
                onClick={start}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-base font-medium text-background transition-all hover:scale-[1.02] active:scale-95 sm:w-auto"
              >
                Build My Roadmap
                <span aria-hidden className="text-gold transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
              <a
                href="#how-it-works"
                onClick={scrollToHow}
                className="inline-flex w-full items-center justify-center rounded-full border border-foreground px-7 py-4 text-base font-medium text-foreground transition-colors hover:bg-champagne/40 sm:w-auto"
              >
                See how it works
              </a>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-5 text-sm text-muted-foreground"
            >
              Free · About 8 minutes · No account needed to start
            </motion.p>
          </div>

          {/* right: credibility panel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="w-full"
          >
            <CredibilityPanel />
          </motion.div>
        </div>
      </div>

      {/* scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="text-xs uppercase tracking-wider text-muted-foreground">Scroll</span>
        <motion.span
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className="h-9 w-px bg-foreground/50"
        />
      </motion.div>
    </section>
  );
}