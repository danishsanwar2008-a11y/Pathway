// Uploads logos saved by hand in data/logos/<slug>.png|svg|jpg|webp to the ec-logos
// bucket and sets that EC's logo_url. Use it for logos a site blocks from scripts, white
// logos put on a dark background, and fixes after import.
//   node scripts/upload-local-logos.mjs <slug> [<slug> ...]
import { existsSync, readFileSync } from "node:fs";
import { adminClient } from "./lib/env.mjs";

const BUCKET = "ec-logos";
const TYPES = { png: "image/png", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp" };
const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error("Usage: node scripts/upload-local-logos.mjs <slug> [<slug> ...]");
  process.exit(1);
}

const db = adminClient();
let failed = 0;
for (const slug of slugs) {
  const ext = Object.keys(TYPES).find((e) => existsSync(`data/logos/${slug}.${e}`));
  try {
    if (!ext) throw new Error(`no file in data/logos for ${slug}`);
    const path = `${slug}.${ext}`;
    const upload = await db.storage.from(BUCKET).upload(path, readFileSync(`data/logos/${path}`), { contentType: TYPES[ext], upsert: true });
    if (upload.error) throw new Error(`the upload failed: ${upload.error.message}`);
    // A version query makes browsers fetch a replaced logo instead of a cached one.
    const logoUrl = `${db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
    const { data, error } = await db.from("opportunities").update({ logo_url: logoUrl }).eq("slug", slug).select("slug");
    if (error) throw new Error(`saving logo_url failed: ${error.message}`);
    if (!data.length) throw new Error("no EC has this slug");
    console.log(`  ${slug}: uploaded`);
  } catch (e) {
    failed += 1;
    console.log(`  ${slug}: ${e.message}`);
  }
}
if (failed) process.exitCode = 1;
