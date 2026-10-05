import React from "react";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import RoadmapNode from "./RoadmapNode";
import DestinationCard from "./DestinationCard";

const DIRECTION_ID = "__direction";
const DESTINATION_ID = "__destination";

// A true branching mind-map: the student's direction fans out into parallel
// interest tracks, each track builds downward, and every track converges
// into the selective opportunity, then the signature project.
export default function MindMapView({ nodes, branches, pairings, direction, onSelectNode, activeNodeId }) {
  const containerRef = React.useRef(null);
  const cardRefs = React.useRef({});
  const [edges, setEdges] = React.useState([]);

  const nodeMap = React.useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  // The graph structure: flow edges (progression) derive from branches
  const structure = React.useMemo(() => {
    const list = [];
    const selective = nodes.find((n) => n.stage === "SELECTIVE");
    const signature = nodes.find((n) => n.stage === "SIGNATURE");
    for (const b of branches) {
      if (b.nodeIds[0]) list.push({ from: DIRECTION_ID, to: b.nodeIds[0] });
      for (let i = 0; i < b.nodeIds.length - 1; i++) {
        list.push({ from: b.nodeIds[i], to: b.nodeIds[i + 1] });
      }
      const last = b.nodeIds[b.nodeIds.length - 1];
      if (last && selective) list.push({ from: last, to: selective.id });
    }
    if (selective && signature) list.push({ from: selective.id, to: signature.id });
    if (!selective && !signature) {
      // No selective/signature fits yet — branches converge into an honest "ahead" card
      for (const b of branches) {
        const last = b.nodeIds[b.nodeIds.length - 1];
        if (last) list.push({ from: last, to: DESTINATION_ID });
      }
    }
    return list;
  }, [branches, nodes]);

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
      for (const e of structure) {
        const a = rectOf(e.from);
        const b = rectOf(e.to);
        if (a && b) next.push({ type: "flow", a, b, key: `${e.from}__${e.to}` });
      }
      for (const p of pairings || []) {
        const a = rectOf(p.ids[0]);
        const b = rectOf(p.ids[1]);
        if (a && b) next.push({ type: "pairing", a, b, key: `pair__${p.ids[0]}__${p.ids[1]}` });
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
    const dy = Math.max(24, (e.b.top - e.a.bottom) * 0.5);
    return `M ${e.a.cx} ${e.a.bottom} C ${e.a.cx} ${e.a.bottom + dy}, ${e.b.cx} ${e.b.top - dy}, ${e.b.cx} ${e.b.top}`;
  };

  return (
    <div ref={containerRef} className="relative min-w-max mx-auto px-4 pt-2 pb-4">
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
              className="text-accent/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 + i * 0.05 }}
            />
          ) : (
            <React.Fragment key={e.key}>
              <motion.path
                d={flowCurve(e)}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-border"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}
              />
              <motion.path
                d={`M ${e.b.cx - 4} ${e.b.top - 6} L ${e.b.cx} ${e.b.top} L ${e.b.cx + 4} ${e.b.top - 6}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-border"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 + i * 0.12 }}
              />
            </React.Fragment>
          )
        )}
      </svg>

      <div className="relative z-10 flex flex-col items-center">
        {/* Direction root */}
        <div ref={(el) => (cardRefs.current[DIRECTION_ID] = el)} className="mb-2">
          <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-foreground text-background shadow-lg">
            <Compass size={20} className="text-accent flex-shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-background/50">Your direction</div>
              <div className="font-display text-lg font-semibold leading-tight">{direction}</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-1">
          Parallel paths to develop — every route builds toward bigger opportunities.
        </p>

        {/* Parallel interest tracks */}
        <div className="flex flex-wrap justify-center items-start gap-5 pt-10 pb-10">
          {branches.map((b, bi) => (
            <div key={b.id} className="flex flex-col items-center w-60">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 py-1 rounded-full border border-border bg-card mb-1">
                {b.label}
              </div>
              <div className="w-full flex flex-col gap-8">
                {b.nodeIds.map((id, i) => {
                  const node = nodeMap[id];
                  if (!node) return null;
                  return (
                    <div key={id} ref={(el) => (cardRefs.current[id] = el)}>
                      <RoadmapNode
                        node={node}
                        index={bi * 2 + i}
                        stepLabel={`Step ${i + 1}`}
                        onSelect={onSelectNode}
                        isActive={activeNodeId === id}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Convergence: selective, then signature — or an honest "ahead" card */}
        <div className="flex flex-col items-center gap-8 w-72">
          {nodes.some((n) => n.stage === "SELECTIVE" || n.stage === "SIGNATURE")
            ? ["SELECTIVE", "SIGNATURE"].map((stage, i) => {
                const node = nodes.find((n) => n.stage === stage);
                if (!node) return null;
                return (
                  <div key={node.id} ref={(el) => (cardRefs.current[node.id] = el)} className="w-full">
                    <RoadmapNode
                      node={node}
                      index={branches.length * 2 + i}
                      stepLabel={stage === "SELECTIVE" ? "Converging" : "Destination"}
                      onSelect={onSelectNode}
                      isActive={activeNodeId === node.id}
                    />
                  </div>
                );
              })
            : (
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
          <span>Tap any node for details</span>
        </div>
      </div>
    </div>
  );
}