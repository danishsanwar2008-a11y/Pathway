import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { X, Clock, DollarSign, MapPin, GraduationCap, Lock, Globe, Users, User, CheckCircle2, ArrowRight, ThumbsDown, Sparkles, FileText, Building2, CalendarDays, ExternalLink } from "lucide-react";
import { STAGE_ACTIONS, DIFFICULTY_LABELS } from "@/lib/experienceLibrary";
import ApplicationRequirements from "@/components/ApplicationRequirements";
import EcLogo from "@/components/explore/EcLogo";
import { getOpportunityBySlug } from "@/api/db";
import { friendly, opportunityToExperience } from "@/lib/opportunityCard";
import {
  generateExplanations,
  formatCost,
  formatHours,
  formatSelectivity,
  formatTravel,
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

  // The full EC (description, what the application needs, links), loaded fresh when
  // the panel opens. The roadmap keeps a short copy, shown until this loads.
  const [full, setFull] = React.useState(null);

  // Reset the not-for-me flow whenever a different node opens
  React.useEffect(() => {
    setNfStage(null);
    setNfReason(null);
    setAlternatives([]);
  }, [node?.id]);

  React.useEffect(() => {
    setFull(null);
    if (!node?.fromDatabase || !node.slug) return undefined;
    let cancelled = false;
    getOpportunityBySlug(node.slug).then((row) => {
      if (!cancelled && row) setFull(opportunityToExperience(row));
    });
    return () => {
      cancelled = true;
    };
  }, [node?.id, node?.slug, node?.fromDatabase]);

  if (!node) return null;
  // Keep the roadmap's own fields (id, order, checklist) so ticks still line up.
  const ec = full ? { ...node, ...full, id: node.id, order: node.order, kind: node.kind, signals: node.signals, prerequisites: node.prerequisites } : node;
  const explanations = generateExplanations(ec, roadmap, profile);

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
              <div className="flex items-center gap-3">
                {ec.fromDatabase && <EcLogo logoUrl={ec.logoUrl} name={ec.organization || ec.name} small />}
                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                  {[STAGE_ACTIONS[node.stage] || node.stage, `Step ${node.order + 1}`].filter(Boolean).join(" · ")}
                </span>
              </div>
              <h2 className="font-display text-xl font-semibold leading-tight mt-1 text-balance">{ec.name}</h2>
            </div>
            <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="px-6 py-6 space-y-6">
            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">{ec.description}</p>

            {/* Why You */}
            <ExplanationBlock label="Why you" icon={<Sparkles size={14} />} accent>
              {explanations.whyYou}
            </ExplanationBlock>

            {/* Why Now */}
            <ExplanationBlock label="Why now" icon={<Clock size={14} />} accent>
              {explanations.whyNow}
            </ExplanationBlock>

            {/* What you'll gain */}
            {explanations.whatYoullLearn && (
              <ExplanationBlock label="What you'll gain" icon={<CheckCircle2 size={14} />}>
                {explanations.whatYoullLearn}
              </ExplanationBlock>
            )}

            {/* Facts grid */}
            <div className="rounded-2xl border border-border bg-card/50 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">The details</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {/* Database ECs (ec.fromDatabase) hide any fact that's still empty. */}
                {ec.whoCanApply && <Fact icon={<User size={13} />} label="Who can apply" value={ec.whoCanApply} wide />}
                {ec.organization && <Fact icon={<Building2 size={13} />} label="Organization" value={ec.organization} />}
                {ec.weeklyHours && <Fact icon={<Clock size={13} />} label="Time" value={formatHours(ec.weeklyHours)} />}
                <Fact icon={<DollarSign size={13} />} label="Cost" value={formatCost(ec.cost)} />
                {ec.travelRequired && <Fact icon={<MapPin size={13} />} label="Travel" value={formatTravel(ec.travelRequired)} />}
                {ec.gradeFit && <Fact icon={<GraduationCap size={13} />} label="Grade fit" value={`${ec.gradeFit.min}–${ec.gradeFit.max}`} />}
                {ec.minimumAge != null && <Fact icon={<User size={13} />} label="Minimum age" value={ec.minimumAge} />}
                {ec.selectivity && <Fact icon={<Lock size={13} />} label="Selectivity" value={formatSelectivity(ec.selectivity)} />}
                {(!ec.fromDatabase || ec.applicationRequired != null) && (
                  <Fact icon={<FileText size={13} />} label="Application" value={ec.applicationRequired ? "Required" : "None"} />
                )}
                {ec.fromDatabase ? (
                  ec.format && <Fact icon={ec.onlineAvailable ? <Globe size={13} /> : <MapPin size={13} />} label="Format" value={friendly(ec.format)} />
                ) : (
                  <Fact icon={ec.onlineAvailable ? <Globe size={13} /> : <MapPin size={13} />} label="Format" value={ec.onlineAvailable ? "Online / In-person" : "In-person"} />
                )}
                {(!ec.fromDatabase || ec.teamLabel) && (
                  <Fact icon={ec.individual ? <User size={13} /> : <Users size={13} />} label="Style" value={ec.teamLabel || (ec.individual ? "Individual" : "Team")} />
                )}
                {ec.seasonLabel && <Fact icon={<CalendarDays size={13} />} label="When" value={ec.seasonLabel} />}
                {ec.deadlineMonth && <Fact icon={<CalendarDays size={13} />} label="Usual deadline" value={ec.deadlineMonth} />}
                {(!ec.fromDatabase || ec.cost.stipend != null) && (
                  <Fact icon={<DollarSign size={13} />} label="Paid" value={ec.cost.stipend ? "Pays stipend" : "Unpaid"} />
                )}
                {ec.difficulty && <Fact icon={<CheckCircle2 size={13} />} label="Level" value={DIFFICULTY_LABELS[ec.difficulty]} />}
                {ec.location && <Fact icon={<MapPin size={13} />} label="Location" value={ec.location} wide />}
              </div>
              {(ec.applicationUrl || ec.officialUrl || ec.slug) && (
                <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium">
                  {ec.applicationUrl && (
                    <a href={ec.applicationUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-foreground hover:text-accent">
                      Apply <ExternalLink size={12} />
                    </a>
                  )}
                  {ec.officialUrl && (
                    <a href={ec.officialUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-foreground hover:text-accent">
                      Official site <ExternalLink size={12} />
                    </a>
                  )}
                  {ec.slug && (
                    <Link to={`/ecs/${encodeURIComponent(ec.slug)}`} className="flex items-center gap-1.5 text-foreground hover:text-accent">
                      Full EC page <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              )}
              {ec.cost.financialAid && (
                <div className="mt-3 pt-3 border-t border-border text-xs text-emerald-700 font-medium">
                  ✓ Financial aid available
                </div>
              )}
              {!ec.cost.verified && ec.cost.type !== "free" && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Cost not verified — confirm directly with the organization.
                </div>
              )}
            </div>

            {/* What the application asks for (database ECs) */}
            {ec.requirements?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">What you need to apply</h3>
                <ApplicationRequirements items={ec.requirements} compact />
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
            <ExplanationBlock label="What comes next" icon={<ArrowRight size={14} />} accent>
              {explanations.whatNext}
            </ExplanationBlock>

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
                <p className="text-sm font-medium mb-3">Similar ECs that fit your limits:</p>
                <div className="space-y-2">
                  {alternatives.map((alt) => (
                    <div key={alt.id} className="rounded-xl border border-border bg-card p-3">
                      <div className="font-medium text-sm mb-0.5">{alt.name}</div>
                      {(alt.organization || alt.note) && (
                        <div className="text-xs text-muted-foreground mb-2">{[alt.organization, alt.note].filter(Boolean).join(" · ")}</div>
                      )}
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