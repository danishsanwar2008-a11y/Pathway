import React from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { storage } from "@/lib/storage";
import HeroSearch from "@/components/landing/HeroSearch";
import CredibilityPanel from "@/components/landing/CredibilityPanel";
import HeroExamples from "@/components/landing/HeroExamples";

export default function Hero() {
  const navigate = useNavigate();
  const start = () => navigate(storage.hasRoadmap() ? "/roadmap" : "/quiz");

  const scrollToHow = (e) => {
    e.preventDefault();
    document.querySelector("#how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-background">
      {/* faint black dot grid */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-8">
        <HeroExamples />

        {/* Search first: above the button and headline, so it opens over them */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-20"
        >
          <HeroSearch />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-5 flex justify-center"
        >
          <Link
            to="/explore"
            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all hover:scale-[1.02] active:scale-95"
          >
            Take me to the Research Tool
            <span aria-hidden className="text-gold transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </motion.div>

        <div className="mt-12 text-center sm:mt-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep"
          >
            Real programs from official sites
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-display text-[clamp(40px,5.6vw,72px)] xl:text-[min(4.05vw,60.5px)] leading-[1.04] text-foreground text-balance"
          >
            Explore the extracurricular{" "}
            <span className="relative inline-block italic">
              library
              <motion.svg
                aria-hidden
                viewBox="0 0 140 14"
                preserveAspectRatio="none"
                fill="none"
                className="absolute -bottom-[0.08em] left-0 h-[0.12em] w-full"
              >
                <motion.path
                  d="M3 10 C 30 4, 55 12, 80 7 S 120 4, 137 8"
                  stroke="hsl(var(--gold))"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.9, ease: "easeOut" }}
                />
              </motion.svg>
            </span>
            <br />
            and build your roadmap.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mx-auto mt-6 max-w-[620px] text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            Search real programs with their cost, format and who can apply. Pick the ones you want, and Pathway
            lays them out year by year, with first steps for each.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-8 flex flex-col items-center gap-3"
          >
            <button
              onClick={start}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-semibold text-foreground transition-all hover:scale-[1.02] active:scale-95 sm:w-auto"
            >
              Build My Roadmap
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
            <a
              href="#how-it-works"
              onClick={scrollToHow}
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              See how it works
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          // On wide screens the EC columns run down beside the headline, so the trust row
          // sits below them.
          className="mt-12 xl:mt-[138px]"
        >
          <CredibilityPanel />
        </motion.div>
      </div>
    </section>
  );
}
