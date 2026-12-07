/* ==========================================================================
   connections.js: lines between stars
   - links: when both ends of a skyLinks entry are found, a thin glowing
     line draws between them, so the sky becomes a map of how things
     connect
   - "AA": the finale lines that spell Aykhan's initials
   The SVG uses the sky's pixel size so lines keep an even width.
   ========================================================================== */

import { skyLinks } from "../data/resume-data.js";
import { reduceMotion } from "./sky.js";

const SVG_NS = "http://www.w3.org/2000/svg";
/* Lines of one letter A, as pairs of point indexes (0 to 5) */
const A_EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 4]];

export function createConnections(svg, sky, centerOf) {
  const linkLayer = document.createElementNS(SVG_NS, "g");
  const aaLayer = document.createElementNS(SVG_NS, "g");
  linkLayer.setAttribute("class", "links");
  aaLayer.setAttribute("class", "aa");
  svg.replaceChildren(linkLayer, aaLayer);

  const drawn = new Set(); // link keys already on screen
  let aaShown = false;

  function line(layer, a, b, className, delay) {
    const node = document.createElementNS(SVG_NS, "line");
    node.setAttribute("x1", a.x);
    node.setAttribute("y1", a.y);
    node.setAttribute("x2", b.x);
    node.setAttribute("y2", b.y);
    node.setAttribute("pathLength", "1");
    node.setAttribute("class", className);
    if (delay != null && !reduceMotion.matches) {
      node.classList.add("is-drawing");
      node.style.animationDelay = `${delay}s`;
    }
    layer.append(node);
    return node;
  }

  function size() {
    const { width, height } = sky.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  const key = (link) => `${link.from}|${link.to}`;

  return {
    /* Draw every link whose two stars are found; new ones animate in.
       Returns the links that were added by this call. */
    update(found, animate = true) {
      size();
      const added = [];
      skyLinks.forEach((link) => {
        if (drawn.has(key(link)) || !found.has(link.from) || !found.has(link.to)) return;
        drawn.add(key(link));
        const node = line(linkLayer, centerOf(link.from), centerOf(link.to), "link", animate ? 0.1 : null);
        node.dataset.key = key(link);
        added.push(link);
      });
      return added;
    },

    /* The two A's, drawn edge by edge. `points` is the 12 star centres. */
    showAA(points, animate = true) {
      size();
      aaLayer.replaceChildren();
      [0, 6].forEach((offset, letter) => {
        A_EDGES.forEach(([from, to], i) => {
          line(aaLayer, points[offset + from], points[offset + to], "aa-line",
            animate ? 0.1 + (letter * A_EDGES.length + i) * 0.1 : null);
        });
      });
      aaShown = true;
    },

    /* Recompute every line after a resize or layout change */
    redraw(found, points) {
      linkLayer.replaceChildren();
      drawn.clear();
      this.update(found, false);
      if (aaShown) this.showAA(points, false);
    },

    clear() {
      linkLayer.replaceChildren();
      aaLayer.replaceChildren();
      drawn.clear();
      aaShown = false;
    },
  };
}

/* ----- Finale: timeline → skill map → AA ------------------------------------
   `layer` is an empty element over the sky. `points` are the 12 star
   centres in sky pixels (data order). `run.onSkip` jumps to the end. */
export async function playFinale({ layer, stars, points, width, height, run }) {
  const animations = [];
  const animate = (node, frames, options) => {
    const animation = node.animate(frames, { fill: "forwards", easing: "cubic-bezier(.3,.8,.3,1)", ...options });
    animations.push(animation);
    if (run.skipped) animation.finish(); // after a skip, every later phase jumps to its end
    return animation;
  };
  run.onSkip.push(() => animations.forEach((animation) => animation.finish()));
  const settle = async () => {
    await Promise.all(animations.map((animation) => animation.finished.catch(() => {})));
  };

  layer.replaceChildren();
  layer.hidden = false;
  const logoSize = Math.round(Math.max(28, Math.min(44, width / 16)));

  // One logo per star, starting on its star
  const logos = stars.map((star, i) => {
    const node = document.createElement("img");
    node.src = star.logo || star.logos[0];
    node.alt = "";
    node.className = "finale-logo";
    node.style.width = node.style.height = `${logoSize}px`;
    node.style.left = `${points[i].x - logoSize / 2}px`;
    node.style.top = `${points[i].y - logoSize / 2}px`;
    layer.append(node);
    return node;
  });
  const moveTo = (i, x, y, options) => {
    const dx = x - points[i].x;
    const dy = y - points[i].y;
    return animate(logos[i], [{ transform: logos[i].dataset.at || "translate(0, 0)" }, { transform: `translate(${dx}px, ${dy}px)` }], options);
  };
  const remember = (i, x, y) => (logos[i].dataset.at = `translate(${x - points[i].x}px, ${y - points[i].y}px)`);

  // 1. Timeline: dated logos fly to their year
  const years = [2024, 2025, 2026];
  const lineY = height - Math.max(46, height * 0.14);
  const timeline = document.createElement("div");
  timeline.className = "finale-timeline";
  timeline.style.top = `${lineY + logoSize / 2 + 6}px`;
  timeline.innerHTML = years.map((y, i) => `<span style="left:${18 + i * 32}%">${y}</span>`).join("");
  layer.append(timeline);
  animate(timeline, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  years.forEach((year, yi) => {
    const items = stars.map((s, i) => (s.year === year ? i : -1)).filter((i) => i >= 0);
    const cx = width * ((18 + yi * 32) / 100);
    items.forEach((i, k) => {
      const x = cx + (k - (items.length - 1) / 2) * (logoSize + 4);
      moveTo(i, x, lineY, { duration: 900, delay: 300 + k * 90 });
      remember(i, x, lineY);
    });
  });
  stars.forEach((s, i) => {
    if (!s.year) animate(logos[i], [{ opacity: 1 }, { opacity: 0.25 }], { duration: 600, delay: 300 });
  });
  await settle();
  if (!run.skipped) await new Promise((r) => { const t = setTimeout(r, 900); run.onSkip.push(() => { clearTimeout(t); r(); }); });

  // 2. Skill map: every logo on a circle, wired by its links
  const cx = width / 2;
  const cy = height * 0.45;
  const radius = Math.min(width, height) * 0.32;
  const spots = stars.map((s, i) => {
    const a = -Math.PI / 2 + (i / stars.length) * Math.PI * 2;
    return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius };
  });
  animate(timeline, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
  const map = document.createElementNS(SVG_NS, "svg");
  map.setAttribute("class", "finale-map");
  map.setAttribute("viewBox", `0 0 ${width} ${height}`);
  layer.prepend(map);
  stars.forEach((s, i) => {
    moveTo(i, spots[i].x, spots[i].y, { duration: 900, delay: i * 40 });
    remember(i, spots[i].x, spots[i].y);
    if (!s.year) animate(logos[i], [{ opacity: 0.25 }, { opacity: 1 }], { duration: 500 });
  });
  skyLinks.forEach((link, k) => {
    const a = spots[stars.findIndex((s) => s.id === link.from)];
    const b = spots[stars.findIndex((s) => s.id === link.to)];
    const edge = document.createElementNS(SVG_NS, "line");
    edge.setAttribute("x1", a.x);
    edge.setAttribute("y1", a.y);
    edge.setAttribute("x2", b.x);
    edge.setAttribute("y2", b.y);
    edge.setAttribute("pathLength", "1");
    map.append(edge);
    animate(edge, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 500, delay: 900 + k * 70 });
  });
  const label = document.createElement("p");
  label.className = "finale-label";
  label.textContent = "How it all connects";
  label.style.top = `${cy - 10}px`;
  layer.append(label);
  animate(label, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 900 });
  await settle();
  if (!run.skipped) await new Promise((r) => { const t = setTimeout(r, 1300); run.onSkip.push(() => { clearTimeout(t); r(); }); });

  // 3. Logos return to their stars; the caller draws AA and the burst
  animate(map, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
  animate(label, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
  stars.forEach((s, i) => {
    animate(logos[i], [
      { transform: logos[i].dataset.at, opacity: 1 },
      { transform: "translate(0, 0) scale(0.3)", opacity: 0 },
    ], { duration: 800, delay: i * 30, easing: "ease-in" });
  });
  await settle();
  layer.replaceChildren();
  layer.hidden = true;
}
