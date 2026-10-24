import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, PenLine } from "lucide-react";
import Navbar from "@/components/Navbar";
import { guideBySlug } from "@/lib/guides";

// One guide page. Content is written by the founder; until then this shows a
// clear "being written" placeholder so the page and link already exist.
export default function GuideDetail() {
  const { slug } = useParams();
  const guide = guideBySlug(slug);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <article className="max-w-3xl mx-auto px-5 sm:px-8 pt-28 pb-24">
        <Link to="/guides" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft size={14} /> All guides
        </Link>
        {!guide ? (
          <h1 className="font-display text-4xl">Guide not found</h1>
        ) : (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-3">Guide</div>
            <h1 className="font-display text-4xl sm:text-6xl leading-tight">{guide.title}</h1>
            <p className="mt-4 text-lg text-muted-foreground">{guide.blurb}</p>

            {/* Placeholder until the founder writes this guide */}
            <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto mb-4">
                <PenLine size={20} />
              </div>
              <h2 className="font-display text-2xl">This guide is being written</h2>
              <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
                It's coming soon. In the meantime, build your roadmap — it already adapts to your grade and interests.
              </p>
              <Link to="/quiz" className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
                Build My Roadmap <span className="text-gold">→</span>
              </Link>
            </div>
            <div className="mt-10 space-y-3" aria-hidden="true">
              {[92, 100, 84, 96, 70].map((w, i) => (
                <div key={i} className="h-3 rounded-full bg-secondary/70" style={{ width: `${w}%` }} />
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
