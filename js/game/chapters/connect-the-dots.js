/* ==========================================================================
   Chapter 2: Connect the Dots
   Six logos from chapter 1. Four pairs belong together (the skyLinks marked
   `pair` in resume-data.js). Join a pair by dragging a line between the
   logos, or by tapping one and then the other. A right pair stays joined
   and the card says why; a wrong one wiggles and gives a hint. No losing.
   ========================================================================== */

import { skyStars, skyLinks } from "../../data/resume-data.js";
import { createPairing, wiggle, starsFor } from "./interact.js";

const ORDER = ["cpp", "ada", "problem-solving", "algorithms", "bronze-2025", "eapp"];
const SPOTS = {
  wide: [[16, 28], [50, 20], [84, 28], [16, 74], [50, 82], [84, 74]],
  tall: [[27, 16], [73, 16], [27, 50], [73, 50], [27, 84], [73, 84]],
};

export function start(root, api) {
  const { showCard, setStatus, tallQuery, chapter } = api;
  const pairs = skyLinks.filter((link) => link.pair);
  const star = (id) => skyStars.find((s) => s.id === id);
  const done = new Set();
  let hints = 0;
  let stopped = false;

  const spots = SPOTS[tallQuery.matches ? "tall" : "wide"];
  root.innerHTML = `
    <div class="chapter chapter-connect">
      <p class="chapter-goal" aria-hidden="true">Join 4 pairs</p>
      <ul class="pair-nodes" aria-label="Logos to connect">
        ${ORDER.map((id, i) => {
          const s = star(id);
          return `<li style="--x:${spots[i][0]}%;--y:${spots[i][1]}%">
            <button class="pair-node" type="button" data-id="${id}" aria-pressed="false" aria-label="${s.title}">
              <img src="${s.logo}" alt="" width="64" height="64" draggable="false">
              <span>${s.title}</span>
            </button>
          </li>`;
        }).join("")}
      </ul>
    </div>`;
  const board = root.querySelector(".chapter");
  const nodes = [...root.querySelectorAll(".pair-node")];
  const nodeFor = (id) => nodes.find((n) => n.dataset.id === id);

  const key = (a, b) => [a, b].sort().join("|");
  const pairOf = (a, b) => pairs.find((p) => key(p.from, p.to) === key(a, b));

  function progress() {
    setStatus(`Chapter 2 · ${done.size} of ${pairs.length} pairs joined`);
  }

  function intro() {
    showCard({
      icon: chapter.icon,
      title: chapter.name,
      text: "Some of my achievements led to others. Join two logos that belong together: drag a line from one to the other, or tap one and then the other.",
      left: `${pairs.length} pairs to find. A wrong pair just gives you a hint.`,
    });
  }

  const pairing = createPairing({
    root: board,
    isSource: () => true,
    isTarget: () => true,
    onSelect(el) {
      if (el) setStatus(`Chapter 2 · ${star(el.dataset.id).title} selected. Now pick its partner.`);
      else progress();
    },
    onPair(a, b) {
      const idA = a.dataset.id;
      const idB = b.dataset.id;
      const link = pairOf(idA, idB);
      if (link && done.has(key(idA, idB))) {
        showCard({ icon: "🔗", title: `${star(link.from).title} ↔ ${star(link.to).title}`, text: link.why, left: "Already joined." });
        return;
      }
      if (link) {
        done.add(key(idA, idB));
        const mid = pairing.join(a, b);
        api.use?.(link.from);
        api.use?.(link.to);
        a.classList.add("is-linked");
        b.classList.add("is-linked");
        api.particles?.burst(mid.x, mid.y, 60);
        api.sound?.("good");
        progress();
        const left = pairs.length - done.size;
        showCard({
          icon: "🔗",
          title: `${star(link.from).title} ↔ ${star(link.to).title}`,
          text: link.why,
          left: left ? `${left} more to find.` : "All pairs joined!",
        });
        if (!left) setTimeout(() => !stopped && api.finish(chapter.id, starsFor(hints)), 1400);
        return;
      }
      hints += 1;
      wiggle(a, b);
      api.sound?.("nudge");
      // Hint: a pair that is still missing, preferring one with the first logo
      const open = pairs.filter((p) => !done.has(key(p.from, p.to)));
      const hint = open.find((p) => p.from === idA || p.to === idA) || open[0];
      showCard({
        icon: "💡",
        title: "Not quite",
        text: `${star(idA).title} and ${star(idB).title} are not a pair here. Hint: ${hint.why}`,
        left: `${pairs.length - done.size} more to find.`,
      });
    },
  });

  intro();
  progress();
  nodes[0].focus({ preventScroll: true });

  return {
    stop() {
      stopped = true;
      pairing.destroy();
    },
    // For tests: the node for a star id
    nodeFor,
  };
}
