/* ==========================================================================
   game.js: "Aykhan's Sky" (game.html), the game shell
   Owns the shared pieces (sky, particles, fact card, skip handling), the
   screens (chapter 1 sky, chapter map, chapters 2 to 5) and the progress
   of this visit. Nothing is saved: every page load starts a new game.
   No timers, no losing.
   ========================================================================== */

import { skyStars } from "../data/resume-data.js";
import { initSky, reduceMotion } from "./sky.js";
import { createParticles } from "./particles.js";
import { renderVisual } from "./visuals.js";
import { createLightTheSky } from "./chapters/light-the-sky.js";
import { CHAPTERS, renderMap, starString, galaxyExplored } from "./map.js";
import { createRewards, THANKS_LINKS } from "./rewards.js";

/* Chapters whose code exists; the map shows the rest as "Coming soon" */
const READY = new Set([1, 2, 3, 4, 5]);

const sky = document.querySelector("[data-sky]");
const statusEl = document.querySelector("[data-status]");
const resetBtn = document.querySelector("[data-reset]");
const mapBtn = document.querySelector("[data-open-map]");
const albumBtn = document.querySelector("[data-open-album]");
const card = document.querySelector("[data-card]");
const cardIcon = card?.querySelector("[data-card-icon]");
const cardTitle = card?.querySelector("[data-card-title]");
const cardText = card?.querySelector("[data-card-text]");
const cardVisual = card?.querySelector("[data-card-visual]");
const cardLeft = card?.querySelector("[data-card-left]");
const cardLinks = card?.querySelector("[data-card-links]");
const cardActions = card?.querySelector("[data-card-actions]");
const finaleBlock = card?.querySelector("[data-finale]");
const screens = sky ? Object.fromEntries([...sky.querySelectorAll("[data-screen]")].map((s) => [s.dataset.screen, s])) : {};

const tallQuery = window.matchMedia("(max-width: 640px)");

/* Progress of this visit (not saved) */
const state = {
  stars: {},          // chapter id → best stars (1 to 3)
  screen: "sky",
  chapter: null,      // running chapter 2 to 5: { id, stop() }
};

/* ----- Skippable animations ("runs") --------------------------------------- */
let current = null;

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

function endRun(run) {
  if (current === run) current = null;
}

const wait = (ms, run) =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    run.onSkip.push(() => {
      clearTimeout(timer);
      resolve();
    });
  });

/* ----- The fact card ----------------------------------------------------------
   content: { star } for a fact, or { icon, title, text }; optional left,
   links, actions [{ label, onClick or href, primary }] and finale (true shows the
   chapter 1 finale block). `origin` is where the card unfolds from. */
function showCard(content, origin) {
  const { star } = content;
  if (star) {
    cardIcon.replaceChildren(
      ...(star.logos || [star.logo]).map((src) => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        return img;
      })
    );
  } else {
    cardIcon.textContent = content.icon || "✨";
  }
  cardTitle.textContent = star ? star.title : content.title;
  cardText.textContent = star ? star.text : content.text;
  cardLeft.textContent = content.left || "";

  const title = (id) => skyStars.find((s) => s.id === id).title;
  cardLinks.replaceChildren(
    ...(content.links || []).map((link) => {
      const li = document.createElement("li");
      li.innerHTML = `<b>Connected:</b> ${title(link.from)} ↔ ${title(link.to)}. <span></span>`;
      li.querySelector("span").textContent = link.why;
      return li;
    })
  );

  const visual = content.visual ? content.visual : star ? renderVisual(star) : null;
  cardVisual.replaceChildren(...(visual ? [visual.node] : []));
  cardVisual.hidden = !visual;

  cardActions.replaceChildren(
    ...(content.actions || []).map((action) => {
      const button = document.createElement(action.href ? "a" : "button");
      if (action.href) {
        button.href = action.href;
        if (action.href.startsWith("http")) {
          button.target = "_blank";
          button.rel = "noopener";
        }
      } else {
        button.type = "button";
        button.addEventListener("click", action.onClick);
      }
      button.className = `btn ${action.primary ? "btn-primary" : "btn-ghost"} btn-sm`;
      button.textContent = action.label;
      return button;
    })
  );
  finaleBlock.hidden = !content.finale;

  // On phones the card is below the sky: bring it into view if it is hidden
  if (card.getBoundingClientRect().top > window.innerHeight - 80) {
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

/* ----- Sound (off by default, never saved) ---------------------------------------
   Small chimes made with Web Audio, so there are no sound files to load. */
const soundBtn = document.querySelector("[data-sound]");
let audio = null;
let soundOn = false;

const TUNES = {
  reveal: [[784, 0], [988, 0.07], [1175, 0.14]],
  good: [[659, 0], [880, 0.09]],
  nudge: [[220, 0, "sine", 0.18]],
  badge: [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.24]],
  finish: [[523, 0], [659, 0], [784, 0], [1047, 0.18]],
};

