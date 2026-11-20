// Reads and writes the EC spreadsheet (.xlsx). Validation lives in ec-rows.mjs, so a
// spreadsheet row is checked exactly like a CSV row.
import ExcelJS from "exceljs";
import { CHOICES, COLUMNS, TAG_CHOICES } from "./ec-rows.mjs";

const SHEET = "ECs";
const WIDE = new Set(["description", "first_steps", "prerequisites", "leads_to", "how_to_start", "source_urls"]);
const NUMBERS = new Set(["minimum_grade", "maximum_grade", "minimum_age", "weekly_hours_min", "weekly_hours_max", "cost"]);

// A cell's value as plain text. Excel can turn typed values into numbers, booleans,
// dates or links, so each is turned back into the text the validator expects.
function cellText(value) {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    if (value.richText) return value.richText.map((part) => part.text).join("");
    if (value.hyperlink) return value.text && typeof value.text === "string" ? value.text : value.hyperlink;
    if ("result" in value) return cellText(value.result);
    if (value.text) return String(value.text);
  }
  return String(value);
}

export async function readXlsxRecords(path) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(path);
  const sheet = workbook.getWorksheet(SHEET);
  if (!sheet) throw new Error(`${path} has no sheet named "${SHEET}".`);

  const width = sheet.getRow(1).cellCount;
  const records = [];
  sheet.eachRow({ includeEmpty: false }, (row, line) => {
    const cells = [];
    for (let i = 1; i <= width; i++) cells.push(cellText(row.getCell(i).value).trim());
    if (cells.some((c) => c !== "")) records.push({ line, cells });
  });
  return records;
}

// rows: objects keyed by column name with text values; review: [{ slug, name, reason }].
export async function writeEcSheet(path, rows, review = []) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(SHEET, { views: [{ state: "frozen", xSplit: 2, ySplit: 1 }] });

  sheet.columns = COLUMNS.map((key) => ({ header: key, key, width: WIDE.has(key) ? 60 : key === "name" ? 42 : 18 }));
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF161616" } };
  header.alignment = { vertical: "middle" };
  header.height = 22;

  for (const row of rows) {
    const values = {};
    for (const key of COLUMNS) {
      const text = row[key] ?? "";
      values[key] = NUMBERS.has(key) && /^\d+(\.\d+)?$/.test(text) ? Number(text) : text;
    }
    sheet.addRow(values);
  }

  // Lists for the dropdowns live on their own sheet, one column per field.
  const lists = workbook.addWorksheet("Allowed values");
  const listColumns = { ...CHOICES, ...TAG_CHOICES };
  Object.entries(listColumns).forEach(([key, options], index) => {
    const column = lists.getColumn(index + 1);
    column.width = 24;
    lists.getCell(1, index + 1).value = key;
    lists.getCell(1, index + 1).font = { bold: true };
    options.forEach((option, i) => (lists.getCell(i + 2, index + 1).value = option));
  });

  const last = rows.length + 200;
  for (const [key, options] of Object.entries(CHOICES)) {
    const col = COLUMNS.indexOf(key) + 1;
    if (col === 0) continue;
    const listCol = sheet.getColumn(col).letter;
    const source = lists.getColumn(Object.keys(listColumns).indexOf(key) + 1).letter;
    for (let r = 2; r <= last; r++) {
      sheet.getCell(`${listCol}${r}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`'Allowed values'!$${source}$2:$${source}$${options.length + 1}`],
        showErrorMessage: true,
        errorTitle: "Not an allowed value",
        error: `Pick from the list, or leave it blank if unknown.`,
      };
    }
  }

  for (const key of WIDE) {
    sheet.getColumn(COLUMNS.indexOf(key) + 1).alignment = { wrapText: true, vertical: "top" };
  }

  if (review.length) {
    const check = workbook.addWorksheet("Spot-check");
    check.columns = [
      { header: "slug", key: "slug", width: 40 },
      { header: "name", key: "name", width: 50 },
      { header: "why to check it", key: "reason", width: 90 },
    ];
    check.getRow(1).font = { bold: true };
    review.forEach((item) => check.addRow(item));
    check.getColumn(3).alignment = { wrapText: true, vertical: "top" };
  }

  const readme = workbook.addWorksheet("Read me");
  readme.getColumn(1).width = 110;
  [
    "How this sheet works",
    "",
    "One row per EC on the ECs sheet. Column names must stay exactly as they are.",
    "Leave a cell blank when you don't know the value. Blank is saved as unknown, never 0 or false.",
    "Lists (fields, subfields, experience_types, skills, first_steps, source_urls) go in one cell, separated by semicolons.",
    "Columns with a dropdown only accept the listed values. All allowed values are on the Allowed values sheet.",
    "Dates are YYYY-MM-DD. Only set deadline when it's verified for the current cycle, because the site shows a countdown.",
    "Don't change a slug after importing, or the import adds a new row instead of updating the old one.",
    "",
    "Import: npm run import:ecs -- --file data/ecs-batch-2.xlsx --dry-run   (checks everything, writes nothing)",
    "Then:   npm run import:ecs -- --file data/ecs-batch-2.xlsx",
    "Logos:  npm run import:logos",
  ].forEach((line, i) => {
    const cell = readme.getCell(i + 1, 1);
    cell.value = line;
    if (i === 0) cell.font = { bold: true, size: 14 };
  });

  await workbook.xlsx.writeFile(path);
}
