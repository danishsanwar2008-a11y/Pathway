import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Shuffle, Trash2, ArrowRight, Sparkles, X, Lightbulb, GitBranch, Telescope, Undo2, Download, Pencil, Maximize2, Minimize2, Compass, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { downloadRoadmapPdf } from "@/lib/roadmapPdf";
import { optionLabel } from "@/lib/quizData";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import ConstraintsBar from "@/components/ConstraintsBar";
import YearRoadmap from "@/components/roadmap/YearRoadmap";
import DoingNowPanel, { seedActivities } from "@/components/roadmap/DoingNowPanel";
import ViewDrawer from "@/components/roadmap/ViewDrawer";
import NodeDetailPanel from "@/components/roadmap/NodeDetailPanel";
import { storage } from "@/lib/storage";
import { interestLabel } from "@/lib/interestFilters";
import { track, EVENTS } from "@/lib/analytics";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { visibleYears, timelinePosition, upcomingItems, yearOf, freezePlacements, YEAR_LABELS } from "@/lib/roadmapYears";
import { fillWithEcs, pickFingerprint, rebuildKeepingEdits, remixKeepingEdits, stripGeneric, touchedIds } from "@/lib/roadmapMerge";
import { catalogReady, loadEcCatalog } from "@/lib/ecCatalog";
import { remixRoadmap } from "@/lib/roadmapBuilder";
import { buildProfile } from "@/lib/profileBuilder";
import {
  constraintNotes,
  parseConstraints,
  replaceNode,
  findAlternatives,
  suggestForYear,
  addExperienceToRoadmap,
  moveNodeInRoadmap,
  removeNodeFromRoadmap,
  swapNodeInRoadmap,
} from "@/lib/recommendationEngine";

const REMIX_OPTIONS = [
  { value: "get_ahead", label: "Get me ahead", hint: "More selective work, earlier" },
  { value: "more_hands_on", label: "More hands-on" },
  { value: "more_research", label: "More research" },
  { value: "more_leadership", label: "More leadership" },
  { value: "more_local", label: "More local" },
  { value: "less_expensive", label: "Less expensive" },
  { value: "less_time", label: "Less time" },
  { value: "more_competitive", label: "More competitive" },
  { value: "more_exploratory", label: "More exploratory" },
  { value: "more_creative", label: "More creative" },
];

