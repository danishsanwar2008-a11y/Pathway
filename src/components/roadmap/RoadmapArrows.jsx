import React from "react";

const DARK_GOLD = "hsl(var(--gold-deep))";

// Curved arrow between two items, chosen from where they actually sit on screen.
function arrowPath(from, to, mode) {
  const sameColumn = Math.abs(from.left - to.left) < 8 && to.top > from.top;
  // Same column: arc out through the gap at the side, clear of the checklists.
  if (sameColumn) {
    const bulge = from.right + 26;
    const startY = from.top + from.height / 2;
    const endY = to.top + Math.min(to.height / 2, 44);
    return `M${from.right},${startY} C${bulge},${startY} ${bulge},${endY} ${to.right + 3},${endY}`;
  }
  // Rows: leave the bottom of the item and its checklist, enter the top of the next.
  if (mode === "rows" && to.top >= from.blockBottom - 4) {
    const startX = from.left + from.width / 2;
    const endX = to.left + to.width / 2;
    const midY = (from.blockBottom + to.top) / 2;
    return `M${startX},${from.blockBottom} C${startX},${midY} ${endX},${midY} ${endX},${to.top - 3}`;
  }
  const startY = from.top + from.height / 2;
  const endY = to.top + Math.min(to.height / 2, 44);
  // Moving right, the usual case. Otherwise it's arriving from the other side.
  const rightward = to.left >= from.right - 4;
  const startX = rightward ? from.right : from.left;
  const endX = rightward ? to.left - 3 : to.right + 3;
  const midX = (startX + endX) / 2;
  return `M${startX},${startY} C${midX},${startY} ${midX},${endY} ${endX},${endY}`;
}

/**
 * Draws the roadmap's arrows over the board. It measures the real card positions, so
 * it stays right after any edit, resize, or change of layout.
 */
export default function RoadmapArrows({ boardRef, edges, mode, redrawKey }) {
  const [paths, setPaths] = React.useState([]);

  const measure = React.useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const origin = board.getBoundingClientRect();
    const rectFor = (id) => {
      const card = board.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
      const block = board.querySelector(`[data-block-id="${CSS.escape(id)}"]`);
      if (!card) return null;
      const r = card.getBoundingClientRect();
      return {
        left: r.left - origin.left,
        right: r.right - origin.left,
        top: r.top - origin.top,
        bottom: r.bottom - origin.top,
        width: r.width,
        height: r.height,
        blockBottom: (block || card).getBoundingClientRect().bottom - origin.top,
      };
    };
    setPaths(
      edges.flatMap((edge) => {
        const from = rectFor(edge.from);
        const to = rectFor(edge.to);
        return from && to ? [{ key: `${edge.from}-${edge.to}`, d: arrowPath(from, to, mode) }] : [];
      })
    );
  }, [boardRef, edges, mode]);

  // After paint, not before: the board's ref is attached after this child's layout phase.
  React.useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    board.querySelectorAll("[data-block-id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [boardRef, measure, redrawKey]);

  return (
    <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-0" aria-hidden="true">
      <defs>
        <marker id="roadmap-arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={DARK_GOLD} />
        </marker>
      </defs>
      {paths.map((p) => (
        <path key={p.key} d={p.d} className="roadmap-flow" fill="none" stroke={DARK_GOLD} strokeWidth="2" markerEnd="url(#roadmap-arrowhead)" />
      ))}
    </svg>
  );
}
