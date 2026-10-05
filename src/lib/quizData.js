// Quiz data — 15 core questions + adaptive question definitions.
// Each question has an id, text, type (single|multi), and options.
// Adaptive questions are triggered by conditions on prior answers.

export const CORE_QUESTIONS = [
  {
    id: "grade",
    text: "What grade are you in?",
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
    type: "single",
    options: [
      { value: "exact", label: "I know exactly" },
      { value: "general", label: "I have a general direction" },
      { value: "several", label: "I have several interests" },
      { value: "exploring", label: "I'm exploring" },
      { value: "none", label: "I honestly have no idea" },
    ],
  },
  {
    id: "current_activities",
    text: "What do you already do outside of class?",
    type: "multi",
    maxSelect: 5,
    allowNone: true,
    noneLabel: "Nothing yet",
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
    type: "single",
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
    type: "single",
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
    id: "learning_style",
    text: "How do you prefer to learn?",
    type: "single",
    options: [
      { value: "doing", label: "Doing" },
      { value: "reading", label: "Reading / research" },
      { value: "mentor", label: "Working with a mentor" },
      { value: "team", label: "Working with a team" },
      { value: "mix", label: "A mix" },
    ],
  },
  {
    id: "competition",
    text: "How do you feel about competition?",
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
    type: "single",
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
    type: "single",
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
    id: "priority",
    text: "What should we prioritize when recommending opportunities?",
    type: "single",
    options: [
      { value: "location", label: "Location" },
      { value: "cost", label: "Cost" },
      { value: "time", label: "Time" },
      { value: "hands_on", label: "Hands-on experience" },
      { value: "competition", label: "Competition" },
      { value: "research", label: "Research" },
      { value: "leadership", label: "Leadership" },
      { value: "exploration", label: "Exploration" },
    ],
  },
  {
    id: "travel",
    text: "How far are you willing to travel?",
    type: "single",
    options: [
      { value: "local", label: "Local" },
      { value: "nearby", label: "Nearby" },
      { value: "regional", label: "Regional" },
      { value: "anywhere", label: "Anywhere" },
      { value: "online", label: "Online is fine" },
    ],
  },
  {
    id: "high_school_goal",
    text: "What do you hope high school gives you?",
    type: "single",
    options: [
      { value: "direction", label: "Clear direction" },
      { value: "expertise", label: "Deep expertise" },
      { value: "real_world", label: "Real-world experience" },
      { value: "leadership", label: "Leadership" },
      { value: "meaningful", label: "Meaningful experiences" },
      { value: "combination", label: "A combination" },
    ],
  },
];

// Adaptive questions — shown based on prior answers. Each has a condition function.
export const ADAPTIVE_QUESTIONS = [
  {
    id: "adp_direction",
    text: "Which field is closest to the direction you have in mind?",
    type: "single",
    condition: (a) => ["exact", "general"].includes(a.certainty),
    options: [
      { value: "engineering_tech", label: "Engineering / Technology" },
      { value: "medicine_health", label: "Medicine / Health" },
      { value: "business_entrepreneurship", label: "Business / Entrepreneurship" },
      { value: "law_politics", label: "Law / Public Policy" },
      { value: "science_research", label: "Science / Research" },
      { value: "arts_design", label: "Arts / Design" },
      { value: "media_communications", label: "Media / Communications" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    id: "adp_explore_try",
    text: "What would you be most willing to try for one month just to see if you like it?",
    type: "single",
    condition: (a) => ["none", "exploring", "several"].includes(a.certainty),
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
  {
    id: "adp_engineering_focus",
    text: "Which sounds more interesting to you?",
    type: "single",
    condition: (a) => {
      const engSignal = a.environment === "workshop" || a.environment === "computer" || a.satisfying === "building";
      return engSignal && a.certainty !== "none";
    },
    options: [
      { value: "coding", label: "Coding" },
      { value: "physical_building", label: "Physical building" },
      { value: "design_cad", label: "Design / CAD" },
      { value: "research", label: "Research" },
      { value: "robotics", label: "Robotics" },
      { value: "space_aerospace", label: "Space / aerospace" },
    ],
  },
  {
    id: "adp_business_focus",
    text: "Which sounds more exciting to you?",
    type: "single",
    condition: (a) => {
      const busSignal = a.environment === "business" || a.satisfying === "leading" || a.develop === "leadership";
      return busSignal && a.certainty !== "none";
    },
    options: [
      { value: "starting", label: "Starting something" },
      { value: "selling", label: "Selling something" },
      { value: "marketing", label: "Marketing" },
      { value: "investing", label: "Investing" },
      { value: "leading_team", label: "Leading a team" },
    ],
  },
  {
    id: "adp_deepen",
    text: "What are you already doing that you'd like to go deeper into?",
    type: "single",
    condition: (a) => {
      const acts = a.current_activities || [];
      return acts.length >= 3 && !acts.includes("none");
    },
    options: [
      { value: "same_area", label: "Go deeper in what I'm already doing" },
      { value: "adjacent", label: "Try something adjacent to it" },
      { value: "different", label: "Try something totally different" },
      { value: "unsure", label: "Not sure" },
    ],
  },
];

// Returns the full ordered list of questions to ask, including adaptive ones inserted
// after the relevant core question. Avoids duplicates and respects conditions.
export function buildQuizSequence(answers = {}) {
  const sequence = [];
  for (const q of CORE_QUESTIONS) {
    sequence.push(q);
    // Insert adaptive questions whose condition is met by answers so far
    for (const adp of ADAPTIVE_QUESTIONS) {
      if (adp.condition(answers) && !sequence.some((s) => s.id === adp.id)) {
        sequence.push(adp);
      }
    }
  }
  // Add any adaptive questions not yet inserted (condition met by final answers)
  for (const adp of ADAPTIVE_QUESTIONS) {
    if (adp.condition(answers) && !sequence.some((s) => s.id === adp.id)) {
      sequence.push(adp);
    }
  }
  return sequence;
}