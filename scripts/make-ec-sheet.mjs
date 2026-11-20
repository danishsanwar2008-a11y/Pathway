// Builds a formatted EC spreadsheet from research JSON files.
//   node scripts/make-ec-sheet.mjs <folder with rows-*.json> <output.xlsx>
// Each JSON file is an array of rows keyed by column name. Rows get the defaults every
// named EC needs (source, last_verified, active...), and an optional review.json in the
// same folder ([{ slug, reason }]) becomes the Spot-check sheet.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readRecords, COLUMNS } from "./lib/ec-rows.mjs";
import { writeEcSheet } from "./lib/ec-xlsx.mjs";

const [folder, output] = process.argv.slice(2);
if (!folder || !output) {
  console.error("Usage: node scripts/make-ec-sheet.mjs <folder> <output.xlsx>");
  process.exit(1);
}

const DEFAULTS = {
  opportunity_type: "named_opportunity",
  source: "official_site",
  cost_verified: "false",
  active: "true",
  featured: "false",
};

const files = readdirSync(folder).filter((f) => /^rows-.*\.json$/.test(f)).sort();
const skip = existsSync(join(folder, "skip.json")) ? new Set(JSON.parse(readFileSync(join(folder, "skip.json"), "utf8"))) : new Set();
const lastVerified = existsSync(join(folder, "last-verified.txt")) ? readFileSync(join(folder, "last-verified.txt"), "utf8").trim() : null;

// overrides.json: { slug: { column: value } }, applied last (fixes after review).
const overrides = existsSync(join(folder, "overrides.json")) ? JSON.parse(readFileSync(join(folder, "overrides.json"), "utf8")) : {};

const rows = files
  .flatMap((f) => JSON.parse(readFileSync(join(folder, f), "utf8")))
  .filter((row) => !skip.has(row.slug))
  .map((row) => ({ ...DEFAULTS, ...(lastVerified ? { last_verified: lastVerified } : {}), ...row, ...(overrides[row.slug] || {}) }));

const missingOverrides = Object.keys(overrides).filter((slug) => !rows.some((r) => r.slug === slug));
if (missingOverrides.length) console.log(`Overrides for rows not in this batch: ${missingOverrides.join(", ")}`);
const noRequirements = rows.filter((r) => !r.prerequisites).map((r) => r.slug);
if (noRequirements.length) console.log(`Rows with no application requirements: ${noRequirements.join(", ")}`);

const unknown = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => !COLUMNS.includes(k));
if (unknown.length) throw new Error(`Unknown columns in the research files: ${unknown.join(", ")}`);

// Check every row with the same rules the import uses before writing the sheet.
const records = [{ line: 1, cells: COLUMNS }, ...rows.map((r, i) => ({ line: i + 2, cells: COLUMNS.map((c) => r[c] ?? "") }))];
const { valid, rejected } = readRecords(records);
for (const { line, name, reasons } of rejected) console.log(`Row ${line} ${name}: ${reasons.join("; ")}`);

const byslug = new Map(rows.map((r) => [r.slug, r]));
const reviewFile = join(folder, "review.json");
const review = existsSync(reviewFile)
  ? JSON.parse(readFileSync(reviewFile, "utf8")).map(({ slug, reason }) => ({ slug, name: byslug.get(slug)?.name ?? "(not in this batch)", reason }))
  : [];

await writeEcSheet(output, rows, review);
console.log(`Wrote ${output}: ${rows.length} rows (${valid.length} valid, ${rejected.length} with problems), ${review.length} to spot-check.`);
