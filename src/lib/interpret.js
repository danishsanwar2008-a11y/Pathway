// Turns a student's written answers into our vocabulary tags, on their own device.
//
// interpret() is the single swap point for this feature. It can later call a server
// AI instead without changing the rest of the app, as long as it resolves to the same
// shape: { interests[], subfields[], experience_types[], highlights[], quotes[],
// goal: { goal_id, text }, summary }.
//
// Meaning comes from the embedding model in src/workers/interpretWorker.js. Keywords
// (src/data/keywordMap.js) always run too and are merged in, so the site still works
// if the model never loads. Under-13 users have no text boxes, so the model never
// loads for them. Tags reach the engine only after the student confirms them.
import { FIELD_INTERESTS, INTEREST_LABELS, TAG_CHOICES, VOCABULARY } from "../data/interpretVocabulary";
import { EXPERIENCE_KEYWORDS, GOAL_KEYWORDS, INTEREST_KEYWORDS, SUBFIELD_KEYWORDS } from "../data/keywordMap";
import { SUBFIELD_INTERESTS } from "./recommendationEngine";
import { storage } from "./storage";

// Tuned on the real model: vague sentences ("no idea", "school is fine") top out near
// 0.33, and weak guesses sit just under 0.4. Keywords catch the concrete words, so a
// stricter bar here costs little, and a wrong chip costs more than a missing one.
// Goals are stricter still, and only read from the goal boxes, because liking rockets
// isn't the same as aiming for a rocket contest.
const MATCH_THRESHOLD = 0.4;
const GOAL_THRESHOLD = 0.5;
const KEYWORD_SCORE = 0.5;
const TOP_K = { interests: 4, subfields: 3, experience_types: 2 };
const MODEL_WAIT_MS = 5000;
const MAX_FRAGMENTS = 40;
const MAX_HIGHLIGHTS = 4;
const MAX_HIGHLIGHT_LENGTH = 70;

const NEGATED = /\b(hate|hated|dislike|disliked|don'?t like|didn'?t like|do not like|not into|can'?t stand|never liked|not interested|wasn'?t for me|boring)\b/i;
const POINTS_BACK = /\b(it|that|this|them|those)\b/i;

// ---- Reading the text ----
const textOf = (v) => (typeof v === "string" ? v.trim() : "");

function clausesOf(sentence) {
  const clauses = sentence
    .split(/,|\s+(?:and|but|though|because)\s+/i)
    .map((c) => c.trim())
    .filter((c) => c.length > 2);
  // "I tried coding but hated it": the second clause cancels the first.
  const kept = [];
  for (const clause of clauses) {
    if (!NEGATED.test(clause)) kept.push(clause);
    else if (POINTS_BACK.test(clause)) kept.pop();
  }
  return { clauses, kept };
}

function fragmentsOf(text) {
  return text.split(/[.!?;\n]+/).flatMap((raw) => {
    const sentence = raw.trim();
    if (!sentence) return [];
    const { clauses, kept } = clausesOf(sentence);
    const wholeSentenceOk = kept.length === clauses.length && clauses.length > 1;
    return wholeSentenceOk ? [sentence, ...kept] : kept;
  });
}

export function collectFragments(answers) {
  const general = [
    answers.certainty_text,
    answers.adp_deepen_text,
    answers.adp_direction_other,
    ...Object.values(answers.activity_names || {}),
  ];
  const goalBoxes = [answers.goal_text, answers.hs_vision];

  const fragments = new Map();
  const add = (text, fromGoalBox) => {
    for (const fragment of fragmentsOf(textOf(text))) {
      const key = fragment.toLowerCase();
      const seen = fragments.get(key);
      if (seen) seen.fromGoalBox ||= fromGoalBox;
      else fragments.set(key, { text: fragment, fromGoalBox });
    }
  };
  general.forEach((t) => add(t, false));
  goalBoxes.forEach((t) => add(t, true));
  return [...fragments.values()].slice(0, MAX_FRAGMENTS);
}

// ---- Model (in a worker) ----
let worker = null;
let modelReady = null;
let nextRequest = 0;
const pending = new Map();

function closeWorker() {
  worker?.terminate();
  worker = null;
  pending.forEach((resolve) => resolve(null));
  pending.clear();
}

