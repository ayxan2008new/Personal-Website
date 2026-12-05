/* ==========================================================================
   main.js: shared behaviour for every page (vanilla JS, no dependencies)

   1. GitHub links (set your username here)
   2. Header: border on scroll
   3. Mobile navigation
   4. Reveal-on-scroll
   5. Hero "API response" typing effect
   6. Skills tabs (About page)
   7. Card spotlight hover
   8. Click-to-play YouTube videos (Projects page)
   9. Copy email button
  10. Footer year
   ========================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. GitHub links -------------------------------------------------------------
// Fill these in to show the GitHub buttons everywhere, e.g.
//   const GITHUB = { user: "your-username", repo: "your-repo" };
// If left empty, they are detected automatically when the site runs on
// GitHub Pages (https://<user>.github.io/<repo>/). Locally, they stay hidden
// so the site never shows a broken link.
const GITHUB = { user: "", repo: "" };

function getGitHub() {
  if (GITHUB.user) return GITHUB;

  const host = window.location.hostname;
  if (!host.endsWith(".github.io")) return null;

  const user = host.replace(".github.io", "");
  const firstSegment = window.location.pathname.split("/").filter(Boolean)[0];
  const repo = firstSegment && !firstSegment.endsWith(".html") ? firstSegment : host;
  return { user, repo };
}

const github = getGitHub();
if (github) {
  document.querySelectorAll("[data-github]").forEach((link) => {
    const base = `https://github.com/${github.user}`;
    link.href = link.dataset.github === "repo" && github.repo ? `${base}/${github.repo}` : base;
    link.hidden = false;
  });
}

// 2. Header: border on scroll -----------------------------------------------
const header = document.querySelector(".site-header");
if (header) {
  const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

// 3. Mobile navigation -------------------------------------------------------
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");

function setMenu(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.querySelector(".visually-hidden").textContent = open ? "Close menu" : "Open menu";
  siteNav.classList.toggle("is-open", open);
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });

  // Escape closes the menu and returns focus to the button
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // Choosing a link (including "Contact" on the same page) closes the menu
  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  // Clicking outside the header closes the menu
  document.addEventListener("click", (event) => {
    if (siteNav.classList.contains("is-open") && !event.target.closest(".site-header")) {
      setMenu(false);
    }
  });

  // Reset when the window grows back to desktop size
  window.matchMedia("(min-width: 721px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

// 4. Reveal-on-scroll ----------------------------------------------------------
const revealItems = document.querySelectorAll("[data-reveal]");

function finishReveal(el) {
  // Once revealed, drop the reveal styles so hover effects aren't delayed
  el.removeAttribute("data-reveal");
  el.classList.remove("is-visible");
}

if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        el.addEventListener("transitionend", () => finishReveal(el), { once: true });
        observer.unobserve(el);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach(finishReveal);
}

// 5. Hero "API response" typing effect ---------------------------------------
// The full text is in the HTML (so it shows without JS). Here it is cleared
// and re-typed character by character, keeping the syntax colours.
const typingTarget = document.querySelector("[data-typing]");

if (typingTarget && !reduceMotion) {
  const walker = document.createTreeWalker(typingTarget, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
  }
  textNodes.forEach((item) => (item.node.nodeValue = ""));

  let nodeIndex = 0;
  let charIndex = 0;

  function typeNext() {
    if (nodeIndex >= textNodes.length) return;
    const { node, text } = textNodes[nodeIndex];

    // Type 2 characters per tick; whitespace runs are added instantly
    for (let step = 0; step < 2 && charIndex < text.length; step++) {
      charIndex++;
      while (charIndex < text.length && /\s/.test(text[charIndex])) charIndex++;
    }
    node.nodeValue = text.slice(0, charIndex);

    if (charIndex >= text.length) {
      nodeIndex++;
      charIndex = 0;
    }
    setTimeout(typeNext, 22);
  }

  setTimeout(typeNext, 900);
}

// 6. Skills tabs ---------------------------------------------------------------
document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  function selectTab(index, moveFocus) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });

    // Re-trigger the entrance animation of the newly shown skills
    const panel = panels[index];
    panel.classList.remove("is-entering");
    void panel.offsetWidth; // restart CSS animation
    panel.classList.add("is-entering");

    if (moveFocus) tabs[index].focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(i, false));

    // Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern)
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const keys = {
        ArrowRight: i === last ? 0 : i + 1,
        ArrowLeft: i === 0 ? last : i - 1,
        Home: 0,
        End: last,
      };
      if (event.key in keys) {
        event.preventDefault();
        selectTab(keys[event.key], true);
      }
    });
  });

  // Hide all panels except the first (they stay visible if JS is off)
  panels.forEach((panel, i) => (panel.hidden = i !== 0));
});

// 7. Card spotlight hover ------------------------------------------------------
document.querySelectorAll(".spotlight").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

// 8. Click-to-play YouTube videos ---------------------------------------------
// A light thumbnail is shown first; the YouTube player loads only on click.
document.querySelectorAll(".video-thumb[data-video-id]").forEach((thumb) => {
  thumb.addEventListener("click", (event) => {
    event.preventDefault();
    const iframe = document.createElement("iframe");
    iframe.className = "video-frame";
    iframe.src = `https://www.youtube-nocookie.com/embed/${thumb.dataset.videoId}?autoplay=1&rel=0`;
    iframe.title = thumb.querySelector(".visually-hidden").textContent.replace("Play video: ", "");
    iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    thumb.replaceWith(iframe);
    iframe.focus();
  });
});

// 9. Copy email button ---------------------------------------------------------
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

// 10. Footer year --------------------------------------------------------------
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});
