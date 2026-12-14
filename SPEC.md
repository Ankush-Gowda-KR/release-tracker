# Release Tracker — Spec & Build Plan

A cyberpunk radio for an AI film & music studio's releases. Each **station is a genre**. Tune into a station to see its artists, open an artist to view their releases and listen to a preview. Underneath, it's still a release tracker: upcoming and past releases, a status for each, and filters. The station's host is a pixel-art mascot, **Rae Diode**.

**Plan changed on 14 Dec (Ankush's call).** He dropped the 80s car-radio faceplate (old step 1, commit `868b454`) for a "proper radio with stations (genres) that can be clicked on which lead to more pages", with artists "available to view and listen to", Cyberpunk-2077-flavoured, plus a mascot.

## Constraints (read every step)
- **Plain HTML, CSS, and JavaScript only.** No build step, no backend server, no API keys.
- **Must work on GitHub Pages** and by opening `index.html` (or `python3 -m http.server 8765` for local testing).
- **Phone-first:** must look sharp and work smoothly at **375 px wide** as well as desktop, with zero horizontal scroll and comfortable tap targets.
- **Public repo:** never put secrets or the private challenge link in code, comments, or README.
- **No dead buttons (Ankush's rule):** anything that looks clickable must do something. If its job belongs to a later step, leave it out until then.
- **Moving, not static (Ankush's rule):** every screen has motion that means something (live countdowns, scanning, visualizers, Rae reacting). Respect `prefers-reduced-motion: reduce` everywhere.
- **Original cyberpunk style:** neon, glitch and HUD looks are fine. Nothing from Cyberpunk 2077 / CD Projekt: no name, logo, characters, slang, in-game station names, fonts or music.
- **Audio is generated in the browser** (Web Audio API). No audio files.

---

## Steps

- [ ] **1. Cyberpunk radio home, Rae Diode and station pages** *(redo of step 1)*
  - Cyberpunk look: dark city at night, neon yellow / cyan / pink, glitch headings, HUD panels. An animated pixel city skyline with rain behind the app.
  - **Rae Diode**, the pixel-art host, drawn in code: she bobs, blinks and talks (her mouth moves while her lines type out). Her lines use real data ("Next drop in 3 days…"). Tapping her makes her say something new.
  - **Tuner**: a frequency band with the 5 genre stations on it. The needle scans by itself, locks onto a station when you hover or focus it, and tapping a station plays a short static burst and opens its page.
  - **Station cards** with frequency, name, genre, live equalizer bars, and how many artists and upcoming releases each has.
  - **Next drop** countdown (days, hours, minutes, seconds, ticking live) and a scrolling **on-air ticker** of releases.
  - **Station page** (`#/station/<id>`): the station's colour, frequency and visualizer, its artists (3 each), and its schedule (upcoming first, then past, with a status on each).
  - Demo data: 5 stations, 15 artists, ~38 releases across all 4 statuses (`Draft`, `In Review`, `Scheduled`, `Released`), with dates counted from today.

- [ ] **2. Artist pages + listening**
  - Artist page (`#/artist/<id>`): pixel avatar, bio, station, and their releases split into Upcoming and Past, with statuses.
  - **Listen**: a preview for each artist, generated in the browser with Web Audio in their genre's style (play / pause, a live visualizer). Rae reacts while music plays.
  - Artist cards on station pages open the artist page.

- [ ] **3. Release schedule (the tracker view), status pipeline, filters & search**
  - One page listing every release: title, artist, station/genre, format, date, status (**`Draft` → `In Review` → `Scheduled` → `Released`**), split into Upcoming and Past.
  - A quick control to advance a release's status (updates the schedule, station pages and Rae's lines).
  - Filters: status, station, Upcoming / Past, plus a text **search** (title, artist, genre).

- [ ] **4. Placeholder accounts & fake backend API (`api.js`)**
  - Create a small fake backend module (`api.js`) exposing `signUp`, `logIn`, `logOut`, and `getReleases` (plus helpers to save a user's releases) backed by `localStorage`, structured so it can be swapped for a real server later.
  - Hash passwords before saving (using Web Crypto `crypto.subtle.digest` with SHA-256 + per-user salt — **never** store plain-text passwords) and reject wrong passwords on login with a clear inline error.
  - Seed **4 demo profiles**, one per artist already in the data (made-up names only):
    1. **Rock artist:** `Rex Overdrive`
    2. **Pop artist:** `Cherry Chorus`
    3. **Lo-fi producer:** `Mellow Moth`
    4. **Short-film director:** `Vera Widescreen`
  - A cyberpunk login view (Sign Up toggle, Log Out in the header) with one-tap **"Try a demo profile"** buttons for all 4. Once logged in, Rae greets the artist by name and they get a "My releases" view.
  - **Testing note:** Web Crypto (`crypto.subtle`) requires `https://` or `localhost`, so test locally on `http://localhost:8765` and on the phone via the live **GitHub Pages HTTPS link** (show a helpful notice instead of crashing if opened on an insecure plain-HTTP LAN IP).

- [ ] **5. Add / edit / delete releases, browser storage & reset demo data**
  - An Add / Edit form (title, format, station, release date, status, short notes) plus Delete, for the signed-in artist's own releases, saved in `localStorage` through `api.js`.
  - Changes show up on every page right away and survive page reloads.
  - A **"Reset demo data"** control (with confirmation) that restores all seeded profiles and releases.

- [ ] **6. Scroll-driven first-visit intro hosted by Rae + reduced motion**
  - On the **first visit ever** (before the browser flag is set in `localStorage`), a multi-scene **scroll-driven intro** where Rae walks through the features and each scroll step transforms the scene (city powers on → tuner scans the stations → an artist plays → a release flips to Released).
  - A **"Get started"** button sets the flag so the intro never auto-plays again; a small **"Replay intro"** link in the app.
  - Respect `prefers-reduced-motion: reduce`: static steps or direct entry, no scroll animation.

- [ ] **7. Phone polish, GitHub Pages check & `README.md`**
  - Final responsive and UX pass at 375 px and desktop: touch targets ≥ 44 px, crisp empty states, clear focus/keyboard states, no clipped text or horizontal overflow, and verified on GitHub Pages HTTPS (including phone login/hashing).
  - Write `README.md` with:
    - What the Release Tracker does and its UI/UX choices (in plain words).
    - How to run locally (`index.html` or `python3 -m http.server 8765`) and live GitHub Pages link.
    - Explicit note that **accounts are a client-side demo stored in the browser** (with hashed passwords) and `api.js` can be swapped for a real backend later.
    - **"How it was built"** section naming every tool used (Ankush's design & testing, Claude Code as builder, Gemini in Antigravity as planner/reviewer).
