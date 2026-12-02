// Merges the research agents' gN.json files into the files make-ec-sheet.mjs reads:
// rows-gNN.json (one per group), review.json and not-added.json. It also checks for
// duplicates against live ECs and across groups, ignoring a leading "The" and punctuation.
//   node data/batch-8/merge.mjs <live-names.json>
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = "data/batch-8";
const live = JSON.parse(readFileSync(process.argv[2], "utf8"));
const norm = (s = "") => s.toLowerCase().replace(/^the\s+/, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
const liveNames = new Map(live.map(([slug, name]) => [norm(name), slug]));
const liveSlugs = new Set(live.map(([slug]) => slug));
const ALLOWED_ELIGIBILITY = ["girls", "boys", "us_citizen_or_pr", "lower_income", "nationality"];

const groups = readdirSync(dir).filter((f) => /^g\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)));
const seen = new Map();
const review = [];
const notAdded = [];
let total = 0;

for (const file of groups) {
  const g = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const kept = [];
  for (const row of g.rows || []) {
    const dupe = liveSlugs.has(row.slug) ? row.slug : liveNames.get(norm(row.name));
    if (dupe) { notAdded.push({ group: file, name: row.name, reason: `Already live as ${dupe}` }); continue; }
    if (seen.has(row.slug) || seen.has(norm(row.name))) { notAdded.push({ group: file, name: row.name, reason: `Same program as a row in ${seen.get(row.slug) || seen.get(norm(row.name))}` }); continue; }
    seen.set(row.slug, file);
    seen.set(norm(row.name), file);
    // Residence is never eligibility; only the allowed whole-program limits stay.
    if (row.eligibility) {
      const limits = row.eligibility.split(/;\s*|,\s*/).filter((e) => ALLOWED_ELIGIBILITY.includes(e));
      if (limits.length) row.eligibility = limits.join("; ");
      else { delete row.eligibility; delete row.who_can_apply; }
    }
    for (const [k, v] of Object.entries(row)) if (v === "" || v == null) delete row[k];
    kept.push(row);
  }
  total += kept.length;
  writeFileSync(join(dir, `rows-g${file.slice(1, -5).padStart(2, "0")}.json`), JSON.stringify(kept, null, 1) + "\n");
  for (const r of g.review || []) review.push({ slug: r.slug, reason: r.reason });
  for (const s of g.skip || []) notAdded.push({ group: file, name: s.name, reason: s.reason });
}

writeFileSync(join(dir, "review.json"), JSON.stringify(review, null, 1) + "\n");
writeFileSync(join(dir, "not-added.json"), JSON.stringify(notAdded, null, 1) + "\n");
console.log(`${groups.length} groups, ${total} rows kept, ${notAdded.length} not added, ${review.length} review notes.`);
