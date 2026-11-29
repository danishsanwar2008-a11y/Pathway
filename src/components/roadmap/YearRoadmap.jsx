import React from "react";
import { Link } from "react-router-dom";
import {
  MoreHorizontal,
  Plus,
  Check,
  CircleDot,
  CircleAlert,
  Info,
  ArrowRightLeft,
  Trash2,
  Search,
  CalendarRange,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import EcLogo from "@/components/explore/EcLogo";
import { useIsMobile } from "@/hooks/use-mobile";
import { GOALS, goalsForFields, studentFields } from "@/data/goals";
import { formatCost, formatHours } from "@/lib/explanationGenerator";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { YEAR_LABELS, YEAR_NAMES, nodesByYear, isEarly } from "@/lib/roadmapYears";

/**
 * The year-based roadmap: years as side-by-side columns under a dashed gold trail.
 * On phones the years stack, with the trail running down the left. The founder removed
 * the second layout (years as long rows) on Nov 29, 2026.
 */
export default function YearRoadmap({ roadmap, years, position, ...actions }) {
  const isMobile = useIsMobile();
  const byYear = React.useMemo(() => nodesByYear(roadmap, years), [roadmap, years]);
  const shared = { roadmap, years, ...actions };

  if (isMobile) {
    return (
      <div>
        <div className="relative pl-8">
          <div className="absolute left-3 top-2 bottom-2 border-l-[1.5px] border-dashed border-gold-deep/60" aria-hidden="true" />
          <div className="relative space-y-9">
            {position?.beforeStart && <RowMarker label={position.label} />}
            {years.map((y, i) => (
              <React.Fragment key={y}>
                <section aria-label={YEAR_NAMES[y]} className="relative">
                  {position && !position.done && !position.beforeStart && position.grade === y && position.season !== "summer" && (
                    <RowMarker label={position.label} />
                  )}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3.5 py-1 rounded-full bg-foreground text-background text-[13px]">{YEAR_LABELS[y]} grade</span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{YEAR_NAMES[y]}</span>
                  </div>
                  <div className="grid gap-6 pr-8">
                    {byYear[y].map((n) => (
                      <div key={n.id} className="min-w-0">
                        <ItemBlock node={n} year={y} {...shared} />
                      </div>
                    ))}
                    <div className="min-w-0 self-start">
                      <AddButton year={y} yearIndex={i} {...shared} />
                    </div>
                  </div>
                </section>
                {position && position.season === "summer" && position.grade === y && <RowMarker label={position.label} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Columns share the full width. The gap tightens below 1440px so four years fit on a
  // 1280 laptop; below about 1100px they stop shrinking and the map scrolls sideways.
  const minColumn = 210;
  const count = years.length;
  const columns = { gridTemplateColumns: `repeat(${count}, minmax(${minColumn}px, 1fr))`, columnGap: "var(--column-gap)" };
  return (
    <div className="[--column-gap:56px] min-[1440px]:[--column-gap:80px] overflow-x-auto overscroll-x-contain snap-x snap-proximity scroll-smooth pb-4">
      <div className="relative" style={{ minWidth: `calc(${count} * ${minColumn}px + ${count - 1} * var(--column-gap))` }}>
        <div className="relative h-9 mb-9">
          <div className="absolute inset-x-0 top-[15px] border-t-[1.5px] border-dashed border-gold-deep/60" aria-hidden="true" />
          <div className="absolute inset-0 grid" style={columns}>
            {years.map((y) => (
              <div key={y} className="text-center">
                <span className="relative inline-block px-3.5 py-1 rounded-full bg-foreground text-background text-[13px]">{YEAR_LABELS[y]} grade</span>
              </div>
            ))}
          </div>
          <YouAreHere position={position} />
        </div>
        <div className="relative grid" style={columns}>
          {years.map((y, i) => (
            <section key={y} aria-label={YEAR_NAMES[y]} className="flex flex-col gap-8 min-w-0 snap-start">
              {byYear[y].map((n) => (
                <ItemBlock key={n.id} node={n} year={y} {...shared} />
              ))}
              <AddButton year={y} yearIndex={i} {...shared} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function RowMarker({ label }) {
  return (
    <div className="relative mb-3 flex items-center gap-2">
      <span className="absolute -left-[31px] flex w-6 h-6 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-gold-deep/30 animate-ping motion-reduce:animate-none" />
        <span className="relative w-3 h-3 rounded-full bg-gold-deep ring-2 ring-background" />
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-deep">You are here</span>
      <span className="text-xs text-muted-foreground">· {label}</span>
    </div>
  );
}

function YouAreHere({ position }) {
  if (!position || position.done) return null;
  const pct = Math.max(1.5, Math.min(98.5, position.percent));
  return (
    <div className="absolute top-[9px] z-[2] -translate-x-1/2" style={{ left: `${pct}%` }}>
      <span className="relative block w-3.5 h-3.5">
        <span className="absolute inset-0 rounded-full bg-gold-deep/40 animate-ping motion-reduce:animate-none" />
        <span className="absolute inset-[1px] rounded-full bg-gold-deep" />
      </span>
      <span className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold tracking-[0.06em] text-gold-deep">YOU ARE HERE</span>
    </div>
  );
}

function metaFor(node) {
  if (node.kind === "goal") {
    if (node.focus) return `Built around ${node.focus}`;
    return node.alsoGoal ? `Also working toward: ${node.alsoGoal}` : "Where it all comes together";
  }
  const hours = node.weeklyHours ? formatHours(node.weeklyHours) : null;
  return [node.organization, hours, node.cost ? formatCost(node.cost) : null].filter(Boolean).join(" · ");
}

function cardStyle(node, open, done) {
  const base = "group w-full text-left rounded-2xl border p-4 pb-3 min-[1440px]:p-5 min-[1440px]:pb-4 transition-colors hover:border-gold-deep hover:shadow-[0_6px_20px_rgba(10,10,10,.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const look = node.kind === "goal" ? "bg-champagne/40 border-gold-deep" : "bg-card border-foreground/15";
  const selective = node.stage === "SELECTIVE" && node.kind !== "goal" ? "border-l-[3px] border-l-gold-deep" : "";
  return `${base} ${look} ${selective} ${open ? "border-gold-deep shadow-md" : ""} ${done ? "opacity-70" : ""}`;
}

function stageLabelFor(node) {
  if (node.kind === "goal") return "GOAL";
  return (STAGE_LABELS[node.stage] || node.stage || "EC").toUpperCase();
}

// An EC's own page: its details, what it takes to apply, Apply and Official site.
export const ecPagePath = (node) => (node.kind !== "goal" && node.slug ? `/ecs/${encodeURIComponent(node.slug)}` : null);

// One item: its card, any note about the student's limits, and its first steps.
// An EC's card opens its page (founder, Nov 29, 2026) and its menu sits on its own ⋯
// button. The goal's card, which has no page, opens its menu.
function ItemBlock(props) {
  const { node, year, roadmap, getFitNotes, onTick, onOpenPage } = props;
  const [open, setOpen] = React.useState(false);
  const status = roadmap.status?.[node.id];
  const steps = node.prerequisites || [];
  const ticked = roadmap.prereqDone?.[node.id] || [];
  const early = isEarly(node, year);
  // A finished item can't go over a limit any more.
  const fitNotes = status === "done" ? [] : getFitNotes?.(node) || [];
  const isGoal = node.kind === "goal";
  const page = ecPagePath(node);

  const body = (
    <>
      <span className={`flex items-start justify-between gap-2 ${page ? "pr-8" : ""}`}>
        <span className="flex items-center gap-2.5 min-w-0">
          {!isGoal && <EcLogo logoUrl={node.logoUrl} name={node.organization || node.name} small />}
          <span className="text-xs font-semibold tracking-[0.1em] text-gold-deep">{stageLabelFor(node)}</span>
        </span>
        <span className="flex items-center gap-1 text-muted-foreground">
          {status === "done" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
              <Check size={12} /> Done
            </span>
          )}
          {status === "started" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gold-deep">
              <CircleDot size={12} /> Started
            </span>
          )}
          {!page && <MoreHorizontal size={16} className="opacity-60 group-hover:opacity-100" />}
        </span>
      </span>
      <span className={`block font-display text-[22px] min-[1280px]:text-2xl leading-[1.2] mt-1 break-words ${status === "done" ? "line-through decoration-1" : ""} ${page ? "group-hover:underline decoration-1 underline-offset-4" : ""}`}>{node.name}</span>
      {metaFor(node) && <span className="block text-[13px] text-muted-foreground mt-2">{metaFor(node)}</span>}
      {steps.length > 0 && (
        <span className="block text-[13px] text-muted-foreground mt-1">
          {ticked.length} of {steps.length} first steps done
        </span>
      )}
      {early && (
        <span className="block mt-1.5 text-[11px] leading-snug text-muted-foreground">
          Most students do this in 11th–12th. Great if you want to get ahead.
        </span>
      )}
    </>
  );

  return (
    <div data-block-id={node.id} className="relative z-[1] min-w-0">
      <Popover open={open} onOpenChange={setOpen}>
        {page ? (
          <div className="relative">
            <Link to={page} data-card-id={node.id} onClick={() => onOpenPage?.(node)} className={`block ${cardStyle(node, open, status === "done")}`}>
              {body}
            </Link>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label={`Actions for ${node.name}`}
                className="absolute top-2 right-2 min-[1440px]:top-3 min-[1440px]:right-3 w-10 h-10 grid place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreHorizontal size={18} />
              </button>
            </PopoverTrigger>
          </div>
        ) : (
          <PopoverTrigger asChild>
            <button data-card-id={node.id} className={cardStyle(node, open, status === "done")}>
              {body}
            </button>
          </PopoverTrigger>
        )}

        {/* Beside the card, not inside it: the card is itself a button. */}
        {fitNotes.length > 0 && (
          <div className="mt-1.5 px-1 flex flex-wrap items-start justify-between gap-x-3 gap-y-0.5 text-[11px] leading-snug">
            <span className="inline-flex items-start gap-1 text-muted-foreground">
              <CircleAlert size={12} className="flex-shrink-0 mt-px" />
              {fitNotes.join(" · ")}
            </span>
            <button type="button" onClick={() => setOpen(true)} className="font-medium underline underline-offset-2 hover:text-gold-deep">
              Find a swap
            </button>
          </div>
        )}

        <PopoverContent align={page ? "end" : "start"} className="w-80 p-0 rounded-2xl overflow-hidden max-h-[70vh] overflow-y-auto">
          {isGoal ? <GoalMenu {...props} close={() => setOpen(false)} /> : <ItemMenu {...props} open={open} close={() => setOpen(false)} />}
        </PopoverContent>
      </Popover>

      {steps.length > 0 && (
        <ul className="mt-3 ml-2.5 pl-4 border-l-[1.5px] border-dashed border-foreground/25">
          {steps.map((step, i) => {
            const done = ticked.includes(i);
            return (
              <li key={step}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => onTick(node.id, i)}
                  className="w-full -ml-[27px] flex items-start gap-3 py-1.5 text-left text-sm leading-snug text-foreground/80 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={`flex-shrink-0 mt-px w-[18px] h-[18px] rounded-full border-[1.5px] border-gold-deep flex items-center justify-center text-white ${done ? "bg-gold-deep" : "bg-card"}`}>
                    {done && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className={done ? "line-through text-muted-foreground" : ""}>{step}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MoveTo({ node, year, years, onMove, close }) {
  if (years.length <= 1) return null;
  return (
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
              close();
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
  );
}

function ItemMenu({ node, year, roadmap, years, open, close, getSimilar, onOpenDetails, onOpenPage, onSwap, onMove, onStatus, onRemove, onRate }) {
  const page = ecPagePath(node);
  const status = roadmap.status?.[node.id];
  const rating = roadmap.ratings?.[node.id];
  const similar = open ? getSimilar(node.id) : [];

  return (
    <>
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
                    close();
                  }}
                  className="w-full flex items-center justify-between gap-2 text-left text-sm px-2 py-1.5 rounded-lg hover:bg-secondary/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{s.name}</span>
                    {s.note && <span className="block text-xs text-muted-foreground">{s.note}</span>}
                  </span>
                  <span className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <ArrowRightLeft size={12} /> Swap
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Link to={`/explore?replace=${encodeURIComponent(node.id)}`} className="mt-1 flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-lg hover:bg-secondary/60">
          <Search size={13} /> Find something else in Explore ECs
        </Link>
      </div>

      <MoveTo node={node} year={year} years={years} onMove={onMove} close={close} />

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
        {page ? (
          <Link
            to={page}
            onClick={() => onOpenPage?.(node)}
            className="w-full flex items-center gap-2.5 text-sm px-2.5 py-2 rounded-lg text-left transition-colors hover:bg-secondary/60"
          >
            <Info size={14} />
            View details
          </Link>
        ) : (
          <MenuItem
            icon={<Info size={14} />}
            label="View details"
            onClick={() => {
              close();
              onOpenDetails(node);
            }}
          />
        )}
        <StatusItems node={node} status={status} onStatus={onStatus} close={close} />
        <MenuItem
          icon={<Trash2 size={14} />}
          label="Remove from roadmap"
          danger
          onClick={() => {
            onRemove(node.id);
            close();
          }}
        />
      </div>
    </>
  );
}

function StatusItems({ node, status, onStatus, close }) {
  return (
    <>
      <MenuItem
        icon={<CircleDot size={14} />}
        label={status === "started" ? "Mark as not started" : "Mark as started"}
        onClick={() => {
          onStatus(node.id, status === "started" ? null : "started");
          close();
        }}
      />
      <MenuItem
        icon={<Check size={14} />}
        label={status === "done" ? "Mark as not done" : "Mark as done"}
        onClick={() => {
          onStatus(node.id, status === "done" ? null : "done");
          close();
        }}
      />
    </>
  );
}

// The goal's menu: pick another goal, type one (13+), or say "Not sure yet".
function GoalMenu({ node, year, roadmap, years, answers, under13, close, onGoalChange, onMove, onStatus }) {
  const [text, setText] = React.useState(node.goalText || "");
  const forFields = goalsForFields(studentFields(answers));
  const others = GOALS.filter((g) => !forFields.includes(g));
  const choose = (change) => {
    onGoalChange(change);
    close();
  };

  return (
    <>
      <div className="p-3 border-b border-border">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Change your goal</div>
        <ul className="space-y-0.5 max-h-44 overflow-y-auto">
          {[...forFields, ...others].map((g) => (
            <li key={g.id}>
              <button
                onClick={() => choose({ goalId: g.id, text: null })}
                aria-pressed={node.goalId === g.id}
                className={`w-full text-left text-sm px-2 py-1.5 rounded-lg ${node.goalId === g.id ? "bg-secondary font-medium" : "hover:bg-secondary/60"}`}
              >
                {g.label}
              </button>
            </li>
          ))}
        </ul>
        <button
          onClick={() => choose({ goalId: null, text: null })}
          aria-pressed={!!node.goalSignature}
          className={`mt-1 w-full text-left text-sm px-2 py-1.5 rounded-lg ${node.goalSignature ? "bg-secondary font-medium" : "hover:bg-secondary/60"}`}
        >
          Not sure yet
        </button>
        {!under13 && (
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) choose({ goalId: null, text: text.trim() });
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 200))}
              maxLength={200}
              placeholder="Or type your own goal"
              aria-label="Type your own goal"
              className="flex-1 min-w-0 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
            <button type="submit" className="rounded-lg bg-foreground text-background text-xs font-medium px-3">
              Save
            </button>
          </form>
        )}
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">Your edits stay. Only items you haven't touched will change.</p>
      </div>
      {node.ecSlug && (
        <Link to={`/ecs/${encodeURIComponent(node.ecSlug)}`} className="flex items-center gap-1.5 text-sm font-medium px-4 py-2.5 border-b border-border hover:bg-secondary/60">
          <Info size={14} /> See official details
        </Link>
      )}
      <MoveTo node={node} year={year} years={years} onMove={onMove} close={close} />
      <div className="p-1.5">
        <StatusItems node={node} status={roadmap.status?.goal} onStatus={onStatus} close={close} />
      </div>
    </>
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

function SuggestionGroup({ title, suggestions, year, onAdd, close }) {
  if (suggestions.length === 0) return null;
  return (
    <div className="p-3 border-b border-border">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
        <Sparkles size={12} /> {title}
      </div>
      <ul className="space-y-0.5">
        {suggestions.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => {
                onAdd(s.id, year);
                close();
              }}
              className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-secondary/60"
            >
              <div className="text-sm">{s.name}</div>
              <div className="text-xs text-muted-foreground">{[STAGE_LABELS[s.stage], s.note].filter(Boolean).join(" · ")}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddButton({ year, yearIndex, years, getSuggestions, onAdd }) {
  const [open, setOpen] = React.useState(false);
  const suggestions = open ? getSuggestions(yearIndex, years.length) : [];
  const close = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative z-[1] w-full flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-foreground/20 bg-background py-2.5 text-sm text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors">
          <Plus size={15} /> Add
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0 rounded-2xl overflow-hidden max-h-[70vh] overflow-y-auto">
        {suggestions.length === 0 && <p className="text-xs text-muted-foreground p-4">No more suggestions fit your filters. Try Explore ECs.</p>}
        <SuggestionGroup title={`ECs for ${YEAR_LABELS[year]} grade`} suggestions={suggestions} year={year} onAdd={onAdd} close={close} />
        <Link to="/explore" className="flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 hover:bg-secondary/60">
          <Search size={13} /> Browse all ECs
        </Link>
      </PopoverContent>
    </Popover>
  );
}
