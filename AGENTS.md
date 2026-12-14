# How this repo gets built: two agents, one human

A small Release tracker for an AI film and music studio (a take-home for TheMoonDevs): upcoming and past releases, with filters and a status for each. Plain HTML, CSS and JavaScript.

## Who does what
- **Ankush (the human):** decides what gets built and how it should feel, tests it on his phone, and passes work between the two agents. Nothing counts as done until he says so.
- **Builder: Claude Code.** Writes and changes the code, one step at a time, working from `SPEC.md` and `REVIEW.md`.
- **Planner and reviewer: Gemini in Antigravity.** Writes `SPEC.md` with Ankush's decisions. It never edits the app's code. It reads each commit, tests the page at desktop and phone sizes, and writes what's wrong in `REVIEW.md`.
- **Why this split:** Claude Code has the higher limits, so it does the heavy work (the code). Gemini is on the free plan, so it does the lighter work: planning and reviewing.

## The automations (slash commands, so nobody retypes the instructions)
- In Claude Code: `/build-step` builds the next unticked step in `SPEC.md`, and `/fix-review` fixes the newest round in `REVIEW.md`. They live in `.claude/commands/`.
- In Antigravity: `/review-step` reviews the latest commit. It lives in `.agents/workflows/` (Gemini sets it up).

## The loop (one step at a time)
1. Ankush runs `/build-step` in Claude Code. The builder does **only the next step**, checks it at desktop and phone sizes, ticks it in `SPEC.md` and commits it as `step N: <what changed>`.
2. Ankush runs `/review-step` in Antigravity. The reviewer reads the commit (`git show`), tests it, writes its findings at the top of `REVIEW.md` as unticked boxes, most important first, and commits that as `review N`.
3. Ankush reads `REVIEW.md` and strikes out anything he disagrees with (`~~like this~~`).
4. Ankush runs `/fix-review` in Claude Code. The builder fixes what's left, ticks the boxes and commits `fix N`.
5. Ankush tries it on his phone. Then it's the next step.

## Rules for both agents
- **Only one agent works at a time.** Before starting, run `git status`. If there are changes you didn't make that aren't committed, stop and tell Ankush.
- **Small steps.** Commit after every step, with a message that says what changed.
- **`SPEC.md` is the plan.** Change it only when Ankush asks.
- **No build step, no server code, no API keys.** The app must work by opening `index.html`, and on GitHub Pages. (The `tracker` preview in `.claude/launch.json` is only for testing.)
- **This repo will be public.** Never put secrets, passwords or the private challenge link in it.
- **Commits are under Ankush's git name, with no AI co-author lines.** The README's "How it was built" section names every tool that was used.
- **Write in plain words.** Ankush has to explain every choice in an interview.
