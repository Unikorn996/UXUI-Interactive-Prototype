import { loadState, saveState, navigate, enforceCognitiveAnchorOnEntry } from "../state.js";
import { setTopbar } from "../ui.js";
import { attachKeyboardShortcuts } from "../appShell.js";

let state = loadState();
if (enforceCognitiveAnchorOnEntry(state, "landing")) {
  // redirected
}

function render() {
  setTopbar({ mode: "ready" });
  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="hero" aria-label="Landing">
      <div class="tap-anywhere" id="tapStart" role="presentation" aria-hidden="true"></div>
      <h2>Language<br/>Learning App</h2>
      <p>Tap anywhere on the screen to start learning.</p>
      <div class="tap-hint">
        <span aria-hidden="true">Tap anywhere to start</span>
        <span class="kbd" aria-hidden="true">↵</span>
      </div>
    </section>
  `;

  const onStart = () => {
    state.view = "learning";
    saveState(state);
    navigate("learning");
  };

  app.querySelector("#tapStart").addEventListener("click", onStart);
}

attachKeyboardShortcuts({
  onEnter: () => {
    if (state.view === "landing") {
      state.view = "learning";
      saveState(state);
      navigate("learning");
    }
  },
});

render();

