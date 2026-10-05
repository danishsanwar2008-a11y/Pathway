// Explore ECs — the supporting discovery layer, powered by the SAME experience
// library and recommendation engine as the roadmap. The roadmap answers
// "what should I do?"; Explore answers "what else could I do?"
import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { SearchX, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import ExploreFilters from "@/components/explore/ExploreFilters";
import ExploreCard from "@/components/explore/ExploreCard";
import AddToRoadmapModal from "@/components/explore/AddToRoadmapModal";
import NodeDetailPanel from "@/components/roadmap/NodeDetailPanel";
import { EXPERIENCE_TYPES, FIELD_LABELS, LEVEL_LABELS } from "@/lib/experienceLibrary";
import {
  parseConstraints,
  findPlacement,
  applyPlacement,
  scoreExperiences,
} from "@/lib/recommendationEngine";
import { fitSummary } from "@/lib/explanationGenerator";
import { storage } from "@/lib/storage";

const EMPTY_FILTERS = { field: null, type: null, level: null, cost: null, time: null, format: null, location: null };
const STAGE_ORDER = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };

function buildFilterGroups() {
  const types = [...new Set(EXPERIENCE_TYPES.map((e) => e.subCategory))].sort();
  return [
    { key: "field", label: "Field", options: Object.entries(FIELD_LABELS) },
    { key: "type", label: "Experience Type", options: types.map((t) => [t, t]) },
    {
      key: "level",
      label: "Level",
      options: [
        ["accessible", "Beginner"],
        ["development", "Intermediate"],
        ["real_world", "Advanced"],
        ["selective", "Selective"],
      ],
    },
    {
      key: "cost",
      label: "Cost",
      options: [["free", "Free"], ["under100", "Under $100"], ["under500", "Under $500"], ["under2000", "Under $2,000"]],
    },
    {
      key: "time",
      label: "Time Commitment",
      options: [["lt2", "Under 2 hrs/week"], ["2-5", "2–5 hrs/week"], ["5-10", "5–10 hrs/week"], ["10+", "10+ hrs/week"]],
    },
    {
      key: "format",
      label: "Format",
      options: [["in_person", "In person"], ["online", "Online"], ["hybrid", "Hybrid"]],
    },
    {
      key: "location",
      label: "Location",
      options: [["local", "Local"], ["nearby", "Nearby"], ["regional", "Regional"], ["online", "Online"]],
    },
  ];
}

function matchesFilters(e, f) {
  if (f.field && e.category !== f.field) return false;
  if (f.type && e.subCategory !== f.type) return false;
  if (f.level && e.difficulty !== f.level) return false;
  if (f.cost) {
    const max = e.cost?.max ?? 0;
    if (f.cost === "free" && max > 0) return false;
    if (f.cost === "under100" && max > 100) return false;
    if (f.cost === "under500" && max > 500) return false;
    if (f.cost === "under2000" && max > 2000) return false;
  }
  if (f.time) {
    const max = e.weeklyHours?.max ?? 0;
    if (f.time === "lt2" && max > 2) return false;
    if (f.time === "2-5" && max > 5) return false;
    if (f.time === "5-10" && max > 10) return false;
    if (f.time === "10+" && max < 10) return false;
  }
  const format = e.onlineAvailable ? (e.travelRequired === "none" ? "online" : "hybrid") : "in_person";
  if (f.format && format !== f.format) return false;
  if (f.location) {
    if (f.location === "online") {
      if (!e.onlineAvailable) return false;
    } else if (e.travelRequired !== f.location) {
      return false;
    }
  }
  return true;
}

