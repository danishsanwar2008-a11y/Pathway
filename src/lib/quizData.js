// Quiz data — core questions + adaptive (branching) question definitions.
// Multiple choice drives every branch. Free-text answers are optional, never
// decide the path, and are hidden for under-13 users (guest mode).
//
// Question shape:
//   id, text, type: "single" | "multi" | "text"
//   maxSelect (multi), allowNone/noneLabel (multi), exclusive: [values] (multi)
//   hint: subtitle under the question
//   followupText: { id, label, placeholder, maxLength, showWhen?(value) } — optional text box under the options
//   location: true — shows ZIP (13+) or state (under 13) under the options
//   skipIf(ctx): core question is skipped when true (ctx = { under13 })
//   condition(answers, ctx): adaptive question is inserted when true
//   optionsFor(answers): the options to show when they depend on earlier answers
//     (`options` stays the full list so label lookups always work)
//   textAnswers: true — the followupText box alone is a valid answer (13+)

import { GOALS, goalsForFields, studentFields } from "../data/goals.js";

export const NOT_SURE = { value: "not_sure", label: "Not sure yet" };

// Open-text answers and ZIP. Never kept for under-13 guest mode.
export const UNDER13_REMOVED_ANSWERS = [
  "hs_vision",
  "adp_direction_other",
  "adp_deepen_text",
  "certainty_text",
  "goal_text",
  "zip",
  "activity_names",
  "ai_tags",
];

const goalOption = (g) => ({ value: g.id, label: g.label });

// Subfields for each field the student can pick. Values become tags shared
// with the Explore filters and (later) the EC database.
export const FIELD_SUBFIELDS = {
  engineering_tech: {
    label: "Engineering / Technology",
    options: [
      { value: "coding", label: "Coding / software" },
      { value: "physical_building", label: "Physical building" },
      { value: "design_cad", label: "Design / CAD" },
      { value: "robotics", label: "Robotics" },
      { value: "space_aerospace", label: "Space / aerospace" },
      { value: "electronics", label: "Electronics" },
      { value: "eng_research", label: "Research" },
    ],
  },
  medicine_health: {
    label: "Medicine / Health",
    options: [
      { value: "patient_care", label: "Patient care" },
      { value: "medical_research", label: "Medical research" },
      { value: "public_health", label: "Public health" },
      { value: "neuro_psych", label: "Neuroscience / psychology" },
      { value: "biotech_genetics", label: "Biotech / genetics" },
      { value: "sports_medicine", label: "Sports medicine" },
    ],
  },
  business_entrepreneurship: {
    label: "Business / Entrepreneurship",
    options: [
      { value: "starting", label: "Starting something" },
      { value: "selling", label: "Selling" },
      { value: "marketing", label: "Marketing" },
      { value: "investing_finance", label: "Investing / finance" },
      { value: "leading_team", label: "Leading a team" },
      { value: "economics", label: "Economics" },
    ],
  },
  law_politics: {
    label: "Law / Public Policy",
    options: [
      { value: "debate_speech", label: "Debate / speech" },
      { value: "mock_trial_law", label: "Mock trial / law" },
      { value: "government_politics", label: "Government / politics" },
      { value: "model_un", label: "Model UN / international" },
      { value: "advocacy", label: "Advocacy" },
    ],
  },
  science_research: {
    label: "Science / Research",
    options: [
      { value: "biology", label: "Biology" },
      { value: "chemistry", label: "Chemistry" },
      { value: "physics", label: "Physics" },
      { value: "earth_environment", label: "Earth / environment" },
      { value: "astronomy", label: "Astronomy" },
      { value: "math", label: "Math" },
      { value: "psych_social", label: "Psychology / social science" },
    ],
  },
  arts_design: {
    label: "Arts / Design",
    options: [
      { value: "visual_art", label: "Visual art" },
      { value: "graphic_digital", label: "Graphic / digital design" },
      { value: "music", label: "Music" },
      { value: "theater_performance", label: "Theater / performance" },
      { value: "film_photo", label: "Film / photography" },
      { value: "architecture", label: "Architecture" },
      { value: "fashion", label: "Fashion" },
    ],
  },
  media_communications: {
    label: "Media / Communications",
    options: [
      { value: "journalism_writing", label: "Journalism / writing" },
      { value: "film_video", label: "Film / video" },
      { value: "podcasting", label: "Podcasting" },
      { value: "social_content", label: "Social media / content" },
      { value: "public_speaking", label: "Public speaking" },
      { value: "marketing_pr", label: "Marketing / PR" },
    ],
  },
};

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS",
  "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC",
  "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

