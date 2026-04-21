import { lesson } from "../lesson.js";
import {
  loadState,
  saveState,
  resetState,
  navigate,
  getActiveQuestion,
  clampQuestionIndex,
  choose,
  nextQuestion,
  pauseLesson,
  enforceCognitiveAnchorOnEntry,
  loadAutoPause,
} from "../state.js";
import { escapeHtml, setTopbar, showToast, showModal, hideModal } from "../ui.js";
import { learningTitle, attachKeyboardShortcuts } from "../appShell.js";

let state = loadState();
if (enforceCognitiveAnchorOnEntry(state, "learning")) {
  // redirected
}

function maybeAutoPause(reason) {
  if (!loadAutoPause()) return;
  if (state.view !== "learning") return;
  pauseLesson(state);
  showToast("Lesson paused", reason);
  navigate("anchor");
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) maybeAutoPause("Paused due to interruption.");
});
window.addEventListener("blur", () => maybeAutoPause("Paused due to interruption."));

function render() {
  setTopbar({ mode: "learning", title: learningTitle(), subtitle: "Tap choices—no typing needed" });
  const app = document.getElementById("app");
  const q = getActiveQuestion(state);
  const idx = clampQuestionIndex(state.progress.questionIndex);
  const progressLabel = `Question ${idx + 1} of ${lesson.questions.length}`;

  const last = state.progress.lastChoiceId;
  const lastChoice = last ? q.choices.find((c) => c.id === last) : null;
  const isCorrect = Boolean(lastChoice?.correct);

  app.innerHTML = `
    <section class="card" aria-label="Context">
      <div class="cardHeader">
        <div class="label">
          <span class="tag context">Context</span>
          <span style="color: rgba(244,247,255,0.9); font-weight: 900">${escapeHtml(progressLabel)}</span>
        </div>
        <span class="pill" aria-label="Mastered terms count">
          <span aria-hidden="true">✓</span>
          <span>${state.progress.mastered.length} mastered</span>
        </span>
      </div>
      <ul class="contextLines">
        ${q.context
          .map(
            (l) => `
          <li class="line">
            <strong>${escapeHtml(l.who)}</strong>
            <span>${escapeHtml(l.text)}</span>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>

    <section class="card" aria-label="Question">
      <div class="cardHeader">
        <div class="label">
          <span class="tag question">Question</span>
          <span style="font-weight: 900">One‑tap answer</span>
        </div>
        <span class="pill" aria-label="State persistence">
          <span aria-hidden="true">💾</span>
          <span>Saved</span>
        </span>
      </div>
      <div style="font-size: 20px; font-weight: 900; letter-spacing: -0.2px; line-height: 1.18">
        ${escapeHtml(q.prompt)}
      </div>
      <div class="srOnly" id="answerFeedback" aria-live="polite"></div>
    </section>

    <section class="choices" role="group" aria-label="Answer choices">
      ${q.choices
        .map((c) => {
          const selected = state.progress.lastChoiceId === c.id;
          const right = selected && c.correct;
          const wrong = selected && !c.correct;
          const style = right
            ? 'style="border-color: rgba(34,197,94,0.35); background: rgba(34,197,94,0.12)"'
            : wrong
              ? 'style="border-color: rgba(239,68,68,0.35); background: rgba(239,68,68,0.10)"'
              : "";
          const icon = right ? "✓" : wrong ? "!" : "→";
          const ariaPressed = selected ? 'aria-pressed="true"' : 'aria-pressed="false"';
          return `<button class="btn" data-choice="${escapeHtml(c.id)}" type="button" ${ariaPressed} ${style}>
            <span>${escapeHtml(c.label)}</span>
            <span aria-hidden="true">${icon}</span>
          </button>`;
        })
        .join("")}
    </section>

    <section class="dock" aria-label="Actions (thumb zone)">
      <div class="btnSmallRow">
        <button class="btn btnWarn" id="btnPause" type="button">Pause<span aria-hidden="true">⏸</span></button>
        <button class="btn btnGhost" id="btnReset" type="button">Reset<span aria-hidden="true">↻</span></button>
      </div>
    </section>
  `;

  app.querySelectorAll("[data-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const res = choose(state, btn.getAttribute("data-choice"));
      if (!res.ok) return;
      render();

      const q2 = getActiveQuestion(state);
      const selected = q2.choices.find((c) => c.id === state.progress.lastChoiceId);
      const mastered = selected?.mastered ? `<div style="margin-top:8px"><strong>Key term:</strong> ${escapeHtml(selected.mastered)}</div>` : "";

      if (res.correct) {
        showModal({
          title: "Correct",
          bodyHtml: `
            <div style="font-weight: 800; color: rgba(244,247,255,0.92)">Nice — your progress is saved.</div>
            <div style="margin-top:8px">This choice matches the meaning in the conversation.</div>
            ${mastered}
          `,
          actions: [
            {
              id: "next",
              label: idx + 1 >= lesson.questions.length ? "View summary" : "Next question",
              icon: "→",
              variant: " btnPrimary",
              onClick: () => {
                hideModal();
                nextQuestion(state);
                navigate(state.view === "mastered" ? "mastered" : "learning");
              },
            },
          ],
        });
        return;
      }

      showModal({
        title: "Not quite",
        bodyHtml: `
          <div style="font-weight: 800; color: rgba(244,247,255,0.92)">Try again — you won’t lose your place.</div>
          <div style="margin-top:8px">Hint: re‑read the <strong>Context</strong> and pick the closest meaning.</div>
        `,
        actions: [
          {
            id: "try",
            label: "Try again",
            icon: "↺",
            variant: " btnGhost",
            onClick: () => {
              hideModal();
            },
          },
        ],
      });
    });
  });

  app.querySelector("#btnPause").addEventListener("click", () => {
    pauseLesson(state);
    showToast("Lesson paused", "Paused by you.");
    navigate("anchor");
  });

  app.querySelector("#btnReset").addEventListener("click", () => {
    state = resetState();
    showToast("Reset", "Progress cleared.");
    navigate("landing");
  });

  const feedback = app.querySelector("#answerFeedback");
  if (lastChoice) {
    feedback.textContent = lastChoice.correct ? "Correct answer selected." : "Incorrect answer selected.";
  } else {
    feedback.textContent = "";
  }
}

attachKeyboardShortcuts({
  onEscape: () => {
    pauseLesson(state);
    showToast("Lesson paused", "Paused (Esc).");
    navigate("anchor");
  },
});

// Mark current view + persist.
state.view = "learning";
saveState(state);
render();

