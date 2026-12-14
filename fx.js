/* fx.js: the moving parts that aren't Rae.
   1. The neon city in each page's header: layered skyline, glowing signs that
      flicker, drifting fog and rain, with layers that move at different speeds
      as you scroll (parallax).
   2. The burst of static when you tune into a station.
   3. Scroll motion: sections slide in as they appear, and lists lean a little
      with your scroll speed. */
const FX = (function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const staticEl = document.getElementById('static');
  const root = document.documentElement;

  /* ---------- 1. The city ---------- */

  const canvas = document.createElement('canvas'); // one canvas, moved into each header
  canvas.className = 'city';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');

  let host = null;
  let accent = '#ff2a8a';
  let cssW = 0;
  let cssH = 0;
  let scale = 1;          // device pixels per CSS pixel
  let layers = [];        // pre-drawn skyline layers, each with a parallax depth
  let signs = [];         // neon signs that flicker, drawn every frame
  let drops = [];
  let fogX = 0;
  let rafId = 0;
  let lastFrame = 0;

  function withAlpha(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function makeLayer() {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const g = layer.getContext('2d');
    g.scale(scale, scale);
    return { canvas: layer, g };
  }

  function build() {
    cssW = Math.max(1, host.clientWidth);
    cssH = Math.max(1, host.clientHeight);
    // Sharp on high-density screens, but capped so big headers stay fast.
    scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2600000 / (cssW * cssH)));
    canvas.width = Math.round(cssW * scale);
    canvas.height = Math.round(cssH * scale);

    const random = seededRandom(2077 + Math.round(cssW / 50)); // the same city each visit
    layers = [];
    signs = [];

    // Sky: near-black at the top, the page's colour glowing at the horizon.
    const sky = makeLayer();
    const gradient = sky.g.createLinearGradient(0, 0, 0, cssH);
    gradient.addColorStop(0, '#05030b');
    gradient.addColorStop(0.55, '#0d0820');
    gradient.addColorStop(1, withAlpha(accent, 0.35));
    sky.g.fillStyle = gradient;
    sky.g.fillRect(0, 0, cssW, cssH);
    const glow = sky.g.createRadialGradient(cssW * 0.7, cssH, 0, cssW * 0.7, cssH, cssH * 1.1);
    glow.addColorStop(0, withAlpha(accent, 0.35));
    glow.addColorStop(1, withAlpha(accent, 0));
    sky.g.fillStyle = glow;
    sky.g.fillRect(0, 0, cssW, cssH);
    layers.push({ ...sky, depth: 0 });

    layers.push({ ...skyline(random, { colour: '#140d29', low: 0.45, high: 0.85, thin: 18, wide: 46, lit: 0.05, signs: 0 }), depth: 0.15 });
    layers.push({ ...skyline(random, { colour: '#0c0819', low: 0.3, high: 0.65, thin: 30, wide: 90, lit: 0.09, signs: 0.5 }), depth: 0.35 });
    layers.push({ ...skyline(random, { colour: '#05030b', low: 0.12, high: 0.32, thin: 50, wide: 140, lit: 0.03, signs: 0.15 }), depth: 0.6 });

    const count = Math.round((cssW * cssH) / 5200);
    drops = Array.from({ length: count }, () => newDrop(true));
  }

  // A row of buildings with windows, antennas and neon signs.
  function skyline(random, o) {
    const layer = makeLayer();
    const g = layer.g;
    let x = -random() * 20;
    while (x < cssW) {
      const w = o.thin + random() * (o.wide - o.thin);
      const h = cssH * (o.low + random() * (o.high - o.low));
      const top = cssH - h;
      g.fillStyle = o.colour;
      g.fillRect(x, top, w, h + 2);
      if (random() < 0.35) { // antenna with a red light
        g.fillRect(x + w * 0.5, top - 14, 1.5, 14);
        g.fillStyle = 'rgba(255, 60, 80, 0.9)';
        g.fillRect(x + w * 0.5 - 1, top - 16, 3, 3);
      }
      // windows: tiny dim squares on a grid
      for (let wy = top + 6; wy < cssH - 4; wy += 7) {
        for (let wx = x + 4; wx < x + w - 4; wx += 6) {
          if (random() > o.lit) continue;
          const tone = random();
          g.fillStyle = tone < 0.6 ? 'rgba(255, 210, 150, 0.55)' : tone < 0.85 ? 'rgba(190, 170, 255, 0.5)' : withAlpha(accent, 0.6);
          g.fillRect(wx, wy, 2, 2);
        }
      }
      if (random() < o.signs) {
        const vertical = random() < 0.6;
        const colour = random() < 0.55 ? accent : random() < 0.5 ? '#9d8cff' : '#ffb547';
        const sign = vertical
          ? { x: x + 6 + random() * (w - 12), y: top + 10 + random() * h * 0.25, w: 3, h: 22 + random() * 40 }
          : { x: x + 6, y: top + 12 + random() * h * 0.2, w: Math.min(w - 12, 30 + random() * 50), h: 6 + random() * 8 };
        sign.colour = colour;
        sign.flicker = random() < 0.35;
        sign.dark = 0;
        if (sign.flicker) signs.push(sign);
        else drawSign(g, sign, 1);
      }
      x += w + (random() < 0.3 ? 2 + random() * 6 : 0);
    }
    return layer;
  }

  function drawSign(g, sign, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.shadowColor = sign.colour;
    g.shadowBlur = 14;
    g.fillStyle = sign.colour;
    g.fillRect(sign.x, sign.y, sign.w, sign.h);
    g.restore();
  }

  function newDrop(anywhere) {
    return {
      x: Math.random() * (cssW + 200),
      y: anywhere ? Math.random() * cssH : -30,
      length: 10 + Math.random() * 18,
      speed: 9 + Math.random() * 8,
      alpha: 0.12 + Math.random() * 0.25,
    };
  }

  function drawFrame() {
    const scrolled = host ? Math.min(1, Math.max(0, -host.getBoundingClientRect().top / cssH)) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Parallax: deeper layers slide down less as the header scrolls away.
    for (const layer of layers) {
      ctx.drawImage(layer.canvas, 0, Math.round(scrolled * cssH * (0.6 - layer.depth) * 0.5 * scale));
    }

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const motion = !reduceMotion.matches;

    for (const sign of signs) {
      if (motion) {
        if (sign.dark > 0) { sign.dark--; continue; }
        if (Math.random() < 0.01) sign.dark = 2 + Math.floor(Math.random() * 7);
      }
      drawSign(ctx, sign, 0.95);
    }

    // Fog drifting across the street.
    if (motion) fogX = (fogX + 0.25) % cssW;
    const fog = ctx.createLinearGradient(0, cssH * 0.55, 0, cssH);
    fog.addColorStop(0, withAlpha(accent, 0));
    fog.addColorStop(1, withAlpha(accent, 0.18));
    ctx.fillStyle = fog;
    ctx.fillRect(0, cssH * 0.55, cssW, cssH * 0.45);
    ctx.fillStyle = 'rgba(200, 190, 255, 0.05)';
    for (let i = -1; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(fogX + i * cssW * 0.5, cssH * 0.82, cssW * 0.3, cssH * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!motion) return;
    ctx.lineWidth = 1;
    for (const drop of drops) {
      drop.y += drop.speed;
      drop.x -= drop.speed * 0.22;
      if (drop.y > cssH + 30) Object.assign(drop, newDrop(false));
      ctx.strokeStyle = `rgba(225, 215, 255, ${drop.alpha})`;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.length * 0.22, drop.y - drop.length);
      ctx.stroke();
    }
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (now - lastFrame < 33) return; // about 30 frames a second
    lastFrame = now;
    drawFrame();
  }

  function start() {
    cancelAnimationFrame(rafId);
    if (!host) return;
    build();
    drawFrame();
    if (!reduceMotion.matches) rafId = requestAnimationFrame(loop);
  }

  const watcher = new ResizeObserver(() => {
    if (host && (Math.abs(host.clientWidth - cssW) > 2 || Math.abs(host.clientHeight - cssH) > 40)) start();
  });

  // Puts the city into a page's header, tinted with that page's colour.
  function attach(el, colour) {
    if (host) watcher.unobserve(host);
    host = el;
    accent = colour;
    host.prepend(canvas);
    start();
    watcher.observe(host);
  }

  /* ---------- 2. Static ---------- */

  function staticBurst() {
    if (reduceMotion.matches) return;
    staticEl.classList.remove('is-on');
    void staticEl.offsetWidth; // restart the CSS animation
    staticEl.classList.add('is-on');
  }

  /* ---------- 3. Scroll motion ---------- */

  // Sections marked .reveal slide in the first time they come into view.
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

  function watchReveals(container) {
    container.querySelectorAll('.reveal').forEach((el, i) => {
      el.style.setProperty('--i', i % 6); // small stagger
      if (reduceMotion.matches) el.classList.add('is-in');
      else revealer.observe(el);
    });
  }

  // Lists lean with your scroll speed (--skew), and the header knows how far
  // it has scrolled away (--hp), so its text can drift and fade.
  let lastY = window.scrollY;
  let lastT = performance.now();
  let skew = 0;
  function scrollFrame(now) {
    requestAnimationFrame(scrollFrame);
    if (reduceMotion.matches) return;
    const y = window.scrollY;
    const speed = (y - lastY) / Math.max(1, now - lastT); // px per ms
    lastY = y;
    lastT = now;
    const goal = Math.max(-4, Math.min(4, speed * 2.2));
    const next = skew + (goal - skew) * 0.12;
    if (Math.abs(next - skew) > 0.005) {
      skew = next;
      root.style.setProperty('--skew', skew.toFixed(3));
    }
    if (host) {
      const p = Math.min(1, Math.max(0, -host.getBoundingClientRect().top / Math.max(1, cssH)));
      host.style.setProperty('--hp', p.toFixed(3));
    }
  }
  requestAnimationFrame(scrollFrame);

  reduceMotion.addEventListener('change', start);

  return { attach, staticBurst, watchReveals };
})();
