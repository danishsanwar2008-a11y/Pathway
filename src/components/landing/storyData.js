// Deterministic data for the ScrollStory scenes (identical every load).

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LABELS = [
  "Robotics", "Research", "Internship", "Debate", "Volunteering", "Business",
  "Competition", "Leadership", "Coding", "Music", "Art", "Writing",
  "Sports", "Model UN", "Hackathon", "Tutoring", "Science Olympiad", "Film",
  "Startup", "Lab Assistant", "Math Circle", "Journalism", "Theater", "Mentorship",
];

export const CARD_W = 160;
export const CARD_H = 64;
export const GRID_CX = 1000;
export const GRID_CY = 1150;
export const GRID_LEFT = GRID_CX - 580; // 6*160 + 5*40 = 1160 wide
export const GRID_TOP = GRID_CY - 182; // 4*64 + 3*36 = 364 tall
export const LANE_SPACING = 260;
export const LANE_ROW_SPACING = 140;

const rand = mulberry32(20261012);
const randVals = LABELS.map(() => rand());
// exactly 6 back-row cards get blur (the cap for blurred elements at once)
export const BACK_BLUR = new Set(
  LABELS.map((_, i) => i)
    .sort((a, b) => randVals[b] - randVals[a])
    .slice(0, 6)
);

const DRIFTS = LABELS.map(() => ({ x: (rand() - 0.5) * 240, y: (rand() - 0.5) * 240, rot: (rand() - 0.5) * 24 }));

// 12 cards on mobile (<768px, no blur), all 24 on desktop; grid height adapts.
export function cardsFor(mobile) {
  const n = mobile ? 12 : 24;
  const rows = Math.ceil(n / 6);
  const top = GRID_CY - (rows * 100 - 36) / 2;
  return LABELS.slice(0, n).map((label, i) => ({
    i,
    label,
    grid: { x: GRID_LEFT + (i % 6) * 200 + CARD_W / 2, y: top + Math.floor(i / 6) * 100 + CARD_H / 2 },
    drift: DRIFTS[i],
    lane:
      i < 9
        ? { x: GRID_CX + ((i % 3) - 1) * LANE_SPACING, y: GRID_CY + (Math.floor(i / 3) - 1) * LANE_ROW_SPACING }
        : null,
    back: !mobile && BACK_BLUR.has(i),
  }));
}

export const CUES = [
  { text: "Your future doesn't start with a major.", range: [0, 0.07], dark: false },
  { text: "It starts with what you choose to explore.", range: [0.07, 0.15], dark: false },
  { text: "Thousands of extracurriculars exist.", range: [0.15, 0.28], dark: false },
  { text: "More options don't mean better direction.", range: [0.28, 0.4], dark: false },
  { text: "You don't need 200 extracurriculars.", range: [0.4, 0.45], dark: false },
  { text: "You need the right ones.", range: [0.45, 0.5], dark: false },
  { text: "In the right order.", range: [0.5, 0.55], dark: false },
  { text: "For you.", range: [0.55, 0.61], dark: false },
  { text: "That's what Pathway builds.", range: [0.62, 0.795], dark: true },
  { text: "What's your background?", range: [0.8, 0.83], dark: true },
  { text: "What do you enjoy doing?", range: [0.83, 0.86], dark: true },
  { text: "How much time can you really give?", range: [0.86, 0.89], dark: true },
  { text: "What do you want to explore?", range: [0.89, 0.915], dark: true },
  { text: "Your path is taking shape.", range: [0.915, 0.928], dark: true },
  { text: "Ready to build your path?", range: [0.945, 1.01], dark: false },
];

