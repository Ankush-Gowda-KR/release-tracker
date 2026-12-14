/* mascot.js: Rae Diode, the station's host. A full-body pixel character who
   lives on the page: she bops to a beat, walks and jumps along panels, runs to
   whatever you hover, points at it, and follows you when you scroll.

   How she's drawn: PARTS are small text grids, one letter per pixel, and
   PALETTE says what colour each letter is. A pose picks an arm and a leg part
   and says whether her head and body dip (the bop). Her other arm is the same
   grid flipped. Once the parts are stacked, a dark outline goes around her.

   How she moves: she stands on a "perch", an element with a data-perch
   attribute. data-perch="top" means on top of it, "floor" means on its
   bottom edge, inside it. She is positioned in page coordinates, so she
   scrolls with the content. */
const Rae = (function () {
  'use strict';

  const W = 34;
  const H = 52;

  const PARTS = {
    head: { x: 4, y: 0, rows: [
      '.........LLLLLLLL.........',
      '.......LL........LL.......',
      '.....LL............LL.....',
      '....L...hhhhhhhhhh...L....',
      '...L..hhhHHHHhhhhhhh..L...',
      '..L..hhHHHhhhhhhhhhhh..L..',
      '..L.hhHHhhhhhhhhhhhhhh.L..',
      '..L.hHhhhhhhhhhhhhhhhh.L..',
      '..L.hhhhhhhhhhhhhhhhhh.L..',
      '..L.hhhhhhhhhhhhhhhhhh.L..',
      '.WW.hphhhhshhhhshhhhch.WW.',
      'WWWWhphhhssshhssshhhchWWWW',
      'LWWGhphsssssssssssshchGWWL',
      'LxWGhpheeeesssseeeehchGWxL',
      'LWWGhphsiiwssssiiwshchGWWL',
      'LWWGhphsiiissssiiishchGWWL',
      'WWWWhphsbbssssssbbshchWWWW',
      '.GG.hphsssssmmssssshch.GG.',
      '....hph.ssssssssss.hch....',
      '....hph..ssssssss..hch....',
      '....pp....ssssss....cc....',
      '.....p.....SSSS.....c.....',
      '...........xxxx...........',
    ] },
    torso: { x: 10, y: 23, rows: [
      '.Adattttttdaa.',
      'AdaatYttYtaaAd',
      'daaAtYYtYtaAda',
      'aaAdtYYYYtAdaa',
      'aAdatYYtYtdaaA',
      'AdaatYttYtaaAd',
      'AAAAttttttAAAA',
      '....SSSSSS....',
      '....ssssss....',
      '...kkkzzkkk...',
      '...uuuuuuuu...',
      '..uUuuUUuuUu..',
      '..uUuuUUuuUu..',
      '.uuUuuUUuuUuu.',
      '.zzzzzzzzzzzz.',
    ] },
    legsStand: { x: 11, y: 38, rows: [
      '..ss....ss..',
      '..cc....cc..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..WW....WW..',
      '.WWWW..WWWW.',
      '.cccc..cccc.',
      'WWWWW..WWWWW',
      'GGGGG..GGGGG',
      'zzzzz..zzzzz',
      'zzzzz..zzzzz',
    ] },
    legsWalkA: { x: 10, y: 37, rows: [
      '..ss........',
      '..cc....ss..',
      '..qq....cc..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..WW....qq..',
      '.WWWW...WW..',
      '.cccc..WWWW.',
      'WWWWW..cccc.',
      'GGGGG..WWWWW',
      'zzzzz..GGGGG',
      'zzzzz..zzzzz',
      '.......zzzzz',
    ] },
    legsWalkB: { x: 12, y: 37, rows: [
      '........ss..',
      '..ss....cc..',
      '..cc....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....qq..',
      '..qq....WW..',
      '..WW...WWWW.',
      '.WWWW..cccc.',
      '.cccc..WWWWW',
      'WWWWW..GGGGG',
      'GGGGG..zzzzz',
      'zzzzz..zzzzz',
      'zzzzz.......',
    ] },
    legsTuck: { x: 10, y: 35, rows: [
      '..ss......ss..',
      '..cc......cc..',
      '..qq......qq..',
      '..qq......qq..',
      '..qq......qq..',
      '..qq......qq..',
      '..qq......qq..',
      '..WW......WW..',
      '.WWWW....WWWW.',
      '.cccc....cccc.',
      'WWWWW....WWWWW',
      'GGGGG....GGGGG',
      'zzzzz....zzzzz',
      'zzzzz....zzzzz',
    ] },
    armDown: { x: 24, y: 23, rows: [
      'aa.',
      'kaA',
      'kaA',
      'kaA',
      'kaA',
      'kaA',
      'kaA',
      '.WW',
      '.ss',
      '.ss',
    ] },
    armUp: { x: 24, y: 16, rows: [
      '.....ss',
      '.....ss',
      '.....WW',
      '....aA.',
      '...aA..',
      '..aA...',
      'aaA....',
      'aA.....',
    ] },
    armOut: { x: 24, y: 24, rows: [
      'aaaaaaaWss',
      'AAAAAAAWs.',
    ] },
    armWave: { x: 24, y: 16, rows: [
      '...ss',
      '...ss',
      '...WW',
      '...aA',
      '...aA',
      '...aA',
      '...aA',
      '...aA',
      'aaaa.',
      'AAAA.',
    ] },
  };

  const PALETTE = {
    k: '#0b0812',                               // outline, belt
    h: '#2b1745', H: '#5d3a92',                 // hair
    p: '#ff3d9a', c: '#00f0ff',                 // pink and cyan streaks, straps
    s: '#c98a62', S: '#a26a47', b: '#ff8fb3',   // skin, shadow, blush
    e: '#1b1030', i: '#00e5ff', w: '#ffffff',   // eyes
    m: '#b0204f',                               // mouth
    x: '#ff2a8a',                               // choker and little lights
    W: '#f4f6ff', G: '#aab2cc',                 // white chrome (headphones, boots)
    a: '#ff6ad5', A: '#8b5cf6', d: '#7ee8fa',   // holographic jacket
    t: '#15101f', Y: '#f3e600',                 // crop top, diode emblem
    u: '#17112a', U: '#2c2347', z: '#ff2a8a',   // skirt, pleats, neon hem and soles
    q: '#241a3a',                               // stockings
  };

  // The light band on her headphones ('L') cycles through these.
  const LIGHTS = ['#00f0ff', '#ff3d9a', '#f3e600'];

  // Poses: [her right arm (drawn flipped, on the viewer's left), her left arm],
  // which legs, and how far her head and body dip.
  const POSES = {
    idle:  { arms: ['armDown', 'armDown'], legs: 'legsStand', dip: 0 },
    bop:   { arms: ['armDown', 'armDown'], legs: 'legsStand', dip: 1 },
    walkA: { arms: ['armDown', 'armDown'], legs: 'legsWalkA', dip: 0 },
    walkB: { arms: ['armDown', 'armDown'], legs: 'legsWalkB', dip: 1 },
    point: { arms: ['armDown', 'armOut'],  legs: 'legsStand', dip: 0 },
    wave:  { arms: ['armDown', 'armWave'], legs: 'legsStand', dip: 0 },
    cheer: { arms: ['armUp', 'armUp'],     legs: 'legsStand', dip: 0, smile: true },
    jump:  { arms: ['armUp', 'armUp'],     legs: 'legsTuck',  dip: 0, smile: true },
  };

  // Face changes as [x, y, letter], before the head dips.
  const EYES_SHUT = [];
  for (const x0 of [12, 19]) {
    for (let x = x0; x < x0 + 3; x++) EYES_SHUT.push([x, 13, 's'], [x, 14, 'e'], [x, 15, 's']);
  }
  const MOUTH_OPEN = [[16, 17, 'e'], [17, 17, 'e'], [16, 18, 'm'], [17, 18, 'm']];
  const MOUTH_SMILE = [[15, 17, 'm'], [16, 17, 's'], [17, 17, 's'], [18, 17, 'm'], [16, 18, 'm'], [17, 18, 'm']];

  const BEAT = 500;          // ms per beat (120 BPM); she bops on every beat
  const WALK_SPEED = 260;    // px per second
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Phones have no spare margin, so there she only stands on spots marked
  // data-perch-phone, where she can't cover buttons or text.
  const narrow = window.matchMedia('(max-width: 640px)');
  const allowed = (el) => !narrow.matches || el.hasAttribute('data-perch-phone');

  /* ---------- Drawing ---------- */

  const frames = new Map(); // finished pixel grids, so each look is built once

  function compose(poseName, eyesShut, mouth) {
    const key = poseName + eyesShut + mouth;
    if (frames.has(key)) return frames.get(key);

    const pose = POSES[poseName];
    const grid = Array.from({ length: H }, () => new Array(W).fill('.'));
    const stamp = (part, dy, flip) => {
      part.rows.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '.') continue;
          const x = flip ? W - 1 - (part.x + c) : part.x + c;
          const y = part.y + r + dy;
          if (y >= 0 && y < H) grid[y][x] = row[c];
        }
      });
    };
    stamp(PARTS[pose.legs], 0, false);
    stamp(PARTS.torso, pose.dip, false);
    stamp(PARTS.head, pose.dip, false);
    stamp(PARTS[pose.arms[0]], pose.dip, true);
    stamp(PARTS[pose.arms[1]], pose.dip, false);

    const swaps = [];
    if (eyesShut) swaps.push(...EYES_SHUT);
    if (mouth === 'open') swaps.push(...MOUTH_OPEN);
    else if (mouth === 'smile' || pose.smile) swaps.push(...MOUTH_SMILE);
    swaps.forEach(([x, y, letter]) => { grid[y + pose.dip][x] = letter; });

    // Dark outline: every empty pixel that touches her becomes 'k'.
    const filled = grid.map((row) => row.map((letter) => letter !== '.'));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (filled[y][x]) continue;
        if ((filled[y - 1] && filled[y - 1][x]) || (filled[y + 1] && filled[y + 1][x]) || filled[y][x - 1] || filled[y][x + 1]) {
          grid[y][x] = 'k';
        }
      }
    }
    frames.set(key, grid);
    return grid;
  }

  // Rae is a hologram: every colour leans a little cyan.
  function mix(hex, toward, amount) {
    const a = parseInt(hex.slice(1), 16);
    const b = parseInt(toward.slice(1), 16);
    const channel = (shift) => Math.round(((a >> shift) & 255) * (1 - amount) + ((b >> shift) & 255) * amount);
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
  }
  const HOLO = {};
  for (const letter in PALETTE) HOLO[letter] = mix(PALETTE[letter], '#7ff9ff', 0.16);

  // Each sprite pixel is drawn as an s×s block of screen pixels. The bottom
  // row of every block is dimmer, which makes thin hologram scanlines. A
  // glitch slides a band of rows sideways for a moment.
  function paint(context, grid, light, s, glitch) {
    const line = Math.max(1, Math.round(s / 3));
    context.clearRect(0, 0, W * s, H * s);
    for (let y = 0; y < H; y++) {
      const shift = glitch && y >= glitch.from && y < glitch.to ? glitch.by * s : 0;
      for (let x = 0; x < W; x++) {
        const letter = grid[y][x];
        if (letter === '.') continue;
        context.fillStyle = letter === 'L' ? light : HOLO[letter];
        context.globalAlpha = 1;
        context.fillRect(x * s + shift, y * s, s, s - line);
        context.globalAlpha = 0.45;
        context.fillRect(x * s + shift, y * s + s - line, s, line);
      }
    }
    context.globalAlpha = 1;
  }

  // Draws one pose onto a canvas, at s screen pixels per sprite pixel.
  function renderPose(targetCanvas, poseName, options = {}) {
    const s = options.scale || 1;
    targetCanvas.width = W * s;
    targetCanvas.height = H * s;
    paint(targetCanvas.getContext('2d'), compose(poseName, Boolean(options.eyesShut), options.mouth || ''), LIGHTS[0], s);
  }

  /* ---------- State ---------- */

  let root = null;
  let canvas = null;
  let ctx = null;
  let bubble = null;
  let textEl = null;
  let size = { w: 0, h: 0 };
  let x = 0;
  let y = -9999;
  let facing = 1;            // 1 faces right, -1 faces left
  let perch = null;          // { el, fx, edge }
  let mode = 'idle';         // idle | walk | jump
  let jump = null;
  let action = null;         // a short pose after arriving: { pose, until }
  let onArrive = null;
  let perches = [];
  let lastMove = 0;
  let lastTick = 0;
  let eyesShut = false;
  let talking = false;
  let mouthOpen = false;
  let light = 0;
  let glitch = null;         // { from, to, by, until } while a glitch is showing
  let pixel = 1;             // screen pixels per sprite pixel
  let drawnKey = '';

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  // Her on-screen size comes from CSS; the canvas is drawn at the screen's
  // real pixel density so the scanlines stay crisp.
  function measure() {
    size = { w: canvas.offsetWidth, h: canvas.offsetHeight };
    pixel = Math.max(1, Math.round((size.w / W) * (window.devicePixelRatio || 1)));
    canvas.width = W * pixel;
    canvas.height = H * pixel;
    drawnKey = '';
  }

  // Where her top-left corner goes to stand on a perch, in page coordinates.
  function spotFor(target) {
    if (!target || !target.el.isConnected) return null;
    const r = target.el.getBoundingClientRect();
    if (!r.width) return null;
    const pageWidth = document.documentElement.clientWidth;
    // data-perch-inset lifts her off a floor (e.g. above the bar at the bottom).
    const edgeY = target.edge === 'floor' ? r.bottom - (Number(target.el.dataset.perchInset) || 6) : r.top + 2;
    return {
      x: clamp(r.left + window.scrollX + target.fx * r.width - size.w / 2, 0, pageWidth - size.w),
      y: edgeY + window.scrollY - size.h,
    };
  }

  function perchOf(el, fx) {
    const edge = el.dataset.perch === 'floor' ? 'floor' : 'top';
    const preferred = Number(el.dataset.perchX) || 0.84;
    return { el, edge, fx: fx ?? preferred };
  }

  /* ---------- Moving ---------- */

  function moveTo(target, then) {
    const goal = spotFor(target);
    perch = target;
    onArrive = then || null;
    action = null;
    lastMove = performance.now();
    if (!goal) return;
    if (reduceMotion.matches || y < -9000) {
      x = goal.x;
      y = goal.y;
      mode = 'idle';
      arrive(performance.now());
      return;
    }
    if (Math.abs(goal.x - x) > 2) facing = goal.x > x ? 1 : -1;
    if (Math.abs(goal.y - y) < 8) {
      mode = 'walk';
    } else {
      const dx = Math.abs(goal.x - x);
      const climb = Math.max(0, y - goal.y);
      mode = 'jump';
      jump = {
        fromX: x,
        fromY: y,
        start: performance.now(),
        duration: clamp(300 + Math.hypot(dx, goal.y - y) * 0.4, 340, 900),
        height: clamp(50 + dx * 0.12 + climb * 0.35, 50, 240),
      };
    }
  }

  // A little hop on the spot.
  function hop(then) {
    if (reduceMotion.matches || !perch) {
      if (then) arriveWith(then, performance.now());
      return;
    }
    mode = 'jump';
    jump = { fromX: x, fromY: y, start: performance.now(), duration: 420, height: 46 };
    onArrive = then || null;
  }

  function arrive(now) {
    mode = 'idle';
    if (onArrive) arriveWith(onArrive, now);
    onArrive = null;
  }

  function arriveWith(then, now) {
    if (then.face) facing = then.face;
    if (then.pose) action = { pose: then.pose, until: now + (then.hold || 1600) };
    if (then.say) say(then.say);
  }

  /* ---------- The frame loop ---------- */

  function tick(now) {
    requestAnimationFrame(tick);
    const elapsed = Math.min(64, now - (lastTick || now));
    lastTick = now;
    const goal = spotFor(perch);
    if (!goal) return;

    if (mode === 'jump') {
      const t = Math.min(1, (now - jump.start) / jump.duration);
      x = jump.fromX + (goal.x - jump.fromX) * t;
      y = jump.fromY + (goal.y - jump.fromY) * t - jump.height * 4 * t * (1 - t);
      if (t >= 1) arrive(now);
    } else if (mode === 'walk') {
      const step = (WALK_SPEED * elapsed) / 1000;
      const dx = goal.x - x;
      if (Math.abs(dx) <= step) {
        x = goal.x;
        arrive(now);
      } else {
        x += Math.sign(dx) * step;
      }
      y = goal.y; // stay on the edge even if the page moves
    } else {
      x = goal.x; // idle: stay glued to the perch
      y = goal.y;
      wander(now);
    }

    root.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    placeBubble();
    draw(now);
  }

  function poseAt(now) {
    if (mode === 'jump') return 'jump';
    if (mode === 'walk') return Math.floor(now / 130) % 2 ? 'walkA' : 'walkB';
    if (action && now < action.until) return action.pose;
    action = null;
    if (reduceMotion.matches) return 'idle';
    return now % BEAT < 130 ? 'bop' : 'idle';
  }

  function draw(now) {
    const pose = poseAt(now);
    const mouth = talking && mouthOpen ? 'open' : '';
    if (glitch && now > glitch.until) glitch = null;
    if (!glitch && !reduceMotion.matches && Math.random() < 0.004) { // now and then
      const from = Math.floor(Math.random() * (H - 8));
      glitch = { from, to: from + 2 + Math.floor(Math.random() * 6), by: Math.random() < 0.5 ? -1 : 1, until: now + 90 };
    }
    const key = pose + eyesShut + mouth + light + facing + (glitch ? glitch.from : '');
    if (key === drawnKey) return;
    drawnKey = key;
    canvas.style.transform = facing < 0 ? 'scaleX(-1)' : 'none';
    paint(ctx, compose(pose, eyesShut, mouth), LIGHTS[light], pixel, glitch);
  }

  // Every 9 to 15 quiet seconds she wanders: along her perch or to another one.
  let wanderAfter = 12000;
  function wander(now) {
    if (reduceMotion.matches || now - lastMove < wanderAfter) return;
    wanderAfter = 9000 + Math.random() * 6000;
    const visible = perches.filter(isVisible);
    if (visible.length > 1 && Math.random() < 0.45) {
      const others = visible.filter((el) => el !== perch.el);
      moveTo(perchOf(others[Math.floor(Math.random() * others.length)]), { pose: 'wave', hold: 900 });
    } else {
      moveTo({ ...perch, fx: 0.15 + Math.random() * 0.7 });
    }
  }

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.top > 70 && r.top < window.innerHeight - 90;
  }

  // When her perch scrolls out of view, she jumps to one you can see.
  let scrollTimer = 0;
  function onScroll() {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (!perch || mode !== 'idle') return;
      const r = perch.el.getBoundingClientRect();
      const top = perch.edge === 'floor' ? r.bottom - size.h : r.top - size.h;
      if (top > 40 && top < window.innerHeight - size.h) return; // still in view
      const middle = window.innerHeight * 0.45;
      const best = perches
        .filter(isVisible)
        .sort((a, b) => Math.abs(a.getBoundingClientRect().top - middle) - Math.abs(b.getBoundingClientRect().top - middle))[0];
      if (best) moveTo(perchOf(best));
    }, 160);
  }

  /* ---------- Talking ---------- */

  let typing = 0;
  let quietTimer = 0;
  let nextTimer = 0;
  let getLines = () => [];
  let lineIndex = 0;

  function say(text) {
    clearInterval(typing);
    clearTimeout(quietTimer);
    clearTimeout(nextTimer);
    root.classList.add('is-talking');
    if (reduceMotion.matches) {
      textEl.textContent = text;
      finishLine();
      return;
    }
    talking = true;
    let shown = 0;
    textEl.textContent = '';
    typing = setInterval(() => {
      shown++;
      textEl.textContent = text.slice(0, shown);
      mouthOpen = Math.floor(shown / 3) % 2 === 0;
      if (shown >= text.length) {
        clearInterval(typing);
        talking = false;
        finishLine();
      }
    }, 28);
  }

  // Her bubble stays up for a while, then hides; a new line comes later.
  function finishLine() {
    quietTimer = setTimeout(() => root.classList.remove('is-talking'), 5200);
    nextTimer = setTimeout(nextLine, 13000);
  }

  function nextLine() {
    const lines = getLines();
    if (!lines.length) return;
    lineIndex = (lineIndex + 1) % lines.length;
    say(lines[lineIndex]);
  }

  // Each page hands her a function that builds her lines from the live data.
  function setLines(provider) {
    getLines = provider;
    lineIndex = 0;
    const lines = provider();
    if (lines.length) say(lines[0]);
  }

  // Keeps the speech bubble above her head and inside the screen.
  function placeBubble() {
    if (!root.classList.contains('is-talking')) return;
    const width = bubble.offsetWidth;
    const viewLeft = x - window.scrollX;
    const ideal = size.w / 2 - width / 2;
    const left = clamp(viewLeft + ideal, 8, document.documentElement.clientWidth - width - 8) - viewLeft;
    bubble.style.left = left + 'px';
    bubble.style.setProperty('--tail', clamp(size.w / 2 - left, 14, width - 14) + 'px');
  }

  /* ---------- What the page can ask her to do ---------- */

  // Go and stand on (or in) an element, then point and say something.
  // fx (0–1) is where along the element she stands; each perch has a default.
  function visit(el, text, pose = 'point', fx) {
    if (!el) return;
    if (!allowed(el)) { // on a phone: answer from where she stands
      if (text) say(text);
      return;
    }
    const target = perchOf(el, fx);
    const goal = spotFor(target);
    if (!goal) return;
    // Point toward the middle of the thing she's standing on.
    const r = el.getBoundingClientRect();
    const face = goal.x + size.w / 2 > r.left + window.scrollX + r.width / 2 ? -1 : 1;
    moveTo(target, { pose, say: text, face, hold: 2200 });
  }

  // A new page: she drops in from above onto its first perch.
  function enter(list) {
    perches = [...list].filter(allowed);
    if (!perches.length) perches = [...list].slice(0, 1);
    if (!perches.length) return;
    const target = perchOf(perches[0]);
    const goal = spotFor(target);
    if (!goal) return;
    if (!reduceMotion.matches && y > -9000) {
      x = goal.x;
      y = window.scrollY - size.h - 20;
    }
    moveTo(target, { pose: 'wave', hold: 1000 });
  }

  function cheer(text) {
    if (text) say(text);
    hop({ pose: 'cheer', hold: 900 });
  }

  function init(rootEl) {
    root = rootEl;
    canvas = root.querySelector('canvas');
    ctx = canvas.getContext('2d');
    bubble = root.querySelector('.rae__bubble');
    textEl = root.querySelector('.rae__text');
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    root.querySelector('.rae__body').addEventListener('click', () => {
      hop({ pose: 'wave', hold: 900 });
      nextLine();
    });

    // Blinking and the headphone lights stop when motion is reduced.
    (function blink() {
      setTimeout(() => {
        if (!reduceMotion.matches) {
          eyesShut = true;
          setTimeout(() => { eyesShut = false; }, 140);
        }
        blink();
      }, 2000 + Math.random() * 4000);
    })();
    setInterval(() => {
      if (!reduceMotion.matches) light = (light + 1) % LIGHTS.length;
    }, 700);

    requestAnimationFrame(tick);
  }

  return { init, enter, visit, cheer, say, setLines, renderPose };
})();
