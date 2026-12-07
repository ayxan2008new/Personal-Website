/* ==========================================================================
   rewards.js: badges, the Star Album and the secret 13th star
   - A badge for each finished chapter, announced with a short toast.
   - The album has one card per star: grey until the star is lit, coloured
     once it is lit, holographic once it is used again in chapters 2 to 5.
   - When all five chapters are done, a 13th star appears on the map.
   Everything lives in memory: a reload starts from zero.
   ========================================================================== */

import { skyStars, skyThanks } from "../data/resume-data.js";
import { reduceMotion } from "./sky.js";

export const BADGES = [
  { chapter: 1, icon: "🔭", name: "Stargazer", why: "Lit all 12 stars" },
  { chapter: 2, icon: "🔗", name: "Connector", why: "Joined every pair" },
  { chapter: 3, icon: "⏳", name: "Time Traveller", why: "Put every fact in its year" },
  { chapter: 4, icon: "🧠", name: "Sharp Memory", why: "Matched all 12 logos" },
  { chapter: 5, icon: "🎓", name: "Aykhan Expert", why: "Built Aykhan from his story" },
];

export const THANKS_LINKS = [
  { label: "See my resume", href: "about.html", primary: true },
  { label: "GitHub", href: "https://github.com/ayxan2008new" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/aykhan-alakbarov-024093381/" },
];

export function createRewards() {
  const found = new Set();
  const used = new Set();
  const badges = new Set();

  const toasts = document.createElement("div");
  toasts.className = "toasts";
  toasts.setAttribute("role", "status");
  toasts.setAttribute("aria-live", "polite");
  document.body.append(toasts);

  function toast(icon, title, text) {
    const item = document.createElement("div");
    item.className = "toast";
    item.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><span><b></b><span></span></span>`;
    item.querySelector("b").textContent = title;
    item.querySelector("span > span").textContent = text;
    toasts.append(item);
    setTimeout(() => item.classList.add("is-leaving"), 3800);
    setTimeout(() => item.remove(), reduceMotion.matches ? 3900 : 4300);
  }

  function level(id) {
    return !found.has(id) ? 0 : used.has(id) ? 2 : 1;
  }

  return {
    found: (id) => found.add(id),
    use: (id) => found.has(id) && used.add(id),
    level,
    allDone: () => badges.size === BADGES.length,

    /* Returns true when the badge is new */
    chapterDone(chapter) {
      const badge = BADGES.find((b) => b.chapter === chapter);
      if (!badge || badges.has(chapter)) return false;
      badges.add(chapter);
      toast(badge.icon, `Badge earned: ${badge.name}`, badge.why);
      if (badges.size === BADGES.length) {
        setTimeout(() => toast("🌠", "A secret star appeared", "Look for it on the chapter map."), 900);
      }
      return true;
    },

    reset() {
      found.clear();
      used.clear();
      badges.clear();
      toasts.replaceChildren();
    },

    /* Album screen: badges on top, then the 12 cards */
    renderAlbum(root, { onOpen }) {
      const names = ["Not found yet", "Lit", "Holographic"];
      root.innerHTML = `
        <div class="album">
          <ul class="album-badges" aria-label="Badges">
            ${BADGES.map((b) => {
              const has = badges.has(b.chapter);
              return `<li class="${has ? "is-earned" : ""}" title="${b.name}: ${b.why}">
                <span aria-hidden="true">${has ? b.icon : "🔒"}</span>
                <span class="album-badge-name">${b.name}</span>
                <span class="visually-hidden">${has ? "earned" : `not earned yet (${b.why.toLowerCase()})`}</span>
              </li>`;
            }).join("")}
          </ul>
          <ul class="album-grid" aria-label="Star cards">
            ${skyStars.map((s) => {
              const l = level(s.id);
              const cls = ["is-grey", "is-color", "is-holo"][l];
              const logos = (s.logos || [s.logo]).map((src) => `<img src="${src}" alt="" draggable="false">`).join("");
              return `<li><button class="album-card ${cls}" type="button" data-id="${s.id}" aria-label="${l ? s.title : "Hidden star"}: ${names[l]}"${l ? "" : " aria-disabled=\"true\""}>
                <span class="album-logos" aria-hidden="true">${logos}</span>
                <span class="album-name" aria-hidden="true">${l ? s.title : "?"}</span>
              </button></li>`;
            }).join("")}
          </ul>
        </div>`;

      root.querySelectorAll(".album-card").forEach((card) => {
        card.addEventListener("click", () => {
          if (card.getAttribute("aria-disabled") === "true") return;
          onOpen(skyStars.find((s) => s.id === card.dataset.id), card);
        });
        if (!card.classList.contains("is-holo") || reduceMotion.matches) return;
        // Holographic tilt: the card leans toward the pointer and the shine moves
        card.addEventListener("pointermove", (event) => {
          const box = card.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width - 0.5;
          const y = (event.clientY - box.top) / box.height - 0.5;
          card.style.setProperty("--ry", `${x * 18}deg`);
          card.style.setProperty("--rx", `${-y * 18}deg`);
          card.style.setProperty("--shine", `${(x + 0.5) * 100}%`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.removeProperty("--rx");
          card.style.removeProperty("--ry");
          card.style.removeProperty("--shine");
        });
      });

      const counts = [0, 0, 0];
      skyStars.forEach((s) => (counts[level(s.id)] += 1));
      return `Star Album · ${counts[1] + counts[2]} lit, ${counts[2]} holographic, ${badges.size} of ${BADGES.length} badges`;
    },

    thanks: skyThanks,
  };
}
