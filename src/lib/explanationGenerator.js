// Explanation Generator — deterministic templates for WHY YOU / WHY NOW / WHAT NEXT.
// When the student confirmed tags from their writing, the templates mention them and
// quote the student's own words. The site works the same without them.

import { getExperienceById, DIFFICULTY_LABELS, STAGE_LABELS } from "./experienceLibrary";
import { goalById } from "../data/goals";

export function generateExplanations(node, roadmap, profile) {
  return {
    whyYou: whyYou(node, profile, roadmap),
    whyNow: whyNow(node, roadmap, profile),
    whatYoullLearn: whatYoullLearn(node),
    whatNext: whatNext(node, roadmap, profile),
    thisWeek: thisWeek(node),
  };
}

// Confirmed tags from the student's writing that relate to this item. An item with
// none of them never gets a quote, so we never quote something unrelated.
function heardFor(node, profile) {
  const related = node.matchTags?.interests || [node.category];
  const shared = (profile?.tags?.aiInterests || []).filter((i) => related.includes(i));
  const quote = (profile?.aiQuotes || []).find((q) => q.interests.some((i) => shared.includes(i)));
  return { shared, quote };
}

function heardLine(node, profile) {
  const { shared, quote } = heardFor(node, profile);
  if (quote) return `You told us "${quote.text}", and this connects to that. `;
  if (shared.length > 0) return `This connects to what you told us about ${shared.map(capitalize).join(" and ")}. `;
  return "";
}

// A node's place on the branching map: which parallel path it sits on, the
// step before it on that same path, and how many paths the map has.
function branchContext(node, roadmap) {
  const branches = roadmap?.branches || [];
  const branch = branches.find((b) => (b.nodeIds || []).includes(node.id));
  if (!branch) return { branch: null, prevInBranch: null, pathCount: branches.length };
  const idx = branch.nodeIds.indexOf(node.id);
  const prevId = idx > 0 ? branch.nodeIds[idx - 1] : null;
  const prev = prevId ? (roadmap.nodes || []).find((n) => n.id === prevId) : null;
  return { branch, prevInBranch: prev, pathCount: branches.length };
}

function whyYou(node, profile, roadmap) {
  const tags = profile?.tags || {};
  const interestParts = [];

  // Match student interests to the experience
  const expInterests = node.matchTags?.interests || [node.category];
  const shared = (tags.interests || []).filter((i) => expInterests.includes(i) || i === node.category);
  if (shared.length > 0) {
    interestParts.push(`your interest in ${shared.map(capitalize).join(" and ")}`);
  }
  // Answers can hold several picks; mention the first one that matches this experience.
  const envs = tags.environments || (tags.environment ? [tags.environment] : []);
  const env = envs.find((e) => node.matchTags?.environments?.includes(e));
  if (env) {
    interestParts.push(`your preference for ${envLabel(env)} environments`);
  }
  const mots = tags.motivations || (tags.motivation ? [tags.motivation] : []);
  const mot = mots.find((m) => node.matchTags?.motivations?.includes(m));
  if (mot) {
    interestParts.push(`that you find ${motivationLabel(mot)} satisfying`);
  }

  const interestClause = interestParts.length > 0 ? interestParts.join(", ") : "your overall direction";

  let expClause = "";
  const lateStage = ["REAL_WORLD", "SELECTIVE", "SIGNATURE"].includes(node.stage);
  if (lateStage) {
    expClause = "and this is placed after your preparation steps on purpose — your earlier paths build the experience it asks for.";
  } else if (tags.experienceLevel === "beginner") {
    expClause = "and you're just starting out, so this is a realistic first step that doesn't require a competitive application.";
  } else if (tags.experienceLevel === "some") {
    expClause = "and you already have some experience, so this builds on what you've started.";
  } else {
    expClause = "and you already have solid experience, so this is a natural next step.";
  }

  const { branch, pathCount } = branchContext(node, roadmap);
  let pathClause = "";
  if (branch && pathCount > 1) {
    pathClause = `This sits on your "${branch.label}" path — one of ${pathCount} parallel paths on your map, each a different way to develop. `;
  } else if (branch) {
    pathClause = `This is the start of your "${branch.label}" path. `;
  }

  return `${pathClause}${heardLine(node, profile)}You're seeing this because of ${interestClause}. ${capitalizeFirst(expClause)} ${node.purpose ? `Its purpose: ${cleanSentence(lowercaseFirst(node.purpose))}.` : ""}`;
}

