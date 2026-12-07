/* ==========================================================================
   particles.js: the "star bursts, particles form the logo" effect
   A logo image is drawn to a small offscreen canvas and its visible
   pixels become target points. Particles burst out of the star, then
   ease into those points, glow for a moment and fade. Everything is
   drawn on one overlay canvas inside the shared animation loop.
   ========================================================================== */

import { onFrame, fitCanvas, reduceMotion } from "./sky.js";

const MAX_PARTICLES = 700; // per reveal
const LIMIT = 1500;        // never more than this many alive at once
const BURST = 0.3;         // seconds the burst lasts
const MORPH = 0.7;         // seconds to fly into the logo
const HOLD = 0.05;         // seconds the formed logo glows before it is done

const logoCache = new Map();

function loadImage(src) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img.decode().then(() => img);
}

/* A star's logo as a canvas (the C · Java · Python star combines three) */
export function loadLogo(star, size = 160) {
  const key = `${star.id}@${size}`;
  if (!logoCache.has(key)) {
    const sources = star.logos || [star.logo];
    const promise = Promise.all(sources.map(loadImage)).then((images) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (images.length === 1) {
        ctx.drawImage(images[0], 0, 0, size, size);
      } else {
        const s = size * 0.48;
        const spots = [[0.02, 0.04], [0.5, 0.04], [0.26, 0.5]];
        images.forEach((img, i) => ctx.drawImage(img, spots[i][0] * size, spots[i][1] * size, s, s));
      }
      return canvas;
    });
    logoCache.set(key, promise);
  }
  return logoCache.get(key);
}

/* Visible pixels of the logo, thinned to at most `max` points */
function samplePoints(logo, max) {
  const { width, height } = logo;
  const data = logo.getContext("2d").getImageData(0, 0, width, height).data;
  const points = [];
  const step = 2;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      if (data[i + 3] > 140) points.push({ x, y, r: data[i], g: data[i + 1], b: data[i + 2] });
    }
  }
  // Shuffle, then keep the first `max`
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }
  return points.slice(0, max);
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createParticles(canvas) {
  const view = fitCanvas(canvas);
  let particles = [];
  let groups = [];
  let unsubscribe = null;

  function step(time, dt) {
    const { ctx, width, height } = view;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    groups.forEach((group) => {
      group.age += dt;
      if (!group.done && group.age > BURST + MORPH + HOLD) {
        group.done = true;
        group.resolve();
      }
      if (group.fading) group.alpha = Math.max(0, group.alpha - dt * 2.5);
      if (group.spark) {
        group.alpha = Math.max(0, 1 - group.age / 1.3);
        if (group.alpha === 0) group.fading = true;
      }
    });

    particles.forEach((p) => {
      const g = p.group;
      if (g.spark) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy = p.vy * 0.95 + 40 * dt;
      } else if (g.age < BURST) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.9;
        p.vy *= 0.9;
        p.sx = p.x;
        p.sy = p.y;
      } else {
        const t = Math.min(1, Math.max(0, (g.age - BURST - p.delay) / (MORPH - 0.2)));
        const e = easeInOut(t);
        p.x = p.sx + (p.tx - p.sx) * e;
        p.y = p.sy + (p.ty - p.sy) * e;
        if (t === 1) p.x += Math.sin(time * 6 + p.delay * 40) * 0.25; // a faint shimmer
      }
      const glow = g.age > BURST + MORPH ? 1 : 0.85;
      ctx.globalAlpha = g.alpha * glow;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // Drop groups that have faded out
    const gone = groups.filter((g) => g.fading && g.alpha === 0);
    if (gone.length) {
      groups = groups.filter((g) => !gone.includes(g));
      particles = particles.filter((p) => !gone.includes(p.group));
    }
    if (!groups.length) {
      ctx.clearRect(0, 0, width, height);
      unsubscribe?.();
      unsubscribe = null;
    }
  }

  return {
    /* Burst from (x, y) and form the logo centred on (cx, cy) at `size` px.
       Resolves when the logo has formed; returns a handle to fade it. */
    morph(logo, from, center, size) {
      const points = samplePoints(logo, Math.max(0, Math.min(MAX_PARTICLES, LIMIT - particles.length)));
      const scale = size / logo.width;
      const group = { age: 0, alpha: 1, done: false, fading: false };
      const formed = new Promise((resolve) => (group.resolve = resolve));
      points.forEach((pt) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 120 + Math.random() * 380;
        particles.push({
          group,
          x: from.x,
          y: from.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          sx: from.x,
          sy: from.y,
          tx: center.x - size / 2 + pt.x * scale,
          ty: center.y - size / 2 + pt.y * scale,
          delay: Math.random() * 0.2,
          color: `rgb(${pt.r}, ${pt.g}, ${pt.b})`,
        });
      });
      groups.push(group);
      if (!unsubscribe) unsubscribe = onFrame(step);
      return {
        formed,
        fade() {
          group.fading = true;
          if (!group.done) {
            group.done = true;
            group.resolve();
          }
        },
      };
    },

    /* A plain burst of gold sparks from (x, y) that fades out */
    burst(x, y, count = 260) {
      count = Math.min(count, LIMIT - particles.length);
      if (reduceMotion.matches || count <= 0) return;
      const group = { age: 0, alpha: 1, done: true, fading: false, spark: true };
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 80 + Math.random() * 520;
        const warm = 180 + Math.floor(Math.random() * 75);
        particles.push({
          group, x, y, sx: x, sy: y, tx: x, ty: y, delay: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: `rgb(255, ${warm}, ${Math.floor(warm / 2)})`,
        });
      }
      groups.push(group);
      if (!unsubscribe) unsubscribe = onFrame(step);
    },

    /* Remove every particle at once (used when a reveal is skipped) */
    clear() {
      groups.forEach((g) => {
        if (!g.done) g.resolve();
      });
      groups = [];
      particles = [];
      view.ctx.clearRect(0, 0, view.width, view.height);
    },
  };
}
