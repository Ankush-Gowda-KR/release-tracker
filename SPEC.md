# Release Tracker — Spec & Build Plan

A cyberpunk radio for an AI music studio's releases. Each **station is a genre**. Tune into a station to see its artists, open an artist to view their releases and listen to a preview. Underneath, it's still a release tracker: upcoming and past releases, a status for each, and filters. The station's host is a holographic pixel-art mascot, **Rae Diode**.

**Plan changed on 14 Dec (Ankush's call).** He dropped the 80s car-radio faceplate (old step 1, commit `868b454`) for a "proper radio with stations (genres) that can be clicked on which lead to more pages", with artists "available to view and listen to", Cyberpunk-2077-flavoured, plus a mascot. **Third round, same day:** less arcade and more cyberpunk, pages that move with your scroll, a dynamic landing page where the genres tumble like pages, and music only (no films): 8 mainstream genres.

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

- [x] **1. Landing page, less arcade / more cyberpunk, music-only stations** *(third redo of step 1, Ankush's call)*
  - **Landing page** (`#/`), the dynamic one: a full-screen intro over a neon city, then the 8 genres as a stack of pages that **tumble away as you scroll** (a tuner readout moves with your scroll; Rae hops onto each new page), then an "Enter the radio" ending with the next-drop countdown. A button to skip straight in is always visible.
  - **Less arcade, more cyberpunk:**
    - a sharp neon city (glowing signs, fog, long rain streaks) instead of chunky pixels
    - a mono HUD font instead of the pixel font
    - generated poster-style cover art and glitch monograms instead of pixel blocks
    - Rae shown as a hologram (scanlines, glow, flicker, projector beam)
  - **Pages that move with your scroll:** sections slide in as they appear, headers move at different speeds (parallax), and rows lean slightly with scroll speed. Plus everything from before: the stations sidebar, gradient headers, card shelves, track lists, Rae walking and jumping along the page and running to what you hover.
  - **Radio dashboard** (`#/radio`), **station pages** (`#/station/<id>`) and **artist pages** (`#/artist/<id>`, with a release highlighted from its card), restyled.
  - **Music only, 8 stations:** Pop, Hip-Hop, Rap, R&B, Rock, EDM, Latin, Lo-Fi; 24 artists; 56 releases across all 4 statuses (`Draft`, `In Review`, `Scheduled`, `Released`), dated from today. Formats: Single, EP, Album, Remix, Live.
  - Every control works; `prefers-reduced-motion: reduce` turns the motion off (the tumbling pages become a plain list).

- [x] **2. Listening**
  - **Listen:** a preview for each artist, generated in the browser with Web Audio in their genre's style. Play buttons on artist and station pages, and a now-playing bar at the bottom (play / pause, a live visualizer).
  - Rae dances to the beat while music plays.

- [x] **3. Release schedule (the tracker view), status pipeline, filters & search**
  - One page listing every release: title, artist, station/genre, format, date, status (**`Draft` → `In Review` → `Scheduled` → `Released`**), split into Upcoming and Past.
  - A quick control to advance a release's status (updates the schedule, station pages and Rae's lines).
  - Filters: status, station, Upcoming / Past, plus a text **search** (title, artist, genre).
  - *Built as `#/schedule` (sidebar link, "See all" links on the radio and station pages, "Move them along" on My releases). Only a release's own artist gets the next-step button, and `api.advanceStatus()` checks it too, as a real server would. "Release now" dates the release today.*

- [x] **4. Placeholder accounts & fake backend API (`api.js`)**
  - Create a small fake backend module (`api.js`) exposing `signUp`, `logIn`, `logOut`, and `getReleases` (plus helpers to save a user's releases) backed by `localStorage`, structured so it can be swapped for a real server later.
  - Hash passwords before saving (using Web Crypto `crypto.subtle.digest` with SHA-256 + per-user salt — **never** store plain-text passwords) and reject wrong passwords on login with a clear inline error.
  - Seed **4 demo profiles**, one per artist already in the data (made-up names only):
    1. **Rock artist:** `Rex Overdrive`
    2. **Pop artist:** `Cherry Chorus`
    3. **Lo-fi producer:** `Mellow Moth`
    4. **Rapper:** `Volt Vandal`
  - A cyberpunk login view (Sign Up toggle, Log Out in the header) with one-tap **"Try a demo profile"** buttons for all 4. Once logged in, Rae greets the artist by name and they get a "My releases" view.
  - **Testing note:** Web Crypto (`crypto.subtle`) requires `https://` or `localhost`, so test locally on `http://localhost:8765` and on the phone via the live **GitHub Pages HTTPS link** (show a helpful notice instead of crashing if opened on an insecure plain-HTTP LAN IP).

- [x] **5. Add / edit / delete releases, browser storage & reset demo data**
  - An Add / Edit form (title, format, station, release date, status, short notes) plus Delete, for the signed-in artist's own releases, saved in `localStorage` through `api.js`.
  - Changes show up on every page right away and survive page reloads.
  - A **"Reset demo data"** control (with confirmation) that restores all seeded profiles and releases.
  - *Built on My releases (`#/me`): Add a release, and Edit / Delete on each row, in a pop-up sheet (`<dialog>`). The station isn't a field: it comes from the artist. `api.saveRelease()` / `deleteRelease()` check the release is yours, like `advanceStatus()`, and a Released release can't be dated in the future. Delete and Reset ask first, with Cancel focused. Reset demo data is on My releases and the schedule.*

- [x] **6. Scroll-driven intro** *(merged into step 1: the landing page is now the scroll-driven experience)*

- [ ] **7. Phone polish, GitHub Pages check & `README.md`**
  - Final responsive and UX pass at 375 px and desktop: touch targets ≥ 44 px, crisp empty states, clear focus/keyboard states, no clipped text or horizontal overflow, and verified on GitHub Pages HTTPS (including phone login/hashing).
  - Write `README.md` with:
    - What the Release Tracker does and its UI/UX choices (in plain words).
    - How to run locally (`index.html` or `python3 -m http.server 8765`) and live GitHub Pages link.
    - Explicit note that **accounts are a client-side demo stored in the browser** (with hashed passwords) and `api.js` can be swapped for a real backend later.
    - **"How it was built"** section naming every tool used (Ankush's design & testing, Claude Code as builder, Gemini in Antigravity as planner/reviewer).
  - *Done (15 Dec): README with screenshots in `docs/`; live at https://ankush-gowda-kr.github.io/release-tracker/; final checks at 1440, 1280, 375 and 320 px (targets ≥ 44 px, empty states, keyboard focus, no sideways scroll); a demo login works on the live https site (desktop Chrome). Left before ticking: Ankush logs in with a demo profile on his phone over the live link.*
