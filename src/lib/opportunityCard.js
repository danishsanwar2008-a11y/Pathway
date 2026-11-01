// Turns a Supabase opportunity row into the experience shape that ExploreCard
// and NodeDetailPanel already render. Empty columns stay empty so the UI can
// hide them; codes become friendly labels.

// "in_person" -> "In person", "school_year" -> "School year"
export const friendly = (v) => {
  if (v == null || v === "") return null;
  const s = String(v).replace(/_/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const list = (arr) => ((arr || []).map(friendly).filter(Boolean).join(" · ") || null);

const TEAM_LABELS = { team: "Team", individual: "Individual", either: "Team or solo" };

export function opportunityToExperience(o) {
  const hasHours = o.weekly_hours_min != null && o.weekly_hours_max != null;
  return {
    id: o.id,
    fromDatabase: true,
    name: o.name,
    description: o.description,
    stage: o.stage ? o.stage.toUpperCase() : null,
    fieldLabel: list(o.fields),
    subCategory: list(o.experience_types),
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
    travelRequired: o.format === "online" ? "none" : null,
    selectivity: o.selectivity,
    applicationRequired: o.application_required,
    gradeFit: o.minimum_grade != null && o.maximum_grade != null ? { min: o.minimum_grade, max: o.maximum_grade } : null,
    teamLabel: TEAM_LABELS[o.team_or_individual] || null,
    individual: o.team_or_individual === "individual",
    howToStart: o.how_to_start,
    // Real text from the database, shown as-is in the detail panel.
    prerequisitesText: o.prerequisites,
    // The tickable checklist on roadmap cards, and the list on EC pages.
    prerequisites: o.first_steps || [],
    leadsToText: o.leads_to,
    organization: o.organization,
    logoUrl: o.logo_url,
    applicationUrl: o.application_url,
    // Only set in the database once verified for the current cycle.
    deadline: o.deadline,
    lastVerified: o.last_verified,
    formatLabel: friendly(o.format),
    location: o.location,
    seasonLabel: friendly(o.season),
    deadlineMonth: o.usual_deadline_month,
    minimumAge: o.minimum_age,
    officialUrl: o.official_url,
  };
}
