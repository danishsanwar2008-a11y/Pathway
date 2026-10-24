import { createSession, advanceSession, questionById, isLastStep } from "./src/lib/quizSession.js";
import { answersToTags } from "./src/lib/recommendationEngine.js";

function run(label, picks, ctx = {}) {
  let s = createSession();
  const order = [];
  for (let guard = 0; guard < 40; guard++) {
    const id = s.sequenceIds[s.index];
    const q = questionById(id);
    order.push(id);
    const ans = picks[id] ?? (q.type === "multi" ? [q.options[0].value] : q.type === "text" ? "" : q.options[0].value);
    s = { ...s, answers: { ...s.answers, [id]: ans } };
    const last = isLastStep(s, ctx);
    const r = advanceSession(s, ctx);
    if (r.done) {
      if (!last) console.log("  !! isLastStep mismatch");
      break;
    }
    s = r.session;
  }
  console.log(`\n${label} (${order.length} questions):\n  ${order.join(" → ")}`);
  const t = answersToTags(s.answers);
  console.log("  interests:", t.interests.join(", "), "| subfields:", t.subfields.join(", "), "| explorer:", t.explorer);
  const dupes = order.filter((x, i) => order.indexOf(x) !== i);
  if (dupes.length) console.log("  !! DUPLICATES:", dupes);
}

run("Focused, 2 fields, 4 activities", {
  certainty: "exact",
  adp_direction: ["engineering_tech", "medicine_health"],
  adp_sub_engineering_tech: ["space_aerospace", "robotics"],
  adp_sub_medicine_health: ["not_sure"],
  current_activities: ["sports", "clubs", "research", "projects"],
  satisfying: ["building", "solving", "winning"],
});

run("Explorer, nothing yet", {
  certainty: "none",
  adp_explore_try: ["coding", "speaking"],
  current_activities: ["none"],
});

run("Under 13, general direction, 1 activity", {
  certainty: "general",
  adp_direction: ["arts_design"],
  current_activities: ["arts"],
}, { under13: true });
