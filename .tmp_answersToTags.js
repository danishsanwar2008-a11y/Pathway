// ---- Tag conversion ----
// Answers may be strings (older saved quizzes) or arrays (current multi-select
// questions). Everything is normalized to arrays first.
const arr = (v) => (Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]);

// Subfield answers → broad interest tags used by the current experience library.
const SUBFIELD_INTERESTS = {
  coding: ["technology"],
  physical_building: ["engineering"],
  design_cad: ["engineering", "arts"],
  robotics: ["engineering", "technology"],
  space_aerospace: ["engineering", "science"],
  electronics: ["engineering", "technology"],
  eng_research: ["engineering", "science"],
  patient_care: ["community", "science"],
  medical_research: ["science"],
  public_health: ["community", "science"],
  neuro_psych: ["science"],
  biotech_genetics: ["science", "technology"],
  sports_medicine: ["science", "community"],
  starting: ["business"],
  selling: ["business", "communication"],
  marketing: ["business", "communication"],
  investing_finance: ["business"],
  leading_team: ["business", "leadership"],
  economics: ["business", "science"],
  debate_speech: ["communication"],
  mock_trial_law: ["communication", "leadership"],
  government_politics: ["leadership", "community"],
  model_un: ["communication", "leadership"],
  advocacy: ["community", "communication"],
  biology: ["science"],
  chemistry: ["science"],
  physics: ["science"],
  earth_environment: ["science", "community"],
  astronomy: ["science"],
  math: ["science"],
  psych_social: ["science", "community"],
  visual_art: ["arts"],
  graphic_digital: ["arts", "technology"],
  music: ["arts"],
  theater_performance: ["arts", "communication"],
  film_photo: ["arts"],
  architecture: ["arts", "engineering"],
  fashion: ["arts", "business"],
  journalism_writing: ["communication"],
  film_video: ["arts", "communication"],
  podcasting: ["communication"],
  social_content: ["communication", "arts"],
  public_speaking: ["communication"],
  marketing_pr: ["communication", "business"],
};
const RESEARCH_SUBFIELDS = ["eng_research", "medical_research", "neuro_psych", "biotech_genetics", "biology", "chemistry", "physics", "astronomy", "math", "psych_social"];

export function answersToTags(answers) {
  const environments = arr(answers.environment);
  const motivations = arr(answers.satisfying);
  const develops = arr(answers.develop);
  const experienceTypes = arr(answers.experience_type);
  const fields = arr(answers.adp_direction).filter((f) => f !== "other");
  const tries = arr(answers.adp_explore_try);
  const subfields = Object.keys(answers)
    .filter((k) => k.startsWith("adp_sub_"))
    .flatMap((k) => arr(answers[k]))
    .filter((v) => v && v !== "not_sure");

  // Learning style is no longer asked; derive a light internal signal from
  // what the student chose (used only for scoring, never shown as a trait).
  let learningStyle = answers.learning_style || "mix";
  if (!answers.learning_style) {
    if (environments.includes("workshop") || experienceTypes.includes("local_hands_on") || motivations.includes("building")) learningStyle = "doing";
    else if (environments.includes("lab") || experienceTypes.includes("research")) learningStyle = "reading";
    else if (experienceTypes.includes("mentorship")) learningStyle = "mentor";
  }

  // Priority is no longer asked; it can come from Remix or from the "held you back" answer.
  const barrierPriority = { no_time: "time", cost: "cost" }[answers.adp_barrier];

  const tags = {
    interests: [],
    explorer: false,
    focused: false,
    grade: parseInt(answers.grade || "9", 10),
    experienceLevel: "beginner",
    environment: environments[0],
    environments,
    learningStyle,
    competitionAppetite: answers.competition,
    leadershipInterest: false,
    communicationInterest: false,
    researchInterest: false,
    creativity: false,
    weeklyHours: answers.weekly_hours,
    budget: answers.budget === "unsure" ? "free" : answers.budget,
    budgetUnsure: answers.budget === "unsure",
    travelPreference: answers.travel,
    onlinePreference: answers.travel === "online" ? true : null,
    skills: [],
    motivation: motivations[0],
    motivations,
    joinCreate: answers.join_create,
    develop: develops[0],
    develops,
    experienceTypes,
    priority: answers.priority || barrierPriority || null,
    goal: answers.high_school_goal || null,
    directionField: fields[0] || (arr(answers.adp_direction).includes("other") ? "other" : null),
    directionFields: fields,
    subfields,
    barrier: answers.adp_barrier || null,
    deepen: answers.adp_deepen || null,
  };

  // Explorer vs Focused
  if (["none", "exploring", "several"].includes(answers.certainty)) tags.explorer = true;
  if (["exact", "general"].includes(answers.certainty)) tags.focused = true;

  // Strongest signals first: chosen fields and subfields, then one-month tries,
  // then environments, motivations and skills to develop.
  const dirMap = {
    engineering_tech: ["engineering", "technology"],
    medicine_health: ["science", "community"],
    business_entrepreneurship: ["business"],
    law_politics: ["communication", "leadership"],
    science_research: ["science"],
    arts_design: ["arts"],
    media_communications: ["communication"],
  };
  fields.forEach((f) => (dirMap[f] || []).forEach((i) => tags.interests.push(i)));
  subfields.forEach((s) => (SUBFIELD_INTERESTS[s] || []).forEach((i) => tags.interests.push(i)));

  const tryMap = {
    building: "engineering",
    coding: "technology",
    speaking: "communication",
    helping: "community",
    researching: "science",
    creating: "arts",
    starting: "business",
  };
  tries.forEach((t) => tryMap[t] && tags.interests.push(tryMap[t]));

  const interestMap = {
    lab: "science",
    workshop: "engineering",
    business: "business",
    community: "community",
    studio: "arts",
    outdoors: "community",
    computer: "technology",
  };
  environments.forEach((e) => interestMap[e] && tags.interests.push(interestMap[e]));

  const satMap = {
    building: "engineering",
    solving: "science",
    helping: "community",
    leading: "leadership",
    creating: "arts",
    understanding: "science",
    winning: "competition",
  };
  motivations.forEach((m) => satMap[m] && tags.interests.push(satMap[m]));

  const devMap = {
    technical: "technology",
    communication: "communication",
    leadership: "leadership",
    problem_solving: "science",
    creativity: "arts",
    confidence: "leadership",
  };
  develops.forEach((d) => devMap[d] && tags.interests.push(devMap[d]));

  // Derived flags
  if (tags.interests.includes("leadership") || develops.includes("leadership") || motivations.includes("leading") || subfields.includes("leading_team")) {
    tags.leadershipInterest = true;
  }
  if (tags.interests.includes("communication") || develops.includes("communication")) {
    tags.communicationInterest = true;
  }
  if (develops.includes("creativity") || motivations.includes("creating") || environments.includes("studio")) {
    tags.creativity = true;
  }
  if (experienceTypes.includes("research") || tags.priority === "research" || tries.includes("researching") || subfields.some((s) => RESEARCH_SUBFIELDS.includes(s))) {
    tags.researchInterest = true;
  }

  // Experience level from current activities
  const realActs = arr(answers.current_activities).filter((a) => a !== "none");
  if (realActs.length === 0) tags.experienceLevel = "beginner";
  else if (realActs.length <= 2) tags.experienceLevel = "some";
  else if (realActs.length <= 4) tags.experienceLevel = "established";
  else tags.experienceLevel = "substantial";

  // Dedupe interests, keep order
  tags.interests = [...new Set(tags.interests)];

  return tags;
}

