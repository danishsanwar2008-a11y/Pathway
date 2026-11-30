// Roadmap PDF export (jsPDF). Builds a clean, printable one-page-per-section
// document from the student's roadmap as it stands right now (including edits).
import { jsPDF } from "jspdf";
import { STAGE_LABELS } from "./experienceLibrary";
import { nodesByYear, YEAR_LABELS, YEAR_NAMES } from "./roadmapYears";

const INK = [10, 10, 10];
const GOLD = [168, 132, 47];
const MUTED = [107, 107, 107];

export function downloadRoadmapPdf({ roadmap, years, activities = [], activityLabel = (c) => c }) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 54;
  let y = M;

  const ensure = (h) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };
  const text = (str, { size = 11, color = INK, style = "normal", x = M, width = W - 2 * M, gap = 4 } = {}) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(str), width);
    ensure(lines.length * size * 1.25);
    doc.text(lines, x, y + size);
    y += lines.length * size * 1.25 + gap;
  };

  // Header
  doc.setFillColor(...GOLD);
  doc.circle(M + 3, y + 6, 3, "F");
  text("PATHWAY", { size: 10, style: "bold", x: M + 12, gap: 14 });
  text("My roadmap", { size: 26, style: "bold", gap: 2 });
  text(roadmap.direction || "", { size: 13, color: GOLD, gap: 6 });
  text(`Downloaded ${new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`, { size: 9, color: MUTED, gap: 18 });

  // The goal everything builds toward
  const goal = roadmap.nodes.find((n) => n.kind === "goal");
  const done = roadmap.prereqDone || {};
  const firstSteps = (node) => {
    (node.prerequisites || []).forEach((step, i) => {
      text(`[${(done[node.id] || []).includes(i) ? "x" : "  "}]  ${step}`, { size: 9, x: M + 8, width: W - 2 * M - 8, gap: 1 });
    });
    y += 8;
  };
  if (goal) {
    text("My goal", { size: 12, style: "bold", gap: 4 });
    text(goal.name, { size: 14, style: "bold", color: GOLD, gap: 4 });
    if (goal.alsoGoal) text(`Also working toward: ${goal.alsoGoal}`, { size: 10, color: MUTED, gap: 4 });
    y += 12;
  }

  // What I'm already doing
  if (activities.length) {
    text("What I'm already doing", { size: 12, style: "bold", gap: 6 });
    activities.forEach((a) => text(`•  ${a.name ? `${a.name} (${activityLabel(a.category)})` : activityLabel(a.category)}`, { size: 10, gap: 2 }));
    y += 14;
  }

  // Years
  const byYear = nodesByYear(roadmap, years);
  const status = roadmap.status || {};
  years.forEach((yr) => {
    ensure(60);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(1);
    doc.line(M, y, W - M, y);
    y += 10;
    text(`${YEAR_LABELS[yr]} grade — ${YEAR_NAMES[yr]}`, { size: 14, style: "bold", gap: 8 });
    if (byYear[yr].length === 0) {
      text("Nothing planned yet.", { size: 10, color: MUTED, gap: 12 });
      return;
    }
    byYear[yr].forEach((n) => {
      const st = status[n.id] === "done" ? "  ·  Done" : status[n.id] === "started" ? "  ·  Started" : "";
      const kind = n.kind === "goal" ? "Goal" : "EC";
      ensure(48);
      text(`${[kind, STAGE_LABELS[n.stage]].filter(Boolean).join("  ·  ")}${st}`.toUpperCase(), { size: 8, color: GOLD, style: "bold", gap: 1 });
      text(n.name, { size: 12, style: "bold", gap: 2 });
      if (n.organization) text(n.organization, { size: 10, color: MUTED, gap: 2 });
      if (n.officialUrl) text(n.officialUrl, { size: 9, color: MUTED, gap: 3 });
      if (n.kind === "goal" && n.purpose) text(n.purpose, { size: 10, color: MUTED, gap: 3 });
      firstSteps(n);
    });
    y += 6;
  });

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("Made with Pathway — explore the extracurricular library and build your roadmap.", M, H - 28);
    doc.text(`${i} / ${pages}`, W - M, H - 28, { align: "right" });
  }

  doc.save("my-pathway-roadmap.pdf");
}
