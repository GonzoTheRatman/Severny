# Северный

Edit the smallest relevant source files. Start with `rg -n 'symbol' folder/` and read the matching functions. The generated game, backup and compressed library are excluded from normal ripgrep searches. Avoid loading them into context.

Several chats may work in this folder at once. Check the current files before editing, preserve unrelated changes, and avoid reverting another task's work. If a build references a temporarily missing file, check whether concurrent work is still in progress before changing the build list.

## Repository layout and shortcuts

- The local `Severny/` folder is the project root. On GitHub it lives under `Severny/` on `main`. Preserve that layout when publishing.
- `core/` contains startup, rendering, input, audio and shared systems. `gameplay/` contains mechanics shared by modes, `world/` contains town geometry and residents, `story/` contains campaign logic, and `freeplay/` contains Free Roam systems. `ui/` contains menus, controls and translations.
- `tests/` contains Node test suites. `performance/` contains browser benchmarks and reports. `vendor/` contains the offline Three.js library and license. Leave `backup/` and generated HTML untouched by hand.
- `build.js` joins the source files in order using `index.html` and `style.css` to generate the playable HTML. `index.html` is the template and redirects to the built game when opened directly.
- `THIS ONE/` contains the Windows shortcuts and playable file. Keep its names and paths in sync with `build.js`, `index.html`, `Publish-Severny.ps1`, `performance/run.cjs` and the README if the user renames them.

| Shortcut in `THIS ONE/` | Purpose |
|---|---|
| `Северный (Play the game! Executable).html` | Opens the standalone offline game. Rebuild after source changes. |
| `Build (Use to update executable).cmd` | Runs `Build-Severny.ps1` to rebuild and check the game. It never pushes to GitHub. |
| `Dryrun (Use to dry run a publish to git).cmd` | Runs `Publish-Severny.ps1 -DryRun` to build, test and verify a temporary GitHub checkout. It never commits, tags or pushes. |
| `Publish (Use to publish).cmd` | Runs `Publish-Severny.ps1` to build, test, verify and publish to GitHub when authorized. Check the final push status. |

The root `Severny-Console.ps1` supplies the completion banner. `SKILLS.md` documents the publishing workflow. Build and dry run are safe for local verification, though dry run needs GitHub network access. Never run the publishing shortcut without authorization to push.

## Find the right code

| Change | Start here |
|---|---|
| Title, loading, menus and controls | `ui/title.js` runs before Three.js and uses `ui/title-city.jpg` embedded at build time. For pause and controls see `index.html`, `style.css`, `ui/interface.js` |
| Translation | `ui/languages.js` for `tr` and `bi`. Many dialogue pairs live beside their missions |
| Mode selection, Free Roam rules | `selectMode` in `ui/interface.js`, `freeplay/freeplay.js` |
| Ivan's garage (Block 23), loot, tuning, inventory UI | `freeplay/garage.js` for the lot, `salvage.js` for daily finds, `upgrades.js` for prices and car state, `work-order.js` for the visible upgrade list, menu and HUD. Vehicle physics in `gameplay/vehicles.js` |
| Free Roam persistence | `freeplay/save.js` owns its independent browser slot. Save triggers go through `saveWalk` and reset through `ui/interface.js` |
| Buses in both modes | `gameplay/buses.js` for line, stops, timetable, riding and map overlay. `world/bus-model.js` draws buses and passengers at the nine stops with the resident streams |
| Walk, collision, doors, sleep, player spawn | `gameplay/player.js` |
| Prompts and actions | `facing`, `interactionLabel`, `interact` in player.js. Campaign overrides in `story/interactions.js` |
| Controls, keyboard and mouse, pointer lock, gamepad | `core/input.js` handles keyboard and mouse. `core/controller.js` handles gamepad polling, bindings, menus and displayed button labels. Steering in `gameplay/vehicles.js` reads `padIn.lx`. |
| Game Wiki and control explanations | `ui/controls.js` contains bilingual entries, search and categories. The dialog is in `index.html` and its styles are in `style.css`. Keep controller display labels consistent with `padLabel`. |
| First-person hands and glove designs | `gameplay/gloves.js` contains the style catalogue, fabrics and wheel grips. Use a unique stable ID for new styles. Map and watch poses use the same materials in `gameplay/held-map.js` and `gameplay/equipment.js`. |
| Cars, driving, mirrors | `gameplay/vehicles.js` |
| Driving camera and dashboard | `gameplay/chase-camera.js` and `gameplay/dashboard.js` |
| Melee and combat feedback | `gameplay/melee.js`, `gameplay/strikes.js`, `gameplay/reactions.js` and `gameplay/ragdolls.js` |
| Seasonal Freeplay vegetation | `freeplay/vegetation.js` |
| Map, watch, lifts | `gameplay/equipment.js` prints the plan and draws the watch, `gameplay/held-map.js` handles the folded sheet, gloves and live markers, `gameplay/elevators.js` covers lifts |
| Map cursor, Free Roam routing and arrows | `gameplay/navigation.js`. Street geometry comes from `northSouth` and `eastWest` in `world/town.js`. Check `world/residents.js` traffic corridors, pedestrian links and vehicle save indices after road changes |
| Blocks, apartment IDs, streets, trees, snow banks | `world/town.js` including `townscape` |
| Entrance finishes, letterboxes, stair walls and props | `world/landings.js` for building styles, textures and landing details. `portal` in `world/buildings.js`, `stairwell` in `world/interiors.js`, cabins in `gameplay/elevators.js`. For smokers see `residence` and `person` in `world/residents.js` |
| Basement storage and heating plant | `world/cellars.js` for layouts, gates, valves and seeded objects. `stairwell` and `stairHeight` in `world/interiors.js` handle continuous stairs. Packed finds use `gameplay/home.js`. |
| Residential buildings, flat shell, special scenes | `world/buildings.js`, `world/interiors.js` (`apartmentScene`, `tableau`) |
| Inventory and workbenches | `gameplay/items.js` for names and yields, `gameplay/inventory.js` for copies and sleep resets, `gameplay/workbench.js` for benches, `ui/inventory.js` for the ledger and 3D preview. Store inventory inside each mode’s own save. |
| Movable belongings, breakage and liquids | `gameplay/props.js` handles carry, collision and effects. Wrap a whole item with `loose(kind, draw)` in its furnishing function. Use `propTop` for physics-only surface heights. Preloading lives in `prepareHomes` in `core/renderer.js` and `finishSets` in `world/interiors.js`. |
| Home persistence, packed objects and nameplate | `gameplay/home.js`, stored by each mode. Keep deterministic loose object ordering for saved placements. |
| Ruins and reconstruction | `townSite` in `gameplay/rebuilding.js`, registered in `world/town.js`. Story uses `story/afterlife.js` and Freeplay uses `freeplay/launcher.js`. |
| Windows, balconies, water | `gameplay/windows.js` handles windows, balcony access and falling. Open platforms are registered in `world/buildings.js`. `gameplay/water.js` animates the taps and shower in `world/furniture.js`. |
| Apartment interactions and search spots | `gameplay/household.js` for controls, movement and fixtures, registered during furnishing in `world/furniture.js`, `world/apartments.js` and `world/interiors.js`. Freeplay tins use `inside.caches` in `freeplay/salvage.js`. Keep four common kitchen slots available in all plans. |
| Room arrangements, decorations, palettes | `world/apartments.js` for layouts and small objects, `world/furniture.js` for `household` and reusable pieces. Use `diningSpot` for kitchen seating |
| Grocery and pharmacy, school and canteen | `world/shops.js`, `world/school.js` |
| Other public sites | Under `world/` see `culture.js`, `post-office.js`, `power-station.js`, `landmarks.js` |
| NPC walk, clothing and headgear | `world/gait.js` for steps and turns, `world/wardrobe.js` for role details, `person` in `world/residents.js` for body poses and instancing |
| NPC schedules, traffic, opening hours | Search `world/residents.js` for `streetLife`, `civicLife`, `residence`, `motorists`, `neighbours`, `breadShift`, `clinicHours` |
| Weather, sky, day cycle, sound | `world/environment.js`, `core/audio.js` |
| Geometry, textures, materials, shaders | `core/engine.js` |
| Rendering, performance, shadows | `core/renderer.js` |
| Initialization, seed, main loop, saves | `core/startup.js`, `core/game.js`, `core/saves.js` |
| Story state, step IDs, Chapter I, guidance, HUD | `story/story.js` |
| Journal, survey, thoughts, later chapters | `story/chapters-1-3.js`, `story/chapters-4-6.js`. Search for the step ID |
| Flowers, post, tools, service door | `story/errands.js` contains shared mission chains |
| Intro, transport and cell sets, checkpoint menu | `story/cinematics.js`, `story/mission-select.js` |

