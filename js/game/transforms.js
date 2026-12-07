/* ==========================================================================
   transforms.js: what each logo turns into (stage 3 of a reveal)
   Each transform builds a few elements inside the reveal stage and moves
   them with the Web Animations API. All positions are in % of the stage,
   so the same code works at every size. play() resolves when the
   animation ends, or at once when the reveal is skipped.
   ========================================================================== */

const ICON = "assets/icons/";

function el(tag, className, parent, props = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.assign(node, props);
  parent.append(node);
  return node;
}

function img(src, className, parent) {
  return el("img", className, parent, { src, alt: "" });
}

/* Absolutely place a box: centre (x, y) and size, all in % of the stage */
function place(node, x, y, w, h = w) {
  Object.assign(node.style, {
    left: `${x - w / 2}%`,
    top: `${y - h / 2}%`,
    width: `${w}%`,
    height: `${h}%`,
  });
  return node;
}

function orbitFrames(radius, turns = 1, phase = 0) {
  const frames = [];
  for (let i = 0; i <= 12; i++) {
    const a = phase + (i / 12) * Math.PI * 2 * turns;
    frames.push({ transform: `translate(${Math.cos(a) * radius}%, ${Math.sin(a) * radius}%)` });
  }
  return frames;
}

/* ----- The twelve transforms ------------------------------------------------ */
const TRANSFORMS = {
  // Three symbols orbit the building like planets
  lyceum(s, a) {
    const logo = place(img(`${ICON}lyceum.svg`, "tf-item", s), 50, 50, 62);
    a(logo, [{ transform: "scale(1)" }, { transform: "scale(0.85)" }], { duration: 400, fill: "forwards" });
    const atom = `<svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="#fff" stroke-width="1.6"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/><circle cx="12" cy="12" r="1.8" fill="#ffd27a" stroke="none"/></svg>`;
    [atom, "π", "&lt;/&gt;"].forEach((symbol, i) => {
      const chip = place(el("span", "tf-chip", s, { innerHTML: symbol }), 50, 50, 22);
      a(chip, orbitFrames(170, 1, (i * Math.PI * 2) / 3), { duration: 1400, easing: "ease-in-out", fill: "forwards" });
    });
  },

  // The medal spins in 3D and lands on the podium (3rd place lit)
  "bronze-2024"(s, a) {
    podium(s, a);
    const medal = place(img(`${ICON}bronze-2024.svg`, "tf-item", s), 74, 30, 36);
    a(medal, [
      { transform: "translateY(-40%) rotateY(0) scale(1.4)" },
      { transform: "translateY(0) rotateY(720deg) scale(1)" },
    ], { duration: 1200, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
  },

  // A second medal flies onto the same podium next to the first
  "bronze-2025"(s, a) {
    podium(s, a);
    place(img(`${ICON}bronze-2024.svg`, "tf-item", s), 66, 30, 30);
    const medal = place(img(`${ICON}bronze-2025.svg`, "tf-item", s), 86, 30, 30);
    a(medal, [
      { transform: "translate(-160%, -140%) rotate(-30deg) scale(1.6)", opacity: 0.4 },
      { transform: "translate(0, 0) rotate(0) scale(1)", opacity: 1 },
    ], { duration: 1100, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
  },

  // Gold shine sweeps across the medal, then gold confetti
  "gold-medal"(s, a) {
    const medal = place(img(`${ICON}gold-medal.svg`, "tf-item", s), 50, 50, 80);
    a(medal, [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 900 });
    const shine = place(el("span", "tf-shine", s), 50, 55, 80);
    a(shine, [{ backgroundPosition: "-120% 0" }, { backgroundPosition: "220% 0" }], { duration: 900, easing: "ease-in-out", fill: "forwards" });
    const size = s.clientWidth;
    for (let i = 0; i < 26; i++) {
      const bit = place(el("span", "tf-confetti", s), 50, 50, 3, 5);
      const angle = Math.random() * Math.PI * 2;
      const dist = size * (0.35 + Math.random() * 0.4);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist + size * 0.25;
      a(bit, [
        { transform: "translate(0, 0) rotate(0)", opacity: 0 },
        { transform: "translate(0, 0) rotate(0)", opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ], { duration: 1500, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
    }
  },

  // The paper folds away into a circular progress ring
  exam(s, a) {
    const paper = place(img(`${ICON}exam.svg`, "tf-item", s), 50, 50, 70);
    a(paper, [
      { transform: "perspective(400px) rotateX(0) scale(1)", opacity: 1 },
      { transform: "perspective(400px) rotateX(85deg) scale(0.6)", opacity: 0 },
    ], { duration: 550, easing: "ease-in", fill: "forwards" });
    const ring = place(el("div", "tf-ring", s), 50, 50, 86);
    ring.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="tf-ring-track"/><circle cx="50" cy="50" r="42" class="tf-ring-fill" pathLength="300"/></svg><span>283</span>`;
    a(ring, [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 500, delay: 400, fill: "both" });
    a(ring.querySelector(".tf-ring-fill"), [{ strokeDashoffset: 300 }, { strokeDashoffset: 17 }], { duration: 900, delay: 600, easing: "ease-out", fill: "both" });
  },

  // Two bronze medals melt into a key; the key opens a door with ADA behind it
  ada(s, a) {
    const behind = place(el("span", "tf-behind", s, { textContent: "ADA University" }), 62, 50, 44, 70);
    a(behind, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1000, fill: "both" });
    const frame = place(el("span", "tf-door-frame", s), 62, 50, 44, 76);
    const door = place(img(`${ICON}door.svg`, "tf-door", s), 62, 50, 48, 80);
    a(door, [
      { transform: "perspective(500px) rotateY(0)" },
      { transform: "perspective(500px) rotateY(-75deg)" },
    ], { duration: 600, delay: 950, easing: "ease-in-out", fill: "both" });
    a(frame, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900, fill: "both" });
    const left = place(img(`${ICON}bronze-2024.svg`, "tf-item", s), 14, 50, 26);
    const right = place(img(`${ICON}bronze-2025.svg`, "tf-item", s), 38, 50, 26);
    const melt = { duration: 500, easing: "ease-in", fill: "forwards" };
    a(left, [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(45%) scale(0.5)", opacity: 0 }], melt);
    a(right, [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-45%) scale(0.5)", opacity: 0 }], melt);
    const key = place(img(`${ICON}key.svg`, "tf-item", s), 26, 50, 30);
    a(key, [
      { transform: "scale(0.3)", opacity: 0 },
      { transform: "scale(1.1)", opacity: 1, offset: 0.4 },
      { transform: "translateX(90%) scale(0.8)", opacity: 1, offset: 0.8 },
      { transform: "translateX(90%) scale(0.8)", opacity: 0 },
    ], { duration: 1100, delay: 350, easing: "ease-in-out", fill: "both" });
  },

  // The speech bubble grows into an open book with words floating out
  eapp(s, a) {
    const bubble = place(img(`${ICON}eapp.svg`, "tf-item", s), 50, 50, 70);
    a(bubble, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.5)", opacity: 0 }], { duration: 450, easing: "ease-in", fill: "forwards" });
    const book = place(img(`${ICON}book.svg`, "tf-item", s), 50, 62, 60);
    a(book, [{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 450, delay: 350, easing: "ease-out", fill: "both" });
    const spots = [[24, 14], [76, 14], [16, 36], [84, 36]];
    ["Writing", "Reading", "Speaking", "Presentation"].forEach((word, i) => {
      const [x, y] = spots[i];
      const tag = place(el("span", "tf-word", s, { textContent: word }), x, y, i === 3 ? 44 : 36, 13);
      a(tag, [
        { transform: `translate(${(50 - x) * 2}%, ${(62 - y) * 5}%) scale(0.4)`, opacity: 0 },
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
      ], { duration: 650, delay: 650 + i * 110, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" });
    });
  },

  // The logo opens into a mini editor that types code and prints Accepted
  cpp(s, a) {
    const logo = place(img(`${ICON}cpp.svg`, "tf-item", s), 50, 50, 70);
    a(logo, [{ transform: "scale(1)", opacity: 1 }, { transform: "translate(-55%, -55%) scale(0.3)", opacity: 0 }], { duration: 450, easing: "ease-in", fill: "forwards" });
    const editor = place(el("div", "tf-editor", s), 50, 50, 118, 84);
    const lines = ["int main() {", "  solve();", "}"];
    editor.innerHTML = `<span class="tf-editor-bar"><i></i><i></i><i></i></span>` +
      lines.map((l) => `<code>${l.replace(/</g, "&lt;")}</code>`).join("") +
      `<b class="tf-accepted">Accepted ✅</b>`;
    a(editor, [{ transform: "scale(0.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 400, delay: 300, easing: "ease-out", fill: "both" });
    editor.querySelectorAll("code").forEach((line, i) => {
      a(line, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 260, delay: 550 + i * 240, easing: "steps(12)", fill: "both" });
    });
    a(editor.querySelector(".tf-accepted"), [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 300, delay: 1300, fill: "both" });
  },

  // C, Java and Python split apart and orbit each other
  languages(s, a) {
    ["c", "java", "python"].forEach((name, i) => {
      const logo = place(img(`${ICON}${name}.svg`, "tf-item", s), 50, 50, 34);
      a(logo, orbitFrames(85, 1.25, (i * Math.PI * 2) / 3), { duration: 1500, easing: "ease-in-out", fill: "forwards" });
    });
  },

  // Blocks snap together into a class diagram
  oop(s, a) {
    const parts = [["Student", "tf-class-name"], ["name, year", "tf-class-row"], ["solve()", "tf-class-row"]];
    parts.forEach(([text, cls], i) => {
      const block = place(el("span", `tf-block ${cls}`, s, { textContent: text }), 50, 30 + i * 20, 80, 20);
      const from = [[-120, -60], [120, 40], [-100, 120]][i];
      a(block, [
        { transform: `translate(${from[0]}%, ${from[1]}%) rotate(${(i - 1) * 25}deg)`, opacity: 0 },
        { transform: "translate(0, 0) rotate(0)", opacity: 1 },
      ], { duration: 650, delay: i * 220, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "both" });
    });
    const object = place(el("span", "tf-object", s, { textContent: "→ object" }), 50, 88, 70, 14);
    a(object, [{ opacity: 0, transform: "translateY(-40%)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 400, delay: 1000, fill: "both" });
  },

  // The tree's nodes light up one by one, like a search finding a path
  algorithms(s, a) {
    const tree = place(el("div", "tf-tree", s), 50, 50, 100);
    tree.innerHTML = treeSvg();
    const path = ["n0", "n2", "n5"];
    tree.querySelectorAll("circle").forEach((node, i) => {
      const onPath = path.includes(node.id);
      a(node, [{ fill: "#3b2f7a" }, { fill: onPath ? "#ffd27a" : "#8f7cff" }], { duration: 250, delay: 200 + i * 140, fill: "both" });
    });
    tree.querySelectorAll("line.on-path").forEach((line, i) => {
      a(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 300, delay: 1150 + i * 200, fill: "both" });
    });
  },

  // The puzzle pieces click together and the bulb switches on
  "problem-solving"(s, a) {
    const slot = place(el("span", "tf-slot", s), 34, 60, 46);
    const piece = place(el("span", "tf-piece", s), 34, 60, 46);
    a(piece, [
      { transform: "translate(-90%, 60%) rotate(-40deg)" },
      { transform: "translate(0, 0) rotate(0)", offset: 0.85 },
      { transform: "scale(1.06)" },
      { transform: "scale(1)" },
    ], { duration: 800, easing: "ease-out", fill: "both" });
    a(slot, [{ opacity: 0.6 }, { opacity: 0 }], { duration: 200, delay: 700, fill: "both" });
    const bulb = place(el("span", "tf-bulb", s, { textContent: "💡" }), 74, 34, 44);
    a(bulb, [
      { filter: "grayscale(1) brightness(0.6)", transform: "scale(0.9)" },
      { filter: "grayscale(0) brightness(1.2) drop-shadow(0 0 14px #ffd27a)", transform: "scale(1.1)" },
    ], { duration: 400, delay: 800, easing: "ease-out", fill: "both" });
  },
};

/* Podium: three blocks with 3rd place lit */
function podium(s, a) {
  const wrap = place(el("div", "tf-podium", s), 50, 78, 96, 40);
  wrap.innerHTML = `<span style="height:70%">2</span><span style="height:100%">1</span><span class="is-lit" style="height:50%">3</span>`;
  a(wrap, [{ transform: "translateY(30%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 400, fill: "both" });
}

export function treeSvg() {
  // n0 root; n1, n2 children; n3..n6 leaves. Path n0 → n2 → n5 is lit.
  const nodes = { n0: [50, 14], n1: [28, 46], n2: [72, 46], n3: [14, 84], n4: [40, 84], n5: [62, 84], n6: [86, 84] };
  const edges = [["n0", "n1"], ["n0", "n2"], ["n1", "n3"], ["n1", "n4"], ["n2", "n5"], ["n2", "n6"]];
  const onPath = (e) => (e[0] === "n0" && e[1] === "n2") || (e[0] === "n2" && e[1] === "n5");
  return `<svg viewBox="0 0 100 100">` +
    edges.map((e) => `<line x1="${nodes[e[0]][0]}" y1="${nodes[e[0]][1]}" x2="${nodes[e[1]][0]}" y2="${nodes[e[1]][1]}" class="tf-edge"/>`).join("") +
    edges.filter(onPath).map((e) => `<line x1="${nodes[e[0]][0]}" y1="${nodes[e[0]][1]}" x2="${nodes[e[1]][0]}" y2="${nodes[e[1]][1]}" class="tf-edge on-path" pathLength="1"/>`).join("") +
    Object.entries(nodes).map(([id, [x, y]]) => `<circle id="${id}" cx="${x}" cy="${y}" r="8"/>`).join("") +
    `</svg>`;
}

/* Play the transform for `star` inside `stage`. `run.onSkip` finishes it. */
export function playTransform(stage, star, run) {
  const build = TRANSFORMS[star.id];
  if (!build) return Promise.resolve();
  const animations = [];
  const animate = (node, frames, options) => {
    const animation = node.animate(frames, options);
    animations.push(animation);
    return animation;
  };
  stage.replaceChildren();
  stage.classList.add("is-transforming");
  build(stage, animate);
  run.onSkip.push(() => animations.forEach((animation) => animation.finish()));
  return Promise.all(animations.map((animation) => animation.finished.catch(() => {})));
}
