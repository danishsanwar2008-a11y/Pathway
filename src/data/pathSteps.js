// Path steps: generic actions any student can take, with no named programs and no
// claims about any organization. They sit on the roadmap beside ECs.
//
// Shape: { id, name, kind: "path_step", fields[], tags[], yearBand, lane,
//          prerequisites[3], leadsTo[] } plus the fields every roadmap item needs.
//   fields: FIELD_SUBFIELDS keys this step suits. Empty = any field.
//   tags, leadsTo: quiz vocabulary, used to match goals and chain steps together.
//   yearBand: "early" | "mid" | "late". lane: "build" | "research" | "lead" | "explore".
//   overlaps: optional ids of ECs that are the same move, so a map never shows both.

const LANE_DETAILS = {
  build: { purpose: "Make something real that you can point to.", builds: ["technical", "problem_solving"] },
  research: { purpose: "Learn how to ask a good question and find an answer.", builds: ["research", "problem_solving"] },
  lead: { purpose: "Practice working with people and taking responsibility.", builds: ["leadership", "communication"] },
  explore: { purpose: "Find out what you actually enjoy before committing.", builds: ["confidence"] },
};

const STAGE_FOR = (yearBand, lane) => {
  if (yearBand === "mid") return "DEVELOPMENT";
  if (yearBand === "late") return "REAL_WORLD";
  return lane === "explore" ? "EXPLORE" : "FOUNDATION";
};

const HOURS = { early: { min: 1, max: 2 }, mid: { min: 1, max: 3 }, late: { min: 2, max: 4 } };

function step(id, name, fields, tags, yearBand, lane, prerequisites, leadsTo, overlaps = []) {
  const { purpose, builds } = LANE_DETAILS[lane];
  return {
    id,
    name,
    kind: "path_step",
    fields,
    tags,
    yearBand,
    lane,
    prerequisites,
    leadsTo,
    overlaps,
    stage: STAGE_FOR(yearBand, lane),
    category: "general",
    subCategory: "Path step",
    description: `${name}. A simple move you can start without an application.`,
    purpose,
    difficulty: "accessible",
    // Cost isn't verified, so it's never shown as free. Most of these need only time.
    cost: { min: 0, max: 0, type: "free", verified: false, stipend: false },
    weeklyHours: HOURS[yearBand],
    travelRequired: "none",
    onlineAvailable: true,
    selectivity: "open",
    applicationRequired: false,
    individual: lane !== "lead",
    gradeFit: { min: 6, max: 12 },
    builds,
    howToStart: `${prerequisites.join(". ")}.`,
    pairings: [],
    matchTags: { interests: [], environments: [], motivations: [], learningStyles: [] },
  };
}

const ENG = ["engineering_tech"];
const MED = ["medicine_health"];
const BIZ = ["business_entrepreneurship"];
const LAW = ["law_politics"];
const SCI = ["science_research"];
const ART = ["arts_design"];
const MEDIA = ["media_communications"];
const ANY = [];

