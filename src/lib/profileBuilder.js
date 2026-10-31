// Profile Builder — converts quiz answers into an evidence-backed profile.
// Every displayed trait comes directly from quiz responses. No invented personality traits.

import { answersToTags } from "./recommendationEngine";
import { optionLabel, subfieldLabel, FIELD_SUBFIELDS } from "./quizData";

const arr = (v) => (Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v]);

// "A", "A and B", "A, B and C"
function list(labels) {
  const l = labels.filter(Boolean);
  if (l.length <= 1) return l[0] || "";
  return `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
}

function labels(questionId, value) {
  return arr(value).map((v) => optionLabel(questionId, v));
}

export function buildProfile(answers) {
  const tags = answersToTags(answers);

  const direction = tags.explorer ? "Exploring" : primaryDirection(tags);
  const interests = tagInterestLabels(tags.interests);
  const experience = experienceLabel(tags.experienceLevel);
  const environment = labels("environment", answers.environment).join(" · ") || "Flexible";
  const goal = tags.explorer ? "Discover a direction while building useful skills" : null;

  const traits = [];

  traits.push({
    label: "Direction",
    value: direction,
    evidence: directionEvidence(answers, tags),
    icon: "Compass",
  });

  // Subfields the student picked within their field(s)
  if (tags.subfields.length) {
    const byField = Object.entries(FIELD_SUBFIELDS)
      .map(([field, f]) => {
        const picks = arr(answers[`adp_sub_${field}`]).filter((v) => v !== "not_sure");
        return picks.length ? `${list(picks.map(subfieldLabel))} within ${f.label}` : null;
      })
      .filter(Boolean);
    traits.push({
      label: "Focus",
      value: tags.subfields.slice(0, 3).map(subfieldLabel).join(" • "),
      evidence: `You picked ${list(byField)}.`,
      icon: "Target",
    });
  }

  const envL = labels("environment", answers.environment);
  const satL = labels("satisfying", answers.satisfying);
  traits.push({
    label: "Interests",
    value: interests.join(" • ") || "Still forming",
    evidence:
      envL.length || satL.length
        ? `You chose ${envL.length ? `"${list(envL)}" as where you'd enjoy spending time` : ""}${envL.length && satL.length ? ", and " : ""}${satL.length ? `"${list(satL)}" as most satisfying` : ""}.`
        : "Based on your answers so far.",
    icon: "Sparkles",
  });

  traits.push({
    label: "Experience",
    value: experience,
    evidence: experienceEvidence(answers),
    icon: "TrendingUp",
  });

  if (envL.length) {
    traits.push({
      label: "Best Environment",
      value: environment,
      evidence: `You chose "${list(envL)}" as where you'd most enjoy spending your time.`,
      icon: "MapPin",
    });
  }

  const devL = labels("develop", answers.develop);
  if (tags.leadershipInterest) {
    const bits = [];
    if (devL.length) bits.push(`want to develop "${list(devL)}"`);
    if (satL.length) bits.push(`find "${list(satL)}" satisfying`);
    traits.push({
      label: "Leadership",
      value: "Drawn to leadership",
      evidence: bits.length ? `You said you ${bits.join(" and ")}.` : "Based on the fields and skills you picked.",
      icon: "Users",
    });
  }

  if (tags.competitionAppetite === "love" || tags.competitionAppetite === "like") {
    traits.push({
      label: "Competition",
      value: tags.competitionAppetite === "love" ? "Energized by competition" : "Open to competition",
      evidence: `You said you ${competitionPhrase(answers.competition)} competition.`,
      icon: "Trophy",
    });
  }

  if (tags.creativity) {
    traits.push({
      label: "Creativity",
      value: "Creative-leaning",
      evidence: `You chose ${[satL.length ? `"${list(satL)}"` : null, devL.length ? `to develop "${list(devL)}"` : null].filter(Boolean).join(" and ") || "a creative environment"}.`,
      icon: "Palette",
    });
  }

  if (goal) {
    traits.push({
      label: "Goal",
      value: goal,
      evidence: `You said you ${certaintyPhrase(answers.certainty)} — so the first steps focus on finding out what you enjoy.`,
      icon: "Target",
    });
  }

  // Their own words (13+ only, optional)
  if (typeof answers.hs_vision === "string" && answers.hs_vision.trim()) {
    traits.push({
      label: "In your words",
      value: "Your vision",
      evidence: answers.hs_vision.trim(),
      icon: "Quote",
    });
  }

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
    learningStyle: null,
    experience,
    environment,
    goal,
    traits,
    constraints,
    tags,
    // Kept out of `tags` so a reworded answer alone doesn't rebuild the roadmap.
    aiQuotes: answers.ai_tags?.quotes || [],
    aiGoalText: answers.ai_tags?.goal?.text || null,
    explorer: tags.explorer,
    location: { zip: answers.zip || null, state: answers.state || null },
  };
}

function primaryDirection(tags) {
  const fieldMap = {
    engineering_tech: "Engineering + Technology",
    medicine_health: "Medicine + Health",
    business_entrepreneurship: "Business + Entrepreneurship",
    law_politics: "Law + Public Policy",
    science_research: "Science + Research",
    arts_design: "Arts + Design",
    media_communications: "Media + Communications",
  };
  const fields = (tags.directionFields || []).map((f) => fieldMap[f]).filter(Boolean);
  if (fields.length) return fields.join(" & ");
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

function experienceLabel(level) {
  const map = {
    beginner: "Beginner",
    some: "Some experience",
    established: "Established",
    substantial: "Substantial",
  };
  return map[level] || "Beginner";
}

function competitionPhrase(v) {
  const map = { love: "love", like: "like", neutral: "are neutral about", collab: "prefer collaboration over", unsure: "are unsure about" };
  return map[v] || "feel neutral about";
}

function certaintyPhrase(v) {
  const map = {
    exact: "know exactly",
    general: "have a general direction",
    several: "have several interests",
    exploring: "are exploring",
    none: "honestly have no idea",
  };
  return map[v] || "are figuring it out";
}

function directionEvidence(answers, tags) {
  if (tags.explorer) {
    const tries = labels("adp_explore_try", answers.adp_explore_try);
    const tryPart = tries.length ? ` You'd be willing to try ${list(tries.map((t) => t.toLowerCase()))} for a month, so we'll start there.` : "";
    return `You said you ${certaintyPhrase(answers.certainty)} about your direction. That's completely valid — we'll focus on exploration and transferable skills first.${tryPart}`;
  }
  const fields = labels("adp_direction", answers.adp_direction).filter((f) => f !== "Something else");
  const other = typeof answers.adp_direction_other === "string" && answers.adp_direction_other.trim();
  const fieldPart = fields.length ? ` You picked ${list(fields)}.` : "";
  const otherPart = other ? ` You also mentioned "${other}".` : "";
  return `You said you ${certaintyPhrase(answers.certainty)} about your direction.${fieldPart}${otherPart}`;
}

function experienceEvidence(answers) {
  const acts = arr(answers.current_activities).filter((a) => a !== "none");
  if (acts.length === 0) return `You selected "Nothing yet" for current activities — so we'll start you with accessible first steps.`;
  return `You're already doing: ${labels("current_activities", acts).join(", ")}.`;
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
