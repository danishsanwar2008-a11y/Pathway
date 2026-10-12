import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import { base44 } from "@/api/base44Client";
import { escapeRe, stageLabel } from "@/lib/searchUtils";

export default function SearchResults() {
  const navigate = useNavigate();
  const [q] = React.useState(() => (new URLSearchParams(window.location.search).get("q") || "").trim());
  const [results, setResults] = React.useState(null); // null = loading

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!q) {
        setResults([]);
        return;
      }
      const re = escapeRe(q);
      const page = await base44.entities.Opportunity.filter(
        {
          active: true,
          $or: [
            { name: { $regex: re, $options: "i" } },
            { category: { $regex: re, $options: "i" } },
            { sub_category: { $regex: re, $options: "i" } },
          ],
        },
        { limit: 50 }
      );
      if (!cancelled) setResults(page.items || []);
    })();
    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-4xl px-5 pb-20 pt-28 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Back
          </button>
          <h1 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            {q ? (
              <>
                Results for <span className="italic">"{q}"</span>
              </>
            ) : (
              "Search activities"
            )}
          </h1>
          {results !== null && (
            <p className="mt-2 text-sm text-muted-foreground">
              {results.length} {results.length === 1 ? "activity" : "activities"} found
            </p>
          )}
        </motion.div>

        {results === null ? (
          <div className="mt-12 flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary border-t-foreground" />
          </div>
        ) : results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 text-center"
          >
            <p className="text-lg text-muted-foreground">No match yet — the quiz can find what fits you.</p>
            <button
              onClick={() => navigate("/quiz")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-all hover:scale-[1.02] active:scale-95"
            >
              Build My Roadmap <span aria-hidden className="text-gold">→</span>
            </button>
          </motion.div>
        ) : (
          <div className="mt-10 space-y-4">
            {results.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.4) }}
                className="rounded-[20px] border border-line bg-card p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-[22px] font-semibold leading-snug">{r.name}</h3>
                    {r.source && <p className="mt-0.5 text-sm text-muted-foreground">{r.source}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {r.category && (
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {r.category}
                      </span>
                    )}
                    {r.stage && (
                      <span className="rounded-full border border-gold/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                        {stageLabel(r.stage)}
                      </span>
                    )}
                  </div>
                </div>
                {r.description && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                )}
                {r.official_url && (
                  <a
                    href={r.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep transition-colors hover:text-foreground"
                  >
                    Official program page <ExternalLink size={13} />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}