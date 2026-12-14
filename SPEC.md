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

- [x] **1. Release Radio: Spotify-inspired layout, full-body Rae Diode, station and artist pages** *(second redo of step 1, Ankush's call: a cute full-body mascot who moves around the page, and ideas from Spotify's UI)*
  - **Layout ideas from Spotify, in our own cyberpunk style:** a sidebar listing the stations (desktop), big gradient page headers with huge titles, shelves of cards, numbered track lists, and a bar along the bottom. No Spotify logo, green, fonts, icons or wording.
  - **Rae Diode**, an original, cute, full-body pixel character built in code from parts (head, body, arms, legs), dressed for a cyberpunk party: holographic cropped jacket, neon skirt, glowing platform boots, futuristic light-band headphones. She bops to a beat, walks and jumps along the page's panels, runs to whatever you hover and points at it, cheers when you tune in, follows you as you scroll, and talks with lines built from live data. Tap her for a new line.
  - **Home:** a greeting header with the animated pixel city, quick station tiles, the next-drop countdown, the scanning tuner, and shelves (coming up, fresh drops, artists).
  - **Station page** (`#/station/<id>`): station art and colour, its artists, and upcoming and past releases as numbered track lists with statuses; seek to the next station.
  - **Artist page** (`#/artist/<id>`): avatar, bio, station, and their upcoming and past releases. A release card opens its artist page with that release highlighted.
  - Every control works, and `prefers-reduced-motion: reduce` turns the animation off. Demo data: 5 stations, 15 artists, 38 releases across all 4 statuses (`Draft`, `In Review`, `Scheduled`, `Released`), dated from today.

- [ ] **2. Listening**
  - **Listen:** a preview for each artist, generated in the browser with Web Audio in their genre's style. Play buttons on artist and station pages, and a now-playing bar at the bottom (play / pause, a live visualizer).
  - Rae dances to the beat while music plays.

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
