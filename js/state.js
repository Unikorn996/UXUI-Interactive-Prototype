import { lesson } from "./lesson.js";

const STORAGE_KEY = "lla_prototype_state_v1";
const AUTO_PAUSE_KEY = "lla_prototype_auto_pause_v1";

export const routes = {
  landing: "landing.html",
  learning: "learning.html",
  anchor: "anchor.html",
  mastered: "mastered.html",
};

function nowIso() {
  return new Date().toISOString();
}

export function defaultState() {
  return {
    view: "landing", // landing | learning | anchor | mastered
    progress: {
      questionIndex: 0,
      lastActiveQuestionId: lesson.questions[0]?.id ?? null,
      lastChoiceId: null,
      mastered: [],
      answeredCount: 0,
    },
    lastPausedAt: null,
    lastSeenAt: nowIso(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      ...defaultState(),
      ...parsed,
      progress: { ...defaultState().progress, ...(parsed.progress ?? {}) },
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  state.lastSeenAt = nowIso();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const state = defaultState();
  saveState(state);
  return state;
}

export function clampQuestionIndex(i) {
  const max = Math.max(0, lesson.questions.length - 1);
  return Math.max(0, Math.min(max, i));
}

export function getActiveQuestion(state) {
  const idx = clampQuestionIndex(state.progress.questionIndex);
  return lesson.questions[idx];
}

export function loadAutoPause() {
  try {
    const raw = localStorage.getItem(AUTO_PAUSE_KEY);
    if (raw === null) return true;
    return raw === "1";
  } catch {
    return true;
  }
}

export function saveAutoPause(enabled) {
  localStorage.setItem(AUTO_PAUSE_KEY, enabled ? "1" : "0");
}

export function navigate(view) {
  const url = routes[view] ?? routes.landing;
  window.location.href = url;
}

export function enforceCognitiveAnchorOnEntry(state, currentView) {
  // If the user was actively learning and re-enters (reload, open tab),
  // route them to the cognitive anchor state for immediate re-orientation.
  // IMPORTANT: do not trigger when the user is intentionally navigating to the learning page.
  if (currentView === "learning") return false;
  if (state.view === "learning" && currentView !== "anchor") {
    state.view = "anchor";
    state.lastPausedAt = state.lastPausedAt ?? nowIso();
    saveState(state);
    navigate("anchor");
    return true;
  }
  return false;
}

export function setView(state, view) {
  state.view = view;
  saveState(state);
}

export function pauseLesson(state) {
  state.lastPausedAt = nowIso();
  state.view = "anchor";
  saveState(state);
}

export function resumeLesson(state) {
  state.view = "learning";
  saveState(state);
}

export function nextQuestion(state) {
  const next = state.progress.questionIndex + 1;
  if (next >= lesson.questions.length) {
    state.view = "mastered";
  } else {
    state.progress.questionIndex = next;
    state.progress.lastActiveQuestionId = lesson.questions[next].id;
    state.progress.lastChoiceId = null;
    state.view = "learning";
  }
  saveState(state);
}

export function choose(state, choiceId) {
  const q = getActiveQuestion(state);
  const choice = q.choices.find((c) => c.id === choiceId);
  if (!choice) return { ok: false, correct: false };

  state.progress.lastChoiceId = choiceId;
  state.progress.answeredCount = Math.min(
    lesson.questions.length,
    (state.progress.answeredCount ?? 0) + 1
  );

  if (choice.correct) {
    if (choice.mastered && !state.progress.mastered.includes(choice.mastered)) {
      state.progress.mastered = [...state.progress.mastered, choice.mastered];
    }
    saveState(state);
    return { ok: true, correct: true };
  }

  saveState(state);
  return { ok: true, correct: false };
}