// Quietly starts loading the model. Resolves to true once it's usable, false if it
// can't be, and never shows the student anything or throws. It's called on every
// keystroke, so a failed load stays failed for this visit instead of retrying.
export function preloadInterpreter() {
  if (modelReady) return modelReady;
  const under13 = storage.getAgeGate()?.is13 === false;
  if (under13 || typeof Worker === "undefined" || navigator.connection?.saveData) return Promise.resolve(false);

  modelReady = new Promise((resolve) => {
    try {
      worker = new Worker(new URL("../workers/interpretWorker.js", import.meta.url), { type: "module" });
    } catch {
      resolve(false);
      return;
    }
    worker.onerror = () => {
      closeWorker();
      resolve(false);
    };
    worker.onmessage = ({ data }) => {
      if (data.type === "ready") resolve(true);
      if (data.type === "failed") {
        closeWorker();
        resolve(false);
      }
      if (data.type === "scores") {
        pending.get(data.id)?.(data.scores);
        pending.delete(data.id);
      }
    };
  });
  return modelReady;
}

// Frees the model's memory. It reloads from the browser's cache when next needed.
export function releaseInterpreter() {
  closeWorker();
  modelReady = null;
}

async function scoreWithModel(fragments) {
  const usable = await preloadInterpreter();
  if (!usable || !worker) return null;
  return new Promise((resolve) => {
    const id = ++nextRequest;
    pending.set(id, resolve);
    worker.postMessage({ type: "score", id, fragments: fragments.map((f) => f.text) });
  });
}

function withinModelWait(scoring) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), MODEL_WAIT_MS);
  });
  return Promise.race([scoring, timeout]).finally(() => clearTimeout(timer));
}

// ---- Matching ----
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termPattern = (term) => new RegExp(`(?<![\\w])${escapeRegExp(term)}(?![\\w])`, "i");

const KEYWORD_GROUPS = [
  { group: "subfield", map: SUBFIELD_KEYWORDS },
  { group: "interest", map: INTEREST_KEYWORDS },
  { group: "experience_type", map: EXPERIENCE_KEYWORDS },
  { group: "goal", map: GOAL_KEYWORDS, goalBoxesOnly: true },
].flatMap(({ group, map, goalBoxesOnly }) =>
  Object.entries(map).map(([id, terms]) => ({ group, id, goalBoxesOnly, patterns: terms.map(termPattern) }))
);

function addHit(hits, group, id, score, fragment) {
  const key = `${group}:${id}`;
  if (!hits.has(key) || hits.get(key).score < score) hits.set(key, { group, id, score, fragment });
}

function addKeywordHits(hits, fragments) {
  for (const { group, id, goalBoxesOnly, patterns } of KEYWORD_GROUPS) {
    // The shortest match makes the best quote: a clause, not its whole sentence.
    const [found] = fragments
      .filter((f) => (!goalBoxesOnly || f.fromGoalBox) && patterns.some((p) => p.test(f.text)))
      .sort((a, b) => a.text.length - b.text.length);
    if (found) addHit(hits, group, id, KEYWORD_SCORE, found);
  }
}

function addModelHits(hits, fragments, scores) {
  const entries = VOCABULARY.length;
  fragments.forEach((fragment, f) => {
    VOCABULARY.forEach((entry, e) => {
      const score = scores[f * entries + e];
      if (entry.group === "goal") {
        if (fragment.fromGoalBox && score >= GOAL_THRESHOLD) addHit(hits, "goal", entry.id, score, fragment);
      } else if (score >= MATCH_THRESHOLD) {
        // A matched field counts as its interests.
        if (entry.group === "field") FIELD_INTERESTS[entry.id].forEach((i) => addHit(hits, "interest", i, score, fragment));
        else addHit(hits, entry.group, entry.id, score, fragment);
      }
    });
  });
}

const topHits = (hits, group, count) =>
  [...hits.values()].filter((h) => h.group === group).sort((a, b) => b.score - a.score).slice(0, count);

