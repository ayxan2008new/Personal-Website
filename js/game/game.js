/* ==========================================================================
   game.js: "Aykhan's Sky" (game.html)
   Twelve star buttons in a night sky. Each one lights up when clicked
   (or focused with Tab and pressed with Enter / Space). Every page load
   starts a new game. No timers, no losing, no points.
   ========================================================================== */

import { skyStars } from "../data/resume-data.js";
import { initSky, reduceMotion } from "./sky.js";
import { createParticles, loadLogo } from "./particles.js";
import { playTransform } from "./transforms.js";
import { renderVisual } from "./visuals.js";
import { createConnections, playFinale } from "./connections.js";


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
const cardVisual = document.querySelector("[data-card-visual]");
const cardLeft = document.querySelector("[data-card-left]");
const cardLinks = document.querySelector("[data-card-links]");
const finale = document.querySelector("[data-finale]");
const finaleLayer = document.querySelector("[data-finale-layer]");
const lines = document.querySelector(".constellation");

const tallQuery = window.matchMedia("(max-width: 640px)");

const found = new Set();
const buttons = [];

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
    const hint = star.logo || star.logos[0];
    button.innerHTML =
      `<span class="star-core" aria-hidden="true"></span>` +
      `<img class="star-hint" src="${hint}" alt="" width="40" height="40" aria-hidden="true">` +
      `<span class="star-icon" aria-hidden="true">${star.icon}</span>`;
    button.addEventListener("click", (event) => {
      event.stopPropagation(); // a click on the sky itself skips a reveal
      reveal(star, index);
    });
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
  connections.redraw(found, pixelPoints());
}

function isComplete() {
  return found.size === skyStars.length;
}

/* Star centres in sky pixels, in data order */
function pixelPoints() {
  const { width, height } = sky.getBoundingClientRect();
  return currentPoints().map(([x, y]) => ({ x: (x / 100) * width, y: (y / 100) * height }));
}

const connections = createConnections(lines, sky, (id) => pixelPoints()[skyStars.findIndex((s) => s.id === id)]);

function newRun() {
  current?.skip();
  const run = {
    skipped: false,
    onSkip: [],
    skip() {
      if (this.skipped) return;
      this.skipped = true;
      this.onSkip.forEach((fn) => fn());
    },
  };
  current = run;
  return run;
}

async function showFinale(animate) {
  sky.classList.add("is-complete");
  if (animate && !reduceMotion.matches) {
    const run = newRun();
    sky.classList.add("is-finale");
    const { width, height } = sky.getBoundingClientRect();
    await playFinale({ layer: finaleLayer, stars: skyStars, points: pixelPoints(), width, height, run });
    sky.classList.remove("is-finale");
    if (current === run) current = null;
    if (!isComplete()) return; // Start over was pressed during the finale
    particles.burst(width / 2, height * 0.45);
  }
  connections.showAA(pixelPoints(), animate);
  const skyBox = sky.getBoundingClientRect();
  showCard(
    { icon: "🌌", title: "The sky is complete", text: "All 12 stars are lit. Joined up, they spell AA, my initials." },
    animate ? { x: skyBox.left + skyBox.width / 2, y: skyBox.top + skyBox.height / 2 } : null
  );
  finale.hidden = false;
}

function hideFinale() {
  current?.skip();
  sky.classList.remove("is-complete", "is-finale");
  connections.clear();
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

/* Show a card. `content` is { star } for a fact, or { icon, title, text }.
   `origin` (viewport point) is where the card unfolds from. */
function showCard(content, origin) {
  const { star } = content;
  if (star) {
    const sources = star.logos || [star.logo];
    cardIcon.replaceChildren(
      ...sources.map((src) => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        return img;
      })
    );
  } else {
    cardIcon.textContent = content.icon;
  }
  cardTitle.textContent = star ? star.title : content.title;
  cardText.textContent = star ? star.text : content.text;
  cardLeft.textContent = content.left || "";
  cardLinks.replaceChildren(
    ...(content.links || []).map((link) => {
      const li = document.createElement("li");
      const title = (id) => skyStars.find((s) => s.id === id).title;
      li.innerHTML = `<b>Connected:</b> ${title(link.from)} ↔ ${title(link.to)}. <span></span>`;
      li.querySelector("span").textContent = link.why;
      return li;
    })
  );
  const visual = star ? renderVisual(star) : null;
  cardVisual.replaceChildren(...(visual ? [visual.node] : []));
  cardVisual.hidden = !visual;

  // On phones the card is below the sky: bring it into view if it is hidden
  const rect = card.getBoundingClientRect();
  if (rect.top > window.innerHeight - 80) {
    card.scrollIntoView({ block: "nearest", behavior: "auto" });
  }

  card.getAnimations().forEach((animation) => animation.cancel());
  if (origin && !reduceMotion.matches) {
    // Unfold from the logo: scale and blur to sharp, growing out of `origin`
    const box = card.getBoundingClientRect();
    card.style.transformOrigin = `${origin.x - box.left}px ${origin.y - box.top}px`;
    card.animate(
      [
        { transform: "scale(0.12)", filter: "blur(10px)", opacity: 0 },
        { transform: "scale(1)", filter: "blur(0)", opacity: 1 },
      ],
      { duration: 550, easing: "cubic-bezier(.2,.8,.25,1)" }
    );
  } else {
    card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduceMotion.matches ? 250 : 350 });
  }
}

