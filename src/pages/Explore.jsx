// Explore ECs — the second tab of the Research Tool. Same experience library
// and engine as the roadmap. Search by name, narrow down with nested dropdown
// filters, and add an EC to a year — or, when you arrive from a roadmap card,
// swap it in for the EC you came from.
import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SearchX, ArrowRight, Search, X, ArrowRightLeft, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import ExploreFilters, { EMPTY_FILTERS, SIMPLE_GROUPS, COST_OPTIONS } from "@/components/explore/ExploreFilters";
import { FIELDS, EXPERIENCE_TYPES_FILTER } from "@/lib/taxonomy";
import ExploreCard from "@/components/explore/ExploreCard";
import AddToRoadmapModal from "@/components/explore/AddToRoadmapModal";
import NodeDetailPanel from "@/components/roadmap/NodeDetailPanel";
import { EXPERIENCE_TYPES, FIELD_LABELS, LEVEL_LABELS } from "@/lib/experienceLibrary";
import { parseConstraints, scoreExperiences, addExperienceToRoadmap, replaceNodeWithExperience } from "@/lib/recommendationEngine";
import { fitSummary } from "@/lib/explanationGenerator";
import { visibleYears, yearOf, freezePlacements, STAGE_RANK, YEAR_LABELS } from "@/lib/roadmapYears";
import { track, EVENTS } from "@/lib/analytics";
import { storage } from "@/lib/storage";

const EMPTY = { fields: [], types: [], cost: null, time: null, level: [], format: [], location: [] };

const GROUPS = [
  { key: "cost", label: "Budget", single: true, options: [["free", "Free"], ["under100", "Under $100"], ["under500", "Under $500"], ["under2000", "Under $2,000"]] },
  { key: "time", label: "Time per week", single: true, options: [["lt2", "Under 2 hours"], ["2-5", "2–5 hours"], ["5-10", "5–10 hours"], ["10+", "10+ hours"]] },
  { key: "level", label: "Level", options: [["accessible", "Beginner"], ["development", "Intermediate"], ["real_world", "Advanced"], ["selective", "Selective"], ["signature", "Signature"]] },
  { key: "format", label: "Format", options: [["in_person", "In person"], ["online", "Online"], ["hybrid", "Hybrid"]] },
  { key: "location", label: "Location", options: [["local", "Local"], ["nearby", "Nearby"], ["regional", "Regional"], ["online", "Online"]] },
];

const formatOf = (e) => (e.onlineAvailable ? (e.travelRequired === "none" ? "online" : "hybrid") : "in_person");

