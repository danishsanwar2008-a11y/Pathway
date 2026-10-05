// Explanation Generator — deterministic templates for WHY YOU / WHY NOW / WHAT NEXT.
// These are fallback templates generated from structured recommendation data.
// AI may enhance these later, but the site must work without AI.

import { getExperienceById, DIFFICULTY_LABELS, STAGE_LABELS } from "./experienceLibrary";

export function generateExplanations(node, roadmap, profile) {
  return {
    whyYou: whyYou(node, profile),
    whyNow: whyNow(node, roadmap, profile),
    whatYoullLearn: whatYoullLearn(node),
    whatNext: whatNext(node, roadmap),
    thisWeek: thisWeek(node),
  };
}

function whyYou(node, profile) {
  const tags = profile?.tags || {};
  const interestParts = [];

  // Match student interests to the experience
  const expInterests = node.matchTags?.interests || [node.category];
  const shared = (tags.interests || []).filter((i) => expInterests.includes(i) || i === node.category);
  if (shared.length > 0) {
    interestParts.push(`your interest in ${shared.map(capitalize).join(" and ")}`);
  }
  if (tags.environment && node.matchTags?.environments?.includes(tags.environment)) {
    interestParts.push(`your preference for ${envLabel(tags.environment)} environments`);
  }
  if (tags.motivation && node.matchTags?.motivations?.includes(tags.motivation)) {
    interestParts.push(`that you find ${motivationLabel(tags.motivation)} satisfying`);
  }
  if (tags.learningStyle && node.matchTags?.learningStyles?.includes(tags.learningStyle)) {
    interestParts.push(`your ${learningLabel(tags.learningStyle)} learning style`);
  }

  const interestClause = interestParts.length > 0 ? interestParts.join(", ") : "your overall direction";

  let expClause = "";
  if (tags.experienceLevel === "beginner") {
    expClause = "and you're just starting out, so this is a realistic first step that doesn't require a competitive application.";
  } else if (tags.experienceLevel === "some") {
    expClause = "and you already have some experience, so this builds on what you've started.";
  } else {
    expClause = "and you already have solid experience, so this is a natural next step.";
  }

  return `You're seeing this because of ${interestClause}. ${capitalizeFirst(expClause)} ${node.purpose ? `It ${lowercaseFirst(node.purpose)}.` : ""}`;
}

function whyNow(node, roadmap, profile) {
  const tags = profile?.tags || {};
  const order = node.order;
  const prevNode = order > 0 ? roadmap.nodes[order - 1] : null;
  const nextNode = order < roadmap.nodes.length - 1 ? roadmap.nodes[order + 1] : null;

  if (node.stage === "EXPLORE") {
    return `You're still exploring, so now is the right time to gather real evidence about what you enjoy — before committing to a single direction. This step is designed to be low-cost and low-risk so you can try without pressure.`;
  }
  if (node.stage === "FOUNDATION") {
    return `This is a realistic place to start. You don't need to jump straight into a selective program — building a foundation here makes every later step more achievable.`;
  }
  if (node.stage === "DEVELOPMENT") {
    if (prevNode) {
      return `Now that you've started with ${lowercaseFirst(prevNode.name)}, this is the natural next step — going deeper and building something you can point to. ${prevNode.name.includes("club") ? "You've got the community; now build the skill." : ""}`;
    }
    return `You're ready to go beyond the basics. This step helps you build a concrete piece of work or skill that later opportunities will look for.`;
  }
  if (node.stage === "REAL_WORLD") {
    return `You've built enough foundation to step into a real-world setting. This is where your skills meet actual people, problems, and feedback — which is what makes it meaningful.`;
  }
  if (node.stage === "SELECTIVE") {
    return `You've built the preparation this kind of opportunity expects. ${prevNode ? `Your work on ${lowercaseFirst(prevNode.name)} gives you something real to point to.` : ""} Selective programs look for evidence you've already done the work, not just interest.`;
  }
  if (node.stage === "SIGNATURE") {
    return `This is where everything you've built comes together. A signature project isn't about prestige — it's about producing one piece of work that genuinely reflects who you are and what you can do.`;
  }
  return `This is a realistic next step based on your current experience level and direction.`;
}

