// Limits and scoring for real database ECs. The roadmap builder, swap options and
// per-year suggestions all use these, so a student's limits mean the same everywhere.
// Unknown facts never count against an EC, except an unknown price on a "Free only"
// budget: we never assume a price is free.
import { BUDGET_TIERS } from "./experienceLibrary";
import { expandSubfields } from "./ecSignals";
import { zipToState } from "../data/zipStates";

export const STAGE_RANK = { EXPLORE: 0, FOUNDATION: 1, DEVELOPMENT: 2, REAL_WORLD: 3, SELECTIVE: 4, SIGNATURE: 5 };
export const HOURS_MAX = { "1-2": 2, "3-5": 5, "6-10": 10, "10+": 40 };
// A priced program over budget that offers aid can still be suggested, but a
// better-fitting EC within budget wins (founder, Nov 20, 2026).
export const AID_PENALTY = 6;

const STUDENT_TRAVEL = { local: 1, nearby: 2, regional: 3, anywhere: 4, online: 1 };
const EC_TRAVEL = { none: 0, nearby: 2, regional: 3, travel: 4 };
const BUDGET_BAND_MAX = { free: 0, low: 1, moderate: 2, high: 3, unlimited: 3 };

export const studentState = (answers = {}) => answers.state || zipToState(answers.zip) || null;

// ---- Limits ----
// How far a student would have to go: 0 (nothing or online) to 4 (travel), or
// Infinity for a local-only program in another state. "local" means only residents
// of one area can join, so that rule applies even when the program runs online.
function travelNeeded(s, homeState) {
  if (s.travel === "local") {
    if (!s.state) return s.online ? 0 : 1;
    if (!homeState || s.state !== homeState) return Infinity;
    return s.online ? 0 : 2;
  }
  if (s.online) return 0;
  // In person in one state: for a student in another state that always means travel,
  // whatever travel the program lists (CLAUDE.md section 3).
  if (s.state && homeState && s.state !== homeState) return 4;
  if (s.travel in EC_TRAVEL) return EC_TRAVEL[s.travel];
  // In person somewhere, with no travel answer stored: another state means travel.
  if (s.inPerson && s.state) return homeState && s.state === homeState ? 3 : 4;
  return 0;
}

function priceCheck(s, budgetKey) {
  const ceiling = BUDGET_TIERS[budgetKey] ?? BUDGET_TIERS.moderate;
  if (s.price != null) {
    if (s.price <= ceiling) return { ok: true };
    return s.aid ? { ok: true, overWithAid: true } : { ok: false };
  }
  if (budgetKey === "free") return { ok: false };
  if (s.priceBand != null && s.priceBand > (BUDGET_BAND_MAX[budgetKey] ?? 2)) {
    return s.aid ? { ok: true, overWithAid: true } : { ok: false };
  }
  return { ok: true, unknownPrice: true };
}

export const yearFits = (item, year) => {
  const s = item.signals || {};
  return (s.minGrade == null || year >= s.minGrade) && (s.maxGrade == null || year <= s.maxGrade);
};

// Who can apply (founder, Nov 20, 2026): programs limited by income or nationality are
// never suggested, since we never ask about either. Girls-only and boys-only programs are
// suggested only when the student chose to include them (quiz question programs_for).
// Programs only for students with a disability are suggested only when the student chose
// to include them (quiz question programs_disability, founder, Dec 8, 2026).
// Citizenship limits don't block; they add a note.
function eligibilityMiss(s, constraints) {
  const limits = s.eligibility || [];
  if (limits.includes("lower_income") || limits.includes("nationality")) return true;
  if (limits.includes("girls") && constraints.programsFor !== "girls") return true;
  if (limits.includes("boys") && constraints.programsFor !== "boys") return true;
  if (limits.includes("disability") && !constraints.disabilityPrograms) return true;
  return false;
}

// Which of the student's limits an EC goes past, and whether it only fits thanks to aid.
export function checkLimits(item, constraints) {
  const s = item.signals;
  if (!s) return { ok: true, misses: [] };
  const misses = [];
  if (eligibilityMiss(s, constraints)) misses.push("eligibility");
  const price = priceCheck(s, constraints.budgetKey);
  if (!price.ok) misses.push("budget");
  if (s.hoursMin != null && s.hoursMin > (HOURS_MAX[constraints.weeklyHours] ?? 5)) misses.push("hours");
  if (travelNeeded(s, constraints.homeState) > (STUDENT_TRAVEL[constraints.travel] ?? 1)) misses.push("travel");
  return { ok: misses.length === 0, misses, overWithAid: !!price.overWithAid, citizensOnly: (s.eligibility || []).includes("us_citizen_or_pr") };
}

