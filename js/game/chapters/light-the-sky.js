/* ==========================================================================
   Chapter 1: Light the Sky
   Twelve star buttons. Tapping one plays: star → particles → logo →
   transformation → fact card. Related stars join with lines, and when all
   twelve are found the finale plays and the portal to the chapter map
   opens. Stars are real buttons (Tab + Enter / Space).
   ========================================================================== */

import { skyStars } from "../../data/resume-data.js";
import { reduceMotion } from "../sky.js";
import { loadLogo } from "../particles.js";
import { playTransform } from "../transforms.js";
import { createConnections, playFinale } from "../connections.js";

/* Star positions in % of the sky. The twelve points are the corners of two
   flat-topped letter A's, so the finished constellation spells "AA".
   Wide skies place the letters side by side, tall (phone) skies stack them. */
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

export function createLightTheSky(api) {
  const { sky, particles, showCard, newRun, wait, tallQuery } = api;
  const list = sky.querySelector("[data-stars]");
  const stage = sky.querySelector("[data-stage]");
  const finaleLayer = sky.querySelector("[data-finale-layer]");
  const portal = sky.querySelector(".portal");

  const found = new Set();
  const buttons = [];
  let lastOrigin = null; // viewport point the next card unfolds from

  const isComplete = () => found.size === skyStars.length;
  const currentPoints = () => LAYOUTS[tallQuery.matches ? "tall" : "wide"];

  /* Star centres in sky pixels, in data order */
  function pixelPoints() {
    const { width, height } = sky.getBoundingClientRect();
    return currentPoints().map(([x, y]) => ({ x: (x / 100) * width, y: (y / 100) * height }));
  }

  const connections = createConnections(
    sky.querySelector(".constellation"),
    sky,
    (id) => pixelPoints()[skyStars.findIndex((s) => s.id === id)]
  );

  function label(star, index) {
    return found.has(star.id)
      ? `Star ${index + 1}: ${star.title} (found)`
      : `Star ${index + 1} of ${skyStars.length}`;
  }

  skyStars.forEach((star, index) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "star";
    button.dataset.id = star.id;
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

  function place() {
    currentPoints().forEach(([x, y], index) => {
      buttons[index].style.setProperty("--x", `${x}%`);
      buttons[index].style.setProperty("--y", `${y}%`);
    });
    connections.redraw(found, pixelPoints());
  }

  function update() {
    buttons.forEach((button, index) => {
      const star = skyStars[index];
      button.classList.toggle("is-found", found.has(star.id));
      button.setAttribute("aria-label", label(star, index));
    });
    api.setCount(found.size);
  }

  /* ----- Finale ---------------------------------------------------------------- */
  async function showFinale(animate) {
    sky.classList.add("is-complete");
    if (animate && !reduceMotion.matches) {
      const run = newRun();
      sky.classList.add("is-finale");
      const { width, height } = sky.getBoundingClientRect();
      await playFinale({ layer: finaleLayer, stars: skyStars, points: pixelPoints(), width, height, run });
      sky.classList.remove("is-finale");
      api.endRun(run);
      if (!isComplete()) return; // Start over was pressed during the finale
      particles.burst(width / 2, height * 0.45);
    }
    connections.showAA(pixelPoints(), animate);
    portal.hidden = false;
    const box = sky.getBoundingClientRect();
    showCard(
      { icon: "🌌", title: "The sky is complete", text: "All 12 stars are lit. Joined up, they spell AA, my initials.", finale: true },
      animate ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null
    );
    api.onComplete();
  }

  function hideFinale() {
    sky.classList.remove("is-complete", "is-finale");
    connections.clear();
    portal.hidden = true;
  }

  function discover(star) {
    const wasComplete = isComplete();
    found.add(star.id);
    update();
    const links = connections.update(found);
    api.onFound?.(star);

    const left = skyStars.length - found.size;
    showCard({ star, left: left === 0 ? "" : `${left} more to find.`, links }, lastOrigin);

    if (isComplete() && !wasComplete) showFinale(true);
  }

  /* ----- Reveal: star → particles → logo → transformation → card ---------------- */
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

  async function reveal(star, index) {
    const run = newRun(); // finishes any reveal that is still playing
    const geometry = stageGeometry(buttons[index]);
    const skyBox = sky.getBoundingClientRect();
    lastOrigin = { x: skyBox.left + geometry.center.x, y: skyBox.top + geometry.center.y };
    sky.classList.add("is-revealing");
    api.sound?.("reveal");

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
    api.endRun(run);
    discover(star);
  }

  /* ----- Public ----------------------------------------------------------------- */
  place();
  update();
  tallQuery.addEventListener("change", place);
  new ResizeObserver(() => connections.redraw(found, pixelPoints())).observe(sky);

  return {
    found,
    isComplete,
    reset() {
      found.clear();
      update();
      hideFinale();
    },
    focusFirst() {
      buttons[0].focus();
    },
  };
}
