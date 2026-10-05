// Profile Builder — converts quiz answers into an evidence-backed profile.
// Every displayed trait comes directly from quiz responses. No invented personality traits.

import { answersToTags } from "./recommendationEngine";

export function buildProfile(answers) {
  const tags = answersToTags(answers);

  const direction = tags.explorer ? "Exploring" : primaryDirection(tags);
  const interests = tagInterestLabels(tags.interests);
  const learningStyle = learningStyleLabel(tags.learningStyle);
  const experience = experienceLabel(tags.experienceLevel);
  const environment = environmentLabel(tags.environment);
  const goal = goalLabel(tags.goal, tags.explorer);

  // Build traits with evidence
  const traits = [];

  traits.push({
    label: "Direction",
    value: direction,
    evidence: directionEvidence(answers, tags),
    icon: "Compass",
  });

  traits.push({
    label: "Interests",
    value: interests.join(" • "),
    evidence: `You chose "${answerLabel(answers.environment, "environment")}" as where you'd enjoy spending time, and "${answerLabel(answers.satisfying, "satisfying")}" as what sounds most satisfying.`,
    icon: "Sparkles",
  });

  traits.push({
    label: "Learning Style",
    value: learningStyle,
    evidence: `You selected "${answerLabel(answers.learning_style, "learning_style")}" as how you prefer to learn.`,
    icon: "BookOpen",
  });

  traits.push({
    label: "Experience",
    value: experience,
    evidence: experienceEvidence(answers),
    icon: "TrendingUp",
  });

  traits.push({
    label: "Best Environment",
    value: environment,
    evidence: `You chose "${answerLabel(answers.environment, "environment")}" as where you'd most enjoy spending your time.`,
    icon: "MapPin",
  });

  if (tags.leadershipInterest) {
    traits.push({
      label: "Leadership",
      value: "Drawn to leadership",
      evidence: `You selected "${answerLabel(answers.develop, "develop")}" to develop and "${answerLabel(answers.satisfying, "satisfying")}" as satisfying.`,
      icon: "Users",
    });
  }

  if (tags.competitionAppetite === "love" || tags.competitionAppetite === "like") {
    traits.push({
      label: "Competition",
      value: tags.competitionAppetite === "love" ? "Energized by competition" : "Open to competition",
      evidence: `You said you ${answerLabel(answers.competition, "competition")} competition.`,
      icon: "Trophy",
    });
  }

  if (tags.creativity) {
    traits.push({
      label: "Creativity",
      value: "Creative-leaning",
      evidence: `You chose "${answerLabel(answers.satisfying, "satisfying")}" and want to develop "${answerLabel(answers.develop, "develop")}".`,
      icon: "Palette",
    });
  }

  traits.push({
    label: "Goal",
    value: goal,
    evidence: `You said you hope high school gives you "${answerLabel(answers.high_school_goal, "high_school_goal")}".`,
    icon: "Target",
  });

  // Constraints summary
  const constraints = {
    budget: answers.budget === "unsure" ? "Not sure (defaulting to free / low-cost)" : budgetLabel(answers.budget),
    weeklyHours: hoursLabel(answers.weekly_hours),
    travel: travelLabel(answers.travel),
    online: answers.travel === "online",
  };

  return {
    direction,
    interests,
    learningStyle,
    experience,
    environment,
    goal,
    traits,
    constraints,
    tags,
    explorer: tags.explorer,
  };
}

function primaryDirection(tags) {
  const labelMap = {
    engineering: "Engineering + Technology",
    technology: "Technology",
    science: "Science + Research",
    business: "Business + Entrepreneurship",
    arts: "Arts + Creative",
    community: "Community + Service",
    communication: "Communication + Leadership",
    leadership: "Leadership",
    competition: "Competition + Achievement",
  };
  return labelMap[tags.interests[0]] || "Building Your Direction";
}