export default function Explore() {
  const [filters, setFilters] = React.useState(EMPTY_FILTERS);
  const [detail, setDetail] = React.useState(null);
  const [placement, setPlacement] = React.useState(null); // { exp, placement }
  const [addedIds, setAddedIds] = React.useState(() => new Set());
  const [roadmapState, setRoadmapState] = React.useState(() => storage.getRoadmap());

  const profile = storage.getProfile();
  const answers = storage.getAnswers() || {};
  const tags = profile?.tags || null;
  const constraints = React.useMemo(() => parseConstraints(answers, storage.getConstraints()), []); // eslint-disable-line react-hooks/exhaustive-deps
  const filterGroups = React.useMemo(buildFilterGroups, []);
  const onRoadmapIds = React.useMemo(
    () => new Set((roadmapState?.nodes || []).map((n) => n.experienceId || n.id)),
    [roadmapState]
  );

  const filtered = React.useMemo(() => {
    const base = tags
      ? scoreExperiences(tags, constraints)
      : EXPERIENCE_TYPES.slice().sort(
          (a, b) =>
            STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage] ||
            (a.difficulty === "accessible" ? -1 : 1) - (b.difficulty === "accessible" ? -1 : 1)
        );
    return base.filter((e) => matchesFilters(e, filters));
  }, [filters, tags, constraints]);

  const recommended = filtered.filter((e) => !onRoadmapIds.has(e.id)).slice(0, 4);
  const more = filtered.filter((e) => !onRoadmapIds.has(e.id) && !recommended.includes(e));
  const onRoadmapCount = filtered.filter((e) => onRoadmapIds.has(e.id)).length;

  const handleAdd = (exp) => {
    if (!roadmapState) {
      setPlacement({ exp, placement: { kind: "no_roadmap" } });
      return;
    }
    const result = findPlacement(exp, roadmapState, tags || { interests: [], explorer: true, experienceLevel: "beginner" });
    setPlacement({ exp, placement: result });
  };

  const confirmAdd = () => {
    if (!placement || placement.placement.kind === "no_roadmap" || placement.placement.kind === "already") {
      setPlacement(null);
      return;
    }
    const newRoadmap = applyPlacement(roadmapState, placement.placement, placement.exp);
    storage.setRoadmap(newRoadmap);
    setRoadmapState(newRoadmap);
    setAddedIds((s) => new Set([...s, placement.exp.id]));
    setPlacement(null);
  };

  const detailRoadmap = (exp) => ({ nodes: [{ ...exp, order: 0 }], branches: [], pairings: [] });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-20">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="text-sm font-semibold uppercase tracking-wider text-accent mb-2">Explore ECs</div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-snug text-balance">
            Explore Experiences
          </h1>
          <p className="mt-2 text-muted-foreground max-w-2xl leading-relaxed">
            Looking for something different? Browse experiences related to your interests and discover options you
            could add to your path.
          </p>
        </motion.div>

        {/* Filters */}
        <ExploreFilters
          groups={filterGroups}
          filters={filters}
          onChange={(key, value) => setFilters((f) => ({ ...f, [key]: f[key] === value ? null : value }))}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <SearchX size={28} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">No experiences match these filters. Try removing one.</p>
          </div>
        ) : (
          <>
            {/* Personalized section */}
            <div className="mb-10">
              <h2 className="font-display text-xl sm:text-2xl font-semibold mb-4">Recommended for your path</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {recommended.map((e, i) => (
                  <ExploreCard
                    key={e.id}
                    exp={e}
                    index={i}
                    fieldLabel={FIELD_LABELS[e.category] || e.category}
                    levelLabel={LEVEL_LABELS[e.difficulty] || e.difficulty}
                    fitReason={fitSummary(e, profile)}
                    added={addedIds.has(e.id)}
                    onView={() => setDetail(e)}
                    onAdd={() => handleAdd(e)}
                  />
                ))}
              </div>
              {recommended.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Everything recommended for you is already on your roadmap — see "More to explore" below.
                </p>
              )}
            </div>

            {/* Wider library */}
            {more.length > 0 && (
              <div className="mb-10">
                <h2 className="font-display text-xl sm:text-2xl font-semibold mb-1">More to explore</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  You don't need dozens of activities — just the right few, in the right order. Anything you add will
                  be placed where it fits.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  {more.map((e, i) => (
                    <ExploreCard
                      key={e.id}
                      exp={e}
                      index={i}
                      fieldLabel={FIELD_LABELS[e.category] || e.category}
                      levelLabel={LEVEL_LABELS[e.difficulty] || e.difficulty}
                      fitReason={fitSummary(e, profile)}
                      added={addedIds.has(e.id)}
                      onView={() => setDetail(e)}
                      onAdd={() => handleAdd(e)}
                    />
                  ))}
                </div>
              </div>
            )}

            {onRoadmapCount > 0 && (
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground">
                  {onRoadmapCount} experience{onRoadmapCount > 1 ? "s" : ""} here {onRoadmapCount > 1 ? "are" : "is"}{" "}
                  already on your roadmap.{" "}
                  <Link to="/roadmap" className="text-foreground font-medium inline-flex items-center gap-1">
                    Open my roadmap <ArrowRight size={13} />
                  </Link>
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail panel (same panel the roadmap uses) */}
      {detail && (
        <NodeDetailPanel
          node={{ ...detail, order: 0 }}
          roadmap={detailRoadmap(detail)}
          profile={profile}
          showNotForMe={false}
          actionLabel="Add to my roadmap →"
          onClose={() => setDetail(null)}
          onNotForMe={() => {}}
          onActionClick={(node) => {
            setDetail(null);
            handleAdd(node);
          }}
        />
      )}

      {/* Add-to-roadmap placement confirmation */}
      <AnimatePresence>
        {placement && (
          <AddToRoadmapModal
            exp={placement.exp}
            placement={placement.placement}
            added={addedIds.has(placement.exp.id)}
            onConfirm={confirmAdd}
            onClose={() => setPlacement(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}