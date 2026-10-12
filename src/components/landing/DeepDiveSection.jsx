import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CARDS = [
  {
    id: "guides",
    title: "Guides",
    text: "Honest, practical guides on choosing, starting, and going deep in an activity.",
    cta: "Read the guides",
  },
  {
    id: "research",
    title: "Research tool",
    text: "Look up any activity or program and see what it involves, what it takes, and where it fits in a roadmap.",
    cta: "Explore research",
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
              <a
                href={`#${c.id}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep transition-colors hover:text-foreground"
              >
                {c.cta} <ArrowRight size={14} />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}