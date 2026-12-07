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