// ---- Scoring ----
// Quiz "experience type" answers and the database experience types they mean.
const TYPES_FOR = {
  local_hands_on: ["club", "volunteering", "independent_project"],
  internship: ["internship"],
  research: ["research", "mentorship"],
  competition: ["competition"],
  summer_program: ["summer_program"],
  independent_project: ["independent_project", "publication"],
  mentorship: ["mentorship"],
};
const SATISFYING = {
  building: { types: ["independent_project", "competition"], fields: ["engineering_tech", "cs_data"] },
  solving: { types: ["competition", "research"] },
  helping: { types: ["volunteering"], fields: ["community_impact", "medicine_health"] },
  leading: { types: ["leadership_role", "club"] },
  creating: { types: ["publication", "independent_project"], fields: ["arts_design", "music_performing", "writing_humanities", "media_communications"] },
  understanding: { types: ["research"], fields: ["science_research"] },
  winning: { types: ["competition", "fellowship_scholarship"] },
};
const ENVIRONMENTS = {
  lab: { types: ["research"], fields: ["science_research", "medicine_health"] },
  workshop: { fields: ["engineering_tech"], subfields: ["physical_building", "robotics", "electronics", "design_cad"] },
  business: { fields: ["business_entrepreneurship"] },
  community: { types: ["volunteering"], fields: ["community_impact"] },
  studio: { fields: ["arts_design", "music_performing"] },
  outdoors: { subfields: ["earth_environment", "environment_sustainability", "athletics"] },
  computer: { fields: ["cs_data"], subfields: ["coding"] },
};
const PRIORITY = {
  research: (s) => (s.types.includes("research") ? 3 : 0),
  leadership: (s) => (s.types.some((t) => ["leadership_role", "club"].includes(t)) ? 3 : 0),
  competition: (s, rank) => (s.types.includes("competition") ? 2 : 0) + (rank >= 4 ? 1 : 0),
  exploration: (s, rank) => (rank <= 1 ? 2 : 0),
  hands_on: (s) => (s.types.some((t) => ["independent_project", "club", "competition"].includes(t)) ? 1.5 : 0),
  cost: (s) => (s.price === 0 ? 2 : 0),
};
const COMPETITION_APPETITE = { love: 2, like: 1, collab: -1.5 };

const matches = (spec, s) =>
  !!spec &&
  ((spec.types || []).some((t) => s.types.includes(t)) ||
    (spec.fields || []).some((f) => s.fields.includes(f)) ||
    (spec.subfields || []).some((x) => s.subfields.includes(x)));
const count = (list, test, cap) => Math.min(list.filter(test).length, cap);

// What the scorer needs to know about the student, worked out once per build.
export function scoringContext(tags, fields, constraints) {
  return {
    tags,
    fields,
    constraints,
    subfields: expandSubfields(tags.subfields),
    aiSubfields: expandSubfields(tags.aiSubfields),
    wantedTypes: new Set([...tags.experienceTypes, ...tags.aiExperienceTypes].flatMap((t) => TYPES_FOR[t] || [])),
  };
}

// Does this EC sit in one of the student's fields, or share a topic they picked?
export const inStudentField = (item, ctx) => item.signals.quizFields.some((f) => ctx.fields.includes(f));
const sharesTopic = (item, ctx) => item.signals.subfields.some((x) => ctx.subfields.includes(x) || ctx.aiSubfields.includes(x));

// A student who chose their field ("I know exactly" / "general direction") only gets ECs
// in it, or general programs open to any field. Explorers can get anything.
export const relevant = (item, ctx) =>
  !ctx.tags.focused || !ctx.fields.length || inStudentField(item, ctx) || sharesTopic(item, ctx) || item.signals.general;

