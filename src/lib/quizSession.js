// Stable quiz-session state.
// - Adaptive (branch) questions are inserted RIGHT AFTER the question whose answer
//   triggered them, at the moment the student presses Continue.
// - Back only replays the stored sequence — nothing is regenerated.
// - Deliberately changing an earlier answer recalculates only the questions after it.
// - The session stores question IDs only (functions can't be saved to localStorage);
//   question objects are looked up fresh from quizData on every render.
import { CORE_QUESTIONS, ADAPTIVE_QUESTIONS, ALL_QUESTIONS, isCoreSkipped } from "./quizData";

export const SESSION_VERSION = 3;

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

// Advance one step. Returns { session, done }.
export function advanceSession(session, ctx = {}) {
  const ids = [...session.sequenceIds];
  const locked = [...session.lockedAdaptiveIds];

  // 1. Insert newly triggered branch questions right after the current question.
  const fresh = findNewAdaptive(session.answers, ids, ctx);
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

// True when pressing Continue on the current question would finish the quiz.
export function isLastStep(session, ctx = {}) {
  const ids = session.sequenceIds;
  if (session.index < ids.length - 1) return false;
  if (findNewAdaptive(session.answers, ids, ctx).length) return false;
  return !findNextCore(ids, ctx);
}