function playSound(kind) {
  if (!soundOn || !audio || !TUNES[kind]) return;
  const now = audio.currentTime;
  TUNES[kind].forEach(([freq, at, type = "triangle", length = 0.35]) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(0.12, now + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(now + at);
    osc.stop(now + at + length + 0.05);
  });
}

function toggleSound() {
  soundOn = !soundOn;
  if (soundOn && !audio) {
    const Context = window.AudioContext || window.webkitAudioContext;
    audio = Context ? new Context() : null;
  }
  audio?.resume?.();
  soundBtn.setAttribute("aria-pressed", String(soundOn));
  soundBtn.querySelector("[data-sound-icon]").textContent = soundOn ? "🔊" : "🔇";
  playSound("good");
}

/* ----- Status line above the sky --------------------------------------------- */
function setCount(count) {
  if (state.screen !== "sky") return;
  statusEl.innerHTML = `<strong>${count}</strong> / ${skyStars.length} stars found`;
}

function setStatus(text) {
  statusEl.textContent = text;
}

/* ----- Screens ---------------------------------------------------------------- */
function showScreen(name) {
  current?.skip();
  state.chapter?.stop();
  state.chapter = null;
  state.loading = null;
  if (name !== "chapter") screens.chapter.replaceChildren();
  state.screen = name;
  Object.entries(screens).forEach(([key, screen]) => (screen.hidden = key !== name));
  albumBtn.hidden = name === "album";
  sky.dataset.view = name;
}

function openSky() {
  showScreen("sky");
  setCount(chapter1.found.size);
}

function openMap() {
  showScreen("map");
  mapBtn.hidden = true;
  renderMap(screens.map, {
    stars: state.stars,
    ready: READY,
    tall: tallQuery.matches,
    onPlay: playChapter,
    secret: rewards.allDone(),
    onSecret: openThanks,
  });
  setStatus(`Chapter map · Galaxy explored: ${galaxyExplored(state.stars)}%`);
  showCard({
    icon: "🗺",
    title: "Chapter map",
    text: "Each planet is a short game that uses the 12 logos you collected. Finish a planet to open the next one; play it again to collect missing stars.",
    actions: [{ label: "Back to the sky", onClick: openSky }],
  });
  screens.map.querySelector(".planet:not([aria-disabled])")?.focus({ preventScroll: true });
}

async function playChapter(id) {
  if (id === 1) {
    chapter1.reset();
    openSky();
    showCard({ icon: "✨", title: "Light the Sky", text: "The sky is dark again. Tap a star to light it up." });
    chapter1.focusFirst();
    return;
  }
  const info = CHAPTERS.find((c) => c.id === id);
  showScreen("chapter");
  mapBtn.hidden = false;
  setStatus(`Chapter ${id} · ${info.name}`);
  const token = (state.loading = {});
  const module = await import(`./chapters/${info.module}.js`);
  if (state.loading !== token || state.screen !== "chapter") return; // left before it loaded
  state.chapter = module.start(screens.chapter, { ...api, chapter: info });
}

