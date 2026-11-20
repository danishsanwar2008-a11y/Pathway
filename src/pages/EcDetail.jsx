// A full page for one EC, found by its slug in the opportunities table. Anything blank
// in the database is simply left out.
import React from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRightLeft, Check, ExternalLink, Heart, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import ResearchTabs from "@/components/ResearchTabs";
import AddToRoadmapModal from "@/components/explore/AddToRoadmapModal";
import EcLogo from "@/components/explore/EcLogo";
import { useAddToRoadmap } from "@/hooks/useAddToRoadmap";
import { getOpportunityBySlug } from "@/api/db";
import { track, EVENTS } from "@/lib/analytics";
import { detailRows, lastVerifiedLabel, stageName } from "@/lib/ecDetails";
import { opportunityToExperience } from "@/lib/opportunityCard";
import { storage } from "@/lib/storage";
import ApplicationRequirements from "@/components/ApplicationRequirements";

function useEc(slug) {
  const [ec, setEc] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOpportunityBySlug(slug).then((row) => {
      if (cancelled) return;
      setEc(row ? opportunityToExperience(row) : null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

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
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const replaceId = params.get("replace");
  const { ec, loading } = useEc(slug);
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

  const rows = detailRows(ec);
  const verified = lastVerifiedLabel(ec);
  const added = placing.onRoadmapIds.has(ec.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 pb-24">
        <ResearchTabs className="mb-6" />
        {backButton}

        <header className="mt-6 flex items-start gap-4 sm:gap-5">
          <EcLogo logoUrl={ec.logoUrl} name={ec.organization || ec.name} large />
          <div className="min-w-0 flex-1">
            {ec.organization && <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{ec.organization}</div>}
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
            {added ? "On your roadmap" : placing.replacing ? "Swap into my roadmap" : "Add to my roadmap"}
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

          {rows.length > 0 && (
            <section className="rounded-3xl border border-line bg-card p-6 sm:p-7">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">The details</h2>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                {rows.map(({ label, value }) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 text-sm font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {ec.requirements?.length > 0 && (
            <Section title="What you need to apply">
              <ApplicationRequirements items={ec.requirements} />
            </Section>
          )}

          {ec.howToStart && (
            <Section title="How to start">
              <p className="text-[15px] leading-relaxed">{ec.howToStart}</p>
            </Section>
          )}

          {ec.prerequisites.length > 0 && (
            <Section title="First steps">
              <ul className="ml-2.5 pl-4 border-l-[1.5px] border-dashed border-foreground/25 space-y-2.5">
                {ec.prerequisites.map((step) => (
                  <li key={step} className="relative text-[15px] leading-snug">
                    <span aria-hidden className="absolute -left-[22px] top-1 w-3 h-3 rounded-full border-[1.5px] border-gold-deep bg-background" />
                    {step}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {ec.leadsToText && (
            <Section title="What it leads to">
              <p className="text-[15px] leading-relaxed">{ec.leadsToText}</p>
            </Section>
          )}

          {verified && <p className="text-xs text-muted-foreground">{verified}</p>}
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