// Illustrative sample opportunity details for the card modal (scenes 2-3).
export const SAMPLES = {
  Robotics: {
    what: "Design, build, and program robots with a team, then compete at local events.",
    time: "3-5 hrs/week during build season",
    start: ["Find your school's robotics club or a nearby FIRST team", "Sit in on one build session before committing"],
    stage: "FOUNDATION",
  },
  Research: {
    what: "Assist with or run a small research project under a mentor's guidance.",
    time: "2-4 hrs/week",
    start: ["Email one professor or grad student about openings", "Read two recent papers in a topic you enjoy"],
    stage: "DEVELOPMENT",
  },
  Internship: {
    what: "Part-time work or shadowing at an organization in a field you're curious about.",
    time: "5-10 hrs/week",
    start: ["List three local organizations you'd want to learn from", "Ask a teacher or family friend for one introduction"],
    stage: "REAL_WORLD",
  },
  Debate: {
    what: "Structured argument practice through a school or league debate team.",
    time: "2-4 hrs/week",
    start: ["Attend one tournament as an observer", "Practice a two-minute speech on a topic you know"],
    stage: "FOUNDATION",
  },
  Volunteering: {
    what: "Regular service with a local organization whose mission you care about.",
    time: "1-3 hrs/week",
    start: ["Pick one cause and one organization, then go deep", "Sign up for a recurring weekly shift"],
    stage: "EXPLORE",
  },
  Business: {
    what: "Starting or joining a small venture, like a shop, service, or student enterprise.",
    time: "3-6 hrs/week",
    start: ["Write a one-page plan for a tiny first version", "Make your first sale or find your first user"],
    stage: "DEVELOPMENT",
  },
  Competition: {
    what: "Academic or technical contests: olympiads, hackathons, case competitions.",
    time: "2-6 hrs/week",
    start: ["Choose one contest and look up past problems", "Form or join a two-person prep team"],
    stage: "FOUNDATION",
  },
  Leadership: {
    what: "Running a club, organizing an event, or leading a team effort.",
    time: "2-5 hrs/week",
    start: ["Volunteer to organize one small event", "Recruit two peers to help you run it"],
    stage: "DEVELOPMENT",
  },
  Coding: {
    what: "Building small software projects and learning to program seriously.",
    time: "3-6 hrs/week",
    start: ["Start one tiny project you actually want to exist", "Ship it, even if it's rough"],
    stage: "FOUNDATION",
  },
  Music: {
    what: "Instrumental or vocal practice, ensembles, and performances.",
    time: "2-4 hrs/week",
    start: ["Join a school or community ensemble", "Prepare one piece for a casual performance"],
    stage: "EXPLORE",
  },
  Art: {
    what: "Studio practice in drawing, painting, design, or digital media.",
    time: "2-5 hrs/week",
    start: ["Set aside two fixed studio hours each week", "Finish one small piece and share it"],
    stage: "EXPLORE",
  },
  Writing: {
    what: "Essays, fiction, or journalism published through a school or literary magazine.",
    time: "2-4 hrs/week",
    start: ["Submit one piece to the school magazine", "Start a short weekly writing habit"],
    stage: "FOUNDATION",
  },
  Sports: {
    what: "Team or individual athletics at school, club, or community level.",
    time: "5-10 hrs/week",
    start: ["Attend one open tryout or practice", "Talk to the coach about season commitments"],
    stage: "EXPLORE",
  },
  "Model UN": {
    what: "Simulated diplomacy: researching positions, debating, and drafting resolutions.",
    time: "2-4 hrs/week",
    start: ["Attend the next club meeting as a guest", "Prepare one country position paper"],
    stage: "FOUNDATION",
  },
  Hackathon: {
    what: "Weekend build events where teams prototype a project in 24-48 hours.",
    time: "One weekend per event",
    start: ["Find one beginner-friendly local hackathon", "Register with one friend as a team"],
    stage: "DEVELOPMENT",
  },
  Tutoring: {
    what: "Helping younger students master a subject you know well.",
    time: "1-3 hrs/week",
    start: ["Offer free sessions in your strongest subject", "Set a fixed weekly time with one student"],
    stage: "DEVELOPMENT",
  },
  "Science Olympiad": {
    what: "Team-based science events spanning building, labs, and written exams.",
    time: "3-5 hrs/week",
    start: ["Join the school team or start one", "Pick two events and study past tests"],
    stage: "FOUNDATION",
  },
  Film: {
    what: "Writing, shooting, and editing short videos or films.",
    time: "2-5 hrs/week",
    start: ["Shoot a 60-second short on your phone", "Enter one student film contest"],
    stage: "EXPLORE",
  },
  Startup: {
    what: "Founding or joining an early venture with real users or customers.",
    time: "5-10 hrs/week",
    start: ["Identify one real problem people around you have", "Build the smallest possible solution this month"],
    stage: "REAL_WORLD",
  },
  "Lab Assistant": {
    what: "Supporting hands-on work in a school or university lab setting.",
    time: "3-6 hrs/week",
    start: ["Ask your science teacher about lab openings", "Commit to one consistent weekly block"],
    stage: "DEVELOPMENT",
  },
  "Math Circle": {
    what: "Weekly problem-solving sessions beyond the standard curriculum.",
    time: "1-3 hrs/week",
    start: ["Find the nearest math circle or start a lunch group", "Work one problem set per week"],
    stage: "FOUNDATION",
  },
  Journalism: {
    what: "Reporting and editing for a school or local news outlet.",
    time: "2-4 hrs/week",
    start: ["Pitch one story to the school paper", "Interview one person this week"],
    stage: "FOUNDATION",
  },
  Theater: {
    what: "Acting, stagecraft, or directing in school and community productions.",
    time: "4-8 hrs/week near shows",
    start: ["Audition or join the stage crew", "Attend one full rehearsal"],
    stage: "EXPLORE",
  },
  Mentorship: {
    what: "A regular relationship with an older student or professional in a field you like.",
    time: "1-2 hrs/week",
    start: ["Ask one adult in a field you like for a monthly chat", "Bring three questions to each meeting"],
    stage: "EXPLORE",
  },
};

