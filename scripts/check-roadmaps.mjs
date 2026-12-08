// Builds roadmaps for sample students with the real engine and the live EC database,
// prints them, and fails if any roadmap breaks a product rule (CLAUDE.md sections 3 and 6).
//
//   npm run check:roadmaps            check every sample student
//   npm run check:roadmaps -- --quiet only print problems
//
// It runs the site's own modules through Vite, so it reads .env.local like the site does.
import { createServer } from "vite";

const quiet = process.argv.includes("--quiet");

const base = { current_activities: ["none"], weekly_hours: "3-5", budget: "moderate", travel: "nearby", competition: "neutral", join_create: "either" };
const STUDENTS = {
  "Focused science 9th grader, ISEF goal": { ...base, grade: "9", certainty: "exact", adp_direction: ["science_research"], adp_sub_science_research: ["biology", "chemistry"], adp_barrier: "havent_tried", satisfying: ["understanding", "solving"], environment: ["lab"], competition: "like", develop: ["problem_solving"], experience_type: ["research", "competition"], weekly_hours: "6-10", travel: "regional", zip: "46220", hs_goal: ["regeneron_isef"] },
  "Exploring 10th grader": { ...base, grade: "10", certainty: "exploring", adp_explore_try: ["coding", "creating"], current_activities: ["clubs"], adp_barrier: "nothing_at_school", satisfying: ["creating", "building"], environment: ["computer", "studio"], join_create: "join", develop: ["creativity", "technical"], experience_type: ["independent_project"], budget: "low", zip: "94110", hs_goal: ["not_sure"] },
  "No idea 9th grader": { ...base, grade: "9", certainty: "none", adp_explore_try: ["helping"], adp_barrier: "no_idea", satisfying: ["helping"], environment: ["community"], competition: "unsure", join_create: "unsure", develop: ["confidence"], experience_type: ["local_hands_on"], budget: "moderate", travel: "local", hs_goal: ["not_sure"] },
  "No idea 9th grader, Free only": { ...base, grade: "9", certainty: "none", adp_explore_try: ["building"], adp_barrier: "no_idea", satisfying: ["building"], environment: ["workshop"], competition: "unsure", join_create: "unsure", develop: ["confidence"], experience_type: ["local_hands_on"], budget: "free", travel: "nearby", hs_goal: ["not_sure"] },
  "Free only engineering 11th grader": { ...base, grade: "11", certainty: "general", adp_direction: ["engineering_tech"], adp_sub_engineering_tech: ["robotics", "coding"], current_activities: ["competitions", "clubs", "projects"], adp_deepen: "same_area", satisfying: ["building", "winning"], environment: ["workshop"], competition: "love", join_create: "join", develop: ["technical", "leadership"], experience_type: ["competition"], weekly_hours: "6-10", budget: "free", zip: "75201", hs_goal: ["robotics_state"] },
  "$500 budget business 10th grader": { ...base, grade: "10", certainty: "exact", adp_direction: ["business_entrepreneurship"], adp_sub_business_entrepreneurship: ["starting", "investing_finance"], current_activities: ["clubs"], adp_barrier: "no_time", satisfying: ["leading", "winning"], environment: ["business"], competition: "like", join_create: "create", develop: ["leadership"], experience_type: ["competition", "summer_program"], budget: "moderate", travel: "anywhere", zip: "10001", hs_goal: ["first_sale"] },
  "Research 11th grader in MA": { ...base, grade: "11", certainty: "exact", adp_direction: ["science_research", "medicine_health"], adp_sub_science_research: ["biology"], adp_sub_medicine_health: ["medical_research"], current_activities: ["research", "clubs", "volunteering"], adp_deepen: "same_area", satisfying: ["understanding"], environment: ["lab"], develop: ["problem_solving"], experience_type: ["research", "summer_program"], weekly_hours: "10+", budget: "unlimited", travel: "nearby", zip: "02139", hs_goal: ["research_paper"] },
  "Research 11th grader in TX": { ...base, grade: "11", certainty: "exact", adp_direction: ["science_research", "medicine_health"], adp_sub_science_research: ["biology"], adp_sub_medicine_health: ["medical_research"], current_activities: ["research", "clubs", "volunteering"], adp_deepen: "same_area", satisfying: ["understanding"], environment: ["lab"], develop: ["problem_solving"], experience_type: ["research", "summer_program"], weekly_hours: "10+", budget: "unlimited", travel: "nearby", zip: "75390", hs_goal: ["research_paper"] },
  "Under-13 8th grader in arts": { ...base, grade: "8", certainty: "general", adp_direction: ["arts_design"], adp_sub_arts_design: ["visual_art", "music"], current_activities: ["arts"], adp_barrier: "havent_tried", satisfying: ["creating"], environment: ["studio"], join_create: "join", develop: ["creativity"], experience_type: ["summer_program"], weekly_hours: "1-2", budget: "low", travel: "local", state: "CA", hs_goal: ["show_work"] },
  "Debate 11th grader": { ...base, grade: "11", certainty: "exact", adp_direction: ["law_politics"], adp_sub_law_politics: ["debate_speech", "model_un"], current_activities: ["competitions", "leadership", "clubs"], adp_deepen: "same_area", satisfying: ["leading", "winning"], environment: ["community"], competition: "love", join_create: "join", develop: ["communication", "leadership"], experience_type: ["competition"], weekly_hours: "6-10", budget: "high", travel: "anywhere", zip: "60601", hs_goal: ["debate_state"] },
  "Coding 10th grader, includes programs for girls": { ...base, grade: "10", certainty: "exact", adp_direction: ["engineering_tech"], adp_sub_engineering_tech: ["coding"], current_activities: ["clubs"], satisfying: ["building", "creating"], environment: ["computer"], join_create: "join", develop: ["technical"], experience_type: ["independent_project", "summer_program"], budget: "moderate", travel: "anywhere", zip: "20001", hs_goal: ["launch_project"], programs_for: "girls" },
  "Civics 11th grader, includes programs for boys": { ...base, grade: "11", certainty: "exact", adp_direction: ["law_politics"], adp_sub_law_politics: ["government_politics"], current_activities: ["clubs", "leadership"], adp_deepen: "same_area", satisfying: ["leading"], environment: ["community"], join_create: "join", develop: ["leadership"], experience_type: ["summer_program", "competition"], budget: "high", travel: "anywhere", zip: "60601", hs_goal: ["not_sure"], programs_for: "boys" },
  "Exploring 10th grader in GA, includes programs for students with a disability": { ...base, grade: "10", certainty: "several", adp_explore_try: ["helping", "building"], current_activities: ["sports"], adp_barrier: "no_idea", satisfying: ["helping", "leading"], environment: ["community", "outdoors"], join_create: "join", develop: ["leadership"], experience_type: ["competition", "local_hands_on"], budget: "moderate", travel: "anywhere", zip: "30301", hs_goal: ["not_sure"], programs_disability: "include" },
  "Media 12th grader, online": { ...base, grade: "12", certainty: "general", adp_direction: ["media_communications"], adp_sub_media_communications: ["journalism_writing", "film_video"], current_activities: ["arts", "clubs"], adp_deepen: "adjacent", satisfying: ["creating"], environment: ["studio"], competition: "like", join_create: "create", develop: ["communication"], experience_type: ["independent_project", "internship"], budget: "moderate", travel: "online", zip: "30301", hs_goal: ["publish_writing"] },
};

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
let failures = 0;
try {
  const load = (path) => server.ssrLoadModule(path);
  const { loadEcCatalog, ecCatalog } = await load("/src/lib/ecCatalog.js");
  const { generateRoadmap, isUnsure, placeGoal } = await load("/src/lib/roadmapBuilder.js");
  const { answersToTags, parseConstraints, findAlternatives } = await load("/src/lib/recommendationEngine.js");
  const { checkLimits, yearFits, STAGE_RANK } = await load("/src/lib/ecScoring.js");
  const { visibleYears } = await load("/src/lib/roadmapYears.js");
  const { BUDGET_TIERS } = await load("/src/lib/experienceLibrary.js");
  const { goalById } = await load("/src/data/goals.js");

  const catalog = await loadEcCatalog();
  if (!catalog.length) throw new Error("No ECs loaded. Is Supabase reachable and .env.local set?");
  console.log(`${catalog.length} ECs loaded from the database.\n`);
  const bySlug = new Map(ecCatalog().map((e) => [e.slug, e]));
  const MAX = { 9: 3, 10: 3, 11: 3, 12: 2 };

  for (const [label, answers] of Object.entries(STUDENTS)) {
    const problems = [];
    const roadmap = generateRoadmap(answers);
    const again = generateRoadmap(answers);
    const tags = answersToTags(answers);
    const constraints = parseConstraints(answers);
    const years = visibleYears(answers.grade);
    const unsure = isUnsure(answers);
    const yearOf = (n) => roadmap.placements[n.id];
    const items = roadmap.nodes.filter((n) => n.kind !== "goal");
    const goal = roadmap.nodes.find((n) => n.kind === "goal");
    const ceiling = BUDGET_TIERS[constraints.budgetKey] ?? BUDGET_TIERS.moderate;

    const fingerprint = (r) => JSON.stringify(r.nodes.map((n) => [n.id, r.placements[n.id]]));
    if (fingerprint(roadmap) !== fingerprint(again)) problems.push("the same answers gave a different roadmap");
    if (!goal) problems.push("no goal node");
    if (!items.length) problems.push("no ECs at all");
    for (const year of years) {
      const count = roadmap.nodes.filter((n) => yearOf(n) === year).length;
      if (count > MAX[year]) problems.push(`${year}th grade has ${count} items (max ${MAX[year]})`);
    }
    if (!items.some((n) => yearOf(n) === years[0])) problems.push(`no EC in the first year (${years[0]}th)`);
    const goalYear = placeGoal(roadmap.plan.goal, years, roadmap.plan.pace);
    const goalEc = goalById(roadmap.plan.goal.id)?.ecSlug;

    for (const n of items) {
      const e = ecCatalog().find((x) => x.id === n.id);
      const where = `"${n.name}" (${yearOf(n)}th)`;
      if (!n.fromDatabase || !e) {
        problems.push(`${where} isn't a database EC`);
        continue;
      }
      const s = e.signals;
      const limits = checkLimits(e, constraints);
      if (!limits.ok) problems.push(`${where} breaks a limit: ${limits.misses.join(", ")}`);
      if (s.price != null && s.price > ceiling && !s.aid) problems.push(`${where} costs $${s.price}, over the $${ceiling} budget, with no aid`);
      if (s.price == null && constraints.budgetKey === "free") problems.push(`${where} has an unknown price on a Free only budget`);
      if (s.travel === "local" && s.state && s.state !== constraints.homeState) problems.push(`${where} is local to ${s.state}, student is in ${constraints.homeState || "an unknown state"}`);
      if (!yearFits(e, yearOf(n))) problems.push(`${where} is for grades ${s.minGrade}-${s.maxGrade}`);
      if (n.stage === "SELECTIVE" && yearOf(n) === years[0] && !["established", "substantial"].includes(tags.experienceLevel)) problems.push(`${where} is Selective in the first year`);
      if (n.stage === "SIGNATURE" && yearOf(n) <= goalYear) problems.push(`${where} is Signature before the goal`);
      if (goalEc && e.slug === goalEc) problems.push(`${where} duplicates the goal`);
      const who = s.eligibility || [];
      if (who.includes("lower_income") || who.includes("nationality")) problems.push(`${where} is limited by income or nationality`);
      if (who.includes("girls") && constraints.programsFor !== "girls") problems.push(`${where} is for girls, but the student didn't include those`);
      if (who.includes("boys") && constraints.programsFor !== "boys") problems.push(`${where} is for boys, but the student didn't include those`);
      if (who.includes("disability") && !constraints.disabilityPrograms) problems.push(`${where} is for students with a disability, but the student didn't include those`);
      if (unsure && (!s.open || (STAGE_RANK[n.stage] ?? 9) > (yearOf(n) >= 11 ? 2 : 1))) problems.push(`${where} isn't an open entry-level EC (unsure mode)`);
    }
    if (unsure) {
      for (const year of years) {
        const fields = items.filter((n) => yearOf(n) === year).flatMap((n) => bySlug.get(n.slug).signals.fields);
        if (new Set(fields).size !== fields.length) problems.push(`${year}th grade repeats a field (unsure mode)`);
      }
    }
    const swap = items[0] && findAlternatives(answers, roadmap, items[0].id);
    for (const a of swap || []) {
      const who = bySlug.get(ecCatalog().find((x) => x.id === a.id)?.slug)?.signals.eligibility || [];
      if (who.includes("lower_income") || who.includes("nationality") || (who.includes("girls") && constraints.programsFor !== "girls") || (who.includes("boys") && constraints.programsFor !== "boys") || (who.includes("disability") && !constraints.disabilityPrograms)) problems.push(`swap option "${a.name}" breaks who can apply`);
    }

    failures += problems.length;
    if (!quiet || problems.length) {
      console.log(`== ${label}${unsure ? " [unsure mode]" : ""}: ${items.length} ECs, goal "${goal?.name}" in ${goalYear}th`);
      for (const year of years) {
        const here = roadmap.nodes.filter((n) => yearOf(n) === year);
        console.log(`  ${year}th: ${here.map((n) => (n.kind === "goal" ? `GOAL ${n.name}` : `${n.name} [${n.stage}${bySlug.get(n.slug)?.signals.price == null ? ", price unknown" : ""}${checkLimits(bySlug.get(n.slug), constraints).overWithAid ? ", aid" : ""}${(bySlug.get(n.slug)?.signals.eligibility || []).length ? ", " + bySlug.get(n.slug).signals.eligibility.join("+") : ""}]`)).join(" | ") || "-"}`);
      }
      if (swap?.length) console.log(`  Swap options for "${items[0].name}": ${swap.map((a) => a.name + (a.note ? ` (${a.note})` : "")).join(" | ")}`);
      problems.forEach((p) => console.log(`  PROBLEM: ${p}`));
      console.log("");
    }
  }
} finally {
  await server.close();
}
console.log(failures ? `${failures} problem(s) found.` : "All sample roadmaps follow the rules.");
process.exit(failures ? 1 : 0);
