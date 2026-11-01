// What Explore cards and EC pages show about an EC. Library ECs and database ECs both
// come through here. Anything unknown stays empty so the page can leave it out: nothing
// is ever guessed. Cost is the exception, because unknown cost must read "Not verified".
import { formatCost, formatHours, formatSelectivity, formatTravel } from "./explanationGenerator";
import { STAGE_LABELS } from "./experienceLibrary";
import { friendly } from "./opportunityCard";

export const stageName = (stage) => STAGE_LABELS[stage] || friendly(stage);

// Initials for the logo square: "Society for Science" → "SS".
export function initialsOf(name = "") {
  const words = name.split(/[\s/&·]+/).filter((w) => /^[A-Za-z0-9]/.test(w) && !/^(of|the|and|for)$/i.test(w));
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "EC";
}

export function formatLabel(ec) {
  if (ec.formatLabel) return ec.formatLabel;
  if (ec.onlineAvailable === undefined) return null;
  if (!ec.onlineAvailable) return "In person";
  return ec.travelRequired === "none" ? "Online" : "Hybrid";
}

export const eligibilityLabel = (ec) => (ec.gradeFit ? `Grades ${ec.gradeFit.min}–${ec.gradeFit.max}` : null);

export const locationLabel = (ec) => ec.location || (ec.travelRequired ? formatTravel(ec.travelRequired) : null);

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

const rowsFrom = (pairs) => pairs.filter(([, value]) => value).map(([label, value]) => ({ label, value }));

// The five rows on an Explore card.
export function cardRows(ec) {
  return rowsFrom([
    ["Cost", formatCost(ec.cost)],
    ["Eligibility", eligibilityLabel(ec)],
    ["Format", formatLabel(ec)],
    ["Location", locationLabel(ec)],
    ["Deadline", deadlineLabel(ec)],
  ]);
}

// Everything on the full EC page.
export function detailRows(ec) {
  const application = ec.applicationRequired === undefined || ec.applicationRequired === null ? null : ec.applicationRequired ? "Required" : "None";
  const style = ec.teamLabel || (ec.fromDatabase || ec.individual === undefined ? null : ec.individual ? "Individual" : "Team");
  const paid = ec.cost?.stipend === undefined || ec.cost?.stipend === null ? null : ec.cost.stipend ? "Pays a stipend" : "Unpaid";
  return [
    ...cardRows(ec),
    ...rowsFrom([
      ["Usual deadline", ec.deadline ? null : ec.deadlineMonth],
      ["Time", ec.weeklyHours ? formatHours(ec.weeklyHours) : null],
      ["When", ec.seasonLabel],
      ["Selectivity", ec.selectivity ? formatSelectivity(ec.selectivity) : null],
      ["Application", application],
      ["Style", style],
      ["Minimum age", ec.minimumAge],
      ["Paid", paid],
      ["Financial aid", ec.cost?.financialAid ? "Available" : null],
    ]),
  ];
}

export function cardTags(ec, levelLabel) {
  return [ec.subCategory, levelLabel, ...(ec.tags || [])].filter(Boolean);
}
