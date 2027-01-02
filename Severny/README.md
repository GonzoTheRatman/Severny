# Северный

A riverside town to walk, drive and explore. In **THIS ONE**, double-click **Северный (Play the game! Executable).html** to play. It's the complete offline game, and the only file you need to share a playable copy.

## TL;DR

- **Story Mode** follows the campaign through town. After the final cinematic, you rebuild the ruins.
- **Free Roam** is open play. Drive your own car, upgrade it at Ivan's garage, collect tool tins from apartments and ride the bus.
- **Both modes** share the town, the map, the apartments and the bus line.

## Gloves

Press **K** to cycle gloves while playing, or **Shift + K** to go back. Story and Free Roam remember their own selections. Check the stitching on the wheel, map and watch.

On foot, press **Shift** to toggle sprint on or off. On a controller, use **L1 / LB** or click the **left stick**. Opening a menu or resetting movement controls returns to walking. Driving nitro still requires holding Shift.

## Start and resume

The title is ready while the town loads. Choose a mode to see the remaining progress. Returning to the main menu keeps your current world ready for Continue. Starting over or switching worlds initializes a clean game after you choose. If your browser asks, click to capture the mouse again.

**F** switches the headlights while driving and the flashlight on foot. Each mode saves both switches independently.

While driving, **Numpad 1** selects the cockpit and **Numpad 2** selects third person. In third person, use the mouse or right stick to orbit the car. Hold **R** to look back. The camera holds your inspection angle while stopped and recentres as you drive.

## Quick controls

You can walk with the map or watch open in either mode. On the **map**, use **W/S** to drive forward or reverse and **Space** to brake. Steer with **A/D** or the left stick. Release the throttle to coast. The marker follows you as you walk, drive or ride the bus. Move the cursor with the mouse or arrow keys. Hold **Z** or the right mouse button to bring the paper closer and inspect the area around the cursor. Release to lower it again. The **watch** (**C**) leaves steering and camera controls available. Close either tool to interact. Stealth checks continue throughout.


- **M**: open the town map. In Free Roam, click or **E** sets a waypoint. **Delete** clears the route.
- **B** on the map: show bus line 1.
- **E**: interact with doors, fixtures, furniture and buses.
- **G**: pick up or put down a loose object.
- **WASD**: walk, or drive in Free Roam.
- **PS5 DualSense** works in Story and Freeplay. Connect by USB or Bluetooth, focus the page and press a direction. To try direct input, close DualSenseY and make sure the physical pad is visible to the browser. With DualSenseY, use the Xbox 360 output and standard button positions. The game prioritises that input and shows PlayStation prompts either way. Use × to select, ○ to go back and Options to pause. Hold Create and press Options for the admin panel or mission menu. See **Game Wiki → DualSense · PS5** for the full layout.

## Audio v2

In Freeplay, open the admin panel with the backquote key or Create + Options and toggle **Audio v2**. The choice is saved with Freeplay. It starts off, and Story always uses the original mix.

Try walking from the pavement onto snow or grass, turning away from a running shower, or accelerating and braking on different surfaces. The new effects use Web Audio and work offline.

## The town and the bus

Follow the purple road arrows to the nearest street, then walk to the entrance. Watch for the blue **А 1** bus signs. Stand beside one to see the arrival time. Eight buses run day and night around a nine-stop loop. Press **E** during the five-second stop to board or leave.

## Apartments

Look at a fixture, handle, chair or sofa and press **E** to use it. Press **E** again to switch it off, close it or stand up. Look up to work the ceiling lights. Aim at the oven knobs, the door handle or the burners.

Open the shower curtain and walk over the rim to stand in the bath. Aim at the mixer or shower head and press **E** to run water.

At a window, use **E** on the fabric to draw or part the curtains. Open the window with **E**, then aim at the swung frame to close it or through the opening to jump. In flats with a **БАЛКОН** door, press **E** on the door to step outside. Face the apartment to return or face the railing and press **E** to jump. Falls have no damage penalty.

Loose objects can be carried, thrown or knocked over. Fragile things can break, and tea can spill. Your own flat remembers what you moved or broke. Each mode keeps its own home. Press **H** at your front door to edit the nameplate, paint and trim.

## Aftermath and rebuilding

After the final cinematic, follow the compass to the nearest ruin. Hold **E** for four seconds to assemble it. Shift speeds up the ghost. Completed sites are saved. Once the town is alive again, **F** opens your own Freeplay slot.

In Freeplay, a launcher is hidden somewhere in town. Once you find it, **V** equips or holsters it outdoors, and left click fires. Red crosses on the map mark destroyed buildings. Rebuild them with the same hold action. Stored belongings survive rebuilding.

## Ivan's garage in Free Roam

