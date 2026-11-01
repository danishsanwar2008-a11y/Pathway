import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRightLeft, Check, Heart, Plus } from "lucide-react";
import EcLogo from "@/components/explore/EcLogo";
import { cardRows, cardTags } from "@/lib/ecDetails";

// Clicking anywhere except a button or link opens the EC's page. The title is a real
// link, so keyboards and "open in new tab" work too.
export default function ExploreCard({ exp, fieldLabel, levelLabel, added, saved, swapMode = false, to, onOpen, onToggleSaved, onAdd, index = 0 }) {
  const heading = exp.organization || fieldLabel;
  const openUnlessControl = (e) => {
    if (!e.target.closest("a, button")) onOpen();
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.4 }}
      onClick={openUnlessControl}
      className="group cursor-pointer rounded-3xl border border-line bg-card p-6 sm:p-7 flex flex-col transition-colors hover:border-gold-deep"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground pt-1 min-w-0">{heading}</span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <EcLogo logoUrl={exp.logoUrl} name={heading} />
          <button
            type="button"
            onClick={() => onToggleSaved(exp.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${exp.name} from saved` : `Save ${exp.name}`}
            className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-gold-deep transition-colors"
          >
            <Heart size={18} className={saved ? "fill-gold-deep text-gold-deep" : ""} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 font-display text-2xl leading-snug text-balance">
        <Link
          to={to}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onOpen();
          }}
          className="focus:outline-none focus-visible:underline"
        >
          {exp.name}
        </Link>
      </h3>
      {exp.description && <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">{exp.description}</p>}

      <dl className="mt-5 pt-5 border-t border-line grid grid-cols-2 gap-x-6 gap-y-3">
        {cardRows(exp).map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {cardTags(exp, levelLabel).length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {cardTags(exp, levelLabel).map((tag) => (
            <li key={tag} className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted-foreground">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={onAdd}
          disabled={added}
          className={`w-full inline-flex items-center justify-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-full transition-all ${
            added ? "bg-secondary text-muted-foreground cursor-default" : "bg-foreground text-background hover:bg-foreground/90"
          }`}
        >
          {added ? (
            <>
              <Check size={14} /> On your roadmap
            </>
          ) : swapMode ? (
            <>
              <ArrowRightLeft size={14} /> Swap into my roadmap
            </>
          ) : (
            <>
              <Plus size={14} /> Add to roadmap
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
