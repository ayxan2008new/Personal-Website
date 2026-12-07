/* ==========================================================================
   Chapter 2: Build Aykhan (the conclusion)
   Six picture questions, one per part of the story. Each right answer
   fills the empty silhouette a little more and pins that logo next to it.
   After the sixth, the silhouette turns into my photo with a shine.
   Every picture has a text name, so the questions work without images.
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

/* answer: the star whose logo is right. Wrong options are plain pictures
   (emoji) or a logo that belongs to a different question. */
const QUESTIONS = [
  { ask: "Which language does Aykhan use most?", answer: "cpp", options: [{ star: "cpp" }, { emoji: "🍎", name: "An apple" }, { img: "assets/icons/python.svg", name: "Python" }] },
  { ask: "Where did he finish school?", options: [{ emoji: "🏰", name: "A castle" }, { star: "lyceum" }, { emoji: "🚀", name: "A rocket" }], answer: "lyceum" },
  { ask: "What did he win at the olympiad, in 2024 and again in 2025?", options: [{ emoji: "🏆", name: "A trophy" }, { emoji: "⚽", name: "A football" }, { star: "bronze-2025", name: "A bronze medal" }], answer: "bronze-2025" },
  { ask: "Which award did he get for finishing school?", options: [{ star: "gold-medal", name: "A gold medal" }, { emoji: "🎻", name: "A violin" }, { emoji: "🍕", name: "A pizza" }], answer: "gold-medal" },
  { ask: "What opened the door to ADA University for him?", options: [{ emoji: "🚗", name: "A car" }, { star: "ada", name: "A key: his olympiad achievement" }, { emoji: "🎲", name: "A dice" }], answer: "ada" },
  { ask: "Which programme did he complete at ADA in 2026?", options: [{ emoji: "🎸", name: "A guitar" }, { emoji: "🏀", name: "A basketball" }, { star: "eapp", name: "EAPP: English for Academic and Professional Purposes" }], answer: "eapp" },
];

/* Where each pinned logo sits around the figure (percent of the stage) */
const PINS = [[14, 22], [86, 22], [8, 54], [92, 54], [18, 86], [82, 86]];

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

  function optionName(option) {
    return option.name || star(option.star).title;
  }

  function fill(parts) {
    level.style.transform = `translateY(${220 - (220 * parts) / QUESTIONS.length}px)`;
  }

  function ask() {
    const q = QUESTIONS[index];
    setStatus(`Chapter 2 · Question ${index + 1} of ${QUESTIONS.length}`);
    questionEl.textContent = q.ask;
    optionsEl.replaceChildren(
      ...q.options.map((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ba-option";
        button.setAttribute("aria-label", optionName(option));
        if (option.emoji) {
          button.innerHTML = `<span class="ba-emoji" aria-hidden="true">${option.emoji}</span>`;
        } else {
          const img = document.createElement("img");
          img.src = option.img || star(option.star).logo;
          img.alt = "";
          button.append(img);
        }
        button.addEventListener("click", () => choose(option, button));
        return button;
      })
    );
    optionsEl.querySelector("button").focus({ preventScroll: true });
  }

  function choose(option, button) {
    if (stopped) return;
    const q = QUESTIONS[index];
    const right = star(q.answer);
    if (option.star !== q.answer) {
      wiggle(button);
      api.sound?.("nudge");
      showCard({ icon: "💡", title: "Not quite", text: `Hint: ${right.short}.`, left: `Question ${index + 1} of ${QUESTIONS.length}.` });
      return;
    }
    api.use?.(right.id);
    const [x, y] = PINS[index];
    const li = document.createElement("li");
    li.style.setProperty("--x", `${x}%`);
    li.style.setProperty("--y", `${y}%`);
    li.innerHTML = `<img src="${right.logo}" alt="${right.title}">`;
    pins.append(li);
    index += 1;
    fill(index);
    const box = stage.getBoundingClientRect();
    const sky = api.sky.getBoundingClientRect();
    api.particles?.burst(box.left - sky.left + (box.width * x) / 100, box.top - sky.top + (box.height * y) / 100, 50);
    api.sound?.("good");
    if (index < QUESTIONS.length) {
      showCard({ star: right, left: `${QUESTIONS.length - index} more to go.` });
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
    text: "Answer six picture questions about my story. Every right answer adds a piece to the figure. Who will it be?",
    left: "A wrong picture just gives you a hint.",
  });
  ask();

  return {
    stop() {
      stopped = true;
    },
  };
}