function whyNow(node, roadmap, profile) {
  const { shared } = heardFor(node, profile);
  const note = shared.length > 0 ? ` It's a good moment for this, since you said you're into ${shared.map(capitalize).join(" and ")}.` : "";
  return `${whyNowForStage(node, roadmap)}${note}`;
}

function whyNowForStage(node, roadmap) {
  const { prevInBranch, branch } = branchContext(node, roadmap);

  if (node.stage === "EXPLORE") {
    return `You're still exploring, so now is the right time to gather real evidence about what you enjoy — before committing to a single direction. This step is designed to be low-cost and low-risk so you can try without pressure.`;
  }
  if (node.stage === "FOUNDATION") {
    return `This is a realistic place to start. You don't need to jump straight into a selective program — building a foundation here makes every later step more achievable.`;
  }
  if (node.stage === "DEVELOPMENT") {
    if (prevInBranch) {
      const clubNote = prevInBranch.name.toLowerCase().includes("club") ? " You've got the community; now build the skill." : "";
      return `Now that you've started with "${prevInBranch.name}", this is the natural next step on this path — going deeper and building something you can point to.${clubNote}`;
    }
    return `You're ready to go beyond the basics. This step helps you build a concrete piece of work or skill that later opportunities will look for.`;
  }
  if (node.stage === "REAL_WORLD") {
    return `${prevInBranch ? `Following "${prevInBranch.name}", this moves your "${branch?.label || ""}" path into the real world. ` : ""}You've built enough foundation to step into a real-world setting — where your skills meet actual people, problems, and feedback, which is what makes it meaningful.`;
  }
  if (node.stage === "SELECTIVE") {
    const pathNames = (roadmap.branches || []).map((b) => b.label);
    const allPaths = pathNames.length > 1 ? `Your parallel paths — ${pathNames.join(", ")} — all build toward this. ` : "";
    return `${allPaths}You've built the preparation this kind of opportunity expects. Selective programs look for evidence you've already done the work, not just interest — and every path on your map is giving you exactly that.`;
  }
  if (node.stage === "SIGNATURE") {
    return `This is where everything you've built comes together. A signature project isn't about prestige — it's about producing one piece of work that genuinely reflects who you are and what you can do.`;
  }
  return `This is a realistic next step based on your current experience level and direction.`;
}

function whatYoullLearn(node) {
  const builds = node.builds || [];
  if (builds.length === 0) return node.description;
  const labeled = builds.map((b) => BUILD_LABELS[b] || b);
  if (labeled.length === 1) return `This develops ${labeled[0]}. ${node.description}`;
  return `This develops ${labeled.slice(0, -1).join(", ")} and ${labeled[labeled.length - 1]}. ${node.description}`;
}

function whatNext(node, roadmap, profile) {
  const { shared } = heardFor(node, profile);
  const edge = (roadmap.edges || []).find((e) => e.from === node.id);
  const onMap = edge && (roadmap.nodes || []).find((n) => n.id === edge.to);
  const next = onMap ? `Next on your map: "${onMap.name}".` : nextStepFor(node, roadmap);
  if (shared.length === 0) return next;
  const goal = goalById(profile?.tags?.aiGoal)?.label || profile?.aiGoalText;
  const tail = goal ? ` Keep your goal in mind: ${goal}.` : ` That keeps building on your interest in ${shared.map(capitalize).join(" and ")}.`;
  return `${next}${tail}`;
}