export const CORE_QUESTIONS = [
  {
    id: "grade",
    text: "What grade are you in?",
    hint: "There's no wrong answer.",
    type: "single",
    options: [
      { value: "8", label: "8th or younger" },
      { value: "9", label: "9th" },
      { value: "10", label: "10th" },
      { value: "11", label: "11th" },
      { value: "12", label: "12th" },
    ],
  },
  {
    id: "certainty",
    text: "How certain are you about what you want to pursue after high school?",
    hint: "You don't need to know yet.",
    type: "single",
    options: [
      { value: "exact", label: "I know exactly" },
      { value: "general", label: "I have a general direction" },
      { value: "several", label: "I have several interests" },
      { value: "exploring", label: "I'm exploring" },
      { value: "none", label: "I honestly have no idea" },
    ],
    followupText: {
      id: "certainty_text",
      label: "Anything to add? What have you tried, and what do you like so far?",
      placeholder: "e.g. I tried a coding class and liked building things more than the math…",
      maxLength: 600,
    },
  },
  {
    id: "current_activities",
    text: "What do you already do outside of class?",
    type: "multi",
    maxSelect: 5,
    allowNone: true,
    noneLabel: "Nothing yet",
    // Optional: name each selected activity (13+). Feeds "What you're already doing" on the roadmap.
    activityNames: true,
    options: [
      { value: "sports", label: "Sports" },
      { value: "clubs", label: "Clubs" },
      { value: "volunteering", label: "Volunteering" },
      { value: "research", label: "Research" },
      { value: "work", label: "Work" },
      { value: "arts", label: "Arts / music" },
      { value: "projects", label: "Projects" },
      { value: "competitions", label: "Competitions" },
      { value: "leadership", label: "Leadership" },
    ],
  },
  {
    id: "satisfying",
    text: "What sounds most satisfying to you?",
    type: "multi",
    maxSelect: 3,
    options: [
      { value: "building", label: "Building something" },
      { value: "solving", label: "Solving something difficult" },
      { value: "helping", label: "Helping people" },
      { value: "leading", label: "Leading people" },
      { value: "creating", label: "Creating something" },
      { value: "understanding", label: "Understanding something deeply" },
      { value: "winning", label: "Winning / achieving" },
    ],
  },
  {
    id: "environment",
    text: "Where would you most enjoy spending your time?",
    type: "multi",
    maxSelect: 2,
    options: [
      { value: "lab", label: "Laboratory / research" },
      { value: "workshop", label: "Workshop / building" },
      { value: "business", label: "Business / startup" },
      { value: "community", label: "Community / people" },
      { value: "studio", label: "Studio / creative" },
      { value: "outdoors", label: "Outdoors / field work" },
      { value: "computer", label: "Computer / technology" },
    ],
  },
  {
    id: "competition",
    text: "How do you feel about competition?",
    hint: "Be honest — this helps us build a better path.",
    type: "single",
    options: [
      { value: "love", label: "I love it" },
      { value: "like", label: "I like it" },
      { value: "neutral", label: "Neutral" },
      { value: "collab", label: "Prefer collaboration" },
      { value: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "join_create",
    text: "Would you rather join something established or create something of your own?",
    hint: "There's no wrong answer.",
    type: "single",
    options: [
      { value: "join", label: "Join" },
      { value: "create", label: "Create" },
      { value: "either", label: "Either" },
      { value: "unsure", label: "Not sure" },
    ],
  },
  {
    id: "develop",
    text: "What do you most want to develop?",
    type: "multi",
    maxSelect: 4,
    options: [
      { value: "technical", label: "Technical ability" },
      { value: "communication", label: "Communication" },
      { value: "leadership", label: "Leadership" },
      { value: "problem_solving", label: "Problem solving" },
      { value: "creativity", label: "Creativity" },
      { value: "confidence", label: "Confidence" },
    ],
  },
  {
    id: "experience_type",
    text: "What kind of experience sounds most exciting?",
    type: "multi",
    maxSelect: 2,
    options: [
      { value: "local_hands_on", label: "Local hands-on opportunity" },
      { value: "internship", label: "Internship" },
      { value: "research", label: "Research" },
      { value: "competition", label: "Competition" },
      { value: "summer_program", label: "Selective summer program" },
      { value: "independent_project", label: "Independent project" },
      { value: "mentorship", label: "Mentorship" },
    ],
  },
  {
    id: "weekly_hours",
    text: "How much time can you realistically commit each week?",
    hint: "Be realistic — you can change this later.",
    type: "single",
    options: [
      { value: "1-2", label: "1–2 hours" },
      { value: "3-5", label: "3–5 hours" },
      { value: "6-10", label: "6–10 hours" },
      { value: "10+", label: "10+ hours" },
    ],
  },
  {
    id: "budget",
    text: "How much could you realistically spend on a single opportunity?",
    hint: "You can change this later.",
    type: "single",
    options: [
      { value: "free", label: "Free only" },
      { value: "low", label: "Up to $100" },
      { value: "moderate", label: "Up to $500" },
      { value: "high", label: "Up to $2,000" },
      { value: "unlimited", label: "Cost isn't a big factor" },
      { value: "unsure", label: "Not sure — I'd need to ask a parent" },
    ],
  },
  {
    id: "travel",
    text: "How far are you willing to travel?",
    hint: "We use this to find realistic local options.",
    type: "single",
    location: true,
    options: [
      { value: "local", label: "Local" },
      { value: "nearby", label: "Nearby" },
      { value: "regional", label: "Regional" },
      { value: "anywhere", label: "Anywhere" },
      { value: "online", label: "Online is fine" },
    ],
  },
  {
    // Which programs to show, not the student's gender. Stays on the device. Skipping
    // means only programs open to everyone (founder, Nov 20, 2026).
    id: "programs_for",
    text: "Some programs are only for girls or only for boys. Should your roadmap include them?",
    hint: "Optional. This only changes which programs we show, and stays on your device.",
    type: "single",
    optional: true,
    options: [
      { value: "girls", label: "Programs for girls" },
      { value: "boys", label: "Programs for boys" },
      { value: "open", label: "Only programs open to everyone" },
    ],
  },
  {
    // Which programs to show, not a health record. Stays on the device. Skipping means
    // only programs open to everyone (founder, Dec 8, 2026).
    id: "programs_disability",
    text: "Some programs are only for students with a disability, such as adaptive sports. Should your roadmap include them?",
    hint: "Optional. This only changes which programs we show, and stays on your device.",
    type: "single",
    optional: true,
    options: [
      { value: "include", label: "Include them" },
      { value: "open", label: "Only programs open to everyone" },
    ],
  },
  {
    id: "hs_goal",
    text: "What's a goal you're working toward in high school?",
    hint: "Pick something you can actually achieve, like a competition, a paper, or a project. Not a dream job.",
    type: "multi",
    maxSelect: 2,
    exclusive: [NOT_SURE.value],
    options: [...GOALS.map(goalOption), NOT_SURE],
    optionsFor: (a) => [...goalsForFields(studentFields(a)).map(goalOption), NOT_SURE],
    textAnswers: true,
    followupText: {
      id: "goal_text",
      label: "Or describe your own goal",
      placeholder: "e.g. Get my app to 100 users",
      maxLength: 200,
    },
  },
  {
    id: "hs_vision",
    text: "If high school went perfectly, what would you have built, done, or become known for?",
    hint: "Optional — dream big. Skip it if you're not sure.",
    type: "text",
    placeholder: "e.g. I'd have built a rocket that actually flew, or started a tutoring program at my school…",
    maxLength: 1000,
    skipIf: (ctx) => !!ctx?.under13,
  },
];

const FOCUSED = ["exact", "general"];
const EXPLORING = ["none", "exploring", "several"];
const realActivities = (a) => (a.current_activities || []).filter((v) => v !== "none");

// Adaptive questions — inserted right after the question whose answer triggers them.
export const ADAPTIVE_QUESTIONS = [
  {
    id: "adp_direction",
    text: "Which field is closest to the direction you have in mind?",
    hint: "Be honest — this helps us build a better path.",
    type: "multi",
    maxSelect: 2,
    condition: (a) => FOCUSED.includes(a.certainty),
    options: [
      ...Object.entries(FIELD_SUBFIELDS).map(([value, f]) => ({ value, label: f.label })),
      { value: "other", label: "Something else" },
    ],
    followupText: {
      id: "adp_direction_other",
      label: "What field?",
      placeholder: "e.g. Agriculture, architecture, sports science…",
      maxLength: 120,
      showWhen: (v) => Array.isArray(v) && v.includes("other"),
    },
  },
  {
    id: "adp_explore_try",
    text: "What would you be most willing to try for one month just to see if you like it?",
    hint: "Be honest — this helps us build a better path.",
    type: "multi",
    maxSelect: 2,
    condition: (a) => EXPLORING.includes(a.certainty),
    options: [
      { value: "building", label: "Building something with my hands" },
      { value: "coding", label: "Coding something small" },
      { value: "speaking", label: "Speaking or debating" },
      { value: "helping", label: "Helping in my community" },
      { value: "researching", label: "Researching a question" },
      { value: "creating", label: "Making art or music" },
      { value: "starting", label: "Starting something small" },
    ],
  },
  // One subfield question per chosen field (up to 2).
  ...Object.entries(FIELD_SUBFIELDS).map(([field, f]) => ({
    id: `adp_sub_${field}`,
    field,
    text: `Within ${f.label}, what pulls you in most?`,
    hint: "Pick up to 2.",
    type: "multi",
    maxSelect: 2,
    exclusive: [NOT_SURE.value],
    condition: (a) => FOCUSED.includes(a.certainty) && Array.isArray(a.adp_direction) && a.adp_direction.includes(field),
    options: [...f.options, NOT_SURE],
  })),
  {
    id: "adp_barrier",
    text: "What's held you back so far?",
    hint: "No judgment — this shapes your first step.",
    type: "single",
    condition: (a) => Array.isArray(a.current_activities) && realActivities(a).length <= 2,
    options: [
      { value: "no_idea", label: "I didn't know where to start" },
      { value: "no_time", label: "Not enough time" },
      { value: "nothing_at_school", label: "Nothing at my school interests me" },
      { value: "cost", label: "Cost" },
      { value: "havent_tried", label: "I just haven't tried yet" },
    ],
  },
  {
    id: "adp_deepen",
    text: "What do you want to do with what you're already doing?",
    hint: "There's no wrong answer.",
    type: "single",
    condition: (a) => realActivities(a).length >= 3,
    options: [
      { value: "same_area", label: "Go deeper in it" },
      { value: "adjacent", label: "Try something related" },
      { value: "different", label: "Try something totally different" },
      { value: "unsure", label: "Not sure" },
    ],
    followupText: {
      id: "adp_deepen_text",
      label: "Tell us about the activity you care most about (optional)",
      placeholder: "What is it, what do you do there, what do you like about it?",
      maxLength: 600,
    },
  },
];

export const ALL_QUESTIONS = [...CORE_QUESTIONS, ...ADAPTIVE_QUESTIONS];

export function isCoreSkipped(q, ctx) {
  return typeof q.skipIf === "function" && q.skipIf(ctx);
}

export function activeCoreQuestions(ctx) {
  return CORE_QUESTIONS.filter((q) => !isCoreSkipped(q, ctx));
}

// Can the student continue past this question?
export function isAnswered(q, answers, ctx = {}) {
  if (q.type === "text" || q.optional) return true;
  const v = answers[q.id];
  if (v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)) return true;
  return !!q.textAnswers && !ctx.under13 && !!answers[q.followupText?.id]?.trim();
}

// Label lookup for any question/value (used by the profile and explanations).
export function optionLabel(questionId, value) {
  const q = ALL_QUESTIONS.find((x) => x.id === questionId);
  const opt = q?.options?.find((o) => o.value === value);
  if (opt) return opt.label;
  if (value === "none") return "Nothing yet";
  return value;
}

export function subfieldLabel(value) {
  for (const f of Object.values(FIELD_SUBFIELDS)) {
    const opt = f.options.find((o) => o.value === value);
    if (opt) return opt.label;
  }
  return value;
}
