// Explore ECs: the real ECs from the opportunities table. Search by name, narrow down
// with filters on each row's stored columns, and add an EC to a year, or, when you
// arrive from a roadmap card, swap it in for the EC you came from.
import React from "react";
import { Link, useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SearchX, ArrowRight, Search, X, ArrowRightLeft, Check, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import ExploreFilters, { EMPTY_FILTERS, SIMPLE_GROUPS, COST_OPTIONS } from "@/components/explore/ExploreFilters";
import ExploreCard from "@/components/explore/ExploreCard";
import ExplorePager from "@/components/explore/ExplorePager";

// ECs per page (founder, Dec 8, 2026), so nobody scrolls past hundreds of cards.
const PAGE_SIZE = 50;
import AddToRoadmapModal from "@/components/explore/AddToRoadmapModal";
import { FIELDS, EXPERIENCE_TYPES_FILTER } from "@/lib/taxonomy";
import { matchesFilters } from "@/lib/ecFilters";
import { interestFields } from "@/lib/interestFilters";
import { YEAR_LABELS } from "@/lib/roadmapYears";
import { storage } from "@/lib/storage";
import { listOpportunities } from "@/api/db";
import { opportunityToExperience } from "@/lib/opportunityCard";
import { useAddToRoadmap } from "@/hooks/useAddToRoadmap";

export default function Explore() {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const [params] = useSearchParams();
  // Coming back from an EC page restores the student's filters and scroll position.
  const [returning] = React.useState(() => (navigationType === "POP" ? storage.getExploreView() : null));
  // "See more ECs in …" on the roadmap opens this page with the student's fields filtered.
  const [filters, setFilters] = React.useState(
    () => returning?.filters || (params.get("mine") ? { ...EMPTY_FILTERS, fields: interestFields(storage.getAnswers() || {}) } : EMPTY_FILTERS)
  );
  const [query, setQuery] = React.useState(returning?.query ?? (params.get("q") || ""));
  const [savedOnly, setSavedOnly] = React.useState(!!returning?.savedOnly);
  const [savedIds, setSavedIds] = React.useState(() => storage.getSavedEcs());
  const [ecs, setEcs] = React.useState(null); // null while loading
  const [page, setPage] = React.useState(returning?.page || 1);
  const resultsTop = React.useRef(null);

  // Swap mode: arrived from a roadmap card's "Find something else".
  const replaceId = params.get("replace");
  const { roadmap, years, onRoadmapIds, replacing, replacingYear, pending, setPending, justAdded, suggestedYearFor, confirm } = useAddToRoadmap(replaceId);

  React.useEffect(() => {
    let cancelled = false;
    listOpportunities({}, { limit: 2000 }).then((rows) => {
      if (!cancelled) setEcs(rows.map(opportunityToExperience));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // The cards have to exist before the page can scroll back down to them.
  const loaded = ecs !== null;
  React.useEffect(() => {
    if (!returning || !loaded) return undefined;
    const frame = requestAnimationFrame(() => window.scrollTo({ top: returning.scrollY, behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [returning, loaded]);

  // How many ECs match one filter option on its own (drives counts and "Soon").
  const countOf = React.useCallback((partial) => (ecs || []).filter((e) => matchesFilters(e, { ...EMPTY_FILTERS, ...partial })).length, [ecs]);

  const q = query.trim().toLowerCase();
  const isSaved = (e) => savedIds.includes(e.id);
  const results = (ecs || []).filter((e) => matchesFilters(e, filters, q) && (!savedOnly || isSaved(e)));

  // A new search or filter starts again on page 1 (but not the restore on the way back).
  const narrowKey = JSON.stringify([filters, q, savedOnly]);
  const firstKey = React.useRef(narrowKey);
  React.useEffect(() => {
    if (narrowKey !== firstKey.current) {
      firstKey.current = narrowKey;
      setPage(1);
    }
  }, [narrowKey]);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageResults = results.slice(pageStart, pageStart + PAGE_SIZE);
  const goToPage = (p) => {
    setPage(p);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultsTop.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const optLabel = (key, v) => SIMPLE_GROUPS.find((g) => g.key === key)?.options.find((o) => o[0] === v)?.[1] || v;
  const allSubfields = FIELDS.flatMap((f) => f.subfields);
  const activeChips = [
    ...filters.fields.map((v) => ({ key: "fields", v, label: FIELDS.find((f) => f.key === v)?.label })),
    ...filters.subfields.map((v) => ({ key: "subfields", v, label: allSubfields.find((s) => s.key === v)?.label })),
    ...filters.types.map((v) => ({ key: "types", v, label: EXPERIENCE_TYPES_FILTER.find((t) => t.key === v)?.label })),
    ...(filters.cost ? [{ key: "cost", v: filters.cost, label: COST_OPTIONS.find((o) => o[0] === filters.cost)[1] }] : []),
    ...(filters.aid ? [{ key: "aid", v: true, label: "Financial aid" }] : []),
    ...(filters.stipend ? [{ key: "stipend", v: true, label: "Pays a stipend" }] : []),
    ...(filters.time ? [{ key: "time", v: filters.time, label: optLabel("time", filters.time) }] : []),
    ...["grade", "season", "format", "location", "application", "team", "level"].flatMap((k) =>
      filters[k].map((v) => ({ key: k, v, label: k === "grade" ? `${optLabel(k, v)} grade` : optLabel(k, v) }))
    ),
  ];

  const narrowing = !!q || activeChips.length > 0 || savedOnly;

  const removeChip = (c) =>
    setFilters((f) => {
      if (c.key === "cost" || c.key === "time") return { ...f, [c.key]: null };
      if (c.key === "aid" || c.key === "stipend") return { ...f, [c.key]: false };
      return { ...f, [c.key]: f[c.key].filter((x) => x !== c.v) };
    });

  const toggleSaved = (id) => {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    storage.setSavedEcs(next);
  };

  const ecPath = (slug) => `/ecs/${encodeURIComponent(slug)}${replaceId ? `?replace=${encodeURIComponent(replaceId)}` : ""}`;

  const openEc = (slug) => {
    storage.setExploreView({ filters, query, savedOnly, page: currentPage, scrollY: window.scrollY });
    navigate(ecPath(slug), { state: { fromExplore: true } });
  };

  let emptyMessage = "Nothing matches yet. Try a different word or remove a filter.";
  if (savedOnly && savedIds.length === 0) emptyMessage = "Nothing saved yet. Tap the heart on any EC to keep it here.";
  else if (ecs?.length === 0) emptyMessage = "We couldn't load ECs right now. Please try again in a moment.";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-2">Explore ECs</div>
          <h1 className="font-display text-3xl sm:text-5xl leading-tight text-balance">Find the ones that fit you.</h1>
        </motion.div>

        <ResearchTabs />

        {/* Swap banner */}
        {replacing && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-5 py-3.5">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <ArrowRightLeft size={15} className="text-accent flex-shrink-0" />
              <span className="text-muted-foreground">Replacing:</span>
              <span className="font-medium truncate">{replacing.name}</span>
              <span className="text-muted-foreground hidden sm:inline">· {YEAR_LABELS[replacingYear]} grade</span>
            </div>
            <Link to="/roadmap" className="text-sm font-medium underline underline-offset-4 hover:text-accent">
              Cancel
            </Link>
          </div>
        )}

        {/* Search */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ECs — try “robotics” or “research”"
              className="w-full h-14 rounded-full border border-border bg-card pl-12 pr-11 text-base placeholder:text-muted-foreground/80 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
              aria-label="Search ECs"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Filters: one horizontal row of dropdowns above the ECs */}
        <ExploreFilters filters={filters} setFilters={setFilters} countOf={countOf} />

        {/* Saved, then active filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => setSavedOnly((on) => !on)}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 rounded-full border text-xs font-medium px-3 py-1.5 transition-colors ${
              savedOnly ? "bg-foreground text-background border-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Heart size={12} className={savedOnly ? "fill-gold text-gold" : ""} /> Saved ({savedIds.length})
          </button>
          {activeChips.map((c) => (
            <button
              key={`${c.key}-${c.v}`}
              onClick={() => removeChip(c)}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background text-xs font-medium pl-3 pr-2 py-1.5"
            >
              {c.label} <X size={12} />
            </button>
          ))}
          {activeChips.length > 0 && (
            <button onClick={() => setFilters(EMPTY_FILTERS)} className="text-xs text-muted-foreground hover:text-foreground ml-1">
              Clear all
            </button>
          )}
        </div>

        {!loaded ? (
          <p className="text-center py-20 text-sm text-muted-foreground">Loading ECs…</p>
        ) : results.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <SearchX size={28} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">{emptyMessage}</p>
          </div>
        ) : (
          <section ref={resultsTop} className="scroll-mt-24">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-2xl">{narrowing ? "Results" : "All ECs"}</h2>
              <span className="text-sm text-muted-foreground tabular-nums">
                {pageCount > 1
                  ? `Showing ${pageStart + 1}–${pageStart + pageResults.length} of ${results.length} ECs`
                  : `${results.length} EC${results.length === 1 ? "" : "s"}`}
              </span>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {pageResults.map((e, i) => (
                <ExploreCard
                  key={e.id}
                  exp={e}
                  index={i}
                  added={onRoadmapIds.has(e.id)}
                  saved={isSaved(e)}
                  swapMode={!!replacing}
                  to={ecPath(e.slug)}
                  onOpen={() => openEc(e.slug)}
                  onToggleSaved={toggleSaved}
                  onAdd={() => setPending(e)}
                />
              ))}
            </div>
            <ExplorePager page={currentPage} count={pageCount} onChange={goToPage} />
          </section>
        )}
      </div>

      {/* Added confirmation */}
      <AnimatePresence>
        {justAdded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 rounded-full bg-foreground text-background pl-5 pr-2 py-2 shadow-xl"
            role="status"
          >
            <span className="text-sm inline-flex items-center gap-2">
              <Check size={14} className="text-gold" /> Added to {YEAR_LABELS[justAdded.year]} grade
            </span>
            <Link to="/roadmap" className="inline-flex items-center gap-1.5 rounded-full bg-background/15 hover:bg-background/25 px-3 py-1.5 text-sm font-medium">
              View roadmap <ArrowRight size={14} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm add / swap */}
      <AnimatePresence>
        {pending && (
          <AddToRoadmapModal
            exp={pending}
            mode={replacing ? "replace" : "add"}
            hasRoadmap={!!roadmap}
            years={years}
            suggestedYear={suggestedYearFor(pending)}
            replacing={replacing}
            replacingYear={replacingYear}
            onConfirm={confirm}
            onClose={() => setPending(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
