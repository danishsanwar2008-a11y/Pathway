// Reads data/ecs.csv and turns each row into a database row, or a list of reasons it
// was rejected. This file never touches the network, so it can be tested on its own.
// Allowed values match supabase/001_opportunities.sql and src/lib/taxonomy.js.
import { EXPERIENCE_TYPES_FILTER, FIELDS } from "../../src/lib/taxonomy.js";

export const COLUMNS = [
  "slug", "name", "organization", "description", "official_url", "application_url", "source", "source_urls",
  "logo_source_url", "category", "sub_category", "fields", "subfields", "experience_types", "skills", "stage",
  "opportunity_type", "selectivity", "application_required", "minimum_grade", "maximum_grade", "minimum_age",
  "format", "online_available", "location", "state", "travel_required", "cost", "cost_type", "cost_verified",
  "financial_aid", "stipend", "weekly_hours_min", "weekly_hours_max", "season", "usual_deadline_month", "deadline",
  "team_or_individual", "first_steps", "prerequisites", "leads_to", "how_to_start", "last_verified", "active",
  "featured", "eligibility", "who_can_apply",
];

const REQUIRED_COLUMNS = ["name", "opportunity_type"];

const ALLOWED = {
  stage: ["EXPLORE", "FOUNDATION", "DEVELOPMENT", "REAL_WORLD", "SELECTIVE", "SIGNATURE"],
  opportunity_type: ["experience_type", "named_opportunity"],
  selectivity: ["open", "moderate", "selective", "very_selective"],
  format: ["in_person", "online", "hybrid"],
  cost_type: ["free", "low", "moderate", "high", "variable"],
  season: ["summer", "school_year", "year_round"],
  team_or_individual: ["team", "individual", "either"],
  travel_required: ["none", "local", "nearby", "regional", "travel"],
  usual_deadline_month: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

const TAGS = {
  fields: FIELDS.map((f) => f.key),
  subfields: FIELDS.flatMap((f) => f.subfields.map((s) => s.key)),
  // Whole-program limits on who can apply (supabase/005_eligibility.sql).
  eligibility: ["girls", "boys", "us_citizen_or_pr", "lower_income", "nationality", "disability"],
  experience_types: EXPERIENCE_TYPES_FILTER.map((t) => t.key),
};

const LISTS = ["fields", "subfields", "experience_types", "skills", "first_steps", "source_urls", "eligibility"];
const BOOLEANS = ["application_required", "online_available", "cost_verified", "financial_aid", "stipend", "active", "featured"];
const INTEGERS = ["minimum_grade", "maximum_grade", "minimum_age", "weekly_hours_min", "weekly_hours_max"];
const DATES = ["deadline", "last_verified"];
const URLS = ["official_url", "application_url", "logo_source_url"];
const GRADES = ["minimum_grade", "maximum_grade"];

// A blank cell leaves these out, so a new row gets the table's default and an existing
// row keeps what it has. Most can't be NULL; who_can_apply is set by set-eligibility.mjs
// and shouldn't be wiped by re-importing an older sheet.
const NEVER_NULL = ["fields", "subfields", "experience_types", "skills", "first_steps", "cost_verified", "active", "featured", "eligibility", "who_can_apply"];

const STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));

// RFC 4180 CSV: quoted cells, doubled quotes, commas and line breaks inside quotes.
// Each record keeps the line it started on, so rejections can point to it.
export function parseCsv(text) {
  const source = text.replace(/^﻿/, "");
  const records = [];
  let record = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let startLine = 1;
  const endCell = () => {
    record.push(cell);
    cell = "";
  };
  const endRecord = () => {
    endCell();
    if (record.some((c) => c.trim() !== "")) records.push({ line: startLine, cells: record });
    record = [];
    startLine = line;
  };

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\n") line += 1;
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === ",") endCell();
    else if (ch === "\n") endRecord();
    else if (ch !== "\r") cell += ch;
  }
  if (quoted) throw new Error(`A quoted cell starting near line ${startLine} never closes.`);
  if (cell !== "" || record.length > 0) endRecord();
  return records;
}

export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const isUrl = (value) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const isRealDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

