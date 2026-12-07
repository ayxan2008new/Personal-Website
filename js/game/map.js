/* ==========================================================================
   map.js: the chapter map
   Five chapter planets on a dotted path, like a star chart. A finished
   planet glows and shows 1 to 3 stars (more stars for fewer hints). The
   next planet opens when the one before it is finished, and any finished
   chapter can be replayed. "Galaxy explored" is the share of all stars.
   ========================================================================== */

export const CHAPTERS = [
  { id: 1, name: "Light the Sky", icon: "✨", learn: "All 12 facts" },
  { id: 2, name: "Connect the Dots", icon: "🔗", learn: "How the achievements connect", module: "connect-the-dots" },
  { id: 3, name: "Time Travel", icon: "⏳", learn: "The order of events", module: "time-travel" },
  { id: 4, name: "Memory Orbit", icon: "🪐", learn: "Matching each logo with its fact", module: "memory-orbit" },
  { id: 5, name: "Build Aykhan", icon: "🧑‍🚀", learn: "A final review of everything", module: "build-aykhan" },
];

const MAX_STARS = 3;

const SPOTS = {
  wide: [[12, 66], [31, 32], [50, 64], [69, 30], [88, 62]],
  tall: [[27, 26], [73, 40], [27, 56], [73, 71], [36, 87]],
};

export function galaxyExplored(stars) {
  const earned = CHAPTERS.reduce((sum, c) => sum + (stars[c.id] || 0), 0);
  return Math.round((earned / (CHAPTERS.length * MAX_STARS)) * 100);
}

export function isUnlocked(id, stars) {
  return id === 1 || (stars[id - 1] || 0) > 0;
}

export function starString(count) {
  return "⭐".repeat(count) + "☆".repeat(MAX_STARS - count);
}

/* Draw the map into `root`. `ready` lists chapters that can be played. */
export function renderMap(root, { stars, ready, tall, onPlay, secret, onSecret }) {
  const spots = SPOTS[tall ? "tall" : "wide"];
  const percent = galaxyExplored(stars);

  const path = spots.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const planets = CHAPTERS.map((chapter, i) => {
    const [x, y] = spots[i];
    const earned = stars[chapter.id] || 0;
    const open = ready.has(chapter.id) && isUnlocked(chapter.id, stars);
    const state = earned ? "is-done" : open ? "is-open" : "is-locked";
    const why = !ready.has(chapter.id) ? "Coming soon" : !open ? `Finish chapter ${chapter.id - 1} to open` : "";
    const label = `Chapter ${chapter.id}: ${chapter.name}. ${earned ? `${earned} of 3 stars.` : why || "Not played yet."}`;
    return `<li style="--x:${x}%;--y:${y}%">
      <button class="planet ${state}" type="button" data-chapter="${chapter.id}" aria-label="${label}"${open ? "" : " aria-disabled=\"true\""}>
        <span class="planet-orb" aria-hidden="true">${open || earned ? chapter.icon : "🔒"}</span>
        <span class="planet-name" aria-hidden="true">${chapter.id} · ${chapter.name}</span>
        <span class="planet-stars" aria-hidden="true">${earned ? starString(earned) : why || "☆☆☆"}</span>
      </button>
    </li>`;
  }).join("");

  root.innerHTML = `
    <div class="map">
      <div class="map-progress">
        <p>Galaxy explored: <b>${percent}%</b></p>
        <span class="map-bar" role="progressbar" aria-label="Galaxy explored" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><i style="width:${percent}%"></i></span>
      </div>
      <svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${path}"/></svg>
      <ul class="map-planets" aria-label="Chapters">${planets}</ul>
      ${secret ? `<button class="secret-star" type="button" aria-label="A secret 13th star"><span aria-hidden="true">✦</span></button>` : ""}
    </div>`;
  root.querySelector(".secret-star")?.addEventListener("click", (event) => onSecret(event.currentTarget));

  root.querySelectorAll(".planet").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") {
        button.classList.remove("is-wiggling");
        void button.offsetWidth;
        button.classList.add("is-wiggling");
        return;
      }
      onPlay(Number(button.dataset.chapter));
    });
  });
}
