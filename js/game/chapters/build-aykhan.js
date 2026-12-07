/* ==========================================================================
   Chapter 2: Build Aykhan (the conclusion)
   Six questions, one per part of the story, answered with words (no
   logos or pictures). Each right answer fills the empty silhouette a
   little more and pins a short tag next to it. After the sixth, the
   silhouette turns into my photo with a shine.
   ========================================================================== */

import { skyStars } from "../../data/resume-data.js";
import { reduceMotion } from "../sky.js";

/* Shake an element to say "not this one" (no losing, just a nudge) */
function wiggle(el) {
  el.classList.remove("is-wiggling");
  void el.offsetWidth;
  el.classList.add("is-wiggling");
  el.addEventListener("animationend", () => el.classList.remove("is-wiggling"), { once: true });
}

/* `star` links each question to its fact in resume-data.js (for the card
   and the hint); `tag` is the word pinned next to the figure. The first
   option is the right one; `order` shuffles how they are shown. */
const QUESTIONS = [
  { star: "cpp", tag: "C++", ask: "Which language does Aykhan use most?", options: ["C++", "JavaScript", "PHP"], order: [1, 0, 2] },
  { star: "lyceum", tag: "Lyceum", ask: "Where did he finish school?", options: ["A lyceum of physics, mathematics and informatics in Ganja", "A music school in Baku", "A sports academy"], order: [2, 0, 1] },
  { star: "bronze-2025", tag: "Bronze ×2", ask: "What did he win at the Republican Olympiad in Informatics?", options: ["Bronze, in 2024 and again in 2025", "Gold, in 2023", "A prize for robotics design"], order: [1, 2, 0] },
  { star: "gold-medal", tag: "Gold Medal", ask: "Which award did he get for finishing school?", options: ["The Gold Medal (Qızıl nişan)", "A sports trophy", "A music competition prize"], order: [0, 2, 1] },
  { star: "ada", tag: "ADA", ask: "How was he admitted to ADA University?", options: ["Through his olympiad achievement", "Through a sports scholarship", "Through an art portfolio"], order: [2, 0, 1] },
  { star: "eapp", tag: "EAPP", ask: "Which programme did he complete at ADA in 2026?", options: ["English for Academic and Professional Purposes (EAPP)", "A design course", "A business course"], order: [1, 2, 0] },
];

/* Where each pinned tag sits around the figure (percent of the stage) */
const PINS = {
  wide: [[6, 20], [94, 20], [2, 50], [98, 50], [6, 84], [94, 84]],
  tall: [[12, 14], [88, 14], [12, 38], [88, 38], [12, 62], [88, 62]],
};

const FIGURE = `
  <svg class="ba-figure" viewBox="0 0 200 220" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="ba-shape"><circle cx="100" cy="72" r="44"/><path d="M28 220 C28 150 60 128 100 128 C140 128 172 150 172 220 Z"/></clipPath>
      <linearGradient id="ba-fill" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b48cff"/><stop offset="1" stop-color="#ffd36e"/></linearGradient>
    </defs>
    <g clip-path="url(#ba-shape)">
      <rect width="200" height="220" fill="rgba(255,255,255,0.06)"/>
      <rect class="ba-level" x="0" y="0" width="200" height="220" fill="url(#ba-fill)" style="transform: translateY(220px)"/>
    </g>
    <circle cx="100" cy="72" r="44" class="ba-outline"/>
    <path d="M28 220 C28 150 60 128 100 128 C140 128 172 150 172 220" class="ba-outline"/>
  </svg>`;

