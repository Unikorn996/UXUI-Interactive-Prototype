import { lesson } from "../lesson.js";
import {
  loadState,
  saveState,
  navigate,
  getActiveQuestion,
  clampQuestionIndex,
  resumeLesson,
  loadAutoPause,
} from "../state.js";
import { escapeHtml, setTopbar, showToast } from "../ui.js";
import { toggleAutoPause } from "../appShell.js";

let state = loadState();
state.view = "anchor";
saveState(state);

function render() {
  setTopbar({ mode: "paused", title: "Welcome back", subtitle: "Your place is saved" });
  const app = document.getElementById("app");
  const q = getActiveQuestion(state);
  const idx = clampQuestionIndex(state.progress.questionIndex);
  const progressLabel = `Paused at Question ${idx + 1} of ${lesson.questions.length}`;
  const autoPauseEnabled = loadAutoPause();

  app.innerHTML = `
    <section class="card" aria-label="Cognitive Anchor">
      <div class="cardHeader">
        <div class="label">
          <span class="tag anchor">Lesson Paused</span>
          <span style="font-weight: 900">${escapeHtml(progressLabel)}</span>
        </div>
        <span class="pill" aria-label="Auto pause status">
          <span aria-hidden="true">${autoPauseEnabled ? "⏸" : "⏵"}</span>
          <span>Auto‑pause: ${autoPauseEnabled ? "On" : "Off"}</span>
        </span>
      </div>
      <div style="display: grid; gap: 10px">
        <div style="color: rgba(244,247,255,0.88); font-weight: 800">Re‑orient in 3 seconds:</div>
        <div style="display: grid; gap: 8px">
          <div style="padding: 12px; border-radius: 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10)">
            <div style="font-size: 12px; color: rgba(244,247,255,0.72); font-weight: 900">You were answering</div>
            <div style="font-size: 17px; font-weight: 900; letter-spacing: -0.2px; line-height: 1.2">${escapeHtml(
              q.prompt
            )}</div>
          </div>
          <div style="padding: 12px; border-radius: 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10)">
            <div style="font-size: 12px; color: rgba(244,247,255,0.72); font-weight: 900">Mastered so far</div>
            <div style="display:flex; gap:8px; flex-wrap: wrap; margin-top: 8px">
              ${
                state.progress.mastered.length
                  ? state.progress.mastered
                      .slice(-6)
                      .map((t) => `<span class="tag mastered" style="font-size: 12px">${escapeHtml(t)}</span>`)
                      .join("")
                  : `<span style="color: rgba(244,247,255,0.75)">No mastered terms yet. Keep going.</span>`
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="dock" aria-label="Actions (thumb zone)">
      <div class="btnSmallRow">
        <button class="btn btnGhost" id="btnTogglePause" type="button">Auto‑pause: ${
          autoPauseEnabled ? "On" : "Off"
        }<span aria-hidden="true">⚙</span></button>
        <button class="btn btnGhost" id="btnSummary" type="button">Mastered terms<span aria-hidden="true">✓</span></button>
      </div>
      <button class="btn btnPrimary" id="btnResume" type="button">Resume<span aria-hidden="true">→</span></button>
    </section>
  `;

  app.querySelector("#btnResume").addEventListener("click", () => {
    resumeLesson(state);
    showToast("Resumed", "Back to your active question.");
    navigate("learning");
  });

  app.querySelector("#btnTogglePause").addEventListener("click", () => {
    toggleAutoPause();
    render();
  });

  app.querySelector("#btnSummary").addEventListener("click", () => navigate("mastered"));
}

render();

