/* ==========================================================================
   Chapter 4: Memory Orbit
   Two rounds of six. The logos slowly orbit; the facts (the `short` lines
   in resume-data.js) wait face up. Match a logo with its fact: drag one
   onto the other, or tap both. The orbit pauses while you aim (hover,
   focus or a selection), and stands still with reduced motion. The two
   bronze medals look alike, so they are in different rounds.
   ========================================================================== */

import { skyStars } from "../../data/resume-data.js";
import { onFrame, reduceMotion } from "../sky.js";
import { createPairing, wiggle, starsFor } from "./interact.js";

const ROUNDS = [
  { logos: ["cpp", "lyceum", "oop", "bronze-2024", "eapp", "exam"], facts: ["exam", "oop", "lyceum", "eapp", "cpp", "bronze-2024"] },
  { logos: ["algorithms", "gold-medal", "languages", "ada", "problem-solving", "bronze-2025"], facts: ["languages", "bronze-2025", "problem-solving", "algorithms", "ada", "gold-medal"] },
];
const ORBIT_SECONDS = 48;

/* Ellipse the logos move on and the box the facts sit in (percent of the board) */
const LAYOUT = {
  wide: { cx: 50, cy: 50, rx: 41, ry: 39, facts: "wide" },
  tall: { cx: 50, cy: 27, rx: 36, ry: 18, facts: "tall" },
};

export function start(root, api) {
  const { showCard, setStatus, tallQuery, chapter } = api;
  const star = (id) => skyStars.find((s) => s.id === id);
  let round = 0;
  let matched = new Set();
  let hints = 0;
  let stopped = false;
  let pairing = null;
  let angle = 0;
  let stopOrbit = null;

  function logosOf(s) {
    return (s.logos || [s.logo]).map((src) => `<img src="${src}" alt="" draggable="false">`).join("");
  }

  function progress() {
    setStatus(`Chapter 4 · Round ${round + 1} of ${ROUNDS.length} · ${matched.size} of 6 matched`);
  }

  function place() {
    const layout = LAYOUT[tallQuery.matches ? "tall" : "wide"];
    root.querySelectorAll(".mo-logos li").forEach((li) => {
      const a = angle + (Number(li.dataset.slot) / 6) * Math.PI * 2;
      li.style.left = `${layout.cx + layout.rx * Math.cos(a)}%`;
      li.style.top = `${layout.cy + layout.ry * Math.sin(a)}%`;
    });
  }

  function paused(board) {
    return reduceMotion.matches || board.classList.contains("is-dragging") || board.querySelector(".mo-logo:hover, .mo-logo:focus-visible, .is-selected");
  }

  function buildRound() {
    const { logos, facts } = ROUNDS[round];
    matched = new Set();
    pairing?.destroy();
    stopOrbit?.();
    root.innerHTML = `
      <div class="chapter chapter-orbit" data-layout="${tallQuery.matches ? "tall" : "wide"}">
        <ul class="mo-logos" aria-label="Logos">
          ${logos
            .map((id, i) => `<li data-slot="${i}"><button class="mo-logo" type="button" data-id="${id}" data-kind="logo" aria-pressed="false" aria-label="Logo: ${star(id).title}">${logosOf(star(id))}</button></li>`)
            .join("")}
        </ul>
        <ul class="mo-facts" aria-label="Facts">
          ${facts
            .map((id) => `<li><button class="mo-fact" type="button" data-id="${id}" data-kind="fact" aria-pressed="false"><span>${star(id).short}</span></button></li>`)
            .join("")}
        </ul>
      </div>`;
    const board = root.querySelector(".chapter");
    place();

    pairing = createPairing({
      root: board,
      isSource: () => true,
      isTarget: () => true,
      onSelect(el) {
        if (!el) return progress();
        const what = el.dataset.kind === "logo" ? `${star(el.dataset.id).title} logo` : `“${star(el.dataset.id).short}”`;
        setStatus(`Chapter 4 · ${what} selected. Now pick its ${el.dataset.kind === "logo" ? "fact" : "logo"}.`);
      },
      onPair(a, b) {
        if (a.dataset.kind === b.dataset.kind) {
          pairing.select(b); // two logos or two facts: switch to the newer one
          return;
        }
        const logo = a.dataset.kind === "logo" ? a : b;
        const fact = a === logo ? b : a;
        const s = star(logo.dataset.id);
        if (logo.dataset.id === fact.dataset.id) {
          matched.add(s.id);
          api.use?.(s.id);
          const box = pairing.centerOf(fact);
          logo.closest("li").remove();
          fact.disabled = true;
          fact.classList.add("is-matched");
          fact.insertAdjacentHTML("afterbegin", `<span class="mo-fact-logo" aria-hidden="true">${logosOf(s)}</span>`);
          fact.setAttribute("aria-label", `${s.title}: ${s.short}. Matched.`);
          api.particles?.burst(box.x, box.y, 50);
          api.sound?.("good");
          progress();
          const left = 6 - matched.size;
          if (left) {
            showCard({ star: s, left: `${left} more to match in this round.` });
            board.querySelector(".mo-logo")?.focus({ preventScroll: true });
          } else if (round + 1 < ROUNDS.length) {
            showCard({
              star: s,
              left: "Round complete!",
              actions: [{ label: "Next round →", primary: true, onClick: nextRound }],
            });
          } else {
            showCard({ star: s, left: "All 12 matched!" });
            setTimeout(() => !stopped && api.finish(chapter.id, starsFor(hints)), 1400);
          }
          return;
        }
        hints += 1;
        wiggle(logo, fact);
        api.sound?.("nudge");
        showCard({
          icon: "💡",
          title: "Not this one",
          text: `Hint: that logo is ${s.title}. Look for a fact about it.`,
          left: `${6 - matched.size} more to match in this round.`,
        });
      },
    });

    let last = 0;
    stopOrbit = onFrame((time, dt) => {
      if (paused(board)) return;
      angle += (dt * Math.PI * 2) / ORBIT_SECONDS;
      if (time - last > 1 / 30) {
        last = time;
        place();
      }
    });
    progress();
  }

  function nextRound() {
    if (stopped) return;
    round += 1;
    buildRound();
    showCard({ icon: chapter.icon, title: `Round ${round + 1}`, text: "Six new logos. Same idea: match each one with its fact." });
    root.querySelector(".mo-logo")?.focus({ preventScroll: true });
  }

  const relayout = () => {
    root.querySelector(".chapter")?.setAttribute("data-layout", tallQuery.matches ? "tall" : "wide");
    place();
  };
  tallQuery.addEventListener("change", relayout);

  buildRound();
  showCard({
    icon: chapter.icon,
    title: chapter.name,
    text: `The logos you collected are in orbit. Match each logo with its fact: drag one onto the other, or tap both.${reduceMotion.matches ? "" : " The orbit pauses while you aim."}`,
    left: "Two rounds of six. A wrong match just gives you a hint.",
  });
  root.querySelector(".mo-logo")?.focus({ preventScroll: true });

  return {
    stop() {
      stopped = true;
      pairing?.destroy();
      stopOrbit?.();
      tallQuery.removeEventListener("change", relayout);
    },
  };
}