function tagInterestLabels(interests) {
  const map = {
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
  return interests.map((i) => map[i] || i).slice(0, 4);
}

function learningStyleLabel(style) {
  const map = {
    doing: "Hands-on",
    reading: "Research-oriented",
    mentor: "Mentor-guided",
    team: "Team-oriented",
    mix: "A mix of styles",
  };
  return map[style] || "Hands-on";
}

function experienceLabel(level) {
  const map = {
    beginner: "Beginner",
    some: "Some experience",
    established: "Established",
    substantial: "Substantial",
  };
  return map[level] || "Beginner";
}

function environmentLabel(env) {
  const map = {
    lab: "Lab / Research",
    workshop: "Workshop / Building",
    business: "Business / Startup",
    community: "Community / People",
    studio: "Studio / Creative",
    outdoors: "Outdoors / Field",
    computer: "Computer / Technology",
  };
  return map[env] || "Flexible";
}

function goalLabel(goal, explorer) {
  if (explorer) return "Discover a direction while building useful skills";
  const map = {
    direction: "Find clear direction",
    expertise: "Develop deep expertise",
    real_world: "Gain real-world experience",
    leadership: "Build leadership",
    meaningful: "Have meaningful experiences",
    combination: "A combination of everything",
  };
  return map[goal] || "Build meaningful experience";
}

function directionEvidence(answers, tags) {
  if (tags.explorer) {
    return `You said you're "${answerLabel(answers.certainty, "certainty")}" about your direction. That's completely valid — we'll focus on exploration and transferable skills first.`;
  }
  return `You said you "${answerLabel(answers.certainty, "certainty")}" about your direction, and your answers point toward ${primaryDirection(tags)}.`;
}

function experienceEvidence(answers) {
  const acts = (answers.current_activities || []).filter((a) => a !== "none");
  if (acts.length === 0) return `You selected "Nothing yet" for current activities — so we'll start you with accessible first steps.`;
  return `You're already doing: ${acts.map((a) => answerLabel(a, "current_activities")).join(", ")}.`;
}

function answerLabel(value, questionId) {
  // Import-free lookup against quiz data would create a cycle; inline minimal maps.
  const maps = {
    grade: { "8": "8th or younger", "9": "9th", "10": "10th", "11": "11th", "12": "12th" },
    certainty: { exact: "know exactly", general: "have a general direction", several: "have several interests", exploring: "are exploring", none: "honestly have no idea" },
    current_activities: { sports: "Sports", clubs: "Clubs", volunteering: "Volunteering", research: "Research", work: "Work", arts: "Arts / music", projects: "Projects", competitions: "Competitions", leadership: "Leadership" },
    satisfying: { building: "building something", solving: "solving something difficult", helping: "helping people", leading: "leading people", creating: "creating something", understanding: "understanding something deeply", winning: "winning / achieving" },
    environment: { lab: "Laboratory / research", workshop: "Workshop / building", business: "Business / startup", community: "Community / people", studio: "Studio / creative", outdoors: "Outdoors / field work", computer: "Computer / technology" },
    learning_style: { doing: "Doing", reading: "Reading / research", mentor: "Working with a mentor", team: "Working with a team", mix: "A mix" },
    competition: { love: "love", like: "like", neutral: "are neutral about", collab: "prefer collaboration over", unsure: "are unsure about" },
    develop: { technical: "Technical ability", communication: "Communication", leadership: "Leadership", problem_solving: "Problem solving", creativity: "Creativity", confidence: "Confidence" },
    high_school_goal: { direction: "Clear direction", expertise: "Deep expertise", real_world: "Real-world experience", leadership: "Leadership", meaningful: "Meaningful experiences", combination: "A combination" },
  };
  const m = maps[questionId];
  if (m && m[value]) return m[value];
  return value;
}

function budgetLabel(b) {
  const map = { free: "Free only", low: "Up to $100", moderate: "Up to $500", high: "Up to $2,000", unlimited: "Cost isn't a big factor" };
  return map[b] || b;
}
function hoursLabel(h) {
  const map = { "1-2": "1–2 hrs/week", "3-5": "3–5 hrs/week", "6-10": "6–10 hrs/week", "10+": "10+ hrs/week" };
  return map[h] || h;
}
function travelLabel(t) {
  const map = { local: "Local", nearby: "Nearby", regional: "Regional", anywhere: "Anywhere", online: "Online is fine" };
  return map[t] || t;
}