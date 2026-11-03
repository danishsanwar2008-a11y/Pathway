import React from "react";
import { ChevronDown, Check, RotateCcw } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { FIELDS, EXPERIENCE_TYPES_FILTER } from "@/lib/taxonomy";

/**
 * Horizontal filter bar above the EC list. Each filter is a dropdown button;
 * "Field and interest" opens a wider panel where each field expands into its
 * subfields. Options with no ECs yet show "Soon" — they fill in automatically
 * once the EC database has ECs tagged with them.
 *
 * `countOf(partialFilters)` returns how many ECs match a single option.
 */
export const EMPTY_FILTERS = {
  fields: [],
  subfields: [],
  types: [],
  cost: null,
  aid: false,
  stipend: false,
  time: null,
  grade: [],
  season: [],
  format: [],
  location: [],
  application: [],
  team: [],
  level: [],
};

export const SIMPLE_GROUPS = [
  { key: "time", label: "Time per week", single: true, options: [["lt2", "Under 2 hours"], ["2-5", "2–5 hours"], ["5-10", "5–10 hours"], ["10+", "10+ hours"]] },
  { key: "grade", label: "Grade", options: [["8", "8th or younger"], ["9", "9th"], ["10", "10th"], ["11", "11th"], ["12", "12th"]] },
  { key: "season", label: "When", options: [["summer", "Summer"], ["school_year", "School year"], ["year_round", "Year-round"]] },
  { key: "format", label: "Format", options: [["in_person", "In person"], ["online", "Online"], ["hybrid", "Hybrid"]] },
  { key: "location", label: "Location", options: [["none", "No travel needed"], ["local", "Local"], ["nearby", "Nearby"], ["regional", "Regional"], ["travel", "Travel required"]] },
  { key: "application", label: "Application", options: [["none", "No application"], ["required", "Application required"], ["selective", "Selective"]] },
  { key: "team", label: "Team or solo", options: [["team", "Team"], ["individual", "Individual"]] },
  { key: "level", label: "Stage", options: [["EXPLORE", "Explore"], ["FOUNDATION", "Foundation"], ["DEVELOPMENT", "Development"], ["REAL_WORLD", "Real-World"], ["SELECTIVE", "Selective"], ["SIGNATURE", "Signature"]] },
];

export const COST_OPTIONS = [["free", "Free"], ["under100", "Under $100"], ["under500", "Under $500"], ["under2000", "Under $2,000"]];

export default function ExploreFilters({ filters, setFilters, countOf }) {
  const toggle = (key, value) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value] }));
  const setOne = (key, value) => setFilters((f) => ({ ...f, [key]: f[key] === value ? null : value }));

  const fieldCount = filters.fields.length + filters.subfields.length;
  const budgetCount = (filters.cost ? 1 : 0) + (filters.aid ? 1 : 0) + (filters.stipend ? 1 : 0);
  const anyActive = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
        {/* Field and interest (nested) */}
        <FilterButton label="Field and interest" count={fieldCount} wide>
          <FieldsPanel filters={filters} toggle={toggle} countOf={countOf} />
        </FilterButton>

        <FilterButton label="Experience type" count={filters.types.length}>
          <OptionList>
            {EXPERIENCE_TYPES_FILTER.map((t) => {
              const n = countOf({ types: [t.key] });
              return (
                <CheckRow key={t.key} label={t.label} count={n} soon={n === 0} checked={filters.types.includes(t.key)} onClick={() => toggle("types", t.key)} />
              );
            })}
          </OptionList>
        </FilterButton>

        <FilterButton label="Budget" count={budgetCount}>
          <OptionList>
            {COST_OPTIONS.map(([v, l]) => (
              <CheckRow key={v} radio label={l} count={countOf({ cost: v })} checked={filters.cost === v} onClick={() => setOne("cost", v)} />
            ))}
            <div className="my-1.5 border-t border-border" />
            <CheckRow label="Financial aid available" count={countOf({ aid: true })} soon={countOf({ aid: true }) === 0} checked={filters.aid} onClick={() => setFilters((f) => ({ ...f, aid: !f.aid }))} />
            <CheckRow label="Pays a stipend" count={countOf({ stipend: true })} soon={countOf({ stipend: true }) === 0} checked={filters.stipend} onClick={() => setFilters((f) => ({ ...f, stipend: !f.stipend }))} />
          </OptionList>
        </FilterButton>

        {SIMPLE_GROUPS.map((g) => (
          <FilterButton key={g.key} label={g.label} count={g.single ? (filters[g.key] ? 1 : 0) : filters[g.key].length}>
            <OptionList>
              {g.options.map(([v, l]) => {
                const n = countOf({ [g.key]: g.single ? v : [v] });
                const checked = g.single ? filters[g.key] === v : filters[g.key].includes(v);
                return (
                  <CheckRow
                    key={v}
                    radio={g.single}
                    label={l}
                    count={n}
                    soon={n === 0}
                    checked={checked}
                    onClick={() => (g.single ? setOne(g.key, v) : toggle(g.key, v))}
                  />
                );
              })}
            </OptionList>
          </FilterButton>
        ))}

        {anyActive && (
          <button
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <RotateCcw size={13} /> Clear all
          </button>
        )}
      </div>
    </div>
  );
}

