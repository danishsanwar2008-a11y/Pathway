import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CARDS = [
  {
    id: "guides-card",
    title: "Guides",
    text: "Honest, practical guides on choosing, starting, and going deep in an activity.",
    cta: "Read the guides",
    href: "#guides",
  },
  {
    id: "research",
    title: "Research tool",
    text: "Take the quiz, get a roadmap built around you, then explore and swap in the ECs that fit.",
    cta: "Take the quiz",
    to: "/quiz",
  },
];

export default function DeepDiveSection() {
  return (
    <section id="guides" className="border-t border-border/60 bg-background px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">Go Deeper</p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-balance sm:text-4xl md:text-5xl">
            Understand every step before you take it.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {CARDS.map((c, i) => (
            <motion.div
              key={c.id}
              id={c.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-[20px] border border-line bg-card p-8 transition-all duration-200 hover:-translate-y-1 hover:border-[#C9A24A]"
            >
              <h3 className="font-display text-2xl font-semibold">{c.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              {c.to ? (
                <Link
                  to={c.to}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep transition-colors hover:text-foreground"
                >
                  {c.cta} <ArrowRight size={14} />
                </Link>
              ) : (
                <a
                  href={c.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep transition-colors hover:text-foreground"
                >
                  {c.cta} <ArrowRight size={14} />
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}