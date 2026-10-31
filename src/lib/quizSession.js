// Stable quiz-session state.
// - Adaptive (branch) questions are inserted RIGHT AFTER the question whose answer
//   triggered them, at the moment the student presses Continue.
// - Back only replays the stored sequence — nothing is regenerated.
// - Deliberately changing an earlier answer recalculates only the questions after it.
// - The session stores question IDs only (functions can't be saved to localStorage);
//   question objects are looked up fresh from quizData on every render.
// - An edit session (`editing: true`) is rebuilt from saved answers. A restart
//   session (`restarting: true`) is a blank quiz taken over a finished one. Neither
//   writes over the saved answers until it's submitted, because the saved roadmap
//   depends on them.
import { CORE_QUESTIONS, ADAPTIVE_QUESTIONS, ALL_QUESTIONS, UNDER13_REMOVED_ANSWERS, isCoreSkipped } from "./quizData";

export const SESSION_VERSION = 4;

export function createSession() {
  return {
    version: SESSION_VERSION,
    sequenceIds: [CORE_QUESTIONS[0].id],
    lockedAdaptiveIds: [],
    answers: {},
    index: 0,
    maxIndex: 0,
    startedAt: Date.now(),
    completed: false,
    notice: null,
  };
}

export function questionById(id) {
  return ALL_QUESTIONS.find((q) => q.id === id) || null;
}

// Adaptive questions whose conditions are met by the answers so far but which
// have not yet been placed in this session's sequence.
export function findNewAdaptive(answersSoFar, sequenceIds = [], ctx = {}) {
  return ADAPTIVE_QUESTIONS.filter(
    (q) => !sequenceIds.includes(q.id) && q.condition(answersSoFar, ctx)
  );
}

// The next core question not yet in the sequence (skipping ones that don't apply,
// e.g. open-text questions for under-13 guest mode).
export function findNextCore(sequenceIds, ctx = {}) {
  const ids = new Set(sequenceIds);
  return CORE_QUESTIONS.find((q) => !ids.has(q.id) && !isCoreSkipped(q, ctx)) || null;
}

// Only answers to questions reached so far can trigger a branch. Later answers
// can already exist (after a change, or when editing), and counting them would
// insert a branch before the question that triggers it.
function answersSoFar(session) {
  const asked = new Set(session.sequenceIds.slice(0, session.index + 1));
  return Object.fromEntries(Object.entries(session.answers).filter(([id]) => !questionById(id) || asked.has(id)));
}

// When options depend on earlier answers, a change can leave a saved choice with
// no chip to show. Drop it before the question appears.
function dropStaleChoices(answers, question) {
  const saved = answers[question?.id];
  if (!question?.optionsFor || !Array.isArray(saved)) return answers;
  const valid = new Set(question.optionsFor(answers).map((o) => o.value));
  return { ...answers, [question.id]: saved.filter((v) => valid.has(v)) };
}

// Advance one step. Returns { session, done }.
export function advanceSession(session, ctx = {}) {
  const ids = [...session.sequenceIds];
  const locked = [...session.lockedAdaptiveIds];

  // 1. Insert newly triggered branch questions right after the current question.
  const fresh = findNewAdaptive(answersSoFar(session), ids, ctx);
  if (fresh.length) {
    ids.splice(session.index + 1, 0, ...fresh.map((q) => q.id));
    locked.push(...fresh.map((q) => q.id));
  }

  // 2. At the end of the known sequence, append the next core question.
  if (session.index + 1 >= ids.length) {
    const nextCore = findNextCore(ids, ctx);
    if (nextCore) ids.push(nextCore.id);
  }

  if (session.index + 1 < ids.length) {
    const nextIndex = session.index + 1;
    return {
      done: false,
      session: {
        ...session,
        answers: dropStaleChoices(session.answers, questionById(ids[nextIndex])),
        sequenceIds: ids,
        lockedAdaptiveIds: locked,
        index: nextIndex,
        maxIndex: Math.max(session.maxIndex ?? 0, nextIndex),
        notice: null,
      },
    };
  }
  return { done: true, session: { ...session, sequenceIds: ids, lockedAdaptiveIds: locked } };
}

export function createRestartSession() {
  return { ...createSession(), restarting: true };
}

// "Edit my answers": rebuild the question sequence from saved answers, the same
// way the student walked it, then start again at the first question with every
// answer prefilled.
export function createEditSession(savedAnswers, ctx = {}) {
  const answers = { ...savedAnswers };
  if (ctx.under13) UNDER13_REMOVED_ANSWERS.forEach((k) => delete answers[k]);
  // Older saved quizzes stored some multi-select answers as plain strings.
  for (const q of ALL_QUESTIONS) {
    if (q.type === "multi" && typeof answers[q.id] === "string") answers[q.id] = [answers[q.id]];
  }

  let session = { ...createSession(), answers, editing: true };
  for (let step = 0; step <= ALL_QUESTIONS.length; step++) {
    const result = advanceSession(session, ctx);
    session = result.session;
    if (result.done) break;
  }
  return { ...session, index: 0, maxIndex: session.sequenceIds.length - 1, notice: null };
}

// True when pressing Continue on the current question would finish the quiz.
export function isLastStep(session, ctx = {}) {
  const ids = session.sequenceIds;
  if (session.index < ids.length - 1) return false;
  if (findNewAdaptive(answersSoFar(session), ids, ctx).length) return false;
  return !findNextCore(ids, ctx);
}
