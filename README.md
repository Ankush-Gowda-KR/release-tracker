# Release Radio: a release tracker

A small dashboard of an AI music studio's upcoming and past releases, with filters and a status for each, designed as a neon radio. Every genre is a station you tune into, and a holographic host, **Rae Diode**, walks the page and tells you what you're looking at.

**Live:** https://ankush-gowda-kr.github.io/release-tracker/

<p>
  <img src="docs/schedule.jpg" alt="The schedule: every release with search, filters and a status for each" width="66%">
  <img src="docs/phone.jpg" alt="The landing page on a phone, with Rae" width="30%">
</p>

## What it does

- **Schedule** (the tracker view): every release, split into Upcoming and Past. Search by title, artist or genre, and filter by status, station and upcoming/past. Each status chip shows how many releases it would match before you tap it.
- **A status for each release**, along one pipeline: **Draft → In Review → Scheduled → Released**. Each row shows where a release is, and its artist can move it one step with a single tap.
- **My releases:** log in as an artist to add, edit and delete your own releases. Changes show on every page straight away and stay after a reload.
- **Stations and artists:** 8 genre stations, 24 artists, 56 releases. Station and artist pages list what's coming and what's out, and the radio page counts down live to the next drop.
- **Listen:** every artist and station has a short preview, generated in the browser in its genre's style, with a now-playing bar and a visualizer. Rae dances to the beat.
- **Landing page:** the genres tumble past like pages as you scroll, with a tuner dial that follows along.
- **Reset demo data** (on the schedule and My releases) puts everything back to how it started.

![The radio dashboard: stations, the next drop countdown and the tuner](docs/radio.jpg)

## Try it

Open the live link. To change releases, log in with one tap on **Log in → Try a demo profile**, or use one of these (they're made-up test accounts):

| Artist | Station | Email | Password |
|---|---|---|---|
| Rex Overdrive | Rock | `rex@studio.demo` | `rock1984` |
| Cherry Chorus | Pop | `cherry@studio.demo` | `neonpop88` |
| Mellow Moth | Lo-Fi | `mellow@studio.demo` | `tapechill` |
| Volt Vandal | Rap | `volt@studio.demo` | `bars808` |

## Run it locally

No build step and no install: it's plain HTML, CSS and JavaScript. Either open `index.html` in a browser (checked in Chrome), or serve the folder:

```bash
git clone https://github.com/Ankush-Gowda-KR/release-tracker.git
cd release-tracker
python3 -m http.server 8765
```

Then open http://localhost:8765.

## UI/UX choices

- **A radio, because that's how people browse music:** genres are stations with frequencies, and the tuner scans by itself until you point at a station.
- **The tracker is one calm list:** search and filters sit on top, chips show counts before you tap, and an empty result says what to do next.
- **Status is a visible pipeline,** a 4-step bar on every release. Moving a release is one tap on a button that says exactly where it goes ("→ Scheduled", "Release now").
- **Only a release's own artist can change it.** Everyone else sees the status but gets no buttons. Delete and Reset ask first, with Cancel selected.
- **Phone first:** every target is at least 44 px, and nothing scrolls sideways at 375 or 320 px. Titles shrink to keep long words whole. On phones, Radio and Schedule tabs sit in the top bar.
- **Motion with a job:** countdowns, the scanning tuner, the visualizers and Rae reacting to what you point at. Turn on "reduce motion" on your device and it all switches off; the tumbling pages become a plain list.
- **A host instead of help text:** Rae explains each page in a line or two, reads out a release's notes when you rest on it, and is placed to stay clear of buttons and text.

## Accounts are a demo

Accounts and releases live only in your browser (`localStorage`), behind `api.js`, a small pretend backend. It answers like a server would (promises, a short delay), so it can be swapped for a real one, e.g. Supabase, by rewriting that one file.

- **Passwords are never stored.** Each account keeps a random 16-byte salt and a PBKDF2-SHA-256 hash (100,000 rounds) made with Web Crypto.
- **Ownership is checked in `api.js`,** not just by hiding buttons, because that's where a real server would check it. Since this demo runs entirely in the browser, someone could still edit the saved data by hand: it shows the structure, not real security.
- **Logins need a secure page.** Browsers only allow Web Crypto on https, on localhost and on a file opened from disk (Chrome). Over plain http on a Wi-Fi address the login buttons say they're switched off; everything else works.

## How it was built

- **Ankush** (me): the idea, the design direction and every product decision, plus testing each step on a laptop and a phone.
- **Claude Code** (Anthropic): wrote the code.
- **Gemini in Antigravity:** planned the steps (`SPEC.md`) and reviewed every step at desktop and phone sizes (`REVIEW.md`).

One step at a time, with slash commands so each round is one command: `/build-step` and `/fix-review` for Claude Code, `/review-step` for Gemini. The rules are in [`AGENTS.md`](AGENTS.md).

Everything you see is made in code: the city is drawn on a canvas, the covers and Rae are SVG, and the music is synthesized with the Web Audio API. The only outside files are the fonts, [Unbounded](https://fonts.google.com/specimen/Unbounded) and [Manrope](https://fonts.google.com/specimen/Manrope), from Google Fonts.

**Tested** in Chrome on desktop (1280 and 1440 px wide) and at phone sizes (375 and 320 px), and on the live https site, logins included. Also opened on a real phone over Wi-Fi.

## Files

| File | What's in it |
|---|---|
| `index.html` | The page shell: sidebar, phone top bar, ticker, player, the pop-up sheet, Rae |
| `styles.css` | All the styles |
| `app.js` | The pages (landing, radio, stations, artists, schedule, login, My releases) and what they do |
| `api.js` | The pretend backend: accounts, releases, ownership checks |
| `data.js` | Stations, artists and the demo releases (dated from the day you first open it) |
| `mascot.js` | Rae: drawing, poses, walking and talking |
| `fx.js` | The night city, scroll reveals and scroll motion |
| `audio.js` | The generated music previews |

## Next, with more time

- A real backend (e.g. Supabase) behind `api.js`, so accounts work across devices.
- A landing page that puts each visitor's favourite genres and artists first.
