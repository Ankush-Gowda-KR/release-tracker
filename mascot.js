/* mascot.js: Rae Diode, the station's pixel-art host.
   Her picture is the text grid below: one letter per pixel, and PALETTE says
   which colour each letter is. Blinking and talking swap a few pixels, and the
   lights on her headphones change colour. The bobbing is a CSS animation. */
const Rae = (function () {
  'use strict';

  const SPRITE = [
    '...........kkkkkkkkkk...........',
    '..........kggggggggggk..........',
    '.........kggGGGGGGGGggk.........',
    '........kghhhhhhhhhhhhgk........',
    '.......kghhhhHHHHhhhhhhgk.......',
    '......kghhhHHHHhhhhhhhhhgk......',
    '......kghhHHHhhhhhhhhhhhgk......',
    '......kguuhhhhhhhhhhhhhhgk......',
    '.....kkguchhhhhyyhhhhhhhgkk.....',
    '....kgggucsssshhhyyhhhhhgggk....',
    '...kgggggusssssshhhyyhhgggggk...',
    '...krGGGgussssssssshhyygGGGrk...',
    '...krGGGguehhhssshhhehhgGGGrk...',
    '...krGgGgsleeessseeesShgGgGrk...',
    '...krGGGgSlwccsssccwsShgGGGrk...',
    '...krGGGgSlwccsssccwsShgGGGrk...',
    '...kgggggslssssssssssShgggggk...',
    '....kgggkklssssSSssssShygggk....',
    '.....kkkggsssssssssssShphkk.....',
    '........kkggGsmmmmsssShphk......',
    '..........ksGssMMsssShhphk......',
    '...........ksssssssShhhphk......',
    '............ksssssShhhhpk.......',
    '............ksssssshhhhpk.......',
    '..........kkknnnnnnkkpphk.......',
    '.........kjjjnssssnjjjphk.......',
    '.........kjjjxxxxxxjjjkk........',
    '.......kkkjjYssssssYjjkkk.......',
    '.....kkjjjjjYJssssJYjjjjjkk.....',
    '....kjJJJJJjjYJJJJYjjJJJJJjk....',
    '...kJJJJJjjjjYJJJJYjjjjJJJJJk...',
    '..kjjjjcjcjjjjYJJYjjjjjjjjjjjk..',
    '.kjjjjjcccjjjjYjjYjjjjjjjjjjjjk.',
    '.kjjjjjcjcjjjjjYYjjjjjjjjjjjjjk.',
    '.kjjjjjjjjjjjjjYYjjjjjjjjjjjjjk.',
    '.kjjjjjjjjjjjjjYYjjjjjjjjjjjjjk.',
  ];

  const PALETTE = {
    k: '#0a0810',                               // outline
    h: '#1e1530', H: '#3a2a5a',                 // hair
    u: '#5a3d32',                               // shaved side
    y: '#f3e600', p: '#ff2a8a',                 // neon streak in her hair
    s: '#b8794e', S: '#8f5a37', l: '#d6966a',   // skin, shadow, light
    n: '#6f452b',                               // shadow under the chin
    w: '#f2efe8', e: '#120a1a',                 // eye white, lashes
    c: '#00f0ff',                               // cyber eyes, circuit and diode tattoo
    m: '#b0204f', M: '#e0457a',                 // lips
    g: '#2b2f3a', G: '#4f5666',                 // headphones
    x: '#ff2a8a',                               // glowing choker
    j: '#120f1c', J: '#2a2440', Y: '#f3e600',   // jacket and its trim
  };

  // The 'r' pixels (headphone lights) cycle through these colours.
  const LIGHTS = ['#00f0ff', '#ff2a8a', '#f3e600'];

  // Pixels to swap, as [x, y, letter].
  const EYES_SHUT = [];
  for (const x of [11, 12, 13, 17, 18, 19]) {
    EYES_SHUT.push([x, 13, 's'], [x, 14, 'e'], [x, 15, 's']);
  }
  const MOUTH_OPEN = [[15, 19, 'e'], [16, 19, 'e'], [15, 20, 'm'], [16, 20, 'm']];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ctx = null;
  let button = null;
  let textEl = null;
  let eyesShut = false;
  let mouthOpen = false;
  let light = 0;
  let typing = 0;
  let idleTimer = 0;
  let getLines = () => [];
  let lineIndex = 0;

  function draw() {
    const swaps = new Map();
    if (eyesShut) EYES_SHUT.forEach(([x, y, letter]) => swaps.set(y * 100 + x, letter));
    if (mouthOpen) MOUTH_OPEN.forEach(([x, y, letter]) => swaps.set(y * 100 + x, letter));

    ctx.clearRect(0, 0, 32, SPRITE.length);
    SPRITE.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const letter = swaps.get(y * 100 + x) || row[x];
        if (letter === '.') continue;
        ctx.fillStyle = letter === 'r' ? LIGHTS[light] : PALETTE[letter];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  }

  // Blink every 2 to 6 seconds, at random, like a person.
  function blinkLater() {
    setTimeout(() => {
      eyesShut = true;
      draw();
      setTimeout(() => {
        eyesShut = false;
        draw();
        blinkLater();
      }, 140);
    }, 2000 + Math.random() * 4000);
  }

  // Types a line into her speech bubble. Her mouth moves while it types.
  function say(text) {
    clearInterval(typing);
    clearTimeout(idleTimer);
    if (reduceMotion.matches) {
      textEl.textContent = text;
      waitThenTalk();
      return;
    }
    let shown = 0;
    textEl.textContent = '';
    typing = setInterval(() => {
      shown++;
      textEl.textContent = text.slice(0, shown);
      mouthOpen = shown < text.length && Math.floor(shown / 3) % 2 === 0;
      draw();
      if (shown >= text.length) {
        clearInterval(typing);
        waitThenTalk();
      }
    }, 30);
  }

  // After a pause she says her next line by herself.
  function waitThenTalk() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(next, 9000);
  }

  function next() {
    const lines = getLines();
    if (!lines.length) return;
    lineIndex = (lineIndex + 1) % lines.length;
    say(lines[lineIndex]);
  }

  // Each page hands Rae a function that returns her lines for it, built from
  // the live data, so what she says is always up to date.
  function setLines(provider) {
    getLines = provider;
    lineIndex = 0;
    const lines = provider();
    if (lines.length) say(lines[0]);
  }

  function hop() {
    button.classList.remove('is-hopping');
    void button.offsetWidth; // restart the CSS animation
    button.classList.add('is-hopping');
  }

  function init(canvas, bubbleText, clickTarget) {
    ctx = canvas.getContext('2d');
    textEl = bubbleText;
    button = clickTarget;
    draw();
    blinkLater();
    setInterval(() => {
      light = (light + 1) % LIGHTS.length;
      draw();
    }, 1200);
    button.addEventListener('click', () => {
      hop();
      next();
    });
  }

  return { init, say, setLines, hop };
})();
