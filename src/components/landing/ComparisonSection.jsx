import React from "react";

// "Why Pathway" (founder-approved mockup public/mockups/why-pathway.html, Nov 29, 2026).
// The student chooses; Pathway shows the facts and turns picks into a plan.
// The EC card uses real facts for ISSDC from data/batch-5 (cost, format, team, no application, first steps).
const ROW_WIDTHS = ["62%", "48%", "70%", "55%", "66%", "44%", "60%"];

const FACTS = [
  ["Cost", "$50 per team"],
  ["Format", "Hybrid"],
  ["Team or solo", "Team"],
  ["Application", "None"],
];

const STEPS = [
  { text: "Pick an entry route on the Register page", done: true },
  { text: "Form or join a team and register it", done: false },
  { text: "Have each member register from the confirmation email", done: false },
];

const POINTS = [
  ["A name and a link", "Cost, format and who can apply, from each program’s own site"],
  ["Scroll and hope", "Search and filters, plus a short quiz that points you to good fits"],
  ["You keep a list somewhere", "Add any program and pick the year it goes in"],
  ["You work out how to start", "First steps under every program you add"],
];

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function ComparisonSection() {
  return (
    <section className="border-t border-line bg-white px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-[1120px]">
        <p className="text-center text-[13px] font-medium text-gold-deep">Why Pathway</p>
        <h2 className="mt-3 text-center font-display text-[clamp(40px,5vw,64px)] leading-[1.05] text-balance">
          You choose the programs.
          <br />
          <em>Pathway</em> helps you get there.
        </h2>
        <p className="mx-auto mt-5 max-w-[560px] text-center text-lg leading-relaxed text-muted-foreground">
          Every program shows what it costs, how it runs and who can apply. Pick any of them, and they go on your
          roadmap with first steps.
        </p>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* A typical directory */}
          <div className="flex flex-col rounded-[24px] bg-muted p-6 sm:p-8 lg:col-span-5">
            <h3 className="text-[13px] font-medium text-muted-foreground">A typical directory</h3>
            <div className="relative mt-6 grid gap-2" aria-hidden>
              {ROW_WIDTHS.map((w, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white/85 px-3.5 py-3">
                  <span className="h-7 w-7 flex-none rounded-lg bg-line" />
                  <span className="h-2.5 flex-1 rounded-full bg-line" style={{ maxWidth: w }} />
                  <span className="ml-auto text-xs text-muted-foreground underline underline-offset-[3px]">Link</span>
                </div>
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-muted" />
            </div>
            <p className="mt-auto pt-5 text-[15px] leading-relaxed text-muted-foreground">
              A name and a link, repeated a thousand times. What it costs and whether you can even apply is up to you
              to find.
            </p>
          </div>

          {/* Pathway */}
          <div className="rounded-[24px] border border-line bg-card p-6 sm:p-8 lg:col-span-7">
            <h3 className="flex items-center gap-2 text-[13px] font-medium text-foreground">
              <span className="h-2 w-2 rounded-full bg-gold" /> Pathway
            </h3>
            <div className="mt-6 rounded-2xl border border-line p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-foreground text-sm font-medium text-background">
                  IS
                </span>
                <div>
                  <p className="font-display text-2xl leading-tight">International Space Settlement Design Competition</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">Space Settlement Design Competitions</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4">
                {FACTS.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-sm font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 grid gap-2">
                <p className="text-xs text-muted-foreground">First steps</p>
                {STEPS.map((s) => (
                  <div key={s.text} className="flex gap-2.5 text-sm leading-relaxed">
                    <span
                      className={`mt-0.5 grid h-[18px] w-[18px] flex-none place-items-center rounded-md border-[1.5px] ${
                        s.done ? "border-foreground bg-foreground text-background" : "border-line"
                      }`}
                    >
                      {s.done && <Check />}
                    </span>
                    {s.text}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3" aria-hidden>
                <span className="rounded-full bg-foreground px-[18px] py-3 text-sm font-medium text-background">
                  Add to my roadmap
                </span>
                <div className="flex gap-1.5">
                  {["9th", "10th", "11th", "12th"].map((y) => (
                    <span
                      key={y}
                      className={`rounded-full border px-2.5 py-1.5 text-[13px] ${
                        y === "10th" ? "border-champagne bg-champagne text-foreground" : "border-line text-muted-foreground"
                      }`}
                    >
                      {y}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map(([no, yes], i) => (
            <div key={no} className="border-t border-line pt-5">
              <p className="font-display text-[28px] leading-none text-gold-deep">{i + 1}</p>
              <p className="mt-2 text-sm text-muted-foreground line-through decoration-muted-foreground/50">{no}</p>
              <p className="mt-2 text-[17px] leading-normal">{yes}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
