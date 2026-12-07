/* ==========================================================================
   theme.js: light/dark theme toggle
   The inline script in <head> sets data-theme before first paint (saved
   choice, otherwise the system setting). This module handles the button,
   saves the choice in localStorage and follows system changes until the
   visitor picks a theme.
   ========================================================================== */

const STORAGE_KEY = "theme";
const META_COLORS = { dark: "#0b0c0e", light: "#f7f5f0" };

function saved() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function apply(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = META_COLORS[theme];

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
  });
}

export function initTheme() {
  apply(document.documentElement.dataset.theme === "light" ? "light" : "dark");

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      apply(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode: the choice just isn't remembered */
      }
    });
  });

  // Follow the operating system setting until the visitor chooses
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (event) => {
    if (!saved()) apply(event.matches ? "light" : "dark");
  });
}