export default function Roadmap() {
  const navigate = useNavigate();
  const location = useLocation();
  const [answers, setAnswers] = React.useState(storage.getAnswers() || {});
  const [constraints, setConstraints] = React.useState(storage.getConstraints() || {});
  // Only real ECs and the goal: generic items in an old saved roadmap go right away, and
  // their spots fill with real ECs once the catalog loads.
  const [roadmap, setRoadmapState] = React.useState(() => stripGeneric(storage.getRoadmap()));
  const [catalog, setCatalog] = React.useState(() => (catalogReady() ? "ready" : "loading"));
  const [notice, setNotice] = React.useState(null);
  const [expanded, setExpanded] = React.useState(false);
  const [activeNode, setActiveNode] = React.useState(null);
  const [rebuilding, setRebuilding] = React.useState(false);
  const [showRemix, setShowRemix] = React.useState(false);
  const [remixPref, setRemixPref] = React.useState(null); // chosen remix, waiting for the confirm
  const [showUpcoming, setShowUpcoming] = React.useState(false);
  const [showView, setShowView] = React.useState(false);
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);
  const [undo, setUndo] = React.useState(null); // { roadmap, label, answers? }
  const undoTimer = React.useRef(null);
  const under13 = storage.getAgeGate()?.is13 === false;
  const [activities, setActivitiesState] = React.useState(() => storage.getActivities() ?? seedActivities(storage.getAnswers() || {}));

  React.useEffect(() => {
    if (roadmap) {
      storage.setRoadmap(roadmap);
      track(EVENTS.ROADMAP_VIEWED, { node_count: roadmap.nodes?.length });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Expand: the map takes over the screen until Esc. A menu that's open closes first.
  React.useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !document.querySelector("[data-radix-popper-content-wrapper]")) setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  React.useEffect(() => () => window.clearTimeout(undoTimer.current), []);

  // The real ECs every rebuild, swap and suggestion picks from.
  const loadCatalog = React.useCallback(() => {
    setCatalog("loading");
    loadEcCatalog().then((list) => setCatalog(list.length ? "ready" : "failed"));
  }, []);
  React.useEffect(() => {
    if (!catalogReady()) loadCatalog();
  }, [loadCatalog]);

  React.useEffect(() => {
    if (catalog !== "ready" || !roadmap?.needsEcs) return;
    const filled = fillWithEcs(roadmap, answers, constraints);
    setRoadmapState(filled);
    storage.setRoadmap(filled);
    setNotice("Your roadmap now uses real programs from our database.");
  }, [catalog, roadmap?.needsEcs]);

  // Arriving from Explore ECs after a swap → offer Undo here.
  React.useEffect(() => {
    const u = location.state?.undo;
    if (!u) return;
    setUndo(u);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6000);
    window.history.replaceState({}, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const years = React.useMemo(() => visibleYears(answers.grade), [answers.grade]);
  const position = React.useMemo(
    () => timelinePosition(answers.grade, answers.quiz_date || roadmap?.generatedAt, years),
    [answers.grade, answers.quiz_date, roadmap?.generatedAt, years]
  );

  if (!roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">No roadmap yet.</p>
          <button onClick={() => navigate("/quiz")} className="px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
            Build my roadmap
          </button>
        </div>
      </div>
    );
  }

  const effectiveConstraints = {
    budget: constraints.budget || answers.budget || "moderate",
    weekly_hours: constraints.weekly_hours || answers.weekly_hours || "3-5",
    travel: constraints.travel || answers.travel || "nearby",
    online: constraints.online !== undefined ? constraints.online : answers.travel === "online",
  };

  const saveRoadmap = (next) => {
    setRoadmapState(next);
    storage.setRoadmap(next);
  };

  // Every hand edit can be undone for a few seconds.
  const editRoadmap = (next, label, previousAnswers) => {
    if (!next || next === roadmap) return;
    setUndo({ roadmap, label, answers: previousAnswers });
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6000);
    saveRoadmap(next);
  };

  // Rebuilds need the real ECs. Without them, retry loading and change nothing.
  const needsCatalog = () => {
    if (catalogReady()) return false;
    loadCatalog();
    return true;
  };

  const saveAnswers = (next) => {
    setAnswers(next);
    storage.setAnswers(next);
    storage.setProfile(buildProfile(next));
  };

  const handleUndo = () => {
    if (!undo) return;
    saveRoadmap(undo.roadmap);
    if (undo.answers) saveAnswers(undo.answers);
    setUndo(null);
  };

  const setActivities = (a) => {
    setActivitiesState(a);
    storage.setActivities(a);
  };

  const rebuild = (newConstraints) => {
    if (needsCatalog()) return;
    setRebuilding(true);
    const merged = { ...effectiveConstraints, ...newConstraints };
    setConstraints(merged);
    storage.setConstraints(merged);
    track(EVENTS.CONSTRAINT_CHANGED, { ...newConstraints });
    setTimeout(() => {
      saveRoadmap(
        rebuildKeepingEdits({
          roadmap,
          oldAnswers: answers,
          newAnswers: answers,
          oldOverrides: effectiveConstraints,
          newOverrides: merged,
        })
      );
      setRebuilding(false);
    }, 500);
  };

  // A new goal only rebuilds items the student hasn't touched.
  const handleGoalChange = ({ goalId, text }) => {
    if (needsCatalog()) return;
    const next = { ...answers, hs_goal: goalId ? [goalId] : text ? [] : ["not_sure"] };
    if (text) next.goal_text = text;
    else delete next.goal_text;
    if (next.ai_tags) next.ai_tags = { ...next.ai_tags, goal: { goal_id: null, text: null } };
    const rebuilt = rebuildKeepingEdits({
      roadmap,
      oldAnswers: answers,
      newAnswers: next,
      oldOverrides: effectiveConstraints,
      newOverrides: effectiveConstraints,
    });
    const previous = answers;
    saveAnswers(next);
    editRoadmap(rebuilt, "Goal updated", previous);
  };

  const closeRemix = () => {
    setShowRemix(false);
    setRemixPref(null);
  };

  const handleRemix = (keepEdits) => {
    if (needsCatalog()) return closeRemix();
    const preference = remixPref;
    setRebuilding(true);
    track(EVENTS.REMIX_USED, { preference });
    setTimeout(() => {
      const next = keepEdits
        ? remixKeepingEdits({ roadmap, answers, preference, overrides: effectiveConstraints })
        : remixRoadmap(answers, roadmap, preference, effectiveConstraints);
      const label = REMIX_OPTIONS.find((o) => o.value === preference)?.label || "This remix";
      if (pickFingerprint(next) === pickFingerprint(roadmap)) {
        // Nothing to change: say why rather than doing nothing.
        const allKept = keepEdits && roadmap.nodes.every((n) => n.kind === "goal" || touchedIds(roadmap).has(n.id));
        setNotice(
          allKept
            ? `You've edited every EC on your roadmap, so Keep my edits has nothing to rebuild. Choose Remix everything to try “${label}”.`
            : `Your roadmap already leans as far toward “${label}” as your limits and field allow, so nothing changed. Try loosening a limit or another remix.`
        );
      } else {
        setNotice(null);
        editRoadmap(next, `Remixed: ${label}`);
      }
      setRebuilding(false);
      closeRemix();
    }, 500);
  };

  // ---- Hand edits from the roadmap cards ----
  // Every edit starts from a "frozen" copy where each EC's year is locked in,
  // so removing or adding one EC never shuffles the others.
  const frozen = () => freezePlacements(roadmap, years);
  const getSimilar = (nodeId) => findAlternatives(answers, roadmap, nodeId, effectiveConstraints, 3);
  const getSuggestions = (yearIndex, yearCount) => suggestForYear(answers, roadmap, effectiveConstraints, yearIndex, yearCount, 4);
  const getFitNotes = (node) => constraintNotes(node, parseConstraints(answers, effectiveConstraints));
  const handleSwap = (nodeId, replacementId, year) => {
    track(EVENTS.EC_SWAPPED, { ec_id: replacementId });
    editRoadmap(swapNodeInRoadmap(answers, frozen(), nodeId, replacementId, effectiveConstraints, year), "EC swapped");
  };
  const handleMove = (nodeId, year) => {
    editRoadmap(moveNodeInRoadmap(frozen(), nodeId, year), `Moved to ${YEAR_LABELS[year]} grade`);
  };
  const handleStatus = (nodeId, status) => {
    const next = { ...(roadmap.status || {}) };
    if (status) next[nodeId] = status;
    else delete next[nodeId];
    saveRoadmap({ ...roadmap, status: next });
  };
  const handleTick = (nodeId, stepIndex) => {
    const done = roadmap.prereqDone?.[nodeId] || [];
    const nextDone = done.includes(stepIndex) ? done.filter((i) => i !== stepIndex) : [...done, stepIndex];
    const prereqDone = { ...(roadmap.prereqDone || {}), [nodeId]: nextDone };
    if (nextDone.length === 0) delete prereqDone[nodeId];
    saveRoadmap({ ...roadmap, prereqDone });
  };
  const handleRate = (nodeId, rating) => {
    const ratings = { ...(roadmap.ratings || {}) };
    if (ratings[nodeId] === rating) delete ratings[nodeId];
    else ratings[nodeId] = rating;
    track(EVENTS.EC_RATED, { ec_id: nodeId, rating: ratings[nodeId] || "cleared" });
    saveRoadmap({ ...roadmap, ratings });
  };
  const handleDownloadPdf = () => {
    track(EVENTS.ROADMAP_EXPORTED, { format: "pdf" });
    downloadRoadmapPdf({ roadmap, years, activities, activityLabel: (c) => optionLabel("current_activities", c) });
  };
  const handleRemove = (nodeId) => editRoadmap(removeNodeFromRoadmap(frozen(), nodeId), "EC removed");
  const handleAdd = (expId, year) => {
    track(EVENTS.EC_ADDED, { ec_id: expId });
    editRoadmap(addExperienceToRoadmap(frozen(), expId, year), `Added to ${YEAR_LABELS[year]} grade`);
  };

  // Detail-panel "Not for me" keeps working, and keeps the EC's year.
  const getAlternatives = (nodeId) => findAlternatives(answers, roadmap, nodeId, effectiveConstraints);
  const handleNotForMe = (nodeId, reason, replacementId) => {
    if (needsCatalog()) return;
    track(EVENTS.NOT_FOR_ME_USED, { stage: roadmap.nodes.find((n) => n.id === nodeId)?.stage });
    track(EVENTS.NOT_FOR_ME_REASON, { reason });
    const node = roadmap.nodes.find((n) => n.id === nodeId);
    const year = node ? yearOf(node, roadmap, years) : null;
    const next = replacementId
      ? swapNodeInRoadmap(answers, frozen(), nodeId, replacementId, effectiveConstraints, year)
      : replaceNode(answers, frozen(), nodeId, effectiveConstraints);
    editRoadmap(next, "EC replaced");
    setActiveNode(null);
  };
  const handleActionClick = (node) => {
    track(EVENTS.FIRST_STEP_ACTION_CLICKED, { stage: node.stage, is_first: node.order === 0 });
    handleStatus(node.id, "started");
    setActiveNode(null);
  };

  const handleClearData = () => {
    track(EVENTS.CLEAR_DATA, {});
    storage.clearAll();
    navigate("/");
  };

  const upcoming = showUpcoming ? upcomingItems(roadmap, years, position) : null;
  const firstNode = roadmap.nodes.find((n) => n.kind !== "goal");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* The map, in the look the founder approved on Nov 29, 2026 (public/mockups/roadmap-calm.html). */}
      <section
        aria-label="Your roadmap"
        className={
          expanded
            ? "fixed inset-0 z-50 overflow-auto bg-background px-4 sm:px-8 py-5"
            : "min-h-screen max-w-[1320px] mx-auto px-4 sm:px-6 pt-24 pb-10"
        }
      >
        {!expanded && <ResearchTabs align="start" className="mb-7" />}

        {/* Header: your direction, then the actions */}
        <header className="mb-8">
          <p className="mb-1 text-sm text-muted-foreground">{roadmap.tags?.explorer ? "Your current direction" : "Your direction"}</p>
          <h1 className="font-display text-[32px] sm:text-[44px] leading-[1.1] tracking-[-0.01em] text-balance">{roadmap.direction}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/explore")}
              className={`${TOOL} basis-full sm:basis-auto justify-center sm:justify-start h-11 sm:h-10 border-foreground bg-foreground text-background hover:bg-foreground/85`}
            >
              <Compass size={16} /> Explore ECs
            </button>
            <ToolbarButton onClick={() => navigate("/quiz?from=roadmap")} icon={<Pencil size={16} />} label="Edit my answers" />
            <ToolbarButton onClick={() => setShowRemix(true)} icon={<Shuffle size={16} />} label="Remix" />
            <ToolbarButton onClick={handleDownloadPdf} icon={<Download size={16} />} label="PDF" ariaLabel="Download PDF" />
            {expanded ? (
              <ToolbarButton onClick={() => setExpanded(false)} icon={<Minimize2 size={16} />} label="Exit full screen" />
            ) : (
              <MoreMenu
                items={[
                  { label: "See what's upcoming", icon: <Telescope size={16} />, onClick: () => setShowUpcoming(true) },
                  { label: "Full screen", icon: <Maximize2 size={16} />, onClick: () => setExpanded(true) },
                  { label: "Guides to get started", icon: <Lightbulb size={16} />, onClick: () => setShowView(true) },
                ]}
              />
            )}
          </div>
          {!expanded && <DoingNowPanel activities={activities} onChange={setActivities} under13={under13} />}
        </header>

        {(catalog === "failed" || notice || (catalog === "loading" && roadmap.needsEcs)) && (
          <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm">
            {catalog === "failed" ? (
              <>
                <span>We couldn't load ECs right now, so your roadmap can't change yet.</span>
                <button onClick={loadCatalog} className="font-medium underline underline-offset-4 hover:text-foreground/80">
                  Try again
                </button>
              </>
            ) : catalog === "loading" ? (
              <span>Loading real programs for your roadmap…</span>
            ) : (
              <>
                <span>{notice}</span>
                <button onClick={() => setNotice(null)} aria-label="Dismiss" className="p-1 rounded-full text-muted-foreground hover:text-foreground">
                  <X size={14} />
                </button>
              </>
            )}
          </div>
        )}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: rebuilding ? 0.4 : 1 }} transition={{ duration: 0.3 }}>
          <YearRoadmap
            roadmap={roadmap}
            years={years}
            position={position}
            answers={answers}
            under13={under13}
            getSimilar={getSimilar}
            getSuggestions={getSuggestions}
            getFitNotes={getFitNotes}
            onOpenDetails={(n) => {
              track(EVENTS.ROADMAP_NODE_OPENED, { stage: n.stage, ec_id: n.id });
              setActiveNode(n);
            }}
            onOpenPage={(n) => track(EVENTS.ROADMAP_NODE_OPENED, { stage: n.stage, ec_id: n.id })}
            onSwap={handleSwap}
            onMove={handleMove}
            onStatus={handleStatus}
            onRemove={handleRemove}
            onAdd={handleAdd}
            onRate={handleRate}
            onTick={handleTick}
            onGoalChange={handleGoalChange}
          />
        </motion.div>

        {/* The rest of the library in the student's own fields */}
        {interestLabel(answers) && (
          <div className="mt-8 flex justify-center">
            <Link to="/explore?mine=1" className={`${TOOL} h-auto min-h-11 w-full justify-center border-foreground/15 bg-card py-2 text-center sm:w-auto`}>
              {interestLabel(answers)} <ArrowRight size={16} aria-hidden className="flex-shrink-0" />
            </Link>
          </div>
        )}
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-24">
        {/* Constraints */}
        <div className="mb-8">
          <ConstraintsBar constraints={effectiveConstraints} onChange={rebuild} rebuilding={rebuilding} />
        </div>

        {/* Why this order? */}
        {roadmap.whyThisOrder && (
          <div className="rounded-2xl border border-border bg-card p-5 mb-8">
            <div className="flex items-center gap-2 mb-2 text-accent">
              <GitBranch size={15} />
              <span className="text-xs font-semibold uppercase tracking-wider">Why this order?</span>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">{roadmap.whyThisOrder}</p>
          </div>
        )}

        {/* Pairings */}
        {roadmap.pairings && roadmap.pairings.length > 0 && (
          <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5 mb-8">
            <div className="flex items-center gap-2 mb-2 text-accent">
              <Sparkles size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Why these work together</span>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {roadmap.pairings[0].reason} Going deeper in a few connected experiences beats collecting many unrelated ones.
            </p>
          </div>
        )}

        {/* Next move */}
        {firstNode && (
          <div className="rounded-3xl bg-foreground text-background p-6 sm:p-8 mb-8">
            <div className="text-xs font-semibold uppercase tracking-wider text-background/50 mb-2">Your next move</div>
            <h3 className="font-display text-2xl sm:text-3xl leading-tight mb-4 text-balance">{firstNode.name}</h3>
            <p className="text-background/70 text-sm leading-relaxed mb-5 max-w-xl">{firstNode.purpose}</p>
            <div className="text-xs font-semibold uppercase tracking-wider text-background/50 mb-3">This week</div>
            <ul className="space-y-2 mb-6">
              {parseThisWeekSteps(firstNode.howToStart).map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-background/80">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-background/15 flex items-center justify-center text-[10px] font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setActiveNode(firstNode)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-background text-foreground text-sm font-medium hover:scale-[1.02] transition-all"
            >
              See full details <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Secondary actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate("/feedback")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:border-foreground/30 transition-all text-sm font-medium"
          >
            <Lightbulb size={15} /> Give feedback
          </button>
          <button
            onClick={() => setShowClearConfirm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:border-destructive/40 hover:text-destructive transition-all text-sm font-medium ml-auto"
          >
            <Trash2 size={15} /> Clear my data
          </button>
        </div>
      </div>

      {/* Guides and starting moves: opened from More → Guides to get started. */}
      <ViewDrawer open={showView} onOpenChange={setShowView} roadmap={roadmap} answers={answers} />

      {/* Undo bar */}
      <AnimatePresence>
        {undo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-4 rounded-full bg-foreground text-background pl-5 pr-2 py-2 shadow-xl"
            role="status"
          >
            <span className="text-sm">{undo.label}</span>
            <button onClick={handleUndo} className="inline-flex items-center gap-1.5 rounded-full bg-background/15 hover:bg-background/25 px-3 py-1.5 text-sm font-medium">
              <Undo2 size={14} /> Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Node detail panel */}
      <AnimatePresence>
        {activeNode && (
          <NodeDetailPanel
            node={activeNode}
            roadmap={roadmap}
            profile={storage.getProfile()}
            onClose={() => setActiveNode(null)}
            onNotForMe={handleNotForMe}
            onActionClick={handleActionClick}
            getAlternatives={getAlternatives}
          />
        )}
      </AnimatePresence>

      {/* See what's upcoming */}
      <AnimatePresence>
        {showUpcoming && upcoming && (
          <Modal onClose={() => setShowUpcoming(false)} title="What's upcoming">
            <p className="text-sm text-muted-foreground mb-4">
              <span className="font-medium text-accent">You are here:</span> {position.label}
            </p>
            {upcoming.steps.length > 0 ? (
              <ul className="space-y-2 mb-5">
                {upcoming.steps.map(({ node, year, now, started }) => (
                  <li key={node.id}>
                    <button
                      onClick={() => {
                        setShowUpcoming(false);
                        setActiveNode(node);
                      }}
                      className="w-full text-left rounded-xl border border-border p-3 hover:border-foreground/30 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                          {now ? "Now" : `${YEAR_LABELS[year]} grade`} · {STAGE_LABELS[node.stage]}
                        </span>
                        {started && <span className="text-[10px] font-semibold text-accent">Started</span>}
                      </div>
                      <div className="text-sm font-medium">{node.name}</div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground mb-5">Everything on your roadmap is done. Add your next EC from any year.</p>
            )}
            {upcoming.reminders.length > 0 && (
              <div className="rounded-xl bg-secondary/40 p-4">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Good to know</div>
                <ul className="space-y-2">
                  {upcoming.reminders.map((r) => (
                    <li key={r} className="text-sm leading-relaxed">{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </Modal>
        )}
      </AnimatePresence>

      {/* Remix modal */}
      <AnimatePresence>
        {showRemix && !remixPref && (
          <Modal onClose={closeRemix} title="What would you like to change?">
            <p className="text-sm text-muted-foreground mb-4">We'll rebuild your roadmap around this, keeping the same logic.</p>
            <div className="grid grid-cols-2 gap-2">
              {REMIX_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => setRemixPref(o.value)}
                  className={`text-left text-sm px-4 py-3 rounded-xl border transition-all hover:border-foreground hover:bg-secondary/50 ${
                    o.value === "get_ahead" ? "col-span-2 border-accent/50 bg-accent/5" : "border-border"
                  }`}
                >
                  <span className="font-medium">{o.label}</span>
                  {o.hint && <span className="block text-xs text-muted-foreground mt-0.5">{o.hint}</span>}
                </button>
              ))}
            </div>
          </Modal>
        )}
        {showRemix && remixPref && (
          <Modal onClose={closeRemix} title="Remix rebuilds your roadmap">
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => handleRemix(true)}
                disabled={rebuilding}
                className="w-full px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Keep my edits
              </button>
              <button
                onClick={() => handleRemix(false)}
                disabled={rebuilding}
                className="w-full px-5 py-3 rounded-full border border-border bg-card text-sm font-medium hover:border-foreground/30 transition-colors"
              >
                Remix everything
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Clear data confirm */}
      <AnimatePresence>
        {showClearConfirm && (
          <Modal onClose={() => setShowClearConfirm(false)} title="Clear all your data?">
            <p className="text-sm text-muted-foreground mb-5">
              This erases your quiz answers, profile, roadmap, activities, and feedback from this device. This can't be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary/50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleClearData}
                className="flex-1 px-4 py-2.5 rounded-full bg-destructive text-destructive-foreground text-sm font-medium hover:opacity-90 transition-all"
              >
                Yes, clear it
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// Wide screens show the full label. Narrower ones use the short one, with the full
// name kept for screen readers.
// Pill buttons: one black (Explore ECs), the rest white with a hairline. They step up on
// hover and sink a little on press.
const TOOL =
  "inline-flex items-center gap-2 h-10 px-4 rounded-full border text-sm font-medium shadow-[0_1px_2px_hsl(var(--foreground)/0.04)] transition-[transform,box-shadow,background-color] duration-150 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-px hover:shadow-[0_4px_12px_hsl(var(--foreground)/0.08)] active:translate-y-0 active:scale-[.97] active:duration-[90ms] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function ToolbarButton({ onClick, icon, label, ariaLabel, className = "" }) {
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={`${TOOL} border-foreground/15 bg-card ${className}`}>
      {icon}
      {label}
    </button>
  );
}

function MoreMenu({ items }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={`${TOOL} border-foreground/15 bg-card`}>
          More <ChevronDown size={16} className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-1.5 rounded-2xl">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setOpen(false);
              item.onClick();
            }}
            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-left transition-colors hover:bg-foreground/5"
          >
            <span className="text-muted-foreground">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-center justify-center p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-background rounded-3xl shadow-2xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-semibold">{title}</h3>
          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function parseThisWeekSteps(howToStart) {
  if (!howToStart) return ["Take the first small step this week."];
  const sentences = howToStart.match(/[^.!?]+[.!?]+/g) || [howToStart];
  return sentences.slice(0, 4).map((s) => s.trim());
}
