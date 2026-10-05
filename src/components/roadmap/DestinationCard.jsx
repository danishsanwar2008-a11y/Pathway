import React from "react";

// Shown when no selective/signature experience currently fits the student's
// grade or constraints — an honest converging point instead of a fabricated one.
export default function DestinationCard() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 p-5 text-center">
      <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded-full border border-border inline-block">
        Ahead
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug mt-2 text-balance">
        Selective opportunities
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed mt-1">
        Your branches converge here. These unlock as you build experience in the years ahead.
      </p>
    </div>
  );
}