function whatYoullLearn(node) {
  const builds = node.builds || [];
  const buildLabels = {
    technical: "technical ability",
    communication: "communication skills",
    leadership: "leadership",
    problem_solving: "problem-solving",
    creativity: "creativity",
    confidence: "confidence",
    research: "research skills",
    teamwork: "teamwork",
  };
  if (builds.length === 0) return node.description;
  const labeled = builds.map((b) => buildLabels[b] || b);
  if (labeled.length === 1) return `This develops ${labeled[0]}. ${node.description}`;
  return `This develops ${labeled.slice(0, -1).join(", ")} and ${labeled[labeled.length - 1]}. ${node.description}`;
}

function whatNext(node, roadmap) {
  const nextNode = node.order < roadmap.nodes.length - 1 ? roadmap.nodes[node.order + 1] : null;
  if (nextNode) {
    return `After this, the natural next step is "${nextNode.name}" — ${lowercaseFirst(nextNode.purpose || nextNode.description)}.`;
  }
  // Use leadsTo from library
  if (node.leadsTo && node.leadsTo.length > 0) {
    const leadExp = getExperienceById(node.leadsTo[0]);
    if (leadExp) {
      return `After this, consider moving toward "${leadExp.name}" — ${lowercaseFirst(leadExp.purpose || leadExp.description)}.`;
    }
  }
  return `This is a strong step on its own. As you complete it, you'll have a clearer sense of what to go deeper into next.`;
}

function thisWeek(node) {
  const start = node.howToStart || "Take the first small step this week.";
  return start;
}

// ---- Cost / time formatting helpers ----
export function formatCost(cost) {
  if (!cost) return "Not verified";
  if (cost.type === "free" && cost.verified) return "Free";
  if (cost.type === "free") return "Free (unverified)";
  if (cost.min === 0 && cost.max > 0) {
    return cost.verified ? `Up to $${cost.max}` : `Up to $${cost.max} (unverified)`;
  }
  if (cost.min > 0 && cost.max > 0) {
    return cost.verified ? `$${cost.min}–$${cost.max}` : `$${cost.min}–$${cost.max} (unverified)`;
  }
  return "Cost not verified";
}

export function formatHours(hours) {
  if (!hours) return "Not specified";
  return `${hours.min}–${hours.max} hrs/week`;
}

export function formatSelectivity(sel) {
  const map = { open: "Open to all", moderate: "Moderate", selective: "Selective", very_selective: "Very selective" };
  return map[sel] || sel;
}

export function formatTravel(t) {
  const map = { none: "No travel needed", local: "Local", nearby: "Nearby", regional: "Regional", travel: "Travel required" };
  return map[t] || t;
}

// ---- capitalize helpers ----
function capitalize(s) {
  const map = { engineering: "engineering", technology: "technology", science: "science", business: "business", arts: "arts", community: "community", communication: "communication", leadership: "leadership", competition: "competition" };
  return map[s] || s;
}
function capitalizeFirst(s) {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function lowercaseFirst(s) {
  if (!s) return "";
  return s.charAt(0).toLowerCase() + s.slice(1);
}
function envLabel(e) {
  const map = { lab: "lab / research", workshop: "workshop / building", business: "business", community: "community", studio: "studio / creative", outdoors: "outdoors", computer: "computer / technology" };
  return map[e] || e;
}
function motivationLabel(m) {
  const map = { building: "building", solving: "solving", helping: "helping", leading: "leading", creating: "creating", understanding: "understanding", winning: "winning" };
  return map[m] || m;
}
function learningLabel(l) {
  const map = { doing: "hands-on", reading: "research-oriented", mentor: "mentor-guided", team: "team-based", mix: "mixed" };
  return map[l] || l;
}