export function scoreEc(item, ctx) {
  const { tags, constraints } = ctx;
  const s = item.signals;
  const rank = STAGE_RANK[item.stage] ?? 1;
  let score = 0;

  // The field they chose is the strongest signal, then their subfields.
  if (inStudentField(item, ctx)) score += 6;
  else if (s.general) score += 1;
  else if (ctx.fields.length) score -= 4;
  score += count(s.subfields, (x) => ctx.subfields.includes(x), 2) * 3;
  // Topics confirmed from their writing: a smaller boost than button answers.
  score += count(s.subfields, (x) => ctx.aiSubfields.includes(x), 2) * 1.5;
  if (s.interests.some((i) => tags.aiInterests.includes(i))) score += 1;
  // Side signals: interests from where they like to spend time and their one-month tries.
  score += count(s.interests, (i) => tags.interests.includes(i), 2);

  // The kinds of experience they're excited about, and what they enjoy and want to build.
  score += count(s.types, (t) => ctx.wantedTypes.has(t), 2) * 2.5;
  score += count(tags.motivations, (m) => matches(SATISFYING[m], s), 2) * 1.5;
  score += count(tags.environments, (e) => matches(ENVIRONMENTS[e], s), 2);
  score += count(tags.develops, (d) => s.builds.includes(d), 2);

  if (s.types.includes("competition")) score += COMPETITION_APPETITE[tags.competitionAppetite] || 0;
  if (tags.competitionAppetite === "collab" && item.teamOrIndividual === "team") score += 1;
  if (tags.joinCreate === "join" && (s.types.includes("club") || item.teamOrIndividual === "team")) score += 1;
  if (tags.joinCreate === "create" && (s.types.includes("independent_project") || item.teamOrIndividual === "individual")) score += 1.5;

  // Where they are now.
  if (tags.experienceLevel === "beginner") score += rank <= 1 ? 2 : rank >= 3 ? -2 : 0;
  if ((tags.experienceLevel === "established" || tags.experienceLevel === "substantial") && rank >= 2) score += 1;
  if ((tags.barrier === "no_idea" || tags.barrier === "havent_tried") && rank <= 1) score += 1.5;
  if (tags.barrier === "nothing_at_school" && s.online) score += 1.5;
  if (tags.barrier === "cost" && s.price === 0) score += 2;
  if (tags.deepen === "same_area" && rank >= 2) score += 1;
  if (tags.goal === "expertise" && rank >= 4) score += 1;
  score += PRIORITY[tags.priority]?.(s, rank) || 0;
  if (tags.explorer) score += (rank <= 1 ? 1.5 : 0) + (s.open ? 1 : 0);

  // Practical fit.
  if (constraints.budgetKey === "free" && s.price === 0) score += 1.5;
  if (constraints.online && s.online) score += 0.5;
  return score;
}

// ---- Remix ----
// How well an EC fits a Remix choice, from 0 to 1, using stored facts only. A remix
// leans the picks this way; it never changes the student's limits, which still rule out
// anything past them (an unknown fact scores low here, never as a match).
const HANDS_ON = ["independent_project", "club", "competition", "volunteering", "internship"];
const LEADING = ["leadership_role", "club", "volunteering", "fellowship_scholarship"];
const CREATIVE_FIELDS = ["arts_design", "music_performing", "writing_humanities", "media_communications"];
const priceFit = (s) => {
  if (s.price != null) return s.price === 0 ? 1 : s.price <= 100 ? 0.6 : s.price <= 500 ? 0.3 : 0;
  return [0.8, 0.5, 0.2, 0][s.priceBand] ?? 0.2;
};
const REMIX_FIT = {
  get_ahead: (s, rank) => (rank >= 3 ? 1 : rank === 2 ? 0.5 : 0),
  more_hands_on: (s) => (s.types.some((t) => HANDS_ON.includes(t)) ? 1 : 0),
  more_research: (s) => (s.types.some((t) => ["research", "mentorship"].includes(t)) ? 1 : s.types.includes("publication") ? 0.4 : 0),
  more_leadership: (s) => (s.types.some((t) => LEADING.includes(t)) ? 1 : s.builds.includes("leadership") ? 0.4 : 0),
  more_local: (s, rank, constraints) => {
    const need = travelNeeded(s, constraints.homeState);
    return (need <= 1 ? 0.7 : need <= 2 ? 0.35 : 0) + (s.state && s.state === constraints.homeState ? 0.3 : 0);
  },
  less_expensive: (s) => priceFit(s),
  less_time: (s) => (s.hoursMin == null ? 0.3 : s.hoursMin <= 2 ? 1 : s.hoursMin <= 5 ? 0.5 : 0),
  more_competitive: (s, rank) => Math.min(1, (s.types.includes("competition") ? 0.8 : s.types.includes("fellowship_scholarship") ? 0.4 : 0) + (rank >= 4 ? 0.2 : 0)),
  more_exploratory: (s, rank) => (rank <= 1 ? 0.6 : 0) + (s.open ? 0.2 : 0) + (s.noApplication ? 0.2 : 0),
  more_creative: (s) =>
    Math.min(1, (s.types.some((t) => ["publication", "independent_project"].includes(t)) ? 0.5 : 0) + (s.fields.some((f) => CREATIVE_FIELDS.includes(f)) ? 0.5 : 0) + (s.builds.includes("creativity") ? 0.3 : 0)),
};
export const REMIX_PREFERENCES = Object.keys(REMIX_FIT);
// Above the goal and subfield boosts (up to about 22 together), so a clear remix match
// outranks them and the map visibly changes. Limits, field relevance and the stage window
// for each year still come first.
export const REMIX_WEIGHT = 20;
export const remixFit = (item, preference, constraints) =>
  REMIX_FIT[preference] ? REMIX_FIT[preference](item.signals, STAGE_RANK[item.stage] ?? 1, constraints) : 0;

// Score plus the aid penalty, for ECs that pass the student's limits. Null if it doesn't.
export function rankEc(item, ctx) {
  const limits = checkLimits(item, ctx.constraints);
  if (!limits.ok) return null;
  return { score: scoreEc(item, ctx) - (limits.overWithAid ? AID_PENALTY : 0), overWithAid: limits.overWithAid };
}
