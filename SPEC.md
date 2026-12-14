# Release Tracker — Spec & Build Plan

An 80s neon car-radio Release Tracker for an AI film & music studio (upcoming and past releases, filters, status pipeline, demo accounts, and first-visit intro).

## Constraints (read every step)
- **Plain HTML, CSS, and JavaScript only.** No build step, no backend server, no API keys.
- **Must work on GitHub Pages** and by opening `index.html` (or `python3 -m http.server 8765` for local testing).
- **Phone-first:** must look sharp and work smoothly at **375 px wide** as well as desktop, with zero horizontal scroll and comfortable tap targets.
- **Public repo:** never put secrets or the private challenge link in code, comments, or README.

---

## Steps

- [x] **1. Radio faceplate layout + initial demo data**
  - Build the 80s neon car-radio dashboard shell (`index.html`, `styles.css`, `data.js`): dark metallic/matte faceplate, glowing neon display bezel, speaker/vent accents, and a clean responsive layout for desktop and 375 px phone.
  - Seed initial demo releases for an AI film & music studio across all 4 statuses (`Draft`, `In Review`, `Scheduled`, `Released`), multiple genres (e.g. Rock, Pop, Lo-Fi, Short Film), and dates spanning past, today ("now"), and future.
  - Keep layout clean with no horizontal overflow on 375 px.

- [ ] **2. Tuning dial timeline (25% past · 5% now · 70% future)**
  - Render the radio's tuning dial across the top display as a timeline split into **25% past** (left), **5% now** (centre-left band), and **70% future** (right), with a visible **needle fixed at "now"**.
  - Plot each release as a station marker/tick along the dial according to its date relative to today, **coloured by genre** (with a small genre colour legend).
  - Hovering or tapping a station shows its release title/date/status tooltip or preview, and selecting a station highlights it cleanly without overlapping labels cramping a 375 px screen.

- [ ] **3. Release list, status pipeline, preset filters & search**
  - Below the dial, show the list of releases with title, creator/artist, type (Music / Film), genre badge, release date, and status (**`Draft` → `In Review` → `Scheduled` → `Released`**).
  - Give each release a quick control to change/advance its status (updating both the list and the dial).
  - Turn the radio's tactile **preset buttons** into filters (e.g. All, Draft, In Review, Scheduled, Released, plus Upcoming / Past or type/genre presets) and add a text **search bar** (title, artist, genre).
  - Tapping a station on the dial highlights/scrolls to that release in the list.

- [ ] **4. Placeholder accounts & fake backend API (`api.js`)**
  - Create a small fake backend module (`api.js`) exposing `signUp`, `logIn`, `logOut`, and `getReleases` (plus helpers to save a user's releases) backed by `localStorage`, structured so it can be swapped for a real server later.
  - Hash passwords before saving (using Web Crypto `crypto.subtle.digest` with SHA-256 + per-user salt — **never** store plain-text passwords) and reject wrong passwords on login with a clear inline error.
  - Seed **4 demo profiles**, each with a distinct login and their own set of releases:
    1. **Rock artist** (e.g. `Kael Vance`, `kael@studio.demo` / `rock1984`)
    2. **Pop artist** (e.g. `Nova Lin`, `nova@studio.demo` / `neonpop88`)
    3. **Lo-fi producer** (e.g. `Milo Beats`, `milo@studio.demo` / `tapechill`)
    4. **Short-film director** (e.g. `Rhea Kapoor`, `rhea@studio.demo` / `reelcut24`)
  - Show a clean radio-styled login view (and Sign Up toggle + Log Out button in the header) featuring one-tap **"Try a demo profile"** buttons for all 4 seeded accounts.
  - **Testing note:** Web Crypto (`crypto.subtle`) requires `https://` or `localhost`, so test locally on `http://localhost:8765` and test on phone using the live **GitHub Pages HTTPS link** (show a helpful notice instead of crashing if opened on an insecure plain-HTTP LAN IP).

- [ ] **5. Add / edit / delete releases, browser storage & reset demo data**
  - Add an Add / Edit modal or drawer (title, creator, type, genre, release date, status, short notes/links) plus Delete, saving changes per signed-in profile in `localStorage` through `api.js`.
  - Changes update the dial stations, counts, and release list immediately and survive page reloads.
  - Add a **"Reset demo data"** control (with confirmation) that restores all 4 seeded demo profiles and their releases cleanly.

- [ ] **6. Scroll-driven first-visit intro + reduced motion**
  - On the **first visit ever** (before the browser flag is set in `localStorage`), show a multi-scene **scroll-driven intro** with moving parts where each scroll step actively transforms the scene (not a plain static scroll — e.g. radio powers on → tuning needle sweeps across past/now/future stations → preset buttons snap filters → release status shifts to Released).
  - Include a **"Get started"** button that sets the `localStorage` flag so the intro never auto-plays again and future visits open straight into the app.
  - Add a small **"Replay intro"** link in the app so the intro can be re-watched anytime.
  - Respect `prefers-reduced-motion: reduce`: skip the scroll animations (show clean static steps or direct entry without motion).

- [ ] **7. Phone polish, GitHub Pages check & `README.md`**
  - Final responsive and UX pass at 375 px and desktop: touch targets ≥ 44 px, crisp empty states, clear focus/keyboard states, no clipped text or horizontal overflow, and verified on GitHub Pages HTTPS (including phone login/hashing).
  - Write `README.md` with:
    - What the Release Tracker does and its UI/UX choices (in plain words).
    - How to run locally (`index.html` or `python3 -m http.server 8765`) and live GitHub Pages link.
    - Explicit note that **accounts are a client-side demo stored in the browser** (with hashed passwords) and `api.js` can be swapped for a real backend later.
    - **"How it was built"** section naming every tool used (Ankush's design & testing, Claude Code as builder, Gemini in Antigravity as planner/reviewer).
