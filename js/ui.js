export function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function showToast(title, message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(message)}</span>`;
  toast.classList.add("show");
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

export function setTopbar({ mode, title, subtitle }) {
  const dot = document.getElementById("statusDot");
  const text = document.getElementById("statusText");
  const titleEl = document.getElementById("title");
  const subtitleEl = document.getElementById("subtitle");
  const pill = document.getElementById("statusPill");

  if (!dot || !text || !titleEl || !subtitleEl || !pill) return;

  if (mode === "paused") {
    dot.classList.add("paused");
    text.textContent = "Paused";
    titleEl.textContent = title ?? "Welcome back";
    subtitleEl.textContent = subtitle ?? "Your place is saved";
    pill.style.borderColor = "rgba(245, 158, 11, 0.35)";
    pill.style.background = "rgba(245, 158, 11, 0.08)";
    return;
  }

  dot.classList.remove("paused");
  pill.removeAttribute("style");

  if (mode === "learning") {
    text.textContent = "Learning";
    titleEl.textContent = title ?? "Learning";
    subtitleEl.textContent = subtitle ?? "Tap choices—no typing needed";
    return;
  }

  if (mode === "mastered") {
    text.textContent = "Summary";
    titleEl.textContent = title ?? "Nice work";
    subtitleEl.textContent = subtitle ?? "Review what you’ve mastered";
    return;
  }

  text.textContent = "Ready";
  titleEl.textContent = title ?? "Language Learning";
  subtitleEl.textContent = subtitle ?? "Tap to learn in one hand";
}

function ensureModalElements() {
  const phone = document.querySelector(".phone");
  if (!phone) return null;

  let overlay = document.getElementById("modalOverlay");
  if (overlay) return overlay;

  overlay = document.createElement("div");
  overlay.id = "modalOverlay";
  overlay.className = "modalOverlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-hidden", "true");

  overlay.innerHTML = `
    <div class="modal" role="document" aria-label="Answer feedback">
      <div class="modalHeader">
        <div class="modalTitle" id="modalTitle"></div>
        <button class="modalClose" id="modalClose" type="button" aria-label="Close">✕</button>
      </div>
      <div class="modalBody" id="modalBody"></div>
      <div class="modalActions" id="modalActions"></div>
    </div>
  `;

  phone.appendChild(overlay);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) hideModal();
  });
  overlay.querySelector("#modalClose")?.addEventListener("click", () => hideModal());

  return overlay;
}

export function showModal({ title, bodyHtml, actions = [] }) {
  const overlay = ensureModalElements();
  if (!overlay) return;

  const titleEl = overlay.querySelector("#modalTitle");
  const bodyEl = overlay.querySelector("#modalBody");
  const actionsEl = overlay.querySelector("#modalActions");

  if (titleEl) titleEl.textContent = title ?? "";
  if (bodyEl) bodyEl.innerHTML = bodyHtml ?? "";

  if (actionsEl) {
    actionsEl.innerHTML = actions
      .map((a, i) => {
        const variant = a.variant ? ` ${a.variant}` : "";
        const id = a.id ?? `modalAction_${i}`;
        return `<button class="btn${variant}" type="button" data-modal-action="${escapeHtml(id)}">${escapeHtml(
          a.label ?? "OK"
        )}<span aria-hidden="true">${escapeHtml(a.icon ?? "→")}</span></button>`;
      })
      .join("");
  }

  overlay.classList.add("show");
  overlay.setAttribute("aria-hidden", "false");

  // Wire actions
  actionsEl?.querySelectorAll("[data-modal-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-modal-action");
      const action = actions.find((a) => (a.id ?? "") === id);
      action?.onClick?.();
    });
  });
}

export function hideModal() {
  const overlay = document.getElementById("modalOverlay");
  if (!overlay) return;
  overlay.classList.remove("show");
  overlay.setAttribute("aria-hidden", "true");
}

