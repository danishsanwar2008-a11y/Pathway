import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, List, Route, Brain, Filter, Shuffle, Eye, Shield, Wallet, Clock, MapPin, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/landing/Hero";
import ScrollStory from "@/components/landing/ScrollStory";
import MiniRoadmap from "@/components/landing/MiniRoadmap";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

export default function Landing() {
  const navigate = useNavigate();

  React.useEffect(() => {
    if (storage.hasRoadmap()) track(EVENTS.RETURN_VISIT, {});
  }, []);

  const start = () => {
    const hasRoadmap = storage.hasRoadmap();
    navigate(hasRoadmap ? "/roadmap" : "/quiz");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <ScrollStory />

      {/* NOT ANOTHER LIST */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 border-t border-border/60">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep mb-3">Not another list</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight text-balance">
              Thousands of extracurriculars exist.
              <br />You don't need thousands.
            </h2>
            <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
              You need the right ones, in the right order, for you.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-border bg-card p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-secondary text-muted-foreground rounded-bl-xl">
                Other platforms
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                  <List size={18} className="text-muted-foreground" />
                </div>
                <span className="font-medium text-muted-foreground">The usual approach</span>
              </div>
              <div className="space-y-3 text-sm">
                <Step text="Take a short quiz" muted />
                <div className="text-muted-foreground/50">↓</div>
                <Step text="Get 200 extracurriculars" muted />
                <div className="text-muted-foreground/50">↓</div>
                <Step text="Feel overwhelmed" muted />
                <div className="text-muted-foreground/50">↓</div>
                <Step text="Still don't know what to do first" muted />
              </div>
            </div>

            <div className="rounded-3xl border-2 border-foreground bg-foreground text-background p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-gold text-foreground rounded-bl-xl">
                Pathway
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-background/10 flex items-center justify-center">
                  <Route size={18} />
                </div>
                <span className="font-medium">The Pathway approach</span>
              </div>
              <div className="space-y-3 text-sm">
                <Step text="Take a meaningful quiz" />
                <div className="text-background/40">↓</div>
                <Step text="Understand you" />
                <div className="text-background/40">↓</div>
                <Step text="Get 5–6 experiences that fit" />
                <div className="text-background/40">↓</div>
                <Step text="See them as a roadmap" />
                <div className="text-background/40">↓</div>
                <Step text="Know exactly what to do next" highlight />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-28 px-5 sm:px-8 bg-secondary/40 border-t border-border/60">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep mb-3">How it works</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight">
              From "I don't know" to "I know what's next."
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Brain, title: "Answer honestly", text: "15 questions about you — what you enjoy, how you learn, what you have time and budget for." },
              { icon: Sparkles, title: "Get understood", text: "We build a profile from your answers — every trait backed by evidence, not invented." },
              { icon: Route, title: "See your roadmap", text: "5–6 experiences, organized into a progression, with why each step exists." },
              { icon: ArrowRight, title: "Take the first step", text: "One clear next move. Edit, remix, or reject anything. No account needed." },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-foreground text-background flex items-center justify-center mb-4">
                  <s.icon size={18} />
                </div>
                <div className="text-xs font-bold text-muted-foreground mb-1">0{i + 1}</div>
                <h3 className="font-display text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALIZED ROADMAP VISUAL */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 border-t border-border/60">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep mb-3">Your personalized roadmap</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight max-w-2xl mx-auto text-balance">
              A path, not a pile.
            </h2>
            <p className="mt-5 text-muted-foreground max-w-xl mx-auto">
              Each step connects to the next. Hover to explore. This is an example — yours will be built from your answers.
            </p>
          </motion.div>

          <div className="rounded-3xl border border-border bg-gradient-to-br from-card to-secondary/30 p-8 sm:p-12">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Example · Engineering</span>
            </div>
            <MiniRoadmap interactive />
            <div className="mt-10 text-center">
              <button
                onClick={start}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-medium hover:scale-[1.02] transition-all"
              >
                Build my own <ArrowRight size={16} className="text-gold transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT MAKES PATHWAY DIFFERENT */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 bg-secondary/40 border-t border-border/60">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep mb-3">What makes Pathway different</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight">
              Built for relevance, not volume.
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { icon: Filter, title: "Constraints that actually fit", text: "Budget, hours, travel, and online preferences shape every recommendation. Change one — the roadmap rebuilds." },
              { icon: Shuffle, title: "Remix anytime", text: "Want more hands-on? More research? Less time? Remix reshapes your roadmap without losing the logic." },
              { icon: Eye, title: "Why, not just what", text: "Every step explains why it's there, why now, and what it leads to. Nothing is random." },
              { icon: Shield, title: "No fabricated opportunities", text: "We recommend experience types you can actually start. No invented programs, deadlines, or costs." },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-border bg-card p-6 flex gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center flex-shrink-0">
                  <s.icon size={18} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold mb-1.5">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PARENT VALUE */}
      <section id="opportunities" className="py-20 sm:py-28 px-5 sm:px-8 border-t border-border/60">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-foreground text-background p-8 sm:p-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold mb-3">For parents</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight max-w-2xl text-balance">
              Stop guessing which experiences are worth your child's time and money.
            </h2>
            <p className="mt-5 text-background/70 max-w-xl leading-relaxed">
              Pathway organizes fit, timing, cost, and commitment into one clear progression — so you can see why each experience
              matters, what it costs, and what it builds toward.
            </p>
            <div className="mt-8 grid sm:grid-cols-3 gap-4">
              {[
                { icon: Wallet, label: "Cost transparency", text: "See verified costs and financial aid before committing." },
                { icon: Clock, label: "Time that fits", text: "Recommendations respect your child's actual weekly hours." },
                { icon: MapPin, label: "Realistic options", text: "Local-first. Not just famous national programs." },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-background/10 p-5">
                  <s.icon size={18} className="text-gold mb-3" />
                  <div className="font-medium text-sm mb-1">{s.label}</div>
                  <div className="text-xs text-background/60 leading-relaxed">{s.text}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 sm:py-32 px-5 sm:px-8 border-t border-border/60 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-tight text-balance">
            Don't just build a résumé.
            <br />
            <span className="italic">Build your path.</span>
          </h2>
          <p className="mt-6 text-lg text-muted-foreground text-balance">
            Five minutes from now, you could know what to do next.
          </p>
          <button
            onClick={start}
            className="group mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-foreground text-background font-medium text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-foreground/10"
          >
            Build My Roadmap <ArrowRight size={20} className="text-gold transition-transform group-hover:translate-x-1" />
          </button>
          <p className="mt-4 text-sm text-muted-foreground">No account. Free. Private.</p>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}

function Step({ text, muted, highlight }) {
  return (
    <div className={`flex items-center gap-2 ${muted ? "text-muted-foreground" : ""} ${highlight ? "text-gold font-medium" : ""}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${highlight ? "bg-gold" : muted ? "bg-muted-foreground/40" : "bg-background/40"}`} />
      <span>{text}</span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-semibold uppercase tracking-[0.2em]">Pathway</span>
          <span className="h-1.5 w-1.5 rounded-full bg-gold mt-0.5" />
        </div>
        <p className="text-xs text-muted-foreground text-center sm:text-right">
          A personalized extracurricular roadmap. No data sold. No account required. Clear your data anytime.
        </p>
      </div>
    </footer>
  );
}