# Performance checks

The regular build runs the fast headless tests, including the performance metric, adaptive-quality and loading-yield regression checks.

Run the live Chromium benchmark separately to exercise the actual game and GPU on a clean temporary profile:

```powershell
node build.js --perf --json performance/latest.json
```

The runner uses Edge or Chrome with no additional dependencies. It opens a valid disposable Freeplay save through the actual Continue button, switches languages repeatedly throughout loading, opens the controls wiki, walks through apartments and town, checks a bathroom mirror, kicks repeatedly, enters and leaves another apartment, displays the map and watch, drives a car, renders a heavily damaged car in third person and opens/resumes the live Escape menu. It never uses the regular browser profile or its saves.

If the game is already built, run just the browser benchmark with `node performance/run.cjs --json performance/latest.json`.

The default target is 165 Hz (6.06 ms per frame) at 1920 × 1080 with three seconds of measurements per gameplay scenario. The idle browser animation cadence is measured first. If that cadence is too low to assess the requested refresh rate, the report marks the 165 Hz verdict unverified while still checking CPU frame time, stutters and UI response.

Useful options:

- `node performance/run.cjs --preload-check` verifies that the world finishes loading on the title screen without a selection, then resumes a disposable Free Roam save.

- `--headed` runs with a visible browser window on the current display.
- `--size 2560x1440` changes the benchmark viewport.
- `--seconds 10` increases each gameplay sample for a longer stress run.
- `--hz 165` sets the target refresh rate.
- `--new` starts a fresh Freeplay session instead of testing Continue Freeplay.
- `--browser "C:\Program Files\Google\Chrome\Application\chrome.exe"` selects a specific installed browser.
- `--boot-timeout 600` allows more time for initial loading.
- `--report-only` records budget violations without returning a failing process exit code. The normal live benchmark exits with status 1 for measured violations.

The report includes FPS, frame-time percentiles, missed display intervals, severe stutters, main-thread long tasks, CPU render submission time, timer drift, loading stage attribution, clicked-button processing delay, time to the expected UI state, and an upper bound on the next paint. Kick measurements also track the first and worst render submission for each animation and fail if any kick frame misses a refresh interval or its draw exceeds the target CPU budget.

The fast tests run on every build. The live benchmark takes longer because it actually loads the game, samples GPU rendering and exercises the browser UI; its timing is hardware- and resolution-dependent. Compare repeated live runs using the same display and viewport.
