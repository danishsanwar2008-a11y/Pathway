import React from "react";
import { motion, useTransform, easeInOut } from "framer-motion";
import { TREE, MOBILE_TREE } from "./storyData";

const GOLD = "#C9A24A";

// A gold connector that draws itself in over its `draw` range.
function TreeLine({ progress, x1, y1, x2, y2, draw }) {
  const pathLength = useTransform(progress, draw, [0, 1], { ease: easeInOut });
  const opacity = useTransform(progress, [draw[0], draw[0] + 0.005, 1.01], [0, 1, 1]);
  return (
    <motion.line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={GOLD}
      strokeWidth="2"
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  );
}

// Desktop scene 5: lane 1's connector re-routes through lane 2's chain.
function RerouteCurve({ progress }) {
  const pathLength = useTransform(progress, [0.89, 0.912], [0, 1], { ease: easeInOut });
  const opacity = useTransform(progress, [0.888, 0.895, 1.01], [0, 1, 1]);
  return (
    <motion.path
      d="M170,263 C170,316 480,316 480,263"
      stroke={GOLD}
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  );
}

function Lane1Convergence({ progress }) {
  const pathLength = useTransform(progress, [0.755, 0.775], [0, 1], { ease: easeInOut });
  const opacity = useTransform(progress, [0.755, 0.77, 0.885, 0.905], [0, 1, 1, 0.12]);
  return (
    <motion.line
      x1="170"
      y1="263"
      x2="472"
      y2="338"
      stroke={GOLD}
      strokeWidth="2"
      strokeLinecap="round"
      style={{ pathLength, opacity }}
    />
  );
}

function TreeNode({ progress, label, x, y, appear, offset, variant }) {
  const opacity = useTransform(progress, [appear, appear + 0.02], [0, 1]);
  const cls =
    variant === "big"
      ? "flex h-[38px] items-center whitespace-nowrap rounded-[10px] border border-[#2A2A2A] bg-[#161616] px-5 text-[12px] font-bold uppercase tracking-[0.12em] text-white"
      : "flex h-[34px] items-center whitespace-nowrap rounded-[10px] border border-[#2A2A2A] bg-[#161616] px-4 text-[13px] font-medium text-white";
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <motion.div style={{ opacity, ...(offset || {}) }} className={cls}>
        {label}
      </motion.div>
    </motion.div>
  );
}

function SignatureNode({ progress, label, x, y, appear }) {
  const opacity = useTransform(progress, [appear, appear + 0.02], [0, 1]);
  const glow = useTransform(
    progress,
    [0.79, 0.815, 0.855],
    ["0 0 0px rgba(201,162,74,0)", "0 0 40px rgba(201,162,74,0.45)", "0 0 0px rgba(201,162,74,0)"]
  );
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <motion.div
        style={{ opacity, boxShadow: glow }}
        className="flex h-[38px] items-center whitespace-nowrap rounded-[10px] border border-[#C9A24A] bg-[#C9A24A] px-5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A]"
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

function BranchLabel({ progress, label, x, y, appear }) {
  const opacity = useTransform(progress, [appear, appear + 0.02], [0, 1]);
  const color = useTransform(progress, [0.92, 0.95], ["rgba(255,255,255,0.7)", "#606776"]);
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <motion.span
        style={{ opacity, color }}
        className="whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.1em]"
      >
        {label}
      </motion.span>
    </motion.div>
  );
}

function StageLabel({ progress, text, y, appear }) {
  const opacity = useTransform(progress, [appear, appear + 0.02, 0.905, 0.925], [0, 1, 1, 0]);
  return (
    <motion.span
      style={{ opacity, top: y }}
      className="absolute left-4 -translate-y-1/2 whitespace-nowrap text-[12px] font-semibold tracking-[0.14em]"
    >
      <span className="text-[#C9A24A]">{text}</span>
    </motion.span>
  );
}

// Scene 5: two illustrative nodes fade in, then fade out.
function ExtraNode({ progress, label, x, y }) {
  const opacity = useTransform(progress, [0.8, 0.822, 0.86, 0.878], [0, 1, 1, 0]);
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <motion.div
        style={{ opacity }}
        className="flex h-[34px] items-center whitespace-nowrap rounded-[10px] border border-[#2A2A2A] bg-[#161616] px-4 text-[13px] font-medium text-white"
      >
        {label}
      </motion.div>
    </motion.div>
  );
}

function Eyebrow({ progress }) {
  const opacity = useTransform(progress, [0.8, 0.815, 0.915, 0.93], [0, 1, 1, 0]);
  return (
    <motion.div
      style={{ opacity }}
      className="absolute -top-9 left-0 right-0 text-center text-[11px] font-semibold uppercase tracking-[0.2em]"
    >
      <span className="text-[#C9A24A]">Example Roadmap</span>
    </motion.div>
  );
}

