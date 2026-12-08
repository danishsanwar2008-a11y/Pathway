// Checks batch 9 rows (rows-gNN.json, after merge.mjs and overrides.json) against the founder's
// rules, beyond what scripts/lib/ec-rows.mjs already rejects on import:
//   - requirements start with an essay line, and first steps are present
//   - subfields belong to the row's own fields
//   - no price band without a stated price, no "free" without cost 0 and cost_verified
//   - a state only with a travel value that uses it, and no past deadline
//   - a logo source URL is present
// With --fetch it also re-reads each row's own source pages (plain fetch, no browser user
// agent, nothing gets around a block) and confirms the stated price and the place (state or
// town) appear there. Anything it can't confirm is printed for a check by hand.
//   node data/batch-9/check.mjs [--fetch]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FIELDS } from "../../src/lib/taxonomy.js";

const dir = "data/batch-9";
const today = readFileSync(join(dir, "last-verified.txt"), "utf8").trim();
const overrides = existsSync(join(dir, "overrides.json")) ? JSON.parse(readFileSync(join(dir, "overrides.json"), "utf8")) : {};
const rows = readdirSync(dir)
  .filter((f) => /^rows-g\d+\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
  .map((r) => {
    const o = { ...r, ...(overrides[r.slug] || {}) };
    for (const [k, v] of Object.entries(o)) if (v === "") delete o[k];
    return o;
  });

const subOf = Object.fromEntries(FIELDS.map((f) => [f.key, new Set(f.subfields.map((s) => s.key))]));
const list = (v) => (v ? String(v).split(";").map((s) => s.trim()).filter(Boolean) : []);
// "Essay: None (…)" with a short note is already used by 26 live ECs.
const ESSAY = /^Essay: (Required \([^()]+\)|None( \([^()]+\))?|Not listed on the official site|Not verified \([^()]+\))$/;
const STATE_NAMES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "Washington, D", FL: "Florida", GA: "Georgia", HI: "Hawai", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const problems = {};
const flag = (slug, msg) => (problems[slug] ||= []).push(msg);

for (const r of rows) {
  const s = r.slug;
  const pre = list(r.prerequisites);
  if (!pre.length || !ESSAY.test(pre[0])) flag(s, `requirements don't start with an essay line: "${pre[0] || ""}"`);
  if (!list(r.first_steps).length) flag(s, "no first steps");
  if (!r.logo_source_url) flag(s, "no logo_source_url");
  const fields = list(r.fields);
  for (const sub of list(r.subfields)) if (!fields.some((f) => subOf[f]?.has(sub))) flag(s, `subfield ${sub} doesn't belong to ${fields.join(", ")}`);
  if (r.cost_type && r.cost_type !== "variable" && r.cost == null) flag(s, `price band ${r.cost_type} with no stated price`);
  if (r.cost_type === "free" && !(Number(r.cost) === 0 && r.cost_verified === "true")) flag(s, "free without cost 0 and cost_verified");
  if (r.cost_verified === "true" && r.cost == null) flag(s, "cost_verified with no cost");
  if (r.state && !["local", "nearby", "regional"].includes(r.travel_required)) flag(s, `state ${r.state} with travel ${r.travel_required || "blank"}`);
  if (r.deadline && r.deadline < today) flag(s, `deadline ${r.deadline} has passed`);
  if (r.eligibility && !r.who_can_apply) flag(s, "eligibility with no who_can_apply");
  if (!r.official_url) flag(s, "no official_url");
}

if (process.argv.includes("--fetch")) {
  const text = async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "follow" });
      if (!res.ok) return null;
      const type = res.headers.get("content-type") || "";
      if (!/html|text|json/.test(type)) return null;
      return (await res.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
    } catch {
      return null;
    }
  };
  const pending = rows.filter((r) => r.state || (r.cost != null && Number(r.cost) > 0) || r.cost === "0");
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < pending.length) {
      const r = pending[i++];
      const urls = [...new Set([r.official_url, r.application_url, ...list(r.source_urls)].filter(Boolean))];
      const pages = (await Promise.all(urls.map(text))).filter(Boolean);
      if (!pages.length) { flag(r.slug, "no source page could be read by plain fetch (check by hand)"); continue; }
      const all = pages.join(" ");
      if (r.state) {
        const name = STATE_NAMES[r.state];
        const town = (r.location || "").split(",")[0].trim();
        const hit = all.includes(name) || new RegExp(`[ ,(]${r.state}[ .,)0-9]`).test(all) || (town.length > 3 && all.includes(town));
        if (!hit) flag(r.slug, `state ${r.state} / "${r.location || ""}" not found on its source pages`);
      }
      if (r.cost != null && Number(r.cost) > 0) {
        const n = Number(r.cost);
        const forms = [n.toLocaleString("en-US"), String(n), n.toLocaleString("en-US", { minimumFractionDigits: 2 })];
        if (!forms.some((f) => all.includes(`$${f}`) || all.includes(`$ ${f}`))) flag(r.slug, `price $${n} not found on its source pages`);
      }
      if (r.cost === "0" && !/\bfree\b|no cost|no fee|tuition-free|at no charge|\$0\b/i.test(all)) flag(r.slug, "cost 0 but no free / no cost wording on its source pages");
    }
  }));
}

const out = Object.entries(problems).sort();
writeFileSync(join(dir, "check-report.json"), JSON.stringify(Object.fromEntries(out), null, 1) + "\n");
for (const [slug, list] of out) console.log(`${slug}: ${list.join(" | ")}`);
console.log(`${rows.length} rows checked, ${out.length} with something to look at.`);
