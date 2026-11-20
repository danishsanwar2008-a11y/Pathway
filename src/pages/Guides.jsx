import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, GraduationCap, ChevronDown, UserRound, Mail, Lightbulb } from "lucide-react";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/landing/SiteFooter";
import { GUIDE_GROUPS, guideHref } from "@/lib/guides";
import { STARTING_MOVES, movesFor } from "@/data/startingMoves";
import { studentFields } from "@/data/goals";
import { FIELD_SUBFIELDS } from "@/lib/quizData";
import { storage } from "@/lib/storage";

// Guides — the founder-written side of Pathway. Every guide card links to its
// own page; unwritten guides show "Coming soon". Mentors are placeholders until
// real mentors agree to be listed.
export default function Guides() {
  const location = useLocation();
  const [openMove, setOpenMove] = React.useState(null);

  React.useEffect(() => {
    if (!location.hash) return;
    const t = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 150);
    return () => window.clearTimeout(t);
  }, [location.hash]);

  // Starting moves: simple first steps (join a club, start something small), grouped by
  // field, with the student's own fields first once they've taken the quiz.
  const groups = React.useMemo(() => {
    const mine = studentFields(storage.getAnswers() || {});
    const list = mine.length ? [{ key: "you", label: "For you", moves: movesFor(mine) }] : [];
    for (const [field, def] of Object.entries(FIELD_SUBFIELDS)) {
      list.push({ key: field, label: def.label, moves: STARTING_MOVES.filter((m) => m.fields.includes(field)) });
    }
    list.push({ key: "any", label: "Any field", moves: STARTING_MOVES.filter((m) => m.fields.length === 0) });
    return list.filter((g) => g.moves.length > 0);
  }, []);
  const [group, setGroup] = React.useState(() => groups[0]?.key);
  const moves = groups.find((g) => g.key === group)?.moves || [];

  const yearGuides = GUIDE_GROUPS.find((g) => g.label === "By year").items;
  const collegeGuides = GUIDE_GROUPS.find((g) => g.label === "By college").items;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-24">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-14 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent mb-3">Guides</div>
          <h1 className="font-display text-4xl sm:text-6xl leading-tight text-balance">Understand every step before you take it.</h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Honest, practical guides on the college process — written from experience, year by year and college by college.
          </p>
        </motion.div>

        <GuideGrid id="by-year" icon={<BookOpen size={16} />} title="By year" guides={yearGuides} cols="lg:grid-cols-5 sm:grid-cols-2" />
        <GuideGrid id="by-college" icon={<GraduationCap size={16} />} title="By college" guides={collegeGuides} cols="lg:grid-cols-4 sm:grid-cols-2" />

        {/* Starting moves (general advice) */}
        <section id="advice" className="mb-16 scroll-mt-28">
          <SectionTitle icon={<Lightbulb size={16} />} title="Starting moves" sub="Simple first steps anyone can take, with no application." />
          <div role="tablist" aria-label="Starting moves by field" className="mb-5 flex flex-wrap gap-2">
            {groups.map((g) => (
              <button
                key={g.key}
                role="tab"
                aria-selected={group === g.key}
                onClick={() => {
                  setGroup(g.key);
                  setOpenMove(null);
                }}
                className={`min-h-[44px] px-4 rounded-full border text-sm transition-colors ${
                  group === g.key ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground/40"
                }`}
              >
                {g.label} <span className={group === g.key ? "text-background/70" : "text-muted-foreground"}>{g.moves.length}</span>
              </button>
            ))}
          </div>
          <ul role="tabpanel" className="grid gap-3 md:grid-cols-2">
            {moves.map((m) => {
              const open = openMove === m.id;
              return (
                <li key={m.id} className="rounded-2xl border border-border bg-card">
                  <button onClick={() => setOpenMove(open ? null : m.id)} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left">
                    <span className="font-medium">{m.name}</span>
                    <ChevronDown size={16} className={`flex-shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="px-5 pb-5 -mt-1 space-y-2 text-sm">
                      {m.about && <p className="text-muted-foreground leading-relaxed">{m.about}</p>}
                      <ol className="list-decimal pl-5 space-y-1 leading-relaxed">
                        {m.firstSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Mentors (placeholder until mentors agree to be listed) */}
        <section id="mentors" className="mb-10 scroll-mt-28">
          <SectionTitle
            icon={<UserRound size={16} />}
            title="Mentors for the college process"
            sub="People who can review your essays and help with applications. Contact goes through a form — we never post anyone's email or phone."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-3xl border border-dashed border-border bg-card/60 p-6">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground mb-4">
                  <UserRound size={26} />
                </div>
                <div className="font-display text-xl">Mentor coming soon</div>
                <p className="text-sm text-muted-foreground mt-1">Essay review · Application help</p>
                <button
                  disabled
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full border border-border py-2.5 text-sm font-medium text-muted-foreground cursor-not-allowed"
                >
                  <Mail size={14} /> Contact (coming soon)
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-16 rounded-3xl bg-foreground text-background p-8 sm:p-10 text-center">
          <h2 className="font-display text-3xl sm:text-4xl">Ready to build your path?</h2>
          <Link to="/quiz" className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-background text-foreground text-sm font-medium">
            Build My Roadmap <ArrowRight size={15} className="text-gold" />
          </Link>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}

function SectionTitle({ icon, title, sub }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 text-accent mb-1">
        {icon}
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">{title}</h2>
      </div>
      {sub && <p className="text-sm text-muted-foreground max-w-2xl">{sub}</p>}
    </div>
  );
}

function GuideGrid({ id, icon, title, guides, cols }) {
  return (
    <section id={id} className="mb-16 scroll-mt-28">
      <SectionTitle icon={icon} title={title} />
      <div className={`grid gap-4 ${cols}`}>
        {guides.map((g, i) => (
          <motion.div key={g.slug} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
            <Link
              to={guideHref(g)}
              className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-gold"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
                {!g.ready && <span className="text-[10px] font-semibold uppercase tracking-wider rounded-full bg-secondary px-2 py-0.5 text-foreground/70">Soon</span>}
              </div>
              <h3 className="font-display text-2xl leading-tight">{g.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">{g.blurb}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-gold-deep group-hover:text-foreground">
                {g.ready ? "Read guide" : "Preview"} <ArrowRight size={14} />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
