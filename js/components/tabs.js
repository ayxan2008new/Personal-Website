/* ==========================================================================
   tabs.js: accessible tabs (WAI-ARIA tabs pattern)
   Arrow keys, Home and End move between tabs. Panels stay visible if
   JavaScript is off, because they are only hidden here.
   ========================================================================== */

export function initTabs(root = document) {
  root.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

    function select(index, moveFocus) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (panels[i]) panels[i].hidden = !selected;
      });

      // Restart the entrance animation of the newly shown panel
      const panel = panels[index];
      if (panel) {
        panel.classList.remove("is-entering");
        void panel.offsetWidth;
        panel.classList.add("is-entering");
      }

      if (moveFocus) tabs[index].focus();

      // Let other components react (e.g. the logic gate demo)
      tablist.dispatchEvent(new CustomEvent("tabchange", { detail: { index, tab: tabs[index] } }));
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i, false));

      tab.addEventListener("keydown", (event) => {
        const last = tabs.length - 1;
        const keys = {
          ArrowRight: i === last ? 0 : i + 1,
          ArrowLeft: i === 0 ? last : i - 1,
          Home: 0,
          End: last,
        };
        if (event.key in keys) {
          event.preventDefault();
          select(keys[event.key], true);
        }
      });
    });

    const initial = Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"));
    panels.forEach((panel, i) => {
      if (panel) panel.hidden = i !== initial;
    });
  });
}
