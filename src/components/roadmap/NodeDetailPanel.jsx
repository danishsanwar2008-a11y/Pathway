import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, DollarSign, MapPin, GraduationCap, Lock, Globe, Users, User, CheckCircle2, ArrowRight, ThumbsDown, Sparkles, FileText, GitMerge, Building2, CalendarDays, ExternalLink } from "lucide-react";
import { STAGE_ACTIONS, DIFFICULTY_LABELS } from "@/lib/experienceLibrary";
import ApplicationRequirements from "@/components/ApplicationRequirements";
import {
  generateExplanations,
  formatCost,
  formatHours,
  formatSelectivity,
  formatTravel,
  BUILD_LABELS,
} from "@/lib/explanationGenerator";

export default function NodeDetailPanel({
  node,
  roadmap,
  profile,
  onClose,
  onNotForMe,
  onActionClick,
  getAlternatives,
  showNotForMe = true,
  actionLabel = "I'll do this →",
}) {
  const [nfStage, setNfStage] = React.useState(null); // null | "reasons" | "alternatives" | "empty"
  const [nfReason, setNfReason] = React.useState(null);
  const [alternatives, setAlternatives] = React.useState([]);

  // Reset the not-for-me flow whenever a different node opens
  React.useEffect(() => {
    setNfStage(null);
    setNfReason(null);
    setAlternatives([]);
  }, [node?.id]);

  if (!node) return null;
  const explanations = generateExplanations(node, roadmap, profile);
  const prevNode = node.order > 0 ? roadmap.nodes[node.order - 1] : null;
  const nextNode = node.order < roadmap.nodes.length - 1 ? roadmap.nodes[node.order + 1] : null;
  const nodeBranch = roadmap.branches?.find((b) => b.nodeIds.includes(node.id));
  const isBranchEnd = nodeBranch ? nodeBranch.nodeIds[nodeBranch.nodeIds.length - 1] === node.id : false;

  const reasons = [
    "Not interested",
    "Too expensive",
    "Too far",
    "Too competitive",
    "Too much time",
    "Already doing something similar",
    "Other",
  ];

  const handleReason = (reason) => {
    setNfReason(reason);
    const alts = getAlternatives ? getAlternatives(node.id) : [];
    setAlternatives(alts);
    setNfStage(alts.length > 0 ? "alternatives" : "empty");
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-0 h-full w-full max-w-xl bg-background shadow-2xl overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-xl border-b border-border px-6 py-4 flex items-start justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                {[STAGE_ACTIONS[node.stage] || node.stage, `Step ${node.order + 1}`].filter(Boolean).join(" · ")}
              </span>
              <h2 className="font-display text-xl font-semibold leading-tight mt-1 text-balance">{node.name}</h2>
            </div>
            <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="px-6 py-6 space-y-6">
            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">{node.description}</p>

            {/* Why You */}
            <ExplanationBlock label="Why you" icon={<Sparkles size={14} />} accent>
              {explanations.whyYou}
            </ExplanationBlock>

            {/* Why Now */}
            <ExplanationBlock label="Why now" icon={<Clock size={14} />} accent>
              {explanations.whyNow}
            </ExplanationBlock>

            {/* What you'll gain */}
            <ExplanationBlock label="What you'll gain" icon={<CheckCircle2 size={14} />}>
              {explanations.whatYoullLearn}
            </ExplanationBlock>

            {/* Facts grid */}
            <div className="rounded-2xl border border-border bg-card/50 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">The details</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {/* Database ECs (node.fromDatabase) hide any fact that's still empty. */}
                {node.organization && <Fact icon={<Building2 size={13} />} label="Organization" value={node.organization} />}
                {node.weeklyHours && <Fact icon={<Clock size={13} />} label="Time" value={formatHours(node.weeklyHours)} />}
                <Fact icon={<DollarSign size={13} />} label="Cost" value={formatCost(node.cost)} />
                {node.travelRequired && <Fact icon={<MapPin size={13} />} label="Travel" value={formatTravel(node.travelRequired)} />}
                {node.gradeFit && <Fact icon={<GraduationCap size={13} />} label="Grade fit" value={`${node.gradeFit.min}–${node.gradeFit.max}`} />}
                {node.minimumAge != null && <Fact icon={<User size={13} />} label="Minimum age" value={node.minimumAge} />}
                {node.selectivity && <Fact icon={<Lock size={13} />} label="Selectivity" value={formatSelectivity(node.selectivity)} />}
                {(!node.fromDatabase || node.applicationRequired != null) && (
                  <Fact icon={<FileText size={13} />} label="Application" value={node.applicationRequired ? "Required" : "None"} />
                )}
                <Fact icon={node.onlineAvailable ? <Globe size={13} /> : <MapPin size={13} />} label="Format" value={node.onlineAvailable ? "Online / In-person" : "In-person"} />
                {(!node.fromDatabase || node.teamLabel) && (
                  <Fact icon={node.individual ? <User size={13} /> : <Users size={13} />} label="Style" value={node.teamLabel || (node.individual ? "Individual" : "Team")} />
                )}
                {node.seasonLabel && <Fact icon={<CalendarDays size={13} />} label="When" value={node.seasonLabel} />}
                {node.deadlineMonth && <Fact icon={<CalendarDays size={13} />} label="Usual deadline" value={node.deadlineMonth} />}
                {(!node.fromDatabase || node.cost.stipend != null) && (
                  <Fact icon={<DollarSign size={13} />} label="Paid" value={node.cost.stipend ? "Pays stipend" : "Unpaid"} />
                )}
                {node.difficulty && <Fact icon={<CheckCircle2 size={13} />} label="Level" value={DIFFICULTY_LABELS[node.difficulty]} />}
                {node.location && <Fact icon={<MapPin size={13} />} label="Location" value={node.location} wide />}
              </div>
              {node.officialUrl && (
                <a
                  href={node.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 pt-3 border-t border-border flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-accent"
                >
                  Official site <ExternalLink size={12} />
                </a>
              )}
              {node.cost.financialAid && (
                <div className="mt-3 pt-3 border-t border-border text-xs text-emerald-700 font-medium">
                  ✓ Financial aid available
                </div>
              )}
              {!node.cost.verified && node.cost.type !== "free" && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Cost not verified — confirm directly with the organization.
                </div>
              )}
            </div>

            {/* What the application asks for (database ECs) */}
            {node.requirements?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">What you need to apply</h3>
                <ApplicationRequirements items={node.requirements} compact />
              </div>
            )}

            {node.prerequisites && node.prerequisites.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">First steps</h3>
                <ul className="space-y-1 text-sm text-muted-foreground leading-relaxed list-disc pl-4">
                  {node.prerequisites.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* How to start */}
            <div className="rounded-2xl bg-foreground text-background p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-background/60 mb-2">How to start</h3>
              <p className="text-sm leading-relaxed mb-4">{explanations.thisWeek}</p>
              <button
                onClick={() => onActionClick(node)}
                className="w-full text-sm font-medium px-4 py-2.5 rounded-full bg-background text-foreground hover:bg-background/90 transition-all"
              >
                {actionLabel}
              </button>
            </div>

            {/* What comes next */}
            {(!node.fromDatabase || node.leadsToText) && (
              <ExplanationBlock label="What comes next" icon={<ArrowRight size={14} />} accent>
                {node.leadsToText || explanations.whatNext}
                {isBranchEnd && roadmap.nodes.some((n) => n.stage === "SELECTIVE" || n.stage === "SIGNATURE") && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                    <GitMerge size={12} /> Feeds your convergence step
                  </div>
                )}
              </ExplanationBlock>
            )}

            {/* Not for me → same-purpose alternatives */}
            {showNotForMe && nfStage === null && (
              <button
                onClick={() => setNfStage("reasons")}
                className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground py-3 transition-colors"
              >
                <ThumbsDown size={15} /> Not for me
              </button>
            )}

            {showNotForMe && nfStage === "reasons" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border p-4">
                <p className="text-sm font-medium mb-3">Why isn't this for you?</p>
                <div className="grid grid-cols-2 gap-2">
                  {reasons.map((r) => (
                    <button
                      key={r}
                      onClick={() => handleReason(r)}
                      className="text-left text-sm px-3 py-2 rounded-xl border border-border hover:border-foreground/30 hover:bg-secondary/50 transition-all"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {showNotForMe && nfStage === "alternatives" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-accent/30 bg-accent/5 p-4">
                <p className="text-sm font-medium mb-1">Instead of this, these serve the same purpose:</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Pick the one that fits you better — both develop {labelBuilds(alternatives[0]?.sharedBuilds)}.
                </p>
                <div className="space-y-2">
                  {alternatives.map((alt) => (
                    <div key={alt.id} className="rounded-xl border border-border bg-card p-3">
                      <div className="font-medium text-sm mb-0.5">{alt.name}</div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Both develop: {labelBuilds(alt.sharedBuilds)}
                      </div>
                      <button
                        onClick={() => onNotForMe(node.id, nfReason, alt.id)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-foreground text-background hover:bg-foreground/90 transition-all"
                      >
                        Use this instead
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setNfStage(null)}
                  className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Keep my current step
                </button>
              </motion.div>
            )}

            {showNotForMe && nfStage === "empty" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border p-4">
                <p className="text-sm text-muted-foreground mb-3">
                  Nothing else at this step fits your constraints right now — your current step stays.
                </p>
                <button
                  onClick={() => setNfStage(null)}
                  className="text-xs font-medium px-3 py-1.5 rounded-full border border-border hover:bg-secondary/50 transition-all"
                >
                  Keep it
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function labelBuilds(builds) {
  const list = (builds || []).map((b) => BUILD_LABELS[b] || b);
  if (list.length === 0) return "the same skills";
  if (list.length === 1) return list[0];
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

function ExplanationBlock({ label, icon, children, accent }) {
  return (
    <div>
      <div className={`flex items-center gap-1.5 mb-1.5 ${accent ? "text-accent" : "text-muted-foreground"}`}>
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm leading-relaxed text-foreground/90">{children}</p>
    </div>
  );
}

function Fact({ icon, label, value, wide = false }) {
  return (
    <div className={`flex items-start gap-2${wide ? " col-span-2" : ""}`}>
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <div>
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}