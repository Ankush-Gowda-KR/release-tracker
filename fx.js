/* fx.js: the pixel city behind the app (windows flicker, neon signs blink,
   rain falls) and the burst of static when you tune into a station. */
const FX = (function () {
  'use strict';

  const PIXEL = 3; // one city pixel is 3 screen pixels
  const WINDOW_COLOURS = ['#f3e600', '#ffb347', '#00f0ff', '#ff2a8a'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('city');
  const ctx = canvas.getContext('2d');
  const staticEl = document.getElementById('static');

  let width = 0;
  let height = 0;
  let accent = '#ff2a8a'; // neon colour of the current page
  let skyline = null;     // the parts that never move, drawn once
  let flickers = [];
  let signs = [];
  let drops = [];
  let rafId = 0;
  let lastFrame = 0;

  function withAlpha(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function build() {
    width = Math.ceil(window.innerWidth / PIXEL);
    height = Math.ceil(window.innerHeight / PIXEL);
    canvas.width = width;
    canvas.height = height;

    const random = seededRandom(1988); // the same city on every visit
    skyline = document.createElement('canvas');
    skyline.width = width;
    skyline.height = height;
    const g = skyline.getContext('2d');

    const sky = g.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#04030a');
    sky.addColorStop(0.6, '#12082a');
    sky.addColorStop(1, '#250a33');
    g.fillStyle = sky;
    g.fillRect(0, 0, width, height);

    for (let i = 0; i < (width * height) / 500; i++) { // stars
      g.fillStyle = `rgba(255, 255, 255, ${0.15 + random() * 0.35})`;
      g.fillRect(Math.floor(random() * width), Math.floor(random() * height * 0.45), 1, 1);
    }

    flickers = [];
    signs = [];
    buildings(g, random, { colour: '#150a28', low: 0.22, high: 0.5, thin: 5, wide: 12, lit: 0.05, alpha: 0.45 });
    buildings(g, random, { colour: '#08050f', low: 0.12, high: 0.38, thin: 7, wide: 16, lit: 0.12, alpha: 0.9, signs: true });

    const haze = g.createLinearGradient(0, height * 0.65, 0, height);
    haze.addColorStop(0, withAlpha(accent, 0));
    haze.addColorStop(1, withAlpha(accent, 0.28));
    g.fillStyle = haze;
    g.fillRect(0, Math.floor(height * 0.65), width, height);

    drops = Array.from({ length: Math.round((width * height) / 110) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: 1.2 + Math.random() * 1.8,
      length: 2 + Math.floor(Math.random() * 3),
    }));
  }

  // One row of buildings across the screen, with lit windows and neon signs.
  function buildings(g, random, layer) {
    let x = -Math.floor(random() * 4);
    while (x < width) {
      const w = layer.thin + Math.floor(random() * (layer.wide - layer.thin));
      const h = Math.floor(height * (layer.low + random() * (layer.high - layer.low)));
      const top = height - h;
      g.fillStyle = layer.colour;
      g.fillRect(x, top, w, h);
      if (random() < 0.3) g.fillRect(x + Math.floor(w / 2), top - 4, 1, 4); // antenna

      for (let y = top + 2; y < height - 1; y += 3) {
        for (let wx = x + 1; wx < x + w - 1; wx += 2) {
          if (random() > layer.lit) continue;
          const colour = withAlpha(WINDOW_COLOURS[Math.floor(random() * WINDOW_COLOURS.length)], layer.alpha);
          if (random() < 0.15) {
            flickers.push({ x: wx, y, colour, on: true }); // drawn every frame
          } else {
            g.fillStyle = colour;
            g.fillRect(wx, y, 1, 1);
          }
        }
      }

      if (layer.signs && h > 24 && random() < 0.3) {
        signs.push({
          x: x + 1 + Math.floor(random() * Math.max(1, w - 2)),
          y: top + 3,
          length: 4 + Math.floor(random() * 6),
          useAccent: random() < 0.6,
          dark: 0,
        });
      }
      x += w + (random() < 0.25 ? 1 : 0);
    }
  }

  function drawFrame() {
    ctx.drawImage(skyline, 0, 0);

    for (const light of flickers) {
      if (Math.random() < 0.02) light.on = !light.on;
      if (light.on) {
        ctx.fillStyle = light.colour;
        ctx.fillRect(light.x, light.y, 1, 1);
      }
    }

    for (const sign of signs) {
      if (sign.dark > 0) { // blinked off for a few frames
        sign.dark--;
        continue;
      }
      if (Math.random() < 0.006) sign.dark = 3 + Math.floor(Math.random() * 6);
      const colour = sign.useAccent ? accent : '#00f0ff';
      ctx.fillStyle = withAlpha(colour, 0.25);
      ctx.fillRect(sign.x - 1, sign.y - 1, 3, sign.length + 2);
      ctx.fillStyle = colour;
      ctx.fillRect(sign.x, sign.y, 1, sign.length);
    }

    if (reduceMotion.matches) return;
    ctx.fillStyle = 'rgba(170, 200, 255, 0.32)';
    for (const drop of drops) {
      drop.y += drop.speed;
      drop.x -= drop.speed * 0.3;
      if (drop.y > height) {
        drop.y = -drop.length;
        drop.x = Math.random() * (width + height * 0.3);
      }
      ctx.fillRect(Math.round(drop.x), Math.round(drop.y), 1, drop.length);
    }
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (now - lastFrame < 40) return; // about 25 frames a second is plenty
    lastFrame = now;
    drawFrame();
  }

  function start() {
    cancelAnimationFrame(rafId);
    build();
    if (reduceMotion.matches) drawFrame(); // one still picture, no rain
    else rafId = requestAnimationFrame(loop);
  }

  // Each station tints the city's haze and signs with its own colour.
  function setAccent(colour) {
    if (colour === accent) return;
    accent = colour;
    start();
  }

  function staticBurst() {
    if (reduceMotion.matches) return;
    staticEl.classList.remove('is-on');
    void staticEl.offsetWidth; // restart the CSS animation
    staticEl.classList.add('is-on');
  }

  // Rebuild only when the width changes: phones change the height while
  // scrolling (the address bar hides), and the city shouldn't jump.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.ceil(window.innerWidth / PIXEL) !== width) start();
    }, 150);
  });
  reduceMotion.addEventListener('change', start);

  return { start, setAccent, staticBurst };
})();
