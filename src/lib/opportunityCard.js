// Turns a Supabase opportunity row into the experience shape that ExploreCard
// and NodeDetailPanel already render. Empty columns stay empty so the UI can
// hide them; codes become friendly labels.

import { EXPERIENCE_TYPES_FILTER } from "./taxonomy";

// "in_person" -> "In person", "school_year" -> "School year"
export const friendly = (v) => {
  if (v == null || v === "") return null;
  const s = String(v).replace(/_/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const list = (arr) => ((arr || []).map(friendly).filter(Boolean).join(" · ") || null);

const typeLabel = (key) => EXPERIENCE_TYPES_FILTER.find((t) => t.key === key)?.label || friendly(key);

const TEAM_LABELS = { team: "Team", individual: "Individual", either: "Team or solo" };

export function opportunityToExperience(o) {
  const hasHours = o.weekly_hours_min != null && o.weekly_hours_max != null;
  return {
    id: o.id,
    slug: o.slug,
    fromDatabase: true,
    name: o.name,
    description: o.description,
    stage: o.stage ? o.stage.toUpperCase() : null,
    fieldLabel: list(o.fields),
    subCategory: list(o.experience_types),
    // The stored columns Explore filters on.
    fields: o.fields || [],
    subfields: o.subfields || [],
    experienceTypes: o.experience_types || [],
    experienceLabels: (o.experience_types || []).map(typeLabel),
    format: o.format,
    season: o.season,
    teamOrIndividual: o.team_or_individual,
    minGrade: o.minimum_grade,
    maxGrade: o.maximum_grade,
    // Skills feed "What you'll gain" and the card's fit line.
    builds: (o.skills || []).map((s) => s.toLowerCase()),
    // An unverified cost is never treated as free. max: Infinity keeps it out
    // of every budget filter; formatCost() shows "Cost not verified".
    cost:
      o.cost_verified && o.cost != null
        ? { min: Number(o.cost), max: Number(o.cost), type: Number(o.cost) === 0 ? "free" : undefined, verified: true, stipend: o.stipend, financialAid: o.financial_aid }
        : { max: Infinity, verified: false, stipend: o.stipend, financialAid: o.financial_aid },
    weeklyHours: hasHours ? { min: o.weekly_hours_min, max: o.weekly_hours_max } : null,
    onlineAvailable: o.format === "online" || o.format === "hybrid",
    travelRequired: o.travel_required,
    selectivity: o.selectivity,
    applicationRequired: o.application_required,
    gradeFit: o.minimum_grade != null && o.maximum_grade != null ? { min: o.minimum_grade, max: o.maximum_grade } : null,
    teamLabel: TEAM_LABELS[o.team_or_individual] || null,
    individual: o.team_or_individual === "individual",
    howToStart: o.how_to_start,
    // What the application asks for (essay, letters, fees), one item per ";" in the database.
    requirements: o.prerequisites ? o.prerequisites.split(";").map((item) => item.trim()).filter(Boolean) : [],
    // The tickable checklist on roadmap cards, and the list on EC pages.
    prerequisites: o.first_steps || [],
    leadsToText: o.leads_to,
    organization: o.organization,
    logoUrl: o.logo_url,
    applicationUrl: o.application_url,
    // Only set in the database once verified for the current cycle.
    deadline: o.deadline,
    lastVerified: o.last_verified,
    location: o.location,
    seasonLabel: friendly(o.season),
    deadlineMonth: o.usual_deadline_month,
    minimumAge: o.minimum_age,
    officialUrl: o.official_url,
    // Who can apply, from the official page (supabase/005_eligibility.sql).
    eligibility: o.eligibility || [],
    whoCanApply: o.who_can_apply || null,
  };
}