export function start(root, api) {
  const { showCard, setStatus, chapter } = api;
  const star = (id) => skyStars.find((s) => s.id === id);
  let index = 0;
  let stopped = false;

  root.innerHTML = `
    <div class="chapter chapter-build">
      <div class="ba-stage">
        ${FIGURE}
        <img class="ba-photo" src="assets/images/avatar.jpg" alt="" width="256" height="256" hidden>
        <ul class="ba-pins" aria-label="Collected"></ul>
      </div>
      <div class="ba-quiz">
        <p class="ba-question" id="ba-question"></p>
        <div class="ba-options" role="group" aria-labelledby="ba-question"></div>
      </div>
    </div>`;
  const board = root.querySelector(".chapter");
  const level = root.querySelector(".ba-level");
  const pins = root.querySelector(".ba-pins");
  const questionEl = root.querySelector(".ba-question");
  const optionsEl = root.querySelector(".ba-options");
  const photo = root.querySelector(".ba-photo");
  const stage = root.querySelector(".ba-stage");

  function fill(parts) {
    level.style.transform = `translateY(${220 - (220 * parts) / QUESTIONS.length}px)`;
  }

  function ask() {
    const q = QUESTIONS[index];
    setStatus(`Chapter 2 · Question ${index + 1} of ${QUESTIONS.length}`);
    questionEl.textContent = q.ask;
    optionsEl.replaceChildren(
      ...q.order.map((i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ba-option";
        button.textContent = q.options[i];
        button.addEventListener("click", () => choose(i === 0, button));
        return button;
      })
    );
    optionsEl.querySelector("button").focus({ preventScroll: true });
  }

  function choose(correct, button) {
    if (stopped) return;
    const q = QUESTIONS[index];
    const right = star(q.star);
    if (!correct) {
      wiggle(button);
      api.sound?.("nudge");
      showCard({ icon: "💡", title: "Not quite", text: `Hint: ${right.short}.`, left: `Question ${index + 1} of ${QUESTIONS.length}.` });
      return;
    }
    api.use?.(right.id);
    const [x, y] = PINS[api.tallQuery.matches ? "tall" : "wide"][index];
    const li = document.createElement("li");
    li.style.setProperty("--x", `${x}%`);
    li.style.setProperty("--y", `${y}%`);
    li.textContent = q.tag;
    pins.append(li);
    index += 1;
    fill(index);
    const box = stage.getBoundingClientRect();
    const sky = api.sky.getBoundingClientRect();
    api.particles?.burst(box.left - sky.left + (box.width * x) / 100, box.top - sky.top + (box.height * y) / 100, 50);
    api.sound?.("good");
    if (index < QUESTIONS.length) {
      showCard({ icon: "✅", title: right.title, text: right.text, left: `${QUESTIONS.length - index} more to go.` });
      ask();
    } else {
      reveal();
    }
  }

  function reveal() {
    setStatus("Chapter 2 · This is Aykhan");
    questionEl.textContent = "This is me. Thanks for building me!";
    optionsEl.replaceChildren();
    board.classList.add("is-done");
    photo.hidden = false;
    if (!reduceMotion.matches) {
      photo.animate(
        [
          { opacity: 0, transform: "scale(0.6)", filter: "blur(8px)" },
          { opacity: 1, transform: "scale(1)", filter: "blur(0)" },
        ],
        { duration: 900, easing: "cubic-bezier(.2,.8,.25,1)" }
      );
      const box = stage.getBoundingClientRect();
      const sky = api.sky.getBoundingClientRect();
      api.particles?.burst(box.left - sky.left + box.width / 2, box.top - sky.top + box.height * 0.4, 220);
    }
    showCard({
      icon: "🧑‍🚀",
      title: "Aykhan Alakbarov",
      text: "Lyceum graduate with the Gold Medal, two-time olympiad bronze medallist, C++ programmer, and now a Computer Science student at ADA University.",
    });
    setTimeout(() => !stopped && api.finish(chapter.id), 2400);
  }

  showCard({
    icon: chapter.icon,
    title: chapter.name,
    text: "Answer six questions about my story. Every right answer adds a piece to the figure. Who will it be?",
    left: "A wrong answer just gives you a hint.",
  });
  ask();

  return {
    stop() {
      stopped = true;
    },
  };
}
