/* ==========================================================================
   Chapter 3: Time Travel
   The seven facts that have a year in resume-data.js wait at the top. Drag
   each one into its year (2024, 2025 or 2026), or tap it and then tap the
   year. A right year keeps it there; a wrong one wiggles and gives a hint.
   ========================================================================== */

import { skyStars } from "../../data/resume-data.js";
import { createPairing, wiggle, starsFor } from "./interact.js";

const ORDER = ["eapp", "bronze-2024", "ada", "exam", "lyceum", "bronze-2025", "gold-medal"];

export function start(root, api) {
  const { showCard, setStatus, chapter } = api;
  const items = ORDER.map((id) => skyStars.find((s) => s.id === id)).filter((s) => s?.year);
  const years = [...new Set(skyStars.filter((s) => s.year).map((s) => s.year))].sort();
  const placed = new Set();
  let hints = 0;
  let stopped = false;

  root.innerHTML = `
    <div class="chapter chapter-time">
      <ul class="tt-tray" aria-label="Facts to place">
        ${items
          .map(
            (s) => `<li><button class="tt-item" type="button" data-id="${s.id}" aria-pressed="false" aria-label="${s.title}">
              <img src="${s.logo}" alt="" width="40" height="40" draggable="false"><span>${s.title}</span>
            </button></li>`
          )
          .join("")}
      </ul>
      <ol class="tt-years" aria-label="Years">
        ${years
          .map(
            (y) => `<li><button class="tt-year" type="button" data-year="${y}" aria-label="${y}">
              <span class="tt-year-label">${y}</span><span class="tt-year-items" data-items></span>
            </button></li>`
          )
          .join("")}
      </ol>
    </div>`;
  const board = root.querySelector(".chapter");
  const star = (id) => items.find((s) => s.id === id);

  function progress() {
    setStatus(`Chapter 3 · ${placed.size} of ${items.length} placed`);
  }

  function yearLabel(button) {
    const names = [...button.querySelectorAll("img")].map((img) => img.dataset.title);
    button.setAttribute("aria-label", `${button.dataset.year}${names.length ? `: ${names.join(", ")}` : ""}`);
  }

  const pairing = createPairing({
    root: board,
    ghost: true,
    isSource: (el) => el.classList.contains("tt-item"),
    isTarget: (el) => el.classList.contains("tt-year"),
    onSelect(el) {
      if (el) setStatus(`Chapter 3 · ${star(el.dataset.id).title} selected. Now pick its year.`);
      else progress();
    },
    onPair(item, yearButton) {
      const s = star(item.dataset.id);
      const year = Number(yearButton.dataset.year);
      if (s.year === year) {
        placed.add(s.id);
        api.use?.(s.id);
        item.closest("li").remove();
        const img = document.createElement("img");
        img.src = s.logo;
        img.alt = "";
        img.dataset.title = s.title;
        yearButton.querySelector("[data-items]").append(img);
        yearLabel(yearButton);
        yearButton.classList.remove("is-glow");
        void yearButton.offsetWidth;
        yearButton.classList.add("is-glow");
        const box = pairing.centerOf(yearButton);
        api.particles?.burst(box.x, box.y, 50);
        api.sound?.("good");
        progress();
        const left = items.length - placed.size;
        showCard({ star: s, left: left ? `${year}: right. ${left} more to place.` : "Every fact is in its year!" });
        if (!left) setTimeout(() => !stopped && api.finish(chapter.id, starsFor(hints)), 1400);
        board.querySelector(".tt-item")?.focus({ preventScroll: true });
        return;
      }
      hints += 1;
      wiggle(item, yearButton);
      api.sound?.("nudge");
      showCard({
        icon: "💡",
        title: `Not ${year}`,
        text: `${s.title} happened in a different year. Hint: ${s.visual?.caption || s.text}`,
        left: `${items.length - placed.size} more to place.`,
      });
    },
  });

  showCard({
    icon: chapter.icon,
    title: chapter.name,
    text: "Put my story in order. Drag each fact into the year it happened, or tap the fact and then the year.",
    left: `${items.length} facts, ${years.length} years. A wrong year just gives you a hint.`,
  });
  progress();
  board.querySelector(".tt-item")?.focus({ preventScroll: true });

  return {
    stop() {
      stopped = true;
      pairing.destroy();
    },
  };
}
