// EC library data access. Every page reads Opportunities through these
// functions, so the source can change without touching any UI code.
// Backed by the Supabase `opportunities` table (supabase/001_opportunities.sql).
// Field shape: docs/entities/Opportunity.jsonc.
//
// These never throw: if Supabase is unreachable or not configured, they log
// and return empty results so the rest of the site keeps working.

import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// No login in Phase 1, so don't keep an auth session in localStorage.
const supabase =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: false } }) : null;

if (!supabase) {
  console.warn("[db] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set; EC data will be empty.");
}

const ARRAY_COLUMNS = new Set(["fields", "subfields", "experience_types", "skills"]);

const active = (columns = "*", options) =>
  supabase.from("opportunities").select(columns, options).eq("active", true);

async function run(query, fallback) {
  if (!supabase) return fallback;
  const { data, count, error } = await query();
  if (error) {
    console.error("[db]", error.message);
    return fallback;
  }
  return count ?? data ?? fallback;
}

// Case-insensitive match on name, organization, description, or category.
export async function searchOpportunities(q, { limit = 50 } = {}) {
  // Drop LIKE wildcards and characters that would break the quoted filter value.
  const term = (q || "").replace(/[\\"%_*]/g, "").trim();
  if (!term) return [];
  const pattern = `"%${term}%"`;
  return run(
    () =>
      active()
        .or(`name.ilike.${pattern},organization.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern},sub_category.ilike.${pattern}`)
        .order("name")
        .limit(limit),
    []
  );
}

export async function getOpportunityBySlug(slug) {
  return run(() => active().eq("slug", slug).maybeSingle(), null);
}

export async function featured(limit = 30) {
  return run(
    () => active().order("featured", { ascending: false }).order("name").limit(limit),
    []
  );
}

export async function count() {
  return run(() => active("id", { count: "exact", head: true }), 0);
}

// Every active EC, with only the columns the roadmap engine and roadmap cards use.
// Longer text (description, requirements, how to start) is loaded per EC when a
// student opens it. Nothing about the student is sent: matching happens on the device.
const ROADMAP_COLUMNS = [
  "id", "slug", "name", "organization", "fields", "subfields", "experience_types", "skills",
  "stage", "selectivity", "application_required", "minimum_grade", "maximum_grade",
  "minimum_age", "format", "online_available", "location", "state", "travel_required",
  "cost", "cost_type", "cost_verified", "financial_aid", "stipend", "weekly_hours_min",
  "weekly_hours_max", "season", "usual_deadline_month", "deadline", "team_or_individual",
  "first_steps", "leads_to", "logo_url", "last_verified", "official_url", "application_url",
  "eligibility", "who_can_apply",
].join(",");
const PAGE = 1000; // Supabase returns at most 1,000 rows per request.

export async function listForRoadmap() {
  if (!supabase) return [];
  const rows = [];
  try {
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await active(ROADMAP_COLUMNS).order("slug").range(from, from + PAGE - 1);
      if (error) throw error;
      rows.push(...data);
      if (data.length < PAGE) return rows;
    }
  } catch (error) {
    console.error("[db]", error.message);
    return [];
  }
}

// Exact-match filters; an array field matches when it contains the value.
export async function listOpportunities(filters = {}, { limit = 50 } = {}) {
  return run(() => {
    let query = active();
    for (const [k, v] of Object.entries(filters)) {
      query = ARRAY_COLUMNS.has(k) ? query.contains(k, [v]) : query.eq(k, v);
    }
    return query.order("name").limit(limit);
  }, []);
}
