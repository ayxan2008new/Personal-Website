/* ==========================================================================
   main.js: entry point for every page (ES module, no dependencies)
   Components live in js/components/; this file wires them up and holds
   the small page effects that don't need their own module.
   ========================================================================== */

import { initHeader, initMobileNav } from "./components/nav.js";
import { initTheme } from "./components/theme.js";
import { initTabs } from "./components/tabs.js";
import { initVideos, initLightbox } from "./components/gallery.js";
import { initSkills } from "./components/skills.js";
import { initGatesDemo } from "./components/gates-demo.js";
import { initFilter } from "./components/filter.js";

// Tells the inline fallback in <head> that the module loaded
window.__siteReady = true;

export const GITHUB = { user: "ayxan2008new", repo: "Personal-Website" };

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Reveal-on-scroll -------------------------------------------------------------
function initReveal() {
  const items = document.querySelectorAll("[data-reveal]");

  // Once revealed, drop the reveal styles so hover effects aren't delayed
  const finish = (el) => {
    el.removeAttribute("data-reveal");
    el.classList.remove("is-visible");
  };

  if (!("IntersectionObserver" in window) || reduceMotion) {
    items.forEach(finish);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        // transitionend bubbles, so ignore transitions that end on child elements
        const onEnd = (event) => {
          if (event.target !== el) return;
          el.removeEventListener("transitionend", onEnd);
          finish(el);
        };
        el.addEventListener("transitionend", onEnd);
        observer.unobserve(el);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => observer.observe(el));
}

// Hero "API response" typing effect ------------------------------------------
// The full text is in the HTML (visible without JS). It is cleared and
// re-typed character by character, keeping the syntax colours.
function initTyping() {
  const target = document.querySelector("[data-typing]");
  if (!target || reduceMotion) return;

  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
  nodes.forEach((item) => (item.node.nodeValue = ""));

  let n = 0;
  let c = 0;
  function step() {
    if (n >= nodes.length) return;
    const { node, text } = nodes[n];
    // 2 characters per tick; whitespace runs are added instantly
    for (let k = 0; k < 2 && c < text.length; k++) {
      c++;
      while (c < text.length && /\s/.test(text[c])) c++;
    }
    node.nodeValue = text.slice(0, c);
    if (c >= text.length) {
      n++;
      c = 0;
    }
    setTimeout(step, 22);
  }
  setTimeout(step, 900);
}

// Card spotlight: soft light that follows the pointer --------------------------
function initSpotlight() {
  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

// Copy email button --------------------------------------------------------------
function initCopy() {
  document.querySelectorAll(".copy-btn[data-copy]").forEach((button) => {
    const status = button.closest(".contact-inner")?.querySelector(".copy-status");
    const label = button.textContent.trim();

    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied ✓";
        button.classList.add("is-copied");
        if (status) status.textContent = "Email address copied to clipboard.";
      } catch {
        if (status) status.textContent = `Couldn't copy automatically. The address is ${button.dataset.copy}`;
      }
      setTimeout(() => {
        button.textContent = label;
        button.classList.remove("is-copied");
      }, 2000);
    });
  });
}

// Footer year ----------------------------------------------------------------------
function initYear() {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // "Last updated": GitHub Pages sends a Last-Modified header for each page
  const updated = new Date(document.lastModified);
  if (Number.isNaN(updated.getTime())) return;
  document.querySelectorAll("[data-updated]").forEach((el) => {
    el.dateTime = updated.toISOString().slice(0, 10);
    el.textContent = updated.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  });
}

initTheme();
initSkills();
initHeader();
initMobileNav();
initReveal();
initTyping();
initTabs();
initGatesDemo();
initFilter();
initSpotlight();
initVideos();
initLightbox();
initCopy();
initYear();
