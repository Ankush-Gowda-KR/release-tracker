/* audio.js: the previews you can listen to. There are no audio files:
   every sound is made live in the browser with the Web Audio API.

   Each genre has a recipe: tempo, a drum pattern, a bass style, a chord
   sound and a chord progression. Each artist (or station) gives a "seed",
   which picks the key and the melody, so every artist sounds a bit
   different but always the same.

   Timing works like a step sequencer: a bar is 16 steps. A timer runs
   every 25 ms and books the notes for the next 0.12 s on the audio clock,
   which keeps the beat steady even if the page is busy. */
const Player = (function () {
  'use strict';

  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const MINOR = [0, 2, 3, 5, 7, 8, 10];

  // Drum patterns: one character per 16th note, "x" = hit.
  const STYLES = {
    pop:    { bpm: 112, swing: 0,    scale: MAJOR, prog: [0, 4, 5, 3], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'eighths', chord: 'pluck', lead: 'arp' },
    hiphop: { bpm: 90,  swing: 0.16, scale: MINOR, prog: [0, 5, 3, 4], kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'sub',     chord: 'keys',  lead: 'sparse' },
    rap:    { bpm: 140, swing: 0,    scale: MINOR, prog: [0, 5, 6, 4], kick: 'x......x..x.....', snare: '........x.......', hat: 'x.x.x.x.xxx.x.xx', bass: '808',     chord: 'dark',  lead: 'bell' },
    rnb:    { bpm: 76,  swing: 0.1,  scale: MINOR, prog: [0, 3, 5, 4], kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x...x...x...x...', bass: 'round',   chord: 'pad',   lead: 'none' },
    rock:   { bpm: 124, swing: 0,    scale: MINOR, prog: [0, 5, 3, 6], kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'eighths', chord: 'power', lead: 'none' },
    edm:    { bpm: 128, swing: 0,    scale: MINOR, prog: [0, 5, 2, 6], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'offbeat', chord: 'saws',  lead: 'arp' },
    latin:  { bpm: 96,  swing: 0,    scale: MINOR, prog: [0, 5, 6, 4], kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.xxx.xxx.xxx.xx', bass: 'follow',  chord: 'mallet', lead: 'sparse' },
    lofi:   { bpm: 78,  swing: 0.22, scale: MAJOR, prog: [1, 4, 0, 5], kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'round',   chord: 'keys',  lead: 'none', crackle: true },
  };

  const BARS = 24; // a preview lasts 24 bars, then fades out

  let ctx = null;          // the AudioContext, made on the first click
  let master = null;
  let analyser = null;
  let noise = null;        // two seconds of white noise, reused for drums
  let distortion = null;
  let duck = null;         // EDM chords dip on every kick ("sidechain")
  let timer = 0;
  let fadeTimer = 0;     // ends a preview after its fade-out
  let current = null;      // the track that's loaded
  let playing = false;
  let style = null;
  let notes = null;        // the melody and key picked from the seed
  let step = 0;            // which 16th note comes next
  let nextTime = 0;        // when it plays, on the audio clock
  const listeners = [];

  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const compressor = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.7;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    master.connect(compressor).connect(analyser).connect(ctx.destination);

    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    distortion = ctx.createWaveShaper(); // a soft clip curve, for rock guitars
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) {
      const v = (i / 512) - 1;
      curve[i] = Math.tanh(v * 6);
    }
    distortion.curve = curve;
    distortion.connect(master);

    duck = ctx.createGain();
    duck.connect(master);
  }

  /* ---------- Instruments ---------- */

  // A gain that rises fast and dies away: the shape of a plucked or hit note.
  function envelope(t, peak, attack, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  }

  function noiseHit(t, filterType, freq, peak, decay, out = master) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    const g = envelope(t, peak, 0.002, decay);
    src.connect(filter).connect(g).connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + decay + 0.05);
  }

  function tone(t, freq, type, peak, attack, decay, out = master, cutoff = 0) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    const g = envelope(t, peak, attack, decay);
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, t);
      osc.connect(filter).connect(g).connect(out);
    } else {
      osc.connect(g).connect(out);
    }
    osc.start(t);
    osc.stop(t + attack + decay + 0.05);
    return osc;
  }

  function kick(t, deep) {
    const osc = tone(t, deep ? 110 : 150, 'sine', 1, 0.002, deep ? 0.9 : 0.32);
    osc.frequency.exponentialRampToValueAtTime(deep ? 36 : 46, t + (deep ? 0.3 : 0.11));
    if (style.chord === 'saws') { // make room for the kick
      duck.gain.setValueAtTime(0.25, t);
      duck.gain.linearRampToValueAtTime(1, t + 0.22);
    }
  }

  function snare(t) {
    noiseHit(t, 'highpass', 1400, 0.55, 0.16);
    tone(t, 190, 'triangle', 0.3, 0.001, 0.09);
  }

  function hat(t, open) {
    noiseHit(t, 'highpass', 8000, open ? 0.18 : 0.12, open ? 0.22 : 0.035);
  }

  function chordAt(t, degree, length) {
    const root = notes.key + scaleNote(degree);
    const third = notes.key + scaleNote(degree + 2);
    const fifth = notes.key + scaleNote(degree + 4);
    const seventh = notes.key + scaleNote(degree + 6);
    const voices = style.chord === 'power' ? [root - 12, root - 5, root] : [root, third, fifth, ...(style.chord === 'keys' || style.chord === 'pad' ? [seventh] : [])];

    voices.forEach((m) => {
      const f = midiToFreq(m);
      switch (style.chord) {
        case 'pluck': tone(t, f, 'sawtooth', 0.07, 0.005, 0.32, master, 2600); break;
        case 'keys': tone(t, f, 'sine', 0.09, 0.01, length * 0.9); tone(t, f * 2, 'triangle', 0.025, 0.01, 0.5); break;
        case 'pad': tone(t, f, 'sawtooth', 0.035, 0.35, length, master, 1100); tone(t, f * 1.006, 'sawtooth', 0.035, 0.35, length, master, 1100); break;
        case 'dark': tone(t, f / 2, 'sawtooth', 0.04, 0.2, length, master, 700); break;
        case 'power': tone(t, f, 'square', 0.05, 0.005, 0.2, distortion, 3000); break;
        case 'saws': [0.994, 1, 1.006].forEach((d) => tone(t, f * d, 'sawtooth', 0.03, 0.01, 0.3, duck, 4200)); break;
        case 'mallet': tone(t, f * 2, 'sine', 0.08, 0.002, 0.22); break;
        default: break;
      }
    });
  }

  function bassAt(t, degree, stepInBar) {
    const m = notes.key - 24 + scaleNote(degree);
    const f = midiToFreq(m);
    switch (style.bass) {
      case 'eighths': if (stepInBar % 2 === 0) tone(t, f, style.chord === 'power' ? 'square' : 'sawtooth', 0.14, 0.005, 0.18, style.chord === 'power' ? distortion : master, 700); break;
      case 'sub': if (stepInBar === 0 || stepInBar === 10) tone(t, f, 'sine', 0.35, 0.01, 0.7); break;
      case '808': if (style.kick[stepInBar] === 'x') { const o = tone(t, f * 2, 'sine', 0.42, 0.005, 1.1); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); } break;
      case 'round': if (stepInBar === 0 || stepInBar === 7 || stepInBar === 10) tone(t, f, 'triangle', 0.28, 0.01, 0.5); break;
      case 'offbeat': if (stepInBar % 4 === 2) tone(t, f, 'sawtooth', 0.16, 0.005, 0.16, master, 900); break;
      case 'follow': if (style.kick[stepInBar] === 'x') tone(t, f, 'sine', 0.3, 0.005, 0.3); break;
      default: break;
    }
  }

  function leadAt(t, stepInBar, bar) {
    if (style.lead === 'none') return;
    const n = notes.melody[(bar % 2) * 16 + stepInBar];
    if (n === null) return;
    const f = midiToFreq(notes.key + 12 + scaleNote(n));
    if (style.lead === 'arp') tone(t, f, 'square', 0.035, 0.003, 0.14, master, 3200);
    else if (style.lead === 'bell') { tone(t, f * 2, 'sine', 0.05, 0.002, 0.6); tone(t, f * 4, 'sine', 0.012, 0.002, 0.3); }
    else tone(t, f, 'triangle', 0.06, 0.01, 0.3);
  }

  function crackle(t) {
    if (Math.random() < 0.35) noiseHit(t + Math.random() * 0.1, 'highpass', 3000, 0.05, 0.004);
  }

  // A note number for a scale step (steps above 7 go up an octave).
  function scaleNote(stepNumber) {
    const s = style.scale;
    return s[((stepNumber % 7) + 7) % 7] + 12 * Math.floor(stepNumber / 7);
  }

  /* ---------- The sequencer ---------- */

  function bookNotes() {
    const secondsPerStep = 60 / style.bpm / 4;
    while (nextTime < ctx.currentTime + 0.12) {
      const stepInBar = step % 16;
      const bar = Math.floor(step / 16);
      if (bar >= BARS) { // the preview is over: fade out and stop
        fadeOut();
        return;
      }
      // Swing: every second 16th note comes a little late.
      const t = nextTime + (stepInBar % 2 ? style.swing * secondsPerStep : 0);
      const degree = style.prog[Math.floor(bar % 8 / 2)];

      if (style.kick[stepInBar] === 'x') kick(t, style.bass === '808');
      if (style.snare[stepInBar] === 'x') snare(t);
      if (style.hat[stepInBar] === 'x') hat(t, style.chord === 'saws' && stepInBar % 4 === 2);
      if (stepInBar === 0 && bar % 2 === 0) chordAt(t, degree, secondsPerStep * 32);
      if (style.chord === 'power' || style.chord === 'pluck' || style.chord === 'mallet' || style.chord === 'saws') {
        if (stepInBar % 4 === (style.chord === 'mallet' ? 3 : 2)) chordAt(t, degree, secondsPerStep * 4);
      }
      bassAt(t, degree, stepInBar);
      if (bar >= 2) leadAt(t, stepInBar, bar); // the melody comes in after two bars
      if (style.crackle) crackle(t);

      nextTime += secondsPerStep;
      step++;
    }
  }

  // The key and a two-bar melody, picked from the seed.
  function compose(seed) {
    const random = seededRandom(hashText(seed));
    const key = 57 + Math.floor(random() * 7); // A3 up to D#4
    const melody = [];
    let n = 2 + Math.floor(random() * 3);
    for (let i = 0; i < 32; i++) {
      const rest = i % 2 ? random() < 0.75 : random() < 0.35;
      if (rest) {
        melody.push(null);
      } else {
        n = Math.max(0, Math.min(9, n + Math.floor(random() * 5) - 2));
        melody.push(n);
      }
    }
    return { key, melody };
  }

  /* ---------- Controls ---------- */

  function emit() {
    listeners.forEach((fn) => fn({ track: current, playing, bpm: style ? style.bpm : 0 }));
  }

  // track: { id, title, subtitle, style (a station id), seed, colour }
  function play(track) {
    if (!ctx) setup();
    if (ctx.state === 'suspended') ctx.resume();
    stopNotes();
    current = track;
    style = STYLES[track.style] || STYLES.pop;
    notes = compose(track.seed);
    step = 0;
    nextTime = ctx.currentTime + 0.06;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.7, ctx.currentTime);
    playing = true;
    timer = setInterval(bookNotes, 25);
    bookNotes();
    emit();
  }

  function pause() {
    if (!playing) return;
    stopNotes();
    playing = false;
    emit();
  }

  function resume() {
    if (!current || playing) return;
    if (ctx.state === 'suspended') ctx.resume();
    nextTime = ctx.currentTime + 0.06;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.7, ctx.currentTime);
    if (step >= BARS * 16) step = 0; // finished? start again
    playing = true;
    timer = setInterval(bookNotes, 25);
    emit();
  }

  function toggle() {
    if (playing) pause();
    else resume();
  }

  function stop() {
    stopNotes();
    playing = false;
    current = null;
    emit();
  }

  function stopNotes() {
    clearInterval(timer);
    clearTimeout(fadeTimer);
    timer = 0;
  }

  function fadeOut() {
    stopNotes();
    const now = ctx.currentTime;
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.0001, now + 1.5);
    fadeTimer = setTimeout(() => {
      playing = false;
      emit();
    }, 1500);
  }

  // Loudness in 32 frequency bands (0–255), for the visualizer.
  function levels() {
    if (!analyser) return null;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    return data.slice(0, 32);
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  return {
    play, pause, resume, toggle, stop, levels, onChange,
    get current() { return current; },
    get playing() { return playing; },
  };
})();
