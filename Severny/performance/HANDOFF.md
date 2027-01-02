# Performance handoff

## Follow-up with ten-second samples

The current build lives in `THIS ONE/Северный (Play the game! Executable).html`. All 231 tests and the build freshness check passed. A separate Story browser check covered both languages, home, the landing, a second flat at night, the dashboard and mirrors. Physical controller testing remains outstanding.

The follow-up batches fixed cockpit parts, skips mirror-only rendering between updates, keeps nearby NPC contacts independent of mirror timing, simplifies resident transforms, skips temporary stairwell construction on direct flat loads, and stages shader and indoor reflection preparation. The performance budgets are unchanged.

See `baseline.json` and `final-a.json` for headed 1080p runs on the RTX 4060. Maximum loading timer delay fell from 234.5 to 82.3 ms, but loading took 24.27 s versus 22.77 s. Driving resident CPU averaged 1.70 ms versus 1.95 ms, while overall driving CPU p95 rose from 5.70 to 6.50 ms. Investigate scene draw time, apartment entry spikes and the cockpit and atlas startup tasks next. The historical three-second results below describe the earlier build.

## Objective and status

Target smooth gameplay at 165 Hz (6.06 ms per frame) with responsive menus while the game prepares as much as possible during initial loading. Total loading time is flexible. Preserve deterministic world generation, existing saves, story and freeplay behavior, and the standalone build workflow.

The performance work is implemented in the source files and rebuilt into `Северный.html`. All 227 automated source tests passed in 2.60 seconds on the latest build, and `node build.js --check` passed. The strict live performance target still has outstanding violations. Results vary between runs, so a single three-second sample should not be treated as a guarantee of sustained 165 Hz.

## Changes implemented

- `core/startup.js`, `core/engine.js`, `world/town.js` and the world asset files split procedural construction, atlases, relief maps, textures and building generation into time-limited loading batches. The random streams and town seed are retained.
- `core/renderer.js` stages texture uploads, GPU fences, shader warmup, room preparation, shadow setup and post-processing passes during boot. The high-refresh rendering tier starts at 65% internal resolution and can adapt. The output remains at the requested display resolution.
- `gameplay/vehicles.js`, `gameplay/dashboard.js` and `ui/interface.js` prepare mirrors and cockpit in batches before residents are initialized. Mirrors update at 40 Hz on high-refresh displays.
- `world/residents.js` reduces exterior rendering work, uses the relevant main or mirror camera for visibility, and uses the exterior camera's frustum when viewed through apartment windows.
- `gameplay/equipment.js` and `gameplay/held-map.js` warm the map's static layers for both languages, modes and renewal states, and use a smaller dynamic overlay for live markers.
- `gameplay/player.js` defers expensive room resource disposal to idle slices. `core/game.js` resumes immediately from the menu, with pointer capture retried independently.
- `ui/controls.js` builds the wiki when opened and caches equivalent labels. `style.css` removes expensive full-screen menu filters.
- `performance/probe.cjs`, `performance/metrics.cjs` and `performance/run.cjs` capture actual browser input, frame intervals, render CPU timings by stage, timer delays and attributed long tasks. The runner includes apartment exit and samples language buttons throughout loading. Performance budgets remain unchanged.

## Live benchmark

The benchmarks used Edge/ANGLE with an NVIDIA GeForce RTX 4060 (D3D11), 1920 × 1080 and approximately 163.9 Hz idle animation cadence. Gameplay scenarios run for three seconds each. The benchmark uses its own temporary browser profile and a disposable Freeplay save.

The original run reported 16 budget violations, including 382.4 ms loading-button paint, a 1,070 ms city preparation task, a 254.8 ms map stall and a Resume timeout. In an intermediate optimized run, loading-button paint dropped to 18.3 ms, map and street ran at about 165 FPS, driving reached 161.8 FPS and Resume completed. That run reported seven violations (five startup/loading checks and two checks counting the same home frame gap).

### Final measured run

| Scenario | Average FPS | p95 frame interval | Worst frame | p95 CPU | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Home | 163.2 | 6.20 ms | 36.40 ms | 4.90 ms | One stutter |
| Street | 164.8 | 6.20 ms | 6.20 ms | 3.90 ms | Pass |
| Apartment entry | 163.5 | 6.20 ms | 30.40 ms | 3.80 ms | One stutter |
| Apartment exit | 164.8 | 6.20 ms | 6.20 ms | 4.10 ms | Pass |
| Map | 163.8 | 6.20 ms | 24.30 ms | 4.40 ms | Pass |
| Watch | 164.5 | 6.20 ms | 12.20 ms | 4.20 ms | Pass |
| Driving | 161.2 | 6.20 ms | 18.30 ms | 6.80 ms | CPU over budget |

Title buttons and the live Escape menu passed. During the 21.46-second initial load, all 19 measured clicks reached their expected state. Maximum measured paint latency was 32.9 ms, state latency was 20.3 ms and input delay was 19.7 ms. The timer still recorded a 183.1 ms delay, indicating remaining periods of potential unresponsiveness. No browser errors or exceptions were recorded.

The final strict budget recorded eight violations: three loading checks, two each for the home and apartment-entry hitches (browser and game record the same gaps), and one driving CPU check. No gameplay frame exceeded 50 ms. In loading, eight long tasks were attributed to street compilation (188 ms), cockpit (132 ms), frame preparation (109 ms maximum across two tasks), texture atlases (93 ms), furniture (70 ms), the shop (55 ms) and town construction (54 ms). The full measurements are saved in `performance/latest.json`.

A preceding run on the same machine reported 15 violations, indicating meaningful run-to-run variance. The final change culled exterior residents against the actual window camera; home resident CPU p95 fell from 3.10 to 1.50 ms in the final sample. Driving CPU p95 remains above the 6.06 ms target even though its observed frame cadence is near 165 Hz.

## Reproduce and continue

```powershell
node build.js
node build.js --check
node --test tests/*.test.cjs
node performance/run.cjs --seconds 3 --json performance/latest.json
```

The final command exits with a failure if a budget is exceeded. Add `--report-only` to write the report while allowing process exit zero. `node build.js --perf --json performance/latest.json` builds, runs the regular automated tests, then runs the live benchmark. See `performance/README.md` for longer, headed and resolution-specific runs. Avoid global test discovery if a historical backup contains its own test files.

1. Use a longer headed run (`--headed --seconds 10`) on the actual 165 Hz display and repeat the same scenario sequence. Measure variability before declaring completion.
2. Investigate remaining cold startup tasks using `slowStages` and `timerDelays` in the JSON report. Likely areas are initial HTML/module startup, individual large texture or material operations, cockpit setup and first GPU draws. Continue dividing work at genuine yield boundaries while preserving visuals and deterministic generation.
3. Use the `stageWork` percentiles to target home and driving CPU time. Apartment window exterior passes, resident instance generation and vehicle scene rendering are the primary measured costs. Keep collision and interaction decisions independent of rendering visibility.
4. Verify loading button responsiveness across the full boot and all gameplay frame budgets on consecutive runs. The strict test also counts browser and game frame gaps separately, so a single visible gameplay hitch can produce two failures.
5. Test story mode, both languages, controller input and diverse rooms/weather for visual regressions after performance changes. The live runner currently exercises Freeplay and the actual menu flows. The fast suite covers story mission and gameplay logic independently.
