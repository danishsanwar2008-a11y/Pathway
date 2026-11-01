import React from "react";

const TRUST_POINTS = [
  "Every named program links to its official page",
  "Built by a Purdue engineering student",
  "About 8 minutes",
  "Free, no account needed",
];

// Why trust Pathway: stops along the same dashed gold trail as the roadmap.
export default function CredibilityPanel() {
  return (
    <div className="relative mx-auto w-fit lg:w-full lg:max-w-5xl">
      <div
        aria-hidden
        className="absolute bottom-2 left-[5px] top-2 border-l-[1.5px] border-dashed border-gold-deep/50 lg:bottom-auto lg:left-0 lg:right-0 lg:top-1/2 lg:border-l-0 lg:border-t-[1.5px]"
      />
      <ul aria-label="Why trust Pathway" className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {TRUST_POINTS.map((point) => (
          <li key={point} className="flex items-center gap-2.5 text-sm text-muted-foreground lg:bg-background lg:px-3 lg:whitespace-nowrap">
            <span aria-hidden className="h-[11px] w-[11px] flex-shrink-0 rounded-full bg-gold-deep ring-[3px] ring-background" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
