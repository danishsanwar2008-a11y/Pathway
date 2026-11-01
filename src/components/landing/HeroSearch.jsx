import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { searchOpportunities } from "@/api/db";
import { EXPERIENCE_TYPES, FIELD_LABELS, STAGE_LABELS } from "@/lib/experienceLibrary";
import { stageLabel } from "@/lib/searchUtils";

// `short` fits a phone, where the full line would be cut off.
const PLACEHOLDERS = [
  { full: "Search any EC — try 'robotics' or 'MIT Beaver Works'", short: "Search any EC — try 'robotics'" },
  { full: "Search any EC — try 'research internship'", short: "Try 'research'" },
  { full: "Search any EC — try 'debate'", short: "Try 'debate'" },
  { full: "Search any EC — try 'summer program'", short: "Try 'summer program'" },
];

// Our EC library holds the generic ECs until the full database is loaded, so a search
// finds those too. Each word has to appear somewhere in the EC.
function searchLibrary(term) {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  return EXPERIENCE_TYPES.filter((e) => {
    const text = `${e.name} ${e.subCategory} ${FIELD_LABELS[e.category] || ""}`.toLowerCase();
    return words.every((w) => text.includes(w));
  }).map((e) => ({
    id: e.id,
    name: e.name,
    category: FIELD_LABELS[e.category],
    sub_category: e.subCategory,
    stageText: STAGE_LABELS[e.stage],
    fromLibrary: true,
  }));
}

export default function HeroSearch() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState(null); // null = dropdown closed
  const [focused, setFocused] = React.useState(false);
  const [phIdx, setPhIdx] = React.useState(0);
  const boxRef = React.useRef(null);
  const timerRef = React.useRef(null);

  // rotating placeholder, every 3s
  React.useEffect(() => {
    if (reduceMotion) return undefined;
    const t = setInterval(() => setPhIdx((i) => (i + 1) % PLACEHOLDERS.length), 3000);
    return () => clearInterval(t);
  }, [reduceMotion]);

  // close dropdown on outside click
  React.useEffect(() => {
    if (results === null) return;
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setResults(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [results]);

  const runSearch = async (term) => {
    const q = term.trim();
    if (!q) {
      setResults(null);
      return;
    }
    const fromDatabase = await searchOpportunities(q, { limit: 6 });
    setResults([...fromDatabase, ...searchLibrary(q)].slice(0, 6));
  };

  const onChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => runSearch(v), 250);
  };

  const inExplore = (term) => `/explore?q=${encodeURIComponent(term)}`;
  const inSearch = (term) => `/search?q=${encodeURIComponent(term)}`;

  // Search results only cover the database, so anything else opens in Explore ECs.
  const submit = async () => {
    const q = query.trim();
    if (!q) return;
    clearTimeout(timerRef.current);
    setResults(null);
    const found = await searchOpportunities(q, { limit: 1 });
    navigate(found.length > 0 ? inSearch(q) : inExplore(q));
  };

  const openResult = (result) => {
    setResults(null);
    navigate(result.fromLibrary ? inExplore(result.name) : inSearch(result.name));
  };

  const placeholder = PLACEHOLDERS[phIdx];

  return (
    <div ref={boxRef} className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`flex h-[64px] sm:h-[72px] items-center rounded-full border bg-warm pl-5 pr-2 shadow-[0_8px_24px_hsl(var(--foreground)/0.05)] transition-all sm:pl-7 ${
          focused ? "border-gold ring-2 ring-gold/40" : "border-line"
        }`}
      >
        <Search size={20} className="flex-shrink-0 text-gold-deep" />
        <div className="relative min-w-0 flex-1">
          <input
            value={query}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setResults(null);
            }}
            aria-label="Search ECs"
            className="h-[60px] w-full bg-transparent pl-3 text-base text-foreground outline-none sm:pl-4 sm:text-lg"
          />
          {query === "" && !focused && (
            <div className="pointer-events-none absolute left-3 right-0 top-1/2 -translate-y-1/2 overflow-hidden sm:left-4">
              <AnimatePresence mode="wait">
                <motion.span
                  key={phIdx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="block truncate text-base text-muted-foreground sm:text-lg"
                >
                  <span className="sm:hidden">{placeholder.short}</span>
                  <span className="hidden sm:inline">{placeholder.full}</span>
                </motion.span>
              </AnimatePresence>
            </div>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="flex h-[48px] w-[48px] sm:h-[56px] sm:w-[56px] flex-shrink-0 items-center justify-center rounded-full bg-foreground transition-transform hover:scale-105 active:scale-95"
        >
          <span aria-hidden className="text-lg text-gold">
            →
          </span>
        </button>
      </form>

      {/* live results dropdown */}
      <AnimatePresence>
        {results !== null && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-3xl border border-line bg-warm shadow-[0_20px_50px_hsl(var(--foreground)/0.12)]"
          >
            {results.length === 0 ? (
              <div className="px-6 py-4 text-sm text-muted-foreground">
                No match yet —{" "}
                <Link to="/quiz" className="font-semibold text-gold-deep hover:text-foreground">
                  the quiz can find what fits you →
                </Link>
              </div>
            ) : (
              <>
                <div className="max-h-[340px] overflow-y-auto">
                  {results.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => openResult(r)}
                      className="flex w-full items-start justify-between gap-3 border-b border-line/60 px-6 py-3 text-left transition-colors last:border-b-0 hover:bg-secondary/40"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">{r.name}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {[r.category, r.sub_category].filter(Boolean).join(" · ") || "Activity"}
                        </div>
                      </div>
                      {(r.stageText || r.stage) && (
                        <span className="mt-0.5 flex-shrink-0 rounded-full border border-gold/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold-deep">
                          {r.stageText || stageLabel(r.stage)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="border-t border-line px-6 py-3 text-center text-xs text-muted-foreground">
                  Not sure what to search?{" "}
                  <Link to="/quiz" className="font-semibold text-gold-deep hover:text-foreground">
                    Build My Roadmap →
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
