import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MoreHorizontal,
  Plus,
  Check,
  CircleDot,
  Info,
  ArrowRightLeft,
  Trash2,
  Search,
  CalendarRange,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  CircleAlert,
} from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { YEAR_LABELS, YEAR_NAMES, nodesByYear, isEarly } from "@/lib/roadmapYears";

/**
 * The year-based roadmap. One data model, two layouts:
 *  - vertical:   grade columns side by side, gold trail across the top
 *  - horizontal: grade rows stacked top → bottom, trail running down the left
 * A "You are here" dot sits on the trail based on today's date.
 */
export default function YearRoadmap({
  roadmap,
  years,
  layout = "vertical",
  position,
  getSimilar,
  getSuggestions,
  getFitNotes,
  onOpenDetails,
  onSwap,
  onMove,
  onStatus,
  onRemove,
  onAdd,
  onRate,
}) {
  const byYear = React.useMemo(() => nodesByYear(roadmap, years), [roadmap, years]);
  const shared = { roadmap, years, getSimilar, getSuggestions, getFitNotes, onOpenDetails, onSwap, onMove, onStatus, onRemove, onAdd, onRate };

  // "Horizontal roadmap" = each year is a horizontal band, stacked top to bottom.
  // "Vertical roadmap"   = each year is a vertical column, side by side.
  if (layout === "horizontal") {
    return (
      <div className="relative pl-8 sm:pl-10">
        {/* Trail */}
        <div className="absolute left-3 sm:left-4 top-2 bottom-2 border-l-2 border-dashed border-accent/60" aria-hidden="true" />
        <div className="space-y-8">
          {position?.beforeStart && <VerticalMarker label={position.label} />}
          {years.map((y, i) => (
            <React.Fragment key={y}>
              <section aria-label={YEAR_NAMES[y]} className="relative">
                <span className="absolute -left-[26px] sm:-left-[30px] top-1 w-3.5 h-3.5 rounded-full bg-foreground ring-4 ring-background" aria-hidden="true" />
                {position && !position.done && !position.beforeStart && position.grade === y && position.season !== "summer" && (
                  <VerticalMarker label={position.label} />
                )}
                <YearHeader year={y} count={byYear[y].length} />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {byYear[y].map((n) => (
                    <EcCard key={n.id} node={n} year={y} {...shared} />
                  ))}
                  <AddButton year={y} yearIndex={i} {...shared} />
                </div>
              </section>
              {position && position.season === "summer" && position.grade === y && <VerticalMarker label={position.label} />}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  // Horizontal
  const colMin = years.length >= 4 ? 220 : 260;
  return (
    <div className="overflow-x-auto pb-2 -mx-1 px-1">
      <div style={{ minWidth: years.length * colMin }}>
        {/* Trail with year markers */}
        <div className="relative h-12 mb-4">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-accent/60" aria-hidden="true" />
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>
            {years.map((y) => (
              <div key={y} className="flex items-center justify-center">
                <span className="relative z-[1] px-3.5 py-1 rounded-full bg-foreground text-background text-xs font-semibold tracking-wide">
                  {YEAR_LABELS[y]} grade
                </span>
              </div>
            ))}
          </div>
          <YouAreHere position={position} />
        </div>

        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>
          {years.map((y, i) => (
            <section key={y} aria-label={YEAR_NAMES[y]} className="flex flex-col gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground text-center">
                {YEAR_NAMES[y]}
              </div>
              {byYear[y].map((n) => (
                <EcCard key={n.id} node={n} year={y} {...shared} />
              ))}
              <AddButton year={y} yearIndex={i} {...shared} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function YearHeader({ year, count }) {
  return (
    <div className="flex items-baseline gap-3 mb-3">
      <h3 className="font-display text-2xl">{YEAR_LABELS[year]} grade</h3>
      <span className="text-xs text-muted-foreground">
        {YEAR_NAMES[year]} · {count} EC{count === 1 ? "" : "s"}
      </span>
    </div>
  );
}

function VerticalMarker({ label }) {
  return (
    <div className="relative mb-3 flex items-center gap-2">
      <span className="absolute -left-[31px] sm:-left-[35px] flex w-6 h-6 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-accent/30 animate-ping motion-reduce:animate-none" />
        <span className="relative w-3.5 h-3.5 rounded-full bg-accent ring-2 ring-background" />
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">You are here</span>
      <span className="text-xs text-muted-foreground">· {label}</span>
    </div>
  );
}

function YouAreHere({ position }) {
  if (!position || position.done) return null;
  const pct = Math.max(1.5, Math.min(98.5, position.percent));
  return (
    <div className="absolute top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2" style={{ left: `${pct}%` }}>
      <div className="flex flex-col items-center">
        <span className="relative flex w-6 h-6 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-accent/30 animate-ping motion-reduce:animate-none" />
          <span className="relative w-3.5 h-3.5 rounded-full bg-accent ring-2 ring-background" />
        </span>
        <span className="absolute top-6 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-accent">
          You are here
        </span>
      </div>
    </div>
  );
}

function EcCard({ node, year, roadmap, years, getSimilar, getFitNotes, onOpenDetails, onSwap, onMove, onStatus, onRemove, onRate }) {
  const [open, setOpen] = React.useState(false);
  const status = roadmap.status?.[node.id];
  const rating = roadmap.ratings?.[node.id];
  const similar = open ? getSimilar(node.id) : [];
  const early = isEarly(node, year);
  // A finished item can't go over a limit any more.
  const fitNotes = status === "done" ? [] : getFitNotes?.(node) || [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="min-w-0">
        <PopoverTrigger asChild>
          <motion.button
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group w-full text-left rounded-2xl border bg-card p-3.5 transition-all hover:shadow-md hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              open ? "border-accent shadow-md" : "border-border"
            } ${status === "done" ? "opacity-70" : ""}`}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                {STAGE_LABELS[node.stage] || node.stage}
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                {status === "done" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                    <Check size={12} /> Done
                  </span>
                )}
                {status === "started" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent">
                    <CircleDot size={12} /> Started
                  </span>
                )}
                <MoreHorizontal size={16} className="opacity-60 group-hover:opacity-100" />
              </span>
            </div>
            <div className={`font-display text-lg leading-snug ${status === "done" ? "line-through decoration-1" : ""}`}>{node.name}</div>
            {early && (
              <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
                Most students do this in 11th–12th. Great if you want to get ahead.
              </p>
            )}
          </motion.button>
        </PopoverTrigger>

        {/* Beside the card, not inside it: the card is itself a button. */}
        {fitNotes.length > 0 && (
          <div className="mt-1.5 px-1 flex flex-wrap items-start justify-between gap-x-3 gap-y-0.5 text-[11px] leading-snug">
            <span className="inline-flex items-start gap-1 text-muted-foreground">
              <CircleAlert size={12} className="flex-shrink-0 mt-px" />
              {fitNotes.join(" · ")}
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="font-medium underline underline-offset-2 hover:text-accent"
            >
              Find a swap
            </button>
          </div>
        )}
      </div>

      <PopoverContent align="start" className="w-80 p-0 rounded-2xl overflow-hidden">
        <div className="p-3 border-b border-border">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Similar ECs</div>
          {similar.length === 0 ? (
            <p className="text-xs text-muted-foreground px-1 py-1">Nothing similar fits your filters right now.</p>
          ) : (
            <ul className="space-y-0.5">
              {similar.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => {
                      onSwap(node.id, s.id, year);
                      setOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 text-left text-sm px-2 py-1.5 rounded-lg hover:bg-secondary/60"
                  >
                    <span className="truncate">{s.name}</span>
                    <span className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <ArrowRightLeft size={12} /> Swap
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link
            to={`/explore?replace=${encodeURIComponent(node.id)}`}
            className="mt-1 flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-lg hover:bg-secondary/60"
          >
            <Search size={13} /> Find something else in Explore ECs
          </Link>
        </div>

        {years.length > 1 && (
          <div className="p-3 border-b border-border">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
              <CalendarRange size={12} /> Move to
            </div>
            <div className="flex flex-wrap gap-1.5">
              {years.map((y) => (
                <button
                  key={y}
                  onClick={() => {
                    onMove(node.id, y);
                    setOpen(false);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    y === year ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"
                  }`}
                >
                  {YEAR_LABELS[y]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-3 py-2.5 border-b border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Is this a good fit for you?</span>
          <span className="flex items-center gap-1">
            <button
              onClick={() => onRate?.(node.id, "up")}
              aria-label="Good fit"
              aria-pressed={rating === "up"}
              className={`p-1.5 rounded-lg transition-colors ${rating === "up" ? "bg-foreground text-background" : "hover:bg-secondary/60 text-muted-foreground"}`}
            >
              <ThumbsUp size={14} />
            </button>
            <button
              onClick={() => onRate?.(node.id, "down")}
              aria-label="Not a good fit"
              aria-pressed={rating === "down"}
              className={`p-1.5 rounded-lg transition-colors ${rating === "down" ? "bg-foreground text-background" : "hover:bg-secondary/60 text-muted-foreground"}`}
            >
              <ThumbsDown size={14} />
            </button>
          </span>
        </div>

        <div className="p-1.5">
          <MenuItem
            icon={<Info size={14} />}
            label="View details"
            onClick={() => {
              setOpen(false);
              onOpenDetails(node);
            }}
          />
          <MenuItem
            icon={<CircleDot size={14} />}
            label={status === "started" ? "Mark as not started" : "Mark as started"}
            onClick={() => {
              onStatus(node.id, status === "started" ? null : "started");
              setOpen(false);
            }}
          />
          <MenuItem
            icon={<Check size={14} />}
            label={status === "done" ? "Mark as not done" : "Mark as done"}
            onClick={() => {
              onStatus(node.id, status === "done" ? null : "done");
              setOpen(false);
            }}
          />
          <MenuItem
            icon={<Trash2 size={14} />}
            label="Remove from roadmap"
            danger
            onClick={() => {
              onRemove(node.id);
              setOpen(false);
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MenuItem({ icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 text-sm px-2.5 py-2 rounded-lg text-left transition-colors ${
        danger ? "text-destructive hover:bg-destructive/10" : "hover:bg-secondary/60"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function AddButton({ year, yearIndex, years, getSuggestions, onAdd }) {
  const [open, setOpen] = React.useState(false);
  const suggestions = open ? getSuggestions(yearIndex, years.length) : [];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="w-full flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors">
          <Plus size={15} /> Add an EC
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0 rounded-2xl overflow-hidden">
        <div className="p-3 border-b border-border">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
            <Sparkles size={12} /> Suggested for {YEAR_LABELS[year]} grade
          </div>
          {suggestions.length === 0 ? (
            <p className="text-xs text-muted-foreground px-1 py-1">No more suggestions fit your filters. Try Explore ECs.</p>
          ) : (
            <ul className="space-y-0.5">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => {
                      onAdd(s.id, year);
                      setOpen(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-secondary/60"
                  >
                    <div className="text-sm">{s.name}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{STAGE_LABELS[s.stage]}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link to="/explore" className="flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 hover:bg-secondary/60">
          <Search size={13} /> Browse all ECs
        </Link>
      </PopoverContent>
    </Popover>
  );
}
