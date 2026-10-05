// Stable quiz-session state.
// Adaptive questions are locked into the session sequence the moment the user
// continues past the question that triggered them. Backward navigation only
// replays the stored sequence — it never regenerates anything. Deliberately
// changing an earlier answer recalculates only the questions after it.
import { CORE_QUESTIONS, ADAPTIVE_QUESTIONS } from "./quizData";

export function createSession() {
  return {
    version: 2,
    sequence: [CORE_QUESTIONS[0]],
    lockedAdaptiveIds: [],
    answers: {},
    index: 0,
    maxIndex: 0,
    startedAt: Date.now(),
    completed: false,
    notice: null,
  };
}

// Adaptive questions whose conditions are met by the answers so far but which
// have not yet been locked into this session's sequence.
export function findNewAdaptive(answersSoFar, lockedIds = []) {
  return ADAPTIVE_QUESTIONS.filter((q) => !lockedIds.includes(q.id) && q.condition(answersSoFar));
}

// The next core question not yet in this session's sequence — the single source
// of truth for "are there more questions?" so the quiz always asks all 15,
// no matter what kind of question sits at the tail of the sequence.
export function findNextCore(sequence) {
  const ids = new Set(sequence.map((q) => q.id));
  return CORE_QUESTIONS.find((q) => !ids.has(q.id)) || null;
}