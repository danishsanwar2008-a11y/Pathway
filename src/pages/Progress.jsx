import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Map, Eye, Heart, PlayCircle, CheckCircle2, Activity, CalendarDays, ListChecks } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from "recharts";
import Navbar from "@/components/Navbar";
import { storage } from "@/lib/storage";
import { progressStats } from "@/lib/analytics";
import { visibleYears, nodesByYear, YEAR_LABELS } from "@/lib/roadmapYears";
import { STAGES, STAGE_LABELS } from "@/lib/experienceLibrary";

const GOLD = "hsl(var(--gold))";
const INK = "hsl(var(--foreground))";
const CHAMPAGNE = "hsl(var(--champagne))";
const MUTED = "hsl(var(--muted-foreground))";
const LINE = "hsl(var(--border))";

// Progress — a feel-good snapshot built only from this device's own data.
export default function Progress() {
  const roadmap = storage.getRoadmap();
  const answers = storage.getAnswers() || {};
  const activities = storage.getActivities() || [];
  const stats = React.useMemo(() => progressStats(), []);

  const nodes = (roadmap?.nodes || []).filter((n) => n.kind !== "goal");
  const allFirstSteps = (roadmap?.nodes || []).reduce((sum, n) => sum + (n.prerequisites?.length || 0), 0);
  const firstStepsDone = (roadmap?.nodes || []).reduce((sum, n) => sum + (roadmap?.prereqDone?.[n.id]?.length || 0), 0);
  const status = roadmap?.status || {};
  const started = nodes.filter((n) => status[n.id] === "started").length;
  const done = nodes.filter((n) => status[n.id] === "done").length;
  const pctDone = nodes.length ? Math.round((done / nodes.length) * 100) : 0;
  const days = Math.max(1, Math.round((Date.now() - stats.firstVisit) / 86400000));

  const years = visibleYears(answers.grade);
  const byYear = roadmap ? nodesByYear(roadmap, years) : Object.fromEntries(years.map((y) => [y, []]));
  const yearData = years.map((y) => {
    const items = byYear[y].filter((n) => n.kind !== "goal");
    return {
      year: `${YEAR_LABELS[y]}`,
      Planned: items.filter((n) => !status[n.id]).length,
      Started: items.filter((n) => status[n.id] === "started").length,
      Done: items.filter((n) => status[n.id] === "done").length,
    };
  });

  const stageData = STAGES.map((s) => ({ stage: STAGE_LABELS[s], ECs: nodes.filter((n) => n.stage === s).length }));

  const exploredData = React.useMemo(() => {
    const out = [];
    let running = 0;
    const startDay = new Date();
    startDay.setDate(startDay.getDate() - 13);
    const before = Object.entries(stats.viewedByDay)
      .filter(([d]) => d < startDay.toISOString().slice(0, 10))
      .reduce((a, [, v]) => a + v, 0);
    running = before;
    for (let i = 0; i < 14; i++) {
      const d = new Date(startDay);
      d.setDate(startDay.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      running += stats.viewedByDay[key] || 0;
      out.push({ day: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }), Explored: running });
    }
    return out;
  }, [stats]);

  const cards = [
    { label: "Items on your roadmap", value: nodes.length, icon: <Map size={16} /> },
    { label: `First steps done of ${allFirstSteps}`, value: firstStepsDone, icon: <ListChecks size={16} /> },
    { label: "ECs explored", value: stats.viewedCount, icon: <Eye size={16} /> },
    { label: "ECs saved", value: storage.getSavedEcs().length, icon: <Heart size={16} /> },
    { label: "Started", value: started, icon: <PlayCircle size={16} /> },
    { label: "Done", value: done, icon: <CheckCircle2 size={16} /> },
    { label: "Activities you're doing", value: activities.length, icon: <Activity size={16} /> },
    { label: "Days on Pathway", value: days, icon: <CalendarDays size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-24">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-2">Your progress</div>
            <h1 className="font-display text-4xl sm:text-5xl leading-tight">Look how far you've come.</h1>
          </div>
          {!roadmap && (
            <Link to="/quiz" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
              Build my roadmap to start tracking <ArrowRight size={15} className="text-gold" />
            </Link>
          )}
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {cards.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-1.5 text-accent mb-3">{c.icon}</div>
              <div className="font-display text-4xl leading-none tabular-nums">{c.value}</div>
              <div className="mt-2 text-xs text-muted-foreground leading-snug">{c.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3 mb-4">
          {/* Completion ring */}
          <Panel title="Roadmap completion">
            <div className="flex items-center justify-center py-4">
              <Ring percent={pctDone} />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {nodes.length ? `${done} of ${nodes.length} items done` : "Your roadmap will show up here."}
            </p>
          </Panel>

          {/* ECs by year */}
          <Panel title="Your items by year" className="lg:col-span-2">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={LINE} />
                  <XAxis dataKey="year" tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 12 }} />
                  <Tooltip cursor={{ fill: "hsl(var(--secondary) / 0.4)" }} contentStyle={{ borderRadius: 12, border: `1px solid ${LINE}` }} />
                  <Bar dataKey="Planned" stackId="a" fill={CHAMPAGNE} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Started" stackId="a" fill={GOLD} />
                  <Bar dataKey="Done" stackId="a" fill={INK} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Legend items={[["Planned", CHAMPAGNE], ["Started", GOLD], ["Done", INK]]} />
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Explored over time */}
          <Panel title="ECs explored (last 14 days)">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={exploredData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="explFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={GOLD} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke={LINE} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 11 }} interval={3} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: `1px solid ${LINE}` }} />
                  <Area type="monotone" dataKey="Explored" stroke={GOLD} strokeWidth={2} fill="url(#explFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground">Counts every EC you open on your roadmap or in Explore ECs.</p>
          </Panel>

          {/* Stage mix */}
          <Panel title="Your mix of stages">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData} layout="vertical" margin={{ top: 4, right: 12, left: 12, bottom: 0 }}>
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis type="category" dataKey="stage" width={92} tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 12 }} />
                  <Tooltip cursor={{ fill: "hsl(var(--secondary) / 0.4)" }} contentStyle={{ borderRadius: 12, border: `1px solid ${LINE}` }} />
                  <Bar dataKey="ECs" fill={GOLD} radius={[0, 6, 6, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground">From first steps to signature work.</p>
          </Panel>
        </div>

        {roadmap && (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/roadmap" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
              Open my roadmap <ArrowRight size={15} className="text-gold" />
            </Link>
            <Link to="/explore" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card text-sm font-medium">
              Explore ECs
            </Link>
          </div>
        )}

        <p className="mt-10 text-xs text-muted-foreground">Your progress is saved on this device only.</p>
      </div>
    </div>
  );
}

function Panel({ title, children, className = "" }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-3xl border border-border bg-card p-5 sm:p-6 ${className}`}
    >
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">{title}</h2>
      {children}
    </motion.section>
  );
}

function Legend({ items }) {
  return (
    <div className="mt-3 flex flex-wrap gap-4">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} /> {label}
        </span>
      ))}
    </div>
  );
}

function Ring({ percent }) {
  const r = 56;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-40 h-40">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="70" cy="70" r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="12" />
        <motion.circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke={GOLD}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * percent) / 100 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl tabular-nums">{percent}%</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">done</span>
      </div>
    </div>
  );
}