function discover(star) {
  const wasComplete = isComplete();
  found.add(star.id);
  update();
  const links = connections.update(found);

  const left = skyStars.length - found.size;
  const hint = left === 0 ? "" : `${left} more to find.`;
  showCard({ star, left: hint, links }, lastOrigin);

  if (isComplete() && !wasComplete) showFinale(true);
}

/* ----- Reveal: star → particles → logo → card ------------------------------- */
const stage = document.querySelector("[data-stage]");
const particles = createParticles(document.querySelector(".fx-canvas"));
let current = null; // the reveal that is playing, if any
let lastOrigin = null; // viewport point the next card unfolds from

function stageGeometry(button) {
  const skyRect = sky.getBoundingClientRect();
  const r = button.getBoundingClientRect();
  const size = Math.round(Math.min(220, skyRect.width * 0.34, skyRect.height * 0.42));
  const from = { x: r.left + r.width / 2 - skyRect.left, y: r.top + r.height / 2 - skyRect.top };
  const pad = size / 2 + 10;
  const center = {
    x: Math.min(skyRect.width - pad, Math.max(pad, from.x)),
    y: Math.min(skyRect.height - pad, Math.max(pad, from.y)),
  };
  return { from, center, size };
}

function showStage(star, { center, size }) {
  const sources = star.logos || [star.logo];
  stage.style.setProperty("--cx", `${center.x}px`);
  stage.style.setProperty("--cy", `${center.y}px`);
  stage.style.setProperty("--size", `${size}px`);
  stage.dataset.count = sources.length;
  stage.replaceChildren(
    ...sources.map((src) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.className = "stage-logo";
      return img;
    })
  );
  stage.hidden = false;
  stage.classList.remove("is-leaving");
  void stage.offsetWidth;
  stage.classList.add("is-shown");
}

function hideStage() {
  stage.classList.remove("is-shown", "is-transforming");
  stage.classList.add("is-leaving");
}

const wait = (ms, run) =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    run.onSkip.push(() => {
      clearTimeout(timer);
      resolve();
    });
  });

async function reveal(star, index) {
  const run = newRun(); // finishes any reveal that is still playing
  const geometry = stageGeometry(buttons[index]);
  const skyBox = sky.getBoundingClientRect();
  lastOrigin = { x: skyBox.left + geometry.center.x, y: skyBox.top + geometry.center.y };
  sky.classList.add("is-revealing");

  if (!reduceMotion.matches) {
    buttons[index].classList.add("is-bursting");
    try {
      const logo = await loadLogo(star);
      if (!run.skipped) {
        const morph = particles.morph(logo, geometry.from, geometry.center, geometry.size);
        run.onSkip.push(() => particles.clear());
        await Promise.race([morph.formed, new Promise((r) => run.onSkip.push(r))]);
        if (!run.skipped) {
          showStage(star, geometry);
          morph.fade();
          await wait(150, run);
        }
        if (!run.skipped) {
          await playTransform(stage, star, run);
          await wait(120, run);
        }
      }
    } catch {
      /* a logo failed to load: go straight to the card */
    }
    buttons[index].classList.remove("is-bursting");
  } else {
    showStage(star, geometry);
    await wait(500, run);
  }

  hideStage();
  sky.classList.remove("is-revealing");
  if (current === run) current = null;
  discover(star);
}

function reset() {
  found.clear();
  update();
  hideFinale();
  showCard({ icon: "✨", title: "Find the stars", text: "The sky is dark again. Each star you light up shows one fact here." });
  buttons[0].focus();
}

if (sky && list) {
  totalEl.textContent = skyStars.length;
  // Earlier versions saved progress; clear it so old visitors start fresh too
  try {
    localStorage.removeItem("sky-found");
  } catch {
    /* storage blocked: nothing to clear */
  }
  initSky(sky);
  renderStars();
  place();
  update();
  tallQuery.addEventListener("change", place);
  new ResizeObserver(() => {
    connections.redraw(found, pixelPoints());
  }).observe(sky);
  resetBtn.addEventListener("click", reset);
  // Tapping the sky (not a star) while a reveal plays skips to the card
  sky.addEventListener("click", () => current?.skip());
}
