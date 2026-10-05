import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { storage } from "@/lib/storage";

const WORDS = ["Explore.", "Build.", "Experiment.", "Lead.", "Create.", "Discover.", "Go deeper."];

export default function Hero() {
  const navigate = useNavigate();
  const [wordIdx, setWordIdx] = React.useState(0);
  const [reduced, setReduced] = React.useState(false);
  const videoRef = React.useRef(null);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const iv = setInterval(() => setWordIdx((i) => (i + 1) % WORDS.length), reduced ? 10000 : 2200);
    return () => clearInterval(iv);
  }, [reduced]);

  const start = () => {
    const hasRoadmap = storage.hasRoadmap();
    navigate(hasRoadmap ? "/roadmap" : "/quiz");
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Background video */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster="https://assets.mixkit.co/videos/48166/48166-thumb-720-0.jpg"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        >
          <source src="https://assets.mixkit.co/videos/48166/48166-720.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full py-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background/60 backdrop-blur-sm mb-6"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-xs font-medium text-muted-foreground">A personalized roadmap, not a list of 200 extracurriculars</span>
          </motion.div>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-semibold leading-[1.05] tracking-tight text-balance">
            Don't just build a résumé.
            <br />
            <span className="relative inline-block">
              <span className="text-foreground">Build your </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={wordIdx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="text-accent italic"
                >
                  {WORDS[wordIdx]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-xl text-balance"
          >
            Find the experiences that fit you, figure out what to do first, and see how each step can lead to the next.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3"
          >
            <button
              onClick={start}
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-foreground text-background font-medium text-base hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-foreground/10"
            >
              Build My Roadmap
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-border bg-background/60 backdrop-blur-sm font-medium text-base hover:border-foreground/30 transition-all"
            >
              <Play size={16} /> See How It Works
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-5 text-sm text-muted-foreground"
          >
            No account needed. Free. Takes about 5 minutes.
          </motion.p>
        </div>
      </div>

      {/* scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 text-muted-foreground"
      >
        <span className="text-xs uppercase tracking-wider">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
          className="w-px h-8 bg-gradient-to-b from-muted-foreground to-transparent"
        />
      </motion.div>
    </section>
  );
}