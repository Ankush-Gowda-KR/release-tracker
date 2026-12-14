---
description: Build the next unticked step of SPEC.md, commit it, then stop
---
You are the **builder** in this repo. Follow `AGENTS.md`.

1. Run `git status`. If there are uncommitted changes you didn't make, stop and tell Ankush.
2. Read `SPEC.md` and pick the first unticked step. If Ankush named a step here, do that one instead: $ARGUMENTS
3. Build **only that step**. Use plain HTML, CSS and JavaScript, with no build step, no server code and no API keys.
4. Check it yourself. Start the `tracker` preview (in `.claude/launch.json`) and look at it at a desktop size and at a phone size (375 px wide). Fix anything broken or ugly before going on.
5. Tick the step in `SPEC.md`, then commit everything as `step N: <what changed>`, with no AI co-author lines.
6. Stop. Tell Ankush in plain words what you built, and what to click to test it on his laptop and on his phone (same Wi-Fi: `http://<this laptop's IP>:8765`; get the IP with `hostname -I`). Say anything you weren't sure about.
