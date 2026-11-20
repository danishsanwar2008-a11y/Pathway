// For ECs with a logo_source_url and no logo_url: downloads the image, uploads it to
// ec-logos/<slug>.<ext>, and sets logo_url.
//   npm run import:logos              does the work
//   npm run import:logos -- --dry-run lists what it would do
import { adminClient } from "./lib/env.mjs";

const BUCKET = "ec-logos";
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 20000;
const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
const dryRun = process.argv.includes("--dry-run");

async function download(url) {
  // Some sites refuse requests that don't look like a browser.
  const headers = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" };
  const response = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`the download returned ${response.status}`);
  const contentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const extension = EXTENSIONS[contentType];
  if (!extension) throw new Error(`"${contentType || "unknown"}" isn't an allowed image type`);
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength === 0) throw new Error("the file is empty");
  if (bytes.byteLength > MAX_BYTES) throw new Error("the file is over 2 MB");
  return { bytes, contentType, extension };
}

async function importLogo(db, { id, slug, logo_source_url: sourceUrl }) {
  if (!slug) throw new Error("the row has no slug");
  const { bytes, contentType, extension } = await download(sourceUrl);
  const path = `${slug}.${extension}`;

  const upload = await db.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true });
  if (upload.error) throw new Error(`the upload failed: ${upload.error.message}`);

  const logoUrl = db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  const { error } = await db.from("opportunities").update({ logo_url: logoUrl }).eq("id", id);
  if (error) throw new Error(`saving logo_url failed: ${error.message}`);
}

async function main() {
  const db = adminClient();
  const { data: rows, error } = await db
    .from("opportunities")
    .select("id, slug, name, logo_source_url")
    .not("logo_source_url", "is", null)
    .is("logo_url", null);
  if (error) {
    const hint = /logo/.test(error.message) ? " Run supabase/003_import_ready.sql first." : "";
    throw new Error(`Couldn't read the table: ${error.message}.${hint}`);
  }

  if (dryRun) {
    console.log(`Dry run, nothing written.\nWould import: ${rows.length}`);
    rows.forEach((row) => console.log(`  ${row.name}`));
    return;
  }

  let imported = 0;
  const failed = [];
  for (const row of rows) {
    try {
      await importLogo(db, row);
      imported += 1;
    } catch (rowError) {
      failed.push({ name: row.name, reason: rowError.message });
    }
  }

  console.log(`\nImported: ${imported}\nFailed: ${failed.length}`);
  failed.forEach(({ name, reason }) => console.log(`  ${name}: ${reason}`));
  if (failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
});
