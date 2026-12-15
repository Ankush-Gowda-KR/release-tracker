/* api.js: a pretend backend that lives in the browser.
   It keeps accounts and releases in localStorage and answers like a server
   would (the calls return promises, with a short fake network delay), so
   swapping it for a real backend later means rewriting only this file.

   Accounts are a demo: they exist only in this browser. Passwords are never
   stored. Each account keeps a random salt and a PBKDF2-SHA-256 hash of
   salt + password (SHA-256 repeated 100,000 times, so guessing is slow).
   Web Crypto, which does the hashing, only runs on https or localhost. */
const api = (function () {
  'use strict';

  const KEYS = { users: 'rr.users', session: 'rr.session', releases: 'rr.releases', artists: 'rr.artists' };

  // Test credentials for the four demo artists. The login page offers them
  // as one-tap buttons, which log in through the normal password check.
  const DEMO_USERS = [
    { email: 'rex@studio.demo',    password: 'rock1984',  artist: 'rex-overdrive' },
    { email: 'cherry@studio.demo', password: 'neonpop88', artist: 'cherry-chorus' },
    { email: 'mellow@studio.demo', password: 'tapechill', artist: 'mellow-moth' },
    { email: 'volt@studio.demo',   password: 'bars808',   artist: 'volt-vandal' },
  ];

  const canHash = Boolean(window.isSecureContext && window.crypto && crypto.subtle);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)); // pretend network delay

  function read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

  function newSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return toHex(bytes);
  }

  async function hash(password, salt) {
    const encode = (text) => new TextEncoder().encode(text);
    const key = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: 100000 },
      key,
      256,
    );
    return toHex(bits);
  }

  // The first time, create the demo accounts (hashing their passwords).
  let ready = null;
  function init() {
    if (!ready) {
      ready = (async () => {
        if (!canHash) return;
        const users = read(KEYS.users, {});
        for (const demo of DEMO_USERS) {
          if (users[demo.email]) continue;
          const salt = newSalt();
          users[demo.email] = { email: demo.email, artist: demo.artist, salt, hash: await hash(demo.password, salt) };
        }
        write(KEYS.users, users);
      })();
    }
    return ready;
  }

  function needsSecurePage() {
    if (!canHash) throw new Error('Logins need a secure page: open the https link (or localhost).');
  }

  function profile(user) {
    const artist = artistById(user.artist);
    return { email: user.email, artist: user.artist, name: artist ? artist.name : user.email };
  }

  async function logIn(email, password) {
    needsSecurePage();
    await init();
    await wait(250);
    const user = read(KEYS.users, {})[String(email).trim().toLowerCase()];
    // Same message either way, so the form doesn't reveal which emails exist.
    if (!user || (await hash(password, user.salt)) !== user.hash) throw new Error('Wrong email or password.');
    write(KEYS.session, user.email);
    return profile(user);
  }

  // A new account gets its own artist profile on the station it picks.
  async function signUp({ name, email, password, station }) {
    needsSecurePage();
    await init();
    await wait(250);
    name = String(name).trim();
    email = String(email).trim().toLowerCase();
    if (!name) throw new Error('Enter your artist name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Enter a valid email.');
    if (String(password).length < 8) throw new Error('Use at least 8 characters for your password.');
    if (!stationById(station)) throw new Error('Pick a station.');
    const users = read(KEYS.users, {});
    if (users[email]) throw new Error('That email already has an account. Log in instead.');

    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'artist';
    let id = base;
    for (let n = 2; artistById(id); n++) id = `${base}-${n}`;
    const artist = { id, station, name, bio: 'New on the radio.' };
    write(KEYS.artists, [...read(KEYS.artists, []), artist]);
    ARTISTS.push(artist);

    const salt = newSalt();
    users[email] = { email, artist: id, salt, hash: await hash(password, salt) };
    write(KEYS.users, users);
    write(KEYS.session, email);
    return profile(users[email]);
  }

  async function logOut() {
    localStorage.removeItem(KEYS.session);
  }

  // Who's logged in (or null). Synchronous, so pages can draw straight away.
  function currentUser() {
    const email = read(KEYS.session, null);
    const user = email && read(KEYS.users, {})[email];
    return user ? profile(user) : null;
  }

  // Releases: seeded from the demo data on the first visit, then kept.
  async function getReleases(today) {
    let list = read(KEYS.releases, null);
    if (!list) {
      list = buildDemoReleases(today);
      write(KEYS.releases, list);
    }
    return list;
  }

  async function saveReleases(list) {
    write(KEYS.releases, list);
  }

  // The release pipeline only moves forward: Draft → In Review → Scheduled → Released.
  function nextStatus(status) {
    const at = STATUSES.indexOf(status);
    return at >= 0 && at < STATUSES.length - 1 ? STATUSES[at + 1] : null;
  }

  // Moves a release one step along the pipeline. Only its own artist may do
  // that: the check lives here, where a real server would make it, and the
  // page merely hides the button on other artists' releases. A release that
  // goes out early or late is dated today, the day it actually came out.
  async function advanceStatus(releaseId, today) {
    await wait(220);
    const me = currentUser();
    if (!me) throw new Error('Log in as the artist to change a release.');
    const list = read(KEYS.releases, []);
    const release = list.find((item) => item.id === releaseId);
    if (!release) throw new Error('That release is gone.');
    if (release.artist !== me.artist) throw new Error('Only its own artist can change that release.');
    const next = nextStatus(release.status);
    if (!next) throw new Error('That one is already out.');
    release.status = next;
    if (next === 'Released') release.date = toISODate(today);
    write(KEYS.releases, list);
    return { ...release };
  }

  // Checks a release from the form and tidies it up, or explains what's wrong.
  function checkRelease(input, today) {
    const title = String(input.title || '').trim().replace(/\s+/g, ' ');
    if (!title) throw new Error('Give it a title.');
    if (title.length > 80) throw new Error('Keep the title under 80 characters.');
    if (!FORMATS.includes(input.format)) throw new Error('Pick a format.');
    if (!STATUSES.includes(input.status)) throw new Error('Pick a status.');
    const date = String(input.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parseISODate(date).getTime())) throw new Error('Pick a release date.');
    if (input.status === 'Released' && date > toISODate(today)) {
      throw new Error("A released release can't have a date in the future: pick today or earlier.");
    }
    const notes = String(input.notes || '').trim().replace(/\s+/g, ' ').slice(0, 200);
    return { title, format: input.format, status: input.status, date, notes };
  }

  // Adds a release (no id) or changes one (with its id). Like the status
  // step, only its own artist may: checked here, as a real server would.
  async function saveRelease(input, today) {
    await wait(220);
    const me = currentUser();
    if (!me) throw new Error('Log in to add or change releases.');
    const fields = checkRelease(input, today);
    const list = read(KEYS.releases, []);
    let release;
    if (input.id) {
      release = list.find((item) => item.id === input.id);
      if (!release) throw new Error('That release is gone.');
      if (release.artist !== me.artist) throw new Error('Only its own artist can change that release.');
      Object.assign(release, fields);
    } else {
      const number = 1 + Math.max(0, ...list.map((item) => Number(item.id.slice(1)) || 0));
      release = { id: 'r' + String(number).padStart(2, '0'), artist: me.artist, ...fields };
      list.push(release);
    }
    write(KEYS.releases, list);
    return { ...release };
  }

  async function deleteRelease(releaseId) {
    await wait(220);
    const me = currentUser();
    if (!me) throw new Error('Log in to delete releases.');
    const list = read(KEYS.releases, []);
    const at = list.findIndex((item) => item.id === releaseId);
    if (at < 0) throw new Error('That release is already gone.');
    if (list[at].artist !== me.artist) throw new Error('Only its own artist can delete that release.');
    list.splice(at, 1);
    write(KEYS.releases, list);
  }

  // Back to how the demo started: the page reloads, re-seeds the releases
  // and recreates the four demo artists. Every change, sign-up and login
  // in this browser is wiped.
  async function resetDemo() {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
  }

  // Artists made by sign-ups are kept in storage; add them back on load.
  function loadArtists() {
    read(KEYS.artists, []).forEach((artist) => {
      if (!artistById(artist.id)) ARTISTS.push(artist);
    });
  }

  return {
    canHash,
    demoUsers: DEMO_USERS.map((d) => ({ ...d })),
    init, logIn, signUp, logOut, currentUser, getReleases, saveReleases, loadArtists,
    nextStatus, advanceStatus, saveRelease, deleteRelease, resetDemo,
  };
})();
