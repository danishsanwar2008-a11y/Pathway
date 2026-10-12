import React from "react";
import { motion } from "framer-motion";

export default function FinalCta({ onStart }) {
  return (
    <section className="relative bg-[#0A0A0A] px-5 py-24 text-center sm:py-28">
      {/* thin gold line across the top edge */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gold" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-2xl"
      >
        <h2 className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
          Your path starts with one quiz.
        </h2>
        <button
          onClick={onStart}
          className="mt-9 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-base font-medium text-[#0A0A0A] transition-all hover:scale-[1.02] active:scale-95 sm:w-auto"
        >
          Build My Roadmap <span aria-hidden className="text-gold">→</span>
        </button>
      </motion.div>
    </section>
  );
}