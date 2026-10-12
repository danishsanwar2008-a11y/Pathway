import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { escapeRe, stageLabel } from "@/lib/searchUtils";

const PLACEHOLDERS = [
  'Search an activity — try "robotics"',
  'Try "research internship"',
  'Try "Model UN"',
  'Try "summer engineering program"',
];
const CHIPS = ["Research", "Engineering", "Leadership", "Business"];

export default function HeroSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState(null); // null = dropdown closed
  const [focused, setFocused] = React.useState(false);
  const [phIdx, setPhIdx] = React.useState(0);
  const boxRef = React.useRef(null);
  const timerRef = React.useRef(null);

  // rotating placeholder, every 3s
  React.useEffect(() => {
    const t = setInterval(() => setPhIdx((i) => (i + 1) % PLACEHOLDERS.length), 3000);
    return () => clearInterval(t);
  }, []);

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
    const re = escapeRe(q);
    const page = await base44.entities.Opportunity.filter(
      {
        active: true,
        $or: [
          { name: { $regex: re, $options: "i" } },
          { category: { $regex: re, $options: "i" } },
          { sub_category: { $regex: re, $options: "i" } },
        ],
      },
      { limit: 6 }
    );
    setResults(page.items || []);
  };

  const onChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => runSearch(v), 250);
  };

  const submit = () => {
    if (!query.trim()) return;
    setResults(null);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const openResult = (name) => {
    setResults(null);
    navigate(`/search?q=${encodeURIComponent(name)}`);
  };

  return (
    <div ref={boxRef} className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`flex h-[60px] items-center rounded-full border bg-white pl-4 pr-1.5 shadow-[0_8px_24px_rgba(10,10,10,0.05)] transition-all ${
          focused
            ? "border-[#C9A24A] shadow-[inset_0_0_0_0.5px_#C9A24A,0_12px_32px_rgba(201,162,74,0.16)]"
            : "border-[#E7E3DA]"
        }`}
      >
        <Search size={18} className="flex-shrink-0 text-foreground" />
        <div className="relative min-w-0 flex-1">
          <input
            value={query}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setResults(null);
            }}
            aria-label="Search activities"
            className="h-[58px] w-full bg-transparent pl-3 text-sm text-foreground outline-none sm:text-[15px]"
          />
          {query === "" && !focused && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={phIdx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="block whitespace-nowrap text-sm text-muted-foreground sm:text-[15px]"
                >
                  {PLACEHOLDERS[phIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-full bg-foreground transition-transform hover:scale-105 active:scale-95"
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
            className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_50px_rgba(10,10,10,0.12)]"
          >
            {results.length === 0 ? (
              <div className="px-4 py-4 text-sm text-muted-foreground">
                No match yet —{" "}
                <Link to="/quiz" className="font-semibold text-gold-deep hover:text-foreground">
                  the quiz can find what fits you →
                </Link>
              </div>
            ) : (
              <>
                <div className="max-h-[320px] overflow-y-auto">
                  {results.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => openResult(r.name)}
                      className="flex w-full items-start justify-between gap-3 border-b border-line/60 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-secondary/40"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">{r.name}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {[r.category, r.sub_category].filter(Boolean).join(" · ") || "Activity"}
                        </div>
                      </div>
                      {r.stage && (
                        <span className="mt-0.5 flex-shrink-0 rounded-full border border-gold/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold-deep">
                          {stageLabel(r.stage)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="border-t border-line px-4 py-3 text-center text-xs text-muted-foreground">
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

      {/* quick-filter chips */}
      <div className="mt-3 flex flex-wrap gap-2">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => navigate(`/search?q=${encodeURIComponent(chip)}`)}
            className="rounded-full border border-[#E7E3DA] bg-white px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-[#C9A24A]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}