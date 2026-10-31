// Year-based roadmap helpers: which grade columns to show, which year each EC
// sits in, where the student is right now on the timeline, and what's upcoming.
// Everything here is deterministic and runs on-device.

export const STAGE_RANK = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };
export const YEAR_LABELS = { 9: "9th", 10: "10th", 11: "11th", 12: "12th" };
export const YEAR_NAMES = { 9: "Freshman year", 10: "Sophomore year", 11: "Junior year", 12: "Senior year" };

// 8th grade or younger sees all four years; otherwise current grade → 12th.
export function visibleYears(grade) {
  const g = parseInt(grade, 10);
  if (!g || g < 9) return [9, 10, 11, 12];
  const start = Math.min(12, g);
  const years = [];
  for (let y = start; y <= 12; y++) years.push(y);
  return years;
}

// Default years: spread the roadmap across the visible years in stage order,
// so every year gets something and earlier stages land in earlier years.
// "Get me ahead" pulls everything earlier.
export function defaultPlacements(roadmap, years) {
  const nodes = [...(roadmap?.nodes || [])].sort(
    (a, b) => (STAGE_RANK[a.stage] ?? 0) - (STAGE_RANK[b.stage] ?? 0) || (a.order ?? 0) - (b.order ?? 0)
  );
  const n = nodes.length;
  const Y = years.length;
  const map = {};
  nodes.forEach((node, i) => {
    let idx = n <= 1 ? 0 : Math.floor((i * Y) / n);
    if (roadmap?.getAhead) idx = Math.floor(idx * 0.7);
    map[node.id] = years[Math.max(0, Math.min(Y - 1, idx))];
  });
  return map;
}

export function yearOf(node, roadmap, years) {
  const placed = roadmap?.placements?.[node.id];
  if (placed && years.includes(placed)) return placed;
  return defaultPlacements(roadmap, years)[node.id] ?? years[0];
}

// Before a hand edit, lock every EC's current year so nothing else jumps around.
export function freezePlacements(roadmap, years) {
  const defaults = defaultPlacements(roadmap, years);
  const placements = {};
  for (const n of roadmap?.nodes || []) {
    const placed = roadmap?.placements?.[n.id];
    placements[n.id] = placed && years.includes(placed) ? placed : defaults[n.id] ?? years[0];
  }
  return { ...roadmap, placements };
}

export function nodesByYear(roadmap, years) {
  const map = Object.fromEntries(years.map((y) => [y, []]));
  const defaults = defaultPlacements(roadmap, years);
  for (const n of roadmap?.nodes || []) {
    const placed = roadmap?.placements?.[n.id];
    const y = placed && years.includes(placed) ? placed : defaults[n.id] ?? years[0];
    (map[y] || map[years[0]]).push(n);
  }
  // The goal comes last in its year, so the year's arrows converge on it.
  const rank = (n) => (n.kind === "goal" ? 99 : STAGE_RANK[n.stage] ?? 0);
  for (const y of years) map[y].sort((a, b) => rank(a) - rank(b));
  return map;
}

// Selective/Signature work placed in 9th or 10th gets a gentle note — never a block.
export function isEarly(node, year) {
  if (node.kind === "goal") return false;
  return (node.stage === "SELECTIVE" || node.stage === "SIGNATURE") && year <= 10;
}

// Where the student is right now. School year ≈ August–May; June–July = summer.
// The grade comes from the quiz and advances each August after the quiz was taken.
export function timelinePosition(quizGrade, quizDateIso, years, now = new Date()) {
  const quizDate = quizDateIso ? new Date(quizDateIso) : now;
  const schoolYearStart = (d) => (d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1);
  const advanced = Math.max(0, schoolYearStart(now) - schoolYearStart(quizDate));
  const g0 = parseInt(quizGrade, 10) || 9;
  const grade = g0 + advanced;
  const m = now.getMonth();
  const inSummer = m === 5 || m === 6; // June, July

  if (grade < years[0]) {
    return { percent: 0, grade, label: `Getting ready for ${YEAR_LABELS[years[0]]} grade`, season: "before", beforeStart: true };
  }
  if (grade > 12 || (grade === 12 && inSummer)) {
    return { percent: 100, grade: 12, label: "You've reached the end of high school", season: "done", done: true };
  }
  const idx = years.indexOf(grade);
  if (idx < 0) return { percent: 0, grade, label: "", season: "before" };

  let fraction;
  if (inSummer) fraction = 1; // summer after this grade = the boundary
  else fraction = Math.min(0.95, ((m - 7 + 12) % 12) / 10);
  const percent = ((idx + fraction) / years.length) * 100;
  const season = inSummer ? "summer" : m >= 7 && m <= 11 ? "fall" : "spring";
  const label = inSummer
    ? `Summer after ${YEAR_LABELS[grade]} grade`
    : `${season === "fall" ? "Fall" : "Spring"} of ${YEAR_LABELS[grade]} grade`;
  return { percent, grade, label, season };
}

// General, date-free reminders. Never invent specific deadlines — those only
// come from verified data in the EC database.
function seasonalReminders(grade, season) {
  const r = [];
  if (season === "before") {
    r.push("Before 9th grade: look at your new school's club list and pick one or two to try in the first month.");
  }
  if (grade <= 10 && (season === "fall" || season === "spring")) {
    r.push("Many summer programs open applications in the winter and spring. Check the official page of any program you're curious about early.");
  }
  if (grade <= 11 && season === "summer") {
    r.push("Summer is the best time for a program, a job, or an independent project — something you can talk about in depth later.");
  }
  if (grade === 11 && season === "spring") {
    r.push("Junior spring: start a college list and plan what you'll do the summer before senior year.");
  }
  if (grade === 11 && season === "summer") {
    r.push("Summer before senior year: start brainstorming and drafting your college essays.");
  }
  if (grade === 12 && season === "fall") {
    r.push("Senior fall is application season. Check each college's own website for its deadlines.");
  }
  if (grade === 12 && season === "spring") {
    r.push("Senior spring: finish strong in your activities and write down what you built — it's your story.");
  }
  return r;
}

export function upcomingItems(roadmap, years, position) {
  const byYear = nodesByYear(roadmap, years);
  const status = roadmap?.status || {};
  const curIdx = position.beforeStart ? 0 : Math.max(0, years.indexOf(position.grade));
  const steps = [];
  for (let i = curIdx; i < years.length && steps.length < 4; i++) {
    const y = years[i];
    for (const n of byYear[y]) {
      if (status[n.id] === "done") continue;
      steps.push({ node: n, year: y, now: i === curIdx && !position.beforeStart, started: status[n.id] === "started" });
      if (steps.length >= 4) break;
    }
  }
  return { steps, reminders: seasonalReminders(position.grade, position.season) };
}
