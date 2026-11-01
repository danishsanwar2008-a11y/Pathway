// A full page for one EC. Library ECs and database ECs render the same way, and any
// field that's empty simply isn't shown.
import React from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowRightLeft, Check, ExternalLink, Heart, Plus, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import AddToRoadmapModal from "@/components/explore/AddToRoadmapModal";
import EcLogo from "@/components/explore/EcLogo";
import { useAddToRoadmap } from "@/hooks/useAddToRoadmap";
import { getOpportunity } from "@/api/db";
import { track, EVENTS } from "@/lib/analytics";
import { detailRows, lastVerifiedLabel, stageName } from "@/lib/ecDetails";
import { generateExplanations } from "@/lib/explanationGenerator";
import { FIELD_LABELS, getExperienceById } from "@/lib/experienceLibrary";
import { opportunityToExperience } from "@/lib/opportunityCard";
import { storage } from "@/lib/storage";

function useEc(id) {
  const fromLibrary = getExperienceById(id);
  const [ec, setEc] = React.useState(fromLibrary);
  const [loading, setLoading] = React.useState(!fromLibrary);

  React.useEffect(() => {
    if (fromLibrary) {
      setEc(fromLibrary);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    getOpportunity(id).then((row) => {
      if (cancelled) return;
      setEc(row ? opportunityToExperience(row) : null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, fromLibrary]);

  return { ec, loading };
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">{title}</h2>
      {children}
    </section>
  );
}

export default function EcDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const replaceId = params.get("replace");
  const { ec, loading } = useEc(id);
  const placing = useAddToRoadmap(replaceId);
  const [savedIds, setSavedIds] = React.useState(() => storage.getSavedEcs());

  React.useEffect(() => {
    if (ec) track(EVENTS.EC_VIEWED, { ec_id: ec.id });
  }, [ec]);

  // Back to the same filters and scroll position when the student came from Explore.
  const goBack = () => {
    if (location.state?.fromExplore) navigate(-1);
    else navigate(replaceId ? `/explore?replace=${encodeURIComponent(replaceId)}` : "/explore");
  };

  const backButton = (
    <button onClick={goBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
      <ArrowLeft size={15} /> Back to Explore
    </button>
  );

  if (loading || !ec) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-28 pb-20">
          {backButton}
          <p className="mt-10 text-muted-foreground">{loading ? "Loading…" : "We couldn't find this EC."}</p>
        </div>
      </div>
    );
  }

  const saved = savedIds.includes(ec.id);
  const toggleSaved = () => {
    const next = saved ? savedIds.filter((x) => x !== ec.id) : [...savedIds, ec.id];
    setSavedIds(next);
    storage.setSavedEcs(next);
  };

  const heading = ec.organization || ec.fieldLabel || FIELD_LABELS[ec.category];
  const profile = storage.getProfile();
  const node = { ...ec, order: 0 };
  const whyYou = profile ? generateExplanations(node, { nodes: [node], branches: [] }, profile).whyYou : null;
  const leadsTo = (ec.leadsTo || []).map(getExperienceById).filter(Boolean);
  const firstSteps = Array.isArray(ec.prerequisites) ? ec.prerequisites : [];
  const verified = lastVerifiedLabel(ec);
  const added = placing.onRoadmapIds.has(ec.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 pb-24">
        <ResearchTabs className="mb-6" />
        {backButton}

        <header className="mt-6 flex items-start gap-4 sm:gap-5">
          <EcLogo logoUrl={ec.logoUrl} name={heading} large />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{heading}</div>
            <h1 className="mt-1 font-display text-3xl sm:text-5xl leading-tight text-balance">{ec.name}</h1>
            {stageName(ec.stage) && <div className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-gold-deep">{stageName(ec.stage)}</div>}
          </div>
          <button
            type="button"
            onClick={toggleSaved}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${ec.name} from saved` : `Save ${ec.name}`}
            className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-gold-deep transition-colors"
          >
            <Heart size={22} className={saved ? "fill-gold-deep text-gold-deep" : ""} />
          </button>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => placing.setPending(ec)}
            disabled={added}
            className={`inline-flex items-center gap-1.5 text-sm font-medium px-5 py-2.5 rounded-full transition-all ${
              added ? "bg-secondary text-muted-foreground cursor-default" : "bg-foreground text-background hover:bg-foreground/90"
            }`}
          >
            {added ? <Check size={15} /> : placing.replacing ? <ArrowRightLeft size={15} /> : <Plus size={15} />}
            {added ? "On your roadmap" : placing.replacing ? "Swap into my roadmap" : "Add to roadmap"}
          </button>
          {ec.applicationUrl && (
            <a href={ec.applicationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-full bg-gold text-foreground hover:bg-gold/90 transition-colors">
              Apply <ExternalLink size={14} />
            </a>
          )}
          {ec.officialUrl && (
            <a href={ec.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium px-5 py-2.5 rounded-full border border-line bg-card hover:border-foreground/30 transition-colors">
              Official site <ExternalLink size={14} />
            </a>
          )}
        </div>

        <div className="mt-8 space-y-8">
          {ec.description && <p className="text-lg leading-relaxed text-foreground/85">{ec.description}</p>}

          <Section title="Why it fits you">
            {whyYou ? (
              <p className="flex items-start gap-2 text-[15px] leading-relaxed">
                <Sparkles size={15} className="text-gold-deep mt-1 flex-shrink-0" />
                <span>{whyYou}</span>
              </p>
            ) : (
              <p className="text-[15px] leading-relaxed text-muted-foreground">
                <Link to="/quiz" className="font-medium text-foreground underline underline-offset-4">
                  Take the quiz
                </Link>{" "}
                and we'll show how this fits you.
              </p>
            )}
          </Section>

          <section className="rounded-3xl border border-line bg-card p-6 sm:p-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">The details</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
              {detailRows(ec).map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {ec.cost && !ec.cost.verified && <p className="mt-4 text-xs text-muted-foreground">Cost not verified. Confirm it directly before you commit.</p>}
          </section>

          {(firstSteps.length > 0 || ec.prerequisitesText) && (
            <Section title="First steps">
              {firstSteps.length === 0 && <p className="text-[15px] leading-relaxed">{ec.prerequisitesText}</p>}
              {firstSteps.length > 0 && (
                <ul className="ml-2.5 pl-4 border-l-[1.5px] border-dashed border-foreground/25 space-y-2.5">
                  {firstSteps.map((step) => (
                    <li key={step} className="relative text-[15px] leading-snug">
                      <span aria-hidden className="absolute -left-[22px] top-1 w-3 h-3 rounded-full border-[1.5px] border-gold-deep bg-background" />
                      {step}
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          )}

          {(leadsTo.length > 0 || ec.leadsToText) && (
            <Section title="What it leads to">
              {ec.leadsToText && <p className="text-[15px] leading-relaxed">{ec.leadsToText}</p>}
              {leadsTo.length > 0 && (
                <ul className="space-y-1.5">
                  {leadsTo.map((next) => (
                    <li key={next.id}>
                      <Link to={`/ecs/${next.id}`} className="inline-flex items-center gap-1.5 text-[15px] hover:text-gold-deep transition-colors">
                        <ArrowRight size={14} className="text-gold-deep flex-shrink-0" /> {next.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          )}

          <p className="text-xs text-muted-foreground">
            {verified || (ec.fromDatabase ? "Not verified yet." : "This is a general type of activity, not one specific program, so it has no official page.")}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {placing.pending && (
          <AddToRoadmapModal
            exp={placing.pending}
            mode={placing.replacing ? "replace" : "add"}
            hasRoadmap={!!placing.roadmap}
            years={placing.years}
            suggestedYear={placing.suggestedYearFor(placing.pending)}
            replacing={placing.replacing}
            replacingYear={placing.replacingYear}
            onConfirm={placing.confirm}
            onClose={() => placing.setPending(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
