import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { Shuffle, Trash2, ArrowRight, Sparkles, X, Lightbulb, GitBranch, Telescope, Undo2, ChevronLeft, Columns3, Rows3, Download, Pencil } from "lucide-react";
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
import { track, EVENTS } from "@/lib/analytics";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { visibleYears, timelinePosition, upcomingItems, yearOf, freezePlacements, YEAR_LABELS } from "@/lib/roadmapYears";
import { rebuildKeepingEdits, remixKeepingEdits } from "@/lib/roadmapMerge";
import {
  constraintNotes,
  parseConstraints,
  remixRoadmap,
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
  const [roadmap, setRoadmapState] = React.useState(storage.getRoadmap());
  const [answers] = React.useState(storage.getAnswers() || {});
  const [constraints, setConstraints] = React.useState(storage.getConstraints() || {});
  const [activeNode, setActiveNode] = React.useState(null);
  const [rebuilding, setRebuilding] = React.useState(false);
  const [showRemix, setShowRemix] = React.useState(false);
  const [remixPref, setRemixPref] = React.useState(null); // chosen remix, waiting for the confirm
  const [showUpcoming, setShowUpcoming] = React.useState(false);
  const [showView, setShowView] = React.useState(false);
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);
  const [layout, setLayoutState] = React.useState(() => storage.getRoadmapLayout() || "vertical");
  const [undo, setUndo] = React.useState(null); // { roadmap, label }
  const undoTimer = React.useRef(null);
  const under13 = storage.getAgeGate()?.is13 === false;
  const [activities, setActivitiesState] = React.useState(() => storage.getActivities() ?? seedActivities(storage.getAnswers() || {}));

  React.useEffect(() => {
    if (roadmap) track(EVENTS.ROADMAP_VIEWED, { node_count: roadmap.nodes?.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => () => window.clearTimeout(undoTimer.current), []);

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
  const editRoadmap = (next, label) => {
    if (!next || next === roadmap) return;
    setUndo({ roadmap, label });
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6000);
    saveRoadmap(next);
  };

  const handleUndo = () => {
    if (!undo) return;
    saveRoadmap(undo.roadmap);
    setUndo(null);
  };

  const setLayout = (l) => {
    setLayoutState(l);
    storage.setRoadmapLayout(l);
  };

  const setActivities = (a) => {
    setActivitiesState(a);
    storage.setActivities(a);
  };

  const rebuild = (newConstraints) => {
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

  const closeRemix = () => {
    setShowRemix(false);
    setRemixPref(null);
  };

  const handleRemix = (keepEdits) => {
    const preference = remixPref;
    setRebuilding(true);
    track(EVENTS.REMIX_USED, { preference });
    setTimeout(() => {
      const next = keepEdits
        ? remixKeepingEdits({ roadmap, answers, preference, overrides: effectiveConstraints })
        : remixRoadmap(answers, roadmap, preference, effectiveConstraints);
      editRoadmap(next, "Roadmap remixed");
      setRebuilding(false);
      closeRemix();
    }, 500);
  };

  // ---- Hand edits from the roadmap cards ----
  // Every edit starts from a "frozen" copy where each EC's year is locked in,
  // so removing or adding one EC never shuffles the others.
  const frozen = () => freezePlacements(roadmap, years);
  const getSimilar = (nodeId) => findAlternatives(answers, roadmap, nodeId, effectiveConstraints, 3);
  const getSuggestions = (yearIndex, yearCount) => suggestForYear(answers, roadmap, effectiveConstraints, yearIndex, yearCount, 5);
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
  const firstNode = roadmap.nodes[0];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-24">
        {/* Header: your direction */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-2">
            {roadmap.tags?.explorer ? "Your current direction" : "Your direction"}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl leading-tight text-balance">{roadmap.direction}</h1>
        </motion.div>

        <ResearchTabs />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div role="radiogroup" aria-label="Roadmap layout" className="inline-flex rounded-full border border-border bg-card p-1">
            <LayoutButton active={layout === "horizontal"} onClick={() => setLayout("horizontal")} icon={<Rows3 size={14} />} label="Horizontal roadmap" />
            <LayoutButton active={layout === "vertical"} onClick={() => setLayout("vertical")} icon={<Columns3 size={14} />} label="Vertical roadmap" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowUpcoming(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground text-background text-sm font-medium hover:scale-[1.02] transition-transform"
            >
              <Telescope size={15} /> See what's upcoming
            </button>
            <button
              onClick={() => setShowRemix(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:border-foreground/30 text-sm font-medium"
            >
              <Shuffle size={15} /> Remix
            </button>
            <button
              onClick={() => navigate("/quiz?from=roadmap")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:border-foreground/30 text-sm font-medium"
            >
              <Pencil size={15} /> Edit my answers
            </button>
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:border-foreground/30 text-sm font-medium"
            >
              <Download size={15} /> Download PDF
            </button>
            <button
              onClick={() => setShowView(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:border-foreground/30 text-sm font-medium"
            >
              <Lightbulb size={15} /> View
            </button>
          </div>
        </div>

        {/* Constraints */}
        <div className="mb-6">
          <ConstraintsBar constraints={effectiveConstraints} onChange={rebuild} rebuilding={rebuilding} />
        </div>

        {/* Doing now + the roadmap */}
        <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] items-start mb-10">
          <DoingNowPanel activities={activities} onChange={setActivities} under13={under13} />
          <motion.div
            key={layout}
            initial={{ opacity: 0 }}
            animate={{ opacity: rebuilding ? 0.4 : 1 }}
            transition={{ duration: 0.3 }}
            className="min-w-0"
          >
            <YearRoadmap
              roadmap={roadmap}
              years={years}
              layout={layout}
              position={position}
              getSimilar={getSimilar}
              getSuggestions={getSuggestions}
              getFitNotes={getFitNotes}
              onOpenDetails={(n) => {
                track(EVENTS.ROADMAP_NODE_OPENED, { stage: n.stage, ec_id: n.id });
                setActiveNode(n);
              }}
              onSwap={handleSwap}
              onMove={handleMove}
              onStatus={handleStatus}
              onRemove={handleRemove}
              onAdd={handleAdd}
              onRate={handleRate}
            />
            {roadmap.nodes.length === 0 && (
              <p className="mt-4 text-sm text-muted-foreground text-center">
                Your roadmap is empty. Use "Add an EC" in any year, or Remix to start fresh.
              </p>
            )}
          </motion.div>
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

      {/* "View" pull-out tab on the right edge (desktop) */}
      <button
        onClick={() => setShowView(true)}
        className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 items-center gap-1.5 rounded-l-2xl bg-foreground text-background px-2.5 py-4 shadow-lg hover:pr-4 transition-all"
        aria-label="Open guides and starting moves"
      >
        <ChevronLeft size={16} className="text-accent" />
        <span className="text-sm font-medium [writing-mode:vertical-rl] rotate-180">View</span>
      </button>
      <ViewDrawer open={showView} onOpenChange={setShowView} roadmap={roadmap} />

      {/* Undo bar */}
      <AnimatePresence>
        {undo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 rounded-full bg-foreground text-background pl-5 pr-2 py-2 shadow-xl"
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

function LayoutButton({ active, onClick, icon, label }) {
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
        active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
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
