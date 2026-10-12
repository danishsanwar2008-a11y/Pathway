export const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const stageLabel = (s) => ((s || "").replace(/_/g, "-") || "").toUpperCase();