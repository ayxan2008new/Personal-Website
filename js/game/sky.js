/* ==========================================================================
   sky.js: the animated background of Aykhan's Sky
   - one requestAnimationFrame loop for the whole game (other modules add
     their drawing with onFrame), paused while the tab is hidden
   - three parallax star layers that follow the mouse (or device tilt)
   - soft nebula blobs that drift slowly
   - light trails behind the mouse pointer (not on touch screens)
   - an occasional shooting star
   With reduced motion the sky is drawn once and stays still.
   ========================================================================== */

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ----- The shared animation loop ----------------------------------------- */
const frameCallbacks = new Set();
let rafId = 0;
let lastTime = 0;

export function onFrame(callback) {
  frameCallbacks.add(callback);
  start();
  return () => frameCallbacks.delete(callback);
}

function tick(time) {
  const dt = Math.min(0.05, (time - (lastTime || time)) / 1000);
  lastTime = time;
  frameCallbacks.forEach((callback) => callback(time / 1000, dt));
  rafId = frameCallbacks.size ? requestAnimationFrame(tick) : 0;
}

function start() {
  if (!rafId && !document.hidden) {
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }
}

function stop() {
  cancelAnimationFrame(rafId);
  rafId = 0;
}

document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

/* ----- Canvas helper: sized to its element, sharp on high-DPI screens ----- */
export function fitCanvas(canvas, onResize) {
  const ctx = canvas.getContext("2d");
  const state = { ctx, width: 0, height: 0, ratio: 1 };
  const resize = (notify = true) => {
    const rect = canvas.getBoundingClientRect();
    state.ratio = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.round(rect.width * state.ratio);
    canvas.height = Math.round(rect.height * state.ratio);
    ctx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
    if (notify) onResize?.(state);
  };
  new ResizeObserver(() => resize()).observe(canvas);
  resize(false);
  return state;
}

/* ----- The sky itself ------------------------------------------------------- */
const LAYERS = [
  { count: 110, size: [0.5, 1.1], depth: 6, alpha: 0.55 },
  { count: 55, size: [0.9, 1.6], depth: 14, alpha: 0.75 },
  { count: 22, size: [1.4, 2.3], depth: 26, alpha: 0.95 },
];

const NEBULAE = [
  { x: 0.2, y: 0.3, r: 0.45, color: "123, 92, 255", speed: 0.05, phase: 0 },
  { x: 0.75, y: 0.25, r: 0.4, color: "255, 120, 200", speed: 0.04, phase: 2 },
  { x: 0.55, y: 0.85, r: 0.5, color: "70, 140, 255", speed: 0.03, phase: 4 },
];

export function initSky(sky) {
  const canvas = sky.querySelector(".sky-canvas");
  const moon = sky.querySelector(".moon");
  const stars = LAYERS.map((layer) =>
    Array.from({ length: layer.count }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: layer.size[0] + Math.random() * (layer.size[1] - layer.size[0]),
      speed: 0.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }))
  );

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }; // parallax offset, -1..1
  const trail = [];
  const shooting = [];
  let nextShot = 4 + Math.random() * 6;

  const view = fitCanvas(canvas, () => draw(0, 0));

  // Parallax: mouse position over the sky, or device tilt on phones
  sky.addEventListener("pointermove", (event) => {
    const rect = sky.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    if (event.pointerType === "mouse" && !reduceMotion.matches) {
      trail.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, life: 1 });
      if (trail.length > 40) trail.shift();
    }
  });
  sky.addEventListener("pointerleave", () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });
  window.addEventListener("deviceorientation", (event) => {
    if (event.gamma == null) return;
    pointer.tx = Math.max(-1, Math.min(1, event.gamma / 30));
    pointer.ty = Math.max(-1, Math.min(1, (event.beta - 45) / 30));
  });

  function draw(time, dt) {
    const { ctx, width, height } = view;
    const still = reduceMotion.matches;
    ctx.clearRect(0, 0, width, height);

    // Nebula: big soft blobs that drift slowly
    ctx.globalCompositeOperation = "lighter";
    NEBULAE.forEach((n) => {
      const drift = still ? 0 : Math.sin(time * n.speed + n.phase) * 0.05;
      const cx = (n.x + drift) * width;
      const cy = (n.y + drift * 0.6) * height;
      const r = n.r * Math.max(width, height);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      glow.addColorStop(0, `rgba(${n.color}, 0.22)`);
      glow.addColorStop(1, `rgba(${n.color}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    });
    ctx.globalCompositeOperation = "source-over";

    // Parallax star layers
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    LAYERS.forEach((layer, i) => {
      const ox = still ? 0 : -pointer.x * layer.depth;
      const oy = still ? 0 : -pointer.y * layer.depth;
      ctx.fillStyle = "#fff";
      stars[i].forEach((s) => {
        const twinkle = still ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
        ctx.globalAlpha = layer.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x * width + ox, s.y * height + oy, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.globalAlpha = 1;
    if (moon && !still) {
      moon.style.transform = `translate(${-pointer.x * 10}px, ${-pointer.y * 10}px) rotate(-20deg)`;
    }
    if (still) return;

    // Shooting stars
    nextShot -= dt;
    if (nextShot <= 0) {
      shooting.push({ x: (0.3 + Math.random() * 0.6) * width, y: Math.random() * height * 0.35, life: 1 });
      nextShot = 6 + Math.random() * 8;
    }
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.life -= dt * 1.1;
      if (s.life <= 0) {
        shooting.splice(i, 1);
        continue;
      }
      const travel = (1 - s.life) * 260;
      const hx = s.x - travel * 0.9;
      const hy = s.y + travel * 0.42;
      const tail = ctx.createLinearGradient(hx, hy, hx + 100, hy - 46);
      tail.addColorStop(0, `rgba(255, 255, 255, ${s.life})`);
      tail.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + 100, hy - 46);
      ctx.stroke();
    }

    // Pointer light trail
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt * 2.2;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      ctx.strokeStyle = `rgba(255, 214, 140, ${b.life * 0.5})`;
      ctx.lineWidth = 1 + b.life * 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  let unsubscribe = null;
  const apply = () => {
    if (reduceMotion.matches) {
      unsubscribe?.();
      unsubscribe = null;
      trail.length = 0;
      shooting.length = 0;
      draw(0, 0);
    } else if (!unsubscribe) {
      unsubscribe = onFrame(draw);
    }
  };
  reduceMotion.addEventListener("change", apply);
  apply();
}