// ---- Building the result ----
const labelOf = (group, value) => TAG_CHOICES[group].find((c) => c.value === value)?.label || value;
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const listOf = (items) => (items.length <= 1 ? items[0] || "" : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

// One friendly sentence from a template. Empty when there's nothing to say.
export function summarize({ interests = [], subfields = [], goal = {} }) {
  const subjects = [
    ...subfields.slice(0, 2).map((v) => labelOf("subfields", v).toLowerCase()),
    ...interests.slice(0, 3 - Math.min(subfields.length, 2)).map((v) => (INTEREST_LABELS[v] || v).toLowerCase()),
  ];
  // Goal labels are written in the student's voice ("Publish my writing").
  const goalLabel = goal.goal_id ? lowerFirst(labelOf("goal", goal.goal_id)).replace(/\bmy\b/g, "your") : "";
  if (subjects.length && goalLabel) return `It sounds like you're drawn to ${listOf(subjects)}, and you want to ${goalLabel}.`;
  if (subjects.length) return `It sounds like you're drawn to ${listOf(subjects)}.`;
  if (goalLabel) return `It sounds like you want to ${goalLabel}.`;
  return "";
}

const shorten = (text) => {
  if (text.length <= MAX_HIGHLIGHT_LENGTH) return text;
  return text.slice(0, MAX_HIGHLIGHT_LENGTH).replace(/\s+\S*$/, "");
};

// Up to four phrases in the student's own words, each with the interests it shows,
// so a template only ever quotes a phrase on an item it relates to.
function quotesFrom(selected) {
  const quotes = [];
  for (const hit of [...selected].sort((a, b) => b.score - a.score)) {
    const text = shorten(hit.fragment.text);
    const interests = hit.group === "interest" ? [hit.id] : SUBFIELD_INTERESTS[hit.id] || [];
    const same = quotes.find((q) => q.text.toLowerCase() === text.toLowerCase());
    if (same) same.interests = [...new Set([...same.interests, ...interests])];
    else quotes.push({ text, interests });
  }
  // Prefer the short phrase when one contains another.
  const distinct = quotes.filter(
    (q) => !quotes.some((other) => other !== q && other.text.length < q.text.length && q.text.toLowerCase().includes(other.text.toLowerCase()))
  );
  return distinct.slice(0, MAX_HIGHLIGHTS);
}

function buildResult(hits, answers) {
  const interests = topHits(hits, "interest", TOP_K.interests);
  const subfields = topHits(hits, "subfield", TOP_K.subfields);
  const experiences = topHits(hits, "experience_type", TOP_K.experience_types);
  const chosenGoals = Array.isArray(answers.hs_goal) ? answers.hs_goal : [];
  const goalHit = topHits(hits, "goal", 99).find((h) => !chosenGoals.includes(h.id));

  const quotes = quotesFrom([...subfields, ...interests, ...experiences, ...(goalHit ? [goalHit] : [])]);
  const result = {
    interests: interests.map((h) => h.id),
    subfields: subfields.map((h) => h.id),
    experience_types: experiences.map((h) => h.id),
    highlights: quotes.map((q) => q.text),
    quotes,
    goal: { goal_id: goalHit?.id || null, text: textOf(answers.goal_text) || null },
  };
  return { ...result, summary: summarize(result) };
}

export async function interpret(answers = {}) {
  const fragments = collectFragments(answers);
  const hits = new Map();
  if (fragments.length === 0) return buildResult(hits, answers);

  addKeywordHits(hits, fragments);
  const scores = await withinModelWait(scoreWithModel(fragments));
  if (scores) addModelHits(hits, fragments, scores);
  return buildResult(hits, answers);
}

// Keywords alone, for the case where the model isn't available.
export function interpretKeywordsOnly(answers = {}) {
  const hits = new Map();
  addKeywordHits(hits, collectFragments(answers));
  return buildResult(hits, answers);
}

// ---- "Here's what we heard" ----
const TAG_GROUPS = ["interests", "subfields", "experience_types"];
const unique = (list) => [...new Set(list)];

// What the screen starts with: what they confirmed before, plus anything new that
// they haven't already removed.
export function startingTags(found, previous) {
  const dismissed = new Set(previous?.dismissed || []);
  const tags = Object.fromEntries(
    TAG_GROUPS.map((g) => [g, unique([...(previous?.[g] || []), ...found[g].filter((v) => !dismissed.has(v))])])
  );
  const foundGoal = dismissed.has(found.goal.goal_id) ? null : found.goal.goal_id;
  tags.goal = { goal_id: previous?.goal?.goal_id || foundGoal, text: found.goal.text };
  return tags;
}

export const hasTags = (tags) => TAG_GROUPS.some((g) => tags[g].length > 0) || !!tags.goal.goal_id;

// What gets saved as answers.ai_tags. Anything offered but not kept is remembered, so
// it isn't suggested again the next time they edit their answers.
export function confirmedTags(selected, found, previous) {
  const kept = new Set([...TAG_GROUPS.flatMap((g) => selected[g]), selected.goal.goal_id]);
  const offered = [
    ...(previous?.dismissed || []),
    ...TAG_GROUPS.flatMap((g) => [...found[g], ...(previous?.[g] || [])]),
    found.goal.goal_id,
    previous?.goal?.goal_id,
  ];
  return {
    ...selected,
    highlights: found.highlights,
    quotes: found.quotes,
    dismissed: unique(offered.filter((v) => v && !kept.has(v))),
  };
}
