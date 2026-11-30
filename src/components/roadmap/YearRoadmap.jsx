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
  ChevronDown,
  Flag,
} from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import EcLogo from "@/components/explore/EcLogo";
import { useIsMobile } from "@/hooks/use-mobile";
import { GOALS, goalsForFields, studentFields } from "@/data/goals";
import { formatCost, formatHours } from "@/lib/explanationGenerator";
import { STAGE_LABELS } from "@/lib/experienceLibrary";
import { YEAR_LABELS, nodesByYear, isEarly } from "@/lib/roadmapYears";
import { ecById } from "@/lib/ecCatalog";

// Section labels in the card menus: plain words, never tiny capitals.
const MENU_LABEL = "mb-1.5 ml-1 text-[13px] font-medium text-muted-foreground";

/**
 * The year-based roadmap, in the look the founder approved on Nov 29, 2026
 * (public/mockups/roadmap-calm.html): years as side-by-side columns under a thin gold
 * line, each title centred over its column, white cards that lift on hover, and every
 * EC's completion items open under it. On phones the years stack along a line on the left.
 */
export default function YearRoadmap({ roadmap, years, position, ...actions }) {
  const isMobile = useIsMobile();
  const byYear = React.useMemo(() => nodesByYear(roadmap, years), [roadmap, years]);
  const shared = { roadmap, years, ...actions };
  const isNow = (y) => !!position && !position.done && !position.beforeStart && position.grade === y;
  const beforeStart = position?.beforeStart ? (
    <p className="mb-5 text-[13px] text-gold-deep">You are here · {position.label}</p>
  ) : null;

  if (isMobile) {
    return (
      <div>
        {beforeStart}
        <div className="relative">
          <div className="absolute left-[5px] top-1.5 bottom-1.5 w-[1.5px] rounded bg-gradient-to-b from-gold to-gold/35" aria-hidden="true" />
          <div className="space-y-9">
            {years.map((y, i) => (
              <section key={y} aria-labelledby={`year-${y}`} className="relative pl-7">
                <div className="-ml-7 mb-5 flex items-center gap-2.5">
                  <YearDot now={isNow(y)} />
                  <h2 id={`year-${y}`} className="text-[15px] font-medium bg-background pr-2">
                    {YEAR_LABELS[y]} grade
                  </h2>
                  {isNow(y) && <span className="text-[13px] text-gold-deep">You are here</span>}
                </div>
                <div className="flex flex-col gap-4">
                  {byYear[y].map((n) => (
                    <ItemBlock key={n.id} node={n} year={y} {...shared} />
                  ))}
                  <AddButton year={y} yearIndex={i} {...shared} />
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Columns share the width. Below about 1000px they stop shrinking and the map scrolls sideways.
  const minColumn = 220;
  const count = years.length;
  const columns = { gridTemplateColumns: `repeat(${count}, minmax(${minColumn}px, 1fr))`, columnGap: "24px" };
  return (
    <div className="overflow-x-auto overscroll-x-contain snap-x snap-proximity scroll-smooth pb-4">
      {beforeStart}
      <div className="relative" style={{ minWidth: `calc(${count} * ${minColumn}px + ${count - 1} * 24px)` }}>
        <div className="relative mb-9">
          <div className="absolute inset-x-0 top-[11px] h-[1.5px] rounded bg-gradient-to-r from-gold to-gold/35" aria-hidden="true" />
          <div className="grid" style={columns}>
            {years.map((y) => (
              <div key={y} className="relative flex h-6 items-center justify-center gap-2.5">
                {/* The dot hangs left of the title, so the words themselves sit centred. */}
                <span className="-ml-[21px]">
                  <YearDot now={isNow(y)} />
                </span>
                <h2 className="text-[15px] font-medium bg-background px-2">{YEAR_LABELS[y]} grade</h2>
                {isNow(y) && (
                  <span className="absolute top-[26px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[13px] text-gold-deep">You are here</span>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="relative grid" style={columns}>
          {years.map((y, i) => (
            <section key={y} aria-label={`${YEAR_LABELS[y]} grade`} className="flex flex-col gap-4 min-w-0 snap-start">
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

function YearDot({ now }) {
  return (
    <span
      aria-hidden="true"
      className={`block w-[11px] h-[11px] flex-none rounded-full border-[1.5px] border-gold ${now ? "bg-gold ring-4 ring-gold/20" : "bg-background"}`}
    />
  );
}

// ---- The card's one line on how it fits the student's limits ----
// Stored facts only: what it costs, where it happens, and its hours when known. An
// unverified cost is never shown as free.
function costText(cost) {
  if (!cost) return "Cost not verified";
  if (cost.verified && (cost.type === "free" || (!cost.min && !cost.max))) return cost.stipend ? "Free, with a stipend" : "Free";
  if (cost.verified && cost.max > 0) return formatCost(cost);
  return cost.stipend ? "Paid stipend" : "Cost not verified";
}

function whereText(node) {
  const place = node.location && node.location !== "Online" && node.location.length <= 26 ? node.location : null;
  if (node.format === "online") return "Online";
  if (node.format === "hybrid") return "Online or in person";
  if (node.format === "in_person") {
    if (place) return `In person, ${place}`;
    if (node.travelRequired === "nearby" || node.travelRequired === "local" || node.travelRequired === "none") return "In person, nearby";
    return "In person";
  }
  return null;
}

export function fitLine(node) {
  const hours = node.weeklyHours?.min != null && node.weeklyHours?.max != null ? formatHours(node.weeklyHours) : null;
  return [costText(node.cost), whereText(node), hours].filter(Boolean).join(" · ");
}

const CARD =
  "relative block w-full text-left rounded-2xl border border-foreground/[0.08] bg-card p-[18px] shadow-[0_1px_2px_hsl(var(--foreground)/0.04),0_6px_20px_hsl(var(--foreground)/0.06)] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(.2,.8,.2,1)]";
const LIFT = "hover:-translate-y-0.5 hover:shadow-[0_2px_4px_hsl(var(--foreground)/0.05),0_12px_32px_hsl(var(--foreground)/0.09)] motion-reduce:hover:translate-y-0";
const TAG = "inline-flex items-center gap-1 rounded-full bg-foreground/5 px-2.5 py-0.5 text-[13px] text-foreground/80";

const stageLabelFor = (node) => STAGE_LABELS[node.stage] || node.stage || "EC";

// An EC's own page: its details, what it takes to apply, Apply and Official site.
export const ecPagePath = (node) => (node.kind !== "goal" && node.slug ? `/ecs/${encodeURIComponent(node.slug)}` : null);

function MenuButton({ label }) {
  return (
    <PopoverTrigger asChild>
      <button
        type="button"
        aria-label={label}
        className="absolute top-2.5 right-2.5 z-[2] w-10 h-10 grid place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MoreHorizontal size={18} />
      </button>
    </PopoverTrigger>
  );
}

// One item: its card, any note about the student's limits, and its completion items.
// An EC's card opens its page and its menu sits on its own ⋯ button (founder, Nov 29,
// 2026). The goal has no page: its ⋯ and "Change goal" open its menu.
function ItemBlock(props) {
  const { node, year, roadmap, getFitNotes, onTick, onOpenPage } = props;
  const [open, setOpen] = React.useState(false);
  const [stepsOpen, setStepsOpen] = React.useState(true);
  const status = roadmap.status?.[node.id];
  const steps = node.prerequisites || [];
  const ticked = roadmap.prereqDone?.[node.id] || [];
  const early = isEarly(node, year);
  // A finished item can't go over a limit any more.
  const fitNotes = status === "done" ? [] : getFitNotes?.(node) || [];
  const isGoal = node.kind === "goal";
  const page = ecPagePath(node);
  const done = status === "done";
  const listId = `steps-${node.id}`;

  const statusTag =
    status === "done" ? (
      <span className={TAG}>
        <Check size={13} /> Done
      </span>
    ) : status === "started" ? (
      <span className={TAG}>
        <CircleDot size={13} /> Started
      </span>
    ) : null;

  const ecBody = (
    <>
      <span className="block pr-10">
        <EcLogo logoUrl={node.logoUrl} name={node.organization || node.name} />
      </span>
      <span className={`block mt-3.5 text-[17px] font-medium leading-[1.3] break-words ${done ? "line-through decoration-1 text-muted-foreground" : ""} ${page ? "group-hover:underline underline-offset-[3px]" : ""}`}>
        {node.name}
      </span>
      {node.organization && node.organization !== node.name && <span className="block mt-1 text-sm text-muted-foreground">{node.organization}</span>}
      <span className="block mt-2.5 text-sm font-medium">{fitLine(node)}</span>
      <span className="mt-3.5 flex flex-wrap gap-1.5">
        <span className={TAG}>{stageLabelFor(node)}</span>
        {statusTag}
      </span>
      {early && <span className="block mt-2.5 text-[13px] leading-snug text-muted-foreground">Most students do this in 11th–12th. Great if you want to get ahead.</span>}
    </>
  );

  return (
    <div data-block-id={node.id} className="relative z-[1] min-w-0">
      <Popover open={open} onOpenChange={setOpen}>
        {isGoal ? (
          <div
            data-card-id={node.id}
            className={`${CARD} border-gold/55 bg-[linear-gradient(180deg,hsl(var(--champagne)/0.45),hsl(var(--champagne)/0.2)),linear-gradient(hsl(var(--card)),hsl(var(--card)))]`}
          >
            <span className="flex items-center gap-1.5 pr-10 text-[13px] font-medium text-gold-deep">
              <Flag size={15} /> Your goal
            </span>
            <MenuButton label="Goal actions" />
            <h3 className={`mt-2 mb-1 font-display text-[25px] leading-[1.15] text-balance ${done ? "line-through decoration-1" : ""}`}>{node.name}</h3>
            {metaFor(node) && <p className="text-sm text-muted-foreground">{metaFor(node)}</p>}
            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <button type="button" onClick={() => setOpen(true)} className="text-sm underline underline-offset-[3px] hover:text-gold-deep">
                Change goal
              </button>
              {statusTag}
            </span>
          </div>
        ) : page ? (
          <div className="group relative">
            <Link to={page} data-card-id={node.id} onClick={() => onOpenPage?.(node)} className={`${CARD} ${LIFT} focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${open ? "shadow-md" : ""}`}>
              {ecBody}
            </Link>
            <MenuButton label={`Actions for ${node.name}`} />
          </div>
        ) : (
          <div className="group relative">
            <PopoverTrigger asChild>
              <button data-card-id={node.id} className={`${CARD} ${LIFT} focus:outline-none focus-visible:ring-2 focus-visible:ring-ring`}>
                {ecBody}
              </button>
            </PopoverTrigger>
          </div>
        )}

        {fitNotes.length > 0 && (
          <div className="mt-2 px-1.5 flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-[13px] leading-snug">
            <span className="inline-flex items-start gap-1.5 text-muted-foreground">
              <CircleAlert size={14} className="flex-shrink-0 mt-px" />
              {fitNotes.join(" · ")}
            </span>
            <button type="button" onClick={() => setOpen(true)} className="font-medium underline underline-offset-2 hover:text-gold-deep">
              Find a swap
            </button>
          </div>
        )}

        <PopoverContent align="end" className="w-80 p-0 rounded-2xl overflow-hidden max-h-[70vh] overflow-y-auto">
          {isGoal ? <GoalMenu {...props} close={() => setOpen(false)} /> : <ItemMenu {...props} open={open} close={() => setOpen(false)} />}
        </PopoverContent>
      </Popover>

      {steps.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={stepsOpen}
            aria-controls={listId}
            onClick={() => setStepsOpen(!stepsOpen)}
            className="mt-1.5 ml-1.5 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Completion items · <span className="font-medium text-foreground tabular-nums">{ticked.length} of {steps.length}</span>
            <ChevronDown size={15} className={`transition-transform duration-200 motion-reduce:transition-none ${stepsOpen ? "rotate-180" : ""}`} />
          </button>
          {stepsOpen && (
            <ul id={listId} className="mb-1 ml-3.5 border-l-[1.5px] border-gold/35 pl-4 py-0.5">
              {steps.map((step, i) => {
                const isDone = ticked.includes(i);
                return (
                  <li key={step}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isDone}
                      onClick={() => onTick(node.id, i)}
                      className="w-full flex items-start gap-2.5 py-1.5 text-left text-[15px] leading-[1.45] rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span
                        className={`flex-shrink-0 mt-0.5 w-[18px] h-[18px] rounded-[6px] border-[1.5px] grid place-items-center transition-colors ${
                          isDone ? "bg-foreground border-foreground text-background" : "border-foreground/30 bg-card"
                        }`}
                      >
                        {isDone && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className={isDone ? "line-through decoration-foreground/30 text-muted-foreground" : ""}>{step}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function metaFor(node) {
  if (node.focus) return `Built around ${node.focus}`;
  return node.alsoGoal ? `Also working toward: ${node.alsoGoal}` : null;
}

function MoveTo({ node, year, years, onMove, close }) {
  if (years.length <= 1) return null;
  return (
    <div className="p-3 border-b border-border">
      <div className={`${MENU_LABEL} flex items-center gap-1.5`}>
        <CalendarRange size={15} /> Move to
      </div>
      <div className="flex flex-wrap gap-1.5 pl-1">
        {years.map((y) => (
          <button
            key={y}
            onClick={() => {
              onMove(node.id, y);
              close();
            }}
            className={`h-9 min-w-[52px] px-3.5 rounded-full border text-sm transition-colors ${
              y === year ? "border-foreground bg-foreground text-background" : "border-foreground/15 bg-card hover:border-foreground"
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
        <div className={MENU_LABEL}>Similar ECs</div>
        {similar.length === 0 ? (
          <p className="text-sm text-muted-foreground px-1 py-1">Nothing similar fits your limits right now.</p>
        ) : (
          <ul className="space-y-0.5">
            {similar.map((s) => {
              const item = ecById(s.id);
              return (
                <li key={s.id}>
                  <button
                    onClick={() => {
                      onSwap(node.id, s.id, year);
                      close();
                    }}
                    className={`group/swap w-full min-h-[44px] flex items-center gap-2.5 text-left p-2 rounded-xl transition-colors ${
                      s.note ? "bg-champagne/40 hover:bg-champagne/60" : "hover:bg-foreground/5"
                    }`}
                  >
                    {item && <EcLogo logoUrl={item.logoUrl} name={item.organization || item.name} small />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{s.name}</span>
                      <span className="block text-[13px] leading-snug text-muted-foreground">{s.note || (item ? fitLine(item) : "")}</span>
                    </span>
                    <span className="flex-shrink-0 inline-flex items-center gap-1 h-7 px-2.5 rounded-full border border-foreground/15 text-[13px] text-muted-foreground transition-colors group-hover/swap:bg-foreground group-hover/swap:border-foreground group-hover/swap:text-background">
                      <ArrowRightLeft size={13} /> Swap
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <Link to={`/explore?replace=${encodeURIComponent(node.id)}`} className="mt-0.5 flex items-center gap-2 min-h-[40px] text-sm font-medium px-2 rounded-xl hover:bg-foreground/5">
          <Search size={15} /> Find something else in Explore ECs
        </Link>
      </div>

      <MoveTo node={node} year={year} years={years} onMove={onMove} close={close} />

      <div className="pl-4 pr-3 py-2 border-b border-border flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Is this a good fit for you?</span>
        <span className="flex items-center gap-1">
          <button
            onClick={() => onRate?.(node.id, "up")}
            aria-label="Good fit"
            aria-pressed={rating === "up"}
            className={`w-10 h-10 grid place-items-center rounded-xl transition-colors ${rating === "up" ? "bg-foreground text-background" : "hover:bg-foreground/5 text-muted-foreground"}`}
          >
            <ThumbsUp size={17} />
          </button>
          <button
            onClick={() => onRate?.(node.id, "down")}
            aria-label="Not a good fit"
            aria-pressed={rating === "down"}
            className={`w-10 h-10 grid place-items-center rounded-xl transition-colors ${rating === "down" ? "bg-foreground text-background" : "hover:bg-foreground/5 text-muted-foreground"}`}
          >
            <ThumbsDown size={17} />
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
        <div className={MENU_LABEL}>Change your goal</div>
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
      className={`w-full min-h-[40px] flex items-center gap-2.5 text-sm px-3 rounded-xl text-left transition-colors ${
        danger ? "text-destructive hover:bg-destructive/10" : "hover:bg-foreground/5"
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
      <div className={`${MENU_LABEL} flex items-center gap-1.5`}>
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
        <button className="relative z-[1] self-start inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Plus size={15} /> Add an EC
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
