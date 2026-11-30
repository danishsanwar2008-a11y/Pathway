// Counts, for each state and DC, the live ECs a student with "nearby" travel would be
// shown under the engine's own limits (src/lib/ecScoring.js), with the most open
// budget, hours and eligibility, so only location decides.
//
//   node scripts/coverage-by-state.mjs            print a markdown table
//   node scripts/coverage-by-state.mjs --json     print JSON
//
// It runs the site's own modules through Vite, so it reads .env.local like the site does.
import { createServer } from "vite";

const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const json = process.argv.includes("--json");

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const load = (path) => server.ssrLoadModule(path);
  const { loadEcCatalog } = await load("/src/lib/ecCatalog.js");
  const { checkLimits } = await load("/src/lib/ecScoring.js");
  const live = await loadEcCatalog();
  if (!live.length) throw new Error("No ECs loaded. Is Supabase reachable and .env.local set?");
  // --add <sheet.xlsx>: also count a batch sheet that isn't imported yet, read with the import's own rules.
  const addFlag = process.argv.indexOf("--add");
  let catalog = live;
  if (addFlag !== -1) {
    const { readXlsxRecords } = await import("./lib/ec-xlsx.mjs");
    const { readRecords } = await import("./lib/ec-rows.mjs");
    const { opportunityToEngineItem } = await load("/src/lib/ecSignals.js");
    const { valid } = readRecords(await readXlsxRecords(process.argv[addFlag + 1]));
    const liveSlugs = new Set(live.map((i) => i.slug));
    const added = valid.map((v) => v.row ?? v).filter((r) => !liveSlugs.has(r.slug)).map((r, n) => opportunityToEngineItem({ id: `new-${n}`, ...r }));
    catalog = [...live, ...added];
  }

  const limits = (travel, homeState) => ({ budgetKey: "unlimited", weeklyHours: "10+", travel, homeState, programsFor: "open" });
  const shown = (item, travel, st) => checkLimits(item, limits(travel, st)).ok;
  const blockedForAll = (i) => !shown(i, "anywhere", null) && !STATES.some((st) => shown(i, "anywhere", st));

  const online = catalog.filter((i) => i.signals.online && !i.signals.state && shown(i, "online", null)).length;
  const anywhereNoState = catalog.filter((i) => !i.signals.state && shown(i, "nearby", null)).length;
  const rows = STATES.map((st) => {
    const inState = catalog.filter((i) => i.signals.state === st && shown(i, "nearby", st));
    const fields = new Set(inState.flatMap((i) => i.signals.fields));
    return {
      state: st,
      tagged: catalog.filter((i) => i.signals.state === st).length,
      inState: inState.length,
      inStateFields: fields.size,
      localOnly: inState.filter((i) => i.signals.travel === "local").length,
      nearbyTotal: catalog.filter((i) => shown(i, "nearby", st)).length,
      localTotal: catalog.filter((i) => shown(i, "local", st)).length,
      otherStateShown: catalog.filter((i) => i.signals.state && i.signals.state !== st && shown(i, "nearby", st)).length,
    };
  });
  const stateTagged = catalog.filter((i) => i.signals.state).length;
  const summary = { total: catalog.length, stateTagged, online, anywhereNoState, hiddenForEveryone: catalog.filter(blockedForAll).length };

  if (process.argv.includes("--leaks")) {
    const leaks = catalog.filter((i) => i.signals.state && !i.signals.online && i.signals.travel !== "local" && STATES.some((st) => st !== i.signals.state && shown(i, "nearby", st)));
    for (const i of leaks) console.log(`${i.signals.state}\t${i.signals.travel}\t${i.signals.inPerson ? "in_person" : "other"}\t${i.slug}`);
  } else if (json) {
    console.log(JSON.stringify({ summary, rows }, null, 1));
  } else {
    console.log(`${summary.total} active ECs. ${stateTagged} are tied to one state; ${online} can be done online with no state limit; ${anywhereNoState} with no state are shown to a "nearby" student anywhere.\n`);
    console.log("| State | Tied to state | In-state shown with Nearby | Fields in-state | Local-only | Shown with Nearby | Shown with Local | Other-state ECs shown with Nearby |");
    console.log("|---|---|---|---|---|---|---|---|");
    for (const r of [...rows].sort((a, b) => a.inState - b.inState || a.state.localeCompare(b.state))) {
      console.log(`| ${r.state} | ${r.tagged} | ${r.inState} | ${r.inStateFields} | ${r.localOnly} | ${r.nearbyTotal} | ${r.localTotal} | ${r.otherStateShown} |`);
    }
  }
} finally {
  await server.close();
}
