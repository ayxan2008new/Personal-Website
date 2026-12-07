/* ==========================================================================
   filter.js: project filter bar (Projects page)
   Buttons with aria-pressed show only the case studies whose
   data-category matches. The bar stays hidden without JavaScript, so
   every project is visible then.
   ========================================================================== */

export function initFilter(root = document) {
  const bar = root.querySelector("[data-filter]");
  if (!bar) return;

  const buttons = Array.from(bar.querySelectorAll("[data-filter-value]"));
  const status = bar.querySelector("[data-filter-status]");
  const items = Array.from(root.querySelectorAll(".case[data-category]"));
  const total = items.length;

  function apply(value) {
    let shown = 0;
    items.forEach((item) => {
      const match = value === "all" || item.dataset.category === value;
      item.hidden = !match;
      if (match) shown += 1;
    });

    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filterValue === value));
    });

    const noun = total === 1 ? "project" : "projects";
    status.textContent =
      value === "all" ? `Showing all ${total} ${noun}` : `Showing ${shown} of ${total} ${noun}`;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => apply(button.dataset.filterValue));
  });

  bar.hidden = false;
  apply("all");
}
