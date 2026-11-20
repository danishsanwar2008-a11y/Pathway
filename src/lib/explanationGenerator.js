// Explanation Generator: deterministic templates for WHY YOU / WHY NOW / WHAT NEXT /
// THIS WEEK. They use only the student's own answers and what's stored about the EC
// (fields, topics, kind of experience, stage, skills, leads to, first steps), never claims
// about a program that aren't in the database. When the student confirmed tags from their
// writing, the templates mention them and quote the student's own words.

import { goalById } from "../data/goals";
import { FIELD_SUBFIELDS, subfieldLabel } from "./quizData";
import { scoringContext } from "./ecScoring";
import { ecById } from "./ecCatalog";

export function generateExplanations(node, roadmap, profile) {
  return {
    whyYou: whyYou(node, profile),
    whyNow: whyNow(node, profile),
    whatYoullLearn: whatYoullLearn(node),
    whatNext: whatNext(node, roadmap, profile),
    thisWeek: thisWeek(node),
  };
}

// ECs added from Explore don't carry scoring signals; the catalog has them.
const signalsOf = (node) => node.signals || ecById(node.id)?.signals || null;
const fieldLabel = (f) => FIELD_SUBFIELDS[f]?.label?.replace(" / ", " and ") || null;
const listOf = (items) => (items.length <= 1 ? items[0] || "" : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

// Confirmed tags from the student's writing that relate to this item. An item with
// none of them never gets a quote, so we never quote something unrelated.
function heardFor(node, profile) {
  const related = signalsOf(node)?.interests || [node.category];
  const shared = (profile?.tags?.aiInterests || []).filter((i) => related.includes(i));
  const quote = (profile?.aiQuotes || []).find((q) => q.interests.some((i) => shared.includes(i)));
  return { shared, quote };
}

function heardLine(node, profile) {
  const { shared, quote } = heardFor(node, profile);
  if (quote) return `You told us "${quote.text}", and this connects to that. `;
  if (shared.length > 0) return `This connects to what you told us about ${shared.join(" and ")}. `;
  return "";
}

function whyYou(node, profile) {
  const tags = profile?.tags || {};
  const s = signalsOf(node);
  const reasons = [];
  if (s) {
    const ctx = scoringContext(
      { subfields: [], aiSubfields: [], experienceTypes: [], aiExperienceTypes: [], ...tags },
      tags.directionFields || [],
      {}
    );
    const fields = s.quizFields.filter((f) => ctx.fields.includes(f)).map(fieldLabel).filter(Boolean);
    const topics = s.subfields.filter((x) => ctx.subfields.includes(x)).map(subfieldLabel).filter(Boolean);
    if (fields.length) reasons.push(`you chose ${listOf(fields)}`);
    if (topics.length) reasons.push(`it covers ${listOf(topics.slice(0, 2)).toLowerCase()}, which you picked`);
    const kinds = s.types.map((t, i) => (ctx.wantedTypes.has(t) ? (node.experienceLabels || [])[i] : null)).filter(Boolean);
    if (kinds.length) reasons.push(`it's a ${kinds[0].toLowerCase()}, the kind of experience you said sounds exciting`);
    if (!reasons.length && tags.explorer && s.open) reasons.push("you're exploring, and it's open to everyone");
  }
  const because = reasons.length ? listOf(reasons) : "your overall direction";

  let level;
  if (["REAL_WORLD", "SELECTIVE", "SIGNATURE"].includes(node.stage)) level = "It sits later on your map, after the steps that prepare you for it.";
  else if (tags.experienceLevel === "beginner") level = `You're just starting out, so this is a realistic first step${s?.open ? ", and it's open to everyone" : ""}.`;
  else if (tags.experienceLevel === "some") level = "You already have some experience, so this builds on what you've started.";
  else level = "You already have solid experience, so this is a natural next step.";

  return `${heardLine(node, profile)}You're seeing this because ${because}. ${level}`;
}

function whyNow(node, profile) {
  const { shared } = heardFor(node, profile);
  const note = shared.length > 0 ? ` It's a good moment for this, since you said you're into ${shared.join(" and ")}.` : "";
  return `${whyNowForStage(node)}${note}`;
}

// About the student's map, not claims about the program.
function whyNowForStage(node) {
  const when = node.applicationRequired === false ? "take part" : "apply";
  switch (node.stage) {
    case "EXPLORE":
      return "You're still exploring, so now is a good time to try something and see what you enjoy before committing to one direction.";
    case "FOUNDATION":
      return "This is a realistic place to start, and it builds a base the later steps on your map use.";
    case "DEVELOPMENT":
      return "You're ready to go beyond the basics and build a skill or piece of work you can point to.";
    case "REAL_WORLD":
      return "By this point, your earlier steps give you enough to work on real problems with real people.";
    case "SELECTIVE":
      return `It comes after your earlier steps on purpose, so you have work and experience to show when you ${when}.`;
    case "SIGNATURE":
      return "This is where everything you've built comes together: one piece of work that reflects who you are and what you can do.";
    default:
      return "This is a realistic next step for where you are now.";
  }
}

// The EC's stored skills, then its description once the detail panel has loaded it.
function whatYoullLearn(node) {
  const builds = (node.builds || []).map((b) => BUILD_LABELS[b] || b);
  const lead = builds.length ? `This develops ${listOf(builds.slice(0, 3))}.` : "";
  return [lead, node.description].filter(Boolean).join(" ");
}

function whatNext(node, roadmap, profile) {
  const { shared } = heardFor(node, profile);
  const edge = (roadmap.edges || []).find((e) => e.from === node.id);
  const onMap = edge && (roadmap.nodes || []).find((n) => n.id === edge.to);
  const next = onMap
    ? `Next on your map: "${onMap.name}".`
    : node.leadsToText
      ? `Where it can lead: ${cleanSentence(node.leadsToText)}.`
      : "As you finish it, you'll have a clearer sense of what to go deeper into next.";
  if (shared.length === 0) return next;
  const goal = goalById(profile?.tags?.aiGoal)?.label || profile?.aiGoalText;
  const tail = goal ? ` Keep your goal in mind: ${goal}.` : ` That keeps building on your interest in ${shared.join(" and ")}.`;
  return `${next}${tail}`;
}

// The first of the EC's first steps.
function thisWeek(node) {
  const first = (node.prerequisites || [])[0];
  return first ? `${cleanSentence(first)}.` : node.howToStart || "Take the first small step this week.";
}

// ---- Cost / time formatting helpers ----
const dollars = (n) => `$${Number(n).toLocaleString("en-US")}`;

export function formatCost(cost) {
  if (!cost) return "Not verified";
  if (cost.type === "free" && cost.verified) return "Free";
  // An unverified cost is never shown as free if it could be more.
  if (cost.type === "free" && !(cost.max > 0)) return "Free (unverified)";
  if (cost.min === 0 && cost.max > 0) {
    return cost.verified ? `Up to ${dollars(cost.max)}` : `Up to ${dollars(cost.max)} (unverified)`;
  }
  if (cost.min > 0 && cost.max > 0) {
    if (cost.verified && cost.min === cost.max) return dollars(cost.min);
    return cost.verified ? `${dollars(cost.min)}–${dollars(cost.max)}` : `${dollars(cost.min)}–${dollars(cost.max)} (unverified)`;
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

function cleanSentence(s) {
  return (s || "").replace(/\.+$/, "");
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

// ---- Why this order? A short summary of how the roadmap is laid out ----
export function generateWhyOrder(tags, roadmap) {
  const nodes = (roadmap && roadmap.nodes) || [];
  const stages = new Set(nodes.map((n) => n.stage));
  const t = tags || {};
  let opener;
  if (roadmap?.unsure) opener = "You told us you're not sure yet, so your map starts with beginner ECs that are open to everyone, across different areas";
  else if (t.experienceLevel === "beginner") opener = "You're starting out, so your map opens with beginner-friendly ECs";
  else if (t.experienceLevel === "some") opener = "You already have some experience, so your map skips the most introductory ECs";
  else opener = "You already have solid experience, so your map starts at the level you're actually at";
  const middle = roadmap?.unsure ? "" : t.explorer ? ", spread across different areas so you can find out what you enjoy" : ", and each year builds on the one before";
  let tail = "Later years step up to harder work";
  if (stages.has("SELECTIVE")) tail += ", including selective programs";
  const goal = roadmap?.goal;
  tail += goal && !goal.signature ? `, finishing at your goal: ${goal.title}` : ", finishing with a project that's entirely yours";
  return `${opener}${middle}. ${tail}.`;
}
