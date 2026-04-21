import { lesson } from "../lesson.js";
import { loadState, saveState, navigate, resetState, loadAutoPause } from "../state.js";
import { escapeHtml, setTopbar, showToast } from "../ui.js";
import { toggleAutoPause } from "../appShell.js";

let state = loadState();
state.view = "mastered";
saveState(state);

function render() {
  setTopbar({ mode: "mastered", title: "Nice work", subtitle: "Review what you’ve mastered" });
  const app = document.getElementById("app");
  const mastered = state.progress.mastered ?? [];
  const pct = Math.round((mastered.length / Math.max(1, lesson.questions.length)) * 100);
  const autoPauseEnabled = loadAutoPause();

  app.innerHTML = `
    <section class="card" aria-label="Mastered terms summary">
      <div class="cardHeader">
        <div class="label">
          <span class="tag mastered">Mastered</span>
          <span style="font-weight: 900">${escapeHtml(pct)}% this session</span>
        </div>
        <span class="pill" aria-label="Answered count">
          <span aria-hidden="true">🧠</span>
          <span>${Math.min(lesson.questions.length, state.progress.answeredCount ?? 0)} answered</span>
        </span>
      </div>

      <div style="display:grid; gap: 10px">
        <div style="color: rgba(244,247,255,0.88); font-weight: 800">
          ${mastered.length ? "You just mastered these terms:" : "No mastered terms yet—resume to continue."}
        </div>

        <div style="display:grid; gap: 10px">
          ${
            mastered.length
              ? mastered
                  .slice()
                  .reverse()
                  .map(
                    (t) => `
              <div style="padding: 12px; border-radius: 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10); font-weight: 900; letter-spacing: -0.2px">
                ${escapeHtml(t)}
              </div>
            `
                  )
                  .join("")
              : `<div style="padding: 12px; border-radius: 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10); color: rgba(244,247,255,0.78)">
                  Resume your paused lesson to pick up right where you left off.
                </div>`
          }
        </div>
      </div>
    </section>

    <section class="dock" aria-label="Actions (thumb zone)">
      <div class="btnSmallRow">
        <button class="btn btnGhost" id="btnBack" type="button">Back<span aria-hidden="true">←</span></button>
        <button class="btn btnGhost" id="btnReset" type="button">Reset<span aria-hidden="true">↻</span></button>
      </div>
      <div class="btnSmallRow">
        <button class="btn btnGhost" id="btnTogglePause" type="button">Auto‑pause: ${
          autoPauseEnabled ? "On" : "Off"
        }<span aria-hidden="true">⚙</span></button>
        <button class="btn btnPrimary" id="btnContinue" type="button">${state.lastPausedAt ? "Resume" : "Continue"}<span aria-hidden="true">→</span></button>
      </div>
    </section>
  `;

  app.querySelector("#btnBack").addEventListener("click", () => {
    navigate(state.lastPausedAt ? "anchor" : "learning");
  });

  app.querySelector("#btnReset").addEventListener("click", () => {
    state = resetState();
    showToast("Reset", "Progress cleared.");
    navigate("landing");
  });

  app.querySelector("#btnTogglePause").addEventListener("click", () => {
    toggleAutoPause();
    render();
  });

  app.querySelector("#btnContinue").addEventListener("click", () => {
    if (state.lastPausedAt) return navigate("learning");
    navigate("learning");
  });
}

render();

