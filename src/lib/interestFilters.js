// The student's quiz interests as Explore filters, for "See more ECs in …" on the
// roadmap. Read on the device: the link only carries ?mine=1, never the answers.
import { studentFields } from "../data/goals.js";
import { FIELDS } from "./taxonomy.js";

const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// Explore has fields the quiz doesn't offer. These answers point at one of them.
const EXTRA_FIELDS = {
  coding: "cs_data",
  music: "music_performing",
  theater_performance: "music_performing",
  journalism_writing: "writing_humanities",
};

export function interestFields(answers = {}) {
  const picked = studentFields(answers);
  const details = [...picked.flatMap((f) => toArray(answers[`adp_sub_${f}`])), ...(toArray(answers.adp_direction).length ? [] : toArray(answers.adp_explore_try))];
  const extras = details.map((d) => EXTRA_FIELDS[d]).filter(Boolean);
  return [...new Set([...picked, ...extras])].filter((key) => FIELDS.some((f) => f.key === key));
}

// "See more ECs in medicine and health", or null when the student has no field yet.
export function interestLabel(answers = {}) {
  const fields = interestFields(answers);
  if (!fields.length) return null;
  const only = fields.length === 1 && FIELDS.find((f) => f.key === fields[0]).label;
  return only ? `See more ECs in ${only[0].toLowerCase()}${only.slice(1)}` : "See more ECs in your interests";
}
