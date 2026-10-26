// EC library data access. Every page reads Opportunities through these
// functions, so the source can move from the static JSON file to a real
// database (e.g. Supabase) later without touching any UI code.
// Field shape: docs/entities/Opportunity.jsonc.

import opportunities from "@/data/opportunities.json";

const active = () => opportunities.filter((o) => o.active === true);

const matches = (value, term) =>
  typeof value === "string" && value.toLowerCase().includes(term);

// Case-insensitive match on name, category or sub_category.
export async function searchOpportunities(q, { limit = 50 } = {}) {
  const term = (q || "").trim().toLowerCase();
  if (!term) return [];
  return active()
    .filter((o) => matches(o.name, term) || matches(o.category, term) || matches(o.sub_category, term))
    .slice(0, limit);
}

export async function featured(limit = 30) {
  return active().slice(0, limit);
}

export async function count() {
  return active().length;
}

// Exact-match filters; an array field matches when it contains the value.
export async function listOpportunities(filters = {}, { limit = 50 } = {}) {
  return active()
    .filter((o) =>
      Object.entries(filters).every(([k, v]) =>
        Array.isArray(o[k]) ? o[k].includes(v) : o[k] === v
      )
    )
    .slice(0, limit);
}
