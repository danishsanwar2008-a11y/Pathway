import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Plus, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TAG_CHOICES } from "@/data/interpretVocabulary";
import { summarize } from "@/lib/interpret";

const labelOf = (group, value) => TAG_CHOICES[group].find((c) => c.value === value)?.label || value;

function Chip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-primary bg-accent/10 pl-3.5 pr-1.5 py-1.5 text-sm font-medium">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="p-0.5 rounded-full text-muted-foreground hover:text-foreground transition-colors"
      >
        <X size={14} />
      </button>
    </span>
  );
}

function AddTag({ label, choices, onAdd }) {
  const [open, setOpen] = React.useState(false);
  if (choices.length === 0) return null;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Add to ${label}`}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-3.5 py-1.5 text-sm text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors"
        >
          <Plus size={14} /> Add
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-1.5 rounded-2xl max-h-64 overflow-y-auto">
        {choices.map((c) => (
          <button
            key={`${c.group}-${c.value}`}
            type="button"
            onClick={() => {
              onAdd(c);
              setOpen(false);
            }}
            className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-secondary/60"
          >
            {c.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function TagGroup({ title, children }) {
  return (
    <section className="mb-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">{title}</h3>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </section>
  );
}

/** "Here's what we heard": the student confirms what we read in their writing. */
export default function HeardScreen({ initialTags, onConfirm, onSkip }) {
  const [tags, setTags] = React.useState(initialTags);

  const remove = (group, value) => setTags((t) => ({ ...t, [group]: t[group].filter((v) => v !== value) }));
  const add = (choice) => setTags((t) => ({ ...t, [choice.group]: [...t[choice.group], choice.value] }));
  const setGoal = (change) => setTags((t) => ({ ...t, goal: { ...t.goal, ...change } }));

  // The goal is a single value, not a list like the other groups.
  const chosen = (group) => (group === "goal" ? [tags.goal.goal_id] : tags[group]);
  const unused = (group) => TAG_CHOICES[group].filter((c) => !chosen(group).includes(c.value)).map((c) => ({ ...c, group }));
  const focusChips = ["subfields", "experience_types"].flatMap((group) => tags[group].map((value) => ({ group, value })));
  const summary = summarize(tags);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-5 py-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-2xl">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-balance mb-2">Here's what we heard</h2>
        {summary && <p className="text-base text-muted-foreground mb-8">{summary}</p>}

        <TagGroup title="Interests">
          {tags.interests.map((v) => (
            <Chip key={v} label={labelOf("interests", v)} onRemove={() => remove("interests", v)} />
          ))}
          <AddTag label="Interests" choices={unused("interests")} onAdd={add} />
        </TagGroup>

        <TagGroup title="Focus">
          {focusChips.map(({ group, value }) => (
            <Chip key={`${group}-${value}`} label={labelOf(group, value)} onRemove={() => remove(group, value)} />
          ))}
          <AddTag label="Focus" choices={[...unused("subfields"), ...unused("experience_types")]} onAdd={add} />
        </TagGroup>

        <TagGroup title="Goal">
          {tags.goal.goal_id && <Chip label={labelOf("goal", tags.goal.goal_id)} onRemove={() => setGoal({ goal_id: null })} />}
          {tags.goal.text && <Chip label={tags.goal.text} onRemove={() => setGoal({ text: null })} />}
          {!tags.goal.goal_id && (
            <AddTag label="Goal" choices={unused("goal").map((c) => ({ ...c }))} onAdd={(c) => setGoal({ goal_id: c.value })} />
          )}
        </TagGroup>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={() => onConfirm(tags)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Looks right — build my roadmap <ArrowRight size={16} />
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="px-5 py-3 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip
          </button>
        </div>
      </motion.div>
    </div>
  );
}
