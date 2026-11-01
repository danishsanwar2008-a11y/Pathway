// Shared EC taxonomy for Explore ECs filters (and, later, the EC database).
// Fields + subfields match the quiz vocabulary (FIELD_SUBFIELDS in quizData.js)
// plus the extra fields planned for the database.
//
// `library` maps a field to categories in the current generic experience
// library so filters work today. Fields/subfields with no matching ECs yet are
// shown as "Soon" placeholders and fill in automatically once the database
// has ECs tagged with these keys.
import { FIELD_SUBFIELDS } from "./quizData.js";

const fromQuiz = (key) => FIELD_SUBFIELDS[key].options.map((o) => ({ key: o.value, label: o.label }));

export const FIELDS = [
  { key: "engineering_tech", label: "Engineering and technology", library: ["engineering"], subfields: fromQuiz("engineering_tech") },
  {
    key: "cs_data",
    label: "Computer science and data",
    library: ["technology"],
    subfields: [
      { key: "ai_ml", label: "AI / machine learning" },
      { key: "cybersecurity", label: "Cybersecurity" },
      { key: "data_science", label: "Data science" },
      { key: "app_web_dev", label: "App / web development" },
      { key: "game_design", label: "Game design" },
    ],
  },
  { key: "medicine_health", label: "Medicine and health", library: [], subfields: fromQuiz("medicine_health") },
  { key: "business_entrepreneurship", label: "Business and entrepreneurship", library: ["business"], subfields: fromQuiz("business_entrepreneurship") },
  { key: "law_politics", label: "Law, government and policy", library: [], subfields: fromQuiz("law_politics") },
  { key: "science_research", label: "Science and research", library: ["science"], subfields: fromQuiz("science_research") },
  { key: "arts_design", label: "Arts and design", library: ["arts"], subfields: fromQuiz("arts_design") },
  {
    key: "music_performing",
    label: "Music and performing arts",
    library: [],
    subfields: [
      { key: "music_perf", label: "Music" },
      { key: "theater", label: "Theater" },
      { key: "dance", label: "Dance" },
    ],
  },
  { key: "media_communications", label: "Media and communications", library: ["communication"], subfields: fromQuiz("media_communications") },
  {
    key: "writing_humanities",
    label: "Writing and humanities",
    library: [],
    subfields: [
      { key: "creative_writing", label: "Creative writing" },
      { key: "history", label: "History" },
      { key: "philosophy", label: "Philosophy" },
      { key: "languages", label: "Languages" },
    ],
  },
  {
    key: "community_impact",
    label: "Community and social impact",
    library: ["community"],
    subfields: [
      { key: "volunteering_sub", label: "Volunteering" },
      { key: "tutoring_teaching", label: "Tutoring / teaching" },
      { key: "environment_sustainability", label: "Environment / sustainability" },
      { key: "civic_engagement", label: "Civic engagement" },
    ],
  },
  {
    key: "sports_wellness",
    label: "Sports and wellness",
    library: [],
    subfields: [
      { key: "athletics", label: "Athletics" },
      { key: "sports_science", label: "Sports science" },
      { key: "coaching", label: "Coaching" },
    ],
  },
  { key: "general_exploration", label: "General exploration", library: ["general"], subfields: [] },
];

// Experience types — matched against the library by keywords until the
// database stores `experience_types` explicitly.
export const EXPERIENCE_TYPES_FILTER = [
  { key: "competition", label: "Competition", test: (e) => e.category === "competition" || /compet|fair|olympiad|hackathon|contest/i.test(`${e.name} ${e.subCategory}`) },
  { key: "research", label: "Research", test: (e) => /research|lab/i.test(`${e.name} ${e.subCategory}`) },
  { key: "internship", label: "Internship", test: (e) => /intern/i.test(e.name) },
  { key: "summer_program", label: "Summer program", test: (e) => /summer/i.test(e.name) },
  { key: "mentorship", label: "Mentorship", test: (e) => /mentor|shadow/i.test(`${e.name} ${e.subCategory}`) },
  { key: "club", label: "Club", test: (e) => /club/i.test(e.name) },
  { key: "independent_project", label: "Independent project", test: (e) => /project/i.test(`${e.name} ${e.subCategory}`) },
  { key: "volunteering", label: "Volunteering", test: (e) => /volunteer|service/i.test(`${e.name} ${e.subCategory}`) },
  { key: "leadership_role", label: "Leadership role", test: (e) => /lead|start|found/i.test(e.name) },
  { key: "publication", label: "Publication", test: (e) => /publish|publication|journal|blog|writ/i.test(e.name) },
  { key: "fellowship_scholarship", label: "Fellowship / scholarship", test: (e) => /fellow|scholar/i.test(e.name) },
];
