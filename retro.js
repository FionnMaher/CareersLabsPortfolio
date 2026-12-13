// Retro pages: menu-bar clock, DOS-style keyboard shortcuts, and pop-up windows.

const clock = document.querySelector("#dos-clock");
function tick() {
  if (!clock) return;
  const now = new Date();
  clock.textContent = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
tick();
setInterval(tick, 15000);

// P / E / M / Esc jump to the matching page, like menu hotkeys in a text-mode IDE.
const hotkeys = new Map();
document.querySelectorAll("[data-hotkey]").forEach((link) => {
  hotkeys.set(link.dataset.hotkey.toLowerCase(), link);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (document.querySelector("dialog[open]")) return; // Esc closes an open pop-up instead of leaving the page
  if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true']")) return;

  const link = hotkeys.get(event.key.toLowerCase());
  if (!link || link.getAttribute("aria-current") === "page") return;
  event.preventDefault();
  link.click();
});

// Retro pop-up windows (CV viewer, resource list). Any button with
// data-modal-open="<dialog id>" opens that dialog.
document.querySelectorAll("[data-modal-open]").forEach((button) => {
  const modal = document.getElementById(button.dataset.modalOpen);
  if (!(modal instanceof HTMLDialogElement)) return;
  button.addEventListener("click", () => {
    // The CV's PDF is only loaded the first time its window opens.
    const frame = modal.querySelector("iframe[data-src]");
    if (frame && frame.getAttribute("src") === "about:blank") frame.src = frame.dataset.src;
    modal.showModal();
    document.body.classList.add("dos-modal-open");
  });
});

document.querySelectorAll("dialog.dos-modal").forEach((modal) => {
  modal.querySelector("[data-modal-close]")?.addEventListener("click", () => modal.close());
  modal.addEventListener("close", () => document.body.classList.remove("dos-modal-open"));
  // Clicking the dimmed area outside the window closes it.
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
});

// Drag a pop-up around by its title bar, like a window on a desktop.
function keepOnScreen(modal) {
  if (!modal.classList.contains("is-moved")) return;
  const rect = modal.getBoundingClientRect();
  const left = Math.min(Math.max(rect.left, 0), window.innerWidth - rect.width);
  const top = Math.min(Math.max(rect.top, 0), window.innerHeight - 40);
  modal.style.left = `${Math.max(0, left)}px`;
  modal.style.top = `${top}px`;
}

document.querySelectorAll("dialog.dos-modal").forEach((modal) => {
  const bar = modal.querySelector(".dos-modal-bar");
  if (!bar) return;
  let start = null;

  bar.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a, button")) return;
    const rect = modal.getBoundingClientRect();
    start = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    // Switch from centred to positioned at its current spot.
    modal.classList.add("is-moved", "is-dragging");
    modal.style.left = `${rect.left}px`;
    modal.style.top = `${rect.top}px`;
    bar.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  bar.addEventListener("pointermove", (event) => {
    if (!start) return;
    const rect = modal.getBoundingClientRect();
    // Keep the window on screen side to side, and its title bar reachable vertically.
    const left = Math.min(Math.max(event.clientX - start.x, 0), Math.max(0, window.innerWidth - rect.width));
    const top = Math.min(Math.max(event.clientY - start.y, 0), window.innerHeight - 40);
    modal.style.left = `${left}px`;
    modal.style.top = `${top}px`;
  });

  const stop = () => {
    start = null;
    modal.classList.remove("is-dragging");
  };
  bar.addEventListener("pointerup", stop);
  bar.addEventListener("pointercancel", stop);

  // A window stays where it was left, but is pulled back on screen if the browser was resized.
  new MutationObserver(() => modal.open && keepOnScreen(modal)).observe(modal, { attributes: true, attributeFilter: ["open"] });
});

// ---------- 2005 MySpace touches ----------

// A visit counter in the status bar. It counts this browser's visits only.
const statusInfo = document.querySelector(".dos-statusbar-info");
if (statusInfo) {
  let visits = 1;
  try {
    visits = Number(localStorage.getItem("fionn-visits") || 0) + 1;
    localStorage.setItem("fionn-visits", String(visits));
  } catch {
    /* storage blocked: show 1 */
  }
  const counter = document.createElement("span");
  counter.className = "dos-visits";
  counter.innerHTML = `your visits: <b>${String(visits).padStart(6, "0")}</b>`;
  statusInfo.before(counter);
  counter.style.marginLeft = "auto";
  statusInfo.style.marginLeft = "0";
}