/* The secret 13th star: a thank-you and where to go next */
function openThanks(origin) {
  const box = origin?.getBoundingClientRect();
  showCard(
    { icon: "🌠", title: rewards.thanks.title, text: rewards.thanks.text, actions: THANKS_LINKS },
    box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null
  );
  if (box) {
    const skyBox = sky.getBoundingClientRect();
    particles.burst(box.left - skyBox.left + box.width / 2, box.top - skyBox.top + box.height / 2, 200);
  }
}

function openAlbum() {
  showScreen("album");
  mapBtn.hidden = !state.stars[1];
  albumBtn.hidden = true;
  const summary = rewards.renderAlbum(screens.album, {
    onOpen(star, cardEl) {
      const level = rewards.level(star.id);
      const box = cardEl.getBoundingClientRect();
      showCard(
        { star, left: level === 2 ? "Holographic: lit and used again in a chapter." : "Lit. Use it in chapters 2 to 5 to make it holographic." },
        { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      );
    },
  });
  setStatus(summary);
  showCard({
    icon: "📖",
    title: "Star Album",
    text: "One card for each star. A card gets its colour when you light the star, and turns holographic when you use it again in chapters 2 to 5.",
    actions: [{ label: "Back to the sky", onClick: openSky }, ...(state.stars[1] ? [{ label: "Chapter map", onClick: openMap }] : [])],
  });
  screens.album.querySelector(".album-card:not([aria-disabled])")?.focus({ preventScroll: true });
}

/* Called by a chapter when it is finished */
function finishChapter(id, stars) {
  state.stars[id] = Math.max(state.stars[id] || 0, stars);
  mapBtn.hidden = false;
  const info = CHAPTERS.find((c) => c.id === id);
  if (id !== 1) {
    particles.burst(sky.clientWidth / 2, sky.clientHeight / 2);
    showCard({
      icon: info.icon,
      title: `Chapter ${id} complete`,
      text: `${starString(stars)}  You learned: ${info.learn.toLowerCase()}.${stars < 3 ? " Play again with fewer hints to earn all 3 stars." : ""}`,
      actions: [
        { label: "Back to the map", onClick: openMap, primary: true },
        { label: "Play again", onClick: () => playChapter(id) },
      ],
    });
  }
  playSound(rewards.chapterDone(id) ? "badge" : "finish");
}

/* ----- Shared tools handed to every chapter ------------------------------------ */
const particles = sky ? createParticles(sky.querySelector(".fx-canvas")) : null;
const api = {
  sky,
  particles,
  showCard,
  setStatus,
  setCount,
  newRun,
  endRun,
  wait,
  tallQuery,
  finish: finishChapter,
  onComplete: () => finishChapter(1, 3),
  onFound: (star) => rewards.found(star.id),
  use: (id) => rewards.use(id),
  sound: playSound,
};
const rewards = createRewards();

let chapter1 = null;

function resetAll() {
  current?.skip();
  state.stars = {};
  rewards.reset();
  chapter1.reset();
  mapBtn.hidden = true;
  openSky();
  showCard({ icon: "✨", title: "Find the stars", text: "The sky is dark again. Each star you light up shows one fact here." });
  chapter1.focusFirst();
}

if (sky) {
  // Earlier versions saved progress; clear it so old visitors start fresh too
  try {
    localStorage.removeItem("sky-found");
  } catch {
    /* storage blocked: nothing to clear */
  }
  initSky(sky);
  chapter1 = createLightTheSky(api);
  openSky();

  resetBtn.addEventListener("click", resetAll);
  mapBtn.addEventListener("click", openMap);
  albumBtn.addEventListener("click", openAlbum);
  soundBtn.addEventListener("click", toggleSound);
  document.querySelectorAll("[data-portal]").forEach((button) => button.addEventListener("click", openMap));
  tallQuery.addEventListener("change", () => state.screen === "map" && openMap());
  // Tapping the sky (not a button) while an animation plays skips it
  sky.addEventListener("click", (event) => {
    if (!event.target.closest("button")) current?.skip();
  });
}
