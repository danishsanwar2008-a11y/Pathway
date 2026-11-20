// Goal chips for the "What's a goal you're working toward?" quiz question.
// A goal is something a student can achieve in high school, not a career.
//
// Shape: { id, label, fields[], relatedTags[], typicalYear, earliestYear, ecSlug? }
//   fields: FIELD_SUBFIELDS keys this goal is offered under. Empty = every field.
//   relatedTags: quiz vocabulary (subfields, experience types, skills) the engine
//     can use to plan backward from the goal.
//   typicalYear: the grade most students reach this goal. Sets default placement.
//   earliestYear: the earliest a strong, ambitious student could realistically
//     reach it. "Get me ahead" moves toward this.
//   ecSlug: the database EC this goal is, when it's a real program. That EC is never
//     also placed as a separate item, and the goal card links to its page.
//
// Both years are soft planning hints: never a limit on earlier or later placement,
// and not verified facts about any program, so never shown to students as facts.

export const GOALS = [
  {
    id: "regeneron_isef",
    ecSlug: "regeneron-isef",
    label: "Qualify for Regeneron ISEF",
    fields: ["science_research", "engineering_tech", "medicine_health"],
    relatedTags: ["research", "competition", "eng_research", "medical_research", "biotech_genetics", "biology", "chemistry", "physics"],
    typicalYear: 11,
    earliestYear: 9,
  },
  {
    id: "research_paper",
    label: "Write and publish a research paper",
    fields: ["science_research", "medicine_health", "engineering_tech"],
    relatedTags: ["research", "mentorship", "eng_research", "medical_research", "neuro_psych", "psych_social"],
    typicalYear: 11,
    earliestYear: 10,
  },
  {
    id: "aime",
    label: "Qualify for AIME",
    fields: ["science_research", "engineering_tech"],
    relatedTags: ["competition", "math", "problem_solving"],
    typicalYear: 11,
    earliestYear: 9,
  },
  {
    id: "american_rocketry_challenge",
    ecSlug: "american-rocketry-challenge",
    label: "Compete in the American Rocketry Challenge",
    fields: ["engineering_tech"],
    relatedTags: ["competition", "space_aerospace", "physical_building", "design_cad"],
    typicalYear: 10,
    earliestYear: 9,
  },
  {
    id: "robotics_state",
    label: "Win a robotics competition at state level",
    fields: ["engineering_tech"],
    relatedTags: ["competition", "robotics", "electronics", "coding"],
    typicalYear: 11,
    earliestYear: 10,
  },
  {
    id: "first_sale",
    label: "Start a business that makes its first sale",
    fields: ["business_entrepreneurship"],
    relatedTags: ["independent_project", "starting", "selling", "marketing"],
    typicalYear: 10,
    earliestYear: 9,
  },
  {
    id: "publish_writing",
    label: "Publish my writing",
    fields: ["media_communications", "arts_design", "law_politics"],
    relatedTags: ["independent_project", "journalism_writing", "communication"],
    typicalYear: 10,
    earliestYear: 9,
  },
  {
    id: "debate_state",
    label: "Place at a state debate or mock trial tournament",
    fields: ["law_politics", "media_communications"],
    relatedTags: ["competition", "debate_speech", "mock_trial_law", "public_speaking"],
    typicalYear: 11,
    earliestYear: 10,
  },
  {
    id: "show_work",
    label: "Show my work in a public exhibition or festival",
    fields: ["arts_design", "media_communications"],
    relatedTags: ["independent_project", "visual_art", "film_photo", "film_video", "music", "creativity"],
    typicalYear: 10,
    earliestYear: 9,
  },
  {
    id: "community_health_project",
    label: "Run a health project in my community",
    fields: ["medicine_health"],
    relatedTags: ["local_hands_on", "public_health", "patient_care", "leadership"],
    typicalYear: 11,
    earliestYear: 10,
  },
  // Offered for every field.
  {
    id: "selective_summer",
    label: "Get into a selective summer program",
    fields: [],
    relatedTags: ["summer_program"],
    typicalYear: 11,
    earliestYear: 10,
  },
  {
    id: "club_to_competition",
    label: "Lead a club to a state or national competition",
    fields: [],
    relatedTags: ["competition", "leadership", "leading_team"],
    typicalYear: 12,
    earliestYear: 11,
  },
  {
    id: "launch_project",
    label: "Build and launch my own project",
    fields: [],
    relatedTags: ["independent_project", "starting"],
    typicalYear: 11,
    earliestYear: 9,
  },
];

// Explorers don't pick a field; their "try for one month" answers map to fields.
const TRY_FIELDS = {
  building: ["engineering_tech"],
  coding: ["engineering_tech"],
  speaking: ["law_politics", "media_communications"],
  helping: ["medicine_health"],
  researching: ["science_research"],
  creating: ["arts_design"],
  starting: ["business_entrepreneurship"],
};

const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

export function studentFields(answers = {}) {
  const picked = toArray(answers.adp_direction).filter((f) => f !== "other");
  if (picked.length) return picked;
  return [...new Set(toArray(answers.adp_explore_try).flatMap((t) => TRY_FIELDS[t] || []))];
}

// Goals for these fields, with the every-field goals after them. A student who
// only picked "Something else" has no known field, so they see the every-field
// goals and the text box.
export function goalsForFields(fields = []) {
  const forField = GOALS.filter((g) => g.fields.some((f) => fields.includes(f)));
  const forEveryone = GOALS.filter((g) => g.fields.length === 0);
  return [...forField, ...forEveryone];
}

export const goalById = (id) => GOALS.find((g) => g.id === id) || null;
