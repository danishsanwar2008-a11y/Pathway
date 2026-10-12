import React from "react";
import { motion, useTransform, easeInOut } from "framer-motion";

// One experience card on the tilted plane. Outer div carries the scroll-driven
// position; inner div carries color transitions (warm -> ink) and hover/click.
export function StoryCard({ progress, card, onOpen }) {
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
  // warm -> ink transition as the stage goes dark (scene 4)
  const backgroundColor = useTransform(progress, [0.6, 0.645], ["#FFFFFF", "#161616"]);
  const color = useTransform(progress, [0.6, 0.645], ["#0A0A0A", "#FFFFFF"]);
  const borderColor = useTransform(
    progress,
    [0.42, 0.52, 0.6, 0.645],
    lane ? ["#E7E3DA", "#C9A24A", "#C9A24A", "#2A2A2A"] : ["#E7E3DA", "#E7E3DA", "#E7E3DA", "#E7E3DA"],
    { ease: easeInOut }
  );

  return (
    <motion.div
      style={{ x: laneX, y: laneY, z, rotateZ, opacity, filter }}
      className="group absolute left-0 top-0 -ml-[80px] -mt-[32px] h-[64px] w-[160px]"
    >
      <motion.div
        style={{ backgroundColor, color, borderColor }}
        onClick={() => onOpen && onOpen(card)}
        className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-white shadow-[0_12px_24px_rgba(10,10,10,0.06)] transition-all duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03] group-hover:shadow-[0_16px_28px_rgba(10,10,10,0.10)] group-hover:outline group-hover:outline-1 group-hover:-outline-offset-1 group-hover:outline-[#C9A24A]"
      >
        <div className="absolute inset-0 bg-[#EADBB4]/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        <span className="relative text-[15px] font-medium">{card.label}</span>
      </motion.div>
    </motion.div>
  );
}

// Scene 1 gold line: draws forward from the dot, "buries" under the cards,
// returns to full strength as the lanes form.
export function SceneLine({ progress }) {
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

// Scene 3 lane connectors.
export function LaneLine({ progress, laneX, yTop, yBottom }) {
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

// Flat serif text cues over the stage; `dark` cues are white on the black stage.
export function Cue({ progress, cue }) {
  const [s, e] = cue.range;
  const opacity = useTransform(progress, [s, s + 0.02, e - 0.02, e], [0, 1, 1, 0]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0 flex items-start justify-center">
      <p
        className={`text-center font-display text-[clamp(40px,4.5vw,56px)] leading-[1.12] ${
          cue.dark ? "text-white" : "text-foreground"
        }`}
      >
        {cue.text}
      </p>
    </motion.div>
  );
}