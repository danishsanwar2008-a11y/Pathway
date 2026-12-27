// Two columns of real ECs from the database in the hero's side margins, drifting slowly
// (left up, right down). Wide screens only. Each card opens that EC's page. Nothing
// shows if the database can't be reached.
import React from "react";
import { Link } from "react-router-dom";
import EcLogo from "@/components/explore/EcLogo";
import { listOpportunities } from "@/api/db";

function EcCard({ ec, hidden }) {
  return (
    <Link
      to={`/ecs/${encodeURIComponent(ec.slug)}`}
      tabIndex={hidden ? -1 : undefined}
      className="flex h-20 items-center gap-3 overflow-hidden rounded-2xl border border-line bg-card/90 px-3 shadow-sm transition-colors hover:border-gold-deep/50"
    >
      <EcLogo logoUrl={ec.logo_url} name={ec.organization || ec.name} />
      <span className="min-w-0">
        <span className="line-clamp-2 text-[13px] font-medium leading-snug text-foreground">{ec.name}</span>
        {ec.organization && <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{ec.organization}</span>}
      </span>
    </Link>
  );
}

// Each column fills the margin beside the headline: 16px from the page edge and 40px
// from the headline. The headline (Hero.jsx) is about 11.6 times its font size wide, and its
// font size here is min(4.05vw, 60.5px), so half of it is min(23.6vw, 353px). If the headline
// changes, measure it again: the cards cover it when it is wider than this.
const COLUMN_WIDTH = "calc(50% - 56px - min(23.6vw, 353px))";
const SECONDS_PER_CARD = 5 / 1.15;

function Column({ ecs, down, side }) {
  if (ecs.length === 0) return null;
  return (
    <div
      aria-label="Some of the ECs on Pathway"
      style={{ width: COLUMN_WIDTH }}
      className={`ec-drift-column absolute top-[213px] hidden h-[618px] overflow-hidden xl:block [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] ${side}`}
    >
      <div className={`ec-drift ${down ? "ec-drift-down" : ""}`} style={{ "--drift-duration": `${ecs.length * SECONDS_PER_CARD}s` }}>
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined} className="space-y-3 pb-3">
            {ecs.map((ec) => (
              <li key={ec.id}>
                <EcCard ec={ec} hidden={copy} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function HeroExamples() {
  const [ecs, setEcs] = React.useState([]);

  React.useEffect(() => {
    let cancelled = false;
    listOpportunities({}, { limit: 40 }).then((rows) => {
      if (!cancelled) setEcs(rows.filter((r) => r.slug));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Both columns hold every EC, so they're the same length, card for card. The right one
  // starts halfway through the list, so the two sides never show the same EC side by side.
  const half = Math.floor(ecs.length / 2);
  const left = ecs;
  const right = [...ecs.slice(half), ...ecs.slice(0, half)];

  return (
    <>
      <Column ecs={left} side="left-4" />
      <Column ecs={right} down side="right-4" />
    </>
  );
}
