import React from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { Check, Pause, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { stageLabel } from "@/lib/searchUtils";

const TRUST_LINES = [
  "Every listing links to the official program page",
  "Built by a Purdue engineering student who's been through it",
  "Free to start — no account needed",
];

// counts up from 0 over 1s, ease-out; final value immediately under reduced motion
function useCountUp(target, active, reduced) {
  const [val, setVal] = React.useState(0);
  React.useEffect(() => {
    if (target === null || target === undefined) return;
    if (reduced || !active) {
      if (reduced) setVal(target);
      return;
    }
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 1000);
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, reduced]);
  return val;
}

export default function CredibilityPanel() {
  const [items, setItems] = React.useState(null); // null = loading
  const [count, setCount] = React.useState(null);
  const [idx, setIdx] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const ref = React.useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await base44.entities.Opportunity.filter(
        { active: true },
        {
          limit: 30,
          fields: ["name", "category", "sub_category", "description", "source", "online_available", "location", "stage", "opportunity_type", "official_url"],
        }
      );
      if (cancelled) return;
      const complete = (page.items || [])
        .filter((o) => o.description && o.stage && o.category)
        .sort((a, b) => (b.opportunity_type === "named_opportunity" ? 1 : 0) - (a.opportunity_type === "named_opportunity" ? 1 : 0));
      setItems(complete.slice(0, 5));
    })();
    base44.entities.Opportunity.count({ active: true }).then((c) => {
      if (!cancelled) setCount(c);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // rotate every 6s
  React.useEffect(() => {
    if (!items || items.length <= 1 || paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items, paused]);

  const featured = items && items.length > 0 ? items[idx % items.length] : null;
  const shownCount = useCountUp(count, inView && count !== null, reduced);
  const shownStages = useCountUp(6, inView, reduced);

  return (
    <div ref={ref} className="w-full">
      {/* featured opportunity card */}
      <div className="relative rounded-[20px] border border-[#E7E3DA] bg-white p-8 shadow-[0_14px_40px_rgba(10,10,10,0.06)]">
        <p className="text-center font-display text-sm italic text-[#9C7A2E]">Featured this week</p>
        {featured ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={featured.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45 }}
              className="mt-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9C7A2E]">{featured.category}</p>
              <h3 className="mt-1.5 font-display text-[28px] font-semibold leading-tight text-foreground">
                {featured.name}
              </h3>
              {featured.source && <p className="mt-1 text-sm text-muted-foreground">{featured.source}</p>}
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{featured.description}</p>
              <div className="mt-4">
                <span className="inline-flex items-center rounded-full border border-line bg-champagne/40 px-3 py-1 text-[11px] font-medium text-foreground">
                  {featured.online_available ? "Online available" : "In person"}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            {items === null ? "Loading featured picks…" : "Featured picks appear once activities are added."}
          </p>
        )}
        {featured && (
          <div className="mt-5 flex justify-end">
            <span className="inline-flex items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 text-[11px] font-semibold text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Fits at: {stageLabel(featured.stage)} stage
            </span>
          </div>
        )}
      </div>

      {/* rotation controls */}
      {items && items.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play" : "Pause"}
            className="rounded-full border border-line bg-card p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <div className="flex items-center gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                aria-label={`Featured ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === idx % items.length ? "w-6 bg-gold" : "w-2 bg-muted-foreground/30"}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* stat tiles */}
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="rounded-[20px] bg-[#0A0A0A] p-7">
          <div className="font-display text-4xl font-semibold leading-none text-gold sm:text-5xl">
            {count === null ? "—" : shownCount}
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-white/70">Activities mapped to roadmap stages</p>
        </div>
        <div className="rounded-[20px] bg-[#C9A24A] p-7">
          <div className="font-display text-4xl font-semibold leading-none text-[#0A0A0A] sm:text-5xl">
            {shownStages} stages
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#0A0A0A]/70">
            From first interest to your signature achievement
          </p>
        </div>
      </div>

      {/* trust strip */}
      <ul className="mt-5 space-y-2">
        {TRUST_LINES.map((t) => (
          <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
            <Check size={14} className="mt-[3px] flex-shrink-0 text-[#9C7A2E]" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}