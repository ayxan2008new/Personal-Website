/* ==========================================================================
   visuals.js: the small visualization on each fact card
   renderVisual(star) returns { node, text }: `node` is the picture (a
   role="img" element), `text` says the same thing in words for screen
   readers. Everything shown comes from the star's data in resume-data.js.
   ========================================================================== */

import { treeSvg } from "./transforms.js";
import { reduceMotion, onFrame } from "./sky.js";

const ICON = "assets/icons/";

function box(className, html) {
  const node = document.createElement("div");
  node.className = `viz ${className}`;
  node.innerHTML = html;
  return node;
}

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const VISUALS = {
  // Logo in the middle with chips orbiting it (lyceum subjects, EAPP skills)
  orbit(star, v) {
    const center = v.center || star.logo;
    const chips = v.chips
      .map((chip, i) => `<span class="viz-orbit-chip" style="--i:${i};--n:${v.chips.length}"><span>${esc(chip)}</span></span>`)
      .join("");
    return {
      node: box("viz-orbit", `<img src="${center}" alt=""><div class="viz-orbit-ring">${chips}</div><p class="viz-caption">${esc(v.caption)}</p>`),
      text: `${v.chips.join(", ")}. ${v.caption}.`,
    };
  },

  // Podium with 3rd place lit and one medal per year; a mini timeline
  podium(star, v) {
    const medals = v.medals.map((year) => `<span class="viz-medal"><img src="${ICON}bronze-${year}.svg" alt=""><b>${year}</b></span>`).join("");
    const timeline = v.medals.length > 1
      ? `<p class="viz-timeline">${v.medals.map((y) => `<span>${y}</span>`).join("<i>→</i>")}</p>`
      : "";
    return {
      node: box("viz-podium", `<div class="viz-podium-medals">${medals}</div>
        <div class="viz-podium-steps"><span class="s2">2</span><span class="s1">1</span><span class="s3">3</span></div>
        ${timeline}<p class="viz-caption">${esc(v.caption)}</p>`),
      text: `Third place, bronze medal: ${v.medals.join(" and ")}. ${v.caption}.`,
    };
  },

  // The gold medal with its formal title
  medal(star, v) {
    return {
      node: box("viz-medal-gold", `<img src="${ICON}gold-medal.svg" alt=""><p class="viz-caption">${esc(v.caption)}</p>`),
      text: v.caption,
    };
  },

  // Progress ring that counts up to the score
  ring(star, v) {
    const node = box("viz-ring", `<svg viewBox="0 0 100 100"><circle class="viz-ring-track" cx="50" cy="50" r="42"/>
      <circle class="viz-ring-fill" cx="50" cy="50" r="42" pathLength="${v.max}" style="stroke-dasharray:${v.max};stroke-dashoffset:${v.max - v.value}"/></svg>
      <span class="viz-ring-value"><b>${v.value}</b> / ${v.max}</span><p class="viz-caption">${esc(v.caption)}</p>`);
    countUp(node.querySelector(".viz-ring-value b"), v.value);
    node.querySelector(".viz-ring-fill").animate?.(
      [{ strokeDashoffset: v.max }, { strokeDashoffset: v.max - v.value }],
      { duration: reduceMotion.matches ? 0 : 1200, easing: "ease-out" }
    );
    return { node, text: `${v.value} out of ${v.max}. ${v.caption}.` };
  },

  // Key and open door; the programme cut-off is shown as a note only
  door(star, v) {
    return {
      node: box("viz-door", `<div class="viz-door-art"><img src="${ICON}key.svg" alt=""><span class="viz-door-open"><img src="${ICON}door.svg" alt=""><b>ADA University</b></span></div>
        <p class="viz-caption">${esc(v.caption)}</p><p class="viz-note">${esc(v.note)}</p>`),
      text: `${v.caption}. ${v.note}.`,
    };
  },

  // A tiny C++ editor that has just printed Accepted
  editor(star, v) {
    return {
      node: box("viz-editor", `<div class="viz-editor-window"><span class="viz-editor-bar"><i></i><i></i><i></i><em>solution.cpp</em></span>
        <code>int main() {</code><code>  solve();</code><code>}</code><b>Accepted ✅</b></div><p class="viz-caption">${esc(v.caption)}</p>`),
      text: `A C++ solution that was accepted. ${v.caption}.`,
    };
  },

  // Three language chips with their logos
  chips(star, v) {
    const chips = v.chips.map((chip, i) => `<span class="viz-lang"><img src="${star.logos[i]}" alt="">${esc(chip)}</span>`).join("");
    return {
      node: box("viz-chips", `<div class="viz-lang-row">${chips}</div><p class="viz-caption">${esc(v.caption)}</p>`),
      text: `${v.chips.join(", ")}. ${v.caption}.`,
    };
  },

  // A class box (an example) and an object made from it
  class(star, v) {
    return {
      node: box("viz-class", `<div class="viz-class-art">
        <div class="viz-class-box"><b>class Student</b><span>name, year</span><span>solve()</span></div>
        <span class="viz-class-arrow">→</span>
        <div class="viz-class-box is-object"><b>student</b><span>an object</span></div></div>
        <p class="viz-caption">${esc(v.caption)} <span class="viz-muted">(an example)</span></p>`),
      text: `Example: a class called Student with fields and a method, and an object made from it. ${v.caption}.`,
    };
  },

  // A small tree with a highlighted path
  tree(star, v) {
    return {
      node: box("viz-tree", `${treeSvg()}<p class="viz-caption">${esc(v.caption)}</p>`),
      text: `A tree of nodes with a path from the root to a leaf highlighted. ${v.caption}.`,
    };
  },

  // Puzzle piece in place and the bulb on
  bulb(star, v) {
    return {
      node: box("viz-bulb", `<div class="viz-bulb-art"><span class="viz-piece"></span><span class="viz-bulb-icon">💡</span></div><p class="viz-caption">${esc(v.caption)}</p>`),
      text: v.caption,
    };
  },
};

function countUp(node, target) {
  if (reduceMotion.matches) {
    node.textContent = target;
    return;
  }
  let elapsed = 0;
  node.textContent = "0";
  const stop = onFrame((time, dt) => {
    elapsed += dt;
    const t = Math.min(1, elapsed / 1.2);
    node.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t === 1) stop();
  });
}

export function renderVisual(star) {
  const v = star.visual;
  const build = v && VISUALS[v.type];
  if (!build) return null;
  const { node, text } = build(star, v);
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", text);
  node.querySelectorAll("img").forEach((img) => img.setAttribute("alt", ""));
  return { node, text };
}