## Build and verify

- Run `node build.js` after edits, then `node build.js --check`. No package install. The check verifies syntax and output freshness. Test changed gameplay separately.
- Pay attention to automated test results. Builds run the suite automatically and may still exit successfully when tests fail. Investigate failures and report any unresolved ones.
- Use `node --test` for full test output. `node build.js --check` checks freshness without running tests. A successful build alone does not establish that tests passed.
- When adding or changing features, consider regression coverage in `tests/game.test.cjs`. Add focused tests for new logic and relevant edge cases where practical, including both modes for shared mechanics. Run `node --test` for details when needed. Keep tests fast and use isolated state without touching player saves.
- Open `THIS ONE/Северный (Play the game! Executable).html` to play. Rebuild with `THIS ONE/Build (Use to update executable).cmd` or `node build.js`. Never edit the generated file directly. Map a browser error line back to source with `node build.js --line 7000` using the number from the current build.
- Use the backquote key for mission select. Practice uses tab-local storage. Return to the campaign via the same menu. Use a separate browser profile for save or restart tests.
- Check both modes for shared changes and English for text changes.
- Keep Russian support hidden. Do not add or extend Russian translations, restore the language selector, or add Russian-specific UI. Preserve existing Russian code and translations for possible future use unless the user requests otherwise.
- Headless tests use browser stubs. Check visual changes, input feel and physical controllers in the browser when practical, and state what remains unverified.

## Keep changes local

- `build.js` joins files in its `sources` order into one module with shared lexical scope. Register new files once. Watch for name collisions and top-level initialization order. Functions are hoisted, variables are initialized in order. Keep the offline Three.js payload and license intact.
- A new building needs placement in `townscape`. Check collisions, door targets, map footprints and NPC routes as applicable. World units are metres, north is negative Z. Interiors use local coordinates.
- Preserve seed `817033`, random stream order, door IDs, car indices and save keys unless deliberately migrating them. A door like `2:2` means block and entrance. A flat like `2/19` means block and apartment.
- Freeplay has no campaign step. Keep shared mechanics in gameplay and put mission effects in story. Campaign data must stay JSON-serializable. Check `resumeWalk` and the mission jump fixtures when changing steps.
- Publishing instructions are in `SKILLS.md`. Follow the current user request for whether to publish. Published versions use the next `vX.Y` tag unless the user specifies otherwise.
