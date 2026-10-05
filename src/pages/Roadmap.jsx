import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Shuffle, Trash2, ArrowRight, Sparkles, Plus, X, CheckCircle2, Lightbulb } from "lucide-react";
import Navbar from "@/components/Navbar";
import ConstraintsBar from "@/components/ConstraintsBar";
import RoadmapView from "@/components/roadmap/RoadmapView";
import NodeDetailPanel from "@/components/roadmap/NodeDetailPanel";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";
import { generateRoadmap, remixRoadmap, replaceNode } from "@/lib/recommendationEngine";
import { EXPERIENCE_TYPES } from "@/lib/experienceLibrary";

const REMIX_OPTIONS = [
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
  const [roadmap, setRoadmap] = React.useState(storage.getRoadmap());
  const [answers, setAnswers] = React.useState(storage.getAnswers() || {});
  const [constraints, setConstraints] = React.useState(storage.getConstraints() || {});
  const [activeNode, setActiveNode] = React.useState(null);
  const [rebuilding, setRebuilding] = React.useState(false);
  const [showRemix, setShowRemix] = React.useState(false);
  const [showDiscovery, setShowDiscovery] = React.useState(false);
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);
  const [interested, setInterested] = React.useState(storage.getEdits()?.interested || []);

  React.useEffect(() => {
    if (roadmap) track(EVENTS.ROADMAP_VIEWED, { node_count: roadmap.nodes?.length });
  }, [roadmap]);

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

  // Merge constraints from overrides + answers defaults
  const effectiveConstraints = {
    budget: constraints.budget || answers.budget || "moderate",
    weekly_hours: constraints.weekly_hours || answers.weekly_hours || "3-5",
    travel: constraints.travel || answers.travel || "nearby",
    online: constraints.online !== undefined ? constraints.online : answers.travel === "online",
  };

  const rebuild = (newConstraints) => {
    setRebuilding(true);
    const merged = { ...effectiveConstraints, ...newConstraints };
    setConstraints(merged);
    storage.setConstraints(merged);
    track(EVENTS.CONSTRAINT_CHANGED, { ...newConstraints });
    setTimeout(() => {
      const newRoadmap = generateRoadmap(answers, merged);
      setRoadmap(newRoadmap);
      storage.setRoadmap(newRoadmap);
      setRebuilding(false);
    }, 500);
  };

  const handleRemix = (pref) => {
    setRebuilding(true);
    track(EVENTS.REMIX_USED, { preference: pref });
    setTimeout(() => {
      const newRoadmap = remixRoadmap(answers, roadmap, pref, effectiveConstraints);
      setRoadmap(newRoadmap);
      storage.setRoadmap(newRoadmap);
      setRebuilding(false);
      setShowRemix(false);
    }, 500);
  };

  const handleNotForMe = (nodeId, reason) => {
    track(EVENTS.NOT_FOR_ME_USED, { stage: roadmap.nodes.find((n) => n.id === nodeId)?.stage });
    track(EVENTS.NOT_FOR_ME_REASON, { reason });
    const newRoadmap = replaceNode(answers, roadmap, nodeId, effectiveConstraints);
    setRoadmap(newRoadmap);
    storage.setRoadmap(newRoadmap);
    setActiveNode(null);
  };

  const handleActionClick = (node) => {
    track(EVENTS.FIRST_STEP_ACTION_CLICKED, { stage: node.stage, is_first: node.order === 0 });
    const newInterested = [...new Set([...interested, node.id])];
    setInterested(newInterested);
    const edits = storage.getEdits();
    storage.setEdits({ ...edits, interested: newInterested });
    setActiveNode(null);
  };

  const handleClearData = () => {
    track(EVENTS.CLEAR_DATA, {});
    storage.clearAll();
    navigate("/");
  };

  const firstNode = roadmap.nodes[0];
  const discoveryOptions = EXPERIENCE_TYPES.filter(
    (e) => !roadmap.nodes.some((n) => n.id === e.id)
  ).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-sm font-semibold uppercase tracking-wider text-accent mb-2">Your path</div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-snug text-balance max-w-2xl">
            These are the experiences we think make the most sense for you right now.
          </h1>
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground text-background">
            <span className="text-xs font-semibold uppercase tracking-wider">{roadmap.direction}</span>
          </div>
        </motion.div>

        {/* Constraints */}
        <div className="mb-8">
          <ConstraintsBar
            constraints={effectiveConstraints}
            onChange={rebuild}
            rebuilding={rebuilding}
          />
        </div>

        {/* Roadmap */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <AnimatePresence mode="wait">
            <motion.div key={roadmap.nodes.map((n) => n.id).join("-")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
              <RoadmapView
                nodes={roadmap.nodes}
                branches={roadmap.branches}
                pairings={roadmap.pairings}
                direction={roadmap.direction}
                onSelectNode={setActiveNode}
                activeNodeId={activeNode?.id}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Pairings */}
        {roadmap.pairings && roadmap.pairings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-accent/30 bg-accent/5 p-5 mb-8"
          >
            <div className="flex items-center gap-2 mb-2 text-accent">
              <Sparkles size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Why these work together</span>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {roadmap.pairings[0].reason} Going deeper in a few connected experiences beats collecting many unrelated ones.
            </p>
          </motion.div>
        )}

        {/* Action plan */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl bg-foreground text-background p-6 sm:p-8 mb-8"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-background/50 mb-2">Your next move</div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight mb-4 text-balance">
            {firstNode?.name}
          </h3>
          <p className="text-background/70 text-sm leading-relaxed mb-5 max-w-xl">{firstNode?.purpose}</p>
          <div className="text-xs font-semibold uppercase tracking-wider text-background/50 mb-3">This week</div>
          <ul className="space-y-2 mb-6">
            {firstNode && parseThisWeekSteps(firstNode.howToStart).map((step, i) => (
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
        </motion.div>

        {/* Actions row */}
        <div className="flex flex-wrap gap-3 mb-10">
          <button
            onClick={() => setShowRemix(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:border-foreground/30 transition-all text-sm font-medium"
          >
            <Shuffle size={15} /> Remix my roadmap
          </button>
          <button
            onClick={() => setShowDiscovery(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:border-foreground/30 transition-all text-sm font-medium"
          >
            <Plus size={15} /> See more options
          </button>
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

        {/* Interested markers */}
        {interested.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4 mb-8">
            <div className="flex items-center gap-2 mb-2 text-emerald-700">
              <CheckCircle2 size={15} />
              <span className="text-xs font-semibold uppercase tracking-wider">Marked as interested</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {interested.length} step{interested.length > 1 ? "s" : ""} you said you'd act on. (Saved on your device.)
            </p>
          </div>
        )}
      </div>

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
          />
        )}
      </AnimatePresence>

      {/* Remix modal */}
      <AnimatePresence>
        {showRemix && (
          <Modal onClose={() => setShowRemix(false)} title="What would you like to change?">
            <p className="text-sm text-muted-foreground mb-4">We'll reshape your roadmap while keeping the same logic.</p>
            <div className="grid grid-cols-2 gap-2">
              {REMIX_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  onClick={() => handleRemix(o.value)}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-border hover:border-foreground hover:bg-secondary/50 transition-all"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Discovery modal */}
      <AnimatePresence>
        {showDiscovery && (
          <Modal onClose={() => setShowDiscovery(false)} title="More options to explore">
            <p className="text-sm text-muted-foreground mb-4">
              A few more experiences that could fit. The full opportunity library comes later — for now, your roadmap is the priority.
            </p>
            <div className="space-y-3">
              {discoveryOptions.map((exp) => (
                <div key={exp.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-accent mb-1">{exp.subCategory}</div>
                  <div className="font-medium text-sm mb-1">{exp.name}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Clear data confirm */}
      <AnimatePresence>
        {showClearConfirm && (
          <Modal onClose={() => setShowClearConfirm(false)} title="Clear all your data?">
            <p className="text-sm text-muted-foreground mb-5">
              This erases your quiz answers, profile, roadmap, and feedback from this device. This can't be undone.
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
          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground">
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
  // Split into steps by sentences or numbered hints
  const sentences = howToStart.match(/[^.!?]+[.!?]+/g) || [howToStart];
  return sentences.slice(0, 4).map((s) => s.trim());
}