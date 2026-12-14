/* mascot.js: Rae Diode, the station's host, an illustrated character who
   lives on the page. She bops to the beat, walks and jumps along panels, runs
   to what you hover and points at it, cheers when you tune in, dances while
   music plays, and follows you as you scroll.

   How she's drawn: one SVG, split into parts like a puppet (head, two arms
   with elbows, two legs). Each part turns around its joint. A pose is a set of
   joint angles; every frame the joints ease toward the pose, so she moves
   smoothly from one pose to the next.

   How she moves: she stands on a "perch", an element with a data-perch
   attribute: "top" means on top of it, "floor" means on its bottom edge,
   inside it. She's positioned in page coordinates, so she scrolls with the
   content. */
const Rae = (function () {
  'use strict';

  /* ---------- Her drawing (SVG, in a 148 × 214 box) ---------- */

  // One leg, drawn hanging down from the hip at (0, 0).
  const LEG = `
    <rect x="-4.8" y="-2" width="9.6" height="50" rx="4.8" fill="#2a1f44" stroke="#120c1e" stroke-width=".8"/>
    <rect x="-5" y="16" width="10" height="2.4" rx="1.2" fill="#ff4f8b"/>
    <path d="M-6.5 40h13l1 26 3 2v8h-19v-8l2.5-2z" fill="url(#raeChrome)" stroke="#2a2440" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M-6 48h12M-6 55h12M-6 62h12" stroke="#a7aed0" stroke-width="1"/>
    <rect x="-10" y="74" width="21" height="5" rx="2" fill="#ff4f8b"/>`;

  // One arm, hanging from the shoulder at (0, 0); the forearm turns at the elbow.
  const arm = (fore) => `
    <rect x="-5.5" y="-3" width="11" height="29" rx="5.5" fill="url(#raeJacket)" stroke="#2a1650" stroke-width=".9"/>
    <rect x="-5.8" y="21" width="11.6" height="4" rx="2" fill="#fff" opacity=".9"/>
    <g data-joint="${fore}" transform="translate(0 25)">
      <rect x="-3.8" y="-1" width="7.6" height="22" rx="3.8" fill="url(#raeSkin)" stroke="#9a5f3d" stroke-width=".6"/>
      <rect x="-4.3" y="14" width="8.6" height="2.6" rx="1.3" fill="#ffb547"/>
      <circle cx="0" cy="23" r="4.4" fill="url(#raeSkin)" stroke="#9a5f3d" stroke-width=".6"/>
    </g>`;

  // One eye; side is -1 for the eye on the viewer's left, 1 for the right.
  const eye = (x, side) => `
    <ellipse cx="${x}" cy="-27" rx="5.2" ry="6" fill="#fff"/>
    <ellipse cx="${x - side * 0.6}" cy="-26.4" rx="3.9" ry="4.7" fill="url(#raeIris)"/>
    <ellipse cx="${x - side * 0.6}" cy="-26" rx="1.5" ry="2.1" fill="#1a0b33"/>
    <circle cx="${x - 1}" cy="-28.6" r="1.3" fill="#fff"/>
    <circle cx="${x + 1.6}" cy="-24.6" r=".6" fill="#fff"/>
    <path d="M${x + side * 6} -28.4Q${x} -35 ${x - side * 5.6} -29.4M${x + side * 6} -28.4l${side * 2} -2" stroke="#1a0f2b" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;

  const SVG = `
<svg class="rae__svg" viewBox="-14 -4 148 214" aria-hidden="true">
  <defs>
    <linearGradient id="raeHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1652"/><stop offset=".6" stop-color="#6a2fb8"/><stop offset="1" stop-color="#ff5aa8"/></linearGradient>
    <linearGradient id="raeJacket" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8ad0"/><stop offset=".55" stop-color="#9d72ff"/><stop offset="1" stop-color="#ffb08a"/></linearGradient>
    <linearGradient id="raeSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a57c"/><stop offset="1" stop-color="#c0835a"/></linearGradient>
    <radialGradient id="raeIris" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ffe0f4"/><stop offset=".5" stop-color="#b46cff"/><stop offset="1" stop-color="#3a1a7a"/></radialGradient>
    <linearGradient id="raeChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b8bfd8"/></linearGradient>
  </defs>
  <ellipse cx="60" cy="207" rx="30" ry="3.5" fill="rgba(0,0,0,.45)"/>
  <g data-joint="fig">
    <g data-joint="hairBack" transform="translate(60 64)">
      <path d="M-19-30C-24-4-26 28-20 54-14 62-4 64 0 64 4 64 14 62 20 54 26 28 24-4 19-30Z" fill="url(#raeHair)" stroke="#1d1035" stroke-width="1"/>
    </g>
    <g data-joint="legA" transform="translate(53 126)">${LEG}</g>
    <g data-joint="legB" transform="translate(67 126)">${LEG}</g>
    <path d="M55.5 56h9v24h-9z" fill="url(#raeSkin)"/>
    <path d="M55.5 56h9v5h-9z" fill="#9a5f3d" opacity=".45"/>
    <path d="M47 80h26l-1 24H48z" fill="#17121f" stroke="#0c0814" stroke-width=".8"/>
    <path d="M57 88v8l5.5-4zM63.5 88v8" fill="#ffd23f" stroke="#ffd23f" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M49 104h22l-1 10H50z" fill="url(#raeSkin)"/>
    <path d="M49.5 116h21l6.5 22H43z" fill="#1b1528" stroke="#0c0814" stroke-width=".8"/>
    <path d="M54 116l-3 22M60 116v22M66 116l3 22" stroke="#352c52" stroke-width=".9"/>
    <path d="M43 138h34" stroke="#ff4f8b" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="49" y="112" width="22" height="4.2" rx="1" fill="#0c0814"/>
    <rect x="58" y="112.4" width="4" height="3.4" rx=".6" fill="#ffd23f"/>
    <path d="M47 79C42 79 38 82 37 87l-1 17c4 2 9 2 13 1l.5-17z" fill="url(#raeJacket)" stroke="#2a1650" stroke-width=".9"/>
    <path d="M73 79c5 0 9 3 10 8l1 17c-4 2-9 2-13 1l-.5-17z" fill="url(#raeJacket)" stroke="#2a1650" stroke-width=".9"/>
    <path d="M47 79c5 5 21 5 26 0l-2.5-2.5c-5 3-16 3-21 0z" fill="#fff" opacity=".92"/>
    <rect x="55" y="70" width="10" height="2.6" rx="1.3" fill="#1a0f2b"/>
    <circle cx="60" cy="74" r="1.5" fill="#ff4f8b"/>
    <path d="M40 90c2-4 5-6 8-6" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none" stroke-linecap="round"/>
    <g transform="translate(42 83)"><g data-joint="aUpper">${arm('aFore')}</g></g>
    <g transform="translate(78 83)"><g data-joint="bUpper">${arm('bFore')}</g></g>
    <g data-joint="head" transform="translate(60 64)">
      <path d="M-17-30C-17-44-9-50 0-50 9-50 17-44 17-30 17-18 10-8 0-6-10-8-17-18-17-30Z" fill="url(#raeSkin)" stroke="#9a5f3d" stroke-width=".8"/>
      <ellipse cx="-10.5" cy="-19" rx="3" ry="1.6" fill="#ff7aa8" opacity=".5"/>
      <ellipse cx="10.5" cy="-19" rx="3" ry="1.6" fill="#ff7aa8" opacity=".5"/>
      <g class="rae__eyes-open">${eye(-7.5, -1)}${eye(7.5, 1)}</g>
      <path class="rae__eyes-shut" d="M-12.8-26q5.3 2.6 10.6 0M2.2-26q5.3 2.6 10.6 0" stroke="#1a0f2b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M-12-35.5q4.5-2.2 9-.6M3-36.1q4.5-1.6 9 .6" stroke="#2b1652" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M-.4-19.6q1.2.9.5 1.8" stroke="#9a5f3d" stroke-width=".9" fill="none" stroke-linecap="round"/>
      <path class="rae__mouth rae__mouth--rest" d="M-3.2-13.2q3.2 2 6.4 0" stroke="#8a2448" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g class="rae__mouth rae__mouth--talk"><ellipse cx="0" cy="-12.6" rx="2.5" ry="2.1" fill="#5a1230"/><ellipse cx="0" cy="-11.6" rx="1.5" ry=".8" fill="#ff7aa8"/></g>
      <path class="rae__mouth rae__mouth--smile" d="M-4.4-14q4.4 5.4 8.8 0q-4.4 1.6-8.8 0z" fill="#6a1434" stroke="#6a1434" stroke-width=".6" stroke-linejoin="round"/>
      <path d="M-19.5-30C-21.5-47-12-57 0-57S21.5-47 19.5-30L16.5-31.5C15.5-38 12.5-40.5 9-41.5L8-34 4.2-42.5 0-36.2-4.2-42.5-6.4-35-10-41.5C-13.4-40.5-16-37.6-16.4-31.5Z" fill="url(#raeHair)" stroke="#1d1035" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-19.5-32C-21.5-21-20.5-11-16.5-3L-13.2-5C-15.4-13-15.6-22-14.6-30Z" fill="url(#raeHair)" stroke="#1d1035" stroke-width=".9"/>
      <path d="M19.5-32C21.5-21 20.5-11 16.5-3L13.2-5C15.4-13 15.6-22 14.6-30Z" fill="url(#raeHair)" stroke="#1d1035" stroke-width=".9"/>
      <path d="M-9-52.5c4-2 10-2 14 .5" stroke="#d8b4ff" stroke-width="1.3" fill="none" opacity=".7" stroke-linecap="round"/>
      <path d="M15.6-31c1 8 1 16-1.2 24" stroke="#ff9fd2" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M-19.5-36C-20-58 20-58 19.5-36" stroke="url(#raeChrome)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <rect x="-25" y="-39" width="10.5" height="20" rx="5" fill="url(#raeChrome)" stroke="#2a2440" stroke-width=".9"/>
      <rect x="14.5" y="-39" width="10.5" height="20" rx="5" fill="url(#raeChrome)" stroke="#2a2440" stroke-width=".9"/>
      <rect class="rae__light" x="-23.2" y="-35" width="2.4" height="12" rx="1.2" fill="#ff4f8b"/>
      <rect class="rae__light" x="20.8" y="-35" width="2.4" height="12" rx="1.2" fill="#ff4f8b"/>
      <path class="rae__light" d="M-13-60q13-8 26 0" stroke="#ffb547" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M20-39l4.5-8" stroke="#b8bfd8" stroke-width="1.2" stroke-linecap="round"/>
      <circle class="rae__light" cx="24.8" cy="-47.6" r="1.6" fill="#ffb547"/>
    </g>
  </g>
</svg>`;

  /* ---------- Poses: joint angles in degrees ---------- */

  // Arm A is on the viewer's left, arm B on the right; sh = shoulder,
  // el = elbow. Legs turn at the hip. Positive angles turn clockwise.
  const POSES = {
    idle:  { aSh: 10,  aEl: -14, bSh: -10,  bEl: 14,  legA: 0,  legB: 0,   head: 0 },
    point: { aSh: 12,  aEl: -14, bSh: -100, bEl: -4,  legA: 0,  legB: 0,   head: -5 },
    wave:  { aSh: 12,  aEl: -14, bSh: -155, bEl: -20, legA: 0,  legB: 0,   head: 4 },
    cheer: { aSh: 160, aEl: 16,  bSh: -160, bEl: -16, legA: 0,  legB: 0,   head: 0 },
    jump:  { aSh: 150, aEl: 34,  bSh: -150, bEl: -34, legA: 16, legB: -16, head: 0 },
  };
  const SMILING = ['cheer', 'jump', 'dance'];

  let beat = 500;            // ms per beat (120 BPM); the music changes it
  let dancing = false;       // true while a track plays
  const WALK_SPEED = 300;    // px per second
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Phones have no spare margin, so there she only stands on spots marked
  // data-perch-phone, where she can't cover buttons or text.
  const narrow = window.matchMedia('(max-width: 640px)');
  const allowed = (el) => !narrow.matches || el.hasAttribute('data-perch-phone');

  /* ---------- State ---------- */

  let root = null;
  let svg = null;
  const joints = {};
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
  let talking = false;
  let mouthOpen = false;
  let blinking = false;
  let face = '';             // the classes last set on the SVG, to skip repeats
  const angles = { ...POSES.idle };

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function measure() {
    const r = svg.getBoundingClientRect();
    size = { w: r.width, h: r.height };
  }

  // Where her top-left corner goes to stand on a perch, in page coordinates.
  function spotFor(target) {
    if (!target || !target.el.isConnected) return null;
    const r = target.el.getBoundingClientRect();
    if (!r.width) return null;
    const pageWidth = document.documentElement.clientWidth;
    // data-perch-inset lifts her off a floor (e.g. above the bar at the bottom).
    const edgeY = target.edge === 'floor' ? r.bottom - (Number(target.el.dataset.perchInset) || 6) : r.top + 4;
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
        duration: clamp(320 + Math.hypot(dx, goal.y - y) * 0.4, 360, 900),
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
    jump = { fromX: x, fromY: y, start: performance.now(), duration: 440, height: 46 };
    onArrive = then || null;
  }

  function arrive(now) {
    mode = 'idle';
    if (onArrive) arriveWith(onArrive, now);
    onArrive = null;
    keepInView(); // the page may have scrolled while she was in the air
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
    pose(now);
  }

  function poseName(now) {
    if (mode === 'jump') return 'jump';
    if (mode === 'walk') return 'walk';
    if (action && now < action.until) return action.pose;
    action = null;
    return dancing ? 'dance' : 'idle';
  }

  // Works out the joint angles for this moment and eases her toward them.
  function pose(now) {
    const name = poseName(now);
    const still = reduceMotion.matches;
    const target = { ...(POSES[name] || POSES.idle) };
    let bob = 0;
    let hips = 0;
    const phase = (now % beat) / beat;               // 0 to 1 through each beat
    const swing = Math.sin((now / beat) * Math.PI);  // -1 to 1, one swing per beat

    if (!still) {
      if (name === 'walk') {
        const s = Math.sin(now / 95);
        Object.assign(target, { legA: 18 * s, legB: -18 * s, aSh: 10 - 16 * s, bSh: -10 - 16 * s });
        bob = Math.abs(s) * 1.8;
      } else if (name === 'wave') {
        target.bEl = -20 + 28 * Math.sin(now / 85);
      } else if (name === 'dance') { // arms take turns up, hips sway, bounce on the beat
        Object.assign(target, {
          aSh: 40 + 80 * Math.max(0, swing), aEl: 34,
          bSh: -40 - 80 * Math.max(0, -swing), bEl: -34,
          legA: 6 * swing, legB: 6 * swing, head: 7 * swing,
        });
        hips = 5 * swing;
        bob = 3.5 * Math.max(0, 1 - phase * 3);
      } else if (name === 'idle') { // a small bop on every beat
        bob = 2 * Math.max(0, 1 - phase * 4);
        target.head = Math.floor(now / beat) % 2 ? 2 : -2;
      }
    }

    const ease = still ? 1 : 0.28;
    for (const key in target) angles[key] += (target[key] - angles[key]) * ease;
    const sway = still ? 0 : Math.sin(now / 700) * 2;

    joints.fig.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) rotate(${hips.toFixed(2)} 60 130)`);
    joints.head.setAttribute('transform', `translate(60 64) rotate(${angles.head.toFixed(2)})`);
    joints.hairBack.setAttribute('transform', `translate(60 64) rotate(${(angles.head * 0.7 + sway).toFixed(2)})`);
    joints.aUpper.setAttribute('transform', `rotate(${angles.aSh.toFixed(2)})`);
    joints.aFore.setAttribute('transform', `translate(0 25) rotate(${angles.aEl.toFixed(2)})`);
    joints.bUpper.setAttribute('transform', `rotate(${angles.bSh.toFixed(2)})`);
    joints.bFore.setAttribute('transform', `translate(0 25) rotate(${angles.bEl.toFixed(2)})`);
    joints.legA.setAttribute('transform', `translate(53 126) rotate(${angles.legA.toFixed(2)})`);
    joints.legB.setAttribute('transform', `translate(67 126) rotate(${angles.legB.toFixed(2)})`);

    const mouth = talking && mouthOpen ? 'talk' : SMILING.includes(name) ? 'smile' : 'rest';
    const classes = `rae__svg mouth-${mouth}${blinking ? ' is-blink' : ''}`;
    if (classes !== face) {
      face = classes;
      svg.setAttribute('class', classes);
    }
    svg.style.transform = facing < 0 ? 'scaleX(-1)' : '';
  }

  // Every 9 to 15 quiet seconds she wanders: along her perch or to another one.
  let wanderAfter = 12000;
  function wander(now) {
    if (reduceMotion.matches || dancing || now - lastMove < wanderAfter) return;
    wanderAfter = 9000 + Math.random() * 6000;
    const visible = perches.filter(isVisible);
    if (visible.length > 1 && Math.random() < 0.45) {
      const others = visible.filter((el) => el !== perch.el);
      moveTo(perchOf(others[Math.floor(Math.random() * others.length)]), { pose: 'wave', hold: 900 });
    } else {
      moveTo({ ...perch, fx: 0.15 + Math.random() * 0.7 });
    }
  }

  // Room above her head for the speech bubble.
  const HEADROOM = 110;

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    const standsAt = el.dataset.perch === 'floor' ? r.bottom : r.top;
    return r.width > 0 && standsAt - size.h > HEADROOM && standsAt < window.innerHeight - 40;
  }

  // If her perch has left the screen (or is too high for her bubble), she
  // jumps to one you can see.
  function keepInView() {
    if (!perch || mode !== 'idle' || isVisible(perch.el)) return;
    const middle = window.innerHeight * 0.55;
    const best = perches
      .filter(isVisible)
      .sort((a, b) => Math.abs(a.getBoundingClientRect().top - middle) - Math.abs(b.getBoundingClientRect().top - middle))[0];
    if (best) moveTo(perchOf(best));
  }

  let scrollTimer = 0;
  function onScroll() {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(keepInView, 160);
  }

  /* ---------- Blinking ---------- */

  (function blink() {
    setTimeout(() => {
      if (!reduceMotion.matches) {
        blinking = true;
        setTimeout(() => { blinking = false; }, 130);
      }
      blink();
    }, 2200 + Math.random() * 3800);
  })();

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
    }, 26);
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
  function visit(el, text, poseAfter = 'point', fx) {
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
    const toward = goal.x + size.w / 2 > r.left + window.scrollX + r.width / 2 ? -1 : 1;
    moveTo(target, { pose: poseAfter, say: text, face: toward, hold: 2200 });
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

  // While music plays she dances to its tempo (beats per minute).
  function dance(on, bpm) {
    dancing = Boolean(on);
    beat = on && bpm ? 60000 / bpm : 500;
  }

  function init(rootEl) {
    root = rootEl;
    const body = root.querySelector('.rae__body');
    body.innerHTML = SVG;
    svg = body.querySelector('svg');
    svg.querySelectorAll('[data-joint]').forEach((el) => { joints[el.dataset.joint] = el; });
    bubble = root.querySelector('.rae__bubble');
    textEl = root.querySelector('.rae__text');
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    body.addEventListener('click', () => {
      hop({ pose: 'wave', hold: 900 });
      nextLine();
    });
    requestAnimationFrame(tick);
  }

  return { init, enter, visit, cheer, dance, say, setLines };
})();
