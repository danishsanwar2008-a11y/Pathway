// Imports data/ecs.csv into the opportunities table, matching rows by slug.
//   npm run import:ecs              checks the file, then writes to the database
//   npm run import:ecs -- --dry-run checks the file and writes nothing
import { existsSync, readFileSync } from "node:fs";
import { adminClient } from "./lib/env.mjs";
import { readEcs } from "./lib/ec-rows.mjs";

const CSV_FILE = "data/ecs.csv";
const dryRun = process.argv.includes("--dry-run");

async function existingSlugs(db) {
  const slugs = new Set();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await db.from("opportunities").select("slug").range(from, from + pageSize - 1);
    if (error) {
      const hint = /slug/.test(error.message) ? " Run supabase/003_import_ready.sql first." : "";
      throw new Error(`Couldn't read the table: ${error.message}.${hint}`);
    }
    data.forEach((r) => slugs.add(r.slug));
    if (data.length < pageSize) return slugs;
  }
}

function printSummary({ added, updated, rejected }) {
  const verb = dryRun ? "Would " : "";
  console.log(`\n${dryRun ? "Dry run, nothing written.\n" : ""}${verb}${dryRun ? "add" : "Added"}: ${added}`);
  console.log(`${verb}${dryRun ? "update" : "Updated"}: ${updated}`);
  console.log(`Rejected: ${rejected.length}`);
  for (const { line, name, reasons } of rejected) {
    console.log(`\n  Line ${line}: ${name}`);
    reasons.forEach((reason) => console.log(`    - ${reason}`));
  }
}

async function main() {
  if (!existsSync(CSV_FILE)) throw new Error(`${CSV_FILE} not found. Copy data/ecs-template.csv to start.`);
  const { valid, rejected } = readEcs(readFileSync(CSV_FILE, "utf8"));
  const db = adminClient();
  const existing = await existingSlugs(db);

  let added = 0;
  let updated = 0;
  for (const { line, row } of valid) {
    const isUpdate = existing.has(row.slug);
    if (!dryRun) {
      const { error } = await db.from("opportunities").upsert(row, { onConflict: "slug" });
      if (error) {
        rejected.push({ line, name: row.name, reasons: [`the database refused it: ${error.message}`] });
        continue;
      }
    }
    if (isUpdate) updated += 1;
    else added += 1;
  }

  printSummary({ added, updated, rejected });
  if (rejected.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
});
