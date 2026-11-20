// What Explore cards and EC pages show about an EC, all from its database row. Anything
// blank returns null so the page leaves it out, and nothing is ever guessed.
import { formatHours, formatSelectivity, formatTravel } from "./explanationGenerator";
import { STAGE_LABELS } from "./experienceLibrary";
import { friendly } from "./opportunityCard";

export const stageName = (stage) => STAGE_LABELS[stage] || friendly(stage);

// Initials for the logo square: "Society for Science" → "SS".
export function initialsOf(name = "") {
  const words = name.split(/[\s/&·]+/).filter((w) => /^[A-Za-z0-9]/.test(w) && !/^(of|the|and|for)$/i.test(w));
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "EC";
}

export const formatLabel = (ec) => friendly(ec.format);

export function gradesLabel({ minGrade, maxGrade }) {
  if (minGrade != null && maxGrade != null) return minGrade === maxGrade ? `Grade ${minGrade}` : `Grades ${minGrade}–${maxGrade}`;
  if (minGrade != null) return `Grade ${minGrade} and up`;
  if (maxGrade != null) return `Up to grade ${maxGrade}`;
  return null;
}

export const eligibilityLabel = (ec) =>
  [gradesLabel(ec), ec.minimumAge != null ? `Age ${ec.minimumAge}+` : null].filter(Boolean).join(" · ") || null;

export function locationLabel({ location, state, travelRequired }) {
  if (location) return state && !location.includes(state) ? `${location}, ${state}` : location;
  return state || (travelRequired ? formatTravel(travelRequired) : null);
}

// Only a verified amount is shown. An unknown cost is left out, never assumed free.
export function costLabel({ cost }) {
  if (!cost?.verified) return null;
  return cost.max === 0 ? "Free" : `$${cost.max.toLocaleString()}`;
}

// The database only holds `deadline` once it's verified for the current cycle, so a
// date here is safe to count down to. A passed deadline shows nothing.
export function deadlineLabel(ec, now = new Date()) {
  if (!ec.deadline) return null;
  const date = new Date(`${ec.deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((date - today) / 86400000);
  if (days < 0) return null;
  const when = date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (days === 0) return `${when} · Due today`;
  return `${when} · ${days} ${days === 1 ? "day" : "days"} left`;
}

// A verified date, flagged when it's over a year old so stale data is labeled.
export function lastVerifiedLabel(ec, now = new Date()) {
  if (!ec.lastVerified) return null;
  const date = new Date(`${ec.lastVerified}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const when = date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  const stale = now - date > 365 * 86400000;
  return stale ? `Last verified ${when}. This may be out of date.` : `Last verified ${when}`;
}

const rowsFrom = (pairs) => pairs.filter(([, value]) => value != null && value !== "").map(([label, value]) => ({ label, value }));

// The rows on an Explore card.
export function cardRows(ec) {
  return rowsFrom([
    // Who can apply, when the official page limits it (girls only, US citizens, ...).
    ["Who can apply", ec.whoCanApply],
    ["Cost", costLabel(ec)],
    ["Eligibility", eligibilityLabel(ec)],
    ["Format", formatLabel(ec)],
    ["Location", locationLabel(ec)],
    ["Deadline", deadlineLabel(ec)],
  ]);
}

// Everything on the full EC page.
export function detailRows(ec) {
  const application = ec.applicationRequired == null ? null : ec.applicationRequired ? "Required" : "None";
  return rowsFrom([
    ["Who can apply", ec.whoCanApply],
    ["Eligibility", eligibilityLabel(ec)],
    ["Format", formatLabel(ec)],
    ["Location", locationLabel(ec)],
    ["Cost", costLabel(ec)],
    ["Financial aid", ec.cost?.financialAid ? "Available" : null],
    ["Stipend", ec.cost?.stipend ? "Pays a stipend" : null],
    ["Deadline", deadlineLabel(ec)],
    ["Usual deadline", deadlineLabel(ec) ? null : ec.deadlineMonth],
    ["When", ec.seasonLabel],
    ["Time", ec.weeklyHours ? formatHours(ec.weeklyHours) : null],
    ["Selectivity", ec.selectivity ? formatSelectivity(ec.selectivity) : null],
    ["Application", application],
    ["Team or solo", ec.teamLabel],
  ]);
}

export const cardTags = (ec) => [...new Set([...(ec.experienceLabels || []), stageName(ec.stage)].filter(Boolean))];