Crashes can dent the body, bend the bumpers and break headlight lenses. This is cosmetic. Stop fully inside Ivan’s bay to restore the finish and lights for free. Each car keeps its own paint and upgrades.

Speak to Ivan at the counter on the north side of **Block 23** in Riverside. After you meet him, every apartment, including yours, has **3–5 tool tins** to find. Explore to discover them, and aim at one to take it.

Park fully inside the striped service bay to have Ivan service the car, then talk to him to install upgrades. Use **↑ ↓** to pick top speed, acceleration, off-road, brakes or paint, **← →** for colours, and **E** to install. Press **J** on foot to check materials and prices. Sleeping at home services the car.

The gas station (АЗС) is between the power plant and the post office. In Free Roam, stop in a marked bay and hold **E** or **×** to fill up for free. Pump 3 with yellow markings stays clear of NPC traffic. Left click still lets you exit while parked at a pump.

In the car, use **F** for headlights, **H** for the horn and **Shift + W** for installed nitro. Release Shift to recharge.

## Saves

Story Mode and Free Roam autosave separately in browser storage. Keep using the same browser profile and game file location, since clearing site data or using a temporary profile can remove progress.

**Continue Story** displays your saved chapter. **Continue Freeplay** restores your last freeplay save. Each option appears when its save exists. **Start New Story** and **New Freeplay** immediately replace only their own save without asking. A save made on a bus resumes at the last stop.

## Collecting and dismantling

Pick up an object with **G**, throw it with **E**, or pack it with **P**. Open **I** on foot to sort, inspect, favourite, equip or drop items. Drag to rotate and scroll to zoom. The bag has no gameplay limit. The browser's storage quota still applies.

Use **E** at the red vice in your entrance hall or just inside the power plant. Freeplay also has the red toolbox beside Ivan. Dismantle individual items, a stack or all unstarred items. Materials can be spent on car upgrades only in Freeplay. Broken items cannot be recovered.

Sleeping resets other apartments and basement storage and clears temporary drops outside your home. Your bag, materials and home decor survive sleep.

## For developers

Open the **Severny** folder in a coding assistant so it can read **AGENTS.md**. Describe the change and the modes it should affect. The assistant will edit the source files and rebuild the playable copy.

To rebuild yourself, double-click **Build (Use to update executable).cmd** in **THIS ONE** on Windows, or run `node build.js` with Node.js 20 or newer. No downloads or dev server are needed.

The Windows build displays progress, elapsed time and a completion banner. Its test environment requests silent browser runs through `SEVERNY_BUILD_SILENT`; normal gameplay audio is unchanged.

Browser automation can open the game with `?severnyTestAudio=1` to route game audio to a capture stream without playing it through speakers. WebDriver sessions and the performance runner use this mode automatically. After audio initializes, `window.__severnyTestAudio.stream` exposes the stream. Call `start()` and then `await stop()` on that object to obtain a recording data URL. If capture is unavailable, test audio stays silent.

### Test and publish

On Windows, double-click **Publish (Use to publish).cmd** in **THIS ONE** to build, run all tests, and publish to GitHub `main` if they pass. Git and Node.js must be on PATH, and GitHub push access must already be configured. The script creates the next `vX.Y` tag and preserves the existing `Severny/` layout.

To preview without committing or pushing, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Publish-Severny.ps1 -DryRun` from this folder. This still builds, tests and clones the repository. Add `-Version v2.2` to choose a version explicitly.

On Windows, double-click **Dryrun (Use to dry run a publish to git).cmd** in **THIS ONE** for the same preview. It never commits or pushes.

The script also checks and tests the temporary checkout before publishing. To skip this second pass, invoke the PowerShell script with `-VerifyCheckout:$false`.

The script stops on failed tests or Git errors. It keeps a temporary checkout after a publishing error for inspection. It never force-pushes.

- `node build.js --check` checks syntax and confirms the game matches the sources.
- Every `node build.js` run also runs the automated tests with Node's built-in test runner. No installation is needed. Test failures print details in the terminal and show a dismissible warning in the playable HTML. The build remains usable.
- `node --test` runs the tests separately. Run `node build.js` first if the generated HTML is stale. The `--check` and `--line` build options do not run the suite.
- The suite checks the build, street routes, waypoints, bus stops and passenger exchanges, crashes in both modes, damage and repairs, refuelling, upgrades, dismantling, legacy light saves and separate save slots. Save tests use in-memory storage and leave your browser saves untouched.
- These checks exercise game logic with isolated browser stubs. Rendering, controls and full save/resume flows still need browser playtesting.
- `node build.js --line 7000` maps a generated line number back to its source.
- `index.html` is the template. Opening it redirects to the last built copy.
- `backup/Северный.html` is the untouched game from before the split.
