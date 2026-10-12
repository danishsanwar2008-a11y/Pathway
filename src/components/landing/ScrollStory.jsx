import React, { useRef } from "react";
import { motion, useScroll, useTransform, easeInOut } from "framer-motion";

// ---- Deterministic layout (identical every load) ----
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LABELS = [
  "Robotics", "Research", "Internship", "Debate", "Volunteering", "Business",
  "Competition", "Leadership", "Coding", "Music", "Art", "Writing",
  "Sports", "Model UN", "Hackathon", "Tutoring", "Science Olympiad", "Film",
  "Startup", "Lab Assistant", "Math Circle", "Journalism", "Theater", "Mentorship",
];

const CARD_W = 160;
const CARD_H = 64;
const GRID_CX = 1000;
const GRID_CY = 1150;
const GRID_LEFT = GRID_CX - 580; // 6*160 + 5*40 = 1160 wide
const GRID_TOP = GRID_CY - 182; // 4*64 + 3*36 = 364 tall
const LANE_SPACING = 260;
const LANE_ROW_SPACING = 140;

const rand = mulberry32(20261012);
const randVals = LABELS.map(() => rand());
// exactly 6 back-row cards get blur (the cap for blurred elements at once)
const backSet = new Set(
  LABELS.map((_, i) => i)
    .sort((a, b) => randVals[b] - randVals[a])
    .slice(0, 6)
);

const CARDS = LABELS.map((label, i) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  const grid = { x: GRID_LEFT + col * 200 + CARD_W / 2, y: GRID_TOP + row * 100 + CARD_H / 2 };
  const drift = { x: (rand() - 0.5) * 240, y: (rand() - 0.5) * 240, rot: (rand() - 0.5) * 24 };
  const lane =
    i < 9
      ? { x: GRID_CX + (i % 3 - 1) * LANE_SPACING, y: GRID_CY + (Math.floor(i / 3) - 1) * LANE_ROW_SPACING }
      : null;
  return { i, label, grid, drift, lane, back: backSet.has(i) };
});

const CUES = [
  { text: "Your future doesn't start with a major.", range: [0, 0.07] },
  { text: "It starts with what you choose to explore.", range: [0.07, 0.15] },
  { text: "Thousands of extracurriculars exist.", range: [0.15, 0.28] },
  { text: "More options don't mean better direction.", range: [0.28, 0.4] },
  { text: "You don't need 200 extracurriculars.", range: [0.4, 0.45] },
  { text: "You need the right ones.", range: [0.45, 0.5] },
  { text: "In the right order.", range: [0.5, 0.55] },
  { text: "For you.", range: [0.55, 1.01] },
];

// ---- Scroll-linked pieces ----
function Cue({ progress, cue }) {
  const [s, e] = cue.range;
  const opacity = useTransform(progress, [s, s + 0.02, e - 0.02, e], [0, 1, 1, 0]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0 flex items-start justify-center">
      <p className="text-center font-display text-[clamp(40px,4.5vw,56px)] leading-[1.12] text-foreground">
        {cue.text}
      </p>
    </motion.div>
  );
}

function StoryCard({ progress, card }) {
  const { grid, drift, lane, back } = card;
  const laneX = useTransform(
    progress,
    [0.15, 0.22, 0.4, 0.56],
    lane ? [grid.x, grid.x, grid.x + drift.x, lane.x] : [grid.x, grid.x, grid.x + drift.x, grid.x + drift.x],
    { ease: easeInOut }
  );
  const laneY = useTransform(
    progress,
    [0.15, 0.22, 0.4, 0.56],
    lane ? [grid.y, grid.y, grid.y + drift.y, lane.y] : [grid.y, grid.y, grid.y + drift.y, grid.y + drift.y],
    { ease: easeInOut }
  );
  const rotateZ = useTransform(
    progress,
    [0.22, 0.4, 0.56],
    lane ? [0, drift.rot, 0] : [0, drift.rot, drift.rot],
    { ease: easeInOut }
  );
  const z = useTransform(
    progress,
    [0.15, 0.22, 0.48, 0.55],
    lane ? [-150, 0, 0, 0] : [-150, 0, 0, -200],
    { ease: easeInOut }
  );
  const opacity = useTransform(
    progress,
    [0.15, 0.22, 0.44, 0.54],
    lane ? [0, 1, 1, 1] : [0, 1, 1, 0]
  );
  const blur = useTransform(progress, [0.22, 0.34, 0.44, 0.52], [0, back ? 3 : 0, back ? 3 : 0, 0], {
    ease: easeInOut,
  });
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const borderColor = useTransform(
    progress,
    [0.42, 0.52],
    lane ? ["#E7E3DA", "#C9A24A"] : ["#E7E3DA", "#E7E3DA"],
    { ease: easeInOut }
  );

  return (
    <motion.div
      style={{ x: laneX, y: laneY, z, rotateZ, opacity, filter, borderColor }}
      className="absolute left-0 top-0 -ml-[80px] -mt-[32px] flex h-[64px] w-[160px] items-center justify-center rounded-xl border bg-white shadow-[0_12px_24px_rgba(10,10,10,0.06)]"
    >
      <span className="text-[15px] font-medium text-foreground">{card.label}</span>
    </motion.div>
  );
}

