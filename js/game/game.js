/* ==========================================================================
   game.js: "Aykhan's Sky" (game.html), the game shell
   Owns the shared pieces (sky, particles, fact card, skip handling), the
   screens (chapter 1 sky, chapter 2 Build Aykhan, Star Album) and the progress
   of this visit. Nothing is saved: every page load starts a new game.
   No timers, no losing.
   ========================================================================== */

import { skyStars } from "../data/resume-data.js";
import { initSky, reduceMotion } from "./sky.js";
import { createParticles } from "./particles.js";
import { renderVisual } from "./visuals.js";
import { createLightTheSky } from "./chapters/light-the-sky.js";
import { createRewards, THANKS_LINKS } from "./rewards.js";

/* The game has two chapters: Light the Sky (here, in the sky screen) and
   Build Aykhan, the conclusion, which loads when chapter 1 is done. */
const FINAL = { id: 2, name: "Build Aykhan", icon: "🧑‍🚀" };

const sky = document.querySelector("[data-sky]");
const statusEl = document.querySelector("[data-status]");
const resetBtn = document.querySelector("[data-reset]");
const skyBtn = document.querySelector("[data-open-sky]");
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
  done: new Set(),    // finished chapter ids
  screen: "sky",
  chapter: null,      // the running Build Aykhan chapter: { stop() }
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
  skyBtn.hidden = true;
  setCount(chapter1.found.size);
}

/* Chapter 2, the conclusion: Build Aykhan */
async function playFinal() {
  showScreen("chapter");
  skyBtn.hidden = false;
  setStatus(`Chapter 2 of 2 · ${FINAL.name}`);
  const token = (state.loading = {});
  const module = await import("./chapters/build-aykhan.js");
  if (state.loading !== token || state.screen !== "chapter") return; // left before it loaded
  state.chapter = module.start(screens.chapter, { ...api, chapter: FINAL });
}

function openAlbum() {
  showScreen("album");
  skyBtn.hidden = false;
  const summary = rewards.renderAlbum(screens.album, {
    onOpen(star, cardEl) {
      const level = rewards.level(star.id);
      const box = cardEl.getBoundingClientRect();
      showCard(
        { star, left: level === 2 ? "Holographic: lit, then used again in Build Aykhan." : "Lit. Cards used in Build Aykhan turn holographic." },
        { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      );
    },
  });
  setStatus(summary);
  showCard({
    icon: "📖",
    title: "Star Album",
    text: "One card for each star. A card gets its colour when you light the star, and turns holographic when it comes back in Build Aykhan.",
    actions: [{ label: "Back to the sky", onClick: openSky }],
  });
  screens.album.querySelector(".album-card:not([aria-disabled])")?.focus({ preventScroll: true });
}

/* Called by a chapter when it is finished */
function finishChapter(id) {
  state.done.add(id);
  const badge = rewards.chapterDone(id);
  if (id === FINAL.id) {
    // The conclusion: thank-you and where to go next
    particles.burst(sky.clientWidth / 2, sky.clientHeight * 0.4, 300);
    showCard({
      icon: "🌠",
      title: rewards.thanks.title,
      text: rewards.thanks.text,
      actions: [...THANKS_LINKS, { label: "Play again", onClick: playFinal }],
    });
  }
  playSound(badge ? "badge" : "finish");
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
  onComplete: () => finishChapter(1),
  onFound: (star) => rewards.found(star.id),
  use: (id) => rewards.use(id),
  sound: playSound,
};
const rewards = createRewards();

let chapter1 = null;

function resetAll() {
  current?.skip();
  state.done.clear();
  rewards.reset();
  chapter1.reset();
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
  skyBtn.addEventListener("click", openSky);
  albumBtn.addEventListener("click", openAlbum);
  soundBtn.addEventListener("click", toggleSound);
  document.querySelectorAll("[data-portal]").forEach((button) => button.addEventListener("click", playFinal));
  // Tapping the sky (not a button) while an animation plays skips it
  sky.addEventListener("click", (event) => {
    if (!event.target.closest("button")) current?.skip();
  });
}