function matches(e, f, q) {
  if (q) {
    const hay = `${e.name} ${e.description} ${e.subCategory} ${FIELD_LABELS[e.category] || ""}`.toLowerCase();
    if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  if (f.fields.length || f.types.length) {
    const inField = f.fields.includes(e.category);
    const inType = f.types.includes(`${e.category}::${e.subCategory}`);
    if (!inField && !inType) return false;
    // If a field is picked AND some of its types are picked, narrow to those types.
    const pickedTypesInField = f.types.filter((t) => t.startsWith(`${e.category}::`));
    if (inField && pickedTypesInField.length && !inType) return false;
  }
  if (f.level.length && !f.level.includes(e.difficulty)) return false;
  if (f.cost) {
    const max = e.cost?.max ?? 0;
    const cap = { free: 0, under100: 100, under500: 500, under2000: 2000 }[f.cost];
    if (max > cap) return false;
  }
  if (f.time) {
    const max = e.weeklyHours?.max ?? 0;
    if (f.time === "lt2" && max > 2) return false;
    if (f.time === "2-5" && max > 5) return false;
    if (f.time === "5-10" && max > 10) return false;
    if (f.time === "10+" && max < 10) return false;
  }
  if (f.format.length && !f.format.includes(formatOf(e))) return false;
  if (f.location.length) {
    const ok = f.location.some((l) => (l === "online" ? e.onlineAvailable : e.travelRequired === l || (l === "local" && e.travelRequired === "none")));
    if (!ok) return false;
  }
  return true;
}

export default function Explore() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [filters, setFilters] = React.useState(EMPTY);
  const [query, setQuery] = React.useState("");
  const [detail, setDetail] = React.useState(null);
  const [pending, setPending] = React.useState(null); // exp waiting for confirmation
  const [justAdded, setJustAdded] = React.useState(null); // { name, year }
  const [mobileFilters, setMobileFilters] = React.useState(false);
  const [roadmap, setRoadmap] = React.useState(() => storage.getRoadmap());

  const profile = storage.getProfile();
  const answers = storage.getAnswers() || {};
  const tags = profile?.tags || null;
  const years = React.useMemo(() => visibleYears(answers.grade), [answers.grade]);
  const constraints = React.useMemo(() => parseConstraints(answers, storage.getConstraints()), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Swap mode: arrived from a roadmap card's "Find something else".
  const replaceId = params.get("replace");
  const replacing = replaceId && roadmap ? roadmap.nodes.find((n) => n.id === replaceId) : null;
  const replacingYear = replacing ? yearOf(replacing, roadmap, years) : null;

  const onRoadmapIds = React.useMemo(() => new Set((roadmap?.nodes || []).map((n) => n.id)), [roadmap]);

  // How many ECs match one filter option on its own (drives counts and "Soon").
  const countOf = React.useCallback((partial) => EXPERIENCE_TYPES.filter((e) => matches(e, { ...EMPTY_FILTERS, ...partial }, "")).length, []);

  const q = query.trim().toLowerCase();
  const ranked = React.useMemo(
    () =>
      tags
        ? scoreExperiences(tags, constraints)
        : EXPERIENCE_TYPES.slice().sort((a, b) => (STAGE_RANK[a.stage] ?? 0) - (STAGE_RANK[b.stage] ?? 0)),
    [tags, constraints]
  );
  const results = ranked.filter((e) => matches(e, filters, q));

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

  const narrowing = !!q || activeChips.length > 0;
  const recommended = !narrowing && tags ? results.filter((e) => !onRoadmapIds.has(e.id)).slice(0, 4) : [];
  const rest = results.filter((e) => !recommended.includes(e));

  const removeChip = (c) =>
    setFilters((f) => {
      if (c.key === "cost" || c.key === "time") return { ...f, [c.key]: null };
      if (c.key === "aid" || c.key === "stipend") return { ...f, [c.key]: false };
      return { ...f, [c.key]: f[c.key].filter((x) => x !== c.v) };
    });

  const suggestedYearFor = (exp) => {
    if (years.length === 1) return years[0];
    const idx = Math.round(((STAGE_RANK[exp.stage] ?? 1) / 5) * (years.length - 1));
    return years[Math.max(0, Math.min(years.length - 1, idx))];
  };

  const confirm = (year) => {
    const exp = pending;
    setPending(null);
    if (!exp || !roadmap) return;
    const base = freezePlacements(roadmap, years);
    if (replacing) {
      const next = replaceNodeWithExperience(base, replacing.id, exp.id, replacingYear);
      storage.setRoadmap(next);
      track(EVENTS.EC_SWAPPED, { ec_id: exp.id });
      navigate("/roadmap", { state: { undo: { roadmap, label: `Swapped in "${exp.name}"` } } });
      return;
    }
    const next = addExperienceToRoadmap(base, exp.id, year);
    storage.setRoadmap(next);
    setRoadmap(next);
    track(EVENTS.EC_ADDED, { ec_id: exp.id });
    setJustAdded({ name: exp.name, year });
    window.setTimeout(() => setJustAdded(null), 5000);
  };

  const openDetail = (e) => {
    track(EVENTS.EC_VIEWED, { ec_id: e.id });
    setDetail(e);
  };

  const card = (e, i) => (
    <ExploreCard
      key={e.id}
      exp={e}
      index={i}
      fieldLabel={FIELD_LABELS[e.category] || e.category}
      levelLabel={LEVEL_LABELS[e.difficulty] || e.difficulty}
      fitReason={fitSummary(e, profile)}
      added={onRoadmapIds.has(e.id)}
      swapMode={!!replacing}
      onView={() => openDetail(e)}
      onAdd={() => setPending(e)}
    />
  );

  const filterPanel = (
    <ExploreFilters categories={categories} groups={GROUPS} filters={filters} onToggle={toggle} onSet={setOne} onClear={() => setFilters(EMPTY)} />
  );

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
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ECs by name — try “robotics” or “research”"
              className="w-full h-14 rounded-full border border-border bg-card pl-12 pr-11 text-base placeholder:text-muted-foreground/80 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
              aria-label="Search ECs"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setMobileFilters(true)}
            className="lg:hidden inline-flex items-center gap-2 h-14 px-5 rounded-full border border-border bg-card text-sm font-medium"
          >
            <SlidersHorizontal size={16} /> Filters{activeChips.length ? ` (${activeChips.length})` : ""}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)] items-start">
          <div className="hidden lg:block sticky top-24">{filterPanel}</div>

          <div className="min-w-0">
            {/* Active filters */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {activeChips.map((c) => (
                  <button
                    key={`${c.key}-${c.v}`}
                    onClick={() => removeChip(c)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-foreground text-background text-xs font-medium pl-3 pr-2 py-1.5"
                  >
                    {c.label} <X size={12} />
                  </button>
                ))}
                <button onClick={() => setFilters(EMPTY)} className="text-xs text-muted-foreground hover:text-foreground ml-1">
                  Clear all
                </button>
              </div>
            )}

            {results.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <SearchX size={28} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm">Nothing matches yet. Try a different word or remove a filter.</p>
              </div>
            ) : (
              <>
                {recommended.length > 0 && (
                  <section className="mb-10">
                    <h2 className="font-display text-2xl mb-4">Recommended for you</h2>
                    <div className="grid md:grid-cols-2 gap-4">{recommended.map(card)}</div>
                  </section>
                )}
                <section>
                  <div className="flex items-baseline justify-between mb-4">
                    <h2 className="font-display text-2xl">{narrowing ? "Results" : "All ECs"}</h2>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {narrowing ? results.length : rest.length} EC{(narrowing ? results.length : rest.length) === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">{rest.map(card)}</div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters */}
      <Sheet open={mobileFilters} onOpenChange={setMobileFilters}>
        <SheetContent side="right" className="w-full sm:max-w-sm overflow-y-auto p-0">
          <SheetHeader className="px-5 pt-5 pb-3 text-left">
            <SheetTitle className="font-display text-2xl font-normal">Filters</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">{filterPanel}</div>
          <div className="sticky bottom-0 bg-background border-t border-border p-4">
            <button onClick={() => setMobileFilters(false)} className="w-full rounded-full bg-foreground text-background py-3 text-sm font-medium">
              Show {results.length} EC{results.length === 1 ? "" : "s"}
            </button>
          </div>
        </SheetContent>
      </Sheet>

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

      {/* Detail panel */}
      {detail && (
        <NodeDetailPanel
          node={{ ...detail, order: 0 }}
          roadmap={{ nodes: [{ ...detail, order: 0 }], branches: [], pairings: [] }}
          profile={profile}
          showNotForMe={false}
          actionLabel={onRoadmapIds.has(detail.id) ? "Already on your roadmap" : replacing ? "Swap into my roadmap →" : "Add to my roadmap →"}
          onClose={() => setDetail(null)}
          onNotForMe={() => {}}
          onActionClick={() => {
            const exp = detail;
            setDetail(null);
            if (!onRoadmapIds.has(exp.id)) setPending(exp);
          }}
        />
      )}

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
