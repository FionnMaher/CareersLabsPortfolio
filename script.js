const retroMenu = document.querySelector(".retro-menu");
const menuItems = retroMenu
  ? Array.from(retroMenu.querySelectorAll(".retro-menu-item"))
  : [];
const home = document.querySelector("#home");
const isMenuRoute = () => window.location.hash === "" || window.location.hash === "#home";

const transitionParameter = "pixel-transition";
const destination = new URL(window.location.href);
const isArrivingWithTransition = destination.searchParams.has(transitionParameter);
if (isArrivingWithTransition) {
  destination.searchParams.delete(transitionParameter);
  window.history.replaceState(null, "", `${destination.pathname}${destination.search}${destination.hash}`);
}

function createPixelTransition(state) {
  const overlay = document.createElement("div");
  overlay.className = `pixel-transition is-${state}`;
  overlay.setAttribute("aria-hidden", "true");

  const columns = 24;
  const rows = 14;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const pixel = document.createElement("span");
      pixel.className = "pixel-transition-cell";
      pixel.style.setProperty("--pixel-delay", `${column * 22 + row * 3}ms`);
      overlay.append(pixel);
    }
  }
  document.body.append(overlay);
  return overlay;
}

if (isArrivingWithTransition) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    const overlay = createPixelTransition("revealing");
    window.setTimeout(() => overlay.remove(), 850);
  }
  document.documentElement.classList.remove("pixel-transition-pending");
}

if (retroMenu) {
  if (!isMenuRoute()) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
    window.scrollTo(0, 0);
  }
  document.documentElement.classList.add("menu-locked");
  document.body.classList.add("menu-locked");
}

let selectedMenuIndex = Math.max(
  0,
  menuItems.findIndex((item) => item.classList.contains("is-selected")),
);

function updateMenuLock() {
  const isLocked = isMenuRoute();
  document.documentElement.classList.toggle("menu-locked", isLocked);
  document.body.classList.toggle("menu-locked", isLocked);
}

function selectMenuItem(index, focus = false) {
  if (menuItems.length === 0) return;

  selectedMenuIndex = (index + menuItems.length) % menuItems.length;
  menuItems.forEach((item, itemIndex) => {
    const isSelected = itemIndex === selectedMenuIndex;
    item.classList.toggle("is-selected", isSelected);
    if (isSelected) {
      item.setAttribute("aria-current", "true");
    } else {
      item.removeAttribute("aria-current");
    }
    item.tabIndex = isSelected ? 0 : -1;
  });

  if (focus) menuItems[selectedMenuIndex].focus();
}

if (retroMenu && menuItems.length > 0) {
  menuItems.forEach((item, index) => {
    item.tabIndex = index === selectedMenuIndex ? 0 : -1;
    item.addEventListener("click", () => selectMenuItem(index));
    item.addEventListener("focus", () => selectMenuItem(index));
  });

  window.addEventListener("hashchange", updateMenuLock);
  document.addEventListener(
    "wheel",
    (event) => {
      if (document.body.classList.contains("menu-locked")) {
        event.preventDefault();
      }
    },
    { passive: false },
  );
  document.addEventListener(
    "touchmove",
    (event) => {
      if (document.body.classList.contains("menu-locked")) {
        event.preventDefault();
      }
    },
    { passive: false },
  );

  document.addEventListener("keydown", (event) => {
    const homeBounds = home?.getBoundingClientRect();
    const homeIsVisible =
      homeBounds &&
      homeBounds.top < window.innerHeight &&
      homeBounds.bottom > 0;
    const menuIsLocked = document.body.classList.contains("menu-locked");
    const target = event.target;
    const isInteractiveTarget =
      target instanceof Element &&
      target.closest(
        "a, button, input, textarea, select, [contenteditable='true']",
      );

    if (!homeIsVisible || event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      selectMenuItem(selectedMenuIndex + direction, true);
    } else if (
      menuIsLocked &&
      [" ", "PageDown", "PageUp", "Home", "End"].includes(event.key)
    ) {
      event.preventDefault();
    } else if (
      event.key === "Enter" &&
      !isInteractiveTarget &&
      target === document.body
    ) {
      event.preventDefault();
      menuItems[selectedMenuIndex].click();
    }
  });
}

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const target = event.target;
  const link = target instanceof Element ? target.closest("a[href]") : null;
  if (
    !(link instanceof HTMLAnchorElement) ||
    link.target ||
    link.hasAttribute("download")
  ) {
    return;
  }

  const destinationUrl = new URL(link.href, window.location.href);
  if (
    destinationUrl.origin !== window.location.origin ||
    destinationUrl.pathname === window.location.pathname ||
    destinationUrl.hash
  ) {
    return;
  }

  event.preventDefault();
  destinationUrl.searchParams.set(transitionParameter, "1");
  createPixelTransition("covering");
  window.setTimeout(() => window.location.assign(destinationUrl.href), 760);
});

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}
