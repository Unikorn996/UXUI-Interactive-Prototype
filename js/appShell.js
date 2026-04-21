import { loadAutoPause, saveAutoPause } from "./state.js";
import { showToast } from "./ui.js";

export function getAutoPauseEnabled() {
  return loadAutoPause();
}

export function toggleAutoPause() {
  const next = !loadAutoPause();
  saveAutoPause(next);
  showToast("Auto‑pause", next ? "Enabled." : "Disabled.");
  return next;
}

export function learningTitle() {
  return "Welcome, User";
}

export function attachKeyboardShortcuts({ onEnter, onEscape }) {
  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter") return onEnter?.();
    if (e.key === "Escape") return onEscape?.();
  });
}

