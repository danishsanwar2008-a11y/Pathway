import React from "react";
import { ChevronDown, RotateCcw, Check } from "lucide-react";

/**
 * Nested dropdown filters. Instead of a wall of chips:
 *   Categories → pick a field → its dropdown opens with more specific types.
 *   Then Budget, Time, Level, Format, Location as their own dropdowns.
 * Picks are checkboxes (several allowed) except Budget and Time (one each).
 *
 * `categories`: [{ value, label, count, types: [{ value, label, count }] }]
 */
export default function ExploreFilters({ categories, groups, filters, onToggle, onSet, onClear }) {
  const [openCats, setOpenCats] = React.useState(() => new Set(filters.fields));
  const anyActive =
    filters.fields.length || filters.types.length || filters.cost || filters.time || filters.level.length || filters.format.length || filters.location.length;

  const toggleOpen = (v) =>
    setOpenCats((s) => {
      const n = new Set(s);
      n.has(v) ? n.delete(v) : n.add(v);
      return n;
    });

  return (
    <div className="rounded-3xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filters</span>
        {anyActive ? (
          <button onClick={onClear} className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
            <RotateCcw size={12} /> Clear all
          </button>
        ) : null}
      </div>

      {/* Categories, each with its own dropdown of types */}
      <Section title="Categories" defaultOpen>
        <ul className="space-y-1">
          {categories.map((c) => {
            const isOpen = openCats.has(c.value);
            const checked = filters.fields.includes(c.value);
            return (
              <li key={c.value} className="rounded-xl">
                <div className="flex items-center gap-2">
                  <CheckRow
                    checked={checked}
                    label={c.label}
                    count={c.count}
                    onClick={() => {
                      onToggle("fields", c.value);
                      if (!checked) setOpenCats((s) => new Set([...s, c.value]));
                    }}
                  />
                  {c.types.length > 0 && (
                    <button
                      onClick={() => toggleOpen(c.value)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${c.label} types`}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                    >
                      <ChevronDown size={15} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {isOpen && c.types.length > 0 && (
                  <ul className="ml-6 mt-1 mb-2 pl-3 border-l border-border space-y-0.5">
                    {c.types.map((t) => (
                      <li key={t.value}>
                        <CheckRow
                          small
                          checked={filters.types.includes(t.value)}
                          label={t.label}
                          count={t.count}
                          onClick={() => onToggle("types", t.value)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      {groups.map((g) => (
        <Section key={g.key} title={g.label} badge={g.single ? (filters[g.key] ? 1 : 0) : filters[g.key].length}>
          <ul className="space-y-0.5">
            {g.options.map(([value, label]) => (
              <li key={value}>
                <CheckRow
                  radio={g.single}
                  checked={g.single ? filters[g.key] === value : filters[g.key].includes(value)}
                  label={label}
                  onClick={() => (g.single ? onSet(g.key, filters[g.key] === value ? null : value) : onToggle(g.key, value))}
                />
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </div>
  );
}

function Section({ title, children, defaultOpen = false, badge = 0 }) {
  const [open, setOpen] = React.useState(defaultOpen || badge > 0);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-secondary/30"
      >
        <span className="text-sm font-medium flex items-center gap-2">
          {title}
          {badge > 0 && (
            <span className="text-[10px] font-semibold rounded-full bg-accent/15 text-accent px-1.5 py-0.5 tabular-nums">{badge}</span>
          )}
        </span>
        <ChevronDown size={16} className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function CheckRow({ checked, label, count, onClick, radio = false, small = false }) {
  return (
    <button
      onClick={onClick}
      role={radio ? "radio" : "checkbox"}
      aria-checked={checked}
      className={`flex-1 w-full flex items-center gap-2.5 rounded-lg px-2 ${small ? "py-1" : "py-1.5"} text-left hover:bg-secondary/50`}
    >
      <span
        className={`flex-shrink-0 w-4 h-4 ${radio ? "rounded-full" : "rounded-[5px]"} border flex items-center justify-center transition-colors ${
          checked ? "bg-foreground border-foreground text-background" : "border-border bg-background"
        }`}
      >
        {checked && <Check size={11} strokeWidth={3} />}
      </span>
      <span className={`flex-1 ${small ? "text-[13px]" : "text-sm"} ${checked ? "font-medium" : "text-foreground/85"}`}>{label}</span>
      {typeof count === "number" && <span className="text-[11px] text-muted-foreground tabular-nums">{count}</span>}
    </button>
  );
}