export const PATH_STEPS = [
  // ===== Any field =====
  step("try_three_clubs", "Try three clubs in your first month", ANY, ["exploration"], "early", "explore", ["Look at your school's club list", "Pick three that sound fun", "Go to one meeting of each"], ["leadership", "competition"]),
  step("email_two_teachers", "Email two teachers for advice", ANY, ["mentorship"], "early", "explore", ["Pick two teachers you like", "Write down one question for each", "Send a short, polite email"], ["mentorship", "research"]),
  step("ask_older_student", "Ask an older student what they wish they'd done", ANY, ["mentorship"], "early", "explore", ["Think of two older students you know", "Write down three questions", "Ask for ten minutes after school"], ["mentorship"]),
  step("interest_list", "Keep a one-page list of what you enjoy", ANY, ["exploration"], "early", "explore", ["Start a note on your phone or in a notebook", "Add one thing each week", "Look back at it after a month"], ["exploration"]),
  step("small_one_month_project", "Finish one small project in a month", ANY, ["independent_project"], "early", "build", ["Pick something small enough to finish", "Set a finish date", "Show it to one person"], ["independent_project"]),
  step("read_three_articles", "Read three articles on a topic you like", ANY, ["research"], "early", "research", ["Pick one topic", "Find three articles with a librarian's help", "Write down one question you still have"], ["research"]),
  step("career_chat", "Talk to someone in a job you're curious about", ANY, ["mentorship", "local_hands_on"], "mid", "explore", ["Ask family or teachers who they know", "Prepare three questions", "Ask for fifteen minutes"], ["mentorship", "internship"]),
  step("job_shadow_day", "Shadow someone at work for a day", ANY, ["local_hands_on", "internship"], "mid", "explore", ["Pick a job you're curious about", "Ask an adult to help you find someone", "Ask for one visit, with a parent's okay"], ["internship", "mentorship"]),
  step("run_one_meeting", "Offer to run one club meeting", ANY, ["leadership", "leading_team"], "mid", "lead", ["Ask your club leader first", "Plan a 20-minute activity", "Ask for feedback afterward"], ["leadership"]),
  step("recruit_two_friends", "Get two friends to join a project", ANY, ["leadership", "leading_team"], "mid", "lead", ["Describe your idea in two sentences", "Ask two friends who might care", "Pick a time to meet weekly"], ["leadership", "independent_project"]),
  step("share_your_work", "Share your work with people outside your class", ANY, ["communication"], "mid", "build", ["Choose your best piece of work", "Ask a teacher where it could be shown", "Write one sentence on why you made it"], ["communication"]),
  step("one_page_summary", "Write a one-page summary of what you learned", ANY, ["research", "communication"], "mid", "research", ["Pick one thing you worked on", "Write what you tried and what happened", "Ask a teacher to read it"], ["research"]),
  step("run_for_officer", "Run for an officer role in your club", ANY, ["leadership", "leading_team"], "late", "lead", ["Ask how officer roles work in your club", "Write down one thing you'd improve", "Tell the group you're interested"], ["leadership"]),
  step("mentor_younger_student", "Help a younger student get started", ANY, ["leadership", "mentorship"], "late", "lead", ["Ask a teacher who could use help", "Agree on a time each week", "Share one thing you wish you'd known"], ["leadership"]),
  step("grow_a_small_project", "Turn a small project into a bigger one", ANY, ["independent_project"], "late", "build", ["Look back at your finished projects", "Pick the one you liked most", "Write down the next bigger version"], ["independent_project"]),

  // ===== Engineering / Technology =====
  step("start_rocketry_club", "Start a rocketry club", ENG, ["space_aerospace", "physical_building", "competition"], "early", "build", ["Find two other interested students", "Ask a teacher to sponsor it", "Choose a first small build"], ["competition", "leadership"]),
  step("fix_something", "Take apart and fix something broken", ENG, ["physical_building", "electronics"], "early", "build", ["Find something broken that's safe to open", "Look up how it works", "Write down what you tried"], ["physical_building", "electronics"]),
  step("basic_coding", "Teach yourself basic coding", ENG, ["coding"], "early", "build", ["Pick one beginner language", "Follow one free beginner lesson", "Make one tiny program"], ["coding", "independent_project"]),
  step("small_device", "Build a small device at home", ENG, ["electronics", "physical_building", "robotics"], "mid", "build", ["Pick a simple device to build", "List the parts and cost with a parent", "Keep a build log with photos"], ["independent_project", "competition"]),
  step("publish_code", "Put a small app or tool online", ENG, ["coding", "independent_project"], "mid", "build", ["Pick a tiny problem to solve", "Build the simplest version", "Ask one person to try it"], ["independent_project"]),
  step("teach_build_skill", "Teach a build skill to your club", ENG, ["robotics", "leadership"], "late", "lead", ["Pick one skill you know well", "Make a short how-to", "Ask your club to try it"], ["leadership"]),

  // ===== Medicine / Health =====
  step("health_reading", "Read about one health topic you care about", MED, ["public_health", "medical_research"], "early", "research", ["Pick one health topic", "Ask a librarian for trusted sources", "Write down what surprised you"], ["research"]),
  step("first_aid_basics", "Learn basic first aid", MED, ["patient_care", "sports_medicine"], "early", "explore", ["Ask a school nurse where to start", "Check what a local class costs", "Practice with a parent or friend"], ["patient_care"]),
  step("health_chat", "Talk with a nurse or doctor about their work", MED, ["patient_care", "mentorship"], "mid", "explore", ["Ask family or your school nurse who to contact", "Prepare three questions", "Ask for fifteen minutes"], ["patient_care", "mentorship"]),
  step("health_poster", "Make a health tip poster for your school", MED, ["public_health", "communication"], "mid", "lead", ["Pick one health habit", "Get a teacher's okay", "Check your facts with the school nurse"], ["public_health", "leadership"]),
  step("hospital_volunteer_ask", "Ask about volunteering at a clinic or hospital", MED, ["patient_care", "local_hands_on"], "late", "lead", ["Check the age rules on their website", "Ask a parent to help you call", "Ask what volunteers actually do"], ["patient_care"]),

  // ===== Business / Entrepreneurship =====
  step("sell_something_small", "Sell something small to people you know", BIZ, ["selling", "starting"], "early", "build", ["Pick something simple to make or offer", "Set a fair price with a parent", "Sell to three people"], ["starting", "selling"]),
  step("track_money", "Track money for one small project", BIZ, ["investing_finance", "economics"], "early", "research", ["Start a simple spreadsheet", "Write down every cost", "Add up what you earned or spent"], ["investing_finance"]),
  step("customer_questions", "Ask ten people about a problem they have", BIZ, ["starting", "marketing"], "mid", "research", ["Pick one problem to learn about", "Write three simple questions", "Note what you hear most often"], ["starting"]),
  step("simple_marketing", "Promote one thing to a real audience", BIZ, ["marketing", "selling"], "mid", "build", ["Pick one thing to promote", "Decide who it's for", "Try one way to reach them"], ["marketing"]),
  step("business_mentor_ask", "Ask a local business owner for advice", BIZ, ["starting", "mentorship", "leading_team"], "late", "explore", ["List three local businesses", "Write a short, polite message", "Ask one specific question"], ["mentorship", "internship"]),

  // ===== Law / Public Policy =====
  step("attend_local_meeting", "Watch a local government meeting", LAW, ["government_politics"], "early", "explore", ["Find your town's meeting schedule", "Watch one online or with an adult", "Write down one decision they made"], ["government_politics"]),
  step("practice_argument", "Practice both sides of an argument", LAW, ["debate_speech", "mock_trial_law"], "early", "research", ["Pick a question people disagree on", "Write the best case for each side", "Try it out with a friend"], ["debate_speech"]),
  step("student_government_ask", "Find out how student government works", LAW, ["government_politics", "leadership"], "mid", "lead", ["Ask a current member how it works", "Go to one meeting", "Note one thing you'd change"], ["leadership"]),
  step("write_to_official", "Write a letter on an issue you care about", LAW, ["advocacy", "government_politics"], "mid", "lead", ["Pick one local issue", "Find out who decides it", "Ask a teacher to read your draft"], ["advocacy"]),
  step("court_visit", "Watch a court session with an adult", LAW, ["mock_trial_law"], "late", "explore", ["Check if your local court allows visitors", "Go with a parent or teacher", "Write down what surprised you"], ["mock_trial_law"]),

  // ===== Science / Research =====
  step("backyard_experiment", "Run a simple experiment at home", SCI, ["biology", "chemistry", "physics"], "early", "research", ["Pick one question you can safely test", "Change just one thing at a time", "Write down what happened"], ["research"]),
  step("start_lab_notebook", "Start a science notebook", SCI, ["research", "biology", "chemistry", "physics"], "early", "research", ["Get a notebook just for this", "Write down questions you notice", "Add to it every week"], ["research"]),
  step("ask_science_teacher", "Ask a science teacher about a project idea", SCI, ["research", "mentorship", "biology", "chemistry", "physics"], "mid", "research", ["Bring one question you care about", "Ask what would make it testable", "Ask if they'd check in on it"], ["research", "competition"]),
  step("repeat_experiment", "Repeat an experiment and improve it", SCI, ["research", "eng_research"], "mid", "research", ["Pick an experiment you've already tried", "Change one thing to make it better", "Compare your two results"], ["research", "competition"]),
  step("email_researcher", "Email a local researcher one good question", SCI, ["research", "mentorship"], "late", "research", ["Find someone working on your topic", "Read a little of their work first", "Ask one specific question"], ["research", "mentorship"]),

  // ===== Arts / Design =====
  step("make_weekly", "Make one small piece every week", ART, ["visual_art", "music", "graphic_digital"], "early", "build", ["Pick your medium", "Set a time each week", "Keep everything, even the bad ones"], ["independent_project"]),
  step("join_creative_group", "Find people to make things with", ART, ["theater_performance", "music", "film_photo"], "early", "explore", ["Ask an art or music teacher what exists", "Go to one meeting or rehearsal", "Introduce yourself to one person"], ["leadership"]),
  step("ask_for_critique", "Ask a teacher to critique your work", ART, ["visual_art", "architecture", "fashion"], "mid", "research", ["Pick three pieces", "Ask what's working and what isn't", "Change one thing based on it"], ["mentorship"]),
  step("collect_best_work", "Collect your best work in one place", ART, ["visual_art", "graphic_digital", "fashion"], "late", "build", ["Pick your ten best pieces", "Take clear photos or recordings", "Write one line about each"], ["independent_project"]),

  // ===== Media / Communications =====
  step("start_a_blog", "Publish one short piece online or at school", MEDIA, ["journalism_writing", "social_content"], "early", "build", ["Pick one topic you care about", "Write 300 words", "Ask someone to read it first"], ["journalism_writing"]),
  step("interview_someone", "Interview someone and write it up", MEDIA, ["journalism_writing", "podcasting"], "mid", "research", ["Pick someone with a story", "Prepare five questions", "Ask before you record or publish"], ["journalism_writing"]),
  step("make_short_video", "Make a two-minute video on a topic you like", MEDIA, ["film_video", "social_content"], "mid", "build", ["Pick one idea", "Plan it in six shots", "Show it to a friend first"], ["film_video"]),
  step("speak_to_a_group", "Give a short talk to a group", MEDIA, ["public_speaking", "communication"], "late", "lead", ["Pick a topic you know well", "Practice it out loud", "Ask a teacher for a chance to present"], ["public_speaking"]),

  // ===== Steps that lead toward a goal =====
  // Research and science fairs
  step("try_science_club", "Join a science club", [...SCI, ...MED, ...ENG], ["research", "biology", "chemistry", "physics", "eng_research", "medical_research"], "early", "explore", ["Check your school's club list", "Ask a science teacher when it meets", "Go to one meeting"], ["research"], ["sci_club"]),
  step("pick_research_question", "Pick a research question", [...SCI, ...MED, ...ENG], ["research", "biology", "chemistry", "physics", "eng_research", "medical_research", "biotech_genetics", "neuro_psych", "psych_social"], "mid", "research", ["List three things you wonder about", "Pick one you could actually test", "Write it as one clear question"], ["research", "competition"]),
  step("find_mentor_teacher", "Find a mentor teacher", [...SCI, ...MED, ...ENG], ["research", "mentorship", "biology", "chemistry", "physics", "eng_research", "medical_research", "biotech_genetics"], "late", "research", ["Pick a teacher who knows your topic", "Bring your question to them", "Ask if they'd check in on your work"], ["research", "mentorship"]),
  step("read_five_papers", "Read five papers on your topic", [...SCI, ...MED], ["research", "medical_research", "neuro_psych", "psych_social"], "late", "research", ["Ask a librarian how to find papers", "Start with review articles", "Write down what's still unknown"], ["research"]),

  // Math contests
  step("join_math_group", "Join a math club or team", [...SCI, ...ENG], ["math", "competition", "problem_solving"], "early", "explore", ["Ask a math teacher what exists", "Go to one meeting", "Ask what they're working on"], ["math", "competition"]),
  step("weekly_contest_problems", "Solve a few contest problems every week", [...SCI, ...ENG], ["math", "problem_solving"], "early", "build", ["Ask a math teacher for practice problems", "Set a time each week", "Keep the ones you got wrong"], ["math"]),
  step("try_practice_contest", "Take a timed practice math contest", [...SCI, ...ENG], ["math", "competition", "problem_solving"], "mid", "build", ["Ask a math teacher for an old contest", "Time yourself honestly", "Review every problem you missed"], ["math", "competition"]),
  step("study_group_math", "Start a small math study group", [...SCI, ...ENG], ["math", "problem_solving", "leadership"], "late", "lead", ["Find two friends who like math", "Pick a time each week", "Take turns explaining a problem"], ["math", "leadership"]),

  // Robotics and rocketry
  step("join_robotics_team", "Join a robotics team", ENG, ["robotics", "electronics", "competition", "coding"], "early", "explore", ["Check your school's club list", "Ask a teacher about local teams", "Go to one meeting"], ["robotics", "competition"], ["eng_stem_club"]),
  step("learn_robot_skill", "Learn one robot skill well", ENG, ["robotics", "electronics", "coding"], "mid", "build", ["Pick wiring, building, or coding", "Ask a teammate to show you the basics", "Do it yourself on the next build"], ["robotics"]),
  step("build_model_rocket", "Build and fly a model rocket with an adult", ENG, ["space_aerospace", "physical_building", "design_cad"], "mid", "build", ["Ask an adult to help you", "Read the safety rules first", "Find a safe, legal place to launch"], ["space_aerospace", "competition"]),
  step("find_competition_rules", "Read the rules for your competition", [...ENG, ...LAW, ...SCI], ["competition", "space_aerospace", "robotics", "debate_speech"], "late", "research", ["Find the official page", "Write down the dates and requirements", "Ask a teacher what you've missed"], ["competition"]),

  // Debate and mock trial
  step("join_debate_team", "Join a debate or mock trial team", [...LAW, ...MEDIA], ["debate_speech", "mock_trial_law", "public_speaking", "competition"], "early", "explore", ["Ask a teacher what your school has", "Go to one practice", "Watch how an experienced student prepares"], ["debate_speech", "competition"], ["com_debate_club"]),
  step("practice_tournament", "Practice for your first tournament", [...LAW, ...MEDIA], ["debate_speech", "mock_trial_law", "public_speaking", "competition"], "mid", "build", ["Ask your coach what to prepare", "Practice with a teammate", "Ask for honest feedback"], ["competition"]),

  // Business and launching something
  step("find_first_customers", "Find your first three customers", BIZ, ["starting", "selling", "marketing"], "mid", "build", ["Write down who would want this", "Ask three of them directly", "Offer a fair price with a parent's okay"], ["selling"]),
  step("get_five_users", "Get five people to try what you made", ANY, ["independent_project", "starting"], "mid", "build", ["Pick five people who might use it", "Watch them try it", "Fix the biggest problem you see"], ["independent_project"]),

  // Writing and showing work
  step("submit_one_piece", "Send one piece to a school or local publication", [...MEDIA, ...ART, ...LAW], ["journalism_writing", "independent_project", "communication"], "mid", "build", ["Pick your best piece", "Read how they want it sent", "Ask a teacher to read it first"], ["journalism_writing"]),
  step("enter_local_show", "Enter your work in a school or local show", [...ART, ...MEDIA], ["visual_art", "film_photo", "film_video", "music", "creativity"], "mid", "build", ["Ask a teacher what shows exist", "Check how to enter", "Pick finished work to share"], ["independent_project"]),

  // Leading a club, and summer programs
  step("join_club_to_lead", "Join a club you could see yourself leading", ANY, ["leadership", "leading_team", "competition"], "early", "lead", ["Pick a club you'd stick with", "Show up every week for a month", "Ask how its leaders got started"], ["leadership", "competition"]),
  step("pick_summer_subject", "Pick a subject you'd want a summer program in", ANY, ["summer_program", "exploration"], "early", "explore", ["List three subjects you like most", "Ask a teacher which fits you", "Choose one to go deeper in"], ["summer_program"]),
  step("small_project_in_subject", "Do a small project in that subject", ANY, ["summer_program", "independent_project"], "mid", "build", ["Pick something small you can finish", "Ask a teacher for one idea", "Keep what you make to show later"], ["summer_program", "independent_project"]),
  step("ask_club_about_competing", "Ask your club about entering a competition", ANY, ["competition", "leadership", "leading_team"], "mid", "lead", ["Ask your advisor what's possible", "Find out what it would take", "Ask who else would join"], ["competition", "leadership"]),
  step("list_summer_options", "List a few summer programs you'd want", ANY, ["summer_program"], "late", "research", ["Ask a teacher or counselor for ideas", "Read each official page", "Note the rules, cost, and dates"], ["summer_program"]),
  step("ask_for_recommendation", "Ask a teacher who could recommend you", ANY, ["summer_program", "mentorship"], "late", "lead", ["Pick a teacher who knows your work", "Ask early and in person", "Share what you're applying to"], ["summer_program"]),
];

const BY_ID = new Map(PATH_STEPS.map((s) => [s.id, s]));
export const getPathStepById = (id) => BY_ID.get(id) || null;