// ---- Example roadmap tree (scenes 4-6) ----
export const TREE = {
  W: 960,
  H: 560,
  root: { label: "ENGINEERING", x: 480, y: 36 },
  branches: [
    { label: "Build & Engineer", x: 170 },
    { label: "Research", x: 480 },
    { label: "Leadership", x: 790 },
  ],
  lanes: [
    { nodes: ["CAD", "Project"] },
    { nodes: ["Shadowing", "Lab Work"] },
    { nodes: ["STEM Club", "Lead Project"] },
  ],
  rowY: [178, 246],
  selective: { label: "SELECTIVE", x: 480, y: 356 },
  signature: { label: "SIGNATURE", x: 480, y: 452 },
  stageLabels: [
    { text: "INTEREST", y: 60 },
    { text: "FOUNDATION", y: 148 },
    { text: "EXPERIENCE", y: 230 },
    { text: "DEPTH", y: 315 },
    { text: "SELECTIVE", y: 372 },
    { text: "SIGNATURE", y: 462 },
  ],
  extraNodes: [
    { label: "Chess Club", x: 170, y: 330 },
    { label: "Mock Trial", x: 790, y: 330 },
  ],
};

// Mobile (<768px): lanes stack vertically around a central spine.
export const MOBILE_TREE = {
  W: 360,
  H: 520,
  root: { label: "ENGINEERING", x: 180, y: 30 },
  spine: { x: 180, y1: 50, y2: 424 },
  branches: [
    { label: "Build & Engineer", y: 96 },
    { label: "Research", y: 190 },
    { label: "Leadership", y: 284 },
  ],
  lanes: [
    { nodes: ["CAD", "Project"] },
    { nodes: ["Shadowing", "Lab Work"] },
    { nodes: ["STEM Club", "Lead Project"] },
  ],
  nodeX: [95, 265],
  nodeDy: 38,
  selective: { label: "SELECTIVE", x: 180, y: 444 },
  signature: { label: "SIGNATURE", x: 180, y: 497 },
  extraNodes: [
    { label: "Chess Club", x: 95, y: 372 },
    { label: "Mock Trial", x: 265, y: 372 },
  ],
};