// One CSV row in, { row, errors } out. A blank cell is always NULL, never 0 or false.
export function validateRow(raw) {
  const errors = [];
  const row = {};

  for (const column of Object.keys(raw)) {
    const value = raw[column].trim();

    if (value === "") {
      if (!NEVER_NULL.includes(column)) row[column] = null;
    } else if (LISTS.includes(column)) {
      row[column] = value.split(";").map((item) => item.trim()).filter(Boolean);
      for (const item of row[column]) {
        if (TAGS[column] && !TAGS[column].includes(item)) errors.push(`${column}: "${item}" isn't an allowed value`);
        if (column === "source_urls" && !isUrl(item)) errors.push(`source_urls: "${item}" isn't a valid web address`);
      }
    } else if (ALLOWED[column]) {
      if (ALLOWED[column].includes(value)) row[column] = value;
      else errors.push(`${column}: "${value}" must be one of ${ALLOWED[column].join(", ")}`);
    } else if (BOOLEANS.includes(column)) {
      if (value === "true" || value === "false") row[column] = value === "true";
      else errors.push(`${column}: "${value}" must be true or false, or blank if unknown`);
    } else if (INTEGERS.includes(column)) {
      if (/^\d+$/.test(value)) row[column] = Number(value);
      else errors.push(`${column}: "${value}" must be a whole number, or blank if unknown`);
    } else if (column === "cost") {
      if (/^\d+(\.\d{1,2})?$/.test(value)) row.cost = Number(value);
      else errors.push(`cost: "${value}" must be a plain number like 250 or 0, or blank if unknown`);
    } else if (DATES.includes(column)) {
      if (isRealDate(value)) row[column] = value;
      else errors.push(`${column}: "${value}" must be a real date written YYYY-MM-DD`);
    } else if (URLS.includes(column)) {
      if (isUrl(value)) row[column] = value;
      else errors.push(`${column}: "${value}" isn't a valid web address`);
    } else if (column === "state") {
      if (STATES.has(value)) row.state = value;
      else errors.push(`state: "${value}" must be a two-letter US state code`);
    } else {
      row[column] = value;
    }
  }

  if (!row.name) errors.push("name is required");
  if (!row.opportunity_type && !errors.some((e) => e.startsWith("opportunity_type"))) errors.push("opportunity_type is required");

  row.slug = row.slug || (row.name ? slugify(row.name) : null);
  if (!row.slug) errors.push("slug is blank and can't be made from the name");
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug)) errors.push(`slug: "${row.slug}" must use lowercase letters, numbers, and single hyphens`);

  if (row.minimum_grade != null && row.maximum_grade != null && row.minimum_grade > row.maximum_grade) errors.push("minimum_grade is above maximum_grade");
  for (const column of GRADES) {
    if (row[column] != null && (row[column] < 1 || row[column] > 12)) errors.push(`${column}: ${row[column]} must be between 1 and 12`);
  }
  if (row.weekly_hours_min != null && row.weekly_hours_max != null && row.weekly_hours_min > row.weekly_hours_max) errors.push("weekly_hours_min is above weekly_hours_max");

  // No guessing: a cost marked verified needs a number, and "free" can't have a price.
  if (row.cost_verified === true && row.cost == null) errors.push("cost_verified is true but cost is blank");
  if (row.cost_type === "free" && row.cost > 0) errors.push(`cost_type is free but cost is ${row.cost}`);

  // Named opportunities need an official URL, a source, and a last verified date.
  if (row.opportunity_type === "named_opportunity") {
    if (!row.official_url) errors.push("a named opportunity needs official_url");
    if (!row.last_verified) errors.push("a named opportunity needs last_verified");
    if (!row.source && !row.source_urls?.length) errors.push("a named opportunity needs source or source_urls");
  }

  return { row, errors };
}

// The whole CSV file. Bad columns stop everything; bad rows are rejected one by one.
export function readEcs(csvText) {
  return readRecords(parseCsv(csvText));
}

// Allowed values for the spreadsheet's dropdowns and its "Allowed values" sheet.
export const CHOICES = { ...ALLOWED, ...Object.fromEntries(BOOLEANS.map((c) => [c, ["true", "false"]])) };
export const TAG_CHOICES = TAGS;

// Records are { line, cells } with the header first, from a CSV or a spreadsheet.
export function readRecords(records) {
  if (records.length === 0) throw new Error("The file is empty.");
  const header = records[0].cells.map((c) => c.trim());

  const unknown = header.filter((c) => !COLUMNS.includes(c));
  if (unknown.length) throw new Error(`Unknown columns: ${unknown.join(", ")}. Compare with data/ecs-template.csv.`);
  const repeated = header.filter((c, i) => header.indexOf(c) !== i);
  if (repeated.length) throw new Error(`Columns appear twice: ${repeated.join(", ")}.`);
  const missing = REQUIRED_COLUMNS.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`Missing required columns: ${missing.join(", ")}.`);

  const valid = [];
  const rejected = [];
  const seen = new Map();

  for (const { line, cells } of records.slice(1)) {
    const label = cells[header.indexOf("name")]?.trim() || "(no name)";
    if (cells.length !== header.length) {
      rejected.push({ line, name: label, reasons: [`has ${cells.length} cells, but the header has ${header.length}`] });
      continue;
    }
    const { row, errors } = validateRow(Object.fromEntries(header.map((column, i) => [column, cells[i]])));
    if (row.slug && seen.has(row.slug)) errors.push(`slug "${row.slug}" is already used on line ${seen.get(row.slug)}`);
    if (errors.length) rejected.push({ line, name: label, reasons: errors });
    else {
      seen.set(row.slug, line);
      valid.push({ line, row });
    }
  }
  return { valid, rejected };
}
