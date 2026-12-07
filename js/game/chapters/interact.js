/* ==========================================================================
   interact.js: "pick two things" for chapters 2 to 4
   Every pairing works in three ways:
     - drag from a source onto a target (mouse, pen or touch),
     - tap a source and then a target (tap-tap),
     - keyboard: Tab to a source, Enter or Space, then the same on a target.
   While dragging, a line follows the pointer (or the source itself moves,
   with `ghost`). The chapter decides whether the pair is right.
   ========================================================================== */

const DRAG_START = 8; // px of movement before a press becomes a drag

export function createPairing({ root, isSource, isTarget, onPair, onSelect, ghost = false }) {
  let selected = null;
  let drag = null;
  let suppressClick = false;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("pair-layer");
  svg.setAttribute("aria-hidden", "true");
  const links = document.createElementNS(svg.namespaceURI, "g");
  const live = document.createElementNS(svg.namespaceURI, "line");
  live.classList.add("pair-live");
  svg.append(links, live);
  root.prepend(svg);

  function size() {
    svg.setAttribute("viewBox", `0 0 ${root.clientWidth} ${root.clientHeight}`);
  }

  function centerOf(el) {
    const box = el.getBoundingClientRect();
    const rootBox = root.getBoundingClientRect();
    return { x: box.left + box.width / 2 - rootBox.left, y: box.top + box.height / 2 - rootBox.top };
  }

  function select(el) {
    if (selected) {
      selected.classList.remove("is-selected");
      selected.setAttribute("aria-pressed", "false");
    }
    selected = el;
    if (el) {
      el.classList.add("is-selected");
      el.setAttribute("aria-pressed", "true");
    }
    onSelect?.(el);
  }

  function attempt(source, target) {
    select(null);
    if (source && target && source !== target) onPair(source, target);
  }

  function onClick(event) {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const el = event.target.closest("button");
    if (!el || !root.contains(el) || el.disabled) return;
    if (selected === el) return select(null);
    if (selected && isTarget(el)) return attempt(selected, el);
    if (isSource(el)) select(el);
  }

  function onDown(event) {
    const el = event.target.closest("button");
    if (!el || !isSource(el) || el.disabled || event.button > 0) return;
    drag = { el, id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.hypot(dx, dy) < DRAG_START) return;
      drag.moving = true;
      try {
        root.setPointerCapture(event.pointerId);
      } catch {
        /* the pointer is already gone: the drag still ends on pointerup */
      }
      select(drag.el);
      root.classList.add("is-dragging");
      if (ghost) drag.el.classList.add("is-ghost");
    }
    event.preventDefault();
    if (ghost) {
      drag.el.style.translate = `${dx}px ${dy}px`;
    } else {
      const from = centerOf(drag.el);
      const rootBox = root.getBoundingClientRect();
      live.setAttribute("x1", from.x);
      live.setAttribute("y1", from.y);
      live.setAttribute("x2", event.clientX - rootBox.left);
      live.setAttribute("y2", event.clientY - rootBox.top);
      live.classList.add("is-on");
    }
  }

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { el, moving } = drag;
    drag = null;
    if (!moving) return;
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    root.classList.remove("is-dragging");
    live.classList.remove("is-on");
    el.classList.remove("is-ghost");
    el.style.translate = "";
    if (event.type === "pointercancel") return select(null);
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest("button");
    if (under && root.contains(under) && isTarget(under) && !under.disabled) attempt(el, under);
    else select(null);
  }

  size();
  const observer = new ResizeObserver(() => {
    size();
    redraw();
  });
  observer.observe(root);
  root.addEventListener("click", onClick);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", endDrag);
  root.addEventListener("pointercancel", endDrag);

  /* Fixed lines between pairs that are already joined */
  const fixed = [];
  function lineFor(entry) {
    const a = centerOf(entry.a);
    const b = centerOf(entry.b);
    entry.line.setAttribute("x1", a.x);
    entry.line.setAttribute("y1", a.y);
    entry.line.setAttribute("x2", b.x);
    entry.line.setAttribute("y2", b.y);
  }
  function redraw() {
    fixed.forEach(lineFor);
  }

  return {
    get selected() {
      return selected;
    },
    clearSelection: () => select(null),
    select,
    join(a, b, animate = true) {
      const line = document.createElementNS(svg.namespaceURI, "line");
      line.classList.add("pair-link");
      line.setAttribute("pathLength", "1");
      if (animate) line.classList.add("is-drawing");
      links.append(line);
      const entry = { a, b, line };
      fixed.push(entry);
      lineFor(entry);
      return centerOf({ getBoundingClientRect: () => midBox(a, b) });
    },
    centerOf,
    redraw,
    destroy() {
      observer.disconnect();
    },
  };
}

function midBox(a, b) {
  const p = a.getBoundingClientRect();
  const q = b.getBoundingClientRect();
  const x = (p.left + p.width / 2 + q.left + q.width / 2) / 2;
  const y = (p.top + p.height / 2 + q.top + q.height / 2) / 2;
  return { left: x, top: y, width: 0, height: 0 };
}

/* Shake an element to say "not this one" (no losing, just a nudge) */
export function wiggle(...elements) {
  elements.forEach((el) => {
    el.classList.remove("is-wiggling");
    void el.offsetWidth;
    el.classList.add("is-wiggling");
    el.addEventListener("animationend", () => el.classList.remove("is-wiggling"), { once: true });
  });
}

/* 3 stars with no hints, 2 with one or two, 1 otherwise */
export function starsFor(hints) {
  return hints === 0 ? 3 : hints <= 2 ? 2 : 1;
}
