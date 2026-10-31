// What the on-device model can match a student's writing against. Every id here is
// a value the rest of the app already uses, so a match is always real vocabulary.
// `about` is what gets embedded: plain language close to how a student would write.
import { CORE_QUESTIONS, FIELD_SUBFIELDS } from "../lib/quizData";
import { GOALS } from "./goals";

export const INTEREST_LABELS = {
  engineering: "Engineering",
  technology: "Technology",
  science: "Science",
  business: "Business",
  arts: "Arts",
  community: "Community",
  communication: "Communication",
  leadership: "Leadership",
  competition: "Competition",
};

const INTEREST_ABOUT = {
  engineering: "building and designing machines, structures and things that work",
  technology: "computers, software, apps and new technology",
  science: "science, experiments and understanding how the natural world works",
  business: "starting businesses, making money, selling products and entrepreneurship",
  arts: "making art, music, film, design and creative work",
  community: "helping people, volunteering and serving my community",
  communication: "speaking, debating, writing and arguing a point in front of people",
  leadership: "leading a team, being in charge and organizing people",
  competition: "competing, winning contests and tournaments",
};

// A matched field counts as these interests.
export const FIELD_INTERESTS = {
  engineering_tech: ["engineering", "technology"],
  medicine_health: ["science", "community"],
  business_entrepreneurship: ["business"],
  law_politics: ["communication", "leadership"],
  science_research: ["science"],
  arts_design: ["arts"],
  media_communications: ["communication"],
};

const FIELD_ABOUT = {
  engineering_tech: "engineering, technology, building and coding",
  medicine_health: "medicine, health care, doctors, hospitals and helping patients",
  business_entrepreneurship: "business, startups, entrepreneurship and money",
  law_politics: "law, government, politics, courts and public policy",
  science_research: "science and doing research in a lab",
  arts_design: "art, design, music and creative work",
  media_communications: "media, journalism, film, podcasts and communications",
};

const SUBFIELD_ABOUT = {
  coding: "writing code, programming, software, apps and websites",
  physical_building: "building physical things with my hands, woodworking, tools and making devices",
  design_cad: "computer aided design, CAD, 3D modeling and 3D printing",
  robotics: "building and programming robots, robotics team",
  space_aerospace: "rockets, airplanes, drones, satellites, space and NASA",
  electronics: "electronics, circuits, sensors, Arduino and wiring",
  eng_research: "engineering research and testing how to make designs better",
  patient_care: "taking care of patients as a doctor, nurse or EMT",
  medical_research: "medical research on diseases and new treatments",
  public_health: "public health, health in communities and preventing disease",
  neuro_psych: "the brain, neuroscience, psychology and mental health",
  biotech_genetics: "biotechnology, genetics, DNA and gene editing",
  sports_medicine: "sports medicine, athletic injuries, physical therapy and fitness",
  starting: "starting my own business or company, being an entrepreneur",
  selling: "selling things to customers and making sales",
  marketing: "marketing, advertising and promoting a brand",
  investing_finance: "investing, stocks, finance and managing money",
  leading_team: "leading a team of people and managing a group",
  economics: "economics, markets and how the economy works",
  debate_speech: "debating, arguing, speech competitions and persuading people",
  mock_trial_law: "mock trial, law, courtrooms, lawyers and legal cases",
  government_politics: "government, politics, elections and student council",
  model_un: "model UN, international relations and diplomacy",
  advocacy: "advocacy, activism and fighting for a cause or social justice",
  biology: "biology, living things, cells, plants and animals",
  chemistry: "chemistry, chemical reactions and mixing compounds in a lab",
  physics: "physics, forces, energy and how the universe works",
  earth_environment: "the environment, climate change, weather and sustainability",
  astronomy: "astronomy, stars, planets and telescopes",
  math: "math, solving hard math problems and proofs",
  psych_social: "psychology, sociology and why people behave the way they do",
  visual_art: "drawing, painting, sculpture and visual art",
  graphic_digital: "graphic design, digital art, logos and illustration",
  music: "playing music, singing, composing, instruments and band",
  theater_performance: "theater, acting, dance and performing on stage",
  film_photo: "photography and filmmaking as an art",
  architecture: "architecture, designing buildings and spaces",
  fashion: "fashion, clothing design and sewing",
  journalism_writing: "writing articles, journalism, the school newspaper and creative writing",
  film_video: "making videos, editing film and YouTube",
  podcasting: "making a podcast or radio show",
  social_content: "social media, creating content and TikTok",
  public_speaking: "public speaking and giving talks to an audience",
  marketing_pr: "public relations and marketing a message",
};

const EXPERIENCE_ABOUT = {
  local_hands_on: "a hands-on activity near where I live",
  internship: "an internship or a job at a company",
  research: "doing a research project with a professor or in a lab",
  competition: "entering a competition or contest",
  summer_program: "a summer camp or selective summer program",
  independent_project: "my own independent project that I built myself",
  mentorship: "having a mentor who guides me",
};

const GOAL_ABOUT = {
  regeneron_isef: "qualifying for the International Science and Engineering Fair, ISEF, with my science fair project",
  research_paper: "writing and publishing a research paper in a journal",
  aime: "qualifying for AIME through the AMC math contest",
  american_rocketry_challenge: "competing in the American Rocketry Challenge with a model rocket team",
  robotics_state: "winning a state robotics competition with my team",
  first_sale: "starting a business and making my first sale to a real customer",
  publish_writing: "getting my writing published, like a book, poem or article",
  debate_state: "placing at the state debate or mock trial tournament",
  show_work: "showing my art or film in a public exhibition or festival",
  community_health_project: "running a health project or clinic in my community",
  selective_summer: "getting accepted into a selective summer program",
  club_to_competition: "leading my club to a state or national competition",
  launch_project: "building and launching my own project, app or product",
};

const subfieldOptions = Object.values(FIELD_SUBFIELDS).flatMap((f) => f.options);
const experienceOptions = CORE_QUESTIONS.find((q) => q.id === "experience_type").options;

export const VOCABULARY = [
  ...Object.entries(FIELD_ABOUT).map(([id, about]) => ({ group: "field", id, label: FIELD_SUBFIELDS[id].label, about })),
  ...Object.entries(INTEREST_ABOUT).map(([id, about]) => ({ group: "interest", id, label: INTEREST_LABELS[id], about })),
  ...subfieldOptions.map((o) => ({ group: "subfield", id: o.value, label: o.label, about: SUBFIELD_ABOUT[o.value] })),
  ...experienceOptions.map((o) => ({ group: "experience_type", id: o.value, label: o.label, about: EXPERIENCE_ABOUT[o.value] })),
  ...GOALS.map((g) => ({ group: "goal", id: g.id, label: g.label, about: GOAL_ABOUT[g.id] })),
];

// Bump when the entries above change, so cached embeddings are recomputed.
export const VOCABULARY_VERSION = 1;

// Tag choices for the "Add" option on the "Here's what we heard" screen.
export const TAG_CHOICES = {
  interests: Object.entries(INTEREST_LABELS).map(([value, label]) => ({ value, label })),
  subfields: subfieldOptions.map((o) => ({ value: o.value, label: o.label })),
  experience_types: experienceOptions.map((o) => ({ value: o.value, label: o.label })),
  goal: GOALS.map((g) => ({ value: g.id, label: g.label })),
};
