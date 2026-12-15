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

  // She's a hologram: pink and blue light with bright edges, standing in the
  // beam of a little projector. The scan lines, glow and flicker come from CSS,
  // so the drawing itself stays simple.

  // Where her joints are, in the SVG box: neck, shoulders, hips.
  const NECK = [60, 50];
  const SHOULDERS = [[44, 58], [76, 58]];
  const HIPS = [[54, 104], [66, 104]];
  const HEAD_SCALE = 0.92;

  const EDGE = 'stroke="#eef3ff" stroke-opacity=".85"'; // the bright rim of a hologram
  const INK = '#1b1f5e';                                  // her eyes, brows and mouth

  // One leg, hanging from the hip at (0, 0): stocking, garter band, platform boot.
  const LEG = `
    <path d="M-5.5 0C-6 16-5 32-3.8 46-3.4 60-3 74-2.6 86H2.6C3 74 3.4 60 3.8 46 5 32 6 16 5.5 0Z" fill="url(#raeDark)" ${EDGE} stroke-width=".8"/>
    <rect x="-5.6" y="16" width="11.2" height="2.4" rx="1.2" fill="#ff5fbf"/>
    <path d="M-4.6 70H4.6L5.2 92 7.6 94V100H-6.6V94L-5.2 92Z" fill="url(#raeChrome)" ${EDGE} stroke-width=".8" stroke-linejoin="round"/>
    <path d="M-4.4 77H4.4M-4.6 84H4.6" stroke="#8fa6ff" stroke-width="1"/>
    <rect x="-7" y="99" width="15" height="3.2" rx="1.4" fill="#ff5fbf"/>`;

  // One arm, hanging from the shoulder at (0, 0); the forearm turns at the elbow.
  const arm = (fore) => `
    <path d="M-4.6-2C-5.2 6-4.4 16-3.8 24H3.8C4.4 16 5.2 6 4.6-2 3-4.5-3-4.5-4.6-2Z" fill="url(#raeJacket)" ${EDGE} stroke-width=".8"/>
    <rect x="-4.4" y="20" width="8.8" height="4" rx="2" fill="#fff"/>
    <g data-joint="${fore}" transform="translate(0 24)">
      <path d="M-3.2 0L-2.5 18H2.5L3.2 0Z" fill="url(#raeSkin)" ${EDGE} stroke-width=".6" stroke-linejoin="round"/>
      <rect x="-3.2" y="12.5" width="6.4" height="2.2" rx="1.1" fill="#8fb8ff"/>
      <ellipse cx="0" cy="21" rx="3" ry="3.8" fill="url(#raeSkin)" ${EDGE} stroke-width=".6"/>
    </g>`;

  // One anime eye; s is -1 for the eye on the viewer's left, 1 for the right.
  const eye = (x, s) => `
    <path d="M${x + s * 4.8} -21.4Q${x} -27.6 ${x - s * 4.2} -22.6Q${x - s * 3.8} -16.2 ${x} -15.8Q${x + s * 4.4} -16 ${x + s * 4.8} -21.4Z" fill="#fff"/>
    <ellipse cx="${x - s * 0.3}" cy="-19.9" rx="3.3" ry="4" fill="url(#raeIris)"/>
    <ellipse cx="${x - s * 0.3}" cy="-19.5" rx="1.3" ry="2" fill="${INK}"/>
    <ellipse cx="${x - 1.2}" cy="-21.8" rx="1.3" ry="1" fill="#fff"/>
    <circle cx="${x + 1.1}" cy="-17.4" r=".55" fill="#fff"/>
    <path d="M${x + s * 5.4} -21.2Q${x} -28.4 ${x - s * 4.6} -22.8M${x + s * 5.4} -21.2l${s * 1.9} -1.3" stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M${x + s * 3.8} -16.2q${-s * 2} 1 ${-s * 4} .5" stroke="${INK}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".55"/>`;

  const SVG = `
<svg class="rae__svg" viewBox="-14 -4 148 214" aria-hidden="true">
  <defs>
    <linearGradient id="raeHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6bff"/><stop offset=".55" stop-color="#8a7dff"/><stop offset="1" stop-color="#ff6ec7"/></linearGradient>
    <linearGradient id="raeJacket" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fd2"/><stop offset=".55" stop-color="#8a9bff"/><stop offset="1" stop-color="#9fd0ff"/></linearGradient>
    <linearGradient id="raeSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe4f3"/><stop offset="1" stop-color="#dfe6ff"/></linearGradient>
    <linearGradient id="raeDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3549c9"/><stop offset="1" stop-color="#222f8f"/></linearGradient>
    <linearGradient id="raeIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3ab8"/><stop offset=".55" stop-color="#5b8cff"/><stop offset="1" stop-color="#ffc4ee"/></linearGradient>
    <linearGradient id="raeChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c3d2ff"/></linearGradient>
    <linearGradient id="raeBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8cff" stop-opacity="0"/><stop offset="1" stop-color="#5b8cff" stop-opacity=".36"/></linearGradient>
  </defs>
  <path d="M53 205H67L92 64H28Z" fill="url(#raeBeam)"/>
  <ellipse cx="60" cy="205" rx="17" ry="3.2" fill="#16226e" stroke="#ff5fbf" stroke-width="1.3"/>
  <ellipse cx="60" cy="205" rx="9" ry="1.5" fill="#ffd6f5"/>
  <g data-joint="fig">
    <g data-joint="hairBack" transform="translate(${NECK}) scale(${HEAD_SCALE})">
      <path d="M-17-34C-24-10-22 30-16 56Q-12 51-9 57Q-5 51-1 58Q3 51 7 57Q11 51 16 56C22 30 24-10 17-34Z" fill="url(#raeHair)" ${EDGE} stroke-width="1"/>
    </g>
    <g data-joint="legA" transform="translate(${HIPS[0]})">${LEG}</g>
    <g data-joint="legB" transform="translate(${HIPS[1]})">${LEG}</g>
    <path d="M56.5 44h7v14h-7z" fill="url(#raeSkin)"/>
    <path d="M56.5 44h7v4c-2.2 1.2-4.8 1.2-7 0z" fill="#7f95ff" opacity=".45"/>
    <path d="M50 57C54 59.5 66 59.5 70 57L71 74C68 77.5 52 77.5 49 74Z" fill="url(#raeDark)" ${EDGE} stroke-width=".8"/>
    <path d="M57.4 63.5v6l4.4-3zM62.6 63.5v6" fill="#ff5fbf" stroke="#ff5fbf" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M50.5 74.5h19l-1 17.5h-17z" fill="url(#raeSkin)"/>
    <path d="M59.6 84h.8" stroke="#7f95ff" stroke-width=".8" stroke-linecap="round"/>
    <path d="M51 93h18l7 23H44z" fill="url(#raeDark)" ${EDGE} stroke-width=".8"/>
    <path d="M55 93l-3 23M60 93v23M65 93l3 23" stroke="#6f8dff" stroke-width=".9"/>
    <path d="M44 116h32" stroke="#ff5fbf" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="50.5" y="90.6" width="19" height="3.6" rx="1" fill="${INK}"/>
    <rect x="58" y="90.9" width="4" height="3" rx=".6" fill="#8fb8ff"/>
    <path d="M44 57C40.5 58 38.5 61 38.5 66L39.5 80C42.5 82 46.5 82 49.5 80L50.5 60Z" fill="url(#raeJacket)" ${EDGE} stroke-width=".8"/>
    <path d="M76 57C79.5 58 81.5 61 81.5 66L80.5 80C77.5 82 73.5 82 70.5 80L69.5 60Z" fill="url(#raeJacket)" ${EDGE} stroke-width=".8"/>
    <path d="M49 57C54 61 66 61 71 57L69 54.5C64 57.5 56 57.5 51 54.5Z" fill="#fff"/>
    <rect x="56" y="50.5" width="8" height="2.2" rx="1.1" fill="${INK}"/>
    <circle cx="60" cy="53.6" r="1.2" fill="#ff5fbf"/>
    <path d="M41 66c1.6-3.4 4-5.2 6.6-5.2" stroke="#fff" stroke-width="1.1" opacity=".6" fill="none" stroke-linecap="round"/>
    <g transform="translate(${SHOULDERS[0]})"><g data-joint="aUpper">${arm('aFore')}</g></g>
    <g transform="translate(${SHOULDERS[1]})"><g data-joint="bUpper">${arm('bFore')}</g></g>
    <g data-joint="head" transform="translate(${NECK}) scale(${HEAD_SCALE})">
      <path d="M-15-30C-15-44-8-49 0-49 8-49 15-44 15-30 15-22 13-15 9-10 6-6 3-3.5 0-3-3-3.5-6-6-9-10-13-15-15-22-15-30Z" fill="url(#raeSkin)" ${EDGE} stroke-width=".8"/>
      <ellipse cx="-8.6" cy="-13.4" rx="2.8" ry="1.3" fill="#ff7aa8" opacity=".5"/>
      <ellipse cx="8.6" cy="-13.4" rx="2.8" ry="1.3" fill="#ff7aa8" opacity=".5"/>
      <g class="rae__eyes-open">${eye(-6.5, -1)}${eye(6.5, 1)}</g>
      <path class="rae__eyes-shut" d="M-10.8-20q4.3 2.4 8.6 0M2.2-20q4.3 2.4 8.6 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M.3-13.6q.9.6.3 1.4" stroke="#9aa8ff" stroke-width=".8" fill="none" stroke-linecap="round"/>
      <path class="rae__mouth rae__mouth--rest" d="M-2.2-8.2q2.2 1.4 4.4 0" stroke="#a3245f" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <g class="rae__mouth rae__mouth--talk"><path d="M-2.3-8.9Q0-9.4 2.3-8.9Q1.7-5.7 0-5.7Q-1.7-5.7-2.3-8.9Z" fill="#6a1440"/><path d="M-1.3-6.5Q0-7.5 1.3-6.5Q0-5.8-1.3-6.5Z" fill="#ff7aa8"/></g>
      <path class="rae__mouth rae__mouth--smile" d="M-3.2-8.9q3.2 4 6.4 0q-3.2 1.2-6.4 0z" fill="#6a1440"/>
      <path d="M-17-30C-18-46-9-53 0-53 9-53 18-46 17-30Q16-28 15.4-26Q13.4-30.4 10.4-32Q9.8-28.4 7.8-26.2Q6.4-31 2.8-32.6Q1.8-28.8-.4-26.4Q-2.2-31-5.6-32.4Q-6.4-28.6-8.6-26.2Q-10.2-30.6-13.2-31.8Q-14.2-28.6-15.4-26.6Q-16.2-28.4-17-30Z" fill="url(#raeHair)" ${EDGE} stroke-width="1" stroke-linejoin="round"/>
      <path d="M-10-28.4q3.4-1.6 6.8-.6M3.2-29q3.4-1 6.8.6" stroke="${INK}" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M-17-31C-19-20-18-8-15 2L-12-2C-13.5-10-14-20-13.5-29Z" fill="url(#raeHair)" ${EDGE} stroke-width=".9"/>
      <path d="M17-31C19-20 18-8 15 2L12-2C13.5-10 14-20 13.5-29Z" fill="url(#raeHair)" ${EDGE} stroke-width=".9"/>
      <path d="M-8-49c4-2 9-2 13 .5" stroke="#dbe6ff" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/>
      <path d="M14-30c1 8 1 16-1 26" stroke="#ff9fd2" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M-1-52.5C-5-60 3-63 5-57.5" stroke="#5b7dff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M-16.5-33C-17-56 17-56 16.5-33" stroke="url(#raeChrome)" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <rect x="-21" y="-34" width="8" height="15" rx="4" fill="url(#raeChrome)" ${EDGE} stroke-width=".8"/>
      <rect x="13" y="-34" width="8" height="15" rx="4" fill="url(#raeChrome)" ${EDGE} stroke-width=".8"/>
      <rect class="rae__light" x="-19.6" y="-31" width="2" height="9" rx="1" fill="#ff5fbf"/>
      <rect class="rae__light" x="17.6" y="-31" width="2" height="9" rx="1" fill="#ff5fbf"/>
      <path class="rae__light" d="M-11-58q11-7 22 0" stroke="#7fb0ff" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M18-34l3.6-7" stroke="#c3d2ff" stroke-width="1.1" stroke-linecap="round"/>
      <circle class="rae__light" cx="22" cy="-41.6" r="1.4" fill="#ff5fbf"/>
    </g>
  </g>
</svg>`;

  /* ---------- Poses: joint angles in degrees ---------- */

  // Arm A is on the viewer's left, arm B on the right; sh = shoulder,
  // el = elbow. Legs turn at the hip. Positive angles turn clockwise.
  const POSES = {
    idle:  { aSh: 8,   aEl: -10, bSh: -8,   bEl: 10,  legA: 0,  legB: 0,   head: 0 },
    point: { aSh: 8,   aEl: -10, bSh: -100, bEl: -4,  legA: 0,  legB: 0,   head: -5 },
    wave:  { aSh: 8,   aEl: -10, bSh: -155, bEl: -20, legA: 0,  legB: 0,   head: 4 },
    cheer: { aSh: 160, aEl: 16,  bSh: -160, bEl: -16, legA: 0,  legB: 0,   head: 0 },
    jump:  { aSh: 150, aEl: 34,  bSh: -150, bEl: -34, legA: 16, legB: -16, head: 0 },
  };
  const SMILING = ['cheer', 'jump', 'dance'];

  let beat = 500;            // ms per beat (120 BPM); the music changes it
  let dancing = false;       // true while a track plays
  const WALK_SPEED = 300;    // px per second
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // On wide screens she has her own lane down the right side of the page, so
  // she stands beside things instead of on top of them. Narrower screens have
  // no spare room, so there she only stands on spots marked data-perch-phone,
  // where she can't cover buttons or text.
  const wide = window.matchMedia('(min-width: 1180px)');
  const allowed = (el) => wide.matches || el.hasAttribute('data-perch-phone');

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
  let perches = [];          // where she may stand at this screen size
  let pagePerches = [];      // every perch the page offered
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
    const left = target.lane // in her lane down the right of the page
      ? target.el.closest('.view').getBoundingClientRect().right - size.w - 18
      : clamp(r.left + target.fx * r.width - size.w / 2, 0, document.documentElement.clientWidth - size.w);
    // In her lane (wide screens) and on the landing, her perch never carries
    // her off screen: at worst she hovers at the edge in her beam until she
    // can jump somewhere better (see keepInView). On a phone's other pages she
    // lives in the header and scrolls away with it, so she never sits on the list.
    let top = standsAt(target) - size.h;
    if (target.lane || document.body.classList.contains('is-landing')) {
      top = clamp(top, ceiling(), window.innerHeight - size.h - 44);
    }
    return { x: left + window.scrollX, y: top + window.scrollY };
  }

  // How far down the screen her feet are when she stands on this perch.
  // data-perch-inset lifts her off a floor (e.g. above the bar at the bottom).
  function standsAt(target) {
    const r = target.el.getBoundingClientRect();
    if (target.edge === 'lane') return Math.min(r.bottom, r.top + size.h) - 6;
    return target.edge === 'floor' ? r.bottom - (Number(target.el.dataset.perchInset) || 6) : r.top + 4;
  }

  // On wide screens, pages with content (.page) keep her to her lane: beside
  // the content, level with it, or on the header's floor at the lane's spot,
  // so she never walks over a title. The landing has no lane; she stands in
  // its genre pages instead.
  function perchOf(el, fx) {
    const view = el.closest('.view');
    const lane = Boolean(wide.matches && view && view.querySelector('.page'));
    const edge = lane && el.closest('.page') ? 'lane' : el.dataset.perch === 'floor' ? 'floor' : 'top';
    const preferred = Number(el.dataset.perchX) || 0.84;
    return { el, edge, lane, fx: fx ?? preferred };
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
    if (!goal) {
      // What she stood on was redrawn away: hop to something still there.
      const alive = perch && !perch.el.isConnected && perches.find((el) => el.isConnected);
      if (alive) moveTo(perchOf(alive));
      return;
    }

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
    root.classList.toggle('is-flying', mode === 'jump');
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

    joints.fig.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) rotate(${hips.toFixed(2)} 60 110)`);
    joints.head.setAttribute('transform', `translate(${NECK}) rotate(${angles.head.toFixed(2)}) scale(${HEAD_SCALE})`);
    joints.hairBack.setAttribute('transform', `translate(${NECK}) rotate(${(angles.head * 0.7 + sway).toFixed(2)}) scale(${HEAD_SCALE})`);
    joints.aUpper.setAttribute('transform', `rotate(${angles.aSh.toFixed(2)})`);
    joints.aFore.setAttribute('transform', `translate(0 24) rotate(${angles.aEl.toFixed(2)})`);
    joints.bUpper.setAttribute('transform', `rotate(${angles.bSh.toFixed(2)})`);
    joints.bFore.setAttribute('transform', `translate(0 24) rotate(${angles.bEl.toFixed(2)})`);
    joints.legA.setAttribute('transform', `translate(${HIPS[0]}) rotate(${angles.legA.toFixed(2)})`);
    joints.legB.setAttribute('transform', `translate(${HIPS[1]}) rotate(${angles.legB.toFixed(2)})`);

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
    if (visible.length > 1 && (perch.lane || Math.random() < 0.45)) { // her lane has no length to walk along
      const others = visible.filter((el) => el !== perch.el);
      moveTo(perchOf(others[Math.floor(Math.random() * others.length)]), { pose: 'wave', hold: 900 });
    } else {
      moveTo({ ...perch, fx: 0.15 + Math.random() * 0.7 });
    }
  }

  // Room above her head for the speech bubble.
  const HEADROOM = 110;

  // A perch is good if her whole body, plus room for her bubble, fits on screen.
  function isVisible(el, headroom = HEADROOM) {
    if (!el.getBoundingClientRect().width) return false;
    const feet = standsAt(perchOf(el));
    return feet - size.h > headroom && feet < window.innerHeight - 40;
  }

  // If her perch has left the screen (or is too high for her bubble), she
  // jumps to one you can see. If none has room for the bubble too, she takes
  // the best one where at least she fits, rather than staying off screen.
  function keepInView() {
    if (!perch || mode !== 'idle' || isVisible(perch.el)) return;
    const middle = window.innerHeight * 0.55;
    const byMiddle = (a, b) => Math.abs(a.getBoundingClientRect().top - middle) - Math.abs(b.getBoundingClientRect().top - middle);
    const best = perches.filter((el) => isVisible(el)).sort(byMiddle)[0]
      || perches.filter((el) => isVisible(el, 0)).sort(byMiddle)[0];
    if (best && best !== perch.el) moveTo(perchOf(best));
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
    // The whole line is laid out from the start, the untyped part invisible,
    // so the bubble has its final size at once instead of growing per letter.
    const said = document.createElement('span');
    const unsaid = document.createElement('span');
    unsaid.className = 'rae__unsaid';
    unsaid.textContent = text;
    textEl.replaceChildren(said, unsaid);
    typing = setInterval(() => {
      shown++;
      said.textContent = text.slice(0, shown);
      unsaid.textContent = text.slice(shown);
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
    const inLane = Boolean(perch && perch.lane);
    root.classList.toggle('in-lane', inLane); // a narrower bubble that fits her lane
    if (!root.classList.contains('is-talking')) return;
    const width = bubble.offsetWidth;
    const viewLeft = x - window.scrollX;
    // Above her head; in her lane it lines up with her right side, so it
    // stays in the lane instead of hanging over the page.
    const ideal = inLane ? size.w + 10 - width : size.w / 2 - width / 2;
    const left = clamp(viewLeft + ideal, 8, document.documentElement.clientWidth - width - 8) - viewLeft;
    bubble.style.left = left + 'px';
    // How high the bubble may reach: below any bar at the top, and below text
    // marked data-keep-clear (the landing's big title) wherever it would sit over it.
    const head = y - window.scrollY;
    const from = viewLeft + left;
    let roof = ceiling();
    for (const el of document.querySelectorAll('[data-keep-clear]')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > from && r.left < from + width && r.bottom <= head) roof = Math.max(roof, r.bottom + 6);
    }
    // Not enough room under that roof? In her lane the bubble goes under her
    // feet, so it stays in the lane; elsewhere it slides down over her own
    // head, never sideways onto the page.
    const short = roof - (head - bubble.offsetHeight - 6); // > 0: missing room
    const below = short > 0 && inLane;
    const drop = short > 0 && !inLane ? Math.min(short, size.h) : 0;
    root.classList.toggle('bubble-below', below);
    root.classList.toggle('bubble-dropped', drop > 0);
    bubble.style.setProperty('--drop', drop + 'px');
    bubble.style.setProperty('--tail', clamp(size.w / 2 - left, 14, width - 14) + 'px');
  }

  // How far down the screen she and her bubble must stay: below any bar at the top.
  function ceiling() {
    let low = 8;
    for (const bar of document.querySelectorAll('.land-bar, .topbar')) {
      const r = bar.getBoundingClientRect();
      if (r.height && r.top < 40 && r.bottom > 0) low = Math.max(low, r.bottom + 6);
    }
    return low;
  }

  /* ---------- What the page can ask her to do ---------- */

  // Go and stand on (or in) an element, then point and say something.
  // fx (0–1) is where along the element she stands; each perch has a default.
  function visit(el, text, poseAfter = 'point', fx) {
    if (!el) return;
    // On a phone, or if that spot is off screen: answer from where she stands.
    if (!allowed(el) || !isVisible(el, 0)) {
      if (text) say(text);
      return;
    }
    const target = perchOf(el, fx);
    const goal = spotFor(target);
    if (!goal) return;
    // Point toward the middle of the thing (in her lane, that's to the left).
    const r = el.getBoundingClientRect();
    const toward = target.lane || goal.x + size.w / 2 > r.left + window.scrollX + r.width / 2 ? -1 : 1;
    moveTo(target, { pose: poseAfter, say: text, face: toward, hold: 2200 });
  }

  // A new page: she drops in from above onto its first perch.
  function enter(list) {
    pagePerches = [...list];
    perches = pagePerches.filter(allowed);
    if (!perches.length) perches = pagePerches.slice(0, 1);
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

  // Resizing across a breakpoint changes her size, whether she has a lane, and
  // which spots she may use, so once it settles she re-picks her spot.
  let resizeTimer = 0;
  function onResize() {
    measure();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!perch) return;
      perches = pagePerches.filter(allowed);
      if (!perches.length) perches = pagePerches.slice(0, 1);
      const el = perches.includes(perch.el) ? perch.el : perches[0];
      if (el) moveTo(perchOf(el, el === perch.el ? perch.fx : undefined));
    }, 200);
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
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    body.addEventListener('click', () => {
      hop({ pose: 'wave', hold: 900 });
      nextLine();
    });
    requestAnimationFrame(tick);
  }

  return { init, enter, visit, cheer, dance, say, setLines };
})();
