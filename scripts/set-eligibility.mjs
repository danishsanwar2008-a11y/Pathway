// Sets who can apply (eligibility, who_can_apply) on every EC from data/eligibility.json.
// ECs not in the file are set to open to anyone. Needs supabase/005_eligibility.sql.
//
//   node scripts/set-eligibility.mjs --dry-run   show what would change
//   node scripts/set-eligibility.mjs             write it
import { readFileSync } from "node:fs";
import { adminClient } from "./lib/env.mjs";

const dryRun = process.argv.includes("--dry-run");
const ALLOWED = ["girls", "boys", "us_citizen_or_pr", "lower_income", "nationality", "disability"];
const { _about, ...list } = JSON.parse(readFileSync("data/eligibility.json", "utf8"));

const db = adminClient();
const { data: rows, error } = await db.from("opportunities").select("id, slug, eligibility, who_can_apply");
if (error) {
  console.error(error.message.includes("eligibility") ? "Run supabase/005_eligibility.sql in the Supabase SQL editor first." : error.message);
  process.exit(1);
}

const slugs = new Set(rows.map((r) => r.slug));
const unknown = Object.keys(list).filter((s) => !slugs.has(s));
const bad = Object.entries(list).filter(([, v]) => !v.eligibility?.length || v.eligibility.some((e) => !ALLOWED.includes(e)) || !v.who_can_apply);
if (unknown.length || bad.length) {
  if (unknown.length) console.error("Not in the database:", unknown.join(", "));
  if (bad.length) console.error("Bad entries:", bad.map(([s]) => s).join(", "));
  process.exit(1);
}

const changes = rows
  .map((r) => ({ r, next: list[r.slug] || { eligibility: [], who_can_apply: null } }))
  .filter(({ r, next }) => JSON.stringify(r.eligibility || []) !== JSON.stringify(next.eligibility) || (r.who_can_apply || null) !== next.who_can_apply);

console.log(`${Object.keys(list).length} limited ECs in the file; ${changes.length} rows to change.`);
for (const { r, next } of changes) console.log(`  ${r.slug}: ${next.eligibility.join(", ") || "open to anyone"}`);
if (dryRun) {
  console.log("\nDry run, nothing written.");
  process.exit(0);
}

for (const { r, next } of changes) {
  const { error: e } = await db.from("opportunities").update(next).eq("id", r.id);
  if (e) {
    console.error(`${r.slug}: ${e.message}`);
    process.exit(1);
  }
}
console.log("\nDone.");
