import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence, easeInOut } from "framer-motion";
import { Link } from "react-router-dom";
import { StoryCard, SceneLine, LaneLine, Cue } from "./StoryCards";
import StoryTree from "./StoryTree";
import SampleModal from "./SampleModal";
import { CARDS, CUES, SAMPLES, GRID_CX, GRID_CY, LANE_SPACING, LANE_ROW_SPACING, CARD_H } from "./storyData";

const DOT_GRID_LIGHT = "radial-gradient(rgba(10,10,10,0.05) 1px, transparent 1px)";
const DOT_GRID_DARK = "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)";

export default function ScrollStory() {
  const ref = useRef(null);
  const [sample, setSample] = useState(null);
  const [cardsActive, setCardsActive] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => setCardsActive(v < 0.615));

  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.6, 0.7], [60, 60, 30, 0], { ease: easeInOut });
  const stageBg = useTransform(
    scrollYProgress,
    [0.6, 0.65, 0.92, 0.945],
    ["#F7F5F0", "#0A0A0A", "#0A0A0A", "#F7F5F0"]
  );
  const planeOpacity = useTransform(scrollYProgress, [0.645, 0.71], [1, 0]);
  const planeBorder = useTransform(scrollYProgress, [0.6, 0.65], ["#E7E3DA", "#2A2A2A"]);
  const planeSurface = useTransform(
    scrollYProgress,
    [0.6, 0.65, 0.92, 0.945],
    ["#F7F5F0", "#0A0A0A", "#0A0A0A", "#F7F5F0"]
  );
  const dotGrid = useTransform(
    scrollYProgress,
    [0.6, 0.66, 0.92, 0.95],
    [DOT_GRID_LIGHT, DOT_GRID_DARK, DOT_GRID_DARK, DOT_GRID_LIGHT]
  );
  const treeOpacity = useTransform(scrollYProgress, [0.62, 0.66], [0, 1]);
  const treeScale = useTransform(scrollYProgress, [0.92, 0.95], [1, 0.45], { ease: easeInOut });
  const cardOpacity = useTransform(scrollYProgress, [0.92, 0.95], [0, 1]);
  const ctaOpacity = useTransform(scrollYProgress, [0.96, 0.98], [0, 1]);

  const openSample = (card) => {
    const s = SAMPLES[card.label];
    if (s) setSample({ label: card.label, ...s });
  };

  return (
    <section ref={ref} className="relative h-[600vh] bg-background">
      <div className="sticky top-0 h-screen w-full overflow-hidden" style={{ perspective: "1400px" }}>
        {/* stage background: warm white -> black -> warm white */}
        <motion.div style={{ backgroundColor: stageBg }} className="absolute inset-0" />

        {/* flat text overlays, top third */}
        <div className="pointer-events-none absolute inset-x-0 top-[10%] z-20 flex justify-center px-5">
          <div className="relative h-[140px] w-full max-w-3xl">
            {CUES.map((cue) => (
              <Cue key={cue.text} progress={scrollYProgress} cue={cue} />
            ))}
          </div>
        </div>

        {/* example roadmap tree; shrinks into the CTA card in scene 6 */}
        <div className="absolute left-1/2 top-[24%] z-10 -ml-[480px]">
          <motion.div style={{ opacity: treeOpacity, scale: treeScale }} className="relative">
            <motion.div
              style={{ opacity: cardOpacity }}
              className="absolute -inset-8 rounded-[24px] border border-line bg-card shadow-[0_24px_60px_rgba(10,10,10,0.14)]"
            >
              <div className="absolute left-6 top-5 flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
              </div>
            </motion.div>
            <StoryTree progress={scrollYProgress} />
          </motion.div>
        </div>

        {/* scene 6 CTA */}
        <motion.div style={{ opacity: ctaOpacity }} className="absolute inset-x-0 top-[80%] z-20 flex justify-center">
          <Link
            to="/quiz"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-transform hover:scale-[1.02]"
          >
            Build My Roadmap
            <span aria-hidden className="text-gold">
              →
            </span>
          </Link>
        </motion.div>

        {/* tilted plane, fades out as the dark roadmap tree takes over */}
        <div
          className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="scale-[0.6] sm:scale-75 lg:scale-100" style={{ transformStyle: "preserve-3d" }}>
            <motion.div
              style={{
                rotateX,
                opacity: planeOpacity,
                borderColor: planeBorder,
                transformStyle: "preserve-3d",
              }}
              className="relative h-[2000px] w-[2000px] rounded-[48px] border"
            >
              {/* plane surface: warm white + dot grid, inverts to black + white dots */}
              <motion.div
                style={{ backgroundColor: planeSurface, backgroundImage: dotGrid, backgroundSize: "40px 40px" }}
                className="absolute inset-0 rounded-[48px]"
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
              <div className={`absolute inset-0 ${cardsActive ? "" : "pointer-events-none"}`}>
                {CARDS.map((card) => (
                  <StoryCard key={card.i} progress={scrollYProgress} card={card} onOpen={openSample} />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* sample opportunity modal */}
      <AnimatePresence>
        {sample && <SampleModal sample={sample} onClose={() => setSample(null)} />}
      </AnimatePresence>
    </section>
  );
}