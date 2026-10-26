import React from "react";
import { motion } from "framer-motion";

const ROWS = [
  ["Thousands of listings to sort through", "A focused set of activities chosen for you!"],
  ["Same results for everyone", "Built from your background and goals"],
  ["No order", "A clear sequence: foundation → signature"],
  ["You figure out the next step", "Your next step is always shown"],
];

export default function ComparisonSection() {
  return (
    <section className="border-t border-border/60 bg-white px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">Why Pathway</p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-balance sm:text-4xl md:text-5xl">
            Directories give you thousands of options. Pathway gives you a plan.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-12 rounded-[24px] border border-line bg-card p-6 sm:p-10"
        >
          {/* desktop column headers */}
          <div className="mb-3 hidden gap-6 md:grid md:grid-cols-2">
            <div className="text-sm font-semibold text-muted-foreground">A typical directory</div>
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="h-2 w-2 rounded-full bg-gold" /> Pathway
            </div>
          </div>
          {ROWS.map(([dir, path], i) => (
            <div
              key={i}
              className="space-y-2 border-t border-line py-4 md:grid md:grid-cols-2 md:items-center md:gap-6 md:space-y-0"
            >
              <div className="text-sm leading-relaxed text-muted-foreground">{dir}</div>
              <div className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-foreground">
                <span className="mt-[7px] h-2 w-2 flex-shrink-0 rounded-full bg-gold" />
                <span>{path}</span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}