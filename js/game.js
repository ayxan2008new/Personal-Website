/* ==========================================================================
   game.js: "Aykhan's Sky" (game.html)
   Twelve star buttons in a night sky. Each one lights up when clicked
   (or focused with Tab and pressed with Enter / Space). Progress is kept
   in localStorage. No timers, no losing, no points.
   ========================================================================== */

import { skyStars } from "./data/resume-data.js";

const STORAGE_KEY = "sky-found";

/* Star positions in % of the sky. The twelve points are the corners of two
   flat-topped letter A's, so the finished constellation spells "AA".
   Wide skies place the letters side by side, tall (phone) skies stack them. */
const A_SHAPE = ["foot-l", "mid-l", "top-l", "top-r", "mid-r", "foot-r"];
const LAYOUTS = {
  wide: [
    [10, 82], [17, 52], [23, 20], [33, 20], [39, 52], [46, 82],
    [56, 82], [63, 52], [69, 20], [79, 20], [85, 52], [92, 82],
  ],
  tall: [
    [12, 44], [22, 27], [34, 9], [66, 9], [78, 27], [88, 44],
    [12, 92], [22, 74], [34, 56], [66, 56], [78, 74], [88, 92],
  ],
};

const sky = document.querySelector("[data-sky]");
const list = document.querySelector("[data-stars]");
const countEl = document.querySelector("[data-count]");
const totalEl = document.querySelector("[data-total]");
const resetBtn = document.querySelector("[data-reset]");
const card = document.querySelector("[data-card]");
const cardIcon = document.querySelector("[data-card-icon]");
const cardTitle = document.querySelector("[data-card-title]");
const cardText = document.querySelector("[data-card-text]");
const finale = document.querySelector("[data-finale]");
const lines = document.querySelector(".constellation");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Lines of one letter A, as pairs of point indexes (0 to 5) */
const A_EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 4]];
const SVG_NS = "http://www.w3.org/2000/svg";
const tallQuery = window.matchMedia("(max-width: 640px)");

const found = new Set(load());
const buttons = [];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((id) => skyStars.some((s) => s.id === id)) : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...found]));
  } catch {
    /* private mode: progress just isn't kept */
  }
}

function label(star, index) {
  return found.has(star.id)
    ? `Star ${index + 1}: ${star.title} (found)`
    : `Star ${index + 1} of ${skyStars.length}`;
}

function renderStars() {
  skyStars.forEach((star, index) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "star";
    button.dataset.id = star.id;
    button.dataset.part = A_SHAPE[index % 6];
    button.innerHTML = `<span class="star-core" aria-hidden="true"></span><span class="star-icon" aria-hidden="true">${star.icon}</span>`;
    button.addEventListener("click", () => discover(star));
    li.append(button);
    list.append(li);
    buttons.push(button);
  });
}

function currentPoints() {
  return LAYOUTS[tallQuery.matches ? "tall" : "wide"];
}

function place() {
  const points = currentPoints();
  buttons.forEach((button, index) => {
    const [x, y] = points[index];
    button.style.setProperty("--x", `${x}%`);
    button.style.setProperty("--y", `${y}%`);
  });
  if (isComplete()) drawLines(false);
}

function isComplete() {
  return found.size === skyStars.length;
}

/* Draw the "AA" constellation. The SVG uses the sky's pixel size so the
   lines keep an even width, and pathLength="1" makes the draw-in easy. */
function drawLines(animate) {
  const { width, height } = sky.getBoundingClientRect();
  const points = currentPoints().map(([x, y]) => [(x / 100) * width, (y / 100) * height]);
  lines.setAttribute("viewBox", `0 0 ${width} ${height}`);
  lines.replaceChildren();

  [0, 6].forEach((offset, letter) => {
    A_EDGES.forEach(([from, to], i) => {
      const line = document.createElementNS(SVG_NS, "line");
      const [x1, y1] = points[offset + from];
      const [x2, y2] = points[offset + to];
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("pathLength", "1");
      if (animate && !reduceMotion.matches) {
        line.classList.add("is-drawing");
        line.style.animationDelay = `${(letter * A_EDGES.length + i) * 0.12}s`;
      }
      lines.append(line);
    });
  });
}

function showFinale(animate) {
  sky.classList.add("is-complete");
  drawLines(animate);
  finale.hidden = false;
}

function hideFinale() {
  sky.classList.remove("is-complete");
  lines.replaceChildren();
  finale.hidden = true;
}

function update() {
  buttons.forEach((button, index) => {
    const star = skyStars[index];
    button.classList.toggle("is-found", found.has(star.id));
    button.setAttribute("aria-label", label(star, index));
  });
  countEl.textContent = found.size;
}

function showCard(icon, title, text) {
  cardIcon.textContent = icon;
  cardTitle.textContent = title;
  cardText.textContent = text;

  card.classList.remove("is-new");
  void card.offsetWidth; // restart the entrance animation
  card.classList.add("is-new");

  // On phones the card is below the sky: bring it into view if it is hidden
  const rect = card.getBoundingClientRect();
  if (rect.top > window.innerHeight - 80) {
    card.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" });
  }
}

function discover(star) {
  const wasComplete = isComplete();
  found.add(star.id);
  save();
  update();

  const left = skyStars.length - found.size;
  const hint = left === 0 ? "" : ` ${left} more to find.`;
  showCard(star.icon, star.title, star.text + hint);

  if (isComplete() && !wasComplete) showFinale(true);
}

function reset() {
  found.clear();
  save();
  update();
  hideFinale();
  showCard("✨", "Find the stars", "The sky is dark again. Each star you light up shows one fact here.");
  buttons[0].focus();
}

/* Background: small twinkling dots, made once */
function makeDust(count = 90) {
  const dust = sky.querySelector(".sky-dust");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.setProperty("--size", `${(Math.random() * 1.8 + 0.6).toFixed(2)}px`);
    dot.style.setProperty("--delay", `${(Math.random() * 6).toFixed(2)}s`);
    dot.style.setProperty("--speed", `${(Math.random() * 3 + 2.5).toFixed(2)}s`);
    frag.append(dot);
  }
  dust.append(frag);
}

/* Now and then a shooting star crosses the sky (never with reduced motion,
   and not while the tab is hidden). Purely decorative. */
function shootingStars() {
  const next = () => setTimeout(launch, 6000 + Math.random() * 8000);
  function launch() {
    if (!reduceMotion.matches && !document.hidden) {
      const streak = document.createElement("span");
      streak.className = "shooting-star";
      streak.setAttribute("aria-hidden", "true");
      streak.style.left = `${10 + Math.random() * 50}%`;
      streak.style.top = `${Math.random() * 35}%`;
      streak.addEventListener("animationend", () => streak.remove(), { once: true });
      sky.append(streak);
    }
    next();
  }
  next();
}

if (sky && list) {
  totalEl.textContent = skyStars.length;
  makeDust();
  renderStars();
  place();
  update();
  if (isComplete()) {
    showFinale(false);
    showCard("🌌", "The sky is complete", "You found every star on an earlier visit. Click any star to read it again, or start over.");
  }
  tallQuery.addEventListener("change", place);
  new ResizeObserver(() => {
    if (isComplete()) drawLines(false);
  }).observe(sky);
  resetBtn.addEventListener("click", reset);
  shootingStars();
}
