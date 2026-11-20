// The real ECs the roadmap engine picks from, loaded once per visit. The engine stays
// synchronous: pages call loadEcCatalog() first, and the engine reads ecCatalog().
// If the database can't be reached the list is empty and pages say so.
import { listForRoadmap } from "@/api/db";
import { opportunityToEngineItem } from "./ecSignals";

let items = [];
let byId = new Map();
let loading = null;

export function setEcCatalog(rows) {
  items = rows.map(opportunityToEngineItem);
  byId = new Map(items.map((e) => [e.id, e]));
  return items;
}

// Resolves to the list (empty when the database is down). A failed load is retried
// on the next call, so "Try again" works.
export function loadEcCatalog() {
  if (items.length) return Promise.resolve(items);
  if (!loading) {
    loading = listForRoadmap()
      .then((rows) => setEcCatalog(rows))
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

export const ecCatalog = () => items;
export const ecById = (id) => byId.get(id) || null;
export const catalogReady = () => items.length > 0;
