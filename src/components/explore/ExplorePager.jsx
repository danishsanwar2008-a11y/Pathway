import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Page numbers to show: the first, the last, and the pages around the current one,
// with a gap ("…") wherever pages are skipped. 1 … 4 5 6 … 20
export function pageList(page, count) {
  const keep = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  // Near either end, show a few more so the row doesn't jump between 1 2 … and 1 2 3 4.
  if (page <= 3) [2, 3, 4].forEach((p) => p <= count && keep.add(p));
  if (page >= count - 2) [count - 1, count - 2, count - 3].forEach((p) => p >= 1 && keep.add(p));
  const sorted = [...keep].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
}

const base =
  "inline-flex items-center justify-center h-11 rounded-full text-[13px] font-medium tabular-nums transition-colors duration-150 [transition-timing-function:cubic-bezier(.2,.8,.2,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const idle = "border border-border bg-card text-foreground hover:bg-foreground/[0.06]";

// Page controls under the Explore results: Previous, page numbers, Next. Phones get
// "Page 3 of 20" between Previous and Next instead of the numbers.
export default function ExplorePager({ page, count, onChange }) {
  if (count <= 1) return null;
  const go = (p) => p >= 1 && p <= count && p !== page && onChange(p);
  return (
    <nav aria-label="Pages of ECs" className="mt-10 flex items-center justify-center gap-2">
      <button type="button" onClick={() => go(page - 1)} disabled={page === 1} className={`${base} ${idle} px-4 gap-1 disabled:opacity-40 disabled:pointer-events-none`}>
        <ChevronLeft size={16} aria-hidden /> Previous
      </button>

      <ol className="hidden sm:flex items-center gap-1.5">
        {pageList(page, count).map((p) =>
          typeof p === "string" ? (
            <li key={p} aria-hidden className="w-6 text-center text-[13px] text-muted-foreground">…</li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => go(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={`${base} min-w-11 px-3 ${p === page ? "bg-foreground text-background" : idle}`}
              >
                {p}
              </button>
            </li>
          )
        )}
      </ol>
      <span className="sm:hidden px-2 text-[13px] text-muted-foreground tabular-nums" aria-live="polite">
        Page {page} of {count}
      </span>

      <button type="button" onClick={() => go(page + 1)} disabled={page === count} className={`${base} ${idle} px-4 gap-1 disabled:opacity-40 disabled:pointer-events-none`}>
        Next <ChevronRight size={16} aria-hidden />
      </button>
    </nav>
  );
}