function FieldsPanel({ filters, toggle, countOf }) {
  const [open, setOpen] = React.useState(() => new Set(filters.fields));
  const flip = (k) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });

  return (
    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-0.5 max-h-[60vh] overflow-y-auto pr-1">
      {FIELDS.map((f) => {
        const n = countOf({ fields: [f.key] });
        const isOpen = open.has(f.key);
        return (
          <div key={f.key} className="min-w-0">
            <div className="flex items-center">
              <CheckRow label={f.label} count={n} soon={n === 0} checked={filters.fields.includes(f.key)} onClick={() => toggle("fields", f.key)} />
              {f.subfields.length > 0 && (
                <button
                  onClick={() => flip(f.key)}
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? "Hide" : "Show"} ${f.label} subfields`}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                >
                  <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
              )}
            </div>
            {isOpen && (
              <div className="ml-6 mb-2 pl-2 border-l border-border">
                {f.subfields.map((s) => {
                  const sn = countOf({ subfields: [s.key] });
                  return (
                    <CheckRow key={s.key} small label={s.label} count={sn} soon={sn === 0} checked={filters.subfields.includes(s.key)} onClick={() => toggle("subfields", s.key)} />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FilterButton({ label, count, children, wide = false }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={`flex-shrink-0 inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors data-[state=open]:border-foreground ${
            count > 0 ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/40"
          }`}
        >
          {label}
          {count > 0 && <span className="rounded-full bg-gold text-[#0A0A0A] text-[10px] font-semibold px-1.5 tabular-nums">{count}</span>}
          <ChevronDown size={14} className="opacity-70" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`p-2 rounded-2xl ${wide ? "w-[min(640px,92vw)]" : "w-72"}`}>
        {children}
      </PopoverContent>
    </Popover>
  );
}

function OptionList({ children }) {
  return <div className="max-h-[60vh] overflow-y-auto">{children}</div>;
}

function CheckRow({ checked, label, count, onClick, radio = false, small = false, soon = false }) {
  return (
    <button
      onClick={soon ? undefined : onClick}
      disabled={soon && !checked}
      role={radio ? "radio" : "checkbox"}
      aria-checked={checked}
      className={`flex-1 min-w-0 w-full flex items-center gap-2.5 rounded-lg px-2 ${small ? "py-1" : "py-1.5"} text-left ${
        soon && !checked ? "cursor-default opacity-60" : "hover:bg-secondary/50"
      }`}
    >
      <span
        className={`flex-shrink-0 w-4 h-4 ${radio ? "rounded-full" : "rounded-[5px]"} border flex items-center justify-center ${
          checked ? "bg-foreground border-foreground text-background" : "border-border bg-background"
        }`}
      >
        {checked && <Check size={11} strokeWidth={3} />}
      </span>
      <span className={`flex-1 truncate ${small ? "text-[13px]" : "text-sm"} ${checked ? "font-medium" : "text-foreground/85"}`}>{label}</span>
      {soon ? (
        <span className="text-[9px] font-semibold uppercase tracking-wider rounded-full bg-secondary px-1.5 py-0.5 text-foreground/60">Soon</span>
      ) : (
        typeof count === "number" && <span className="text-[11px] text-muted-foreground tabular-nums">{count}</span>
      )}
    </button>
  );
}
