/* ==========================================================================
   nav.js: sticky header state and the mobile navigation menu
   ========================================================================== */

export function initHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

export function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const label = toggle.querySelector(".visually-hidden");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close menu" : "Open menu";
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (event) => {
    if (!nav.classList.contains("is-open")) return;

    // Escape closes the menu and returns focus to the button
    if (event.key === "Escape") {
      setMenu(false);
      toggle.focus();
      return;
    }

    // Focus trap: Tab / Shift+Tab cycle between the button and the menu links
    if (event.key === "Tab") {
      const items = [toggle, ...nav.querySelectorAll("a")];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!items.includes(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Choosing a link (including "Contact" on the same page) closes the menu
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  // Clicking outside the header closes the menu
  document.addEventListener("click", (event) => {
    if (nav.classList.contains("is-open") && !event.target.closest(".site-header")) {
      setMenu(false);
    }
  });

  // Reset when the window grows back to desktop size
  window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}