function SceneLine({ progress }) {
  // draws forward from the gold dot, "buries" under the cards, returns in scene 3
  const pathLength = useTransform(progress, [0.01, 0.15], [0, 0.4], { ease: easeInOut });
  const opacity = useTransform(progress, [0, 0.02, 0.15, 0.22, 0.4, 0.5], [0, 0.9, 0.9, 0.2, 0.2, 1]);
  return (
    <motion.line
      x1="1000"
      y1="1840"
      x2="1000"
      y2="1180"
      stroke="#C9A24A"
      strokeWidth="2"
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  );
}

function LaneLine({ progress, laneX, yTop, yBottom }) {
  const pathLength = useTransform(progress, [0.46, 0.58], [0, 1], { ease: easeInOut });
  const opacity = useTransform(progress, [0.42, 0.46, 1], [0, 1, 1]);
  return (
    <motion.line
      x1={laneX}
      y1={yTop}
      x2={laneX}
      y2={yBottom}
      stroke="#C9A24A"
      strokeWidth="2"
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  );
}

export default function ScrollStory() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.6, 0.7], [60, 60, 30, 0], { ease: easeInOut });

  return (
    <section ref={ref} className="relative h-[600vh] bg-background">
      <div className="sticky top-0 h-screen w-full overflow-hidden" style={{ perspective: "1400px" }}>
        {/* flat text overlays, top third */}
        <div className="pointer-events-none absolute inset-x-0 top-[10%] z-20 flex justify-center px-5">
          <div className="relative h-[140px] w-full max-w-3xl">
            {CUES.map((cue) => (
              <Cue key={cue.text} progress={scrollYProgress} cue={cue} />
            ))}
          </div>
        </div>

        {/* tilted plane */}
        <div
          className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="scale-[0.6] sm:scale-75 lg:scale-100" style={{ transformStyle: "preserve-3d" }}>
            <motion.div
              style={{ rotateX, transformStyle: "preserve-3d" }}
              className="relative h-[2000px] w-[2000px] rounded-[48px] border border-line"
            >
              {/* plane surface: warm white + black dot grid */}
              <div
                className="absolute inset-0 rounded-[48px] bg-[#F7F5F0]"
                style={{
                  backgroundImage: "radial-gradient(rgba(10,10,10,0.05) 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />

              {/* scene 1 gold line + scene 3 lane connectors */}
              <svg viewBox="0 0 2000 2000" fill="none" className="absolute inset-0 h-full w-full">
                <SceneLine progress={scrollYProgress} />
                {[-1, 0, 1].map((col) => (
                  <LaneLine
                    key={col}
                    progress={scrollYProgress}
                    laneX={GRID_CX + col * LANE_SPACING}
                    yTop={GRID_CY - LANE_ROW_SPACING + CARD_H / 2 + 8}
                    yBottom={GRID_CY + LANE_ROW_SPACING - CARD_H / 2 - 8}
                  />
                ))}
              </svg>

              {/* gold origin dot, plane bottom-center */}
              <div className="absolute left-[1000px] top-[1840px] h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />

              {/* 24 experience cards */}
              {CARDS.map((card) => (
                <StoryCard key={card.i} progress={scrollYProgress} card={card} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}