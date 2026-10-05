import React from "react";
import { motion } from "framer-motion";
import { Compass, ZoomIn, ZoomOut, RotateCcw, GitMerge } from "lucide-react";
import RoadmapNode from "./RoadmapNode";
import DestinationCard from "./DestinationCard";
import { BRANCH_PURPOSES, FALLBACK_BRANCH_PURPOSE } from "./branchMeta";

const DIRECTION_ID = "__direction";
const DESTINATION_ID = "__destination";
const CONVERGE_ID = "__converge";
const LAYER_DELAY = [0.55, 0.8, 1.05, 1.25];

// A branching mind-map: the direction fans out into personalized parallel
// paths, each path builds downward, everything converges into the selective
// opportunity, then the signature destination. Hovering a branch highlights
// it and dims the rest; clicking a node highlights its full path.
export default function MindMapView({ nodes, branches, pairings, direction, onSelectNode, activeNodeId, firstNodeId }) {
  const containerRef = React.useRef(null);
  const scrollRef = React.useRef(null);
  const cardRefs = React.useRef({});
  const [edges, setEdges] = React.useState([]);
  const [hoveredBranch, setHoveredBranch] = React.useState(null);
  const [zoom, setZoom] = React.useState(1);
  const drag = React.useRef({ active: false, moved: false, x: 0, y: 0, sl: 0, st: 0 });

  const nodeMap = React.useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const selective = nodes.find((n) => n.stage === "SELECTIVE") || null;
  const signature = nodes.find((n) => n.stage === "SIGNATURE") || null;
  const convergeTarget = selective || signature;

  const branchOf = React.useMemo(() => {
    const m = {};
    branches.forEach((b, bi) => b.nodeIds.forEach((id) => (m[id] = bi)));
    return m;
  }, [branches]);

  const focusBranch =
    hoveredBranch != null ? hoveredBranch : activeNodeId != null ? branchOf[activeNodeId] ?? null : null;

  // Full path leading to the selected node: its chain prefix (incl. parent),
  // its next step, and the convergence nodes it eventually feeds.
  const highlightSet = React.useMemo(() => {
    if (!activeNodeId) return new Set();
    const s = new Set([activeNodeId]);
    const bi = branchOf[activeNodeId];
    if (bi != null) {
      const ids = branches[bi].nodeIds;
      const idx = ids.indexOf(activeNodeId);
      ids.slice(0, idx + 1).forEach((id) => s.add(id));
      if (idx < ids.length - 1) s.add(ids[idx + 1]);
    }
    if (selective) s.add(selective.id);
    if (signature) s.add(signature.id);
    return s;
  }, [activeNodeId, branches, branchOf, selective, signature]);

  // Graph structure with branch index + animation layer per edge
  const structure = React.useMemo(() => {
    const list = [];
    branches.forEach((b, bi) => {
      if (b.nodeIds[0]) list.push({ from: DIRECTION_ID, to: b.nodeIds[0], branch: bi, layer: 0 });
      for (let i = 0; i < b.nodeIds.length - 1; i++) {
        list.push({ from: b.nodeIds[i], to: b.nodeIds[i + 1], branch: bi, layer: 1 });
      }
      const last = b.nodeIds[b.nodeIds.length - 1];
      if (last) list.push({ from: last, to: convergeTarget ? CONVERGE_ID : DESTINATION_ID, branch: bi, layer: 2 });
    });
    if (convergeTarget) list.push({ from: CONVERGE_ID, to: convergeTarget.id, branch: null, layer: 3 });
    if (selective && signature) list.push({ from: selective.id, to: signature.id, branch: null, layer: 3 });
    return list;
  }, [branches, convergeTarget, selective, signature]);

  // Measure card positions and convert edges to SVG paths
  React.useLayoutEffect(() => {
    const compute = () => {
      const c = containerRef.current;
      if (!c) return;
      const cb = c.getBoundingClientRect();
      const rectOf = (id) => {
        const el = cardRefs.current[id];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          cx: r.left - cb.left + r.width / 2,
          cy: r.top - cb.top + r.height / 2,
          top: r.top - cb.top,
          bottom: r.bottom - cb.top,
        };
      };
      const next = [];
      structure.forEach((e, i) => {
        const a = rectOf(e.from);
        const b = rectOf(e.to);
        if (a && b) next.push({ ...e, a, b, toCenter: e.to === CONVERGE_ID, key: `${e.from}__${e.to}`, i });
      });
      for (const p of pairings || []) {
        const a = rectOf(p.ids[0]);
        const b = rectOf(p.ids[1]);
        if (a && b) next.push({ type: "pairing", a, b, key: `pair__${p.ids[0]}__${p.ids[1]}`, i: 0 });
      }
      setEdges(next);
    };
    compute();
    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => compute());
      if (containerRef.current) ro.observe(containerRef.current);
    }
    window.addEventListener("resize", compute);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [structure, pairings]);

  const flowCurve = (e) => {
    if (e.toCenter) {
      const dy = Math.max(20, (e.b.cy - e.a.bottom) * 0.5);
      return `M ${e.a.cx} ${e.a.bottom} C ${e.a.cx} ${e.a.bottom + dy}, ${e.b.cx} ${e.b.cy - dy}, ${e.b.cx} ${e.b.cy}`;
    }
    const dy = Math.max(24, (e.b.top - e.a.bottom) * 0.5);
    return `M ${e.a.cx} ${e.a.bottom} C ${e.a.cx} ${e.a.bottom + dy}, ${e.b.cx} ${e.b.top - dy}, ${e.b.cx} ${e.b.top}`;
  };

  // Pan (mouse/pen only — touch scrolls natively)
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    drag.current = { active: true, moved: false, x: e.clientX, y: e.clientY, sl: scrollRef.current?.scrollLeft || 0, st: scrollRef.current?.scrollTop || 0 };
  };
  const onPointerMove = (e) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.current.moved = true;
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = drag.current.sl - dx;
      scrollRef.current.scrollTop = drag.current.st - dy;
    }
  };
  const endDrag = () => (drag.current.active = false);
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current = { active: false, moved: false, x: 0, y: 0, sl: 0, st: 0 };
    }
  };

  const edgeStyle = (e) => {
    if (e.type === "pairing") return "text-accent/50";
    if (focusBranch != null && e.branch != null) {
      return e.branch === focusBranch ? "text-accent/70" : "text-border opacity-15";
    }
    // Gold for the key connectors: the fan-out from direction and the convergence lines.
    return e.layer === 0 || e.layer >= 2 ? "text-accent/55" : "text-border";
  };

  const zoomControls = [
    { icon: ZoomIn, label: "Zoom in", action: () => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1))) },
    { icon: ZoomOut, label: "Zoom out", action: () => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1))) },
    { icon: RotateCcw, label: "Reset view", action: () => setZoom(1) },
  ];

  return (
    <div
      ref={scrollRef}
      onClickCapture={onClickCapture}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      className="relative overflow-auto scrollbar-hide cursor-grab active:cursor-grabbing"
    >
      {/* Zoom controls */}
      <div className="sticky top-2 float-right mr-3 z-20 flex flex-col gap-1.5">
        {zoomControls.map(({ icon: Icon, label, action }) => (
          <button
            key={label}
            aria-label={label}
            title={label}
            onClick={action}
            className="w-8 h-8 rounded-full bg-card border border-border shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
          >
            <Icon size={14} />
          </button>
        ))}
      </div>

      <div
        ref={containerRef}
        style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
        className="min-w-max mx-auto px-8 pt-2 pb-6"
      >
        {/* Connectors */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true">
          {edges.map((e, i) =>
            e.type === "pairing" ? (
              <motion.path
                key={e.key}
                d={`M ${e.a.cx} ${e.a.cy} L ${e.b.cx} ${e.b.cy}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                className={`transition-opacity duration-300 ${edgeStyle(e)}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.45 + i * 0.05 }}
              />
            ) : (
              <React.Fragment key={e.key}>
                <motion.path
                  d={flowCurve(e)}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className={`transition-opacity duration-300 ${edgeStyle(e)}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ delay: LAYER_DELAY[e.layer] + (i % 5) * 0.06, duration: 0.55 }}
                />
                {!e.toCenter && (
                  <motion.path
                    d={`M ${e.b.cx - 4} ${e.b.top - 6} L ${e.b.cx} ${e.b.top} L ${e.b.cx + 4} ${e.b.top - 6}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-opacity duration-300 ${edgeStyle(e)}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: LAYER_DELAY[e.layer] + 0.25 }}
                  />
                )}
              </React.Fragment>
            )
          )}
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          {/* Direction root */}
          <motion.div
            ref={(el) => (cardRefs.current[DIRECTION_ID] = el)}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-2"
          >
            <div className="flex items-center gap-3 px-7 py-4 rounded-2xl bg-foreground text-background shadow-lg">
              <Compass size={20} className="text-accent flex-shrink-0" />
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-background/50">Your direction</div>
                <div className="font-display text-lg font-semibold leading-tight">{direction}</div>
              </div>
            </div>
          </motion.div>

          <p className="text-xs text-muted-foreground mt-1">
            Parallel paths to develop — every route builds toward bigger opportunities.
          </p>

          {/* Parallel personalized paths */}
          <div className="flex flex-wrap justify-center items-start gap-7 pt-10 pb-8">
            {branches.map((b, bi) => {
              const dimmed = focusBranch != null && bi !== focusBranch;
              return (
                <div
                  key={b.id}
                  onMouseEnter={() => setHoveredBranch(bi)}
                  onMouseLeave={() => setHoveredBranch(null)}
                  className={`flex flex-col items-center w-64 transition-opacity duration-300 ${dimmed ? "opacity-25" : "opacity-100"}`}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + bi * 0.12, duration: 0.45 }}
                    className="mb-1 text-center"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-foreground px-3 py-1 rounded-full border border-border bg-card inline-block">
                      {b.label}
                    </div>
                    <div
                      className={`mt-1.5 text-[11px] leading-snug text-muted-foreground max-w-[15rem] transition-opacity duration-300 ${
                        focusBranch === bi ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {BRANCH_PURPOSES[b.label] || FALLBACK_BRANCH_PURPOSE}
                    </div>
                  </motion.div>
                  <div className="w-full flex flex-col gap-7">
                    {b.nodeIds.map((id, i) => {
                      const node = nodeMap[id];
                      if (!node) return null;
                      return (
                        <div key={id} ref={(el) => (cardRefs.current[id] = el)}>
                          <RoadmapNode
                            node={node}
                            index={bi * 3 + i}
                            stepLabel={`Step ${i + 1}`}
                            onSelect={onSelectNode}
                            isActive={activeNodeId === id}
                            inPath={activeNodeId != null && highlightSet.has(id) && activeNodeId !== id}
                            isPathStart={id === firstNodeId}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Convergence junction */}
          <div ref={(el) => (cardRefs.current[CONVERGE_ID] = el)} className="flex flex-col items-center pb-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.15, duration: 0.4 }}
              className="w-3.5 h-3.5 rounded-full bg-accent ring-4 ring-accent/20"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.25 }}
              className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-accent"
            >
              <GitMerge size={11} /> Paths converge
            </motion.div>
          </div>

          {/* Convergence + destination */}
          <div className="flex flex-col items-center gap-9 w-72">
            {convergeTarget ? (
              [selective, signature].map((node, i) =>
                node ? (
                  <div key={node.id} ref={(el) => (cardRefs.current[node.id] = el)} className="w-full">
                    <RoadmapNode
                      node={node}
                      index={branches.length * 3 + i}
                      stepLabel={node.stage === "SELECTIVE" ? "Converging" : "Destination"}
                      onSelect={onSelectNode}
                      isActive={activeNodeId === node.id}
                      inPath={activeNodeId != null && highlightSet.has(node.id) && activeNodeId !== node.id}
                    />
                  </div>
                ) : null
              )
            ) : (
              <div ref={(el) => (cardRefs.current[DESTINATION_ID] = el)} className="w-full">
                <DestinationCard />
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="mt-10 flex flex-wrap justify-center gap-5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <svg width="26" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="26" y2="3" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" className="text-accent" />
              </svg>
              Complementary pairing
            </span>
            <span>Tap any node for details · Hover a path to see what it builds</span>
          </div>
        </div>
      </div>
    </div>
  );
}