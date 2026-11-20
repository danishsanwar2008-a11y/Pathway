// Turns a database EC into the item the roadmap engine scores. Everything here comes
// from stored columns (fields, subfields, experience types, stage, cost, grades,
// location). The extra tags it works out (interests, lane, what it builds) are used
// for scoring only and never shown to students as facts about a program.
import { opportunityToExperience } from "./opportunityCard";

// The quiz offers 7 fields; the database has 6 more. These count as the nearest quiz field.
export const QUIZ_FIELDS_FOR = {
  engineering_tech: ["engineering_tech"],
  medicine_health: ["medicine_health"],
  business_entrepreneurship: ["business_entrepreneurship"],
  law_politics: ["law_politics"],
  science_research: ["science_research"],
  arts_design: ["arts_design"],
  media_communications: ["media_communications"],
  cs_data: ["engineering_tech"],
  music_performing: ["arts_design"],
  writing_humanities: ["media_communications"],
  sports_wellness: ["medicine_health"],
  community_impact: [],
  general_exploration: [],
};

// Quiz subfields and the database subfields that mean the same kind of thing.
export const SUBFIELD_ALIASES = {
  coding: ["coding", "app_web_dev", "ai_ml", "cybersecurity", "data_science", "game_design"],
  music: ["music", "music_perf"],
  theater_performance: ["theater_performance", "theater", "dance"],
  journalism_writing: ["journalism_writing", "creative_writing"],
  government_politics: ["government_politics", "civic_engagement"],
  advocacy: ["advocacy", "civic_engagement"],
  earth_environment: ["earth_environment", "environment_sustainability"],
  sports_medicine: ["sports_medicine", "sports_science"],
  public_speaking: ["public_speaking", "debate_speech"],
};
export const expandSubfields = (subfields = []) => [...new Set(subfields.flatMap((s) => SUBFIELD_ALIASES[s] || [s]))];

// Broad interests the quiz's side questions point to (where they like to spend time,
// what feels satisfying, their one-month tries).
const FIELD_INTERESTS = {
  engineering_tech: ["engineering", "technology"],
  cs_data: ["technology"],
  medicine_health: ["science", "community"],
  business_entrepreneurship: ["business"],
  law_politics: ["communication", "leadership"],
  science_research: ["science"],
  arts_design: ["arts"],
  music_performing: ["arts"],
  media_communications: ["communication"],
  writing_humanities: ["communication"],
  community_impact: ["community", "leadership"],
  sports_wellness: ["community"],
  general_exploration: [],
};

// What each kind of experience builds, in the quiz's "What do you want to develop?" words.
const TYPE_BUILDS = {
  research: ["research", "problem_solving"],
  competition: ["problem_solving", "confidence"],
  leadership_role: ["leadership", "communication"],
  club: ["leadership", "communication"],
  volunteering: ["leadership"],
  publication: ["communication", "creativity"],
  independent_project: ["creativity", "technical"],
  internship: ["technical"],
  mentorship: ["research"],
  fellowship_scholarship: ["leadership"],
  summer_program: [],
};
const FIELD_BUILDS = {
  engineering_tech: ["technical", "problem_solving"],
  cs_data: ["technical", "problem_solving"],
  science_research: ["research", "problem_solving"],
  medicine_health: ["research"],
  arts_design: ["creativity"],
  music_performing: ["creativity", "confidence"],
  media_communications: ["communication", "creativity"],
  writing_humanities: ["communication", "creativity"],
  law_politics: ["communication", "leadership"],
  business_entrepreneurship: ["leadership", "problem_solving"],
  community_impact: ["leadership"],
};

// Which lane an EC sits in on the map: build, research, lead or explore.
function laneFor(o) {
  const types = o.experience_types || [];
  if (o.stage === "EXPLORE") return "explore";
  if (types.includes("research") || types.includes("mentorship")) return "research";
  if (["leadership_role", "club", "volunteering", "fellowship_scholarship"].some((t) => types.includes(t))) return "lead";
  return "build";
}

const BAND_RANK = { free: 0, low: 1, moderate: 2, high: 3 };

export function opportunityToEngineItem(o) {
  const fields = o.fields || [];
  const types = o.experience_types || [];
  const quizFields = [...new Set(fields.flatMap((f) => QUIZ_FIELDS_FOR[f] || []))];
  const interests = [...new Set(fields.flatMap((f) => FIELD_INTERESTS[f] || []))];
  const builds = [...new Set([...types.flatMap((t) => TYPE_BUILDS[t] || []), ...fields.flatMap((f) => FIELD_BUILDS[f] || [])])];
  const verifiedPrice = o.cost_verified && o.cost != null ? Number(o.cost) : null;
  return {
    ...opportunityToExperience(o),
    kind: "ec",
    lane: laneFor(o),
    category: interests[0] || "general",
    firstSteps: o.first_steps || [],
    deadline: o.deadline || null,
    // Internal scoring signals, never shown.
    signals: {
      fields,
      quizFields,
      subfields: o.subfields || [],
      types,
      interests,
      builds,
      general: fields.includes("general_exploration"),
      open: o.selectivity === "open",
      noApplication: o.application_required === false,
      online: o.format === "online" || o.online_available === true,
      inPerson: o.format === "in_person",
      state: o.state || null,
      travel: o.travel_required || null,
      price: verifiedPrice,
      priceBand: BAND_RANK[o.cost_type] ?? null,
      aid: o.financial_aid === true,
      minGrade: o.minimum_grade ?? null,
      maxGrade: o.maximum_grade ?? null,
      hoursMin: o.weekly_hours_min ?? null,
      eligibility: o.eligibility || [],
    },
  };
}
