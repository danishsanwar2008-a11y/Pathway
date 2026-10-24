// Anonymous behavior analytics — no personal identifying data attached.
// Events are tracked locally and could be sent to aggregate admin analytics.
// Phase 1: stored on-device; admin analytics are aggregate only.

import { storage } from "./storage";

const EVENT_QUEUE_KEY = "pathway.eventQueue";

function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(EVENT_QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

function persistQueue(q) {
  try {
    localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(q.slice(-200)));
  } catch {
    /* noop */
  }
}

export function track(eventName, properties = {}) {
  // Never attach personal identifying data
  const event = {
    event: eventName,
    ts: Date.now(),
    session: storage.getSession()?.id || "unknown",
    props: sanitize(properties),
  };
  const q = getQueue();
  q.push(event);
  persistQueue(q);

  // Fire-and-forget to analytics backend if available
  try {
    if (window.base44?.analytics?.track) {
      window.base44.analytics.track({ eventName, properties: sanitize(properties) });
    }
  } catch {
    /* noop */
  }
}

function sanitize(props) {
  // Strip anything that could be identifying
  const safe = {};
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      // Don't allow free-text that could contain PII beyond short enum values
      if (typeof v === "string" && v.length > 80) continue;
      safe[k] = v;
    }
  }
  return safe;
}

export function getEvents() {
  return getQueue();
}

// Standard event names (from spec)
export const EVENTS = {
  QUIZ_STARTED: "quiz_started",
  QUIZ_QUESTION_VIEWED: "quiz_question_viewed",
  QUIZ_DROPOFF_QUESTION: "quiz_dropoff_question",
  QUIZ_COMPLETED: "quiz_completed",
  PROFILE_VIEWED: "profile_viewed",
  ROADMAP_VIEWED: "roadmap_viewed",
  ROADMAP_NODE_OPENED: "roadmap_node_opened",
  CONSTRAINT_CHANGED: "constraint_changed",
  REMIX_USED: "remix_used",
  NOT_FOR_ME_USED: "not_for_me_used",
  NOT_FOR_ME_REASON: "not_for_me_reason",
  FIRST_STEP_ACTION_CLICKED: "first_step_action_clicked",
  RETURN_VISIT: "return_visit",
  FEEDBACK_SUBMITTED: "feedback_submitted",
  AGE_GATE_PASSED: "age_gate_passed",
  GUEST_MODE: "guest_mode",
  CLEAR_DATA: "clear_data",
  EC_VIEWED: "ec_viewed",
  EC_ADDED: "ec_added",
  EC_SWAPPED: "ec_swapped",
  EC_RATED: "ec_rated",
  ROADMAP_EXPORTED: "roadmap_exported",
};

// ---- Progress page: personal stats from this device's own events ----
// ec_id values are library IDs (e.g. "eng_stem_club"), never personal data.
export function progressStats() {
  const events = getQueue();
  const viewed = new Set();
  const added = new Set();
  const byDay = {};
  for (const e of events) {
    const id = e.props?.ec_id;
    if ((e.event === EVENTS.EC_VIEWED || e.event === EVENTS.ROADMAP_NODE_OPENED) && id) {
      if (!viewed.has(id)) {
        const day = new Date(e.ts).toISOString().slice(0, 10);
        byDay[day] = (byDay[day] || 0) + 1;
      }
      viewed.add(id);
    }
    if ((e.event === EVENTS.EC_ADDED || e.event === EVENTS.EC_SWAPPED) && id) added.add(id);
  }
  const firstVisit = storage.getSession()?.firstVisit || Date.now();
  return { viewedCount: viewed.size, addedCount: added.size, viewedByDay: byDay, firstVisit };
}