// The example roadmap tree: scenes 4 (build), 5 (reshape), 6 (shrinks into card).
export default function StoryTree({ progress, mobile = false }) {
  const t = mobile ? MOBILE_TREE : TREE;

  // Scene 5: desktop swaps CAD/Project vertically inside lane 1 (row gap = 68px);
  // mobile swaps Shadowing/Lab Work horizontally inside lane 2.
  const swapA = useTransform(progress, [0.83, 0.855], [0, 68], { ease: easeInOut });
  const swapB = useTransform(progress, [0.83, 0.855], [68, 0], { ease: easeInOut });
  const swapX0 = useTransform(progress, [0.83, 0.855], [MOBILE_TREE.nodeX[0], MOBILE_TREE.nodeX[1]], {
    ease: easeInOut,
  });
  const swapX1 = useTransform(progress, [0.83, 0.855], [MOBILE_TREE.nodeX[1], MOBILE_TREE.nodeX[0]], {
    ease: easeInOut,
  });

  return (
    <div className="relative" style={{ width: t.W, height: t.H }}>
      <Eyebrow progress={progress} />

      {/* left-edge stage labels (desktop) */}
      {!mobile &&
        t.stageLabels.map((s, i) => (
          <StageLabel key={s.text} progress={progress} text={s.text} y={s.y} appear={0.64 + i * 0.024} />
        ))}

      {/* connectors */}
      <svg viewBox={`0 0 ${t.W} ${t.H}`} fill="none" className="absolute inset-0 h-full w-full">
        {mobile ? (
          <>
            {/* central spine the stacked lanes hang from */}
            <TreeLine
              progress={progress}
              x1={t.spine.x}
              y1={t.spine.y1}
              x2={t.spine.x}
              y2={t.spine.y2}
              draw={[0.695, 0.72]}
            />
            {t.branches.map((b, i) => (
              <TreeLine
                key={`stub-${i}`}
                progress={progress}
                x1={140}
                y1={b.y + t.nodeDy}
                x2={220}
                y2={b.y + t.nodeDy}
                draw={[0.72 + i * 0.004, 0.738 + i * 0.004]}
              />
            ))}
          </>
        ) : (
          <>
            {t.branches.map((b, i) => (
              <TreeLine
                key={`rb-${i}`}
                progress={progress}
                x1={480}
                y1={55}
                x2={b.x}
                y2={98}
                draw={[0.695 + i * 0.005, 0.72 + i * 0.005]}
              />
            ))}
            {t.branches.map((b, i) => (
              <TreeLine
                key={`bn-${i}`}
                progress={progress}
                x1={b.x}
                y1={126}
                x2={b.x}
                y2={160}
                draw={[0.72 + i * 0.004, 0.738 + i * 0.004]}
              />
            ))}
            {t.branches.map((b, i) => (
              <TreeLine
                key={`nn-${i}`}
                progress={progress}
                x1={b.x}
                y1={196}
                x2={b.x}
                y2={228}
                draw={[0.735 + i * 0.004, 0.752 + i * 0.004]}
              />
            ))}
            <Lane1Convergence progress={progress} />
            <TreeLine progress={progress} x1={480} y1={263} x2={480} y2={338} draw={[0.758, 0.778]} />
            <TreeLine progress={progress} x1={790} y1={263} x2={488} y2={338} draw={[0.761, 0.781]} />
            <RerouteCurve progress={progress} />
          </>
        )}
        <TreeLine
          progress={progress}
          x1={t.selective.x}
          y1={t.selective.y + 18}
          x2={t.signature.x}
          y2={t.signature.y - 18}
          draw={[0.778, 0.798]}
        />
      </svg>

      {/* root */}
      <TreeNode progress={progress} label={t.root.label} x={t.root.x} y={t.root.y} appear={0.63} variant="big" />

      {/* branch labels + lane nodes */}
      {t.branches.map((b, i) => (
        <React.Fragment key={`lane-${b.label}`}>
          <BranchLabel
            progress={progress}
            label={b.label}
            x={mobile ? 180 : b.x}
            y={mobile ? b.y : 112}
            appear={0.655 + i * 0.006}
          />
          {mobile ? (
            <>
              <TreeNode
                progress={progress}
                label={t.lanes[i].nodes[0]}
                x={i === 1 ? swapX0 : t.nodeX[0]}
                y={b.y + t.nodeDy}
                appear={0.67 + i * 0.008}
              />
              <TreeNode
                progress={progress}
                label={t.lanes[i].nodes[1]}
                x={i === 1 ? swapX1 : t.nodeX[1]}
                y={b.y + t.nodeDy}
                appear={0.678 + i * 0.008}
              />
            </>
          ) : (
            <>
              <TreeNode
                progress={progress}
                label={t.lanes[i].nodes[0]}
                x={b.x}
                y={t.rowY[0]}
                appear={0.67 + i * 0.008}
                offset={i === 0 ? { y: swapA } : undefined}
              />
              <TreeNode
                progress={progress}
                label={t.lanes[i].nodes[1]}
                x={b.x}
                y={t.rowY[1]}
                appear={0.678 + i * 0.008}
                offset={i === 0 ? { y: swapB } : undefined}
              />
            </>
          )}
        </React.Fragment>
      ))}

      {/* scene 5 extras */}
      {t.extraNodes.map((n) => (
        <ExtraNode key={n.label} progress={progress} label={n.label} x={n.x} y={n.y} />
      ))}

      {/* convergence */}
      <TreeNode progress={progress} label={t.selective.label} x={t.selective.x} y={t.selective.y} appear={0.748} />
      <SignatureNode
        progress={progress}
        label={t.signature.label}
        x={t.signature.x}
        y={t.signature.y}
        appear={0.775}
      />
    </div>
  );
}