function nextStepFor(node, roadmap) {
  const nodes = roadmap.nodes || [];
  const { branch } = branchContext(node, roadmap);
  const selective = nodes.find((n) => n.stage === "SELECTIVE");
  const signature = nodes.find((n) => n.stage === "SIGNATURE");

  // Last step of a parallel path: the paths converge into the selective opportunity
  if (branch && selective && !branch.nodeIds.includes(selective.id)) {
    let msg = `From here, your paths converge: "${selective.name}" — ${cleanSentence(lowercaseFirst(selective.purpose || selective.description))}.`;
    if (signature) msg += ` Beyond it, everything feeds your signature project: "${signature.name}".`;
    return msg;
  }

  // The selective step feeds the signature project
  if (node.stage === "SELECTIVE" && signature) {
    return `From here, every path feeds your signature project: "${signature.name}" — ${cleanSentence(lowercaseFirst(signature.purpose || signature.description))}.`;
  }

  const inBranch = branch ? branch.nodeIds.indexOf(node.id) : -1;
  const nextOnPath =
    branch && inBranch >= 0 && inBranch < branch.nodeIds.length - 1
      ? nodes.find((n) => n.id === branch.nodeIds[inBranch + 1])
      : null;
  if (nextOnPath) {
    return `The next step on this path is "${nextOnPath.name}" — ${cleanSentence(lowercaseFirst(nextOnPath.purpose || nextOnPath.description))}.`;
  }

  // Use leadsTo from library
  if (node.leadsTo && node.leadsTo.length > 0) {
    const leadExp = getExperienceById(node.leadsTo[0]);
    if (leadExp) {
      return `After this, consider moving toward "${leadExp.name}" — ${cleanSentence(lowercaseFirst(leadExp.purpose || leadExp.description))}.`;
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
  // An unverified cost is never shown as free if it could be more.
  if (cost.type === "free" && !(cost.max > 0)) return "Free (unverified)";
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
function cleanSentence(s) {
  return (s || "").replace(/\.+$/, "");
}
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

// ---- Shared skill labels (what an experience develops) ----
export const BUILD_LABELS = {
  technical: "technical ability",
  communication: "communication skills",
  leadership: "leadership",
  problem_solving: "problem-solving",
  creativity: "creativity",
  confidence: "confidence",
  research: "research skills",
  teamwork: "teamwork",
};

// ---- Why this order? Deterministic progression narrative for the roadmap ----
export function generateWhyOrder(tags, roadmap) {
  const nodes = (roadmap && roadmap.nodes) || [];
  const stages = [...new Set(nodes.map((n) => n.stage))];
  const t = tags || {};
  let opener;
  if (t.experienceLevel === "beginner") {
    opener = "You're starting out, so your path opens with accessible steps that don't require applications or prior experience";
  } else if (t.experienceLevel === "some") {
    opener = "You already have some experience, so we skipped the most introductory options and start you where you can build something concrete";
  } else {
    opener = "You already have solid experience, so we didn't start you with another introductory activity — your roadmap begins at the level you're actually at";
  }
  const middle = t.explorer
    ? ", and it front-loads low-risk ways to try things so every step gives you real evidence about what you enjoy"
    : ", and each step builds on the one before it";
  let tail = "From there it moves from independent work into collaboration and real-world exposure";
  if (stages.includes("SELECTIVE")) tail += ", then converges into a selective opportunity";
  const goal = roadmap?.goal;
  if (goal && !goal.signature) tail += `, finishing at your goal: ${goal.title}`;
  else if (goal || stages.includes("SIGNATURE")) tail += " and, finally, a project that's entirely yours";
  tail += ".";
  return `${capitalizeFirst(opener)}${middle}. ${tail}`;
}

// ---- Short personalized "why it might fit you" line for Explore ECs cards ----
export function fitSummary(exp, profile) {
  const tags = (profile && profile.tags) || {};
  const shared = (tags.interests || []).filter(
    (i) => (exp.matchTags?.interests || []).includes(i) || i === exp.category
  );
  const gains = (exp.builds || []).slice(0, 2).map((b) => BUILD_LABELS[b] || b);
  const gain = gains.length > 0 ? ` It builds ${gains.join(" and ")}.` : "";
  if (shared.length > 0) {
    return `Connects to your interest in ${shared.map((i) => capitalize(i)).join(" and ")}.${gain}`;
  }
  if (tags.explorer) return `A low-risk way to try something new.${gain}`;
  return `A complementary skill-builder for your main path.${gain}`;
}