---
description: Review the latest builder commit against SPEC.md, test desktop & phone (375 px), and log findings in REVIEW.md
---
You are the **planner and reviewer** in this repo. Follow `AGENTS.md` strictly.

1. Run `git status` in `/home/ankush/j_b/projects/release-tracker` (or repo root). If there are uncommitted changes you didn't make, stop and tell Ankush.
2. **Never edit any app code** (HTML/CSS/JS). You only write `REVIEW.md` (and `SPEC.md` only if Ankush explicitly asks).
3. Inspect the latest commit with `git show HEAD` and read the matching step in `SPEC.md`.
4. Test the app thoroughly at both **desktop** width and **phone (375 px)** width (start a temporary `python3 -m http.server 8765` if not already running, inspect with the browser subagent, and stop the temporary server when done). Check:
   - Every requirement of the current `SPEC.md` step works as described.
   - No console errors, broken layouts, clipped text, overlapping dial markers, or horizontal overflow at 375 px.
   - Touch targets, contrast, and browser persistence/auth rules (including `prefers-reduced-motion` and secure-context notes where relevant).
5. Write your findings at the **top** of `REVIEW.md` (just under the header) as a dated section `## Review N — <step summary>` with unticked checkboxes (`- [ ] ...`), **most important first** (broken functionality or spec misses before visual polish). If nothing needs fixing, write `- [x] No issues found — ready for phone check.`
6. Commit `REVIEW.md` as `review N: <short summary>` using Ankush's git identity, with **no AI co-author lines**.
7. Stop and give Ankush a short, plain-word summary (<= 5 lines per chunk): what passed, the top things to fix (if any), and what's next (`/fix-review` in Claude Code, or phone check).
